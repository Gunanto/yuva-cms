import { db } from "@/lib/db";
import { WhatsAppButton } from "./whatsapp-button";

export async function WhatsAppWrapper() {
  const settings = await db.siteSettings.findFirst();

  if (!settings?.whatsapp) {
    return null;
  }

  return <WhatsAppButton phoneNumber={settings.whatsapp} />;
}
