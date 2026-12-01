const $ = (selector, root = document) => root.querySelector(selector);
const app = $('#app');
const dialog = $('#dialog');
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const brl = value => value == null ? '—' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value));
const decimal = (value, digits = 2) => value == null ? '—' : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(Number(value));
const percent = value => value == null ? 'Sem base' : decimal(value) + '%';
const date = value => value ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(String(value).slice(0, 10) + 'T12:00:00Z')) : '—';
const month = value => new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value.slice(0, 7) + '-01T12:00:00Z')).replace('.', '');
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date());
const lastMonth = new Date(); lastMonth.setUTCDate(1); lastMonth.setUTCMonth(lastMonth.getUTCMonth() - 1);
const firstMonth = new Date(lastMonth); firstMonth.setUTCMonth(firstMonth.getUTCMonth() - 5);
const state = { user: null, csrf: '', page: 'dashboard', sources: {}, absenceMonth: 11, start: firstMonth.toISOString().slice(0, 7), end: lastMonth.toISOString().slice(0, 7), dept: '', pageNumber: 1, search: '', status: '', tab: 'calculo', lookups: {}, contract: null, rows: [], request: 0 };
const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12a22 22 0 0 0 18 0M12 12v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrows: '<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',
  wallet: '<path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v12H5a3 3 0 0 1-3-3V6m18 6h-6v5h6"/><path d="M17 14.5h.01"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-12 4h.01m4 0h.01"/>',
  chart: '<path d="M3 3v18h18M7 15l5-6 4 3 5-7"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor" stroke="none"/><circle cx="16" cy="17" r="3" fill="currentColor" stroke="none"/>',
  shield: '<path d="M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7zM8 12l3 3 5-6"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1m-5 6v-3h2v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-1l2 4M4 14l2 4a7 7 0 0 0 12-1"/>',
  logout: '<path d="M9 21H3V3h6m6 4 5 5-5 5m-7-5h12"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  edit: '<path d="m16 3 5 5-12 12-6 1 1-6zM13 6l5 5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  leaf: '<path d="M20 3C9 2 2 6 5 15c8 8 17 0 15-12ZM5 20 16 8"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  book: '<path d="M12 5C8 2 2 3 2 3v17s6-1 10 2c4-3 10-2 10-2V3s-6-1-10 2zm0 0v17"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.grid}</svg>`;
