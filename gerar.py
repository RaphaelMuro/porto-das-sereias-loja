import json, random, re, unicodedata, os
from PIL import Image

random.seed(11)
A = os.path.dirname(os.path.abspath(__file__))
I = A + "/site/img/"


def corte(n, cx, sai):
    if os.path.exists(I + f"p{n}.webp"):
        Image.open(I + f"p{n}.webp").crop(cx).save(I + sai + ".webp", quality=82)


corte(177, (0, 0, 430, 600), "topcort")
corte(1, (100, 375, 470, 735), "fio")
corte(1, (200, 330, 492, 620), "argola")
corte(169, (0, 0, 516, 590), "pareopreto")
corte(35, (0, 60, 470, 610), "loja")
HEX = dict(
    Azul="#6f93dc",
    Vermelho="#a81f26",
    Verde="#1f4a41",
    Preto="#17171b",
    Marrom="#5b3324",
    Off="#eee6d6",
    Amarelo="#f0d978",
    Bronze="#c08050",
    Marinho="#1c2450",
    Terracota="#a8432f",
    Turquesa="#19b8cf",
    Pink="#e534c5",
    Branco="#ffffff",
    Estampado="#e79aa6",
    Oliva="#5b6b3d",
    Bege="#c3a27c",
    Nude="#cda78f",
    Lilás="#8f6181",
    Coral="#fb6a5b",
    Rosa="#f45f96",
    Cinza="#5d666f",
    Magenta="#a3157f",
    Dourado="#b99343",
    Celeste="#bcdbe6",
    Menta="#7fb18a",
)
N = ["38", "40", "42", "44", "46", "48", "50", "52"]
L = ["P", "M", "G", "GG"]
X = L + ["XGG", "X1", "X2"]
U = ["Único"]
MA, BI, AV, CR, SA, FI, MS = "Maiôs", "Biquínis", "Peças avulsas", "Crochê", "Saídas", "Fitness", "Masculino"
P = []


def add(cat, nome, preco, tams, desc, det, cores, peso=0.3, opc=None):
    mod = slug(nome)
    for c in cores:
        cor, imgs = c[0], [f'img/{x if isinstance(x,str) else "p%d"%x}.webp' for x in c[1:]]
        g = {
            t: (
                1
                if tams == U and cat == CR
                else random.choice([8, 12, 15]) if tams == U else random.choice([0, 1, 2, 3, 3, 4, 5, 6])
            )
            for t in tams
        }
        if opc:
            g = {t: random.randint(6, 14) for t in tams}
        n = nome + ("" if len(cores) == 1 or opc else " " + cor.lower())
        P.append(
            dict(
                id=slug(n),
                nome=n,
                marca="" if opc else cor,
                hex=HEX.get(cor, ""),
                mod=mod,
                cat=cat,
                preco=preco,
                est=True,
                grade=g,
                estoque=sum(g.values()),
                peso=peso,
                desc=desc,
                det=det,
                img=imgs[0],
                imgs=imgs,
                tags=[],
                visivel=True,
                **({"cores": opc} if opc else {}),
            )
        )


def slug(s):
    return re.sub(
        r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    ).strip("-")


