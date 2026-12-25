import data from '../../public/data/pm-workspace.json';
export type UiLang = 'en' | 'ko';
export type L = { en: string; ko: string };
export type PlanTaskSeed = { id: string; en: string; ko: string; kind: string; phase: number; start: number; end: number; stepsEn: string[]; stepsKo: string[] };
export type CompetitorView = { name: string; domain: string; logo: string };

export type BriefItemKind = 'must' | 'later' | 'target' | 'rule' | 'step' | 'note';
export type BriefItemView = { id: string; kind: BriefItemKind; label: string };
export type BriefCardView = {
  id: string; title: string; sub: string; desc: string;
  pillLabel: string; pillValue: string;
  listLabel: string; cardTitle: string; cardDesc?: string;
  items: BriefItemView[];
};
export type BriefRiskView = { id: string; risk: string; fix: string };
export type BriefView = { cards: BriefCardView[]; risks: BriefRiskView[] };
type RawBriefItem = { kind?: string; label: L };
type RawBriefCard = { id: string; title: L; sub: L; desc: L; pillLabel: L; pillValue: L; listLabel: L; cardTitle: L; cardDesc?: L; items: RawBriefItem[] };
type RawBrief = { cards: RawBriefCard[]; risks: { risk: L; fix: L }[] };

export type FlowNodeType = 'page' | 'action' | 'logic' | 'automation' | 'external';
export type FlowNodeView = { id: string; type: FlowNodeType; label: string; note?: string; desc?: string; x: number; y: number; w: number; h: number };
export type FlowSide = 'l' | 'r' | 't' | 'b';
export type FlowEdgeTone = 'flow' | 'fail' | 'sync';
export type FlowEdgeView = { from: string; to: string; fs?: FlowSide; ts?: FlowSide; via?: [number, number][]; tone?: FlowEdgeTone; mark?: 'yes' | 'no'; label?: string };
type FlowStep<T> = { title: T; description: T };
export type UserFlowView = { width: number; height: number; outcome?: string; steps?: FlowStep<string>[]; nodes: FlowNodeView[]; edges: FlowEdgeView[] };
type RawFlowNode = { id: string; type: FlowNodeType; label: L; note?: L; desc?: L; x: number; y: number; w: number; h: number };
type RawFlowEdge = { from: string; to: string; fs?: FlowSide; ts?: FlowSide; via?: [number, number][]; tone?: FlowEdgeTone; mark?: 'yes' | 'no'; label?: L };
type RawUserFlow = { width: number; height: number; outcome?: L; steps?: FlowStep<L>[]; nodes: RawFlowNode[]; edges: RawFlowEdge[] };

export type ReviewView = { quote: string; source: string; url: string; domain: string; logo: string };
type RawReview = { quote: L; source: string; url: string; domain?: string; logo?: string };
export type OpportunityView = { heading: string; problem: string; opportunity: string; detail: string };
export type ChainOptionView = { title: string; body: string };
export type ChainQuestionView = { prompt: string; options: ChainOptionView[] };
type RawOpportunity = { heading: L; problem: L; opportunity: L; detail?: L };
type RawChainQuestion = { prompt: L; options: { title: L; body: L }[] };
export type CrewIntegration = 'models' | 'issues' | 'pdf' | 'slack' | 'notion' | 'gmail' | 'calendar' | 'scheduled' | 'googleanalytics' | 'posthog' | 'sentry' | 'grafana';
export type CrewIcon = 'play' | 'retry' | 'file' | 'shield' | 'send' | 'wallet' | 'chart' | 'flask' | 'funnel' | 'agent';
export type CrewNodeView = { id: string; name: string; sub?: string; activity: string; field?: CrewField; icon?: CrewIcon; integration?: CrewIntegration; children?: CrewNodeView[] };
export type CrewView = { root?: CrewNodeView; children: CrewNodeView[] };
type CrewField = 'feature' | 'problem' | 'validation' | 'success';
type RawCrewNode = { id: string; name?: L; sub?: L; activity?: L; field?: CrewField; icon?: CrewIcon; integration?: CrewIntegration; children?: RawCrewNode[] };
type RawCrew = { root?: RawCrewNode; children?: RawCrewNode[] };
export type RawProposal = { id: string; topic: L; title: L; problem: L; feature: L; how: L[]; flow: L; success: L; validation: L; icon: string; competitors: CompetitorView[]; planTask: PlanTaskSeed; reviews?: RawReview[]; opportunity?: RawOpportunity; chain?: RawChainQuestion[]; brief?: RawBrief; userFlow?: RawUserFlow; crew?: RawCrew; tracking?: RawCrew };
export type ProposalView = { id: string; topic: string; title: string; problem: string; feature: string; how: string[]; flow: string; success: string; validation: string; icon: string; competitors: CompetitorView[]; planTask: PlanTaskSeed; reviews: ReviewView[]; opportunity: OpportunityView; chain: ChainQuestionView[]; brief?: BriefView; userFlow?: UserFlowView; crew?: CrewView; tracking?: CrewView };
const pick = (value: L, lang: UiLang) => (lang === 'ko' ? value.ko || value.en : value.en || value.ko);
const briefKinds: BriefItemKind[] = ['must', 'later', 'target', 'rule', 'step', 'note'];
const flowNodeTypes: FlowNodeType[] = ['page', 'action', 'logic', 'automation', 'external'];

