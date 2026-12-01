/*
 * pages/docente — Ficha do docente: tudo numa página só, salvo com um botão.
 *   1. Dados pessoais        (nome, e-mail, matrícula, situação, Lattes, ORCID)
 *   2. Dados no PPGI         (vínculo e início; orientandos e turmas para conferência)
 *   3. Produção científica   (publicações já registradas, CSV do QLattes e publicações
 *                             manuais: eventos e coautores que o CSV não traz)
 *
 * docente.html          → cadastra um docente novo
 * docente.html?d=ID     → edita a ficha de um docente existente
 *
 * Rotas: /api/docentes, /api/docentes/:id/publicacoes, /api/publicacoes, /api/autores, /api/importacoes.
 */
(function (PPGI) {
  "use strict";

  const { Shell, UI, Api, Dados, Feedback, Format, Formulario: F, Repository, TeacherHeader } = PPGI;
  const { escapeHtml: esc } = Format;

  const VINCULOS = [{ value: "PERMANENTE", label: "Permanente" }, { value: "COLABORADOR", label: "Colaborador" }];
  const SITUACOES = [
    { value: "EFETIVO", label: "Efetivo" },
    { value: "SUBSTITUTO", label: "Substituto" },
    { value: "VISITANTE", label: "Visitante" },
    { value: "APOSENTADO", label: "Aposentado" },
  ];
  const TIPOS_VEICULO = [{ value: "CONFERENCIA", label: "Evento" }, { value: "PERIODICO", label: "Periódico" }];
  const ANO = new Date().getFullYear();
  const dataIso = (d) => (d ? String(d).slice(0, 10) : "");

  const pedido = Format.queryParam("d");
  const state = {
    id: Repository.findTeacher(pedido) ? pedido : null,
    docente: null, // GET /docentes/:id (com autor, orientandos e turmas)
    publicacoes: null, // GET /docentes/:id/publicacoes
    pendentes: [], // publicações manuais a gravar no "Salvar"
    coautores: [], // coautores escolhidos para a publicação em edição
    busca: { termo: "", resultados: [] },
    salvando: false,
    versao: 0, // muda depois de salvar: o formulário volta a ser montado com os dados gravados
  };
  const editando = () => Boolean(state.id);

  /* O arquivo escolhido não sobrevive ao redesenho do <input type=file>: fica guardado aqui. */
  let arquivoCsv = null;
  document.addEventListener("change", (e) => {
    if (e.target && e.target.id === "ficha-csv") {
      arquivoCsv = e.target.files[0] || null;
      view.refresh();
    }
  });

  async function carregar() {
    if (!editando()) return view.refresh();
    try {
      const [docente, publicacoes] = await Promise.all([Api.get(`/docentes/${state.id}`), Api.get(`/docentes/${state.id}/publicacoes`)]);
      state.docente = docente;
      state.publicacoes = publicacoes;
    } catch (erro) {
      Feedback.toast(erro.message, "error");
    }
    state.versao++;
    view.refresh();
  }

  /* ---------- 1. Dados pessoais ---------- */
  function dadosPessoais(d) {
    return UI.panel({
      title: "1 · Dados pessoais",
      body: `<div class="grid gap-3 md:grid-cols-2">
          ${F.campo("nome", "Nome completo", { value: d.nome, required: true })}
          ${F.campo("email", "E-mail institucional", { type: "email", value: d.email, required: true, placeholder: "nome@ic.ufal.br" })}
          ${F.campo("matricula", "Matrícula (SIAPE)", { value: d.matricula, required: true })}
          ${F.escolha("situacao_funcional", "Situação funcional", SITUACOES, { value: d.situacao_funcional || "EFETIVO" })}
          ${F.campo("departamento", "Departamento", { value: d.departamento, placeholder: "Ciência da Computação" })}
          ${editando() ? "" : F.campo("nome_citacao", "Nome de citação (opcional)", { placeholder: "SOUZA, A. C.", hint: "Como aparece nas publicações. Vazio = SOBRENOME, I." })}
          ${F.campo("id_lattes", "ID Lattes (16 dígitos)", { value: d.id_lattes, placeholder: "1234567890123456", hint: "Fim do link do currículo; liga o CSV do QLattes ao docente." })}
          ${F.campo("url_lattes", "Link do Currículo Lattes", { type: "url", value: d.url_lattes, placeholder: "http://lattes.cnpq.br/1234567890123456" })}
          ${F.campo("orcid", "ORCID (opcional)", { value: d.orcid, placeholder: "0000-0002-1825-0097" })}
        </div>`,
    });
  }

  /* ---------- 2. Dados no PPGI ---------- */
  function dadosPpgi(d) {
    let conferencia = "";
    if (editando() && state.docente) {
      const orientandos = (d.orientandos || []).map(
        (o) => `<li>${esc(o.nome)} · ${o.data_conclusao ? `defendeu em ${Dados.dataBr(o.data_conclusao)}` : "em andamento"}</li>`,
      );
      const coorientacoes = (d.coorientacoes || []).map((c) => `<li>${esc(c.discente.nome)} · coorientação</li>`);
      const turmas = (d.turmas || []).map(
        (t) => `<li><span class="font-mono text-[12px]">${t.ano}.${t.semestre}</span> ${esc(t.disciplina.codigo)} · ${esc(t.disciplina.nome)}${t.disciplina.estudo_dirigido ? " (Estudo Dirigido, não conta)" : ""}</li>`,
      );
      const lista = (itens, vazio) => (itens.length ? `<ul class="space-y-1 text-[14px]">${itens.join("")}</ul>` : `<p class="text-[13px] text-muted">${vazio}</p>`);
      const t = Repository.findTeacher(state.id);
      conferencia = `<div class="mt-5 grid gap-5 border-t border-ppgi-soft pt-4 md:grid-cols-3">
          <div>${UI.sectionTitle("Orientações")}${lista(orientandos.concat(coorientacoes), "Nenhuma orientação registrada.")}
            <a href="cadastros.html?aba=discentes" class="mt-2 inline-block text-[13px] font-semibold text-ppgi underline">Gerenciar discentes</a></div>
          <div>${UI.sectionTitle("Disciplinas ministradas")}${lista(turmas, "Nenhuma turma registrada.")}
            <a href="cadastros.html?aba=disciplinas" class="mt-2 inline-block text-[13px] font-semibold text-ppgi underline">Gerenciar turmas</a></div>
          <div>${UI.sectionTitle("Processo avaliativo")}<p class="text-[14px]">${t ? esc(t.process.label) : "—"}</p></div>
        </div>`;
    }
    return UI.panel({
      title: "2 · Dados no PPGI",
      body: `<div class="grid gap-3 md:grid-cols-2">
          ${F.escolha("vinculo", "Vínculo com o PPGI", VINCULOS, { value: d.vinculo, placeholder: "Não vinculado" })}
          ${F.campo("data_vinculo", "Início do vínculo", { type: "date", value: dataIso(d.data_vinculo), hint: "Vazio = hoje, ao vincular. Define se é recém-credenciado." })}
        </div>${conferencia}`,
    });
  }

  /* ---------- 3. Produção científica ---------- */
  function tabelaPublicacoes() {
    if (!editando()) return "";
    if (!state.publicacoes) return UI.emptyState("Carregando a produção…");
    if (!state.publicacoes.length) return UI.emptyState("Nenhuma publicação registrada ainda. Importe o CSV do QLattes ou adicione abaixo.");
    const linhas = state.publicacoes.map((p) => [
      `<span class="font-mono text-[13px]">${p.ano}</span>`,
      `<span class="font-semibold text-ink">${esc(p.titulo)}</span>${p.coautores.length ? `<span class="block text-[12px] text-muted">com ${p.coautores.map((c) => `${esc(c.nome)} (${c.tipo.toLowerCase()})`).join(", ")}</span>` : ""}`,
      esc(p.veiculo ? p.veiculo.nome : "—"),
      p.estrato ? UI.tag(`${p.estrato} · ${p.fonte_estrato}`, "blue") : UI.tag("Sem estrato", "fail"),
    ]);
    return `<p class="mb-2 text-[13px] text-muted">${Format.plural(state.publicacoes.length, "publicação registrada", "publicações registradas")}</p>
      ${UI.table({ head: ["Ano", "Publicação", "Veículo", "Estrato"], rows: linhas, caption: "Produção registrada" })}`;
  }

  function blocoCsv() {
    return `<div class="border border-ppgi-soft bg-ppgi-tint/30 p-4">
        ${UI.sectionTitle("Importar do QLattes (CSV)")}
        <label for="ficha-csv" class="block text-[14px] font-semibold text-ppgi">Arquivo .csv exportado pela extensão</label>
        <input id="ficha-csv" type="file" accept=".csv" class="mt-1 block w-full border border-ppgi-soft bg-white p-2 text-[14px]">
        <p class="mt-2 text-[12px] text-muted">${arquivoCsv ? `Escolhido: <strong>${esc(arquivoCsv.name)}</strong> — será importado ao salvar.` : "Opcional. Artigos em periódicos com ISSN e Qualis; reimportar só acrescenta o que é novo."}</p>
      </div>`;
  }

  function blocoNovaPublicacao() {
    const proprio = state.docente && state.docente.autor ? state.docente.autor.id_autor : null;
    const escolhidos = state.coautores.length
      ? `<ul class="mt-2 space-y-1">${state.coautores
          .map((a) => `<li class="flex items-center justify-between gap-2 border border-ppgi-soft bg-white px-3 py-1 text-[14px]"><span>${esc(a.nome)} <span class="text-[12px] text-muted">· ${esc(a.tipo.toLowerCase())}</span></span>${UI.button("Retirar", { variant: "ghost", action: "retirar-coautor", data: { id: a.id_autor } })}</li>`)
          .join("")}</ul>`
      : "";
    const resultados = state.busca.resultados
      .filter((r) => r.id_autor !== proprio && !state.coautores.some((a) => a.id_autor === r.id_autor))
      .map((r) => `<li>${UI.button(`+ ${esc(r.nome)} · ${esc(r.tipo.toLowerCase())}${r.detalhe ? ` · ${esc(r.detalhe)}` : ""}`, { variant: "ghost", action: "adicionar-coautor", data: { id: r.id_autor } })}</li>`)
      .join("");
    const semResultado = state.busca.termo.trim().length >= 2 && !resultados ? `<li class="text-[13px] text-muted">Ninguém encontrado. Discentes e externos se cadastram em Cadastros.</li>` : "";
    return `<div class="border border-ppgi-soft p-4">
        ${UI.sectionTitle("Adicionar publicação (eventos e coautores)")}
        <p class="mb-3 text-[13px] text-muted">Para o que o CSV do QLattes não traz: artigos em eventos e produção com discentes. O docente já entra como autor.</p>
        <div class="grid gap-3 md:grid-cols-2">
          <div class="md:col-span-2">${F.campo("pub_titulo", "Título")}</div>
          ${F.campo("pub_ano", "Ano", { type: "number", value: ANO - 1, min: 1950, max: 2100 })}
          ${F.campo("pub_doi", "DOI (opcional)", { placeholder: "10.5753/sbbd.2025.123" })}
          ${F.escolha("pub_tipo", "Tipo de veículo", TIPOS_VEICULO, { value: "CONFERENCIA" })}
          ${F.campo("pub_chave", "Sigla do evento ou ISSN", { placeholder: "SBBD  ou  1234-5678" })}
          <div class="md:col-span-2">${F.campo("pub_nome", "Nome do evento ou periódico", { placeholder: "Simpósio Brasileiro de Banco de Dados" })}</div>
        </div>
        <div class="mt-3">
          ${UI.searchField({ id: "busca-coautor", label: "Coautores (docente, discente ou externo)", placeholder: "Digite ao menos 2 letras…", value: state.busca.termo, action: "buscar-coautor" })}
          <ul class="mt-2 space-y-1">${resultados}${semResultado}</ul>
          ${escolhidos}
        </div>
        <div class="mt-4">${UI.button("+ Adicionar à lista", { variant: "outline", action: "adicionar-pub" })}</div>
      </div>`;
  }

  function listaPendentes() {
    if (!state.pendentes.length) return "";
    const itens = state.pendentes
      .map(
        (p, i) => `<li class="flex flex-wrap items-center justify-between gap-2 border border-ppgi-yellow bg-ppgi-yellow/10 px-3 py-2 text-[14px]">
          <span><strong>${esc(p.titulo)}</strong> · ${p.ano} · ${esc(p.chave ? `${p.chave} — ` : "")}${esc(p.nome)}${p.coautores.length ? ` · com ${p.coautores.map((a) => esc(a.nome)).join(", ")}` : ""}</span>
          ${UI.button("Retirar", { variant: "ghost", action: "retirar-pub", data: { i } })}
        </li>`,
      )
      .join("");
    return `<div>${UI.sectionTitle(`A gravar ao salvar (${state.pendentes.length})`)}<ul class="space-y-1.5">${itens}</ul></div>`;
  }

  function producao() {
    return UI.panel({
      title: "3 · Produção científica",
      body: `<div class="space-y-5">${tabelaPublicacoes()}<div class="grid gap-5 xl:grid-cols-[1fr_1.4fr]">${blocoCsv()}${blocoNovaPublicacao()}</div>${listaPendentes()}</div>`,
    });
  }

  function render() {
    if (editando() && !state.docente) return UI.emptyState("Carregando a ficha…");
    const d = state.docente || {};
    const t = editando() ? Repository.findTeacher(state.id) : null;
    const extras = [state.pendentes.length ? Format.plural(state.pendentes.length, "publicação", "publicações") : "", arquivoCsv ? "o CSV" : ""].filter(Boolean);
    const rotulo = state.salvando ? "Salvando…" : `${editando() ? "Salvar ficha" : "Cadastrar docente"}${extras.length ? ` e ${extras.join(" e ")}` : ""}`;
    return `${t ? TeacherHeader.render(t, "docente") : ""}
      <form data-submit="salvar" data-preservar="ficha-${state.versao}" class="space-y-5" novalidate>
        <button type="submit" disabled hidden aria-hidden="true" tabindex="-1"></button>
        ${dadosPessoais(d)}
        ${dadosPpgi(d)}
        ${producao()}
        <div class="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 border-t border-ppgi-soft bg-white/95 py-3 backdrop-blur">
          ${UI.button(rotulo, { type: "submit", size: "lg", disabled: state.salvando })}
          ${UI.button("Cancelar", { variant: "outline", href: t ? TeacherHeader.teacherUrl("perfil", t.id) : "professores.html" })}
          <span class="text-[12px] text-muted">Campos com * são obrigatórios. Tudo é gravado de uma vez.</span>
        </div>
      </form>`;
  }

  /* ---------- Coautores e publicações pendentes ---------- */
  let temporizador = null;
  function buscarCoautor(el) {
    state.busca.termo = el.value;
    clearTimeout(temporizador);
    if (el.value.trim().length < 2) {
      state.busca.resultados = [];
      return view.refresh();
    }
    temporizador = setTimeout(async () => {
      try {
        state.busca.resultados = await Api.get(`/autores?busca=${encodeURIComponent(el.value.trim())}`);
      } catch (erro) {
        Feedback.toast(erro.message, "error");
      }
      view.refresh();
    }, 250);
  }

  /** Lê os campos pub_* e põe a publicação na lista. Devolve false (com aviso) se faltar algo. */
  function adicionarPub() {
    const form = document.querySelector("form[data-submit='salvar']");
    const v = F.ler(form);
    const faltando = [!v.pub_titulo && "título", !v.pub_ano && "ano", !v.pub_nome && "nome do veículo", v.pub_tipo === "CONFERENCIA" && !v.pub_chave && "sigla do evento"].filter(Boolean);
    if (faltando.length) {
      Feedback.toast(`Publicação: falta ${faltando.join(", ")}.`, "error");
      return false;
    }
    state.pendentes.push({ titulo: v.pub_titulo, ano: Number(v.pub_ano), doi: v.pub_doi, tipo: v.pub_tipo, chave: v.pub_chave, nome: v.pub_nome, coautores: state.coautores });
    for (const nome of ["pub_titulo", "pub_doi", "pub_chave", "pub_nome"]) form.elements[nome].value = "";
    form.elements.pub_ano.value = ANO - 1;
    state.coautores = [];
    state.busca = { termo: "", resultados: [] };
    view.refresh();
    return true;
  }

  function corpoPublicacao(p, idAutor) {
    const veiculo = p.tipo === "CONFERENCIA" ? { tipo: "CONFERENCIA", sigla: p.chave, nome: p.nome } : { tipo: "PERIODICO", nome: p.nome, ...(p.chave ? { issn: p.chave } : {}) };
    return { titulo: p.titulo, ano: p.ano, ...(p.doi ? { doi: p.doi } : {}), veiculo, autores: [idAutor, ...p.coautores.map((a) => a.id_autor)] };
  }

  /* ---------- Salvar tudo ---------- */
  const CAMPOS = ["nome", "email", "matricula", "situacao_funcional", "departamento", "id_lattes", "url_lattes", "orcid", "vinculo", "data_vinculo"];

  function corpoDocente(v) {
    const corpo = Object.fromEntries(CAMPOS.map((c) => [c, v[c]]));
    if (!corpo.vinculo) corpo.data_vinculo = null;
    else if (!corpo.data_vinculo) delete corpo.data_vinculo; // a API usa hoje
    if (!editando()) {
      for (const c of ["id_lattes", "url_lattes", "orcid"]) if (corpo[c] === null) delete corpo[c];
      if (v.nome_citacao) corpo.nome_citacao = v.nome_citacao;
    }
    return corpo;
  }

  async function importarCsv(idDocente, confirmarNome) {
    const form = new FormData();
    form.append("arquivo", arquivoCsv);
    form.append("id_docente", idDocente);
    if (confirmarNome) form.append("confirmar_nome", "true");
    const r = await Api.enviarArquivo("/importacoes", form);
    const c = (r.importacao && r.importacao.contagens) || {};
    return r.reaproveitada ? "CSV do QLattes: este arquivo já tinha sido importado." : `CSV do QLattes: ${c.novas || 0} publicação(ões) nova(s), ${c.ja_importadas || 0} já existente(s), ${(c.correspondencias || {}).para_revisao || 0} para revisar.`;
  }

  async function salvar(form) {
    if (state.salvando) return;
    const v = F.ler(form);
    if (v.pub_titulo && !adicionarPub()) return; // publicação digitada e não adicionada: entra junto
    const faltando = [!v.nome && "nome", !v.email && "e-mail", !v.matricula && "matrícula"].filter(Boolean);
    if (faltando.length) return Feedback.toast(`Preencha ${faltando.join(", ")}.`, "error");

    state.salvando = true;
    view.refresh();
    const ok = [];
    const falhas = [];
    let id = state.id;
    let idAutor = state.docente && state.docente.autor ? state.docente.autor.id_autor : null;
    try {
      if (editando()) {
        await Api.patch(`/docentes/${id}`, corpoDocente(v));
        ok.push("Dados pessoais e do PPGI atualizados.");
      } else {
        const criado = await Api.post("/docentes", corpoDocente(v));
        id = String(criado.id_docente);
        idAutor = criado.autor.id_autor;
        ok.push(`Docente ${criado.nome} cadastrado.`);
      }
    } catch (erro) {
      state.salvando = false;
      view.refresh();
      return Feedback.toast(F.mensagemDeErro(erro), "error");
    }

    const restantes = [];
    for (const p of state.pendentes) {
      try {
        const r = await Api.post("/publicacoes", corpoPublicacao(p, idAutor));
        const juntou = r.correspondencias && r.correspondencias.mescladas_automaticamente;
        ok.push(`Publicação “${p.titulo}” gravada${juntou ? " (já existia e foi juntada à existente)" : ""}.`);
      } catch (erro) {
        restantes.push(p);
        falhas.push(`Publicação “${p.titulo}”: ${F.mensagemDeErro(erro)}`);
      }
    }
    state.pendentes = restantes;

    let nomeNaoBate = false;
    if (arquivoCsv) {
      try {
        ok.push(await importarCsv(id, false));
        arquivoCsv = null;
      } catch (erro) {
        nomeNaoBate = /confirmar_nome/.test(erro.message);
        falhas.push(`CSV do QLattes: ${nomeNaoBate ? erro.message.replace(/ Se estiver certo.*$/, "") : erro.message}`);
      }
    }

    const novo = !state.id;
    state.id = id;
    if (novo) history.replaceState(null, "", `docente.html?d=${id}`);
    await Dados.recarregar().catch(() => {});
    await carregar();
    state.salvando = false;
    view.refresh();
    avisar(ok, falhas, nomeNaoBate);
  }

  function avisar(ok, falhas, nomeNaoBate) {
    const t = Repository.findTeacher(state.id);
    const item = (texto, erro) => `<li class="flex gap-2"><span class="font-mono ${erro ? "text-danger" : "text-ppgi"}" aria-hidden="true">${erro ? "✗" : "✓"}</span><span>${esc(texto)}</span></li>`;
    Feedback.toast(falhas.length ? "Ficha salva, com pendências." : "Ficha salva.", falhas.length ? "error" : "ok");
    const acoes = [{ text: "Continuar editando", variant: "outline" }];
    if (nomeNaoBate) {
      acoes.push({
        text: "Importar o CSV mesmo assim",
        onClick: async () => {
          try {
            Feedback.toast(await importarCsv(state.id, true));
            arquivoCsv = null;
            await Dados.recarregar().catch(() => {});
            await carregar();
          } catch (erro) {
            Feedback.toast(erro.message, "error");
          }
        },
      });
    } else if (t) {
      acoes.push({ text: "Ver perfil e cálculo", onClick: () => window.location.assign(TeacherHeader.teacherUrl("perfil", t.id)) });
    }
    Feedback.openModal({
      title: falhas.length ? "Ficha salva, com pendências" : "✓ Ficha salva",
      body: `<ul class="space-y-1.5">${ok.map((o) => item(o)).concat(falhas.map((f) => item(f, true))).join("")}</ul>`,
      actions: acoes,
    });
  }

  const view = Shell.start(
    () => ({
      nav: "professores",
      title: editando() ? "Ficha do docente" : "Novo docente",
      crumbs: [{ label: "Painel", href: "painel.html" }, { label: "Docentes", href: "professores.html" }, { label: editando() ? "Ficha" : "Novo docente" }],
      lead: "Dados pessoais, vínculo com o PPGI e produção científica do docente numa página só.",
    }),
    {
      render,
      actions: {
        "adicionar-pub": adicionarPub,
        "retirar-pub": (el) => { state.pendentes.splice(Number(el.dataset.i), 1); view.refresh(); },
        "adicionar-coautor": (el) => {
          const a = state.busca.resultados.find((r) => String(r.id_autor) === el.dataset.id);
          if (a) state.coautores.push(a);
          view.refresh();
        },
        "retirar-coautor": (el) => { state.coautores = state.coautores.filter((a) => String(a.id_autor) !== el.dataset.id); view.refresh(); },
      },
      onInput: { "buscar-coautor": buscarCoautor },
      onSubmit: { salvar },
    },
  );

  carregar();
})(window.PPGI);
