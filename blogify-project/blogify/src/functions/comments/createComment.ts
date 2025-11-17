import { APIGatewayProxyHandler } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { validate, createCommentSchema } from '../../utils/validators';
import { Comment, CommentStatus } from '../../models/Comment';

const COMMENTS_TABLE = process.env.COMMENTS_TABLE!;
const POSTS_TABLE = process.env.POSTS_TABLE!;
const USERS_TABLE = process.env.USERS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get user info from authorizer context
    const userId = event.requestContext.authorizer?.userId;
    const userEmail = event.requestContext.authorizer?.email;

    if (!userId) {
      return ResponseUtil.unauthorized('User not authenticated');
    }

    // Get post ID from path parameters
    const postId = event.pathParameters?.postId;

    if (!postId) {
      return ResponseUtil.badRequest('Post ID is required');
    }

    // Check if post exists
    const post = await DynamoDBService.getItem(POSTS_TABLE, { postId });

    if (!post) {
      return ResponseUtil.notFound('Post not found');
    }

    // Parse request body
    const body = JSON.parse(event.body || '{}');

    // Validate input
    const { error, value } = validate(createCommentSchema, body);
    if (error) {
      return ResponseUtil.badRequest(error);
    }

    // Get user details
    const user = await DynamoDBService.getItem(USERS_TABLE, { userId });
    const userName = user?.firstName && user?.lastName 
      ? `${user.firstName} ${user.lastName}` 
      : userEmail;

    // Create comment
    const now = new Date().toISOString();
    const comment: Comment = {
      commentId: uuidv4(),
      postId,
      userId,
      userName,
      content: value.content,
      status: CommentStatus.PENDING, // Default to pending for moderation
      createdAt: now,
      updatedAt: now
    };

    // Save to DynamoDB
    await DynamoDBService.putItem(COMMENTS_TABLE, comment);

    return ResponseUtil.created({
      comment
    });

  } catch (error: any) {
    console.error('Create comment error:', error);
    return ResponseUtil.internalServerError('Failed to create comment', error.message);
  }
};
