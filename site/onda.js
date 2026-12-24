// Movimento do portfólio, sem bibliotecas.
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const limitar = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const mistura = (a, b, t) => a + (b - a) * t;

/* A onda: um feixe de linhas. "ruido" vai de 0 (calma) a 1 (algo deu errado). */
const CALMA = [[255, 179, 107], [255, 122, 160], [178, 124, 255], [110, 130, 255], [96, 220, 245]];
const ERRO = [255, 78, 58];

function corDaLinha(k, ruido) {
  const p = k * (CALMA.length - 1), i = Math.min(CALMA.length - 2, p | 0);
  const c = CALMA[i].map((v, n) => mistura(mistura(v, CALMA[i + 1][n], p - i), ERRO[n], ruido * .85));
  return `rgb(${c.map(Math.round)})`;
}

function criarOnda(tela) {
  const ctx = tela.getContext('2d');
  const naAbertura = tela.dataset.abertura !== undefined;
  let centro = +(tela.dataset.centro || .5), altura = +(tela.dataset.altura || 1);
  const controle = document.getElementById(tela.dataset.controle || '');
  let w = 0, h = 0, visivel = true, quadro = 0;
  let ruido = naAbertura && !parado ? 1 : 0, agito = 0;
  const area = tela.parentElement;
  const home = area.classList.contains('inicio');
  const inicio = performance.now(), mouse = { x: 0, y: 0, f: 0, alvo: 0 };

  function medir() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    w = tela.clientWidth; h = tela.clientHeight;
    // no celular a onda cabe entre os textos
    if (naAbertura) [centro, altura] = w < 700 ? [.56, .5] : [.6, 1];
    // na inicial ela ocupa o espaço entre a apresentação e a frase
    if (home) {
      const de = area.querySelector('.apresentacao'), ate = area.querySelector('.dito').offsetTop, vao = ate - de.offsetTop - de.offsetHeight;
      centro = (ate - vao / 2) / h;
      altura = limitar(vao * 2 / h, .3, w < 700 ? .48 : .85);
    }
    if (area.id === 'contato') [centro, altura] = w < 700 ? [.46, .6] : [.62, 1.2];
    tela.width = w * d; tela.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (parado) desenhar(4000);
  }

  function desenhar(agora) {
    const t = agora / 1000, n = w < 700 ? 34 : 60, passo = Math.max(6, w / 170);
    // Na abertura o ruído dura a primeira frase e some quando a segunda aparece.
    const idade = (agora - inicio) / 1000;
    const alvo = controle ? controle.value / 100 : naAbertura && idade < (home ? 2 : 1.1) && !parado ? 1 : 0;
    ruido = parado ? alvo : ruido + (alvo - ruido) * .035;
    agito *= .96;
    mouse.f += (mouse.alvo - mouse.f) * .06;
    const r = limitar(ruido + agito);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1.15;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      ctx.strokeStyle = corDaLinha(k, r);
      ctx.globalAlpha = .28 + .5 * Math.sin(Math.PI * k);
      ctx.beginPath();
      for (let x = -passo; x <= w + passo; x += passo) {
        const u = x / w, abre = .22 + .78 * Math.sin(u * 2.7 + t * .22 + .3) ** 2;
        let y = h * centro + (k - .5) * h * .3 * altura * abre;
        y += h * .075 * altura * (Math.sin(u * 5.2 + t * .55 + k * 1.7) + .55 * Math.sin(u * 9.3 - t * .4 + k * 2.6));
        y += r * h * .11 * altura * Math.sin(Math.PI * limitar(u)) * Math.sin(u * 74 + k * 8 + t * 6) * Math.sin(u * 21 - t * 2.4 + k * 3);
        const g = Math.exp(-(((x - mouse.x) / 170) ** 2)) * mouse.f;
        y += (y - mouse.y) * g * .55;
        x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function ciclo(agora) {
    quadro = 0;
    desenhar(agora);
    if (visivel && !document.hidden) quadro = requestAnimationFrame(ciclo);
  }
  const ligar = () => { if (!parado && !quadro && visivel && !document.hidden) quadro = requestAnimationFrame(ciclo); };

  let ultimo = 0;
  area.addEventListener('pointermove', e => {
    const b = tela.getBoundingClientRect(), x = e.clientX - b.left;
    agito = Math.min(.3, agito + Math.abs(x - ultimo) / 9000);
    ultimo = mouse.x = x; mouse.y = e.clientY - b.top; mouse.alvo = 1;
  });
  // No toque, a onda reage como se alguém batesse na linha.
  area.addEventListener('pointerdown', e => {
    const b = tela.getBoundingClientRect();
    ultimo = mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.alvo = 1; agito = .75;
  });
  for (const fim of ['pointerleave', 'pointerup', 'pointercancel']) area.addEventListener(fim, e => { if (fim !== 'pointerup' || e.pointerType === 'touch') mouse.alvo = 0; });
  controle?.addEventListener('input', () => parado && desenhar(4000));
  const tamanho = new ResizeObserver(medir); tamanho.observe(tela);
  if (home) document.fonts.ready.then(medir);
  const vista = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }); vista.observe(tela);
  document.addEventListener('visibilitychange', ligar);
}
document.querySelectorAll('canvas.onda').forEach(criarOnda);

