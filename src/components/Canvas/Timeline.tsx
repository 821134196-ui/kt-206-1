import React from 'react';
import { useGraphStore } from '@/store/useGraphStore';
import { getAllCommitsSorted } from '@/engine/model/GitGraph';

export const Timeline: React.FC = () => {
  const graph = useGraphStore(s => s.graph);
  const selectedCommitId = useGraphStore(s => s.selectedCommitId);
  const setSelectedCommitId = useGraphStore(s => s.setSelectedCommitId);
  const commits = getAllCommitsSorted(graph);

  return (
    <div className="bg-[#161B22] border-t border-[#30363D] p-3 max-h-48 overflow-y-auto">
      <div className="text-xs text-[#8B949E] mb-2 font-medium">提交历史 ({commits.length})</div>
      <div className="flex gap-1 overflow-x-auto pb-2">
        {commits.map(c => {
          const branch = graph.branches.get(c.branchId);
          const isSelected = c.id === selectedCommitId;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCommitId(c.id)}
              className={`flex-shrink-0 px-2 py-1.5 rounded text-xs font-['JetBrains_Mono',monospace] transition-colors ${
                isSelected
                  ? 'bg-[#1F6FEB] text-white'
                  : 'bg-[#21262D] text-[#8B949E] hover:bg-[#30363D] hover:text-[#C9D1D9]'
              }`}
            >
              <span style={{ color: branch?.color || '#8B949E' }}>●</span> {c.hash.slice(0, 5)} {c.message.slice(0, 16)}{c.message.length > 16 ? '...' : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
};
