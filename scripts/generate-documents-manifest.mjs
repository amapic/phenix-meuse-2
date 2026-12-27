// Génère src/lib/documents-manifest.ts à partir de l'arborescence
// public/images/necropoles/<COMMUNE>/<DOSSIER_POILU>/{documents,galerie}.
// Lancer : npm run gen:manifest (fait aussi partie de predev / prebuild).
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const necropolesDir = join(root, "public", "images", "necropoles");
const outFile = join(root, "src", "lib", "documents-manifest.ts");

const IMAGE_RE = /\.(jpe?g|png|gif|webp|avif|svg|pdf|tiff?|bmp)$/i;

// Même algorithme que normalizeNameKey() dans src/lib/documents.ts :
// sans accents, minuscules, sans parenthèses, tokens triés.
function normalizeNameKey(s) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    // Particules présentes dans les noms de dossiers mais pas forcément en base.
    // (après le remplacement des séparateurs : \b ne marche pas autour de "_")
    .replace(/\b(dit|dite)\b/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(" ");
}

function listFiles(dir) {
  try {
    return readdirSync(dir).filter((f) => statSync(join(dir, f)).isFile() && IMAGE_RE.test(f));
  } catch {
    return [];
  }
}

const entries = [];

let communes;
try {
  communes = readdirSync(necropolesDir).filter((d) => statSync(join(necropolesDir, d)).isDirectory());
} catch {
  communes = [];
}

for (const commune of communes) {
  const communeDir = join(necropolesDir, commune);
  const folders = readdirSync(communeDir).filter((d) => statSync(join(communeDir, d)).isDirectory());
  for (const folder of folders) {
    // Format attendu : NOM_Prenom_-_classe_-_bureau_-_matricule (séparateur " - "
    // encodé "_-_"). Certains dossiers n'ont ni classe ni séparateur.
    const segments = folder.split("_-_");
    const nameSegment = segments[0] ?? folder;
    const classeMatch = segments[1]?.match(/^(\d{4})/);

    const documents = listFiles(join(communeDir, folder, "documents"));
    const galerie = listFiles(join(communeDir, folder, "galerie"));
    if (documents.length === 0 && galerie.length === 0) continue;

    entries.push({
      folder,
      commune,
      nameKey: normalizeNameKey(nameSegment),
      classe: classeMatch ? classeMatch[1] : null,
      documents,
      galerie,
    });
  }
}

const ts = `// FICHIER GÉNÉRÉ par scripts/generate-documents-manifest.mjs — ne pas éditer à la main.
// Index des images par poilu, à partir de public/images/necropoles.

export type DocumentManifestEntry = {
  /** Nom du dossier poilu dans necropoles/<commune>/ */
  folder: string;
  /** Commune (nécropole) parente */
  commune: string;
  /** Clé de rapprochement : nom normalisé (sans accents, tokens triés) */
  nameKey: string;
  /** Classe de mobilisation si présente dans le nom du dossier */
  classe: string | null;
  documents: string[];
  galerie: string[];
};

export const documentsManifest: DocumentManifestEntry[] = ${JSON.stringify(entries, null, 2)};
`;

writeFileSync(outFile, ts);
console.log(
  `documents-manifest.ts : ${entries.length} poilus, ` +
    `${entries.reduce((n, e) => n + e.documents.length, 0)} documents, ` +
    `${entries.reduce((n, e) => n + e.galerie.length, 0)} images de galerie.`
);
