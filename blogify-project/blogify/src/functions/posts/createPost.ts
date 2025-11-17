import { APIGatewayProxyHandler } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { validate, createPostSchema } from '../../utils/validators';
import { Post, PostStatus } from '../../models/Post';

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

    // Parse request body
    const body = JSON.parse(event.body || '{}');

    // Validate input
    const { error, value } = validate(createPostSchema, body);
    if (error) {
      return ResponseUtil.badRequest(error);
    }

    // Get user details
    const user = await DynamoDBService.getItem(USERS_TABLE, { userId });
    const authorName = user?.firstName && user?.lastName 
      ? `${user.firstName} ${user.lastName}` 
      : userEmail;

    // Create post
    const now = new Date().toISOString();
    const post: Post = {
      postId: uuidv4(),
      title: value.title,
      content: value.content,
      excerpt: value.excerpt,
      authorId: userId,
      authorName,
      status: value.status || PostStatus.DRAFT,
      tags: value.tags || [],
      categories: value.categories || [],
      featuredImage: value.featuredImage,
      slug: value.slug || generateSlug(value.title),
      metaDescription: value.metaDescription,
      createdAt: now,
      updatedAt: now,
      publishedAt: value.status === PostStatus.PUBLISHED ? now : undefined
    };

    // Save to DynamoDB
    await DynamoDBService.putItem(POSTS_TABLE, post);

    return ResponseUtil.created({
      post
    });

  } catch (error: any) {
    console.error('Create post error:', error);
    return ResponseUtil.internalServerError('Failed to create post', error.message);
  }
};

/**
 * Generate URL-friendly slug from title
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 100);
}
