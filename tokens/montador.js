// Montador de personagens.
// As peças foram desenhadas em telas de tamanhos diferentes, então cada peça é encaixada sozinha no corpo:
// o programa mede a cabeça, o tronco e o quadril do corpo base e leva cada tipo de peça para o lugar dele.
// Se alguma ficar torta, ligue "Mudança manual" nela.
(() => {
  const TELA = 1500;
  const VISTA = 0.8;            // o personagem é desenhado um pouco menor para nada cortar na borda
  const DESLOC_VISTA = 40;
  const CHAVE_AJUSTES = 'montador:correcoes';
  const TONS_PADRAO = ['#efcdb5', '#d9a273', '#a9744f', '#5b3d2e'];
  const BOLHAS = ['Rosto', 'Cabelo', 'Barba', 'Roupas', 'Acessórios', 'Equipamentos', 'Tatuagens', 'Cicatrizes'];

  // ---------- ícones: silhuetas brancas ----------
  const ICONES = {
    Rosto: '<path d="M12 2.5c-3.6 0-6 2.7-6 6.3v2.4c0 4 2.2 7.1 4.2 8.3V22h3.6v-2.5c2-1.2 4.2-4.3 4.2-8.3V8.8c0-3.6-2.4-6.3-6-6.3z"/>',
    Cabelo: '<path d="M12 2C7.6 2 4.5 5.3 4.5 9.8v4.2c0 2.4 1 3.7 2.2 4.4-.4-1.3-.6-2.6-.6-4.2 0-2.2.4-3.4.9-4.3 1.7.8 3.6 1.2 5 1.2s3.3-.4 5-1.2c.5.9.9 2.1.9 4.3 0 1.6-.2 2.9-.6 4.2 1.2-.7 2.2-2 2.2-4.4V9.8C19.5 5.3 16.4 2 12 2z"/>',
    Barba: '<path d="M4 8c0 7.5 3 12.5 8 12.5s8-5 8-12.5h-3c0 2.2-1.2 3.4-2.6 4.2-.8.5-1.6.8-2.4.8s-1.6-.3-2.4-.8C8.2 11.4 7 10.2 7 8H4z"/>',
    Roupas: '<path d="M8.5 3 3 5.5l1.8 4.4 2.7-.9V21h9V9l2.7.9L21 5.5 15.5 3c-.5 1.4-1.9 2.3-3.5 2.3S9 4.4 8.5 3z"/>',
    Acessórios: '<path d="M5 14.5c0-4 3-7 7-7s7 3 7 7H5z"/><path d="M2 16h20v2.2H2z"/>',
    Equipamentos: '<path fill-rule="evenodd" d="M9 2.5h6c.8 0 1.5.7 1.5 1.5v1c2 .6 3.5 2.5 3.5 4.7V19a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19V9.7C4 7.5 5.5 5.6 7.5 5V4c0-.8.7-1.5 1.5-1.5zM9.5 4.5V5h5v-.5h-5zM8 14v3h8v-3H8z"/>',
    Tatuagens: '<path d="M17.8 2.5a2 2 0 0 1 2.8 0l.9.9a2 2 0 0 1 0 2.8L9.6 18.1 4 20l1.9-5.6L17.8 2.5zM3 21.5h18V23H3z"/>',
    Cicatrizes: '<path fill-rule="evenodd" d="M4.6 14.3 14.3 4.6a3.7 3.7 0 0 1 5.2 5.2l-9.7 9.7a3.7 3.7 0 0 1-5.2-5.2zM10.2 11.5a.8.8 0 1 0 1.6 0 .8.8 0 0 0-1.6 0zm1.9 1.9a.8.8 0 1 0 1.6 0 .8.8 0 0 0-1.6 0z"/>',
    Corpo: '<circle cx="12" cy="5" r="3"/><path d="M8 10h8l1.5 6h-2L15 21h-2v-5h-2v5H9l-.5-5h-2z"/>',
    olho: '<path fill-rule="evenodd" d="M12 5C6.5 5 2.5 9.5 1 12c1.5 2.5 5.5 7 11 7s9.5-4.5 11-7c-1.5-2.5-5.5-7-11-7zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>',
    olhoFechado: '<path d="M3.3 2 22 20.7l-1.3 1.3-3-3C16.3 19.600 14.200 20 12 20 6.500 20 2.500 15.500 1 13c.9-1.500 2.600-3.600 4.900-5.100L2 3.300 3.300 2zM12 6c5.500 0 9.500 4.500 11 7-.6 1-1.600 2.300-2.900 3.500L18 14.400a6 6 0 0 0-8.400-8.400L8.400 4.800C9.500 4.300 10.700 4 12 4z" transform="translate(0 -1)"/>',
    subir: '<path d="M12 4 4 14h5v6h6v-6h5z"/>',
    descer: '<path d="M12 20 4 10h5V4h6v6h5z"/>',
    fechar: '<path d="M5.700 4.300 12 10.600l6.300-6.300 1.400 1.400-6.300 6.300 6.300 6.300-1.400 1.400-6.300-6.300-6.300 6.300-1.400-1.400 6.300-6.300-6.300-6.300z"/>',
    tesoura: '<path fill-rule="evenodd" d="M9.600 7.800a3.500 3.500 0 1 0-1.800 1.800L10.400 12l-2.600 2.600a3.500 3.500 0 1 0 1.800 1.800L12 13.800l8.500 8.500H23L13.800 12 23 2.800h-2.500L12 10.300zM6.500 8.500a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm0 10a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z"/>',
    juntar: '<path d="M4 4h7v2H6v5H4zM20 4v7h-2V6h-5V4zM4 20v-7h2v5h5v2zM20 20h-7v-2h5v-5h2zM9 9h6v6H9z"/>',
    parte: '<path d="M4 4h9v9H4zM11 11h9v9h-9z"/>',
    borracha: '<path d="M16.200 3.500 21 8.300a2 2 0 0 1 0 2.800l-8.600 8.600H7.200l-4.200-4.200a2 2 0 0 1 0-2.800L13.400 3.500a2 2 0 0 1 2.800 0zM8.600 18.200h12.400V20H8.600z"/>',
    desfazer: '<path d="M9 6V2L2 9l7 7v-4.200c4.500 0 7.600 1.400 9.900 5.200C18.400 12.500 14.500 7 9 6z"/>',
    refazer: '<path d="M15 6V2l7 7-7 7v-4.200c-4.500 0-7.600 1.400-9.900 5.200C5.600 12.500 9.500 7 15 6z"/>',
  };
  const icone = (nome, extra = '') => '<svg class="mt-ico ' + extra + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[nome] || ICONES.Corpo) + '</svg>';

  const $ = (id) => document.getElementById(id);
  const tela = $('tela');
  const ctx = tela.getContext('2d');
  const params = new URLSearchParams(location.search);
  const depurar = params.has('depurar');                  // mostra as medidas do corpo
  const modoTeste = depurar || params.has('teste');

  // ---------- cor da peça: matriz 4x5 ----------
  const COR_PADRAO = { matiz: 0, sat: 100, brilho: 100, contraste: 100, opac: 100, matriz: null };
  const novoAjuste = () => ({ dx: 0, dy: 0, mult: 1, rot: 0, espelho: false, cor: { ...COR_PADRAO } });
  const normalizar = (a) => ({ ...novoAjuste(), ...(a || {}), cor: { ...COR_PADRAO, ...((a && a.cor) || {}) } });
  const clonar = (x) => JSON.parse(JSON.stringify(x));
  const PADRAO = novoAjuste();

  const ID5 = () => [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]];
  function mult5(A, B) {
    const R = Array.from({ length: 5 }, () => Array(5).fill(0));
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 5; k++) R[i][j] += A[i][k] * B[k][j];
    return R;
  }
  function matrizDaCor(cor) {
    if (cor.matriz && cor.matriz.length === 20) {
      const m = [];
      for (let i = 0; i < 4; i++) m.push(cor.matriz.slice(i * 5, i * 5 + 5).map(Number));
      m.push([0, 0, 0, 0, 1]);
      return m;
    }
    const b = cor.brilho / 100, c = cor.contraste / 100, s = cor.sat / 100, h = (cor.matiz * Math.PI) / 180, o = cor.opac / 100;
    const cs = Math.cos(h), sn = Math.sin(h);
    const B = [[b, 0, 0, 0, 0], [0, b, 0, 0, 0], [0, 0, b, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]];
    const C = [[c, 0, 0, 0, 0.5 * (1 - c)], [0, c, 0, 0, 0.5 * (1 - c)], [0, 0, c, 0, 0.5 * (1 - c)], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]];
    const S = [[.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, 0, 0], [.213 - .213 * s, .715 + .285 * s, .072 - .072 * s, 0, 0],
      [.213 - .213 * s, .715 - .715 * s, .072 + .928 * s, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]];
    const H = [[.213 + cs * .787 - sn * .213, .715 - cs * .715 - sn * .715, .072 - cs * .072 + sn * .928, 0, 0],
      [.213 - cs * .213 + sn * .143, .715 + cs * .285 + sn * .140, .072 - cs * .072 - sn * .283, 0, 0],
      [.213 - cs * .213 - sn * .787, .715 - cs * .715 + sn * .715, .072 + cs * .928 + sn * .072, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]];
    const O = [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, o, 0], [0, 0, 0, 0, 1]];
    return mult5(O, mult5(C, mult5(S, mult5(H, B))));
  }
  const matrizIdentidade = (m) => m.every((l, i) => l.every((v, j) => Math.abs(v - (i === j ? 1 : 0)) < 1e-4));
  const chaveCor = (cor) => JSON.stringify(cor);

  function aplicarMatriz(canvas, m) {
    const g = canvas.getContext('2d');
    const d = g.getImageData(0, 0, canvas.width, canvas.height);
    const p = d.data;
    const [r0, g0, b0, a0] = m;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] === 0) continue;
      const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, a = p[i + 3] / 255;
      p[i] = (r0[0] * r + r0[1] * gg + r0[2] * b + r0[3] * a + r0[4]) * 255;
      p[i + 1] = (g0[0] * r + g0[1] * gg + g0[2] * b + g0[3] * a + g0[4]) * 255;
      p[i + 2] = (b0[0] * r + b0[1] * gg + b0[2] * b + b0[3] * a + b0[4]) * 255;
      p[i + 3] = (a0[0] * r + a0[1] * gg + a0[2] * b + a0[3] * a + a0[4]) * 255;
    }
    g.putImageData(d, 0, 0);
  }

  // ---------- estado ----------
  let catalogo = null;
  let modo = 'pe';
  let genero = null;
  let tom = 1;
  let sombra = 20;              // quanto do sombreado do corpo base fica (0 = chapado)
  let tonsCor = [...TONS_PADRAO];
  let baseAtual = null;
  let camadaBase = null;
  let camadas = [];             // de baixo para cima; o corpo é sempre o primeiro
  let selecionada = null;
  let marcos = null;
  let ajustesSalvos = {};
  let arvore = { pe: new Map(), caido: new Map() };
  const indiceItens = new Map(); // id da peça -> { item, g }
  const indiceBases = new Map();
  let bolhaAberta = 'Rosto', nivel1 = null, nivel2 = null;
  let ferramenta = null;        // null | 'a' (apagar) | 'r' (restaurar)
  let pincel = 30;
  let mouse = null;
  const imagens = new Map();
  const corpoCache = new Map();
  let desenhoPedido = false;

  const avisar = (texto) => {
    const el = $('aviso');
    el.textContent = texto;
    el.hidden = false;
    clearTimeout(avisar.t);
    avisar.t = setTimeout(() => { el.hidden = true; }, 2500);
  };

  // ---------- imagens ----------
  function carregar(item) {
    const guardado = imagens.get(item.id);
    if (guardado) return guardado instanceof Promise ? guardado : Promise.resolve(guardado);
    const promessa = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = item.arquivo;
    }).then((img) => { imagens.set(item.id, img); pedirDesenho(); return img; });
    imagens.set(item.id, promessa);
    return promessa;
  }
  const imagemPronta = (item) => { const i = imagens.get(item.id); return i && !(i instanceof Promise) ? i : null; };

  // ---------- desfazer / refazer ----------
  const passado = [];
  const futuro = [];
  let ultimaMarca = { tag: null, t: 0 };

  function fotografia() {
    return JSON.stringify({
      modo, genero, tom, sombra, baseId: baseAtual ? baseAtual.id : null, sel: selecionada ? selecionada.uid : null,
      camadas: camadas.slice(1).map((c) => ({
        uid: c.uid, iid: c.item.id, espaco: c.espaco, visivel: c.visivel, manual: c.manual, ajuste: c.ajuste, apagados: c.apagados,
        parteDe: c.parteDe, regiao: c.regiao, auto: c.auto, tocada: c.tocada,
      })),
    });
  }

  // Guarda o estado de antes de uma mudança. Com "tag", mudanças seguidas iguais (arrastar, deslizar) viram um passo só.
  function marcar(tag) {
    const agora = performance.now();
    if (tag && ultimaMarca.tag === tag && agora - ultimaMarca.t < 900) { ultimaMarca.t = agora; return; }
    passado.push(fotografia());
    if (passado.length > 120) passado.shift();
    futuro.length = 0;
    ultimaMarca = { tag: tag || null, t: agora };
    botoesHistorico();
  }

  function botoesHistorico() {
    $('btn-desfazer').disabled = !passado.length;
    $('btn-refazer').disabled = !futuro.length;
  }

  function restaurar(texto) {
    const s = JSON.parse(texto);
    modo = s.modo; genero = s.genero; tom = s.tom; sombra = s.sombra;
    const base = indiceBases.get(s.baseId) || basesDoModo()[0];
    baseAtual = base;
    camadaBase.item = base;
    marcos = null;
    carregar(base).then(() => { medirCorpo(); pedirDesenho(); });
    camadas = [camadaBase];
    s.camadas.forEach((d) => {
      const ref = indiceItens.get(d.iid);
      if (!ref) return;
      camadas.push(novaCamada(ref.g, ref.item, {
        uid: d.uid, espaco: d.espaco, visivel: d.visivel, manual: d.manual, ajuste: normalizar(d.ajuste), apagados: d.apagados || [],
        parteDe: d.parteDe || null, regiao: d.regiao || null, auto: !!d.auto, tocada: !!d.tocada,
      }));
      carregar(ref.item);
    });
    selecionada = camadas.find((c) => c.uid === s.sel) || null;
    $('rng-sombra').value = sombra;
    $('txt-sombra').textContent = sombra + '%';
    ultimaMarca = { tag: null, t: 0 };
    montarCorpo();
    atualizarTudo();
  }

  function desfazer() {
    if (!passado.length) return;
    futuro.push(fotografia());
    restaurar(passado.pop());
    botoesHistorico();
  }
  function refazer() {
    if (!futuro.length) return;
    passado.push(fotografia());
    restaurar(futuro.pop());
    botoesHistorico();
  }

  // ---------- correções guardadas ----------
  function lerAjustes() {
    try { ajustesSalvos = JSON.parse(localStorage.getItem(CHAVE_AJUSTES) || '{}'); } catch (e) { ajustesSalvos = {}; }
  }
  function gravarAjustes() {
    try { localStorage.setItem(CHAVE_AJUSTES, JSON.stringify(ajustesSalvos)); } catch (e) { /* sem espaço */ }
    $('info-ajustes').textContent = Object.keys(ajustesSalvos).length + ' configuração(ões) guardada(s).';
  }
  const ESCOPOS = [
    ['ip', 'esta peça, neste corpo'],
    ['i', 'esta peça, em todos os corpos'],
    ['gp', 'esta pasta, neste corpo'],
    ['g', 'esta pasta, em todos os corpos'],
    ['cp', 'toda a categoria, neste corpo'],
    ['c', 'toda a categoria, em todos os corpos'],
  ];
  function chaveDoEscopo(escopo, camada) {
    const b = baseAtual ? baseAtual.id : '';
    return {
      ip: 'ip:' + camada.item.id + '|' + b, i: 'i:' + camada.item.id,
      gp: 'gp:' + camada.grupo.id + '|' + b, g: 'g:' + camada.grupo.id,
      cp: 'cp:' + camada.v[0] + '|' + b, c: 'c:' + camada.v[0],
    }[escopo];
  }
  // aceita o formato antigo (só o ajuste) e o novo (ajuste + borracha + partes)
  function lerConfig(valor) {
    if (valor && valor.v === 2) return { ajuste: normalizar(valor.ajuste), apagados: valor.apagados || [], partes: valor.partes || [] };
    return { ajuste: normalizar(valor), apagados: [], partes: [] };
  }
  // a mais específica vence: peça+corpo > peça > pasta+corpo > pasta > categoria+corpo > categoria
  function correcaoGuardada(camada) {
    for (const [escopo, rotulo] of ESCOPOS) {
      const chave = chaveDoEscopo(escopo, camada);
      if (ajustesSalvos[chave]) return { chave, rotulo, config: lerConfig(ajustesSalvos[chave]) };
    }
    return null;
  }

  // partes: pedaços separados de uma peça (a manga de uma jaqueta, por exemplo)
  const porUid = (uid) => camadas.find((c) => c.uid === uid) || null;
  const raizDe = (c) => (c.parteDe ? porUid(c.parteDe) || c : c);
  const partesDe = (raiz) => camadas.filter((c) => c.parteDe === raiz.uid);
  const ZERO = { dx: 0, dy: 0, mult: 1, rot: 0, espelho: false };
  function ajusteDe(camada) {
    if (camada === camadaBase) return PADRAO;
    if (camada.parteDe) {
      const pai = raizDe(camada);
      const a = ajusteDe(pai);
      const d = camada.manual ? camada.ajuste : ZERO;
      // a parte acompanha a peça inteira, mais o ajuste próprio dela
      return { dx: a.dx + d.dx, dy: a.dy + d.dy, mult: a.mult * d.mult, rot: a.rot + d.rot, espelho: a.espelho !== d.espelho, cor: a.cor };
    }
    if (camada.manual) return camada.ajuste;
    const g = correcaoGuardada(camada);
    return g ? g.config.ajuste : PADRAO;
  }

  // ---------- catálogo em árvore (estilo "bolinhas") ----------
  function caminhoVirtual(g) {
    let c = [...g.caminho];
    let m = 'pe';
    if (c[0] === '1 Partes Caídas') { m = 'caido'; c = c.slice(1); }
    if (c[0] === 'Molde') return c[1] === 'Cabeças' ? { m, c: ['Rosto', c[2]] } : null;
    if (c[0] === 'Moldes') return c[1] === 'Braço robótico' ? { m, c: ['Equipamentos', 'Braço robótico'] } : null;
    if (c[0] === 'Caras') return { m, c: ['Rosto', c[1]] };
    if (c[0] === 'Cabelos') return { m, c: ['Cabelo', ...c.slice(1)] };
    if (c[0] === 'Barbas') return { m, c: ['Barba', ...c.slice(1)] };
    if (c[0] === 'Equipáveis') return { m, c: ['Equipamentos', ...c.slice(1)] };
    if (c[0] === 'Roupas' && c[1] === 'Acessórios') {
      return { m, c: ['Acessórios', ...c.slice(2).map((p) => p.replace(/^Acess[óo]rios_\s*/i, ''))] };
    }
    return { m, c };
  }

  function montarArvore() {
    arvore = { pe: new Map(), caido: new Map() };
    indiceItens.clear();
    catalogo.grupos.forEach((g) => {
      const v = caminhoVirtual(g);
      if (!v || !g.itens.length) return;
      g.v = v.c;
      let no = arvore[v.m].get(v.c[0]);
      if (!no) { no = { nome: v.c[0], filhos: new Map(), itens: [] }; arvore[v.m].set(v.c[0], no); }
      v.c.slice(1).forEach((p) => {
        if (!no.filhos.has(p)) no.filhos.set(p, { nome: p, filhos: new Map(), itens: [] });
        no = no.filhos.get(p);
      });
      g.itens.forEach((item) => { no.itens.push({ item, g }); indiceItens.set(item.id, { item, g }); });
    });
    catalogo.bases.forEach((b) => indiceBases.set(b.id, b));
    const gc = catalogo.grupos.find((x) => x.id === '1 Partes Caídas/Molde');
    if (gc) gc.itens.forEach((i) => indiceBases.set(i.id, { ...i, genero: 'Masculino' }));
  }
  const itensDoNo = (no) => [...no.itens, ...[...no.filhos.values()].flatMap(itensDoNo)];

  // ---------- encaixe automático ----------
  function medirCorpo() {
    if (!camadaBase || !imagemPronta(camadaBase.item)) { marcos = null; return; }
    const k = 0.25, N = TELA * k;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    desenharCamada(g, camadaBase, k, true);
    const dados = g.getImageData(0, 0, N, N).data;

    const linhas = [];
    for (let y = 0; y < N; y++) {
      let x0 = -1, x1 = -1;
      for (let x = 0; x < N; x++) if (dados[(y * N + x) * 4 + 3] > 60) { if (x0 < 0) x0 = x; x1 = x; }
      linhas.push(x0 < 0 ? null : { x0, x1, w: x1 - x0 });
    }
    const ys = linhas.map((l, y) => (l ? y : -1)).filter((y) => y >= 0);
    if (!ys.length) { marcos = null; return; }
    const topo = ys[0], base = ys[ys.length - 1], alt = base - topo;
    const xs0 = Math.min(...linhas.filter(Boolean).map((l) => l.x0));
    const xs1 = Math.max(...linhas.filter(Boolean).map((l) => l.x1));

    let larguraCabeca = 0, somaX = 0, n = 0;
    for (let y = Math.round(topo + 0.03 * alt); y <= Math.round(topo + 0.11 * alt); y++) {
      const l = linhas[y]; if (!l) continue;
      larguraCabeca = Math.max(larguraCabeca, l.w); somaX += (l.x0 + l.x1) / 2; n++;
    }
    const cxCabeca = n ? somaX / n : (xs0 + xs1) / 2;
    let ombros = Math.round(topo + 0.25 * alt);
    for (let y = Math.round(topo + 0.12 * alt); y <= Math.round(topo + 0.32 * alt); y++) {
      const l = linhas[y]; if (l && l.w >= 1.5 * larguraCabeca) { ombros = y; break; }
    }
    let quadrilY = Math.round(topo + 0.55 * alt), quadrilW = Infinity, quadrilCx = 0;
    for (let y = Math.round(topo + 0.48 * alt); y <= Math.round(topo + 0.62 * alt); y++) {
      const l = linhas[y]; if (l && l.w > 0 && l.w < quadrilW) { quadrilW = l.w; quadrilY = y; quadrilCx = (l.x0 + l.x1) / 2; }
    }
    const f = 1 / k;
    const cabeca = { w: larguraCabeca * f, cx: cxCabeca * f, y0: topo * f, y1: Math.min(ombros, topo + 0.3 * alt) * f };
    cabeca.h = cabeca.y1 - cabeca.y0;
    marcos = {
      cabeca,
      corpo: { x0: xs0 * f, x1: xs1 * f, y0: topo * f, y1: base * f, w: (xs1 - xs0) * f, h: alt * f, cx: ((xs0 + xs1) / 2) * f },
      quadril: { y: quadrilY * f, w: (isFinite(quadrilW) ? quadrilW : 0.3 * (xs1 - xs0)) * f, cx: (quadrilCx || (xs0 + xs1) / 2) * f },
    };
  }

  function encaixe(camada) {
    if (camada.parteDe) return encaixe(raizDe(camada));
    const { item, v } = camada;
    if (camada === camadaBase) return encaixeBase(item);
    if (!marcos) return null;
    const [x0, y0, x1, y1] = item.corte;
    const bw = x1 - x0, bh = y1 - y0;
    const H = marcos.cabeca, B = marcos.corpo, Q = marcos.quadril;
    const t = v.join('/').toLowerCase();
    const c0 = v[0];
    let larg, cx = H.cx, cy = H.y0 + 0.5 * H.h, topo = null, fundo = null, alturaMax = null;

    if (c0 === 'Rosto' || c0 === 'Cicatrizes') { larg = H.w * 1.0; cy = H.y0 + 0.55 * H.h; }
    else if (c0 === 'Cabelo') { larg = H.w * 1.7; cy = H.y0 + 0.38 * H.h; }
    else if (c0 === 'Barba') { larg = H.w * 0.95; topo = H.y0 + 0.42 * H.h; }
    else if (c0 === 'Tatuagens') { larg = B.w * 0.6; cx = B.cx; cy = B.y0 + 0.38 * B.h; }
    else if (c0 === 'Equipamentos' && t.includes('capacete')) { larg = H.w * 1.5; cy = H.y0 + 0.35 * H.h; }
    else if (c0 === 'Equipamentos') { larg = B.w * 0.5; cx = B.cx + 0.22 * B.w; cy = B.y0 + 0.55 * B.h; }
    else if (c0 === 'Acessórios') {
      if (/óculos|tapa olho|fone/.test(t)) larg = H.w * 1.05;
      else if (t.includes('máscaras')) { larg = H.w * 1.1; cy = H.y0 + 0.62 * H.h; }
      else if (/chap|touca|bandana/.test(t)) { larg = H.w * 1.6; cy = H.y0 + 0.3 * H.h; }
      else if (t.includes('cachecó')) { larg = H.w * 1.5; cy = H.y1; }
      else if (t.includes('colar')) { larg = H.w * 0.95; cy = H.y1 + 0.03 * B.h; }
      else if (t.includes('avental')) { larg = B.w * 0.9; cx = B.cx; topo = H.y1; alturaMax = 0.6 * B.h; }
      else { larg = B.w * 0.8; cx = B.cx; cy = B.y0 + 0.4 * B.h; }
    } else if (c0 === 'Roupas' && /calçados|sapato|bota|tênis/.test(t)) {
      larg = Math.min(Q.w * 1.3, B.w * 0.85); cx = Q.cx; fundo = B.y1 + 0.02 * B.h; alturaMax = 0.22 * B.h;
    } else if (c0 === 'Roupas' && t.includes('parte inferior')) {
      larg = Math.min(Q.w * 1.3, B.w * 0.85); cx = Q.cx; topo = Q.y - 0.04 * B.h; alturaMax = (B.y1 - topo) * 0.98;
    } else if (c0 === 'Roupas') {
      const longa = /sobretudo|capas|vestido|macac/.test(t);
      larg = B.w * (/sobretudo|capas/.test(t) ? 1.4 : 1.18);
      cx = B.cx; topo = H.y1 - 0.12 * H.h;
      alturaMax = longa ? (B.y1 - topo) * 0.95 : 0.55 * B.h;
    } else { larg = B.w * 0.6; cx = B.cx; cy = B.y0 + 0.4 * B.h; }

    let escala = larg / bw;
    if (alturaMax && bh * escala > alturaMax) escala = alturaMax / bh;
    if (topo !== null) cy = topo + (bh * escala) / 2;
    if (fundo !== null) cy = fundo - (bh * escala) / 2;
    return { cx, cy, escala };
  }

  function encaixeBase(item) {
    const [x0, y0, x1, y1] = item.corte;
    if (item.tela[0] === TELA && item.tela[1] === TELA) return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, escala: 1 };
    const escala = Math.min(1350 / (y1 - y0), 1350 / (x1 - x0));
    return { cx: TELA / 2, cy: TELA / 2, escala };
  }

  // ---------- corpo base: tom de pele e pouca sombra ----------
  function lerCor(texto) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const g = c.getContext('2d');
    g.fillStyle = texto;
    g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }

  // O corpo base é branco com sombras cinzas. Aqui o cinza claro (sombra) é empurrado para o branco,
  // mantendo só o contorno escuro, e depois a pele é aplicada. Assim a cor do corpo fica chapada e
  // combina com a do rosto, sem marca de sombra na emenda.
  function corpoPintado() {
    const img = imagemPronta(camadaBase.item);
    if (!img) return null;
    const chave = camadaBase.item.id + '|' + tom + '|' + sombra + '|' + tonsCor[tom - 1];
    if (corpoCache.has(chave)) return corpoCache.get(chave);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height);
    const p = d.data;
    const [tr, tg, tb] = lerCor(tonsCor[tom - 1] || '#fff');
    const manter = sombra / 100;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] === 0) continue;
      const lum = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) / 255;
      let u = Math.min(1, Math.max(0, (lum - 0.35) / 0.25));   // 0 = contorno escuro, 1 = preenchimento claro
      u = u * u * (3 - 2 * u);
      const w = u * (1 - manter);
      const r = p[i] + (255 - p[i]) * w, gg = p[i + 1] + (255 - p[i + 1]) * w, b = p[i + 2] + (255 - p[i + 2]) * w;
      p[i] = (r * tr) / 255; p[i + 1] = (gg * tg) / 255; p[i + 2] = (b * tb) / 255;
    }
    g.putImageData(d, 0, 0);
    if (corpoCache.size > 8) corpoCache.delete(corpoCache.keys().next().value);
    corpoCache.set(chave, c);
    return c;
  }

  // ---------- imagem de cada peça: cor, partes e borracha ----------
  const larguraDoCorte = (item) => item.corte[2] - item.corte[0];

  // Preenche (ou recorta) uma região desenhada à mão; os pontos estão em pixels do corte original da peça
  function mascarar(canvas, item, poligono, manterDentro) {
    const k = canvas.width / larguraDoCorte(item);
    const g = canvas.getContext('2d');
    g.save();
    g.globalCompositeOperation = manterDentro ? 'destination-in' : 'destination-out';
    g.fillStyle = '#000';
    g.beginPath();
    poligono.forEach(([x, y], i) => { if (i) g.lineTo(x * k, y * k); else g.moveTo(x * k, y * k); });
    g.closePath();
    g.fill();
    g.restore();
  }

  // Monta a imagem final da peça: cor -> (tira as partes / fica só a parte) -> borracha
  function reconstruir(c, chave, cor, forcar) {
    const img = imagemPronta(c.item);
    if (!img) { c.cache = null; return; }
    const raiz = raizDe(c);
    const partes = c.parteDe ? [] : partesDe(c);
    const m = matrizDaCor(cor);
    const mexe = !matrizIdentidade(m);
    const precisa = mexe || c.apagados.length || c.parteDe || partes.length || (c.parteDe === null && raiz.apagados.length);
    if (!forcar && !precisa) { c.cache = { chave, canvas: null, orig: null }; return; }
    const orig = document.createElement('canvas');
    orig.width = img.naturalWidth; orig.height = img.naturalHeight;
    orig.getContext('2d').drawImage(img, 0, 0);
    if (mexe) aplicarMatriz(orig, m);
    if (c.parteDe) mascarar(orig, c.item, c.regiao, true);
    else partes.forEach((p) => mascarar(orig, c.item, p.regiao, false));
    const saida = document.createElement('canvas');
    saida.width = orig.width; saida.height = orig.height;
    saida.getContext('2d').drawImage(orig, 0, 0);
    c.cache = { chave, canvas: saida, orig };
    if (c.parteDe) raiz.apagados.forEach((st) => pintarTrecho(c, st, 0));   // a parte também sofre a borracha da peça inteira
    c.apagados.forEach((st) => pintarTrecho(c, st, 0));
  }

  function canvasDaCamada(c, a) {
    const chave = chaveCor(a.cor);
    if (!c.cache || c.cache.chave !== chave) reconstruir(c, chave, a.cor, false);
    return c.cache ? (c.cache.canvas || imagemPronta(c.item)) : null;
  }

  function garantirCache(c) {
    const a = ajusteDe(c);
    const chave = chaveCor(a.cor);
    if (!c.cache || c.cache.chave !== chave || !c.cache.canvas) reconstruir(c, chave, a.cor, true);
  }

  // as imagens da peça e de todas as partes dela precisam ser refeitas
  function invalidarFamilia(c) {
    const raiz = raizDe(c);
    raiz.cache = null;
    partesDe(raiz).forEach((p) => { p.cache = null; });
  }

  // Desenha na peça os pontos de um traço, a partir do ponto i0 (apagar ou restaurar)
  function pintarTrecho(c, st, i0) {
    const alvo = c.cache && c.cache.canvas;
    if (!alvo) return;
    const k = alvo.width / larguraDoCorte(c.item);
    const pts = st.p;
    const g = alvo.getContext('2d');
    const rastro = (gx) => {
      gx.lineCap = 'round'; gx.lineJoin = 'round'; gx.lineWidth = st.r * 2 * k;
      gx.beginPath();
      const ini = Math.max(0, i0 - 1);
      gx.moveTo(pts[ini][0] * k, pts[ini][1] * k);
      if (pts.length - ini === 1) gx.lineTo(pts[ini][0] * k + 0.01, pts[ini][1] * k);
      for (let i = ini + 1; i < pts.length; i++) gx.lineTo(pts[i][0] * k, pts[i][1] * k);
      gx.stroke();
    };
    if (st.m === 'a') {
      g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000';
      rastro(g); g.restore();
    } else {
      const t = document.createElement('canvas');
      t.width = alvo.width; t.height = alvo.height;
      const tg = t.getContext('2d');
      tg.strokeStyle = '#000';
      rastro(tg);
      tg.globalCompositeOperation = 'source-in';
      tg.drawImage(c.cache.orig, 0, 0);
      g.drawImage(t, 0, 0);
    }
  }

  // ---------- desenho ----------
  function pedirDesenho() {
    if (desenhoPedido) return;
    desenhoPedido = true;
    requestAnimationFrame(() => { desenhoPedido = false; desenhar(); });
  }

  function desenharCamada(c2d, camada, k = 1, semTinta = false) {
    const e = encaixe(camada);
    if (!e) return;
    const a = ajusteDe(camada);
    let fonte;
    if (camada === camadaBase) fonte = semTinta ? imagemPronta(camada.item) : corpoPintado();
    else fonte = canvasDaCamada(camada, a);
    if (!fonte) return;
    const [x0, y0, x1, y1] = camada.item.corte;
    const s = e.escala * a.mult;
    c2d.save();
    c2d.scale(k, k);
    c2d.translate(e.cx + a.dx, e.cy + a.dy);
    c2d.rotate((a.rot * Math.PI) / 180);
    c2d.scale(a.espelho ? -s : s, s);
    c2d.drawImage(fonte, -(x1 - x0) / 2, -(y1 - y0) / 2, x1 - x0, y1 - y0);
    c2d.restore();
  }

  function desenharPersonagem(c2d) {
    c2d.save();
    c2d.translate(TELA / 2, TELA / 2 + DESLOC_VISTA);
    c2d.scale(VISTA, VISTA);
    c2d.translate(-TELA / 2, -TELA / 2);
    camadas.forEach((c) => { if (c.visivel) desenharCamada(c2d, c); });
    c2d.restore();
  }

  function desenhar() {
    ctx.clearRect(0, 0, TELA, TELA);
    desenharPersonagem(ctx);
    if (depurar && marcos) {
      ctx.save();
      ctx.translate(TELA / 2, TELA / 2 + DESLOC_VISTA);
      ctx.scale(VISTA, VISTA);
      ctx.translate(-TELA / 2, -TELA / 2);
      ctx.strokeStyle = '#0f0'; ctx.lineWidth = 3;
      const H = marcos.cabeca, B = marcos.corpo;
      ctx.strokeRect(H.cx - H.w / 2, H.y0, H.w, H.h);
      ctx.strokeStyle = '#08f'; ctx.strokeRect(B.x0, B.y0, B.w, B.h);
      ctx.strokeStyle = '#f80'; ctx.beginPath(); ctx.moveTo(marcos.quadril.cx - marcos.quadril.w / 2, marcos.quadril.y);
      ctx.lineTo(marcos.quadril.cx + marcos.quadril.w / 2, marcos.quadril.y); ctx.stroke();
      ctx.restore();
    }
    if (laco && laco.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#4dd2ff'; ctx.lineWidth = 3; ctx.setLineDash([14, 9]);
      ctx.beginPath();
      laco.forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    // círculo do pincel
    if ((ferramenta === 'a' || ferramenta === 'r') && mouse && camadaDeEdicao()) {
      ctx.save();
      ctx.strokeStyle = ferramenta === 'a' ? '#ff4d58' : '#4dd2ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, pincel * VISTA, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---------- peças no personagem ----------
  const espaco = (v) => (['Rosto', 'Cabelo', 'Barba', 'Cicatrizes', 'Tatuagens'].includes(v[0]) ? v[0] : v.slice(0, 3).join('/'));
  const idCurto = () => Math.random().toString(36).slice(2, 8);

  function novaCamada(g, item, extra = {}) {
    return {
      uid: idCurto() + idCurto(), grupo: g, v: g.v, item, espaco: espaco(g.v), z: g.z, visivel: true,
      manual: false, ajuste: novoAjuste(), apagados: [], cache: null, parteDe: null, regiao: null, auto: false, tocada: false, ...extra,
    };
  }

  // Quando a peça é colocada (ou o corpo muda), pega o que foi guardado para ela: borracha e partes
  function aplicarConfigNaCamada(c) {
    camadas.filter((p) => p.parteDe === c.uid && p.auto).forEach((p) => camadas.splice(camadas.indexOf(p), 1));
    const g = correcaoGuardada(c);
    c.apagados = g ? clonar(g.config.apagados) : [];
    if (g) {
      g.config.partes.forEach((p) => {
        const parte = novaCamada(c.grupo, c.item, {
          parteDe: c.uid, regiao: clonar(p.regiao), espaco: c.espaco + '#' + idCurto(), manual: p.manual !== false,
          ajuste: normalizar(p.ajuste), apagados: clonar(p.apagados || []), auto: true, visivel: p.visivel !== false,
        });
        camadas.splice(Math.min(camadas.length, camadas.indexOf(c) + Math.max(1, p.ordem || 1)), 0, parte);
      });
    }
    invalidarFamilia(c);
  }

  // A peça nova entra acima das que têm "z" menor ou igual (cabelo acima de roupa, por exemplo)
  function posicaoDeEntrada(z) {
    for (let i = camadas.length - 1; i >= 1; i--) if (camadas[i].z <= z) return i + 1;
    return 1;
  }

  function retirarPartes(raiz) {
    camadas = camadas.filter((c) => c.parteDe !== raiz.uid);
  }

  function adicionar(g, item) {
    const chave = espaco(g.v);
    const existente = camadas.findIndex((c) => c.espaco === chave);
    if (existente > 0 && camadas[existente].item.id === item.id) { remover(camadas[existente]); return; }
    marcar();
    const nova = novaCamada(g, item);
    if (existente > 0) { retirarPartes(camadas[existente]); camadas[camadas.findIndex((c) => c.espaco === chave)] = nova; }
    else camadas.splice(posicaoDeEntrada(g.z), 0, nova);
    selecionada = nova;
    carregar(item);
    aplicarConfigNaCamada(nova);
    if (g.v[0] === 'Rosto') { const m = /^[A-Z](\d)$/.exec(item.nome); if (m) { tom = Math.min(4, parseInt(m[1], 10)); montarTons(); } }
    atualizarTudo();
  }

  function remover(camada) {
    if (camada === camadaBase) return;
    marcar();
    const raiz = raizDe(camada);
    if (camada.parteDe) { camadas = camadas.filter((c) => c !== camada); invalidarFamilia(raiz); selecionada = raiz; }
    else { retirarPartes(camada); camadas = camadas.filter((c) => c !== camada); if (selecionada && !camadas.includes(selecionada)) selecionada = camadas[camadas.length - 1] || null; }
    atualizarTudo();
  }

  // Sobe ou desce UMA posição na pilha (sempre muda alguma coisa, até para peças que não se tocam)
  function mover(camada, delta) {
    const i = camadas.indexOf(camada);
    const j = i + delta;
    if (i < 1 || j < 1 || j >= camadas.length) return;
    marcar();
    [camadas[i], camadas[j]] = [camadas[j], camadas[i]];
    atualizarTudo();
  }

  // ---------- partes: separar um pedaço da peça (laço) e juntar de volta ----------
  function tocar(c) { c.tocada = true; raizDe(c).tocada = true; }

  function areaDoPoligono(p) {
    let s = 0;
    for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; s += x1 * y2 - x2 * y1; }
    return Math.abs(s) / 2;
  }

  function separar(raiz, poligono) {
    marcar();
    tocar(raiz);
    const parte = novaCamada(raiz.grupo, raiz.item, {
      parteDe: raiz.uid, regiao: poligono, espaco: raiz.espaco + '#' + idCurto(), manual: true,
    });
    camadas.splice(camadas.indexOf(raiz) + 1, 0, parte);
    invalidarFamilia(raiz);
    selecionada = parte;
    ferramenta = null;
    atualizarTudo();
    avisar('Parte separada. Use ▲ ▼ para ajustar a ordem e a mudança manual para mexer nela.');
  }

  function juntar(parte) {
    const raiz = raizDe(parte);
    marcar();
    tocar(raiz);
    camadas = camadas.filter((c) => c !== parte);
    invalidarFamilia(raiz);
    selecionada = raiz;
    atualizarTudo();
  }
  function juntarTodas(raiz) {
    if (!partesDe(raiz).length) return;
    marcar();
    tocar(raiz);
    retirarPartes(raiz);
    invalidarFamilia(raiz);
    selecionada = raiz;
    atualizarTudo();
  }

  // ---------- painel de escolha ----------
  function montarBolhas() {
    const box = $('bolhas');
    box.replaceChildren();
    BOLHAS.forEach((nome) => {
      if (!arvore[modo].has(nome)) return;
      const b = document.createElement('button');
      b.className = 'mt-bolha' + (nome === bolhaAberta ? ' ativo' : '');
      b.innerHTML = '<span class="mt-disco">' + icone(nome) + '</span><span>' + nome + '</span>';
      b.addEventListener('click', () => { bolhaAberta = nome; nivel1 = null; nivel2 = null; montarEscolha(); });
      box.append(b);
    });
  }

  function chips(box, nomes, atual, aoEscolher, comTodos) {
    box.replaceChildren();
    if (!nomes.length) return;
    const fazer = (texto, valor) => {
      const b = document.createElement('button');
      b.textContent = texto;
      b.classList.toggle('ativo', atual === valor);
      b.addEventListener('click', () => aoEscolher(valor));
      box.append(b);
    };
    if (comTodos) fazer('Todos', null);
    nomes.forEach((n) => fazer(n, n));
  }

  function montarEscolha() {
    montarBolhas();
    let no = arvore[modo].get(bolhaAberta);
    if (!no) { $('trilha1').replaceChildren(); $('trilha2').replaceChildren(); $('itens').replaceChildren(); return; }

    if (bolhaAberta === 'Rosto') {
      no = no.filhos.get(genero) || [...no.filhos.values()][0] || no;
      $('trilha1').replaceChildren(); $('trilha2').replaceChildren();
    } else {
      const n1 = [...no.filhos.keys()];
      if (nivel1 && !no.filhos.has(nivel1)) nivel1 = null;
      if (!nivel1 && n1.length && !['Cabelo', 'Barba'].includes(bolhaAberta)) nivel1 = n1[0];
      chips($('trilha1'), n1, nivel1, (v) => { nivel1 = v; nivel2 = null; montarEscolha(); }, true);
      if (nivel1) no = no.filhos.get(nivel1);
      const n2 = [...no.filhos.keys()];
      if (nivel2 && !no.filhos.has(nivel2)) nivel2 = null;
      chips($('trilha2'), n2, nivel2, (v) => { nivel2 = v; montarEscolha(); }, true);
      if (nivel2) no = no.filhos.get(nivel2);
    }

    let lista = itensDoNo(no);
    if (bolhaAberta === 'Rosto' && modo === 'pe') {
      lista = lista.filter(({ item }) => { const m = /^[A-Z](\d)$/.exec(item.nome); return !m || parseInt(m[1], 10) === tom; });
    }
    $('itens-titulo').textContent = lista.length + ' peça(s)';
    const box = $('itens');
    box.replaceChildren();
    const usados = new Set(camadas.map((c) => c.item.id));
    lista.forEach(({ item, g }) => {
      const b = document.createElement('button');
      b.className = 'mt-item' + (usados.has(item.id) ? ' ativo' : '');
      b.title = item.nome;
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.src = item.arquivo;
      b.append(img);
      b.addEventListener('click', () => adicionar(g, item));
      box.append(b);
    });
  }

  // ---------- corpo: modo, gênero, pose e tom de pele ----------
  function basesDoModo() {
    if (modo === 'caido') {
      const g = catalogo.grupos.find((x) => x.id === '1 Partes Caídas/Molde');
      return g ? g.itens.map((i) => indiceBases.get(i.id) || { ...i, genero: 'Masculino' }) : [];
    }
    return catalogo.bases.filter((b) => b.genero === genero);
  }

  function montarCorpo() {
    chips($('modos'), ['Em pé', 'Caído'], modo === 'pe' ? 'Em pé' : 'Caído', (v) => trocarModo(v === 'Em pé' ? 'pe' : 'caido'), false);
    chips($('generos'), [...new Set(catalogo.bases.map((b) => b.genero))], genero, (v) => {
      marcar();
      genero = v;
      const lista = basesDoModo();
      if (modo === 'pe' && lista.length) escolherBase(lista[0], true); else montarCorpo();
      montarEscolha();
    }, false);

    const box = $('bases');
    box.replaceChildren();
    basesDoModo().forEach((base) => {
      const el = document.createElement('button');
      el.className = 'mt-base' + (baseAtual && baseAtual.id === base.id ? ' ativo' : '');
      el.title = base.nome;
      const img = document.createElement('img');
      img.src = base.arquivo;
      el.append(img);
      el.addEventListener('click', () => escolherBase(base));
      box.append(el);
    });
    montarTons();
  }

  function montarTons() {
    const box = $('tons');
    box.replaceChildren();
    const r = document.createElement('span');
    r.className = 'mt-rotulo';
    r.textContent = 'Pele';
    box.append(r);
    tonsCor.forEach((cor, i) => {
      const b = document.createElement('button');
      b.className = 'mt-tom' + (tom === i + 1 ? ' ativo' : '');
      b.style.background = cor;
      b.title = 'Tom ' + (i + 1);
      b.addEventListener('click', () => mudarTom(i + 1));
      box.append(b);
    });
  }

  function mudarTom(novo) {
    if (novo === tom) return;
    marcar();
    tom = novo;
    const rosto = camadas.find((c) => c.espaco === 'Rosto');
    if (rosto && modo === 'pe') {
      const m = /^([A-Z])\d$/.exec(rosto.item.nome);
      const par = m && rosto.grupo.itens.find((i) => i.nome === m[1] + novo);
      if (par) { rosto.item = par; rosto.cache = null; carregar(par); }
    }
    montarTons();
    montarEscolha();
    montarCamadas();
    pedirDesenho();
  }

  function trocarModo(novoModo) {
    if (novoModo === modo) return;
    if (camadas.length > 1 && !confirm('Trocar de modo limpa as peças do personagem. Continuar? (dá para desfazer com Ctrl+Z)')) { montarCorpo(); return; }
    marcar();
    modo = novoModo;
    bolhaAberta = 'Rosto'; nivel1 = nivel2 = null;
    camadas = [camadaBase]; selecionada = null;
    const lista = basesDoModo();
    if (lista.length) escolherBase(lista[0], true);
    montarCorpo();
    montarEscolha();
    atualizarTudo();
  }

  function escolherBase(base, semMarcar) {
    if (!semMarcar) marcar();
    baseAtual = base;
    camadaBase.item = base;
    marcos = null;
    carregar(base).then(() => { medirCorpo(); pedirDesenho(); });
    camadas.filter((c) => c !== camadaBase && !c.parteDe && !c.tocada).forEach(aplicarConfigNaCamada);
    montarCorpo();
    atualizarTudo();
  }

  // ---------- camadas ----------
  function montarCamadas() {
    const box = $('lista-camadas');
    box.replaceChildren();
    [...camadas].reverse().forEach((c) => {
      const ehBase = c === camadaBase;
      const ehParte = !!c.parteDe;
      const linha = document.createElement('div');
      linha.className = 'mt-camada' + (c === selecionada ? ' ativo' : '') + (c.visivel ? '' : ' oculta') + (ehParte ? ' mt-parte' : '');
      const tipo = document.createElement('span');
      tipo.className = 'mt-tipo';
      tipo.innerHTML = icone(ehBase ? 'Corpo' : ehParte ? 'parte' : c.v[0]);
      const nome = document.createElement('span');
      nome.className = 'mt-nome';
      const nPartes = !ehBase && !ehParte ? partesDe(c).length : 0;
      nome.textContent = ehBase ? 'Corpo'
        : ehParte ? 'Parte de ' + c.item.nome
          : c.v.slice(0, 2).join(' › ') + ' · ' + c.item.nome + (nPartes ? '  (' + nPartes + ' parte' + (nPartes > 1 ? 's' : '') + ')' : '');
      nome.title = c.grupo.id;
      const botao = (nomeIcone, titulo, fn, desligado) => {
        const b = document.createElement('button');
        b.innerHTML = icone(nomeIcone);
        b.title = titulo;
        b.setAttribute('aria-label', titulo);
        b.disabled = !!desligado;
        b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
        return b;
      };
      const i = camadas.indexOf(c);
      linha.append(tipo, nome, botao(c.visivel ? 'olho' : 'olhoFechado', 'Mostrar ou esconder', () => { marcar(); c.visivel = !c.visivel; atualizarTudo(); }));
      if (!ehBase) {
        linha.append(
          botao('subir', 'Subir uma camada', () => mover(c, +1), i >= camadas.length - 1),
          botao('descer', 'Descer uma camada', () => mover(c, -1), i <= 1),
          ehParte ? botao('juntar', 'Juntar esta parte de volta na peça', () => juntar(c)) : botao('fechar', 'Tirar do personagem', () => remover(c)),
        );
      }
      linha.addEventListener('click', () => { selecionada = c; montarCamadas(); montarAjuste(); });
      box.append(linha);
    });
  }

  // ---------- painel da peça selecionada ----------
  const camadaDeEdicao = () => (selecionada && selecionada !== camadaBase ? selecionada : null);

  function montarAjuste() {
    const c = camadaDeEdicao();
    $('ajuste').hidden = !c;
    if (!c) return;
    const ehParte = !!c.parteDe;
    const a = c.ajuste;
    $('nome-selecionada').textContent = (ehParte ? 'Parte · ' : '') + c.grupo.id + ' · ' + c.item.nome;
    const g = ehParte ? null : correcaoGuardada(c);
    $('info-correcao').textContent = ehParte ? 'Esta parte acompanha a peça inteira. O ajuste abaixo é só dela.'
      : c.manual ? 'Mudança manual ligada.' : (g ? 'Usando a configuração guardada para ' + g.rotulo + '.' : 'Encaixe automático.');
    $('chk-manual').checked = c.manual;
    $('campos-manuais').hidden = !c.manual;
    $('det-cor').hidden = ehParte;
    $('aj-dx').value = Math.round(a.dx);
    $('aj-dy').value = Math.round(a.dy);
    $('aj-escala').value = Math.round(a.mult * 100);
    $('aj-rot').value = Math.round(a.rot);
    $('aj-espelho').checked = a.espelho;
    montarCor();
    $('btn-juntar-parte').hidden = !ehParte;
    $('btn-juntar-todas').hidden = ehParte || !partesDe(c).length;
    $('ferr-laco').disabled = ehParte;
    $('ferr-borracha').classList.toggle('ativo', ferramenta === 'a');
    $('ferr-restaurar').classList.toggle('ativo', ferramenta === 'r');
    $('ferr-laco').classList.toggle('ativo', ferramenta === 'l');
    tela.classList.toggle('pincel', ferramenta === 'a' || ferramenta === 'r');
    tela.classList.toggle('laco', ferramenta === 'l');
    tela.classList.toggle('manual', !ferramenta && c.manual);
  }

  function montarCor() {
    const c = camadaDeEdicao();
    if (!c || !c.manual || c.parteDe) return;
    const cor = c.ajuste.cor;
    $('cor-matiz').value = cor.matiz; $('o-matiz').textContent = cor.matiz + '°';
    $('cor-sat').value = cor.sat; $('o-sat').textContent = cor.sat + '%';
    $('cor-brilho').value = cor.brilho; $('o-brilho').textContent = cor.brilho + '%';
    $('cor-contraste').value = cor.contraste; $('o-contraste').textContent = cor.contraste + '%';
    $('cor-opac').value = cor.opac; $('o-opac').textContent = cor.opac + '%';
    $('chk-matriz').checked = !!cor.matriz;
    ['cor-matiz', 'cor-sat', 'cor-brilho', 'cor-contraste', 'cor-opac'].forEach((id) => { $(id).disabled = !!cor.matriz; });
    const m = matrizDaCor(cor);
    const grade = $('grade-matriz');
    if (!grade.childElementCount) {
      for (let i = 0; i < 20; i++) {
        const inp = document.createElement('input');
        inp.type = 'number'; inp.step = '0.01'; inp.dataset.i = i;
        inp.title = ['R', 'G', 'B', 'A'][Math.floor(i / 5)] + ' ← ' + ['R', 'G', 'B', 'A', 'fixo'][i % 5];
        inp.addEventListener('input', () => {
          const sel = camadaDeEdicao();
          if (!sel || !sel.manual || sel.parteDe) return;
          marcar('matriz'); tocar(sel);
          sel.ajuste.cor.matriz = [...grade.querySelectorAll('input')].map((x) => parseFloat(x.value) || 0);
          $('chk-matriz').checked = true;
          ['cor-matiz', 'cor-sat', 'cor-brilho', 'cor-contraste', 'cor-opac'].forEach((id2) => { $(id2).disabled = true; });
          pedirDesenho();
        });
        grade.append(inp);
      }
    }
    [...grade.querySelectorAll('input')].forEach((inp, i) => {
      if (document.activeElement !== inp) inp.value = Math.round(m[Math.floor(i / 5)][i % 5] * 1000) / 1000;
    });
  }

  function atualizarTudo() {
    montarCamadas();
    montarAjuste();
    montarEscolha();
    botoesHistorico();
    pedirDesenho();
  }

  // ---------- mudança manual ----------
  $('chk-manual').addEventListener('change', (e) => {
    const c = camadaDeEdicao();
    if (!c) return;
    marcar(); tocar(c);
    c.manual = e.target.checked;
    if (c.manual) {
      if (c.parteDe) c.ajuste = novoAjuste();
      else { const g = correcaoGuardada(c); c.ajuste = normalizar(g ? clonar(g.config.ajuste) : null); }
    }
    montarAjuste();
    pedirDesenho();
  });

  [['aj-dx', 'dx', 1], ['aj-dy', 'dy', 1], ['aj-escala', 'mult', 0.01], ['aj-rot', 'rot', 1]].forEach(([id, campo, f]) => {
    $(id).addEventListener('input', (e) => {
      const c = camadaDeEdicao();
      if (!c || !c.manual) return;
      marcar('campo:' + id); tocar(c);
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v)) c.ajuste[campo] = campo === 'mult' ? Math.max(0.05, v * f) : v * f;
      pedirDesenho();
    });
  });
  $('aj-espelho').addEventListener('change', (e) => {
    const c = camadaDeEdicao();
    if (c && c.manual) { marcar(); tocar(c); c.ajuste.espelho = e.target.checked; pedirDesenho(); }
  });
  $('btn-zerar-ajuste').addEventListener('click', () => {
    const c = camadaDeEdicao();
    if (!c || !c.manual) return;
    marcar(); tocar(c);
    Object.assign(c.ajuste, { dx: 0, dy: 0, mult: 1, rot: 0, espelho: false });
    montarAjuste(); pedirDesenho();
  });

  // cor avançada (só da peça inteira; as partes usam a mesma cor)
  [['cor-matiz', 'matiz', '°', 'o-matiz'], ['cor-sat', 'sat', '%', 'o-sat'], ['cor-brilho', 'brilho', '%', 'o-brilho'],
    ['cor-contraste', 'contraste', '%', 'o-contraste'], ['cor-opac', 'opac', '%', 'o-opac']].forEach(([id, campo, un, saida]) => {
    $(id).addEventListener('input', (e) => {
      const c = camadaDeEdicao();
      if (!c || !c.manual || c.parteDe) return;
      marcar('cor:' + id); tocar(c);
      c.ajuste.cor[campo] = parseFloat(e.target.value);
      $(saida).textContent = e.target.value + un;
      const m = matrizDaCor(c.ajuste.cor);
      [...$('grade-matriz').querySelectorAll('input')].forEach((inp, i) => { inp.value = Math.round(m[Math.floor(i / 5)][i % 5] * 1000) / 1000; });
      pedirDesenho();
    });
  });
  $('chk-matriz').addEventListener('change', (e) => {
    const c = camadaDeEdicao();
    if (!c || !c.manual || c.parteDe) return;
    marcar(); tocar(c);
    if (e.target.checked) c.ajuste.cor.matriz = matrizDaCor({ ...c.ajuste.cor, matriz: null }).slice(0, 4).flat();
    else c.ajuste.cor.matriz = null;
    montarCor(); pedirDesenho();
  });
  $('btn-zerar-cor').addEventListener('click', () => {
    const c = camadaDeEdicao();
    if (!c || !c.manual || c.parteDe) return;
    marcar(); tocar(c);
    c.ajuste.cor = { ...COR_PADRAO };
    montarCor(); pedirDesenho();
  });

  // ---------- guardar a configuração de uma ou várias peças ----------
  const dlg = $('dlg-guardar');
  const escopoDaPeca = (e) => e === 'ip' || e === 'i';
  const atualizarExtras = () => { $('guardar-extras').disabled = !escopoDaPeca($('sel-escopo').value); };

  function raizesMarcadas() {
    return [...$('guardar-lista').querySelectorAll('input:checked')].map((i) => porUid(i.dataset.uid)).filter(Boolean);
  }

  function abrirGuardar() {
    const c = camadaDeEdicao();
    if (!c) return;
    const raizSel = raizDe(c);
    const lista = $('guardar-lista');
    lista.replaceChildren();
    camadas.filter((x) => x !== camadaBase && !x.parteDe).forEach((r) => {
      const rotulo = document.createElement('label');
      rotulo.className = 'mt-opcao';
      const chk = document.createElement('input');
      chk.type = 'checkbox'; chk.checked = r === raizSel; chk.dataset.uid = r.uid;
      const n = partesDe(r).length;
      rotulo.append(chk, ' ' + r.v.slice(0, 2).join(' › ') + ' · ' + r.item.nome + (n ? '  (' + n + ' parte' + (n > 1 ? 's' : '') + ')' : ''));
      lista.append(rotulo);
    });
    atualizarExtras();
    dlg.showModal();
  }

  $('btn-abrir-guardar').addEventListener('click', abrirGuardar);
  $('sel-escopo').addEventListener('change', atualizarExtras);
  $('btn-guardar-cancelar').addEventListener('click', () => dlg.close());
  $('btn-guardar-todas').addEventListener('click', () => { $('guardar-lista').querySelectorAll('input').forEach((i) => { i.checked = true; }); });

  $('btn-guardar-ok').addEventListener('click', () => {
    const escopo = $('sel-escopo').value;
    const extras = $('guardar-extras').checked && escopoDaPeca(escopo);
    const marcadas = raizesMarcadas();
    if (!marcadas.length) { avisar('Marque pelo menos uma peça.'); return; }
    marcadas.forEach((r) => {
      const cfg = { v: 2, ajuste: clonar(r.manual ? r.ajuste : ajusteDe(r)) };
      if (extras) {
        cfg.apagados = clonar(r.apagados);
        cfg.partes = partesDe(r).map((p) => ({
          regiao: clonar(p.regiao), ajuste: clonar(p.manual ? p.ajuste : novoAjuste()), manual: p.manual,
          ordem: camadas.indexOf(p) - camadas.indexOf(r), apagados: clonar(p.apagados), visivel: p.visivel,
        }));
      }
      ajustesSalvos[chaveDoEscopo(escopo, r)] = cfg;
    });
    gravarAjustes();
    dlg.close();
    montarAjuste();
    avisar(marcadas.length + ' peça(s) guardada(s) para ' + ESCOPOS.find((e) => e[0] === escopo)[1] + '.');
  });

  $('btn-guardar-esquecer').addEventListener('click', () => {
    const escopo = $('sel-escopo').value;
    let n = 0;
    raizesMarcadas().forEach((r) => {
      const chave = chaveDoEscopo(escopo, r);
      if (ajustesSalvos[chave]) { delete ajustesSalvos[chave]; n++; }
    });
    gravarAjustes();
    dlg.close();
    montarAjuste();
    pedirDesenho();
    avisar(n ? n + ' configuração(ões) esquecida(s).' : 'Não havia nada guardado nesse alcance.');
  });

  // ---------- ferramentas: borracha, restaurar e laço ----------
  function escolherFerramenta(f) {
    ferramenta = ferramenta === f ? null : f;
    montarAjuste();
    pedirDesenho();
  }
  $('ferr-borracha').addEventListener('click', () => escolherFerramenta('a'));
  $('ferr-restaurar').addEventListener('click', () => escolherFerramenta('r'));
  $('ferr-laco').addEventListener('click', () => escolherFerramenta('l'));
  $('rng-pincel').addEventListener('input', (e) => { pincel = parseFloat(e.target.value); $('txt-pincel').textContent = pincel; pedirDesenho(); });
  $('btn-limpar-apagados').addEventListener('click', () => {
    const c = camadaDeEdicao();
    if (!c || !c.apagados.length) return;
    marcar(); tocar(c);
    c.apagados = [];
    invalidarFamilia(c);
    pedirDesenho();
  });
  $('btn-juntar-parte').addEventListener('click', () => { const c = camadaDeEdicao(); if (c && c.parteDe) juntar(c); });
  $('btn-juntar-todas').addEventListener('click', () => { const c = camadaDeEdicao(); if (c && !c.parteDe) juntarTodas(c); });

  // ponto da prévia -> ponto no "mundo" (antes da vista reduzida)
  function pontoDaTela(e) {
    const r = tela.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * TELA, y: ((e.clientY - r.top) / r.height) * TELA };
  }
  const paraMundo = (p) => ({ x: (p.x - TELA / 2) / VISTA + TELA / 2, y: (p.y - (TELA / 2 + DESLOC_VISTA)) / VISTA + TELA / 2 });

  // ponto do mundo -> ponto dentro da peça (pixels do corte original), desfazendo posição, giro e espelho
  function paraPeca(c, m) {
    const e = encaixe(c), a = ajusteDe(c);
    const s = e.escala * a.mult;
    const rad = (a.rot * Math.PI) / 180;
    const px = m.x - (e.cx + a.dx), py = m.y - (e.cy + a.dy);
    let x = px * Math.cos(rad) + py * Math.sin(rad);
    const y = -px * Math.sin(rad) + py * Math.cos(rad);
    if (a.espelho) x = -x;
    const [x0, y0, x1, y1] = c.item.corte;
    return { p: [x / s + (x1 - x0) / 2, y / s + (y1 - y0) / 2], escala: s };
  }

  let traco = null;
  let arraste = null;
  let laco = null;

  function finalizarLaco(pontos) {
    const raiz = camadaDeEdicao();
    if (!raiz || raiz.parteDe || pontos.length < 6) { pedirDesenho(); return; }
    const poligono = pontos.map((p) => paraPeca(raiz, paraMundo(p)).p);
    if (areaDoPoligono(poligono) < 400) { avisar('A seleção ficou pequena demais. Contorne a parte com o mouse.'); pedirDesenho(); return; }
    separar(raiz, poligono);
  }

  tela.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const c = camadaDeEdicao();
    if (ferramenta === 'l' && c) {
      if (c.parteDe) { avisar('Para separar outra parte, selecione a peça inteira.'); return; }
      laco = [pontoDaTela(e)];
      tela.setPointerCapture(e.pointerId);
      pedirDesenho();
      return;
    }
    if ((ferramenta === 'a' || ferramenta === 'r') && c && encaixe(c)) {
      marcar(); tocar(c);
      garantirCache(c);
      if (!c.parteDe) partesDe(c).forEach((p) => { p.cache = null; });   // as partes também levam a borracha da peça inteira
      const { p, escala } = paraPeca(c, paraMundo(pontoDaTela(e)));
      const st = { m: ferramenta, r: pincel / escala, p: [p] };
      c.apagados.push(st);
      pintarTrecho(c, st, 0);
      traco = { c, st };
      tela.setPointerCapture(e.pointerId);
      pedirDesenho();
      return;
    }
    if (c && c.manual && !ferramenta) {
      marcar(); tocar(c);
      arraste = { x: e.clientX, y: e.clientY };
      tela.setPointerCapture(e.pointerId);
      tela.classList.add('arrastando');
    }
  });
  tela.addEventListener('pointermove', (e) => {
    mouse = pontoDaTela(e);
    if (laco) {
      const ult = laco[laco.length - 1];
      if (Math.hypot(mouse.x - ult.x, mouse.y - ult.y) > 4) laco.push(mouse);
    } else if (traco) {
      const { p } = paraPeca(traco.c, paraMundo(mouse));
      traco.st.p.push(p);
      pintarTrecho(traco.c, traco.st, traco.st.p.length - 1);
    } else if (arraste) {
      const c = camadaDeEdicao();
      const f = TELA / tela.getBoundingClientRect().width / VISTA;
      c.ajuste.dx += (e.clientX - arraste.x) * f;
      c.ajuste.dy += (e.clientY - arraste.y) * f;
      arraste = { x: e.clientX, y: e.clientY };
      $('aj-dx').value = Math.round(c.ajuste.dx); $('aj-dy').value = Math.round(c.ajuste.dy);
    }
    if (laco || traco || arraste || ferramenta) pedirDesenho();
  });
  tela.addEventListener('pointerleave', () => { mouse = null; pedirDesenho(); });
  const soltar = () => {
    if (laco) { const pts = laco; laco = null; finalizarLaco(pts); }
    traco = null; arraste = null; tela.classList.remove('arrastando');
  };
  tela.addEventListener('pointerup', soltar);
  tela.addEventListener('pointercancel', soltar);
  tela.addEventListener('wheel', (e) => {
    const c = camadaDeEdicao();
    if (!c || !c.manual) return;
    e.preventDefault();
    marcar('roda:' + c.uid); tocar(c);
    c.ajuste.mult = Math.max(0.05, c.ajuste.mult * Math.exp(-e.deltaY * 0.0008));
    $('aj-escala').value = Math.round(c.ajuste.mult * 100);
    pedirDesenho();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    const digitando = ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) && e.target.type !== 'range';
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && !digitando && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) refazer(); else desfazer(); return; }
    if (ctrl && !digitando && e.key.toLowerCase() === 'y') { e.preventDefault(); refazer(); return; }
    if (digitando) return;
    if (e.key === 'Escape' && ferramenta) { ferramenta = null; montarAjuste(); pedirDesenho(); return; }
    const c = camadaDeEdicao();
    if (!c || !c.manual) return;
    const passo = e.shiftKey ? 10 : 2;
    const mov = { ArrowLeft: ['dx', -passo], ArrowRight: ['dx', passo], ArrowUp: ['dy', -passo], ArrowDown: ['dy', passo] }[e.key];
    if (mov) { marcar('seta'); c.ajuste[mov[0]] += mov[1]; montarAjuste(); pedirDesenho(); e.preventDefault(); }
  });

  // ---------- exportar ----------
  function exportar() {
    const base = document.createElement('canvas');
    base.width = base.height = TELA;
    desenharPersonagem(base.getContext('2d'));
    const p = document.createElement('canvas');
    p.width = p.height = 375;
    p.getContext('2d').drawImage(base, 0, 0, 375, 375);
    const d = p.getContext('2d').getImageData(0, 0, 375, 375).data;
    let x0 = 375, y0 = 375, x1 = 0, y1 = 0;
    for (let y = 0; y < 375; y++) for (let x = 0; x < 375; x++) {
      if (d[(y * 375 + x) * 4 + 3] > 10) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
    if (x1 < x0) { avisar('Não há nada para exportar.'); return; }
    const lado = Math.max(x1 - x0, y1 - y0) * 4 * 1.06;
    const cx = ((x0 + x1) / 2) * 4, cy = ((y0 + y1) / 2) * 4;
    const tam = parseInt($('sel-tamanho').value, 10);
    const saida = document.createElement('canvas');
    saida.width = saida.height = tam;
    const c = saida.getContext('2d');
    if ($('chk-circulo').checked) { c.beginPath(); c.arc(tam / 2, tam / 2, tam / 2, 0, Math.PI * 2); c.clip(); }
    c.drawImage(base, cx - lado / 2, cy - lado / 2, lado, lado, 0, 0, tam, tam);
    saida.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'personagem.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    }, 'image/png');
  }
  $('btn-baixar').addEventListener('click', exportar);

  $('btn-baixar-ajustes').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(ajustesSalvos, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'correcoes.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
  $('btn-carregar-ajustes').addEventListener('click', () => $('arq-ajustes').click());
  $('arq-ajustes').addEventListener('change', async (e) => {
    const arq = e.target.files[0];
    e.target.value = '';
    if (!arq) return;
    try { Object.assign(ajustesSalvos, JSON.parse(await arq.text())); gravarAjustes(); camadas.filter((c) => c !== camadaBase && !c.parteDe && !c.tocada).forEach(aplicarConfigNaCamada); avisar('Configurações carregadas.'); atualizarTudo(); } catch (erro) { avisar('Arquivo inválido.'); }
  });

  // ---------- topo ----------
  $('sel-fundo').addEventListener('change', (e) => { $('moldura').className = e.target.value; });
  $('btn-desfazer').addEventListener('click', desfazer);
  $('btn-refazer').addEventListener('click', refazer);
  $('btn-desfazer').innerHTML = icone('desfazer');
  $('btn-refazer').innerHTML = icone('refazer');
  $('btn-limpar').addEventListener('click', () => { marcar(); camadas = [camadaBase]; selecionada = null; atualizarTudo(); });

  $('rng-sombra').addEventListener('input', (e) => {
    marcar('sombra');
    sombra = parseFloat(e.target.value);
    $('txt-sombra').textContent = sombra + '%';
    pedirDesenho();
  });

  $('btn-aleatorio').addEventListener('click', () => {
    marcar();
    const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
    camadas = [camadaBase];
    selecionada = null;
    [['Rosto'], ['Cabelo'], ['Roupas', 'Parte inferior'], ['Roupas', 'Parte superior']].forEach((caminho) => {
      let no = arvore[modo].get(caminho[0]);
      if (!no) return;
      if (caminho[0] === 'Rosto') no = no.filhos.get(genero) || no;
      caminho.slice(1).forEach((p) => { no = no.filhos.get(p) || no; });
      let lista = itensDoNo(no);
      if (caminho[0] === 'Rosto' && modo === 'pe') lista = lista.filter(({ item }) => { const m = /^[A-Z](\d)$/.exec(item.nome); return !m || parseInt(m[1], 10) === tom; });
      if (!lista.length) return;
      const { item, g } = sorteia(lista);
      const nova = novaCamada(g, item);
      camadas.splice(posicaoDeEntrada(g.z), 0, nova);
      aplicarConfigNaCamada(nova);
      carregar(item);
      selecionada = nova;
    });
    atualizarTudo();
  });

  // cor de cada tom de pele: tirada das caras do catálogo
  async function medirTons() {
    const g = catalogo.grupos.find((x) => x.id === 'Caras/' + genero) || catalogo.grupos.find((x) => x.id.startsWith('Caras/'));
    if (!g) return;
    for (let d = 1; d <= 4; d++) {
      const item = g.itens.find((i) => new RegExp('^[A-Z]' + d + '$').test(i.nome));
      if (!item) continue;
      try {
        const img = await carregar(item);
        const c = document.createElement('canvas');
        c.width = c.height = 24;
        const x = c.getContext('2d');
        x.drawImage(img, 0, 0, 24, 24);
        const px = x.getImageData(0, 0, 24, 24).data;
        const cores = [];
        for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 230) cores.push([px[i], px[i + 1], px[i + 2]]);
        cores.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
        const faixa = cores.slice(Math.floor(cores.length * 0.45), Math.floor(cores.length * 0.9));
        if (faixa.length) {
          const m = [0, 1, 2].map((k) => Math.round(faixa.reduce((s, p) => s + p[k], 0) / faixa.length));
          tonsCor[d - 1] = 'rgb(' + m.join(',') + ')';
        }
      } catch (e) { /* fica a cor padrão */ }
    }
    corpoCache.clear();
    montarTons();
    pedirDesenho();
  }

  // ---------- início ----------
  async function iniciar() {
    lerAjustes();
    try {
      const r = await fetch('correcoes.json');
      if (r.ok) ajustesSalvos = { ...(await r.json()), ...ajustesSalvos };
    } catch (e) { /* não tem, tudo bem */ }
    gravarAjustes();

    try {
      const r = await fetch('catalogo.json');
      if (!r.ok) throw new Error('sem catálogo');
      catalogo = await r.json();
    } catch (e) {
      $('itens').innerHTML = '<small>Não achei o catalogo.json. Rode o preparar_assets.py e abra esta página por um servidor (python -m http.server).</small>';
      return;
    }
    $('moldura').className = 'escuro';
    montarArvore();
    genero = catalogo.bases.length ? catalogo.bases[0].genero : 'Feminino';
    camadaBase = {
      uid: 'base', grupo: { id: 'Moldes', caminho: ['Moldes'], z: 0 }, v: ['Moldes'], item: catalogo.bases[0],
      espaco: 'base', z: 0, visivel: true, manual: false, ajuste: novoAjuste(), apagados: [], cache: null,
      parteDe: null, regiao: null, auto: false, tocada: false,
    };
    camadas = [camadaBase];
    escolherBase(catalogo.bases[0], true);
    botoesHistorico();
    medirTons();
    if (modoTeste) {
      window.__m = {
        addGrupo(prefixo, indice = 0) {
          const g = catalogo.grupos.find((x) => x.id.startsWith(prefixo) && x.v);
          if (!g) return false;
          adicionar(g, g.itens[Math.min(indice, g.itens.length - 1)]);
          return g.id;
        },
        limpar() { marcar(); camadas = [camadaBase]; selecionada = null; atualizarTudo(); },
        modo: trocarModo,
        estado: () => ({ camadas: camadas.map((c) => c.item.nome + '|' + c.v[0]), passado: passado.length, futuro: futuro.length }),
        selecionar(i) { selecionada = camadas[i]; montarCamadas(); montarAjuste(); },
        camadas: () => camadas, desfazer, refazer, mover,
      };
    }
  }
  iniciar();
})();
