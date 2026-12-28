import { Fragment } from "react";
import type { PaintingNotes } from "./painting-notes";

type Painting = { src: string; width: number; height: number };

/** 「/」と「、」の後が折ってよい所 */
function Note({ text }: { text: string }) {
  return (
    <p className="note">
      {text
        .replaceAll("、", "、/")
        .split("/")
        .map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <wbr />}
            {part}
          </Fragment>
        ))}
    </p>
  );
}

export function Arts({ paintings, notes }: { paintings: readonly Painting[]; notes: PaintingNotes }) {
  const total = paintings.length;

  return (
    <section className="band" id="arts" lang="ja">
      <div className="wrap">
        <h2>
          <span>Arts</span>
        </h2>
      </div>
      <div className="gal" tabIndex={0} role="group" aria-label={`絵 ${total}枚`}>
        {paintings.map((p, i) => {
          const title = notes[i + 1]?.title?.trim();
          const note = notes[i + 1]?.note?.trim();
          return (
            <div className="slot" key={p.src}>
              <div className="turn">
                <div className="sheet">
                  <button type="button" className="front" aria-expanded="false" aria-label={`絵 ${i + 1}。押すと裏が見えます`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt="" width={p.width} height={p.height} loading="lazy" decoding="async" fetchPriority="low" />
                  </button>
                  <div className="back" tabIndex={-1} inert>
                    <div className="linen">
                      <p className="no">{i + 1}</p>
                      {title && <h3>{title}</h3>}
                      {note && <Note text={note} />}
                      <p className="sign">Soma</p>
                    </div>
                  </div>
                  <i className="edge" />
                  <i className="edge" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="bar">
        <span id="num">{`1 / ${total}`}</span>
        <button type="button" id="prev" aria-label="前の絵">
          ←
        </button>
        <button type="button" id="next" aria-label="次の絵">
          →
        </button>
      </div>
      <p className="sr" aria-live="polite" id="say" />
    </section>
  );
}
