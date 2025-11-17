# Blogify Architecture Documentation

## System Overview

Blogify is a serverless headless blogging platform built on AWS, providing a scalable and cost-effective backend for content management. The system uses a microservices architecture with AWS Lambda functions, DynamoDB for data persistence, S3 for media storage, and API Gateway for HTTP endpoints.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Applications                       │
│  (Web Apps, Mobile Apps, Static Site Generators, etc.)         │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      │ HTTPS
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AWS API Gateway                             │
│  - RESTful API Endpoints                                        │
│  - Request Validation                                           │
│  - CORS Configuration                                           │
│  - Custom Authorizer                                            │
└─────────────────────┬───────────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┬──────────────┐
        │             │             │              │
        ▼             ▼             ▼              ▼
┌──────────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐
│ Auth Lambda  │ │Posts     │ │Media     │ │Comments   │
│ Functions    │ │Lambda    │ │Lambda    │ │Lambda     │
│ - Register   │ │Functions │ │Functions │ │Functions  │
│ - Login      │ │- Create  │ │- Upload  │ │- Create   │
│ - Authorize  │ │- Read    │ │- Get     │ │- List     │
│              │ │- Update  │ │          │ │- Moderate │
│              │ │- Delete  │ │          │ │           │
│              │ │- List    │ │          │ │           │
│              │ │- Search  │ │          │ │           │
└──────┬───────┘ └────┬─────┘ └────┬─────┘ └─────┬─────┘
       │              │            │             │
       │              │            │             │
       ▼              ▼            │             ▼
┌──────────────────────────────────┤      ┌─────────────────┐
│       DynamoDB Tables            │      │  S3 Bucket      │
│  ┌─────────────────────────┐    │      │  - Media Files  │
│  │ Users Table             │    │      │  - Images       │
│  │ PK: userId              │    │      │  - Videos       │
│  │ GSI: EmailIndex         │    │      │  - Documents    │
│  └─────────────────────────┘    │      └─────────────────┘
│                                  │
│  ┌─────────────────────────┐    │
│  │ Posts Table             │    │
│  │ PK: postId              │    │
│  │ GSI: AuthorIndex        │◄───┘
│  │ GSI: StatusIndex        │
│  └─────────────────────────┘
│
│  ┌─────────────────────────┐
│  │ Comments Table          │
│  │ PK: commentId           │
│  │ GSI: PostIndex          │
│  └─────────────────────────┘
│
│  ┌─────────────────────────┐
│  │ Media Table             │
│  │ PK: mediaId             │
│  └─────────────────────────┘
└──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│      CloudWatch Logs             │
│  - Lambda Execution Logs         │
│  - API Gateway Access Logs       │
│  - Error Tracking                │
└──────────────────────────────────┘
```

## Component Details

### 1. API Gateway

**Purpose**: Entry point for all HTTP requests

**Features**:
- RESTful API endpoints
- Request validation
- CORS support for cross-origin requests
- Custom JWT authorizer for authentication
- Request throttling and rate limiting
- API versioning support

**Endpoints Structure**:
```
/auth
  POST /register
  POST /login
/posts
  POST /
  GET /{id}
  PUT /{id}
  DELETE /{id}
  GET /
  GET /search
/media
  POST /upload
  GET /{id}
/posts/{postId}/comments
  POST /
  GET /
/comments/{id}
  PUT /moderate
```

### 2. Lambda Functions

**Runtime**: Node.js 18.x with TypeScript

#### Authentication Functions
- **register**: Creates new user accounts with hashed passwords
- **login**: Authenticates users and returns JWT tokens
- **authorizer**: Custom authorizer that validates JWT tokens for protected endpoints

#### Post Management Functions
- **createPost**: Creates new blog posts with metadata
- **getPost**: Retrieves a single post by ID
- **updatePost**: Updates existing posts (author/admin only)
- **deletePost**: Deletes posts (author/admin only)
- **listPosts**: Lists posts with pagination and filters
- **searchPosts**: Searches posts by keywords, tags, or categories

#### Media Functions
- **uploadMedia**: Generates presigned S3 URLs for file uploads
- **getMedia**: Retrieves media metadata and download URLs

#### Comment Functions
- **createComment**: Creates comments on posts
- **listComments**: Lists comments for a specific post
- **moderateComment**: Approves or rejects comments (admin/editor only)

**Configuration**:
- Memory: 256 MB
- Timeout: 30 seconds
- Concurrency: Managed by AWS (auto-scaling)

### 3. DynamoDB Tables

#### Users Table
```
Primary Key: userId (String)
Attributes:
  - email (String) - unique
  - password (String) - bcrypt hashed
  - role (String) - admin|editor|guest
  - firstName (String)
  - lastName (String)
  - bio (String)
  - avatar (String)
  - createdAt (ISO 8601 String)
  - updatedAt (ISO 8601 String)

