import {requireActor} from '@/lib/session';
import {checkOrigin,isPublicDemo,respondError,WorkspaceError} from '@/lib/store';
import {aiComplete,aiConfigured,AiUnavailable,type AiMessage} from '@/lib/ai-connectors';
import {LIMITS,clientKey,consume,tooMany} from '@/lib/rate-limit';
import {localizeProposal,rawProposals,type ProposalView,type UiLang} from '@/lib/pm-workspace';
import internalResearch from '@/lib/pm-research-internal.json';
export const runtime='nodejs';
export const dynamic='force-dynamic';

const one=(v:unknown,max:number)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,max):'';
const internalLabel=/평가\s*(?:근거|완료)|(?:확인|조사)\s*범위|근거\s*확인율|신뢰도|검증률|\b(?:assessment (?:basis|complete[d]?)|(?:review|research|evidence|verification) (?:coverage|scope)|confidence (?:scores?|levels?|ratings?)|verification rates?|reliability scores?)\b/i;
const publicCopy=(value:unknown,max:number)=>{
 const normalized=one(value,Math.max(max,typeof value==='string'?value.length:0));
 return internalLabel.test(normalized)?'':normalized.slice(0,max);
};
const list=(v:unknown,max:number,len:number)=>Array.isArray(v)?v.map(x=>publicCopy(x,len)).filter(Boolean).slice(0,max):null;
const editable=['title','problem','feature','how','flow','success','validation'] as const;
const {meta:pmMeta}=internalResearch;

function parseJson(text:string):unknown{
 const raw=text.trim().replace(/^```(?:json)?/i,'').replace(/```$/,'').trim();
 try{return JSON.parse(raw);}catch{const a=raw.indexOf('{'),b=raw.lastIndexOf('}');if(a>=0&&b>a){try{return JSON.parse(raw.slice(a,b+1));}catch{return null;}}return null;}
}

function coerceCurrent(base:ProposalView,raw:unknown):ProposalView{
 if(!raw||typeof raw!=='object')return base;
 const c=raw as Record<string,unknown>;if(c.id!==base.id)return base;
 const how=list(c.how,3,110);
 return {...base,
  title:publicCopy(c.title,80)||base.title,
  problem:publicCopy(c.problem,180)||base.problem,
  feature:publicCopy(c.feature,180)||base.feature,
  how:how&&how.length?how:base.how,
  flow:publicCopy(c.flow,110)||base.flow,
  success:publicCopy(c.success,80)||base.success,
  validation:publicCopy(c.validation,80)||base.validation,
 };
}

function merge(base:ProposalView,patch:unknown):ProposalView{
 const p=(patch&&typeof patch==='object'?patch:{}) as Record<string,unknown>;
 const pr=(p.proposal&&typeof p.proposal==='object'?p.proposal:{}) as Record<string,unknown>;
 const next={...base};
 const title=publicCopy(pr.title,80);if(title)next.title=title;
 const problem=publicCopy(pr.problem,180);if(problem)next.problem=problem;
 const feature=publicCopy(pr.feature,180);if(feature)next.feature=feature;
 const how=list(pr.how,3,110);if(how&&how.length)next.how=how;
 const flow=publicCopy(pr.flow,110);if(flow)next.flow=flow;
 const success=publicCopy(pr.success,80);if(success)next.success=success;
 const validation=publicCopy(pr.validation,80);if(validation)next.validation=validation;
 return next;
}

function changedFields(a:ProposalView,b:ProposalView){
 return editable.filter(key=>key==='how'?a.how.join('|')!==b.how.join('|'):a[key]!==b[key]);
}

