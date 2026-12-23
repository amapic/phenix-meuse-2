import type { ReactNode } from "react";

/**
 * Rendu Markdown minimal, sans dépendance externe.
 * Gère : titres #..######, gras **x**, italique *x*, liens [texte](url),
 * listes à puces (-, *, •) et numérotées (1., 2.), paragraphes.
 * Les URL non http(s) sont ignorées (sécurité).
 */

function safeUrl(url: string): string | null {
  const u = url.trim();
  return /^https?:\/\//i.test(u) ? u : null;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // 1) éclater sur les liens [label](url)
  const linkRe = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = linkRe.exec(text)) !== null) {
    if (m.index > last) nodes.push(...renderEmphasis(text.slice(last, m.index), `${keyPrefix}-t${i}`));
    const url = safeUrl(m[2]);
    if (url) {
      nodes.push(
        <a
          key={`${keyPrefix}-a${i}`}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
        >
          {m[1]}
        </a>,
      );
    } else {
      nodes.push(m[1]);
    }
    last = m.index + m[0].length;
    i++;
  }
  if (last < text.length) nodes.push(...renderEmphasis(text.slice(last), `${keyPrefix}-t${i}`));
  return nodes;
}

function renderEmphasis(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // gras **x** puis italique *x*
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  parts.forEach((part, j) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      nodes.push(
        <strong key={`${keyPrefix}-b${j}`} className="font-semibold text-foreground">
          {renderItalic(part.slice(2, -2), `${keyPrefix}-b${j}`)}
        </strong>,
      );
    } else {
      nodes.push(...renderItalic(part, `${keyPrefix}-p${j}`));
    }
  });
  return nodes;
}

function renderItalic(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const parts = text.split(/(\*[^*\n]+\*)/g);
  parts.forEach((part, j) => {
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      nodes.push(<em key={`${keyPrefix}-i${j}`}>{part.slice(1, -1)}</em>);
    } else if (part) {
      nodes.push(part);
    }
  });
  return nodes;
}

export function Markdown({ text, className }: { text: string; className?: string }) {
  if (!text || !text.trim()) return null;
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let k = 0;

  const flushPara = () => {
    if (para.length) {
      blocks.push(
        <p key={`p${k++}`} className="mt-4 first:mt-0">
          {renderInline(para.join(" "), `p${k}`)}
        </p>,
      );
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((item, idx) => (
        <li key={`li${idx}`}>{renderInline(item, `li${k}-${idx}`)}</li>
      ));
      blocks.push(
        list.ordered ? (
          <ol key={`ol${k++}`} className="mt-4 list-decimal space-y-2 pl-6 first:mt-0">
            {items}
          </ol>
        ) : (
          <ul key={`ul${k++}`} className="mt-4 list-disc space-y-2 pl-6 first:mt-0">
            {items}
          </ul>
        ),
      );
      list = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushPara();
      flushList();
      blocks.push(
        <h3 key={`h${k++}`} className="mt-8 font-display text-xl font-semibold tracking-tight first:mt-0">
          {renderInline(heading[2], `h${k}`)}
        </h3>,
      );
      continue;
    }
    const ul = line.match(/^[-*•]\s+(.*)$/);
    const ol = line.match(/^(\d+)[.)]\s+(.*)$/);
    if (ul) {
      flushPara();
      if (!list || list.ordered) {
        flushList();
        list = { ordered: false, items: [] };
      }
      list.items.push(ul[1]);
      continue;
    }
    if (ol) {
      flushPara();
      if (!list || !list.ordered) {
        flushList();
        list = { ordered: true, items: [] };
      }
      list.items.push(ol[2]);
      continue;
    }
    flushList();
    para.push(line);
  }
  flushPara();
  flushList();

  return <div className={className}>{blocks}</div>;
}
