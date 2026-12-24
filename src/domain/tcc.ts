/**
 * O TCC: sumário, fontes e o plano de leitura, dia a dia.
 * Os números das seções são os do Projeto de Pesquisa entregue em 30/10/2026.
 * Os ids dos passos vêm da primeira versão do app: não renomear, o progresso guardado usa.
 */

export const TCC_TITLE = 'A dedutibilidade dos valores pagos em acordos de leniência na apuração do IRPJ e da CSLL'

export type LinkRef = { href: string; label: string }

export const LINKS = {
  schoueri18:
    'https://schoueri.com.br/wp-content/uploads/2020/10/LES-e-GSG-Dedutibilidade-de-despesas-com-atividades-ili%CC%81citas.pdf',
  simao: 'https://app.minhabiblioteca.com.br/books/9788595450011',
  portaria: 'https://basedeconhecimento.cgu.gov.br/bitstreams/45672672-ba02-4cd3-9e26-a65fc54df438/download',
  arla: 'https://www.gov.br/cgu/pt-br/assuntos/integridade-privada/acordo-leniencia/acordos-firmados/Arla-Acordo-de-Leniencia.pdf',
  arlaAnexo: 'https://www.gov.br/cgu/pt-br/assuntos/integridade-privada/acordo-leniencia/acordos-firmados/Arla-anexoII',
  brfAnexo:
    'https://www.gov.br/cgu/pt-br/assuntos/integridade-privada/acordo-leniencia/acordos-firmados/Anexo_II_Demonstrativo_de_Calculo_das_Rubricas_do_Acordo__Valor_e_Reducoes_Pactuadas_tarjado.pdf',
  acordosCgu: 'https://www.gov.br/cgu/pt-br/assuntos/integridade-privada/acordo-leniencia/acordos-celebrados',
  calculoMulta:
    'https://www.gov.br/cgu/pt-br/centrais-de-conteudo/publicacoes/responsabilizacao-de-empresas/manual-pratico-de-calculo-da-multa.pdf',
  brigagao: 'https://conjur.com.br/2025-set-10/multas-de-leniencia-e-sua-deducao-tributaria/',
  moreira: 'https://bdjur.stj.jus.br/jspui/bitstream/2011/163733/16.reflexoes_ilicitos_sansoes_moreira.pdf',
  pn61: 'https://www.normaslegais.com.br/legislacao/parecer-normativo-cst-61-1979.htm',
  andrade: 'https://rtrib.abdt.org.br/index.php/rtfp/article/view/1002',
  alencar: 'https://www12.senado.leg.br/ril/edicoes/62/247/ril_v62_n247_p193',
  schoueri23:
    'https://www.lacazmartins.com.br/wp-content/uploads/2023/11/Dedutibilidade-das-Despesas-no-Regime-do-Lucro-Real-Renda-Liqudida-e-Ilicito.pdf',
  estg: 'https://www.gesetze-im-internet.de/estg/__4.html',
  treas: 'https://www.ecfr.gov/current/title-26/section-1.162-21',
  ocde: 'https://legalinstruments.oecd.org/public/doc/202/202.en.pdf',
  danielA: 'https://revistas.apet.org.br/index.php/rdta/article/download/669/529',
  danielB:
    'https://conjur.com.br/2024-jun-05/carf-reconhece-a-dedutibilidade-das-multas-decorrentes-de-acordo-de-leniencia/',
  ferreiraDH:
    'https://revistatopicos.com.br/artigos/a-impossibilidade-de-deducao-da-multa-punitiva-resultante-do-acordo-de-leniencia-lei-n-12-846-2013-da-base-de-calculo-do-irpj-e-da-csll',
  lei12846: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12846.htm',
  lei4506: 'https://www.planalto.gov.br/ccivil_03/leis/l4506.htm',
  carf: 'https://www.gov.br/carf/pt-br/jurisprudencia',
  zotero: 'https://www.zotero.org/download/',
  zoteroAjuda: 'https://www.zotero.org/support',
} as const

// ---------------------------------------------------------------- sumário

export type Section = { id: string; short: string; title: string }
export type Chapter = {
  n: string
  title: string
  sections: Section[]
  /** Último dia do período no cronograma do projeto. */
  until: string
  period: string
  milestone?: { id: string; name: string }
}

export const CHAPTERS: Chapter[] = [
  {
    n: '2',
    title: 'Acordo de leniência e a análise dos valores pagos',
    until: '2027-03-31',
    period: 'fevereiro e março',
    milestone: { id: 'ep1', name: 'Entrega parcial 1, capítulo\u00a02' },
    sections: [
      {
        id: '2.1',
        short: 'O acordo de leniência',
        title: 'O acordo de leniência da Lei nº\u00a012.846/2013: função, requisitos e efeitos',
      },
      {
        id: '2.2',
        short: 'A multa administrativa',
        title: 'A multa administrativa do art. 6º, I: sanção por ato ilícito',
      },
      {
        id: '2.3',
        short: 'O ressarcimento do dano',
        title: 'O ressarcimento integral do dano: obrigação de natureza indenizatória',
      },
      {
        id: '2.4',
        short: 'O perdimento do proveito',
        title: 'O perdimento do proveito do ilícito: lucro auferido e lucro pretendido',
      },
    ],
  },
  {
    n: '3',
    title: 'Regime de dedutibilidade aplicável',
    until: '2027-04-30',
    period: 'abril',
    milestone: { id: 'ep2', name: 'Entrega parcial 2, capítulo\u00a03' },
    sections: [
      {
        id: '3.1',
        short: 'A despesa operacional',
        title: 'A despesa operacional no lucro real: necessidade, usualidade e normalidade',
      },
      {
        id: '3.2',
        short: 'O art. 41, § 5º',
        title: 'A regra do art.\u00a041, §\u00a05º, da Lei nº\u00a08.981/1995 e seu alcance literal',
      },
      { id: '3.3', short: 'Multas punitivas e compensatórias', title: 'Multas punitivas e multas compensatórias' },
      {
        id: '3.4',
        short: 'Multas não tributárias',
        title: 'As multas não tributárias: lacuna normativa ou permissão implícita?',
      },
      {
        id: '3.5',
        short: 'Despesas indenizatórias',
        title: 'As despesas indenizatórias e o regime das obrigações de reparar',
      },
      {
        id: '3.6',
        short: 'Ilicitude e tributação',
        title: 'Ilicitude e tributação: o art. 118 do CTN e a simetria entre receita e despesa',
      },
      {
        id: '3.7',
        short: 'Direito comparado',
        title: 'A bifurcação no direito comparado: o IRC §\u00a0162(f) norte-americano e o modelo alemão',
      },
    ],
  },
  {
    n: '4',
    title: 'O tratamento da matéria no CARF',
    until: '2027-05-31',
    period: 'maio',
    milestone: { id: 'ep3', name: 'Entrega parcial 3, capítulo\u00a04' },
    sections: [
      {
        id: '4.1',
        short: 'Recorte da pesquisa',
        title: 'Recorte da pesquisa: repositório, termos de busca, período e critérios de seleção',
      },
      { id: '4.2', short: 'Multas e acordos substitutivos', title: 'Multas não tributárias e acordos substitutivos' },
      {
        id: '4.3',
        short: 'O Acórdão 1302-002.549',
        title: 'O Acórdão 1302-002.549: glosa de despesa ilícita e imputação temporal',
      },
      {
        id: '4.4',
        short: 'O caso J&F',
        title: 'O Acórdão 1004-000.137 (caso J&F): voto vencedor e voto vencido',
      },
      {
        id: '4.5',
        short: 'O desfecho na CSRF',
        title: 'O desfecho na CSRF em 2025: o não conhecimento e a ausência de precedente de mérito',
      },
      {
        id: '4.6',
        short: 'Sistematização',
        title: 'Sistematização: os fundamentos efetivamente empregados pelos conselheiros',
      },
    ],
  },
  {
    n: 'fim',
    title: 'Introdução, conclusão e revisão',
    until: '2027-06-30',
    period: 'junho',
    milestone: { id: 'dep', name: 'Depósito da monografia e banca' },
    sections: [
      { id: '1', short: 'Introdução definitiva', title: 'Introdução definitiva' },
      { id: '5', short: 'Conclusão', title: 'Conclusão: a hipótese à luz dos resultados e o critério por rubrica' },
      { id: 'rev', short: 'Revisão integral', title: 'Revisão integral do texto' },
      { id: 'abnt', short: 'Normalização ABNT', title: 'Normalização ABNT e conferência das referências' },
    ],
  },
]

