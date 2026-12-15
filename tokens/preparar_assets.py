#!/usr/bin/env python3
"""
Prepara os PNGs grandes do montador de personagens para a web.

  - corta a parte transparente de cada imagem (guarda onde ela ficava na tela original)
  - reduz o tamanho e salva em WebP (bem mais leve)
  - cria o catalogo.json que o montador lê

Uso (precisa de Python 3 e Pillow:  pip install pillow):

  python preparar_assets.py --entrada "/caminho/Assets/Tokens" --saida assets

Se rodar de novo, o que já foi convertido é pulado (dá para parar e continuar).
"""
import argparse
import hashlib
import json
import os
import re
import sys
import time
from multiprocessing import Pool

from PIL import Image

TELA = 1500  # tamanho da tela de montagem (o mesmo dos moldes)

# Ordem das camadas (de baixo para cima). A primeira regra que combinar vale.
ORDEM = [
    ('moldes', 0), ('molde', 0),
    ('caras', 10),
    ('tatuagens', 12), ('cicatrizes', 14),
    ('parte inferior', 20),
    ('camisetas', 30), ('blusas', 31), ('cropped', 31), ('estampas', 33), ('macac', 32),
    ('coletes', 34), ('vestidos', 35), ('ternos', 36), ('sobretudo', 38), ('capas', 39),
    ('parte superior', 33),
    ('acessórios_corpo', 40), ('bijuterias', 42),
    ('barbas', 50),
    ('cabelos', 60),
    ('óculos', 65), ('fone', 66), ('chap', 70), ('acessórios_cabe', 68),
    ('equipáveis', 80), ('armas', 90),
]


