import { APIGatewayProxyHandler } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBService } from '../../services/dynamodb.service';
import { S3Service } from '../../services/s3.service';
import { ResponseUtil } from '../../utils/response';
import { validate, uploadMediaSchema } from '../../utils/validators';
import { Media } from '../../models/Media';

const MEDIA_TABLE = process.env.MEDIA_TABLE!;
const MEDIA_BUCKET = process.env.MEDIA_BUCKET!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get user info from authorizer context
    const userId = event.requestContext.authorizer?.userId;

    if (!userId) {
      return ResponseUtil.unauthorized('User not authenticated');
    }

    // Parse request body
    const body = JSON.parse(event.body || '{}');

    // Validate input
    const { error, value } = validate(uploadMediaSchema, body);
    if (error) {
      return ResponseUtil.badRequest(error);
    }

    const { fileName, fileType, fileSize, postId, altText, caption } = value;

    // Generate unique media ID and S3 key
    const mediaId = uuidv4();
    const fileExtension = fileName.split('.').pop();
    const s3Key = `media/${userId}/${mediaId}.${fileExtension}`;

    // Generate presigned URL for upload
    const uploadUrl = await S3Service.generateUploadUrl(
      MEDIA_BUCKET,
      s3Key,
      fileType,
      300 // 5 minutes
    );

    // Create media metadata
    const now = new Date().toISOString();
    const media: Media = {
      mediaId,
      fileName,
      fileType,
      fileSize,
      s3Key,
      s3Bucket: MEDIA_BUCKET,
      url: `https://${MEDIA_BUCKET}.s3.amazonaws.com/${s3Key}`,
      uploadedBy: userId,
      postId,
      altText,
      caption,
      createdAt: now
    };

    // Save metadata to DynamoDB
    await DynamoDBService.putItem(MEDIA_TABLE, media);

    return ResponseUtil.created({
      mediaId,
      uploadUrl,
      media
    });

  } catch (error: any) {
    console.error('Upload media error:', error);
    return ResponseUtil.internalServerError('Failed to upload media', error.message);
  }
};
