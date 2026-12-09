import fs from "fs";
import path from "path";
import { createHash } from "crypto";
import sharp from "sharp";
import { MongoClient, ObjectId, type AnyBulkWriteOperation, type Db, type Document } from "mongodb";

// ====================================================================

// Pasta com as fotos dos pintores (ajuste se a sua for outra)
const IMAGES_DIR = path.resolve(__dirname, "../public/images/pintores");

interface PainterPhoto {
  name: string;  // stage_name do pintor: é conferido contra o banco
  id?: string;   // _id do pintor (recomendado). Se informado, o nome precisa bater com ele
  file: string;  // arquivo dentro de IMAGES_DIR (ou caminho completo)
}

const PAINTERS: PainterPhoto[] = [
  { name: "Michelangelo Buonarroti", id: "6a751c7abaac6e1d7c09cfcd", file: "michelangelo.jpg" },
];

const DB_NAME = "artVault";
const MAX_DIMENSION = 800;      // maior lado, em pixels (os cards mostram 320×340)
const MAX_BYTES = 200 * 1024;   // limite por foto depois de comprimida
const QUALITIES = [85, 78, 70, 62, 54, 46];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const PROJECTION = { stage_name: 1, cover_photo: 1, cover_photo_hash: 1 };

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Compara nomes sem diferenciar maiúsculas nem acentos
const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const describeStored = (value: string) =>
  value.startsWith("data:") ? `base64, ${Math.round((value.length * 3) / 4 / 1024)} KB` : `link: ${value.slice(0, 60)}`;

