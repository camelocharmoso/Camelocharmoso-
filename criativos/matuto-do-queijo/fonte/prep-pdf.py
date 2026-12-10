# Gera as imagens leves usadas no PDF (img/pdf/). Uso: python3 prep-pdf.py (de dentro de fonte/)
from PIL import Image
import os, glob
R = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(R, 'img', 'pdf'); os.makedirs(P, exist_ok=True)
def jpg(src, dst, size=None, crop=None, q=84):
    im = Image.open(src).convert('RGB')
    if crop: im = im.crop(crop)
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(P, dst), quality=q, optimize=True, progressive=True)
def png(src, dst, w):
    im = Image.open(src).convert('RGBA'); h = round(im.height * w / im.width)
    im.resize((w, h), Image.LANCZOS).save(os.path.join(P, dst), optimize=True)
up = os.path.join(R, '..')
for i, f in enumerate(sorted(glob.glob(os.path.join(up, 'destaques', '0[1-9]-*.png'))), 1):
    jpg(f, f'd-{i:02d}.jpg', (220, 220), (0, 420, 1080, 1500))
jpg(os.path.join(up, 'avatar', 'foto-de-perfil.png'), 'avatar.jpg', (320, 320))
for i in (1, 2, 3):
    jpg(os.path.join(up, 'fixados', f'fixado-{i}.png'), f'fixado-{i}.jpg', (540, 720), q=82)
jpg(os.path.join(up, 'destaques', '00-previa-no-perfil.png'), 'destaques-previa.jpg', crop=(24, 168, 1056, 690))
jpg(os.path.join(up, 'fixados', '00-previa-na-grade.png'), 'grade-nova.jpg', crop=(0, 104, 1080, 578))
nomes = ['celular-1-abertura', 'celular-2-por-do-sol', 'celular-3-brasa', 'celular-4-espeto', 'celular-5-produtos', 'celular-6-pedido']
for i, n in enumerate(nomes, 1):
    jpg(os.path.join(up, 'site-prints', n + '.jpg'), f'site-{i}.jpg', (390, 844), q=80)
jpg(os.path.join(up, 'site-prints', 'desktop-abertura.jpg'), 'site-desktop.jpg', (960, 600), q=82)
png(os.path.join(R, 'img', 'logo.webp'), 'logo.png', 360)
png(os.path.join(R, 'img', 'sol.webp'), 'sol.png', 420)
for n, w in [('cut-queijo-esq', 300), ('cut-espetoa', 200), ('cut-linguica', 320), ('cut-ghee', 220), ('cut-castanha', 260), ('cut-queijo-dir', 260)]:
    png(os.path.join(R, 'img', n + '.webp'), n + '.png', w)
# capas de reel para a simulação da capa padrão (sem o ícone de play e sem o contador de views)
def recorte(src, box, dst):
    Image.open(src).convert('RGB').crop(box).resize((330, 440), Image.LANCZOS).save(os.path.join(P, dst), quality=82, optimize=True, progressive=True)
web = os.path.join(up, '..', '..', 'web', 'matuto-do-queijo', 'assets')
recorte(os.path.join(R, 'img', 'reel-270mil.webp'), (100, 75, 350, 408), 'capa-reel-1.jpg')
recorte(os.path.join(R, 'img', 'reel-15mil.webp'), (117, 75, 367, 408), 'capa-reel-2.jpg')
recorte(os.path.join(web, 'grelha-1000.webp'), (300, 0, 800, 667), 'capa-reel-3.jpg')
Image.open(os.path.join(up, 'destaques', '03-coalho.png')).convert('RGB').resize((270, 480), Image.LANCZOS).save(os.path.join(P, 'destaque-inteiro.jpg'), quality=82, optimize=True)
for f in sorted(os.listdir(P)):
    print(f, os.path.getsize(os.path.join(P, f)) // 1024, 'KB')
