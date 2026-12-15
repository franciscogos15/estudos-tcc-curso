/**
 * Plano editável. As datas moram aqui.
 * Se um bloco tiver quantidade de dias diferente da quantidade de tarefas,
 * o calendário avisa no teste — de propósito.
 */
import { eachDate, weekdaysIn } from './dates'

export const PLAN_START = '2026-12-20'
export const TRIP_START = '2026-12-20'
export const TRIP_END = '2027-01-08'
export const CURSO_FIRST_DAY = '2026-12-21'

export const MIN_TCC_TRIP = 'cerca de 30 min'
export const MIN_TCC_NORMAL = '45-60 min'
export const MIN_CURSO_HOUR = 'cerca de 1 h'
/** Aulas do curso por dia útil, na viagem e depois dela. */
export const DEFAULT_CURSO_PACE = 4

export const TCC_TOPIC =
  'Dedutibilidade tributária (IRPJ/CSLL) dos valores pagos em acordos de leniência'
export const TCC_LAWS = 'Lei 12.846/2013 · art. 47 da Lei 4.506/1964'

export const CURSO_TITLE = 'Formação Tributária'
export const CURSO_HOME = 'https://cursos.formacaotributaria.com.br'

export function productUrl(id: string): string {
  return `${CURSO_HOME}/area/conteudo/produto/${id}`
}

export const LINKS = {
  lei12846: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12846.htm',
  lei4506: 'https://www.planalto.gov.br/ccivil_03/leis/l4506.htm',
  portaria: 'https://basedeconhecimento.cgu.gov.br/items/0a716262-1022-4f10-874c-eb2026fffa12',
  arlaAcordo:
    'https://www.gov.br/cgu/pt-br/assuntos/integridade-privada/acordo-leniencia/acordos-firmados/Arla-Acordo-de-Leniencia.pdf',
  arlaAnexo:
    'https://www.gov.br/cgu/pt-br/assuntos/integridade-privada/acordo-leniencia/acordos-firmados/Arla-anexoII',
  acordosCgu: 'https://www.gov.br/cgu/pt-br/assuntos/integridade-privada/acordo-leniencia/acordos-celebrados',
  estg: 'https://www.gesetze-im-internet.de/estg/__4.html',
  treas: 'https://www.ecfr.gov/current/title-26/section-1.162-21',
  ocde: 'https://legalinstruments.oecd.org/en/instruments/OECD-LEGAL-0371',
  zotero: 'https://www.zotero.org/download/',
} as const

export const EXAMS = [{ date: '2027-03-14', name: 'TJSP', short: 'TJSP' }] as const

export const SECTIONS = [
  { id: '2.1', title: 'Despesa e ilicitude', feeds: 'Schoueri & Galdino e o bloco opcional' },
  { id: '2.2', title: 'O acordo de leniência', feeds: 'Simão/Vianna e os guias da CGU' },
  { id: '2.3', title: 'As parcelas pagas no acordo', feeds: 'Portaria 1/2025, Arla e a tabela' },
  { id: '2.4', title: 'Direito comparado', feeds: 'EStG, Treas. Reg. e a recomendação da OCDE' },
] as const

export const methodSteps = [
  'Leia o trecho do dia por inteiro, sem anotar ainda.',
  'Em seguida faça o fichamento. Na viagem, meia página basta.',
  'No alto de cada nota, escreva o capítulo que ela alimenta (a tag Alimenta 2.x).',
]

export const zoteroSteps = [
  'Instale o Zotero no computador. No iPhone, a instalação pode ficar para quando você quiser.',
  'Instale o conector no navegador em que você baixa os PDFs.',
  'Crie uma coleção com o nome TCC e guarde nela os textos deste plano.',
]

export type CheckRef = { id: string; label: string }

export type TccChunk = {
  title: string
  detail: string
  short: string
  rowLabel: string
  tag?: string
  optional?: boolean
  readingId?: string
  anchor: string
  href?: string
  hrefLabel?: string
  footnote?: string
  checks: CheckRef[]
}

export type Reading = {
  id: string
  anchor: string
  indexLabel: string
  title: string
  tag: string
  optional?: boolean
  orientacao: string
  checks: CheckRef[]
  extras?: { id: string; label: string; detail: string }[]
  table?: 'pagamento' | 'comparado'
}

