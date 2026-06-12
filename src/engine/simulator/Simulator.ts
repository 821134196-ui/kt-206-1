import { GitGraphData, SimulatorState, OperationRecord, ConflictInfo, BranchType } from '../model/types';
import { createEmptyGraph, addCommit, addBranch, checkoutBranch, mergeBranch, resolveConflictAndMerge, rebaseBranch, cherryPickCommit, addTag, getActiveBranch, getBranchByName } from '../model/GitGraph';

let opCounter = 0;

export interface SimulatorResult {
  graph: GitGraphData;
  state: SimulatorState;
  conflict?: ConflictInfo;
  operation?: OperationRecord;
}

export class Simulator {
  private graph: GitGraphData;
  private state: SimulatorState = 'Idle';
  private conflict: ConflictInfo | undefined;
  private operations: OperationRecord[] = [];
  private pendingMergeSource: string | undefined;

  constructor(initialGraph?: GitGraphData) {
    this.graph = initialGraph || createEmptyGraph('New Repository');
  }

  getGraph(): GitGraphData { return this.graph; }
  getState(): SimulatorState { return this.state; }
  getConflict(): ConflictInfo | undefined { return this.conflict; }
  getOperations(): OperationRecord[] { return [...this.operations]; }

  commit(message: string): SimulatorResult {
    if (this.state !== 'Idle') return this.reject('commit');
    this.state = 'Committing';
    const activeBranch = getActiveBranch(this.graph);
    this.graph = addCommit(this.graph, message);
    const op = this.makeOp('commit', `git commit -m "${message}"`, true, `Committed to ${activeBranch?.name || 'unknown'}`);
    this.operations.push(op);
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  branch(name: string, type: BranchType): SimulatorResult {
    if (this.state !== 'Idle') return this.reject('branch');
    this.state = 'Branching';
    this.graph = addBranch(this.graph, name, type);
    const op = this.makeOp('branch', `git branch ${name}`, true, `Created ${type} branch '${name}'`);
    this.operations.push(op);
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  checkout(branchName: string): SimulatorResult {
    if (this.state !== 'Idle') return this.reject('checkout');
    this.graph = checkoutBranch(this.graph, branchName);
    const op = this.makeOp('branch', `git checkout ${branchName}`, true, `Switched to branch '${branchName}'`);
    this.operations.push(op);
    return { graph: this.graph, state: this.state, operation: op };
  }

  merge(sourceBranchName: string): SimulatorResult {
    if (this.state !== 'Idle') return this.reject('merge');
    this.state = 'Merging';
    const activeBranch = getActiveBranch(this.graph);
    const { graph: newGraph, hasConflict } = mergeBranch(this.graph, sourceBranchName);
    if (hasConflict) {
      this.conflict = {
        sourceBranch: sourceBranchName,
        targetBranch: activeBranch?.name || 'unknown',
        conflictingFiles: ['src/utils.js', 'config.json'],
        sourceCommitId: getBranchByName(this.graph, sourceBranchName)?.targetCommitId || '',
        targetCommitId: activeBranch?.targetCommitId || '',
      };
      this.pendingMergeSource = sourceBranchName;
      this.state = 'ConflictDetected';
      const op = this.makeOp('merge', `git merge ${sourceBranchName}`, false, `CONFLICT: Merge conflict detected`);
      this.operations.push(op);
      return { graph: this.graph, state: this.state, conflict: this.conflict, operation: op };
    }
    this.graph = newGraph;
    const op = this.makeOp('merge', `git merge ${sourceBranchName}`, true, `Merged '${sourceBranchName}' into ${activeBranch?.name || 'current'}`);
    this.operations.push(op);
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  resolveConflict(): SimulatorResult {
    if (this.state !== 'ConflictDetected' && this.state !== 'Resolving') return this.reject('resolve');
    this.state = 'Resolving';
    if (this.pendingMergeSource) {
      this.graph = resolveConflictAndMerge(this.graph, this.pendingMergeSource);
    }
    const op = this.makeOp('merge', `git add . && git commit`, true, `Conflict resolved and merge completed`);
    this.operations.push(op);
    this.conflict = undefined;
    this.pendingMergeSource = undefined;
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  abortConflict(): SimulatorResult {
    if (this.state !== 'ConflictDetected' && this.state !== 'Resolving') return this.reject('abort');
    this.state = 'Aborting';
    const op = this.makeOp('merge', `git merge --abort`, true, `Merge aborted`);
    this.operations.push(op);
    this.conflict = undefined;
    this.pendingMergeSource = undefined;
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  rebase(sourceBranchName: string): SimulatorResult {
    if (this.state !== 'Idle') return this.reject('rebase');
    this.state = 'Rebasing';
    const activeBranch = getActiveBranch(this.graph);
    const { graph: newGraph, hasConflict } = rebaseBranch(this.graph, sourceBranchName);
    if (hasConflict) {
      this.conflict = {
        sourceBranch: sourceBranchName,
        targetBranch: activeBranch?.name || 'unknown',
        conflictingFiles: ['src/app.js'],
        sourceCommitId: '',
        targetCommitId: '',
      };
      this.state = 'ConflictDetected';
      const op = this.makeOp('rebase', `git rebase ${sourceBranchName}`, false, `CONFLICT: Rebase conflict detected`);
      this.operations.push(op);
      return { graph: this.graph, state: this.state, conflict: this.conflict, operation: op };
    }
    this.graph = newGraph;
    const op = this.makeOp('rebase', `git rebase ${sourceBranchName}`, true, `Rebased '${sourceBranchName}'`);
    this.operations.push(op);
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  cherryPick(commitHash: string): SimulatorResult {
    if (this.state !== 'Idle') return this.reject('cherry-pick');
    this.state = 'CherryPicking';
    const { graph: newGraph, hasConflict } = cherryPickCommit(this.graph, commitHash);
    if (hasConflict) {
      this.conflict = {
        sourceBranch: 'unknown',
        targetBranch: getActiveBranch(this.graph)?.name || 'unknown',
        conflictingFiles: ['src/module.js'],
        sourceCommitId: '',
        targetCommitId: '',
      };
      this.state = 'ConflictDetected';
      const op = this.makeOp('cherry-pick', `git cherry-pick ${commitHash}`, false, `CONFLICT: Cherry-pick conflict detected`);
      this.operations.push(op);
      return { graph: this.graph, state: this.state, conflict: this.conflict, operation: op };
    }
    this.graph = newGraph;
    const op = this.makeOp('cherry-pick', `git cherry-pick ${commitHash}`, true, `Cherry-picked commit ${commitHash}`);
    this.operations.push(op);
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  tag(tagName: string): SimulatorResult {
    if (this.state !== 'Idle') return this.reject('tag');
    this.state = 'Tagging';
    this.graph = addTag(this.graph, tagName);
    const op = this.makeOp('tag', `git tag ${tagName}`, true, `Created tag '${tagName}'`);
    this.operations.push(op);
    this.state = 'Idle';
    return { graph: this.graph, state: this.state, operation: op };
  }

  reset(graph?: GitGraphData): void {
    this.graph = graph || createEmptyGraph('New Repository');
    this.state = 'Idle';
    this.conflict = undefined;
    this.pendingMergeSource = undefined;
    this.operations = [];
  }

  loadGraph(graph: GitGraphData): void {
    this.graph = graph;
    this.state = 'Idle';
    this.conflict = undefined;
    this.pendingMergeSource = undefined;
  }

  private reject(opName: string): SimulatorResult {
    return {
      graph: this.graph,
      state: this.state,
      operation: this.makeOp(opName as any, `git ${opName}`, false, `Cannot ${opName} in state '${this.state}'`),
    };
  }

  private makeOp(type: OperationRecord['type'], command: string, success: boolean, message: string): OperationRecord {
    return { id: `op_${Date.now()}_${opCounter++}`, type, command, timestamp: Date.now(), success, message };
  }
}
