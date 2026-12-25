import type { FlowEdgeView, FlowNodeView, FlowSide } from './pm-workspace';

export type FlowPoint = [number, number];
export type FlowBounds = { x: number; y: number; w: number; h: number };
export type FlowStage = { width: number; height: number; nodes: Record<string, FlowBounds> };
type FlowRoute = {
  edge: FlowEdgeView;
  index: number;
  fromSide: FlowSide;
  toSide: FlowSide;
  points: FlowPoint[];
  arrow: boolean;
  captionSide?: 'l' | 'r';
  cornerRadius?: number;
};

export const flowVerticalInset = 59;
export const flowCenterX = (node: FlowBounds) => node.x + node.w / 2;
export const flowCenterY = (node: FlowBounds) => node.y + node.h / 2;
const tolerance = .5;
const near = (a: number, b: number) => Math.abs(a - b) < tolerance;

export function flowPositioning(nodes: FlowNodeView[]) {
  const left = Math.min(...nodes.map(flowCenterX));
  const top = Math.min(...nodes.map(flowCenterY));
  const spanX = Math.max(...nodes.map(flowCenterX)) - left || 1;
  const spanY = Math.max(...nodes.map(flowCenterY)) - top || 1;
  return {
    laneX: (x: number) => Math.max(.018, Math.min(.982, .25 + (x - left) / spanX * .5)),
    stageY: (y: number) => (y - top) / spanY,
  };
}

function anchor(node: FlowBounds, side: FlowSide): FlowPoint {
  if (side === 'l') return [node.x, flowCenterY(node)];
  if (side === 'r') return [node.x + node.w, flowCenterY(node)];
  if (side === 't') return [flowCenterX(node), node.y];
  return [flowCenterX(node), node.y + node.h];
}

function defaultSides(from: FlowBounds, to: FlowBounds): [FlowSide, FlowSide] {
  const dx = flowCenterX(to) - flowCenterX(from);
  const dy = flowCenterY(to) - flowCenterY(from);
  if (Math.abs(dy) > Math.abs(dx) * 1.15) return dy > 0 ? ['b', 't'] : ['t', 'b'];
  return dx >= 0 ? ['r', 'l'] : ['l', 'r'];
}

function routePoints(start: FlowPoint, end: FlowPoint, fromSide: FlowSide, toSide: FlowSide, via?: FlowPoint[]): FlowPoint[] {
  if (via?.length) return [start, ...via, end];
  if (near(start[0], end[0]) || near(start[1], end[1])) return [start, end];

  const fromHorizontal = fromSide === 'l' || fromSide === 'r';
  const toHorizontal = toSide === 'l' || toSide === 'r';
  if (fromHorizontal !== toHorizontal) {
    return [start, fromHorizontal ? [end[0], start[1]] : [start[0], end[1]], end];
  }
  if (fromHorizontal) {
    const midX = (start[0] + end[0]) / 2;
    return [start, [midX, start[1]], [midX, end[1]], end];
  }
  const midY = (start[1] + end[1]) / 2;
  return [start, [start[0], midY], [end[0], midY], end];
}

export function buildFlowRoutes(
  edges: FlowEdgeView[],
  stage: FlowStage,
  { laneX, stageY }: ReturnType<typeof flowPositioning>,
): FlowRoute[] {
  const mapPoint = ([x, y]: FlowPoint): FlowPoint => [
    stage.width * laneX(x),
    flowVerticalInset + (stage.height - flowVerticalInset * 2) * stageY(y),
  ];
  return edges.flatMap((edge, index) => {
    const from = stage.nodes[edge.from];
    const to = stage.nodes[edge.to];
    if (!from || !to) return [];
    const [defaultFrom, defaultTo] = defaultSides(from, to);
    const fromSide = edge.fs ?? defaultFrom;
    const toSide = edge.ts ?? defaultTo;
    const points = routePoints(anchor(from, fromSide), anchor(to, toSide), fromSide, toSide, edge.via?.map(mapPoint))
      .filter(([x, y], i, all) => i === 0 || Math.hypot(x - all[i - 1][0], y - all[i - 1][1]) >= tolerance);
    return points.length >= 2 ? [{ edge, index, fromSide, toSide, points, arrow: true }] : [];
  });
}

export function outerReturnLane(route: FlowRoute) {
  const side = route.fromSide;
  if (route.points.length !== 4 || (side !== 'l' && side !== 'r') || side !== route.toSide) return;
  const [start, exit, entry, end] = route.points;
  if (!near(start[1], exit[1]) || !near(entry[1], end[1]) || !near(exit[0], entry[0])) return;
  if (near(exit[1], entry[1])) return;
  const outward = side === 'l' ? -1 : 1;
  if ((exit[0] - start[0]) * outward < tolerance || (entry[0] - end[0]) * outward < tolerance) return;
  return { side, x: exit[0], fromY: exit[1], toY: entry[1] };
}

export function mergeFlowReturns(routes: FlowRoute[]) {
  const groups: { lane: NonNullable<ReturnType<typeof outerReturnLane>>; routes: FlowRoute[] }[] = [];
  for (const route of routes) {
    const lane = outerReturnLane(route);
    if (!lane) continue;
    const group = groups.find(({ lane: other, routes: [first] }) =>
      route.edge.to === first.edge.to && (route.edge.tone ?? 'flow') === (first.edge.tone ?? 'flow')
      && lane.side === other.side && near(lane.x, other.x) && near(lane.toY, other.toY)
      && Math.sign(lane.fromY - lane.toY) === Math.sign(other.fromY - other.toY));
    if (group) group.routes.push(route);
    else groups.push({ lane, routes: [route] });
  }

  const merged = new Map<number, FlowRoute>();
  const junctions: { point: FlowPoint; tone: FlowEdgeView['tone']; index: number }[] = [];
  for (const { lane, routes: group } of groups) {
    if (group.length < 2) continue;
    // The farthest branch already draws the entire shared lane, including its rounded ends.
    const [trunk, ...branches] = group.sort((a, b) =>
      Math.abs(b.points[1][1] - lane.toY) - Math.abs(a.points[1][1] - lane.toY));
    let cornerRadius = 8;
    for (const branch of branches) {
      const point: FlowPoint = [trunk.points[1][0], branch.points[1][1]];
      cornerRadius = Math.min(cornerRadius, Math.abs(point[1] - trunk.points[1][1]), Math.abs(point[1] - lane.toY));
      merged.set(branch.index, { ...branch, points: [branch.points[0], point], arrow: false, captionSide: lane.side });
      junctions.push({ point, tone: branch.edge.tone, index: branch.index });
    }
    merged.set(trunk.index, { ...trunk, captionSide: lane.side, cornerRadius });
  }
  return { routes: routes.map(route => merged.get(route.index) ?? route), junctions };
}
