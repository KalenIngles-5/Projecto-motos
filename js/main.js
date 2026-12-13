 /* =========================================================
   HID Clothes · Interactividade
   Sem dependências. Cada módulo é isolado para que um erro
   numa parte não afecte as restantes.
   ========================================================= */

/* ---------- Configuração ---------- */

// TROCAR pelo número real da HID Clothes (formato internacional, sem + nem espaços).
const WHATSAPP = '244000000000';
const SLIDE_MS = 6500;
const BAG_KEY = 'hid-pedido';

// Preços em kwanzas (Kz). Substituir pelos valores reais.
const PRODUTOS = [
  { id: 'sap-1', nome: 'Sapato Oxford em Couro', cat: 'sapatos', preco: 85000, badge: 'Limitado', hot: true,
    desc: 'Couro liso com sola fina. Para o escritório e para os eventos.', detalhe: 'Forro em tecido respirável, palmilha removível.', tamanhos: ['39', '40', '41', '42', '43', '44', '45'], img: 'img/sap-1.jpg' },
  { id: 'sap-2', nome: 'Mocassim Premium', cat: 'sapatos', preco: 88000, badge: 'Novo',
    desc: 'Camurça macia com sola de borracha clara, sem cordões.', detalhe: 'Peso leve e confortável para o dia todo.', tamanhos: ['39', '40', '41', '42', '43', '44', '45'], img: 'img/sap-2.jpg' },
  { id: 'sap-3', nome: 'Ténis Camurça Bege', cat: 'sapatos', preco: 68000, badge: '',
    desc: 'Ténis casual em camurça bege, fácil de combinar com tudo.', detalhe: 'Sola em borracha com bom grip.', tamanhos: ['39', '40', '41', '42', '43', '44'], img: 'img/sap-3.jpg' },
  { id: 'sap-4', nome: 'Ténis Clássico Branco', cat: 'sapatos', preco: 40000, badge: '',
    desc: 'Modelo leve e versátil para o dia a dia.', detalhe: 'Fecho por atacadores, sola de borracha.', tamanhos: ['39', '40', '41', '42', '43', '44', '45'], img: 'img/sap-4.jpg' },
  { id: 'oc-1', nome: 'Óculos Redondos Âmbar', cat: 'oculos', preco: 16000, badge: 'Mais pedido', hot: true,
    desc: 'Armação translúcida em tom âmbar com lentes escuras.', detalhe: 'Proteção UV. Inclui estojo.', tamanhos: ['Único'], img: 'img/oc-1.jpg' },
  { id: 'oc-2', nome: 'Óculos Desportivos Wrap', cat: 'oculos', preco: 16000, badge: 'Limitado',
    desc: 'Armação envolvente, ideal para desporto e para a cidade.', detalhe: 'Lentes escuras com proteção UV.', tamanhos: ['Único'], img: 'img/oc-2.jpg' },
  { id: 'cam-1', nome: 'Camisa Azul Gola Mao', cat: 'camisas', preco: 25000, badge: 'Novo',
    desc: 'Algodão leve, corte regular e gola mao. Fica bem sem gravata.', detalhe: 'Botões no mesmo tom, lavagem fácil.', tamanhos: ['S', 'M', 'L', 'XL', 'XXL'], img: 'img/cam-1.jpg' },
  { id: 'cam-2', nome: 'Camisa Slim Preta', cat: 'camisas', preco: 25000, badge: '',
    desc: 'Corte slim em tecido com toque suave e aspecto elegante.', detalhe: 'Ideal para eventos e noites.', tamanhos: ['S', 'M', 'L', 'XL'], img: 'img/cam-2.jpg' },
  { id: 'cam-3', nome: 'Camisa Riscas Clássica', cat: 'camisas', preco: 27000, badge: 'Limitado',
    desc: 'Riscas finas num tecido macio, para o escritório.', detalhe: 'Corte regular, punhos com botão.', tamanhos: ['S', 'M', 'L', 'XL', 'XXL'], img: 'img/cam-3.jpg' }
];

const CAT_NOME = { sapatos: 'Sapatos', oculos: 'Óculos', camisas: 'Camisas' };

/* ---------- Utilitários ---------- */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 85000 -> "85.000 Kz"
function kz(valor) {
  return String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' Kz';
}

function produtoPorId(id) {
  return PRODUTOS.find((p) => p.id === id);
}

function mostrarToast(msg) {
  const t = $('[data-toast]');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(mostrarToast._t);
  mostrarToast._t = setTimeout(() => t.classList.remove('is-on'), 2200);
}

