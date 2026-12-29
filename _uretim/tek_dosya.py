"""Bütün siteyi tek HTML dosyasında toplar (yalnızca önizleme için).
Çalıştırma: python3 _uretim/tek_dosya.py cikti.html"""
import base64, json, os, re, sys
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
oku = lambda f: open(os.path.join(KOK, f), encoding='utf-8').read()
TIP = {'webp': 'image/webp', 'svg': 'image/svg+xml', 'woff2': 'font/woff2'}
veri = lambda f: f'data:{TIP[f.rsplit(".", 1)[1]]};base64,' + base64.b64encode(open(os.path.join(KOK, f), 'rb').read()).decode()
sayfa, gorsel = {}, {}
for f in sorted(x for x in os.listdir(KOK) if x.endswith('.html')):
    s = re.sub(r'\?v=[0-9a-f]{6}(?=[" ])', '', oku(f))
    govde = re.sub(r'<script.*?</script>', '', re.search(r'<body>(.*)</body>', s, re.S)[1], flags=re.S)
    govde = re.sub(r' srcset="[^"]+ \d+w" sizes="[^"]+"', '', govde)   # tek dosyada küçük kopyalar kullanılmaz
    for g in re.findall(r'(?:src|srcset)="(img/[^"]+)"', govde): gorsel.setdefault(g, veri(g))
    sayfa[f[:-5]] = [re.search(r'<title>(.*?)</title>', s)[1], govde]
css = re.sub(r'url\((font/[^)]+)\)', lambda m: f'url({veri(m[1])})', oku('stil.css')).replace('@view-transition{navigation:auto}', '')
js = lambda x: json.dumps(x, ensure_ascii=False).replace('</', '<\\/')
kod = lambda f: oku(f).replace('</script', '<\\/script')
cikti = f'''<!DOCTYPE html>
<html lang="tr" class="js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>2AS Güvenlik</title>
<link rel="icon" href="{veri('img/simge.svg')}"><style>{css}</style></head><body><script>
{{
const SAYFA = {js(sayfa)}, GORSEL = {js(gorsel)};
const ayar = () => {{ {kod('ayar.js')} }}, olcum = () => {{ {kod('fiup-olcum.js')} }}, sahne = () => {{ {kod('sahne.js')} }}, site = () => {{ {kod('site.js')} }};
// Sayfa değişince önceki sayfanın dinleyicileri kaldırılır.
let dinleyen = [], suan = '';
for (const h of [window, document]) {{ const ekle = h.addEventListener; h.addEventListener = function (...a) {{ dinleyen.push([h, a]); return ekle.apply(h, a); }}; h.asil = ekle; }}
function ac(ad, parca) {{
  if (!SAYFA[ad]) ad = '404';
  dinleyen.forEach(([h, a]) => h.removeEventListener(...a)); dinleyen = []; suan = ad;
  document.documentElement.classList.remove('menu-acik'); window.sahneBitti = false;
  document.title = SAYFA[ad][0];
  document.body.innerHTML = SAYFA[ad][1].replace(/(src|srcset)="(img\\/[^"]+)"/g, (_, a, g) => `${{a}}="${{GORSEL[g]}}"`);
  scrollTo({{ top: 0, behavior: 'instant' }});
  ayar(); olcum(); if (document.getElementById('sahne')) sahne(); site();
  if (parca) document.getElementById(parca)?.scrollIntoView();
}}
function git(ad, parca, yeni) {{ try {{ history[yeni ? 'pushState' : 'replaceState']({{ ad, parca }}, '', '#' + (parca || ad)); }} catch (e) {{}} ac(ad, parca); }}
document.asil('click', e => {{
  const a = e.target.closest && e.target.closest('a[href]'), m = a && /^([\\w-]+)\\.html(?:#(.+))?$/.exec(a.getAttribute('href'));
  if (!m || e.ctrlKey || e.metaKey) return;
  e.preventDefault(); git(m[1], m[2], true);
}});
window.asil('popstate', e => {{ if (e.state && e.state.ad) ac(e.state.ad, e.state.parca); }});
git(SAYFA[location.hash.slice(1)] ? location.hash.slice(1) : 'index');
}}
</script></body></html>'''
open(sys.argv[1], 'w', encoding='utf-8').write(cikti)
print(sys.argv[1], round(len(cikti) / 1e6, 1), 'MB')
