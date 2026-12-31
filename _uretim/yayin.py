"""Canlı siteyi (2asguvenlik.com) hazırlar. Çalıştırma: python3 _uretim/yayin.py cikti-klasoru
Önce uret.py çalışmış olmalı. Çıktı, deponun `yayin` dalına konur ve Cloudflare Pages `2as-guvenlik` projesine
zip olarak elle yüklenir (Create deployment); dala göndermek tek başına siteyi değiştirmez."""
import os, re, shutil, sys
KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CIK = os.path.abspath(sys.argv[1]); SITE = 'https://2asguvenlik.com'; TARIH = '2026-12-31'
assert not CIK.startswith(KOK + os.sep) and CIK != KOK
os.makedirs(CIK, exist_ok=True)
for x in os.listdir(CIK):          # .git korunur
    if x != '.git': y = os.path.join(CIK, x); shutil.rmtree(y) if os.path.isdir(y) else os.remove(y)
for d in ('font', 'img'): shutil.copytree(os.path.join(KOK, d), os.path.join(CIK, d))
for f in ('stil.css', 'site.js', 'sahne.js', 'fiup-olcum.js', 'ayar.js'): shutil.copy(os.path.join(KOK, f), CIK)
for f in ('favicon.ico',): shutil.copy(os.path.join(KOK, 'img', f), os.path.join(CIK, f)); os.remove(os.path.join(CIK, 'img', f))
p = os.path.join(CIK, 'ayar.js'); s = open(p, encoding='utf-8').read(); assert "'cerez.html'" in s
open(p, 'w', encoding='utf-8').write(s.replace("'cerez.html'", "'/cerez'"))
adres = lambda f: '/' if f == 'index.html' else '/' + f[:-5]
sayfa = sorted(f for f in os.listdir(KOK) if f.endswith('.html'))
def tek(s, a, b):
    s, n = re.subn(a, b, s, flags=re.S); assert n == 1, (a, n); return s
for f in sayfa:
    s = open(os.path.join(KOK, f), encoding='utf-8').read()
    if f != '404.html': s = tek(s, r'<meta name="robots"[^>]*><!--.*?-->\n', f'<link rel="canonical" href="{SITE}{adres(f)}">\n<meta property="og:url" content="{SITE}{adres(f)}">\n')
    else: s = tek(s, r'<meta name="robots"[^>]*><!--.*?-->\n', '<meta name="robots" content="noindex">\n')
    s = tek(s, r'<meta property="og:image"[^>]*><!--.*?-->', f'<meta property="og:site_name" content="2AS Güvenlik">\n<meta property="og:image" content="{SITE}/img/paylasim.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">')
    s = tek(s, r'<!-- onizleme -->.*?<!-- /onizleme -->', '')
    s = tek(s, r'<link rel="icon"[^>]*>', '<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" href="/img/simge-96.png" sizes="96x96" type="image/png">\n<link rel="icon" href="/img/simge.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/img/simge-180.png">')
    s = re.sub(r'(href=")([\w-]+\.html)(?=[#"])', lambda m: m[1] + adres(m[2]), s)
    s = re.sub(r'((?:href|src|srcset)=")(?=(?:img|font)/|[\w-]+\.(?:css|js)\b)', r'\1/', s)
    s = re.sub(r'(?<=w, )img/', '/img/', s)
    s = re.sub(r'\\?(href=\\")([\w-]+\.html)', lambda m: '\\' + m[1] + adres(m[2]), s)
    assert not re.search(r'(noindex, nofollow|taslak|<mark|<!-- |firmadan bekleniyor|[\w-]+\.html)', s), (f, re.search(r'.{40}(noindex, nofollow|taslak|<mark|<!-- |firmadan bekleniyor|[\w-]+\.html).{40}', s))
    assert not re.search(r'(?:src|srcset)="img/|, img/', s), f
    open(os.path.join(CIK, f), 'w', encoding='utf-8').write(s)
gir = [f for f in sayfa if f != '404.html']
open(os.path.join(CIK, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{adres(f)}</loc><lastmod>{TARIH}</lastmod></url>\n' for f in sorted(gir, key=lambda f: (f != 'index.html', f))) + '</urlset>\n')
open(os.path.join(CIK, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
# Arama motoru doğrulama dosyaları: silinirse Google, Bing ve Yandex kaydı düşer. .html adresi 200 dönsün diye _redirects'te iç yönlendirme var.
GOOGLE, YANDEX, INDEXNOW = 'google9e30252ee1e8f24f', 'yandex_8997d3b9acf0725d', 'c98d098e3a424db78a6ba933e15ff7e1'
open(os.path.join(CIK, GOOGLE + '.html'), 'w').write(f'google-site-verification: {GOOGLE}.html')
open(os.path.join(CIK, YANDEX + '.html'), 'w').write(f'<html>\n    <head>\n        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n    </head>\n    <body>Verification: {YANDEX[7:]}</body>\n</html>\n')
open(os.path.join(CIK, 'BingSiteAuth.xml'), 'w').write('<?xml version="1.0"?>\n<users>\n\t<user>A2FDC841673E2361A236C4ED6F088065</user>\n</users>\n')
open(os.path.join(CIK, INDEXNOW + '.txt'), 'w').write(INDEXNOW)
open(os.path.join(CIK, '_redirects'), 'w').write('/career.html /kariyer 301\n/career /kariyer 301\n'   # eski sitenin iş başvurusu sayfası
    + ''.join(f'/{d}.html /{d} 200\n' for d in (GOOGLE, YANDEX)))
open(os.path.join(CIK, '_headers'), 'w').write('''/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/img/*
  Cache-Control: public, max-age=2592000
/font/*
  Cache-Control: public, max-age=31536000, immutable
https://:project.pages.dev/*
  X-Robots-Tag: noindex
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
''')
print(len(sayfa), 'sayfa,', sum(len(f) for _, _, f in os.walk(CIK)), 'dosya')
