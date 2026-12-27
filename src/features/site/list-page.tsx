import { siteClassName } from "./fonts";
import { Phrases } from "./phrases";
import { SiteHeader } from "./site-header";
import type { Section } from "./site-nav";
import "./site.css";

export type Row = {
  date: string;
  title: string;
  href?: string;
  note?: string;
};

/** 経歴・作品・ニュース・スキルで使う一覧 */
export function ListPage({
  current,
  title,
  rows,
  large = false,
}: {
  current?: Section;
  title: string;
  rows: Row[];
  /** 作品は見出しを大きくする */
  large?: boolean;
}) {
  return (
    <div className={`${siteClassName} page`}>
      <SiteHeader current={current} />
      <main className="list">
        <h1>{title}</h1>
        <ul className={large ? "rows rows-large" : "rows"}>
          {rows.map((row) => (
            <li key={`${row.date} ${row.title}`}>
              <span className="row-date">{row.date}</span>
              <div className="row-body">
                <h2 className="phrased">
                  {row.href ? (
                    <a href={row.href} target="_blank" rel="noopener noreferrer">
                      <Phrases text={row.title} />
                    </a>
                  ) : (
                    <Phrases text={row.title} />
                  )}
                </h2>
                {row.note ? (
                  <p className="phrased">
                    <Phrases text={row.note} />
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
