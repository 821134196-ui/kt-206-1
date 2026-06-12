import { BranchStrategy, BranchType, BRANCH_COLORS, GitGraphData, CommitData, BranchData } from '../model/types';

let idCounter = 0;
function genId(): string { return `glf_${Date.now()}_${idCounter++}`; }
function genHash(): string {
  const c = '0123456789abcdef';
  let h = '';
  for (let i = 0; i < 7; i++) h += c[Math.floor(Math.random() * 16)];
  return h;
}

export const gitlabFlowStrategy: BranchStrategy = {
  id: 'gitlab-flow',
  name: 'GitLab Flow',
  description: '结合了 Git Flow 和 GitHub Flow 的优点，通过环境分支（production/staging）管理部署流程。',
  branches: [
    { name: 'main', type: 'main' as BranchType, color: BRANCH_COLORS.main },
    { name: 'staging', type: 'release' as BranchType, color: BRANCH_COLORS.release },
    { name: 'production', type: 'other' as BranchType, color: '#F0883E' },
    { name: 'feature/api', type: 'feature' as BranchType, color: BRANCH_COLORS.feature },
  ],
  rules: [
    'main 分支是开发的基础分支',
    'feature 分支从 main 创建，完成后合并到 main',
    'staging 分支从 main 部署到预发布环境',
    'production 分支从 staging 合并，部署到生产环境',
    '支持基于环境的渐进式部署',
  ],
  allowedOperations: ['commit', 'branch', 'merge', 'rebase', 'cherry-pick', 'tag'],
  buildInitialGraph: (): GitGraphData => {
    const mainId = genId();
    const stagingId = genId();
    const prodId = genId();
    const featId = genId();
    const c1 = genId();
    const c2 = genId();
    const c3 = genId();
    const c4 = genId();
    const c5 = genId();
    const commits = new Map<string, CommitData>();
    const branches = new Map<string, BranchData>();
    commits.set(c1, { id: c1, hash: genHash(), message: 'Initial commit', author: 'User', timestamp: 1, parentIds: [], branchId: mainId });
    commits.set(c2, { id: c2, hash: genHash(), message: 'Setup CI/CD', author: 'User', timestamp: 2, parentIds: [c1], branchId: mainId });
    commits.set(c3, { id: c3, hash: genHash(), message: 'Add API endpoint', author: 'User', timestamp: 3, parentIds: [c2], branchId: featId });
    commits.set(c4, { id: c4, hash: genHash(), message: 'Deploy to staging', author: 'User', timestamp: 4, parentIds: [c2], branchId: stagingId });
    commits.set(c5, { id: c5, hash: genHash(), message: 'Deploy to production', author: 'User', timestamp: 5, parentIds: [c4], branchId: prodId });
    branches.set(mainId, { id: mainId, name: 'main', type: 'main', targetCommitId: c2, isActive: true, color: BRANCH_COLORS.main });
    branches.set(stagingId, { id: stagingId, name: 'staging', type: 'release', targetCommitId: c4, isActive: false, color: BRANCH_COLORS.release });
    branches.set(prodId, { id: prodId, name: 'production', type: 'other', targetCommitId: c5, isActive: false, color: '#F0883E' });
    branches.set(featId, { id: featId, name: 'feature/api', type: 'feature', targetCommitId: c3, isActive: false, color: BRANCH_COLORS.feature });
    return { id: genId(), name: 'GitLab Flow', commits, branches, tags: new Map(), HEAD: mainId };
  },
};
