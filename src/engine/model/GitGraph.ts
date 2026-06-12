import { CommitData, BranchData, TagData, GitGraphData, OperationRecord, BranchType, BRANCH_COLORS } from './types';

let idCounter = 0;
function genId(): string {
  return `g_${Date.now()}_${idCounter++}`;
}

function genHash(): string {
  const chars = '0123456789abcdef';
  let hash = '';
  for (let i = 0; i < 7; i++) hash += chars[Math.floor(Math.random() * 16)];
  return hash;
}

export function createEmptyGraph(name: string = 'Untitled'): GitGraphData {
  const initialCommitId = genId();
  const mainBranchId = genId();
  const commit: CommitData = {
    id: initialCommitId,
    hash: genHash(),
    message: 'Initial commit',
    author: 'User',
    timestamp: Date.now(),
    parentIds: [],
    branchId: mainBranchId,
  };
  const branch: BranchData = {
    id: mainBranchId,
    name: 'main',
    type: 'main',
    targetCommitId: initialCommitId,
    isActive: true,
    color: BRANCH_COLORS.main,
  };
  const commits = new Map<string, CommitData>();
  commits.set(initialCommitId, commit);
  const branches = new Map<string, BranchData>();
  branches.set(mainBranchId, branch);
  return {
    id: genId(),
    name,
    commits,
    branches,
    tags: new Map(),
    HEAD: mainBranchId,
  };
}

export function addCommit(graph: GitGraphData, message: string, author: string = 'User'): GitGraphData {
  const activeBranch = graph.branches.get(graph.HEAD);
  if (!activeBranch) return graph;
  const newId = genId();
  const commit: CommitData = {
    id: newId,
    hash: genHash(),
    message,
    author,
    timestamp: Date.now(),
    parentIds: [activeBranch.targetCommitId],
    branchId: activeBranch.id,
  };
  const newCommits = new Map(graph.commits);
  newCommits.set(newId, commit);
  const newBranches = new Map(graph.branches);
  newBranches.set(activeBranch.id, { ...activeBranch, targetCommitId: newId });
  return { ...graph, commits: newCommits, branches: newBranches };
}

export function addBranch(graph: GitGraphData, name: string, type: BranchType): GitGraphData {
  const activeBranch = graph.branches.get(graph.HEAD);
  if (!activeBranch) return graph;
  const newId = genId();
  const color = BRANCH_COLORS[type] || BRANCH_COLORS.other;
  const newBranch: BranchData = {
    id: newId,
    name,
    type,
    targetCommitId: activeBranch.targetCommitId,
    isActive: false,
    color,
  };
  const newBranches = new Map(graph.branches);
  newBranches.set(newId, newBranch);
  return { ...graph, branches: newBranches };
}

export function checkoutBranch(graph: GitGraphData, branchName: string): GitGraphData {
  let targetId: string | undefined;
  for (const [, b] of graph.branches) {
    if (b.name === branchName) { targetId = b.id; break; }
  }
  if (!targetId) return graph;
  const newBranches = new Map(graph.branches);
  for (const [id, b] of newBranches) {
    newBranches.set(id, { ...b, isActive: id === targetId });
  }
  return { ...graph, branches: newBranches, HEAD: targetId };
}

export function mergeBranch(graph: GitGraphData, sourceBranchName: string, targetBranchName?: string): { graph: GitGraphData; hasConflict: boolean } {
  let sourceBranch: BranchData | undefined;
  let sourceId: string | undefined;
  for (const [id, b] of graph.branches) {
    if (b.name === sourceBranchName) { sourceBranch = b; sourceId = id; break; }
  }
  if (!sourceBranch || !sourceId) return { graph, hasConflict: false };
  const targetBranchId = targetBranchName
    ? Array.from(graph.branches.entries()).find(([, b]) => b.name === targetBranchName)?.[0]
    : graph.HEAD;
  if (!targetBranchId) return { graph, hasConflict: false };
  const targetBranch = graph.branches.get(targetBranchId);
  if (!targetBranch) return { graph, hasConflict: false };
  const hasConflict = Math.random() < 0.3;
  if (hasConflict) {
    return { graph, hasConflict: true };
  }
  const mergeCommitId = genId();
  const mergeCommit: CommitData = {
    id: mergeCommitId,
    hash: genHash(),
    message: `Merge branch '${sourceBranch.name}' into ${targetBranch.name}`,
    author: 'User',
    timestamp: Date.now(),
    parentIds: [targetBranch.targetCommitId, sourceBranch.targetCommitId],
    branchId: targetBranchId,
  };
  const newCommits = new Map(graph.commits);
  newCommits.set(mergeCommitId, mergeCommit);
  const newBranches = new Map(graph.branches);
  newBranches.set(targetBranchId, { ...targetBranch, targetCommitId: mergeCommitId });
  return { graph: { ...graph, commits: newCommits, branches: newBranches }, hasConflict: false };
}

export function resolveConflictAndMerge(graph: GitGraphData, sourceBranchName: string): GitGraphData {
  let sourceBranch: BranchData | undefined;
  let sourceId: string | undefined;
  for (const [id, b] of graph.branches) {
    if (b.name === sourceBranchName) { sourceBranch = b; sourceId = id; break; }
  }
  if (!sourceBranch || !sourceId) return graph;
  const targetBranch = graph.branches.get(graph.HEAD);
  if (!targetBranch) return graph;
  const mergeCommitId = genId();
  const mergeCommit: CommitData = {
    id: mergeCommitId,
    hash: genHash(),
    message: `Merge branch '${sourceBranch.name}' into ${targetBranch.name} (conflict resolved)`,
    author: 'User',
    timestamp: Date.now(),
    parentIds: [targetBranch.targetCommitId, sourceBranch.targetCommitId],
    branchId: graph.HEAD,
  };
  const newCommits = new Map(graph.commits);
  newCommits.set(mergeCommitId, mergeCommit);
  const newBranches = new Map(graph.branches);
  newBranches.set(graph.HEAD, { ...targetBranch, targetCommitId: mergeCommitId });
  return { ...graph, commits: newCommits, branches: newBranches };
}

