import React from 'react';
import type { RoundResult } from '../App';
import ShareCard from './ShareCard';

interface SummaryScreenProps {
  results: RoundResult[];
  totalScore: number;
  rating: {
    emoji: string;
    name: string;
    description: string;
  };
  onPlayAgain: () => void;
  isLive?: boolean;
  gameMode?: string;
}

export default function SummaryScreen({
  results,
  totalScore,
  rating,
  onPlayAgain,
  isLive = true,
  gameMode = 'classic',
}: SummaryScreenProps) {
  const maxScore = results.length * 100;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 animate-fadeUp">
      <div className="max-w-[440px] w-full space-y-6 text-center">
        {/* Rating icon */}
        <div className="text-[36px]">{rating.emoji}</div>

        {/* Title */}
        <h1 className="font-outfit text-[22px] font-semibold text-gray-900">
          {rating.name}
        </h1>

        {/* Subtitle */}
        <p className="text-[12px] text-gray-500">
          {rating.description}
        </p>

        {/* Total score */}
        <div className="font-jetbrains text-[44px] font-bold text-[#6366f1]">
          {totalScore}
        </div>

        {/* Max label */}
        <div className="font-jetbrains text-[11px] text-gray-400">
          out of {maxScore} points
        </div>

        {/* Round breakdown */}
        <div className="space-y-2 mt-8">
          {results.map((result, index) => (
            <div
              key={result.property.id}
              className="bg-white rounded-[9px] px-3.5 py-2.5 border-2 border-gray-100 shadow-sm flex items-center justify-between animate-slideIn"
              style={{
                animationDelay: `${index * 0.07}s`,
                animationFillMode: 'both',
              }}
            >
              {/* Left side */}
              <div className="flex items-center gap-2">
                <span className="text-[14px]">{result.property.cityFlag}</span>
                <div className="text-left">
                  <div className="text-[12px] text-gray-900">
                    {result.property.type}
                  </div>
                  <div className="text-[10px] text-gray-500">
                    {result.property.city}
                  </div>
                </div>
              </div>

              {/* Right side */}
              <div className="text-right">
                <div
                  className="text-[13px] font-medium"
                  style={{ color: result.color }}
                >
                  {result.points} pts
                </div>
                <div className="text-[9px] text-gray-500">
                  {result.percentOff.toFixed(1)}% off
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Play Again button */}
        <button
          onClick={onPlayAgain}
          className="font-outfit text-[14px] font-medium text-white px-12 py-3.5 rounded-[10px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_32px_rgba(99,102,241,0.4)] mt-6"
          style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
            boxShadow: '0 4px 24px rgba(99,102,241,0.3)',
          }}
        >
          Play Again
        </button>

        {/* Share Card */}
        <ShareCard
          results={results}
          totalScore={totalScore}
          rating={rating}
          gameMode={gameMode}
        />

        {/* Data source footer */}
        <div className="flex items-center justify-center gap-2 mt-4">
          <div className="w-[6px] h-[6px] rounded-full bg-[#22c55e] animate-pulse" />
          <span className="font-jetbrains text-[9px] text-gray-400">
            {isLive ? 'Powered by live market data' : 'Using cached market data'}
          </span>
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

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease;
        }
      `}</style>
    </div>
  );
}