def limpar(nome):
    """Tira emojis e códigos estranhos dos nomes de pastas."""
    # alguns zips trocam letras por códigos: #U00e7 (4 dígitos) ou #L01f9cd (6 dígitos)
    nome = re.sub(r'#U([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), nome)
    nome = re.sub(r'#L([0-9a-fA-F]{6})', lambda m: chr(int(m.group(1), 16)) if int(m.group(1), 16) < 0x110000 else '', nome)
    nome = re.sub('[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F\u200d\u2B00-\u2BFF]', '', nome).strip()
    return nome


def ordem_de(caminho):
    texto = '/'.join(caminho).lower()
    for trecho, z in ORDEM:
        if trecho in texto:
            return z
    return 50


def nome_do_item(arquivo):
    base = limpar(os.path.splitext(arquivo)[0])
    m = re.match(r'^(\d+) Sem T[ií]tulo_(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})', base)
    if m:
        return 'Peça %s (%s/%s %s:%s)' % (m.group(1), m.group(4), m.group(3), m.group(5), m.group(6))
    return base[:60]


def converter(tarefa):
    origem, destino, escala, qualidade = tarefa
    try:
        with Image.open(origem) as im:
            im = im.convert('RGBA')
            largura, altura = im.size
            alfa = im.getchannel('A').point(lambda v: 255 if v > 8 else 0)
            caixa = alfa.getbbox()
            if not caixa:
                return None
            corte = im.crop(caixa)
            if not os.path.exists(destino):
                novo = (max(1, round(corte.width * escala)), max(1, round(corte.height * escala)))
                corte = corte.resize(novo, Image.LANCZOS)
                os.makedirs(os.path.dirname(destino), exist_ok=True)
                corte.save(destino, 'WEBP', quality=qualidade, alpha_quality=90, method=4)
            return [largura, altura], list(caixa)
    except Exception as erro:  # arquivo estragado: pula
        print('  pulei', origem, erro, file=sys.stderr)
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--entrada', required=True, help='pasta Assets/Tokens')
    ap.add_argument('--saida', default='assets', help='pasta onde ficam os WebP')
    ap.add_argument('--escala', type=float, default=0.4, help='quanto reduzir (0.4 = 40%%)')
    ap.add_argument('--qualidade', type=int, default=82)
    ap.add_argument('--catalogo', default='catalogo.json')
    ap.add_argument('--limite-tempo', type=int, default=0, help='para depois de N segundos (rode de novo para continuar)')
    args = ap.parse_args()

    tarefas, meta = [], []
    for pasta, _, arquivos in os.walk(args.entrada, followlinks=True):
        for arq in sorted(arquivos):
            if not arq.lower().endswith('.png'):
                continue
            origem = os.path.join(pasta, arq)
            rel = os.path.relpath(origem, args.entrada).split(os.sep)
            caminho = [limpar(p) for p in rel[:-1]]
            ident = hashlib.sha1('/'.join(rel).encode('utf-8', 'ignore')).hexdigest()[:12]
            destino = os.path.join(args.saida, ident[:2], ident + '.webp')
            tarefas.append((origem, destino, args.escala, args.qualidade))
            meta.append((caminho, arq, ident, destino))

    # medidas já conhecidas (para não reabrir tudo quando rodar de novo)
    os.makedirs(args.saida, exist_ok=True)
    caminho_cache = os.path.join(args.saida, '_medidas.json')
    cache = {}
    if os.path.exists(caminho_cache):
        with open(caminho_cache, encoding='utf-8') as f:
            cache = json.load(f)

    pendentes = [t for t in tarefas if not (t[1] in cache and os.path.exists(t[1]))]
    print('Convertendo %d imagens (%d já prontas)…' % (len(pendentes), len(tarefas) - len(pendentes)))
    inicio = time.time()
    interrompido = False
    with Pool() as pool:
        for i, (t, r) in enumerate(zip(pendentes, pool.imap(converter, pendentes, chunksize=2)), 1):
            cache[t[1]] = r
            if i % 100 == 0:
                print('  %d/%d' % (i, len(pendentes)), flush=True)
                with open(caminho_cache, 'w', encoding='utf-8') as f:
                    json.dump(cache, f)
            if args.limite_tempo and time.time() - inicio > args.limite_tempo:
                interrompido = True
                pool.terminate()
                break
    with open(caminho_cache, 'w', encoding='utf-8') as f:
        json.dump(cache, f)
    if interrompido:
        print('Parei pelo limite de tempo. Rode o mesmo comando de novo para continuar.')
        return
    resultados = [cache.get(t[1]) for t in tarefas]

    grupos = {}
    for (caminho, arq, ident, destino), r in zip(meta, resultados):
        if r is None:
            continue
        (largura, altura), caixa = r
        chave = '/'.join(caminho)
        g = grupos.setdefault(chave, {'id': chave, 'caminho': caminho, 'z': ordem_de(caminho), 'itens': []})
        g['itens'].append({
            'id': ident,
            'nome': nome_do_item(arq),
            'arquivo': os.path.relpath(destino, os.path.dirname(os.path.abspath(args.catalogo))).replace(os.sep, '/')
                       if os.path.isabs(destino) or True else destino,
            'tela': [largura, altura],     # tamanho da tela original da peça
            'corte': caixa,                # onde a peça ficava nela: [x0, y0, x1, y1]
        })

    # Moldes (corpos) viram a lista de "bases"
    bases = []
    for chave, g in grupos.items():
        c = [p.lower() for p in g['caminho']]
        if 'moldes' in c and ('feminino' in c or 'masculino' in c) and tuple(g['caminho'][-1:]) != ('Braço robótico',):
            for item in g['itens']:
                if item['tela'] == [TELA, TELA]:
                    bases.append({**item, 'genero': g['caminho'][-1]})
    bases.sort(key=lambda b: (b['genero'], b['nome']))

    catalogo = {
        'versao': 1,
        'escala': args.escala,
        'tela': TELA,
        'bases': bases,
        'grupos': sorted(grupos.values(), key=lambda g: (g['z'], g['id'])),
    }
    with open(args.catalogo, 'w', encoding='utf-8') as f:
        json.dump(catalogo, f, ensure_ascii=False, separators=(',', ':'))
    print('Pronto: %d grupos, %d peças, %d bases. Catálogo: %s' % (
        len(grupos), sum(len(g['itens']) for g in grupos.values()), len(bases), args.catalogo))


if __name__ == '__main__':
    main()