export const SECTIONS: Section[] = CHAPTERS.flatMap((chapter) => chapter.sections)
const sectionMap = new Map(SECTIONS.map((section) => [section.id, section]))
export function sectionById(id: string): Section | undefined {
  return sectionMap.get(id)
}
export function chapterOf(sectionId: string): Chapter | undefined {
  return CHAPTERS.find((chapter) => chapter.sections.some((section) => section.id === sectionId))
}
/** Nas finais (introdução, revisão) o número não diz nada. */
export function sectionTag(id: string): string {
  if (id === '5') return 'conclusão'
  if (id === '1') return 'introdução'
  return /^\d/.test(id) ? id : (sectionById(id)?.short.toLowerCase() ?? id)
}

/** Marcação do rascunho: as quatro primeiras aproveitam o esboço que já existia no plano. */
export const draftId = (sectionId: string) => `esc.${sectionId}.rascunho`
export const revisedId = (sectionId: string) => `esc.${sectionId}.revisado`
export const thesisNote = (sectionId: string) => `sec.${sectionId}.tese`
export const missingNote = (sectionId: string) => `sec.${sectionId}.falta`

// ---------------------------------------------------------------- fontes

export type SourceGroup = 'plano' | 'projeto' | 'biblioteca'
export type Source = {
  id: string
  group: SourceGroup
  short: string
  ref: string
  feeds: string[]
  hint?: string
  link?: LinkRef
  /** Número de chamada na biblioteca do Mackenzie. */
  shelf?: string
  /** Marca antiga de "na coleção do Zotero". */
  zotero?: string
  /** Marca antiga de livro comprado, com o link de compra nas notas. */
  buy?: string
}

