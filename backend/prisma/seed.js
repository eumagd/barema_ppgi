/*
 * Dados de DEMONSTRAÇÃO (fictícios) — APAGA tudo o que houver no banco.
 * Rodar com: npx prisma db seed
 *
 * O cenário está em prisma/demo-dados.js. O seed usa os próprios serviços da plataforma
 * (carga Qualis, importação do QLattes, Fuzzy Match e motor de cálculo), então os números
 * mostrados nas telas são exatamente os que o sistema calcula.
 *
 * Para uso real, NÃO rode o seed: use `npm run preparar` e `npm run criar-usuario`.
 */
const { PrismaClient } = require("@prisma/client");
const { hashSenha } = require("../src/lib/senha");
const { normalizarTexto } = require("../src/lib/texto");
const { PARAMETROS } = require("../src/dominio/parametros-resolucao-1-2025");
const { criarAutor } = require("../src/modulos/cadastros/comum");
const { criarServicoQualis } = require("../src/modulos/qualis/qualis.servico");
const { criarServicoImportacao } = require("../src/modulos/importacoes/importacao.servico");
const { criarServicoFuzzy } = require("../src/modulos/correspondencias/fuzzy.servico");
const { criarServicoCalculo } = require("../src/modulos/avaliacoes/calculo.servico");
const demo = require("./demo-dados");

const prisma = new PrismaClient();

async function limpar() {
  // Ordem inversa das dependências.
  await prisma.correspondencia.deleteMany();
  await prisma.avaliacaoPublicacao.deleteMany();
  await prisma.avaliacao.deleteMany();
  await prisma.autoria.deleteMany();
  await prisma.publicacao.deleteMany();
  await prisma.estratoQualis.deleteMany();
  await prisma.veiculo.deleteMany();
  await prisma.autor.deleteMany();
  await prisma.coorientacao.deleteMany();
  await prisma.discente.deleteMany();
  await prisma.externo.deleteMany();
  await prisma.turma.deleteMany();
  await prisma.disciplina.deleteMany();
  await prisma.docente.deleteMany();
  await prisma.importacao.deleteMany();
  await prisma.loteImportacao.deleteMany();
  await prisma.parametro.deleteMany();
  await prisma.resolucao.deleteMany();
  await prisma.tokenRedefinicaoSenha.deleteMany();
  await prisma.usuario.deleteMany();
}

