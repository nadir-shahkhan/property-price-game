import React, { useState } from 'react';
import type { Property, RoundResult } from '../App';

interface PlayingScreenProps {
  property: Property;
  round: number;
  totalRounds: number;
  totalScore: number;
  guess: number;
  onGuessChange: (guess: number) => void;
  onSubmit: () => void;
  results: RoundResult[];
  streak: number;
  isLive?: boolean;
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

const formatCompact = (value: number, currency: string): string => {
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
  const sym = symbols[currency] || '';
  if (value >= 1000) {
    return `${sym}${(value / 1000).toFixed(1)}k`;
  }
  return `${sym}${Math.round(value).toLocaleString()}`;
};

export default function PlayingScreen({
  property,
  round,
  totalRounds,
  totalScore,
  guess,
  onGuessChange,
  onSubmit,
  results,
  streak,
  isLive = true,
  gameMode = 'classic',
}: PlayingScreenProps) {
  const [showHint, setShowHint] = useState(false);

  const isRent = gameMode === 'rent';
  const isCommercial = gameMode === 'commercial';

  // Logarithmic scale for slider
  const minLog = Math.log(property.minPrice);
  const maxLog = Math.log(property.maxPrice);
  const scale = (maxLog - minLog) / 100;

  const handleSliderChange = (value: number) => {
    const logValue = minLog + scale * value;
    const actualValue = Math.exp(logValue);
    onGuessChange(actualValue);
  };

  const getSliderValue = (): number => {
    const logGuess = Math.log(guess);
    return ((logGuess - minLog) / scale);
  };

  // For commercial mode, hide beds/baths if both are 0
  const showBeds = property.beds > 0 && !isCommercial;
  const showBaths = property.baths > 0 && !isCommercial;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 animate-fadeUp">
      <div className="max-w-[440px] w-full space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <span className="font-jetbrains text-[11px] text-gray-500">
            ROUND {round}/{totalRounds}
          </span>

          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalRounds }).map((_, i) => {
              let bgColor = '#1e293b'; // Future
              if (i < results.length) {
                // Past round
                bgColor = results[i].points >= 60 ? '#22c55e' : '#ef4444';
              } else if (i === round - 1) {
                // Current round
                bgColor = '#6366f1';
              }
              return (
                <div
                  key={i}
                  className="w-[7px] h-[7px] rounded-full transition-colors duration-300"
                  style={{ backgroundColor: bgColor }}
                />
              );
            })}
          </div>

          <span className="font-jetbrains text-[11px] text-[#6366f1]">
            {totalScore} pts
          </span>
        </div>

        {/* Property Card */}
        <div
          className="relative bg-white rounded-[14px] p-6 border-2 border-gray-100 shadow-lg"
          style={{
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
          }}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[28px]">{property.emoji}</span>
              <span className="text-[16px]">{property.cityFlag}</span>
            </div>
            <div className="bg-[rgba(99,102,241,0.12)] px-2.5 py-1.5 rounded-[7px]">
              <span className="font-jetbrains text-[11px] font-medium text-[#a5b4fc]">
                {property.currency}
              </span>
            </div>
          </div>

          <h2 className="font-outfit text-[18px] font-semibold text-gray-900 mb-1">
            {property.type}
          </h2>
          <div className="font-outfit text-[13px] text-gray-600 mb-4">
            {property.location}
          </div>

          {/* Stats row */}
          <div className="flex gap-2.5 mb-4 flex-wrap">
            {property.sqft > 0 && (
              <div className="bg-gray-50 rounded-lg px-3.5 py-2 flex-1 min-w-[70px]">
                <div className="text-[15px] font-medium text-gray-900">
                  {property.sqft.toLocaleString()}
                </div>
                <div className="font-jetbrains text-[9px] text-gray-500 mt-0.5">
                  SQ FT
                </div>
              </div>
            )}
            {showBeds && (
              <div className="bg-gray-50 rounded-lg px-3.5 py-2 flex-1 min-w-[70px]">
                <div className="text-[15px] font-medium text-gray-900">
                  {property.beds}
                </div>
                <div className="font-jetbrains text-[9px] text-gray-500 mt-0.5">
                  BEDS
                </div>
              </div>
            )}
            {showBaths && (
              <div className="bg-gray-50 rounded-lg px-3.5 py-2 flex-1 min-w-[70px]">
                <div className="text-[15px] font-medium text-gray-900">
                  {property.baths}
                </div>
                <div className="font-jetbrains text-[9px] text-gray-500 mt-0.5">
                  BATHS
                </div>
              </div>
            )}
            {property.built > 0 && (
              <div className="bg-gray-50 rounded-lg px-3.5 py-2 flex-1 min-w-[70px]">
                <div className="text-[15px] font-medium text-gray-900">
                  {property.built}
                </div>
                <div className="font-jetbrains text-[9px] text-gray-500 mt-0.5">
                  BUILT
                </div>
              </div>
            )}
          </div>

          {/* Market Benchmark Data */}
          {(property.avgPricePerSqft > 0 || property.yoyChange !== 0 || (property.rentalYield > 0 && !isRent)) && (
            <div className="pt-4 border-t border-gray-100">
              <div className="flex gap-2">
                {property.avgPricePerSqft > 0 && (
                  <div className="flex-1 bg-indigo-50 rounded-lg px-2.5 py-1.5 text-center">
                    <div className="font-jetbrains text-[11px] font-medium text-indigo-700">
                      {formatCompact(property.avgPricePerSqft, property.currency)}
                    </div>
                    <div className="font-jetbrains text-[8px] text-indigo-400 mt-0.5">
                      AVG/SQFT
                    </div>
                  </div>
                )}
                {property.yoyChange !== 0 && (
                  <div className="flex-1 bg-indigo-50 rounded-lg px-2.5 py-1.5 text-center">
                    <div
                      className="font-jetbrains text-[11px] font-medium"
                      style={{ color: property.yoyChange >= 0 ? '#16a34a' : '#ef4444' }}
                    >
                      {property.yoyChange >= 0 ? '+' : ''}{property.yoyChange.toFixed(1)}%
                    </div>
                    <div className="font-jetbrains text-[8px] text-indigo-400 mt-0.5">
                      YOY
                    </div>
                  </div>
                )}
                {property.rentalYield > 0 && !isRent && (
                  <div className="flex-1 bg-indigo-50 rounded-lg px-2.5 py-1.5 text-center">
                    <div className="font-jetbrains text-[11px] font-medium text-indigo-700">
                      {property.rentalYield.toFixed(1)}%
                    </div>
                    <div className="font-jetbrains text-[8px] text-indigo-400 mt-0.5">
                      YIELD
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Features */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {property.features.map((feature, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-[5px] text-[10px] bg-gray-50 text-gray-600 border border-gray-200"
              >
                {feature}
              </span>
            ))}
          </div>

          {/* Hint area */}
          {showHint && property.hint && (
            <div className="bg-[rgba(99,102,241,0.08)] border border-[rgba(99,102,241,0.15)] rounded-lg px-3 py-2 mb-4 mt-4">
              <div className="text-[11px] text-[#a5b4fc] italic">
                💡 {property.hint}
              </div>
            </div>
          )}

          {/* Source indicator */}
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
            <div className="w-[6px] h-[6px] rounded-full bg-[#22c55e] animate-pulse" />
            <span className="font-jetbrains text-[9px] text-gray-500">
              {isLive ? 'LIVE' : 'CACHED'} · {property.source}
              {property.comparablesChecked > 0 && ` · ${property.comparablesChecked} comparables`}
            </span>
          </div>
        </div>

        {/* Price Guess Section */}
        <div className="text-center space-y-4">
          <div className="font-jetbrains text-[10px] text-gray-500 tracking-[0.1em]">
            {isRent ? 'YOUR RENT ESTIMATE' : 'YOUR ESTIMATE'}
          </div>
          <div className="font-jetbrains text-[30px] font-semibold text-gray-900">
            {formatPrice(guess, property.currency, isRent)}
          </div>

          {/* Custom slider */}
          <div className="px-2">
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={getSliderValue()}
              onChange={(e) => handleSliderChange(parseFloat(e.target.value))}
              className="custom-slider w-full"
            />
            <div className="flex justify-between mt-2">
              <span className="font-jetbrains text-[9px] text-gray-400">
                {formatPrice(property.minPrice, property.currency, isRent)}
              </span>
              <span className="font-jetbrains text-[9px] text-gray-400">
                {formatPrice(property.maxPrice, property.currency, isRent)}
              </span>
            </div>
          </div>
        </div>

        {/* Streak indicator */}
        {streak >= 2 && (
          <div className="text-center font-jetbrains text-[11px] text-[#f59e0b]">
            🔥 {streak} streak
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowHint(!showHint)}
            className="bg-[rgba(99,102,241,0.1)] border border-[rgba(99,102,241,0.2)] rounded-[10px] px-4 py-3 text-[#a5b4fc] hover:bg-[rgba(99,102,241,0.15)] transition-colors"
          >
            💡
          </button>
          <button
            onClick={onSubmit}
            className="flex-1 font-outfit text-[14px] font-medium text-white px-12 py-3 rounded-[10px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_32px_rgba(99,102,241,0.4)]"
            style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
              boxShadow: '0 4px 24px rgba(99,102,241,0.3)',
            }}
          >
            Lock In
          </button>
        </div>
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

        .custom-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 5px;
          border-radius: 3px;
          background: linear-gradient(to right, #e5e7eb, #d1d5db);
          outline: none;
        }

        .custom-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
          border: 3px solid #ffffff;
          cursor: pointer;
          box-shadow: 0 0 14px rgba(99,102,241,0.5);
          transition: transform 0.15s ease;
        }

        .custom-slider::-webkit-slider-thumb:hover {
          transform: scale(1.12);
        }

        .custom-slider::-moz-range-thumb {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
          border: 3px solid #ffffff;
          cursor: pointer;
          box-shadow: 0 0 14px rgba(99,102,241,0.5);
          transition: transform 0.15s ease;
        }

        .custom-slider::-moz-range-thumb:hover {
          transform: scale(1.12);
        }

        @keyframes glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(99,102,241,0.1);
          }
          50% {
            box-shadow: 0 0 30px rgba(99,102,241,0.22);
          }
        }
        .animate-glow {
          animation: glow 3s ease infinite;
        }
      `}</style>
    </div>
  );
}
