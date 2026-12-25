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
      <div className="bg-white border-t border-gray-200 p-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Bill of Materials
          </h3>
          <p className="text-gray-600">
            Make selections above to generate your architecture Bill of Materials.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-t border-gray-200 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            Bill of Materials
          </h3>
          <div className="flex gap-3">
            <button
              onClick={handleCopy}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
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
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Layer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Selected Option
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tradeoffs
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Maturity Impact
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {selections.map((selection) => {
                const layer = ARCHITECTURE_LAYERS.find((l) => l.num === selection.layerNum);
                const option = layer?.options.find((o) => o.id === selection.optionId);

                if (!layer || !option) return null;

                return (
                  <tr key={`${selection.layerNum}-${selection.optionId}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-xs font-mono text-gray-500 mr-2">{layer.num}</div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{layer.name}</div>
                          <div className="text-xs text-gray-500">{layer.purpose}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{option.label}</div>
                      <div className="text-xs text-gray-500 mt-1">{option.description}</div>
                    </td>
                    <td className="px-6 py-4">
                      <ul className="text-xs text-gray-600 space-y-1">
                        {option.tradeoffs.map((tradeoff) => (
                          <li key={tradeoff}>• {tradeoff}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        Requires Level {option.impliedLevel}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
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
