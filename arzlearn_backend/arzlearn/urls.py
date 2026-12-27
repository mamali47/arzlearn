"""
آدرس‌دهی اصلی پروژه.
"""

import os

from django.contrib import admin
from django.contrib.sitemaps.views import sitemap
from django.conf import settings
from django.conf.urls.static import static
from django.http import HttpResponse
from django.urls import include, path, reverse
from django.utils.html import escape
from django.views.decorators.cache import cache_page

from articles.feeds import ArticleFeed
from articles.sitemaps import (
    ArticleSitemap,
    CategorySitemap,
    PriceSitemap,
    StaticViewSitemap,
)
from arzlearn.seo import site_url

sitemaps = {
    'static': StaticViewSitemap,
    'articles': ArticleSitemap,
    'categories': CategorySitemap,
    'prices': PriceSitemap,
}


def sitemap_index_view(request, sitemaps):
    """
    ایندکس سایت‌مپ با آدرس‌هایی که همیشه از SITE_URL ساخته می‌شوند.

    نسخه‌ی پیش‌فرض جنگو آدرس بخش‌ها را از روی هدر Host درخواست می‌سازد؛ اگر
    nginx هدر Host را درست پاس ندهد (یا فایل از دامنه‌ی دیگری خوانده شود) گوگل
    آدرس‌های اشتباه می‌بیند و در Search Console خطای «Couldn't fetch» /
    «Temporary processing error» می‌دهد.
    """
    base = site_url()
    entries = []
    for section, site in sitemaps.items():
        site = site() if callable(site) else site
        pages = site.paginator.num_pages
        for page in range(1, pages + 1):
            loc = f"{base}{reverse('sitemap-section', kwargs={'section': section})}"
            if page > 1:
                loc += f'?p={page}'
            entries.append(loc)

    body = ''.join(f'<sitemap><loc>{escape(loc)}</loc></sitemap>' for loc in entries)
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        f'{body}</sitemapindex>'
    )
    return HttpResponse(xml, content_type='application/xml; charset=utf-8')


def robots_txt(request):
    """
    robots.txt پویا.

    قانون مهم: صفحه‌ای که meta robots=noindex دارد (ورود، ثبت‌نام، ...) را
    نباید در robots.txt بست! اگر خزنده اجازه‌ی خواندن صفحه را نداشته باشد،
    تگ noindex را نمی‌بیند و ممکن است آدرس را فقط بر اساس لینک‌ها ایندکس کند
    («Indexed, though blocked by robots.txt»). پس این صفحات اینجا باز می‌مانند
    و noindex خودشان کار حذف از ایندکس را انجام می‌دهد.

    فقط آدرس‌های جستجو با query (?q=) بسته‌اند: بی‌نهایت URL بی‌ارزش می‌سازند.
    """
    base = site_url()
    lines = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /*?q=',
        '',
        '# ربات‌های هوش مصنوعیِ اسکرپر که ترافیک سنگین می‌سازند',
        'User-agent: GPTBot',
        'Crawl-delay: 10',
        '',
        f'Sitemap: {base}/sitemap.xml',
        '',
    ]
    return HttpResponse('\n'.join(lines), content_type='text/plain; charset=utf-8')


# آدرس پنل ادمین از .env خوانده می‌شود؛ برای پروداکشن به یک مسیر غیرقابل‌حدس تغییر بده.
ADMIN_URL = os.environ.get('ADMIN_URL', 'admin/')

urlpatterns = [
    path(ADMIN_URL, admin.site.urls),
    path('ckeditor5/', include('django_ckeditor_5.urls')),

    # سایت‌مپ به‌صورت index + بخش‌های جداگانه. مزیت: وقتی تعداد مقالات زیاد
    # شود گوگل مجبور نیست یک فایل غول‌پیکر بخواند و در Search Console هم
    # می‌فهمی دقیقاً کدام بخش مشکل دارد.
    path('sitemap.xml', cache_page(60 * 60)(sitemap_index_view),
         {'sitemaps': sitemaps}, name='sitemap-index'),
    path('sitemap-<section>.xml', cache_page(60 * 60)(sitemap),
         {'sitemaps': sitemaps}, name='sitemap-section'),

    path('robots.txt', robots_txt, name='robots'),
    path('rss.xml', cache_page(60 * 15)(ArticleFeed()), name='rss'),

    path('api/accounts/', include('accounts.urls')),
    path('api/articles/', include('articles.urls')),
    path('api/comments/', include('comments.urls')),
    path('api/prices/', include('prices.urls')),
    path('api/socials/', include('socials.urls')),
    path('api/payments/', include('payments.urls')),
    path('api/extras/', include('extras.urls')),
    path('api/tools/', include('tools.urls')),
    path('api/rewards/', include('rewards.urls')),
    path('api/glossary/', include('glossary.urls')),
    path('api/exchanges/', include('exchanges.urls')),
    path('api/economic-calendar/', include('economic_calendar.urls')),
    path('api/topbanner/', include('topbanner.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
