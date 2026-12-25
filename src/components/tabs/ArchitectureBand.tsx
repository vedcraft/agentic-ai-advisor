'use client';

import type { ArchLayer } from '@/types/architecture';
import { Card } from '@/components/ui/card';

interface ArchitectureBandProps {
  layer: ArchLayer;
  selectedOptionIds: string[];
  isFocused: boolean;
  onSelectOption: (optionId: string) => void;
}

export function ArchitectureBand({ layer, selectedOptionIds, isFocused, onSelectOption }: ArchitectureBandProps) {
  return (
    <div
      className={`group relative border-b border-gray-200 transition-colors ${
        isFocused ? 'bg-blue-50/30' : 'hover:bg-gray-50/50'
      }`}
      data-layer-num={layer.num}
    >
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Layer header */}
        <div className="mb-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-gray-400">
              {layer.num}
            </span>
            <h3 className="text-lg font-semibold text-gray-900">
              {layer.name}
            </h3>
          </div>
          <p className="mt-1 text-sm text-gray-600 ml-10">
            {layer.purpose}
          </p>
        </div>

        {/* Option cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 ml-10">
          {layer.options.map((option) => {
            const isSelected = selectedOptionIds.includes(option.id);
            return (
              <Card
                key={option.id}
                className={`relative cursor-pointer transition-all ${
                  isSelected
                    ? 'border-red-600 bg-red-600 text-white shadow-md'
                    : 'border-gray-300 bg-white hover:border-red-400 hover:shadow-sm'
                }`}
                onClick={() => onSelectOption(option.id)}
              >
                <div className="p-4">
                  <div className={`font-semibold text-sm mb-2 ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                    {option.label}
                  </div>
                  <div className={`text-xs leading-relaxed ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
                    {option.description}
                  </div>
                  
                  {/* Maturity level badge */}
                  <div className="mt-3 flex items-center gap-2">
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-white/70' : 'text-gray-500'}`}>
                      Level {option.impliedLevel}
                    </span>
                  </div>

                  {/* Tradeoffs tooltip (CSS hover) */}
                  {option.tradeoffs.length > 0 && (
                    <div className="architecture-tooltip absolute z-10 hidden group-hover:block left-0 top-full mt-1 w-64 bg-gray-900 text-white text-xs rounded-md shadow-lg p-3">
                      <div className="font-semibold mb-1">Tradeoffs:</div>
                      <ul className="space-y-1">
                        {option.tradeoffs.map((tradeoff) => (
                          <li key={tradeoff} className="text-gray-200">• {tradeoff}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
