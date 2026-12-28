import { Fragment } from "react";
import { Arts } from "./arts";
import { BLOG, JOBS, SKILLS, WORKS } from "./content";
import { EyeDefs } from "./eye-defs";
import { parsePhrases } from "./lib";
import { Menu } from "./menu";
import { PAINTING_NOTES } from "./painting-notes";

type Painting = { src: string; width: number; height: number };

function Phrases({ text }: { text: string }) {
  return parsePhrases(text).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part.nowrap ? <span className="nb">{part.text}</span> : part.text}
    </Fragment>
  ));
}

function Photo({ name }: { name: string | null }) {
  // eslint-disable-next-line @next/next/no-img-element
  return name && <img src={`/site/works/${name}.webp`} alt="" width="480" height="270" loading="lazy" />;
}

function Company({ icon, href, name }: { icon: string; href: string; name: string }) {
  return (
    <a href={href} className="co" data-i={icon}>
      <span>{name}</span>
    </a>
  );
}

function Icon({ name, padded }: { name: string; padded?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/site/icons/${name}.svg`} alt="" style={padded ? { padding: "1.5px" } : undefined} />;
}

/** /en と /ja の1ページ。動きは HomeMotion が id と class を手がかりに付ける */
export function HomeView({ paintings }: { paintings: readonly Painting[] }) {
  return (
    <>
      <EyeDefs />
      <div className="veil" aria-hidden="true" />
      <a href="#home" className="brand" id="brand" aria-label="Soma トップへ">
        <span className="logo" aria-hidden="true">
          <b className="s">S</b>
          <span className="o">
            <span className="fl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/intro/flower-o-v1.webp" alt="" />
              <svg>
                <use href="#eye" />
              </svg>
            </span>
          </span>
          <b className="m">m</b>
          <b>a</b>
        </span>
      </a>
      <div className="stage" aria-hidden="true">
        <video muted playsInline />
        <canvas width="1080" height="1920" />
        <div className="stem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/intro/flower-stem-v1.webp" alt="" />
        </div>
      </div>
      <main id="home">
        <div className="wrap top">
          <h1 className="sr">Soma</h1>
          <div id="spot" />
        </div>
        <section className="band" id="about" lang="en">
          <div className="wrap">
            <h2>
              <span>About</span>
            </h2>
            <div className="about">
              <p>Hi, I’m Soma Takata. I build products and paint pictures.</p>
              <p>
                I’m a grad student at Shibaura Institute of Technology. I’ve built products at <wbr />
                <span className="nb">
                  <Company icon="recruit" href="https://www.recruit.co.jp/" name="Recruit" />,
                </span>{" "}
                <wbr />
                <span className="nb">
                  <Company icon="mercari" href="https://hallo.mercari.com/" name="Mercari" />,
                </span>{" "}
                <wbr />
                <span className="nb">
                  <Company icon="soracom" href="https://soracom.jp/" name="SORACOM" />,
                </span>{" "}
                <wbr />
                <span className="nb">
                  <Company icon="layerx" href="https://layerx.co.jp/" name="LayerX" />
                </span>{" "}
                and more.
              </p>
              <p>
                I also started <wbr />
                <span className="nb">
                  <Company icon="shibayoko" href="https://x.com/ShibaYoko_SIT" name="ShibaYoko" />,
                </span>{" "}
                a community where designers and engineers make things together. It now has 540 members.
              </p>
            </div>
            <h3 className="sub" id="skills">
              Skills
            </h3>
            <ul className="skills">
              {SKILLS.map(([icon, name]) => (
                <li key={icon}>
                  <Icon name={icon} />
                  {name}
                </li>
              ))}
            </ul>
            <h3 className="sub" id="experience">
              Experience
            </h3>
            <ul className="jobs" id="jobs">
              {JOBS.map((job) => (
                <li key={`${job.title}-${job.period}`}>
                  <p className="per">{job.period}</p>
                  <h3>
                    <a href={job.link}>{job.title}</a>
                  </h3>
                  <p>{job.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="band" id="works" lang="ja">
          <div className="wrap">
            <h2>
              <span>Works</span>
            </h2>
            <div className="made">
              {WORKS.map((work) => {
                const body = (
                  <>
                    <div>
                      <h3>{work.title}</h3>
                      <p>
                        <Phrases text={work.text} />
                      </p>
                    </div>
                    <Photo name={work.image} />
                  </>
                );
                return work.link ? (
                  <a className="item" href={work.link} key={work.title}>
                    {body}
                  </a>
                ) : (
                  <div className="item" key={work.title}>
                    {body}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        <section className="band" id="blog" lang="ja">
          <div className="wrap">
            <h2>
              <span>Blog</span>
            </h2>
            <div className="made">
              {BLOG.map((post) => (
                <a className="item" href={post.link} key={post.link}>
                  <div>
                    <b>
                      <Phrases text={post.title} />
                    </b>
                    <span>{post.meta}</span>
                  </div>
                  <Photo name={post.image} />
                </a>
              ))}
            </div>
          </div>
        </section>
        <Arts paintings={paintings} notes={PAINTING_NOTES} />
        <section className="band" id="contacts" lang="ja">
          <div className="wrap">
            <h2>
              <span>Contacts</span>
            </h2>
            <div className="links">
              <a href="mailto:somatakata.job@gmail.com">
                <Icon name="mail" />
                somatakata.job@gmail.com
              </a>
              <a href="https://x.com/soma_takata">
                <Icon name="x" padded />X
              </a>
              <a href="https://github.com/SomaTakata">
                <Icon name="github" />
                GitHub
              </a>
              <a href="https://zenn.dev/soma_takata">
                <Icon name="zenn" />
                Zenn
              </a>
              <a href="https://www.linkedin.com/in/somatakata/">
                <Icon name="linkedin" />
                LinkedIn
              </a>
              <a href="/resume/soma-takata-resume-ja.pdf">
                <Icon name="pdf" />
                履歴書 PDF
              </a>
            </div>
          </div>
        </section>
      </main>
      {/* 散らばった絵。中の絵は scatter.ts が作る */}
      <div className="field" id="field" role="dialog" aria-modal="true" aria-label="散らばった絵" tabIndex={-1} hidden lang="ja">
        <div className="word" aria-hidden="true">
          Arts
        </div>
        <button type="button" id="unmix">
          もどす
        </button>
      </div>
      <div className="bug" aria-hidden="true">
        <i>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/intro/flower-o-v1.webp" alt="" />
          <svg>
            <use href="#eye" />
          </svg>
        </i>
      </div>
      <div className="cur" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/site/icons/recruit.webp" alt="" />
      </div>
      <Menu paintings={paintings} />
    </>
  );
}