export const readings: Reading[] = [
  {
    id: 'r1',
    anchor: 'leitura-r1',
    indexLabel: 'Leitura 1',
    title: 'Schoueri & Galdino — Dedutibilidade de despesas com atividades ilícitas',
    tag: 'Alimenta 2.1',
    orientacao:
      'Leia procurando a tese sobre deduzir despesa quando há ilicitude. No fichamento, separe pergunta, resposta dos autores, fundamento e um exemplo. No alto da nota: Alimenta 2.1. Na viagem, o fichamento curto (meia página) basta.',
    checks: [
      { id: 'tcc.r1.lido', label: 'Lido' },
      { id: 'tcc.r1.ficha', label: 'Fichamento feito?' },
    ],
  },
  {
    id: 'r2',
    anchor: 'leitura-r2',
    indexLabel: 'Leitura 2',
    title: 'Simão/Vianna — O acordo de leniência na Lei Anticorrupção',
    tag: 'Alimenta 2.2',
    orientacao:
      'Mapeie o acordo de leniência da Lei 12.846/2013: quem faz, o que a empresa admite e o que ela paga. O detalhe de cada rubrica fica para a leitura 3. Tag: Alimenta 2.2. Os guias da CGU são opcionais, só para vocabulário se sobrar fôlego.',
    checks: [
      { id: 'tcc.r2.lido', label: 'Lido' },
      { id: 'tcc.r2.ficha', label: 'Fichamento feito?' },
    ],
    extras: [
      {
        id: 'tcc.r2.guias',
        label: 'Guias da CGU sobre acordo de leniência',
        detail: 'Opcional. Use para o vocabulário do procedimento, sem decorar o guia.',
      },
    ],
  },
  {
    id: 'r3',
    anchor: 'leitura-r3',
    indexLabel: 'Leitura 3',
    title: 'Portaria CGU/AGU nº 1/2025 e o acordo de leniência da Arla (Anexo II)',
    tag: 'Alimenta 2.3',
    orientacao:
      'A portaria é o procedimento. O Anexo II da Arla é um acordo de verdade: nele aparecem multa, dívida e instruções de pagamento. Monte a tabela com uma linha por rubrica (multa, ressarcimento, lucro ou vantagem, e o que mais surgir). Em cada linha, anote onde está no texto e a pergunta que a rubrica abre para o 2.3. Brigagão e Gelbcke são opcionais.',
    checks: [
      { id: 'tcc.r3.lido', label: 'Lido' },
      { id: 'tcc.r3.ficha', label: 'Fichamento feito?' },
    ],
    extras: [
      { id: 'tcc.r3.brigagao', label: 'Brigagão', detail: 'Opcional. Olhar contábil sobre as rubricas.' },
      { id: 'tcc.r3.gelbcke', label: 'Gelbcke', detail: 'Opcional. Olhar contábil sobre as rubricas.' },
    ],
    table: 'pagamento',
  },
  {
    id: 'r4',
    anchor: 'leitura-r4',
    indexLabel: 'Bloco 4',
    title: 'Bloco opcional de doutrina e parecer',
    tag: 'Alimenta 2.1',
    optional: true,
    orientacao:
      'Bloco pulável. Serve para engrossar o 2.1. Se as leituras 1 a 3 estiverem atrasadas, pule estes textos e use 21/01 e 22/01 para recuperar.',
    checks: [
      { id: 'tcc.r4.moreira', label: 'Moreira/Antunes' },
      { id: 'tcc.r4.parecer', label: 'Parecer Normativo CST 61/1979' },
      { id: 'tcc.r4.andrade', label: 'Larissa Andrade' },
      { id: 'tcc.r4.alencar', label: 'Alencar' },
      { id: 'tcc.r4.lacaz', label: 'Lacaz Martins' },
    ],
  },
  {
    id: 'r5',
    anchor: 'leitura-r5',
    indexLabel: 'Leitura 5',
    title: 'Direito comparado — EStG § 4 Abs. 5 Nr. 8 e Treas. Reg. § 1.162-21',
    tag: 'Alimenta 2.4',
    orientacao:
      'Fichamento em três colunas: Brasil, Alemanha e Estados Unidos. Extraia a regra, o que ela recusa deduzir e o que você compara com o acordo de leniência. A recomendação da OCDE de 2009 (medidas tributárias contra o suborno) é opcional. Tag: Alimenta 2.4.',
    checks: [
      { id: 'tcc.r5.lido', label: 'Lido' },
      { id: 'tcc.r5.ficha', label: 'Fichamento feito?' },
    ],
    extras: [
      {
        id: 'tcc.r5.ocde',
        label: 'Recomendação OCDE de 2009',
        detail: 'Opcional. OECD/LEGAL/0371, medidas tributárias contra o suborno de funcionário público estrangeiro.',
      },
    ],
    table: 'comparado',
  },
  {
    id: 'r6',
    anchor: 'leitura-r6',
    indexLabel: 'Capítulo 2',
    title: 'Roteiro do capítulo 2 (seções 2.1 a 2.4)',
    tag: 'Alimenta 2.1 a 2.4',
    orientacao:
      'Um mapa, não o texto do capítulo. Cada seção fica com uma frase-tese, a lista do que já está fichado e o que ainda falta.',
    checks: [
      { id: 'tcc.r6.21', label: '2.1 Despesa e ilicitude' },
      { id: 'tcc.r6.22', label: '2.2 O acordo de leniência' },
      { id: 'tcc.r6.23', label: '2.3 As parcelas pagas' },
      { id: 'tcc.r6.24', label: '2.4 Direito comparado' },
    ],
  },
]

