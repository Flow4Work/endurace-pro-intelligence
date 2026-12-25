'use client';

import {useEffect,useRef,useState,type FormEvent,type KeyboardEvent} from 'react';
import Image from 'next/image';
import {ArrowUp,ClipboardList,Lightbulb,Route} from 'lucide-react';
import {localizeProposal,proposalList,type ProposalView,type RawProposal,type UiLang} from '@/lib/pm-workspace';
import guideJson from '@/lib/pm-agent-findings.json';
import solutionsJson from '@/lib/pm-agent-solutions.json';
import {AiAnswer,type AiAnswerLabels,type AiBlock,type AiSource} from './ai-answer';
import s from './product-research.module.css';
import {ExecutionBlueprint,type BlueprintTab} from './execution-blueprint';

const blueprintTabs:BlueprintTab[]=['work','flow','brief'];
const proposals={en:proposalList('en'),ko:proposalList('ko')};

type Bi={en:string;ko:string};
type AgentSource={name:string;where:string;date:string;url:string;logo?:string;kind?:Bi};
type AgentApproach={letter:string;proposalId:string;title:Bi;rationale:Bi;hint?:Bi;benchmark:{name:string;text:Bi}[]};
type AgentFinding={id:string;letter:string;title:Bi;summary:Bi;quote:Bi;source:AgentSource;why:Bi;approaches:AgentApproach[]};
type AgentGuide={intro:Bi;question:Bi;approachQuestion:Bi;pickProblem?:Bi;otherApproach?:Bi;sourceLabel:Bi;resultLead:Bi;another:Bi;findings:AgentFinding[]};
const guide=guideJson as unknown as AgentGuide;
const findings=guide.findings;
const agentName='Eigent Agent';

const solutionRaws=solutionsJson.proposals as unknown as RawProposal[];
const solutionViews:Record<UiLang,Record<string,ProposalView>>={en:{},ko:{}};
for(const lang of ['en','ko'] as UiLang[])for(const raw of solutionRaws)solutionViews[lang][raw.id]=localizeProposal(raw,lang);

type ChatMessage={id:string;question:string;instruction:string;proposalId:string;current:ProposalView;text:string;state?:'pending'|'error'};

type AgentPick={kind:'finding';findingId:string}|{kind:'approach';findingId:string;letter:string}|{kind:'otherProblem';from?:'header'}|{kind:'text';text:string};
type AgentCard={kind:'problems';heading:boolean}|{kind:'approaches';findingId:string}|{kind:'result';findingId:string;letter:string}|{kind:'chat';message:ChatMessage};
type AgentTurn={id:string;pick?:AgentPick;card:AgentCard};

type Review=ProposalView['reviews'][number];

const reviewId=(f:AgentFinding)=>'src-'+f.id;
const benchmarkId=(f:AgentFinding,a:AgentApproach,i:number)=>'bm-'+f.id+'-'+a.letter+'-'+i;
const sentence=(text:string)=>{const t=text.trim();return t.endsWith('.')?t:t+'.';};

