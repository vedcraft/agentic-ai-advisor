// SPDX-License-Identifier: Apache-2.0
// Reference architecture tab: diagram, layer picker, gap analysis and bill of materials.
'use client';

import { ArchitectureDiagram } from './ArchitectureDiagram';
import { ArchitectureGapPanel } from './ArchitectureGapPanel';
import { BillOfMaterials } from './BillOfMaterials';
import { GeneratedArchitectureDiagram } from './GeneratedArchitectureDiagram';

export function ArchitectureDetail() {
  return (
    <div className="h-full overflow-y-auto" data-print-area="architecture-full">
      <GeneratedArchitectureDiagram />
      <ArchitectureDiagram />
      <ArchitectureGapPanel />
      <BillOfMaterials />
    </div>
  );
}