export const SOURCES: Source[] = [
  {
    id: 'schoueri18',
    group: 'plano',
    short: 'Schoueri e Galdino (2018)',
    ref: 'SCHOUERI, Luís Eduardo; GALDINO, Guilherme. Dedutibilidade de despesas com atividades ilícitas. In: ADAMY, Pedro Augustin; FERREIRA NETO, Arthur M.; FOLLONI, André (coord.). Tributação do ilícito: estudos em comemoração aos 25 anos do Instituto de Estudos Tributários – IET. São Paulo: Malheiros, 2018. p. 148-212.',
    feeds: ['3.6', '3.3', '3.4', '3.5'],
    link: { href: LINKS.schoueri18, label: 'PDF no site do Schoueri' },
  },
  {
    id: 'simao',
    group: 'plano',
    short: 'Simão e Vianna (2017)',
    ref: 'SIMÃO, Valdir Moysés; VIANNA, Marcelo Pontes. O acordo de leniência na Lei Anticorrupção: histórico, desafios e perspectivas. São Paulo: Trevisan, 2017. E-book.',
    feeds: ['2.1'],
    hint: 'Só as partes sobre o acordo da Lei Anticorrupção. Ache pelo sumário, não leia o livro inteiro.',
    link: { href: LINKS.simao, label: 'E-book na Minha Biblioteca' },
  },
  {
    id: 'cgu',
    group: 'plano',
    short: 'Guias da CGU',
    ref: 'CONTROLADORIA-GERAL DA UNIÃO. Manual prático de cálculo de multa na responsabilização administrativa de entes privados. Brasília, DF: CGU.',
    feeds: ['2.1', '2.2', '2.4'],
    hint: 'Opcional. Use para o vocabulário e para a conta da multa. O Guia do Programa de Leniência (2. ed., jun. 2026) e o Manual de Responsabilização (3. ed., jun. 2026) também servem.',
    link: { href: LINKS.calculoMulta, label: 'Manual de cálculo da multa' },
  },
  {
    id: 'portaria',
    group: 'plano',
    short: 'Portaria CGU/AGU nº 1/2025',
    ref: 'BRASIL. Controladoria-Geral da União; Advocacia-Geral da União. Portaria Normativa Interministerial CGU/AGU nº 1, de 19 de dezembro de 2025. Diário Oficial da União: seção 1, Brasília, DF, n. 244, p. 358, 23 dez. 2025.',
    feeds: ['2.1', '2.2', '2.3', '2.4', '5'],
    hint: 'O que interessa para o capítulo 2 está nos arts. 20 a 36.',
    link: { href: LINKS.portaria, label: 'Texto no Diário Oficial' },
  },
  {
    id: 'arla',
    group: 'plano',
    short: 'Acordo da Arla',
    ref: 'CONTROLADORIA-GERAL DA UNIÃO; ADVOCACIA-GERAL DA UNIÃO. Acordo de leniência celebrado com Arla Foods Ingredientes Comércio de Produtos Alimentícios Unipessoal Ltda. Brasília, DF, 2026.',
    feeds: ['2.2', '4.6', '5'],
    hint: 'No Anexo II só existe multa: vantagem e dano aparecem como “não se aplica”. Para ver as outras rubricas, abra uma segunda íntegra.',
    link: { href: LINKS.arla, label: 'Acordo da Arla' },
  },
  {
    id: 'brigagao',
    group: 'plano',
    short: 'Brigagão (2025)',
    ref: 'BRIGAGÃO, Gustavo. Multas de leniência e sua dedução tributária. Consultor Jurídico, São Paulo, 10 set. 2025.',
    feeds: ['3.6', '4.4'],
    hint: 'A favor da dedução, com o art. 3º do CTN: tributo não é sanção. Anote também a sua objeção.',
    link: { href: LINKS.brigagao, label: 'Artigo no ConJur' },
  },
  {
    id: 'gelbcke',
    group: 'plano',
    short: 'Gelbcke e outros (2018)',
    ref: 'GELBCKE, Ernesto Rubens; SANTOS, Ariovaldo dos; IUDÍCIBUS, Sérgio de; MARTINS, Eliseu. Manual de contabilidade societária. 3. ed. São Paulo: Atlas, 2018.',
    feeds: ['3.2', '3.3', '3.4'],
    hint: 'Só os trechos marcados: itens 20.1.6.3 (PDF p. 1073-1074), 20.1.10.2 (p. 1096-1098), 20.1.6.1 (p. 1064), 1.2 (p. 64-65) e 21.4.2 (p. 1123-1126). São as páginas do seu PDF.',
  },
  {
    id: 'moreira',
    group: 'plano',
    short: 'Moreira e Antunes (2021)',
    ref: 'MOREIRA, André Mendes; ANTUNES, Pedro Henrique Neves. Reflexões sobre ilícitos, sanções e a dedutibilidade de multas no imposto de renda. Revista Direito Tributário Atual, São Paulo, n. 49, ano 39, p. 395-411, 3. quadrim. 2021.',
    feeds: ['3.3', '3.4'],
    hint: 'Completa a referência MOREIRA, que está sem dados no projeto.',
    link: { href: LINKS.moreira, label: 'PDF no BDJur' },
  },
  {
    id: 'pn61',
    group: 'plano',
    short: 'Parecer Normativo CST 61/1979',
    ref: 'BRASIL. Secretaria da Receita Federal. Coordenação do Sistema de Tributação. Parecer Normativo CST nº 61, de 1979.',
    feeds: ['3.2', '3.3', '3.4'],
    link: { href: LINKS.pn61, label: 'Texto do parecer' },
  },
  {
    id: 'andrade26',
    group: 'plano',
    short: 'Larissa Andrade (2026)',
    ref: 'ANDRADE, Larissa Ibraim de. Dedutibilidade de despesas em razão da celebração de acordo de leniência. Revista Tributária e de Finanças Públicas, v. 168, 2026.',
    feeds: ['4.2'],
    hint: 'O contraponto: defende deduzir o acordo em bloco. No projeto, este artigo está sem autor.',
    link: { href: LINKS.andrade, label: 'Artigo na RTFP' },
  },
  {
    id: 'alencar',
    group: 'plano',
    short: 'Alencar (2025)',
    ref: 'ALENCAR, Carlos Higino Ribeiro de. A tributação da renda de pessoas jurídicas envolvidas em atos ilícitos decorrentes de corrupção. Revista de Informação Legislativa, Brasília, DF, v. 62, n. 247, p. 193-214, jul./set. 2025.',
    feeds: ['3.6'],
    link: { href: LINKS.alencar, label: 'Artigo na RIL' },
  },
  {
    id: 'schoueri23',
    group: 'plano',
    short: 'Schoueri e Galdino (2023)',
    ref: 'SCHOUERI, Luís Eduardo; GALDINO, Guilherme. Dedutibilidade das despesas no regime do lucro real: renda líquida e ilícito. In: MARTINS, Ives Gandra da Silva; PEIXOTO, Marcelo Magalhães (coord.). Dedutibilidade de despesas no regime do lucro real. São Paulo: MP Editora, 2023. (Caderno de Pesquisas Tributárias, n. 47; Série APET, n. 3).',
    feeds: ['3.1', '3.6'],
    hint: 'Aparecia aqui como “Lacaz Martins”, que é o escritório que hospeda o PDF. Pelo título, os autores são Schoueri e Galdino.',
    link: { href: LINKS.schoueri23, label: 'PDF no site do Lacaz Martins' },
  },
  {
    id: 'estg',
    group: 'plano',
    short: 'EStG, § 4, Abs. 5, nº 8',
    ref: 'ALEMANHA. Einkommensteuergesetz (EStG). § 4, Abs. 5, Satz 1, Nr. 8.',
    feeds: ['3.7', '2.3', '2.4'],
    link: { href: LINKS.estg, label: 'Texto da lei alemã' },
  },
  {
    id: 'treas',
    group: 'plano',
    short: 'Treas. Reg. § 1.162-21',
    ref: 'ESTADOS UNIDOS. Treasury Regulations. 26 C.F.R. § 1.162-21.',
    feeds: ['3.7', '2.4'],
    hint: 'Os parágrafos que importam: (a), (b) e (e)(4).',
    link: { href: LINKS.treas, label: 'Texto no eCFR' },
  },
  {
    id: 'ocde',
    group: 'plano',
    short: 'OCDE (2009)',
    ref: 'OCDE. Recommendation of the Council on Tax Measures for Further Combating Bribery of Foreign Public Officials in International Business Transactions. Paris, 25 maio 2009. (OECD/LEGAL/0371).',
    feeds: ['3.6'],
    link: { href: LINKS.ocde, label: 'PDF da OCDE' },
  },

  {
    id: 'cgu22',
    group: 'projeto',
    short: 'CGU (2022), reparação e perdimento',
    ref: 'CONTROLADORIA-GERAL DA UNIÃO. A reparação do dano e o perdimento do proveito do ilícito nos acordos de leniência. Brasília, DF: CGU, 2022.',
    feeds: ['2.3', '2.4'],
  },
  {
    id: 'athayde',
    group: 'projeto',
    short: 'Athayde (2019)',
    ref: 'ATHAYDE, Amanda. Manual dos acordos de leniência no Brasil: teoria e prática – CADE, BC, CVM, CGU, AGU, TCU, MP. Belo Horizonte: Fórum, 2019.',
    feeds: ['2.1'],
  },
  {
    id: 'dipietro',
    group: 'projeto',
    short: 'Di Pietro e Marrara (2017)',
    ref: 'DI PIETRO, Maria Sylvia Zanella; MARRARA, Thiago (coord.). Lei anticorrupção comentada. Belo Horizonte: Fórum, 2017.',
    feeds: ['2.1', '2.2'],
    hint: 'A 2. ed., de 2018, está no Mackenzie: 341.5517 L525.',
  },
  {
    id: 'carvalhosa',
    group: 'projeto',
    short: 'Carvalhosa (2015)',
    ref: 'CARVALHOSA, Modesto. Considerações sobre a Lei Anticorrupção das pessoas jurídicas: Lei 12.846/2013. São Paulo: Revista dos Tribunais, 2015.',
    feeds: ['2.1', '2.2'],
  },
  {
    id: 'torres',
    group: 'projeto',
    short: 'Torres (2022)',
    ref: 'TORRES, Heleno Taveira. Tributação da renda e causa jurídica na dedutibilidade de despesas. In: PEIXOTO, Marcelo Magalhães; PINTO, Alexandre Evaristo (coord.). 100 anos do imposto de renda no Brasil (1922-2022). São Paulo: MP Editora, 2022.',
    feeds: ['3.1'],
  },
  {
    id: 'ferreiraDO',
    group: 'projeto',
    short: 'Ferreira, Diogo (2024)',
    ref: 'FERREIRA, Diogo Olm Arantes. Dedutibilidade de gastos na apuração da renda tributável. Dissertação (Mestrado em Direito) – Faculdade de Direito, Universidade de São Paulo, São Paulo, 2024.',
    feeds: ['3.1'],
  },
  {
    id: 'iglesias',
    group: 'projeto',
    short: 'Iglesias (2022)',
    ref: 'IGLESIAS, Tadeu Puretz. A aplicação do princípio do pecunia non olet: uma releitura da teoria da tributação dos atos ilícitos sob a perspectiva da dedutibilidade das despesas no direito brasileiro. Dissertação (Mestrado em Direito) – Faculdade de Direito, Universidade de São Paulo, São Paulo, 2022.',
    feeds: ['3.6'],
  },
  {
    id: 'faro',
    group: 'projeto',
    short: 'Faro e Meira (2023)',
    ref: 'FARO, Maurício Pereira; MEIRA, Thais de Barros. Dedutibilidade de multas administrativas das bases de cálculo do IRPJ e da CSLL. Consultor Jurídico, São Paulo, 4 ago. 2023.',
    feeds: ['3.4', '4.2'],
  },
  {
    id: 'laurentiis',
    group: 'projeto',
    short: 'Laurentiis (2024)',
    ref: 'LAURENTIIS, Thais de. Dedutibilidade de multas administrativas/regulatórias na apuração do IRPJ e da CSLL. Consultor Jurídico, São Paulo, jun. 2024.',
    feeds: ['3.4', '4.2'],
  },
  {
    id: 'danielA',
    group: 'projeto',
    short: 'Daniel Neto (2024a)',
    ref: 'DANIEL NETO, Carlos Augusto. Análise da jurisprudência do CARF sobre a dedução de despesas ligadas a ilícitos e de uma das causas das suas controvérsias. Revista de Direito Tributário da APET, São Paulo, n. 50, abr./set. 2024a.',
    feeds: ['4.2', '4.6'],
    link: { href: LINKS.danielA, label: 'PDF na revista da APET' },
  },
  {
    id: 'danielB',
    group: 'projeto',
    short: 'Daniel Neto (2024b)',
    ref: 'DANIEL NETO, Carlos Augusto. Carf reconhece a dedutibilidade das multas decorrentes de acordo de leniência. Consultor Jurídico, São Paulo, 5 jun. 2024b.',
    feeds: ['4.4'],
    link: { href: LINKS.danielB, label: 'Artigo no ConJur' },
  },
  {
    id: 'ferreiraDH',
    group: 'projeto',
    short: 'Ferreira, D. H. (2026)',
    ref: 'FERREIRA, D. H. A impossibilidade de dedução da multa punitiva resultante do acordo de leniência da base de cálculo do IRPJ e da CSLL. Revista Tópicos, 2026.',
    feeds: ['3.3', '4.4'],
    hint: 'Contra a dedução.',
    link: { href: LINKS.ferreiraDH, label: 'Artigo na Revista Tópicos' },
  },
  {
    id: 'loyd',
    group: 'projeto',
    short: 'Loyd e Rieser (2023)',
    ref: 'LOYD, M. A.; RIESER, C. G. 2021 Annual Indiana Law Survey: federal tax. Indiana Law Review, v. 55, n. 3, 2023. DOI: 10.18060/27131.',
    feeds: ['3.7'],
  },
  {
    id: 'wienke',
    group: 'projeto',
    short: 'Wienke (2022)',
    ref: 'WIENKE, C. Die Abschöpfung durch die Kartellgeldbuße. Baden-Baden: Nomos, 2022. DOI: 10.5771/9783748913313.',
    feeds: ['3.7'],
  },

  {
    id: 'voronoff',
    group: 'biblioteca',
    short: 'Voronoff (2018)',
    ref: 'VORONOFF, Alice. Direito administrativo sancionador no Brasil: justificação, interpretação e aplicação. Belo Horizonte: Fórum, 2018.',
    feeds: ['2.2'],
    zotero: 'bib.voronoff',
    buy: 'buy.voronoff',
  },
  {
    id: 'palma',
    group: 'biblioteca',
    short: 'Palma (2015)',
    ref: 'PALMA, Juliana Bonacorsi de. Sanção e acordo na administração pública. São Paulo: Malheiros, 2015.',
    feeds: ['2.1', '2.2'],
    shelf: '341.362 P171s 2015',
    zotero: 'bib.palma',
    buy: 'buy.palma',
  },
  {
    id: 'rosenvald',
    group: 'biblioteca',
    short: 'Rosenvald (2019)',
    ref: 'ROSENVALD, Nelson. A responsabilidade civil pelo ilícito lucrativo: o disgorgement e a indenização restitutória. JusPodivm, 2019.',
    feeds: ['2.3', '2.4'],
    hint: 'Falta a cidade na referência: confira no livro.',
    zotero: 'bib.rosenvald',
    buy: 'buy.rosenvald',
  },
  {
    id: 'amaral',
    group: 'biblioteca',
    short: 'Amaral e Bechara (2023)',
    ref: 'AMARAL, Antonio Carlos Rodrigues do; BECHARA, Fabio Ramazzini (coord.). Políticas de integridade e acordos de leniência. Lex, 2023.',
    feeds: ['2.1'],
    hint: 'Falta a cidade na referência: confira no livro.',
    shelf: '341.5517 P769 2023',
    zotero: 'bib.amaral',
    buy: 'buy.amaral',
  },
  {
    id: 'mariz',
    group: 'biblioteca',
    short: 'Mariz de Oliveira (2020)',
    ref: 'OLIVEIRA, Ricardo Mariz de. Fundamentos do imposto de renda. São Paulo: IBDT, 2020. 2 v.',
    feeds: ['3.1'],
    zotero: 'bib.mariz',
    buy: 'buy.mariz',
  },
  {
    id: 'adamy',
    group: 'biblioteca',
    short: 'Adamy e outros (2018)',
    ref: 'ADAMY, Pedro Augustin; FERREIRA NETO, Arthur M.; FOLLONI, André (coord.). Tributação do ilícito: estudos em comemoração aos 25 anos do Instituto de Estudos Tributários – IET. São Paulo: Malheiros, 2018.',
    feeds: ['3.6', '3.3', '3.4'],
    hint: 'O resto da coletânea. O capítulo do Schoueri já está no plano.',
    zotero: 'bib.adamy',
    buy: 'buy.adamy',
  },
  {
    id: 'tipke',
    group: 'biblioteca',
    short: 'Tipke e Lang (2008)',
    ref: 'TIPKE, Klaus; LANG, Joachim. Direito tributário (Steuerrecht). Tradução de Luiz Dória Furquim. Fabris, 2008. v. 1.',
    feeds: ['3.1', '3.6', '3.7'],
    hint: 'Falta a cidade na referência: confira no livro.',
    zotero: 'bib.tipke',
    buy: 'buy.tipke',
  },
  {
    id: 'petean',
    group: 'biblioteca',
    short: 'Petean (2019), tese',
    ref: 'PETEAN, Fabiano Augusto. Os efeitos das sanções da lei anticorrupção na defesa da livre concorrência. 2019. Tese (Doutorado) – Universidade Presbiteriana Mackenzie, São Paulo, 2019.',
    feeds: ['2.2'],
    shelf: 'TD/MACK 341.5517 P477e 2019',
    zotero: 'bib.petean',
  },
  {
    id: 'rodolpho',
    group: 'biblioteca',
    short: 'Andrade, Rodolpho (2019)',
    ref: 'ANDRADE, Rodolpho Pinto de. Reparação de danos decorrentes da prática de cartel. 2019. Dissertação (Mestrado) – Universidade Presbiteriana Mackenzie, São Paulo, 2019.',
    feeds: ['2.3'],
    shelf: 'DM/MACK 341.23 A553r 2019',
    zotero: 'bib.andrade',
  },
  {
    id: 'fernandes',
    group: 'biblioteca',
    short: 'Fernandes Junior (2025)',
    ref: 'FERNANDES JUNIOR, José Carlos. Os reflexos das sanções pecuniárias para as microempresas e empresas de pequeno porte. Dissertação, 2025.',
    feeds: ['2.2'],
    hint: 'Está on-line no Pergamum.',
    zotero: 'bib.fernandes',
  },
  {
    id: 'magno',
    group: 'biblioteca',
    short: 'Magno, tese',
    ref: 'MAGNO, Levy Emanuel. O bis in idem no sistema sancionatório e os institutos de consensualidade como mitigadores de sua incidência. Tese.',
    feeds: ['2.1'],
    hint: 'Está on-line no Pergamum. Faltam ano e instituição na referência.',
    zotero: 'bib.magno',
  },
]

