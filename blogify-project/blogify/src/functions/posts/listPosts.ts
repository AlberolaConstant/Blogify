import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { PostStatus } from '../../models/Post';

const POSTS_TABLE = process.env.POSTS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const queryParams = event.queryStringParameters || {};
    const authorId = queryParams.authorId;
    const status = queryParams.status as PostStatus;
    const limit = parseInt(queryParams.limit || '20');
    const nextToken = queryParams.nextToken;

    let result;

    // Parse nextToken if provided
    const exclusiveStartKey = nextToken ? JSON.parse(Buffer.from(nextToken, 'base64').toString()) : undefined;

    if (authorId) {
      // Query by author
      result = await DynamoDBService.query(
        POSTS_TABLE,
        '#authorId = :authorId',
        { '#authorId': 'authorId' },
        { ':authorId': authorId },
        'AuthorIndex',
        limit,
        exclusiveStartKey,
        false // Sort by newest first
      );
    } else if (status) {
      // Query by status
      result = await DynamoDBService.query(
        POSTS_TABLE,
        '#status = :status',
        { '#status': 'status' },
        { ':status': status },
        'StatusIndex',
        limit,
        exclusiveStartKey,
        false // Sort by newest first
      );
    } else {
      // Scan all posts (not recommended for production with large datasets)
      result = await DynamoDBService.scan(
        POSTS_TABLE,
        undefined,
        undefined,
        undefined,
        limit,
        exclusiveStartKey
      );
    }

    // Sort by createdAt descending
    const posts = result.items.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // Encode next token
    const responseNextToken = result.lastEvaluatedKey 
      ? Buffer.from(JSON.stringify(result.lastEvaluatedKey)).toString('base64')
      : undefined;

    return ResponseUtil.success({
      posts,
      nextToken: responseNextToken,
      count: posts.length
    });

  } catch (error: any) {
    console.error('List posts error:', error);
    return ResponseUtil.internalServerError('Failed to list posts', error.message);
  }
};
