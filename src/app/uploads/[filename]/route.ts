import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import {
  CONTENT_TYPES,
  UPLOAD_DIR,
  UPLOAD_FILENAME_PATTERN,
} from "@/lib/uploads";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (!UPLOAD_FILENAME_PATTERN.test(filename)) {
    return new NextResponse("Tidak ditemukan", { status: 404 });
  }

  const extension = filename.split(".").pop() ?? "";
  try {
    const data = await readFile(path.join(UPLOAD_DIR, filename));
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": CONTENT_TYPES[extension] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // Menetralkan skrip di dalam SVG bila berkas dibuka langsung.
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new NextResponse("Tidak ditemukan", { status: 404 });
  }
}
