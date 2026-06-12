import { BranchStrategy, BranchType, BRANCH_COLORS, GitGraphData, CommitData, BranchData } from '../model/types';

let idCounter = 0;
function genId(): string { return `tb_${Date.now()}_${idCounter++}`; }
function genHash(): string {
  const c = '0123456789abcdef';
  let h = '';
  for (let i = 0; i < 7; i++) h += c[Math.floor(Math.random() * 16)];
  return h;
}

export const trunkBasedStrategy: BranchStrategy = {
  id: 'trunk-based',
  name: 'Trunk Based Development',
  description: '以主干为中心的开发模式，所有人都在 main（trunk）上频繁提交，短生命周期的分支仅用于代码审查。',
  branches: [
    { name: 'main', type: 'main' as BranchType, color: BRANCH_COLORS.main },
    { name: 'short-lived-fix', type: 'feature' as BranchType, color: BRANCH_COLORS.feature },
  ],
  rules: [
    '所有开发者直接在 main 上频繁提交（小步提交）',
    '分支生命周期极短（不超过1天），仅用于代码审查',
    '使用 Feature Flag 控制未完成功能',
    '自动化测试覆盖，确保 main 始终可部署',
    '不使用长期存在的分支',
  ],
  allowedOperations: ['commit', 'branch', 'merge', 'rebase', 'tag'],
  buildInitialGraph: (): GitGraphData => {
    const mainId = genId();
    const fixId = genId();
    const c1 = genId();
    const c2 = genId();
    const c3 = genId();
    const c4 = genId();
    const c5 = genId();
    const commits = new Map<string, CommitData>();
    const branches = new Map<string, BranchData>();
    commits.set(c1, { id: c1, hash: genHash(), message: 'Initial commit', author: 'User', timestamp: 1, parentIds: [], branchId: mainId });
    commits.set(c2, { id: c2, hash: genHash(), message: 'Add feature flag system', author: 'User', timestamp: 2, parentIds: [c1], branchId: mainId });
    commits.set(c3, { id: c3, hash: genHash(), message: 'Fix typo in README', author: 'User', timestamp: 3, parentIds: [c2], branchId: fixId });
    commits.set(c4, { id: c4, hash: genHash(), message: 'Add new dashboard', author: 'User', timestamp: 4, parentIds: [c2], branchId: mainId });
    commits.set(c5, { id: c5, hash: genHash(), message: 'Merge fix', author: 'User', timestamp: 5, parentIds: [c4, c3], branchId: mainId });
    branches.set(mainId, { id: mainId, name: 'main', type: 'main', targetCommitId: c5, isActive: true, color: BRANCH_COLORS.main });
    branches.set(fixId, { id: fixId, name: 'short-lived-fix', type: 'feature', targetCommitId: c3, isActive: false, color: BRANCH_COLORS.feature });
    return { id: genId(), name: 'Trunk Based', commits, branches, tags: new Map(), HEAD: mainId };
  },
};
