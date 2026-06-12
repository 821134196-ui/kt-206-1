import React from 'react';
import { NavLink } from 'react-router-dom';
import { GitBranch, BookOpen, AlertTriangle, HelpCircle, GitCommit, Tag } from 'lucide-react';
import { useGraphStore } from '@/store/useGraphStore';
import { getActiveBranch, getAllCommitsSorted } from '@/engine/model/GitGraph';

const links = [
  { to: '/', label: '模拟器', icon: GitBranch },
  { to: '/templates', label: '策略模板', icon: BookOpen },
  { to: '/conflict', label: '冲突演示', icon: AlertTriangle },
  { to: '/quiz', label: '测验', icon: HelpCircle },
];

export const Sidebar: React.FC = () => {
  const graph = useGraphStore((s) => s.graph);
  const active = getActiveBranch(graph);
  const doCheckout = useGraphStore((s) => s.doCheckout);
  const allCommits = getAllCommitsSorted(graph);

  const branches = Array.from(graph.branches.values());
  const tags = Array.from(graph.tags.values());

  const getBranchStats = (branchId: string) => {
    const count = allCommits.filter((c) => c.branchId === branchId).length;
    return count;
  };

  return (
    <aside className="w-60 min-h-screen bg-[#161B22] border-r border-[#30363D] flex flex-col">
      <div className="p-4 border-b border-[#30363D]">
        <h1 className="text-lg font-bold text-[#58A6FF] font-['JetBrains_Mono',monospace] flex items-center gap-2">
          <GitBranch size={18} />
          Git Viz
        </h1>
        <p className="text-xs text-[#8B949E] mt-1">分支策略模拟器</p>
      </div>

      <nav className="py-2 border-b border-[#30363D]">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-[#1F6FEB]/20 text-[#58A6FF] border-r-2 border-[#58A6FF]'
                  : 'text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#21262D]'
              }`
            }
          >
            <link.icon size={16} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#8B949E] font-semibold uppercase tracking-wider">
              分支
            </span>
            <span className="text-xs text-[#484F58]">{branches.length}</span>
          </div>
          <div className="space-y-0.5">
            {branches.map((b) => {
              const isActive = b.id === graph.HEAD;
              const commitCount = getBranchStats(b.id);
              const hasCommitsAhead = b.targetCommitId !== active?.targetCommitId || isActive;
              return (
                <button
                  key={b.id}
                  onClick={() => !isActive && doCheckout(b.name)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition-all group ${
                    isActive
                      ? 'bg-[#21262D] border border-[#30363D]'
                      : 'hover:bg-[#21262D] border border-transparent'
                  }`}
                  title={isActive ? '当前分支' : `切换到 ${b.name}`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: b.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-xs font-['JetBrains_Mono',monospace] truncate ${
                          isActive ? 'text-[#C9D1D9] font-semibold' : 'text-[#8B949E] group-hover:text-[#C9D1D9]'
                        }`}
                      >
                        {b.name}
                      </span>
                      {isActive && (
                        <span className="flex-shrink-0 text-[8px] px-1 py-0.5 rounded bg-[#58A6FF]/20 text-[#58A6FF] font-bold">
                          HEAD
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[#484F58] flex items-center gap-1 mt-0.5">
                      <GitCommit size={8} /> {commitCount} commits
                      {hasCommitsAhead && !isActive && (
                        <span className="text-[#F78166]">● ahead</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
            {branches.length === 0 && (
              <div className="text-xs text-[#484F58] px-2 py-2 italic">暂无分支</div>
            )}
          </div>
        </div>

        {tags.length > 0 && (
          <div className="px-4 pt-3 pb-2 border-t border-[#30363D]/50 mt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#8B949E] font-semibold uppercase tracking-wider flex items-center gap-1">
                <Tag size={10} /> 标签
              </span>
              <span className="text-xs text-[#484F58]">{tags.length}</span>
            </div>
            <div className="space-y-0.5">
              {tags.map((t) => {
                const commit = graph.commits.get(t.targetCommitId);
                return (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 px-2 py-1 rounded hover:bg-[#21262D]"
                    title={commit?.message}
                  >
                    <span className="text-[#E3B341] flex-shrink-0">🏷</span>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-['JetBrains_Mono',monospace] text-[#E3B341] truncate block">
                        {t.name}
                      </span>
                      <span className="text-[10px] text-[#484F58] block">
                        {commit?.hash.slice(0, 6) || 'unknown'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-[#30363D]">
        <div className="text-xs text-[#484F58] mb-2 font-semibold uppercase tracking-wider">
          当前状态
        </div>
        <div className="bg-[#0D1117] rounded-lg p-3 border border-[#30363D]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-[#484F58]">当前分支</span>
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: active?.color || '#8B949E' }}
            />
          </div>
          <div className="text-sm text-[#C9D1D9] font-['JetBrains_Mono',monospace] mb-2 truncate">
            {active?.name || 'none'}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#30363D]">
            <div>
              <div className="text-[10px] text-[#484F58]">提交数</div>
              <div className="text-xs font-bold text-[#3FB950]">{allCommits.length}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#484F58]">标签数</div>
              <div className="text-xs font-bold text-[#E3B341]">{tags.length}</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
