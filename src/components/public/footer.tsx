import Link from "next/link";
import Image from "next/image";

interface FooterProps {
  siteName: string;
  siteDescription: string | null;
  logo: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
}

export function Footer({
  siteName,
  siteDescription,
  logo,
  contactEmail,
  contactPhone,
  address,
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Logo & Description */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              {logo ? (
                <Image
                  src={logo}
                  alt={siteName}
                  width={40}
                  height={40}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <div className="h-10 w-10 rounded-lg bg-brand-accent flex items-center justify-center">
                  <span className="text-white font-bold text-lg">{siteName.charAt(0)}</span>
                </div>
              )}
              <span className="text-xl font-bold text-gray-900">{siteName}</span>
            </Link>
            <p className="mt-4 text-sm text-gray-600">
              {siteDescription || "Uzman dermatoloji hizmetleri ile cilt sağlığınız için yanınızdayız."}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Hızlı Bağlantılar</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/" className="text-sm text-gray-600 hover:text-brand-accent">
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link href="/hakkimizda" className="text-sm text-gray-600 hover:text-brand-accent">
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-sm text-gray-600 hover:text-brand-accent">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/iletisim" className="text-sm text-gray-600 hover:text-brand-accent">
                  İletişim
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">İletişim</h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-600">
              {contactPhone && <li>{contactPhone}</li>}
              {contactEmail && <li>{contactEmail}</li>}
              {address && <li>{address}</li>}
              {!contactPhone && !contactEmail && !address && (
                <>
                  <li>+90 555 555 5555</li>
                  <li>info@example.com</li>
                </>
              )}
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Çalışma Saatleri</h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-600">
              <li>Pazartesi - Cuma: 09:00 - 18:00</li>
              <li>Cumartesi: 09:00 - 14:00</li>
              <li>Pazar: Kapalı</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-gray-200 pt-8">
          <p className="text-center text-sm text-gray-500">
            © {currentYear} {siteName}. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
}