Global Secondary Indexes:
  - EmailIndex: email (PK)
```

#### Posts Table
```
Primary Key: postId (String)
Attributes:
  - title (String)
  - content (String)
  - excerpt (String)
  - authorId (String)
  - authorName (String)
  - status (String) - draft|published|archived
  - tags (String Array)
  - categories (String Array)
  - featuredImage (String)
  - slug (String)
  - metaDescription (String)
  - createdAt (ISO 8601 String)
  - updatedAt (ISO 8601 String)
  - publishedAt (ISO 8601 String)

Global Secondary Indexes:
  - AuthorIndex: authorId (PK), createdAt (SK)
  - StatusIndex: status (PK), createdAt (SK)
```

#### Comments Table
```
Primary Key: commentId (String)
Attributes:
  - postId (String)
  - userId (String)
  - userName (String)
  - content (String)
  - status (String) - pending|approved|rejected
  - createdAt (ISO 8601 String)
  - updatedAt (ISO 8601 String)

Global Secondary Indexes:
  - PostIndex: postId (PK), createdAt (SK)
```

#### Media Table
```
Primary Key: mediaId (String)
Attributes:
  - fileName (String)
  - fileType (String)
  - fileSize (Number)
  - s3Key (String)
  - s3Bucket (String)
  - url (String)
  - uploadedBy (String)
  - postId (String)
  - altText (String)
  - caption (String)
  - createdAt (ISO 8601 String)
```

**Billing Mode**: PAY_PER_REQUEST (on-demand)
- Automatically scales with traffic
- No need to provision capacity
- Pay only for actual usage

### 4. S3 Bucket

**Purpose**: Media file storage

**Configuration**:
- Public read access for GET operations
- CORS enabled for cross-origin uploads
- Versioning: Optional (can be enabled)
- Lifecycle policies: Can be configured for cost optimization

**Folder Structure**:
```
media/
  {userId}/
    {mediaId}.{extension}
