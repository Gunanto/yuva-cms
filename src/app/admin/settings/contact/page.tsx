import { db } from "@/lib/db";
import { ContactSettingsForm } from "@/components/admin/settings/contact-form";
import { WorkingHours } from "@/lib/validations";

const defaultWorkingHours: WorkingHours = {
  monday: { open: "09:00", close: "18:00", closed: false },
  tuesday: { open: "09:00", close: "18:00", closed: false },
  wednesday: { open: "09:00", close: "18:00", closed: false },
  thursday: { open: "09:00", close: "18:00", closed: false },
  friday: { open: "09:00", close: "18:00", closed: false },
  saturday: { open: "09:00", close: "14:00", closed: false },
  sunday: { open: "09:00", close: "18:00", closed: true },
};

export default async function ContactSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    contactEmail: settings?.contactEmail || "",
    contactPhone: settings?.contactPhone || "",
    contactPhone2: settings?.contactPhone2 || "",
    whatsapp: settings?.whatsapp || "",
    address: settings?.address || "",
    mapUrl: settings?.mapUrl || "",
    workingHours: (settings?.workingHours as WorkingHours) || defaultWorkingHours,
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">İletişim Bilgileri</h1>
      <ContactSettingsForm initialData={initialData} />
    </div>
  );
}
