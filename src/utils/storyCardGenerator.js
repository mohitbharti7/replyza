/**
 * Generates a 1080x1350 (4:5 Instagram / WhatsApp Status friendly) dark-mode Story Card PNG.
 */

function wrapTextLines(ctx, text, maxWidth, maxLines = 8) {
  const words = (text || '').replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (ctx.measureText(last).width > maxWidth - 20) {
      lines[maxLines - 1] = last.slice(0, -3) + '...';
    }
  }
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function renderReplyStoryCard({
  incomingMessage = '',
  replyText = '',
  replyTag = 'Smart Reply',
  tone = 'friendly',
  modeLabel = ''
}) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const isKalesh = tone === 'kalesh';
  const isFlirty = tone === 'flirty';

  // 1. Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (isKalesh) {
    bgGrad.addColorStop(0, '#0B0F19');
    bgGrad.addColorStop(0.55, '#260A14');
    bgGrad.addColorStop(1, '#1A0F0A');
  } else if (isFlirty) {
    bgGrad.addColorStop(0, '#0B0F19');
    bgGrad.addColorStop(0.55, '#1F1035');
    bgGrad.addColorStop(1, '#120D24');
  } else {
    bgGrad.addColorStop(0, '#0B0F19');
    bgGrad.addColorStop(0.55, '#0F172A');
    bgGrad.addColorStop(1, '#111827');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative glow orbs
  const orb1 = ctx.createRadialGradient(220, 260, 20, 220, 260, 420);
  orb1.addColorStop(0, isKalesh ? 'rgba(239, 68, 68, 0.25)' : 'rgba(99, 102, 241, 0.25)');
  orb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, width, height);

  const orb2 = ctx.createRadialGradient(860, 980, 20, 860, 980, 440);
  orb2.addColorStop(0, isKalesh ? 'rgba(245, 158, 11, 0.22)' : 'rgba(236, 72, 153, 0.22)');
  orb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 42);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isKalesh ? 'rgba(239, 68, 68, 0.35)' : 'rgba(129, 140, 248, 0.35)';
  ctx.stroke();

  // Header Badge
  const badgeText = modeLabel || (isKalesh ? 'KALESH & ROAST EDITION' : isFlirty ? 'SMOOTH RIZZ EDITION' : 'REPLYZA SMART REPLY');
  ctx.font = '700 26px Inter, system-ui, -apple-system, sans-serif';
  const badgeW = Math.min(720, ctx.measureText(badgeText).width + 80);
  const badgeX = (width - badgeW) / 2;
  drawRoundedRect(ctx, badgeX, 118, badgeW, 60, 30);
  ctx.fillStyle = isKalesh ? 'rgba(239, 68, 68, 0.22)' : 'rgba(99, 102, 241, 0.22)';
  ctx.fill();
  ctx.strokeStyle = isKalesh ? 'rgba(248, 113, 113, 0.5)' : 'rgba(165, 180, 252, 0.5)';
  ctx.stroke();

  ctx.fillStyle = isKalesh ? '#FCA5A5' : '#C7D2FE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, width / 2, 148);

  let cursorY = 250;

  // 2. Incoming message bubble (left aligned)
  const cleanIncoming = (incomingMessage || '').trim();
  if (cleanIncoming) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('THEM:', 112, cursorY);
    cursorY += 38;

    ctx.font = '500 36px Inter, system-ui, sans-serif';
    const inLines = wrapTextLines(ctx, `"${cleanIncoming}"`, 740, 5);
    const inBoxH = inLines.length * 50 + 56;

    drawRoundedRect(ctx, 108, cursorY, 810, inBoxH, 28);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#E2E8F0';
    inLines.forEach((line, idx) => {
      ctx.fillText(line, 142, cursorY + 28 + idx * 50);
    });

    cursorY += inBoxH + 64;
  } else {
    cursorY += 60;
  }

  // 3. Reply Bubble (right aligned highlight)
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.font = '700 24px Inter, system-ui, sans-serif';
  ctx.fillStyle = isKalesh ? '#FBBF24' : '#A5B4FC';
  ctx.fillText(`MY REPLY  •  ${(replyTag || 'Reply').toUpperCase()}`, width - 112, cursorY);
  cursorY += 40;

  ctx.font = '700 42px Outfit, Inter, system-ui, sans-serif';
  const replyLines = wrapTextLines(ctx, replyText || '', 750, 7);
  const replyBoxH = Math.max(150, replyLines.length * 58 + 72);
  const replyBoxW = 830;
  const replyBoxX = width - 108 - replyBoxW;

  drawRoundedRect(ctx, replyBoxX, cursorY, replyBoxW, replyBoxH, 32);
  const bubbleGrad = ctx.createLinearGradient(replyBoxX, cursorY, replyBoxX + replyBoxW, cursorY + replyBoxH);
  if (isKalesh) {
    bubbleGrad.addColorStop(0, '#DC2626');
    bubbleGrad.addColorStop(1, '#D97706');
  } else if (isFlirty) {
    bubbleGrad.addColorStop(0, '#6366F1');
    bubbleGrad.addColorStop(1, '#EC4899');
  } else {
    bubbleGrad.addColorStop(0, '#4F46E5');
    bubbleGrad.addColorStop(1, '#7C3AED');
  }
  ctx.fillStyle = bubbleGrad;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  replyLines.forEach((line, idx) => {
    ctx.fillText(line, replyBoxX + 40, cursorY + 36 + idx * 58);
  });

  // 4. Footer Branding
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px Outfit, Inter, sans-serif';
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('Replyza.app', width / 2, height - 150);

  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('Smart AI Replies • Kalesh Roasts • Insta & WhatsApp Ready', width / 2, height - 106);

  return canvas.toDataURL('image/png');
}
