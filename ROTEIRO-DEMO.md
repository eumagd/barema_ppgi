# Roteiro da apresentação — Plataforma de Baremas do PPGI

Passo a passo para mostrar o sistema rodando local, do zero ao parecer enviado.
Leva uns **15 minutos**. Todos os dados são **fictícios** (seed de demonstração).

---

## 0. Antes de apresentar (10 min antes)

1. **PostgreSQL ligado.** No Windows: `services.msc` → `postgresql-x64-16` em execução.
   (Ou `npm run db:up` se a máquina usar Docker.)
2. **Código e dependências em dia** — na pasta `backend`:

```powershell
git pull
```

```powershell
npm install
```

```powershell
npx prisma migrate deploy
```

3. **Banco no ponto de partida da demo** (apaga tudo e recria o cenário):

```powershell
npx prisma db seed
```

   Deve aparecer: `Seed de demonstração concluído: 6 docentes, 4 discentes, 15 publicações, 1 coautoria(s) juntada(s) pelo Fuzzy Match, 1 para revisar, 2 processos.`

4. **Ligar a API** (ela também serve o front):

```powershell
npm run dev
```

5. Abrir **http://localhost:3000** no navegador. Deixar o terminal da API visível
   numa janela ao lado: é nele que aparece o e-mail do parecer (passo 9).
6. Ter à mão a pasta **`demo/`** da raiz do repositório (arquivos usados nos passos 3 a 5).
   Se o ano mudou desde o último commit, gere de novo com `npm run demo:arquivos`.

**Logins** (senha `ppgi2026` para os dois):

| Perfil | E-mail | Pode |
|---|---|---|
| Secretaria | `secretaria@ic.ufal.br` | Cadastros, importações, revisão, abrir processos, relatórios |
| Coordenação | `coordenacao@ic.ufal.br` | Tudo da secretaria + **deferir/indeferir** e **parâmetros** |

### O cenário

| Docente | Situação no início | O que mostra |
|---|---|---|
| Ana C. Souza | Permanente, recredenciamento **deferido**, parecer enviado | Caso completo; coautoria dividida por 3 |
| Bruno M. Lima | Permanente, recredenciamento **em andamento** | Pendências: sem produção com discente, orientação e docência |
| Fernanda P. Rocha | Permanente desde o ano passado | Exceção de **recém-credenciada** |
| Carla R. Pereira | Fora do PPGI, sem produção importada | **Credenciamento** do zero (passos 4 a 9) |
| Gustavo, Helena | Colaboradores, sem produção | Importação em lote pelo `.zip` |

---

## 1. Página inicial e login (1 min)

- Mostrar a página pública (o que é o sistema, funcionalidades, equipe) → **Entrar**.
- Entrar como **secretaria**. Dica: o botão *Preencher automaticamente* põe o login de demonstração.

> Fala: "Antes os dados ficavam só no navegador (localStorage). Agora tudo passa pela API REST
> com PostgreSQL, com login por perfil."

## 2. Painel (1 min)

- Cartões: docentes, processos em andamento (Bruno), relatórios enviados, dias até o prazo.
- Tabela de processos em andamento: Bruno com **pendências**.
- **Exportar planilhas**: baixar a produção em Excel (estrato, fonte, divisor e pontos de cada publicação).

## 3. Bases Qualis (1 min) — arquivo `demo/qualis/qualis-puc-rs.csv`

- Menu **Bases Qualis**: mostrar o histórico (CAPES 2017–2020 e Qualis Eventos já carregados pelo seed).
- Escolher a base **PUC-RS**, ano-base padrão, enviar o arquivo.
- Na busca de veículos, procurar "Informática Teórica" (RITA): a PUC-RS diz **A4**, mas vale o **B3** da
  CAPES (ordem CAPES → PUC-RS → Scopus).

## 4. Importar a produção do QLattes (2 min)

**Individual** — arquivo `demo/qlattes/carla_pereira.csv`:
- **Docentes** → Carla R. Pereira → **Perfil** → *Importar CSV do QLattes* → escolher o arquivo → *Importar produção*.
- A Carla passa a ter publicações e pontos.

**Em lote** — arquivo `demo/qlattes/lote-colaboradores.zip`:
- **Docentes** → importar o `.zip`. A barra de progresso acompanha o processamento em segundo plano.
- Resultado: **2 de 3** importados (Gustavo e Helena). O terceiro CSV é de um pesquisador sem
  cadastro e aparece no aviso de erro, com o motivo.

> Fala: "O site do Lattes mudou em 24/11; o QLattes só funciona no *currículo anterior*. Por isso a
> entrada é o CSV exportado manualmente pela extensão: o sistema não depende de raspar o Lattes."

## 5. Revisão — Fuzzy Match e Qualis sem estrato (2 min)

