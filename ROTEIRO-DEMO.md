# Roteiro da apresentação — Plataforma de Baremas do PPGI

**~10 minutos + perguntas.** Fala curta e direto para o sistema rodando.
Divisão sugerida (troquem os nomes à vontade):

| Parte | Quem | Tempo | Tópicos pedidos pelo professor |
|---|---|---|---|
| 1. Escopo e funcionalidades | **Mariana** | 2 min | Relembrar escopo e objetivo · Principais funcionalidades |
| 2. Sistema funcionando | **Anna** | 5 min | Back-end, front-end e banco de dados rodando |
| 3. Limites, código e deploy | **Magdiel** | 2 min | O que não foi implementado · Código e estratégia de deploy |
| Perguntas | os três | livre | Dúvidas pós-apresentação |

---

## Antes de começar (15 min antes)

Na pasta `backend`, com o PostgreSQL ligado:

```powershell
git pull
```

```powershell
npm install
```

```powershell
npx prisma migrate deploy
```

```powershell
npx prisma db seed
```

```powershell
npm run dev
```

Em **outro** terminal, também na pasta `backend` (abre o banco no navegador, em http://localhost:5555):

```powershell
npx prisma studio
```

Deixe abertos: **http://localhost:3000** (sistema), **http://localhost:5555** (banco), o **terminal da API**
(back-end) e a pasta **`demo/`** (arquivos do QLattes). Login: `coordenacao@ic.ufal.br` / `ppgi2026`.

---

## Parte 1 — Escopo e funcionalidades (Mariana, 2 min)

**Problema.** No PPGI/UFAL, credenciar e recredenciar docentes é feito à mão numa planilha: olhar o
Lattes de cada um, classificar os artigos pelo Qualis, achar as coautorias entre docentes do programa,
dividir os pontos e conferir os mínimos da **Resolução nº 1/2025**.

**Objetivo.** Automatizar esse caminho, do currículo ao parecer, usando o que o programa já usa
(a extensão **QLattes**), com regras fiéis à resolução e um processo rastreável.

**Funcionalidades e o que cada uma resolve:**

| Funcionalidade | Contribui para o objetivo porque… |
|---|---|
| **Ficha do docente** (dados pessoais, PPGI e publicações numa página) | Os dados que o barema usa ficam num lugar só |
| **Importação do QLattes** (CSV individual ou .zip em lote) | A produção entra sem digitar artigo por artigo |
| **Classificação Qualis automática** (CAPES → PUC-RS → Scopus; eventos pela sigla) | Ninguém precisa procurar estrato à mão |
| **Fuzzy Match no PostgreSQL** | Acha o mesmo artigo em currículos diferentes e divide os pontos entre os coautores |
| **Motor da Resolução 1/2025** | Pontos, mínimos e exceções calculados sempre do mesmo jeito |
| **Processo e parecer** (abrir, deferir/indeferir, e-mail) | A decisão fica registrada e o docente recebe o resultado |
| **Parâmetros editáveis** | Se a resolução mudar, a coordenação ajusta sem mexer no código |

> Gancho para a próxima parte: "Vamos mostrar isso funcionando."

---

## Parte 2 — Sistema funcionando (Anna, 5 min)

Entrar como **coordenação** (pode tudo; a secretaria só não decide processos nem muda parâmetros).

1. **Painel** (15 s) — processos em andamento, relatórios enviados e prazo do ciclo.
2. **Ficha do docente + QLattes** (1 min) — *Docentes* → **Carla R. Pereira** → aba **Ficha (cadastro)**.
   Mostrar os três blocos (dados pessoais, PPGI, produção). Em *Importar do QLattes* escolher
   `demo/qlattes/carla_pereira.csv` → **Salvar ficha e o CSV** → janela de confirmação; a tabela de
   produção se enche, já com o estrato Qualis de cada artigo.
3. **Fuzzy Match** (40 s) — *Revisão*: o par de **87,1%** (Carla × Bruno, "Uma ferramenta de testes mutantes")
   são trabalhos diferentes → **Rejeitar**; o de **82,93%** (Fernanda × Bruno) é o mesmo artigo → **Confirmar**.
   "Acima de 92% junta sozinho; entre 80 e 92 vem para cá."
4. **Cálculo** (30 s) — *Docentes* → **Ana C. Souza** → *Cálculo*: "Compressão de modelos federados" tem
   3 docentes do PPGI e vale **÷3**; total **2,8125** (mínimo 2,5) → apta.
5. **Credenciamento** (1 min) — *Credenciamento* → **Carla** → apta → **Iniciar credenciamento** → *Confirmar*
   → aparece a janela **"✓ Credenciamento iniciado"**. Em seguida **✓ Deferir** → vínculo *Permanente* →
   *Confirmar* → janela **"✓ Processo deferido"** → **Ir para o relatório**.
6. **Parecer e back-end** (40 s) — *Disparar por e-mail ao docente* → *Enviar agora*. Mostrar o **terminal
   da API**: o e-mail sai ali (sem servidor de e-mail configurado). "O front só conversa com a API REST;
   regras, cálculo e envio ficam no back-end."
7. **Banco de dados** (40 s) — no **Prisma Studio**: `Avaliacao` (o processo da Carla como **DEFERIDO**),
   `Correspondencia` (as decisões do Fuzzy Match) e `EstratoQualis` (as tabelas Qualis carregadas).

---

## Parte 3 — O que não foi implementado, código e deploy (Magdiel, 2 min)

**Não implementado / fora do nosso alcance:**

- **Leitura automática do Lattes.** A produção entra pelo CSV da extensão QLattes, exportado à mão. O site
  do Lattes mudou em 24/11/2026 e o QLattes só roda na versão "currículo anterior". Não fazemos raspagem
  do site (ele tem CAPTCHA).
- **Calibração do Fuzzy Match** com a planilha histórica (`Credenciamento2026.xlsx`), que ainda não recebemos.
  Os cortes 92/80 são editáveis na tela Parâmetros.
- **Importação da planilha de transição**, à espera do layout.
- **Dados reais.** A demonstração usa dados fictícios; as tabelas Qualis oficiais e os CSVs dos docentes
  são carregados pelo professor responsável.
- **Login institucional** (SIGAA/LDAP): hoje o acesso é por e-mail e senha da própria plataforma.
- **Envio real de e-mail** depende do servidor SMTP do IC; sem ele, o parecer aparece no terminal.
- **Implantação num servidor da UFAL.** Hoje roda local (estratégia abaixo).

**Código:** github.com/eumagd/barema_ppgi

- `backend/` — Node.js + Express 5, Prisma, PostgreSQL 16 (`pg_trgm`, `unaccent`); módulos por assunto e o motor
  da resolução em funções puras.
- `frontend/` — HTML, CSS (Tailwind) e JavaScript, servido pela própria API.
- `README.md`, `GUIA-INSTALACAO.md` (passo a passo para o professor) e `backend/README.md` (todas as rotas da API).
- **CI no GitHub Actions**: 57 testes de unidade e 51 de integração (com PostgreSQL de verdade) a cada push.

**Estratégia de deploy:**

1. Um servidor do IC (Linux) com **Node.js 20+** e **PostgreSQL 16**; um processo só serve API e telas.
2. `git clone` → `npm ci` → `.env` com `DATABASE_URL`, `JWT_SECRET` e SMTP institucional.
3. `npx prisma migrate deploy` → `npm run preparar` (resolução e parâmetros) → `npm run criar-usuario`.
4. Rodar com **pm2** ou **systemd** e publicar por trás do **nginx** com **HTTPS**.
5. Cópia de segurança diária com `pg_dump`. Atualizar = `git pull` + `migrate deploy` + reiniciar.

---

## Perguntas prováveis (respostas curtas)

| Pergunta | Resposta |
|---|---|
| Por que não puxar direto do Lattes? | O site tem CAPTCHA e mudou em 24/11; usamos a exportação do QLattes, que o programa já usa. |
| Como o Fuzzy Match decide? | DOI igual ou mesmo veículo e título → junta. Senão, semelhança de trigramas (`pg_trgm`) no título, com ano ±1. ≥ 92 junta; 80–92 vai para revisão. |
| E se a resolução mudar? | Pesos, mínimos e janelas ficam na tabela de parâmetros; a coordenação edita na tela. |
| Importar o mesmo arquivo duas vezes duplica? | Não: guardamos o hash do arquivo, e reimportar só acrescenta o que é novo. |
| Quem pode deferir? | Só o perfil **coordenação**; a secretaria prepara e abre os processos. |
| Os pontos são arredondados? | Não: 4 casas decimais (0,875 ÷ 3) antes de comparar com os mínimos. |

---

## Plano B

| Problema | O que fazer |
|---|---|
| Quer recomeçar a demo | Parar a API (Ctrl+C), `npx prisma db seed`, `npm run dev`, recarregar a página |
| `Can't reach database server` | Ligar o serviço `postgresql-x64-16` (Windows: `services.msc`) |
| `EADDRINUSE :3000` | Já há uma API rodando: feche o terminal antigo |
| Tela sem dados após uma ação | **⟳ Recarregar dados do servidor**, no menu lateral |
