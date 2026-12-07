/**
 * Brasileirão: painel interativo como app da Web do Google Apps Script.
 * © 2026 Marcus Lima dos Santos. Todos os direitos reservados.
 *
 * O app entrega uma página pequena que, no navegador de quem abre, busca o
 * painel na pasta docs/ do repositório mlsantos92/brasileirao-monte-carlo
 * no GitHub. Atualizou o repositório, o app já mostra a versão nova.
 *
 * Como publicar:
 *   1. script.google.com > Novo projeto. Apague o conteúdo de Código.gs e cole este arquivo.
 *   2. Salve. Implantar > Nova implantação > engrenagem > App da Web.
 *      Executar como: Eu. Quem pode acessar: Qualquer pessoa. Implantar.
 *   3. Copie o link do app (termina em /exec).
 */

var BASE = 'https://raw.githubusercontent.com/mlsantos92/brasileirao-monte-carlo/main/docs/';

function doGet() {
  var pagina =
    '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><base target="_top"></head>' +
    '<body style="margin:0"><p id="carregando" style="font-family:sans-serif;padding:24px;color:#666">Carregando o painel...</p>' +
    '<script>window.__DASH_BASE__ = ' + JSON.stringify(BASE) + ';</script>' +
    '<script>' + CARREGADOR_ + '</script></body></html>';
  return HtmlService.createHtmlOutput(pagina)
    .setTitle('Brasileirão: reta final de 2026, raio-X e 2027')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Roda no navegador: lê o index.html do painel, coloca o conteúdo na página
// e executa os scripts na mesma ordem do original.
var CARREGADOR_ = '(' + function () {
  var base = window.__DASH_BASE__;
  function ler(caminho) {
    return fetch(base + caminho, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(caminho + ': HTTP ' + r.status);
      return r.text();
    });
  }
  function rodar(codigo) {
    var s = document.createElement('script');
    s.text = codigo;
    document.body.appendChild(s);
  }
  function rodarExterno(url) {
    return new Promise(function (ok, falha) {
      var s = document.createElement('script');
      s.src = url; s.onload = ok; s.onerror = function () { falha(new Error('não carregou ' + url)); };
      document.head.appendChild(s);
    });
  }
  ler('index.html').then(function (html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    document.title = doc.title;
    var scripts = Array.prototype.slice.call(doc.querySelectorAll('script'));
    scripts.forEach(function (s) { s.parentNode.removeChild(s); });
    return ler('tema.css').then(function (css) {
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      var aviso = document.getElementById('carregando'); if (aviso) aviso.remove();
      Array.prototype.slice.call(doc.body.childNodes).forEach(function (n) { document.body.appendChild(document.importNode(n, true)); });
      return scripts.reduce(function (p, s) {
        var src = s.getAttribute('src');
        return p.then(function () {
          if (!src) { rodar(s.textContent); return; }
          if (/^https?:/.test(src)) return rodarExterno(src);
          return ler(src).then(rodar);
        });
      }, Promise.resolve());
    });
  }).catch(function (e) {
    var aviso = document.getElementById('carregando') || document.body.appendChild(document.createElement('p'));
    aviso.textContent = 'Não foi possível carregar o painel: ' + e.message;
  });
} + ')();';
