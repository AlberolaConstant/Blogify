export interface Media {
  mediaId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  s3Key: string;
  s3Bucket: string;
  url: string;
  uploadedBy: string;
  postId?: string;
  altText?: string;
  caption?: string;
  createdAt: string;
}

export interface UploadMediaInput {
  fileName: string;
  fileType: string;
  fileSize: number;
  postId?: string;
  altText?: string;
  caption?: string;
}

export interface UploadMediaResponse {
  mediaId: string;
  uploadUrl: string;
  media: Media;
}
