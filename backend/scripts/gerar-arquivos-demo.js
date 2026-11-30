/*
 * Gera os arquivos usados na apresentação (pasta demo/ na raiz do repositório):
 *   demo/qlattes/carla_pereira.csv          CSV individual (credenciamento da Carla)
 *   demo/qlattes/lote-colaboradores.zip     .zip com Gustavo, Helena e um pesquisador sem cadastro
 *   demo/qualis/qualis-puc-rs.csv           base PUC-RS para mostrar a carga Qualis
 * Os dados vêm de prisma/demo-dados.js (os mesmos do seed).
 *
 *   npm run demo:arquivos
 */
const fs = require("node:fs");
const path = require("node:path");
const AdmZip = require("adm-zip");
const demo = require("../prisma/demo-dados");

const raiz = path.resolve(__dirname, "../../demo");
fs.mkdirSync(path.join(raiz, "qlattes"), { recursive: true });
fs.mkdirSync(path.join(raiz, "qualis"), { recursive: true });

fs.writeFileSync(path.join(raiz, "qlattes", "carla_pereira.csv"), demo.csvQLattes("carla"));

const zip = new AdmZip();
zip.addFile("gustavo_nogueira.csv", demo.csvQLattes("gustavo"));
zip.addFile("helena_barros.csv", demo.csvQLattes("helena"));
zip.addFile("pesquisador_sem_cadastro.csv", demo.csvQLattes("desconhecido"));
zip.writeZip(path.join(raiz, "qlattes", "lote-colaboradores.zip"));

fs.writeFileSync(path.join(raiz, "qualis", "qualis-puc-rs.csv"), demo.csvPucrs());

console.log(`Arquivos da demonstração gerados em ${raiz}`);
