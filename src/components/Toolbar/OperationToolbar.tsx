import React, { useState } from 'react';
import { GitCommit, GitBranch, GitMerge, RotateCcw, Tag, Zap } from 'lucide-react';
import { useGraphStore } from '@/store/useGraphStore';
import { BranchType } from '@/engine/model/types';

type OpMode = 'commit' | 'branch' | 'merge' | 'rebase' | 'cherry-pick' | 'tag';

const OP_CONFIG: Array<{ mode: OpMode; label: string; color: string; icon: React.ElementType }> = [
  { mode: 'commit', label: 'Commit', color: '#3FB950', icon: GitCommit },
  { mode: 'branch', label: 'Branch', color: '#58A6FF', icon: GitBranch },
  { mode: 'merge', label: 'Merge', color: '#D2A8FF', icon: GitMerge },
  { mode: 'rebase', label: 'Rebase', color: '#79C0FF', icon: RotateCcw },
  { mode: 'cherry-pick', label: 'Cherry-Pick', color: '#F78166', icon: Zap },
  { mode: 'tag', label: 'Tag', color: '#E3B341', icon: Tag },
];

export const OperationToolbar: React.FC = () => {
  const [activeMode, setActiveMode] = useState<OpMode | null>(null);
  const {
    commitMessage, setCommitMessage, doCommit,
    branchName, setBranchName, branchType, setBranchType, doBranch,
    mergeSource, setMergeSource, doMerge,
    doRebase,
    cherryPickHash, setCherryPickHash, doCherryPick,
    tagName, setTagName, doTag,
    graph,
    simulatorState, doResolveConflict, doAbortConflict,
  } = useGraphStore();

  const hasConflict = simulatorState === 'ConflictDetected' || simulatorState === 'Resolving';
  const branches = Array.from(graph.branches.values());

  const handleExecute = () => {
    switch (activeMode) {
      case 'commit': doCommit(); break;
      case 'branch': doBranch(); break;
      case 'merge': doMerge(); break;
      case 'cherry-pick': doCherryPick(); break;
      case 'tag': doTag(); break;
    }
    setActiveMode(null);
  };

  if (hasConflict) {
    return (
      <div className="bg-[#161B22] border border-[#F78166]/50 rounded-lg p-4">
        <div className="flex items-center gap-2 text-[#F78166] mb-3">
          <span className="text-lg">⚠️</span>
          <span className="font-bold">合并冲突</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={doResolveConflict}
            className="px-4 py-2 bg-[#3FB950] hover:bg-[#2EA043] text-[#0D1117] rounded-md text-sm font-bold transition-colors"
          >
            解决冲突
          </button>
          <button
            onClick={doAbortConflict}
            className="px-4 py-2 bg-[#F78166] hover:bg-[#DA3633] text-white rounded-md text-sm font-bold transition-colors"
          >
            中止合并
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {OP_CONFIG.map(op => (
          <button
            key={op.mode}
            onClick={() => setActiveMode(activeMode === op.mode ? null : op.mode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              activeMode === op.mode
                ? 'text-[#0D1117] shadow-lg scale-105'
                : 'bg-transparent border border-[#30363D] text-[#8B949E] hover:border-[#58A6FF] hover:text-[#58A6FF]'
            }`}
            style={activeMode === op.mode ? { backgroundColor: op.color } : {}}
          >
            <op.icon size={14} />
            {op.label}
          </button>
        ))}
      </div>
      {activeMode && (
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-3 space-y-2">
          {activeMode === 'commit' && (
            <>
              <input
                value={commitMessage}
                onChange={e => setCommitMessage(e.target.value)}
                placeholder="提交信息..."
                className="w-full px-3 py-2 bg-[#0D1117] border border-[#30363D] rounded text-sm text-[#C9D1D9] placeholder-[#484F58] focus:outline-none focus:border-[#58A6FF] font-['JetBrains_Mono',monospace]"
                onKeyDown={e => e.key === 'Enter' && handleExecute()}
              />
              <button
                onClick={handleExecute}
                className="px-4 py-1.5 bg-[#3FB950] hover:bg-[#2EA043] text-[#0D1117] rounded text-sm font-bold transition-colors"
              >
                提交
              </button>
            </>
          )}
          {activeMode === 'branch' && (
            <>
              <div className="flex gap-2">
                <input
                  value={branchName}
                  onChange={e => setBranchName(e.target.value)}
                  placeholder="分支名称..."
                  className="flex-1 px-3 py-2 bg-[#0D1117] border border-[#30363D] rounded text-sm text-[#C9D1D9] placeholder-[#484F58] focus:outline-none focus:border-[#58A6FF] font-['JetBrains_Mono',monospace]"
                />
                <select
                  value={branchType}
                  onChange={e => setBranchType(e.target.value as BranchType)}
                  className="px-3 py-2 bg-[#0D1117] border border-[#30363D] rounded text-sm text-[#C9D1D9] focus:outline-none focus:border-[#58A6FF]"
                >
                  <option value="feature">feature</option>
                  <option value="release">release</option>
                  <option value="hotfix">hotfix</option>
                  <option value="develop">develop</option>
                  <option value="other">other</option>
                </select>
              </div>
              <button
                onClick={handleExecute}
                className="px-4 py-1.5 bg-[#58A6FF] hover:bg-[#1F6FEB] text-[#0D1117] rounded text-sm font-bold transition-colors"
              >
                创建分支
              </button>
            </>
          )}
          {activeMode === 'merge' && (
            <>
              <select
                value={mergeSource}
                onChange={e => setMergeSource(e.target.value)}
                className="w-full px-3 py-2 bg-[#0D1117] border border-[#30363D] rounded text-sm text-[#C9D1D9] focus:outline-none focus:border-[#58A6FF]"
              >
                <option value="">选择要合并的分支...</option>
                {branches.filter(b => !b.isActive).map(b => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
              <button
                onClick={handleExecute}
                disabled={!mergeSource}
                className="px-4 py-1.5 bg-[#D2A8FF] hover:bg-[#BC8CFF] text-[#0D1117] rounded text-sm font-bold transition-colors disabled:opacity-40"
              >
                合并
              </button>
            </>
          )}
          {activeMode === 'rebase' && (
            <select
              onChange={e => {
                if (e.target.value) {
                  doRebase(e.target.value);
                  setActiveMode(null);
                }
              }}
              className="w-full px-3 py-2 bg-[#0D1117] border border-[#30363D] rounded text-sm text-[#C9D1D9] focus:outline-none focus:border-[#58A6FF]"
              defaultValue=""
            >
              <option value="">选择 rebase 到的分支...</option>
              {branches.map(b => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          )}
          {activeMode === 'cherry-pick' && (
            <>
              <input
                value={cherryPickHash}
                onChange={e => setCherryPickHash(e.target.value)}
                placeholder="输入 commit hash..."
                className="w-full px-3 py-2 bg-[#0D1117] border border-[#30363D] rounded text-sm text-[#C9D1D9] placeholder-[#484F58] focus:outline-none focus:border-[#58A6FF] font-['JetBrains_Mono',monospace]"
                onKeyDown={e => e.key === 'Enter' && handleExecute()}
              />
              <button
                onClick={handleExecute}
                disabled={!cherryPickHash}
                className="px-4 py-1.5 bg-[#F78166] hover:bg-[#DA3633] text-white rounded text-sm font-bold transition-colors disabled:opacity-40"
              >
                Cherry-Pick
              </button>
            </>
          )}
          {activeMode === 'tag' && (
            <>
              <input
                value={tagName}
                onChange={e => setTagName(e.target.value)}
                placeholder="标签名称 (如 v1.0.0)..."
                className="w-full px-3 py-2 bg-[#0D1117] border border-[#30363D] rounded text-sm text-[#C9D1D9] placeholder-[#484F58] focus:outline-none focus:border-[#58A6FF] font-['JetBrains_Mono',monospace]"
                onKeyDown={e => e.key === 'Enter' && handleExecute()}
              />
              <button
                onClick={handleExecute}
                className="px-4 py-1.5 bg-[#E3B341] hover:bg-[#D29922] text-[#0D1117] rounded text-sm font-bold transition-colors"
              >
                打标签
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
