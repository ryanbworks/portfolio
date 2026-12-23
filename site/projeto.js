// Páginas dos projetos: simulações interativas e ampliação das imagens.
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* As páginas em inglês carregam textos-en.js antes deste arquivo. */
const t = texto => window.textos?.[texto] ?? texto;
const criar = (tag, classe, texto) => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = t(texto);
  return e;
};
const botao = (texto, acao, classe = 'acao') => {
  const b = criar('button', classe, texto);
  b.type = 'button'; b.addEventListener('click', acao);
  return b;
};

/* Cada execução cancela a anterior, para o clique rápido não embaralhar as etapas. */
function roteiro() {
  let vez = 0;
  return () => {
    const minha = ++vez;
    return ms => new Promise(ok => setTimeout(() => minha === vez && ok(), calmo ? Math.min(ms, 200) : ms));
  };
}

const palco = document.querySelector('.palco');
const passos = [...document.querySelectorAll('.fluxo .passos li')];
const etapa = criar('p', 'etapa');
const passo = n => passos.forEach((p, i) => {
  if (i === n - 1) etapa.textContent = `${t('Etapa')} ${n} ${t('de')} ${passos.length}: ${p.querySelector('h3').textContent}`;
  p.classList.toggle('ativo', i === n - 1);
  i === n - 1 ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current');
});

