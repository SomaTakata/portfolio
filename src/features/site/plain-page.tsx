import Link from "next/link";
import { siteClassName } from "./fonts";
import { SomaLogo } from "./soma-logo";
import "@/app/globals.css";
import "./site.css";

/** 404 とエラー画面。ロケールの外で描くので2言語を併記する。 */
export function PlainPage({
  code,
  message,
  children,
}: {
  code: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`${siteClassName} page`}>
      <header className="hdr">
        <Link href="/" aria-label="Soma Takata, back to home" className="hdr-logo">
          <SomaLogo />
        </Link>
      </header>
      <main className="plain">
        <h1>{code}</h1>
        <p>{message}</p>
        <div className="plain-actions">
          {children}
          <Link href="/">Home / トップへ</Link>
        </div>
      </main>
    </div>
  );
}
