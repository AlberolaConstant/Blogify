# Blogify API Documentation

Base URL (after deployment): `https://<api-id>.execute-api.<region>.amazonaws.com/<stage>`

## Table of Contents
1. [Authentication](#authentication)
2. [Posts](#posts)
3. [Media](#media)
4. [Comments](#comments)
5. [Error Handling](#error-handling)

---

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt-token>
```

### Register User

**Endpoint:** `POST /auth/register`

**Description:** Register a new user account

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "guest"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@example.com",
      "role": "guest",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Validation Rules:**
- Email: Valid email format required
- Password: Minimum 8 characters, must contain uppercase, lowercase, and number
- Role: Optional, one of: `admin`, `editor`, `guest` (default: `guest`)

---

### Login

**Endpoint:** `POST /auth/login`

**Description:** Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@example.com",
      "role": "guest",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

## Posts

### Create Post

**Endpoint:** `POST /posts`

**Authentication:** Required

**Description:** Create a new blog post

**Request Body:**
```json
{
  "title": "My First Blog Post",
  "content": "This is the full content of my blog post...",
  "excerpt": "A brief summary of the post",
  "status": "draft",
  "tags": ["technology", "aws", "serverless"],
  "categories": ["Tech"],
  "featuredImage": "https://bucket.s3.amazonaws.com/image.jpg",
  "slug": "my-first-blog-post",
  "metaDescription": "SEO description for the post"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "post": {
      "postId": "post-123",
      "title": "My First Blog Post",
      "content": "This is the full content...",
      "excerpt": "A brief summary",
      "authorId": "user-123",
      "authorName": "John Doe",
      "status": "draft",
      "tags": ["technology", "aws", "serverless"],
      "categories": ["Tech"],
      "featuredImage": "https://bucket.s3.amazonaws.com/image.jpg",
      "slug": "my-first-blog-post",
      "metaDescription": "SEO description",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Status Values:**
- `draft`: Post is not published (default)
- `published`: Post is live and visible
- `archived`: Post is archived

---

### Get Post

**Endpoint:** `GET /posts/{id}`

**Authentication:** Not required

**Description:** Retrieve a single post by ID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "post": {
      "postId": "post-123",
      "title": "My First Blog Post",
      "content": "Full content...",
      "authorId": "user-123",
      "authorName": "John Doe",
      "status": "published",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "publishedAt": "2024-01-15T12:00:00.000Z"
    }
  }
}
```

---

### Update Post

**Endpoint:** `PUT /posts/{id}`

**Authentication:** Required (author or admin only)

**Description:** Update an existing post

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "status": "published",
  "tags": ["technology", "cloud"]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "post": {
      "postId": "post-123",
      "title": "Updated Title",
      "content": "Updated content...",
      "status": "published",
      "updatedAt": "2024-01-15T14:00:00.000Z",
      "publishedAt": "2024-01-15T14:00:00.000Z"
    }
  }
}
```

---

### Delete Post

**Endpoint:** `DELETE /posts/{id}`

**Authentication:** Required (author or admin only)

**Description:** Delete a post permanently

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": "Post deleted successfully",
    "postId": "post-123"
  }
}
```

---

### List Posts

**Endpoint:** `GET /posts`

**Authentication:** Not required

**Description:** List posts with pagination and filters

**Query Parameters:**
- `authorId` (optional): Filter by author ID
- `status` (optional): Filter by status (`draft`, `published`, `archived`)
- `limit` (optional): Number of posts per page (default: 20, max: 100)
- `nextToken` (optional): Pagination token from previous response

**Example Request:**
```
GET /posts?status=published&limit=10
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "postId": "post-123",
        "title": "Post Title",
        "excerpt": "Brief summary...",
        "authorId": "user-123",
        "authorName": "John Doe",
        "status": "published",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "nextToken": "eyJwb3N0SWQiOiJwb3N0LTEyMyJ9",
    "count": 10
  }
}
```

---

### Search Posts

**Endpoint:** `GET /posts/search`

**Authentication:** Not required

**Description:** Search posts by keywords, tags, or categories

**Query Parameters:**
- `q` (optional): Search query for title/content
- `tag` (optional): Filter by specific tag
- `category` (optional): Filter by specific category
- `limit` (optional): Number of results (default: 20)

**Example Request:**
```
GET /posts/search?q=serverless&tag=aws&limit=5
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "postId": "post-123",
        "title": "Serverless Architecture with AWS",
        "excerpt": "Learn about serverless...",
        "tags": ["aws", "serverless"],
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "count": 1,
    "total": 1
  }
}
```

---

## Media

### Upload Media

**Endpoint:** `POST /media/upload`

**Authentication:** Required

**Description:** Generate presigned URL for uploading media to S3

**Request Body:**
```json
{
  "fileName": "image.jpg",
  "fileType": "image/jpeg",
  "fileSize": 1024000,
  "postId": "post-123",
  "altText": "Description of the image",
  "caption": "Image caption"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "mediaId": "media-123",
    "uploadUrl": "https://bucket.s3.amazonaws.com/media/user-123/media-123.jpg?X-Amz-Signature=...",
    "media": {
      "mediaId": "media-123",
      "fileName": "image.jpg",
      "fileType": "image/jpeg",
      "fileSize": 1024000,
      "s3Key": "media/user-123/media-123.jpg",
      "url": "https://bucket.s3.amazonaws.com/media/user-123/media-123.jpg",
      "uploadedBy": "user-123",
      "postId": "post-123",
      "altText": "Description",
      "caption": "Image caption",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Upload Process:**
1. Call this endpoint to get presigned URL
2. Use the `uploadUrl` to PUT your file directly to S3
3. File will be accessible via the `url` in the response

**Example Upload to S3:**
```bash
curl -X PUT \
  -H "Content-Type: image/jpeg" \
  --upload-file image.jpg \
  "<uploadUrl from response>"
```

---

### Get Media

**Endpoint:** `GET /media/{id}`

**Authentication:** Not required

**Description:** Get media metadata and download URL

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "media": {
      "mediaId": "media-123",
      "fileName": "image.jpg",
      "fileType": "image/jpeg",
      "url": "https://bucket.s3.amazonaws.com/media/user-123/media-123.jpg",
      "downloadUrl": "https://bucket.s3.amazonaws.com/media/user-123/media-123.jpg?X-Amz-Signature=...",
      "uploadedBy": "user-123",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

## Comments

### Create Comment

**Endpoint:** `POST /posts/{postId}/comments`

**Authentication:** Required

**Description:** Add a comment to a post

**Request Body:**
```json
{
  "content": "Great article! Thanks for sharing."
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "comment": {
      "commentId": "comment-123",
      "postId": "post-123",
      "userId": "user-123",
      "userName": "John Doe",
      "content": "Great article!",
      "status": "pending",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Comment Status:**
- `pending`: Awaiting moderation (default)
- `approved`: Visible to public
- `rejected`: Hidden from public

---

### List Comments

**Endpoint:** `GET /posts/{postId}/comments`

**Authentication:** Not required

**Description:** List comments for a specific post

**Query Parameters:**
- `status` (optional): Filter by status
- `limit` (optional): Number of comments (default: 50)
- `nextToken` (optional): Pagination token

**Example Request:**
```
GET /posts/post-123/comments?status=approved&limit=20
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "comments": [
      {
        "commentId": "comment-123",
        "postId": "post-123",
        "userId": "user-123",
        "userName": "John Doe",
        "content": "Great article!",
        "status": "approved",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "count": 1
  }
}
```

---

### Moderate Comment

**Endpoint:** `PUT /comments/{id}/moderate`

**Authentication:** Required (admin or editor only)

**Description:** Approve or reject a comment

**Request Body:**
```json
{
  "status": "approved",
  "reason": "Comment meets guidelines"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "comment": {
      "commentId": "comment-123",
      "status": "approved",
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

---

## Error Handling

All errors follow a consistent format:

**Error Response:**
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "details": "Additional error details (if available)"
  }
}
```

### HTTP Status Codes

- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `204 No Content`: Successful request with no content to return
- `400 Bad Request`: Invalid request parameters or body
- `401 Unauthorized`: Missing or invalid authentication token
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource already exists
- `500 Internal Server Error`: Server error

### Common Error Examples

**401 Unauthorized:**
```json
{
  "success": false,
  "error": {
    "message": "Invalid or expired token"
  }
}
```

**400 Bad Request:**
```json
{
  "success": false,
  "error": {
    "message": "\"email\" must be a valid email"
  }
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": {
    "message": "You do not have permission to update this post"
  }
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "message": "Post not found"
  }
}
```

---

## Rate Limiting

API Gateway implements default rate limiting:
- **Burst**: 5,000 requests per second
- **Steady-state**: 10,000 requests per second

For production use, consider implementing custom rate limiting based on your requirements.

---

## CORS

CORS is enabled for all endpoints with the following configuration:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Credentials: true`
- Supported methods: GET, POST, PUT, DELETE, OPTIONS

---

## Postman Collection

A Postman collection is available in the `docs/` folder with pre-configured requests for all endpoints. Import it to quickly test the API.

---

## Support

For API support or questions, please contact the development team or open an issue on GitHub.
