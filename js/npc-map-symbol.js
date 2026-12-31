// A head and shoulders, shared by the chart, filter legend and radar dial.
export function drawNpcSymbol(ctx, x, y, size, color, outline) {
  ctx.fillStyle = color;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y - size * .34, size * .23, 0, Math.PI * 2);
  if (outline) ctx.stroke();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - size * .48, y + size * .42);
  ctx.quadraticCurveTo(x - size * .46, y - size * .04, x, y);
  ctx.quadraticCurveTo(x + size * .46, y - size * .04, x + size * .48, y + size * .42);
  ctx.closePath();
  if (outline) ctx.stroke();
  ctx.fill();
}
