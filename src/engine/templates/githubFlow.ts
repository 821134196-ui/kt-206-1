import { BranchStrategy, BranchType, BRANCH_COLORS, GitGraphData, CommitData, BranchData } from '../model/types';

let idCounter = 0;
function genId(): string { return `ghf_${Date.now()}_${idCounter++}`; }
function genHash(): string {
  const c = '0123456789abcdef';
  let h = '';
  for (let i = 0; i < 7; i++) h += c[Math.floor(Math.random() * 16)];
  return h;
}

export const githubFlowStrategy: BranchStrategy = {
  id: 'github-flow',
  name: 'GitHub Flow',
  description: '简洁的分支模型，适用于持续部署的项目。只有 main 和 feature 分支，通过 Pull Request 合并。',
  branches: [
    { name: 'main', type: 'main' as BranchType, color: BRANCH_COLORS.main },
    { name: 'feature/dark-mode', type: 'feature' as BranchType, color: BRANCH_COLORS.feature },
  ],
  rules: [
    'main 分支始终保持可部署状态',
    '所有开发在 feature 分支进行',
    'feature 分支从 main 创建，完成后通过 PR 合并回 main',
    '合并后立即部署',
  ],
  allowedOperations: ['commit', 'branch', 'merge', 'tag'],
  buildInitialGraph: (): GitGraphData => {
    const mainId = genId();
    const featId = genId();
    const c1 = genId();
    const c2 = genId();
    const c3 = genId();
    const c4 = genId();
    const commits = new Map<string, CommitData>();
    const branches = new Map<string, BranchData>();
    commits.set(c1, { id: c1, hash: genHash(), message: 'Initial commit', author: 'User', timestamp: 1, parentIds: [], branchId: mainId });
    commits.set(c2, { id: c2, hash: genHash(), message: 'Add base styles', author: 'User', timestamp: 2, parentIds: [c1], branchId: mainId });
    commits.set(c3, { id: c3, hash: genHash(), message: 'Add dark mode toggle', author: 'User', timestamp: 3, parentIds: [c2], branchId: featId });
    commits.set(c4, { id: c4, hash: genHash(), message: 'Implement theme switcher', author: 'User', timestamp: 4, parentIds: [c3], branchId: featId });
    branches.set(mainId, { id: mainId, name: 'main', type: 'main', targetCommitId: c2, isActive: true, color: BRANCH_COLORS.main });
    branches.set(featId, { id: featId, name: 'feature/dark-mode', type: 'feature', targetCommitId: c4, isActive: false, color: BRANCH_COLORS.feature });
    return { id: genId(), name: 'GitHub Flow', commits, branches, tags: new Map(), HEAD: mainId };
  },
};
