import React, { useMemo } from 'react';
import { LayoutResult, LayoutNode } from './LayoutEngine';
import { GitGraphData } from '@/engine/model/types';

interface TopologyRendererProps {
  layout: LayoutResult;
  graph: GitGraphData;
  selectedCommitId: string | null;
  onSelectCommit: (id: string | null) => void;
  width: number;
  height: number;
}

const NODE_RADIUS = 12;

function bezierPath(x1: number, y1: number, x2: number, y2: number, isMergeEdge: boolean = false): string {
  const midX = (x1 + x2) / 2;
  const dy = y2 - y1;
  if (isMergeEdge && Math.abs(dy) > 10) {
    const offset = Math.min(40, Math.abs(dy) / 2);
    const sign = dy > 0 ? 1 : -1;
    return `M ${x1} ${y1} C ${midX} ${y1 + sign * offset}, ${midX} ${y2 - sign * offset}, ${x2} ${y2}`;
  }
  return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
}

interface EdgeInfo {
  key: string;
  from: LayoutNode;
  to: LayoutNode;
  color: string;
  isMergeEdge: boolean;
  isPrimaryParent: boolean;
}

function buildEdges(layout: LayoutResult, graph: GitGraphData): EdgeInfo[] {
  const nodeMap = new Map<string, LayoutNode>();
  for (const n of layout.nodes) nodeMap.set(n.commitId, n);

  const edges: EdgeInfo[] = [];
  for (const node of layout.nodes) {
    const commit = graph.commits.get(node.commitId);
    if (!commit) continue;
    node.parentIds.forEach((pid, idx) => {
      const parent = nodeMap.get(pid);
      if (!parent) return;
      const isMergeEdge = idx >= 1 || parent.branchId !== node.branchId;
      edges.push({
        key: `${pid}-${node.commitId}-${idx}`,
        from: parent,
        to: node,
        color: idx === 0 ? node.branchColor : parent.branchColor,
        isMergeEdge,
        isPrimaryParent: idx === 0,
      });
    });
  }
  return edges.sort((a, b) => (a.isMergeEdge ? 1 : 0) - (b.isMergeEdge ? 1 : 0));
}

