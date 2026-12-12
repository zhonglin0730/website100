// Canvas drawing shared by the readable viewer, PNG export and print tiles.
export function drawPhotoChart(canvas, pattern, {startX = 0, startY = 0, columns = pattern.width, rows = pattern.height, only = ''} = {}) {
  const cell = 22;
  const margin = 38;
  canvas.width = columns * cell + margin + 14;
  canvas.height = rows * cell + margin + 14;
  const context = canvas.getContext('2d');
  if (!context) throw Error('Canvas is unavailable in this browser.');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '14px Arial, sans-serif';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const color = pattern.palette[pattern.indices[(startY + y) * pattern.width + startX + x]];
      if (only && only !== color.symbol) continue;
      context.fillStyle = color.hex;
      context.globalAlpha = 0.18;
      context.fillRect(margin + x * cell, margin + y * cell, cell, cell);
      context.globalAlpha = 1;
      context.fillStyle = '#262126';
      context.fillText(color.symbol, margin + (x + 0.5) * cell, margin + (y + 0.5) * cell);
    }
  }
  context.font = '12px Arial, sans-serif';
  for (let x = 0; x <= columns; x++) {
    context.beginPath();
    context.strokeStyle = (startX + x) % 10 === 0 ? '#43313b' : '#cfc4c8';
    context.lineWidth = (startX + x) % 10 === 0 ? 1.8 : 0.6;
    context.moveTo(margin + x * cell, margin);
    context.lineTo(margin + x * cell, margin + rows * cell);
    context.stroke();
    if (x < columns && (x === 0 || (startX + x + 1) % 10 === 0)) context.fillText(String(startX + x + 1), margin + (x + 0.5) * cell, 22);
  }
  for (let y = 0; y <= rows; y++) {
    context.beginPath();
    context.strokeStyle = (startY + y) % 10 === 0 ? '#43313b' : '#cfc4c8';
    context.lineWidth = (startY + y) % 10 === 0 ? 1.8 : 0.6;
    context.moveTo(margin, margin + y * cell);
    context.lineTo(margin + columns * cell, margin + y * cell);
    context.stroke();
    if (y < rows && (y === 0 || (startY + y + 1) % 10 === 0)) context.fillText(String(startY + y + 1), 18, margin + (y + 0.5) * cell);
  }
}

export function photoPng(pattern, sizeText, document, plan) {
  const canvas = document.createElement('canvas');
  drawPhotoChart(canvas, pattern);
  const chart = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  const chartHeight = canvas.height;
  canvas.width = Math.max(canvas.width, 640);
  const footerScale = Math.min(3, Math.max(1, canvas.width / 900));
  const rowHeight = plan ? 48 : 30;
  const offset = plan ? 44 : 0;
  canvas.height = chartHeight + Math.ceil((110 + offset + pattern.palette.length * rowHeight) * footerScale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.putImageData(chart, 0, 0);
  context.fillStyle = '#262126';
  context.font = `bold ${18 * footerScale}px Arial, sans-serif`;
  context.fillText('StitchShelf photo pattern', 24 * footerScale, chartHeight + 30 * footerScale);
  context.font = `${14 * footerScale}px Arial, sans-serif`;
  context.fillText(sizeText, 24 * footerScale, chartHeight + 55 * footerScale);
  context.fillText('Every square is one stitch. Transparency becomes white. HEX/RGB colours.', 24 * footerScale, chartHeight + 78 * footerScale);
  if (plan) {
    const max = canvas.width - 48 * footerScale;
    context.fillText(plan.cut, 24 * footerScale, chartHeight + 100 * footerScale, max);
    context.fillText(plan.note + ' · ' + plan.total + ' skein(s) in total', 24 * footerScale, chartHeight + 122 * footerScale, max);
  }
  context.lineWidth = footerScale;
  pattern.palette.forEach((color, index) => {
    const y = chartHeight + (100 + offset + index * rowHeight) * footerScale;
    context.fillStyle = color.hex;
    context.fillRect(24 * footerScale, y, 20 * footerScale, 20 * footerScale);
    context.strokeStyle = '#777';
    context.strokeRect(24 * footerScale, y, 20 * footerScale, 20 * footerScale);
    context.fillStyle = '#262126';
    const label = !plan && color.code ? '    ' + color.code : '';
    context.fillText(`${color.symbol}    ${color.hex}    RGB ${color.rgb.join(', ')}    ${color.count} stitches` + label,
      58 * footerScale, y + 16 * footerScale, canvas.width - 80 * footerScale);
    if (plan) {
      const row = plan.rows[index];
      context.fillText((row.code || 'Unassigned') + '    ' + row.estimate, 58 * footerScale,
        y + 35 * footerScale, canvas.width - 80 * footerScale);
    }
  });
  return canvas;
}