const titles = { dashboard: ['Visão geral', 'Tudo o que importa sobre a sua equipe, em um só lugar.'], colaboradores: ['Colaboradores', 'Pessoas, vínculos e trajetórias que constroem a sua equipe.'], cargos: ['Cargos e salários', 'Organize funções e mantenha as faixas salariais em dia.'], departamentos: ['Departamentos', 'Uma estrutura clara para conectar pessoas e resultados.'], 'horas-extras': ['Horas extras', 'Acompanhe os saldos diários e seus valores calculados.'], movimentacoes: ['Movimentações', 'Entradas e desligamentos com histórico preservado.'], custos: ['Custos de turnover', 'Entenda o impacto financeiro dos desligamentos.'], ausencias: ['Absenteísmo', 'Registre faltas e atrasos para acompanhar a presença da equipe.'], indicadores: ['Indicadores', 'Transforme registros em informação para decidir com clareza.'], parametros: ['Parâmetros', 'Regras, calendário e bases que sustentam os cálculos.'], auditoria: ['Auditoria', 'Transparência sobre cada alteração feita no sistema.'] };
const navigation = [['dashboard', 'grid'], ['colaboradores', 'people'], ['cargos', 'briefcase'], ['departamentos', 'building'], ['horas-extras', 'clock'], ['movimentacoes', 'arrows'], ['custos', 'wallet'], ['ausencias', 'calendar'], ['indicadores', 'chart'], ['parametros', 'settings'], ['auditoria', 'shield']];
const labels = { nome: 'Nome', codigo: 'Código', nivel: 'Nível', descricao: 'Descrição', departamento_id: 'Departamento', cargo_id: 'Cargo', colaborador_id: 'Colaborador', faixa_i: 'Faixa I', faixa_ii: 'Faixa II', faixa_iii: 'Faixa III', media_salarial: 'Média salarial', salario_atual: 'Salário atual', salario_base: 'Salário de referência', salario: 'Salário', faixa: 'Faixa salarial', horas_por_dia: 'Jornada diária (h)', jornada_semanal_horas: 'Jornada semanal (h)', data_admissao: 'Admissão', data_desligamento: 'Desligamento', data_vigencia: 'Início da nova vigência', vigencia_inicio: 'Início da vigência', vigencia_fim: 'Fim da vigência', ativo: 'Cadastro ativo', status: 'Situação', data: 'Data', quantidade_horas: 'Saldo de horas', tipo: 'Tipo', percentual_adicional: 'Adicional (%)', valor_calculado: 'Valor calculado', contrato_experiencia: 'Contrato de experiência', classificacao: 'Classificação da saída', motivo: 'Motivo', minutos_atraso: 'Minutos de atraso', horas_ausentes: 'Horas ausentes', versao: 'Versão', divisor_jornada: 'Divisor de jornada (h)', percentual_semana: 'Adicional em dias úteis (%)', percentual_domingo: 'Adicional de domingo (%)', fator_produtividade: 'Fator de produtividade', dias_vaga_aberta: 'Dias de vaga aberta', dias_alta_performance: 'Dias até alta performance', percentual_baixa_produtividade: 'Baixa produtividade (%)', percentual_adaptacao: 'Adaptação (%)', rs_pessoas: 'Pessoas em R&S', rs_percentual_tempo: 'Tempo dedicado a R&S (%)', rs_salario_medio: 'Salário médio de R&S', ferramentas_ano: 'Ferramentas por ano (R$)', consultorias_ano: 'Consultorias por ano (R$)', infraestrutura_ano: 'Infraestrutura por ano (R$)', saidas_previstas_ano: 'Saídas previstas no ano', competencia: 'Competência', dias_uteis: 'Dias úteis', ano: 'Ano', total_inicial: 'Efetivo inicial', ocorrido_em: 'Data e hora', acao: 'Ação', entidade: 'Entidade', campos_alterados: 'Campos alterados', usuario_id: 'Autor', custo_total: 'Custo total', periodo_inicio: 'Início do período', periodo_fim: 'Fim do período', valor: 'Resultado', numerador: 'Numerador', denominador: 'Denominador', versao_regra: 'Regra de cálculo', revisao_dados: 'Revisão dos dados', calculado_em: 'Calculado em', detalhes: 'Memória de cálculo', entradas: 'Dados de entrada', complementares: 'Indicadores complementares', individuais: 'Resultados individuais', horas_previstas: 'Horas previstas', media_individual: 'Média individual', id: 'Identificador', registro_id: 'Registro', movimentacao_id: 'Movimentação', parametro_id: 'Parâmetro de cálculo', parametro_custo_id: 'Parâmetro de custo', criado_em: 'Criado em', custo_recrutamento: 'Recrutamento', custo_adaptacao: 'Adaptação', custo_vaga_aberta: 'Vaga aberta', custo_baixa_produtividade: 'Baixa produtividade' };
const enumLabels = { ativo: 'Ativo', desligado: 'Desligado', entrada: 'Entrada', saida: 'Desligamento', voluntario: 'Voluntário', involuntario: 'Involuntário', falta: 'Falta', atraso: 'Atraso', semana: 'Dia útil', domingo: 'Domingo', faixa_i: 'Faixa I', faixa_ii: 'Faixa II', faixa_iii: 'Faixa III', turnover_geral: 'Turnover geral', turnover_voluntario: 'Turnover voluntário', turnover_involuntario: 'Turnover involuntário', custo_turnover: 'Custo de turnover', absenteismo: 'Absenteísmo', horas_extras: 'Horas extras', criar: 'Criação', alterar: 'Alteração', excluir: 'Exclusão', seed: 'Dados iniciais' };
const label = key => labels[key] || enumLabels[key] || key.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
const moneyKeys = new Set(['faixa_i', 'faixa_ii', 'faixa_iii', 'media_salarial', 'salario_atual', 'salario_base', 'salario', 'valor_calculado', 'custo_total', 'rs_salario_medio', 'ferramentas_ano', 'consultorias_ano', 'infraestrutura_ano']);
const configs = {
  colaboradores: { path: '/colaboradores', singular: 'colaborador', columns: ['nome', 'cargo_id', 'salario_atual', 'data_admissao', 'status'], search: true, edit: true, note: 'O cadastro e a movimentação de entrada são etapas distintas. Registre a entrada em Movimentações para compor o turnover.' },
  cargos: { path: '/cargos', singular: 'cargo', columns: ['nome', 'departamento_id', 'faixa_i', 'faixa_ii', 'faixa_iii', 'media_salarial', 'ativo'], search: true, edit: true },
  departamentos: { path: '/departamentos', singular: 'departamento', columns: ['nome'] },
  'horas-extras': { path: '/horas-extras', singular: 'lançamento', columns: ['colaborador_id', 'data', 'quantidade_horas', 'tipo', 'percentual_adicional', 'valor_calculado'], dated: true, note: 'O valor é calculado com o salário e os parâmetros vigentes na data. O saldo diário pode ser positivo, negativo ou zero.' },
  movimentacoes: { path: '/movimentacoes', singular: 'movimentação', columns: ['colaborador_id', 'tipo', 'data', 'classificacao', 'contrato_experiencia'], dated: true },
  ausencias: { path: '/ausencias', singular: 'ausência', columns: ['colaborador_id', 'data', 'tipo', 'minutos_atraso', 'horas_ausentes'], dated: true },
  auditoria: { path: '/auditoria', columns: ['ocorrido_em', 'entidade', 'acao', 'campos_alterados'], dated: true, readonly: true, note: 'O histórico registra autor, momento e campos alterados, preservando o conteúdo sensível.' },
  historico: { path: '/indicadores/historico', columns: ['tipo', 'periodo_inicio', 'periodo_fim', 'valor', 'versao_regra', 'calculado_em'], dated: true, readonly: true },
  calculo: { path: '/parametros-calculo', singular: 'versão de cálculo', columns: ['versao', 'vigencia_inicio', 'divisor_jornada', 'percentual_semana', 'percentual_domingo'], note: 'As versões são imutáveis. Crie uma nova versão para mudar regras sem alterar os registros anteriores.' },
  custo: { path: '/parametros-custo', singular: 'versão de custos', columns: ['versao', 'vigencia_inicio', 'fator_produtividade', 'dias_vaga_aberta', 'saidas_previstas_ano'], note: 'Os parâmetros de custo são versionados e usados conforme a vigência do desligamento.' },
  jornada: { path: '/jornada-referencia', formPath: '/jornada-referencia/{competencia}', method: 'PUT', singular: 'referência de jornada', columns: ['competencia', 'dias_uteis'], edit: true },
  efetivo: { path: '/efetivo-referencia', formPath: '/efetivo-referencia/{ano}', method: 'PUT', singular: 'efetivo de referência', columns: ['ano', 'departamento_id', 'total_inicial'], edit: true, note: 'Informe o efetivo anterior às movimentações de janeiro. Cadastre a base global e a de cada departamento para habilitar os filtros de turnover.' },
};
let toastTimer;
function toast(message, error = false) { const el = $('#toast'); el.textContent = message; el.className = 'toast visible' + (error ? ' error' : ''); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('visible'), 5500); }
async function api(path, { method = 'GET', body, signal } = {}) {
  let response;
  try { response = await fetch('/api/v1' + path, { method, signal, credentials: 'same-origin', headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' && state.csrf ? { 'X-CSRF-Token': state.csrf } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }); }
  catch (error) { if (error.name === 'AbortError') throw error; throw new Error('Não foi possível conectar. Verifique a conexão e tente novamente.'); }
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401 && state.user && !path.startsWith('/auth/login')) { state.user = null; state.csrf = ''; state.request++; dialog.close(); renderLogin('Sua sessão terminou. Entre novamente para continuar.'); }
    const fields = Object.entries(data.erro?.campos || {}).map(([key, value]) => `${label(key)}: ${value}`).join(' ');
    const error = new Error((data.erro?.mensagem || 'Não foi possível concluir a operação.') + (fields ? ' ' + fields : ''));
    error.status = response.status;
    throw error;
  }
  return data;
}
async function all(path) {
  const items = []; let page = 1, total;
  do { const data = await api(path + '?page_size=100&page=' + page++); items.push(...data.itens); total = data.total; } while (items.length < total);
  return items;
}
async function refreshLookups() {
  const names = ['departamentos', 'cargos', 'colaboradores', 'parametros-calculo', 'parametros-custo'];
  const values = await Promise.all(names.map(name => all('/' + name)));
  names.forEach((name, index) => { state.lookups[name] = values[index]; });
}
function lookup(key, id) {
  if (!id) return key === 'departamento_id' ? 'Todos os departamentos' : '—';
  const source = { departamento_id: 'departamentos', cargo_id: 'cargos', colaborador_id: 'colaboradores', parametro_id: 'parametros-calculo', parametro_custo_id: 'parametros-custo' }[key];
  const row = state.lookups[source]?.find(item => item.id === id);
  return row?.nome || row?.versao || id;
}
const initials = name => name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
function brand() { return '<span class="brand-mark" aria-hidden="true">e.</span><div><div class="brand-name">elo<span style="color:#8ea07b">.</span></div><div class="brand-caption">gestão de pessoas</div></div>'; }
function renderLogin(message = '') {
  document.title = 'Entrar · Elo';
  app.innerHTML = `<main id="main" class="login"><section class="login-story"><a class="brand" href="#dashboard">${brand()}</a><div><h1>Mais clareza.<br>Mais conexão.<br><em>Mais pessoas.</em></h1><p>Um espaço para acompanhar sua equipe e transformar informação em boas decisões.</p><div class="login-art" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div></div><small>GRUPO 3 · COMPENSAÇÃO E INDICADORES</small></section><section class="login-panel"><div class="login-box"><div class="eyebrow">Seu espaço de trabalho</div><h2>Bom ter você por aqui.</h2><p>Entre para acompanhar os indicadores e cuidar da gestão da sua equipe.</p><form id="login-form"><div class="field"><label for="email">E-mail</label><input id="email" name="email" type="email" placeholder="seu.email@empresa.com" autocomplete="username" required maxlength="255"></div><div class="field"><label for="password">Senha</label><div class="password-wrap"><input id="password" name="senha" type="password" placeholder="Sua senha de acesso" autocomplete="current-password" required maxlength="128"><button type="button" id="toggle-password" aria-label="Mostrar senha">${icon('eye')}</button></div></div><div id="login-error" class="error-message" role="alert">${escape(message)}</div><button class="btn" type="submit">Entrar no espaço ${icon('chevron')}</button></form><div class="login-foot"><span>Acesso seguro para sua equipe</span><a href="/docs/" target="_blank" rel="noopener">Documentação ↗</a></div></div></section></main>`;
  $('#toggle-password').onclick = event => { const input = $('#password'); input.type = input.type === 'password' ? 'text' : 'password'; event.currentTarget.setAttribute('aria-label', input.type === 'password' ? 'Mostrar senha' : 'Ocultar senha'); };
  $('#login-form').onsubmit = async event => {
    event.preventDefault(); const button = $('button[type=submit]', event.target); button.disabled = true; button.textContent = 'Entrando…'; $('#login-error').textContent = '';
    try { const result = await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(event.target)) }); state.user = result.usuario; state.csrf = result.csrf_token; await initialize(); }
    catch (error) { const messageEl = $('#login-error'); if (messageEl) { messageEl.textContent = error.message; button.disabled = false; button.innerHTML = 'Entrar no espaço ' + icon('chevron'); } else toast(error.message, true); }
  };
}
function shell() {
  const user = state.user;
  app.innerHTML = `<div class="app-shell"><button class="mobile-overlay" aria-label="Fechar menu" data-action="menu"></button><aside class="sidebar" aria-label="Navegação principal"><a class="brand" href="#dashboard">${brand()}</a><div class="nav-label">ESPAÇO DE TRABALHO</div><nav>${navigation.map(([key, symbol], index) => `${index === 8 ? '<div class="nav-label">GESTÃO E CONTROLE</div>' : ''}<a class="nav-link ${key === state.page ? 'active' : ''}" href="#${key}" ${key === state.page ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${titles[key][0]}</span></a>`).join('')}</nav><div class="sidebar-bottom"><div class="sidebar-note"><strong>Decisões com mais clareza</strong>Indicadores calculados a partir dos registros da sua equipe.</div><a class="nav-link" href="/docs/" target="_blank" rel="noopener">${icon('book')}Documentação da API ↗</a><div class="user"><span class="avatar">${escape(initials(user.email))}</span><div class="user-info"><strong>${user.perfil === 'admin_rh' ? 'Administrador de RH' : 'Consulta'}</strong><small title="${escape(user.email)}">${escape(user.email)}</small></div><button class="icon-btn" data-action="logout" aria-label="Sair da conta" title="Sair">${icon('logout')}</button></div></div></aside><div class="workspace"><header class="topbar"><button class="icon-btn mobile-toggle" data-action="menu" aria-label="Abrir menu" aria-expanded="false">${icon('menu')}</button><div class="breadcrumb"><span>Espaço de trabalho</span><span>/</span><strong id="breadcrumb-title">${titles[state.page][0]}</strong></div><div class="topbar-right"><span>${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date())}</span><span><i class="live-dot"></i>Sessão ativa</span><span class="avatar">${escape(initials(user.email))}</span></div></header><main id="main" class="main" tabindex="-1"></main></div></div>`;
}
function bounds() {
  const [year, monthNumber] = state.end.split('-').map(Number);
  return { data_inicio: state.start + '-01', data_fim: state.end + '-' + new Date(Date.UTC(year, monthNumber, 0)).getUTCDate(), ...(state.dept ? { departamento_id: state.dept } : {}) };
}
function filters({ dates = true, department = true } = {}) {
  if (!dates && !department) return '';
  return `<form class="filters" id="global-filters">${dates ? `<div class="filter-group">${icon('calendar')}<input type="month" name="start" value="${state.start}" aria-label="Mês inicial" required><span>até</span><input type="month" name="end" value="${state.end}" aria-label="Mês final" required></div>` : ''}${department ? `<div class="filter-group">${icon('building')}<select name="dept" aria-label="Filtrar por departamento"><option value="">Todos os departamentos</option>${(state.lookups.departamentos || []).map(row => `<option value="${escape(row.id)}" ${row.id === state.dept ? 'selected' : ''}>${escape(row.nome)}</option>`).join('')}</select></div>` : ''}<button class="btn secondary" type="submit">Aplicar filtros</button>${dates ? `<span class="filter-tag">${icon('info')}Períodos de meses completos</span>` : ''}</form>`;
}
function heading(actions = '') {
  const [title, description] = titles[state.page];
  return `<div class="page-heading"><div><div class="eyebrow">${state.page === 'dashboard' ? 'Pessoas no centro, dados ao seu lado' : 'Seu espaço de gestão'}</div><h1>${title}${state.page === 'dashboard' ? '<span style="color:#9baa8e">.</span>' : ''}</h1><p>${description}</p></div><div class="heading-actions">${actions}</div></div>`;
}
const loading = () => '<div class="loading" role="status"><span class="spinner"></span><p>Buscando informações da sua equipe…</p></div>';
const note = text => `<div class="section-description">${icon('info')}<span>${escape(text)}</span></div>`;
const footer = () => '<footer class="page-footer"><span>Elo · Gestão de pessoas</span><span>Grupo 3 · Compensação, custos e indicadores operacionais</span></footer>';
function metric(title, value, symbol, foot, featured = false) { return `<article class="metric ${featured ? 'featured' : ''}"><div class="metric-top"><span>${title}</span><span class="metric-icon">${icon(symbol)}</span></div><div class="metric-value">${escape(value)}</div><div class="metric-foot">${escape(foot)}</div></article>`; }
function badge(value, text) { const type = ['saida', 'desligado', false, 'involuntario'].includes(value) ? 'gray' : ['falta', 'atraso', 'voluntario'].includes(value) ? 'amber' : ''; return `<span class="badge ${type}">${escape(text ?? enumLabels[value] ?? value)}</span>`; }
function formatCell(key, value, row = {}) {
  if (value == null) return key === 'departamento_id' ? 'Base global' : '<span class="muted">—</span>';
  if (key.endsWith('_id') && ['departamento_id', 'cargo_id', 'colaborador_id', 'parametro_id', 'parametro_custo_id'].includes(key)) return escape(lookup(key, value));
  if (key === 'nome' && row.cargo_id) return `<div class="person-cell"><span class="avatar">${escape(initials(value))}</span><div><strong>${escape(value)}</strong><small>${escape(lookup('cargo_id', row.cargo_id))}</small></div></div>`;
  if (key === 'nome' || key === 'versao') return `<strong>${escape(value)}</strong>`;
  if (moneyKeys.has(key) || key.startsWith('custo_')) return `<span class="numeric">${brl(value)}</span>`;
  if (key === 'valor') return escape(['custo_turnover', 'horas_extras'].includes(row.tipo) ? brl(value) : percent(value));
  if (['ativo', 'contrato_experiencia'].includes(key)) return badge(value, key === 'ativo' ? (value ? 'Ativo' : 'Inativo') : (value ? 'Sim' : 'Não'));
  if (['tipo', 'status', 'classificacao', 'acao'].includes(key)) return badge(value, enumLabels[value] || label(value));
  if (key === 'ocorrido_em' || key.endsWith('_em')) return escape(new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)));
  if (key === 'competencia') return escape(month(value));
  if (key === 'data' || key.startsWith('data_') || key.startsWith('vigencia_') || key.startsWith('periodo_')) return date(value);
  if (Array.isArray(value)) return escape(value.map(item => typeof item === 'string' ? label(item) : String(item)).join(', '));
  if (typeof value === 'object') return 'Ver detalhes';
  if (key.startsWith('percentual_')) return escape(decimal(value) + '%');
  if (['quantidade_horas', 'horas_ausentes', 'divisor_jornada', 'horas_por_dia', 'jornada_semanal_horas', 'fator_produtividade'].includes(key)) return escape(decimal(value));
  return escape(enumLabels[value] || value);
}
function currentConfig() { return state.page === 'parametros' ? configs[state.tab] : state.page === 'indicadores' ? configs.historico : configs[state.page]; }
function listQuery(config, page = state.pageNumber, size = 10) {
  return { page, page_size: size, ...(config.dated ? bounds() : state.dept && ['cargos', 'colaboradores'].includes(state.page) ? { departamento_id: state.dept } : {}), ...(config.search && state.search ? { nome: state.search } : {}), ...(state.page === 'colaboradores' && state.status ? { status: state.status } : {}) };
}
function table(config, result, { compact = false } = {}) {
  state.rows = result.itens;
  const title = compact ? 'Sua equipe' : state.page === 'parametros' ? { calculo: 'Regras de horas extras', custo: 'Regras de custo', jornada: 'Calendário de referência', efetivo: 'Efetivo de abertura' }[state.tab] : state.page === 'indicadores' ? 'Histórico de indicadores' : 'Registros';
  return `<section class="panel"><div class="panel-toolbar"><div><h2>${title}<small>${result.total} ${result.total === 1 ? 'registro' : 'registros'}</small></h2></div><div class="toolbar-tools">${config.search && !compact ? `<form id="search-form" class="search-box">${icon('search')}<input name="search" type="search" value="${escape(state.search)}" placeholder="Buscar por nome…" aria-label="Buscar por nome"><button class="sr-only" type="submit" hidden>Buscar</button></form>` : ''}${state.page === 'colaboradores' && !compact ? `<select class="filter-input" id="status-filter" aria-label="Situação do colaborador" style="width:130px;min-height:34px;padding:7px;font-size:11px"><option value="">Todas as situações</option><option value="ativo" ${state.status === 'ativo' ? 'selected' : ''}>Ativos</option><option value="desligado" ${state.status === 'desligado' ? 'selected' : ''}>Desligados</option></select>` : ''}${compact ? '<a class="btn subtle" href="#colaboradores">Ver colaboradores →</a>' : `<button class="btn secondary" data-action="export">${icon('download')}Exportar CSV</button>`}</div></div>${result.itens.length ? `<div class="table-wrap"><table><thead><tr>${config.columns.map(key => `<th scope="col">${label(key)}</th>`).join('')}<th scope="col"><span class="muted">Ações</span></th></tr></thead><tbody>${result.itens.map((row, index) => `<tr>${config.columns.map(key => `<td>${formatCell(key, row[key], row)}</td>`).join('')}<td><div class="table-actions"><button class="icon-btn" data-action="detail" data-index="${index}" ${compact ? 'data-kind="colaboradores"' : ''} title="Ver detalhes" aria-label="Ver detalhes de ${escape(row.nome || row.versao || label(row.tipo || 'registro'))}">${icon('eye')}</button>${config.edit && !compact ? `<button class="icon-btn" data-action="edit" data-index="${index}" title="Editar" aria-label="Editar ${escape(row.nome || row.competencia || row.ano)}">${icon('edit')}</button>` : ''}${state.page === 'movimentacoes' && row.tipo === 'saida' ? `<button class="icon-btn" data-action="cost" data-index="${index}" title="Consultar ou calcular custo" aria-label="Consultar ou calcular custo">${icon('wallet')}</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${icon('leaf')}<h3>Nenhum registro por aqui</h3><p>${state.search || state.dept || state.status || config.dated ? 'Experimente ajustar os filtros ou registre uma nova informação para este período.' : 'Comece cadastrando o primeiro registro para organizar a sua gestão.'}</p></div>`}${!compact ? `<div class="pagination"><span>${result.total ? `${(result.page - 1) * result.page_size + 1}–${Math.min(result.page * result.page_size, result.total)} de ${result.total} registros` : '0 registros'}</span><div><button data-action="previous" aria-label="Página anterior" ${result.page <= 1 ? 'disabled' : ''}>${icon('left')}</button><span>Página ${result.page} de ${Math.max(1, Math.ceil(result.total / result.page_size))}</span><button data-action="next" aria-label="Próxima página" ${result.page * result.page_size >= result.total ? 'disabled' : ''}>${icon('chevron')}</button></div></div>` : ''}</section>`;
}
function trendChart(series) {
  const width = 650, height = 236, left = 40, right = 20, top = 23, bottom = 38;
  const values = series.flatMap(row => [row.turnover?.valor, row.absenteismo?.valor]).filter(v => v != null).map(Number);
  const max = Math.max(10, Math.ceil(Math.max(...values, 0) / 20) * 20);
  const y = value => top + (height - top - bottom) * (1 - Number(value) / max);
  const x = index => left + (width - left - right) * (series.length === 1 ? .5 : index / (series.length - 1));
  const lines = [0, 1, 2, 3, 4].map(i => { const value = i * max / 4; return `<line x1="${left}" y1="${y(value)}" x2="${width - right}" y2="${y(value)}" stroke="#edf0e8" stroke-dasharray="3 5"/><text x="${left - 9}" y="${y(value) + 3}" text-anchor="end">${decimal(value, 0)}%</text>`; }).join('');
  const curves = [['turnover', '#285842'], ['absenteismo', '#b4cd91']].map(([key, color]) => {
    let connected = false;
    const line = series.map((row, index) => { if (row[key]?.valor == null) { connected = false; return ''; } const part = `${connected ? 'L' : 'M'}${x(index)},${y(row[key].valor)}`; connected = true; return part; }).join(' ');
    return `<path d="${line}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/>${series.map((row, index) => row[key]?.valor == null ? '' : `<circle cx="${x(index)}" cy="${y(row[key].valor)}" r="4" fill="white" stroke="${color}" stroke-width="2"><title>${escape(month(row.periodo) + ' · ' + label(key) + ': ' + percent(row[key].valor))}</title></circle>`).join('')}`;
  }).join('');
  const alt = series.map(row => `${month(row.periodo)}: turnover ${percent(row.turnover?.valor)}, absenteísmo ${percent(row.absenteismo?.valor)}`).join('. ');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(alt)}">${lines}${curves}${series.map((row, index) => `<text x="${x(index)}" y="${height - 12}" text-anchor="middle">${escape(month(row.periodo))}</text>`).join('')}</svg>`;
}
function spreadsheetTable(title, headers, rows) {
  return `<section class="panel"><div class="panel-header"><h2>${escape(title)}</h2></div><div class="table-wrap">
    <table><thead><tr>${headers.map(header => `<th scope="col">${escape(header)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(row => `<tr>${row.map(value => `<td>${escape(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </div></section>`;
}
function spreadsheetFigures(title, rows) {
  return spreadsheetTable(title, ['Indicador', 'Valor na planilha'], rows);
}
function spreadsheetCostDetail(custos, showTotals = true) {
  const totals = [
    ['Total sem a Gupy', brl(custos.total_sem_gupy)], ['Total com a Gupy', brl(custos.total_com_gupy)],
    ['Economia simulada', brl(custos.economia)],
  ];
  return spreadsheetFigures('Custo de turnover · Simulação anual Gupy', [
    ...(showTotals ? totals : []), ['Vaga em aberto', brl(custos.vaga_aberta)],
    ['Recrutamento', brl(custos.recrutamento)], ['Baixa produtividade', brl(custos.baixa_produtividade)],
    ['Adaptação', brl(custos.adaptacao)],
  ]);
}
function spreadsheetCosts(custos) {
  return `<div class="metrics" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr))">
    ${metric('Total sem a Gupy', brl(custos.total_sem_gupy), 'wallet', 'Simulação anual', true)}
    ${metric('Total com a Gupy', brl(custos.total_com_gupy), 'wallet', 'Simulação anual')}
    ${metric('Economia simulada', brl(custos.economia), 'chart', 'Diferença entre os cenários')}
    </div>${spreadsheetCostDetail(custos, false)}`;
}
function spreadsheetAbsences(data) {
  const period = index => `${data.ano}-${String(index + 1).padStart(2, '0')}`;
  const selected = data.mensal[state.absenceMonth];
  const rows = (selected.colaboradores || []).map(person => [
    person.nome, decimal(person.jornada_diaria), decimal(person.faltas, 0), decimal(person.minutos_atraso, 0),
    decimal(person.jornada_mensal), decimal(person.horas_trabalhadas), percent(person.indice),
  ]);
  const detail = rows.length ? spreadsheetTable(`Absenteísmo individual · ${month(period(state.absenceMonth))}`, [
    'Colaborador', 'Jornada diária (h)', 'Faltas', 'Atrasos (min)', 'Jornada mensal (h)', 'Horas trabalhadas', 'Índice individual',
  ], rows) : note('A planilha importada tem apenas o índice consolidado para este mês.');
  return `<div class="filters"><label for="spreadsheet-absence-month">Competência</label>
    <select id="spreadsheet-absence-month" class="filter-input">${data.mensal.map((_, index) =>
      `<option value="${index}" ${index === state.absenceMonth ? 'selected' : ''}>${escape(month(period(index)))}</option>`).join('')}</select></div>
    <div class="metrics" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr))">
    ${metric('Absenteísmo anual', percent(data.anual), 'calendar', String(data.ano), true)}
    ${metric('Absenteísmo mensal', percent(selected.indice), 'chart', month(period(state.absenceMonth)))}
    ${metric('Dias úteis', decimal(selected.dias_uteis, 0), 'calendar', month(period(state.absenceMonth)))}</div>
    ${note('Totais mensais por colaborador da planilha de absenteísmo da Convenia.')}${detail}`;
}
function spreadsheetSeries(turnover, absenteismo) {
  const periods = new Map();
  for (const [key, source] of Object.entries({ turnover, absenteismo })) {
    source.mensal.forEach((value, index) => {
      const periodo = `${source.ano}-${String(index + 1).padStart(2, '0')}`;
      const point = periods.get(periodo) || { periodo };
      point[key] = value;
      periods.set(periodo, point);
    });
  }
  return [...periods.values()].sort((a, b) => a.periodo.localeCompare(b.periodo));
}
function spreadsheetOvertime(extras) {
  return spreadsheetFigures(`Horas extras · ${month(extras.competencia)}`, [
    ['Horas trabalhadas', decimal(extras.horas_trabalhadas) + ' h'],
    ['Saldo em horas', decimal(extras.saldo_horas) + ' h'], ['Saldo em reais', brl(extras.saldo_reais)],
  ]);
}
function spreadsheetMovements(turnover) {
  const rows = turnover.mensal.map((row, index) => [
    month(turnover.ano + '-' + String(index + 1).padStart(2, '0')),
    row.entradas_experiencia, row.saidas_voluntarias, row.saidas_involuntarias,
    row.saidas_voluntarias + row.saidas_involuntarias, row.efetivo,
  ]);
  return spreadsheetTable('Movimentações mensais · Convenia · ' + turnover.ano, [
    'Competência', 'Entradas em experiência', 'Saídas voluntárias', 'Saídas involuntárias', 'Total de saídas', 'Efetivo',
  ], rows);
}
function spreadsheetDashboard({ turnover, absenteismo, horas_extras: extras, custos, salarios }) {
  const periods = spreadsheetSeries(turnover, absenteismo);
  const year = turnover.ano === absenteismo.ano ? turnover.ano : null;
  const monthly = spreadsheetTable(year ? `Série mensal de ${year}` : 'Série mensal', [
    'Competência', 'Efetivo', 'Saídas voluntárias', 'Saídas involuntárias', 'Entradas em experiência',
    'Turnover geral', 'Turnover voluntário', 'Turnover involuntário', 'Dias úteis', 'Absenteísmo',
  ], periods.map(({ periodo, turnover: t, absenteismo: a }) => [
    month(periodo), decimal(t?.efetivo, 0), decimal(t?.saidas_voluntarias, 0), decimal(t?.saidas_involuntarias, 0),
    decimal(t?.entradas_experiencia, 0), t ? percent(t.total) : '—', t ? percent(t.voluntario) : '—',
    t ? percent(t.involuntario) : '—', decimal(a?.dias_uteis, 0), a ? percent(a.indice) : '—',
  ]));
  const extraDetail = spreadsheetOvertime(extras);
  const salaryDetail = spreadsheetFigures('Resumo salarial', [
    ['Pessoas na planilha', decimal(salarios.pessoas, 0)], ['Média salarial', brl(salarios.media)],
    ['Salário mais comum', brl(salarios.moda)], ['Menor salário', brl(salarios.minimo)], ['Maior salário', brl(salarios.maximo)],
  ]);
  const roles = spreadsheetTable('Resumo por cargo', ['Cargo', 'Pessoas', 'Participação', 'Média das faixas na planilha'],
    salarios.cargos.map(cargo => [cargo.nome, decimal(cargo.pessoas, 0), percent(cargo.participacao), brl(cargo.media_faixas)]));
  return note('Valores consolidados das planilhas originais. Cada indicador mostra o período ou a simulação da sua fonte.')
    + `<div class="metrics">${metric('Turnover anual', percent(turnover.anual), 'arrows', String(turnover.ano), true)}
      ${metric('Absenteísmo anual', percent(absenteismo.anual), 'calendar', String(absenteismo.ano))}
      ${metric('Custo de turnover', brl(custos.total_sem_gupy), 'wallet', 'Simulação anual · Gupy')}
      ${metric('Saldo de horas extras', brl(extras.saldo_reais), 'clock', month(extras.competencia))}</div>
      <div style="margin-bottom:20px">${monthly}</div>
      <div class="dashboard-grid">${spreadsheetCostDetail(custos)}${extraDetail}</div>
      <div class="dashboard-grid">${roles}${salaryDetail}</div>`;
}
async function renderSpreadsheetMode(request) {
  const history = await api('/indicadores/planilhas');
  if (request !== state.request) return true;
  if (!history.dados) return false;
  const source = $('#spreadsheet-source');
  const selected = state.sources[state.page] || 'planilhas';
  source.hidden = false;
  source.innerHTML = [['planilhas', 'Planilhas importadas'], ['elo', 'Registros do Elo']].map(([key, title]) =>
    `<button class="tab ${selected === key ? 'active' : ''}" data-action="indicator-source" data-kind="${key}" aria-pressed="${selected === key}">${title}</button>`).join('');
  if (selected === 'elo') return false;
  $('#global-filters').hidden = true;
  const view = $('#view');
  if (state.page === 'custos') view.innerHTML = spreadsheetCosts(history.dados.custos);
  else if (['ausencias', 'horas-extras', 'movimentacoes'].includes(state.page)) {
    $('#main [data-action="create"]').hidden = true;
    if (state.page === 'horas-extras') view.innerHTML = spreadsheetOvertime(history.dados.horas_extras);
    else if (state.page === 'movimentacoes') view.innerHTML = spreadsheetMovements(history.dados.turnover);
    else view.innerHTML = spreadsheetAbsences(history.dados.absenteismo);
  } else view.innerHTML = spreadsheetDashboard(history.dados);
  return true;
}
async function renderDashboard(request) {
  const [dashboard, people] = await Promise.all([api('/dashboard?' + new URLSearchParams(bounds())), api('/colaboradores?' + new URLSearchParams({ page_size: 5, ...(state.dept ? { departamento_id: state.dept } : {}) }))]);
  if (request !== state.request) return;
  const latest = dashboard.series.at(-1), overtime = dashboard.totais.horas_extras;
  const turnoverCost = Number(dashboard.totais.custos), extraCost = Number(overtime.valor_horas_extras), total = turnoverCost + extraCost;
  $('#view').innerHTML = `<div class="metrics">${metric('Colaboradores ativos', decimal(state.lookups.colaboradores.filter(row => row.status === 'ativo' && row.ativo && (!state.dept || state.lookups.cargos.find(cargo => cargo.id === row.cargo_id)?.departamento_id === state.dept)).length, 0), 'people', 'Situação atual dos cadastros', true)}${metric('Turnover', percent(latest?.turnover?.valor), 'arrows', 'Referência: ' + month(state.end))}${metric('Absenteísmo', percent(latest?.absenteismo?.valor), 'calendar', 'Índice P5 · ' + month(state.end))}${metric('Custo de turnover', brl(dashboard.totais.custos), 'wallet', 'Acumulado no período selecionado')}</div><div class="dashboard-grid"><section class="panel"><div class="panel-header"><div><h2>O pulso da sua equipe</h2><p>Evolução mensal dos indicadores</p></div><div class="legend"><span><i></i>Turnover</span><span><i class="light"></i>Absenteísmo</span></div></div><div class="chart">${trendChart(dashboard.series)}</div><div class="chart-note">${icon('info')}Passe o cursor nos pontos para consultar os valores de cada mês.</div></section><section class="panel"><div class="panel-header"><div><h2>Custos em perspectiva</h2><p>Impacto operacional no período</p></div>${icon('wallet')}</div><div class="cost-summary"><div class="eyebrow">Total acompanhado</div><div class="cost-number">${brl(total)}</div><div class="cost-breakdown"><div class="cost-row"><span>Turnover</span><strong>${brl(turnoverCost)}</strong></div><div class="bar-track"><div class="bar-fill" style="width:${total ? turnoverCost / total * 100 : 0}%"></div></div><div class="cost-row"><span>Horas extras</span><strong>${brl(extraCost)}</strong></div><div class="bar-track"><div class="bar-fill lime" style="width:${total ? extraCost / total * 100 : 0}%"></div></div></div><div class="insight">${icon('leaf')}<span>${decimal(overtime.horas_extras)} horas extras no período. Consulte os lançamentos para entender a composição dos valores.</span></div></div></section></div>${table(configs.colaboradores, people, { compact: true })}`;
}
async function renderList(request, config = currentConfig()) {
  const data = await api(config.path + '?' + new URLSearchParams(listQuery(config)));
  if (request !== state.request) return;
  let summary = '';
  if (data.totais) summary = `<div class="stats-inline"><div>Horas extras<strong>${decimal(data.totais.horas_extras)} h</strong></div><div>Saldo líquido<strong>${decimal(data.totais.horas_liquidas)} h</strong></div><div>Valor de horas extras<strong>${brl(data.totais.valor_horas_extras)}</strong></div><div>Valor líquido<strong>${brl(data.totais.valor_liquido)}</strong></div></div>`;
  $('#view').innerHTML = (config.note ? note(config.note) : '') + summary + table(config, data);
}
async function renderCosts(request) {
  const [data, exits] = await Promise.all([api('/indicadores/custos?' + new URLSearchParams({ ...bounds(), page: state.pageNumber, page_size: 10 })), api('/movimentacoes?' + new URLSearchParams({ ...bounds(), tipo: 'saida', page: state.pageNumber, page_size: 10 }))]);
  if (request !== state.request) return;
  $('#view').innerHTML = `<div class="metrics">${metric('Custo de turnover', brl(data.custo_total), 'wallet', 'Acumulado no período', true)}${metric('Desligamentos', decimal(exits.total, 0), 'arrows', 'Saídas no período selecionado')}${metric('Meses com custos', decimal(data.evolucao.length, 0), 'calendar', 'Com custos associados')}${metric('Média por mês com custo', data.evolucao.length ? brl(Number(data.custo_total) / data.evolucao.length) : '—', 'chart', 'Total ÷ meses com custos')}</div>${note('Os custos são associados a cada desligamento. Use o botão de custo na linha para consultar a memória de cálculo ou calcular um custo ainda não registrado.')}<section class="panel" style="margin-bottom:20px"><div class="panel-toolbar"><h2>Evolução dos custos</h2></div>${data.evolucao.length ? `<div class="table-wrap"><table><thead><tr><th scope="col">Mês</th><th scope="col">Custo de turnover</th></tr></thead><tbody>${data.evolucao.map(row => `<tr><td>${escape(month(row.periodo))}</td><td><strong>${brl(row.custo_total)}</strong></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><p>Sem custos registrados no período.</p></div>'}</section>${table({ ...configs.movimentacoes, columns: ['colaborador_id', 'data', 'classificacao'] }, exits)}`;
  if (!data.evolucao.length && !$('#spreadsheet-source').hidden) {
    $('#view .panel-toolbar').insertAdjacentHTML('beforeend', '<button class="btn secondary" data-action="indicator-source" data-kind="planilhas">Ver simulação Gupy</button>');
  }
  // Costs uses the same exit actions as the movement screen.
  document.querySelectorAll('[data-action="detail"]').forEach(button => { button.dataset.action = 'cost'; });
}
async function renderIndicators(request) {
  const query = new URLSearchParams({ periodo: state.end, ...(state.dept ? { departamento_id: state.dept } : {}) });
  const [turnover, absence, history] = await Promise.all([api('/indicadores/turnover?' + query), api('/indicadores/absenteismo?' + query), api('/indicadores/historico?' + new URLSearchParams(listQuery(configs.historico)))]);
  if (request !== state.request) return;
  state.indicators = { turnover, absenteismo: absence };
  $('#view').innerHTML = `${note('Os cartões mostram o último mês selecionado (' + month(state.end) + '). O histórico respeita o período completo. Recalcular cria uma nova versão e preserva as anteriores.')}<div class="indicator-cards">${[['turnover', turnover, 'Turnover', 'Entradas e saídas em relação ao efetivo de referência.'], ['absenteismo', absence, 'Absenteísmo', 'Média P5 dos índices individuais com ausência.']].map(([key, item, title, description]) => `<article class="indicator-card"><div class="metric-top"><h2>${title}</h2>${icon(key === 'turnover' ? 'arrows' : 'calendar')}</div><div class="metric-value">${percent(item.valor)}</div><p>${description}<br>Regra: ${escape(item.versao_regra)}${key === 'absenteismo' ? '<br>Índice ponderado: ' + percent(item.detalhes?.complementares?.[0]?.valor) : ''}</p><button class="btn secondary" data-action="indicator-detail" data-kind="${key}">${icon('eye')}Memória de cálculo</button> <button class="btn subtle" data-action="recalculate" data-kind="${key}">${icon('refresh')}Recalcular</button></article>`).join('')}</div>${table(configs.historico, history)}`;
}
function validateRange() {
  const span = (Number(state.end.slice(0, 4)) - Number(state.start.slice(0, 4))) * 12 + Number(state.end.slice(5)) - Number(state.start.slice(5));
  if (span < 0) throw new Error('O mês inicial deve ser anterior ou igual ao mês final.');
  if (state.page === 'dashboard' && span >= 12) throw new Error('Selecione até 12 meses para a visão geral.');
}
async function renderPage() {
  const request = ++state.request;
  const main = $('#main'); if (!main || !state.user) return;
  if (state.user.perfil !== 'admin_rh') return;
  document.title = titles[state.page][0] + ' · Elo';
  $('#breadcrumb-title').textContent = titles[state.page][0];
  document.querySelectorAll('.nav-link').forEach(link => { const active = link.getAttribute('href') === '#' + state.page; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
  const config = currentConfig();
  const actions = state.page === 'dashboard' ? `<button class="btn secondary" data-action="refresh">${icon('refresh')}Atualizar</button><button class="btn" data-action="create" data-kind="colaboradores">${icon('plus')}Novo colaborador</button>` : config && !config.readonly ? `<button class="btn" data-action="create">${icon('plus')}${config.method === 'PUT' ? 'Definir referência' : 'Novo registro'}</button>` : '';
  main.innerHTML = heading(actions) + (state.page === 'parametros' ? `<div class="tabs" aria-label="Tipos de parâmetros">${[['calculo', 'Horas extras'], ['custo', 'Custos'], ['jornada', 'Dias úteis'], ['efetivo', 'Efetivo inicial']].map(([key, title]) => `<button class="tab ${key === state.tab ? 'active' : ''}" data-action="tab" data-kind="${key}" aria-pressed="${key === state.tab}">${title}</button>`).join('')}</div>` : filters({ dates: !['colaboradores', 'cargos', 'departamentos'].includes(state.page), department: !['departamentos', 'auditoria'].includes(state.page) })) + '<div id="view" aria-busy="true">' + loading() + '</div>' + footer();
  try {
    validateRange();
    if (['dashboard', 'indicadores', 'custos', 'ausencias', 'horas-extras', 'movimentacoes'].includes(state.page)) {
      main.insertAdjacentHTML('afterbegin', '<div id="spreadsheet-source" class="tabs" aria-label="Fonte dos indicadores" hidden></div>');
      if (await renderSpreadsheetMode(request)) return;
    }
    if (state.page === 'dashboard') await renderDashboard(request);
    else if (state.page === 'custos') await renderCosts(request);
    else if (state.page === 'indicadores') await renderIndicators(request);
    else await renderList(request);
  } catch (error) {
    if (request !== state.request) return;
    $('#view').innerHTML = `<section class="panel empty">${icon('info')}<h3>Não foi possível carregar</h3><p role="alert">${escape(error.message)}</p><button class="btn secondary" data-action="refresh">${icon('refresh')}Tentar novamente</button></section>`;
  } finally { if (request === state.request) $('#view')?.setAttribute('aria-busy', 'false'); }
}
function openDialog(title, description, content, actions = '') {
  dialog.innerHTML = `<div class="dialog-head"><div><h2 id="dialog-title">${escape(title)}</h2>${description ? `<p>${escape(description)}</p>` : ''}</div><button class="icon-btn" data-action="close-dialog" aria-label="Fechar janela">${icon('close')}</button></div>${content}${actions}`;
  if (!dialog.open) dialog.showModal();
}
function detailTree(data, depth = 0) {
  if (data == null) return '<span class="muted">Não informado</span>';
  if (Array.isArray(data)) return data.length ? data.map((row, index) => `<details ${depth === 0 ? 'open' : ''}><summary>${escape(row.nome || (row.colaborador_id ? lookup('colaborador_id', row.colaborador_id) : row.tipo ? label(row.tipo) : 'Registro ' + (index + 1)))}</summary>${typeof row === 'object' ? detailTree(row, depth + 1) : escape(row)}</details>`).join('') : '<span class="muted">Nenhum registro</span>';
  return `<dl class="details-list">${Object.entries(data).map(([key, value]) => `<div class="detail ${value && typeof value === 'object' ? 'wide' : ''}"><dt>${escape(label(key))}</dt><dd>${value && typeof value === 'object' ? `<details><summary>Consultar ${escape(label(key).toLowerCase())}</summary>${detailTree(value, depth + 1)}</details>` : formatCell(key, value, data)}</dd></div>`).join('')}</dl>`;
}
async function showDetails(row, kind = state.page) {
  if (!row) return;
  let content = detailTree(row);
  if (kind === 'colaboradores') {
    const history = await api('/colaboradores/' + row.id + '/historico');
    content += '<h3 class="details-section">Histórico de cargo, salário e jornada</h3>' + detailTree(history.itens);
  }
  openDialog(row.nome || row.versao || 'Detalhes do registro', 'Informações registradas e memória preservada.', '<div class="dialog-body">' + content + '</div>');
}
const selectSources = { departamento_id: 'departamentos', cargo_id: 'cargos', colaborador_id: 'colaboradores', parametro_id: 'parametros-calculo', parametro_custo_id: 'parametros-custo' };
function formField(key, schema, required, value = '', row) {
  const id = 'field-' + key;
  let input;
  const attrs = `id="${id}" name="${key}" ${required ? 'required' : ''}`;
  const source = selectSources[key];
  if (source) input = `<select ${attrs}><option value="">${required ? 'Selecione…' : key === 'departamento_id' && state.tab === 'efetivo' ? 'Base global (todos)' : 'Automático / não informado'}</option>${(state.lookups[source] || []).map(item => `<option value="${escape(item.id)}" ${item.id === value ? 'selected' : ''}>${escape(item.nome || item.versao)}${item.ativo === false ? ' (inativo)' : ''}</option>`).join('')}</select>`;
  else if (schema.enum || schema.type === 'boolean') { const values = schema.enum || [true, false]; input = `<select ${attrs}>${!required ? '<option value="">Não alterar / não informado</option>' : '<option value="">Selecione…</option>'}${values.map(item => `<option value="${escape(item)}" ${String(item) === String(value) ? 'selected' : ''}>${escape(typeof item === 'boolean' ? item ? 'Sim' : 'Não' : label(item))}</option>`).join('')}</select>`; }
  else if (['descricao', 'motivo'].includes(key)) input = `<textarea ${attrs} maxlength="${schema.maxLength || 2000}">${escape(value)}</textarea>`;
  else {
    const type = key === 'competencia' ? 'month' : schema.format === 'date' ? 'date' : schema.type === 'integer' || schema.pattern?.includes('d{1,') ? 'number' : 'text';
    const constraints = type === 'number' ? `step="${schema.type === 'integer' ? '1' : '.01'}" ${schema.minimum !== undefined ? `min="${schema.minimum}"` : key === 'quantidade_horas' ? 'min="-99.99" max="99.99"' : 'min="0"'} ${schema.maximum !== undefined ? `max="${schema.maximum}"` : ''}` : `maxlength="${schema.maxLength || 255}"`;
    input = `<input ${attrs} type="${type}" value="${escape(value)}" ${constraints} ${schema.format === 'date' && ['data', 'data_admissao', 'data_vigencia'].includes(key) ? `max="${today()}"` : ''} ${schema.example !== undefined && type !== 'date' ? `placeholder="Ex.: ${escape(schema.example)}"` : ''}>`;
  }
  const hint = key === 'data_vigencia' ? 'Obrigatória ao alterar cargo, salário ou jornada diária.' : key === 'quantidade_horas' ? 'Use horas decimais: 1,50 equivale a 1h30. Saldos negativos são permitidos.' : key === 'faixa_iii' ? 'As faixas devem estar em ordem crescente.' : key === 'motivo' ? 'Não inclua informações pessoais sensíveis.' : key === 'data_admissao' ? 'Após o cadastro, registre a entrada em Movimentações.' : '';
  return `<div class="field ${['descricao', 'motivo'].includes(key) ? 'full' : ''}" data-field="${key}"><label for="${id}">${escape(label(key))}${moneyKeys.has(key) && !label(key).includes('R$') ? ' (R$)' : ''}${required ? '<span class="required"> *</span>' : ''}</label>${input}${hint ? `<small>${hint}</small>` : ''}</div>`;
}
async function showForm(kind = state.page, row = null, custom = null) {
  const config = custom || (kind === 'parametros' ? configs[state.tab] : configs[kind]);
  const method = config.method || (row ? 'PATCH' : 'POST');
  const schemaPath = config.formPath || config.path + (row && method === 'PATCH' ? '/{id}' : '');
  const operation = state.contract.paths['/api/v1' + schemaPath]?.[method.toLowerCase()];
  if (!operation) throw new Error('Formulário indisponível para esta operação.');
  const schema = operation.requestBody?.content['application/json'].schema || { properties: {} };
  const fields = { ...schema.properties };
  const required = [...(schema.required || [])];
  for (const param of operation.parameters || []) if (param.in === 'path') { fields[param.name] = param.schema; required.push(param.name); }
  let fieldHtml = '';
  for (const [key, property] of Object.entries(fields)) {
    let value = row?.[key] ?? '';
    if (key === 'id') continue;
    if (key === 'competencia') value = String(value || state.end).slice(0, 7);
    else if (key === 'ano') value ||= Number(state.end.slice(0, 4));
    else if (key === 'data') value ||= today();
    else if (key === 'vigencia_inicio' && !row) value = today();
    else if (key === 'departamento_id' && !row) value = state.dept;
    else if (kind === 'parametros' && !row && ['calculo', 'custo'].includes(state.tab) && key !== 'versao') value ||= property.example ?? '';
    fieldHtml += formField(key, property, required.includes(key), value, row);
  }
  const title = `${row ? 'Editar' : method === 'PUT' ? 'Definir' : 'Novo registro de'} ${config.singular}`;
  openDialog(title, row && kind === 'colaboradores' ? 'Alterações de cargo, salário e jornada preservam o histórico.' : 'Preencha os campos abaixo. Os campos com * são obrigatórios.', `<form id="record-form"><div class="dialog-body"><div class="form-grid">${fieldHtml}</div><div class="error-message" id="form-error" role="alert"></div></div><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">Cancelar</button><button type="submit" class="btn">${icon('plus')}Salvar registro</button></div></form>`);
  const form = $('#record-form');
  function conditionalFields() {
    const type = form.elements.tipo?.value;
    for (const [key, visible, mandatory] of [['classificacao', type === 'saida', true], ['contrato_experiencia', type === 'entrada', false], ['minutos_atraso', type === 'atraso', true]]) {
      const wrap = $(`[data-field="${key}"]`, form); if (!wrap) continue;
      wrap.hidden = !visible; const input = $('input, select', wrap); input.disabled = !visible; input.required = visible && mandatory;
    }
  }
  conditionalFields(); form.elements.tipo?.addEventListener('change', conditionalFields);
  form.onsubmit = async event => {
    event.preventDefault(); const button = $('button[type=submit]', form); button.disabled = true; button.textContent = 'Salvando…'; $('#form-error').textContent = '';
    try {
      const body = {}, formData = new FormData(form); let path = config.formPath || config.path + (row && method === 'PATCH' ? '/' + row.id : '');
      for (const [key, value] of formData.entries()) {
        if (value === '') continue;
        if (path.includes('{' + key + '}')) { path = path.replace('{' + key + '}', encodeURIComponent(value)); continue; }
        const prop = fields[key];
        const converted = prop.type === 'integer' ? Number(value) : prop.type === 'boolean' ? value === 'true' : value.trim();
        // Only changed fields are sent on edits, so existing history is untouched
        // when the user changes an unrelated field such as the person's name.
        if (method === 'PATCH' && key !== 'data_vigencia' && String(converted) === String(row[key] ?? '')) continue;
        body[key] = converted;
      }
      if (method === 'PATCH' && !Object.keys(body).filter(key => key !== 'data_vigencia').length) throw new Error('Altere pelo menos um campo antes de salvar.');
      const saved = await api(path, { method, body });
      dialog.close(); toast(saved.avisos?.length ? 'Registro salvo. ' + saved.avisos.join(' ') : 'Registro salvo com sucesso.');
      try { await refreshLookups(); } catch (error) { toast('Registro salvo. ' + error.message, true); }
      await renderPage();
    } catch (error) { const target = $('#form-error'); if (target) { target.textContent = error.message; target.scrollIntoView({ block: 'nearest' }); button.disabled = false; button.textContent = 'Salvar registro'; } else toast(error.message, true); }
  };
}
async function showCost(row) {
  try { const cost = await api('/movimentacoes/' + row.id + '/custos'); openDialog('Custo do desligamento', lookup('colaborador_id', row.colaborador_id) + ' · ' + date(row.data), '<div class="dialog-body">' + detailTree(cost) + '</div>'); }
  catch (error) {
    // A missing cost is an expected state; any other failure must remain visible.
    if (error.status !== 404) throw error;
    openDialog('Calcular custo do desligamento', lookup('colaborador_id', row.colaborador_id) + ' · ' + date(row.data), `<div class="dialog-body">${note('O cálculo usa o salário histórico e os parâmetros de custo vigentes na data do desligamento. O resultado ficará associado a esta saída.')}<div id="cost-error" class="error-message" role="alert"></div></div>`, '<div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">Cancelar</button><button class="btn" id="calculate-cost">Calcular e registrar custo</button></div>');
    $('#calculate-cost').onclick = async event => { const button = event.currentTarget; button.disabled = true; try { await api('/movimentacoes/' + row.id + '/custos', { method: 'POST', body: {} }); await showCost(row); toast('Custo calculado e registrado.'); await renderPage(); } catch (error) { $('#cost-error').textContent = error.message; button.disabled = false; } };
  }
}
async function exportCsv() {
  let config = currentConfig();
  if (state.page === 'custos') config = { path: '/indicadores/custos', dated: true, columns: ['movimentacao_id', 'data', 'salario_base', 'custo_vaga_aberta', 'custo_baixa_produtividade', 'custo_adaptacao', 'custo_recrutamento', 'custo_total'] };
  if (!config) return;
  const button = $('[data-action="export"]'); button.disabled = true;
  try {
    const query = listQuery(config, 1, 100);
    const rows = []; let total;
    do { const result = await api(config.path + '?' + new URLSearchParams(query)); rows.push(...result.itens); total = result.total; query.page++; } while (rows.length < total);
    const cell = value => '"' + String(value ?? '').replace(/^\s*[=+\-@\t\r]/, "'$&").replaceAll('"', '""') + '"';
    const textValue = (key, value, row) => { const container = document.createElement('div'); container.innerHTML = formatCell(key, value, row); return container.textContent; };
    const csv = [config.columns.map(label).map(cell).join(';'), ...rows.map(row => config.columns.map(key => cell(textValue(key, row[key], row))).join(';'))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })); const link = document.createElement('a'); link.href = url; link.download = `elo-${state.page}-${today()}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast(`${rows.length} registros exportados.`);
  } finally { button.disabled = false; }
}
document.addEventListener('click', async event => {
  if (event.target.closest('.skip-link')) { event.preventDefault(); const main = $('#main'); main.tabIndex = -1; main.focus(); main.scrollIntoView({ block: 'start' }); return; }
  const button = event.target.closest('[data-action]'); if (!button || button.disabled) return;
  const action = button.dataset.action, row = state.rows[Number(button.dataset.index)];
  try {
    if (action === 'menu') { const expanded = $('.app-shell').classList.toggle('menu-open'); $('.mobile-toggle').setAttribute('aria-expanded', String(expanded)); }
    else if (action === 'logout') { button.disabled = true; try { await api('/auth/logout', { method: 'POST' }); state.user = null; state.csrf = ''; state.lookups = {}; state.request++; renderLogin(); } catch (error) { button.disabled = false; throw error; } }
    else if (action === 'refresh') { button.disabled = true; try { await refreshLookups(); await renderPage(); } finally { button.disabled = false; } }
    else if (action === 'create') await showForm(button.dataset.kind || state.page);
    else if (action === 'edit') await showForm(state.page, row);
    else if (action === 'detail') await showDetails(row, button.dataset.kind || state.page);
    else if (action === 'cost') await showCost(row);
    else if (action === 'close-dialog') dialog.close();
    else if (action === 'previous' || action === 'next') { state.pageNumber += action === 'next' ? 1 : -1; await renderPage(); }
    else if (action === 'tab') { state.tab = button.dataset.kind; state.pageNumber = 1; await renderPage(); }
    else if (action === 'indicator-source') { state.sources[state.page] = button.dataset.kind; await renderPage(); }
    else if (action === 'export') await exportCsv();
    else if (action === 'indicator-detail') openDialog('Memória de cálculo', label(button.dataset.kind) + ' · ' + month(state.end), '<div class="dialog-body">' + detailTree(state.indicators[button.dataset.kind]) + '</div>');
    else if (action === 'recalculate') { button.disabled = true; await api('/indicadores/recalcular', { method: 'POST', body: { tipo: button.dataset.kind, periodo: state.end, ...(state.dept ? { departamento_id: state.dept } : {}) } }); toast('Novo cálculo registrado. O histórico anterior foi preservado.'); await renderPage(); }
  } catch (error) { if (button.isConnected) button.disabled = false; toast(error.message, true); }
});
document.addEventListener('submit', event => {
  if (event.target.id === 'global-filters') {
    event.preventDefault(); const data = new FormData(event.target); const previous = { start: state.start, end: state.end, dept: state.dept };
    state.start = data.get('start') || state.start; state.end = data.get('end') || state.end; state.dept = data.get('dept') ?? state.dept;
    try { validateRange(); state.pageNumber = 1; renderPage(); } catch (error) { Object.assign(state, previous); toast(error.message, true); }
  } else if (event.target.id === 'search-form') { event.preventDefault(); state.search = new FormData(event.target).get('search').trim(); state.pageNumber = 1; renderPage(); }
});
document.addEventListener('change', async event => {
  if (event.target.id === 'status-filter') { state.status = event.target.value; state.pageNumber = 1; renderPage(); }
  else if (event.target.id === 'spreadsheet-absence-month') {
    state.absenceMonth = Number(event.target.value);
    await renderPage();
    $('#spreadsheet-absence-month')?.focus();
  }
});
document.addEventListener('input', event => { if (event.target.name === 'search' && !event.target.value && state.search) { state.search = ''; state.pageNumber = 1; renderPage(); } });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('.app-shell.menu-open')) { $('.app-shell').classList.remove('menu-open'); $('.mobile-toggle').setAttribute('aria-expanded', 'false'); $('.mobile-toggle').focus(); } });
window.addEventListener('hashchange', () => {
  const page = location.hash.slice(1); state.page = titles[page] ? page : 'dashboard'; state.pageNumber = 1; state.search = ''; state.status = '';
  if (state.user) { dialog.close(); $('.app-shell')?.classList.remove('menu-open'); $('.mobile-toggle')?.setAttribute('aria-expanded', 'false'); renderPage(); window.scrollTo({ top: 0, behavior: 'instant' }); $('#main')?.focus({ preventScroll: true }); }
});
async function initialize() {
  state.page = titles[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard';
  shell();
  if (state.user.perfil !== 'admin_rh') { $('.sidebar nav').hidden = true; $('#main').innerHTML = `<section class="panel empty">${icon('shield')}<h1>Acesso restrito</h1><p>Seu perfil não tem permissão para acessar os dados de RH. Solicite acesso ao responsável ou entre com outra conta.</p><button class="btn" data-action="logout">Sair da conta</button></section>`; return; }
  try {
    if (!state.contract) { const response = await fetch('/openapi.json', { credentials: 'same-origin' }); if (!response.ok) throw new Error('Não foi possível carregar a configuração dos formulários.'); state.contract = await response.json(); }
    await refreshLookups(); await renderPage();
  } catch (error) { if (!state.user) return; $('#main').innerHTML = `<section class="panel empty">${icon('info')}<h1>Conexão interrompida</h1><p role="alert">${escape(error.message)}</p><button class="btn" id="retry-initialize">Tentar novamente</button></section>`; $('#retry-initialize').onclick = initialize; }
}
try { const result = await api('/auth/me'); state.user = result.usuario; state.csrf = result.csrf_token; await initialize(); } catch { if (!$('#login-form')) renderLogin(); }
