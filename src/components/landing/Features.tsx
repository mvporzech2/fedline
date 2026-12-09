"use client";
import { useI18n } from "@/lib/i18n/client";
import Reveal from "./Reveal";

const ICONS = [
  "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2v8.6l4-4 3 3 2-2 4 4V7H5Zm11 3a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  "M20 3v12.5a3.5 3.5 0 1 1-2-3.2V7.2L9 9v8.5a3.5 3.5 0 1 1-2-3.2V5l13-2Z",
  "M5 3l14 7.5-6.2 1.7L9.5 18 5 3Z",
  "M12 2c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.7 1.5-3.6C9.6 9 10.6 9.8 11 11c.8-2.8-.4-6.2 1-9Zm-6 12c0 3.3 2.7 6 6 6s6-2.7 6-6c-.2 3.5-2.6 5.5-6 5.5S6.2 17.5 6 14Z",
  "M4 18h16v2H4v-2Zm3.3-3L12 4l4.7 11h-2.2l-1-2.4h-3l-1 2.4H7.3Zm4-4.3h1.4L12 9l-.7 1.7Z",
  "M20 4.6A17 17 0 0 0 15.7 3l-.5 1a15.6 15.6 0 0 0-6.4 0l-.5-1A17 17 0 0 0 4 4.6C1.3 8.6.6 12.5 1 16.4a17 17 0 0 0 5.2 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.8l.4-.3a12 12 0 0 0 12 0l.4.3-1.7.8 1.1 1.8a17 17 0 0 0 5.2-2.6c.5-4.5-.8-8.4-3-11.8ZM8.5 14c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z",
  "M4 20V10h3v10H4Zm6.5 0V4h3v16h-3ZM17 20v-7h3v7h-3Z",
  "m12 1.5 2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3 3.2.1L12 1.5Z",
];

export default function Features() {
  const { t } = useI18n();
  return (
    <section className="features">
      <Reveal as="h2" className="h2">{t.landing.featuresTitle}</Reveal>
      <ul className="feat-list">
        {t.landing.features.map((f, i) => (
          <Reveal as="li" key={i} delay={(i % 2) * 0.08} className="feat">
            <svg viewBox="0 0 24 24" aria-hidden><path d={ICONS[i]} /></svg>
            <div>
              <h3>{f.t}</h3>
              <p>{f.b}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
