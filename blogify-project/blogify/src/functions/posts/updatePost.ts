import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { validate, updatePostSchema } from '../../utils/validators';
import { PostStatus, Post } from '../../models/Post';

const POSTS_TABLE = process.env.POSTS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get user info from authorizer context
    const userId = event.requestContext.authorizer?.userId;
    const userRole = event.requestContext.authorizer?.role;

    if (!userId) {
      return ResponseUtil.unauthorized('User not authenticated');
    }

    // Get post ID from path parameters
    const postId = event.pathParameters?.id;

    if (!postId) {
      return ResponseUtil.badRequest('Post ID is required');
    }

    // Get existing post
    const existingPost = await DynamoDBService.getItem(POSTS_TABLE, { postId }) as Post;

    if (!existingPost) {
      return ResponseUtil.notFound('Post not found');
    }

    // Check permissions (only author or admin can update)
    if (existingPost.authorId !== userId && userRole !== 'admin') {
      return ResponseUtil.forbidden('You do not have permission to update this post');
    }

    // Parse request body
    const body = JSON.parse(event.body || '{}');

    // Validate input
    const { error, value } = validate(updatePostSchema, body);
    if (error) {
      return ResponseUtil.badRequest(error);
    }

    // Build update expression
    const updateExpressions: string[] = [];
    const expressionAttributeNames: any = {};
    const expressionAttributeValues: any = {};

    let index = 0;
    for (const [key, val] of Object.entries(value)) {
      if (val !== undefined) {
        updateExpressions.push(`#attr${index} = :val${index}`);
        expressionAttributeNames[`#attr${index}`] = key;
        expressionAttributeValues[`:val${index}`] = val;
        index++;
      }
    }

    // Always update updatedAt
    updateExpressions.push(`#attr${index} = :val${index}`);
    expressionAttributeNames[`#attr${index}`] = 'updatedAt';
    expressionAttributeValues[`:val${index}`] = new Date().toISOString();
    index++;

    // Update publishedAt if status changes to published
    if (value.status === PostStatus.PUBLISHED && existingPost.status !== PostStatus.PUBLISHED) {
      updateExpressions.push(`#attr${index} = :val${index}`);
      expressionAttributeNames[`#attr${index}`] = 'publishedAt';
      expressionAttributeValues[`:val${index}`] = new Date().toISOString();
    }

    const updateExpression = 'SET ' + updateExpressions.join(', ');

    // Update post
    const updatedPost = await DynamoDBService.updateItem(
      POSTS_TABLE,
      { postId },
      updateExpression,
      expressionAttributeNames,
      expressionAttributeValues
    );

    return ResponseUtil.success({
      post: updatedPost
    });

  } catch (error: any) {
    console.error('Update post error:', error);
    return ResponseUtil.internalServerError('Failed to update post', error.message);
  }
};