UV = "Tecido com proteção UV50+"
FO = "Totalmente forrado"
BR = "Bojo removível"
FP = "Fabricação própria"
MAO = "Feito à mão"
PU = "Peça única"
add(
    MA,
    "Maiô Cléia",
    189.9,
    N[:7],
    "Alta compressão e modelagem que valoriza o corpo. Serve como maiô ou body, com alças confortáveis.",
    ["Bojo com aro estruturado", "Duas camadas de forro", UV, FP],
    [("Azul", 55), ("Vermelho", 53, 46), ("Verde", 67), ("Preto", 33), ("Marrom", 21)],
)
add(
    MA,
    "Maiô Square",
    169.9,
    N[:7],
    "O básico com estilo. Decote reto, elegante e atemporal, com detalhes banhados a ouro nas alças.",
    [BR, "Fivelas de sol banhadas a ouro", UV],
    [("Verde", 13), ("Preto", 42, 43), ("Vermelho", 44, 45)],
)
add(
    MA,
    "Maiô Aro V",
    179.9,
    N[:7],
    "O aro em V sustenta e valoriza o decote. Os recortes modelam a silhueta.",
    ["Aro em V", "Alta compressão", "Proteção UV"],
    [("Vermelho", 32), ("Marrom", 148), ("Off", 121)],
)
add(
    MA,
    "Maiô Multiamarração",
    189.9,
    L,
    "Um maiô, várias amarrações. As miçangas saem para criar novos estilos. Também vai bem como body.",
    [BR, FO, "Miçangas removíveis", FP],
    [("Azul", 16), ("Vermelho", 66)],
)
add(
    MA,
    "Maiô Sol",
    179.9,
    L,
    "Ombro único em amarelo manteiga, com fivela de sol dourada.",
    ["Ombro único", "Fivela de sol"],
    [("Amarelo", 64)],
)
add(
    MA,
    "Maiô Argola",
    169.9,
    L + ["XGG"],
    "Ombro único com recorte e argola dourada. Caimento que realça o corpo.",
    ["Ombro único", "Argola dourada", FP],
    [("Marrom", 116), ("Bronze", 117)],
)
add(
    MA,
    "Maiô Engana-Mamãe",
    179.9,
    L,
    "Recorte na cintura e textura diferenciada, com detalhe banhado a ouro.",
    [FO, BR, "Tecido UV texturizado"],
    [("Preto", 6)],
)
add(
    MA,
    "Maiô Serenity Conchas",
    289.9,
    L,
    "Bordado artesanal de conchas e pedrarias sobre azul serenity. Uma peça inspirada no mar.",
    ["Bordado à mão", "Conchas e pedrarias"],
    [("Azul", 17)],
)
add(
    MA,
    "Maiô Serenity Flores",
    239.9,
    L,
    "Azul claro com flores 3D aplicadas nas alças e decote em V.",
    ["Flores 3D aplicadas", FP],
    [("Azul", 102)],
)
add(
    MA,
    "Maiô Comfort",
    159.9,
    ["P", "M", "G", "XGG", "X1", "X2"],
    "Modela a cintura e assenta bem no corpo, com decote transpassado.",
    ["Lycra encorpada", BR, "Forro com proteção solar"],
    [("Marinho", 176)],
)
add(
    MA,
    "Maiô Natação Zíper",
    149.9,
    X,
    "Zíper frontal e recorte azul royal. Pronto para nadar, treinar ou viajar.",
    ["Zíper frontal", FO, "Proteção solar"],
    [("Preto", 157)],
)
add(
    MA,
    "Maiô Hidro Cirrê",
    149.9,
    X,
    "Feito para hidroginástica e natação, em tecido cirrê com acabamento brilhante.",
    ["Tecido cirrê", BR, "Proteção solar"],
    [("Preto", 159)],
)
add(
    BI,
    "Biquíni Serena",
    199.9,
    L,
    "Miçangas bordadas em todo o contorno. Um clássico com toque único.",
    ["Bordado artesanal", "Laterais de amarrar"],
    [("Verde", 12), ("Vermelho", 49), ("Off", 14)],
    0.2,
)
add(
    BI,
    "Biquíni Miçangas",
    149.9,
    L,
    "Sai do básico com miçangas nas alças e nas amarrações.",
    ["Proteção solar", "Detalhes em miçangas"],
    [("Terracota", 51)],
    0.2,
)
add(
    BI,
    "Biquíni Cortininha",
    129.9,
    N,
    "O clássico de amarrar, confortável e versátil.",
    ["Proteção UV", BR, "Elástico na alça"],
    [("Preto", 11), ("Vermelho", 48), ("Turquesa", 68), ("Pink", 70)],
    0.2,
)
add(
    BI,
    "Biquíni Búzios",
    189.9,
    L,
    "Búzios e conchas bordados no top, em tom da temporada.",
    ["Bordado artesanal", BR],
    [("Marrom", 61, 36), ("Preto", 69)],
    0.2,
)
add(
    BI,
    "Biquíni Estrela",
    159.9,
    L,
    "Amarelo manteiga com estrelas-do-mar douradas.",
    ["Top faixa", "Aplicações douradas"],
    [("Amarelo", 62)],
    0.2,
)
add(
    BI,
    "Biquíni Pérola",
    199.9,
    L,
    "Pérolas aplicadas uma a uma sobre branco. Feito para as festas de fim de ano.",
    ["Pérolas aplicadas", FP],
    [("Branco", 2)],
    0.2,
)
add(
    BI,
    "Biquíni Floral Pérolas",
    219.9,
    L,
    "Renda floral com pérolas em off white. Peça limitada.",
    ["Bordado floral", "Disponível do P ao GG"],
    [("Off", 4, 5)],
    0.2,
)
add(
    BI,
    "Biquíni Serenity",
    219.9,
    L,
    "Miniconchas e detalhes perolados bordados à mão sobre azul serenity.",
    ["Bordado à mão", "Miniconchas"],
    [("Azul", 90)],
    0.2,
)
add(
    BI,
    "Biquíni Flores 3D",
    209.9,
    L,
    "Flores 3D no decote e calcinha de amarrar.",
    ["Aplicações florais 3D", "Laterais de amarrar"],
    [("Branco", 91)],
    0.2,
)
add(
    BI,
    "Biquíni Bordado à Mão",
    189.9,
    L,
    "Conchas e madrepérolas contornam o top e a calcinha.",
    [BR, FO, "Bordado à mão"],
    [("Marrom", 186)],
    0.2,
)
add(
    BI,
    "Biquíni Estampado",
    119.9,
    L,
    "Edição limitada, com amarração ajustável.",
    [BR, "Forro com proteção solar", "Edição limitada"],
    [("Estampado", 188)],
    0.2,
)
P[-1].update(nome="Biquíni Estrelinhas", id="biquini-estrelinhas")
add(
    BI,
    "Biquíni Folhagem",
    119.9,
    L,
    "Edição limitada, com amarração ajustável.",
    [BR, "Forro com proteção solar", "Edição limitada"],
    [("Estampado", 191)],
    0.2,
)
P[-1]["hex"] = "#2b3fb5"
add(
    BI,
    "Biquíni Conchas do Mar",
    189.9,
    L,
    "Artesanal, forrado e bordado à mão com pequenas conchas.",
    ["Bordado à mão", "Forro com proteção solar"],
    [("Menta", 194)],
    0.2,
)
add(
    BI,
    "Biquíni Conchinhas",
    239.9,
    L,
    "Conchas, estrelas e pérolas sobre tecido texturizado branco.",
    ["Bordado à mão", PU],
    [("Branco", 207)],
    0.2,
)
add(
    BI,
    "Biquíni Olivia",
    189.9,
    L,
    "Artesanal e forrado, com bordado em tom de areia.",
    [MAO, "Proteção solar"],
    [("Bege", 175)],
    0.2,
)
add(
    BI,
    "Biquíni Cortinão",
    139.9,
    X,
    "Mais sustentação, com alça larga e top franzido.",
    ["Alça larga", BR, "Proteção solar"],
    [("Vermelho", 187), ("Marrom", 184)],
    0.2,
)
CO = ["Preto", "Marrom", "Vermelho", "Terracota", "Verde", "Branco", "Turquesa", "Pink", "Azul", "Off"]
CO = [[c, HEX[c]] for c in CO]
add(
    AV,
    "Top Cortininha",
    69.9,
    N,
    "Escolha a cor e o tamanho, separado da calcinha.",
    ["Lycra trilobal", BR, "Forro duplo em poliamida"],
    [("", "topcort")],
    0.12,
    CO,
)
add(
    AV,
    "Top Cortinão",
    74.9,
    N,
    "Alça larga e mais sustentação. Vendido separado.",
    ["Alça larga", BR, "Proteção solar"],
    [("", 187)],
    0.14,
    CO,
)
add(
    AV,
    "Calcinha Borboleta",
    59.9,
    N,
    "Mais larga no quadril, com elástico rebatido que ajusta sem marcar.",
    ["Forrada", "Elástico rebatido", "Proteção solar"],
    [("", 201)],
    0.1,
    CO,
)
add(
    AV,
    "Calcinha Fio",
    54.9,
    N,
    "Cava alta e corte limpo. Vendida separada.",
    ["Forrada", "Cava alta"],
    [("", "fio")],
    0.08,
    CO,
)
add(
    AV,
    "Calcinha Argola",
    59.9,
    N,
    "Alça lateral com argola do mesmo tecido. Vendida separada.",
    ["Forrada", "Argola lateral"],
    [("", "argola")],
    0.08,
    CO,
)
add(
    CR,
    "Vestido de Crochê",
    249.9,
    U,
    "Crochê artesanal com acabamento impecável. Peça exclusiva para compor looks de verão.",
    [MAO, PU],
    [("Bege", 22)],
    0.35,
)
add(
    CR,
    "Conjunto Crochê e Telinha",
    289.9,
    U,
    "Top de crochê com saia de telinha e flor aplicada.",
    [MAO, PU],
    [("Off", 23)],
    0.4,
)
add(
    CR,
    "Biquíni de Crochê Nude",
    219.9,
    U,
    "Riqueza de detalhes, com flores e contas nas alças.",
    [MAO, PU],
    [("Nude", 24)],
    0.2,
)
add(
    CR,
    "Top Conchas com Pérolas",
    179.9,
    U,
    "Modelagem inspirada em conchas, com pérolas bordadas.",
    [MAO, "Pérolas bordadas", PU],
    [("Off", 28)],
    0.18,
)
add(
    CR,
    "Top Off White Pérolas",
    169.9,
    U,
    "Bordado em pedrarias e acabamento refinado.",
    [MAO, PU],
    [("Off", 29)],
    0.18,
)
add(
    CR,
    "Conjunto Flores e Calça",
    319.9,
    U,
    "Top com flores de crochê aplicadas e calça de telinha.",
    [MAO, PU],
    [("Off", 30)],
    0.5,
)
add(
    CR,
    "Biquíni Crochê Bordado",
    229.9,
    U,
    "Crochê bordado à mão com conchas.",
    [MAO, PU],
    [("Nude", 200)],
    0.2,
)
add(CR, "Saia de Crochê", 149.9, U, "Fenda lateral e barra trabalhada.", [MAO, PU], [("Nude", 198)], 0.2)
add(
    SA,
    "Calça Telinha",
    169.9,
    L,
    "Leve e soltinha, para usar sobre o biquíni ou o maiô.",
    ["Cós com amarração", "Tecido vazado"],
    [("Off", 36, 19, 63)],
    0.35,
)
add(
    SA,
    "Calça de Tule",
    169.9,
    L,
    "Tule rendado e corte amplo. Completa o maiô com sofisticação.",
    ["Tule rendado"],
    [("Preto", 43)],
    0.35,
)
add(
    SA,
    "Pareô Estrela-do-Mar",
    139.9,
    U,
    "Vestido, saia ou lenço. Estampa com conchas e estrelas do mar.",
    ["Várias amarrações", "Estampa exclusiva"],
    [("Azul", 54, 57), ("Terracota", 50, 46)],
    0.25,
)
add(
    SA,
    "Saída Multiformas",
    99.9,
    U,
    "Amarre no pescoço, na cintura ou no ombro.",
    ["Várias amarrações", "Proteção solar"],
    [("Terracota", 47)],
    0.2,
)
add(
    SA,
    "Saia Envelope Curta",
    79.9,
    L,
    "Curtinha, de amarrar, combina com maiô e biquíni.",
    ["Amarração lateral"],
    [("Terracota", 45)],
    0.15,
)
add(
    SA,
    "Saia Envelope Midi",
    109.9,
    L,
    "Elegância que sai da praia direto para o almoço.",
    ["Proteção UV", "Amarração lateral"],
    [("Marrom", 20)],
    0.25,
)
add(
    SA,
    "Saída Bata",
    139.9,
    L,
    "Prática, de manga longa, em poliamida com ponto trabalhado.",
    ["Poliamida", "Proteção solar"],
    [("Branco", 192), ("Preto", 174)],
    0.25,
)
add(
    SA,
    "Saia Pareô",
    89.9,
    U,
    "Várias amarrações e acabamento na barra.",
    ["Poliamida", "Proteção solar", "Tamanho único"],
    [("Preto", "pareopreto")],
    0.2,
)
add(
    SA,
    "Short Praia",
    89.9,
    N[:7],
    "Secagem rápida e regulagem lateral no comprimento.",
    ["Secagem rápida", "Proteção UV"],
    [("Preto", 41)],
    0.2,
)
add(
    SA,
    "Fivela Dourada",
    29.9,
    U,
    "Prende a canga ou a saída em segundos. Sol ou estrela.",
    ["Banhada a ouro"],
    [("Dourado", 39)],
    0.05,
)
add(
    FI,
    "Conjunto Saia-Short",
    159.9,
    X,
    "Top com sustentação e saia-short que acompanha o movimento.",
    [BR, "Proteção solar"],
    [("Pink", 111), ("Branco", 110), ("Magenta", 183)],
    0.4,
)
for p in P:
    if p["id"] == "conjunto-saia-short-pink":
        p["hex"] = "#c51479"
