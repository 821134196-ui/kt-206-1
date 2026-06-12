import React from 'react';
import { BranchCanvas } from '@/components/Canvas/BranchCanvas';
import { Timeline } from '@/components/Canvas/Timeline';
import { OperationLog } from '@/components/Canvas/OperationLog';
import { OperationToolbar } from '@/components/Toolbar/OperationToolbar';
import { StrategySelector } from '@/components/Toolbar/StrategySelector';
import { ConflictResolver } from '@/components/Conflict/ConflictResolver';
import { ExportPanel } from '@/components/Export/ExportPanel';
import { useGraphStore } from '@/store/useGraphStore';

export default function SimulatorPage() {
  const simulatorState = useGraphStore(s => s.simulatorState);
  const hasConflict = simulatorState === 'ConflictDetected' || simulatorState === 'Resolving';

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-[#161B22] border-b border-[#30363D] px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <StrategySelector />
          <div className="h-4 w-px bg-[#30363D]" />
          <OperationToolbar />
        </div>
        <ExportPanel />
      </div>
      {hasConflict && (
        <div className="px-4 py-2">
          <ConflictResolver />
        </div>
      )}
      <div className="flex-1 flex overflow-hidden">
        <BranchCanvas />
        <OperationLog />
      </div>
      <Timeline />
    </div>
  );
}
