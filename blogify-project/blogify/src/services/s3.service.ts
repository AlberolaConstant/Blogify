import { S3 } from 'aws-sdk';

const s3 = new S3();

export class S3Service {
  /**
   * Generate presigned URL for uploading file to S3
   */
  static async generateUploadUrl(
    bucket: string,
    key: string,
    contentType: string,
    expiresIn: number = 300
  ): Promise<string> {
    const params = {
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      Expires: expiresIn
    };

    return s3.getSignedUrlPromise('putObject', params);
  }

  /**
   * Generate presigned URL for downloading file from S3
   */
  static async generateDownloadUrl(
    bucket: string,
    key: string,
    expiresIn: number = 3600
  ): Promise<string> {
    const params = {
      Bucket: bucket,
      Key: key,
      Expires: expiresIn
    };

    return s3.getSignedUrlPromise('getObject', params);
  }

  /**
   * Upload file directly to S3 (for small files)
   */
  static async uploadFile(
    bucket: string,
    key: string,
    body: Buffer | string,
    contentType: string
  ): Promise<S3.ManagedUpload.SendData> {
    const params = {
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType
    };

    return s3.upload(params).promise();
  }

  /**
   * Delete file from S3
   */
  static async deleteFile(bucket: string, key: string): Promise<void> {
    const params = {
      Bucket: bucket,
      Key: key
    };

    await s3.deleteObject(params).promise();
  }

  /**
   * Check if file exists in S3
   */
  static async fileExists(bucket: string, key: string): Promise<boolean> {
    try {
      await s3.headObject({ Bucket: bucket, Key: key }).promise();
      return true;
    } catch (error: any) {
      if (error.code === 'NotFound') {
        return false;
      }
      throw error;
    }
  }

  /**
   * Get file metadata from S3
   */
  static async getFileMetadata(bucket: string, key: string): Promise<S3.HeadObjectOutput> {
    const params = {
      Bucket: bucket,
      Key: key
    };

    return s3.headObject(params).promise();
  }
}
