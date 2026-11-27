/* ══════════════════════════════════════════════════════════════
   Camilla Paschoal · Portfólio
   1. Menu no celular        4. Cubo neon (sequência de frames)
   2. Link da seção atual    5. Janela dos carrosséis
   3. Seções empilhadas com fade
   (O site é só escuro, então não tem mais botão de tema.)
   O letreiro de sites é só CSS (veja "Letreiro" no style.css).
   ══════════════════════════════════════════════════════════════ */

const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Roda cada parte separada: se uma falhar, as outras continuam funcionando
const seguro = (nome, fn) => {
  try { fn(); } catch (erro) { console.error(`[portfólio] ${nome}:`, erro); }
};

/* ── 1. Menu no celular ──────────────────────────────────────── */
function iniciarMenu() {
  const botao = document.querySelector('.topo__abrir');
  const menu = document.getElementById('menu');

  const fechar = () => {
    menu.classList.remove('aberto');
    botao.setAttribute('aria-expanded', 'false');
    botao.textContent = 'Menu';
  };

  botao.addEventListener('click', () => {
    const abrir = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    botao.textContent = abrir ? 'Fechar' : 'Menu';
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
}

/* ── 2. Destaca no menu a seção que está na tela ─────────────── */
function iniciarSecaoAtual() {
  const links = [...document.querySelectorAll('.topo__menu a')];
  const secoes = links.map((a) => document.querySelector(a.getAttribute('href')));

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      const i = secoes.indexOf(entrada.target);
      if (i >= 0) links[i].setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' }); // conta como "atual" a seção no meio da janela

  secoes.forEach((s) => s && observador.observe(s));
}

/* ── 3. Seções empilhadas ────────────────────────────────────────
   O CSS (position: sticky) já faz cada tela ficar presa enquanto a próxima sobe.
   Aqui o GSAP só adiciona o fade: enquanto a seção nova cobre a anterior,
   o conteúdo da anterior encolhe um pouco e some.                         */
/* As seções presas (sticky) mudam de lugar conforme a rolagem. Se o GSAP medir
   com a página no meio (ao recarregar ou mudar o tamanho da janela), as medidas
   saem erradas: textos somem e o cubo aparece montado. Então, a cada medição,
   a página vai ao topo, mede e volta para onde estava, sem dar para perceber. */
let medindoDoTopo = false;
function medirDoTopo() {
  if (medindoDoTopo) return;
  medindoDoTopo = true;
  // O GSAP não mede sozinho ao mudar o tamanho da janela; quem mede é a função abaixo
  ScrollTrigger.config({ autoRefreshEvents: 'DOMContentLoaded,load' });
  const medir = () => {
    const posicao = window.scrollY;
    // 'instant' porque o CSS deixa a rolagem suave, e aqui ela precisa ser imediata
    window.scrollTo({ top: 0, behavior: 'instant' });
    ScrollTrigger.refresh();
    window.scrollTo({ top: posicao, behavior: 'instant' });
    ScrollTrigger.update();
  };
  // O navegador pode devolver a página ao ponto onde estava depois que tudo carregou
  const depoisDeCarregar = () => setTimeout(medir, 60);
  if (document.readyState === 'complete') depoisDeCarregar();
  else window.addEventListener('load', depoisDeCarregar, { once: true });
  window.addEventListener('pageshow', (e) => { if (e.persisted) depoisDeCarregar(); });
  let espera = 0;
  window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(medir, 200); });
}

