import { create } from 'zustand';
import { GitGraphData, OperationRecord, ConflictInfo, SimulatorState, BranchType } from '@/engine/model/types';
import { Simulator } from '@/engine/simulator/Simulator';
import { createEmptyGraph, graphToJSON, getActiveBranch, getAllCommitsSorted } from '@/engine/model/GitGraph';
import { registerStrategy, getAllStrategies, getStrategy } from '@/engine/templates/templateRegistry';
import { gitFlowStrategy } from '@/engine/templates/gitFlow';
import { githubFlowStrategy } from '@/engine/templates/githubFlow';
import { gitlabFlowStrategy } from '@/engine/templates/gitlabFlow';
import { trunkBasedStrategy } from '@/engine/templates/trunkBased';
import { oneFlowStrategy } from '@/engine/templates/oneFlow';

registerStrategy(gitFlowStrategy);
registerStrategy(githubFlowStrategy);
registerStrategy(gitlabFlowStrategy);
registerStrategy(trunkBasedStrategy);
registerStrategy(oneFlowStrategy);

interface GraphStore {
  simulator: Simulator;
  graph: GitGraphData;
  simulatorState: SimulatorState;
  operations: OperationRecord[];
  conflict: ConflictInfo | undefined;
  selectedCommitId: string | null;
  currentStrategyId: string | null;
  commitMessage: string;
  branchName: string;
  branchType: BranchType;
  tagName: string;
  cherryPickHash: string;
  mergeSource: string;

  setCommitMessage: (msg: string) => void;
  setBranchName: (name: string) => void;
  setBranchType: (type: BranchType) => void;
  setTagName: (name: string) => void;
  setCherryPickHash: (hash: string) => void;
  setMergeSource: (name: string) => void;
  setSelectedCommitId: (id: string | null) => void;

  doCommit: () => void;
  doBranch: () => void;
  doCheckout: (branchName: string) => void;
  doMerge: () => void;
  doResolveConflict: () => void;
  doAbortConflict: () => void;
  doRebase: (source: string) => void;
  doCherryPick: () => void;
  doTag: () => void;
  loadStrategy: (strategyId: string) => void;
  resetGraph: () => void;
  getGraphJSON: () => object;
}

function syncState(simulator: Simulator): Partial<GraphStore> {
  return {
    graph: simulator.getGraph(),
    simulatorState: simulator.getState(),
    operations: simulator.getOperations(),
    conflict: simulator.getConflict(),
  };
}

export const useGraphStore = create<GraphStore>((set, get) => ({
  simulator: new Simulator(),
  graph: new Simulator().getGraph(),
  simulatorState: 'Idle' as SimulatorState,
  operations: [],
  conflict: undefined,
  selectedCommitId: null,
  currentStrategyId: null,
  commitMessage: '',
  branchName: '',
  branchType: 'feature' as BranchType,
  tagName: '',
  cherryPickHash: '',
  mergeSource: '',

  setCommitMessage: (msg) => set({ commitMessage: msg }),
  setBranchName: (name) => set({ branchName: name }),
  setBranchType: (type) => set({ branchType: type }),
  setTagName: (name) => set({ tagName: name }),
  setCherryPickHash: (hash) => set({ cherryPickHash: hash }),
  setMergeSource: (name) => set({ mergeSource: name }),
  setSelectedCommitId: (id) => set({ selectedCommitId: id }),

  doCommit: () => {
    const { simulator, commitMessage } = get();
    const msg = commitMessage || 'Update code';
    simulator.commit(msg);
    set({ ...syncState(simulator), commitMessage: '' });
  },

  doBranch: () => {
    const { simulator, branchName, branchType } = get();
    const name = branchName || `feature/new-${Date.now() % 1000}`;
    simulator.branch(name, branchType);
    set({ ...syncState(simulator), branchName: '' });
  },

  doCheckout: (branchName) => {
    const { simulator } = get();
    simulator.checkout(branchName);
    set(syncState(simulator));
  },

  doMerge: () => {
    const { simulator, mergeSource } = get();
    if (!mergeSource) return;
    simulator.merge(mergeSource);
    set({ ...syncState(simulator), mergeSource: '' });
  },

  doResolveConflict: () => {
    const { simulator } = get();
    simulator.resolveConflict();
    set(syncState(simulator));
  },

  doAbortConflict: () => {
    const { simulator } = get();
    simulator.abortConflict();
    set(syncState(simulator));
  },

  doRebase: (source) => {
    const { simulator } = get();
    simulator.rebase(source);
    set(syncState(simulator));
  },

  doCherryPick: () => {
    const { simulator, cherryPickHash } = get();
    if (!cherryPickHash) return;
    simulator.cherryPick(cherryPickHash);
    set({ ...syncState(simulator), cherryPickHash: '' });
  },

  doTag: () => {
    const { simulator, tagName } = get();
    const name = tagName || `v${(get().graph.tags.size + 1).toFixed(1)}`;
    simulator.tag(name);
    set({ ...syncState(simulator), tagName: '' });
  },

  loadStrategy: (strategyId) => {
    const { simulator } = get();
    const strategy = getStrategy(strategyId);
    if (!strategy) return;
    const graph = strategy.buildInitialGraph();
    simulator.loadGraph(graph);
    set({ ...syncState(simulator), currentStrategyId: strategyId });
  },

  resetGraph: () => {
    const { simulator } = get();
    simulator.reset();
    set({ ...syncState(simulator), currentStrategyId: null });
  },

  getGraphJSON: () => {
    return graphToJSON(get().graph);
  },
}));