function tripChunks(
  total: number,
  title: string,
  short: string,
  idPrefix: string,
  readingId: string,
  anchor: string,
  tag: string,
  focuses: string[],
): TccChunk[] {
  if (focuses.length !== total) {
    throw new Error(`${readingId}: ${focuses.length} focos para ${total} trechos`)
  }
  return focuses.map((focus, index) => {
    const n = index + 1
    return {
      title,
      short: `${short} ${n}`,
      rowLabel: `Trecho ${n} de ${total} — ${focus}`,
      detail: `Trecho ${n} de ${total} · cerca de 10-15 páginas. ${focus}.`,
      tag,
      readingId,
      anchor,
      checks: [{ id: `${idPrefix}.${n}`, label: 'Fiz o trecho de hoje' }],
    }
  })
}

const r1Trip = tripChunks(
  8,
  'Schoueri & Galdino',
  'Schoueri',
  'tcc.chunk.r1',
  'r1',
  'leitura-r1',
  'Alimenta 2.1',
  [
    'Problema e recorte: o que o texto pergunta sobre deduzir despesa ligada a ato ilícito',
    'Conceito de despesa e o limite da atividade ilícita',
    'Argumentos a favor e contra a dedução',
    'Efeitos no IRPJ e na CSLL, como o texto apresenta',
    'Fichamento curto: tese e fundamentos',
    'Fichamento: trechos que entram na seção 2.1',
    'Dúvidas que ficaram em aberto',
    'Fechamento da leitura 1',
  ],
)
r1Trip[7].checks.push(
  { id: 'tcc.r1.lido', label: 'Lido' },
  { id: 'tcc.r1.ficha', label: 'Fichamento feito?' },
)

const r2Trip = tripChunks(
  7,
  'Simão/Vianna',
  'Simão',
  'tcc.chunk.r2',
  'r2',
  'leitura-r2',
  'Alimenta 2.2',
  [
    'O que é o acordo de leniência na Lei 12.846/2013',
    'Requisitos, efeitos e quem celebra',
    'O que a pessoa jurídica se obriga a pagar',
    'Como o texto separa multa, ressarcimento e outras parcelas',
    'Fichamento curto do acordo',
    'O que dessa nota entra na seção 2.2',
    'Fechamento da leitura 2',
  ],
)
r2Trip[6].checks.push(
  { id: 'tcc.r2.lido', label: 'Lido' },
  { id: 'tcc.r2.ficha', label: 'Fichamento feito?' },
)

export const tripTccChunks: TccChunk[] = [...r1Trip, ...r2Trip]

