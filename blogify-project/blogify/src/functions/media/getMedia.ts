import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { S3Service } from '../../services/s3.service';
import { ResponseUtil } from '../../utils/response';
import { Media } from '../../models/Media';

const MEDIA_TABLE = process.env.MEDIA_TABLE!;
const MEDIA_BUCKET = process.env.MEDIA_BUCKET!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get media ID from path parameters
    const mediaId = event.pathParameters?.id;

    if (!mediaId) {
      return ResponseUtil.badRequest('Media ID is required');
    }

    // Get media metadata from DynamoDB
    const media = await DynamoDBService.getItem(MEDIA_TABLE, { mediaId }) as Media;

    if (!media) {
      return ResponseUtil.notFound('Media not found');
    }

    // Generate presigned URL for download (valid for 1 hour)
    const downloadUrl = await S3Service.generateDownloadUrl(
      MEDIA_BUCKET,
      media.s3Key,
      3600
    );

    return ResponseUtil.success({
      media: {
        ...media,
        downloadUrl
      }
    });

  } catch (error: any) {
    console.error('Get media error:', error);
    return ResponseUtil.internalServerError('Failed to get media', error.message);
  }
};
