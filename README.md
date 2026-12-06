# موقع مصنع عثمان (Etman)

## الرفع على GitHub وربطه بـ Cloudflare
1. ارفع محتويات المجلد على مستودع GitHub جديد.
2. أنشئ قاعدة البيانات: `npx wrangler d1 create etman-db` ثم انسخ `database_id` وضعه في `wrangler.jsonc`.
3. شغّل الجداول والبيانات التجريبية على الريموت:
   `npx wrangler d1 execute etman-db --remote --file=schema.sql`
   `npx wrangler d1 execute etman-db --remote --file=seed.sql`
4. الأسرار: `npx wrangler secret put JWT_SECRET` ثم `ADMIN_PASSWORD` (وكلمة سر أولية)، واختياري `ADMIN_USER` (الافتراضي admin).
5. من لوحة Cloudflare: Workers & Pages ← Create ← Import a repository ← اختر المستودع. أوامر البناء: `npm install` / `npm run build` / `npm run deploy`.
6. ادخل على `/admin` وغيّر كلمة السر من تبويب "كلمة السر".

## تشغيل محلي
`npm install && npm run build && npx wrangler dev` (ضع الأسرار في ملف `.dev.vars`).
