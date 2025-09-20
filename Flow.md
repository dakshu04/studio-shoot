1. User logs in → fetch user info (credits & subscription)✅
2. Upload file:
   └─ Check credits/subscription
   └─ Store original file in Supabase
   └─ Generate signed URL → AI processing
   └─ Apply watermark if free user
   └─ Store full-resolution image in Supabase
   └─ Update user_images table
   └─ Deduct credits if needed
3. Return preview + full-res URLs
4. Frontend displays:
   └─ Watermarked preview
   └─ Full-res download if credits/subscription
5. History page:
   └─ Fetch user_images
   └─ Only display images with used credits/subscription
   └─ Generate signed URLs for download


Accept FormData (with files).

Validate auth/session.

Fetch user + credits.

Reserve a credit immediately.

Upload original → Supabase bucket originals/.

(Skip AI generation for now) → just comment that line.

Create DB row with placeholders (fullRes, preview).

Refund credit if anything fails.

Return the photo record.