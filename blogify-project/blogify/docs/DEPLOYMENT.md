# Blogify Deployment Guide

This guide will walk you through deploying the Blogify backend to AWS using the Serverless Framework.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [AWS Setup](#aws-setup)
3. [Environment Configuration](#environment-configuration)
4. [Deployment Steps](#deployment-steps)
5. [Post-Deployment](#post-deployment)
6. [Troubleshooting](#troubleshooting)
7. [Rollback](#rollback)
8. [CI/CD Setup](#cicd-setup)

---

## Prerequisites

### Required Software
- **Node.js**: Version 18.x or higher
  ```bash
  node --version
  ```

- **npm**: Version 8.x or higher
  ```bash
  npm --version
  ```

- **Serverless Framework**: Version 3.x
  ```bash
  npm install -g serverless
  serverless --version
  ```

- **AWS CLI**: Version 2.x
  ```bash
  aws --version
  ```

### Required AWS Permissions

Your AWS IAM user needs the following permissions:
- CloudFormation (full access)
- S3 (full access)
- Lambda (full access)
- API Gateway (full access)
- DynamoDB (full access)
- IAM (role creation and attachment)
- CloudWatch Logs (create and write)

**Recommended**: Use the `AdministratorAccess` policy for initial setup, then restrict permissions for production.

---

## AWS Setup

### 1. Create AWS Account

If you don't have an AWS account:
1. Go to [aws.amazon.com](https://aws.amazon.com)
2. Click "Create an AWS Account"
3. Follow the registration process
4. Set up billing alerts (recommended)

### 2. Configure AWS CLI

```bash
# Configure AWS credentials
aws configure

# You'll be prompted for:
# AWS Access Key ID: <your-access-key>
# AWS Secret Access Key: <your-secret-key>
# Default region name: us-east-1 (or your preferred region)
# Default output format: json
```

### 3. Verify AWS Configuration

```bash
# Test AWS credentials
aws sts get-caller-identity

# Expected output:
# {
#     "UserId": "AIDXXXXXXXXXXXXXXXXX",
#     "Account": "123456789012",
#     "Arn": "arn:aws:iam::123456789012:user/your-username"
# }
```

---

## Environment Configuration

### 1. Install Dependencies

```bash
cd blogify
npm install
```

### 2. Configure Environment Variables

Create a `.env` file (optional, for local development):

```bash
# .env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=24h
AWS_REGION=us-east-1
```

**Important**: Never commit `.env` to version control!

Add to `.gitignore`:
```
.env
.env.local
.env.*.local
```

### 3. Update Serverless Configuration

Edit `serverless.yml` if you need to customize:

```yaml
provider:
  name: aws
  runtime: nodejs18.x
  stage: ${opt:stage, 'dev'}  # Change default stage if needed
  region: ${opt:region, 'us-east-1'}  # Change default region if needed
```

---

## Deployment Steps

### Development Environment

#### 1. Deploy to Dev

```bash
# Deploy all functions and resources
npm run deploy:dev

# Or using serverless CLI directly
serverless deploy --stage dev
```

**Deployment Process:**
1. TypeScript compilation
2. Package Lambda functions
3. Upload to S3
4. Create/update CloudFormation stack
5. Create DynamoDB tables
6. Create S3 bucket
7. Deploy Lambda functions
8. Configure API Gateway

**Expected Output:**
```
✔ Service deployed to stack blogify-backend-dev (112s)

endpoints:
  POST - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/auth/register
  POST - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/auth/login
  POST - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/posts
  GET - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/posts/{id}
  ... (more endpoints)

functions:
  register: blogify-backend-dev-register
  login: blogify-backend-dev-login
  ... (more functions)
```

#### 2. Save API Endpoint

Copy the API Gateway URL from the deployment output:
```
https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev
```

#### 3. Test Deployment

```bash
# Test health check (register endpoint)
curl -X POST https://<your-api-id>.execute-api.us-east-1.amazonaws.com/dev/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Production Environment

#### 1. Update JWT Secret

For production, generate a secure JWT secret:

```bash
# Generate a secure random string
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Set it in AWS Systems Manager Parameter Store:

```bash
aws ssm put-parameter \
  --name "/blogify/prod/jwt-secret" \
  --value "your-generated-secret" \
  --type "SecureString" \
  --overwrite
```

Update `serverless.yml`:
```yaml
provider:
  environment:
    JWT_SECRET: ${ssm:/blogify/prod/jwt-secret}
```

#### 2. Deploy to Production

```bash
npm run deploy:prod

# Or with explicit region
serverless deploy --stage prod --region us-east-1
```

#### 3. Enable CloudWatch Alarms (Recommended)

Create CloudWatch alarms for monitoring:

```bash
# Lambda errors alarm
aws cloudwatch put-metric-alarm \
  --alarm-name blogify-prod-lambda-errors \
  --alarm-description "Alert on Lambda errors" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1

# API Gateway 5XX errors
aws cloudwatch put-metric-alarm \
  --alarm-name blogify-prod-api-5xx \
  --alarm-description "Alert on API Gateway 5XX errors" \
  --metric-name 5XXError \
  --namespace AWS/ApiGateway \
  --statistic Sum \
  --period 300 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1
```

---

## Post-Deployment

### 1. Verify Resources

Check that all AWS resources were created:

```bash
# List Lambda functions
aws lambda list-functions --query "Functions[?starts_with(FunctionName, 'blogify-backend')]"

# List DynamoDB tables
aws dynamodb list-tables --query "TableNames[?starts_with(@, 'blogify-backend')]"

# List S3 buckets
aws s3 ls | grep blogify-backend

# Get API Gateway information
serverless info --stage dev
```

### 2. Create First Admin User

Use the register endpoint to create your first admin user. Then manually update their role in DynamoDB:

```bash
# Get user ID from DynamoDB
aws dynamodb scan \
  --table-name blogify-backend-users-dev \
  --filter-expression "email = :email" \
  --expression-attribute-values '{":email":{"S":"admin@example.com"}}'

# Update user role to admin
aws dynamodb update-item \
  --table-name blogify-backend-users-dev \
  --key '{"userId":{"S":"<user-id-from-above>"}}' \
  --update-expression "SET #role = :role" \
  --expression-attribute-names '{"#role":"role"}' \
  --expression-attribute-values '{":role":{"S":"admin"}}'
```

### 3. Test All Endpoints

Use the Postman collection or test with curl:

```bash
# 1. Register user
curl -X POST https://<api-endpoint>/dev/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123"}'

# 2. Login (save token from response)
curl -X POST https://<api-endpoint>/dev/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123"}'

# 3. Create post (use token from login)
curl -X POST https://<api-endpoint>/dev/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{"title":"Test Post","content":"Test content"}'

# 4. List posts
curl https://<api-endpoint>/dev/posts
```

### 4. Configure CORS (if needed)

If you need to restrict CORS origins, update `serverless.yml`:

```yaml
functions:
  createPost:
    handler: src/functions/posts/createPost.handler
    events:
      - http:
          path: posts
          method: post
          cors:
            origin: 'https://yourdomain.com'  # Specific origin
            headers:
              - Content-Type
              - Authorization
            allowCredentials: true
```

---

## Troubleshooting

### Common Issues

#### 1. Deployment Fails - Insufficient Permissions

**Error:** `User: arn:aws:iam::xxx:user/xxx is not authorized to perform: cloudformation:CreateStack`

**Solution:**
```bash
# Ensure your IAM user has necessary permissions
# Attach AdministratorAccess policy (for testing) or create custom policy
```

#### 2. DynamoDB Table Already Exists

**Error:** `Resource already exists in stack`

**Solution:**
```bash
# Remove the stack and redeploy
npm run remove:dev
npm run deploy:dev
```

#### 3. Lambda Function Timeout

**Error:** `Task timed out after 30.00 seconds`

**Solution:** Increase timeout in `serverless.yml`:
```yaml
provider:
  timeout: 60  # Increase to 60 seconds
```

#### 4. S3 Bucket Name Conflict

**Error:** `Bucket name already exists`

**Solution:** Bucket names must be globally unique. Update in `serverless.yml`:
```yaml
environment:
  MEDIA_BUCKET: ${self:service}-media-${self:provider.stage}-${aws:accountId}
```

#### 5. TypeScript Compilation Errors

**Error:** `TS2304: Cannot find name 'xxx'`

**Solution:**
```bash
# Clean and reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Or install missing type definitions
npm install --save-dev @types/xxx
```

### View Logs

```bash
# View logs for specific function
serverless logs -f createPost --stage dev

# Tail logs in real-time
serverless logs -f createPost --stage dev --tail

# View logs from specific time
serverless logs -f createPost --stage dev --startTime 1h
```

### Debug Lambda Function

Enable detailed logging:

```typescript
// Add to Lambda functions
console.log('Event:', JSON.stringify(event, null, 2));
console.log('Context:', JSON.stringify(context, null, 2));
```

---

## Rollback

### Rollback to Previous Version

```bash
# List deployments
serverless deploy list --stage dev

# Rollback to specific timestamp
serverless rollback --timestamp <timestamp> --stage dev

# Rollback to previous version
serverless rollback --stage dev
```

### Manual Rollback via CloudFormation

```bash
# Get stack name
aws cloudformation list-stacks --query "StackSummaries[?StackName=='blogify-backend-dev']"

# Update stack to previous template
aws cloudformation update-stack \
  --stack-name blogify-backend-dev \
  --use-previous-template
```

---

## CI/CD Setup

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches:
      - main
      - develop

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Configure AWS Credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Deploy to Dev
        if: github.ref == 'refs/heads/develop'
        run: npm run deploy:dev
      
      - name: Deploy to Prod
        if: github.ref == 'refs/heads/main'
        run: npm run deploy:prod
```

Add secrets in GitHub repository settings:
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

---

## Cost Estimation

### AWS Free Tier (First 12 Months)
- Lambda: 1M free requests per month
- DynamoDB: 25 GB storage, 25 WCU, 25 RCU
- S3: 5 GB storage, 20,000 GET requests, 2,000 PUT requests
- API Gateway: 1M API calls per month

### Expected Costs (After Free Tier)
- **Lambda**: ~$0.20 per 1M requests
- **DynamoDB**: ~$0.25 per GB/month + $0.00013 per WCU
- **S3**: ~$0.023 per GB/month
- **API Gateway**: ~$1.00 per 1M requests
- **CloudWatch Logs**: ~$0.50 per GB ingested

**Estimated monthly cost for small blog**: $5-20/month

---

## Security Best Practices

1. **Rotate JWT Secret Regularly**
   ```bash
   # Every 90 days, generate new secret and update
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

2. **Enable AWS CloudTrail**
   - Track all API calls
   - Monitor unauthorized access

3. **Set Up Budget Alerts**
   ```bash
   aws budgets create-budget \
     --account-id <account-id> \
     --budget file://budget.json \
     --notifications-with-subscribers file://notifications.json
   ```

4. **Enable DynamoDB Point-in-Time Recovery**
   ```bash
   aws dynamodb update-continuous-backups \
     --table-name blogify-backend-posts-prod \
     --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true
   ```

5. **Use AWS Secrets Manager for Sensitive Data**
   ```bash
   aws secretsmanager create-secret \
     --name blogify/prod/jwt-secret \
     --secret-string "your-secret"
   ```

---

## Support

For deployment issues:
1. Check CloudFormation events in AWS Console
2. Review Lambda logs in CloudWatch
3. Consult [Serverless Framework documentation](https://www.serverless.com/framework/docs)
4. Open an issue on GitHub

---

## Next Steps

After successful deployment:
1. ✅ Test all API endpoints
2. ✅ Set up monitoring and alerts
3. ✅ Configure custom domain (optional)
4. ✅ Integrate with your frontend application
5. ✅ Set up automated backups
6. ✅ Configure WAF for API protection (production)

---

**Deployment Complete! 🎉**

Your Blogify backend is now live and ready to use.
