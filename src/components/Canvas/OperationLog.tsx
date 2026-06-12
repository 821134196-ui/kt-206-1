import React, { useRef, useEffect } from 'react';
import { useGraphStore } from '@/store/useGraphStore';
import { CheckCircle, XCircle } from 'lucide-react';

export const OperationLog: React.FC = () => {
  const operations = useGraphStore(s => s.operations);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [operations]);

  return (
    <div className="w-64 bg-[#161B22] border-l border-[#30363D] flex flex-col">
      <div className="p-3 border-b border-[#30363D]">
        <span className="text-xs text-[#8B949E] font-medium">操作日志</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-1">
        {operations.length === 0 && (
          <div className="text-xs text-[#484F58] text-center py-4">暂无操作记录</div>
        )}
        {operations.map(op => (
          <div
            key={op.id}
            className={`px-2 py-1.5 rounded text-xs font-['JetBrains_Mono',monospace] ${op.success ? 'bg-[#0D1117]' : 'bg-[#3D1F1F]'}`}
          >
            <div className="flex items-center gap-1.5">
              {op.success ? <CheckCircle size={10} className="text-[#3FB950]" /> : <XCircle size={10} className="text-[#F78166]" />}
              <span className="text-[#C9D1D9]">{op.command}</span>
            </div>
            <div className={`mt-0.5 ${op.success ? 'text-[#8B949E]' : 'text-[#F78166]'}`}>{op.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
