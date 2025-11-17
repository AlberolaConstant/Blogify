import * as Joi from 'joi';
import { UserRole } from '../models/User';
import { PostStatus } from '../models/Post';
import { CommentStatus } from '../models/Comment';

/**
 * User validation schemas
 */
export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firstName: Joi.string().optional(),
  lastName: Joi.string().optional(),
  role: Joi.string().valid(...Object.values(UserRole)).optional()
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

/**
 * Post validation schemas
 */
export const createPostSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  content: Joi.string().min(1).required(),
  excerpt: Joi.string().max(500).optional(),
  status: Joi.string().valid(...Object.values(PostStatus)).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  categories: Joi.array().items(Joi.string()).optional(),
  featuredImage: Joi.string().uri().optional(),
  slug: Joi.string().pattern(/^[a-z0-9-]+$/).optional(),
  metaDescription: Joi.string().max(160).optional()
});

export const updatePostSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  content: Joi.string().min(1).optional(),
  excerpt: Joi.string().max(500).optional(),
  status: Joi.string().valid(...Object.values(PostStatus)).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  categories: Joi.array().items(Joi.string()).optional(),
  featuredImage: Joi.string().uri().optional(),
  slug: Joi.string().pattern(/^[a-z0-9-]+$/).optional(),
  metaDescription: Joi.string().max(160).optional()
});

/**
 * Comment validation schemas
 */
export const createCommentSchema = Joi.object({
  content: Joi.string().min(1).max(1000).required()
});

export const moderateCommentSchema = Joi.object({
  status: Joi.string().valid(...Object.values(CommentStatus)).required(),
  reason: Joi.string().optional()
});

/**
 * Media validation schemas
 */
export const uploadMediaSchema = Joi.object({
  fileName: Joi.string().required(),
  fileType: Joi.string().required(),
  fileSize: Joi.number().max(10 * 1024 * 1024).required(), // Max 10MB
  postId: Joi.string().optional(),
  altText: Joi.string().optional(),
  caption: Joi.string().optional()
});

/**
 * Validate data against schema
 */
export function validate(schema: Joi.ObjectSchema, data: any): { error?: string; value?: any } {
  const { error, value } = schema.validate(data, { abortEarly: false });
  
  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    return { error: errorMessage };
  }
  
  return { value };
}
