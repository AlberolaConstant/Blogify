import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { Post } from '../../models/Post';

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

    // Check permissions (only author or admin can delete)
    if (existingPost.authorId !== userId && userRole !== 'admin') {
      return ResponseUtil.forbidden('You do not have permission to delete this post');
    }

    // Delete post
    await DynamoDBService.deleteItem(POSTS_TABLE, { postId });

    return ResponseUtil.success({
      message: 'Post deleted successfully',
      postId
    });

  } catch (error: any) {
    console.error('Delete post error:', error);
    return ResponseUtil.internalServerError('Failed to delete post', error.message);
  }
};
