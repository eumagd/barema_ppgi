/*
 * Cenário de demonstração (dados FICTÍCIOS), usado pelo seed (npx prisma db seed) e pelo gerador
 * dos arquivos de exemplo (npm run demo:arquivos). Os anos são relativos ao ano atual, para o
 * período padrão (os 3 anos completos anteriores) sempre ter produção.
 *
 * Quem é quem na apresentação:
 *  - Ana Souza (Permanente): APTA ao recredenciamento (pontos, periódico, discente, orientação, docência).
 *  - Bruno Lima (Permanente): processo EM ANDAMENTO e NÃO APTO (sem discente, orientação e docência).
 *  - Fernanda Rocha (Permanente desde o ano passado): RECÉM-CREDENCIADA, isenta de Orientação e Docência; apta.
 *  - Gustavo Nogueira e Helena Barros (Colaboradores): sem produção até o .zip ser importado ao vivo.
 *  - Carla Pereira (sem vínculo): candidata ao CREDENCIAMENTO; o CSV dela é importado ao vivo e a deixa apta.
 * ISSNs e IDs Lattes são inventados (1000-00xx e 1000000000000xxx).
 */
const ANO = new Date().getFullYear();
const A = ANO - 1; // ano passado
const B = ANO - 2;
const C = ANO - 3;

const AREA = "Ciência da Computação";

/* ---------- Tabelas Qualis ---------- */
const QUALIS_CAPES = [
  ["1000-0001", "JOURNAL OF NETWORK ANALYTICS", AREA.toUpperCase(), "A1"],
  ["1000-0002", "TRANSACTIONS ON PARALLEL AND DISTRIBUTED SYSTEMS", AREA.toUpperCase(), "A2"],
  ["1000-0003", "JOURNAL OF SOFTWARE ENGINEERING RESEARCH AND DEVELOPMENT", AREA.toUpperCase(), "A4"],
  ["1000-0004", "REVISTA DE INFORMÁTICA TEÓRICA E APLICADA", AREA.toUpperCase(), "B3"],
  ["1000-0005", "INTERNET OF THINGS JOURNAL", AREA.toUpperCase(), "A1"],
  ["1000-0006", "INFORMATION SCIENCES", AREA.toUpperCase(), "A1"],
  ["1000-0007", "OPEN ACCESS COMPUTING JOURNAL", AREA.toUpperCase(), "A2"],
  ["1000-0008", "EXPERT SYSTEMS WITH APPLICATIONS", AREA.toUpperCase(), "A3"],
  ["1000-0009", "JOURNAL OF SYSTEMS AND SOFTWARE", AREA.toUpperCase(), "A3"],
  ["1000-0010", "FORMAL ASPECTS OF COMPUTING", AREA.toUpperCase(), "A2"],
  ["1000-0011", "JOURNAL OF EDUCATIONAL COMPUTING", AREA.toUpperCase(), "B1"],
  ["1000-0001", "JOURNAL OF NETWORK ANALYTICS", "MEDICINA I", "B2"], // outra área: ignorada na carga
];
const QUALIS_EVENTOS = [
  ["SBBD", "Simpósio Brasileiro de Banco de Dados", "A4"],
  ["SBES", "Simpósio Brasileiro de Engenharia de Software", "A3"],
  ["BRACIS", "Brazilian Conference on Intelligent Systems", "A3"],
  ["SBRC", "Simpósio Brasileiro de Redes de Computadores", "A3"],
  ["WSCAD", "Simpósio em Sistemas Computacionais de Alto Desempenho", "B2"],
  ["SBSI", "Simpósio Brasileiro de Sistemas de Informação", "B1"],
  ["SBIE", "Simpósio Brasileiro de Informática na Educação", "B1"],
];
/* Para a apresentação: base PUC-RS (a CAPES continua valendo quando as duas classificam). */
const QUALIS_PUCRS = [
  ["1000-0012", "Computers and Education Review", "A3"],
  ["1000-0004", "Revista de Informática Teórica e Aplicada", "A4"],
];

