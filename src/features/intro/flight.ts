// 動画の花の位置に、ロゴの花を重ねるための移動量。

/** 動画（1080x1920）の中の花 */
const VIDEO = { width: 1080, flowerX: 521, flowerY: 620, flowerWidth: 924 };

type Box = { left: number; top: number; width: number };

export function flowerFlight(stage: Box, flower: Box & { height: number }) {
  const unit = stage.width / VIDEO.width;
  return {
    scale: (VIDEO.flowerWidth * unit) / flower.width,
    dx: stage.left + VIDEO.flowerX * unit - flower.left - flower.width / 2,
    dy: stage.top + VIDEO.flowerY * unit - flower.top - flower.height / 2,
  };
}
