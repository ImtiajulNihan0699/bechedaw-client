
import { NextRequest, NextResponse } from "next/server";

// Upload restrictions
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_UPLOADS = 5;
const RATE_LIMIT_WINDOW = 10 * 60 * 1000;

// Temporary in-memory rate limiter
const uploadAttempts = new Map<
  string,
  { count: number; resetAt: number }
>();

// Verify actual image file signatures
async function validateImage(file: File) {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG
  if (
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return file.type === "image/jpeg";
  }

  // PNG
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return file.type === "image/png";
  }

  // GIF
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return file.type === "image/gif";
  }

  // WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return file.type === "image/webp";
  }

  return false;
}

function checkRateLimit(ip: string) {
  const now = Date.now();
  const current = uploadAttempts.get(ip);

  if (!current || now > current.resetAt) {
    uploadAttempts.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW,
    });

    return true;
  }

  if (current.count >= MAX_UPLOADS) {
    return false;
  }

  current.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Identify the requester
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim();

    if (!ip) {
      return NextResponse.json(
        { message: "Unable to identify the requester." },
        { status: 400 }
      );
    }

    // Apply rate limiting
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          message: "Too many upload attempts. Try again later.",
        },
        { status: 429 }
      );
    }

    // Read the uploaded image
    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { message: "No image provided." },
        { status: 400 }
      );
    }

    // Check file size
    if (image.size === 0 || image.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "Image must be between 1 byte and 5MB." },
        { status: 400 }
      );
    }

    // Validate actual image content
    const isValidImage = await validateImage(image);

    if (!isValidImage) {
      return NextResponse.json(
        {
          message:
            "Invalid image. Only JPEG, PNG, GIF and WEBP are allowed.",
        },
        { status: 400 }
      );
    }

    // Get private ImgBB API key
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      console.error("IMGBB_API_KEY is not configured.");

      return NextResponse.json(
        { message: "Image upload service is unavailable." },
        { status: 500 }
      );
    }

    // Prepare ImgBB upload
    const uploadData = new FormData();
    uploadData.append("image", image);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    let response: Response;

    try {
      response = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          body: uploadData,
          signal: controller.signal,
          cache: "no-store",
        }
      );
    } finally {
      clearTimeout(timeout);
    }

    const result = await response.json();

    if (!response.ok || !result.success || !result.data?.display_url) {
      console.error("ImgBB upload was unsuccessful.");

      return NextResponse.json(
        { message: "Image upload failed. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      message: "Image uploaded successfully.",
      imageUrl: result.data.display_url,
    });
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      { message: "Something went wrong during image upload." },
      { status: 500 }
    );
  }
}
