import { BranchStrategy, BranchType, BRANCH_COLORS, GitGraphData, CommitData, BranchData } from '../model/types';

let idCounter = 0;
function genId(): string { return `gf_${Date.now()}_${idCounter++}`; }
function genHash(): string {
  const c = '0123456789abcdef';
  let h = '';
  for (let i = 0; i < 7; i++) h += c[Math.floor(Math.random() * 16)];
  return h;
}

export const gitFlowStrategy: BranchStrategy = {
  id: 'git-flow',
  name: 'Git Flow',
  description: '经典的分支模型，适用于有明确发布周期的项目。包含 main、develop、feature、release、hotfix 五种分支类型。',
  branches: [
    { name: 'main', type: 'main' as BranchType, color: BRANCH_COLORS.main },
    { name: 'develop', type: 'develop' as BranchType, color: BRANCH_COLORS.develop },
    { name: 'feature/login', type: 'feature' as BranchType, color: BRANCH_COLORS.feature },
    { name: 'release/v1.0', type: 'release' as BranchType, color: BRANCH_COLORS.release },
  ],
  rules: [
    'main 分支始终保持可部署状态',
    'develop 是日常开发的集成分支',
    'feature 分支从 develop 创建，完成后合并回 develop',
    'release 分支从 develop 创建，修复后合并到 main 和 develop',
    'hotfix 分支从 main 创建，修复后合并到 main 和 develop',
  ],
  allowedOperations: ['commit', 'branch', 'merge', 'tag'],
  buildInitialGraph: (): GitGraphData => {
    const mainId = genId();
    const devId = genId();
    const featId = genId();
    const relId = genId();
    const c1 = genId();
    const c2 = genId();
    const c3 = genId();
    const c4 = genId();
    const c5 = genId();
    const c6 = genId();
    const commits = new Map<string, CommitData>();
    const branches = new Map<string, BranchData>();
    commits.set(c1, { id: c1, hash: genHash(), message: 'Initial commit', author: 'User', timestamp: 1, parentIds: [], branchId: mainId });
    commits.set(c2, { id: c2, hash: genHash(), message: 'Setup project structure', author: 'User', timestamp: 2, parentIds: [c1], branchId: devId });
    commits.set(c3, { id: c3, hash: genHash(), message: 'Add login page', author: 'User', timestamp: 3, parentIds: [c2], branchId: featId });
    commits.set(c4, { id: c4, hash: genHash(), message: 'Add auth service', author: 'User', timestamp: 4, parentIds: [c3], branchId: featId });
    commits.set(c5, { id: c5, hash: genHash(), message: 'Bump version to 1.0', author: 'User', timestamp: 5, parentIds: [c2], branchId: relId });
    commits.set(c6, { id: c6, hash: genHash(), message: "Merge feature/login into develop", author: 'User', timestamp: 6, parentIds: [c2, c4], branchId: devId });
    branches.set(mainId, { id: mainId, name: 'main', type: 'main', targetCommitId: c1, isActive: false, color: BRANCH_COLORS.main });
    branches.set(devId, { id: devId, name: 'develop', type: 'develop', targetCommitId: c6, isActive: true, color: BRANCH_COLORS.develop });
    branches.set(featId, { id: featId, name: 'feature/login', type: 'feature', targetCommitId: c4, isActive: false, color: BRANCH_COLORS.feature });
    branches.set(relId, { id: relId, name: 'release/v1.0', type: 'release', targetCommitId: c5, isActive: false, color: BRANCH_COLORS.release });
    return { id: genId(), name: 'Git Flow', commits, branches, tags: new Map(), HEAD: devId };
  },
};
