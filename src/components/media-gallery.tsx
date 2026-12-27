import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { galerieEntries, type GalerieEntry } from "../lib/galerie-data";

/**
 * Galerie média d'un soldat : masonry d'images (documents + galerie),
 * filtres par catégorie et lightbox avec zoom/déplacement.
 * Fidèle au comportement du site déployé.
 */

interface MediaItem {
  url: string;
  name: string;
  category: string;
  group: string;
}

export interface LightboxItem {
  url: string;
  name: string;
  group?: string;
}

const CATEGORIES = [
  "Fiches militaires",
  "Journaux de marche",
  "État civil",
  "Décorations",
  "Sépulture & mémoire",
  "Photos & divers",
] as const;

/** Normalise un nom de soldat en clé de recherche (cf. site déployé). */
function nameKey(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(dit|dite)\b/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(" ");
}

/** Classe un fichier dans une catégorie d'après son nom (cf. site déployé). */
function groupOf(fileName: string): string {
  const t = fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[_\-.]+/g, " ");
  const rules: [string, RegExp][] = [
    ["Journaux de marche", /\bjmo\b|journal des marches|historique/],
    ["Décorations", /medaille|legion|citation|croix de guerre|decoration|mplf/],
    ["Sépulture & mémoire", /tombe|sepulture|\bsdg\b|\bmam\b|monument aux morts|eglise|necropole|livre ?d' ?or|memorial|plaque|inhumation|ossuaire/],
    ["Fiches militaires", /\bfm\b|\bmdh\b|\bcicr\b|\banmt\b|fiche|matricule|revision|pupille|prisonnier/],
    ["État civil", /naissance|mariage|deces|tsa|pension|recensement|famille/],
  ];
  for (const [label, re] of rules) {
    if (re.test(t)) return label;
  }
  return "Photos & divers";
}

function findEntry(poilu: { nom: string; classe_service?: string }): GalerieEntry | null {
  const key = nameKey(poilu.nom);
  if (!key) return null;
  const matches = galerieEntries.filter((e) => e.nameKey === key);
  if (matches.length === 0) return null;
  if (matches.length === 1) return matches[0];
  return matches.find((m) => m.classe && m.classe === poilu.classe_service) ?? matches[0];
}

function buildItems(entry: GalerieEntry): MediaItem[] {
  const build = (files: string[], category: string): MediaItem[] =>
    files.map((file) => ({
      url:
        "/" +
        ["images", "necropoles", entry.commune, entry.folder, category, file]
          .map(encodeURIComponent)
          .join("/"),
      name: file.replace(/\.[^.]+$/, "").replace(/_+/g, " ").trim(),
      category,
      group: groupOf(file),
    }));
  return [...build(entry.documents, "documents"), ...build(entry.galerie, "galerie")];
}

/** Renvoie l'URL du fichier "photo" du soldat (pour le portrait de la fiche), ou null. */
export function findPortraitUrl(poilu: { nom: string; classe_service?: string }): string | null {
  const entry = findEntry(poilu);
  if (!entry) return null;
  const candidates: [string[], string][] = [
    [entry.galerie, "galerie"],
    [entry.documents, "documents"],
  ];
  for (const [files, category] of candidates) {
    const photo = files.find((f) => /(^|[/\s_])photo/i.test(f.replace(/\.[^.]+$/, "")));
    if (photo) {
      return (
        "/" +
        ["images", "necropoles", entry.commune, entry.folder, category, photo]
          .map(encodeURIComponent)
          .join("/")
      );
    }
  }
  return null;
}

