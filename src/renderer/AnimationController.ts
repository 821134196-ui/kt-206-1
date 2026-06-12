export interface AnimationState {
  activeAnimations: Map<string, AnimationEntry>;
}

export interface AnimationEntry {
  id: string;
  type: 'pulse' | 'fadeIn' | 'mergeGlow' | 'conflictFlash';
  targetId: string;
  startTime: number;
  duration: number;
  onComplete?: () => void;
}

export function createAnimationController(): AnimationState {
  return { activeAnimations: new Map() };
}

export function addAnimation(
  state: AnimationState,
  entry: AnimationEntry
): AnimationState {
  const newMap = new Map(state.activeAnimations);
  newMap.set(entry.id, entry);
  return { ...state, activeAnimations: newMap };
}

export function removeAnimation(
  state: AnimationState,
  id: string
): AnimationState {
  const newMap = new Map(state.activeAnimations);
  newMap.delete(id);
  return { ...state, activeAnimations: newMap };
}

export function getAnimationProgress(entry: AnimationEntry, currentTime: number): number {
  const elapsed = currentTime - entry.startTime;
  return Math.min(1, Math.max(0, elapsed / entry.duration));
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
