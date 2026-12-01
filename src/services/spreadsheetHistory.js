import { randomUUID } from 'node:crypto';
import { ensure } from '../domain/errors.js';
import { periodBounds } from './indicators.js';
import { audit } from './operations.js';

export const spreadsheetHistoryType = 'planilhas_importadas';
const rule = 'planilhas_consolidadas_v1';

const selectLatest = `FROM indicador WHERE tipo=$1 AND versao_regra=$2 AND departamento_id IS NULL
  ORDER BY calculado_em DESC,id DESC LIMIT 1`;
const source = [spreadsheetHistoryType, rule];

const present = row => ({ dados: row?.detalhes ?? null, importado_em: row?.calculado_em ?? null });

export async function spreadsheetHistory(r) {
  return present(await r.one('SELECT detalhes,calculado_em ' + selectLatest, source));
}

export async function saveSpreadsheetAbsence(r, user, absenteismo) {
  const { dados } = await spreadsheetHistory(r);
  ensure(dados, 'Importe o histórico consolidado antes de atualizar o absenteísmo.', {}, 409);
  return saveSpreadsheetHistory(r, user, { ...dados, absenteismo });
}

export async function saveSpreadsheetHistory(r, user, data) {
  const overtime = periodBounds(data.horas_extras.competencia);
  const start = [overtime.inicio, `${data.turnover.ano}-01-01`, `${data.absenteismo.ano}-01-01`].sort()[0];
  const end = [overtime.fim, `${data.turnover.ano}-12-31`, `${data.absenteismo.ano}-12-31`].sort().at(-1);
  const json = JSON.stringify(data);
  const previous = await r.one('SELECT detalhes,calculado_em,detalhes=$3::jsonb AS igual ' + selectLatest, [...source, json]);
  if (previous?.igual) return { ...present(previous), criado: false };

  const revision = await r.one('SELECT versao FROM revisao_dados WHERE id=1');
  const row = await r.insert('indicador', {
    id: randomUUID(), tipo: spreadsheetHistoryType, versao_regra: rule,
    periodo_inicio: start, periodo_fim: end, revisao_dados: revision.versao,
    valor: null, numerador: '0', denominador: '0', detalhes: json,
  });
  await audit(r, user, spreadsheetHistoryType, row.id, 'criar', Object.keys(data));
  return { ...present(row), criado: true };
}
