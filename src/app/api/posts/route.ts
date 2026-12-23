import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { postSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = postSchema.parse(body);

    const post = await db.post.create({
      data: {
        ...validatedData,
        authorId: session.user.id,
        publishedAt: validatedData.published ? new Date() : null,
      },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
