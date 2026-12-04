#!/usr/bin/env python3
"""
Ferramentas do estoque da Inter Automotiva (Python 3 + Pillow).

  pip install pillow

1) Converter fotos para o site (reduz para 960 px e salva em WEBP):
     python3 ferramentas/estoque.py fotos  pasta_com_fotos/
   As fotos convertidas vão para assets/carros/ com nome sem espaço e acento.

2) Gerar o estoque.js a partir de uma planilha (CSV exportado do Excel/Google Planilhas):
     python3 ferramentas/estoque.py planilha  estoque.csv
   Colunas: id,marca,modelo,versao,tipo,premium,ano,km,combustivel,preco,fipe,status,foto,destaque,obs
   (veja ferramentas/estoque-modelo.csv, que já vem com o estoque atual)

3) Exportar o estoque.js atual para CSV (para editar na planilha):
     python3 ferramentas/estoque.py exportar  estoque.csv
"""
import csv, json, re, sys, unicodedata
from datetime import datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CAMPOS = ["id", "marca", "modelo", "versao", "tipo", "premium", "ano", "km", "combustivel",
          "preco", "fipe", "status", "foto", "destaque", "obs"]


def slug(s):
    s = unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def numero(v):
    d = re.sub(r"\D", "", str(v or ""))
    return int(d) if d else None


def sim(v):
    return str(v).strip().lower() in ("1", "sim", "s", "true", "x", "verdadeiro")


def fotos(pasta):
    from PIL import Image, ImageOps
    destino = RAIZ / "assets" / "carros"
    destino.mkdir(parents=True, exist_ok=True)
    for f in sorted(Path(pasta).iterdir()):
        if f.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
            continue
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        if im.width > 960:
            im = im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS)
        out = destino / (slug(f.stem) + ".webp")
        im.save(out, "WEBP", quality=80, method=6)
        print(f"ok  {f.name} -> assets/carros/{out.name} ({out.stat().st_size // 1024} KB)")


def ler_estoque_js():
    txt = (RAIZ / "estoque.js").read_text(encoding="utf-8")
    corpo = txt[txt.index("["): txt.rindex("]") + 1]
    corpo = re.sub(r"/\*.*?\*/", "", corpo, flags=re.S)
    corpo = re.sub(r"([{,]\s*)([a-zA-Z_]\w*)\s*:", r'\1"\2":', corpo)  # chaves sem aspas
    corpo = re.sub(r",\s*([}\]])", r"\1", corpo)
    return json.loads(corpo)


def escrever_estoque_js(carros):
    cab = (f"/*\n  ESTOQUE DA INTER AUTOMOTIVA\n  Gerado por ferramentas/estoque.py em "
           f"{datetime.now():%d/%m/%Y %H:%M}. Campos explicados no README.\n*/\n")
    linhas = ",\n".join("  " + json.dumps(c, ensure_ascii=False) for c in carros)
    (RAIZ / "estoque.js").write_text(cab + "window.ESTOQUE = [\n" + linhas + "\n];\n", encoding="utf-8")
    print(f"estoque.js gravado com {len(carros)} veículos")


def planilha(arquivo):
    carros, ids = [], set()
    with open(arquivo, newline="", encoding="utf-8-sig") as fh:
        amostra = fh.read(2048); fh.seek(0)
        dialeto = csv.Sniffer().sniff(amostra, delimiters=",;")
        for r in csv.DictReader(fh, dialect=dialeto):
            if not (r.get("marca") or "").strip():
                continue
            c = {k: (r.get(k) or "").strip() for k in CAMPOS}
            c["km"], c["preco"], c["fipe"] = numero(c["km"]), numero(c["preco"]), numero(c["fipe"])
            c["premium"], c["destaque"] = sim(c["premium"]), sim(c["destaque"])
            c["tipo"] = slug(c["tipo"] or "suv").replace("sedan", "seda")
            c["status"] = slug(c["status"] or "disponivel")
            if not c["id"]:
                c["id"] = slug(f'{c["marca"]} {c["modelo"]} {c["ano"].split("/")[-1]}')
            base, i = c["id"], 2
            while c["id"] in ids:
                c["id"] = f"{base}-{i}"; i += 1
            ids.add(c["id"])
            c["foto"] = c["foto"] or f'assets/carros/{c["id"]}.webp'
            if not (RAIZ / c["foto"]).exists():
                print(f"aviso: foto não encontrada para {c['id']}: {c['foto']}")
            carros.append(c)
    escrever_estoque_js(carros)


def exportar(arquivo):
    with open(arquivo, "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=CAMPOS)
        w.writeheader()
        for c in ler_estoque_js():
            c = dict(c)
            c["premium"] = "sim" if c.get("premium") else ""
            c["destaque"] = "sim" if c.get("destaque") else ""
            w.writerow({k: "" if c.get(k) is None else c.get(k) for k in CAMPOS})
    print(f"{arquivo} gravado")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("fotos", "planilha", "exportar"):
        print(__doc__); sys.exit(1)
    {"fotos": fotos, "planilha": planilha, "exportar": exportar}[sys.argv[1]](sys.argv[2])
