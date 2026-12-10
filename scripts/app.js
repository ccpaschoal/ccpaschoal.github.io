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
      // Seção comprida (carrosséis, planos): fica presa pelo pé, quando o fim dela chega embaixo da tela,
      // e a seção seguinte sobe por cima dela igual às outras
      const compridas = secoes.filter((secao) => secao.classList.contains('secao'));
      const prender = () => compridas.forEach((secao) => {
        secao.style.setProperty('--secao-topo', `${Math.min(0, window.innerHeight - secao.offsetHeight)}px`);
      });
      prender();
      // Só recalcula o ponto onde ela prende (não mexe nas medidas do GSAP, que são feitas do topo da página)
      const vigia = new ResizeObserver(prender);
      compridas.forEach((secao) => vigia.observe(secao));
      window.addEventListener('resize', prender);

      // Links do menu: com as seções presas, o navegador não acha a posição certa ao voltar para cima.
      // Aqui a posição é contada pela altura de tudo que vem antes da seção no HTML.
      const posicaoNatural = (alvo) => {
        let y = alvo.parentElement.getBoundingClientRect().top + window.scrollY;
        for (let el = alvo.parentElement.firstElementChild; el && el !== alvo; el = el.nextElementSibling) {
          if (getComputedStyle(el).position !== 'fixed') y += el.offsetHeight; // o cubo fixo não ocupa espaço
        }
        return y;
      };
      const irPara = (e) => {
        const link = e.target.closest('a[href^="#"]');
        const alvo = link && document.querySelector(link.getAttribute('href'));
        if (!alvo || alvo.parentElement?.tagName !== 'MAIN') return;
        e.preventDefault();
        window.scrollTo({ top: alvo.id === 'inicio' ? 0 : posicaoNatural(alvo), behavior: 'smooth' });
        history.pushState(null, '', link.getAttribute('href'));
      };
      document.addEventListener('click', irPara);
      secoes.forEach((secao, i) => {
        const anterior = secoes[i - 1];
        if (!anterior) return;
        // Tela presa: some o conteúdo dela. Seção comprida (carrosséis, planos): some o que sobrou dela na tela
        const presa = anterior.classList.contains('tela');
        const alvo = presa ? anterior.querySelector('.tela__conteudo') : [...anterior.children];
        gsap.fromTo(alvo, { opacity: 1, scale: 1 }, {
          opacity: 0,
          scale: presa ? 0.96 : 1,
          ease: 'none',
          scrollTrigger: {
            trigger: secao,
            start: 'top 80%', // o texto da seção anterior some cedo...
            end: 'top 45%',   // ...antes de o texto da seção nova começar a surgir
            scrub: true,         // o fade acompanha a rolagem, nos dois sentidos
          },
        });
      });
      // Ao sair do modo de telas presas (janela pequena), desfaz tudo isso
      return () => {
        document.removeEventListener('click', irPara);
        window.removeEventListener('resize', prender);
        vigia.disconnect();
        compridas.forEach((secao) => secao.style.removeProperty('--secao-topo'));
      };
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
    // Na tela inicial o cubo (ainda em pedaços) começa invisível e surge nos primeiros passos da rolagem
    const surgir = limitar(window.scrollY / (altura * 0.2));
    cubo.style.opacity = (intensidade * surgir).toFixed(3);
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
  // O cubo fica fixo no fundo sempre que a tela é larga (mesmo baixa), então gira por seção
  const grande = window.matchMedia('(min-width: 901px)').matches;
  if (grande) {
    // No computador: o cubo se monta enquanto a tela inicial está presa (quadros 0 a 54).
    // Depois, cada seção que sobe faz um giro de camada: direita, cima e frente na ida
    // (sites, carrosséis, sobre) e o caminho de volta (serviços, planos, contato).
    // Ele só se mexe na troca de seção, fica parado durante a leitura e chega resolvido no contato.
    // Em tela baixa as seções não ficam presas: o cubo se monta enquanto a tela inicial sobe
    const presas = window.matchMedia('(min-height: 700px)').matches;
    anima(0, 54, presas ? { trigger: '.tempo-cubo', start: 'top bottom', end: 'bottom bottom' }
      : { trigger: '#inicio', start: 'top top', end: 'bottom 60%' });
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
  // Ao fechar, o foco volta para a capa que abriu a janela (sem rolar o letreiro para o lado)
  visor.addEventListener('close', () => {
    if (origem && !origem.closest('[aria-hidden="true"]')) origem.focus({ preventScroll: true });
  });
}

