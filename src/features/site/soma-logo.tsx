import { Eye } from "./eye";

/** 「o」が花の Soma。大きさは親の font-size で決まる。 */
export function SomaLogo({ lookAtCenter }: { lookAtCenter?: boolean }) {
  return (
    <span className="logo" aria-hidden="true">
      <span data-logo="s" className="logo-s">
        S
      </span>
      <span className="logo-o">
        <span data-logo="flower" className="logo-flower">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/intro/flower-o-v1.webp" alt="" />
          <Eye lookAtCenter={lookAtCenter} />
        </span>
      </span>
      <span data-logo="ma" className="logo-ma">
        <span className="logo-m">m</span>a
      </span>
    </span>
  );
}
