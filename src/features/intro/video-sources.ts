export const HEVC = { src: "/intro/bloom-v1.mp4", type: 'video/mp4; codecs="hvc1.1.6.L120.90"' };
export const H264 = "/intro/bloom-720-v1.mp4";

/** 試す順の動画。先頭が再生できなければ次を試す。 */
export function videoSources(canPlayType: (type: string) => CanPlayTypeResult): string[] {
  return canPlayType(HEVC.type) ? [HEVC.src, H264] : [H264];
}