```

**Security**:
- Presigned URLs for uploads (5 minutes expiry)
- Presigned URLs for downloads (1 hour expiry)
- No direct public write access

### 5. CloudWatch

**Monitoring**:
- Lambda function metrics (invocations, errors, duration)
- DynamoDB metrics (read/write capacity, throttles)
- API Gateway metrics (requests, latency, errors)

**Logging**:
- All Lambda function logs
- API Gateway access logs
- Error tracking and debugging

## Data Flow

### 1. User Registration Flow

```
Client → API Gateway → register Lambda → DynamoDB (Users Table) → Response
```

1. Client sends registration data (email, password, etc.)
2. API Gateway validates request format
3. Register Lambda function:
   - Validates input (email format, password strength)
   - Checks if email already exists (query EmailIndex)
   - Hashes password with bcrypt
   - Creates user record in DynamoDB
   - Generates JWT token
4. Returns token and user data to client

### 2. Create Post Flow (Authenticated)

```
Client → API Gateway → Custom Authorizer → createPost Lambda → DynamoDB (Posts Table) → Response
```

1. Client sends post data with Bearer token
2. API Gateway invokes custom authorizer
3. Authorizer Lambda validates JWT token
4. If valid, API Gateway forwards request to createPost
5. CreatePost Lambda:
   - Validates post data
   - Gets author information from context
   - Creates post record in DynamoDB
6. Returns created post to client

### 3. Media Upload Flow

```
Client → API Gateway → uploadMedia Lambda → S3 (generate presigned URL) → Client uploads to S3
```

1. Client requests upload URL with file metadata
2. UploadMedia Lambda:
   - Validates file metadata
   - Generates unique S3 key
   - Creates presigned upload URL
   - Saves metadata to Media Table
3. Client receives presigned URL
4. Client uploads file directly to S3 using presigned URL
5. File is accessible via public URL

## Security Architecture

### Authentication & Authorization

**JWT Tokens**:
- Generated on login/registration
- Contains: userId, email, role
- Expiry: 24 hours (configurable)
- Secret: Stored in environment variable

**Custom Authorizer**:
- Validates JWT signature
- Checks token expiration
- Extracts user context (userId, email, role)
- Caches authorization decisions (5 minutes)

**Role-Based Access Control**:
- **Guest**: Can create posts, comments
- **Editor**: Guest permissions + moderate comments
- **Admin**: All permissions + delete any content

### Data Security

**Passwords**:
- Hashed with bcrypt (10 salt rounds)
- Never stored or transmitted in plain text

**API Security**:
- HTTPS only (enforced by API Gateway)
- CORS properly configured
- Rate limiting via API Gateway
- Input validation on all endpoints

**Database Security**:
- IAM roles for Lambda access
- Principle of least privilege
- No direct public access to DynamoDB

**S3 Security**:
- Private bucket
- Presigned URLs for controlled access
- Time-limited upload/download URLs

## Scalability Design

### Horizontal Scaling

**Lambda**:
- Auto-scales based on request volume
- No pre-provisioned capacity needed
- Concurrent execution limit: 1000 (default, can be increased)

**DynamoDB**:
- On-demand billing mode
- Automatically scales read/write capacity
- No capacity planning required

**API Gateway**:
- Managed service, automatically scales
- Default limits: 10,000 requests/second

### Performance Optimizations

**DynamoDB Indexes**:
- AuthorIndex: Fast queries for posts by author
- StatusIndex: Efficient filtering by post status
- PostIndex: Quick comment retrieval for posts
- EmailIndex: Fast user lookup by email

**Lambda Optimizations**:
- Warm start optimization (connection reuse)
- Right-sized memory allocation (256 MB)
- Efficient data access patterns
- Minimal cold start impact

**Caching Strategies**:
- API Gateway response caching (optional)
- Lambda authorizer caching (5 minutes)
- CloudFront for S3 media delivery (optional)

## Cost Optimization

### Current Setup

**Free Tier Eligible**:
- Lambda: 1M requests/month
- DynamoDB: 25 GB storage, 25 WCU/RCU
- S3: 5 GB storage, 20K GET, 2K PUT
- API Gateway: 1M API calls/month

**Estimated Monthly Cost** (after free tier):
- Lambda: $0.20 per 1M requests
- DynamoDB: $1.25 per GB/month
- S3: $0.023 per GB/month
- API Gateway: $1.00 per 1M requests

**Total for small blog**: $5-20/month

### Cost Optimization Strategies

1. **DynamoDB**:
   - Use on-demand billing for unpredictable traffic
   - Switch to provisioned capacity for consistent high traffic
   - Enable TTL for temporary data

2. **Lambda**:
   - Optimize memory allocation
   - Reduce execution time
   - Use Lambda layers for shared dependencies

3. **S3**:
   - Enable lifecycle policies (move old files to Glacier)
   - Compress large files
   - Use CloudFront CDN to reduce GET requests

4. **API Gateway**:
   - Enable caching for frequently accessed endpoints
   - Use WebSocket API for real-time features (cheaper)

## Disaster Recovery

### Backup Strategy

**DynamoDB**:
- Point-in-time recovery (PITR) enabled
- Continuous backups for 35 days
- On-demand backups for long-term retention

**S3**:
- Versioning enabled (optional)
- Cross-region replication (optional)
- Lifecycle policies for archival

### Recovery Procedures

**Lambda Functions**:
- Version control with Git
- Infrastructure as Code (serverless.yml)
- Quick redeployment capability

**Database Recovery**:
- Restore from PITR backup
- Restore from on-demand backup
- RTO: < 1 hour, RPO: < 5 minutes

## Monitoring & Alerting

### Key Metrics

**Lambda**:
- Invocation count
- Error rate
- Duration (p50, p95, p99)
- Concurrent executions

**DynamoDB**:
- Read/write capacity usage
- Throttled requests
- System errors

**API Gateway**:
- Request count
- 4XX/5XX errors
- Latency

### Recommended Alarms

1. Lambda error rate > 5%
2. API Gateway 5XX errors > 10 in 5 minutes
3. DynamoDB throttled requests > 0
4. Lambda concurrent executions > 80% of limit

## Future Enhancements

### Phase 2 (Short-term)
- Amazon OpenSearch for advanced full-text search
- SNS for email notifications
- SES for transactional emails
- CloudFront CDN for media delivery
- AWS WAF for enhanced security

### Phase 3 (Long-term)
- Multi-region deployment
- GraphQL API alongside REST
- Real-time collaboration with WebSockets
- AI-powered content recommendations
- Advanced analytics dashboard
- Scheduled post publishing
- Content versioning and drafts

## Compliance & Best Practices

### AWS Well-Architected Framework

**Operational Excellence**:
- Infrastructure as Code
- Automated deployments
- Comprehensive logging

**Security**:
- Encryption in transit (HTTPS)
- Encryption at rest (DynamoDB, S3)
- Principle of least privilege
- JWT-based authentication

**Reliability**:
- Auto-scaling components
- No single point of failure
- Multi-AZ deployment (DynamoDB, Lambda)
- Regular backups

**Performance Efficiency**:
- Serverless architecture
- On-demand scaling
- Efficient data access patterns

**Cost Optimization**:
- Pay-per-use pricing
- Right-sized resources
- On-demand billing mode

---

**Document Version**: 1.0  
**Last Updated**: November 2024  
**Maintained By**: Blogify Team
