/**
 * Brasileirão: painel interativo como app da Web do Google Apps Script.
 * © 2026 Marcus Lima dos Santos. Todos os direitos reservados.
 *
 * O app monta a página a partir da pasta docs/ do repositório
 * mlsantos92/brasileirao-monte-carlo no GitHub. Quando o repositório é
 * atualizado, o app mostra a versão nova em até 10 minutos (cache).
 *
 * Como publicar:
 *   1. script.google.com > Novo projeto. Apague o conteúdo de Código.gs e cole este arquivo.
 *   2. Implantar > Nova implantação > Tipo: App da Web.
 *      Executar como: Eu. Quem pode acessar: Qualquer pessoa.
 *   3. Autorize o acesso a serviços externos (o app lê os arquivos do GitHub) e copie o link do app.
 */

var BASE = 'https://raw.githubusercontent.com/mlsantos92/brasileirao-monte-carlo/main/docs/';
var CACHE_SEGUNDOS = 600;

function doGet() {
  var html = ler_('index.html');

  // Estilo e scripts entram no próprio HTML, porque o app não serve arquivos soltos.
  html = html.replace('<link rel="stylesheet" href="tema.css">', '<style>' + ler_('tema.css') + '</style>');
  html = html.replace(/<script src="js\/([^"]+)"><\/script>/g, function (_, nome) {
    return '<script>' + ler_('js/' + nome).replace(/<\/script/gi, '<\\/script') + '</script>';
  });

  // Os dados (docs/data/*.json) são lidos pelo navegador direto do GitHub.
  html = html.replace('window.__DASH_IDS__', 'window.__DASH_BASE__ = ' + JSON.stringify(BASE) + '; window.__DASH_IDS__');

  // Links do rodapé abrem fora do quadro do app.
  html = html.replace('<head>', '<head><base target="_top">');

  return HtmlService.createHtmlOutput(html)
    .setTitle('Brasileirão: reta final de 2026, raio-X e 2027')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function ler_(caminho) {
  var cache = CacheService.getScriptCache();
  var guardado = cache.get(caminho);
  if (guardado) return guardado;
  var resp = UrlFetchApp.fetch(BASE + caminho, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) {
    throw new Error('Não foi possível ler ' + caminho + ' no GitHub (HTTP ' + resp.getResponseCode() + ').');
  }
  var texto = resp.getContentText('UTF-8');
  if (texto.length < 90000) cache.put(caminho, texto, CACHE_SEGUNDOS);
  return texto;
}
