# Next.js CMS Boilerplate

[English](README.md) | **Türkçe**

Next.js App Router ile geliştirilmiş; yönetim paneli, içerik yönetimi, kimlik
doğrulama ve SEO altyapısı hazır gelen bir web sitesi başlangıç projesidir.
Kurumsal siteler, kişisel markalar ve içerik odaklı projeler için temel olarak
kullanılabilir.

## Özellikler

- Responsive public site ve korumalı yönetim paneli
- Rol tabanlı kullanıcı yönetimi (`SUPER_ADMIN`, `ADMIN`, `EDITOR`)
- Blog yazısı, sayfa, alt sayfa ve SSS yönetimi
- Sürükle-bırak navigasyon ve SSS sıralama
- Tiptap tabanlı zengin metin editörü
- Ana sayfa bölümleri, marka, iletişim ve sosyal medya ayarları
- İletişim formu kayıtları ve istek sınırlama
- Dinamik metadata, Open Graph, JSON-LD, sitemap ve robots.txt
- Prisma ile PostgreSQL veri katmanı
- Dinamik marka renkleri ve logo ayarları

## Teknolojiler

- Next.js 16 ve React 19
- TypeScript
- Tailwind CSS 4
- Prisma ORM ve PostgreSQL
- Auth.js / NextAuth.js
- React Hook Form ve Zod
- Tiptap
- dnd-kit

## Gereksinimler

- Node.js 20.9 veya üzeri
- npm
- PostgreSQL veritabanı

## Kurulum

Bağımlılıkları yükleyin:

```bash
npm install
```

Proje kökünde bir `.env` dosyası oluşturun:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
AUTH_SECRET="guclu-ve-rastgele-bir-deger"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

`AUTH_SECRET` için rastgele bir değer üretebilirsiniz:

```bash
openssl rand -base64 32
```

Veritabanı şemasını uygulayın ve başlangıç verilerini oluşturun:

```bash
npm run db:push
npm run db:seed
```

Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Site [http://localhost:3000](http://localhost:3000), yönetim girişi ise
[http://localhost:3000/login](http://localhost:3000/login) adresinde çalışır.

## Başlangıç Yönetici Hesabı

Seed işlemi geliştirme ortamı için aşağıdaki hesabı oluşturur:

```text
E-posta: admin@example.com
Parola:  admin123
```

Bu bilgileri canlı ortama çıkmadan önce mutlaka değiştirin. Tercihen
`prisma/seed.ts` içindeki varsayılan bilgileri projeye özel güvenli değerlerle
güncelleyin.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm run build` | Prisma Client üretir ve production build alır |
| `npm run start` | Production sunucusunu başlatır |
| `npm run lint` | ESLint kontrollerini çalıştırır |
| `npm run db:generate` | Prisma Client üretir |
| `npm run db:push` | Şemayı veritabanına uygular |
| `npm run db:migrate` | Geliştirme migration'ı oluşturur ve uygular |
| `npm run db:seed` | Başlangıç verilerini oluşturur |
| `npm run db:studio` | Prisma Studio'yu açar |

## Temel Rotalar

| Rota | Açıklama |
| --- | --- |
| `/` | Public ana sayfa |
| `/blog` | Blog listesi |
| `/iletisim` | İletişim sayfası |
| `/login` | Yönetim girişi |
| `/admin/dashboard` | Yönetim paneli |
| `/admin/posts` | Blog yönetimi |
| `/admin/pages` | Sayfa yönetimi |
| `/admin/faqs` | SSS yönetimi |
| `/admin/contact` | İletişim kayıtları |
| `/admin/settings` | Site ve ana sayfa ayarları |

## Proje Yapısı

```text
src/
├── app/
│   ├── (auth)/       # Giriş ekranları
│   ├── (public)/     # Public sayfalar
│   ├── admin/        # Yönetim paneli
│   └── api/          # Route handler'lar
├── components/
│   ├── admin/        # Yönetim arayüzü
│   ├── public/       # Public site bileşenleri
│   ├── seo/          # Yapılandırılmış veri bileşenleri
│   └── ui/           # Tekrar kullanılabilir arayüz bileşenleri
├── lib/              # Auth, Prisma, doğrulama ve yardımcılar
└── types/            # TypeScript tipleri
prisma/
├── schema.prisma     # Veritabanı şeması
└── seed.ts           # Başlangıç verileri
```

## Yeni Projeye Uyarlama

1. `prisma/seed.ts` içindeki site metinlerini ve yönetici hesabını değiştirin.
2. `src/app/layout.tsx` içindeki varsayılan metadata değerlerini güncelleyin.
3. Yönetim panelinden logo, renk, iletişim, sosyal medya ve ana sayfa
   bölümlerini yapılandırın.
4. `NEXT_PUBLIC_SITE_URL` değerini canlı alan adınızla değiştirin.
5. Gerekirse `next.config.ts` içindeki uzak görsel kurallarını yalnızca
   kullandığınız kaynaklarla sınırlandırın.

## Production

Canlı ortamda tüm çevre değişkenlerini tanımlayın ve veritabanı şemasını
uygulayın. Migration dosyaları kullanıyorsanız dağıtım sırasında
`npx prisma migrate deploy` çalıştırın. Ardından:

```bash
npm run build
npm run start
```

Vercel dağıtımlarında build komutu Prisma Client üretimini zaten içerir.
