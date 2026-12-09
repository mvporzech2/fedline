const SLUGS = ["nyx", "kuba", "mila", "vex", "zorya", "olek", "r3d", "hana", "lis", "kaito", "wera", "dzik", "sova", "neo"];

export default function Marquee() {
  const row = [...SLUGS, ...SLUGS];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {row.map((s, i) => (
          <span key={i}>
            fedline.pl/<b>{s}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