async function main() {
  await limpar();

  /* Acesso e resolução */
  await prisma.usuario.createMany({
    data: [
      { nome: "Secretaria do PPGI", email: "secretaria@ic.ufal.br", senha_hash: hashSenha("ppgi2026"), perfil: "SECRETARIA" },
      { nome: "Coordenação do PPGI", email: "coordenacao@ic.ufal.br", senha_hash: hashSenha("ppgi2026"), perfil: "COORDENACAO" },
    ],
  });
  const coordenacao = await prisma.usuario.findUnique({ where: { email: "coordenacao@ic.ufal.br" } });
  const resolucao = await prisma.resolucao.create({
    data: {
      numero_ano: "1/2025",
      data_vigencia: new Date("2025-01-01"),
      link_documento: "https://ic.ufal.br/pt-br/pos-graduacao/informatica/documentos/regimento/resolucoes/resolucoes_-1-_assinado-1.pdf/view",
    },
  });
  await prisma.parametro.createMany({ data: PARAMETROS.map((p) => ({ ...p, id_resolucao: resolucao.id_resolucao })) });

  /* Docentes (e seus registros de autor) */
  const docentes = {};
  for (const d of demo.DOCENTES) {
    docentes[d.chave] = await prisma.docente.create({
      data: {
        matricula: d.matricula,
        nome: d.nome,
        email: d.email,
        departamento: d.departamento,
        vinculo: d.vinculo,
        data_vinculo: d.data_vinculo ? new Date(d.data_vinculo) : null,
        id_lattes: d.id_lattes,
        url_lattes: `http://lattes.cnpq.br/${d.id_lattes}`,
        autor: criarAutor("DOCENTE", d.nome, d.citacao),
      },
      include: { autor: true },
    });
  }

  /* Externos, discentes, orientações e coorientações */
  const externos = {};
  for (const x of demo.EXTERNOS) {
    externos[x.chave] = await prisma.externo.create({ data: { nome: x.nome, inst_origem: x.inst_origem, autor: criarAutor("EXTERNO", x.nome) }, include: { autor: true } });
  }
  const discentes = {};
  for (const d of demo.DISCENTES) {
    discentes[d.chave] = await prisma.discente.create({
      data: {
        matricula: d.matricula,
        nome: d.nome,
        ano_ingresso: d.ano_ingresso,
        id_orientador: docentes[d.orientador].id_docente,
        data_conclusao: d.data_conclusao ? new Date(d.data_conclusao) : null,
        autor: criarAutor("DISCENTE", d.nome),
      },
      include: { autor: true },
    });
    if (d.coorientador) {
      await prisma.coorientacao.create({
        data: d.coorientador.docente
          ? { id_discente: discentes[d.chave].id_discente, id_docente: docentes[d.coorientador.docente].id_docente }
          : { id_discente: discentes[d.chave].id_discente, id_externo: externos[d.coorientador.externo].id_externo },
      });
    }
  }

  /* Disciplinas e turmas (o nome com "Estudo Dirigido" marca a disciplina, como a API faz) */
  const disciplinas = {};
  for (const x of demo.DISCIPLINAS) {
    disciplinas[x.codigo] = await prisma.disciplina.create({
      data: { ...x, estudo_dirigido: normalizarTexto(x.nome).includes("estudo dirigido") },
    });
  }
  for (const t of demo.TURMAS) {
    await prisma.turma.create({
      data: { id_disciplina: disciplinas[t.disciplina].id_disciplina, id_docente: docentes[t.docente].id_docente, ano: t.ano, semestre: t.semestre },
    });
  }

  /* Tabelas Qualis, pela carga real (fica no histórico da tela Bases Qualis) */
  const qualis = criarServicoQualis({ prisma });
  await qualis.carregar({ buffer: demo.csvCapes(), nomeArquivo: "qualis-capes-2017-2020.csv", fonte: "CAPES", anoBase: 2020, idUsuario: coordenacao.id_usuario });
  await qualis.carregar({ buffer: demo.csvEventos(), nomeArquivo: "qualis-eventos-computacao.csv", fonte: "EVENTOS", anoBase: demo.A, idUsuario: coordenacao.id_usuario });

  /* Produção pelo CSV do QLattes (roda o Fuzzy Match no fim de cada importação) */
  const importacao = criarServicoImportacao({ prisma });
  for (const chave of ["ana", "bruno", "fernanda"]) {
    await importacao.importar({ buffer: demo.csvQLattes(chave), nomeArquivo: `${chave}.csv`, idDocente: docentes[chave].id_docente, idUsuario: coordenacao.id_usuario });
  }

  /* Eventos e coautores discentes: publicação manual (o CSV do QLattes não traz) */
  const autorDe = (chave) => (docentes[chave] || discentes[chave]).autor.id_autor;
  const fuzzy = criarServicoFuzzy({ prisma });
  for (const p of demo.PUBLICACOES_MANUAIS) {
    const veiculo = await prisma.veiculo.findUnique({ where: { tipo_issn_sigla: { tipo: "CONFERENCIA", issn_sigla: p.evento } } });
    const pub = await prisma.publicacao.create({
      data: {
        titulo: p.titulo,
        titulo_normalizado: normalizarTexto(p.titulo),
        ano_publicacao: p.ano,
        id_veiculo: veiculo.id_veiculo,
        autorias: { create: p.autores.map((chave, i) => ({ id_autor: autorDe(chave), ordem_autoria: i + 1 })) },
      },
    });
    await fuzzy.processar([pub.id_publicacao]);
  }

  /* Processos avaliativos, com o cálculo gravado pelo motor */
  const calculo = criarServicoCalculo({ prisma });
  const ana = await prisma.avaliacao.create({
    data: { tipo: "RECREDENCIAMENTO", data_solicitacao: new Date(`${demo.ANO}-08-20`), id_docente: docentes.ana.id_docente, id_resolucao: resolucao.id_resolucao },
  });
  await calculo.recalcularAvaliacao(ana.id_processo);
  await prisma.avaliacao.update({
    where: { id_processo: ana.id_processo },
    data: { status: "DEFERIDO", valido_ate: new Date(`${demo.ANO + 2}-08-31`), status_relatorio: "ENVIADO", data_envio_relatorio: new Date(`${demo.ANO}-09-15T10:00:00Z`) },
  });

  const bruno = await prisma.avaliacao.create({
    data: { tipo: "RECREDENCIAMENTO", data_solicitacao: new Date(`${demo.ANO}-09-15`), id_docente: docentes.bruno.id_docente, id_resolucao: resolucao.id_resolucao },
  });
  await calculo.recalcularAvaliacao(bruno.id_processo);

  const [publicacoes, pendentes, mescladas] = await Promise.all([
    prisma.publicacao.count({ where: { id_mesclada_em: null } }),
    prisma.correspondencia.count({ where: { decisao: "PENDENTE" } }),
    prisma.correspondencia.count({ where: { decisao: "AUTOMATICA" } }),
  ]);
  console.log(
    `Seed de demonstração concluído: ${demo.DOCENTES.length} docentes, ${demo.DISCENTES.length} discentes, ${publicacoes} publicações, ` +
      `${mescladas} coautoria(s) juntada(s) pelo Fuzzy Match, ${pendentes} para revisar, 2 processos.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
