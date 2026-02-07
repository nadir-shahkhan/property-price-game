import React, { useRef, useCallback } from 'react';
import type { RoundResult } from '../App';

interface ShareCardProps {
  results: RoundResult[];
  totalScore: number;
  rating: {
    emoji: string;
    name: string;
    description: string;
  };
  gameMode?: string;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$', GBP: '\u00a3', AED: 'AED ', SGD: 'S$',
  HKD: 'HK$', JPY: '\u00a5', EUR: '\u20ac', TRY: '\u20ba', AUD: 'A$',
};

const CITY_FLAGS: Record<string, string> = {
  'New York': '🇺🇸', London: '🇬🇧', Dubai: '🇦🇪',
  Singapore: '🇸🇬', 'Hong Kong': '🇭🇰', Tokyo: '🇯🇵',
  Paris: '🇫🇷', Berlin: '🇩🇪', Istanbul: '🇹🇷', Sydney: '🇦🇺',
};

const MODE_LABELS: Record<string, { title: string; icon: string }> = {
  classic: { title: 'Classic', icon: '🏠' },
  luxury: { title: 'Luxury Only', icon: '💎' },
  budget: { title: 'Under $500K', icon: '🏷️' },
  'new-builds': { title: 'New Builds', icon: '🏗️' },
  historic: { title: 'Historic Properties', icon: '🏛️' },
  rent: { title: 'Rent Mode', icon: '🔑' },
  commercial: { title: 'Commercial', icon: '🏢' },
  appreciation: { title: 'What Happened?', icon: '📈' },
};

const formatPrice = (price: number, currency: string): string => {
  const sym = CURRENCY_SYMBOLS[currency] || currency;
  if (price >= 1_000_000) return `${sym}${(price / 1_000_000).toFixed(1)}M`;
  if (price >= 1_000) return `${sym}${(price / 1_000).toFixed(0)}K`;
  return `${sym}${price.toLocaleString()}`;
};

const getScoreBlocks = (points: number): string => {
  if (points >= 100) return '🟪🟪🟪🟪🟪';
  if (points >= 80) return '🟪🟪🟪🟪⬜';
  if (points >= 60) return '🟪🟪🟪⬜⬜';
  if (points >= 40) return '🟪🟪⬜⬜⬜';
  if (points >= 20) return '🟪⬜⬜⬜⬜';
  return '⬜⬜⬜⬜⬜';
};

