import React from 'react';

const LOADING_TEXT: Record<string, { title: string; subtitle: string }> = {
  classic: { title: 'FETCHING LIVE LISTINGS...', subtitle: 'Searching 10 global markets...' },
  luxury: { title: 'FINDING LUXURY PROPERTIES...', subtitle: 'Scanning premium listings...' },
  budget: { title: 'HUNTING AFFORDABLE GEMS...', subtitle: 'Searching under $500K...' },
  'new-builds': { title: 'LOADING NEW DEVELOPMENTS...', subtitle: 'Finding properties built after 2020...' },
  historic: { title: 'DISCOVERING HISTORIC GEMS...', subtitle: 'Searching pre-1950 properties...' },
  rent: { title: 'CHECKING RENTAL MARKETS...', subtitle: 'Scanning rental listings...' },
  commercial: { title: 'SCANNING COMMERCIAL SPACE...', subtitle: 'Finding offices, retail, warehouses...' },
  appreciation: { title: 'LOADING MARKET HISTORY...', subtitle: 'Comparing 2020 vs 2025 prices...' },
};

interface LoadingScreenProps {
  gameMode?: string;
}

export default function LoadingScreen({ gameMode = 'classic' }: LoadingScreenProps) {
  const text = LOADING_TEXT[gameMode] || LOADING_TEXT.classic;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        {/* Spinner */}
        <div className="flex justify-center">
          <div className="w-8 h-8 border-[3px] border-gray-200 border-t-[#6366f1] rounded-full animate-spin" />
        </div>

        {/* Text */}
        <div className="font-jetbrains text-[12px] text-gray-500 tracking-[0.1em]">
          {text.title}
        </div>

        {/* Subtext */}
        <div className="text-[11px] text-gray-400">
          {text.subtitle}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        .animate-spin {
          animation: spin 0.8s linear infinite;
        }
      `}</style>
    </div>
  );
}