export const laterBlocks: { id: string; start: string; end: string; days: TccChunk[] }[] = [
  {
    id: 'r3',
    start: '2027-01-09',
    end: '2027-01-15',
    days: [
      {
        title: 'Portaria CGU/AGU nº 1/2025',
        short: 'Portaria 1',
        rowLabel: 'Objeto e requisitos',
        detail: 'Leia o objeto, o âmbito e os requisitos do acordo. Marque o que muda o vocabulário da leitura 2.',
        tag: 'Alimenta 2.3',
        readingId: 'r3',
        anchor: 'leitura-r3',
        href: LINKS.portaria,
        hrefLabel: 'Abrir a portaria',
        checks: [{ id: 'tcc.chunk.r3.1', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Portaria CGU/AGU nº 1/2025',
        short: 'Portaria 2',
        rowLabel: 'Negociação e celebração',
        detail: 'Siga o caminho da negociação até a celebração e o acompanhamento. Anote prazos e papéis da CGU e da AGU.',
        tag: 'Alimenta 2.3',
        readingId: 'r3',
        anchor: 'leitura-r3',
        href: LINKS.portaria,
        hrefLabel: 'Abrir a portaria',
        checks: [{ id: 'tcc.chunk.r3.2', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Portaria CGU/AGU nº 1/2025',
        short: 'Portaria 3',
        rowLabel: 'Cláusulas de pagamento',
        detail: 'Foque nas cláusulas que falam de valor, multa, reparação e destinação. É o gancho da tabela.',
        tag: 'Alimenta 2.3',
        readingId: 'r3',
        anchor: 'leitura-r3',
        href: LINKS.portaria,
        hrefLabel: 'Abrir a portaria',
        checks: [{ id: 'tcc.chunk.r3.3', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Acordo de leniência da Arla (Anexo II)',
        short: 'Arla',
        rowLabel: 'Leitura do Anexo II',
        detail:
          'Leia o demonstrativo da multa, da dívida e das instruções de pagamento. A tabela de rubricas é o trecho de amanhã.',
        tag: 'Alimenta 2.3',
        readingId: 'r3',
        anchor: 'leitura-r3',
        href: LINKS.arlaAnexo,
        hrefLabel: 'Abrir o Anexo II',
        checks: [{ id: 'tcc.chunk.r3.4', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Tabela das rubricas',
        short: 'Tabela',
        rowLabel: 'Multa, ressarcimento, lucro ou vantagem',
        detail:
          'Preencha a tabela da leitura 3: multa, ressarcimento, lucro ou vantagem, e qualquer outra rubrica do anexo. Anote onde está no texto e a pergunta que ela abre para o 2.3.',
        tag: 'Alimenta 2.3',
        readingId: 'r3',
        anchor: 'leitura-r3',
        checks: [{ id: 'tcc.chunk.r3.5', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Fechar o fichamento da leitura 3',
        short: 'Fecha 3',
        rowLabel: 'Revisão da portaria e da tabela',
        detail: 'Releia o que marcou. Se a portaria e o Anexo II estiverem lidos, marque Lido e Fichamento feito.',
        tag: 'Alimenta 2.3',
        readingId: 'r3',
        anchor: 'leitura-r3',
        checks: [
          { id: 'tcc.chunk.r3.6', label: 'Fiz o trecho de hoje' },
          { id: 'tcc.r3.lido', label: 'Lido' },
          { id: 'tcc.r3.ficha', label: 'Fichamento feito?' },
        ],
      },
      {
        title: 'Opcionais: Brigagão e Gelbcke',
        short: 'Opcional',
        rowLabel: 'Brigagão e Gelbcke',
        detail: 'Olhar contábil sobre as rubricas. Se estiver atrasado nas leituras 1 a 3, pule os dois.',
        tag: 'Alimenta 2.3',
        optional: true,
        readingId: 'r3',
        anchor: 'leitura-r3',
        footnote: 'Este dia é pulável.',
        checks: [
          { id: 'tcc.r3.brigagao', label: 'Li Brigagão' },
          { id: 'tcc.r3.gelbcke', label: 'Li Gelbcke' },
        ],
      },
    ],
  },
  {
    id: 'r4',
    start: '2027-01-16',
    end: '2027-01-22',
    days: [
      {
        title: 'Moreira/Antunes',
        short: 'Moreira',
        rowLabel: 'Moreira/Antunes',
        detail: 'Texto opcional para o 2.1. Anote só o que dialoga com Schoueri & Galdino.',
        tag: 'Alimenta 2.1',
        optional: true,
        readingId: 'r4',
        anchor: 'leitura-r4',
        footnote: 'Bloco pulável.',
        checks: [{ id: 'tcc.r4.moreira', label: 'Li Moreira/Antunes' }],
      },
      {
        title: 'Parecer Normativo CST 61/1979',
        short: 'CST 61',
        rowLabel: 'Parecer Normativo CST 61/1979',
        detail: 'Opcional. Fichamento curto do que o parecer trata como indedutível.',
        tag: 'Alimenta 2.1',
        optional: true,
        readingId: 'r4',
        anchor: 'leitura-r4',
        footnote: 'Bloco pulável.',
        checks: [{ id: 'tcc.r4.parecer', label: 'Li o parecer' }],
      },
      {
        title: 'Larissa Andrade',
        short: 'Andrade',
        rowLabel: 'Larissa Andrade',
        detail: 'Opcional. Marque o que entra na seção 2.1 e o que você deixa de lado.',
        tag: 'Alimenta 2.1',
        optional: true,
        readingId: 'r4',
        anchor: 'leitura-r4',
        footnote: 'Bloco pulável.',
        checks: [{ id: 'tcc.r4.andrade', label: 'Li Larissa Andrade' }],
      },
      {
        title: 'Alencar',
        short: 'Alencar',
        rowLabel: 'Alencar',
        detail: 'Opcional. Mesmo critério: só o que alimenta o 2.1.',
        tag: 'Alimenta 2.1',
        optional: true,
        readingId: 'r4',
        anchor: 'leitura-r4',
        footnote: 'Bloco pulável.',
        checks: [{ id: 'tcc.r4.alencar', label: 'Li Alencar' }],
      },
      {
        title: 'Lacaz Martins',
        short: 'Lacaz',
        rowLabel: 'Lacaz Martins',
        detail: 'Opcional. Feche ou pule o bloco de doutrina neste dia.',
        tag: 'Alimenta 2.1',
        optional: true,
        readingId: 'r4',
        anchor: 'leitura-r4',
        footnote: 'Bloco pulável.',
        checks: [{ id: 'tcc.r4.lacaz', label: 'Li Lacaz Martins' }],
      },
      {
        title: 'Recuperação',
        short: 'Recuperar',
        rowLabel: 'Leituras 1 a 3 em dia',
        detail: 'Volte ao que ficou sem Lido ou sem fichamento nas leituras 1, 2 e 3. Se estiver em dia, o dia é livre.',
        readingId: 'catchup',
        anchor: 'leituras',
        footnote: 'Dia de recuperação, não é texto novo.',
        checks: [{ id: 'tcc.catchup.1', label: 'Fiz a recuperação de hoje' }],
      },
      {
        title: 'Recuperação',
        short: 'Recuperar',
        rowLabel: 'Segundo dia para as leituras 1 a 3',
        detail: 'Segundo dia para fechar pendência das leituras 1 a 3, ou descanso se elas já estiverem feitas.',
        readingId: 'catchup',
        anchor: 'leituras',
        footnote: 'Dia de recuperação, não é texto novo.',
        checks: [{ id: 'tcc.catchup.2', label: 'Fiz a recuperação de hoje' }],
      },
    ],
  },
  {
    id: 'r5',
    start: '2027-01-23',
    end: '2027-01-29',
    days: [
      {
        title: 'EStG § 4 Abs. 5 Nr. 8',
        short: 'EStG',
        rowLabel: 'Leitura do dispositivo alemão',
        detail: 'Leia o § 4, Abs. 5, Nr. 8. Extraia a regra de não dedução, sem traduzir o dispositivo inteiro.',
        tag: 'Alimenta 2.4',
        readingId: 'r5',
        anchor: 'leitura-r5',
        href: LINKS.estg,
        hrefLabel: 'Abrir o EStG § 4',
        checks: [{ id: 'tcc.chunk.r5.1', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Coluna Alemanha',
        short: 'Alemanha',
        rowLabel: 'Ficha da Alemanha',
        detail: 'Preencha a coluna Alemanha: regra, o que não se deduz, consequência e o que levar para o 2.4.',
        tag: 'Alimenta 2.4',
        readingId: 'r5',
        anchor: 'leitura-r5',
        checks: [{ id: 'tcc.chunk.r5.2', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Treas. Reg. § 1.162-21',
        short: 'EUA',
        rowLabel: 'Leitura do regulamento americano',
        detail: 'Leia o § 1.162-21. Extraia o que deixa de ser dedutível (multa, penalidade e afins).',
        tag: 'Alimenta 2.4',
        readingId: 'r5',
        anchor: 'leitura-r5',
        href: LINKS.treas,
        hrefLabel: 'Abrir o § 1.162-21',
        checks: [{ id: 'tcc.chunk.r5.3', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Coluna Estados Unidos',
        short: 'Coluna EUA',
        rowLabel: 'Ficha dos Estados Unidos',
        detail: 'Preencha a coluna Estados Unidos com o mesmo roteiro da coluna alemã.',
        tag: 'Alimenta 2.4',
        readingId: 'r5',
        anchor: 'leitura-r5',
        checks: [{ id: 'tcc.chunk.r5.4', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Coluna Brasil',
        short: 'Brasil',
        rowLabel: 'Ficha do Brasil',
        detail: 'Monte a coluna Brasil com o que você já fichou nas seções 2.1 a 2.3. Ainda é mapa, não conclusão fechada.',
        tag: 'Alimenta 2.4',
        readingId: 'r5',
        anchor: 'leitura-r5',
        checks: [{ id: 'tcc.chunk.r5.5', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Comparar as três colunas',
        short: '3 colunas',
        rowLabel: 'Brasil, Alemanha e Estados Unidos',
        detail: 'Leia as três colunas juntas e marque Lido e Fichamento feito se a ficha estiver utilizável no 2.4.',
        tag: 'Alimenta 2.4',
        readingId: 'r5',
        anchor: 'leitura-r5',
        checks: [
          { id: 'tcc.chunk.r5.6', label: 'Fiz o trecho de hoje' },
          { id: 'tcc.r5.lido', label: 'Lido' },
          { id: 'tcc.r5.ficha', label: 'Fichamento feito?' },
        ],
      },
      {
        title: 'Recomendação OCDE de 2009',
        short: 'OCDE',
        rowLabel: 'OCDE, opcional',
        detail:
          'Opcional. Recommendation on Tax Measures for Further Combating Bribery (OECD/LEGAL/0371, 25/05/2009). Use se quiser um quarto ponto na comparação.',
        tag: 'Alimenta 2.4',
        optional: true,
        readingId: 'r5',
        anchor: 'leitura-r5',
        href: LINKS.ocde,
        hrefLabel: 'Abrir a recomendação',
        footnote: 'Pode pular e encerrar o fichamento nas três colunas.',
        checks: [{ id: 'tcc.r5.ocde', label: 'Li a recomendação' }],
      },
    ],
  },
  {
    id: 'r6',
    start: '2027-01-30',
    end: '2027-02-05',
    days: [
      {
        title: 'Esboço da seção 2.1',
        short: '2.1',
        rowLabel: 'Frase-tese e textos do 2.1',
        detail: 'Uma frase-tese, os fichamentos que entram e o que falta. Despesa e ilicitude.',
        tag: 'Alimenta 2.1',
        readingId: 'r6',
        anchor: 'leitura-r6',
        checks: [{ id: 'tcc.r6.21', label: 'Fiz o esboço de hoje' }],
      },
      {
        title: 'Esboço da seção 2.2',
        short: '2.2',
        rowLabel: 'Frase-tese e textos do 2.2',
        detail: 'O acordo de leniência: o que já está fichado e o que ainda precisa de fonte.',
        tag: 'Alimenta 2.2',
        readingId: 'r6',
        anchor: 'leitura-r6',
        checks: [{ id: 'tcc.r6.22', label: 'Fiz o esboço de hoje' }],
      },
      {
        title: 'Esboço da seção 2.3',
        short: '2.3',
        rowLabel: 'Frase-tese e textos do 2.3',
        detail: 'As parcelas do acordo, com a tabela da Arla à mão.',
        tag: 'Alimenta 2.3',
        readingId: 'r6',
        anchor: 'leitura-r6',
        checks: [{ id: 'tcc.r6.23', label: 'Fiz o esboço de hoje' }],
      },
      {
        title: 'Esboço da seção 2.4',
        short: '2.4',
        rowLabel: 'Frase-tese e textos do 2.4',
        detail: 'O comparado em uma frase e o que cada coluna sustenta.',
        tag: 'Alimenta 2.4',
        readingId: 'r6',
        anchor: 'leitura-r6',
        checks: [{ id: 'tcc.r6.24', label: 'Fiz o esboço de hoje' }],
      },
      {
        title: 'Encadear 2.1 a 2.4',
        short: 'Encadear',
        rowLabel: 'Ordem do capítulo',
        detail: 'Veja se a ordem 2.1 → 2.2 → 2.3 → 2.4 conta a história do capítulo. Ajuste títulos se precisar.',
        tag: 'Alimenta 2.1 a 2.4',
        readingId: 'r6',
        anchor: 'leitura-r6',
        checks: [{ id: 'tcc.chunk.r6.5', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Lacunas do roteiro',
        short: 'Lacunas',
        rowLabel: 'O que cada leitura alimenta',
        detail: 'Liste o que falta e a tag de cada nota que ainda não aponta para uma seção.',
        tag: 'Alimenta 2.1 a 2.4',
        readingId: 'r6',
        anchor: 'leitura-r6',
        checks: [{ id: 'tcc.chunk.r6.6', label: 'Fiz o trecho de hoje' }],
      },
      {
        title: 'Fechar o roteiro do capítulo 2',
        short: 'Roteiro',
        rowLabel: 'Mapa final das quatro seções',
        detail: 'O roteiro fica utilizável: quatro seções, uma frase cada, fontes ao lado. O capítulo em si fica para depois.',
        tag: 'Alimenta 2.1 a 2.4',
        readingId: 'r6',
        anchor: 'leitura-r6',
        checks: [{ id: 'tcc.chunk.r6.7', label: 'Fiz o trecho de hoje' }],
      },
    ],
  },
]

export type TccEntry = TccChunk & { date: string }

export function buildTccCalendar(): TccEntry[] {
  const studyDays = weekdaysIn(TRIP_START, TRIP_END)
  if (studyDays.length !== tripTccChunks.length) {
    throw new Error(
      `A viagem tem ${studyDays.length} dias úteis e ${tripTccChunks.length} trechos de TCC. Ajuste TRIP_START/TRIP_END ou a lista de trechos.`,
    )
  }
  const entries: TccEntry[] = studyDays.map((date, index) => ({ ...tripTccChunks[index], date }))
  for (const block of laterBlocks) {
    const dates = eachDate(block.start, block.end)
    if (dates.length !== block.days.length) {
      throw new Error(
        `Bloco ${block.id}: ${dates.length} dias (${block.start} a ${block.end}) e ${block.days.length} tarefas.`,
      )
    }
    dates.forEach((date, index) => entries.push({ ...block.days[index], date }))
  }
  return entries
}

export const setupChecks: CheckRef[] = [
  { id: 'tcc.metodo', label: 'Li o método' },
  { id: 'tcc.zotero.app', label: 'Zotero e o conector instalados' },
  { id: 'tcc.zotero.colecao', label: 'Coleção TCC criada' },
]

export const library = [
  { id: 'bib.voronoff', label: 'Voronoff' },
  { id: 'bib.palma', label: 'Palma' },
  { id: 'bib.rosenvald', label: 'Rosenvald' },
  { id: 'bib.amaral', label: 'Amaral/Bechara' },
  { id: 'bib.mariz', label: 'Mariz' },
  { id: 'bib.adamy', label: 'Adamy' },
  { id: 'bib.tipke', label: 'Tipke/Lang' },
  { id: 'bib.petean', label: 'Petean (tese)' },
  { id: 'bib.andrade', label: 'Andrade (tese)' },
  { id: 'bib.fernandes', label: 'Fernandes Junior (tese)' },
  { id: 'bib.magno', label: 'Magno (tese)' },
]

export const books = [
  { id: 'buy.tipke', label: 'Tipke/Lang' },
  { id: 'buy.rosenvald', label: 'Rosenvald' },
  { id: 'buy.amaral', label: 'Amaral/Bechara' },
  { id: 'buy.voronoff', label: 'Voronoff' },
  { id: 'buy.palma', label: 'Palma' },
  { id: 'buy.mariz', label: 'Mariz' },
  { id: 'buy.adamy', label: 'Adamy' },
]

export type ModuleInfo = { id: string; code: string; name: string; aulas: number }

export const AZ_MODULES: ModuleInfo[] = [
  { id: 'm01', code: 'M01', name: 'Princípios', aulas: 9 },
  { id: 'm02', code: 'M02', name: 'Imunidades', aulas: 11 },
  { id: 'm03', code: 'M03', name: 'Fontes', aulas: 4 },
  { id: 'm04', code: 'M04', name: 'Competência', aulas: 13 },
  { id: 'm05', code: 'M05', name: 'Legislação', aulas: 4 },
  { id: 'm06', code: 'M06', name: 'Obrigação', aulas: 8 },
  { id: 'm07', code: 'M07', name: 'Responsabilidade', aulas: 7 },
  { id: 'm08', code: 'M08', name: 'Crédito', aulas: 17 },
  { id: 'm09', code: 'M09', name: 'Prescrição e decadência', aulas: 6 },
  { id: 'm10', code: 'M10', name: 'Exclusão', aulas: 6 },
  { id: 'm11', code: 'M11', name: 'Garantias', aulas: 4 },
  { id: 'm12', code: 'M12', name: 'Administração', aulas: 4 },
  { id: 'm13', code: 'M13', name: 'Impostos da União', aulas: 9 },
  { id: 'm14', code: 'M14', name: 'Impostos estaduais', aulas: 8 },
  { id: 'm15', code: 'M15', name: 'Impostos municipais', aulas: 5 },
  { id: 'm16', code: 'M16', name: 'IBS', aulas: 8 },
  { id: 'm17', code: 'M17', name: 'Contribuições', aulas: 8 },
  { id: 'm18', code: 'M18', name: 'PAF', aulas: 5 },
  { id: 'm19', code: 'M19', name: 'Simples', aulas: 4 },
  { id: 'm20', code: 'M20', name: 'Processo judicial', aulas: 12 },
]

export type CourseInfo = {
  id: string
  name: string
  short: string
  product: string
  videos: number | null
  hours: string | null
  material?: boolean
}

/** Ordem em que os cursos aparecem na lista (a da plataforma). */
export const COURSES: CourseInfo[] = [
  { id: 'az', name: 'A a Z 2026', short: 'A a Z', product: '670972', videos: 160, hours: '70 h' },
  { id: 'reforma', name: 'Reforma Tributária', short: 'Reforma', product: '670968', videos: 130, hours: '50 h' },
  {
    id: 'planejamento',
    name: 'Planejamento Patrimonial e Sucessório',
    short: 'Patrimônio',
    product: '670963',
    videos: 92,
    hours: '38 h',
  },
  { id: 'federais', name: 'Teses Federais', short: 'Federais', product: '670967', videos: 65, hours: '27 h' },
  { id: 'renda', name: 'Reforma da Renda', short: 'Renda', product: '670966', videos: 13, hours: '5 h' },
  {
    id: 'transacao-avancado',
    name: 'Transação Avançado',
    short: 'Transação',
    product: '670964',
    videos: 13,
    hours: '5 h',
  },
  {
    id: 'transacao-pratica',
    name: 'Transação prática (André Chaves)',
    short: 'Transação prát.',
    product: '670960',
    videos: 12,
    hours: '5 h',
  },
  { id: 'estaduais', name: 'Teses Estaduais', short: 'Estaduais', product: '670965', videos: 10, hours: '4 h' },
  { id: 'minicurso', name: 'Minicurso Transmissão', short: 'Transmissão', product: '670959', videos: 8, hours: '3 h' },
  { id: 'municipais', name: 'Teses Municipais', short: 'Municipais', product: '670971', videos: 5, hours: '2 h' },
  { id: 'simples', name: 'Simples Nacional', short: 'Simples', product: '670970', videos: 2, hours: '1-3 h' },
  { id: 'prospeccao', name: 'Prospecção (Ronan)', short: 'Prospecção', product: '670961', videos: 3, hours: '1-3 h' },
  { id: 'redes', name: 'Redes sociais', short: 'Redes', product: '670969', videos: 1, hours: '1 h' },
  { id: 'modelos', name: 'Modelos de contratos', short: 'Contratos', product: '670958', videos: null, hours: null, material: true },
  { id: 'banco', name: 'Banco de Petições', short: 'Petições', product: '670962', videos: null, hours: null, material: true },
]

/** Depois do A a Z (módulos, aulas extras e bloco da reforma). */
export const SCHEDULE_AFTER_AZ = [
  'municipais',
  'estaduais',
  'federais',
  'transacao-avancado',
  'transacao-pratica',
  'reforma',
  'renda',
  'planejamento',
  'minicurso',
  'simples',
  'prospeccao',
  'redes',
  'modelos',
  'banco',
] as const

export function hoursLabel(course: CourseInfo): string {
  if (course.material || !course.hours) return 'só material'
  return `~${course.hours} (estimativa)`
}

export function videosLabel(course: CourseInfo): string {
  if (course.videos == null) return 'sem vídeos na contagem'
  const noun = course.videos === 1 ? 'vídeo' : 'vídeos'
  return `${course.videos} ${noun}`
}

export type QueueItem = {
  groupId: string
  title: string
  code: string
  aula: number
  total: number
  href: string
  hrefLabel: string
  material?: boolean
}

function pushCourse(queue: QueueItem[], id: string) {
  const course = COURSES.find((item) => item.id === id)
  if (!course) throw new Error(`Curso ausente: ${id}`)
  const href = productUrl(course.product)
  if (course.material || course.videos == null) {
    queue.push({
      groupId: course.id,
      title: course.name,
      code: course.short,
      aula: 1,
      total: 1,
      href,
      hrefLabel: 'Abrir o material',
      material: true,
    })
    return
  }
  for (let aula = 1; aula <= course.videos; aula += 1) {
    queue.push({
      groupId: course.id,
      title: course.name,
      code: course.short,
      aula,
      total: course.videos,
      href,
      hrefLabel: 'Abrir o curso',
    })
  }
}

export function buildQueue(): QueueItem[] {
  const queue: QueueItem[] = []
  const azHref = productUrl('670972')
  for (const mod of AZ_MODULES) {
    for (let aula = 1; aula <= mod.aulas; aula += 1) {
      queue.push({
        groupId: mod.id,
        title: `${mod.code} ${mod.name}`,
        code: mod.code,
        aula,
        total: mod.aulas,
        href: azHref,
        hrefLabel: 'Abrir o A a Z',
      })
    }
  }
  for (let aula = 1; aula <= 5; aula += 1) {
    queue.push({
      groupId: 'extras',
      title: `Aula extra ${aula}`,
      code: `Extra ${aula}`,
      aula,
      total: 5,
      href: azHref,
      hrefLabel: 'Abrir o A a Z',
    })
  }
  for (let aula = 1; aula <= 11; aula += 1) {
    const code = `M${String(aula).padStart(2, '0')}`
    queue.push({
      groupId: 'reforma-az',
      title: `Reforma do A a Z · ${code}`,
      code: `Ref. ${code}`,
      aula,
      total: 11,
      href: azHref,
      hrefLabel: 'Abrir o A a Z',
    })
  }
  for (const id of SCHEDULE_AFTER_AZ) pushCourse(queue, id)
  return queue
}

export const AZ_ID = '670972'
export const EBOOK_CHECK = 'az.ebook'
export const EXTRA_CHECKS = [1, 2, 3, 4, 5].map((n) => ({
  id: `az.extra.${n}`,
  label: `Aula extra ${n}`,
}))
export const REFORMA_BLOCK_CHECKS = Array.from({ length: 11 }, (_, index) => {
  const n = String(index + 1).padStart(2, '0')
  return { id: `az.reforma.${n}`, label: `Reforma M${n}` }
})

export function moduleCheckId(id: string): string {
  return `az.${id}`
}

export function courseCheckId(id: string): string {
  return `course.${id}`
}

/** Módulos, extras e o bloco da reforma contam como A a Z. */
export function courseKey(groupId: string): string {
  if (/^m\d+$/.test(groupId) || groupId === 'extras' || groupId === 'reforma-az') return 'az'
  return groupId
}

export function lessonLine(item: QueueItem): string {
  if (item.material) return `${item.title} · consultar material`
  return `${item.title} · aula ${item.aula} de ${item.total}`
}
