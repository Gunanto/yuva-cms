import Link from "next/link";
import { Card, CardContent } from "@/components/ui";
import { Sparkles, LayoutGrid, FileText, Megaphone } from "lucide-react";

const sections = [
  {
    title: "Hero Bölümü",
    description: "Ana sayfa başlık, alt başlık ve butonları düzenleyin",
    href: "/admin/settings/homepage/hero",
    icon: Sparkles,
  },
  {
    title: "Bölüm Ayarları",
    description: "Hizmetler, Blog ve CTA bölümlerini yapılandırın",
    href: "/admin/settings/homepage/sections",
    icon: LayoutGrid,
  },
];

export default function HomepageSettingsPage() {
  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Ana Sayfa Ayarları</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="h-full transition-all hover:shadow-md hover:border-brand-secondary">
              <CardContent className="flex items-start gap-4 p-6">
                <div className="rounded-lg bg-brand-primary p-3">
                  <section.icon className="h-6 w-6 text-brand-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{section.title}</h3>
                  <p className="mt-1 text-sm text-gray-500">{section.description}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
