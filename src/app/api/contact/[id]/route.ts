import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]).optional(),
  notes: z.string().optional(),
});

// GET single submission
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const submission = await db.contactSubmission.findUnique({
      where: { id },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Formulir kontak tidak ditemukan" },
        { status: 404 }
      );
    }

    // Mark as read if it's new
    if (submission.status === "NEW") {
      await db.contactSubmission.update({
        where: { id },
        data: {
          status: "READ",
          readAt: new Date(),
        },
      });
    }

    return NextResponse.json(submission);
  } catch (error) {
    console.error("Error fetching contact submission:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat formulir kontak" },
      { status: 500 }
    );
  }
}

// PATCH - Update submission status/notes
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validationResult = updateSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Data tidak valid" },
        { status: 400 }
      );
    }

    const { status, notes } = validationResult.data;

    const existingSubmission = await db.contactSubmission.findUnique({
      where: { id },
    });

    if (!existingSubmission) {
      return NextResponse.json(
        { error: "Formulir kontak tidak ditemukan" },
        { status: 404 }
      );
    }

    const updateData: {
      status?: "NEW" | "READ" | "REPLIED" | "ARCHIVED";
      notes?: string;
      readAt?: Date;
    } = {};

    if (status) {
      updateData.status = status;
      if (status === "READ" && !existingSubmission.readAt) {
        updateData.readAt = new Date();
      }
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const submission = await db.contactSubmission.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(submission);
  } catch (error) {
    console.error("Error updating contact submission:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui formulir kontak" },
      { status: 500 }
    );
  }
}

// DELETE - Remove submission
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingSubmission = await db.contactSubmission.findUnique({
      where: { id },
    });

    if (!existingSubmission) {
      return NextResponse.json(
        { error: "Formulir kontak tidak ditemukan" },
        { status: 404 }
      );
    }

    await db.contactSubmission.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting contact submission:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus formulir kontak" },
      { status: 500 }
    );
  }
}
