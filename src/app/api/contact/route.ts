import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { z } from "zod";

// Phone validation: allows formats like +90 555 555 5555, 0555 555 5555, 05555555555
const phoneRegex = /^(\+90|0)?[5][0-9]{9}$/;

const contactSchema = z.object({
  name: z.string().min(2, "Nama harus minimal 2 karakter"),
  email: z.string().email("Masukkan alamat email yang valid"),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val || val.trim() === "") return true; // Allow empty
        // Remove spaces, dashes, and parentheses for validation
        const cleaned = val.replace(/[\s\-\(\)]/g, "");
        return phoneRegex.test(cleaned);
      },
      { message: "Masukkan nomor telepon yang valid (contoh: 0812 3456 7890)" }
    ),
  subject: z.string().optional(),
  message: z.string().min(10, "Pesan harus minimal 10 karakter"),
});

export async function POST(request: Request) {
  try {
    // Get client IP for rate limiting
    const clientIp = getClientIp(request);

    // Apply rate limiting: 5 submissions per 15 minutes per IP
    const rateLimitResult = rateLimit(`contact:${clientIp}`, {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 5,
    });

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: "Anda mengirim terlalu banyak permintaan. Silakan coba lagi nanti.",
          retryAfter: rateLimitResult.retryAfter,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimitResult.retryAfter),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(rateLimitResult.resetTime),
          },
        }
      );
    }

    const body = await request.json();

    // Validate input
    const validationResult = contactSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Data formulir tidak valid",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, phone, subject, message } = validationResult.data;

    // Get user agent for tracking
    const userAgent = request.headers.get("user-agent") || undefined;

    // Create contact submission
    const submission = await db.contactSubmission.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject: subject || null,
        message,
        ipAddress: clientIp !== "unknown" ? clientIp : null,
        userAgent,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Pesan Anda berhasil terkirim. Kami akan segera menghubungi Anda.",
        id: submission.id,
      },
      {
        status: 201,
        headers: {
          "X-RateLimit-Remaining": String(rateLimitResult.remaining),
          "X-RateLimit-Reset": String(rateLimitResult.resetTime),
        },
      }
    );
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengirim pesan. Silakan coba lagi nanti." },
      { status: 500 }
    );
  }
}

// GET endpoint for admin to list submissions
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const where = status ? { status: status as "NEW" | "READ" | "REPLIED" | "ARCHIVED" } : {};

    const [submissions, total] = await Promise.all([
      db.contactSubmission.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.contactSubmission.count({ where }),
    ]);

    return NextResponse.json({
      submissions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching contact submissions:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat formulir kontak" },
      { status: 500 }
    );
  }
}