function imagemComFallback(src, alt, classe = '') {
  // Se a imagem não existir, fica o fundo com a inicial da marca.
  return `<img class="${classe}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="this.remove()">`;
}

/* ---------- 1. Cabeçalho, menu e secção activa ---------- */

function initCabecalho() {
  const header = $('.site-header');
  const nav = $('#nav');
  const burger = $('[data-burger]');
  let ultimoY = window.scrollY;
  let ticking = false;

  function aoRolar() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    const descer = y > ultimoY && y > 420;
    header.classList.toggle('is-hidden', descer && !nav.classList.contains('is-open'));
    ultimoY = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(aoRolar); ticking = true; }
  }, { passive: true });

  function fechar() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }

  burger.addEventListener('click', () => {
    const abrir = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', abrir);
    burger.setAttribute('aria-expanded', String(abrir));
    header.classList.remove('is-hidden');
  });

  nav.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });

  // Destacar o link da secção visível
  const links = $$('.nav a');
  const secoes = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach((s) => io.observe(s));
}

/* ---------- 2. Carrossel do hero (slides, letras e separadores) ---------- */

function dividirEmLetras(el) {
  // Cada letra fica num <span> com um índice, para animar uma a uma.
  const texto = el.textContent.trim();
  el.setAttribute('aria-label', texto);
  el.textContent = '';
  let i = 0;
  for (const ch of texto) {
    const s = document.createElement('span');
    if (ch === ' ') {
      s.className = 'sp';
      s.innerHTML = '&nbsp;';
    } else {
      s.className = 'ch';
      s.style.setProperty('--i', i);
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch;
      i++;
    }
    el.appendChild(s);
  }
}

function initHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const slides = $$('[data-slide]', hero);
  const tabs = $$('.hero-tab', hero);
  const prev = $('[data-prev]', hero);
  const next = $('[data-next]', hero);
  let atual = 0;
  let timer = null;
  let pausas = new Set(); // 'hover', 'foco', 'oculto'

  $$('[data-split]', hero).forEach(dividirEmLetras);
  hero.style.setProperty('--dur', SLIDE_MS + 'ms');

  function mostrar(i, reiniciarTempo = true) {
    atual = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === atual;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', String(!on));
    });
    tabs.forEach((t, k) => {
      const on = k === atual;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.classList.remove('is-paused');
      // Reinicia a barra de progresso do separador activo
      const fill = $('.tab-fill', t);
      fill.style.animation = 'none';
      void fill.offsetWidth;
      fill.style.animation = '';
    });
    if (reiniciarTempo) agendar();
    if (pausas.size) tabs[atual].classList.add('is-paused');
  }

  function agendar() {
    clearTimeout(timer);
    if (pausas.size) return;
    timer = setTimeout(() => mostrar(atual + 1), SLIDE_MS);
  }

  function pausar(motivo) {
    pausas.add(motivo);
    clearTimeout(timer);
    tabs.forEach((t) => t.classList.toggle('is-paused', t.classList.contains('is-active')));
  }

  function retomar(motivo) {
    pausas.delete(motivo);
    if (pausas.size) return;
    tabs.forEach((t) => t.classList.remove('is-paused'));
    agendar();
  }

  prev.addEventListener('click', () => mostrar(atual - 1));
  next.addEventListener('click', () => mostrar(atual + 1));
  tabs.forEach((t, k) => t.addEventListener('click', () => mostrar(k)));

  hero.addEventListener('mouseenter', () => pausar('hover'));
  hero.addEventListener('mouseleave', () => retomar('hover'));
  hero.addEventListener('focusin', () => pausar('foco'));
  hero.addEventListener('focusout', () => retomar('foco'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausar('oculto'); else retomar('oculto');
  });

  // Gestos de deslize no telemóvel
  let x0 = null;
  hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; pausar('toque'); }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 45) mostrar(atual + (dx < 0 ? 1 : -1));
    retomar('toque');
  });

  // Teclado: setas quando o foco está no hero
  hero.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
  });

  mostrar(0);
}

/* ---------- 3. Faixa animada, revelações e contadores ---------- */

