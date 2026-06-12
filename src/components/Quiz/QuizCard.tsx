import React from 'react';
import { useQuizStore } from '@/store/useQuizStore';
import { QuizFeedback } from './QuizFeedback';

export const QuizCard: React.FC = () => {
  const { getCurrentQuestion, selectAnswer, submitAnswer, selectedAnswer, showFeedback, currentIndex, questions } = useQuizStore();
  const question = getCurrentQuestion();

  if (!question) return null;

  return (
    <div className="bg-[#161B22] border border-[#30363D] rounded-xl p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-[#8B949E]">题目 {currentIndex + 1}/{questions.length}</span>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${i <= currentIndex ? 'bg-[#58A6FF]' : 'bg-[#30363D]'}`}
            />
          ))}
        </div>
      </div>
      <div className="mb-4">
        <div className="text-xs text-[#8B949E] bg-[#0D1117] rounded px-3 py-2 mb-3 font-['JetBrains_Mono',monospace]">
          📋 {question.scenario}
        </div>
        <h3 className="text-sm font-bold text-[#C9D1D9]">{question.question}</h3>
      </div>
      <div className="space-y-2 mb-4">
        {question.options.map((opt, i) => {
          const isSelected = selectedAnswer === i;
          const isCorrect = showFeedback && i === question.correctIndex;
          const isWrong = showFeedback && isSelected && i !== question.correctIndex;
          return (
            <button
              key={i}
              onClick={() => !showFeedback && selectAnswer(i)}
              disabled={showFeedback}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-['JetBrains_Mono',monospace] transition-all ${
                isCorrect
                  ? 'bg-[#3FB950]/20 border border-[#3FB950] text-[#3FB950]'
                  : isWrong
                  ? 'bg-[#F78166]/20 border border-[#F78166] text-[#F78166]'
                  : isSelected
                  ? 'bg-[#1F6FEB]/20 border border-[#58A6FF] text-[#58A6FF]'
                  : 'bg-[#0D1117] border border-[#30363D] text-[#8B949E] hover:border-[#58A6FF] hover:text-[#C9D1D9]'
              }`}
            >
              <span className="text-[#484F58] mr-2">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          );
        })}
      </div>
      {!showFeedback ? (
        <button
          onClick={submitAnswer}
          disabled={selectedAnswer === null}
          className="px-5 py-2 bg-[#1F6FEB] hover:bg-[#388BFD] text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          提交答案
        </button>
      ) : (
        <QuizFeedback />
      )}
    </div>
  );
};
