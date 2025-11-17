# Blogify Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Clone and Install (2 minutes)

```bash
# Clone the repository
git clone <your-repo-url>
cd blogify

# Install dependencies
npm install
```

### Step 2: Configure AWS (1 minute)

```bash
# Configure AWS CLI with your credentials
aws configure

# Enter your:
# - AWS Access Key ID
# - AWS Secret Access Key
# - Default region (e.g., us-east-1)
# - Output format (json)
```

### Step 3: Deploy to AWS (2 minutes)

```bash
# Deploy to development environment
npm run deploy:dev

# ✅ Save the API endpoint from the output!
# Example: https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev
```

### Step 4: Test the API

```bash
# Replace <YOUR_API_ENDPOINT> with your actual endpoint

# 1. Register a user
curl -X POST <YOUR_API_ENDPOINT>/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123",
    "firstName": "Admin",
    "lastName": "User",
    "role": "admin"
  }'

# 2. Login (save the token from response)
curl -X POST <YOUR_API_ENDPOINT>/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123"
  }'

# 3. Create a post (replace YOUR_TOKEN)
curl -X POST <YOUR_API_ENDPOINT>/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Hello World",
    "content": "My first blog post!",
    "status": "published"
  }'

# 4. List all posts
curl <YOUR_API_ENDPOINT>/posts
```

---

## 📝 Using Postman (Recommended)

1. **Import Collection**
   - Open Postman
   - Click Import
   - Select `docs/Blogify-API-Collection.postman.json`

2. **Set Base URL**
   - Click on "Blogify API" collection
   - Go to Variables tab
   - Set `baseUrl` to your API endpoint
   - Example: `https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev`

3. **Test Authentication**
   - Run "Register User" request
   - Token will be auto-saved to environment
   - Run "Login User" if you already have an account

4. **Test Other Endpoints**
   - All subsequent requests will use the saved token
   - Try creating posts, uploading media, adding comments

---

## 🎯 Common Commands

### Development
```bash
# Run locally (with serverless-offline)
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Watch mode for tests
npm run test:watch
```

### Deployment
```bash
# Deploy to dev
npm run deploy:dev

# Deploy to production
npm run deploy:prod

# View deployment info
serverless info --stage dev

# View logs
serverless logs -f createPost --stage dev --tail
```

### Cleanup
```bash
# Remove dev deployment
npm run remove:dev

# Remove production deployment
npm run remove:prod
```

---

## 🔍 Viewing AWS Resources

### Lambda Functions
```bash
# List all Lambda functions
aws lambda list-functions --query "Functions[?starts_with(FunctionName, 'blogify-backend')]"

# Invoke a function directly
aws lambda invoke \
  --function-name blogify-backend-dev-createPost \
  --payload '{"body": "{\"title\":\"Test\"}"}' \
  response.json
```

### DynamoDB Tables
```bash
# List tables
aws dynamodb list-tables

# Scan users table
aws dynamodb scan --table-name blogify-backend-users-dev

# Get specific user
aws dynamodb get-item \
  --table-name blogify-backend-users-dev \
  --key '{"userId":{"S":"YOUR_USER_ID"}}'
```

### S3 Bucket
```bash
# List buckets
aws s3 ls | grep blogify

# List files in media bucket
aws s3 ls s3://blogify-backend-media-dev/media/ --recursive
```

### CloudWatch Logs
```bash
# List log groups
aws logs describe-log-groups --log-group-name-prefix /aws/lambda/blogify

# Tail logs
serverless logs -f createPost --stage dev --tail
```

---

## 🐛 Troubleshooting

### Issue: "User is not authorized to perform: cloudformation:CreateStack"
**Solution**: Ensure your AWS user has Administrator or appropriate permissions

### Issue: "Bucket name already exists"
**Solution**: S3 bucket names must be globally unique. Update in serverless.yml:
```yaml
MEDIA_BUCKET: ${self:service}-media-${self:provider.stage}-${aws:accountId}
```

### Issue: Lambda timeout
**Solution**: Increase timeout in serverless.yml:
```yaml
provider:
  timeout: 60
```

### Issue: "Cannot find module"
**Solution**: Clean and reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: CORS error when testing from browser
**Solution**: Ensure CORS is properly configured in serverless.yml (already done)

---

## 📚 Next Steps

1. **Read Documentation**
   - `README.md` - Project overview
   - `docs/API.md` - Complete API reference
   - `docs/DEPLOYMENT.md` - Detailed deployment guide
   - `docs/ARCHITECTURE.md` - System design

2. **Customize**
   - Update JWT secret in environment variables
   - Modify DynamoDB table configurations
   - Add custom validation rules
   - Implement additional features

3. **Monitor**
   - Set up CloudWatch alarms
   - Enable API Gateway logging
   - Configure billing alerts
   - Review Lambda metrics

4. **Secure**
   - Rotate JWT secrets regularly
   - Enable DynamoDB point-in-time recovery
   - Configure AWS WAF
   - Set up AWS Secrets Manager

5. **Optimize**
   - Enable API Gateway caching
   - Add CloudFront for media files
   - Implement Lambda provisioned concurrency
   - Use DynamoDB DAX for caching

---

## 🎓 Learning Resources

### AWS Documentation
- [Lambda Developer Guide](https://docs.aws.amazon.com/lambda/)
- [DynamoDB Developer Guide](https://docs.aws.amazon.com/dynamodb/)
- [API Gateway Developer Guide](https://docs.aws.amazon.com/apigateway/)

### Serverless Framework
- [Serverless Docs](https://www.serverless.com/framework/docs)
- [TypeScript Plugin](https://github.com/prisma-labs/serverless-plugin-typescript)

### Best Practices
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
- [Serverless Best Practices](https://docs.aws.amazon.com/lambda/latest/operatorguide/intro.html)

---

## 💡 Pro Tips

1. **Save API Endpoint**: After deployment, save the API Gateway URL in a safe place

2. **Use Environment Variables**: Store secrets in AWS Systems Manager Parameter Store

3. **Enable Versioning**: Use Lambda versioning and aliases for production

4. **Monitor Costs**: Set up AWS Budgets to avoid unexpected charges

5. **Test Locally**: Use serverless-offline to test before deploying

6. **Backup DynamoDB**: Enable point-in-time recovery for production tables

7. **Use Stages**: Maintain separate dev and prod environments

8. **Document Changes**: Keep API documentation updated as you add features

---

## 🆘 Getting Help

- **Documentation**: Check the `docs/` folder
- **Logs**: Use CloudWatch or `serverless logs`
- **AWS Support**: [AWS Console](https://console.aws.amazon.com/)
- **Serverless Community**: [Serverless Forum](https://forum.serverless.com/)

---

## ✅ Deployment Checklist

Before going to production:

- [ ] Deploy to dev and test thoroughly
- [ ] Update JWT secret to a secure random value
- [ ] Configure AWS Systems Manager Parameter Store
- [ ] Enable DynamoDB point-in-time recovery
- [ ] Set up CloudWatch alarms
- [ ] Configure API Gateway logging
- [ ] Set up AWS Budgets for cost monitoring
- [ ] Review IAM permissions (principle of least privilege)
- [ ] Enable S3 bucket versioning
- [ ] Configure CORS for your specific domain
- [ ] Set up custom domain (optional)
- [ ] Run security audit
- [ ] Prepare rollback plan
- [ ] Deploy to production
- [ ] Verify all endpoints work
- [ ] Monitor for 24 hours

---

**You're all set! 🎉**

Your Blogify backend is ready to power amazing content experiences.
