import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter

os.chdir(os.path.dirname(os.path.abspath(__file__)))
O = "fotos-origem/"
S = "site/img/"


def junta(a, b, x0, x1, off):
    A, B = [Image.open(O + f + ".jpg").convert("RGB").crop((x0, 0, x1, 744)) for f in (a, b)]
    ga, gb = [np.asarray(i.convert("L"), np.float32) for i in (A, B)]
    k = min(range(off - 5, off + 6), key=lambda k: np.abs(ga[k + 10 : 744] - gb[10 : 744 - k]).mean())
    o = Image.new("RGB", (x1 - x0, 744 + k))
    o.paste(A, (0, 0))
    m = (744 + k) // 2
    o.paste(B.crop((0, m - k, x1 - x0, 744)), (0, m))
    return o


R = 744 / 911
w = lambda i, n, q=84: i.save(S + n + ".webp", quality=q, method=6)
w(Image.open(O + "capa.jpg").convert("RGB").crop((0, 0, 1552, 744)), "g-capa")
w(junta("c1", "c2", 780, 1554, round(369 * R)), "g-capa-alta")
w(junta("b1", "b2", 0, 776, round(362 * R)), "g-renda")
w(Image.open(O + "croche.jpg").convert("RGB").crop((0, 0, 1552, 744)), "g-croche")
w(junta("c1", "c2", 0, 776, round(796 * R)), "g-praia")
w(junta("d1", "d2", 0, 776, round(796 * R)), "g-linhas")


def camada(n, foto, k, top, baixo, fora):
    a = np.asarray(foto, np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    s = np.clip(((r - np.maximum(g, b)) / np.maximum(r, 1) - 0.4) / 0.14, 0, 1) * np.clip((r - 45) / 30, 0, 1)

    def area(p, tira=()):
        m = Image.new("L", foto.size, 0)
        d = ImageDraw.Draw(m)
        d.polygon([(x / k, y / k) for x, y in p], fill=255)
        for q in tira:
            d.polygon([(x / k, y / k) for x, y in q], fill=0)
        v = (
            Image.fromarray((s * np.asarray(m)).astype(np.uint8))
            .filter(ImageFilter.MaxFilter(3))
            .filter(ImageFilter.GaussianBlur(0.7))
        )
        return np.asarray(v)

    T, B = area(top, fora), area(baixo, fora)
    L = 0.45 * r + 0.35 * g + 0.2 * b
    z = np.full(L.shape, 128, np.float32)

    for m in (T, B):
        c = np.asarray(Image.fromarray(m).filter(ImageFilter.MinFilter(7))) > 235
        v = np.where(c, L / np.median(L[c]) * 128, 0).astype(np.float32)
        p = c.astype(np.float32)
        for _ in range(12):
            if p[m > 0].all():
                break
            P = np.pad(p, 1)
            V = np.pad(v, 1)
            sp = sum(np.roll(np.roll(P, a, 0), b_, 1) for a in (-1, 0, 1) for b_ in (-1, 0, 1))[1:-1, 1:-1]
            sv = sum(np.roll(np.roll(V, a, 0), b_, 1) for a in (-1, 0, 1) for b_ in (-1, 0, 1))[1:-1, 1:-1]
            novo = (p == 0) & (sp > 0)
            v = np.where(novo, sv / np.maximum(sp, 1), v)
            p = np.where(novo, 1, p)
        z = np.where((m > 0) & (p > 0), v, z)
    w(foto, n, 86)
    Image.fromarray(np.dstack([T, B, np.clip(z, 0, 255)]).astype(np.uint8)).save(
        S + n + "-m.webp", lossless=True, method=6
    )


camada(
    "mt-cortininha",
    junta("a1", "a2", 0, 776, round(369 * R)),
    372 / 776,
    [(150, 157), (161, 157), (161, 190), (215, 183), (268, 183), (271, 264), (128, 264), (128, 195)],
    [(126, 312), (230, 312), (230, 378), (188, 413), (172, 413), (121, 360)],
    (),
)
camada(
    "mt-cortinao",
    junta("a1", "a2", 833, 1499, round(289 * R)),
    372 / 666,
    [
        (136, 148),
        (158, 148),
        (158, 178),
        (206, 178),
        (206, 136),
        (230, 136),
        (230, 175),
        (256, 200),
        (256, 284),
        (96, 284),
        (96, 200),
        (123, 180),
    ],
    [(103, 335), (258, 335), (258, 390), (205, 454), (165, 454), (103, 400)],
    (
        [(160, 178), (204, 178), (183, 203)],
        [(232, 375), (241, 375), (241, 385), (232, 385)],
        [(157, 355), (174, 355), (174, 371), (157, 371)],
    ),
)

for n, a, cx in (
    ("buzios", "t1", (588, 140, 988, 700)),
    ("renda", "t1", (1105, 120, 1465, 600)),
    ("canelado", "t3", (575, 350, 835, 630)),
    ("conchas", "t3", (60, 170, 440, 560)),
):
    w(Image.open(O + a + ".jpg").convert("RGB").crop(cx), "x-" + n, 86)
c = Image.open(O + "croche.jpg").convert("L").crop((215, 60, 735, 420))
g = np.asarray(c, np.float32) / 255
b = np.asarray(c.resize((26, 18), Image.BOX).resize(c.size, Image.BICUBIC), np.float32) / 255
g = np.clip(0.62 + (g - b) * 1.1, 0, 1)
g = np.hstack([g, g[:, ::-1]])
g = np.vstack([g, g[::-1]])[..., None]
w(
    Image.fromarray((np.array((52, 4, 72)) * (1 - g) + np.array((112, 24, 144)) * g).astype(np.uint8)),
    "x-roxo",
    78,
)
