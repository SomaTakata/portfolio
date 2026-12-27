/** 花の目。大きなロゴとカーソルの花が同じ定義を使う */
export function EyeDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
    <clipPath id="ap">
    <path d="M73 250C88 224 105 200 125 183C178 143 245 118 328 132C370 145 395 178 395 215C395 300 320 368 235 368C160 365 95 310 73 250Z"/>
    </clipPath>
    <symbol id="eye" viewBox="-370 -390 1200 1200">
    <path d="M73 250C88 224 105 200 125 183C178 143 245 118 328 132C370 145 395 178 395 215C395 300 320 368 235 368C160 365 95 310 73 250Z" fill="#fdb9ab"/>
    <g clipPath="url(#ap)">
    <circle cx="235" cy="190" r="107"/>
    <path d="M163 178C158 238 196 265 235 264C280 262 311 225 305 168C302 155 294 157 294 170C290 215 265 235 235 235C200 235 176 210 169 178C167 172 163 173 163 178Z" fill="#2846cf"/>
    </g>
    </symbol>
    </defs>
    </svg>
  );
}
