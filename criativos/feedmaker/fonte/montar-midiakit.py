"""Gera um HTML único (imagens embutidas) a partir de midiakits/<nome>/index.src.html.
Uso: python3 fonte/montar-midiakit.py amarelinho
Troca {{arquivo}} por fotos/arquivo.jpg em base64, redimensionada a 1200px."""
import sys, re, io, base64, pathlib
from PIL import Image
base = pathlib.Path(__file__).resolve().parent.parent / 'midiakits' / sys.argv[1]
src = (base / 'index.src.html').read_text(encoding='utf-8')
cache = {}
def emb(m):
    n = m.group(1)
    if n not in cache:
        im = Image.open(base / 'fotos' / f'{n}.jpg').convert('RGB')
        im.thumbnail((1200, 1600))
        b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True, progressive=True)
        cache[n] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
    return cache[n]
out = re.sub(r'\{\{([\w-]+)\}\}', emb, src)
dst = base / f'midiakit-{sys.argv[1]}.html'
dst.write_text(out, encoding='utf-8')
print(dst, f'{len(out)/1e6:.1f} MB', len(cache), 'imagens')
