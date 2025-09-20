// /app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route"; // adjust path if needed
import { prisma } from "@/lib/prisma";
import { addWatermark } from "@/lib/watermark";
import { supabaseServer } from "@/lib/supabaseServer";



export async function POST(req: NextRequest) {
  try {
    // 1. Auth check
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Parse formData
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // 3. Fetch user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 4. Credit check
    if (user.credits < 1) {
      return NextResponse.json({ error: "Not enough credits" }, { status: 402 });
    }

    // 5. Reserve credit + create Photo row (transaction)
    const photo = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { credits: { decrement: 1 } },
      });

      return await tx.photo.create({
        data: {
          userId: user.id,
          status: "processing",
          inputUrl: "", // will be updated after upload
          outputUrl: "", // will be updated after AI gen
        },
      });
    });

    // 6. Upload original → Supabase
    const buffer = Buffer.from(await file.arrayBuffer());
    const originalPath = `originals/${photo.id}-${file.name}`;
    const { error: uploadErr } = await supabaseServer.storage
      .from("originals")
      .upload(originalPath, buffer, { contentType: file.type });
    if (uploadErr) throw new Error("Original upload failed: " + uploadErr.message);

    // 7. Get signed URL (for AI input)
    const { data: signed } = await supabaseServer.storage
      .from("originals")
      .createSignedUrl(originalPath, 60 * 10);
    const originalSignedUrl = signed?.signedUrl;

    // 8. AI Image Generation (stub)
    // Replace this with your actual generate function
    // const generatedBuffer = await generateImage(originalSignedUrl);
    const generatedBuffer = buffer; // placeholder (just reusing original)

    // 9. Save fullres → Supabase
    const fullResPath = `fullres/${photo.id}.png`;
    const { error: fullErr } = await supabaseServer.storage
      .from("fullres")
      .upload(fullResPath, generatedBuffer, {
        contentType: "image/png",
        upsert: true,
      });
    if (fullErr) throw new Error("Fullres upload failed");

    // 10. Watermark / Preview for free plan
    let previewPath: string | null = null;
    let watermarked = false;
    if (user.plan === "FREE") {
        const watermarkedBuffer = await addWatermark(generatedBuffer, "FocusFlow AI");
        previewPath = `previews/${photo.id}.png`;

        const { error: prevErr } = await supabaseServer.storage
          .from("previews")
          .upload(previewPath, watermarkedBuffer, {
            contentType: "image/png",
            upsert: true,
          });
        if (prevErr) throw new Error("Preview upload failed");

      watermarked = true;
    }

    // 11. Update Photo row
    await prisma.photo.update({
      where: { id: photo.id },
      data: {
        status: "success",
        inputUrl: supabaseServer.storage.from("originals").getPublicUrl(originalPath).data.publicUrl,
        outputUrl: supabaseServer.storage.from("fullres").getPublicUrl(fullResPath).data.publicUrl,
        watermarked,
      },
    });

    // 12. Respond
    // Free users → only preview
    const response: any = {
      success: true,
      photoId: photo.id,
      creditsLeft: user.credits - 1,
    };
    if (user.plan === "FREE") {
      response.previewUrl = previewPath
        ? supabaseServer.storage.from("previews").getPublicUrl(previewPath).data.publicUrl
        : null;
    } else {
      // Paid users → fullres
      response.fullResUrl = supabaseServer.storage.from("fullres").getPublicUrl(fullResPath).data.publicUrl;
    }

    return NextResponse.json(response);
  } catch (err: any) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
