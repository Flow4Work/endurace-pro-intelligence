'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { GitBranch } from 'lucide-react';
import type { FlowEdgeTone, FlowNodeType, UiLang, UserFlowView } from '@/lib/pm-workspace';
import {
  buildFlowRoutes, flowCenterX, flowCenterY, flowPositioning, flowVerticalInset, mergeFlowReturns,
  type FlowBounds, type FlowPoint, type FlowStage,
} from '@/lib/flow-routing';

type NodeShape = 'rect' | 'diamond' | 'circle';
type MeasuredNode = FlowBounds & { shape: NodeShape };
type MeasuredStage = Omit<FlowStage, 'nodes'> & { nodes: Record<string, MeasuredNode> };

const nodeShapes: Record<FlowNodeType, NodeShape> = {
  page: 'rect',
  action: 'rect',
  logic: 'diamond',
  automation: 'circle',
  external: 'rect',
};
const silhouettes = {
  diamond: '50,0 100,50 50,100 0,50',
};

function roundedPath(points: FlowPoint[], maxRadius = 8) {
  let path = 'M ' + points[0].join(' ');
  for (let index = 1; index < points.length - 1; index++) {
    const [ax, ay] = points[index - 1];
    const [x, y] = points[index];
    const [bx, by] = points[index + 1];
    const before = Math.hypot(x - ax, y - ay);
    const after = Math.hypot(bx - x, by - y);
    const radius = Math.min(maxRadius, before / 2, after / 2);
    path += ' L ' + (x - (x - ax) * radius / before) + ' ' + (y - (y - ay) * radius / before);
    path += ' Q ' + x + ' ' + y + ' ' + (x + (bx - x) * radius / after) + ' ' + (y + (by - y) * radius / after);
  }
  return path + ' L ' + points[points.length - 1].join(' ');
}

function edgeCaption(
  points: FlowPoint[], label: string, source: MeasuredNode, captionSide?: 'l' | 'r',
): { x: number; y: number; anchor: 'start' | 'middle' | 'end' } {
  const [from, to] = points;
  if (captionSide) {
    // On narrow stages the label extends over the source tip. Clear its silhouette as well as the line.
    const left = captionSide === 'l';
    const inset = 7;
    const labelWidth = Array.from(label).length * 12;
    const overhang = labelWidth + inset + 3 - Math.abs(from[0] - to[0]);
    const clearance = overhang <= 0 ? 0 : source.shape === 'diamond'
      ? Math.min(source.h / 2, overhang * source.h / source.w)
      : source.h / 2;
    return { x: to[0] + (left ? inset : -inset), y: from[1] - Math.max(14, clearance + 10), anchor: left ? 'start' : 'end' };
  }
  if (Math.abs(from[1] - to[1]) < .5) {
    return { x: (from[0] + to[0]) / 2, y: from[1] - 10, anchor: 'middle' };
  }
  return { x: (from[0] + to[0]) / 2 + 9, y: (from[1] + to[1]) / 2, anchor: 'start' };
}

