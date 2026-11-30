# Bardiya Alizadeh · Farland_game

سایت بردیا علیزاده، ملقب به کبیر، با نام هنری فارلند گیم. [سایت فارسی](https://farlandgame.github.io/?lang=fa) · [رزومهٔ یک‌دقیقه‌ای](https://farlandgame.github.io/resume/fa/) · [بایگانی آثار](https://farlandgame.github.io/archive/fa/)

## اثر بعدی را کجا بگذارم؟

رسانه و مشخصات اثر را در مخزن موضوعی خودش وارد کن. برای یک انیمیشن، این مخزن **Animation-Portfolio** است. سایت فهرست‌های مبدأ را روزانه می‌خواند، اعتبارها و شناسهٔ ثابت را حفظ می‌کند و صفحهٔ مستقل اثر را می‌سازد. چهار انتخاب اصلی خانه تصمیم سردبیری هستند. [راهنمای فارسی با مثال و روش پس‌گرفتن اجازهٔ نمایش](ADD-WORK.fa.md)

## ساخت و بازبینی

در ریشهٔ این مخزن با Node.js ۲۴ اجرا کن. دو دستور اول به گیت‌هاب وصل می‌شوند. برای پیش‌نمایش آفلاین با فهرست ثبت‌شده، از دستور سوم شروع کن.

```sh
node tools/sync-github.mjs
node tools/sync-works.mjs
node tools/build-project-pages.mjs
node tools/build-work-index.mjs
node tools/build-resume.mjs
node tools/build-home.mjs
node tools/check-site.mjs
node --test tools/sync-works.test.mjs
node tools/preview.mjs 8000
```

صفحهٔ فارسی در `http://localhost:8000/?lang=fa` باز می‌شود. تولید صفحات به API در مرورگر بازدیدکننده وابسته نیست. برای دیدن نتیجهٔ تطبیق آخرین فهرست ثبت‌شده، [گزارش منابع](reports/source-reconciliation.json) را ببین.

## انتشار

گردش‌کار **Publish portfolio** با تغییر شاخهٔ `main`، اجرای دستی و روزانه در ساعت ۰۳:۲۷ UTC اجرا می‌شود. فقط خروجی `dist/` روی GitHub Pages منتشر می‌شود. همگام‌سازی ناموفق، نسخهٔ عمومیِ سالم قبلی را حفظ می‌کند. جزئیات اعتبار و اجازهٔ نمایش اثر در مخزن موضوعی آن نگهداری می‌شود.