export default function ShareCard({ results, totalScore, rating, gameMode = 'classic' }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const maxScore = results.length * 100;
  const modeInfo = MODE_LABELS[gameMode] || MODE_LABELS.classic;

  const generateShareText = useCallback(() => {
    const lines = [
      `${rating.emoji} Property Price — ${rating.name}`,
      `Mode: ${modeInfo.title} ${modeInfo.icon}`,
      `Score: ${totalScore}/${maxScore}`,
      '',
      ...results.map((r) => {
        const flag = CITY_FLAGS[r.property.city] || '🏢';
        const blocks = getScoreBlocks(r.points);
        return `${flag} ${r.property.city} · ${r.property.type} ${blocks}`;
      }),
      '',
      '\ud83d\udd17 propertyprice.app',
    ];
    return lines.join('\n');
  }, [results, totalScore, maxScore, rating, modeInfo]);

  const handleCopyText = useCallback(async () => {
    const text = generateShareText();
    try {
      await navigator.clipboard.writeText(text);
      alert('Copied to clipboard! Paste on LinkedIn, Twitter, or WhatsApp.');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('Copied to clipboard!');
    }
  }, [generateShareText]);

  const handleDownloadImage = useCallback(async () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 960;
    const PAD = 48;
    canvas.width = W;
    canvas.height = H;

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#080c18');
    bgGrad.addColorStop(0.5, '#0f1629');
    bgGrad.addColorStop(1, '#111a30');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle grid texture
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Header — Rating
    ctx.textAlign = 'center';
    ctx.font = '48px serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(rating.emoji, W / 2, PAD + 52);

    ctx.font = '600 28px Outfit, sans-serif';
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(rating.name, W / 2, PAD + 96);

    // Mode label
    ctx.font = '400 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#6366f1';
    ctx.fillText(`${modeInfo.icon} ${modeInfo.title}`, W / 2, PAD + 122);

    // Score
    ctx.font = '700 64px "JetBrains Mono", monospace';
    ctx.fillStyle = '#6366f1';
    ctx.fillText(`${totalScore}`, W / 2, PAD + 192);

    ctx.font = '400 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText(`out of ${maxScore} points`, W / 2, PAD + 218);

    // Divider
    const divY = PAD + 248;
    const divGrad = ctx.createLinearGradient(PAD + 60, divY, W - PAD - 60, divY);
    divGrad.addColorStop(0, 'rgba(99,102,241,0)');
    divGrad.addColorStop(0.5, 'rgba(99,102,241,0.4)');
    divGrad.addColorStop(1, 'rgba(99,102,241,0)');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(PAD + 60, divY); ctx.lineTo(W - PAD - 60, divY); ctx.stroke();

    // Property rows
    let rowY = PAD + 278;
    const ROW_H = 110;
    const CARD_RAD = 12;

    results.forEach((r, i) => {
      const cardX = PAD;
      const cardW = W - PAD * 2;

      // Card background
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.beginPath();
      ctx.roundRect(cardX, rowY, cardW, ROW_H - 10, CARD_RAD);
      ctx.fill();

      // Left border accent
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.roundRect(cardX, rowY, 4, ROW_H - 10, [CARD_RAD, 0, 0, CARD_RAD]);
      ctx.fill();

      // Round number
      ctx.textAlign = 'left';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText(`#${i + 1}`, cardX + 20, rowY + 24);

      // City flag + property type
      const flag = CITY_FLAGS[r.property.city] || '';
      ctx.font = '16px serif';
      ctx.fillText(flag, cardX + 20, rowY + 50);

      ctx.font = '500 15px Outfit, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(r.property.type, cardX + 46, rowY + 49);

      // Location
      ctx.font = '400 12px Outfit, sans-serif';
      ctx.fillStyle = '#64748b';
      const loc = r.property.location || r.property.city;
      ctx.fillText(loc, cardX + 46, rowY + 70);

      // Right side — score
      ctx.textAlign = 'right';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillStyle = r.color;
      ctx.fillText(`+${r.points}`, cardX + cardW - 20, rowY + 42);

      // Percent off
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#64748b';
      const pctSign = r.guess > r.actual ? '+' : '-';
      ctx.fillText(`${pctSign}${r.percentOff.toFixed(1)}%`, cardX + cardW - 20, rowY + 62);

      // Actual price
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText(formatPrice(r.actual, r.property.currency), cardX + cardW - 20, rowY + 80);

      rowY += ROW_H;
    });

    // Footer
    const footY = H - 52;
    ctx.textAlign = 'center';
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#6366f1';
    ctx.fillText('propertyprice.app', W / 2, footY);

    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#334155';
    ctx.fillText(`${modeInfo.icon} ${modeInfo.title} · 10 Global Markets`, W / 2, footY + 20);

    // Download
    const link = document.createElement('a');
    link.download = `property-price-${gameMode}-${totalScore}pts.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [results, totalScore, maxScore, rating, gameMode, modeInfo]);

  const handleNativeShare = useCallback(async () => {
    const text = generateShareText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Property Price — ${rating.name}`,
          text: text,
        });
      } catch {
        // User cancelled
      }
    } else {
      handleCopyText();
    }
  }, [generateShareText, rating, handleCopyText]);

  return (
    <div className="space-y-3 mt-6">
      {/* Preview card */}
      <div
        ref={cardRef}
        className="bg-gray-900 rounded-[14px] p-5 border border-gray-800 text-left"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        <div className="text-center mb-4">
          <div className="text-[28px] mb-1">{rating.emoji}</div>
          <div className="text-[16px] font-semibold text-gray-100 font-outfit">{rating.name}</div>
          {gameMode !== 'classic' && (
            <div className="font-jetbrains text-[11px] text-[#6366f1] mt-1">
              {modeInfo.icon} {modeInfo.title}
            </div>
          )}
          <div className="font-jetbrains text-[32px] font-bold text-[#6366f1] mt-1">
            {totalScore}<span className="text-[14px] text-gray-500 font-normal">/{maxScore}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          {results.map((r, i) => (
            <div key={i} className="flex items-center justify-between py-1.5 px-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}>
              <div className="flex items-center gap-2">
                <span className="text-[12px]">{CITY_FLAGS[r.property.city] || '🏢'}</span>
                <div>
                  <div className="text-[11px] text-gray-300">{r.property.type}</div>
                  <div className="text-[9px] text-gray-500">{r.property.city}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-gray-500">{getScoreBlocks(r.points)}</span>
                <span className="text-[12px] font-medium font-jetbrains" style={{ color: r.color }}>+{r.points}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-3 font-jetbrains text-[9px] text-gray-600">
          propertyprice.app · {modeInfo.icon} {modeInfo.title}
        </div>
      </div>

      {/* Share buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleDownloadImage}
          className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[12px] font-medium py-2.5 rounded-[10px] transition-colors font-outfit"
        >
          📥 Save Image
        </button>
        <button
          onClick={handleCopyText}
          className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[12px] font-medium py-2.5 rounded-[10px] transition-colors font-outfit"
        >
          📋 Copy Text
        </button>
        <button
          onClick={handleNativeShare}
          className="flex-1 flex items-center justify-center gap-2 text-white text-[12px] font-medium py-2.5 rounded-[10px] transition-all hover:-translate-y-0.5 font-outfit"
          style={{
            background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
            boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
          }}
        >
          🔗 Share
        </button>
      </div>
    </div>
  );
}