type SavedAgentState={v:1;turns:AgentTurn[];unlocked:string[];overrides:Record<string,ProposalView>;selectedId:string;blueprintTab:BlueprintTab};
const isRecord=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const savedPick=(raw:unknown):AgentPick|undefined=>{
 if(!isRecord(raw))return undefined;
 if(raw.kind==='finding'&&typeof raw.findingId==='string'&&findings.some(f=>f.id===raw.findingId))return {kind:'finding',findingId:raw.findingId};
 if(raw.kind==='approach'&&typeof raw.findingId==='string'&&typeof raw.letter==='string'&&findings.some(f=>f.id===raw.findingId&&f.approaches.some(a=>a.letter===raw.letter)))return {kind:'approach',findingId:raw.findingId,letter:raw.letter};
 if(raw.kind==='otherProblem')return {kind:'otherProblem',from:raw.from==='header'?'header':undefined};
 if(raw.kind==='text'&&typeof raw.text==='string')return {kind:'text',text:raw.text};
 return undefined;
};
const savedMessage=(raw:unknown):ChatMessage|null=>{
 if(!isRecord(raw)||typeof raw.id!=='string'||typeof raw.proposalId!=='string'||typeof raw.question!=='string'||typeof raw.instruction!=='string'||typeof raw.text!=='string')return null;
 if(!isRecord(raw.current)||typeof raw.current.id!=='string'||typeof raw.current.title!=='string'||!Array.isArray(raw.current.how))return null;
 const state=raw.state==='error'||raw.state==='pending'?'error':undefined;
 return {id:raw.id,question:raw.question,instruction:raw.instruction,proposalId:raw.proposalId,current:raw.current as unknown as ProposalView,text:raw.text,state};
};
const savedState=(raw:unknown):SavedAgentState|null=>{
 if(!isRecord(raw)||raw.v!==1||!Array.isArray(raw.turns)||!raw.turns.length||raw.turns.length>80)return null;
 const turns:AgentTurn[]=[];
 for(const item of raw.turns){
  if(!isRecord(item)||typeof item.id!=='string'||!isRecord(item.card))continue;
  const card=item.card;
  if(card.kind==='problems')turns.push({id:item.id,pick:savedPick(item.pick),card:{kind:'problems',heading:card.heading===true}});
  else if(card.kind==='approaches'&&typeof card.findingId==='string'&&findings.some(f=>f.id===card.findingId))turns.push({id:item.id,pick:savedPick(item.pick),card:{kind:'approaches',findingId:card.findingId}});
  else if(card.kind==='result'&&typeof card.findingId==='string'&&typeof card.letter==='string'){
   const finding=findings.find(f=>f.id===card.findingId);
   if(finding&&finding.approaches.some(a=>a.letter===card.letter))turns.push({id:item.id,pick:savedPick(item.pick),card:{kind:'result',findingId:card.findingId,letter:card.letter}});
  }else if(card.kind==='chat'){
   const message=savedMessage(card.message);
   if(message)turns.push({id:item.id,pick:savedPick(item.pick),card:{kind:'chat',message}});
  }
 }
 if(!turns.length)return null;
 const baseIds=new Set(proposals.en.map(p=>p.id));
 const unlocked=Array.isArray(raw.unlocked)?raw.unlocked.filter((id):id is string=>typeof id==='string'&&!baseIds.has(id)&&!!solutionViews.en[id]&&!!solutionViews.ko[id]).slice(0,40):[];
 const overrides:Record<string,ProposalView>={};
 if(isRecord(raw.overrides))for(const [key,value] of Object.entries(raw.overrides).slice(0,40)){
  if(!/^(en|ko):[a-z0-9-]{1,60}$/.test(key)||!isRecord(value))continue;
  if(typeof value.id!=='string'||typeof value.title!=='string'||typeof value.problem!=='string'||typeof value.feature!=='string'||!Array.isArray(value.how))continue;
  overrides[key]=value as unknown as ProposalView;
 }
 const blueprintTab:BlueprintTab=raw.blueprintTab==='flow'||raw.blueprintTab==='brief'?raw.blueprintTab:'work';
 return {v:1,turns,unlocked,overrides,selectedId:typeof raw.selectedId==='string'?raw.selectedId:'',blueprintTab};
};

function answerBlocks(text:string):AiBlock[]{
 const blocks:AiBlock[]=[];
 const inline=(line:string)=>{const out:{text:string;bold?:boolean}[]=[];for(const part of line.split(/(\*\*[^*]+\*\*)/g)){if(!part)continue;const m=part.match(/^\*\*([^*]+)\*\*$/);out.push(m?{text:m[1],bold:true}:{text:part});}return out;};
 for(const raw of text.split(/\r?\n/)){
  const line=raw.trim();
  if(!line)continue;
  const bullet=line.match(/^[-•]\s+(.*)$/);
  if(bullet){const last=blocks[blocks.length-1];const item=inline(bullet[1]);if(last&&last.kind==='ul')last.items.push(item);else blocks.push({kind:'ul',items:[item]});}
  else blocks.push({kind:'p',runs:inline(line)});
 }
 return blocks;
}

function sourceParts(review:Review){
 const [name,qualifier]=review.source.split(' · ');
 const rating=/^\d+(?:\.\d+)?\/\d+$/.test(qualifier||'')?qualifier:'';
 const note=rating?'':(qualifier||'');
 const logo=review.logo||(review.domain?'/brands/pm/logo-'+review.domain.replace(/[^a-z0-9]+/gi,'-')+'.png':'');
 return {display:name,rating,note,logo};
}