const sourceMap = new Map(SOURCES.map((source) => [source.id, source]))
export function sourceById(id: string): Source | undefined {
  return sourceMap.get(id)
}
export const zoteroId = (source: Source) => source.zotero ?? `zot.${source.id}`
export const fileNote = (sourceId: string, field: FileField) => `ficha.${sourceId}.${field}`

export type FileField = 'tese' | 'args' | 'onde' | 'banca'
/** Os campos do modelo de fichamento que ele usa no Zotero. */
export const FILE_FIELDS: { id: FileField; label: string; hint: string }[] = [
  { id: 'tese', label: 'Tese central', hint: 'Duas ou três linhas' },
  { id: 'args', label: 'Argumentos-chave', hint: 'Um por linha' },
  { id: 'onde', label: 'Onde entra no meu TCC', hint: 'Que ideia, em que seção' },
  { id: 'banca', label: 'Concordo, discordo ou pergunta de banca', hint: 'O que você responderia' },
]

// ---------------------------------------------------------------- o plano, dia a dia

export type Tick = { id: string; label: string; also?: string[] }
export type StepKind = 'ler' | 'ficha' | 'quadro' | 'folga' | 'roteiro'
export type Step = {
  key: string
  block: string
  title: string
  phrase: string
  where?: string
  todo: string
  feeds: string[]
  kind: StepKind
  ticks: Tick[]
  source?: string
  section?: string
  links?: LinkRef[]
  optional?: boolean
}

