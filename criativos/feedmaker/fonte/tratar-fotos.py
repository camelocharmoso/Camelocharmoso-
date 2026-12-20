# Tratamento padrão FeedMaker pras fotos do feed.
# python3 tratar-fotos.py  → lê fotos/banco/*.jpg e fotos/foto-*.jpg, grava em fotos/tratadas/
# Look: luz e pele naturais, preto levemente "matte", sombra puxando pro violeta da marca,
# realce suave (vibrance + nitidez), vinheta leve. Igual em todas pra o feed parecer uma coisa só.
import glob, os
import numpy as np
from PIL import Image, ImageFilter

BASE = os.path.join(os.path.dirname(__file__), '..', 'fotos')
OUT = os.path.join(BASE, 'tratadas')
# LUZ=False: não mexe na luz (níveis, curva, preto lavado, vinheta, clareza). Só cor.
LUZ = False
LUM = np.array([0.2126, 0.7152, 0.0722])


def tratar(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
    h, w, _ = a.shape

    # 1. balanço de branco leve (30% de gray-world): tira dominante sem matar a luz colorida da festa
    media = a.reshape(-1, 3).mean(0)
    ganho = media.mean() / np.maximum(media, 1e-4)
    a = a * (1 + (ganho - 1) * 0.30)
    a = np.clip(a, 0, 1)

    if LUZ:
      # 2. níveis pela luminância (preserva a cor): estica entre 0,5% e 99,5%
      y = a @ LUM
      lo, hi = np.percentile(y, [0.5, 99.5])
      y2 = np.clip((y - lo) / max(hi - lo, 1e-3), 0, 1)
      y2 = y + (y2 - y) * 0.7
      a = a * (y2 / np.maximum(y, 1e-4))[..., None]

      # 3. curva em S suave + preto levemente levantado (matte)
      a = np.clip(a, 0, 1)
      s = a * a * (3 - 2 * a)
      a = a + (s - a) * 0.35
      a = 0.028 + a * (1 - 0.028 - 0.01)

    # 4. split tone: sombras pro violeta da marca, luzes um pouco quentes (pele bonita)
    y = (a @ LUM)[..., None]
    sombra = np.clip(1 - y * 2.2, 0, 1)
    luz = np.clip((y - 0.55) * 2.2, 0, 1)
    a = a + sombra * np.array([0.010, -0.004, 0.030]) + luz * np.array([0.020, 0.008, -0.012])

    # 5. vibrance: realça mais o que está pouco saturado; protege pele (laranja) pra não ficar estourada
    y = (a @ LUM)[..., None]
    sat = a.max(-1, keepdims=True) - a.min(-1, keepdims=True)
    r, g, b = a[..., :1], a[..., 1:2], a[..., 2:]
    pele = ((r > g) & (g > b) & (r - b > 0.08)).astype(np.float32)
    fator = 1 + 0.30 * (1 - np.clip(sat * 2, 0, 1)) * (1 - 0.6 * pele)
    a = y + (a - y) * fator

    if LUZ:
      # 6. vinheta leve
      yy, xx = np.mgrid[0:h, 0:w]
      d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / 1.414
      a = a * (1 - 0.14 * np.clip(d - 0.35, 0, 1) ** 1.5 / 0.65 ** 1.5)[..., None]

    out = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    # 7. clareza (contraste local) + nitidez fina
    if LUZ:
        out = out.filter(ImageFilter.UnsharpMask(radius=40, percent=18, threshold=0))
    out = out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=3))
    return out


if __name__ == '__main__':
    fontes = sorted(glob.glob(os.path.join(BASE, 'banco', '*.jpg'))) + sorted(glob.glob(os.path.join(BASE, 'foto-*.jpg')))
    for p in fontes:
        sub = 'banco' if os.sep + 'banco' + os.sep in p else ''
        dst = os.path.join(OUT, sub, os.path.basename(p))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        tratar(Image.open(p)).save(dst, quality=94, subsampling=0)
    print(len(fontes), 'fotos tratadas em', OUT)