export function rebaseBranch(graph: GitGraphData, sourceBranchName: string, ontoBranchName?: string): { graph: GitGraphData; hasConflict: boolean } {
  let sourceBranch: BranchData | undefined;
  let sourceId: string | undefined;
  for (const [id, b] of graph.branches) {
    if (b.name === sourceBranchName) { sourceBranch = b; sourceId = id; break; }
  }
  if (!sourceBranch || !sourceId) return { graph, hasConflict: false };
  const ontoBranchId = ontoBranchName
    ? Array.from(graph.branches.entries()).find(([, b]) => b.name === ontoBranchName)?.[0]
    : graph.HEAD;
  if (!ontoBranchId) return { graph, hasConflict: false };
  const ontoBranch = graph.branches.get(ontoBranchId);
  if (!ontoBranch) return { graph, hasConflict: false };
  const hasConflict = Math.random() < 0.25;
  if (hasConflict) return { graph, hasConflict: true };
  const sourceCommits = Array.from(graph.commits.values())
    .filter(c => c.branchId === sourceId)
    .sort((a, b) => a.timestamp - b.timestamp);
  const newCommits = new Map(graph.commits);
  let lastParentId = ontoBranch.targetCommitId;
  for (const oldCommit of sourceCommits) {
    const newId = genId();
    const newCommit: CommitData = {
      id: newId,
      hash: genHash(),
      message: oldCommit.message,
      author: oldCommit.author,
      timestamp: Date.now() + Math.random() * 1000,
      parentIds: [lastParentId],
      branchId: sourceId,
    };
    newCommits.set(newId, newCommit);
    lastParentId = newId;
  }
  const newBranches = new Map(graph.branches);
  newBranches.set(sourceId, { ...sourceBranch, targetCommitId: lastParentId });
  return { graph: { ...graph, commits: newCommits, branches: newBranches }, hasConflict: false };
}

export function cherryPickCommit(graph: GitGraphData, commitHash: string): { graph: GitGraphData; hasConflict: boolean } {
  let targetCommit: CommitData | undefined;
  for (const [, c] of graph.commits) {
    if (c.hash === commitHash) { targetCommit = c; break; }
  }
  if (!targetCommit) return { graph, hasConflict: false };
  const activeBranch = graph.branches.get(graph.HEAD);
  if (!activeBranch) return { graph, hasConflict: false };
  const hasConflict = Math.random() < 0.2;
  if (hasConflict) return { graph, hasConflict: true };
  const newId = genId();
  const cherryCommit: CommitData = {
    id: newId,
    hash: genHash(),
    message: `${targetCommit.message} (cherry-picked)`,
    author: targetCommit.author,
    timestamp: Date.now(),
    parentIds: [activeBranch.targetCommitId],
    branchId: activeBranch.id,
  };
  const newCommits = new Map(graph.commits);
  newCommits.set(newId, cherryCommit);
  const newBranches = new Map(graph.branches);
  newBranches.set(activeBranch.id, { ...activeBranch, targetCommitId: newId });
  return { graph: { ...graph, commits: newCommits, branches: newBranches }, hasConflict: false };
}

export function addTag(graph: GitGraphData, tagName: string, commitId?: string): GitGraphData {
  const activeBranch = graph.branches.get(graph.HEAD);
  if (!activeBranch) return graph;
  const targetId = commitId || activeBranch.targetCommitId;
  const newId = genId();
  const tag = { id: newId, name: tagName, targetCommitId: targetId, timestamp: Date.now() };
  const newTags = new Map(graph.tags);
  newTags.set(newId, tag);
  return { ...graph, tags: newTags };
}

export function deleteBranch(graph: GitGraphData, branchName: string): GitGraphData {
  const newBranches = new Map(graph.branches);
  for (const [id, b] of newBranches) {
    if (b.name === branchName && b.type !== 'main') {
      newBranches.delete(id);
      break;
    }
  }
  return { ...graph, branches: newBranches };
}

export function getActiveBranch(graph: GitGraphData): BranchData | undefined {
  return graph.branches.get(graph.HEAD);
}

export function getBranchByName(graph: GitGraphData, name: string): BranchData | undefined {
  for (const [, b] of graph.branches) {
    if (b.name === name) return b;
  }
  return undefined;
}

export function getCommitsByBranch(graph: GitGraphData, branchId: string): CommitData[] {
  return Array.from(graph.commits.values())
    .filter(c => c.branchId === branchId)
    .sort((a, b) => a.timestamp - b.timestamp);
}

export function getAllCommitsSorted(graph: GitGraphData): CommitData[] {
  return Array.from(graph.commits.values()).sort((a, b) => a.timestamp - b.timestamp);
}

export function graphToJSON(graph: GitGraphData): object {
  return {
    id: graph.id,
    name: graph.name,
    commits: Object.fromEntries(graph.commits),
    branches: Object.fromEntries(graph.branches),
    tags: Object.fromEntries(graph.tags),
    HEAD: graph.HEAD,
  };
}