const demos = {
  constela() {
    const casos = [
      { nome: 'Um gosto', msg: 'Marina gosta de café', dados: [['Ação', 'guardar memória'], ['Pessoa', 'Marina'], ['Texto', 'gosta de café']],
        checagem: [[1, '“Marina” está na mensagem'], [1, 'Só existe uma Marina']], fim: 'Guardado no perfil da Marina.' },
      { nome: 'Duas Marinas', msg: 'Marina adora chá', dados: [['Ação', 'guardar memória'], ['Pessoa', 'Marina'], ['Texto', 'adora chá']],
        checagem: [[1, '“Marina” está na mensagem'], [0, 'Existem duas Marinas']], escolha: ['Marina Alves', 'Marina Costa'] },
      { nome: 'A IA inventa', msg: 'Bruno adotou um gato', dados: [['Ação', 'guardar memória'], ['Pessoa', 'Bruno'], ['Texto', 'adotou um gato'], ['Cidade', 'Olinda']],
        checagem: [[1, '“Bruno” está na mensagem'], [0, '“Olinda” não está: descartado']], corta: 3, fim: 'Guardado no perfil do Bruno, sem a cidade.' },
      { nome: 'Contradição', msg: 'Marina não gosta de café', dados: [['Ação', 'guardar memória'], ['Pessoa', 'Marina'], ['Texto', 'não gosta de café']],
        checagem: [[1, '“Marina” está na mensagem'], [0, 'Discorda de “gosta de café”']], revisao: true, fim: 'As duas versões foram para a revisão.' },
    ];
    const menu = criar('div', 'opcoes'), tela = criar('div', 'conversa'), nova = roteiro();
    tela.setAttribute('aria-live', 'polite');
    const por = (classe, titulo) => { const b = criar('div', 'bloco ' + classe); if (titulo) b.append(criar('strong', '', titulo)); tela.append(b); return b; };
    async function rodar(i) {
      const c = casos[i], espera = nova();
      [...menu.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      tela.replaceChildren(); passo(1);
      por('eu').append(t(c.msg));
      await espera(800);
      const m = por('modelo', 'O modelo sugere');
      const lista = c.dados.map(([k, v]) => { const l = criar('span', 'dado'); l.append(criar('i', '', k), t(v)); m.append(l); return l; });
      await espera(1400); passo(2);
      const s = por('servidor', 'O servidor confere');
      for (const [ok, item] of c.checagem) {
        await espera(650);
        s.append(criar('span', ok ? 'ok' : 'nao', item));
      }
      if (c.corta) lista[c.corta].classList.add('cortado');
      await espera(900);
      if (c.escolha) {
        const q = por('app', 'Qual Marina?');
        const linha = criar('div', 'escolha');
        c.escolha.forEach(n => linha.append(botao(n, () => { passo(3); q.replaceChildren(criar('strong', '', t('Guardado no perfil da {}.').replace('{}', n))); })));
        q.append(linha);
        return;
      }
      passo(c.revisao ? 4 : 3);
      por('app').append(criar('strong', '', c.fim));
    }
    casos.forEach((c, i) => menu.append(botao(c.nome, () => rodar(i), 'opcao')));
    palco.append(menu, tela);
    return () => rodar(0);
  },

  minicorp() {
    const nova = roteiro();
    const e = { existe: false, ativa: true, trocou: false, setor: 'RH', dentro: false, recusou: false, ocupado: false };
    const painel = criar('div', 'janela painel-ti'), win = criar('div', 'janela windows');
    painel.setAttribute('aria-live', 'polite'); win.setAttribute('aria-live', 'polite');
    palco.append(painel, win); palco.classList.add('duplo');

    async function entrar() {
      const espera = nova();
      e.ocupado = true; e.recusou = false; desenhar(); await espera(900);
      e.ocupado = false;
      if (!e.ativa) { e.recusou = true; passo(4); } else if (!e.trocou) passo(2); else { e.dentro = true; passo(3); }
      e.pedirSenha = e.ativa && !e.trocou;
      desenhar();
    }
    function desenhar() {
      painel.replaceChildren(criar('strong', 'titulo-janela', 'Painel da TI'));
      if (!e.existe) {
        painel.append(criar('p', '', 'Ana Souza começa hoje no RH.'), botao('Cadastrar Ana', () => { e.existe = true; passo(1); desenhar(); }));
      } else {
        const l = criar('div', 'pessoa');
        l.append(criar('b', '', 'Ana Souza'), criar('span', e.ativa ? 'selo' : 'selo off', e.ativa ? 'Ativa' : 'Desativada'));
        const setores = criar('div', 'opcoes');
        setores.setAttribute('role', 'group'); setores.setAttribute('aria-label', t('Setor da Ana'));
        ['RH', 'Financeiro', 'TI'].forEach(s => {
          const b = botao(s, () => { e.setor = s; e.dentro = false; e.recusou = false; desenhar(); }, 'opcao');
          b.setAttribute('aria-pressed', s === e.setor); setores.append(b);
        });
        painel.append(l, setores, botao(e.ativa ? 'Desativar conta' : 'Reativar conta', () => { e.ativa = !e.ativa; e.recusou = false; if (!e.ativa) passo(4); desenhar(); }));
      }
      win.replaceChildren(criar('strong', 'titulo-janela', 'Windows 11'));
      const b = criar('div', 'win-corpo'); win.append(b);
      if (!e.existe) b.append(criar('p', '', 'Aguardando a conta ser criada no painel.'));
      else if (e.ocupado) b.append(criar('span', 'avatar', 'AS'), criar('p', '', 'Entrando...'));
      else if (e.recusou) b.append(criar('span', 'avatar', 'AS'), criar('p', '', 'Sua conta foi desativada. Contate o administrador do sistema.'), botao('Tentar de novo', entrar));
      else if (e.dentro) {
        const u = criar('div', 'unidades');
        [['U:', 'Pasta pessoal', '2 GB'], ['S:', e.setor, 'Só este setor']].forEach(([a, n, d]) => { const x = criar('div'); x.append(criar('b', '', a), criar('span', '', n), criar('small', '', d)); u.append(x); });
        b.append(u);
        if (!e.ativa) b.append(criar('p', '', 'A sessão aberta continua. O próximo login será recusado.'));
        b.append(botao('Sair', () => { e.dentro = false; desenhar(); }));
      } else if (e.pedirSenha) b.append(criar('span', 'avatar', 'AS'), criar('p', '', 'Troque a senha temporária antes de entrar.'), botao('Trocar a senha', () => { e.trocou = true; e.pedirSenha = false; e.dentro = true; passo(3); desenhar(); }));
      else b.append(criar('span', 'avatar', 'AS'), criar('p', '', 'ana.souza'), botao('Entrar', entrar));
    }
    desenhar();
    return () => passo(1);
  },

  launcher() {
    const nova = roteiro(), vagas = criar('div', 'vagas');
    const [uso, copia, baixado] = ['Em uso', 'Cópia guardada', 'Baixado'].map(n => {
      const v = criar('div', 'vaga'); v.append(criar('span', '', n), criar('b')); vagas.append(v);
      return (texto, classe = '') => { v.className = 'vaga ' + (texto ? 'cheia ' : '') + classe; v.lastChild.textContent = texto || t('vazio'); };
    });
    const aviso = criar('p', 'aviso'), barra = criar('div', 'barra'), menu = criar('div', 'opcoes');
    aviso.setAttribute('aria-live', 'polite'); barra.append(criar('i'));
    const encher = (p, ms = 0) => { barra.firstChild.style.transition = calmo ? 'none' : `scale ${ms}ms linear`; barra.firstChild.style.scale = p + ' 1'; };
    async function rodar(falha) {
      const espera = nova();
      [...menu.children].forEach((b, i) => b.setAttribute('aria-pressed', !!i === falha));
      uso('2.0.1'); copia(''); baixado('2.0.2'); encher(0); passo(1);
      aviso.textContent = t('Conferindo a assinatura da versão nova...');
      await espera(1500); baixado('2.0.2', 'certo'); aviso.textContent = t('Assinatura válida.');
      await espera(1100); passo(2);
      copia('2.0.1'); uso('2.0.2'); baixado(''); aviso.textContent = t('Arquivo trocado. A versão antiga ficou guardada.');
      await espera(1500); passo(3);
      aviso.textContent = t('Esperando a versão nova abrir a janela. Limite: 30 segundos.');
      encher(falha ? 1 : .2, falha ? 3000 : 900);
      await espera(falha ? 3100 : 1200);
      if (!falha) { uso('2.0.2', 'certo'); copia(''); aviso.textContent = t('A versão nova abriu e confirmou. Atualização concluída.'); return; }
      uso('2.0.2', 'erro'); aviso.textContent = t('Nenhum sinal em 30 segundos.');
      await espera(1200); passo(4);
      uso('2.0.1', 'certo'); copia(''); encher(0); aviso.textContent = t('A versão 2.0.1 voltou e reabriu.');
    }
    menu.append(botao('Atualização normal', () => rodar(false), 'opcao'), botao('Versão com defeito', () => rodar(true), 'opcao'));
    palco.append(menu, vagas, barra, aviso);
    return () => rodar(true);
  },

  homelab() {
    const casos = [
      ['Celular para o Jellyfin', 'Meu celular', 'fora de casa, pelo Tailscale', 'Jellyfin', 'rede de mídia', 1, 'Liberado. O Tailscale coloca o celular entre os meus aparelhos.'],
      ['Jogos para o Zabbix', 'Pterodactyl', 'rede de jogos', 'Zabbix', 'rede de infra', 2, 'Liberado só na porta do monitoramento. O resto da rede de infra continua fechado.'],
      ['Jogos para a minha casa', 'Servidor de jogos', 'rede de jogos', 'Meu computador', 'rede de casa', 3, 'Bloqueado. O servidor de jogos não alcança a rede de casa.'],
      ['Dev para a internet', 'SearchJob', 'rede de dev', 'Internet', 'fora de casa', 4, 'Liberado. Não é uma rede interna, então pode sair.'],
    ];
    const novo = roteiro(), menu = criar('div', 'opcoes'), rota = criar('div', 'rota'), fala = criar('p', 'veredito');
    const ponto = classe => { const p = criar('div', 'ponto ' + classe); p.append(criar('span'), criar('small')); return p; };
    const encher = (p, a, b) => { p.children[0].textContent = t(a); p.children[1].textContent = t(b); };
    const inicio = ponto('inicio'), meio = ponto('meio'), fim = ponto('fim'), pacote = criar('i', 'pacote');
    encher(meio, 'Proxmox', 'firewall'); rota.append(inicio, meio, fim, pacote); fala.setAttribute('role', 'status');
    async function rodar(n) {
      const espera = novo(), [, de, deRede, para, paraRede, regra, fimDaHistoria] = casos[n];
      [...menu.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      rota.className = 'rota'; encher(inicio, de, deRede); encher(fim, para, paraRede);
      rota.dataset.onde = 'saida'; fala.textContent = t('A conexão chega ao firewall.'); passo(0);
      await espera(700); rota.dataset.onde = 'firewall';
      for (let r = 1; r <= regra; r++) {
        await espera(r === 1 ? 900 : 1100); passo(r);
        fala.textContent = r < regra ? `${t('Regra')} ${r}: ${t('não se aplica.')}` : `${t('Regra')} ${r}: ${t('é esta que decide.')}`;
      }
      await espera(1100);
      const passou = regra !== 3;
      rota.classList.add(passou ? 'passou' : 'barrou');
      if (passou) rota.dataset.onde = 'destino';
      fala.textContent = t(fimDaHistoria);
    }
    casos.forEach((c, i) => menu.append(botao(c[0], () => rodar(i), 'opcao')));
    palco.append(menu, rota, fala);
    encher(inicio, casos[2][1], casos[2][2]); encher(fim, casos[2][3], casos[2][4]);
    return () => rodar(2);
  },
};

if (palco) {
  const iniciar = demos[palco.dataset.demo]();
  palco.prepend(etapa);
  palco.append(criar('p', 'nota-demo', palco.dataset.nota || 'Simulação simplificada, com dados fictícios.'));
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); iniciar(); } }, { threshold: .35 }).observe(palco);
}

/* Toque em uma imagem para ampliar. No celular, dá para arrastar para os lados. */
const imagens = document.querySelectorAll('.caso-capa img, .par img, .corpo img');
if (imagens.length) {
  const janela = criar('dialog', 'ampliada'), area = criar('div', 'area'), foto = criar('img');
  area.append(foto); area.tabIndex = 0;
  janela.append(area, botao('Fechar', () => janela.close(), 'botao cheio'));
  janela.addEventListener('click', e => { if (e.target === janela || e.target === area) janela.close(); });
  document.body.append(janela);
  imagens.forEach(i => {
    const b = criar('button', 'ampliar'); b.type = 'button'; b.setAttribute('aria-label', t('Ampliar: ') + i.alt);
    i.replaceWith(b); b.append(i);
    b.addEventListener('click', () => {
      foto.src = i.src; foto.alt = i.alt; foto.width = i.naturalWidth; foto.height = i.naturalHeight;
      janela.classList.toggle('em-pe', i.naturalHeight > i.naturalWidth);
      janela.showModal(); area.scrollLeft = 0;
    });
  });
}
