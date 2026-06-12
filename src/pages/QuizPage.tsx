import React from 'react';
import { QuizCard } from '@/components/Quiz/QuizCard';
import { useQuizStore } from '@/store/useQuizStore';
import { HelpCircle, RotateCcw } from 'lucide-react';

export default function QuizPage() {
  const { resetQuiz, getScore, questions, isComplete } = useQuizStore();

  return (
    <div className="p-6 h-screen overflow-y-auto">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#D2A8FF] flex items-center gap-2 font-['JetBrains_Mono',monospace]">
            <HelpCircle size={20} /> Git 知识测验
          </h2>
          <button onClick={resetQuiz} className="flex items-center gap-1 px-3 py-1.5 bg-[#21262D] hover:bg-[#30363D] text-[#8B949E] rounded text-xs font-medium transition-colors">
            <RotateCcw size={12} /> 重新开始
          </button>
        </div>
        {isComplete() && (
          <div className="bg-[#161B22] border border-[#E3B341]/30 rounded-xl p-6 mb-6 text-center">
            <div className="text-3xl mb-2">🏆</div>
            <div className="text-lg font-bold text-[#E3B341] mb-1">测验完成！</div>
            <div className="text-sm text-[#C9D1D9]">你的得分: <span className="text-[#3FB950] font-bold">{getScore()}</span> / {questions.length}</div>
            <button onClick={resetQuiz} className="mt-4 px-4 py-2 bg-[#1F6FEB] hover:bg-[#388BFD] text-white rounded-lg text-sm font-bold transition-colors">再来一次</button>
          </div>
        )}
        <QuizCard />
      </div>
    </div>
  );
}