add(
    FI,
    "Conjunto Saia Leve",
    159.9,
    L,
    "Top alongado e saia fluida com short interno.",
    [FP],
    [("Preto", 85)],
    0.4,
)
add(
    FI,
    "Conjunto Top e Calça",
    179.9,
    X,
    "Top com forro térmico e calça de cós largo.",
    ["Frente dupla", BR, "Cós largo"],
    [("Marinho", 113, 114)],
    0.45,
)
add(
    FI,
    "Conjunto Um Ombro",
    189.9,
    X,
    "Top de um ombro só e calça forrada com recorte.",
    ["Zero transparência", BR, "Proteção solar"],
    [("Oliva", 161)],
    0.45,
)
add(
    FI,
    "Conjunto Top e Short",
    139.9,
    L,
    "Leve, firme e confortável do treino ao pós-treino.",
    ["Cintura alta", FP],
    [("Preto", 74)],
    0.35,
)
add(
    FI,
    "Conjunto Blusa e Saia-Short",
    149.9,
    L,
    "Blusa soltinha com saia-short da mesma cor.",
    ["Tecido leve"],
    [("Celeste", 75)],
    0.4,
)
add(
    FI,
    "Conjunto Bermuda",
    149.9,
    X,
    "Top nadador e bermuda de cintura alta com telinha.",
    ["Cintura alta", "Bolso em tela"],
    [("Branco", 142, 123)],
    0.4,
)
add(
    FI,
    "Macaquinho",
    149.9,
    L,
    "Alças finas e tecido firme. Veste e está pronto.",
    ["Proteção solar", FO, BR],
    [("Marinho", 137, 162)],
    0.3,
)
add(
    FI,
    "Top Treino",
    79.9,
    L,
    "Sustenta sem apertar e não perde o formato.",
    [FP, "Alta sustentação"],
    [("Celeste", 73)],
    0.15,
)
add(
    FI,
    "Top Ombro Vazado",
    79.9,
    L,
    "Um ombro só, com detalhe vazado na alça.",
    ["Detalhe vazado"],
    [("Preto", 127)],
    0.15,
)
add(
    FI,
    "Blusa Dry UV50+",
    79.9,
    L,
    "Respirável, absorve o suor e protege do sol.",
    ["Poliamida", "UV50+"],
    [("Lilás", 72), ("Preto", 82)],
    0.15,
)
add(
    FI,
    "Blusa Manga Longa UV",
    99.9,
    L,
    "Leve e respirável, para treinar, caminhar ou ir à praia.",
    ["Poliamida", "UV50+"],
    [("Oliva", 84), ("Rosa", 76), ("Coral", 80)],
    0.2,
)
add(
    FI,
    "Jaqueta Poliamida",
    149.9,
    L,
    "Não amarrota e mantém a temperatura do corpo. Punho com passante para o polegar.",
    ["Térmica", "Costuras embutidas"],
    [("Marrom", 125), ("Verde", 129), ("Cinza", 133)],
    0.35,
)
add(
    FI,
    "Jaqueta Casinha de Abelha",
    169.9,
    L,
    "A mais pedida. Toque macio e proteção em atividades ao ar livre.",
    ["Poliamida", "Proteção UV"],
    [("Preto", 34)],
    0.4,
)
add(
    FI,
    "Jaqueta Corta-Vento",
    159.9,
    L,
    "Leve, para o aquecimento e o pós-treino.",
    ["Tecido leve", "Punho com elástico"],
    [("Preto", 126)],
    0.35,
)
add(
    FI,
    "Bermuda Bolso Lateral",
    89.9,
    X,
    "Bolso para celular e chaves, em lycra respirável.",
    ["Bolso lateral", "Proteção solar"],
    [("Cinza", 182)],
    0.25,
)
add(
    MS,
    "Sunga Boxer",
    89.9,
    N,
    "Conforto e proteção para o sol e a piscina.",
    ["Forrada", "Proteção UV", "Bolso interno"],
    [("Marinho", 7), ("Azul", 96)],
    0.15,
)
add(
    MS,
    "Camisa UV Raglan",
    99.9,
    X,
    "Toque gelado e manga raglan para nadar, pedalar ou caminhar.",
    ["Poliamida", "UV50+"],
    [("Preto", 208)],
    0.2,
)
ids = [p["id"] for p in P]
assert len(set(ids)) == len(ids)
tt = lambda nome: [p["id"] for p in P if p["nome"] in nome]
CAT = [
    dict(
        id="reveillon",
        nome="Réveillon",
        desc="Branco, off white e pérolas.",
        itens=[p["id"] for p in P if p["marca"] in ("Branco", "Off") and p["cat"] in (BI, CR, SA, MA)],
    ),
    dict(
        id="serenity",
        nome="Azul Serenity",
        desc="Azul claro, conchas e flores.",
        itens=[p["id"] for p in P if p["marca"] == "Azul" and p["cat"] != MS],
    ),
    dict(
        id="artesanal",
        nome="Artesanal",
        desc="Bordados e crochês feitos à mão.",
        itens=[p["id"] for p in P if p["cat"] == CR or any("ão" in d and ("mão" in d) for d in p["det"])],
    ),
    dict(
        id="tamanhos-maiores",
        nome="Tamanhos maiores",
        desc="Peças até o X2 ou o 52.",
        itens=[p["id"] for p in P if {"X2", "50", "52"} & set(p["grade"])],
    ),
]
D = "maio-cleia-azul biquini-floral-perolas pareo-estrela-do-mar-terracota maio-multiamarracao-vermelho biquini-serena-verde conjunto-croche-e-telinha maio-sol calca-telinha".split()
assert all(d in ids for d in D), [d for d in D if d not in ids]
for p in P:
    p["ordem"] = D.index(p["id"]) if p["id"] in D else 10 + ids.index(p["id"])
for i, c in enumerate(CAT):
    c["ordem"] = i
faltam = [i for p in P for i in p["imgs"] if not os.path.exists(A + "/site/" + i)]
assert not faltam, faltam
json.dump(dict(produtos=P, catalogos=CAT), open(A + "/site/produtos.json", "w"), ensure_ascii=False, indent=0)
usadas = {i[4:] for p in P for i in p["imgs"]} | {
    "capa.webp",
    "areia.webp",
    "loja.webp",
    "p0.webp",
    "p63.webp",
    "p15.webp",
    "p50.webp",
}
for f in os.listdir(I):
    if f not in usadas:
        print("sem uso", f)
print(
    len(P),
    {c: sum(p["cat"] == c for p in P) for c in dict.fromkeys(p["cat"] for p in P)},
    [(c["nome"], len(c["itens"])) for c in CAT],
)
