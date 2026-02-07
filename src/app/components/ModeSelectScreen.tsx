import React from 'react';

export interface GameMode {
  id: string;
  icon: string;
  title: string;
  description: string;
  tag?: string;
}

export const GAME_MODES: GameMode[] = [
  {
    id: 'classic',
    icon: '🏠',
    title: 'Classic',
    description: 'Mixed properties across 10 global cities',
  },
  {
    id: 'luxury',
    icon: '💎',
    title: 'Luxury Only',
    description: 'Penthouses, villas, and mansions above $2M',
    tag: 'NEW',
  },
  {
    id: 'budget',
    icon: '🏷️',
    title: 'Under $500K',
    description: 'Affordable finds — studios, flats, and starter homes',
    tag: 'NEW',
  },
  {
    id: 'new-builds',
    icon: '🏗️',
    title: 'New Builds',
    description: 'Properties built after 2020 only',
    tag: 'NEW',
  },
  {
    id: 'historic',
    icon: '🏛️',
    title: 'Historic Properties',
    description: 'Pre-1950 buildings with character and charm',
    tag: 'NEW',
  },
  {
    id: 'rent',
    icon: '🔑',
    title: 'Rent Mode',
    description: 'Guess the monthly rent instead of sale price',
    tag: 'NEW',
  },
  {
    id: 'commercial',
    icon: '🏢',
    title: 'Commercial',
    description: 'Office spaces, retail units, and warehouses',
    tag: 'NEW',
  },
  {
    id: 'appreciation',
    icon: '📈',
    title: 'What Happened?',
    description: 'Properties from 2020 — guess how much they grew',
    tag: 'NEW',
  },
];

interface ModeSelectScreenProps {
  onSelectMode: (mode: string) => void;
}

export default function ModeSelectScreen({ onSelectMode }: ModeSelectScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 animate-fadeUp">
      <div className="max-w-[440px] w-full space-y-4">
        <h2 className="font-outfit text-[20px] font-semibold text-gray-900 text-center">Choose Mode</h2>
        <p className="font-outfit text-[13px] text-gray-500 text-center mb-2">Pick your challenge</p>

        <div className="space-y-2">
          {GAME_MODES.map((mode, index) => (
            <button
              key={mode.id}
              onClick={() => onSelectMode(mode.id)}
              className="w-full flex items-center gap-3 bg-white rounded-[12px] p-4 border-2 border-gray-100 hover:border-[#6366f1] transition-all duration-200 text-left group animate-fadeUp"
              style={{
                animationDelay: `${index * 0.04}s`,
                animationFillMode: 'both',
                backgroundColor: mode.id === 'classic' ? '#fefeff' : 'white',
                boxShadow: mode.id === 'classic' ? '0 1px 3px rgba(99,102,241,0.05)' : 'none',
              }}
            >
              <span className="text-[24px] w-[24px] flex-shrink-0">{mode.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-outfit text-[14px] font-medium text-gray-900 group-hover:text-[#6366f1] transition-colors">
                    {mode.title}
                  </span>
                  {mode.tag && (
                    <span className="font-jetbrains text-[8px] font-medium bg-[#6366f1] text-white px-1.5 py-0.5 rounded-full">
                      {mode.tag}
                    </span>
                  )}
                </div>
                <p className="font-outfit text-[11px] text-gray-500 mt-0.5">{mode.description}</p>
              </div>
              <span className="text-gray-300 group-hover:text-[#6366f1] transition-colors text-[18px]">→</span>
            </button>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeUp {
          animation: fadeUp 0.4s ease;
        }
      `}</style>
    </div>
  );
}