function localizeBrief(raw: RawBrief | undefined, lang: UiLang): BriefView | undefined {
  if (!raw) return undefined;
  return {
    cards: raw.cards.map((card) => ({
      id: card.id,
      title: pick(card.title, lang),
      sub: pick(card.sub, lang),
      desc: pick(card.desc, lang),
      pillLabel: pick(card.pillLabel, lang),
      pillValue: pick(card.pillValue, lang),
      listLabel: pick(card.listLabel, lang),
      cardTitle: pick(card.cardTitle, lang),
      ...(card.cardDesc ? { cardDesc: pick(card.cardDesc, lang) } : {}),
      items: card.items.map((item, index) => ({
        id: card.id + '-' + index,
        kind: briefKinds.includes(item.kind as BriefItemKind) ? (item.kind as BriefItemKind) : 'note',
        label: pick(item.label, lang),
      })),
    })),
    risks: raw.risks.map((risk, index) => ({ id: 'risk-' + index, risk: pick(risk.risk, lang), fix: pick(risk.fix, lang) })),
  };
}

function localizeUserFlow(raw: RawUserFlow | undefined, lang: UiLang): UserFlowView | undefined {
  if (!raw) return undefined;
  return {
    width: raw.width,
    height: raw.height,
    ...(raw.outcome ? { outcome: pick(raw.outcome, lang) } : {}),
    ...(raw.steps ? { steps: raw.steps.map(step => ({
      title: pick(step.title, lang),
      description: pick(step.description, lang),
    })) } : {}),
    nodes: raw.nodes.map((node) => ({
      id: node.id,
      type: flowNodeTypes.includes(node.type) ? node.type : 'page',
      label: pick(node.label, lang),
      ...(node.note ? { note: pick(node.note, lang) } : {}),
      ...(node.desc ? { desc: pick(node.desc, lang) } : {}),
      x: node.x, y: node.y, w: node.w, h: node.h,
    })),
    edges: raw.edges.map((edge) => ({
      from: edge.from, to: edge.to,
      ...(edge.fs ? { fs: edge.fs } : {}),
      ...(edge.ts ? { ts: edge.ts } : {}),
      ...(edge.via ? { via: edge.via } : {}),
      ...(edge.tone ? { tone: edge.tone } : {}),
      ...(edge.mark ? { mark: edge.mark } : {}),
      ...(edge.label ? { label: pick(edge.label, lang) } : {}),
    })),
  };
}

function localizeCrewNode(raw: RawCrewNode, lang: UiLang, fields: Record<CrewField, string>): CrewNodeView {
  const children = raw.children && raw.children.length ? raw.children.map((child) => localizeCrewNode(child, lang, fields)) : undefined;
  return {
    id: raw.id,
    name: raw.name ? pick(raw.name, lang) : raw.id,
    ...(raw.sub ? { sub: pick(raw.sub, lang) } : {}),
    activity: raw.field ? fields[raw.field] || '' : raw.activity ? pick(raw.activity, lang) : '',
    ...(raw.field ? { field: raw.field } : {}),
    ...(raw.icon ? { icon: raw.icon } : {}),
    ...(raw.integration ? { integration: raw.integration } : {}),
    ...(children ? { children } : {}),
  };
}
function localizeCrew(raw: RawCrew | undefined, lang: UiLang, fields: Record<CrewField, string>): CrewView | undefined {
  if (!raw) return undefined;
  return {
    ...(raw.root ? { root: localizeCrewNode(raw.root, lang, fields) } : {}),
    children: (raw.children ?? []).map((child) => localizeCrewNode(child, lang, fields)),
  };
}
export const rawProposals = data.proposals as unknown as RawProposal[];
export const researchBriefing = data.briefing;
export function localizeProposal(raw: RawProposal, lang: UiLang): ProposalView {
  const topic = pick(raw.topic, lang);
  const title = pick(raw.title, lang);
  const problem = pick(raw.problem, lang);
  const feature = pick(raw.feature, lang);
  const flow = pick(raw.flow, lang);
  const success = pick(raw.success, lang);
  const validation = pick(raw.validation, lang);
  const fields: Record<CrewField, string> = { feature, problem, validation, success };
  return {
    id: raw.id,
    topic,
    title,
    problem,
    feature,
    how: raw.how.map((x) => pick(x, lang)),
    flow,
    success,
    validation,
    icon: raw.icon,
    competitors: raw.competitors,
    planTask: raw.planTask,
    reviews: (raw.reviews ?? []).map((r) => ({ quote: pick(r.quote, lang), source: r.source, url: r.url, domain: r.domain ?? '', logo: r.logo ?? '' })),
    opportunity: raw.opportunity ? { heading: pick(raw.opportunity.heading, lang), problem: pick(raw.opportunity.problem, lang), opportunity: pick(raw.opportunity.opportunity, lang), detail: raw.opportunity.detail ? pick(raw.opportunity.detail, lang) : pick(raw.opportunity.problem, lang) + ' ' + pick(raw.opportunity.opportunity, lang) } : { heading: title, problem, opportunity: feature, detail: problem + ' ' + feature },
    chain: (raw.chain ?? []).map((question) => ({ prompt: pick(question.prompt, lang), options: (question.options ?? []).map((option) => ({ title: pick(option.title, lang), body: pick(option.body, lang) })) })),
    ...(raw.brief ? { brief: localizeBrief(raw.brief, lang) } : {}),
    ...(raw.userFlow ? { userFlow: localizeUserFlow(raw.userFlow, lang) } : {}),
    ...(raw.crew ? { crew: localizeCrew(raw.crew, lang, fields) } : {}),
    ...(raw.tracking ? { tracking: localizeCrew(raw.tracking, lang, fields) } : {}),
  };
}
export function proposalList(lang: UiLang): ProposalView[] {
  return rawProposals.map((raw) => localizeProposal(raw, lang));
}