function SourceCluster({reviews,label}:{reviews:Review[];label:string}){
 const [tip,setTip]=useState<{left:number;top:number;up:boolean}|null>(null);
 const hideRef=useRef<number|null>(null);
 const rowRef=useRef<HTMLDivElement>(null);
 const cancelHide=()=>{if(hideRef.current){window.clearTimeout(hideRef.current);hideRef.current=null;}};
 const open=(trigger:HTMLElement)=>{
  cancelHide();
  const row=rowRef.current;if(!row)return;
  const rowRect=row.getBoundingClientRect(),rect=trigger.getBoundingClientRect();
  const width=256;
  const left=Math.min(Math.max(8,rowRect.left),Math.max(8,window.innerWidth-width-12));
  const est=36+reviews.length*30;
  const up=rect.bottom+10+est>window.innerHeight-8;
  setTip({left,top:up?rect.top-6:rect.bottom+6,up});
 };
 const scheduleHide=()=>{
  cancelHide();
  hideRef.current=window.setTimeout(()=>{setTip(null);hideRef.current=null;},160);
 };
 useEffect(()=>()=>{if(hideRef.current)window.clearTimeout(hideRef.current);},[]);
 const shown:Review[]=[];const seenNames=new Set<string>();
 for(const r of reviews){const d=sourceParts(r).display;if(seenNames.has(d))continue;seenNames.add(d);shown.push(r);if(shown.length===2)break;}
 const rest=reviews.length-shown.length;
 const shownParts=shown.map(sourceParts);
 return <div className={s.sourceRow} ref={rowRef}>
  <span className={s.metaLabel}>{label}</span>
  <span className={s.logoStack} aria-hidden="true">
   {shownParts.map((f,i)=>f.logo?<img key={i} src={f.logo} alt="" width={16} height={16} loading="lazy"/>:<span key={i} className={s.sourceMonogram}>{f.display.slice(0,1).toUpperCase()}</span>)}
  </span>
  <span className={s.sourceNames}>{shownParts.map(f=>f.display).join(', ')}</span>
  {rest>0&&<button type="button" className={s.moreButton} aria-label={`Show all ${reviews.length} sources`} aria-expanded={!!tip}
   onMouseEnter={e=>open(e.currentTarget)} onMouseLeave={scheduleHide} onFocus={e=>open(e.currentTarget)} onBlur={scheduleHide} onClick={e=>open(e.currentTarget)}>…</button>}
  {tip&&<div className={s.tooltip} data-up={tip.up||undefined} role="dialog" aria-label={label} style={{left:tip.left,top:tip.top}} onMouseEnter={cancelHide} onMouseLeave={scheduleHide}>
   <div className={s.tooltipHead}><span>{label}</span><span>{reviews.length}</span></div>
   <ul className={s.tooltipList}>
    {reviews.map((r,i)=>{const f=sourceParts(r);return <li key={i}><a className={s.tooltipItem} href={r.url} target="_blank" rel="noopener noreferrer">
     <span className={s.tooltipLogo} aria-hidden="true">{f.logo?<img src={f.logo} alt="" width={16} height={16} loading="lazy"/>:<span className={s.sourceMonogram}>{f.display.slice(0,1).toUpperCase()}</span>}</span>
     <span className={s.tooltipText}><span className={s.tooltipName}>{f.display}</span>{f.note&&<span className={s.tooltipNote}>{f.note}</span>}</span>
     {f.rating&&<span className={s.tooltipRating}>{f.rating}</span>}
    </a></li>;})}
   </ul>
  </div>}
 </div>;
}

