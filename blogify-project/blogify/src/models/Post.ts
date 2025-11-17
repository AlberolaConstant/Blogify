export interface Post {
  postId: string;
  title: string;
  content: string;
  excerpt?: string;
  authorId: string;
  authorName?: string;
  status: PostStatus;
  tags?: string[];
  categories?: string[];
  featuredImage?: string;
  slug?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export enum PostStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived'
}

export interface CreatePostInput {
  title: string;
  content: string;
  excerpt?: string;
  status?: PostStatus;
  tags?: string[];
  categories?: string[];
  featuredImage?: string;
  slug?: string;
  metaDescription?: string;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  excerpt?: string;
  status?: PostStatus;
  tags?: string[];
  categories?: string[];
  featuredImage?: string;
  slug?: string;
  metaDescription?: string;
}

export interface PostListResponse {
  posts: Post[];
  nextToken?: string;
  total?: number;
}

export interface PostQuery {
  authorId?: string;
  status?: PostStatus;
  tags?: string;
  limit?: number;
  nextToken?: string;
}
