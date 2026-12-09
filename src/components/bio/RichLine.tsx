import { Fragment, type ReactNode } from "react";

/**
 * Tiny, safe formatter for the "about me" lines: **bold** and links (https://… or domain.tld).
 * Everything is rendered as React text, so no HTML from users ever reaches the page.
 */
const TOKEN = /(\*\*[^*]{1,200}\*\*|https?:\/\/[^\s<>"]+|\b(?:[a-z0-9-]+\.)+[a-z]{2,24}(?:\/[^\s<>"]*)?)/gi;

function linkify(raw: string, key: string): ReactNode {
  // drop trailing punctuation that belongs to the sentence
  const m = raw.match(/^(.*?)([.,;:!?)]*)$/)!;
  const text = m[1];
  const tail = m[2];
  const href = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const u = new URL(href);
    if (u.protocol !== "https:" && u.protocol !== "http:") return raw;
  } catch {
    return raw;
  }
  return (
    <Fragment key={key}>
      <a href={href} target="_blank" rel="noopener noreferrer nofollow">
        {text.replace(/^https?:\/\//i, "")}
      </a>
      {tail}
    </Fragment>
  );
}

export default function RichLine({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        // a lone version number or similar ("v1.2") isn't a link: require a letter-only TLD, already in the regex
        return linkify(p, String(i));
      })}
    </>
  );
}
