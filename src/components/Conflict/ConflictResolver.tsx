import React from 'react';
import { useGraphStore } from '@/store/useGraphStore';
import { CheckCircle, XCircle } from 'lucide-react';

export const ConflictResolver: React.FC = () => {
  const conflict = useGraphStore(s => s.conflict);
  const doResolveConflict = useGraphStore(s => s.doResolveConflict);
  const doAbortConflict = useGraphStore(s => s.doAbortConflict);

  if (!conflict) return null;

  return (
    <div className="bg-[#3D1F1F] border border-[#F78166]/50 rounded-lg p-4">
      <div className="flex items-center gap-2 text-[#F78166] mb-3">
        <span className="text-lg">⚠️</span>
        <span className="font-bold text-sm">合并冲突</span>
      </div>
      <div className="text-xs text-[#C9D1D9] mb-2 font-['JetBrains_Mono',monospace]">
        <div>
          源分支: <span className="text-[#D2A8FF]">{conflict.sourceBranch}</span> → 目标分支: <span className="text-[#3FB950]">{conflict.targetBranch}</span>
        </div>
        <div className="mt-1 text-[#8B949E]">冲突文件: {conflict.conflictingFiles.join(', ')}</div>
      </div>
      <div className="bg-[#0D1117] rounded p-2 mb-3 font-['JetBrains_Mono',monospace] text-xs">
        <div className="text-[#F78166]">{'<<<<<<< HEAD'}</div>
        <div className="text-[#3FB950] pl-2">// current changes</div>
        <div className="text-[#F78166]">{'========'}</div>
        <div className="text-[#58A6FF] pl-2">// incoming changes</div>
        <div className="text-[#F78166]">{'>>>>>>> feature'}</div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={doResolveConflict}
          className="flex items-center gap-1 px-3 py-1.5 bg-[#3FB950] hover:bg-[#2EA043] text-[#0D1117] rounded text-xs font-bold transition-colors"
        >
          <CheckCircle size={12} /> 解决冲突
        </button>
        <button
          onClick={doAbortConflict}
          className="flex items-center gap-1 px-3 py-1.5 bg-[#F78166] hover:bg-[#DA3633] text-white rounded text-xs font-bold transition-colors"
        >
          <XCircle size={12} /> 中止合并
        </button>
      </div>
    </div>
  );
};
