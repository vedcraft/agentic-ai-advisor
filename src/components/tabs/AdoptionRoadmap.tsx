// SPDX-License-Identifier: Apache-2.0
// Phased adoption roadmap shown in the executive summary.
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const PHASES = [
  {
    phase: '0. Prepare',
    tag: 'No production agents',
    tier: null,
    text: 'Name owners, agree scope and constraints, and close identity, gateway and logging gaps for one pilot.',
  },
  {
    phase: '1. Pilot',
    tag: 'Limited users',
    tier: 'Single-task agents',
    text: 'Run read-only or human-approved agents on one workflow. Record quality, cost and incidents against a baseline.',
  },
  {
    phase: '2. Integrate',
    tag: 'Several teams',
    tier: 'Agents connected to systems of record',
    text: 'Move agents to the shared gateway, tool registry and tracing. Grant write access per tool, with approval for high-risk actions.',
  },
  {
    phase: '3. Operate',
    tag: 'Enterprise service',
    tier: 'Multi-step workflows',
    text: 'Run agents under service levels, cost budgets and evaluation gates. Review access on a schedule and retire unused agents.',
  },
];

function phaseIndexForReadiness(pct: number): number {
  if (pct >= 75) return 3;
  if (pct >= 50) return 2;
  if (pct >= 25) return 1;
  return 0;
}

export function AdoptionRoadmap({ readinessPct }: { readinessPct: number }) {
  const currentIndex = phaseIndexForReadiness(readinessPct);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {PHASES.map((p, i) => {
        const isCurrent = i === currentIndex;
        return (
          <Card
            key={p.phase}
            className={isCurrent ? 'border-primary bg-primary-bg' : 'bg-muted'}
          >
            <CardHeader>
              <CardTitle className={isCurrent ? 'text-primary' : 'text-foreground'}>{p.phase}</CardTitle>
              {isCurrent && (
                <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-primary-foreground bg-primary rounded-full px-2 py-[2px] flex-none">
                  You are here
                </span>
              )}
            </CardHeader>
            <CardContent>
              <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-muted-foreground">
                {p.tag}
              </div>
              {p.tier && <div className="text-[9.5px] text-muted-foreground mt-0.5">{p.tier}</div>}
              <CardDescription className="mt-2.5">{p.text}</CardDescription>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