type StepInput = Omit<Step, 'key' | 'block' | 'ticks' | 'kind'> & {
  id?: string
  ticks?: Tick[]
  kind?: StepKind
  done?: string
  also?: string[]
}

function step(block: string, id: string, input: StepInput): Step {
  const { ticks, kind = 'ler', done, also, id: _unused, ...rest } = input
  const list = ticks ?? [
    { id, label: done ?? (kind === 'ler' ? 'Li este trecho' : 'Feito'), ...(also ? { also } : {}) },
  ]
  return { ...rest, key: list[0].id, block, kind, ticks: list }
}

export type Block = { id: string; head: string; optional?: boolean }
export const BLOCKS: Block[] = [
  { id: 'r1', head: 'Schoueri e Galdino.' },
  { id: 'r2', head: 'Simão e Vianna.' },
  { id: 'r3', head: 'Portaria e Arla.' },
  { id: 'r4', head: 'Doutrina e parecer.', optional: true },
  { id: 'folga', head: 'Recuperação.' },
  { id: 'r5', head: 'Direito comparado.' },
  { id: 'r6', head: 'Roteiro do capítulo 2.' },
]
export function blockById(id: string): Block | undefined {
  return BLOCKS.find((block) => block.id === id)
}

const pdf18: LinkRef[] = [{ href: LINKS.schoueri18, label: 'Abrir o PDF' }]
const livro: LinkRef[] = [{ href: LINKS.simao, label: 'Abrir o e-book' }]
const portaria: LinkRef[] = [{ href: LINKS.portaria, label: 'Abrir a portaria' }]

