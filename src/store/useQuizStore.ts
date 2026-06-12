import { create } from 'zustand';

export interface QuizQuestion {
  id: string;
  scenario: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    scenario: '你正在开发一个新功能，需要从 develop 分支创建一个新的分支。',
    question: '应该使用哪个 Git 命令创建并切换到新分支？',
    options: ['git commit', 'git checkout -b feature/new', 'git merge develop', 'git rebase main'],
    correctIndex: 1,
    explanation: 'git checkout -b 创建新分支并立即切换到该分支。-b 标志表示创建新分支（create branch），相当于 git branch + git checkout 两条命令的组合。',
  },
  {
    id: 'q2',
    scenario: '功能开发完成，需要将 feature 分支合并到 develop 分支。',
    question: '正确的操作顺序是什么？',
    options: [
      'git checkout feature && git merge develop',
      'git checkout develop && git merge feature',
      'git commit && git push',
      'git rebase feature',
    ],
    correctIndex: 1,
    explanation: '首先切换到目标分支（develop），然后执行 merge 将源分支（feature）合并进来。这是 Git Flow 中的标准操作流程。',
  },
  {
    id: 'q3',
    scenario: '合并时出现冲突，文件中出现了 <<<<<<< HEAD 标记。',
    question: '解决冲突后应该执行什么命令完成合并？',
    options: [
      'git merge --abort',
      'git add . && git commit',
      'git rebase --continue',
      'git reset --hard',
    ],
    correctIndex: 1,
    explanation: '解决冲突后，需要 git add 标记冲突已解决，然后 git commit 完成合并。Git 会自动生成合并提交信息。',
  },
  {
    id: 'q4',
    scenario: '你需要将某个特定提交应用到当前分支，但不想要整个分支的变更。',
    question: '应该使用哪个命令？',
    options: ['git merge', 'git rebase', 'git cherry-pick', 'git pull'],
    correctIndex: 2,
    explanation: 'git cherry-pick 可以选择性地将某个提交应用到当前分支，而不会带入其他提交。这对于修复合并特定修复非常有用。',
  },
  {
    id: 'q5',
    scenario: '在 Trunk Based Development 模式中，团队应该采用什么样的提交策略？',
    question: '以下哪个是 Trunk Based 的核心原则？',
    options: [
      '长期维护多个功能分支',
      '频繁小步提交到 main 分支',
      '只在发布时才合并代码',
      '使用 rebase 替代所有 merge',
    ],
    correctIndex: 1,
    explanation: 'Trunk Based Development 的核心是所有开发者频繁向 main（trunk）提交小步变更，配合 Feature Flag 和自动化测试来保证质量。',
  },
  {
    id: 'q6',
    scenario: '需要为发布版本打一个标签 v1.0.0。',
    question: '正确的命令是什么？',
    options: [
      'git branch v1.0.0',
      'git tag v1.0.0',
      'git commit -m "v1.0.0"',
      'git checkout v1.0.0',
    ],
    correctIndex: 1,
    explanation: 'git tag 用于创建标签，通常用于标记发布版本。标签与分支不同，它是指向特定提交的不可变引用。',
  },
  {
    id: 'q7',
    scenario: '你的功能分支落后于 main 分支，想要将功能分支变基到 main 最新提交上。',
    question: '应该先切换到哪个分支执行 rebase？',
    options: [
      '先切到 main，再 git rebase feature',
      '先切到 feature，再 git rebase main',
      '在任意分支执行 git rebase',
      '不需要切换，直接 git rebase main feature',
    ],
    correctIndex: 1,
    explanation: 'rebase 的操作对象是当前分支。需要先切换到功能分支，然后执行 git rebase main，将功能分支的提交重新应用到 main 的最新提交之后。',
  },
  {
    id: 'q8',
    scenario: '合并冲突后决定放弃这次合并，恢复到合并前的状态。',
    question: '应该使用哪个命令？',
    options: [
      'git reset --hard',
      'git merge --abort',
      'git checkout --theirs .',
      'git rebase --abort',
    ],
    correctIndex: 1,
    explanation: 'git merge --abort 会放弃当前的合并操作，将工作区和索引恢复到合并前的状态。这是处理合并冲突时最安全的退出方式。',
  },
];

interface QuizStore {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: Map<string, number>;
  showFeedback: boolean;
  selectedAnswer: number | null;

  getCurrentQuestion: () => QuizQuestion | undefined;
  selectAnswer: (index: number) => void;
  submitAnswer: () => void;
  nextQuestion: () => void;
  resetQuiz: () => void;
  getScore: () => number;
  isComplete: () => boolean;
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  questions: QUESTIONS,
  currentIndex: 0,
  answers: new Map(),
  showFeedback: false,
  selectedAnswer: null,

  getCurrentQuestion: () => {
    const { questions, currentIndex } = get();
    return questions[currentIndex];
  },

  selectAnswer: (index) => set({ selectedAnswer: index }),

  submitAnswer: () => {
    const { questions, currentIndex, selectedAnswer, answers } = get();
    if (selectedAnswer === null) return;
    const newAnswers = new Map(answers);
    newAnswers.set(questions[currentIndex].id, selectedAnswer);
    set({ answers: newAnswers, showFeedback: true });
  },

  nextQuestion: () => {
    const { currentIndex, questions } = get();
    if (currentIndex < questions.length - 1) {
      set({ currentIndex: currentIndex + 1, showFeedback: false, selectedAnswer: null });
    }
  },

  resetQuiz: () => set({ currentIndex: 0, answers: new Map(), showFeedback: false, selectedAnswer: null }),

  getScore: () => {
    const { questions, answers } = get();
    let score = 0;
    for (const q of questions) {
      if (answers.get(q.id) === q.correctIndex) score++;
    }
    return score;
  },

  isComplete: () => {
    const { currentIndex, questions } = get();
    return currentIndex >= questions.length - 1 && get().showFeedback;
  },
}));
