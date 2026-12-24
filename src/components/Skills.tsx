import { logos } from "@/lib/logos";

const logoOf = (skill: string) => logos[skill.trim().toLowerCase()];
const idOf = (skill: string) => `logo-${skill.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** Logo keahlian yang terus berjalan dari samping. Barisnya digandakan supaya sambungannya tidak terlihat. */
export function Skills({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="skills" data-quiet>
      <div className="skills-track" style={{ "--count": items.length } as React.CSSProperties}>
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-label={copy ? undefined : "Skills"} aria-hidden={copy || undefined}>
            {items.map((s) => {
              const logo = logoOf(s);
              return (
                <li key={s}>
                  {logo && (
                    <svg viewBox="0 0 24 24" fill={logo.color} aria-hidden="true">
                      {copy ? <use href={`#${idOf(s)}`} /> : <path id={idOf(s)} d={logo.path} />}
                    </svg>
                  )}
                  {s}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
