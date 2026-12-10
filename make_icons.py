# -*- coding: utf-8 -*-
# Генератор иконки Doomsday Guide: тёмный фон, янтарная рамка, «DD» + галочка выживания
from PIL import Image, ImageDraw, ImageFont
import os

BASE = os.path.dirname(os.path.abspath(__file__))
ACC = (240, 168, 50)        # --acc
DARK = (20, 22, 26)         # --bg
DARK2 = (28, 31, 37)        # --bg2


def make_icon(size):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = size

    # фон: вертикальный градиент DARK2 -> DARK со скруглением
    mask = Image.new('L', (s, s), 0)
    md = ImageDraw.Draw(mask)
    rad = max(2, s // 5)
    md.rounded_rectangle([0, 0, s - 1, s - 1], radius=rad, fill=255)
    grad = Image.new('RGBA', (s, s))
    gd = ImageDraw.Draw(grad)
    for y in range(s):
        t = y / max(1, s - 1)
        c = tuple(int(DARK2[i] + (DARK[i] - DARK2[i]) * t) for i in range(3)) + (255,)
        gd.line([(0, y), (s, y)], fill=c)
    img.paste(grad, (0, 0), mask)

    # янтарная рамка
    bw = max(2, s // 24)
    d.rounded_rectangle([bw // 2, bw // 2, s - 1 - bw // 2, s - 1 - bw // 2],
                        radius=rad, outline=ACC + (255,), width=bw)

    # текст DD по центру
    try:
        font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', int(s * 0.46))
    except Exception:
        font = ImageFont.load_default()
    text = 'DD'
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx, ty = (s - tw) // 2 - bbox[0], int(s * 0.40) - th // 2 - bbox[1]
    d.text((tx, ty), text, font=font, fill=ACC + (255,))

    # полоса-«горизонт» снизу
    line_y = int(s * 0.70)
    d.line([(int(s * 0.18), line_y), (int(s * 0.82), line_y)], fill=ACC + (255,), width=max(1, s // 32))
    # точка-«выживший»
    r = max(1, s // 22)
    cx, cy = int(s * 0.62), int(s * 0.78)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=ACC + (255,))
    return img


# ICO для exe (мульти-размерный)
sizes = [16, 24, 32, 48, 64, 128, 256]
imgs = [make_icon(sz) for sz in sizes]
imgs[-1].save(os.path.join(BASE, 'icon.ico'), format='ICO',
              sizes=[(sz, sz) for sz in sizes], append_images=imgs[:-1])
print('icon.ico OK')

# PNG для Android mipmap
mipmap = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for name, sz in mipmap.items():
    outdir = os.path.join(BASE, 'apk-build', 'apk', 'app', 'src', 'main', 'res', 'mipmap-' + name)
    os.makedirs(outdir, exist_ok=True)
    make_icon(sz).save(os.path.join(outdir, 'ic_launcher.png'))
print('android mipmaps OK')