export async function POST(request:Request){try{
 checkOrigin(request);const actor=await requireActor();if(!['Owner','Editor','Reviewer'].includes(actor.role))throw new WorkspaceError('forbidden',403);
 const limit=consume(clientKey(request,actor.id)+':pm-agent',isPublicDemo()?LIMITS.publicAi:LIMITS.ai);if(!limit.ok)return tooMany(limit.retryAfter);
 const body=await request.json();
 const proposalId=one(body.proposalId,80);
 const instruction=one(body.instruction,3600);
 const lang:UiLang=body.lang==='ko'?'ko':'en';
 if(!instruction)throw new WorkspaceError('invalidInput',400);
 const context=publicCopy(body.context,1200);
 const historyIn=Array.isArray(body.history)?(body.history as unknown[]).slice(-12).map(item=>{const h=item&&typeof item==='object'?item as Record<string,unknown>:{};return {role:h.role==='agent'?'agent':'user',text:publicCopy(h.text,900)};}).filter(h=>h.text):[];
 const raw=rawProposals.find(x=>x.id===proposalId);
 const passed=body.current as ProposalView|undefined;
 const generated=!raw&&passed&&typeof passed==='object'&&passed.id===proposalId&&typeof passed.title==='string'&&typeof passed.problem==='string'&&Array.isArray(passed.how)?passed:null;
 if(!raw&&!generated)throw new WorkspaceError('notFound',404);
 const base=raw?localizeProposal(raw,lang):generated as ProposalView;
 const current=coerceCurrent(base,body.current);
 if(!aiConfigured())throw new WorkspaceError('modelUnavailable',503);
 const korean=lang==='ko';
 const system=`You are the AI Agent on the Product Research page of a PM workspace for the ${pmMeta.role} role at ${pmMeta.brand}. Help the user design one product change based on the current blueprint.
Reply with ONE JSON object only, no markdown. Use exactly one of these two shapes.
1) The user asks a question, asks for an explanation, or is chatting: {"answer":string}
   Answer in at most two short sentences using the supplied blueprint and facts. Change nothing.
2) The user asks to change, add, rename or confirm something, or is answering your questions about the card: {"proposal":{...},"summary":string}
Write natural ${korean?'Korean':'English'} in every field, including the chat reply.
Never invent numbers, names, dates or URLs. Describe planned features as proposals, and experiment metrics as things to measure.
All output is user-facing. Omit source names and counts, third-party review ratings, and all internal assessment details including coverage, verification, and confidence.
"proposal" may contain only: "title"?, "problem"?, "feature"?, "how"? (string[]), "flow"?, "success"?, "validation"?.
Rules for "proposal":
- Use plain words and complete thoughts. State what the user sees or can do. Give each option a distinct action or outcome.
- Keep each value on one line. Use a short title, one sentence each for the problem and feature, and up to three concise steps for how it works.
- "flow" uses arrows: step → step → step. Keep the same language as the current card.
- Update only the fields the request asks for; keep every other field exactly as it is.
- "summary" is one short sentence, in the same language, naming what changed.
- Do not mention the instruction, the model or that something was updated.
- If nothing in the card should change, use shape 1 and say so.`;
 const pickedNote=(context||historyIn.length)?'\nThe conversation continues from earlier turns. context lists the options the user already picked; history is the earlier exchange, oldest first. Stay consistent with those choices and with your earlier answers, and do not restart or repeat the whole conversation.':'';
 const user=JSON.stringify({instruction,context:context||undefined,history:historyIn.length?historyIn:undefined,facts:pmMeta.facts.map(x=>x[lang]),current});
 const messages:AiMessage[]=[{role:'system',content:system+pickedNote},{role:'user',content:user}];
 const headers={'Cache-Control':'private, no-store'};
 try{
  const result=await aiComplete({messages,json:true,maxTokens:1200,temperature:0.3,totalBudgetMs:40000,timeoutMs:22000,accept:(text)=>parseJson(text)!==null});
  const parsed=parseJson(result.text);
  if(!parsed||typeof parsed!=='object')throw new WorkspaceError('modelUnavailable',503);
  const p=parsed as Record<string,unknown>;
  const answer=publicCopy(p.answer,360);
  const summary=publicCopy(p.summary,200);
  const hasProposal=!!p.proposal&&typeof p.proposal==='object'&&Object.keys(p.proposal as Record<string,unknown>).length>0;
  const next=hasProposal?merge(current,p):null;
  const changed=next?changedFields(current,next):[];
  if(next&&changed.length)return Response.json({proposal:next,changed,summary:summary||undefined},{headers});
  if(answer)return Response.json({answer,changed:[]},{headers});
  if(summary||hasProposal)return Response.json({answer:summary,changed:[]},{headers});
  throw new WorkspaceError('modelUnavailable',503);
 }catch(e){
  if(e instanceof AiUnavailable)throw new WorkspaceError('modelUnavailable',503);
  throw e;
 }
}catch(e){return respondError(e)}}