function iniciarEmpilhamento() {
  if (movimentoReduzido || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  medirDoTopo();

  ScrollTrigger.matchMedia({
    // Mesma condição do CSS: só em telas grandes
    '(min-width: 901px) and (min-height: 700px)': () => {
      const secoes = [...document.querySelectorAll('main > section')];
      secoes.forEach((secao, i) => {
        const anterior = secoes[i - 1];
        if (!anterior || !anterior.classList.contains('tela')) return; // só telas presas precisam do fade
        const alvo = anterior.querySelector('.tela__conteudo');
        gsap.fromTo(alvo, { opacity: 1, scale: 1 }, {
          opacity: 0,
          scale: 0.96,
          ease: 'none',
          scrollTrigger: {
            trigger: secao,
            start: 'top 40%', // só quando a seção nova já cobriu mais da metade da tela
            end: 'top top',   // até ela cobrir a tela toda
            scrub: true,         // o fade acompanha a rolagem, nos dois sentidos
          },
        });
      });
    },
  });
}

/* A arte da tela inicial some conforme a página desce, e o cubo vai para o fundo.
   Conta só a rolagem (não depende do GSAP), então no topo tudo aparece sempre.
   Cada seção tem a sua intensidade de cubo: mais fraco onde há trabalhos para ver,
   mais forte no contato, onde ele termina montado.                              */
const CUBO_INICIO = 0.55; // tela inicial: o cubo grande e meio transparente sobre a arte
const CUBO_POR_SECAO = { sites: 0.06, carrosseis: 0.04, sobre: 0.16, servicos: 0.16, planos: 0.09, contato: 0.35 };

function iniciarArte() {
  const arte = document.querySelector('.inicio__arte');
  const cubo = document.querySelector('.cubo');
  if (!arte || movimentoReduzido) return;
  const telaGrande = window.matchMedia('(min-width: 901px)');
  const secoes = Object.keys(CUBO_POR_SECAO).map((id) => [document.getElementById(id), CUBO_POR_SECAO[id]]).filter(([el]) => el);
  const limitar = (v) => Math.min(Math.max(v, 0), 1);
  const contato = document.getElementById('contato');
  document.documentElement.classList.add('js-cubo');
  let pedido = 0;
  const atualizar = () => {
    pedido = 0;
    if (!telaGrande.matches) { arte.style.opacity = ''; if (cubo) cubo.style.opacity = ''; return; }
    const altura = window.innerHeight || 1;
    // A arte fica enquanto o cubo se monta e some quando a seção de sites começa a subir
    arte.style.opacity = String(1 - limitar((window.scrollY - altura * 1.2) / (altura * 0.6)));
    if (!cubo) return;
    // Enquanto cada seção sobe, o cubo passa aos poucos para a intensidade dela
    let intensidade = CUBO_INICIO;
    secoes.forEach(([secao, alvo]) => {
      const subiu = limitar((altura - secao.getBoundingClientRect().top) / altura);
      intensidade += (alvo - intensidade) * subiu;
    });
    cubo.style.opacity = intensidade.toFixed(3);
    // No contato, quando o cubo termina resolvido, aparece a frase embaixo dele
    if (contato) contato.classList.toggle('resolvido', contato.getBoundingClientRect().top <= altura * 0.02);
  };
  const agendar = () => { if (!pedido) pedido = requestAnimationFrame(atualizar); };
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  atualizar();
}

/* ── 4. Cubo neon: troca o quadro do canvas conforme a rolagem ──
   Os quadros vêm em folhas (6 por imagem, 3 colunas × 2 linhas): menos arquivos
   para baixar. No celular vem um quadro sim, um não, em tamanho menor.         */
function iniciarCubo() {
  const figura = document.querySelector('.cubo');
  const canvas = figura.querySelector('.cubo__canvas');
  if (movimentoReduzido || !window.gsap || !window.ScrollTrigger) return; // fica a imagem final, parada
  // Quem pediu ao navegador para economizar dados também fica com a imagem parada
  if (navigator.connection && navigator.connection.saveData) return;

  const TOTAL = 180;              // quadros da animação completa
  const celular = window.matchMedia('(max-width: 900px)').matches;
  const pasta = celular ? 'mobile' : 'desktop';
  const PASSO = celular ? 2 : 1;  // no celular, só os quadros pares
  const LADO = celular ? 640 : 1080;
  const POR_FOLHA = 6;
  const FOLHAS = Math.ceil(TOTAL / PASSO / POR_FOLHA);
  const ctx = canvas.getContext('2d');
  canvas.width = LADO; canvas.height = LADO;
  const folhas = new Array(FOLHAS);
  const estado = { frame: 0 };

  // Desenha o quadro pedido. Se a folha dele ainda não carregou, usa a carregada mais próxima
  const desenhar = () => {
    const alvo = Math.round(Math.round(estado.frame) / PASSO); // posição entre os quadros baixados
    const folhaAlvo = Math.floor(alvo / POR_FOLHA);
    for (let d = 0; d < FOLHAS; d++) {
      const f = folhas[folhaAlvo - d] ? folhaAlvo - d : folhas[folhaAlvo + d] ? folhaAlvo + d : -1;
      if (f < 0) continue;
      const k = f === folhaAlvo ? alvo % POR_FOLHA : (f < folhaAlvo ? POR_FOLHA - 1 : 0);
      ctx.clearRect(0, 0, LADO, LADO);
      ctx.drawImage(folhas[f], (k % 3) * LADO, Math.floor(k / 3) * LADO, LADO, LADO, 0, 0, LADO, LADO);
      return;
    }
  };

  const carregar = (i) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => { folhas[i] = img; resolve(); }); };
    img.onerror = resolve;
    img.src = `assets/cubo/${pasta}/${String(i + 1).padStart(2, '0')}.webp`;
  });

  // Primeiro a folha inicial (para aparecer logo), depois o resto aos poucos, de 3 em 3
  carregar(0).then(async () => {
    if (!folhas[0]) return; // sem a primeira folha fica a imagem final, parada
    figura.classList.add('ativo');
    desenhar();
    for (let i = 1; i < FOLHAS; i += 3) {
      await Promise.all(Array.from({ length: Math.min(3, FOLHAS - i) }, (_, k) => carregar(i + k)));
      desenhar();
    }
  });

  gsap.registerPlugin(ScrollTrigger);
  medirDoTopo();
  const anima = (de, ate, scrollTrigger) => gsap.fromTo(estado, { frame: de }, {
    frame: ate, ease: 'none', immediateRender: false, onUpdate: desenhar,
    scrollTrigger: { ...scrollTrigger, scrub: 0.4 }, // scrub: segue a rolagem, com leve suavização
  });
  const grande = window.matchMedia('(min-width: 901px) and (min-height: 700px)').matches;
  if (grande) {
    // No computador: o cubo se monta enquanto a tela inicial está presa (quadros 0 a 54).
    // Depois, cada seção que sobe faz um giro de camada: direita, cima e frente na ida
    // (sites, carrosséis, sobre) e o caminho de volta (serviços, planos, contato).
    // Ele só se mexe na troca de seção, fica parado durante a leitura e chega resolvido no contato.
    anima(0, 54, { trigger: '.tempo-cubo', start: 'top bottom', end: 'bottom bottom' });
    const giros = [['#sites', 54, 74], ['#carrosseis', 74, 94], ['#sobre', 94, 114],
      ['#servicos', 114, 134], ['#planos', 134, 154], ['#contato', 154, TOTAL - 1]];
    giros.forEach(([secao, de, ate]) => {
      if (document.querySelector(secao)) anima(de, ate, { trigger: secao, start: 'top bottom', end: 'top top' });
    });
  } else {
    // No celular: a animação toda roda enquanto o cubo passa pela tela
    anima(0, TOTAL - 1, { trigger: '.cubo', start: 'top 90%', end: 'bottom 10%' });
  }
}

