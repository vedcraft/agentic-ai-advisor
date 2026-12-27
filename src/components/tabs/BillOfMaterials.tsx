// SPDX-License-Identifier: Apache-2.0
// Printable list of the selected architecture options.
'use client';

import { useArchitectureStore } from '@/store/architecture-store';
import { ARCHITECTURE_LAYERS } from '@/data/architecture-layers';

export function BillOfMaterials() {
  const { selections } = useArchitectureStore();

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const text = generatePlainText();
    navigator.clipboard.writeText(text).then(() => {
      alert('Bill of Materials copied to clipboard!');
    });
  };

  const generatePlainText = () => {
    let text = 'REFERENCE ARCHITECTURE - BILL OF MATERIALS\n\n';
    
    selections.forEach((selection) => {
      const layer = ARCHITECTURE_LAYERS.find((l) => l.num === selection.layerNum);
      const option = layer?.options.find((o) => o.id === selection.optionId);
      
      if (layer && option) {
        text += `${layer.num}. ${layer.name}\n`;
        text += `   Selected: ${option.label}\n`;
        text += `   Description: ${option.description}\n`;
        text += `   Maturity Level: ${option.impliedLevel}\n`;
        text += `   Tradeoffs: ${option.tradeoffs.join(', ')}\n\n`;
      }
    });
    
    return text;
  };

  if (selections.length === 0) {
    return (
      <div className="bg-[var(--color-card)] border-t border-[var(--color-border)] p-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">
            Bill of Materials
          </h3>
          <p className="text-[var(--color-text-secondary)]">
            Make selections above to generate your architecture Bill of Materials.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-card)] border-t border-[var(--color-border)] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-[var(--color-text-primary)]">
            Bill of Materials
          </h3>
          <div className="flex gap-3">
            <button
              onClick={handleCopy}
              className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] bg-[var(--color-card)] border border-[var(--color-border)] rounded-md hover:bg-[var(--color-surface-alt)]"
            >
              Copy to Clipboard
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-sm font-medium text-white bg-[var(--color-primary)] rounded-md hover:opacity-90"
            >
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[var(--color-border)] border border-[var(--color-border)]">
            <thead className="bg-[var(--color-surface)]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Layer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Selected Option
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Tradeoffs
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Maturity Impact
                </th>
              </tr>
            </thead>
            <tbody className="bg-[var(--color-card)] divide-y divide-[var(--color-border)]">
              {selections.map((selection) => {
                const layer = ARCHITECTURE_LAYERS.find((l) => l.num === selection.layerNum);
                const option = layer?.options.find((o) => o.id === selection.optionId);

                if (!layer || !option) return null;

                return (
                  <tr key={`${selection.layerNum}-${selection.optionId}`} className="hover:bg-[var(--color-surface-alt)]">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-xs font-mono text-[var(--color-text-secondary)] mr-2">{layer.num}</div>
                        <div>
                          <div className="text-sm font-medium text-[var(--color-text-primary)]">{layer.name}</div>
                          <div className="text-xs text-[var(--color-text-secondary)]">{layer.purpose}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-[var(--color-text-primary)]">{option.label}</div>
                      <div className="text-xs text-[var(--color-text-secondary)] mt-1">{option.description}</div>
                    </td>
                    <td className="px-6 py-4">
                      <ul className="text-xs text-[var(--color-text-secondary)] space-y-1">
                        {option.tradeoffs.map((tradeoff) => (
                          <li key={tradeoff}>• {tradeoff}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[var(--color-text-primary)]">
                        Requires Level {option.impliedLevel}
                      </div>
                      <div className="text-xs text-[var(--color-text-secondary)] mt-1">
                        {layer.maturityRefs.length} capability {layer.maturityRefs.length === 1 ? 'layer' : 'layers'}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
