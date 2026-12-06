# موقع مصنع عثمان (Etman)

تطبيق React + Vite يعمل على Cloudflare Worker واحد. الـ API والبيانات على Cloudflare D1، والصور محفوظة داخل D1 كـ BLOB. لا يستخدم Supabase أو R2.

## بنية المشروع
- `src/`: واجهة React وملفات Worker.
- `public/logo.svg`: الشعار المؤقت (استبدله بالشعار الأصلي عند توفره).
- `schema.sql`: إنشاء جداول D1.
- `seed.sql`: بيانات أولية تجريبية؛ شغّله مرة واحدة فقط.
- `wrangler.jsonc`: إعداد Worker وD1.

## تجهيز D1
1. من Cloudflare افتح **Workers & Pages → D1 SQL Database** وأنشئ قاعدة باسم `etman-db`.
2. انسخ UUID الخاص بقاعدة البيانات إلى `database_id` في `wrangler.jsonc` بدل `REPLACE_WITH_D1_DATABASE_ID`.
3. من جذر المشروع نفّذ:
   ```bash
   npx wrangler d1 execute etman-db --remote --file=./schema.sql
   npx wrangler d1 execute etman-db --remote --file=./seed.sql
   ```
   لا تعِد تشغيل `seed.sql` على قاعدة تحتوي البيانات مسبقًا حتى لا تتكرر المنتجات والتصنيفات.

## الأسرار المطلوبة
اضبط الأسرار من Cloudflare Worker → Settings → Variables and Secrets، أو باستخدام Wrangler:
```bash
npx wrangler secret put JWT_SECRET
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_USER
```
استخدم قيمة عشوائية طويلة لـ `JWT_SECRET` وكلمة مرور قوية وفريدة لـ `ADMIN_PASSWORD`. يمكن ترك `ADMIN_USER` دون ضبط؛ الافتراضي `admin`.

## البناء والنشر
```bash
npm install
npm run build
npx wrangler deploy
```

عند ربط GitHub بـ Cloudflare Workers Builds:
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`

تأكد من أن D1 binding اسمه `DB` مطابق للإعداد في `wrangler.jsonc`.

## التشغيل المحلي
```bash
npm install
npx wrangler dev
```
أنشئ ملف `.dev.vars` محليًا للأسرار ولا ترفعه إلى GitHub. يوجد نموذج في `.dev.vars.example`.

## ملاحظات مهمة
- صور المنتجات تُخزّن في D1 كـ BLOB؛ لا يوجد R2 binding.
- ضغط الصور يتم في المتصفح، والحد الأقصى للصورة المضغوطة 1.5MB.
- يجب اختبار تسجيل الدخول ورفع الصور وإرسال النماذج بعد ربط D1 وقبل مشاركة الموقع مع العملاء.
