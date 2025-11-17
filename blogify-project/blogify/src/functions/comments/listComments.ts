import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { CommentStatus } from '../../models/Comment';

const COMMENTS_TABLE = process.env.COMMENTS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get post ID from path parameters
    const postId = event.pathParameters?.postId;

    if (!postId) {
      return ResponseUtil.badRequest('Post ID is required');
    }

    const queryParams = event.queryStringParameters || {};
    const status = queryParams.status as CommentStatus;
    const limit = parseInt(queryParams.limit || '50');
    const nextToken = queryParams.nextToken;

    // Parse nextToken if provided
    const exclusiveStartKey = nextToken ? JSON.parse(Buffer.from(nextToken, 'base64').toString()) : undefined;

    // Query comments by postId
    const result = await DynamoDBService.query(
      COMMENTS_TABLE,
      '#postId = :postId',
      { '#postId': 'postId' },
      { ':postId': postId },
      'PostIndex',
      limit,
      exclusiveStartKey,
      true // Sort by oldest first
    );

    let comments = result.items;

    // Filter by status if provided
    if (status) {
      comments = comments.filter(comment => comment.status === status);
    }

    // Encode next token
    const responseNextToken = result.lastEvaluatedKey 
      ? Buffer.from(JSON.stringify(result.lastEvaluatedKey)).toString('base64')
      : undefined;

    return ResponseUtil.success({
      comments,
      nextToken: responseNextToken,
      count: comments.length
    });

  } catch (error: any) {
    console.error('List comments error:', error);
    return ResponseUtil.internalServerError('Failed to list comments', error.message);
  }
};