/* Divide um texto em palavras, mantendo os espaços para leitores de tela. */
function separar(el, inicio = 0) {
  const palavras = el.textContent.trim().split(/\s+/);
  el.replaceChildren(...palavras.flatMap((p, i) => {
    const s = document.createElement('span');
    s.className = 'palavra'; s.textContent = p; s.style.setProperty('--i', inicio + i);
    return i ? [' ', s] : [s];
  }));
  return palavras.length;
}
document.querySelectorAll('.frase').forEach((f, i) => separar(f, i * 21));

if (!parado) {
  /* Rolagem */
  const topo = document.querySelector('.topo'), paineis = [...document.querySelectorAll('.painel')];
  const fala = document.querySelector('.fala'), capa = document.querySelector('.caso-capa');
  if (fala) { separar(fala); fala.querySelectorAll('.palavra').forEach(p => p.style.animation = 'none'); }
  const falas = fala ? [...fala.children] : [];
  let antes = scrollY, pedido = 0;
  function rolar() {
    pedido = 0;
    const vh = innerHeight, y = scrollY;
    topo.classList.toggle('oculto', y > antes && y > 30); topo.classList.toggle('solta', y > 30); antes = y;
    if (capa) capa.style.setProperty('--e', limitar(1.15 - capa.getBoundingClientRect().top / vh * .9).toFixed(3));
    const tops = paineis.map(p => p.getBoundingClientRect().top);
    paineis.forEach((p, i) => {
      p.style.setProperty('--e', (1 - (1 - limitar((vh - tops[i]) / (vh * .85))) ** 2).toFixed(3));
      p.style.setProperty('--s', i < tops.length - 1 ? limitar(1 - tops[i + 1] / vh).toFixed(3) : 0);
    });
    if (fala) {
      const b = fala.getBoundingClientRect(), p = limitar((vh * .85 - b.top) / (b.height + vh * .3)) * (falas.length + 6);
      falas.forEach((s, i) => s.style.opacity = limitar((p - i) / 6, .22).toFixed(2));
    }
  }
  const agendar = () => pedido ||= requestAnimationFrame(rolar);
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar);
  rolar();

  /* Elementos que chegam com a rolagem */
  const chegada = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('chegou'); e.target.classList.remove('espera');
    chegada.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.outros a, .linguagens li, .grade > div, .uso div, .solto > h2, .secao h2, .corpo > :not(.passos), .passos li, .par figure, .demo').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.style.setProperty('--d', Math.min([...el.parentElement.children].indexOf(el), 4) * 60 + 'ms');
    el.classList.add('espera'); chegada.observe(el);
  });

  /* Telas inclinam e botões puxam na direção do mouse */
  if (matchMedia('(hover: hover)').matches) {
    paineis.forEach(p => p.addEventListener('pointermove', e => {
      p.style.setProperty('--tx', (e.clientX / innerWidth * 2 - 1).toFixed(3));
      p.style.setProperty('--ty', (e.clientY / innerHeight * 2 - 1).toFixed(3));
    }));
    document.querySelectorAll('.botao').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', (e.clientX - r.left - r.width / 2) * .18 + 'px');
        b.style.setProperty('--my', (e.clientY - r.top - r.height / 2) * .28 + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }
}

/* Ao abrir um projeto, a tela avança e o texto sai. A página seguinte entra com a mesma cor de fundo. */
document.querySelectorAll('.painel > a, .proximo').forEach(a => a.addEventListener('click', e => {
  if (parado || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  a.classList.add('saindo');
  setTimeout(() => location.href = a.href, 430);
}));
addEventListener('pageshow', () => document.querySelectorAll('.saindo').forEach(a => a.classList.remove('saindo')));