export function Lightbox({
  items,
  index,
  onClose,
  onNavigate,
}: {
  items: LightboxItem[];
  index: number;
  onClose: () => void;
  onNavigate: (delta: number) => void;
}) {
  const current = items[index];
  const total = items.length;
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const drag = useRef({ active: false, startX: 0, startY: 0, ox: 50, oy: 50 });

  const onPointerDown = (e: ReactPointerEvent) => {
    if (!zoomed) return;
    drag.current = { active: true, startX: e.clientX, startY: e.clientY, ox: origin.x, oy: origin.y };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!drag.current.active) return;
    const dx = ((e.clientX - drag.current.startX) / e.currentTarget.clientWidth) * 100;
    const dy = ((e.clientY - drag.current.startY) / e.currentTarget.clientHeight) * 100;
    setOrigin({
      x: Math.min(100, Math.max(0, drag.current.ox - dx)),
      y: Math.min(100, Math.max(0, drag.current.oy - dy)),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Précédent"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(-1);
        }}
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-foreground/80 px-3 py-2 text-background transition-colors hover:bg-foreground"
      >
        ←
      </button>
      <figure
        className="flex max-h-full max-w-4xl flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="max-h-[80vh] overflow-hidden rounded-lg shadow-2xl"
          style={{ cursor: zoomed ? "grab" : "zoom-in", touchAction: "none" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current.active = false)}
          onPointerLeave={() => (drag.current.active = false)}
          onClick={() => {
            setZoomed((z) => !z);
            setOrigin({ x: 50, y: 50 });
          }}
        >
          <img
            src={current.url}
            alt={current.name}
            draggable={false}
            className="max-h-[80vh] w-auto max-w-full select-none object-contain"
            style={{
              transform: zoomed ? "scale(2.5)" : "scale(1)",
              transformOrigin: `${origin.x}% ${origin.y}%`,
              transition: drag.current.active ? "none" : "transform 0.2s ease-out",
            }}
          />
        </div>
        <figcaption className="text-xs text-muted">
          {current.name}
          {current.group ? ` · ${current.group}` : ""} · {index + 1}/{total}
          {zoomed ? " · glissez pour déplacer, cliquez pour dézoomer" : " · cliquez pour zoomer"}
        </figcaption>
      </figure>
      <button
        type="button"
        aria-label="Suivant"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(1);
        }}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-foreground/80 px-3 py-2 text-background transition-colors hover:bg-foreground"
      >
        →
      </button>
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-foreground/80 px-3 py-1.5 text-sm text-background transition-colors hover:bg-foreground"
      >
        ✕
      </button>
    </div>
  );
}

export function MediaGallery({ poilu }: { poilu: { nom: string; classe_service?: string } }) {
  const items = useMemo(() => {
    const entry = findEntry(poilu);
    return entry ? buildItems(entry) : [];
  }, [poilu.nom, poilu.classe_service]);
  const [filter, setFilter] = useState<string>("Tout");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  const groups = CATEGORIES.map((label) => ({
    label,
    count: items.filter((i) => i.group === label).length,
  })).filter((g) => g.count > 0);

  const visible = filter === "Tout" ? items : items.filter((i) => i.group === filter);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
            Galerie
          </p>
          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight">
            Photos & documents
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("Tout")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              filter === "Tout"
                ? "bg-foreground text-background"
                : "bg-foreground/10 text-foreground hover:bg-foreground/20"
            }`}
          >
            Tout ({items.length})
          </button>
          {groups.map((g) => (
            <button
              key={g.label}
              type="button"
              onClick={() => setFilter(g.label)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                filter === g.label
                  ? "bg-foreground text-background"
                  : "bg-foreground/10 text-foreground hover:bg-foreground/20"
              }`}
            >
              {g.label} ({g.count})
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-4">
        {visible.map((item, idx) => (
          <button
            key={item.url}
            type="button"
            onClick={() => setOpenIndex(visible.indexOf(item))}
            className="group block w-full break-inside-avoid overflow-hidden rounded-xl border border-border bg-card text-left transition-shadow hover:shadow-md"
          >
            <img
              src={item.url}
              alt={item.name}
              loading="lazy"
              className="w-full transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="block truncate px-3 py-2 text-xs text-muted">{item.name}</span>
          </button>
        ))}
      </div>
      {openIndex !== null && (
        <Lightbox
          items={visible}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onNavigate={(delta) =>
            setOpenIndex((i) =>
              i === null ? null : (i + delta + visible.length) % visible.length,
            )
          }
        />
      )}
    </section>
  );
}
