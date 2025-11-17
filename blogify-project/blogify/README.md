# Blogify - Headless Blogging Platform

A scalable, serverless headless blogging platform built with AWS Lambda, DynamoDB, S3, and the Serverless Framework using TypeScript.

## 🚀 Features

### Core Features
- ✅ **User Authentication & Authorization**: Secure JWT-based authentication with role-based access control (Admin, Editor, Guest)
- ✅ **Content Management**: Full CRUD operations for blog posts with rich metadata support
- ✅ **Media Management**: Upload and retrieve media files (images, videos) using AWS S3
- ✅ **RESTful API**: Well-designed API endpoints via AWS API Gateway
- ✅ **Comment System**: Create and moderate reader comments on posts
- ✅ **Search Functionality**: Search posts by keywords, tags, and categories

### Architecture Highlights
- **Serverless**: Built entirely on AWS Lambda for auto-scaling and cost efficiency
- **NoSQL Database**: DynamoDB for fast, scalable data storage
- **Object Storage**: S3 for media file storage with presigned URLs
- **TypeScript**: Fully typed codebase for better development experience
- **Security**: JWT tokens, custom API Gateway authorizers, and role-based permissions

## 📁 Project Structure

```
blogify/
├── src/
│   ├── functions/          # Lambda function handlers
│   │   ├── auth/          # Authentication functions
│   │   ├── posts/         # Post management functions
│   │   ├── media/         # Media upload/retrieval functions
│   │   └── comments/      # Comment functions
│   ├── models/            # TypeScript interfaces and types
│   ├── services/          # Reusable service classes
│   ├── middleware/        # Custom middleware
│   └── utils/             # Utility functions and validators
├── docs/                  # Documentation
├── tests/                 # Test files
├── serverless.yml         # Serverless Framework configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies and scripts
```

## 🛠️ Prerequisites

- Node.js 18.x or higher
- npm or yarn
- AWS Account with CLI configured
- Serverless Framework CLI (`npm install -g serverless`)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blogify
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure AWS credentials**
   ```bash
   aws configure
   ```

4. **Set environment variables** (optional)
   Create a `.env` file:
   ```
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRATION=24h
   ```

## 🚀 Deployment

### Deploy to Development
```bash
npm run deploy:dev
```

### Deploy to Production
```bash
npm run deploy:prod
```

### Remove deployment
```bash
npm run remove:dev
# or
npm run remove:prod
```

## 💻 Local Development

Run the API locally using serverless-offline:

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## 📖 API Documentation

See [API.md](docs/API.md) for detailed API documentation.

### Quick API Overview

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

#### Posts
- `POST /posts` - Create post (authenticated)
- `GET /posts/{id}` - Get single post
- `PUT /posts/{id}` - Update post (authenticated)
- `DELETE /posts/{id}` - Delete post (authenticated)
- `GET /posts` - List posts with pagination
- `GET /posts/search` - Search posts

#### Media
- `POST /media/upload` - Upload media (authenticated)
- `GET /media/{id}` - Get media with download URL

#### Comments
- `POST /posts/{postId}/comments` - Create comment (authenticated)
- `GET /posts/{postId}/comments` - List comments
- `PUT /comments/{id}/moderate` - Moderate comment (admin/editor only)

## 🧪 Testing

Run tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

Watch mode:
```bash
npm run test:watch
```

## 🏗️ Architecture

### AWS Services Used
- **Lambda**: Serverless compute for all API endpoints
- **API Gateway**: HTTP API endpoints with custom authorizers
- **DynamoDB**: NoSQL database for users, posts, comments, and media metadata
- **S3**: Object storage for media files
- **CloudWatch**: Logging and monitoring

### Database Design

#### Users Table
- Primary Key: `userId`
- Global Secondary Index: `EmailIndex` (email)

#### Posts Table
- Primary Key: `postId`
- GSI: `AuthorIndex` (authorId, createdAt)
- GSI: `StatusIndex` (status, createdAt)

#### Comments Table
- Primary Key: `commentId`
- GSI: `PostIndex` (postId, createdAt)

#### Media Table
- Primary Key: `mediaId`

## 🔒 Security

- JWT token authentication for protected endpoints
- Custom API Gateway authorizer for request validation
- Role-based access control (RBAC)
- Password hashing with bcrypt
- CORS enabled for frontend integration
- Presigned URLs for secure S3 access

## 📈 Scalability Considerations

- **DynamoDB**: Auto-scaling with PAY_PER_REQUEST billing mode
- **Lambda**: Automatic scaling based on request volume
- **S3**: Unlimited storage capacity
- **API Gateway**: Built-in throttling and rate limiting
- **Caching**: API Gateway caching can be enabled for frequently accessed endpoints

## 🎯 Performance Optimizations

1. **DynamoDB Indexes**: Strategic GSIs for efficient queries
2. **Lambda Memory**: Optimized at 256MB for balance between cost and performance
3. **Presigned URLs**: Direct S3 upload/download to reduce Lambda processing
4. **Pagination**: Cursor-based pagination for large datasets
5. **Connection Reuse**: AWS SDK connection pooling

## 🔄 Future Enhancements

- [ ] Elasticsearch integration for advanced search
- [ ] CloudFront CDN for media delivery
- [ ] SNS notifications for subscribers
- [ ] Email notifications via SES
- [ ] Analytics dashboard
- [ ] Scheduled post publishing
- [ ] Draft autosave
- [ ] Multi-language support

## 📝 License

MIT License - see LICENSE file for details

## 👥 Contributors

Blogify Team

## 📧 Support

For issues and questions, please open an issue on GitHub or contact support@blogify.com
