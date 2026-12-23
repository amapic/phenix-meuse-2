import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { pressArticles, type PressArticle } from "../lib/presse-data";
import { Lightbox } from "../components/media-gallery";

export const Route = createFileRoute("/presse")({
  head: () => ({
    meta: [
      { title: "Presse — Mémoire en Meuse" },
      {
        name: "description",
        content:
          "Retrouvez les articles de presse consacrés à l'association Phénix Meuse et à son travail de mémoire autour des soldats tombés en Meuse pendant la Grande Guerre.",
      },
    ],
  }),
  component: Presse,
});

function Monogram() {
  return (
    <div className="grid size-8 place-items-center rounded-full bg-primary/90">
      <span className="font-mono text-[10px] tracking-widest text-primary-foreground">
        M
      </span>
    </div>
  );
}

function PressCard({
  article,
  onOpen,
}: {
  article: PressArticle;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="glass-soft group flex flex-col overflow-hidden rounded-2xl border border-border text-left transition-all hover:shadow-lg hover:-translate-y-1"
    >
      <div className="h-64 w-full overflow-hidden bg-muted">
        {article.pdf ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-muted">
            <span className="font-mono text-xs uppercase tracking-[0.2em]">
              PDF
            </span>
            <span className="text-sm">Ouvrir l'article</span>
          </div>
        ) : (
          <img
            src={article.file}
            alt={article.title}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
          {article.outlet}
        </p>
        <p className="font-display text-lg font-semibold leading-snug tracking-tight text-foreground">
          {article.title}
        </p>
        {article.date && <p className="text-xs text-muted">{article.date}</p>}
      </div>
    </button>
  );
}

function Presse() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const lightboxArticles = pressArticles.filter((a) => !a.pdf);

  return (
    <div className="min-h-screen bg-frost font-body text-foreground antialiased">
      <header className="sticky top-0 z-40 px-4 pt-4">
        <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-5 py-3">
          <a href="/" className="flex items-center gap-3">
            <Monogram />
            <div className="leading-tight">
              <p className="font-display text-lg font-semibold italic tracking-tight">
                Mémoire en Meuse
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                Revue de presse
              </p>
            </div>
          </a>
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="hidden rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/90 md:inline-block"
            >
              Retour à l'accueil
            </a>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-16 pb-20">
        <p className="font-mono mb-6 text-[11px] uppercase tracking-[0.25em] text-primary">
          Ils parlent de nous
        </p>
        <h1 className="font-display max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          La presse suit le travail de mémoire.
        </h1>
        <p className="mt-6 max-w-2xl text-muted">
          Depuis sa création, l'association est régulièrement citée dans la
          presse locale et spécialisée. Voici une sélection de ces parutions :
          cliquez sur un article pour le lire en grand.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pressArticles.map((article) => (
            <PressCard
              key={article.file}
              article={article}
              onOpen={() => {
                if (article.pdf) {
                  window.open(article.file, "_blank", "noreferrer");
                } else {
                  setOpenIndex(lightboxArticles.indexOf(article));
                }
              }}
            />
          ))}
        </div>
        {openIndex !== null && (
          <Lightbox
            items={lightboxArticles.map((a) => ({ url: a.file, name: a.title }))}
            index={openIndex}
            onClose={() => setOpenIndex(null)}
            onNavigate={(delta) =>
              setOpenIndex((i) =>
                i === null ? null : (i + delta + lightboxArticles.length) % lightboxArticles.length,
              )
            }
          />
        )}
      </main>
    </div>
  );
}
