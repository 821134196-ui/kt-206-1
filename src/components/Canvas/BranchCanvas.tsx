import React, { useMemo, useRef, useState } from 'react';
import { useGraphStore } from '@/store/useGraphStore';
import { computeLayout } from '@/renderer/LayoutEngine';
import { TopologyRenderer } from '@/renderer/TopologyRenderer';

export const BranchCanvas: React.FC = () => {
  const graph = useGraphStore(s => s.graph);
  const selectedCommitId = useGraphStore(s => s.selectedCommitId);
  const setSelectedCommitId = useGraphStore(s => s.setSelectedCommitId);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const layout = useMemo(() => computeLayout(graph), [graph]);

  return (
    <div ref={containerRef} id="branch-canvas" className="flex-1 overflow-auto bg-[#0D1117] relative">
      <div className="absolute top-3 right-3 flex gap-1 z-10">
        <button
          onClick={() => setZoom(z => Math.min(2, z + 0.1))}
          className="w-7 h-7 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded text-sm flex items-center justify-center transition-colors"
        >
          +
        </button>
        <button
          onClick={() => setZoom(z => Math.max(0.3, z - 0.1))}
          className="w-7 h-7 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded text-sm flex items-center justify-center transition-colors"
        >
          −
        </button>
        <button
          onClick={() => setZoom(1)}
          className="w-7 h-7 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded text-xs flex items-center justify-center transition-colors"
        >
          1:1
        </button>
      </div>
      <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
        <TopologyRenderer
          layout={layout}
          graph={graph}
          selectedCommitId={selectedCommitId}
          onSelectCommit={setSelectedCommitId}
          width={Math.max(layout.width, 800)}
          height={Math.max(layout.height, 400)}
        />
      </div>
      {selectedCommitId && (
        <div className="absolute bottom-4 left-4 bg-[#161B22] border border-[#30363D] rounded-lg p-3 max-w-xs z-10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#8B949E]">提交详情</span>
            <button onClick={() => setSelectedCommitId(null)} className="text-[#484F58] hover:text-[#C9D1D9]">✕</button>
          </div>
          {(() => {
            const commit = graph.commits.get(selectedCommitId);
            if (!commit) return null;
            const branch = graph.branches.get(commit.branchId);
            return (
              <div className="space-y-1 text-xs font-['JetBrains_Mono',monospace]">
                <div className="text-[#58A6FF]">#{commit.hash}</div>
                <div className="text-[#C9D1D9]">{commit.message}</div>
                <div className="text-[#8B949E]">{branch?.name} · {commit.author}</div>
                <div className="text-[#484F58]">{commit.parentIds.length} parent(s)</div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
