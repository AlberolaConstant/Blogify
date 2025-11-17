import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';

const POSTS_TABLE = process.env.POSTS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get post ID from path parameters
    const postId = event.pathParameters?.id;

    if (!postId) {
      return ResponseUtil.badRequest('Post ID is required');
    }

    // Get post from DynamoDB
    const post = await DynamoDBService.getItem(POSTS_TABLE, { postId });

    if (!post) {
      return ResponseUtil.notFound('Post not found');
    }

    return ResponseUtil.success({
      post
    });

  } catch (error: any) {
    console.error('Get post error:', error);
    return ResponseUtil.internalServerError('Failed to get post', error.message);
  }
};
