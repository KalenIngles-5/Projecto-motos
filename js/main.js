  /* =========================================================================
   AVELLOZ | Acelere a vida
   Script principal. Carrega com defer, depois do HTML.
   Índice:
   1  Configuração e dados          9  Janela de detalhe do modelo
   2  Utilitários                   10 Qual é a minha
   3  Progresso e cabeçalho         11 Formulário e WhatsApp
   4  Texto que se revela           12 Galeria e ampliação
   5  Destaques (slider)            13 Perguntas frequentes
   6  Contagem da promoção          14 Menu e navegação
   7  Revelação e números           15 Efeitos com o rato e o toque
   8  Modelos, filtros e comparação 16 Teclado, arranque e ajustes
   ========================================================================= */
(() => {
  'use strict';

  /* ---------- 1. CONFIGURAÇÃO E DADOS ---------- */

  // TROCAR pelo número oficial (DDI + DDD + número, só dígitos).
  const WHATSAPP = '5581900000000';

  // Fim da promoção "Você de Bravo" (horário de Brasília).
  const FIM_PROMO = new Date('2026-12-31T23:59:59-03:00');

  const SLIDE_MS = 7000;   // tempo de cada destaque (igual ao CSS)
  const MAX_COMPARA = 3;   // modelos que podem ir para a comparação

  // Dados dos modelos (preços e ficha técnica do site original).
  const MODELOS = [
    {
      id: 'bravo',
      nome: 'AZ170 Bravo',
      cc: 170,
      preco: 16990,
      img: 'img/card-1.png',
      badge: 'Promoção',
      tipos: ['cidade', 'estrada'],
      fit: { cidade: 3, estrada: 2, trabalho: 2 },
      garupa: 1,
      extras: ['Concorre na Promoção Você de Bravo'],
      resumo: 'Motor de 170 cc para o dia a dia e para as viagens, com 3 anos de garantia e participação na Promoção Você de Bravo.'
    },
    {
      id: 'xtreme',
      nome: 'AZ160 X-Treme',
      cc: 160,
      preco: 18490,
      img: 'img/card-2.png',
      badge: 'Aventura',
      tipos: ['estrada'],
      fit: { cidade: 2, estrada: 3, trabalho: 2 },
      garupa: 0,
      extras: [],
      resumo: 'Motor de 160 cc pensado para a estrada e para o terreno, com 3 anos de garantia.'
    },
    {
      id: 'alfa',
      nome: 'AZ125 Alfa',
      cc: 125,
      preco: 12490,
      img: 'img/card-3.png',
      badge: 'Dia a dia',
      tipos: ['cidade'],
      fit: { cidade: 2, estrada: 1, trabalho: 3 },
      garupa: -1,
      extras: [],
      resumo: 'Motor de 125 cc prático para o trabalho e para a cidade, com 3 anos de garantia.'
    }
  ];

  const USO_TXT = {
    cidade: 'na cidade, todos os dias',
    estrada: 'na estrada e em terra',
    trabalho: 'no trabalho, com economia'
  };

  /* ---------- 2. UTILITÁRIOS ---------- */

  const $ = (sel, pai = document) => pai.querySelector(sel);
  const $$ = (sel, pai = document) => Array.from(pai.querySelectorAll(sel));
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  const telemovel = matchMedia('(max-width: 899px)');
  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const pad = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const modelo = id => MODELOS.find(m => m.id === id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  // Link do WhatsApp com a mensagem já escrita.
  const waLink = txt => `https://wa.me/${WHATSAPP}${txt ? '?text=' + encodeURIComponent(txt) : ''}`;

  // Guarda preferências do visitante (protegido: o navegador pode bloquear).
  const armazem = {
    ler(chave, padrao) {
      try {
        const v = localStorage.getItem(chave);
        return v ? JSON.parse(v) : padrao;
      } catch (e) {
        return padrao;
      }
    },
    gravar(chave, valor) {
      try {
        localStorage.setItem(chave, JSON.stringify(valor));
      } catch (e) { /* ignorar: sem armazenamento */ }
    }
  };

  // Aviso curto no fundo do ecrã.
  const toast = $('[data-toast]');
  let toastT = null;
  function aviso(msg) {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('on'), 2600);
  }

  // Liga um observador que dispara uma vez por elemento.
  function aoVer(els, fn, opts = { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }) {
    const o = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (e.isIntersecting) {
          fn(e.target);
          o.unobserve(e.target);
        }
      });
    }, opts);
    els.forEach(el => o.observe(el));
  }

  // Bloqueia a rolagem da página quando há menu ou janela aberta.
  const corpo = document.body;
  function travar() {
    const aberto = header.classList.contains('open') || !!$('dialog[open]');
    corpo.classList.toggle('travado', aberto);
  }

  /* ---------- 3. PROGRESSO E CABEÇALHO ---------- */

  const header = $('#header');
  const progresso = $('[data-progress]');
  const totop = $('[data-totop]');
  let ultimoY = window.scrollY;
  let tickScroll = false;

  function aoRolar() {
    const y = window.scrollY;
    const maximo = document.documentElement.scrollHeight - window.innerHeight;
    progresso.style.transform = `scaleX(${maximo > 0 ? y / maximo : 0})`;

    header.classList.toggle('scrolled', y > 40);

    // Esconde o cabeçalho ao descer e mostra ao subir (não com o menu aberto).
    if (!header.classList.contains('open')) {
      if (y > ultimoY && y > 220) header.classList.add('hide');
      else if (y < ultimoY - 4 || y < 220) header.classList.remove('hide');
    }

    totop.classList.toggle('on', y > 700);
    ultimoY = y;
    tickScroll = false;
  }

  window.addEventListener('scroll', () => {
    if (!tickScroll) {
      tickScroll = true;
      requestAnimationFrame(aoRolar);
    }
  }, { passive: true });

  /* ---------- 4. TEXTO QUE SE REVELA ---------- */

  // Separa o título em palavras e letras, cada letra com o seu atraso.
  function dividir(el) {
    if (el.dataset.dividido) return;
    const texto = el.textContent.trim();
    el.dataset.dividido = '1';
    el.setAttribute('aria-label', texto);
    el.textContent = '';

    let i = 0;
    const palavras = texto.split(' ');
    palavras.forEach((palavra, w) => {
      const grupo = document.createElement('span');
      grupo.className = 'word';
      grupo.setAttribute('aria-hidden', 'true');
      for (const letra of palavra) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.style.setProperty('--i', i++);
        s.textContent = letra;
        grupo.appendChild(s);
      }
      el.appendChild(grupo);
      if (w < palavras.length - 1) {
        el.appendChild(document.createTextNode(' '));
        i++;
      }
    });
  }

  // Reinicia a animação de um título (quando o destaque volta a aparecer).
  function tocar(el) {
    if (!el) return;
    el.classList.remove('is-play');
    void el.offsetWidth;
    el.classList.add('is-play');
  }

  /* ---------- 5. DESTAQUES (SLIDER) ---------- */

  const hero = $('#top');
  const slides = $$('.slide', hero);
  const tabs = $$('[data-go]', hero);
  const contagemSlide = $('[data-count-slide]');

  let idx = 0;
  let timer = null;
  let restante = SLIDE_MS;
  let inicio = 0;
  const motivos = new Set();   // motivos para estar em pausa: 'hover', 'aba', 'fora'
  let heroVisivel = true;

  function irPara(n) {
    const total = slides.length;
    idx = ((n % total) + total) % total;

    slides.forEach((s, i) => {
      const ativo = i === idx;
      s.classList.toggle('is-active', ativo);
      s.setAttribute('aria-hidden', String(!ativo));
    });

    tabs.forEach((t, i) => {
      t.classList.remove('is-active');
      t.classList.toggle('done', i < idx);
      t.removeAttribute('aria-current');
    });
    // Reflexo para reiniciar a barra de progresso desta aba.
    void tabs[idx].offsetWidth;
    tabs[idx].classList.add('is-active');
    tabs[idx].setAttribute('aria-current', 'true');

    tocar($('h1', slides[idx]));
    contagemSlide.textContent = `${pad(idx + 1)} / ${pad(total)}`;

    restante = SLIDE_MS;
    clearTimeout(timer);
    if (motivos.size === 0 && !reduz.matches) agendar();
  }

  function agendar() {
    inicio = performance.now();
    clearTimeout(timer);
    timer = setTimeout(() => irPara(idx + 1), restante);
  }

  function pausar(motivo) {
    if (motivos.has(motivo)) return;
    const eraLivre = motivos.size === 0;
    motivos.add(motivo);
    if (eraLivre) {
      clearTimeout(timer);
      restante = Math.max(300, restante - (performance.now() - inicio));
      hero.classList.add('paused');
    }
  }

  function retomar(motivo) {
    if (!motivos.delete(motivo)) return;
    if (motivos.size > 0) return;
    hero.classList.remove('paused');
    if (!reduz.matches) agendar();
  }

  // Cliques nas abas, setas e botões do destaque.
  hero.addEventListener('click', e => {
    const t = e.target.closest('[data-go], [data-prev], [data-next]');
    if (!t) return;
    if (t.hasAttribute('data-go')) irPara(Number(t.dataset.go));
    else irPara(idx + (t.hasAttribute('data-next') ? 1 : -1));
  });

  // Pausa ao passar o rato sobre o destaque.
  hero.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') pausar('hover');
  });
  hero.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse') retomar('hover');
  });

  // Arrastar ou deslizar com o dedo para mudar de destaque.
  let arrasteX = null;
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a, button')) return;
    arrasteX = e.clientX;
  });
  hero.addEventListener('pointerup', e => {
    if (arrasteX === null) return;
    const dx = e.clientX - arrasteX;
    arrasteX = null;
    if (Math.abs(dx) > 60) irPara(idx + (dx < 0 ? 1 : -1));
  });

  // Pausa quando a aba do navegador fica em segundo plano.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausar('aba');
    else retomar('aba');
  });

  // Pausa quando o destaque sai do ecrã.
  const observaHero = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      heroVisivel = e.isIntersecting;
      if (e.isIntersecting) retomar('fora');
      else pausar('fora');
    });
  }, { threshold: 0.35 });

  // Movimento suave dos retratos com o rato (só em computador).
  hero.addEventListener('pointermove', e => {
    if (!fino.matches || reduz.matches) return;
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    $$('[data-parallax]', hero).forEach(f => {
      f.style.setProperty('--px', `${(x * -18).toFixed(1)}px`);
      f.style.setProperty('--py', `${(y * -12).toFixed(1)}px`);
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    $$('[data-parallax]', hero).forEach(f => {
      f.style.removeProperty('--px');
      f.style.removeProperty('--py');
    });
  });

  /* ---------- 6. CONTAGEM DA PROMOÇÃO ---------- */

  const cd = $('[data-cd]');
  const unidades = {};
  $$('[data-u]', cd).forEach(el => { unidades[el.dataset.u] = el; });
  let ultimoSeg = -1;
  let contadorT = null;

  // Devolve false quando a promoção já terminou.
  function contar() {
    const tempo = FIM_PROMO.getTime() - Date.now();
    if (tempo <= 0) {
      Object.values(unidades).forEach(el => { el.textContent = '00'; });
      return false;
    }
    let resto = tempo;
    const d = Math.floor(resto / 864e5); resto -= d * 864e5;
    const h = Math.floor(resto / 36e5); resto -= h * 36e5;
    const m = Math.floor(resto / 6e4); resto -= m * 6e4;
    const s = Math.floor(resto / 1000);

    const valores = { d, h, m, s };
    Object.keys(valores).forEach(k => {
      const v = pad(valores[k]);
      if (unidades[k].textContent !== v) unidades[k].textContent = v;
    });

    // Pequeno pulso a cada segundo que muda.
    if (s !== ultimoSeg) {
      ultimoSeg = s;
      cd.classList.remove('tick');
      void cd.offsetWidth;
      cd.classList.add('tick');
    }
    return true;
  }

  function iniciarContagem() {
    if (!contar()) return;
    contadorT = setInterval(() => {
      if (!contar()) clearInterval(contadorT);
    }, 1000);
  }

  /* ---------- 7. REVELAÇÃO E NÚMEROS ---------- */

  function prepararRevelacao() {
    $$('.reveal').forEach(el => {
      const irmaos = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
      el.style.setProperty('--i', Math.min(irmaos.indexOf(el), 6));
    });
    aoVer($$('.reveal'), el => el.classList.add('on'));
  }

  // Conta de 0 até ao número indicado.
  function contador(el) {
    const alvo = Number(el.dataset.count);
    if (reduz.matches) {
      el.textContent = alvo;
      return;
    }
    const t0 = performance.now();
    const dur = 1600;
    const passo = agora => {
      const p = clamp((agora - t0) / dur, 0, 1);
      const suave = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(alvo * suave);
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  /* ---------- 8. MODELOS, FILTROS E COMPARAÇÃO ---------- */

  const grade = $('[data-grid]');
  const barraCompara = $('[data-compare-bar]');
  const textoCompara = $('[data-compare-msg]');
  const botaoCompara = $('[data-compare-open]');
  const gaveta = $('[data-drawer]');
  const gavetaCorpo = $('[data-drawer-body]');

  let ordem = 'destaque';
  let filtro = 'todos';
  const compara = new Set(
    armazem.ler('avelloz_compara', [])
      .filter(id => modelo(id))
      .slice(0, MAX_COMPARA)
  );

  function lista() {
    let l = MODELOS.slice();
    if (filtro !== 'todos') l = l.filter(m => m.tipos.includes(filtro));
    if (ordem === 'menor') l.sort((a, b) => a.preco - b.preco);
    if (ordem === 'maior') l.sort((a, b) => b.preco - a.preco);
    return l;
  }

  function cartao(m, i) {
    const noCompara = compara.has(m.id);
    const fichas = [`${m.cc} cc`, '3 anos de garantia', m.extras[0] || 'Peças genuínas'];
    return `
      <article class="mcard enter" style="--i:${i * 90}ms" data-card="${m.id}">
        <div class="mmedia">
          <span class="mbadge">${esc(m.badge)}</span>
          <img src="${m.img}" alt="Moto Avelloz ${esc(m.nome)}" width="800" height="600" loading="lazy">
        </div>
        <div class="mbody">
          <h3>${esc(m.nome)}</h3>
          <ul class="mspecs">${fichas.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          <p class="price">A partir de<strong>${BRL.format(m.preco)}</strong></p>
          <div class="mbtns">
            <button class="btn btn-dark" type="button" data-open="${m.id}">Ver detalhes</button>
            <button class="btn btn-out" type="button" data-pick="${m.id}">Receber contato</button>
          </div>
          <button class="mcmp${noCompara ? ' on' : ''}" type="button" data-cmp="${m.id}" aria-pressed="${noCompara}">
            <i>${noCompara ? '✓' : ''}</i>Comparar
          </button>
        </div>
      </article>`;
  }

  function pintarModelos() {
    grade.innerHTML = lista().map(cartao).join('');
    sincronizarCompara();
  }

  function marcarChips(sel, ativo) {
    $$(sel).forEach(b => {
      const on = b === ativo;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  // Atualiza os botões "Comparar" e a barra sem refazer os cartões.
  function sincronizarCompara() {
    $$('[data-cmp]').forEach(b => {
      const on = compara.has(b.dataset.cmp);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('i').textContent = on ? '✓' : '';
    });
    $$('[data-card]').forEach(c => c.classList.toggle('is-sel', compara.has(c.dataset.card)));

    const n = compara.size;
    barraCompara.classList.toggle('on', n > 0);
    if (n === 0) textoCompara.textContent = 'Escolha de 2 a 3 modelos para comparar';
    else if (n === 1) textoCompara.textContent = 'Escolha mais 1 modelo para comparar';
    else textoCompara.textContent = `${n} modelos selecionados para comparar`;
    botaoCompara.disabled = n < 2;
  }

  function alternarCompara(id) {
    if (compara.has(id)) {
      compara.delete(id);
    } else {
      if (compara.size >= MAX_COMPARA) {
        aviso(`Compare até ${MAX_COMPARA} modelos de cada vez`);
        return;
      }
      compara.add(id);
    }
    armazem.gravar('avelloz_compara', [...compara]);
    sincronizarCompara();
  }

  function abrirGaveta() {
    gaveta.classList.add('on');
    gaveta.setAttribute('aria-hidden', 'false');
  }

  function fecharGaveta() {
    gaveta.classList.remove('on');
    gaveta.setAttribute('aria-hidden', 'true');
  }

  function abrirComparacao() {
    const ms = [...compara].map(modelo).filter(Boolean);
    if (ms.length < 2) {
      aviso('Escolha pelo menos 2 modelos');
      return;
    }
    const linhas = [
      ['Preço', m => BRL.format(m.preco)],
      ['Cilindrada', m => `${m.cc} cc`],
      ['Garantia', () => '3 anos'],
      ['Uso', m => m.tipos.map(t => (t === 'cidade' ? 'Cidade' : 'Estrada e terra')).join(', ')],
      ['Destaque', m => m.badge]
    ];
    gavetaCorpo.innerHTML = `
      <div class="scroll-x">
        <table class="cmp">
          <thead>
            <tr>
              <th scope="col">Modelo</th>
              ${ms.map(m => `<th scope="col"><img src="${m.img}" alt="" width="800" height="600" loading="lazy">${esc(m.nome)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${linhas.map(([nome, f]) => `<tr><td>${nome}</td>${ms.map(m => `<td>${esc(f(m))}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    abrirGaveta();
  }

  // Efeito de cartão 3D e brilho que segue o rato.
  grade.addEventListener('pointermove', e => {
    if (!fino.matches || reduz.matches) return;
    const c = e.target.closest('.mcard');
    if (!c) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    c.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    c.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 6).toFixed(2)}deg) rotateY(${((x - 0.5) * 8).toFixed(2)}deg) translateY(-4px)`;
  }, { passive: true });

  grade.addEventListener('pointerout', e => {
    const c = e.target.closest('.mcard');
    if (c && !c.contains(e.relatedTarget)) c.style.transform = '';
  });

  /* ---------- 9. JANELA DO MODELO ---------- */

  const modal = $('[data-modal]');
  const modalCorpo = $('[data-modal-body]');
  let focoAnterior = null;

  function fichaTecnica(m) {
    return [
      `Motor de ${m.cc} cc`,
      '3 anos de garantia',
      'Peças genuínas Avelloz',
      'Rede com mais de 460 pontos credenciados',
      ...m.extras
    ];
  }

  function msgModelo(m) {
    return `Olá! Quero receber contato sobre a moto ${m.nome}.`;
  }

  function abrirModelo(id) {
    const m = modelo(id);
    if (!m) return;
    focoAnterior = document.activeElement;
    modalCorpo.innerHTML = `
      <div class="mod">
        <img src="${m.img}" alt="Moto Avelloz ${esc(m.nome)}" width="800" height="600">
        <div class="info">
          <p class="eyebrow">${esc(m.badge)}</p>
          <h3 id="mt">${esc(m.nome)}</h3>
          <p>${esc(m.resumo)}</p>
          <ul class="ticks">${fichaTecnica(m).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          <p class="price">A partir de<strong>${BRL.format(m.preco)}</strong></p>
          <div class="actions">
            <button class="btn" type="button" data-pick="${m.id}">Receber contato</button>
            <a class="btn btn-dark" href="${waLink(msgModelo(m))}" target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </div>
      </div>`;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    travar();
  }

  function fecharModal() {
    if (modal.open) modal.close();
  }

  modal.addEventListener('close', () => {
    travar();
    if (focoAnterior && focoAnterior.focus) focoAnterior.focus({ preventScroll: true });
  });

  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-x]')) fecharModal();
  });

  /* ---------- 10. QUAL É A MINHA ---------- */

  const formFinder = $('[data-finder]');
  const resultado = $('[data-result]');

  // Pontua cada modelo pelo uso, pelo orçamento e pela garupa.
  function recomendar() {
    const uso = formFinder.querySelector('[data-f="uso"]').value;
    const garupa = formFinder.querySelector('[data-f="quem"]').selectedIndex === 1;
    const orc = Number(formFinder.querySelector('[data-f="orc"]').value);

    const pontuar = m => {
      let p = m.fit[uso] ?? 1;
      p += m.preco <= orc ? 2 : -3;
      if (garupa) p += m.garupa;
      return p;
    };

    const ordenados = MODELOS
      .map(m => ({ m, p: pontuar(m) }))
      .sort((a, b) => b.p - a.p);
    const m = ordenados[0].m;

    const frase = `Para rodar ${USO_TXT[uso]}${garupa ? ' e levar garupa' : ''}, a ${m.nome} é a que mais se ajusta.`;
    const orcamento = m.preco <= orc
      ? `Cabe no orçamento de até ${BRL.format(orc)}.`
      : `Fica acima de ${BRL.format(orc)}, vale falar com uma loja sobre as condições.`;
    return { m, texto: `${frase} ${orcamento}` };
  }

  function mostrarResultado() {
    const { m, texto } = recomendar();
    const titulo = $('[data-r-title]', resultado);
    const barra = $('[data-r-bar]', resultado);

    titulo.textContent = m.nome;
    $('[data-r-text]', resultado).textContent = texto;
    $('[data-r-cc]', resultado).textContent = `${m.cc} cc`;
    $('[data-r-actions]', resultado).innerHTML = `
      <button class="btn btn-line" type="button" data-open="${m.id}">Ver detalhes</button>
      <a class="btn btn-white" href="${waLink(msgModelo(m))}" target="_blank" rel="noopener">WhatsApp</a>`;

    // A barra da cilindrada cresce até à potência máxima (170 cc).
    barra.style.width = '0%';
    resultado.classList.remove('chg');
    void resultado.offsetWidth;
    resultado.classList.add('chg');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      barra.style.width = `${Math.round((m.cc / 170) * 100)}%`;
    }));
  }

  formFinder.addEventListener('submit', e => {
    e.preventDefault();
    mostrarResultado();
  });
  formFinder.addEventListener('change', mostrarResultado);

  /* ---------- 11. FORMULÁRIO E WHATSAPP ---------- */

  const formulario = $('[data-form]');
  const saida = $('[data-out]');
  const campos = {
    modelo: $('[data-o="modelo"]', formulario),
    nome: $('[data-o="nome"]', formulario),
    tel: $('[data-o="tel"]', formulario),
    cidade: $('[data-o="cidade"]', formulario)
  };

  // Escreve o telefone como (81) 90000-0000 enquanto se digita.
  function mascaraTel() {
    const d = campos.tel.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 10) v = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    else if (d.length > 6) v = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    else if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else if (d.length) v = `(${d}`;
    campos.tel.value = v;
  }

  function marcarErro(input, msg) {
    const pequeno = input.parentElement.querySelector('.err');
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (pequeno) pequeno.textContent = msg;
  }

  function validar() {
    const nome = campos.nome.value.trim();
    const tel = campos.tel.value.replace(/\D/g, '');
    marcarErro(campos.nome, nome.length < 5 || nome.split(/\s+/).length < 2
      ? 'Informe o nome e o sobrenome.' : '');
    marcarErro(campos.tel, tel.length < 10 || tel.length > 11
      ? 'Informe o WhatsApp com DDD (10 ou 11 dígitos).' : '');
    return !formulario.querySelector('[aria-invalid="true"]');
  }

  formulario.addEventListener('input', e => {
    if (e.target === campos.tel) mascaraTel();
    // Ao corrigir um campo, o erro some logo.
    if (e.target.getAttribute('aria-invalid') === 'true') validar();
  });

  formulario.addEventListener('submit', e => {
    e.preventDefault();
    if (!validar()) {
      formulario.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    const cidade = campos.cidade.value.trim();
    const msg = `Olá! Sou ${campos.nome.value.trim()}. Quero receber contato sobre a ${campos.modelo.value}. WhatsApp: ${campos.tel.value}.${cidade ? ' Cidade: ' + cidade + '.' : ''}`;
    const link = waLink(msg);

    saida.innerHTML = `
      <p>Mensagem pronta. Envie para uma loja credenciada pelo WhatsApp.</p>
      <a class="btn btn-dark" href="${link}" target="_blank" rel="noopener">Abrir o WhatsApp</a>`;
    window.open(link, '_blank', 'noopener');
    aviso('Mensagem pronta para o WhatsApp');
  });

  // Escolher modelo a partir de um cartão: preenche o formulário e leva ao contacto.
  function escolherModelo(id) {
    const m = modelo(id);
    if (!m) return;
    campos.modelo.value = m.nome;
    const alvo = document.getElementById('contato');
    alvo.scrollIntoView({ behavior: reduz.matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => campos.nome.focus({ preventScroll: true }), reduz.matches ? 0 : 700);
    aviso(`Modelo ${m.nome} selecionado`);
  }

  /* ---------- 12. GALERIA E AMPLIAÇÃO ---------- */

  const lb = $('[data-lightbox]');
  const lbImg = $('[data-lb-img]');
  const lbCap = $('[data-lb-cap]');
  const fotos = $$('[data-zoom]');
  let atual = 0;
  let lbX = null;
  let focoLb = null;

  function mostrarFoto(n) {
    atual = ((n % fotos.length) + fotos.length) % fotos.length;
    const b = fotos[atual];
    const src = b.dataset.zoom;
    const alt = b.dataset.alt || '';
    lbImg.classList.add('swap');

    // Carrega antes de trocar, para a foto aparecer inteira e sem piscar.
    const pre = new Image();
    const aplicar = () => {
      lbImg.src = src;
      lbImg.alt = alt;
      lbCap.textContent = `${alt} · ${atual + 1} de ${fotos.length}`;
      requestAnimationFrame(() => lbImg.classList.remove('swap'));
    };
    pre.onload = aplicar;
    pre.onerror = aplicar;
    pre.src = src;

    // Pré-carrega a seguinte.
    const seguinte = new Image();
    seguinte.src = fotos[(atual + 1) % fotos.length].dataset.zoom;
  }

  function abrirFoto(n) {
    focoLb = document.activeElement;
    mostrarFoto(n);
    if (typeof lb.showModal === 'function') lb.showModal();
    else lb.setAttribute('open', '');
    travar();
  }

  lb.addEventListener('close', () => {
    travar();
    if (focoLb && focoLb.focus) focoLb.focus({ preventScroll: true });
  });

  lb.addEventListener('click', e => {
    if (e.target === lb) lb.close();
  });

  // Deslizar com o dedo ou arrastar para passar de foto.
  lb.addEventListener('pointerdown', e => {
    if (!e.target.closest('button')) lbX = e.clientX;
  });
  lb.addEventListener('pointerup', e => {
    if (lbX === null) return;
    const dx = e.clientX - lbX;
    lbX = null;
    if (Math.abs(dx) > 50) mostrarFoto(atual + (dx < 0 ? 1 : -1));
  });

  /* ---------- 13. PERGUNTAS FREQUENTES ---------- */

  const faq = $('[data-faq]');
  const duracaoFaq = 420;

  function abrirDetalhe(d, corpo) {
    d.open = true;
    if (reduz.matches) return;
    d.dataset.anim = '1';
    const altura = corpo.scrollHeight;
    corpo.animate(
      [{ height: '0px', opacity: 0 }, { height: `${altura}px`, opacity: 1 }],
      { duration: duracaoFaq, easing: 'cubic-bezier(.16,1,.3,1)' }
    ).onfinish = () => { delete d.dataset.anim; };
  }

  function fecharDetalhe(d, corpo) {
    if (reduz.matches) {
      d.open = false;
      return;
    }
    d.dataset.anim = '1';
    const altura = corpo.offsetHeight;
    corpo.animate(
      [{ height: `${altura}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
      { duration: 320, easing: 'ease' }
    ).onfinish = () => {
      d.open = false;
      delete d.dataset.anim;
    };
  }

  // Abre uma pergunta de cada vez.
  faq.addEventListener('click', e => {
    const s = e.target.closest('summary');
    if (!s) return;
    e.preventDefault();
    const d = s.parentElement;
    if (d.dataset.anim) return;
    const corpo = d.querySelector('.faq-body');
    if (d.open) {
      fecharDetalhe(d, corpo);
    } else {
      $$('details[open]', faq).forEach(o => {
        if (o !== d) fecharDetalhe(o, o.querySelector('.faq-body'));
      });
      abrirDetalhe(d, corpo);
    }
  });

  /* ---------- 14. MENU E NAVEGAÇÃO ---------- */

  const burger = $('.burger');
  const nav = $('#nav');
  const indicador = $('[data-nav-ind]');
  const links = $$('[data-nav]');
  let linkAtivo = null;

  // Menu em ecrã inteiro (telemóvel).
  function abrirMenu(on) {
    header.classList.toggle('open', on);
    burger.setAttribute('aria-expanded', String(on));
    burger.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu');
    if (on) header.classList.remove('hide');
    travar();
  }

  burger.addEventListener('click', () => abrirMenu(!header.classList.contains('open')));

  nav.addEventListener('click', e => {
    if (e.target.closest('a')) abrirMenu(false);
  });

  // Indicador deslizante no menu de computador.
  function moverIndicador(el) {
    if (!el || telemovel.matches) {
      indicador.style.opacity = '0';
      return;
    }
    indicador.style.left = `${el.offsetLeft}px`;
    indicador.style.width = `${el.offsetWidth}px`;
    indicador.style.opacity = '1';
  }

  function marcarSecao(id) {
    linkAtivo = links.find(a => a.dataset.nav === id) || null;
    links.forEach(a => a.classList.toggle('act', a === linkAtivo));
    moverIndicador(linkAtivo);
  }

  nav.addEventListener('pointerover', e => {
    const a = e.target.closest('[data-nav]');
    if (a) moverIndicador(a);
  });
  nav.addEventListener('pointerleave', () => moverIndicador(linkAtivo));
  nav.addEventListener('focusin', e => {
    const a = e.target.closest('[data-nav]');
    if (a) moverIndicador(a);
  });
  nav.addEventListener('focusout', () => moverIndicador(linkAtivo));

  // Marca no menu a secção que está no ecrã.
  const secoes = ['modelos', 'escolha', 'numeros', 'pecas', 'instagram', 'contato']
    .map(id => document.getElementById(id))
    .filter(Boolean);
  const observaSecoes = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (e.isIntersecting) marcarSecao(e.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach(s => observaSecoes.observe(s));

  /* ---------- 15. EFEITOS COM O RATO E O TOQUE ---------- */

  // Brilho que segue o rato no ecrã (só computador).
  const brilho = $('[data-glow]');
  let bx = 0;
  let by = 0;
  let tickBrilho = false;

  window.addEventListener('pointermove', e => {
    if (!fino.matches || reduz.matches || e.pointerType !== 'mouse') return;
    bx = e.clientX;
    by = e.clientY;
    brilho.classList.add('on');
    if (!tickBrilho) {
      tickBrilho = true;
      requestAnimationFrame(() => {
        brilho.style.setProperty('--gx', `${bx}px`);
        brilho.style.setProperty('--gy', `${by}px`);
        tickBrilho = false;
      });
    }
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => brilho.classList.remove('on'));

  // Botões que acompanham ligeiramente o rato (só computador).
  const magneticos = '.copy .btn, .promo .btn, .round, .compare-bar .btn, .form .btn, .finder .btn, .wa';
  let magnetico = null;

  document.addEventListener('pointermove', e => {
    if (!fino.matches || reduz.matches) return;
    const b = e.target.closest(magneticos);
    if (magnetico && magnetico !== b) {
      magnetico.style.translate = '';
      magnetico = null;
    }
    if (!b) return;
    magnetico = b;
    const r = b.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    b.style.translate = `${clamp(dx * 0.18, -10, 10).toFixed(1)}px ${clamp(dy * 0.25, -8, 8).toFixed(1)}px`;
  }, { passive: true });

  // Onda de luz ao carregar num botão.
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 0.5;
    const onda = document.createElement('span');
    onda.className = 'ripple';
    onda.style.width = `${d}px`;
    onda.style.height = `${d}px`;
    onda.style.left = `${e.clientX - r.left - d / 2}px`;
    onda.style.top = `${e.clientY - r.top - d / 2}px`;
    b.appendChild(onda);
    setTimeout(() => onda.remove(), 700);
  });

  /* ---------- 16. TECLADO, ARRANQUE E AJUSTES ---------- */

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (header.classList.contains('open')) abrirMenu(false);
      if (gaveta.classList.contains('on')) fecharGaveta();
      return;
    }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;

    if (lb.open) {
      if (e.key === 'ArrowRight') mostrarFoto(atual + 1);
      if (e.key === 'ArrowLeft') mostrarFoto(atual - 1);
      return;
    }
    if (!modal.open && heroVisivel) {
      if (e.key === 'ArrowRight') irPara(idx + 1);
      if (e.key === 'ArrowLeft') irPara(idx - 1);
    }
  });

  // Cliques delegados: filtros, ordenação, cartões, janelas e botões flutuantes.
  document.addEventListener('click', e => {
    const t = e.target;

    const ordenar = t.closest('[data-sort]');
    if (ordenar) {
      ordem = ordenar.dataset.sort;
      marcarChips('[data-sort]', ordenar);
      pintarModelos();
      return;
    }

    const filtrar = t.closest('[data-filter]');
    if (filtrar) {
      filtro = filtrar.dataset.filter;
      marcarChips('[data-filter]', filtrar);
      pintarModelos();
      return;
    }

    const detalhe = t.closest('[data-open]');
    if (detalhe) {
      abrirModelo(detalhe.dataset.open);
      return;
    }

    const comparar = t.closest('[data-cmp]');
    if (comparar) {
      alternarCompara(comparar.dataset.cmp);
      return;
    }

    const contato = t.closest('[data-pick]');
    if (contato) {
      fecharModal();
      escolherModelo(contato.dataset.pick);
      return;
    }

    if (t.closest('[data-compare-open]')) {
      abrirComparacao();
      return;
    }

    if (t.closest('[data-drawer-close]')) {
      fecharGaveta();
      return;
    }

    const foto = t.closest('[data-zoom]');
    if (foto) {
      abrirFoto(fotos.indexOf(foto));
      return;
    }

    if (t.closest('[data-lb-close]')) {
      lb.close();
      return;
    }
    if (t.closest('[data-lb-prev]')) {
      mostrarFoto(atual - 1);
      return;
    }
    if (t.closest('[data-lb-next]')) {
      mostrarFoto(atual + 1);
      return;
    }

    if (t.closest('[data-totop]')) {
      window.scrollTo({ top: 0, behavior: reduz.matches ? 'auto' : 'smooth' });
    }
  });

  // Ao passar para computador, fecha o menu do telemóvel.
  telemovel.addEventListener('change', () => {
    if (!telemovel.matches) abrirMenu(false);
    moverIndicador(linkAtivo);
  });
  window.addEventListener('resize', () => moverIndicador(linkAtivo), { passive: true });

  // Arranque: preparar textos, cartões, slider, contagem e revelações.
  function iniciar() {
    $$('[data-split]').forEach(dividir);

    pintarModelos();
    mostrarResultado();

    irPara(0);
    observaHero.observe(hero);

    prepararRevelacao();
    aoVer(
      $$('[data-split]').filter(el => !el.closest('.hero')),
      el => el.classList.add('is-play')
    );
    aoVer($$('[data-count]'), contador, { threshold: 0.6 });

    iniciarContagem();
    aoRolar();
    marcarSecao(null);
  }

  // Ao sair da página, para os temporizadores.
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    clearInterval(contadorT);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();