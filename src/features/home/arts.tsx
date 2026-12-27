import type { PaintingNotes } from "./painting-notes";

type Painting = { src: string; width: number; height: number };

export function Arts({ paintings, notes }: { paintings: readonly Painting[]; notes: PaintingNotes }) {
  const backs = paintings.map((_, i) => {
    const title = notes[i + 1]?.title?.trim();
    const note = notes[i + 1]?.note?.trim();
    return title || note ? { title, note } : null;
  });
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
          const back = backs[i];
          const image = (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.src} alt={back ? "" : `絵 ${i + 1}`} width={p.width} height={p.height} decoding="async" fetchPriority="low" />
          );
          return (
            <div className="slot" key={p.src}>
              <div className="turn">
                <div className="sheet">
                  {back ? (
                    <>
                      <button type="button" className="front" aria-expanded="false" aria-label={`絵 ${i + 1}。押すとタイトルと想い`}>
                        {image}
                      </button>
                      <div className="back" tabIndex={-1} inert>
                        <p className="no">{i + 1}</p>
                        {back.title && <h3>{back.title}</h3>}
                        {back.note && <p className="note">{back.note}</p>}
                      </div>
                    </>
                  ) : (
                    // 文のない絵は裏返らないので、ボタンにしない
                    <div className="front">{image}</div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="bar">
        <span id="num">{`1 / ${total}`}</span>
        {backs.some(Boolean) && <span className="hint">押すと裏が読めます</span>}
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
