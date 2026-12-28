import { H264, HEVC } from "@/features/intro/video-sources";

/** head が先に始めた動画の取得。motion.ts の bloom が一度だけ使う */
export type EarlyBloom = { src: string; data: Promise<ArrayBuffer>; controller: AbortController };

declare global {
  interface Window {
    __bloom?: EarlyBloom;
  }
}

/** 開いてから、花が動き始めるのを待つ長さ（ms）。H264 の動画は 5Mbps で約4秒かかる */
const WAIT = 5000;

/**
 * head で最初に走る。トップを最初から開いたときだけ、登場のために中身を隠し、動画の取得を始める。
 * 再読み込みは、途中やメニューを使った後（URL に # が残る）でも、いちばん上から花を咲かせる。
 * 再読み込みでは位置の復元を止める。「戻る」のために元へ戻すのは、登場を終えた側（motion.ts の bloom）。
 * 回線が遅くて花が動き始めないときは、登場をやめて中身を出す（画面のスクリプトより先でも効く）。
 */
export const INTRO_SCRIPT = `(function(){if(!/^\\/(en|ja)\\/?$/.test(location.pathname)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var n=performance.getEntriesByType('navigation')[0],r=n&&n.type==='reload',h=location.hash&&location.hash!=='#home';
if(h&&!r)return;
if(r){history.scrollRestoration='manual';if(h)history.replaceState(history.state,'',location.pathname+location.search)}
var root=document.documentElement.classList;root.add('intro');
var c=new AbortController(),s=document.createElement('video').canPlayType(${JSON.stringify(HEVC.type)})?${JSON.stringify(HEVC.src)}:${JSON.stringify(H264)};
var d=fetch(s,{signal:c.signal}).then(function(x){if(!x.ok)throw new Error(x.status);return x.arrayBuffer()});d.catch(function(){});
window.__bloom={src:s,data:d,controller:c};
setTimeout(function(){var v=document.querySelector('.stage video');if(!root.contains('intro')||(v&&v.currentTime>0))return;
root.remove('intro');c.abort();window.dispatchEvent(new Event('intro:give-up'))},${WAIT}-performance.now())})()`;