function initRevelacao() {
  const itens = $$('.reveal');
  if (reduzir || !('IntersectionObserver' in window)) {
    itens.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  itens.forEach((el) => io.observe(el));
}

function initContadores() {
  const alvos = $$('[data-count]');
  const animar = (el) => {
    const fim = Number(el.dataset.count);
    if (reduzir) { el.textContent = fim.toLocaleString('pt-PT'); return; }
    const inicio = performance.now();
    const dur = 1400;
    const passo = (agora) => {
      const t = Math.min((agora - inicio) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(fim * eased).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { animar(en.target); io.unobserve(en.target); }
    });
  }, { threshold: 0.6 });
  alvos.forEach((el) => io.observe(el));
}

/* ---------- 4. Pedido (gaveta e localStorage) ---------- */

let pedido = [];

function carregarPedido() {
  try {
    const guardado = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
    pedido = Array.isArray(guardado) ? guardado.filter((l) => produtoPorId(l.id)) : [];
  } catch (_) {
    pedido = [];
  }
}

function guardarPedido() {
  try { localStorage.setItem(BAG_KEY, JSON.stringify(pedido)); } catch (_) { /* modo privado */ }
}

function totalPedido() {
  return pedido.reduce((soma, l) => soma + produtoPorId(l.id).preco * l.qtd, 0);
}

function adicionarAoPedido(id, tamanho, qtd = 1) {
  const linha = pedido.find((l) => l.id === id && l.tamanho === tamanho);
  if (linha) linha.qtd += qtd;
  else pedido.push({ id, tamanho, qtd });
  guardarPedido();
  renderPedido();
  const badge = $('[data-bag-count]');
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
  mostrarToast(`${produtoPorId(id).nome} adicionado`);
}

function renderPedido() {
  const lista = $('[data-bag-list]');
  const vazio = $('[data-bag-empty]');
  const count = pedido.reduce((s, l) => s + l.qtd, 0);
  const badge = $('[data-bag-count]');
  badge.textContent = count;
  badge.classList.toggle('has-items', count > 0);

  lista.innerHTML = pedido.map((l, i) => {
    const p = produtoPorId(l.id);
    return `<li>
      <div class="thumb" aria-hidden="true"></div>
      <div class="meta">
        <strong>${esc(p.nome)}</strong>
        <span>${l.tamanho !== 'Único' ? 'Tamanho ' + esc(l.tamanho) + ' · ' : ''}${kz(p.preco)}</span>
        <div class="qty">
          <button type="button" data-qty="-1" data-i="${i}" aria-label="Diminuir">−</button>
          <span>${l.qtd}</span>
          <button type="button" data-qty="1" data-i="${i}" aria-label="Aumentar">+</button>
        </div>
      </div>
      <button class="remove" type="button" data-remove="${i}">Remover</button>
    </li>`;
  }).join('');

  vazio.hidden = pedido.length > 0;
  $('[data-bag-total]').textContent = kz(totalPedido());
  $('[data-bag-send]').disabled = pedido.length === 0;
}

function abrirPedido(abrir) {
  const gaveta = $('[data-drawer]');
  const fundo = $('[data-overlay]');
  gaveta.classList.toggle('is-open', abrir);
  gaveta.setAttribute('aria-hidden', String(!abrir));
  fundo.hidden = !abrir;
  if (abrir) {
    renderPedido();
    $('[data-bag-close]').focus({ preventScroll: true });
  } else {
    $('[data-bag-open]').focus({ preventScroll: true });
  }
}

