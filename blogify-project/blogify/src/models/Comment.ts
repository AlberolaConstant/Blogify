export interface Comment {
  commentId: string;
  postId: string;
  userId: string;
  userName?: string;
  content: string;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
}

export enum CommentStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export interface CreateCommentInput {
  postId: string;
  content: string;
}

export interface ModerateCommentInput {
  status: CommentStatus;
  reason?: string;
}

export interface CommentListResponse {
  comments: Comment[];
  nextToken?: string;
}
