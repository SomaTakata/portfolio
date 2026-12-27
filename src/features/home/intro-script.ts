/** head で最初に走る。トップを最初から開いたときだけ、登場のために中身を隠す */
export const INTRO_SCRIPT = `if(/^\\/(en|ja)\\/?$/.test(location.pathname)&&!(location.hash&&location.hash!=='#home')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('intro')`;
