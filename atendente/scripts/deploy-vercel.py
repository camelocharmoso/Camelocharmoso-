"""Publica a pasta atendente/ na Vercel (projeto atendente-ia).

Uso: VERCEL_TOKEN=... VERCEL_TEAM=team_... python3 scripts/deploy-vercel.py
O token vem só da variável de ambiente; nunca o escreva neste arquivo.
"""
import base64, json, os, time, urllib.request, urllib.error

token = os.environ["VERCEL_TOKEN"]
team = os.environ.get("VERCEL_TEAM", "")
raiz_app = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
IGNORAR = {"node_modules", "test", ".env", ".vercel"}
H = {"Authorization": "Bearer " + token, "Content-Type": "application/json"}
q = f"teamId={team}&" if team else ""


def chamar(url, corpo=None, metodo="GET"):
    req = urllib.request.Request(url, data=json.dumps(corpo).encode() if corpo else None, headers=H, method=metodo)
    try:
        return json.load(urllib.request.urlopen(req, timeout=120))
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Vercel respondeu {e.code}: {e.read().decode()[:400]}")


arquivos = []
for raiz, pastas, nomes in os.walk(raiz_app):
    pastas[:] = [p for p in pastas if p not in IGNORAR]
    for nome in nomes:
        if nome in IGNORAR:
            continue
        caminho = os.path.join(raiz, nome)
        arquivos.append({"file": os.path.relpath(caminho, raiz_app), "data": base64.b64encode(open(caminho, "rb").read()).decode(), "encoding": "base64"})

dep = chamar(f"https://api.vercel.com/v13/deployments?{q}skipAutoDetectionConfirmation=1", {
    "name": "atendente-ia", "project": "atendente-ia", "files": arquivos, "target": "production",
    "projectSettings": {"framework": None, "buildCommand": None, "outputDirectory": None, "installCommand": None},
}, "POST")
for _ in range(90):
    dep = chamar(f"https://api.vercel.com/v13/deployments/{dep['id']}?{q}".rstrip("?&"))
    if dep.get("readyState") in ("READY", "ERROR", "CANCELED"):
        break
    time.sleep(4)
print(dep.get("readyState"), dep.get("alias"), dep.get("errorMessage") or "")
