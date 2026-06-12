import React from 'react';
import { useQuizStore } from '@/store/useQuizStore';
import { CheckCircle, XCircle, ChevronRight } from 'lucide-react';

export const QuizFeedback: React.FC = () => {
  const { getCurrentQuestion, selectedAnswer, showFeedback, nextQuestion, getScore, isComplete, questions } = useQuizStore();
  const question = getCurrentQuestion();

  if (!question || !showFeedback) return null;

  const isCorrect = selectedAnswer === question.correctIndex;
  const score = getScore();
  const complete = isComplete();

  return (
    <div className="space-y-3">
      <div className={`flex items-center gap-2 text-sm font-bold ${isCorrect ? 'text-[#3FB950]' : 'text-[#F78166]'}`}>
        {isCorrect ? <CheckCircle size={16} /> : <XCircle size={16} />}
        {isCorrect ? '回答正确！' : '回答错误'}
      </div>
      <div className="bg-[#0D1117] rounded-lg p-3 text-xs text-[#C9D1D9] leading-relaxed">
        <div className="text-[#8B949E] mb-1 font-medium">解析：</div>
        {question.explanation}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#8B949E]">当前得分: {score}/{questions.length}</span>
        {!complete ? (
          <button
            onClick={nextQuestion}
            className="flex items-center gap-1 px-4 py-1.5 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded text-xs font-medium transition-colors"
          >
            下一题 <ChevronRight size={12} />
          </button>
        ) : (
          <div className="text-xs text-[#E3B341] font-bold">测验完成！得分: {score}/{questions.length}</div>
        )}
      </div>
    </div>
  );
};
