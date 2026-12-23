import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { faqSchema } from "@/lib/validations";

export async function GET() {
  try {
    const faqs = await db.fAQ.findMany({
      orderBy: { order: "asc" },
    });

    return NextResponse.json(faqs);
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return NextResponse.json({ error: "Failed to fetch FAQs" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = faqSchema.parse(body);

    // Get the highest order value
    const lastItem = await db.fAQ.findFirst({
      orderBy: { order: "desc" },
    });
    const nextOrder = (lastItem?.order ?? -1) + 1;

    const faq = await db.fAQ.create({
      data: {
        ...validatedData,
        order: validatedData.order || nextOrder,
      },
    });

    return NextResponse.json(faq, { status: 201 });
  } catch (error) {
    console.error("Error creating FAQ:", error);
    return NextResponse.json({ error: "Failed to create FAQ" }, { status: 500 });
  }
}
