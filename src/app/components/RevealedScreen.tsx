import React from 'react';
import type { RoundResult } from '../App';

interface RevealedScreenProps {
  result: RoundResult;
  round: number;
  totalRounds: number;
  onNext: () => void;
  gameMode?: string;
}

const formatPrice = (price: number, currency: string, isRent?: boolean): string => {
  const formatted = new Intl.NumberFormat('en-US').format(Math.round(price));
  const symbols: Record<string, string> = {
    USD: '$',
    GBP: '\u00a3',
    AED: 'AED ',
    SGD: 'S$',
    HKD: 'HK$',
    JPY: '\u00a5',
    EUR: '\u20ac',
    TRY: '\u20ba',
    AUD: 'A$',
  };
  const base = `${symbols[currency] || ''}${formatted}`;
  return isRent ? `${base}/mo` : base;
};

export default function RevealedScreen({
  result,
  round,
  totalRounds,
  onNext,
  gameMode = 'classic',
}: RevealedScreenProps) {
  const isLastRound = round === totalRounds;
  const isAppreciation = gameMode === 'appreciation';
  const isRent = gameMode === 'rent';
  const isOver = result.guess > result.actual;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 animate-fadeUp">
      <div className="max-w-[440px] w-full space-y-6 text-center">
        {/* Result badge */}
        <div
          className="inline-block px-4 py-1.5 rounded-full font-jetbrains text-[13px] font-semibold"
          style={{
            backgroundColor: `${result.color}20`,
            color: result.color,
          }}
        >
          {result.tier}
        </div>

        {/* Points earned */}
        <div
          className="font-jetbrains text-[44px] font-bold animate-pulse"
          style={{ color: result.color }}
        >
          +{result.points}
        </div>

        {/* Percent off */}
        <div className="font-jetbrains text-[12px] text-gray-500">
          {isAppreciation
            ? `${result.percentOff.toFixed(1)} percentage points off`
            : `${isOver ? '+' : '-'}${result.percentOff.toFixed(1)}% from actual`}
        </div>

        {/* Comparison card */}
        <div className="bg-white rounded-[14px] p-6 border-2 border-gray-100 shadow-lg text-left">
          {isAppreciation ? (
            <>
              {/* Appreciation mode: show 2020 price, 2025 price, and appreciation */}
              <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-gray-100">
                <div>
                  <div className="font-jetbrains text-[9px] text-gray-500 mb-2 uppercase tracking-wider">
                    2020 PRICE
                  </div>
                  <div className="font-jetbrains text-[16px] font-medium text-gray-500">
                    {formatPrice(result.property.price2020 || 0, result.property.currency)}
                  </div>
                </div>
                <div>
                  <div className="font-jetbrains text-[9px] text-gray-500 mb-2 uppercase tracking-wider">
                    2025 PRICE
                  </div>
                  <div className="font-jetbrains text-[16px] font-semibold text-gray-900">
                    {formatPrice(result.actual, result.property.currency)}
                  </div>
                </div>
                <div>
                  <div className="font-jetbrains text-[9px] text-gray-500 mb-2 uppercase tracking-wider">
                    APPRECIATION
                  </div>
                  <div className="font-jetbrains text-[16px] font-semibold text-green-600">
                    +{(result.appreciationActual || 0).toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Your guess vs actual */}
              <div className="grid grid-cols-2 gap-6 mb-4 pb-4 border-b border-gray-100">
                <div>
                  <div className="font-jetbrains text-[9px] text-gray-500 mb-2 uppercase tracking-wider">
                    YOUR GUESS
                  </div>
                  <div className="font-jetbrains text-[18px] font-medium text-gray-600">
                    {(result.appreciationGuess || 0) >= 0 ? '+' : ''}{(result.appreciationGuess || 0).toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="font-jetbrains text-[9px] text-gray-500 mb-2 uppercase tracking-wider">
                    ACTUAL
                  </div>
                  <div className="font-jetbrains text-[18px] font-semibold text-gray-900">
                    {(result.appreciationActual || 0) >= 0 ? '+' : ''}{(result.appreciationActual || 0).toFixed(1)}%
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Standard mode: guess vs actual */}
              <div className="grid grid-cols-2 gap-6 mb-4 pb-4 border-b border-gray-100">
                <div>
                  <div className="font-jetbrains text-[9px] text-gray-500 mb-2 uppercase tracking-wider">
                    YOUR GUESS
                  </div>
                  <div className="font-jetbrains text-[20px] font-medium text-gray-600">
                    {formatPrice(result.guess, result.property.currency, isRent)}
                  </div>
                </div>
                <div>
                  <div className="font-jetbrains text-[9px] text-gray-500 mb-2 uppercase tracking-wider">
                    {isRent ? 'ACTUAL RENT' : 'ACTUAL PRICE'}
                  </div>
                  <div className="font-jetbrains text-[20px] font-semibold text-gray-900">
                    {formatPrice(result.actual, result.property.currency, isRent)}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Property summary */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[14px]">{result.property.cityFlag}</span>
            <span className="text-[12px] text-gray-500">
              {result.property.beds > 0 ? `${result.property.beds}-Bed ` : ''}{result.property.type} · {result.property.location}
            </span>
          </div>

          {/* Hint */}
          {result.property.hint && (
            <div className="bg-[rgba(99,102,241,0.08)] border border-[rgba(99,102,241,0.15)] rounded-lg px-3 py-2 mb-3">
              <div className="text-[11px] text-[#a5b4fc] italic">
                💡 {result.property.hint}
              </div>
            </div>
          )}

          {/* Source */}
          <div className="flex items-center gap-2">
            <div className="w-[6px] h-[6px] rounded-full bg-[#22c55e]" />
            <span className="font-jetbrains text-[9px] text-gray-500">
              Median from {result.property.comparablesChecked || 'multiple'} listings · {result.property.source}
            </span>
          </div>
        </div>

        {/* Next button */}
        <button
          onClick={onNext}
          className="font-outfit text-[14px] font-medium text-white px-12 py-3.5 rounded-[10px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_32px_rgba(99,102,241,0.4)]"
          style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
            boxShadow: '0 4px 24px rgba(99,102,241,0.3)',
          }}
        >
          {isLastRound ? 'See Results' : `Next Property (${round + 1}/${totalRounds})`}
        </button>
      </div>

      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeUp {
          animation: fadeUp 0.35s ease;
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.06);
          }
        }
        .animate-pulse {
          animation: pulse 0.5s ease;
        }
      `}</style>
    </div>
  );
}
