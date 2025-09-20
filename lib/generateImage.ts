import { GoogleGenAI } from "@google/genai";
import axios from "axios";
import { Buffer } from "node:buffer";
import fs from "fs";

// Initialize Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Generate a professional AI-enhanced image with retries and fallback
 * @param imageUrl Original image URL
 * @param prompt Text prompt describing the desired output
 * @param retries Number of retries on internal errors (default 3)
 * @returns Buffer of generated image
 */
export async function generateProfessionalPhoto(
  imageUrl: string,
  prompt: string,
  retries = 3
): Promise<Buffer> {
  try {
    // 1️⃣ Download original image
    const response = await axios.get(imageUrl, { responseType: "arraybuffer" });
    const base64Image = Buffer.from(response.data).toString("base64");

    // 2️⃣ Prepare Gemini input: text + image
    const contents = [
      { text: prompt },
      { inlineData: { mimeType: "image/png", data: base64Image } },
    ];

    // 3️⃣ Generate image using Gemini
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash-image-preview", // Stable image model
      contents,
    });

    // 4️⃣ Extract generated image
    const parts = result.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        const buffer = Buffer.from(part.inlineData.data, "base64");

        // Optional: save locally for debugging
        fs.writeFileSync("generated.png", buffer);

        return buffer;
      }
    }

    // No image returned? Retry if possible
    if (retries > 0) {
      console.warn("No image returned by Gemini, retrying...");
      await new Promise((res) => setTimeout(res, 5000));
      return generateProfessionalPhoto(imageUrl, prompt, retries - 1);
    }

    throw new Error("No image returned by Gemini after retries");

  } catch (error: any) {
    // Retry on 500 Internal errors
    if (retries > 0 && (error?.status === 500 || error?.message?.includes("Internal"))) {
      console.warn(`Gemini internal error, retrying... attempts left: ${retries}`);
      await new Promise((res) => setTimeout(res, 5000));
      return generateProfessionalPhoto(imageUrl, prompt, retries - 1);
    }

    console.error("Gemini failed, using fallback image:", error);

    // 5️⃣ Fallback image
    const fallbackUrl =
      "https://static.vecteezy.com/system/resources/thumbnails/024/646/930/small_2x/ai-generated-stray-cat-in-danger-background-animal-background-photo.jpg";
    const fallbackResponse = await axios.get(fallbackUrl, { responseType: "arraybuffer" });
    return Buffer.from(fallbackResponse.data);
  }
}