/* ---------- Pessoas ---------- */
const DOCENTES = [
  { chave: "ana", matricula: "IC0001", nome: "Ana C. Souza", email: "ana.souza@ic.ufal.br", departamento: "Ciência da Computação", vinculo: "PERMANENTE", data_vinculo: "2015-03-01", id_lattes: "1000000000000001", citacao: "SOUZA, A. C." },
  { chave: "bruno", matricula: "IC0002", nome: "Bruno M. Lima", email: "bruno.lima@ic.ufal.br", departamento: "Sistemas de Software", vinculo: "PERMANENTE", data_vinculo: "2016-03-01", id_lattes: "1000000000000002", citacao: "LIMA, B. M." },
  { chave: "fernanda", matricula: "IC0003", nome: "Fernanda P. Rocha", email: "fernanda.rocha@ic.ufal.br", departamento: "Sistemas de Software", vinculo: "PERMANENTE", data_vinculo: `${A}-06-01`, id_lattes: "1000000000000003", citacao: "ROCHA, F. P." },
  { chave: "carla", matricula: "IC0004", nome: "Carla R. Pereira", email: "carla.pereira@ic.ufal.br", departamento: "Ciência da Computação", vinculo: null, data_vinculo: null, id_lattes: "1000000000000004", citacao: "PEREIRA, C. R." },
  { chave: "gustavo", matricula: "IC0005", nome: "Gustavo T. Nogueira", email: "gustavo.nogueira@ic.ufal.br", departamento: "Computação Aplicada", vinculo: "COLABORADOR", data_vinculo: `${C}-03-01`, id_lattes: "1000000000000005", citacao: "NOGUEIRA, G. T." },
  { chave: "helena", matricula: "IC0006", nome: "Helena S. Barros", email: "helena.barros@ic.ufal.br", departamento: "Ciência da Computação", vinculo: "COLABORADOR", data_vinculo: "2019-03-01", id_lattes: "1000000000000006", citacao: "BARROS, H. S." },
];

const DISCENTES = [
  { chave: "marina", matricula: `PPGI${A}001`, nome: "Marina Costa", ano_ingresso: A, orientador: "ana" },
  { chave: "pedro", matricula: `PPGI${C}004`, nome: "Pedro Henrique Alves", ano_ingresso: C, orientador: "ana", data_conclusao: `${A}-08-15` },
  { chave: "lucas", matricula: `PPGI${B}002`, nome: "Lucas Andrade", ano_ingresso: B, orientador: "bruno", coorientador: { docente: "gustavo" } },
  { chave: "rafael", matricula: `PPGI${A}003`, nome: "Rafael Tenório", ano_ingresso: A, orientador: "fernanda", coorientador: { externo: "paulo" } },
];
const EXTERNOS = [{ chave: "paulo", nome: "Paulo Henrique Lins", inst_origem: "UFPE" }];

const DISCIPLINAS = [
  { codigo: "PPGI101", nome: "Aprendizado de Máquina", nivel: "POS_GRADUACAO" },
  { codigo: "PPGI190", nome: "Estudo Dirigido em Sistemas Distribuídos", nivel: "POS_GRADUACAO" },
  { codigo: "COMP210", nome: "Estruturas de Dados", nivel: "GRADUACAO" },
];
const TURMAS = [
  { disciplina: "PPGI101", docente: "ana", ano: A, semestre: 2 },
  { disciplina: "PPGI101", docente: "gustavo", ano: A, semestre: 1 },
  { disciplina: "PPGI190", docente: "helena", ano: A, semestre: 1 }, // Estudo Dirigido: não conta
  { disciplina: "COMP210", docente: "bruno", ano: A, semestre: 1 }, // graduação: não conta por padrão
];