/** Não deixa o número cair sozinho na linha de baixo. */
const glue = (text: string) =>
  text.replace(/(capítulo|seção|[Aa]rts?\.|nº|§|Abs\.|item|Item|itens|Itens|páginas) (?=[\d(])/g, '$1\u00a0')

const RAW_STEPS: Step[] = [
  step('r1', 'tcc.chunk.r1.1', {
    title: 'Renda líquida e a regra da dedução',
    phrase: 'Renda líquida e a regra da dedução',
    where: 'páginas 148 a 156',
    todo: 'Introdução e item 1. Marque de onde sai a regra de deduzir e o que os autores chamam de despesa necessária e usual.',
    feeds: ['3.1', '3.6'],
    source: 'schoueri18',
    links: pdf18,
  }),
  step('r1', 'tcc.chunk.r1.2', {
    title: 'Como nasceu a regra das multas fiscais',
    phrase: 'multas fiscais',
    where: 'páginas 156 a 168',
    todo: 'Itens 2 e 2.1. A regra sobre multa tributária, do RIR/65 ao Decreto-lei 1.598/1977. É a origem do art. 41, § 5º.',
    feeds: ['3.2', '3.3'],
    source: 'schoueri18',
    links: pdf18,
  }),
  step('r1', 'tcc.chunk.r1.3', {
    title: 'Multas não fiscais',
    phrase: 'multas não fiscais',
    where: 'páginas 168 a 177',
    todo: 'Item 2.2, de ordem pública e contratuais. É o trecho mais perto do seu tema: multa por infração a lei que não é tributária, como a da leniência.',
    feeds: ['3.4'],
    source: 'schoueri18',
    links: pdf18,
  }),
  step('r1', 'tcc.chunk.r1.4', {
    title: 'Indenizações e suborno',
    phrase: 'indenizações e suborno',
    where: 'páginas 177 a 184',
    todo: 'Itens 2.3 e 2.4. A indenização é a ponte para o ressarcimento do dano. No suborno, veja o que as convenções exigem e o que já se decidiu.',
    feeds: ['3.5', '3.6'],
    source: 'schoueri18',
    links: pdf18,
  }),
  step('r1', 'tcc.chunk.r1.5', {
    title: 'A proibição em xeque',
    phrase: 'a proibição em xeque',
    where: 'páginas 184 a 195',
    todo: 'Itens 3 a 3.3. A reação dos autores: unidade do ordenamento, conceito de renda do CTN e o uso de princípios na tributação.',
    feeds: ['3.6'],
    source: 'schoueri18',
    links: pdf18,
  }),
  step('r1', 'tcc.chunk.r1.6', {
    title: 'Norma violada, risco e sanção',
    phrase: 'norma violada, risco e sanção',
    where: 'páginas 195 a 206',
    todo: 'Itens 3.4 a 3.6. A natureza da norma violada, o risco do negócio e a proibição de deduzir usada como castigo.',
    feeds: ['3.6', '3.4'],
    source: 'schoueri18',
    links: pdf18,
  }),
  step('r1', 'tcc.chunk.r1.7', {
    title: 'Tributo não é sanção, e a conclusão',
    phrase: 'tributo não é sanção',
    where: 'páginas 206 a 212',
    todo: 'Itens 3.7, 3.8 e a conclusão. Feche o argumento e marque duas ou três frases que você citaria na banca.',
    feeds: ['3.6'],
    source: 'schoueri18',
    links: pdf18,
  }),
  step('r1', 'tcc.chunk.r1.8', {
    title: 'Fichamento de Schoueri e Galdino',
    phrase: 'fichamento',
    todo: 'Tese central em duas ou três linhas, duas ou três citações com página e onde isso entra no capítulo 3.',
    feeds: ['3.6', '3.3', '3.4'],
    source: 'schoueri18',
    kind: 'ficha',
    done: 'Fichamento feito',
    also: ['tcc.r1.lido', 'tcc.r1.ficha'],
  }),

  step('r2', 'tcc.chunk.r2.1', {
    title: 'Escolher os capítulos pelo sumário',
    phrase: 'Escolher os capítulos',
    todo: 'Abra o sumário do e-book e separe só o que trata do acordo da Lei 12.846/2013. Não é para ler o livro inteiro.',
    feeds: ['2.1'],
    source: 'simao',
    links: livro,
    done: 'Capítulos escolhidos',
  }),
  step('r2', 'tcc.chunk.r2.2', {
    title: 'O que é o acordo e de onde veio',
    phrase: 'o que é o acordo e de onde veio',
    todo: 'Histórico e função do acordo de leniência na Lei Anticorrupção.',
    feeds: ['2.1'],
    source: 'simao',
    links: livro,
  }),
  step('r2', 'tcc.chunk.r2.3', {
    title: 'Requisitos, efeitos e quem celebra',
    phrase: 'requisitos, efeitos e quem celebra',
    todo: 'O que a empresa precisa cumprir, o que ela ganha com isso e qual órgão assina.',
    feeds: ['2.1'],
    source: 'simao',
    links: livro,
  }),
  step('r2', 'tcc.chunk.r2.4', {
    title: 'O que a empresa se obriga a pagar',
    phrase: 'o que a empresa paga',
    todo: 'Marque toda vez que o livro falar em valor. É o gancho para as seções 2.2 a 2.4.',
    feeds: ['2.1', '2.2'],
    source: 'simao',
    links: livro,
  }),
  step('r2', 'tcc.chunk.r2.5', {
    title: 'Multa, ressarcimento e o resto',
    phrase: 'multa, ressarcimento e o resto',
    todo: 'Veja se os autores separam as parcelas ou tratam o acordo em bloco. A sua hipótese depende dessa separação.',
    feeds: ['2.1', '2.3'],
    source: 'simao',
    links: livro,
  }),
  step('r2', 'tcc.chunk.r2.6', {
    title: 'Desafios e perspectivas',
    phrase: 'desafios e perspectivas',
    todo: 'O que o livro aponta como problema do instituto e serve para a 2.1.',
    feeds: ['2.1'],
    source: 'simao',
    links: livro,
  }),
  step('r2', 'tcc.chunk.r2.7', {
    title: 'Fichamento de Simão e Vianna',
    phrase: 'fichamento',
    todo: 'O que eles dizem sobre o acordo, com página, e a referência já no Zotero.',
    feeds: ['2.1'],
    source: 'simao',
    kind: 'ficha',
    done: 'Fichamento feito',
    also: ['tcc.r2.lido', 'tcc.r2.ficha'],
  }),

  step('r3', 'tcc.chunk.r3.1', {
    title: 'O que a portaria põe no acordo',
    phrase: 'A negociação e o conteúdo do acordo',
    where: 'arts. 1º a 19',
    todo: 'Política de leniência, negociação e o que o acordo precisa conter. Anote o vocabulário que muda em relação ao livro.',
    feeds: ['2.1'],
    source: 'portaria',
    links: portaria,
  }),
  step('r3', 'tcc.chunk.r3.2', {
    title: 'A multa na portaria',
    phrase: 'a multa',
    where: 'arts. 20 a 28',
    todo: 'Os critérios de redução: autodenúncia, colaboração, condições de pagamento e programa de integridade. É a base da 2.2.',
    feeds: ['2.2'],
    source: 'portaria',
    links: portaria,
  }),
  step('r3', 'tcc.chunk.r3.3', {
    title: 'Vantagem, perdimento e dano',
    phrase: 'vantagem, perdimento e dano',
    where: 'arts. 29 a 36',
    todo: 'O centro do seu capítulo 2. Art. 29: como se estima a vantagem. Art. 30: perdimento de 70% a 100% dela. Art. 33: dano e vantagem que coincidem contam uma vez só, como ressarcimento.',
    feeds: ['2.3', '2.4'],
    source: 'portaria',
    links: portaria,
  }),
  step('r3', 'tcc.chunk.r3.4', {
    title: 'O acordo da Arla por dentro',
    phrase: 'o acordo da Arla por dentro',
    where: 'cláusula 8ª e Anexo II',
    todo: 'O Anexo II tem duas páginas e traz a conta da multa: 1,5% da base, com redução de dois terços. Vantagem e dano aparecem como “não se aplica”.',
    feeds: ['2.2', '4.6'],
    source: 'arla',
    links: [
      { href: LINKS.arlaAnexo, label: 'Abrir o Anexo II' },
      { href: LINKS.arla, label: 'Acordo inteiro' },
    ],
  }),
  step('r3', 'tcc.chunk.r3.5', {
    title: 'Quadro das rubricas',
    phrase: 'quadro das rubricas',
    todo: 'Uma linha por rubrica: onde está, o que é e a pergunta que ela abre. Como a Arla só tem multa, vale abrir uma segunda íntegra: o Anexo II da BRF (2022) é o demonstrativo de cálculo das rubricas.',
    feeds: ['2.2', '2.3', '2.4'],
    kind: 'quadro',
    done: 'Quadro preenchido',
    links: [
      { href: LINKS.brfAnexo, label: 'Anexo II da BRF' },
      { href: LINKS.acordosCgu, label: 'Todos os acordos' },
    ],
  }),
  step('r3', 'tcc.chunk.r3.6', {
    title: 'Fichamento da portaria e da Arla',
    phrase: 'fichamento',
    todo: 'Releia o que marcou e feche o quadro: multa, dano, e vantagem ou perdimento.',
    feeds: ['2.2', '2.3', '2.4'],
    source: 'portaria',
    kind: 'ficha',
    done: 'Fichamento feito',
    also: ['tcc.r3.lido', 'tcc.r3.ficha'],
  }),
  step('r3', 'tcc.r3.brigagao', {
    title: 'Brigagão e Gelbcke',
    phrase: 'Brigagão e Gelbcke',
    todo: 'Brigagão é artigo curto e defende a dedução pelo art. 3º do CTN: tributo não é sanção. Do Gelbcke, só os trechos já marcados, sobre multa compensatória e punitiva.',
    feeds: ['3.6', '4.4', '3.3'],
    source: 'brigagao',
    optional: true,
    ticks: [
      { id: 'tcc.r3.brigagao', label: 'Li o Brigagão' },
      { id: 'tcc.r3.gelbcke', label: 'Li os trechos do Gelbcke' },
    ],
    links: [{ href: LINKS.brigagao, label: 'Abrir o Brigagão' }],
  }),

  step('r4', 'tcc.r4.moreira', {
    title: 'Moreira e Antunes',
    phrase: 'Moreira e Antunes',
    where: 'páginas 395 a 411',
    todo: 'Se só couber um opcional, é este: completa a referência que está sem dados no projeto. Trata da dedução de multas e do tributo usado como sanção.',
    feeds: ['3.3', '3.4'],
    source: 'moreira',
    optional: true,
    done: 'Li o artigo',
    links: [{ href: LINKS.moreira, label: 'Abrir o PDF' }],
  }),
  step('r4', 'tcc.r4.parecer', {
    title: 'Parecer Normativo CST 61/1979',
    phrase: 'Parecer Normativo CST 61/1979',
    todo: 'De onde vem a ideia de que a multa por infração a lei não tributária não é despesa necessária.',
    feeds: ['3.2', '3.3', '3.4'],
    source: 'pn61',
    optional: true,
    done: 'Li o parecer',
    links: [{ href: LINKS.pn61, label: 'Abrir o parecer' }],
  }),
  step('r4', 'tcc.r4.andrade', {
    title: 'Larissa Andrade, o contraponto',
    phrase: 'Larissa Andrade, o contraponto',
    todo: 'Ela defende deduzir o acordo em bloco, o contrário da sua hipótese. É a autora do artigo da RTFP que está sem autor no projeto.',
    feeds: ['4.2'],
    source: 'andrade26',
    optional: true,
    done: 'Li o artigo',
    links: [{ href: LINKS.andrade, label: 'Abrir o artigo' }],
  }),
  step('r4', 'tcc.r4.alencar', {
    title: 'Alencar, corrupção e renda da empresa',
    phrase: 'Alencar',
    where: 'páginas 193 a 214',
    todo: 'A tributação da renda de empresas envolvidas em corrupção e a influência das convenções internacionais.',
    feeds: ['3.6'],
    source: 'alencar',
    optional: true,
    done: 'Li o artigo',
    links: [{ href: LINKS.alencar, label: 'Abrir o artigo' }],
  }),
  step('r4', 'tcc.r4.lacaz', {
    title: 'Schoueri e Galdino, o texto de 2023',
    phrase: 'Schoueri e Galdino de 2023',
    todo: 'O PDF fica no site do Lacaz Martins, mas pelo título é o capítulo de Schoueri e Galdino que já está na sua bibliografia. Cite pelos autores.',
    feeds: ['3.1', '3.6'],
    source: 'schoueri23',
    optional: true,
    done: 'Li o texto',
    links: [{ href: LINKS.schoueri23, label: 'Abrir o PDF' }],
  }),

  step('folga', 'tcc.catchup.1', {
    title: 'Dia de recuperação',
    phrase: 'Um dia para pôr em dia',
    todo: 'Nada novo hoje. Feche o que ficou sem fichamento nas leituras 1 a 3. Se está em dia, descanse.',
    feeds: [],
    kind: 'folga',
    done: 'Dia aproveitado',
  }),
  step('folga', 'tcc.catchup.2', {
    title: 'Segundo dia de recuperação',
    phrase: 'mais um, se precisar',
    todo: 'Última folga do plano antes do direito comparado.',
    feeds: [],
    kind: 'folga',
    done: 'Dia aproveitado',
  }),

  step('r5', 'tcc.chunk.r5.1', {
    title: 'A lei alemã',
    phrase: 'A lei alemã',
    where: 'EStG, § 4, Abs. 5, nº 8',
    todo: 'Leitura curta. Extraia a regra (a multa não se deduz), a exceção para a parte que retira a vantagem do ilícito e o que só repara o dano.',
    feeds: ['3.7', '2.4'],
    source: 'estg',
    links: [{ href: LINKS.estg, label: 'Abrir o § 4' }],
  }),
  step('r5', 'tcc.chunk.r5.2', {
    title: 'Coluna Alemanha',
    phrase: 'coluna Alemanha',
    todo: 'No quadro comparado: a regra, o que não se deduz, a consequência e o que você leva para a 3.7.',
    feeds: ['3.7'],
    kind: 'quadro',
    done: 'Coluna pronta',
  }),
  step('r5', 'tcc.chunk.r5.3', {
    title: 'O regulamento americano',
    phrase: 'o regulamento americano',
    where: 'Treas. Reg. § 1.162-21, (a), (b) e (e)(4)',
    todo: 'O (a) proíbe. O (b) abre exceção para a restituição identificada no acordo. O (e)(4) diz quando devolver o lucro conta como restituição.',
    feeds: ['3.7', '2.4'],
    source: 'treas',
    links: [{ href: LINKS.treas, label: 'Abrir o regulamento' }],
  }),
  step('r5', 'tcc.chunk.r5.4', {
    title: 'Coluna Estados Unidos',
    phrase: 'coluna Estados Unidos',
    todo: 'O mesmo roteiro da coluna alemã, com atenção à exigência de identificar a parcela no próprio acordo.',
    feeds: ['3.7'],
    kind: 'quadro',
    done: 'Coluna pronta',
  }),
  step('r5', 'tcc.chunk.r5.5', {
    title: 'Coluna Brasil',
    phrase: 'coluna Brasil',
    todo: 'Monte com o que já está fichado. Ainda é mapa, não conclusão.',
    feeds: ['3.7'],
    kind: 'quadro',
    done: 'Coluna pronta',
  }),
  step('r5', 'tcc.chunk.r5.6', {
    title: 'As três colunas lado a lado',
    phrase: 'as três colunas lado a lado',
    todo: 'Leia as três juntas, só para multa, reparação e perdimento. Se já dá para escrever a 3.7 com isso, feche a leitura.',
    feeds: ['3.7'],
    kind: 'quadro',
    done: 'Comparação fechada',
    also: ['tcc.r5.lido', 'tcc.r5.ficha'],
  }),
  step('r5', 'tcc.r5.ocde', {
    title: 'Recomendação da OCDE',
    phrase: 'recomendação da OCDE',
    todo: 'De 2009. Só o padrão de não deduzir suborno e a diferença entre propina e o que se paga no acordo.',
    feeds: ['3.6'],
    source: 'ocde',
    optional: true,
    done: 'Li a recomendação',
    links: [{ href: LINKS.ocde, label: 'Abrir o PDF' }],
  }),

  ...(['2.1', '2.2', '2.3', '2.4'] as const).map((section, index) =>
    step('r6', `tcc.r6.2${index + 1}`, {
      title: [
        'O acordo, em uma frase',
        'A multa, em uma frase',
        'O ressarcimento, em uma frase',
        'O perdimento, em uma frase',
      ][index],
      phrase: ['O acordo, em uma frase', 'a multa', 'o ressarcimento', 'o perdimento'][index],
      where: `esboço da seção ${section}`,
      todo: 'Escreva a frase-tese da seção, veja quais fichas sustentam e anote o que falta.',
      feeds: [section],
      section,
      kind: 'roteiro',
      done: 'Esboço feito',
    }),
  ),
  step('r6', 'tcc.chunk.r6.5', {
    title: 'A ordem do capítulo',
    phrase: 'a ordem do capítulo',
    todo: 'Leia as quatro frases-tese em sequência. Se a história não anda, mude a ordem ou o título.',
    feeds: ['2.1', '2.2', '2.3', '2.4'],
    kind: 'roteiro',
    done: 'Ordem definida',
  }),
  step('r6', 'tcc.chunk.r6.6', {
    title: 'O que ainda falta',
    phrase: 'o que ainda falta',
    todo: 'Passe por cada seção e anote a fonte que falta. O que depende da biblioteca do Mackenzie fica marcado.',
    feeds: ['2.1', '2.2', '2.3', '2.4'],
    kind: 'roteiro',
    done: 'Lacunas anotadas',
  }),
  step('r6', 'tcc.chunk.r6.7', {
    title: 'Roteiro do capítulo 2 fechado',
    phrase: 'roteiro fechado',
    todo: 'Quatro seções, uma frase cada, com a fonte ao lado. A escrita começa em seguida.',
    feeds: ['2.1', '2.2', '2.3', '2.4'],
    kind: 'roteiro',
    done: 'Roteiro fechado',
  }),
]

export const STEPS: Step[] = RAW_STEPS.map((item) => ({
  ...item,
  title: glue(item.title),
  todo: glue(item.todo),
  ...(item.where ? { where: glue(item.where) } : {}),
}))

const stepMap = new Map(STEPS.map((item) => [item.key, item]))
export function stepByKey(key: string): Step | undefined {
  return stepMap.get(key)
}

/** "trecho 3 de 8" */
export function stepPlace(item: Step): string {
  const mates = STEPS.filter((other) => other.block === item.block)
  return `${mates.indexOf(item) + 1} de ${mates.length}`
}

export function stepDone(checks: Record<string, boolean>, item: Step): boolean {
  return item.ticks.every((tick) => checks[tick.id])
}

export function stepRatio(checks: Record<string, boolean>, item: Step): number {
  return item.ticks.filter((tick) => checks[tick.id]).length / item.ticks.length
}

// ---------------------------------------------------------------- preparo e apoio

export const PREP: { id: string; label: string; hint: string }[] = [
  { id: 'tcc.metodo', label: 'Ler o método', hint: 'Três passos, dois minutos' },
  { id: 'tcc.zotero.app', label: 'Instalar o Zotero e o conector', hint: 'No computador em que você baixa os PDFs' },
  { id: 'tcc.zotero.colecao', label: 'Criar a coleção TCC', hint: 'Uma pasta só para este trabalho' },
]

export const METHOD: { title: string; text: string }[] = [
  {
    title: 'Triagem, de 10 a 15 minutos',
    text: 'Sumário, introdução e conclusão. A pergunta é uma só: isso entra no meu TCC? Se não entra, anote o porquê em uma linha e siga.',
  },
  {
    title: 'Leitura das partes úteis',
    text: 'Só os trechos que a triagem escolheu. Marque tese, argumento e frase citável, sempre com a página.',
  },
  {
    title: 'Fichamento no mesmo dia',
    text: 'Curto, uma ficha por fonte. Depois a memória esfria.',
  },
]
export const GOLDEN_RULE = 'Toda citação com página. Sem ela não dá para citar na ABNT nem defender a frase na banca.'

export type Ruling = { id: string; name: string; about: string; section: string }
/** Os acórdãos da lista do projeto. A marca é "inteiro teor baixado". */
export const RULINGS: Ruling[] = [
  { id: 'carf.1302-002.549', name: '1302-002.549', about: '20/02/2018, glosa e imputação temporal', section: '4.3' },
  { id: 'carf.1004-000.137', name: '1004-000.137', about: '08/04/2024, caso J&F', section: '4.4' },
  { id: 'carf.csrf-jf', name: 'CSRF, 16561.720011/2021-27', about: 'recurso da Fazenda não conhecido', section: '4.5' },
  { id: 'carf.9101-002.196', name: '9101-002.196', about: '1º/02/2016, 1ª Turma da CSRF', section: '4.2' },
  { id: 'carf.9101-003.876', name: '9101-003.876', about: '06/11/2018, 1ª Turma da CSRF', section: '4.2' },
  { id: 'carf.9101-006.652', name: '9101-006.652', about: '12/07/2023, 1ª Turma da CSRF', section: '4.2' },
  { id: 'carf.1201-002.665', name: '1201-002.665', about: '1ª Seção', section: '4.2' },
  { id: 'carf.1301-006.033', name: '1301-006.033', about: '1ª Seção', section: '4.2' },
  { id: 'carf.1402-006.778', name: '1402-006.778', about: '1ª Seção', section: '4.2' },
]

export const REFERENCE_LINKS: LinkRef[] = [
  { href: LINKS.lei12846, label: 'Lei nº 12.846/2013, Lei Anticorrupção' },
  { href: LINKS.lei4506, label: 'Lei nº 4.506/1964, art. 47' },
  { href: LINKS.portaria, label: 'Portaria CGU/AGU nº 1/2025' },
  { href: LINKS.acordosCgu, label: 'Acordos de leniência celebrados, CGU' },
  { href: LINKS.carf, label: 'Pesquisa de acórdãos do CARF' },
  { href: LINKS.zoteroAjuda, label: 'Ajuda do Zotero' },
]

/** Os dois quadros de fichamento. As chaves das notas são as da primeira versão. */
export const RUBRICS = [
  { id: 'multa', label: 'Multa', feeds: '2.2' },
  { id: 'ressarcimento', label: 'Ressarcimento do dano', feeds: '2.3' },
  { id: 'lucro', label: 'Perdimento, lucro ou vantagem', feeds: '2.4' },
  { id: 'outra', label: 'Outra rubrica', feeds: '' },
] as const
export const RUBRIC_FIELDS = [
  { id: 'onde', label: 'Onde está' },
  { id: 'oque', label: 'O que é' },
  { id: 'nota', label: 'A pergunta que ela abre' },
] as const

export const COMPARE_ROWS = [
  { id: 'regra', label: 'A regra' },
  { id: 'recusa', label: 'O que não se deduz' },
  { id: 'efeito', label: 'A consequência' },
  { id: 'levar', label: 'O que levar para a 3.7' },
] as const
export const COMPARE_COLS = [
  { id: 'br', label: 'Brasil' },
  { id: 'de', label: 'Alemanha' },
  { id: 'us', label: 'Estados Unidos' },
] as const
