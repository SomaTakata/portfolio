import type { CSSProperties } from "react";

/** 開くときに順に出すための番号 */
const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Menu({ paintings }: { paintings: readonly { src: string }[] }) {
  // 「散らす」のアイコンは 2・1・10 枚目の束
  const fan = [1, 0, 9].map((i) => paintings[i % paintings.length]);

  return (
    <div className="menu" id="menu">
      <nav id="items" aria-label="メニュー" lang="ja">
    <div className="big">
    <a href="#about" style={order(0)}>About<svg viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="10.500"/>
    <path d="M10.300 11v1.200M17.700 11v1.200M9.500 16.500Q14 20.800 18.500 16.500"/>
    </svg>
    </a>
    <div className="subs">
    <a href="#skills">Skills</a>
    <a href="#experience">Experience</a>
    </div>
    <a href="#works" style={order(1)}>Works<svg viewBox="0 0 28 28" aria-hidden="true">
    <rect x="3.500" y="15" width="9.500" height="9.500" rx="2.200"/>
    <circle cx="19.800" cy="19.800" r="4.700"/>
    <path d="M14 3.500L18.800 11.500H9.200z"/>
    </svg>
    </a>
    <a href="#blog" style={order(2)}>Blog<svg viewBox="0 0 28 28" aria-hidden="true">
    <path d="M22.500 14.500V21a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 21V9A3.500 3.500 0 0 1 7 5.500h6.500"/>
    <path d="M11 17l.8-3.800L21.500 3.500l3 3L14.800 16.200z"/>
    </svg>
    </a>
    <a href="#arts" style={order(3)}>Arts<svg viewBox="0 0 28 28" aria-hidden="true">
    <path d="M10 7.500L14 3l4 4.500"/>
    <rect x="3.500" y="7.500" width="21" height="17" rx="3"/>
    <path d="M7.500 20Q10.500 12.500 14 17T20.500 13"/>
    </svg>
    </a>
    <a href="#contacts" style={order(4)}>Contacts<svg viewBox="0 0 28 28" aria-hidden="true">
    <path d="M24.500 3.500L3.500 11.500l8 4 4.500 8.500z"/>
    <path d="M24.500 3.500L11.500 15.500"/>
    </svg>
    </a>
    </div>
    </nav>
      <button type="button" className="tog" id="tog" aria-expanded="false" aria-controls="items">
    <span id="lab">menu</span>
    <svg className="lid" viewBox="0 2 32 25" aria-hidden="true">
    <circle className="ball" cx="16" cy="18.700" r="4.500"/>
    <path className="up" d="M3 13Q16 25.500 29 13M7.500 17.200L5 20.600M16 19.300V23.600M24.500 17.200L27 20.600"/>
    </svg>
    </button>
      {/* Arts を見ている間だけ出る。出し入れは motion.ts */}
      <button type="button" id="mix" lang="ja">
        <span className="fan" aria-hidden="true">
          {fan.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={p.src} alt="" loading="lazy" />
          ))}
        </span>
        散らす
      </button>
    </div>
  );
}
