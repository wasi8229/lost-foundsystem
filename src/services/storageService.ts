import { supabase } from '../lib/supabase';

const BUCKET_NAME = 'item-images';

/**
 * Uploads a File or Base64 data URL to Supabase Storage.
 * Supports up to 1000+ images in the 'item-images' bucket.
 */
export const uploadItemImage = async (fileOrDataUrl: File | string, fileNamePrefix: string = 'item'): Promise<string | null> => {
  try {
    let file: File | Blob;
    let extension = 'jpg';

    if (typeof fileOrDataUrl === 'string') {
      // Data URL (e.g. data:image/png;base64,...)
      const match = fileOrDataUrl.match(/^data:image\/(\w+);base64,/);
      if (match) {
        extension = match[1];
      }
      const res = await fetch(fileOrDataUrl);
      file = await res.blob();
    } else {
      file = fileOrDataUrl;
      const ext = file.name.split('.').pop();
      if (ext) extension = ext;
    }

    const filePath = `${fileNamePrefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${extension}`;

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Supabase Storage upload error:', error);
      // Fallback: If bucket does not exist or upload fails, return null or fallback URL
      return null;
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('Image upload failed:', err);
    return null;
  }
};
