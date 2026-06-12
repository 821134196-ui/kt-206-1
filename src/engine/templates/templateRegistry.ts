import { BranchStrategy } from '../model/types';

const registry = new Map<string, BranchStrategy>();

export function registerStrategy(strategy: BranchStrategy): void {
  registry.set(strategy.id, strategy);
}

export function getStrategy(id: string): BranchStrategy | undefined {
  return registry.get(id);
}

export function getAllStrategies(): BranchStrategy[] {
  return Array.from(registry.values());
}

export function clearRegistry(): void {
  registry.clear();
}