export function ProductResearch({lang,ensureSession}:{lang:UiLang;ensureSession:()=>Promise<unknown>}){
 const t=(en:string,ko:string)=>lang==='ko'?ko:en;
 const baseItems=proposals[lang];
 const [selectedId,setSelectedId]=useState(baseItems[0].id);
 const [blueprintTab,setBlueprintTab]=useState<BlueprintTab>('work');
 const blueprintTabsRef=useRef<(HTMLButtonElement|null)[]>([]);
 const [overrides,setOverrides]=useState<Record<string,ProposalView>>({});
 const [unlocked,setUnlocked]=useState<string[]>([]);
 const [turns,setTurns]=useState<AgentTurn[]>([{id:'t0',card:{kind:'problems',heading:true}}]);
 const [input,setInput]=useState('');
 const [busy,setBusy]=useState(false);
 const lock=useRef(false);
 const messageSequence=useRef(0);
 const turnSequence=useRef(0);
 const threadRef=useRef<HTMLDivElement>(null);
 const [hydrated,setHydrated]=useState(false);
 const loaded=useRef(false);
 const lastSaved=useRef('');
 const saving=useRef<Promise<unknown>>(Promise.resolve());

 const generated=unlocked.map(id=>overrides[lang+':'+id]??solutionViews[lang][id]).filter(Boolean) as ProposalView[];
 const items=[...generated,...baseItems];
 const item=overrides[lang+':'+selectedId]??items.find(proposal=>proposal.id===selectedId)??items[0];

 const labels:AiAnswerLabels={
  copy:t('Copy answer','답변 복사'),
  copied:t('Copied','복사됨'),
  regenerate:t('Regenerate','다시 생성'),
  good:t('Good answer','좋은 답변'),
  bad:t('Bad answer','아쉬운 답변'),
  source:t('Source','출처'),
  related:t('Options','선택지'),
  more:t('more','더보기'),
  answeredIn:t('Answered in ','답변 '),
  seconds:t('s','초'),
  reasons:[
   {id:'inaccurate',label:t('Not accurate','정확하지 않음')},
   {id:'source',label:t('Wrong source','출처가 다름')},
   {id:'long',label:t('Too long','너무 김')},
   {id:'outdated',label:t('Out of date','오래된 정보')},
  ],
 };

 useEffect(()=>{
  const el=threadRef.current;
  if(el)el.scrollTop=el.scrollHeight;
 },[turns,busy]);

 /* Restore what this user already picked and created (survives reload and other devices). */
 useEffect(()=>{
  if(loaded.current)return;
  let alive=true;
  void (async()=>{
   try{
    await ensureSession();
    const res=await fetch('/api/pm-agent/state',{cache:'no-store'});
    if(res.ok){
     const json=await res.json().catch(()=>null) as {state?:unknown}|null;
     const saved=savedState(json?.state);
     if(alive&&saved){
      let nextTurn=0,nextMessage=0;
      for(const turn of saved.turns){
       const t=/^t(\d+)$/.exec(turn.id);if(t)nextTurn=Math.max(nextTurn,Number(t[1]));
       const u=/^u(\d+)$/.exec(turn.id);if(u)nextMessage=Math.max(nextMessage,Number(u[1]));
       if(turn.card.kind==='chat'){const a=/^a(\d+)$/.exec(turn.card.message.id);if(a)nextMessage=Math.max(nextMessage,Number(a[1]));}
      }
      turnSequence.current=nextTurn;
      messageSequence.current=nextMessage;
      const failed=lang==='ko'?'답변을 가져오지 못했습니다. 잠시 뒤 다시 시도해 주세요.':'The answer could not be fetched. Try again in a moment.';
      setTurns(saved.turns.map(turn=>turn.card.kind==='chat'&&turn.card.message.state==='error'&&!turn.card.message.text?{...turn,card:{kind:'chat',message:{...turn.card.message,text:failed}}}:turn));
      setUnlocked(saved.unlocked);
      setOverrides(saved.overrides);
      if(saved.selectedId&&(saved.unlocked.includes(saved.selectedId)||baseItems.some(p=>p.id===saved.selectedId)))setSelectedId(saved.selectedId);
      setBlueprintTab(saved.blueprintTab);
     }
    }
   }catch{}
   if(alive){loaded.current=true;setHydrated(true);}
  })();
  return ()=>{alive=false;};
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[ensureSession]);

 /* Save every pick, created answer and chat edit for this user right away. */
 useEffect(()=>{
  if(!hydrated||!turns.some(turn=>!!turn.pick))return;
  const text=JSON.stringify({v:1,turns,unlocked,overrides,selectedId,blueprintTab});
  if(text===lastSaved.current)return;
  lastSaved.current=text;
  saving.current=saving.current.then(()=>ensureSession())
   .then(()=>fetch('/api/pm-agent/state',{method:'POST',headers:{'Content-Type':'application/json'},body:text,keepalive:text.length<60000}))
   .then(()=>undefined)
   .catch(()=>{if(lastSaved.current===text)lastSaved.current='';});
 },[hydrated,turns,unlocked,overrides,selectedId,blueprintTab,ensureSession]);

 const onBlueprintTabKey=(event:KeyboardEvent<HTMLButtonElement>,index:number)=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const offset=event.key==='ArrowLeft'?-1:1;
  const next=event.key==='Home'?0:event.key==='End'?blueprintTabs.length-1:(index+offset+blueprintTabs.length)%blueprintTabs.length;
  setBlueprintTab(blueprintTabs[next]);
  blueprintTabsRef.current[next]?.focus();
 };

 const findFinding=(id:string)=>findings.find(f=>f.id===id)??null;
 const findApproach=(findingId:string,letter:string)=>findFinding(findingId)?.approaches.find(a=>a.letter===letter)??null;

 const sourcesLabel=t('Sources','출처');
 const shortDate=(date:string)=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);if(!m)return date;return lang==='ko'?m[1]+'.'+m[2]+'.'+m[3]:'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[Number(m[2])-1]+' '+Number(m[3])+', '+m[1];};
 const findingSources=(f:AgentFinding,withBenchmarks:boolean):AiSource[]=>{
  const kind=(f.source.kind?.[lang]??(f.source.where==='GitHub'?t('Issue','이슈'):t('Review','리뷰'))).trim();
  const kindLabel=lang==='ko'?kind:kind.toLowerCase();
  const list:AiSource[]=[{id:reviewId(f),site:f.source.name,title:f.source.where+' '+kindLabel,href:f.source.url,logo:f.source.logo,snippet:f.quote[lang],meta:shortDate(f.source.date)}];
  if(withBenchmarks)for(const a of f.approaches)for(const [i,b] of a.benchmark.entries())list.push({id:benchmarkId(f,a,i),site:b.name,title:b.text[lang]});
  return list;
 };
 const stage0Sources=findings.flatMap(f=>findingSources(f,false));
 const stage0Blocks:AiBlock[]=[
  {kind:'p',runs:[{text:guide.intro[lang]}]},
  {kind:'ul',items:findings.map(f=>[{text:f.title[lang]+': ',bold:true},{text:sentence(f.summary[lang])+' '},{cite:[reviewId(f)]}])},
  {kind:'p',runs:[{text:guide.pickProblem?.[lang]??t('Pick the problem to solve first, and I will draft the solution and blueprint.','먼저 풀 문제를 고르면, 해결안과 실행 설계를 만들어 드립니다.')}]},
 ];
 const problemBlocks:AiBlock[]=[
  {kind:'p',runs:[{text:guide.intro[lang]}]},
  ...findings.map((f):AiBlock=>({kind:'p',runs:[{text:f.title[lang]+': ',bold:true},{text:sentence(f.summary[lang])}]})),
  {kind:'p',runs:[{text:guide.pickProblem?.[lang]??t('Pick the problem to solve first, and I will draft the solution and blueprint.','먼저 풀 문제를 고르면, 해결안과 실행 설계를 만들어 드립니다.')}]},
 ];
 const sentences=(text:string)=>text.replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+/).filter(Boolean);
 const approachHint=(a:AgentApproach)=>a.hint?.[lang]??sentences(a.rationale[lang])[0]??'';
 const pickLead=(kind:'problem'|'approach',letter:string,title:string)=>{
  if(lang==='ko')return kind==='problem'?`해당 [${letter}. ${title}] 한 문제를 고르셨군요.`:`해당 [${letter}. ${title}] 한 해결 방법을 고르셨군요.`;
  return kind==='problem'?`You picked the problem [${letter}. ${title}].`:`You picked the approach [${letter}. ${title}].`;
 };
 const findingBlocks=(finding:AgentFinding,letter:string):AiBlock[]=>[
  {kind:'p',runs:[{text:pickLead('problem',letter,finding.title[lang])}]},
  {kind:'p',runs:[{text:lang==='ko'?`해당 문제는 ${sentence(finding.summary[lang])}`:`Here is the problem: ${sentence(finding.summary[lang])}`}]},
  {kind:'ul',items:sentences(finding.why[lang]).map(line=>[{text:line}])},
  {kind:'p',runs:[{text:guide.approachQuestion[lang]}]},
 ];
 const resultBlocks=(finding:AgentFinding,letter:string):AiBlock[]=>{
  const picked=finding.approaches.find(a=>a.letter===letter);
  if(!picked)return [{kind:'p',runs:[{text:guide.resultLead[lang]}]}];
  const solution=overrides[lang+':'+picked.proposalId]??solutionViews[lang][picked.proposalId];
  const done=lang==='ko'
   ? [
      solution?`왼쪽 제품 기회에 「${solution.title}」 해결안을 추가했어요.`:'왼쪽 제품 기회에 새 해결안을 추가했어요.',
      '가운데 실행 설계에 해결안·사용자 흐름·제품 기획을 열어 두었어요.',
     ]
   : [
      solution?`Added “${solution.title}” to Product opportunities on the left.`:'Added the new solution to Product opportunities on the left.',
      'Opened Solution, User flow and Product brief in the Execution blueprint.',
     ];
  return [
   {kind:'p',runs:[{text:pickLead('approach',letter,picked.title[lang])}]},
   {kind:'p',runs:[{text:lang==='ko'?'해당 방법은 이렇습니다.':'Here is how it works.'}]},
   {kind:'ul',items:sentences(picked.rationale[lang]).map(line=>[{text:line}])},
   {kind:'p',runs:[{text:lang==='ko'?'답변이 만들어졌습니다.':'The answer has been created.',bold:true}]},
   {kind:'ul',items:done.map(line=>[{text:line}])},
  ];
 };
 const plainBlocks=(blocks:AiBlock[])=>blocks.map(block=>block.kind==='p'?block.runs.map(run=>'text' in run?run.text:'').join(''):block.items.map(row=>'- '+row.map(run=>'text' in run?run.text:'').join('')).join('\n')).join('\n');

 const pickText=(pick:AgentPick):string=>{
  switch(pick.kind){
   case 'finding':return findFinding(pick.findingId)?.title[lang]??'';
   case 'approach':return findApproach(pick.findingId,pick.letter)?.title[lang]??'';
   case 'otherProblem':return pick.from==='header'?t('Other problem','다른 문제점'):guide.another[lang];
   default:return pick.text;
  }
 };

 const composeHistory=(list:AgentTurn[],skip?:string)=>{
  const out:{role:'user'|'agent';text:string}[]=[];
  for(const turn of list){
   const card=turn.card;
   if(card.kind==='chat'&&card.message.id===skip)continue;
   if(turn.pick){const text=pickText(turn.pick).trim();if(text)out.push({role:'user',text});}
   if(card.kind==='problems')out.push({role:'agent',text:plainBlocks(card.heading?stage0Blocks:problemBlocks)});
   else if(card.kind==='approaches'){const f=findFinding(card.findingId);if(f)out.push({role:'agent',text:plainBlocks(findingBlocks(f,f.letter))});}
   else if(card.kind==='result'){const f=findFinding(card.findingId);if(f)out.push({role:'agent',text:plainBlocks(resultBlocks(f,card.letter))});}
   else if(card.message.state!=='pending'&&card.message.text)out.push({role:'agent',text:card.message.text});
  }
  return out.slice(-12);
 };

 const composeContext=(list:AgentTurn[])=>{
  const lines:string[]=[];
  const picked=[...list].reverse().find(turn=>turn.card.kind==='approaches'||turn.card.kind==='result');
  if(picked&&(picked.card.kind==='approaches'||picked.card.kind==='result')){
   const f=findFinding(picked.card.findingId);
   if(f)lines.push('Problem the user picked: '+f.title[lang]+' - '+f.summary[lang]);
   if(picked.card.kind==='result'){
    const a=findApproach(picked.card.findingId,picked.card.letter);
    if(a)lines.push('Approach the user picked: '+a.title[lang]+' - '+a.rationale[lang]);
   }
  }
  return lines.join('\n');
 };

 const selectOpportunity=(id:string)=>setSelectedId(id);
 const nextTurnId=()=>'t'+(++turnSequence.current);
 const pickFinding=(next:AgentFinding)=>{
  const id=nextTurnId();
  setTurns(v=>[...v,{id,pick:{kind:'finding',findingId:next.id},card:{kind:'approaches',findingId:next.id}}]);
 };
 const pickApproach=(next:AgentApproach,findingId:string)=>{
  const id=next.proposalId;
  setUnlocked(prev=>[id,...prev.filter(x=>x!==id)]);
  setSelectedId(id);
  setBlueprintTab('work');
  const turnId=nextTurnId();
  setTurns(v=>[...v,{id:turnId,pick:{kind:'approach',findingId,letter:next.letter},card:{kind:'result',findingId,letter:next.letter}}]);
 };
 const askOtherProblem=(from?:'header')=>{
  const id=nextTurnId();
  setTurns(v=>[...v,{id,pick:{kind:'otherProblem',from},card:{kind:'problems',heading:false}}]);
 };
 const hasConversation=turns.some(turn=>!!turn.pick);

 const patchChat=(aiId:string,fn:(m:ChatMessage)=>ChatMessage)=>{
  setTurns(v=>v.map(turn=>turn.card.kind==='chat'&&turn.card.message.id===aiId?{...turn,card:{kind:'chat',message:fn(turn.card.message)}}:turn));
 };
 const runAgent=async(instruction:string,aiId:string,ctx:{proposalId:string;current:ProposalView},history:{role:'user'|'agent';text:string}[],context:string)=>{
  const key=lang+':'+ctx.proposalId;
  try{
   await ensureSession();
   const res=await fetch('/api/pm-agent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({proposalId:ctx.proposalId,instruction,lang,current:ctx.current,context,history})});
   const json=await res.json().catch(()=>null) as {proposal?:ProposalView;answer?:string;summary?:string}|null;
   if(!res.ok||!json)throw new Error('agent');
   if(json.proposal)setOverrides(v=>({...v,[key]:json.proposal as ProposalView}));
   const reply=(json.summary||json.answer||'').trim()||t('Which part of the blueprint would you like to change?','실행 설계에서 어느 부분을 바꿀까요?');
   patchChat(aiId,m=>({...m,text:reply,state:undefined}));
  }catch{
   patchChat(aiId,m=>({...m,text:t('The answer could not be fetched. Try again in a moment.','답변을 가져오지 못했습니다. 잠시 뒤 다시 시도해 주세요.'),state:'error'}));
  }finally{setBusy(false);lock.current=false;}
 };
 const retryMessage=(m:ChatMessage)=>{
  if(lock.current)return;
  lock.current=true;
  setBusy(true);
  patchChat(m.id,x=>({...x,text:'',state:'pending'}));
  void runAgent(m.instruction,m.id,{proposalId:m.proposalId,current:m.current},composeHistory(turns,m.id),composeContext(turns));
 };
 const send=async()=>{
  const text=input.trim();
  if(!text||lock.current||busy)return;
  lock.current=true;
  const n=++messageSequence.current;
  const aiId='a'+n;
  const ctx={proposalId:selectedId,current:item};
  const history=composeHistory(turns);
  const context=composeContext(turns);
  const message:ChatMessage={id:aiId,question:text,instruction:text,proposalId:selectedId,current:item,text:'',state:'pending'};
  setTurns(v=>[...v,{id:'u'+n,pick:{kind:'text',text},card:{kind:'chat',message}}]);
  setInput('');
  setBusy(true);
  await runAgent(text,aiId,ctx,history,context);
 };
 const submit=(e:FormEvent)=>{e.preventDefault();void send();};

 const lastChoice=[...turns].reverse().find(turn=>turn.card.kind==='problems'||turn.card.kind==='approaches'||turn.card.kind==='result');
 const phase=lastChoice?.card.kind==='result'?2:lastChoice?.card.kind==='approaches'?1:0;
 const placeholder=phase===0?t('Ask about these problems…','이 문제들에 대해 질문하기…'):phase===1?t('Ask about these options…','해결 방안에 대해 질문하기…'):t('Request a change…','바꿀 내용을 입력하세요…');

 const cardFor=(turn:AgentTurn)=>{
  const card=turn.card;
  if(card.kind==='problems'){
   const options=findings.map(f=>({id:f.id,text:f.letter+'. '+f.title[lang],hint:f.summary[lang],onSelect:()=>pickFinding(f)}));
   if(card.heading)return <AiAnswer question={guide.question[lang]} label={agentName} sources={stage0Sources} sourcesLabel={sourcesLabel} blocks={stage0Blocks}
    labels={labels}
    related={options}/>;
   return <AiAnswer className={s.reply} label={agentName} blocks={problemBlocks}
    labels={labels}
    related={options}/>;
  }
  if(card.kind==='approaches'){
   const f=findFinding(card.findingId);if(!f)return null;
   return <AiAnswer className={s.reply} label={agentName} blocks={findingBlocks(f,f.letter)}
    labels={labels}
    related={f.approaches.map(a=>({id:a.letter,text:a.letter+'. '+a.title[lang],hint:approachHint(a),onSelect:()=>pickApproach(a,f.id)}))}/>;
  }
  if(card.kind==='result'){
   const f=findFinding(card.findingId);if(!f)return null;
   /* Once the answer is created the card ends there: no option list follows it. */
   return <AiAnswer className={s.reply} label={agentName} blocks={resultBlocks(f,card.letter)} labels={labels}/>;
  }
  const m=card.message;
  return <AiAnswer className={s.reply} label={agentName} blocks={m.state==='pending'?[]:answerBlocks(m.text)} pending={m.state==='pending'} error={m.state==='error'}
   labels={labels}
   related={m.state==='error'?[{id:'retry',text:t('Try again','다시 시도'),onSelect:()=>retryMessage(m)}]:[]}/>;
 };

 return <div className={s.workspace+' pm-workspace'}>
  <div className={s.columns}>
   <aside className={s.col+' '+s.opportunityCol} aria-labelledby="opportunities-heading">
    <h2 id="opportunities-heading" className={s.colHead+' '+s.oppHead}><Lightbulb size={13} aria-hidden="true"/>{t('Product opportunities','제품 기회')}</h2>
    <ul className={s.opportunities}>
     {items.map(p=>{
      return <li key={p.id} className={s.opportunity} data-selected={selectedId===p.id}>
       <button type="button" className={s.opportunityButton} aria-pressed={selectedId===p.id} aria-controls="research-blueprint" onClick={()=>selectOpportunity(p.id)}>
        <Image className={s.oppIcon} src={p.icon} alt="" width={28} height={28} unoptimized/>
        <span className={s.opportunityCopy}>
         <strong>{p.title}</strong>
        </span>
        <span className={s.oppDetail}>{p.opportunity.detail}</span>
       </button>
       {p.reviews.length>0&&<div className={s.oppMeta}>
        <SourceCluster reviews={p.reviews} label={t('Sources','출처')}/>
       </div>}
      </li>;
     })}
    </ul>
   </aside>
   <section id="research-blueprint" className={s.col+' '+s.blueprintCol} aria-labelledby="blueprint-heading">
    <h2 id="blueprint-heading" className={s.colHead}>{t('Execution blueprint','실행 설계')}</h2>
    <div className={s.blueprintTabs} role="tablist" aria-labelledby="blueprint-heading">
     {blueprintTabs.map((tab,index)=><button key={tab} id={'blueprint-tab-'+tab} type="button" role="tab"
      aria-controls={'blueprint-panel-'+tab} aria-selected={blueprintTab===tab} tabIndex={blueprintTab===tab?0:-1}
      ref={element=>{blueprintTabsRef.current[index]=element;}} onClick={()=>setBlueprintTab(tab)}
      onKeyDown={event=>onBlueprintTabKey(event,index)}>
      {tab==='work'?<><Lightbulb size={14} aria-hidden="true"/>{t('Solution','해결안')}</>:tab==='flow'?<><Route size={14} aria-hidden="true"/>{t('User flow','사용자 흐름')}</>:<><ClipboardList size={14} aria-hidden="true"/>{t('Product brief','제품 기획')}</>}
     </button>)}
    </div>
    <ExecutionBlueprint item={item} lang={lang} activeTab={blueprintTab}/>
   </section>
   <section className={s.col+' '+s.chatCol} aria-labelledby="research-agent-heading">
    <div className={s.colHead+' '+s.chatHead}>
     <Image className={s.chatAvatar} src="/brand/agent-mochi.webp" alt="" width={24} height={24} unoptimized/>
     <h2 id="research-agent-heading">{t('AI Agent','AI 에이전트')}</h2>
     {hasConversation&&<button className={s.briefingBack} type="button" onClick={()=>askOtherProblem('header')}>{t('Other problem','다른 문제점')}</button>}
    </div>
    <div className={s.thread} ref={threadRef} aria-live="polite">
     {turns.map(turn=><div key={turn.id} className={s.turn}>
      {turn.pick&&<div className={s.userMessage}>{pickText(turn.pick)}</div>}
      {cardFor(turn)}
     </div>)}
    </div>

    <form className={s.composer} onSubmit={submit}>
     <input id="research-instruction" aria-label={t('Message the AI agent','AI 에이전트에게 메시지')} placeholder={placeholder} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&e.nativeEvent.isComposing)e.preventDefault();}} maxLength={900} disabled={busy}/>
     <button type="submit" className={s.sendButton} aria-label={t('Send message','메시지 보내기')} disabled={busy||!input.trim()}><ArrowUp size={17} aria-hidden="true"/></button>
    </form>
   </section>
  </div>
 </div>;
}
