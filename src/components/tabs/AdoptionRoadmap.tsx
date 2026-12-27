// SPDX-License-Identifier: Apache-2.0
// Phased adoption roadmap shown in the executive summary.
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const PHASES = [
  {
    phase: '0. Excite',
    tag: 'Getting ready to deploy',
    tier: null,
    text: 'Identify stakeholders, define scope & rollout strategy for minimum viable agent deployment.',
  },
  {
    phase: '1. Activate',
    tag: 'Users have access',
    tier: 'Basic capabilities',
    text: 'AI agents with fundamental capabilities that are easy to engage and address basic workflows. Build user trust and adoption.',
  },
  {
    phase: '2. Expand',
    tag: 'Building AI fluency',
    tier: 'Advanced capabilities',
    text: 'AI agents connected to one or many systems, enhancing capabilities and workflow impact. Drive sustained engagement and deploy new capabilities.',
  },
  {
    phase: '3. Transform',
    tag: 'Reimagining workflows',
    tier: 'Full agentic workflows',
    text: 'Workflows fully managed by one or more AI agents that can handle complex tasks and pull data from multiple sources. Champion continuous innovation and promote success.',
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
