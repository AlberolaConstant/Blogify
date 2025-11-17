import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { validate, moderateCommentSchema } from '../../utils/validators';
import { Comment } from '../../models/Comment';

const COMMENTS_TABLE = process.env.COMMENTS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get user info from authorizer context
    const userRole = event.requestContext.authorizer?.role;

    // Only admin and editor can moderate comments
    if (userRole !== 'admin' && userRole !== 'editor') {
      return ResponseUtil.forbidden('You do not have permission to moderate comments');
    }

    // Get comment ID from path parameters
    const commentId = event.pathParameters?.id;

    if (!commentId) {
      return ResponseUtil.badRequest('Comment ID is required');
    }

    // Get existing comment
    const existingComment = await DynamoDBService.getItem(COMMENTS_TABLE, { commentId }) as Comment;

    if (!existingComment) {
      return ResponseUtil.notFound('Comment not found');
    }

    // Parse request body
    const body = JSON.parse(event.body || '{}');

    // Validate input
    const { error, value } = validate(moderateCommentSchema, body);
    if (error) {
      return ResponseUtil.badRequest(error);
    }

    const { status } = value;

    // Update comment status
    const updatedComment = await DynamoDBService.updateItem(
      COMMENTS_TABLE,
      { commentId },
      'SET #status = :status, #updatedAt = :updatedAt',
      {
        '#status': 'status',
        '#updatedAt': 'updatedAt'
      },
      {
        ':status': status,
        ':updatedAt': new Date().toISOString()
      }
    );

    return ResponseUtil.success({
      comment: updatedComment
    });

  } catch (error: any) {
    console.error('Moderate comment error:', error);
    return ResponseUtil.internalServerError('Failed to moderate comment', error.message);
  }
};
