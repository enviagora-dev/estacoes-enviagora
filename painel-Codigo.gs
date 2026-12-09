/**
 * Painel de TI - Estacoes Enviagora
 * As estacoes mandam o diagnostico para um Formulario Google (sem login); este script
 * pega cada envio e atualiza uma linha por estacao na planilha. Rodar setup() uma vez.
 */
const COLUNAS = [
  ['estacao', 'Estação'], ['situacao', 'Situação'], ['quando', 'Último contato'], ['versaoPrograma', 'Versão'],
  ['zebraConectada', 'Zebra ligada'], ['papel', 'Papel da Zebra'], ['zebraDriver', 'Driver Zebra'],
  ['extensaoInstalada', 'Extensão'], ['chromeInscrito', 'Chrome gerenciado'], ['avisos', 'Avisos da última rodada'],
  ['wmsMs', 'WMS (ms)'], ['googleMs', 'Internet (ms)'], ['memoriaUsoPct', 'Memória em uso %'],
  ['discoLivreGB', 'Disco livre (GB)'], ['ligadaHaHoras', 'Ligada há (h)'], ['chromeVersao', 'Chrome'],
  ['windows', 'Windows'], ['modelo', 'Modelo'], ['serie', 'Série'], ['computador', 'Computador'],
  ['zebraImpressoras', 'Filas da Zebra'], ['acessoRemoto', 'Acesso remoto instalado']
];

function setup() {
  const ss = SpreadsheetApp.create('Painel TI - Estações Enviagora');
  const sh = ss.getSheets()[0];
  sh.setName('Estações');
  sh.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS.map(c => c[1])])
    .setFontWeight('bold').setBackground('#123336').setFontColor('#FAFAF5');
  sh.setFrozenRows(1); sh.setFrozenColumns(1);
  sh.getRange('C2:C').setNumberFormat('dd/MM HH:mm');
  // Situacao calculada: sem contato ha mais de 1h / com aviso / ok
  const regras = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('SEM CONTATO').setBackground('#F8D7DA').setFontColor('#8A1C24').setRanges([sh.getRange('B2:B')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ATENÇÃO').setBackground('#FFF3CD').setFontColor('#7A5B00').setRanges([sh.getRange('B2:B')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('OK').setBackground('#D9F2C4').setFontColor('#123336').setRanges([sh.getRange('B2:B')]).build()
  ];
  sh.setConditionalFormatRules(regras);

  const form = FormApp.create('Enviagora - Estações (envio automático)');
  form.setDescription('Uso interno: preenchido automaticamente pelas estações. Não responder.');
  try { form.setRequireLogin(false); } catch (e) {}
  form.setCollectEmail(false);
  const item = form.addParagraphTextItem().setTitle('dados');
  const pre = form.createResponse().withItemResponse(item.createResponse('X')).toPrefilledUrl();
  const campo = (pre.match(/(entry\.\d+)=X/) || [])[1];
  const envio = form.getPublishedUrl().replace(/\/viewform.*$/, '/formResponse');

  PropertiesService.getScriptProperties().setProperties({ planilha: ss.getId(), form: form.getId() });
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('aoReceber').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('aCadaHora').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('limparRespostas').timeBased().everyDays(1).atHour(4).create();

  Logger.log('PLANILHA ' + ss.getUrl());
  Logger.log('ENVIO ' + envio);
  Logger.log('CAMPO ' + campo);
}

function aoReceber(e) {
  let d;
  try { d = JSON.parse(e.response.getItemResponses()[0].getResponse()); } catch (err) { return; }
  if (!d || !d.computador) return;
  // Aviso esperado no Windows Home (imagem antes do login) nao conta como problema
  d.avisos = String(d.avisos || '').split(' | ').filter(x => x && !/Tela antes do login/i.test(x)).join(' | ');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('planilha')).getSheets()[0];
    const iComp = COLUNAS.findIndex(c => c[0] === 'computador') + 1;
    const n = sh.getLastRow();
    let linha = 0;
    if (n > 1) {
      const comps = sh.getRange(2, iComp, n - 1, 1).getValues();
      for (let i = 0; i < comps.length; i++) if (comps[i][0] === d.computador) { linha = i + 2; break; }
    }
    if (!linha) linha = n + 1;
    const valores = COLUNAS.map(([k]) => {
      if (k === 'quando') return new Date();
      if (k === 'situacao') return situacao(d);
      const v = d[k];
      if (v === true) return 'Sim';
      if (v === false) return 'NÃO';
      return v == null ? '' : v;
    });
    sh.getRange(linha, 1, 1, valores.length).setValues([valores]);
  } finally { lock.releaseLock(); }
}

function situacao(d) {
  if (d.avisos || d.zebraConectada === false || d.extensaoInstalada === false || d.chromeInscrito === false) return 'ATENÇÃO';
  return 'OK';
}

// Estacao que nao manda nada ha mais de 1h30 fica vermelha
function aCadaHora() {
  const sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('planilha')).getSheets()[0];
  const n = sh.getLastRow(); if (n < 2) return;
  const r = sh.getRange(2, 2, n - 1, 2).getValues();
  const agora = Date.now();
  const novo = r.map(([sit, q]) => [(q instanceof Date && agora - q.getTime() > 90 * 60000) ? 'SEM CONTATO' : sit]);
  sh.getRange(2, 2, n - 1, 1).setValues(novo);
}

function limparRespostas() {
  FormApp.openById(PropertiesService.getScriptProperties().getProperty('form')).deleteAllResponses();
}