/* Clona a lista de itens do letreiro que só tem uma cópia, escondida de leitores de tela e do Tab */
function iniciarLetreiro() {
  document.querySelectorAll('.letreiro__trilho').forEach((trilho) => {
    if (trilho.children.length > 1) return;
    const original = trilho.firstElementChild;
    if (!original) return;
    const copia = original.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    copia.querySelectorAll('a, button').forEach((el) => el.setAttribute('tabindex', '-1'));
    trilho.append(copia);
  });
}

/* O texto de cada seção surge aos poucos, junto com a rolagem: rótulo, título, apoio, cartões,
   um depois do outro (e volta a sumir se a pessoa rolar para cima). */
const REVELAR = '.polaroid, .rotulo:not(.contato__fecho), .titulo:not(.letras), .display:not(.letras), .tela__conteudo > .botao, .rodape, .cabecalho__apoio, .casos, .letreiro, .capas > li, '
  + '.sobre__texto > p, .principios > li, .servico, .planos__tabela caption, .planos__tabela tbody tr, .planos__notas > *, '
  + '.acoes, .contato__apoio, .contato__links, .tela__conteudo > p';
function blocosDaSecao(secao) {
  const candidatos = [...secao.querySelectorAll(REVELAR)];
  // Só os blocos de fora: um cartão inteiro surge junto, sem animar cada texto dentro dele
  return candidatos.filter((el) => !candidatos.some((outro) => outro !== el && outro.contains(el)));
}
function iniciarRevelar() {
  if (movimentoReduzido || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const secoes = [...document.querySelectorAll('main > section:not(#inicio)')];
  // Cada tipo de coisa entra de um jeito: rótulo desliza da esquerda (como quem escreve), imagens crescem
  // de leve, botões só acendem, e o resto sobe um pouco
  const IMAGENS = '.capas > li, .letreiro, .polaroid';
  const BOTOES = '.acoes, .tela__conteudo > .botao';
  const de = (el) => {
    if (el.matches('.rotulo')) return { opacity: 0, x: -14 };
    if (el.matches(IMAGENS)) return { opacity: 0, scale: 0.94 };
    if (el.matches(BOTOES)) return { opacity: 0 };
    return { opacity: 0, y: 24 };
  };
  const surgir = () => ({ opacity: 1, x: 0, y: 0, scale: 1, ease: 'none' });
  // Itens lado a lado (capas, cartões) entram da esquerda para a direita, não todos juntos
  const coluna = (el) => {
    let n = 0;
    for (let irmao = el.previousElementSibling; irmao; irmao = irmao.previousElementSibling) {
      if (Math.abs(irmao.offsetTop - el.offsetTop) < 4) n += 1; else break;
    }
    return Math.min(n, 5);
  };
  ScrollTrigger.matchMedia({
    // Computador: a tela presa sobe e, enquanto cobre a anterior, o texto dela vai surgindo
    '(min-width: 901px) and (min-height: 700px)': () => {
      secoes.forEach((secao) => {
        const blocos = blocosDaSecao(secao);
        if (secao.classList.contains('tela')) {
          const linha = gsap.timeline({ scrollTrigger: { trigger: secao, start: 'top 45%', end: 'top top', scrub: true } });
          blocos.forEach((el, i) => linha.fromTo(el, de(el), { ...surgir(), duration: 1 }, i * 0.5));
        } else {
          blocos.forEach((el) => {
            const atraso = coluna(el) * 4; // cada coluna começa um pouco depois
            gsap.fromTo(el, de(el), {
              ...surgir(), scrollTrigger: { trigger: el, start: `top ${95 - atraso}%`, end: `top ${70 - atraso}%`, scrub: true },
            });
          });
        }
      });
    },
    // Celular e telas baixas: cada bloco surge quando sobe pela parte de baixo da tela
    '(max-width: 900px), (max-height: 699px)': () => {
      secoes.forEach((secao) => blocosDaSecao(secao).forEach((el) => gsap.fromTo(el, de(el), {
        ...surgir(), scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 72%', scrub: true },
      })));
    },
  });
}

/* Algumas frases curtas aparecem como se estivessem sendo digitadas na hora:
   "Content designer" quando a página abre e "Conteúdo no lugar certo" quando o cubo termina resolvido.
   O texto inteiro fica guardado para leitores de tela; só a cópia visível é digitada. */
function iniciarDigitar() {
  if (movimentoReduzido) return;
  const POR_LETRA = 60; // milissegundos
  document.querySelectorAll('[data-digitar]').forEach((el) => {
    const texto = el.textContent.trim();
    el.textContent = '';
    const leitor = document.createElement('span');
    leitor.className = 'visualmente-oculto';
    leitor.textContent = texto;
    const tela = document.createElement('span');
    tela.className = 'digitando';
    tela.setAttribute('aria-hidden', 'true');
    el.append(leitor, tela);
    let tempo = 0;
    const digitar = () => {
      clearTimeout(tempo);
      tela.classList.remove('pronto');
      let i = 0;
      const passo = () => {
        tela.textContent = texto.slice(0, i);
        if (i++ < texto.length) tempo = setTimeout(passo, POR_LETRA);
        else tempo = setTimeout(() => tela.classList.add('pronto'), 1600); // o cursor pisca um pouco e some
      };
      passo();
    };
    const apagar = () => { clearTimeout(tempo); tela.textContent = ''; tela.classList.remove('pronto'); };
    if (el.dataset.digitar === 'ao-abrir') {
      setTimeout(digitar, 500);
    } else {
      // Digita quando o contato ganha a classe .resolvido; se a pessoa voltar, apaga e digita de novo depois
      const secao = el.closest('section');
      let resolvido = false;
      const ver = () => {
        const agora = secao.classList.contains('resolvido');
        if (agora && !resolvido) digitar();
        if (!agora && resolvido) apagar();
        resolvido = agora;
      };
      new MutationObserver(ver).observe(secao, { attributes: true, attributeFilter: ['class'] });
      // Sem o cubo (celular, tela baixa) a classe não aparece: aí digita quando a frase entra na tela
      const comCubo = window.matchMedia('(min-width: 901px) and (min-height: 700px)');
      new IntersectionObserver((entradas) => {
        if (entradas[0].isIntersecting && !comCubo.matches && !tela.textContent) digitar();
      }, { threshold: 1 }).observe(el);
      ver();
    }
  });
}

/* Títulos que se escrevem letra por letra, como no site da Vanessa: cada letra sobe e acende
   um pouco depois da anterior, e a palavra destacada ganha um sublinhado que se desenha no fim.
   Surgem quando entram na tela e voltam a se esconder se a pessoa rolar para cima, para repetir na volta.
   O texto inteiro fica guardado para leitores de tela; as letras soltas ficam escondidas deles. */
function iniciarLetras() {
  if (movimentoReduzido || !('IntersectionObserver' in window)) return;
  const titulos = [...document.querySelectorAll('.letras')];
  titulos.forEach((el) => {
    let c = 0;
    const leitor = document.createElement('span');
    leitor.className = 'visualmente-oculto';
    leitor.textContent = el.textContent.replace(/\s+/g, ' ').trim();
    const quebrar = (no) => {
      [...no.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE) {
          const pedacos = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((parte) => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { pedacos.append(' '); return; }
            const palavra = document.createElement('span');
            palavra.className = 'letras__palavra';
            palavra.setAttribute('aria-hidden', 'true');
            [...parte].forEach((letra) => {
              const s = document.createElement('span');
              s.className = 'letras__letra';
              s.textContent = letra;
              s.style.setProperty('--c', c++);
              palavra.append(s);
            });
            pedacos.append(palavra);
          });
          n.replaceWith(pedacos);
        } else if (n.nodeType === Node.ELEMENT_NODE) {
          n.setAttribute('aria-hidden', 'true');
          quebrar(n);
        }
      });
    };
    quebrar(el);
    el.prepend(leitor);
    el.style.setProperty('--letras', c);
    el.classList.add('letras--pronto');
  });
  const olho = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('letras--visto');
    // Só esconde de novo quando o título volta para baixo da tela (a pessoa rolou para cima)
    else if (e.boundingClientRect.top > window.innerHeight * 0.5) e.target.classList.remove('letras--visto');
  }), { rootMargin: '0px 0px -12% 0px' });
  titulos.forEach((el) => olho.observe(el));
}

seguro('letras', iniciarLetras);
seguro('digitar', iniciarDigitar);

seguro('revelar', iniciarRevelar);
seguro('menu', iniciarMenu);
seguro('seção atual', iniciarSecaoAtual);
seguro('arte', iniciarArte);
seguro('empilhamento', iniciarEmpilhamento);
seguro('cubo', iniciarCubo);
seguro('letreiro', iniciarLetreiro);
seguro('visor', iniciarVisor);
seguro('casos', iniciarCasos);
seguro('whatsapp fixo', iniciarWhatsFixo);

