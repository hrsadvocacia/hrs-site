/* HRS Advocacia: comportamento comum a todas as páginas */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cada = function (sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); };

  /* ---------- Menu do celular ---------- */
  var menu = $('menu');
  if (menu && menu.showModal) {
    $('abrir').addEventListener('click', function () { menu.showModal(); });
    $('fechar').addEventListener('click', function () { menu.close(); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.close(); });
  }

  /* ---------- Estado já conhecido: quem vem do anúncio não precisa escolher ----------
     1. Link de campanha com ?uf=go, ?uf=pi ou ?uf=ma diz o estado (vale para a visita toda).
     2. Google Ads trabalhista: a campanha só aparece no Piauí e no Maranhão, então vai direto ao (86).
        Se a campanha trabalhista passar a incluir Goiás, usar ?uf=go no link dos anúncios de lá. */
  var UFS = { go: 'Goiás', pi: 'Piauí', ma: 'Maranhão' }, ufVisita = '';
  try {
    ufVisita = UFS[(new URLSearchParams(location.search).get('uf') || '').toLowerCase()] || '';
    if (ufVisita) sessionStorage.setItem('hrs_uf', ufVisita);
    else ufVisita = sessionStorage.getItem('hrs_uf') || '';
  } catch (e) { /* sem armazenamento: segue perguntando */ }
  window.HRSuf = function () {
    if (ufVisita) return ufVisita;
    var anuncio = window.HRS && window.HRS.origem().indexOf('google/ads') === 0;
    return anuncio && document.body.getAttribute('data-area') === 'trabalhista' ? 'Piauí' : '';
  };

  /* ---------- WhatsApp: pergunta o estado e abre o número certo ----------
     (86) Piauí, Maranhão e outros estados; (62) Goiás.
     Botões .js-zap abrem a escolha; data-msg vira o assunto da mensagem.
     Páginas com ferramenta própria chamam HRSfalar(mensagem).
     A conversão do Google Ads é registrada pelo rastreamento.js, só no toque do número. */
  var falar = $('falar');
  if (falar && falar.showModal) {
    window.HRSfalar = function (mensagem) {
      Array.prototype.forEach.call(falar.querySelectorAll('a'), function (a) {
        a.href = 'https://wa.me/' + a.getAttribute('data-n') + '?text=' + encodeURIComponent(mensagem);
      });
      falar.showModal();
    };
    cada('.js-zap', function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var area = document.body.getAttribute('data-area') || 'geral';
        var pagina = location.pathname.replace(/index\.html$/, '') || '/';
        var origem = window.HRS ? window.HRS.origem() : 'direto';
        window.HRSfalar('Olá! Vim pelo site do HRS Advocacia. ' + (b.getAttribute('data-msg') || 'Quero falar sobre o meu caso.') +
          '\n\n[origem: ' + origem + ' · ' + area + ' · ' + pagina + ']');
      });
    });
    falar.addEventListener('click', function (e) {
      if (e.target === falar || e.target.closest('button')) falar.close();
      else if (e.target.closest('a')) setTimeout(function () { falar.close(); }, 300);
    });
  }

  /* ---------- Entrada suave das seções e botão que acompanha ---------- */
  if ('IntersectionObserver' in window) {
    var ver = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); ver.unobserve(e.target); } });
    }, { threshold: 0.04, rootMargin: '0px 0px -5% 0px' });
    cada('.r', function (x) { ver.observe(x); });
    var zap = $('zap'), principal = document.querySelector('[data-principal]');
    if (zap && principal) {
      new IntersectionObserver(function (es) { zap.classList.toggle('some', es[0].isIntersecting); }, { rootMargin: '-68px 0px 0px 0px' }).observe(principal);
    }
  } else {
    cada('.r', function (x) { x.classList.add('on'); });
  }

  /* ---------- Formulário de contato: abre o WhatsApp do estado escolhido ---------- */
  var form = $('contactForm');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = function (id) { return ($(id).value || '').trim(); };
      var estado = v('cf-estado');
      var numero = estado === 'Goiás' ? '5562983298288' : '5586988064858';
      var texto = 'Olá! Vim pelo site do HRS Advocacia.';
      if (v('cf-nome')) texto += '\nMeu nome é ' + v('cf-nome') + '.';
      if (estado) texto += '\nFalo de: ' + estado + '.';
      if (v('cf-area')) texto += '\nAssunto: ' + v('cf-area') + '.';
      if (v('cf-msg')) texto += '\n\n' + v('cf-msg');
      if (window.HRS) {
        texto += '\n\n[origem: ' + window.HRS.origem() + ' · contato · formulario]';
        window.HRS.registrarContato({ area: 'geral' });
      }
      window.open('https://wa.me/' + numero + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    });
  }
})();
