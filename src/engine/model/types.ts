export type BranchType = 'main' | 'develop' | 'feature' | 'release' | 'hotfix' | 'other';

export interface CommitData {
  id: string;
  hash: string;
  message: string;
  author: string;
  timestamp: number;
  parentIds: string[];
  branchId: string;
}

export interface BranchData {
  id: string;
  name: string;
  type: BranchType;
  targetCommitId: string;
  isActive: boolean;
  color: string;
}

export interface TagData {
  id: string;
  name: string;
  targetCommitId: string;
  timestamp: number;
}

export interface GitGraphData {
  id: string;
  name: string;
  commits: Map<string, CommitData>;
  branches: Map<string, BranchData>;
  tags: Map<string, TagData>;
  HEAD: string;
}

export type SimulatorState =
  | 'Idle' | 'Committing' | 'Branching' | 'Merging' | 'Rebasing'
  | 'CherryPicking' | 'Tagging' | 'ConflictDetected' | 'Resolving' | 'Aborting';

export interface OperationRecord {
  id: string;
  type: 'commit' | 'branch' | 'merge' | 'rebase' | 'cherry-pick' | 'tag';
  command: string;
  timestamp: number;
  success: boolean;
  message: string;
  details?: Record<string, string>;
}

export interface ConflictInfo {
  sourceBranch: string;
  targetBranch: string;
  conflictingFiles: string[];
  sourceCommitId: string;
  targetCommitId: string;
}

export interface BranchStrategy {
  id: string;
  name: string;
  description: string;
  branches: Array<{ name: string; type: BranchType; color: string }>;
  rules: string[];
  allowedOperations: Array<'commit' | 'branch' | 'merge' | 'rebase' | 'cherry-pick' | 'tag'>;
  buildInitialGraph: () => GitGraphData;
}

export const BRANCH_COLORS: Record<BranchType, string> = {
  main: '#58A6FF',
  develop: '#3FB950',
  feature: '#D2A8FF',
  release: '#F78166',
  hotfix: '#FF7B72',
  other: '#8B949E',
};
