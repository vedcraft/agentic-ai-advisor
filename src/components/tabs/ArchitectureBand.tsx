// SPDX-License-Identifier: Apache-2.0
// One architecture layer and its option cards.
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
      className={`group relative border-b border-[var(--color-border)] transition-colors ${
        isFocused ? 'bg-[var(--color-primary-bg)]' : 'hover:bg-[var(--color-surface-alt)]'
      }`}
      data-layer-num={layer.num}
    >
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Layer header */}
        <div className="mb-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-[var(--color-text-secondary)]">
              {layer.num}
            </span>
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">
              {layer.name}
            </h3>
          </div>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)] ml-10">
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
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-md'
                    : 'border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)] hover:shadow-sm'
                }`}
                onClick={() => onSelectOption(option.id)}
              >
                <div className="p-4">
                  <div className={`font-semibold text-sm mb-2 ${isSelected ? 'text-[var(--color-primary-foreground)]' : 'text-[var(--color-text-primary)]'}`}>
                    {option.label}
                  </div>
                  <div className={`text-xs leading-relaxed ${isSelected ? 'text-[var(--color-primary-foreground)]' : 'text-[var(--color-text-secondary)]'}`}>
                    {option.description}
                  </div>
                  
                  {/* Maturity level badge */}
                  <div className="mt-3 flex items-center gap-2">
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-[var(--color-primary-foreground)]' : 'text-[var(--color-text-secondary)]'}`}>
                      Level {option.impliedLevel}
                    </span>
                  </div>

                  {/* Tradeoffs tooltip (CSS hover) */}
                  {option.tradeoffs.length > 0 && (
                    <div className="architecture-tooltip absolute z-10 hidden group-hover:block left-0 top-full mt-1 w-64 bg-[var(--color-text-primary)] text-[var(--color-background)] text-xs rounded-md shadow-lg p-3">
                      <div className="font-semibold mb-1">Tradeoffs:</div>
                      <ul className="space-y-1">
                        {option.tradeoffs.map((tradeoff) => (
                          <li key={tradeoff} className="text-[var(--color-background)]">• {tradeoff}</li>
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
