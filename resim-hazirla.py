#!/usr/bin/env python3
"""Oyunda geçen simgelerin üç boyutlu resimlerini hazırlar.
Kaynak: npm paketi @lobehub/fluent-emoji-3d (Microsoft Fluent Emoji, MIT lisansı).
Kullanım: python3 resim-hazirla.py <paketin assets klasörü>
Çıktı: resim/<kod>.webp ve resim.js (hangi simgenin resmi var listesi)."""
import re, os, sys, glob
from PIL import Image
K = sys.argv[1]
R = re.compile(r'(?:[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\u23E9-\u23FA][\uFE0F]?(?:\u200D[\U0001F300-\U0001FAFF\u2600-\u27BF]\uFE0F?)*)')
DISI = set('✓✕✗➜★')
hepsi = set()
for f in ['index.html', 'icerik.js', 'icerik-kuslar.js', 'kuslar.js', 'kalp.js', 'kainat.js', 'akis.js', 'sahne.js']:
    if os.path.exists(f): hepsi |= set(R.findall(open(f, encoding='utf-8').read()))
os.makedirs('resim', exist_ok=True)
isler, yok = {}, []
for e in sorted(hepsi - DISI):
    kod = '-'.join(f'{ord(c):x}' for c in e if c != '\uFE0F')
    y = next((p for p in (f'{K}/{kod}.webp', f'{K}/' + '-'.join(f'{ord(c):x}' for c in e) + '.webp', f'{K}/{kod}-fe0f.webp') if os.path.exists(p)), None)
    if not y: yok.append(e); continue
    isler[kod] = y
def yap(a):
    kod, y = a; h = f'resim/{kod}.webp'
    if not os.path.exists(h):
        im = Image.open(y).convert('RGBA'); im.thumbnail((192, 192), Image.LANCZOS); im.save(h, quality=80, method=4)
    return os.path.getsize(h)
for f in glob.glob('resim/*.webp'):
    if os.path.basename(f)[:-5] not in isler: os.remove(f)
from multiprocessing import Pool
with Pool(4) as p: top = sum(p.map(yap, isler.items()))
var = list(isler)
open('resim.js', 'w', encoding='utf-8').write('/* resim-hazirla.py üretir; elle düzenlemeyin. */\nconst RESIMLER = new Set("' + ' '.join(sorted(set(var))) + '".split(" "));\n')
print(len(var), 'resim', top // 1024, 'KB; olmayan:', ''.join(yok))
