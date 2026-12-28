import base64
import json
import os
import re

RAIZ = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(RAIZ, "site")
SAIDA = os.path.join(RAIZ, "porto-das-sereias.html")


def ler(nome):
    with open(os.path.join(SITE, nome), encoding="utf-8") as f:
        return f.read()


def embutir(nome):
    with open(os.path.join(SITE, nome), "rb") as f:
        return "data:image/webp;base64," + base64.b64encode(f.read()).decode()


def embutir_imagens(texto):
    return re.sub(r"img/[\w-]+\.webp", lambda m: embutir(m[0]), texto)


def trocar(padrao, novo, texto):
    texto, n = re.subn(padrao, lambda _: novo, texto)
    assert n == 1, padrao
    return texto


catalogo = json.loads(ler("produtos.json"))
montador = {f"img/mt-{n}{m}.webp" for n in ("cortininha", "cortinao") for m in ("", "-m")}
usadas = {i for p in catalogo["produtos"] for i in p["imgs"]} | montador
fotos = {nome: embutir(nome) for nome in sorted(usadas)}

dados = json.dumps(catalogo, ensure_ascii=False).replace("<", "\\u003c")
scripts = [f"window.CATALOGO={dados};window.FOTOS={json.dumps(fotos)}"]
scripts += [ler(f).replace("</script", "<\\/script") for f in ("app.js", "painel.js")]

html = embutir_imagens(ler("index.html"))
html = trocar(
    r'<link rel="stylesheet" href="style\.css"\s*/?>',
    f"<style>{embutir_imagens(ler('style.css'))}</style>",
    html,
)
html = trocar(r'<link rel="stylesheet" href="painel\.css"\s*/?>', f"<style>{ler('painel.css')}</style>", html)
html = trocar(r'<script src="app\.js"></script>', "".join(f"<script>{s}</script>" for s in scripts), html)
html = trocar(r'<script src="painel\.js"></script>', "", html)

with open(SAIDA, "w", encoding="utf-8") as f:
    f.write(html)
print(round(len(html) / 1e6, 1), "MB")
