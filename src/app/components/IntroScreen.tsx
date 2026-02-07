import React from 'react';

interface IntroScreenProps {
  onStart: () => void;
}

export default function IntroScreen({ onStart }: IntroScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 animate-fadeUp">
      <div className="max-w-[440px] w-full text-center space-y-6">
        {/* City flags */}
        <div className="flex items-center justify-center gap-2 text-[22px] flex-wrap">
          <span>🇺🇸</span>
          <span>🇬🇧</span>
          <span>🇦🇪</span>
          <span>🇸🇬</span>
          <span>🇭🇰</span>
          <span>🇯🇵</span>
          <span>🇫🇷</span>
          <span>🇩🇪</span>
          <span>🇹🇷</span>
          <span>🇦🇺</span>
        </div>

        {/* Title */}
        <h1 className="text-[26px] font-outfit font-semibold text-gray-900 tracking-tight">
          Property Price
        </h1>

        {/* Subtitle */}
        <div className="font-jetbrains text-[11px] text-[#6366f1] tracking-[0.1em] uppercase">
          10 GLOBAL MARKETS · LIVE PRICES
        </div>

        {/* Description */}
        <p className="font-outfit text-[14px] text-gray-600 leading-[1.7] max-w-[380px] mx-auto">
          Real property listings. Real prices. 10 global markets. Slide to guess the asking price. 5 rounds, scored on accuracy.
        </p>

        {/* Live indicator */}
        <div className="flex items-center justify-center gap-2">
          <div className="w-[6px] h-[6px] rounded-full bg-[#22c55e] animate-pulse" />
          <span className="font-jetbrains text-[12px] text-gray-500">
            Powered by live market data
          </span>
        </div>

        {/* Start button */}
        <button
          onClick={onStart}
          className="font-outfit text-[14px] font-medium text-white px-12 py-3.5 rounded-[10px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_32px_rgba(99,102,241,0.4)]"
          style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
            boxShadow: '0 4px 24px rgba(99,102,241,0.3)',
          }}
        >
          Start Game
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
          animation: fadeUp 0.6s ease;
        }
      `}</style>
    </div>
  );
}
