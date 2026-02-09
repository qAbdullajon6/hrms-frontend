# HRMS Frontend

HRMS (Human Resource Management System) — xodimlar, bo‘limlar, ta’tillar, maosh, davomat va boshqa modullarni boshqarish uchun React SPA.

## Loyiha haqida

Frontend HRMS backend API bilan ishlaydi. Foydalanuvchilar tizimga kirishi (login), xodimlar va nomzodlar ro‘yxati, ta’til so‘rovlari, maosh, davomat (check-in/check-out), bayramlar, vakansiyalar, sozlamalar (2FA, email bildirishnomalar, ish vaqti) kabi sahifalardan foydalanadi. Rollar: `admin`, `hr`, `employee` — ruxsatlar ularga qarab belgilanadi.

## Texnologiyalar

- **React 18** + **TypeScript**
- **Vite** — build va dev server
- **React Router** — marshrutlash
- **Redux Toolkit** — state (auth, employee wizard, filter)
- **TanStack Query (React Query)** — server ma’lumotlari va cache
- **Tailwind CSS** + **shadcn/ui** — UI
- **Zod** — form validatsiya
- **React Hook Form** — formalar

## Talablar

- Node.js 18+
- Backend ishlab turgan bo‘lishi kerak (API URL `.env` da)

## O‘rnatish

```bash
npm install
```

## Muhit o‘zgaruvchilari

Loyiha ildizida `.env` yoki `.env.local` yarating:

```env
VITE_API_URL=http://localhost:5000
```

Production uchun frontend deploy qilingan domen va backend URL ni moslashtiring (masalan `VITE_API_URL=https://your-api.onrender.com`).

## Ishga tushirish

### Development

```bash
npm run dev
```

Brauzerda odatda `http://localhost:5173` ochiladi.

### Production build

```bash
npm run build
```

Chiqish papkasi: `dist/`. Static fayllarni istalgan hostingda (Vercel, Netlify, Render static site va h.k.) xizmat qilishingiz mumkin.

### Buildni tekshirish

```bash
npm run build
npm run preview
```

## Deploy (masalan Vercel / Netlify)

1. Reponi ulang.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Environment variable: `VITE_API_URL` = backend API manzili (masalan `https://hrms-api.onrender.com`)

CORS backend da sozlanadi: `CLIENT_URL` da frontend domeni ko‘rsatilishi kerak.

## Loyiha tuzilishi (qisqacha)

```
frontend/
├── src/
│   ├── app/           # Store, routing
│   ├── components/    # UI komponentlar (shadcn, theme)
│   ├── http/          # API client (axios), base URL
│   ├── layout/        # Layout, sidebar, page header
│   ├── modules/       # Modullar (auth, employees, leaves, payroll, ...)
│   │   ├── auth/
│   │   ├── employees/
│   │   ├── leaves/
│   │   ├── candidates/
│   │   ├── payroll/
│   │   ├── attendance/
│   │   ├── profile/
│   │   ├── settings/
│   │   ├── holidays/
│   │   ├── jobs/
│   │   ├── departments/
│   │   └── ...
│   ├── features/      # Redux slices (auth, employees step1–step4, filter)
│   └── config/        # Roles, permissions
├── public/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Default login (backend seed dan)

- Admin: `admin@hrms.com` / `admin123`
- Yoki test xodim: `sarah.connor1@company.com` / `Password1`

## Litsenziya

ISC.
