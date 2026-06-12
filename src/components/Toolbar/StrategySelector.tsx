import React from 'react';
import { useGraphStore } from '@/store/useGraphStore';
import { getAllStrategies } from '@/engine';

export const StrategySelector: React.FC = () => {
  const { currentStrategyId, loadStrategy, resetGraph } = useGraphStore();
  const strategies = getAllStrategies();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#8B949E]">策略:</span>
      <div className="flex gap-1">
        <button
          onClick={resetGraph}
          className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
            !currentStrategyId
              ? 'bg-[#1F6FEB] text-white'
              : 'bg-[#21262D] text-[#8B949E] hover:text-[#C9D1D9]'
          }`}
        >
          自由模式
        </button>
        {strategies.map(s => (
          <button
            key={s.id}
            onClick={() => loadStrategy(s.id)}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              currentStrategyId === s.id
                ? 'bg-[#1F6FEB] text-white'
                : 'bg-[#21262D] text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
};
