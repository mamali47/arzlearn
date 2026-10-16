# چک‌لیست دیپلوی و تست سئو

بعد از دیپلوی این تغییرات، روی سرور اجرا کن:

```bash
./deploy.sh        # npm ci + build + generate_static_pages (همه‌ی صفحات + پاک‌سازی صفحات قدیمی)
```

سپس از هر جایی (کامپیوتر خودت) این‌ها را تست کن:

```bash
# ۱) آدرس بدون اسلش باید 301 به نسخه‌ی با اسلش بدهد
curl -sI https://arzlearn.ir/article/copy-trading | grep -iE "^HTTP|^location"
#   انتظار: HTTP/2 301  و  location: /article/copy-trading/

# ۲) آدرس با اسلش باید مستقیم 200 بدهد و canonical آن با خودش یکی باشد
curl -sI https://arzlearn.ir/article/copy-trading/ | head -1
curl -s  https://arzlearn.ir/article/copy-trading/ | grep -o '<link rel="canonical"[^>]*>'
#   انتظار: href="https://arzlearn.ir/article/copy-trading/"

# ۳) آدرس ناموجود باید 404 بدهد، نه 200
curl -sI https://arzlearn.ir/article/does-not-exist-xyz/ | head -1

# ۴) sitemap و robots
curl -s https://arzlearn.ir/sitemap.xml
curl -s https://arzlearn.ir/robots.txt
curl -s https://arzlearn.ir/sitemap-articles.xml | head -c 600
#   همه‌ی <loc> ها باید https://arzlearn.ir/.../ (با اسلش) باشند

# ۵) www و http باید 301 به https://arzlearn.ir بدهند
curl -sI http://www.arzlearn.ir/ | grep -iE "^HTTP|^location"
```

## بعد از آن در Search Console

1. Sitemaps ← آدرس قبلی `sitemap.xml` را حذف و دوباره Submit کن.
2. Page indexing ← روی هر دلیل («Alternative page with proper canonical tag»،
   «Duplicate, Google chose different canonical than user»، «Page with redirect»،
   «Indexed, though blocked by robots.txt») دکمه‌ی **Validate fix** را بزن.
3. چند مقاله‌ی مهم را در URL Inspection با آدرس **با اسلش** بازرسی و Request indexing کن.

اعتبارسنجی گوگل چند روز تا چند هفته طول می‌کشد؛ اعداد به‌تدریج پایین می‌آیند.
