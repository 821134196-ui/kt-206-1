import { BranchStrategy, BranchType, BRANCH_COLORS, GitGraphData, CommitData, BranchData } from '../model/types';

let idCounter = 0;
function genId(): string { return `of_${Date.now()}_${idCounter++}`; }
function genHash(): string {
  const c = '0123456789abcdef';
  let h = '';
  for (let i = 0; i < 7; i++) h += c[Math.floor(Math.random() * 16)];
  return h;
}

export const oneFlowStrategy: BranchStrategy = {
  id: 'one-flow',
  name: 'OneFlow',
  description: '简洁高效的单主干分支模型，只有 main 作为长期分支，feature 分支用于开发，release/hotfix 通过 tag 管理。',
  branches: [
    { name: 'main', type: 'main' as BranchType, color: BRANCH_COLORS.main },
    { name: 'feature/cart', type: 'feature' as BranchType, color: BRANCH_COLORS.feature },
    { name: 'feature/search', type: 'feature' as BranchType, color: '#FFA657' },
  ],
  rules: [
    'main 是唯一的长期分支，始终可部署',
    'feature 分支从 main 创建，完成后合并回 main（--no-ff）',
    '发布新版本时在 main 上打 tag，如 v1.0.0',
    '紧急修复使用 hotfix 分支从 tag 创建，完成后合并回 main 并打新 tag',
    '不使用 develop 分支，简化分支层次',
    '通过 rebase 保持提交历史线性',
  ],
  allowedOperations: ['commit', 'branch', 'merge', 'rebase', 'cherry-pick', 'tag'],
  buildInitialGraph: (): GitGraphData => {
    const mainId = genId();
    const featCartId = genId();
    const featSearchId = genId();

    const c1 = genId();
    const c2 = genId();
    const c3 = genId();
    const c4 = genId();
    const c5 = genId();
    const c6 = genId();
    const c7 = genId();
    const c8 = genId();

    const commits = new Map<string, CommitData>();
    commits.set(c1, { id: c1, hash: genHash(), message: 'Initial commit', author: 'User', timestamp: 1, parentIds: [], branchId: mainId });
    commits.set(c2, { id: c2, hash: genHash(), message: 'Setup CI pipeline', author: 'User', timestamp: 2, parentIds: [c1], branchId: mainId });
    commits.set(c3, { id: c3, hash: genHash(), message: 'Add cart page layout', author: 'User', timestamp: 3, parentIds: [c2], branchId: featCartId });
    commits.set(c4, { id: c4, hash: genHash(), message: 'Implement search bar', author: 'User', timestamp: 4, parentIds: [c2], branchId: featSearchId });
    commits.set(c5, { id: c5, hash: genHash(), message: 'Add cart items logic', author: 'User', timestamp: 5, parentIds: [c3], branchId: featCartId });
    commits.set(c6, { id: c6, hash: genHash(), message: 'Bump version to 0.9.0', author: 'User', timestamp: 6, parentIds: [c2], branchId: mainId });
    commits.set(c7, { id: c7, hash: genHash(), message: "Merge feature/cart into main", author: 'User', timestamp: 7, parentIds: [c6, c5], branchId: mainId });
    commits.set(c8, { id: c8, hash: genHash(), message: 'Add search filter', author: 'User', timestamp: 8, parentIds: [c4], branchId: featSearchId });

    const branches = new Map<string, BranchData>();
    branches.set(mainId, { id: mainId, name: 'main', type: 'main', targetCommitId: c7, isActive: true, color: BRANCH_COLORS.main });
    branches.set(featCartId, { id: featCartId, name: 'feature/cart', type: 'feature', targetCommitId: c5, isActive: false, color: BRANCH_COLORS.feature });
    branches.set(featSearchId, { id: featSearchId, name: 'feature/search', type: 'feature', targetCommitId: c8, isActive: false, color: '#FFA657' });

    const graph: GitGraphData = {
      id: genId(),
      name: 'OneFlow',
      commits,
      branches,
      tags: new Map(),
      HEAD: mainId,
    };

    graph.tags.set(genId(), { id: genId(), name: 'v0.9.0', targetCommitId: c6, timestamp: 6 });

    return graph;
  },
};
