import type { Message } from '../types';

function roundedRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function centerText(context: CanvasRenderingContext2D, text: string, y: number, font: string, color: string) {
  context.font = font;
  context.textAlign = 'center';
  context.fillStyle = color;
  context.fillText(text, 540, y);
}

export async function downloadStoryCard(message: Message) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Não foi possível preparar o card neste navegador.');

  const background = context.createLinearGradient(70, 0, 950, 1920);
  background.addColorStop(0, '#17392b');
  background.addColorStop(0.48, '#102b20');
  background.addColorStop(1, '#091a15');
  context.fillStyle = background;
  context.fillRect(0, 0, 1080, 1920);

  const warmth = context.createRadialGradient(804, 700, 20, 610, 825, 735);
  warmth.addColorStop(0, 'rgba(203, 164, 93, 0.21)');
  warmth.addColorStop(1, 'rgba(203, 164, 93, 0)');
  context.fillStyle = warmth;
  context.fillRect(0, 0, 1080, 1920);

  context.strokeStyle = 'rgba(220, 191, 125, .64)';
  context.lineWidth = 2;
  roundedRect(context, 47, 47, 986, 1826, 28);
  context.stroke();
  context.strokeStyle = 'rgba(220, 191, 125, .25)';
  context.lineWidth = 1;
  roundedRect(context, 64, 64, 952, 1792, 19);
  context.stroke();

  for (let index = 0; index < 76; index += 1) {
    const x = 90 + ((index * 173 + 79) % 900);
    const y = 82 + ((index * 311 + 143) % 1736);
    context.beginPath();
    context.arc(x, y, [1.5, 2.4, 3.1][index % 3], 0, Math.PI * 2);
    context.fillStyle = index % 5 === 0 ? 'rgba(247, 218, 155, .74)' : 'rgba(221, 196, 141, .29)';
    context.fill();
  }

  for (const [x, y, direction] of [[48, 1570, 1], [1032, 1570, -1]] as const) {
    context.save();
    context.translate(x, y);
    context.scale(direction, 1);
    for (let branch = 0; branch < 3; branch += 1) {
      context.beginPath();
      context.moveTo(0, -branch * 66);
      context.lineTo(115 + branch * 9, 80 - branch * 65);
      context.lineTo(0, 62 - branch * 65);
      context.lineTo(-8, 31 - branch * 65);
      context.closePath();
      context.fillStyle = `rgba(11, 34, 25, ${0.59 - branch * 0.07})`;
      context.fill();
    }
    context.restore();
  }

  centerText(context, '✳', 194, '48px Georgia, serif', '#d5b66f');
  centerText(context, 'NATAL EM PALAVRAS', 255, '600 26px "DM Sans", Arial, sans-serif', '#f4ebdd');
  centerText(context, 'PEQUENAS PALAVRAS. GRANDES SENTIMENTOS.', 291, '400 15px "DM Sans", Arial, sans-serif', '#d4bf8e');
  context.strokeStyle = 'rgba(204, 169, 94, .65)';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(362, 362);
  context.lineTo(718, 362);
  context.stroke();
  centerText(context, message.category.toLocaleUpperCase('pt-BR'), 443, '600 17px "DM Sans", Arial, sans-serif', '#dfc37e');
  centerText(context, message.title, 529, 'italic 500 55px "Cormorant Garamond", Georgia, serif', '#f4ebdd');

  const fontSize = message.text.length > 255 ? 44 : message.text.length > 190 ? 48 : 54;
  context.font = `italic 400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  const lines = wrapText(context, message.text.replaceAll('\n\n', ' ').replaceAll('\n', ' '), 830);
  const lineHeight = Math.round(fontSize * 1.38);
  const totalHeight = lines.length * lineHeight;
  let y = Math.max(650, Math.round(995 - totalHeight / 2));
  context.textAlign = 'center';
  context.fillStyle = '#f2eadb';
  for (const line of lines) {
    context.fillText(line, 540, y);
    y += lineHeight;
  }

  const signoffY = Math.min(1510, Math.max(1350, y + 85));
  centerText(context, 'Com carinho, de alguém que deseja o seu bem.', signoffY, 'italic 400 32px "Cormorant Garamond", Georgia, serif', '#d8c9a8');
  centerText(context, '♥', signoffY + 52, '24px Georgia, serif', '#d5a08a');
  context.strokeStyle = 'rgba(204, 169, 94, .5)';
  context.beginPath();
  context.moveTo(420, 1704);
  context.lineTo(660, 1704);
  context.stroke();
  centerText(context, 'Uma pequena surpresa de Natal.', 1751, '400 21px "DM Sans", Arial, sans-serif', '#d6c89f');

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Não foi possível gerar a imagem do card.');
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `natal-em-palavras-${message.id}-stories.png`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
