import React from 'react';
import { getAllStrategies } from '@/engine';
import { useGraphStore } from '@/store/useGraphStore';
import { GitBranch, ChevronRight, CheckCircle } from 'lucide-react';

export default function TemplatesPage() {
  const strategies = getAllStrategies();
  const { currentStrategyId, loadStrategy } = useGraphStore();

  return (
    <div className="p-6 overflow-y-auto h-screen">
      <h2 className="text-xl font-bold text-[#58A6FF] mb-2 font-['JetBrains_Mono',monospace]">策略模板</h2>
      <p className="text-sm text-[#8B949E] mb-6">选择一种分支策略加载到模拟器中，了解其工作流程和适用场景。</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-4xl">
        {strategies.map(s => (
          <div key={s.id} className={`bg-[#161B22] border rounded-xl p-5 transition-all ${currentStrategyId === s.id ? 'border-[#58A6FF] shadow-lg shadow-[#58A6FF]/10' : 'border-[#30363D] hover:border-[#484F58]'}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#C9D1D9]">{s.name}</h3>
              {currentStrategyId === s.id && <CheckCircle size={16} className="text-[#3FB950]" />}
            </div>
            <p className="text-xs text-[#8B949E] mb-4 leading-relaxed">{s.description}</p>
            <div className="mb-4">
              <div className="text-xs text-[#484F58] mb-2">分支结构</div>
              <div className="flex flex-wrap gap-1.5">
                {s.branches.map(b => (
                  <span key={b.name} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-['JetBrains_Mono',monospace]" style={{ backgroundColor: b.color + '20', color: b.color, border: `1px solid ${b.color}40` }}>
                    <GitBranch size={10} /> {b.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <div className="text-xs text-[#484F58] mb-2">规则</div>
              <ul className="space-y-1">
                {s.rules.map((r, i) => (
                  <li key={i} className="text-xs text-[#8B949E] flex items-start gap-1.5">
                    <span className="text-[#484F58] mt-0.5">•</span> {r}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mb-4">
              <div className="text-xs text-[#484F58] mb-2">支持的操作</div>
              <div className="flex flex-wrap gap-1">
                {s.allowedOperations.map(op => (
                  <span key={op} className="px-2 py-0.5 bg-[#21262D] rounded text-xs text-[#C9D1D9] font-['JetBrains_Mono',monospace]">{op}</span>
                ))}
              </div>
            </div>
            <button
              onClick={() => loadStrategy(s.id)}
              className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                currentStrategyId === s.id ? 'bg-[#1F6FEB] text-white' : 'bg-[#21262D] text-[#C9D1D9] hover:bg-[#30363D]'
              }`}
            >
              {currentStrategyId === s.id ? '已加载' : '加载到模拟器'} <ChevronRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
