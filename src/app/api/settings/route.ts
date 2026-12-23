import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";

// Kolom cache pusat GezyLogin (0.4.0) hanya ditulis sinkronisasi
// server-side; form pengaturan tidak boleh menimpanya (termasuk
// round-trip GET -> PATCH yang membawa nilai cache basi).
function tanpaKolomPusat(body: Record<string, unknown>) {
  const bersih = { ...body };
  delete bersih.centralSchoolName;
  delete bersih.centralFooterText;
  delete bersih.centralSchoolSyncedAt;
  return bersih;
}

export async function GET() {
  try {
    const settings = await db.siteSettings.findFirst();
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// PATCH - Partial update (for individual settings forms)
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = tanpaKolomPusat(await request.json());
    const existingSettings = await db.siteSettings.findFirst();

    const settings = existingSettings
      ? await db.siteSettings.update({
          where: { id: existingSettings.id },
          data: body,
        })
      : await db.siteSettings.create({
          data: { id: "default", ...body },
        });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}

// PUT - Full update (for backwards compatibility)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = tanpaKolomPusat(await request.json());
    const existingSettings = await db.siteSettings.findFirst();

    const settings = existingSettings
      ? await db.siteSettings.update({
          where: { id: existingSettings.id },
          data: body,
        })
      : await db.siteSettings.create({
          data: { id: "default", ...body },
        });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