Menu **Revisão**, aba **Coautorias**: dois pares com títulos parecidos.
- **87,1** — Carla × Bruno, "Uma ferramenta de testes mutantes" × "Ferramenta de testes mutantes":
  são trabalhos diferentes → **Rejeitar**.
- **82,93** — Fernanda × Bruno, "Visualização de dados educacionais abertos" × "...educacionais":
  é a mesma publicação → **Confirmar**. As autorias se juntam e a pontuação passa a ser dividida.

> Fala: "Acima de 92% de semelhança a junção é automática (o seed já juntou uma); entre 80 e 92 vai
> para revisão humana. Usa pg_trgm no PostgreSQL, além de DOI e título exato."

Aba **Qualis sem estrato**: "Revista Alagoana de Computação" vale 0 até ser classificada.
- Classificar como **B1** com justificativa (ex.: *Classificada pelo colegiado do PPGI*). A classificação manual
  fica registrada e só vale enquanto nenhuma base oficial classificar o veículo.

## 6. Cálculo e Requisitos (2 min)

- **Ana → Cálculo**: tabela por estrato; a publicação "Compressão de modelos federados" tem **3 docentes
  do PPGI** como autores e vale **÷3** para cada um. Total **2,8125** (mínimo do recredenciamento: 2,5).
- **Ana → Requisitos**: todos atendidos (pesquisa, periódico A4+, produção com discente, orientação, docência).
- **Bruno → Requisitos**: o que falta (produção com discente, orientação e docência).
- **Fernanda → Requisitos**: exceção de **recém-credenciada** (até 24 meses de vínculo fica isenta de orientação e docência).

## 7. Abrir o credenciamento da Carla (1 min) — como secretaria

- **Credenciamento** → modo **Individual** → docente **Carla R. Pereira**. O tipo vira *Credenciamento*
  (ela ainda não é do PPGI) e a conferência mostra **APTA**.
- Em **Coautorias identificadas**, desmarcar uma publicação tira ela da divisão de pontos (a da Carla com o Bruno some depois da rejeição do passo 5).
- **Iniciar credenciamento** → *Confirmar*. O cálculo fica gravado no processo.
- O aviso no topo diz que a decisão é da coordenação: a secretaria **não** vê os botões Deferir/Indeferir.

## 8. Decisão da coordenação (1 min)

- **Sair** → entrar como **coordenação**.
- **Credenciamento** → Carla: agora aparecem **⟳ Recalcular**, **✓ Deferir** e **✗ Indeferir**.
- **Deferir** → vínculo **Permanente**, validade (ex.: daqui a 2 anos) → *Confirmar*.
- A Carla passa a ser *PPGI · Permanente* e o processo mostra *deferido · válido até ...*.

## 9. Relatório / parecer (1 min)

- **Ir para o relatório** → prévia com produção por estrato e critérios do **credenciamento**.
- **⎙ Gerar PDF** (impressão do navegador) e **Disparar por e-mail ao docente** → *Enviar agora*.
- Sem SMTP configurado, o e-mail **aparece no terminal da API** (mostrar a janela): assunto,
  critérios, produção considerada e conclusão.

## 10. Parâmetros da resolução (1 min) — só coordenação

- **Parâmetros**: pesos por estrato (A1 1 · A2 0,875 · A3 0,75 · A4 0,625 · B1 0,5), mínimos,
  janelas, teto de orientandos, exceções. Tudo vem da tabela de parâmetros da Resolução nº 1/2025:
  se a resolução mudar, muda aqui, sem mexer no código.
- (Se for alterar algo ao vivo, volte o valor depois.)

## 11. Fechamento (1 min)

- Testes: `npm test` (unidade, motor da resolução) e `npm run test:integracao` (API + PostgreSQL),
  rodando também no **GitHub Actions** a cada push.
- O que fica para o professor responsável: carregar as tabelas Qualis oficiais, os CSVs reais do
  QLattes e calibrar os cortes do Fuzzy Match (`GUIA-INSTALACAO.md`).

---

## Plano B

| Problema | O que fazer |
|---|---|
| Algum passo deu errado / quer recomeçar | Parar a API (Ctrl+C), `npx prisma db seed`, `npm run dev` e recarregar a página |
| `Can't reach database server` | PostgreSQL desligado: iniciar o serviço `postgresql-x64-16` |
| `EADDRINUSE :3000` | Outra API já está rodando. Fechar o terminal antigo ou, no PowerShell: `Get-NetTCPConnection -LocalPort 3000 -State Listen \| % { Stop-Process -Id $_.OwningProcess }` |
| Tela pede login toda hora | O seed recriou os usuários: sair e entrar de novo |
| Tela sem dados após uma ação | Botão **⟳ Recarregar dados do servidor** no menu lateral |
