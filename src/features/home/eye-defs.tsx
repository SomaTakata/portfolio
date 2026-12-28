/** 花の目。大きなロゴとカーソルの花が同じ定義を使う */
export function EyeDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
    <clipPath id="op">
    <path d="M70 222C74 160 98 104 140 74C172 50 204 41 238 42C286 44 330 66 362 104C386 132 399 176 396 216C394 300 322 370 235 370C158 367 92 316 70 250Z"/>
    </clipPath>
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

/** 花の目と、まばたきのまぶた。まぶたの形は motion.ts が入れる */
export function Eye() {
  return (
    <svg>
      <use href="#eye" />
      <svg className="shut" viewBox="-370 -390 1200 1200">
        <g clipPath="url(#op)">
          <path className="skin" />
          <path className="under" />
          <path className="lash" />
          <path className="hair" />
        </g>
      </svg>
    </svg>
  );
}