function enviarPedidoWhatsApp() {
  if (!pedido.length) return;
  const linhas = pedido.map((l) => {
    const p = produtoPorId(l.id);
    const tam = l.tamanho !== 'Único' ? ` (tamanho ${l.tamanho})` : '';
    return `• ${l.qtd}x ${p.nome}${tam} - ${kz(p.preco * l.qtd)}`;
  });
  const msg = `Olá, HID Clothes! Quero fazer este pedido:\n\n${linhas.join('\n')}\n\nTotal: ${kz(totalPedido())}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function initPedido() {
  carregarPedido();
  renderPedido();

  $('[data-bag-open]').addEventListener('click', () => abrirPedido(true));
  $('[data-bag-close]').addEventListener('click', () => abrirPedido(false));
  $('[data-overlay]').addEventListener('click', () => abrirPedido(false));
  $('[data-bag-send]').addEventListener('click', enviarPedidoWhatsApp);
  $('[data-bag-clear]').addEventListener('click', () => {
    pedido = [];
    guardarPedido();
    renderPedido();
  });

  $('[data-bag-list]').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const i = Number(btn.dataset.i ?? btn.dataset.remove);
    if (btn.dataset.remove !== undefined) {
      pedido.splice(Number(btn.dataset.remove), 1);
    } else if (btn.dataset.qty) {
      const linha = pedido[i];
      linha.qtd += Number(btn.dataset.qty);
      if (linha.qtd < 1) pedido.splice(i, 1);
    }
    guardarPedido();
    renderPedido();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('[data-drawer]').classList.contains('is-open')) abrirPedido(false);
  });
}

/* ---------- 5. Catálogo: cartões, filtros e pesquisa ---------- */

let filtroAtual = 'todos';
let pesquisaAtual = '';

function cartaoHTML(p, i) {
  const badgeHTML = p.badge
    ? `<span class="badge${p.hot ? ' is-hot' : ''}">${esc(p.badge)}</span>` : '';
  const soUnico = p.tamanhos.length === 1 && p.tamanhos[0] === 'Único';
  const acao = soUnico ? 'Adicionar' : 'Escolher';
  return `<article class="card" data-id="${p.id}" data-cat="${p.cat}" style="--d:${i}">
    <button class="card-media" type="button" data-ver="${p.id}" aria-label="Ver detalhes de ${esc(p.nome)}">
      <span class="ph" aria-hidden="true">HID</span>
      ${imagemComFallback(p.img, p.nome)}
      ${badgeHTML}
    </button>
    <div class="card-body">
      <span class="card-cat">${esc(CAT_NOME[p.cat])}</span>
      <h3>${esc(p.nome)}</h3>
      <p class="card-desc">${esc(p.desc)}</p>
      <div class="card-foot">
        <span class="price">${kz(p.preco)}</span>
        <button class="add-btn" type="button" data-add="${p.id}" data-solo="${soUnico}">${acao}</button>
      </div>
    </div>
  </article>`;
}

function renderCatalogo() {
  const grid = $('[data-grid]');
  grid.innerHTML = PRODUTOS.map(cartaoHTML).join('');
  aplicarFiltros();
}

function aplicarFiltros() {
  const termo = pesquisaAtual.trim().toLowerCase();
  let visiveis = 0;
  $$('.card', $('[data-grid]')).forEach((card) => {
    const p = produtoPorId(card.dataset.id);
    const ok = (filtroAtual === 'todos' || p.cat === filtroAtual) &&
      (!termo || (p.nome + ' ' + p.desc + ' ' + CAT_NOME[p.cat]).toLowerCase().includes(termo));
    card.classList.toggle('is-out', !ok);
    if (ok) visiveis++;
  });
  $('[data-empty]').hidden = visiveis > 0;
}

function initCatalogo() {
  renderCatalogo();

  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    filtroAtual = btn.dataset.filter;
    $$('[data-filter]').forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    aplicarFiltros();
  }));

  const pesquisa = $('[data-search]');
  let t;
  pesquisa.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { pesquisaAtual = pesquisa.value; aplicarFiltros(); }, 120);
  });

  $('[data-grid]').addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      const p = produtoPorId(addBtn.dataset.add);
      if (addBtn.dataset.solo === 'true') {
        adicionarAoPedido(p.id, 'Único');
        marcarAdicionado(addBtn);
      } else {
        abrirDetalhe(p.id);
      }
      return;
    }
    const ver = e.target.closest('[data-ver]');
    if (ver) abrirDetalhe(ver.dataset.ver);
  });

  // Preencher a lista de produtos do formulário de contacto
  const select = $('[data-select-produto]');
  if (select) {
    select.insertAdjacentHTML('beforeend', PRODUTOS.map((p) =>
      `<option value="${esc(p.nome)}">${esc(p.nome)}</option>`).join(''));
  }
}

function marcarAdicionado(btn) {
  const txt = btn.textContent;
  btn.classList.add('is-added');
  btn.textContent = 'Adicionado';
  setTimeout(() => { btn.classList.remove('is-added'); btn.textContent = txt; }, 1400);
}

/* ---------- 6. Detalhe do produto (modal) ---------- */

let produtoModal = null;

function abrirDetalhe(id) {
  const p = produtoPorId(id);
  const modal = $('[data-modal]');
  produtoModal = p;
  const tamanhosHTML = p.tamanhos.length > 1 ? `
    <fieldset class="field" style="border:0;padding:0;margin:0">
      <legend style="font-size:.85rem;color:var(--texto-suave);margin-bottom:8px">Tamanho</legend>
      <div class="sizes">
        ${p.tamanhos.map((t, k) => `<label class="size-opt">
          <input type="radio" name="tamanho" value="${esc(t)}" ${k === 0 ? 'checked' : ''}>
          <span>${esc(t)}</span></label>`).join('')}
      </div>
    </fieldset>` : '';

  $('[data-modal-body]').innerHTML = `
    <div class="modal-media">${imagemComFallback(p.img, p.nome)}</div>
    <div class="modal-info">
      <span class="card-cat">${esc(CAT_NOME[p.cat])}</span>
      <h2 id="modal-nome">${esc(p.nome)}</h2>
      <span class="price">${kz(p.preco)}</span>
      <p class="lead">${esc(p.desc)}</p>
      <p class="meta-list">${esc(p.detalhe)}</p>
      ${tamanhosHTML}
      <div class="qty" style="margin-top:0">
        <button type="button" data-m-qty="-1" aria-label="Diminuir quantidade">−</button>
        <span data-m-qtd>1</span>
        <button type="button" data-m-qty="1" aria-label="Aumentar quantidade">+</button>
      </div>
      <button class="btn btn-gold btn-block" type="button" data-m-add>Adicionar ao pedido</button>
    </div>`;

  let qtd = 1;
  const qtdEl = $('[data-m-qtd]', modal);
  modal.querySelectorAll('[data-m-qty]').forEach((b) => b.addEventListener('click', () => {
    qtd = Math.max(1, qtd + Number(b.dataset.mQty));
    qtdEl.textContent = qtd;
  }));
  $('[data-m-add]', modal).addEventListener('click', () => {
    const escolhido = modal.querySelector('input[name="tamanho"]:checked');
    const tamanho = escolhido ? escolhido.value : 'Único';
    adicionarAoPedido(p.id, tamanho, qtd);
    modal.close();
  });

  modal.showModal();
}

function initModal() {
  const modal = $('[data-modal]');
  // Fecha ao clicar fora do conteúdo
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener('close', () => { produtoModal = null; });
}

/* ---------- 7. Formulário de contacto → WhatsApp ---------- */

function initFormulario() {
  const form = $('[data-form]');
  if (!form) return;

  const regras = {
    nome: (v) => v.trim().length >= 3 ? '' : 'Escreva o seu nome (mínimo 3 letras).',
    telefone: (v) => /^9\d{8}$/.test(v.replace(/\s+/g, '')) ? '' : 'Use um número angolano de 9 dígitos, a começar por 9.'
  };

  function validar(campo) {
    const msg = regras[campo.name] ? regras[campo.name](campo.value) : '';
    const erro = form.querySelector(`[data-err="${campo.name}"]`);
    if (erro) erro.textContent = msg;
    campo.closest('.field').classList.toggle('has-error', !!msg);
    campo.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  }

  ['nome', 'telefone'].forEach((n) => {
    const campo = form.elements[n];
    campo.addEventListener('blur', () => validar(campo));
    campo.addEventListener('input', () => { if (campo.closest('.field').classList.contains('has-error')) validar(campo); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = ['nome', 'telefone'].map((n) => validar(form.elements[n])).every(Boolean);
    if (!ok) {
      form.querySelector('.has-error input')?.focus();
      return;
    }
    const dados = new FormData(form);
    const linhas = [
      'Olá, HID Clothes!',
      `Nome: ${dados.get('nome').trim()}`,
      `Telefone: ${dados.get('telefone').trim()}`
    ];
    if (dados.get('produto')) linhas.push(`Produto: ${dados.get('produto')}`);
    if (dados.get('mensagem').trim()) linhas.push(`Mensagem: ${dados.get('mensagem').trim()}`);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
    mostrarToast('A abrir o WhatsApp…');
  });
}

/* ---------- 8. Pequenos detalhes ---------- */

function initDetalhes() {
  const ano = $('[data-year]');
  if (ano) ano.textContent = new Date().getFullYear();
}

/* ---------- Arranque: cada módulo isolado ---------- */

function seguro(nome, fn) {
  try { fn(); } catch (err) { console.error(`[HID Clothes] ${nome}:`, err); }
}

document.addEventListener('DOMContentLoaded', () => {
  seguro('cabecalho', initCabecalho);
  seguro('hero', initHero);
  seguro('revelacao', initRevelacao);
  seguro('contadores', initContadores);
  seguro('catalogo', initCatalogo);
  seguro('modal', initModal);
  seguro('pedido', initPedido);
  seguro('formulario', initFormulario);
  seguro('detalhes', initDetalhes);
});