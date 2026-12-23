(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const FONE = '5511917004963';
  const LOJA = 'https://loja.nextbridgebr.com.br/produtos/';
  const wa = t => `https://wa.me/${FONE}?text=${encodeURIComponent(t)}`;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const anima = (el, quadros, ms) => { if (!calmo.matches) el.animate(quadros, { duration: ms, easing: 'cubic-bezier(.2,.7,.2,1)' }); };

  // Linha de produtos. Dados da loja e das fotos com cotas. Para incluir um item, copie um bloco.
  // l/p/a = largura, profundidade e altura em cm. div = cavidades [x, y, l, p, rótulo], em fração da base.
  const LINHA = [
    { id: 'fibra-950', chao: 'fibra', nome: 'Marmita de fibra vegetal, 3 divisões', vol: '950\u00a0ml', l: 23.8, p: 20.3, a: 4.5, n: 3, mat: 'fibra', quente: true,
      uso: 'Para pratos feitos e combos com acompanhamento separado.', loja: 'marmita-biodegradavel-c-3-compartimentos-950ml-50-unidades/',
      div: [[0, 0, .49, 1, '500 ml'], [.51, 0, .49, .45, '200 ml'], [.51, .48, .49, .52, '250 ml']] },
    { id: 'pp-1000', chao: 'pp', nome: 'Marmita de PP, 3 divisões', vol: '1.000\u00a0ml', l: 22.4, p: 22.4, a: 4.5, n: 3, mat: 'plastico', quente: true,
      uso: 'Para almoço executivo e combo completo de delivery.', loja: 'marmita-com-tampa-3-compartimentos-pp-pp-1000-ml-50-unidades/',
      div: [[0, 0, .49, .44, ''], [.51, 0, .49, .44, ''], [0, .47, 1, .53, '']] },
    { id: 'pet', chao: 'pet', nome: 'Bandeja de PET transparente', vol: '', l: 25, p: 18, a: 1, n: 1, mat: 'plastico', quente: false,
      uso: 'Para tortas frias, saladas e porções de buffet.', loja: 'recipiente-para-alimento-descartavel-pet-1800-ml-com-50-unidades/',
      div: [[0, 0, 1, 1, '']] },
    { id: 'pp-750', chao: 'pp', nome: 'Marmita de PP, 2 divisões', vol: '750\u00a0ml', l: 22.5, p: 16, a: 4.6, n: 2, mat: 'plastico', quente: true,
      uso: 'Para prato principal e acompanhamento, sem misturar.', loja: 'marmita-com-tampa-2-compartimentos-pp-pp-750-ml-50-unidades/',
      div: [[0, 0, .6, 1, ''], [.63, 0, .37, 1, '']] },
    { id: 'fibra-450', chao: 'fibra', nome: 'Marmita de fibra vegetal, 450 ml', vol: '450\u00a0ml', l: 19, p: 13, a: 4, n: 1, mat: 'fibra', quente: true,
      uso: 'Para entradas, porções, saladas pequenas e sobremesas.', loja: 'marmita-biodegradavel-de-fibra-vegetal-450-ml-com-50-unidades/',
      div: [[0, 0, 1, 1, '450 ml']] },
    { id: 'fibra-600', chao: 'fibra', nome: 'Marmita de fibra vegetal, 600 ml', vol: '600\u00a0ml', l: 19, p: 13, a: 6, n: 1, mat: 'fibra', quente: true,
      uso: 'Para lanches, acompanhamentos e pratos fitness.', loja: 'marmita-biodegradavel-de-fibra-vegetal-600-ml-50-unidades/',
      div: [[0, 0, 1, 1, '600 ml']] }
  ];
  const num = v => String(v).replace('.', ',');
  const medida = p => `${num(p.l)} × ${num(p.p)} × ${num(p.a)} cm`.replaceAll(' ', '\u00a0');

  /* ---------- a ponte ---------- */
  const roda = $('.roda'), itens = $('.itens'), N = LINHA.length;
  const imgs = LINHA.map((p, i) => {
    const m = new Image();
    m.src = `assets/img/${p.id}.webp`; m.alt = i ? '' : p.nome; m.draggable = false; m.dataset.i = i;
    m.onload = pinta;
    itens.append(m);
    return m;
  });
  let pos = calmo.matches ? 0 : -1.6, alvo = 0, vel = 0, atual = -1, quadro = 0, W, H, R, topo, larg;
  const PASSO = () => (W < 600 ? .36 : W < 1000 ? .5 : .37);
  const mod = n => ((n % N) + N) % N;

  function mede() {
    W = roda.clientWidth; H = roda.clientHeight;
    R = Math.max(W * .78, 620);
    larg = Math.min(W * (W < 600 ? .88 : W < 1000 ? .6 : .365), 600, H * 1.75);
    topo = H - (W < 600 ? 46 : 74);
    // dois crescentes, como na logo: um afina para a direita, o outro para a esquerda
    const y = x => { const d = x - W / 2; return topo + R - Math.sqrt(Math.max(0, R * R - d * d)); };
    const faixa = (x0, x1, cima, baixo) => {
      const a = [], b = [];
      for (let i = 0; i <= 60; i++) {
        const u = i / 60, x = x0 + (x1 - x0) * u;
        a.push(`${x.toFixed(1)} ${(y(x) + cima(u)).toFixed(1)}`);
        b.unshift(`${x.toFixed(1)} ${(y(x) + baixo(u)).toFixed(1)}`);
      }
      return `M${a.join('L')}L${b.join('L')}Z`;
    };
    const T = Math.max(20, Math.min(46, W * .034));
    const azul = x => T * .9 * Math.max(0, (x - W * .3) / (W * .7)) ** 1.1;
    $('.arc-a').setAttribute('d', faixa(-4, W + 4, u => { const b = azul(u * W); return b ? b + Math.min(4, b) : 0; }, u => { const b = azul(u * W); return Math.max(b + Math.min(4, b), T * (1 - u) ** .7 + b * .9); }));
    $('.arc-b').setAttribute('d', faixa(W * .3, W + 4, () => 0, u => azul(W * (.3 + .7 * u))));
    pinta();
  }
  function pinta() {
    if (!W) return;
    imgs.forEach((m, i) => {
      let d = mod(i - pos); if (d > N / 2) d -= N;
      const ang = d * PASSO(), perto = Math.min(1, Math.abs(d));
      const prop = m.naturalHeight / m.naturalWidth || .4;
      const w = Math.min(larg * (LINHA[i].l / 23.8), (topo - 14) / prop) * (1 - perto * .22), h = w * prop;
      m.style.width = w + 'px';
      m.style.transform = `translate(${W / 2 + R * Math.sin(ang) - w / 2}px,${topo + R * (1 - Math.cos(ang)) - h + 3}px) rotate(${ang}rad)`;
      m.style.visibility = Math.abs(ang) > 1.2 ? 'hidden' : 'visible';
    });
  }
  // a cor do novo material se abre a partir do alto da ponte
  const fundo = $('.fundo'), CHAO = { fibra: '#1A24C4', pp: '#FF7A3D', pet: '#E3E7FF' };
  function pintaChao(chao, seco) {
    if (!seco && document.body.dataset.ground === chao) return;
    document.body.dataset.ground = chao;
    if (seco || calmo.matches) { fundo.replaceChildren(); fundo.style.background = CHAO[chao]; return; }
    const onda = document.createElement('i');
    onda.style.background = CHAO[chao];
    fundo.append(onda);
    const y = roda.offsetTop + topo;
    onda.animate([{ clipPath: `circle(0px at 50% ${y}px)` }, { clipPath: `circle(${Math.hypot(W / 2, y) + 40}px at 50% ${y}px)` }], { duration: 620, easing: 'cubic-bezier(.3,.1,.2,1)' })
      .finished.then(() => { fundo.style.background = CHAO[chao]; onda.remove(); }, () => onda.remove());
  }
  function mostra(i) {
    if (i === atual) return;
    const antes = atual, p = LINHA[i];
    atual = i;
    pintaChao(p.chao, antes < 0);
    if (antes >= 0) anima($('.dados'), [{ opacity: 0, transform: `translateX(${mod(i - antes) > N / 2 ? -28 : 28}px)` }, { opacity: 1, transform: 'none' }], 380);
    $('.dados h2').textContent = p.nome;
    $('.dados .spec').textContent = [p.vol, medida(p)].filter(Boolean).join(', ');
    $('.dados .uso').textContent = p.uso;
    $('#hero-wa').href = wa(`Olá! Quero um orçamento: ${p.nome} (${medida(p)}).`);
    $('#hero-loja').href = LOJA + p.loja;
    imgs.forEach((m, k) => { m.alt = k === i ? LINHA[k].nome : ''; });
    $('meta[name=theme-color]').content = CHAO[p.chao];
  }
  function anda() {
    quadro = 0;
    if (!arrasta) {
      vel = (vel + (alvo - pos) * .035) * .8;
      pos += vel;
      if (calmo.matches || (Math.abs(alvo - pos) < .001 && Math.abs(vel) < .001)) { pos = alvo; vel = 0; }
      else pede();
    }
    pinta();
  }
  const pede = () => { quadro ||= requestAnimationFrame(anda); };
  function vai(n) { alvo = n; mostra(mod(n)); pede(); }

  let arrasta = null;
  roda.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrasta = { x: e.clientX, p: pos, dx: 0, t: e.timeStamp, v: 0, i: e.target.dataset.i };
    roda.setPointerCapture(e.pointerId);
  });
  roda.addEventListener('pointermove', e => {
    if (!arrasta) return;
    const dx = e.clientX - arrasta.x;
    arrasta.v = (dx - arrasta.dx) / Math.max(1, e.timeStamp - arrasta.t);
    arrasta.dx = dx; arrasta.t = e.timeStamp;
    pos = arrasta.p - dx / (R * PASSO());
    mostra(mod(Math.round(pos)));
    pede();
  });
  const solta = () => {
    if (!arrasta) return;
    const a = arrasta; arrasta = null;
    if (Math.abs(a.dx) < 6) {
      let d = a.i === undefined ? 0 : mod(+a.i - alvo); if (d > N / 2) d -= N;
      vai(alvo + d);
    } else vai(Math.round(pos - Math.max(-.9, Math.min(.9, a.v * .5))));
  };
  roda.addEventListener('pointerup', solta);
  roda.addEventListener('pointercancel', solta);
  roda.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); vai(alvo + d); }
  });
  document.querySelectorAll('.gira').forEach(b => b.addEventListener('click', () => vai(alvo + +b.dataset.d)));
  const olhaRoda = new ResizeObserver(mede); olhaRoda.observe(roda);
  vai(0);

  /* ---------- a frase que encontra a embalagem ---------- */
  const f = { t: $('#f-temp'), d: $('#f-div'), m: $('#f-mat'), v: $('#f-vol') };
  const dito = s => s.selectedOptions[0].text;
  let fotoAtual = 'fibra-950';
  function acha() {
    const serve = p => (f.t.value === 'fria' || p.quente) && (f.m.value === 'todos' || p.mat === f.m.value);
    const lista = LINHA.filter(p => serve(p) && p.n === +f.d.value);
    // comida fria sem divisão: a bandeja PET foi feita para isso
    if (f.t.value === 'fria') lista.sort((a, b) => a.quente - b.quente);
    const p = lista[0];
    const pedido = `${dito(f.t)}, ${dito(f.d)}, ${dito(f.m)}, ${dito(f.v)} unidades por mês`;
    if (p) {
      $('#r-texto').textContent = p.nome;
      $('#r-texto').append(Object.assign(document.createElement('span'), { textContent: [p.vol, medida(p)].filter(Boolean).join(', ') }));
      $('#r-outras').textContent = lista.length > 1 ? `Também serve: ${lista.slice(1).map(o => o.nome).join('; ')}.` : p.uso;
      $('#r-item').src = `assets/img/${p.id}.webp`; $('#r-item').hidden = false;
      if (p.id !== fotoAtual) {
        // a foto nova sobe sobre a anterior
        const foto = $('#r-foto'), velha = foto.cloneNode();
        velha.removeAttribute('id'); velha.alt = ''; fotoAtual = p.id;
        foto.before(velha);
        foto.src = `assets/img/mesa-${p.id}.webp`; foto.alt = `${p.nome}, servida`;
        const troca = () => { anima(foto, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], 650); setTimeout(() => velha.remove(), 700); };
        foto.decode().then(troca, troca);
        anima($('#r-item'), [{ transform: 'translateX(-30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 450);
      }
      $('#r-wa').href = wa(`Olá! Preciso de embalagem para ${pedido}. O site indicou: ${p.nome}. Podem me passar um orçamento?`);
    } else {
      const perto = LINHA.filter(serve);
      $('#r-item').hidden = true;
      $('#r-texto').textContent = 'Essa combinação não está na linha atual.';
      $('#r-outras').textContent = `${perto.length ? `O mais próximo: ${perto.map(o => o.nome).join('; ')}. ` : ''}A equipe pode consultar outras opções.`;
      $('#r-wa').href = wa(`Olá! Procuro embalagem para ${pedido}. Vocês têm alguma opção?`);
    }
  }
  $('#achar-form').addEventListener('change', acha);
  $('#achar-form').addEventListener('submit', e => e.preventDefault());
  acha();

  /* ---------- planta em escala ---------- */
  const planta = $('#planta'), real = $('#real'), ppc = $('#ppc');
  $('.linha').innerHTML = LINHA.map((p, i) => `<label><input type="radio" name="planta" value="${i}"${i ? '' : ' checked'}><b>${p.nome}</b><span>${medida(p)}, pacote com 50</span></label>`).join('');
  const COR = { fibra: ['#EBCB9F', '#D8B184', '#0B0E3F'], pp: ['#14151B', '#30323D', '#fff'], pet: ['#ffffff4d', '#ffffff2e', '#fff'] };
  planta.innerHTML = '<g class="malha"></g><rect class="peca"/><rect class="peca"/><rect class="peca"/><rect class="peca"/><g class="cotas"></g>';
  const pecas = [...planta.querySelectorAll('.peca')];
  const poe = (r, x, y, w, h, raio, cor) => Object.assign(r.style, { x: x + 'px', y: y + 'px', width: w + 'px', height: h + 'px', rx: raio + 'px', fill: cor });
  function desenha() {
    const p = LINHA[+$('.linha :checked').value], [borda, fundo, letra] = COR[p.chao];
    const LV = real.checked || innerWidth <= 1000 ? 30 : innerWidth > 1600 ? 52 : 40, AV = real.checked ? 32 : 26, x = (LV - p.l) / 2, y = (26 - p.p) / 2, m = .9;
    const li = p.l - m * 2, pi = p.p - m * 2;
    let g = '', c = '';
    for (let i = 0; i <= LV; i++) g += `<path d="M${i} 0V${AV}" stroke-opacity="${i % 5 ? .12 : .32}"/>`;
    for (let i = 0; i <= AV; i++) g += `<path d="M0 ${i}H${LV}" stroke-opacity="${i % 5 ? .12 : .32}"/>`;
    if (real.checked) g += '<rect x="1" y="26" width="8.56" height="5.4" rx=".32" fill="#fff"/><text x="1.5" y="28.9" style="fill:#1A24C4">Cartão de banco</text>';
    poe(pecas[0], x, y, p.l, p.p, 2, borda);
    pecas.slice(1).forEach((r, i) => {
      const [dx, dy, dl, dp, t] = p.div[i] || p.div[0];
      const X = x + m + dx * li, Y = y + m + dy * pi, L = dl * li, P = dp * pi;
      poe(r, X, Y, L, P, 1.4, fundo);
      r.style.opacity = p.div[i] ? 1 : 0;
      if (p.div[i] && t) c += `<text class="dentro" x="${X + L / 2}" y="${Y + P / 2 + .4}" style="fill:${letra};font-size:1.15px">${t}</text>`;
    });
    c += `<path d="M${x} ${y - .7}h${p.l}M${x} ${y - 1}v.6M${x + p.l} ${y - 1}v.6M${x - .7} ${y}v${p.p}M${x - 1} ${y}h.6M${x - 1} ${y + p.p}h.6" stroke="#fff" stroke-width=".07"/>`;
    c += `<text class="dentro" x="${LV / 2}" y="${y - 1.05}">${num(p.l)} cm</text><text class="dentro" transform="translate(${x - 1.05} ${y + p.p / 2}) rotate(-90)">${num(p.p)} cm</text>`;
    planta.setAttribute('viewBox', `0 0 ${LV} ${AV}`);
    planta.setAttribute('aria-label', `Planta: ${p.nome}, ${medida(p)}`);
    planta.style.width = real.checked ? LV * ppc.value + 'px' : '';
    $('.malha').innerHTML = g; $('.cotas').innerHTML = c;
  }
  const troca = () => { desenha(); anima($('.cotas'), [{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], 700); };
  $('.linha').addEventListener('change', troca);
  real.addEventListener('change', () => { $('.calibra').hidden = !real.checked; desenha(); });
  ppc.addEventListener('input', desenha);
  addEventListener('resize', desenha);
  desenha();

  /* ---------- o topo veste a cor da seção que está embaixo dele ---------- */
  const faixas = [...document.querySelectorAll('main > section, .pe')];
  let agendado = 0;
  const veste = () => {
    agendado = 0;
    const s = faixas.findLast(s => s.getBoundingClientRect().top <= 44) || faixas[0];
    document.body.dataset.topo = s === faixas[0] && scrollY > 24 ? 'saindo' : s.dataset.topo;
  };
  addEventListener('scroll', () => { agendado ||= requestAnimationFrame(veste); }, { passive: true });
  veste();

  /* ---------- menu, atalhos e contato ---------- */
  const menu = $('#menu'), mb = $('.menu-btn');
  const abre = v => { menu.classList.toggle('aberto', v); mb.setAttribute('aria-expanded', v); mb.textContent = v ? 'Fechar' : 'Menu'; };
  mb.addEventListener('click', () => abre(!menu.classList.contains('aberto')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) abre(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abre(false); mb.focus(); } });
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); });
  $('#contato-form').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target), emp = d.get('empresa').trim();
    const t = `Olá! Sou ${d.get('nome').trim()}${emp ? `, da ${emp}` : ''}. ${d.get('msg').trim()}`;
    if (e.submitter?.value === 'mail') location.href = `mailto:atendimento@nextbridgebr.com.br?subject=${encodeURIComponent('Contato pelo site')}&body=${encodeURIComponent(t)}`;
    else open(wa(t), '_blank', 'noopener');
  });
})();
