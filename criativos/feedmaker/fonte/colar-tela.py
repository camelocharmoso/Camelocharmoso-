# Cola a tela do media kit na tela do celular da foto (perspectiva).
# python3 colar-tela.py foto.jpg tela.png saida.jpg
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

foto_p, tela_p, out_p = sys.argv[1:4]
foto = Image.open(foto_p).convert('RGB')
tela = Image.open(tela_p).convert('RGB')

# cantos da tela do celular na foto 1600px (TL, TR, BR, BL), medidos à mão
quad = [(630, 740), (987, 744), (946, 1556), (558, 1550)]
w, h = tela.size

# máscara com cantos arredondados, no espaço da tela
mask = Image.new('L', (w, h), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=int(w * 0.09), fill=255)


def coefs(dst, src):
    # coeficientes que levam pontos da saída (dst) pra entrada (src)
    A, b = [], []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    return np.linalg.solve(np.array(A, float), np.array(b, float)).tolist()


src = [(0, 0), (w, 0), (w, h), (0, h)]
c = coefs(quad, src)
tela_w = tela.transform(foto.size, Image.PERSPECTIVE, c, Image.BICUBIC)
mask_w = mask.transform(foto.size, Image.PERSPECTIVE, c, Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))

# brilho de tela (um pouco menos que branco puro) + reflexo leve
tela_w = Image.blend(tela_w, Image.new('RGB', foto.size, (20, 16, 24)), 0.10)
out = Image.composite(tela_w, foto, mask_w)
reflexo = Image.new('L', foto.size, 0)
ImageDraw.Draw(reflexo).polygon([(630, 740), (820, 742), (600, 1200), (590, 1150)], fill=28)
reflexo = Image.composite(reflexo.filter(ImageFilter.GaussianBlur(30)), Image.new('L', foto.size, 0), mask_w)
out = Image.composite(Image.new('RGB', foto.size, (255, 255, 255)), out, reflexo)

# o polegar da esquerda passa por cima da borda: devolve a foto original onde é pele
orig = np.asarray(foto).astype(int)
r, g, bl = orig[..., 0], orig[..., 1], orig[..., 2]
pele = (r > 120) & (r - bl > 45) & (r - g > 25)
# só na região do polegar (canto inferior esquerdo da tela); no resto a tela nova fica por cima
zona = np.zeros_like(pele); zona[1300:1600, 480:640] = True
pele = pele & zona
pele_img = Image.fromarray((pele * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2))
out = Image.composite(foto, out, pele_img)
out.save(out_p, quality=92)