/* ── 7. Atalho fixo do WhatsApp no celular ───────────────────
   Aparece depois da tela inicial e some no contato (onde o botão principal já está)
   e enquanto o menu está aberto.                                                  */
function iniciarWhatsFixo() {
  const atalho = document.querySelector('.whats-fixo');
  if (!atalho || !('IntersectionObserver' in window)) return;
  const vigiados = [document.querySelector('.inicio__texto .acoes'), document.getElementById('contato')].filter(Boolean);
  const visiveis = new Set();
  const menu = document.getElementById('menu');
  const atualizar = () => atalho.classList.toggle('escondido', visiveis.size > 0 || (menu && menu.classList.contains('aberto')));
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    atualizar();
  });
  vigiados.forEach((el) => observador.observe(el));
  if (menu) new MutationObserver(atualizar).observe(menu, { attributes: true, attributeFilter: ['class'] });
  atualizar();
}

/* ── 6. Estudos de caso: cada botão abre a sua janela ──────── */
function iniciarCasos() {
  document.querySelectorAll('.caso-abrir').forEach((botao) => {
    const janela = document.getElementById(botao.dataset.caso);
    if (!janela) return;
    botao.addEventListener('click', () => janela.showModal());
    janela.querySelector('.visor__fechar').addEventListener('click', () => janela.close());
    // Clicar fora da janela (no fundo escuro) também fecha
    janela.addEventListener('click', (e) => {
      const r = janela.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) janela.close();
    });
    janela.addEventListener('close', () => botao.focus());
  });
}

/* ── 5. Janela dos carrosséis ────────────────────────────────── */
function iniciarVisor() {
  const visor = document.querySelector('.visor:not(.caso)');
  const titulo = visor.querySelector('.visor__titulo');
  const imagem = visor.querySelector('.visor__img');
  const contador = visor.querySelector('.visor__contador');
  let slides = [];
  let atual = 0;
  let origem = null;

  const mostrar = (i) => {
    atual = (i + slides.length) % slides.length; // do último volta para o primeiro
    const [src, alt] = slides[atual];
    imagem.src = src;
    imagem.alt = alt;
    contador.textContent = `${atual + 1} de ${slides.length}`;
  };

  document.querySelectorAll('.capa').forEach((capa) => {
    capa.addEventListener('click', () => {
      slides = JSON.parse(capa.dataset.slides);
      titulo.textContent = capa.dataset.titulo;
      origem = capa;
      mostrar(0);
      visor.showModal();
    });
  });

  visor.querySelectorAll('.visor__nav').forEach((b) => {
    b.addEventListener('click', () => mostrar(atual + Number(b.dataset.dir)));
  });
  visor.querySelector('.visor__fechar').addEventListener('click', () => visor.close());
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
  });
  // Clicar fora da imagem (no fundo escuro) também fecha
  visor.addEventListener('click', (e) => {
    const r = visor.getBoundingClientRect();
    const fora = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (fora) visor.close();
  });
  // Ao fechar, o foco volta para a capa que abriu a janela
  visor.addEventListener('close', () => origem && origem.focus());
}

seguro('menu', iniciarMenu);
seguro('seção atual', iniciarSecaoAtual);
seguro('arte', iniciarArte);
seguro('empilhamento', iniciarEmpilhamento);
seguro('cubo', iniciarCubo);
seguro('visor', iniciarVisor);
seguro('casos', iniciarCasos);
seguro('whatsapp fixo', iniciarWhatsFixo);

