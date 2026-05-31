import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

type UploadResult = {
  url:       string;
  publicId:  string;
  format:    string;
  bytes:     number;
};

/**
 * Upload a buffer to Cloudinary.
 * @param buffer   - File bytes
 * @param folder   - Cloudinary folder path, e.g. "chinonso-me/images"
 * @param isRaw    - true for non-image files (PDFs, books)
 */
export async function uploadToCloudinary(
  buffer:  Buffer,
  folder:  string,
  isRaw = false
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isRaw ? "raw" : "image",
        // Auto-generate a public_id; Cloudinary appends its own unique suffix
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve({
          url:      result.secure_url,
          publicId: result.public_id,
          format:   result.format ?? "",
          bytes:    result.bytes,
        });
      }
    );
    uploadStream.end(buffer);
  });
}

/**
 * Delete a file from Cloudinary by its public_id.
 */
export async function deleteFromCloudinary(
  publicId:     string,
  resourceType: "image" | "raw" = "image"
): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}