export const TopologyRenderer: React.FC<TopologyRendererProps> = ({
  layout,
  graph,
  selectedCommitId,
  onSelectCommit,
  width,
  height,
}) => {
  const edges = useMemo(() => buildEdges(layout, graph), [layout, graph]);
  const nodeMap = useMemo(() => {
    const m = new Map<string, LayoutNode>();
    for (const n of layout.nodes) m.set(n.commitId, n);
    return m;
  }, [layout]);
  const tagsByCommit = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const t of graph.tags.values()) {
      const existing = m.get(t.targetCommitId) || [];
      m.set(t.targetCommitId, [...existing, t.name]);
    }
    return m;
  }, [graph]);

  return (
    <svg
      width={width}
      height={height}
      className="select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelectCommit(null);
      }}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="8"
          markerHeight="6"
          refX="6"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" fill="#30363D" opacity="0.5" />
        </marker>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="lane-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#161B22" stopOpacity="0" />
          <stop offset="50%" stopColor="#161B22" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#161B22" stopOpacity="0" />
        </linearGradient>
      </defs>

      {layout.lanes.map((lane) => (
        <g key={`lane-${lane.branchId}`}>
          <rect
            x={0}
            y={lane.y - 30}
            width={width}
            height={60}
            fill="url(#lane-gradient)"
            opacity={lane.isActive ? 0.6 : 0.3}
          />
          <line
            x1={0}
            y1={lane.y}
            x2={width}
            y2={lane.y}
            stroke={lane.color}
            strokeOpacity={lane.isActive ? 0.2 : 0.1}
            strokeWidth={2}
            strokeDasharray="4 6"
          />
          <g>
            <rect
              x={4}
              y={lane.y - 14}
              width={Math.max(80, lane.branchName.length * 8 + 24)}
              height={28}
              rx={6}
              fill="#161B22"
              stroke={lane.color}
              strokeOpacity={lane.isActive ? 0.6 : 0.3}
              strokeWidth={1}
            />
            <text
              x={14}
              y={lane.y + 4}
              fill={lane.color}
              fontSize={11}
              fontFamily="'JetBrains Mono', monospace"
              fontWeight={lane.isActive ? 700 : 500}
            >
              {lane.branchName}
            </text>
            {lane.isActive && (
              <circle
                cx={Math.max(94, lane.branchName.length * 8 + 38)}
                cy={lane.y}
                r={4}
                fill={lane.color}
              >
                <animate
                  attributeName="r"
                  values="3;5;3"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="1;0.5;1"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
              </circle>
            )}
          </g>
        </g>
      ))}

      {edges.map((e) => (
        <path
          key={e.key}
          d={bezierPath(e.from.x, e.from.y, e.to.x, e.to.y, e.isMergeEdge)}
          fill="none"
          stroke={e.color}
          strokeWidth={e.isMergeEdge ? 2 : 2.5}
          strokeOpacity={e.isMergeEdge ? 0.6 : 0.85}
          strokeDasharray={e.isMergeEdge ? '5 4' : undefined}
          className="transition-all duration-300"
        />
      ))}

      {layout.nodes.map((node) => {
        const isSelected = node.commitId === selectedCommitId;
        const hasTags = tagsByCommit.has(node.commitId);
        const tags = tagsByCommit.get(node.commitId) || [];
        const commit = graph.commits.get(node.commitId);
        const isHead = commit && graph.branches.get(graph.HEAD)?.targetCommitId === commit.id;

        return (
          <g
            key={node.commitId}
            onClick={(ev) => {
              ev.stopPropagation();
              onSelectCommit(isSelected ? null : node.commitId);
            }}
            style={{ cursor: 'pointer' }}
          >
            {isHead && (
              <circle
                cx={node.x}
                cy={node.y}
                r={NODE_RADIUS + 8}
                fill="none"
                stroke={node.branchColor}
                strokeWidth={1}
                strokeOpacity={0.4}
                strokeDasharray="3 3"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from={`0 ${node.x} ${node.y}`}
                  to={`360 ${node.x} ${node.y}`}
                  dur="10s"
                  repeatCount="indefinite"
                />
              </circle>
            )}

            {isSelected && (
              <circle
                cx={node.x}
                cy={node.y}
                r={NODE_RADIUS + 5}
                fill={node.branchColor}
                fillOpacity={0.15}
                stroke={node.branchColor}
                strokeWidth={1.5}
                filter="url(#glow)"
              />
            )}

            {node.isMerge && (
              <rect
                x={node.x - 11}
                y={node.y - 11}
                width={22}
                height={22}
                rx={5}
                fill="#0D1117"
                stroke={node.branchColor}
                strokeWidth={2}
                className="merge-glow"
              />
            )}

            <circle
              cx={node.x}
              cy={node.y}
              r={isSelected ? NODE_RADIUS + 2 : NODE_RADIUS}
              fill={isSelected ? node.branchColor : '#0D1117'}
              stroke={node.branchColor}
              strokeWidth={2.5}
              className="node-appear transition-all duration-200"
            />

            <text
              x={node.x}
              y={node.y + 4}
              textAnchor="middle"
              fill={isSelected ? '#0D1117' : '#C9D1D9'}
              fontSize={9}
              fontFamily="'JetBrains Mono', monospace"
              fontWeight={700}
              pointerEvents="none"
            >
              {node.hash.slice(0, 4)}
            </text>

            {hasTags && tags.map((tagName, i) => (
              <g
                key={`tag-${node.commitId}-${i}`}
                transform={`translate(${node.x + NODE_RADIUS + 6}, ${
                  node.y - 8 - i * 18
                })`}
              >
                <polygon
                  points="0,0 28,0 32,4 28,8 0,8"
                  fill="#E3B341"
                />
                <circle cx={4} cy={4} r={1.2} fill="#0D1117" opacity={0.6} />
                <text
                  x={16}
                  y={6}
                  textAnchor="middle"
                  fill="#0D1117"
                  fontSize={8.5}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight={700}
                >
                  {tagName.length > 8 ? tagName.slice(0, 8) : tagName}
                </text>
              </g>
            ))}

            <title>{`${node.hash} - ${node.message}`}</title>
          </g>
        );
      })}
    </svg>
  );
};