// Reduz, corrige a rotação do celular, tira transparência e comprime até caber no limite
async function prepareImage(filePath: string) {
  const input = await fs.promises.readFile(filePath);

  const base = sharp(input, { failOn: "none" })
    .rotate()
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" });

  for (const quality of QUALITIES) {
    const { data, info } = await base
      .clone()
      .jpeg({ quality, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    if (data.length <= MAX_BYTES) return { buffer: data, width: info.width, height: info.height };
  }

  throw new Error(`não coube em ${MAX_BYTES / 1024} KB nem com a qualidade mínima. Use uma foto menor.`);
}

async function resolveArtist(db: Db, entry: PainterPhoto) {
  const artists = db.collection("artists");
  const name = entry.name.trim();
  const id = entry.id?.trim();

  if (id) {
    if (!ObjectId.isValid(id)) throw new Error(`id inválido: ${id}`);

    const byId = await artists.findOne({ _id: new ObjectId(id) }, { projection: PROJECTION });
    if (!byId) throw new Error(`nenhum artista com _id ${id}`);

    // Trava de segurança: o ID e o nome precisam ser do mesmo artista
    if (name && normalize(String(byId.stage_name ?? "")) !== normalize(name)) {
      throw new Error(`o _id ${id} pertence a "${byId.stage_name}", e não a "${name}". Confira o par nome/id.`);
    }
    return byId;
  }

  if (!name) throw new Error("informe name e/ou id");

  // collation strength 1: ignora maiúsculas e acentos
  const matches = await artists
    .find({ stage_name: name }, { projection: PROJECTION })
    .collation({ locale: "en", strength: 1 })
    .limit(5)
    .toArray();

  if (matches.length === 1) return matches[0];

  if (matches.length > 1) {
    throw new Error(
      `mais de um artista chamado "${name}". Preencha o id com um destes:\n` +
        matches.map((m) => `      ${m._id}  (${m.stage_name})`).join("\n")
    );
  }

  const similar = await artists
    .find({ stage_name: { $regex: escapeRegex(name.split(/\s+/)[0]), $options: "i" } })
    .project({ stage_name: 1 })
    .limit(10)
    .toArray();

  throw new Error(
    `artista "${name}" não encontrado.` +
      (similar.length > 0 ? `\n    Nomes parecidos:\n${similar.map((s) => `      ${s._id}  ${s.stage_name}`).join("\n")}` : "")
  );
}

// --list: mostra todos os artistas com o ID e se já têm foto (para você copiar os IDs)
async function listArtists(db: Db) {
  const rows = await db
    .collection("artists")
    .aggregate([
      { $project: { stage_name: 1, cover: { $convert: { input: "$cover_photo", to: "string", onError: "", onNull: "" } } } },
      {
        $project: {
          stage_name: 1,
          kind: {
            $switch: {
              branches: [
                { case: { $eq: ["$cover", ""] }, then: "sem foto" },
                { case: { $regexMatch: { input: "$cover", regex: "^data:" } }, then: "base64" },
              ],
              default: "link",
            },
          },
          kb: { $round: [{ $divide: [{ $strLenCP: "$cover" }, 1365] }, 0] },
        },
      },
      { $sort: { stage_name: 1 } },
    ])
    .toArray();

  console.log(`${rows.length} artista(s):\n`);
  for (const row of rows) {
    const detail = row.kind === "base64" ? ` (${row.kb} KB)` : "";
    console.log(`${row._id}  ${String(row.stage_name ?? "").padEnd(30)}  ${row.kind}${detail}`);
  }
  console.log(`\nSem foto: ${rows.filter((r) => r.kind === "sem foto").length}`);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry");
  const replace = args.includes("--replace");
  const list = args.includes("--list");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI não definida. Rode com: npx tsx --env-file=.env.local scripts/addArtistPhotos.ts");
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db(DB_NAME);

    if (list) {
      await listArtists(db);
      return;
    }

    if (PAINTERS.length === 0) throw new Error("A lista PAINTERS está vazia.");

    const ops: AnyBulkWriteOperation<Document>[] = [];
    const errors: string[] = [];
    const seen = new Set<string>();

    for (const entry of PAINTERS) {
      const label = entry.name || entry.id || entry.file;

      try {
        const artist = await resolveArtist(db, entry);

        const key = String(artist._id);
        if (seen.has(key)) throw new Error(`"${artist.stage_name}" aparece mais de uma vez na lista`);
        seen.add(key);

        const filePath = path.isAbsolute(entry.file) ? entry.file : path.join(IMAGES_DIR, entry.file);
        if (!ALLOWED_EXTENSIONS.includes(path.extname(filePath).toLowerCase())) {
          throw new Error("formato não suportado (use jpg, png ou webp)");
        }
        if (!fs.existsSync(filePath)) throw new Error(`arquivo não encontrado: ${filePath}`);

        const { buffer, width, height } = await prepareImage(filePath);
        const hash = createHash("sha1").update(buffer).digest("hex");

        const existing = typeof artist.cover_photo === "string" ? artist.cover_photo : "";

        if (existing && artist.cover_photo_hash === hash) {
          console.log(`↷ ${artist.stage_name}: já tem exatamente esta foto, pulando.`);
          continue;
        }
        if (existing && !replace) {
          console.log(`↷ ${artist.stage_name}: já tem foto (${describeStored(existing)}). Use --replace para trocar.`);
          continue;
        }

        ops.push({
          updateOne: {
            filter: { _id: artist._id },
            update: {
              $set: {
                cover_photo: `data:image/jpeg;base64,${buffer.toString("base64")}`,
                cover_photo_width: width,
                cover_photo_height: height,
                cover_photo_hash: hash,
                cover_photo_source: path.basename(filePath),
                updatedAt: new Date(),
              },
            },
          },
        });

        const action = existing ? "troca" : "nova";
        console.log(`✓ ${artist.stage_name} (${artist._id}) ← ${path.basename(filePath)}  [${action}, ${width}×${height}, ${Math.round(buffer.length / 1024)} KB]`);
      } catch (error) {
        errors.push(`${label}: ${(error as Error).message}`);
      }
    }

    if (errors.length > 0) {
      console.error("\nNada foi gravado. Corrija os itens abaixo e rode de novo:");
      errors.forEach((message) => console.error(`  ✗ ${message}`));
      process.exitCode = 1;
      return;
    }

    if (ops.length === 0) {
      console.log("\nNada para atualizar.");
      return;
    }

    if (dryRun) {
      console.log(`\n--dry: ${ops.length} foto(s) seriam gravadas. Nada foi gravado.`);
      return;
    }

    const result = await db.collection("artists").bulkWrite(ops);
    console.log(`\n${result.modifiedCount} foto(s) gravada(s) em ${ops.length} artista(s).`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});