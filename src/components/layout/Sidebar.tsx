// SPDX-License-Identifier: Apache-2.0
// Item list beside a tab; its contents depend on the active tab.
'use client';

import { useAdvisorStore } from '@/store/advisor-store';
import { LAYERS, LEVEL_LABELS, ADRS } from '@/data';
import { isOwn, selectedOptions } from '@/services/calculations';
import { calculateUseCaseMetrics, formatCurrency } from '@/services/calculations';
import { ARCHITECTURE_LAYERS } from '@/data/architecture-layers';
import { useArchitectureStore } from '@/store/architecture-store';

interface SidebarItem {
  num: string;
  name: string;
  sub: string;
  badge: string;
  dotColor?: string;
  showPlan?: boolean;
  inPlan?: boolean;
}

export function Sidebar() {
  const { activeTab, selectedItemIndex, setSelectedItem, assumptions, planIncluded, togglePlanItem, maturityLevels, stackChoices, extraFrameworks, adrChoices, currency, useCases, maturityChecks } = useAdvisorStore();
  const architectureSelections = useArchitectureStore((state) => state.selections);
  const selectedLayerNum = useArchitectureStore((state) => state.selectedLayerNum);
  const setSelectedLayer = useArchitectureStore((state) => state.setSelectedLayer);

  let items: SidebarItem[] = [];
  let listLabel = '';

  if (activeTab === 'case') {
    listLabel = 'Build your portfolio';
    items = useCases.map((uc, i) => {
      const metrics = calculateUseCaseMetrics(uc, assumptions);
      return {
        num: String(i + 1).padStart(2, '0'),
        name: uc.title,
        sub: `${uc.dept} · ${uc.valueArea} · assumes ${uc.headline}`,
        badge: formatCurrency(metrics.annualBenefit, currency),
        showPlan: true,
        inPlan: planIncluded[i],
      };
    });
  } else if (activeTab === 'assess') {
    listLabel = `${LAYERS.filter((l) => maturityChecks[l.num]).length} of ${LAYERS.length} checklists answered`;
    items = LAYERS.map((l, i) => {
      const lvl = maturityLevels[i];
      return {
        num: l.num,
        name: l.name,
        sub: l.sub,
        badge: `${maturityChecks[l.num] ? '✓ ' : ''}${LEVEL_LABELS[lvl]}`,
        dotColor: lvl >= 3 ? 'bg-[var(--color-success)]' : lvl === 2 ? 'bg-[var(--color-warning)]' : 'bg-[var(--color-primary)]',
      };
    });
  } else if (activeTab === 'stack') {
    listLabel = 'Choose per layer';
    items = LAYERS.map((l, i) => {
      const picks = selectedOptions(LAYERS, i, stackChoices, extraFrameworks);
      const opt = picks[0];
      const dotColor = isOwn(opt) ? 'bg-[var(--color-text-muted)]' : opt.status === 'GA' ? 'bg-[var(--color-success)]' : opt.status === 'Preview' ? 'bg-[var(--color-warning)]' : 'bg-[var(--color-primary)]';
      return {
        num: l.num,
        name: l.name,
        sub: l.sub,
        badge: picks.length > 1 ? `${opt.vendor} +${picks.length - 1}` : opt.vendor,
        dotColor,
      };
    });
  } else if (activeTab === 'adr') {
    listLabel = `${ADRS.length} design decisions`;
    items = ADRS.map((adr, i) => {
      const chosenOpt = adr.options[adrChoices[i]];
      const dotColor = adr.impact === 'High' ? 'bg-[var(--color-primary)]' : adr.impact === 'Medium' ? 'bg-[var(--color-warning)]' : 'bg-[var(--color-success)]';
      return {
        num: adr.num,
        name: adr.title,
        sub: adr.domain + ' · ' + (chosenOpt?.name ?? 'Not set'),
        badge: adr.impact,
        dotColor,
      };
    });
  } else if (activeTab === 'architecture') {
    listLabel = `${ARCHITECTURE_LAYERS.length} architecture layers`;
    items = ARCHITECTURE_LAYERS.map((layer) => {
      const count = architectureSelections.filter((selection) => selection.layerNum === layer.num).length;
      return {
        num: layer.num,
        name: layer.name,
        sub: layer.purpose,
        badge: count ? `${count} selected` : 'Not selected',
        dotColor: count ? 'bg-[var(--color-success)]' : 'bg-[var(--color-text-muted)]',
      };
    });
  }

  return (
    <aside className="flex-none w-full md:w-[340px] max-h-[40vh] md:max-h-none border-b md:border-b-0 md:border-r border-[var(--color-border)] overflow-y-auto bg-[var(--color-card)]">
      <div className="px-[18px] pt-3.5 pb-2 font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-muted)]">
        {listLabel}
      </div>
      {items.map((item, i) => {
        const isActive = activeTab === 'architecture' ? selectedLayerNum === item.num : i === selectedItemIndex;
        return (
          <div key={i} className="flex items-stretch shadow-[inset_0_-1px_0_var(--color-border-light)]">
            <button
              onClick={() => { if (activeTab === 'architecture') setSelectedLayer(item.num); else setSelectedItem(i); document.getElementById('layer-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
              aria-current={isActive ? 'true' : undefined}
              className={`flex-1 min-w-0 text-left flex items-center gap-[11px] py-3 px-2 pl-3 border-0 cursor-pointer transition-colors ${isActive ? 'bg-[var(--color-primary-bg)]' : 'bg-transparent hover:bg-[var(--color-surface-alt)]'}`}
            >
              <div className="flex items-center gap-[11px] w-full">
                <span className={`flex-none w-[22px] font-[family-name:var(--font-mono)] text-[10px] font-bold ${isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}>
                  {item.num}
                </span>
                <span className="flex-1 min-w-0">
                  <span className={`block font-[family-name:var(--font-heading)] font-semibold text-[13px] leading-tight ${isActive ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-primary)]'}`}>
                    {item.name}
                  </span>
                  <span className={`block text-[10.5px] leading-tight mt-0.5 ${isActive ? 'text-[var(--color-text-dim)]' : 'text-[var(--color-text-muted)]'}`}>
                    {item.sub}
                  </span>
                </span>
                <span className="flex-none flex items-center gap-[5px]">
                  {item.dotColor && (
                    <span className={`w-[7px] h-[7px] rounded-full ${item.dotColor}`} />
                  )}
                  <span className={`font-[family-name:var(--font-mono)] text-[9.5px] font-bold ${isActive ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'}`}>
                    {item.badge}
                  </span>
                </span>
              </div>
            </button>

            {item.showPlan && (
              <button
                onClick={() => togglePlanItem(i)}
                title="Include in plan"
                className="flex-none border-0 bg-transparent cursor-pointer px-3.5 flex items-center hover:bg-[var(--color-surface-alt)] transition-colors"
              >
                {item.inPlan ? (
                  <span className="w-[18px] h-[18px] rounded-md border-[1.5px] border-[var(--color-primary)] bg-[var(--color-primary)] text-white flex items-center justify-center text-[11px] leading-none">
                    ✓
                  </span>
                ) : (
                  <span className="w-[18px] h-[18px] rounded-md border-[1.5px] border-[var(--color-text-muted)] bg-transparent" />
                )}
              </button>
            )}
          </div>
        );
      })}
    </aside>
  );
}
