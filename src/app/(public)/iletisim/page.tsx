import { Metadata } from "next";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { WorkingHours } from "@/lib/validations";
import { ContactForm } from "@/components/public/contact-form";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi kami untuk informasi seputar sekolah, PPDB, dan layanan administrasi.",
};

const defaultWorkingHours: WorkingHours = {
  monday: { open: "09:00", close: "18:00", closed: false },
  tuesday: { open: "09:00", close: "18:00", closed: false },
  wednesday: { open: "09:00", close: "18:00", closed: false },
  thursday: { open: "09:00", close: "18:00", closed: false },
  friday: { open: "09:00", close: "18:00", closed: false },
  saturday: { open: "09:00", close: "14:00", closed: false },
  sunday: { open: "09:00", close: "18:00", closed: true },
};

const dayNames: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};

function formatWorkingHours(workingHours: WorkingHours | undefined): string {
  if (!workingHours) {
    return "Jam layanan belum ditentukan";
  }

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ] as const;

  return days
    .map((day) => {
      const dayData = workingHours[day];
      if (dayData?.closed) {
        return `${dayNames[day]}: Tutup`;
      }
      return `${dayNames[day]}: ${dayData?.open || "09:00"} - ${dayData?.close || "18:00"}`;
    })
    .join("<br />");
}

export default async function ContactPage() {
  const settings = await db.siteSettings.findFirst();

  const contactData = {
    email: settings?.contactEmail || null,
    phone: settings?.contactPhone || null,
    phone2: settings?.contactPhone2,
    whatsapp: settings?.whatsapp,
    address: settings?.address || null,
    mapUrl: settings?.mapUrl,
    workingHours:
      (settings?.workingHours as WorkingHours) || defaultWorkingHours,
  };
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-primary to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900">Kontak</h1>
            <p className="mt-4 text-lg text-gray-600">
              Hubungi kami untuk informasi seputar sekolah, PPDB, dan layanan administrasi
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            {/* Contact Form */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Kirim Pesan
              </h2>
              <ContactForm />
            </div>

            {/* Contact Info */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Informasi Kontak
              </h2>
              <div className="space-y-6">
                {(contactData.phone || contactData.whatsapp) && (
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <Phone className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Telepon</h3>
                    <p className="mt-1 text-gray-600">
                      {contactData.phone}
                      {contactData.phone2 && (
                        <>
                          <br />
                          {contactData.phone2}
                        </>
                      )}
                    </p>
                    {contactData.whatsapp && (
                      <p className="mt-1 text-sm text-green-600">
                        WhatsApp: {contactData.whatsapp}
                      </p>
                    )}
                  </div>
                </div>
                )}
                {contactData.email && (
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <Mail className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Email</h3>
                    <p className="mt-1 text-gray-600">{contactData.email}</p>
                  </div>
                </div>
                )}
                {contactData.address && (
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <MapPin className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Alamat</h3>
                    <p
                      className="mt-1 text-gray-600"
                      dangerouslySetInnerHTML={{ __html: contactData.address }}
                    />
                  </div>
                </div>
                )}
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <Clock className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Jam Layanan
                    </h3>
                    <p
                      className="mt-1 text-gray-600"
                      dangerouslySetInnerHTML={{
                        __html: formatWorkingHours(contactData.workingHours),
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Map */}
              {contactData.mapUrl ? (
                <div
                  className="mt-8 aspect-video rounded-xl overflow-hidden"
                  dangerouslySetInnerHTML={{ __html: contactData.mapUrl }}
                />
              ) : (
                <div className="mt-8 aspect-video rounded-xl bg-gray-200 flex items-center justify-center">
                  <p className="text-gray-500">Area Peta</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
