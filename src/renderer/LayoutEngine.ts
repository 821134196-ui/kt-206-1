import { GitGraphData, CommitData, BranchData } from '@/engine/model/types';

export interface LayoutNode {
  commitId: string;
  hash: string;
  message: string;
  x: number;
  y: number;
  branchId: string;
  branchColor: string;
  branchName: string;
  isMerge: boolean;
  parentIds: string[];
}

export interface LayoutLane {
  branchId: string;
  branchName: string;
  color: string;
  y: number;
  isActive: boolean;
  laneIndex: number;
}

export interface LayoutResult {
  nodes: LayoutNode[];
  lanes: LayoutLane[];
  width: number;
  height: number;
}

const LANE_HEIGHT = 72;
const COMMIT_SPACING = 90;
const PADDING_X = 80;
const PADDING_Y = 50;

const BRANCH_DEPTH: Record<string, number> = {
  main: 0,
  develop: 1,
  release: 2,
  hotfix: 2,
  feature: 3,
  other: 4,
};

function getBranchFirstCommitTs(branchId: string, commits: CommitData[], graph: GitGraphData): number {
  const branchCommits = commits.filter(c => c.branchId === branchId);
  if (branchCommits.length === 0) {
    const branch = graph.branches.get(branchId);
    if (!branch) return Date.now();
    const target = graph.commits.get(branch.targetCommitId);
    return target ? target.timestamp : Date.now();
  }
  const sorted = branchCommits.sort((a, b) => a.timestamp - b.timestamp);
  return sorted[0].timestamp;
}

function sortCommitsChronological(graph: GitGraphData): CommitData[] {
  return Array.from(graph.commits.values()).sort((a, b) => a.timestamp - b.timestamp);
}

function sortBranchesByHierarchy(branches: BranchData[], commits: CommitData[], graph: GitGraphData): BranchData[] {
  return [...branches].sort((a, b) => {
    const depthA = BRANCH_DEPTH[a.type] ?? 4;
    const depthB = BRANCH_DEPTH[b.type] ?? 4;
    if (depthA !== depthB) return depthA - depthB;
    const firstA = getBranchFirstCommitTs(a.id, commits, graph);
    const firstB = getBranchFirstCommitTs(b.id, commits, graph);
    return firstA - firstB;
  });
}

export function computeLayout(graph: GitGraphData): LayoutResult {
  const branches = Array.from(graph.branches.values());
  const allCommits = sortCommitsChronological(graph);
  const commitIndexMap = new Map<string, number>();
  allCommits.forEach((c, i) => commitIndexMap.set(c.id, i));

  const sortedBranches = sortBranchesByHierarchy(branches, allCommits, graph);
  const laneIndexMap = new Map<string, number>();
  sortedBranches.forEach((b, i) => laneIndexMap.set(b.id, i));

  const lanes: LayoutLane[] = sortedBranches.map((b, i) => ({
    branchId: b.id,
    branchName: b.name,
    color: b.color,
    y: PADDING_Y + i * LANE_HEIGHT + LANE_HEIGHT / 2,
    isActive: b.isActive,
    laneIndex: i,
  }));

  const laneMap = new Map<string, LayoutLane>();
  lanes.forEach(lane => laneMap.set(lane.branchId, lane));

  const nodes: LayoutNode[] = [];
  for (const commit of allCommits) {
    const defaultLane = laneMap.get(commit.branchId);
    const isMerge = commit.parentIds.length > 1;
    const laneIndex = defaultLane ? defaultLane.laneIndex : 0;

    nodes.push({
      commitId: commit.id,
      hash: commit.hash,
      message: commit.message,
      x: PADDING_X + (commitIndexMap.get(commit.id) || 0) * COMMIT_SPACING,
      y: PADDING_Y + laneIndex * LANE_HEIGHT + LANE_HEIGHT / 2,
      branchId: commit.branchId,
      branchColor: defaultLane?.color || '#8B949E',
      branchName: defaultLane?.branchName || 'unknown',
      isMerge,
      parentIds: commit.parentIds,
    });
  }

  const maxX = nodes.length > 0 ? Math.max(...nodes.map(n => n.x)) + PADDING_X + 80 : PADDING_X * 2;
  const maxY = lanes.length > 0 ? Math.max(...lanes.map(l => l.y)) + PADDING_Y + 40 : PADDING_Y * 2;

  return { nodes, lanes, width: Math.max(maxX, 900), height: Math.max(maxY, 500) };
}