function useDiagramBounds(flow: UserFlowView, active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [measurement, setMeasurement] = useState<{ flow: UserFlowView; bounds: MeasuredStage }>();
  useLayoutEffect(() => {
    const stage = ref.current;
    if (!stage || !active) return;
    const cards = [...stage.querySelectorAll<HTMLElement>('[data-flow-node]')];
    const measure = () => {
      const base = stage.getBoundingClientRect();
      if (!base.width || !base.height) return;
      const nodes = Object.fromEntries(cards.map(card => {
        const rect = card.getBoundingClientRect();
        const id = card.dataset.flowNode!;
        const type = flow.nodes.find(node => node.id === id)?.type;
        const shape: NodeShape = type ? nodeShapes[type] : 'rect';
        return [id, {
          x: rect.left - base.left, y: rect.top - base.top, w: rect.width, h: rect.height,
          shape,
        }];
      }));
      setMeasurement({ flow, bounds: { width: base.width, height: base.height, nodes } });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    cards.forEach(card => observer.observe(card));
    measure();
    return () => observer.disconnect();
  }, [flow, active]);
  return { ref, bounds: active && measurement?.flow === flow ? measurement.bounds : undefined };
}

export function IncrementalFlow({ flow, lang, active }: { flow: UserFlowView; lang: UiLang; active: boolean }) {
  const t = (en: string, ko: string) => lang === 'ko' ? ko : en;
  const { ref, bounds } = useDiagramBounds(flow, active);

  const positioning = flowPositioning(flow.nodes);
  const { laneX, stageY } = positioning;
  const { routes, junctions } = mergeFlowReturns(bounds ? buildFlowRoutes(flow.edges, bounds, positioning) : []);

  const shapes: [FlowNodeType, string][] = [
    ['page', t('Page', '화면')],
    ['action', t('Action', '사용자 동작')],
    ['logic', t('Decision', '조건 분기')],
    ['automation', t('Automation', '자동 처리')],
    ['external', t('Integration', '외부 연동')],
  ];
  const lines: [FlowEdgeTone, string][] = [
    ['flow', t('Progress', '진행')],
    ['fail', t('Alternate path', '대체 경로')],
    ['sync', t('Automatic', '자동 연결')],
  ];

  return (
    <div className="eb-if ui-acrc" data-wide="">
      <figure className="eb-if__figure" aria-label={t('User flow diagram', '사용자 흐름도')}>
        <div className="eb-if__stage" ref={ref} style={{ '--flow-y-inset': flowVerticalInset + 'px' } as CSSProperties}>
          <svg className="eb-if__diagram" aria-hidden="true" focusable="false">
            {routes.map(({ edge, index, points, arrow, cornerRadius }) => {
              const end = points[points.length - 1];
              const beforeEnd = points[points.length - 2];
              const angle = Math.atan2(end[1] - beforeEnd[1], end[0] - beforeEnd[0]) * 180 / Math.PI;
              return (
                <g key={index} className="eb-if__edge" data-tone={edge.tone ?? 'flow'}>
                  <path className="eb-if__path" d={roundedPath(points, cornerRadius)} />
                  <circle className="eb-if__port" cx={points[0][0]} cy={points[0][1]} r="2.5" />
                  {arrow && <path className="eb-if__arrow" d="M -6 -3.25 L 0 0 L -6 3.25 Z"
                    transform={`translate(${end.join(' ')}) rotate(${angle})`} />}
                </g>
              );
            })}
            {junctions.map(({ index, point, tone }) => (
              <circle key={'junction-' + index} className="eb-if__edge" data-tone={tone ?? 'flow'}
                cx={point[0]} cy={point[1]} r="2.8" fill="var(--flow-edge)" />
            ))}
            {routes.map(({ edge, index, points, captionSide }) => {
              const label = edge.label ?? (edge.mark && (edge.mark === 'yes' ? t('Yes', '예') : t('No', '아니오')));
              const source = bounds?.nodes[edge.from];
              if (!label || !source) return null;
              const caption = edgeCaption(points, label, source, captionSide);
              return <text key={'label-' + index} className="eb-if__edge-label" x={caption.x} y={caption.y}
                textAnchor={caption.anchor} dominantBaseline="central">{label}</text>;
            })}
          </svg>
          {flow.nodes.map(node => {
            const shape = nodeShapes[node.type];
            return (
              <article key={node.id} className="ui-acrc__node eb-if__node" data-type={node.type}
                data-shape={shape} data-flow-node={node.id}
                style={{ '--flow-x': laneX(flowCenterX(node)) * 100 + '%', '--flow-y': stageY(flowCenterY(node)) } as CSSProperties}>
                {shape === 'rect' ? (
                  <>
                    <div className="ui-acrc__top">
                      <span className="ui-acrc__name">{node.label}</span>
                    </div>
                    {node.note && <p className="ui-acrc__act">{node.note}</p>}
                  </>
                ) : (
                  <>
                    <svg className="eb-if__silhouette" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      {shape === 'circle' ? <circle cx="50" cy="50" r="50" /> : <polygon points={silhouettes[shape]} />}
                    </svg>
                    <div className="eb-if__shape-copy">
                      <span className="ui-acrc__name">{node.label}</span>
                      {node.note && <p className="ui-acrc__act">{node.note}</p>}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
        <figcaption className="eb-if__key" aria-label={t('Diagram key', '흐름도 범례')}>
          <ul>
            {shapes.filter(([type]) => flow.nodes.some(node => node.type === type)).map(([type, label]) => {
              const shape = nodeShapes[type];
              return <li key={type}>
                <span className="eb-if__key-icon" data-type={type} data-shape={shape}>
                  {shape === 'rect' ? <span className="eb-if__key-box" aria-hidden="true" /> : (
                    <svg width={shape === 'circle' ? 13 : 14} height="13" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      {shape === 'circle' ? <circle cx="50" cy="50" r="50" /> : <polygon points={silhouettes[shape]} />}
                    </svg>
                  )}
                </span>{label}
              </li>;
            })}
          </ul>
          <ul>
            {lines.filter(([tone]) => flow.edges.some(edge => (edge.tone ?? 'flow') === tone)).map(([tone, label]) => (
              <li key={tone}><i className="eb-if__swatch" data-tone={tone} aria-hidden="true" />{label}</li>
            ))}
          </ul>
        </figcaption>
      </figure>
      <section className="eb-if__guide" aria-label={t('How the flow works', '흐름 설명')}>
        <h3 className="eb-bartitle"><GitBranch size={14} aria-hidden="true" />{t('How the flow works', '흐름 설명')}</h3>
        {flow.outcome && <p className="eb-if__outcome">{flow.outcome}</p>}
        {flow.steps?.length ? (
          <ol className="eb-if__steps" role="list">
            {flow.steps.map((step, index) => (
              <li key={step.title} className="ui-acrc__node">
                <div className="ui-acrc__top">
                  <span className="ui-acrc__avatar eb-if__step-number" aria-hidden="true">{index + 1}</span>
                  <strong className="ui-acrc__name">{step.title}</strong>
                </div>
                <p className="ui-acrc__act">{step.description}</p>
              </li>
            ))}
          </ol>
        ) : null}
      </section>
    </div>
  );
}
