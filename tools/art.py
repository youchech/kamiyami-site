"""Cuts the full-size artwork into the pictures the site and YouTube use. Usage: art.py <art folder> <youtube folder>"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
A, Y = sys.argv[1], sys.argv[2]
o = lambda n: Image.open(f'{A}/{n}.png').convert('RGB')
def web(i, name, w=None, q=86):
    if w: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    i.save(f'img/{name}.webp', quality=q, method=6)
logo, banner, avatar, button, hero = o('logo'), o('banner'), o('avatar'), o('button'), o('plates')
for n, i in (('hero', hero), ('button', button), ('logo', logo)):
    web(i, n); web(i, n + '-800', 800)
FACES = ['calm', 'happy', 'angry', 'shocked', 'sad', 'nervous', 'suspicious', 'dizzy']
POSES = ['walk', 'run', 'jump', 'slip', 'sit', 'sneak']
def sheet(who, l1, l2, fc, pc):
    im = np.array(o(who)); mask = im.min(2) < 232
    def cut(y0, y1, cx, names, folder, size):
        m = np.zeros_like(mask); m[y0:y1] = mask[y0:y1]
        lab, n = nd.label(nd.binary_dilation(m, iterations=3))
        box = nd.find_objects(lab)
        groups = [[] for _ in cx]
        for k, b in enumerate(box, 1):
            c = (b[1].start + b[1].stop) / 2
            if b[1].stop - b[1].start > 1200: continue
            groups[min(range(len(cx)), key=lambda j: abs(cx[j] - c))].append(k)
        for name, g in zip(names, groups):
            sel = np.isin(lab, g); ys, xs = np.where(sel)
            out = np.full(im.shape, 255, np.uint8); out[sel] = im[sel]
            c = Image.fromarray(out[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
            s = max(c.size) + 8; q = Image.new('RGB', (s, s), 'white'); q.paste(c, ((s - c.width) // 2, s - c.height - 4))
            web(q, f'{folder}/{who}-{name}', size, 88)
    cut(l1 + 4, l2 - 4, fc, FACES, 'faces', 220)
    cut(l2 + 4, 1020, pc, POSES, 'poses', 300)
    cut(4, l1 - 4, [390, 770, 1145], ['front', 'side', 'back'], 'poses', 440)
sheet('kami', 424, 697, [105, 285, 470, 660, 845, 1030, 1215, 1425], [120, 370, 615, 870, 1130, 1385])
sheet('yami', 417, 716, [107, 297, 483, 665, 852, 1045, 1238, 1435], [135, 385, 630, 885, 1140, 1405])
def fill(i, size, w, c):
    i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    S = Image.new('RGB', size, c); m = Image.new('L', i.size, 0)
    ImageDraw.Draw(m).rectangle((12, 12, i.width - 12, i.height - 12), fill=255)
    S.paste(i, ((size[0] - i.width) // 2, (size[1] - i.height) // 2), m.filter(ImageFilter.GaussianBlur(5))); return S
p = fill(avatar, (1600, 1600), 1400, avatar.getpixel((60, 60)))
sq = lambda n: p.resize((n, n), Image.LANCZOS)
sq(800).save(f'{Y}/profile-picture.png'); sq(150).save(f'{Y}/watermark.png')
b = fill(banner, (2560, 1440), 1600, banner.getpixel((1000, 60))); b.save(f'{Y}/banner.png'); b.crop((507, 508, 2053, 931)).save(f'{Y}/banner-as-phones-show-it.png')
logo.save(f'{Y}/logo.png')
for n in (32, 192, 512): sq(n).save(f'img/icon-{n}.png')
sq(180).save('img/apple-touch-icon.png'); sq(48).save('favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
logo.resize((1200, 676), Image.LANCZOS).crop((0, 10, 1200, 640)).save('img/share.jpg', quality=88)
print(logo.getpixel((800, 30)), hero.getpixel((800, 30)), avatar.getpixel((60, 60)))
