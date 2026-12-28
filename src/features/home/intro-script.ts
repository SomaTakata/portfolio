/**
 * head で最初に走る。トップを最初から開いたときだけ、登場のために中身を隠す。
 * 再読み込みは、途中やメニューを使った後（URL に # が残る）でも、いちばん上から花を咲かせる。
 * 再読み込みでは位置の復元を止める。「戻る」のために元へ戻すのは、登場を終えた側（motion.ts の bloom）。
 */
export const INTRO_SCRIPT = `(function(){if(!/^\\/(en|ja)\\/?$/.test(location.pathname)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var n=performance.getEntriesByType('navigation')[0],r=n&&n.type==='reload',h=location.hash&&location.hash!=='#home';
if(h&&!r)return;
if(r){history.scrollRestoration='manual';if(h)history.replaceState(history.state,'',location.pathname+location.search)}
document.documentElement.classList.add('intro')})()`;
