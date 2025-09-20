import { supabase } from "@/lib/supabaseClient";
import { prisma } from "@/lib/prisma"; // Prisma client

import sharp from "sharp"; // for watermarking
import { supabaseServer } from "./supabaseServer";
import { randomUUID } from "crypto";


// 1. Get signed URL of the uploaded selfie
export async function getSignedUrl(uploadId: string) {
  console.log("getSignedUrl Reached with uploadId:", uploadId);

  const record = await prisma.photo.findUnique({ where: { id: uploadId } });
  console.log("DB record found?", record);

  if (!record) throw new Error("Upload record not found");

  const { data, error } = await supabaseServer.storage
    .from("originals")
    .createSignedUrl(record.outputUrl, 3600);

  console.log("Supabase response:", { data, error });

  if (error) throw new Error("Failed to get signed URL");

  return data.signedUrl;
}


// 2. Store full-resolution output in Supabase
export async function storeInFullRes(buffer: Buffer) {
  const id = randomUUID();
  const fullResPath = `${id}.png`;

  const { error } = await supabaseServer.storage
    .from("fullres")
    .upload(fullResPath, buffer);

  if (error) throw error;
  console.log("full res: ", fullResPath)
  return { fullResPath };
}


// 3. Add watermark to preview image
export async function addWaterMark(buffer: Buffer): Promise<Buffer> {
   // Get image dimensions
  const metadata = await sharp(buffer).metadata();
  const width = metadata.width || 512;
  const height = metadata.height || 512;

  // Create SVG overlay with watermark text repeated diagonally
  const svg = `
    <svg width="${width}" height="${height}">
      <defs>
        <pattern id="watermark" width="200" height="200" patternUnits="userSpaceOnUse">
          <text x="50%" y="50%" font-size="40" fill="white" fill-opacity="0.6" text-anchor="middle" dominant-baseline="middle" transform="rotate(-45)">
            WATERMARK
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#watermark)" />
    </svg>
  `;

  // Composite with blending mode
  return await sharp(buffer)
    .composite([
      {
        input: Buffer.from(svg),
        blend: "multiply", // makes watermark blend with underlying image
        gravity: "center",
      },
    ])
    .png()
    .toBuffer();
}

// 4. Store preview (watermarked) in Supabase
export async function storePreview(buffer: Buffer | File) {
  const fileName = `preview-${Date.now()}.png`;

  // 1. Upload
  const { error: uploadError } = await supabaseServer.storage
    .from("previews")
    .upload(fileName, buffer);

  if (uploadError) throw uploadError;

  // 2. Generate signed URL (works for private buckets)
  const { data: signedData, error: signedError } = await supabaseServer.storage
    .from("previews")
    .createSignedUrl(fileName, 60 * 60); // 1 hour expiry

  if (signedError) throw signedError;

  return {
    previewPath: fileName,
    previewUrl: signedData.signedUrl,
  };
}


export async function listBuckets() {
  const { data, error } = await supabaseServer.storage.listBuckets();

  if (error) {
    console.error("Error listing buckets:", error);
    return;
  }

  console.log("Available buckets:", data);
}