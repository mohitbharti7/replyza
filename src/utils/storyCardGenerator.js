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
  modeLabel = '',
  interestScore = null,
  mindRead = '',
  signalFlag = ''
}) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const isKalesh = tone === 'kalesh' || tone === 'roast';
  const isFlirty = tone === 'flirty' || tone === 'feeling';
  const isVibeReport = Number.isFinite(Number(interestScore)) || Boolean(mindRead);

  // 1. Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (isKalesh) {
    bgGrad.addColorStop(0, '#0B0F19');
    bgGrad.addColorStop(0.55, '#260A14');
    bgGrad.addColorStop(1, '#1A0F0A');
  } else if (isVibeReport) {
    bgGrad.addColorStop(0, '#08111F');
    bgGrad.addColorStop(0.55, '#131836');
    bgGrad.addColorStop(1, '#0F172A');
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
  orb1.addColorStop(0, isKalesh ? 'rgba(239, 68, 68, 0.25)' : isVibeReport ? 'rgba(56, 189, 248, 0.24)' : 'rgba(99, 102, 241, 0.25)');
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
  ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isKalesh
    ? 'rgba(239, 68, 68, 0.35)'
    : isVibeReport
    ? 'rgba(56, 189, 248, 0.4)'
    : 'rgba(129, 140, 248, 0.35)';
  ctx.stroke();

  // Header Badge
  const badgeText =
    modeLabel ||
    (isVibeReport
      ? 'REPLYZA MIND READ & VIBE CARD'
      : isKalesh
      ? 'KALESH & ROAST EDITION'
      : isFlirty
      ? 'SMOOTH RIZZ EDITION'
      : 'REPLYZA SMART REPLY');
  ctx.font = '700 25px Inter, system-ui, -apple-system, sans-serif';
  const badgeW = Math.min(760, ctx.measureText(badgeText).width + 80);
  const badgeX = (width - badgeW) / 2;
  drawRoundedRect(ctx, badgeX, 110, badgeW, 58, 29);
  ctx.fillStyle = isKalesh ? 'rgba(239, 68, 68, 0.22)' : isVibeReport ? 'rgba(6, 182, 212, 0.22)' : 'rgba(99, 102, 241, 0.22)';
  ctx.fill();
  ctx.strokeStyle = isKalesh ? 'rgba(248, 113, 113, 0.5)' : isVibeReport ? 'rgba(56, 189, 248, 0.55)' : 'rgba(165, 180, 252, 0.5)';
  ctx.stroke();

  ctx.fillStyle = isKalesh ? '#FCA5A5' : isVibeReport ? '#7DD3FC' : '#C7D2FE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, width / 2, 139);

  let cursorY = 205;

  // Optional Vibe / Interest Score Meter Bar
  if (Number.isFinite(Number(interestScore))) {
    const score = Math.max(0, Math.min(100, Math.round(Number(interestScore))));
    const scoreColor = score >= 70 ? '#10B981' : score >= 45 ? '#F59E0B' : '#EF4444';
    const scoreTag = score >= 70 ? 'HIGH INTEREST' : score >= 45 ? 'MIXED SIGNALS' : 'DRY / LOW EFFORT';

    drawRoundedRect(ctx, 108, cursorY, width - 216, 128, 24);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 24px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('INTEREST & VIBE METER', 140, cursorY + 22);

    ctx.textAlign = 'right';
    ctx.font = '800 30px Outfit, Inter, sans-serif';
    ctx.fillStyle = scoreColor;
    ctx.fillText(`${score}%  •  ${scoreTag}`, width - 140, cursorY + 18);

    // Track
    const trackX = 140;
    const trackY = cursorY + 68;
    const trackW = width - 280;
    drawRoundedRect(ctx, trackX, trackY, trackW, 18, 9);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.fill();

    // Fill
    const fillW = Math.max(24, Math.round((trackW * score) / 100));
    drawRoundedRect(ctx, trackX, trackY, fillW, 18, 9);
    ctx.fillStyle = scoreColor;
    ctx.fill();

    if (signalFlag) {
      ctx.textAlign = 'left';
      ctx.font = '600 20px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(signalFlag.slice(0, 62), 140, cursorY + 96);
    }

    cursorY += 156;
  }

  // 2. Incoming message bubble (left aligned)
  const cleanIncoming = (incomingMessage || '').trim();
  if (cleanIncoming) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('THEM:', 112, cursorY);
    cursorY += 32;

    ctx.font = '500 31px Inter, system-ui, sans-serif';
    const inLines = wrapTextLines(ctx, `"${cleanIncoming}"`, 740, 3);
    const inBoxH = inLines.length * 42 + 44;

    drawRoundedRect(ctx, 108, cursorY, 810, inBoxH, 24);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#E2E8F0';
    inLines.forEach((line, idx) => {
      ctx.fillText(line, 140, cursorY + 22 + idx * 42);
    });

    cursorY += inBoxH + 34;
  }

  // Optional Mind Read Box
  const cleanMind = (mindRead || '').trim();
  if (cleanMind) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#7DD3FC';
    ctx.fillText('MIND READ:', 112, cursorY);
    cursorY += 30;

    ctx.font = '500 27px Inter, system-ui, sans-serif';
    const mindLines = wrapTextLines(ctx, cleanMind, 780, 3);
    const mindBoxH = mindLines.length * 38 + 40;

    drawRoundedRect(ctx, 108, cursorY, width - 216, mindBoxH, 22);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#E0F2FE';
    mindLines.forEach((line, idx) => {
      ctx.fillText(line, 138, cursorY + 20 + idx * 38);
    });

    cursorY += mindBoxH + 34;
  }

  // 3. Reply Bubble (right aligned highlight)
  if ((replyText || '').trim()) {
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    ctx.fillStyle = isKalesh ? '#FBBF24' : '#A5B4FC';
    ctx.fillText(`BEST REPLY  •  ${(replyTag || 'Reply').toUpperCase()}`, width - 112, cursorY);
    cursorY += 34;

    ctx.font = '700 35px Outfit, Inter, system-ui, sans-serif';
    const replyLines = wrapTextLines(ctx, replyText || '', 750, 4);
    const replyBoxH = Math.max(120, replyLines.length * 48 + 56);
    const replyBoxW = 830;
    const replyBoxX = width - 108 - replyBoxW;

    drawRoundedRect(ctx, replyBoxX, cursorY, replyBoxW, replyBoxH, 28);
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
      ctx.fillText(line, replyBoxX + 36, cursorY + 28 + idx * 48);
    });
  }

  // 4. Footer Branding
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 30px Outfit, Inter, sans-serif';
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('Replyza  •  replyza-bay.vercel.app', width / 2, height - 140);

  ctx.font = '500 21px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('Live Mind Reader • First DM Coach • Smart Hinglish & English Replies', width / 2, height - 98);

  return canvas.toDataURL('image/png');
}
