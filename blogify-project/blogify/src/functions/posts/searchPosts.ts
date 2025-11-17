import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { ResponseUtil } from '../../utils/response';
import { Post } from '../../models/Post';

const POSTS_TABLE = process.env.POSTS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const queryParams = event.queryStringParameters || {};
    const searchQuery = queryParams.q?.toLowerCase();
    const tag = queryParams.tag?.toLowerCase();
    const category = queryParams.category?.toLowerCase();
    const limit = parseInt(queryParams.limit || '20');

    if (!searchQuery && !tag && !category) {
      return ResponseUtil.badRequest('Search query (q), tag, or category is required');
    }

    // Scan all posts (for simple search)
    // Note: For production, consider using Amazon OpenSearch or Algolia
    const result = await DynamoDBService.scan(POSTS_TABLE);

    let posts = result.items as Post[];

    // Filter by search query
    if (searchQuery) {
      posts = posts.filter(post => {
        const titleMatch = post.title?.toLowerCase().includes(searchQuery);
        const contentMatch = post.content?.toLowerCase().includes(searchQuery);
        const excerptMatch = post.excerpt?.toLowerCase().includes(searchQuery);
        return titleMatch || contentMatch || excerptMatch;
      });
    }

    // Filter by tag
    if (tag) {
      posts = posts.filter(post => 
        post.tags?.some(t => t.toLowerCase() === tag)
      );
    }

    // Filter by category
    if (category) {
      posts = posts.filter(post => 
        post.categories?.some(c => c.toLowerCase() === category)
      );
    }

    // Sort by relevance (posts with query in title first) and date
    if (searchQuery) {
      posts.sort((a, b) => {
        const aInTitle = a.title?.toLowerCase().includes(searchQuery) ? 1 : 0;
        const bInTitle = b.title?.toLowerCase().includes(searchQuery) ? 1 : 0;
        
        if (aInTitle !== bInTitle) {
          return bInTitle - aInTitle;
        }
        
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    } else {
      posts.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    // Limit results
    const limitedPosts = posts.slice(0, limit);

    return ResponseUtil.success({
      posts: limitedPosts,
      count: limitedPosts.length,
      total: posts.length
    });

  } catch (error: any) {
    console.error('Search posts error:', error);
    return ResponseUtil.internalServerError('Failed to search posts', error.message);
  }
};