/* ---------- Produção (CSV do QLattes) ---------- */
const j = (titulo, ano, periodico, issn, qualis) => ({ titulo, ano, periodico, issn, qualis });
const CSV_QLATTES = {
  // Importados pelo seed:
  ana: {
    nome: "Ana Cristina Souza",
    artigos: [
      j("Aprendizado ativo para classificação de textos", A, "Information Sciences", "1000-0006", "A1"),
      j("Compressão de modelos federados", B, "Transactions on Parallel and Distributed Systems", "1000-0002", "A2"),
      j("Métricas de legibilidade de código", C, "Journal of Systems and Software", "1000-0009", "A3"),
    ],
  },
  bruno: {
    nome: "Bruno Moreira Lima",
    artigos: [
      j("Compressão de modelos federados", B, "Transactions on Parallel and Distributed Systems", "1000-0002", "A2"),
      j("Detecção de anomalias em fluxos de rede", A, "Journal of Network Analytics", "1000-0001", "A1"),
      j("Ferramenta de testes mutantes", C, "Journal of Software Engineering Research and Development", "1000-0003", "A4"),
      j("Revisão sistemática de SLAs", B, "Revista de Informática Teórica e Aplicada", "1000-0004", "B3"),
      j("Edge scheduling for IoT workloads", A, "Internet of Things Journal", "1000-0005", "A1"),
      j("Visualização de dados educacionais", B, "Journal of Educational Computing", "1000-0011", "B1"),
      j("Ensino de programação com juízes on-line", C, "Revista Alagoana de Computação", "", "N"),
    ],
  },
  fernanda: {
    nome: "Fernanda Pereira Rocha",
    artigos: [
      j("Detecção de anomalias em fluxos de redes", A, "Journal of Network Analytics", "1000-0001", "A1"), // ~94: junta com o do Bruno
      j("Edge scheduling for IoT workloads", A, "Internet of Things Journal", "1000-0005", "A1"),
      j("Gêmeos digitais para cidades inteligentes", A, "Open Access Computing Journal", "1000-0007", "A2"),
      j("Aprendizado federado em cidades inteligentes", B, "Information Sciences", "1000-0006", "A1"),
      j("Visualização de dados educacionais abertos", B, "Journal of Educational Computing", "1000-0011", "B1"), // ~83: vai para a Revisão
    ],
  },
  // Arquivos da apresentação (pasta demo/qlattes):
  carla: {
    nome: "Carla Ribeiro Pereira",
    artigos: [
      j("Síntese de programas a partir de exemplos", A, "Information Sciences", "1000-0006", "A1"),
      j("Verificação formal de contratos inteligentes", B, "Formal Aspects of Computing", "1000-0010", "A2"),
      j("Análise estática de vulnerabilidades em Python", A, "Journal of Systems and Software", "1000-0009", "A3"),
      j("Refatoração automática de testes", B, "Expert Systems with Applications", "1000-0008", "A3"),
      j("Uma ferramenta de testes mutantes", C, "Journal of Software Engineering Research and Development", "1000-0003", "A4"), // ~87: Revisão
      j("Gamificação no ensino de algoritmos", B, "Revista Alagoana de Computação", "", "N"),
    ],
  },
  gustavo: {
    nome: "Gustavo Tavares Nogueira",
    artigos: [
      j("Compressão de modelos federados", B, "Transactions on Parallel and Distributed Systems", "1000-0002", "A2"),
      j("Chatbots para atendimento acadêmico", A, "Journal of Educational Computing", "1000-0011", "B1"),
    ],
  },
  helena: {
    nome: "Helena Souza Barros",
    artigos: [
      j("Gêmeos digitais para cidades inteligentes", A, "Open Access Computing Journal", "1000-0007", "A2"),
      j("Redes neurais em grafos para recomendação", B, "Expert Systems with Applications", "1000-0008", "A3"),
    ],
  },
  desconhecido: {
    nome: "Pesquisador Sem Cadastro",
    id_lattes: "1000000000000099",
    artigos: [j("Um artigo qualquer", A, "Information Sciences", "1000-0006", "A1")],
  },
};

/* Eventos e coautores discentes (o CSV do QLattes não traz): cadastrados como publicação manual. */
const PUBLICACOES_MANUAIS = [
  { titulo: "Consultas aproximadas em grafos de conhecimento", ano: A, evento: "SBBD", autores: ["ana", "marina"] },
  { titulo: "Aprendizado por reforço para roteamento veicular", ano: A, evento: "BRACIS", autores: ["fernanda", "rafael"] },
  { titulo: "Benchmark de consultas em grafos", ano: C, evento: "SBBD", autores: ["bruno"] },
];

/* ---------- Geradores de arquivo ---------- */
const PESOS_PADRAO = { A1: 1, A2: 0.875, A3: 0.75, A4: 0.625, B1: 0.5 };

/** CSV no formato exato do QLattes 0.2.2 (vírgula, sem BOM, aspas só em nome/título/periódico). */
function csvQLattes(chave) {
  const cv = CSV_QLATTES[chave];
  const idLattes = cv.id_lattes || DOCENTES.find((d) => d.chave === chave).id_lattes;
  const linhas = cv.artigos.map((a) => {
    const classificado = a.qualis !== "N";
    return [
      `"${cv.nome}"`,
      `http://lattes.cnpq.br/${idLattes}`,
      a.ano,
      `"${a.titulo}"`,
      `"${a.periodico.toUpperCase()}"`,
      a.issn,
      a.qualis,
      classificado ? (PESOS_PADRAO[a.qualis] ?? 0) : "",
      classificado ? "CIÊNCIA DA COMPUTAÇÃO" : "",
      classificado ? "quadriênio 2017-2020" : "",
    ].join(",");
  });
  return Buffer.from(["nome,lattes_url,ano_publicacao,titulo_publicacao,periodico,issn,qualis,pontos,area,ano_base", ...linhas].join("\n"), "utf8");
}

const csvPontoEVirgula = (cabecalho, linhas) => Buffer.from([cabecalho, ...linhas.map((l) => l.join(";"))].join("\n") + "\n", "utf8");
const csvCapes = () => csvPontoEVirgula("ISSN;Título;Área de Avaliação;Estrato", QUALIS_CAPES);
const csvEventos = () => csvPontoEVirgula("Sigla;Nome;Estrato", QUALIS_EVENTOS);
const csvPucrs = () => csvPontoEVirgula("ISSN;Título;Estrato", QUALIS_PUCRS);

module.exports = {
  ANO, A, B, C, AREA,
  DOCENTES, DISCENTES, EXTERNOS, DISCIPLINAS, TURMAS, CSV_QLATTES, PUBLICACOES_MANUAIS,
  csvQLattes, csvCapes, csvEventos, csvPucrs,
};
