import { Metadata } from "next";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { WorkingHours } from "@/lib/validations";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Bizimle iletişime geçin. Randevu almak veya sorularınız için bize ulaşabilirsiniz.",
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
  monday: "Pazartesi",
  tuesday: "Salı",
  wednesday: "Çarşamba",
  thursday: "Perşembe",
  friday: "Cuma",
  saturday: "Cumartesi",
  sunday: "Pazar",
};

function formatWorkingHours(workingHours: WorkingHours | undefined): string {
  if (!workingHours) {
    return "Çalışma saatleri belirtilmemiş";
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
        return `${dayNames[day]}: Kapalı`;
      }
      return `${dayNames[day]}: ${dayData?.open || "09:00"} - ${dayData?.close || "18:00"}`;
    })
    .join("<br />");
}

export default async function ContactPage() {
  const settings = await db.siteSettings.findFirst();

  const contactData = {
    email: settings?.contactEmail || "info@example.com",
    phone: settings?.contactPhone || "+90 555 555 5555",
    phone2: settings?.contactPhone2,
    whatsapp: settings?.whatsapp,
    address:
      settings?.address ||
      "Örnek Mahallesi, Örnek Sokak No: 1<br />Kadıköy, İstanbul",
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
            <h1 className="text-4xl font-bold text-gray-900">İletişim</h1>
            <p className="mt-4 text-lg text-gray-600">
              Sorularınız için bize ulaşın veya randevu alın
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
                Bize Yazın
              </h2>
              <form className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Ad Soyad
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent focus:outline-none"
                      placeholder="Adınız Soyadınız"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Telefon
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent focus:outline-none"
                      placeholder="05XX XXX XX XX"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    E-posta
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent focus:outline-none"
                    placeholder="ornek@email.com"
                  />
                </div>
                <div>
                  <label
                    htmlFor="subject"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Konu
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent focus:outline-none"
                  >
                    <option value="">Konu Seçin</option>
                    <option value="randevu">Randevu Talebi</option>
                    <option value="bilgi">Bilgi Almak İstiyorum</option>
                    <option value="sikayet">Şikayet/Öneri</option>
                    <option value="diger">Diğer</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Mesajınız
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent focus:outline-none resize-none"
                    placeholder="Mesajınızı buraya yazın..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-brand-accent px-6 py-3 text-base font-medium text-white hover:bg-brand-secondary transition-colors"
                >
                  Gönder
                </button>
              </form>
            </div>

            {/* Contact Info */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                İletişim Bilgileri
              </h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <Phone className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Telefon</h3>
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
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <Mail className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">E-posta</h3>
                    <p className="mt-1 text-gray-600">{contactData.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <MapPin className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Adres</h3>
                    <p
                      className="mt-1 text-gray-600"
                      dangerouslySetInnerHTML={{ __html: contactData.address }}
                    />
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-brand-primary p-3">
                    <Clock className="h-6 w-6 text-brand-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Çalışma Saatleri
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
                  <p className="text-gray-500">Harita Alanı</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
