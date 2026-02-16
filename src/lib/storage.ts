import { uploadLimiter, isRateLimited } from "@/lib/security";

export type BucketName = 'avatars' | 'covers' | 'posts' | 'stories' | 'marketplace' | 'events' | 'circles' | 'lost-found' | 'chat' | 'videos';

/**
 * CLOUDINARY CONFIG
 * Sourced from environment variables with hardcoded fallbacks.
 * CLOUD_NAME and UPLOAD_PRESET are not secrets — they are public identifiers
 * required for unsigned uploads. The upload preset on Cloudinary must be set
 * to "unsigned" with strict allowed file types and size limits configured
 * in the Cloudinary dashboard.
 */
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "dq9kqhji0";
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "alliance_preset";

/** Max file size: 10MB */
const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;

/** Allowed MIME types for uploads */
const ALLOWED_UPLOAD_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'video/mp4', 'video/webm', 'video/quicktime'
]);

/**
 * Helper: Hyper-optimized image compression for mobile feeds.
 */
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  if (file.size < 200 * 1024) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(file);

      const MAX_SIZE = 1080;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; }
      } else {
        if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; }
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob((blob) => {
        if (!blob) return resolve(file);
        const fileName = file.name.replace(/\.[^/.]+$/, "") + ".webp";
        const compressedFile = new File([blob], fileName, {
          type: 'image/webp',
          lastModified: Date.now()
        });
        resolve(compressedFile);
      }, 'image/webp', 0.75);
    };

    img.onerror = () => resolve(file);
    img.src = url;
  });
}

/**
 * Uploads to Cloudinary instead of Supabase Storage.
 * Saves your 1GB Supabase limit!
 */
export async function uploadFile(
  bucket: BucketName,
  file: File,
  userId: string
): Promise<{ url: string | null; error: Error | null }> {
  try {
    // SECURITY: Rate limit uploads (10 per 5 minutes)
    if (isRateLimited(uploadLimiter, 'file_upload')) {
      return { url: null, error: new Error('Upload rate limited. Please wait.') };
    }

    // SECURITY: Validate file size
    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      return { url: null, error: new Error(`File too large (max ${MAX_UPLOAD_SIZE_BYTES / 1024 / 1024}MB)`) };
    }

    // SECURITY: Validate file type
    if (!ALLOWED_UPLOAD_TYPES.has(file.type)) {
      return { url: null, error: new Error(`Unsupported file type: ${file.type}`) };
    }

    // 1. Compress if it's an image
    const processedFile = await compressImage(file);

    // 2. Prepare Cloudinary Form Data
    const formData = new FormData();
    formData.append('file', processedFile);
    formData.append('upload_preset', UPLOAD_PRESET);
    // Use 'bucket' as a tag to organize files in Cloudinary
    formData.append('tags', bucket);

    // 3. Upload to Cloudinary
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Cloudinary upload failed');
    }

    const data = await response.json();

    // 4. Return the secure URL
    return { url: data.secure_url, error: null };
  } catch (error) {
    console.error("Upload Error:", error);
    return { url: null, error: error as Error };
  }
}

export async function uploadMultipleFiles(
  bucket: BucketName,
  files: File[],
  userId: string
): Promise<{ urls: string[]; errors: Error[] }> {
  const results = await Promise.all(
    files.map(file => uploadFile(bucket, file, userId))
  );

  return {
    urls: results.filter(r => r.url).map(r => r.url!),
    errors: results.filter(r => r.error).map(r => r.error!)
  };
}

/**
 * Queues a file for deletion. Cloudinary requires signed requests for deletes,
 * so we store pending deletions in localStorage for a future backend cleanup job
 * (e.g., a Supabase Edge Function that processes the queue).
 */
export async function deleteFile(
  bucket: BucketName,
  filePath: string
): Promise<{ error: Error | null }> {
  try {
    const QUEUE_KEY = 'auconnect_delete_queue';
    const existing = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    existing.push({ bucket, filePath, queuedAt: new Date().toISOString() });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(existing));
    console.info(`[Storage] Queued deletion: ${bucket}/${filePath} (${existing.length} pending)`);
    return { error: null };
  } catch (error) {
    console.error('[Storage] Failed to queue deletion:', error);
    return { error: error as Error };
  }
}

export function getPublicUrl(bucket: BucketName, path: string): string {
  // Since Cloudinary URLs are absolute, we just return the path if it's already a URL
  return path;
}