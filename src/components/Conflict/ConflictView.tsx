import React, { useState } from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';

interface ConflictScenario {
  id: string;
  title: string;
  description: string;
  files: Array<{ name: string; ours: string; theirs: string }>;
  resolution: string;
}

const SCENARIOS: ConflictScenario[] = [
  {
    id: 's1',
    title: '同一行修改冲突',
    description: '两个分支修改了同一文件的同一行，产生直接冲突。',
    files: [{
      name: 'config.json',
      ours: '{\n  "version": "2.0.0",\n  "port": 3000\n}',
      theirs: '{\n  "version": "1.5.0",\n  "port": 8080\n}',
    }],
    resolution: '手动选择保留哪个版本，或合并两者的变更。选择使用 2.0.0 版本号和 8080 端口。',
  },
  {
    id: 's2',
    title: '相邻行修改冲突',
    description: '两个分支修改了同一文件的不同但相邻的行。',
    files: [{
      name: 'styles.css',
      ours: 'color: white;\nfont-size: 16px;\nmargin: 0;',
      theirs: 'color: white;\nfont-size: 14px;\npadding: 8px;',
    }],
    resolution: '两个修改不矛盾，可以同时保留。合并后同时应用 font-size 和 padding 的变更。',
  },
  {
    id: 's3',
    title: '删除与修改冲突',
    description: '一个分支删除了文件，另一个分支修改了同一文件。',
    files: [{
      name: 'legacy-utils.js',
      ours: '// (文件已删除)',
      theirs: 'export function helper() {\n  return "updated";\n}',
    }],
    resolution: '需要决定是否还需要该文件。如果修改有价值，保留修改后的版本；否则确认删除。',
  },
];

export const ConflictView: React.FC = () => {
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [showResolution, setShowResolution] = useState(false);
  const [step, setStep] = useState(0);

  const scenario = SCENARIOS.find(s => s.id === activeScenario);

  const handleSelect = (id: string) => {
    setActiveScenario(id);
    setShowResolution(false);
    setStep(0);
  };

  const handleNextStep = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      setShowResolution(true);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-xl font-bold text-[#F78166] mb-4 flex items-center gap-2">
        <AlertTriangle size={20} /> 合并冲突演示
      </h2>
      {!scenario ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SCENARIOS.map(s => (
            <button
              key={s.id}
              onClick={() => handleSelect(s.id)}
              className="bg-[#161B22] border border-[#30363D] rounded-lg p-4 text-left hover:border-[#F78166] transition-colors"
            >
              <h3 className="text-sm font-bold text-[#C9D1D9] mb-2">{s.title}</h3>
              <p className="text-xs text-[#8B949E]">{s.description}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <button
            onClick={() => { setActiveScenario(null); setShowResolution(false); setStep(0); }}
            className="text-xs text-[#58A6FF] hover:underline"
          >
            ← 返回场景列表
          </button>
          <h3 className="text-lg font-bold text-[#C9D1D9]">{scenario.title}</h3>
          <div className="flex gap-2 mb-4">
            {['检测冲突', '查看差异', '选择解决方式'].map((label, i) => (
              <div
                key={i}
                className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
                  step >= i
                    ? 'bg-[#1F6FEB] text-white'
                    : 'bg-[#21262D] text-[#484F58]'
                }`}
              >
                <span>{i + 1}</span> {label}
              </div>
            ))}
          </div>
          {step >= 0 && (
            <div className="bg-[#161B22] border border-[#F78166]/30 rounded-lg p-4">
              <div className="text-xs text-[#F78166] mb-2 flex items-center gap-1">
                <AlertTriangle size={12} /> 冲突文件
              </div>
              {scenario.files.map((f, i) => (
                <div key={i} className="mb-3">
                  <div className="text-xs text-[#8B949E] mb-1 font-['JetBrains_Mono',monospace]">{f.name}</div>
                </div>
              ))}
            </div>
          )}
          {step >= 1 && (
            <div className="grid grid-cols-2 gap-3">
              {scenario.files.map((f, i) => (
                <React.Fragment key={i}>
                  <div className="bg-[#0D1117] border border-[#3FB950]/30 rounded-lg p-3">
                    <div className="text-xs text-[#3FB950] mb-2">← HEAD (ours)</div>
                    <pre className="text-xs text-[#C9D1D9] font-['JetBrains_Mono',monospace] whitespace-pre-wrap">{f.ours}</pre>
                  </div>
                  <div className="bg-[#0D1117] border border-[#58A6FF]/30 rounded-lg p-3">
                    <div className="text-xs text-[#58A6FF] mb-2">→ incoming (theirs)</div>
                    <pre className="text-xs text-[#C9D1D9] font-['JetBrains_Mono',monospace] whitespace-pre-wrap">{f.theirs}</pre>
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
          {step >= 2 && !showResolution && (
            <div className="flex gap-2">
              <button
                onClick={() => setShowResolution(true)}
                className="px-3 py-1.5 bg-[#3FB950] hover:bg-[#2EA043] text-[#0D1117] rounded text-xs font-bold"
              >
                接受 ours
              </button>
              <button
                onClick={() => setShowResolution(true)}
                className="px-3 py-1.5 bg-[#58A6FF] hover:bg-[#1F6FEB] text-[#0D1117] rounded text-xs font-bold"
              >
                接受 theirs
              </button>
              <button
                onClick={() => setShowResolution(true)}
                className="px-3 py-1.5 bg-[#D2A8FF] hover:bg-[#BC8CFF] text-[#0D1117] rounded text-xs font-bold"
              >
                手动合并
              </button>
            </div>
          )}
          {showResolution && (
            <div className="bg-[#161B22] border border-[#3FB950]/30 rounded-lg p-4">
              <div className="text-xs text-[#3FB950] mb-2">✓ 冲突已解决</div>
              <p className="text-xs text-[#C9D1D9]">{scenario.resolution}</p>
            </div>
          )}
          {!showResolution && step < 2 && (
            <button
              onClick={handleNextStep}
              className="flex items-center gap-1 px-3 py-1.5 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded text-xs font-medium transition-colors"
            >
              下一步 <ChevronRight size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
