'use client';

import {useCallback,useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {ArrowUpRight,ChartLine,ClipboardList,FileText,FlaskConical,Funnel,GitBranch,Play,RotateCcw,Send,ShieldCheck,Wallet} from 'lucide-react';
import type {CrewIcon,CrewIntegration,CrewNodeView,ProposalView,UiLang} from '@/lib/pm-workspace';
type IntegrationKey=Exclude<CrewIntegration,'issues'>;
import researchConfigJson from '@/lib/pm-research-config.json';
import './pm-blueprint.css';
import {IncrementalFlow} from './incremental-flow';
import {ProductBrief} from './product-brief';

type Tone='blue'|'purple'|'cyan'|'green';
type SolutionNode=Omit<CrewNodeView,'children'> & {tone:Tone;children?:SolutionNode[]};
type FeedbackIssue={title:string;url:string};
type RoutePreview={proposalId:string;nodeId:string;play:number};
type FeedbackState={status:'idle'|'loading'|'error'}|{status:'ready';issues:FeedbackIssue[]};

function routeTo(nodes:SolutionNode[],id:string):SolutionNode[]{
  for(const node of nodes){
    if(node.id===id)return [node];
    const tail=node.children&&routeTo(node.children,id);
    if(tail?.length)return [node,...tail];
  }
  return [];
}

const routeLegDuration=820;
const solutionIcons:Record<CrewIcon,ReactNode>={
  play:<Play aria-hidden="true"/>,
  retry:<RotateCcw aria-hidden="true"/>,
  file:<FileText aria-hidden="true"/>,
  shield:<ShieldCheck aria-hidden="true"/>,
  send:<Send aria-hidden="true"/>,
  wallet:<Wallet aria-hidden="true"/>,
  chart:<ChartLine aria-hidden="true"/>,
  flask:<FlaskConical aria-hidden="true"/>,
  funnel:<Funnel aria-hidden="true"/>,
  agent:<img className="eb-agent-avatar" src="/brand/agent-mochi.webp" alt="" width={17} height={17} style={{width:17,height:17,borderRadius:4}}/>,
};
type IntegrationLink={logo:string;href:string;en:string;ko:string};
type ResearchConfig={feedback?:{repo:string;query:string;logo:string;label:{en:string;ko:string};title:{en:string;ko:string};linkLabel?:string};integrations?:Record<string,IntegrationLink>};
const researchConfig=researchConfigJson as ResearchConfig;
const feedbackConfig=researchConfig.feedback??null;
const feedbackSearch=feedbackConfig?'https://github.com/'+feedbackConfig.repo+'/issues?q='+encodeURIComponent('is:issue is:open '+feedbackConfig.query):'';
const integrationLinks:Record<IntegrationKey|string,IntegrationLink>=researchConfig.integrations??{};
type PathLine={key:string;d:string;lc?:string};
type Dot={key:string;x:number;y:number;lc?:string};
type TrackBrace={d:string;left:number;top:number;height:number};

const toneColor:Record<Tone,string>={
  blue:'var(--ui-acrc-blue)',
  purple:'rgba(166, 81, 240, 0.85)',
  cyan:'rgba(20, 179, 240, 0.85)',
  green:'rgba(95, 200, 138, 0.9)',
};

const patterns:Record<string,number[]>={
  lead:[1,1,1,1,0,1,1,1,1],
  planner:[1,1,0,0,1,1,0,1,0],
  builder:[0,1,0,1,1,1,0,1,0],
  evaluator:[1,0,1,0,1,0,1,0,1],
  metric:[0,1,0,0,1,0,0,1,0],
};
const fallbackPatterns:number[][]=[[1,1,0,0,1,1,0,1,0],[0,1,1,0,1,0,1,1,0],[1,0,1,1,1,0,1,0,1],[0,1,0,0,1,0,0,1,0]];
function patternOf(id:string){
  if(patterns[id])return patterns[id];
  let hash=0;
  for(let i=0;i<id.length;i++)hash=(hash*31+id.charCodeAt(i))>>>0;
  return fallbackPatterns[hash%fallbackPatterns.length];
}

function elbow(x1:number,y1:number,x2:number,y2:number){
  const dx=x2-x1;
  if(Math.abs(dx)<1.5)return 'M'+x1+' '+y1+'V'+y2;
  const dir=dx>0?1:-1;
  const room=Math.max(12,y2-y1);
  const bend=y1+Math.max(8,Math.min(20,room*.45));
  const r=Math.min(9,Math.abs(dx)/2,Math.max(2,room/3));
  return 'M'+x1+' '+y1+'V'+(bend-r)+'Q'+x1+' '+bend+' '+(x1+dir*r)+' '+bend+'H'+(x2-dir*r)+'Q'+x2+' '+bend+' '+x2+' '+(bend+r)+'V'+y2;
}

function sameLines(a:PathLine[],b:PathLine[],c:Dot[],d:Dot[]){
  if(a.length!==b.length||c.length!==d.length)return false;
  for(let i=0;i<a.length;i++)if(a[i].key!==b[i].key||a[i].d!==b[i].d||a[i].lc!==b[i].lc)return false;
  for(let i=0;i<c.length;i++)if(c[i].key!==d[i].key||c[i].x!==d[i].x||c[i].y!==d[i].y||c[i].lc!==d[i].lc)return false;
  return true;
}

export type BlueprintTab='work'|'flow'|'brief';

export function ExecutionBlueprint({item,lang,activeTab}:{item:ProposalView;lang:UiLang;activeTab:BlueprintTab}){
  const t=useCallback((en:string,ko:string)=>lang==='ko'?ko:en,[lang]);
  const rootRef=useRef<HTMLDivElement>(null);
  const scrollRef=useRef<HTMLDivElement>(null);
  const treeRef=useRef<HTMLDivElement>(null);
  const panelRef=useRef<HTMLDivElement>(null);
  const feedbackTrigger=useRef<HTMLButtonElement>(null);
  const [feedback,setFeedback]=useState<FeedbackState>({status:'idle'});
  const [routePreview,setRoutePreview]=useState<RoutePreview|null>(null);
  const [wide,setWide]=useState(true);
  const [openId,setOpenId]=useState<string|null>(null);
  const [pos,setPos]=useState<{left:number;top:number;width:number;up:boolean}|null>(null);
  const [crewLines,setCrewLines]=useState<{paths:PathLine[];dots:Dot[]}>({paths:[],dots:[]});
  const crewLinesRef=useRef(crewLines);
  crewLinesRef.current=crewLines;
  const trackRef=useRef<HTMLDivElement>(null);
  const [trackLines,setTrackLines]=useState<{paths:PathLine[];dots:Dot[]}>({paths:[],dots:[]});
  const trackLinesRef=useRef(trackLines);
  trackLinesRef.current=trackLines;
  const [trackBrace,setTrackBrace]=useState<TrackBrace|null>(null);

  const levelTones:Tone[]=['purple','cyan','green'];
  const buildNode=(node:CrewNodeView,tone:Tone):SolutionNode=>({
    ...node,
    activity:node.field?item[node.field]:node.activity,
    tone,
    children:node.children?.map(child=>buildNode(child,tone)),
  });
  const branches=item.crew?.children.map((node,index)=>buildNode(node,levelTones[index%levelTones.length]))??[];
  const lead=buildNode(item.crew?.root??{id:'lead',name:item.title,activity:item.feature},'blue');
  const trackTones:Tone[]=['purple','cyan','green','blue'];
  const trackLead=item.tracking?.root?buildNode(item.tracking.root,'blue'):null;
  const trackBranches=(item.tracking?.children??[]).map((node,index)=>buildNode(node,trackTones[index%trackTones.length]));
  const selectedRoute=routePreview?.proposalId===item.id?routeTo(branches,routePreview.nodeId):[];
  const selectedNode=selectedRoute.at(-1);
  const preview=(nodeId:string)=>setRoutePreview(previous=>({proposalId:item.id,nodeId,play:(previous?.play??0)+1}));

  /* ---------- incremental user flow + brief ---------- */
  const flow=item.userFlow;

  /* ---------- responsive switch (affectUI wide vs narrow crew) ---------- */
  useLayoutEffect(()=>{
    const el=rootRef.current;
    if(!el)return;
    const update=()=>{const w=el.getBoundingClientRect().width;setWide(w>=560);};
    update();
    const ro=new ResizeObserver(update);
    ro.observe(el);
    return()=>ro.disconnect();
  },[]);

  /* ---------- crew connectors ---------- */
  useLayoutEffect(()=>{
    const host=treeRef.current;
    if(!host)return;
    const trackHost=trackRef.current;
    const collect=(area:HTMLElement)=>{
      const base=area.getBoundingClientRect();
      if(!base.width)return null;
      const paths:PathLine[]=[];
      const dots:Dot[]=[];
      const leadEl=area.querySelector<HTMLElement>('.ui-acrc__root > .ui-acrc__node');
      if(leadEl){
        const lr=leadEl.getBoundingClientRect();
        const sx=lr.left+lr.width/2-base.left,sy=lr.bottom-base.top;
        const firstLevel=[...area.querySelectorAll<HTMLElement>('[data-crew-under="lead"]')];
        if(wide&&firstLevel.length)dots.push({key:'lead',x:sx,y:sy,lc:toneColor.blue});
        firstLevel.forEach(el=>{
          const r=el.getBoundingClientRect();
          const key=el.dataset.crewId??'branch';
          if(wide){
            const tx=r.left+r.width/2-base.left,ty=r.top-base.top;
            paths.push({key,d:elbow(sx,sy,tx,ty),lc:toneColor.blue});
          }else{
            const left=r.left-base.left,x=left-7,y=r.top-base.top+14;
            paths.push({key,d:'M'+x+' '+sy+'V'+(y-5)+'Q'+x+' '+y+' '+(x+5)+' '+y+'H'+left,lc:toneColor.blue});
          }
        });
      }
      area.querySelectorAll<HTMLElement>('[data-crew-parent]').forEach(el=>{
        const parent=area.querySelector<HTMLElement>('[data-crew-id="'+el.dataset.crewParent+'"]');
        if(!parent)return;
        const pr=parent.getBoundingClientRect(),cr=el.getBoundingClientRect();
        const key=el.dataset.crewId??'child';
        const lc=toneColor[(parent.dataset.tone as Tone)||'purple'];
        const childX=cr.left-base.left,childY=cr.top+cr.height/2-base.top;
        if(wide){
          /* bracket: leaves the parent's left edge at its vertical centre, sweeps down, enters each child at its left edge centre */
          const startX=pr.left-base.left,startY=pr.top+pr.height/2-base.top;
          const railX=startX-14;
          const r=Math.max(2,Math.min(14,Math.abs(childY-startY)/2));
          paths.push({key,lc,d:'M'+startX+' '+startY+'Q'+railX+' '+startY+' '+railX+' '+(startY+r)+'V'+(childY-r)+'Q'+railX+' '+childY+' '+(railX+r)+' '+childY+'H'+childX});
        }else{
          const x0=childX-14,y0=pr.bottom-base.top;
          const r=Math.max(2,Math.min(12,Math.abs(childY-y0)/2));
          paths.push({key,lc,d:'M'+x0+' '+y0+'V'+(childY-r)+'Q'+x0+' '+childY+' '+(x0+r)+' '+childY+'H'+childX});
        }
      });
      return {paths,dots};
    };
    const merge=(lines:{paths:PathLine[];dots:Dot[]})=>{
      if(!trackHost)return;
      const base=host.getBoundingClientRect();
      const rootNode=trackHost.querySelector<HTMLElement>('.ui-acrc__root > .ui-acrc__node');
      if(!rootNode)return;
      const tr=rootNode.getBoundingClientRect();
      if(!tr.width)return;
      const hubX=tr.left+tr.width/2-base.left,hubY=tr.top-base.top;
      if(!wide){
        let lowBox:DOMRect|null=null;
        for(const node of host.querySelectorAll<HTMLElement>('[data-crew-id]')){const r=node.getBoundingClientRect();if(!lowBox||r.bottom>lowBox.bottom)lowBox=r;}
        const box:DOMRect|null=lowBox;
        if(!box)return;
        const sx=box.left+box.width/2-base.left,sy=box.bottom-base.top;
        lines.paths.push({key:'merge-0',d:elbow(sx,sy,hubX,hubY),lc:toneColor.blue});
        lines.dots.push({key:'merge-0',x:sx,y:sy,lc:toneColor.blue});
        return;
      }
      const starts:{x:number;y:number}[]=[];
      host.querySelectorAll<HTMLElement>('.ui-acrc__level > .ui-acrc__hang').forEach(col=>{
        let best:DOMRect|null=null;
        for(const node of col.querySelectorAll<HTMLElement>('[data-crew-id]')){const r=node.getBoundingClientRect();if(!best||r.bottom>best.bottom)best=r;}
        const box:DOMRect|null=best;
        if(box)starts.push({x:box.left+box.width/2-base.left,y:box.bottom-base.top});
      });
      if(!starts.length)return;
      const low=Math.max(...starts.map(s=>s.y));
      const busY=Math.min(low+18,hubY-12);
      const r=7;
      starts.forEach((s,i)=>{
        const key='merge-'+i;
        const dir=hubX>=s.x?1:-1;
        if(Math.abs(hubX-s.x)<1){
          lines.paths.push({key,d:'M'+s.x+' '+s.y+'V'+hubY,lc:toneColor.blue});
        }else{
          lines.paths.push({key,d:'M'+s.x+' '+s.y+'V'+(busY-r)+'Q'+s.x+' '+busY+' '+(s.x+dir*r)+' '+busY+'H'+(hubX-dir*r)+'Q'+hubX+' '+busY+' '+hubX+' '+(busY+r)+'V'+hubY,lc:toneColor.blue});
        }
        lines.dots.push({key,x:s.x,y:s.y,lc:toneColor.blue});
      });
    };
    const braceOf=(area:HTMLElement):TrackBrace|null=>{
      const base=area.getBoundingClientRect();
      const first=area.querySelector<HTMLElement>('.ui-acrc__root > .ui-acrc__node');
      const cards=[...area.querySelectorAll<HTMLElement>('.ui-acrc__below [data-crew-id]')];
      const rootEl=area.querySelector<HTMLElement>('.ui-acrc__root');
      if(!first||!rootEl||!cards.length||!base.width)return null;
      let last=cards[0],lastBottom=last.getBoundingClientRect().bottom;
      for(const card of cards){const b=card.getBoundingClientRect().bottom;if(b>lastBottom){last=card;lastBottom=b;}}
      const fr=first.getBoundingClientRect(),lr=last.getBoundingClientRect();
      if(!fr.width||!lr.width)return null;
      /* tips rest on the box edges at each box's vertical centre; spine sits 16px right of the widest box */
      const topX=fr.right-base.left,topY=fr.top+fr.height/2-base.top;
      const botX=lr.right-base.left,botY=lr.top+lr.height/2-base.top;
      const sx=Math.max(topX,botX)+16;
      const r=Math.max(4,Math.min(14,sx-topX-2,sx-botX-2,(botY-topY)/2));
      const d='M'+topX+' '+topY+'H'+(sx-r)+'Q'+sx+' '+topY+' '+sx+' '+(topY+r)+'V'+(botY-r)+'Q'+sx+' '+botY+' '+(sx-r)+' '+botY+'H'+botX;
      const rr=rootEl.getBoundingClientRect();
      return {d,left:sx+10-(rr.left-base.left),top:topY-(rr.top-base.top),height:botY-topY};
    };
    /* every card below the root keeps one shared size: the tallest card of that tree sets the min-height */
    const even=(area:HTMLElement)=>{
      const nodes=[...area.querySelectorAll<HTMLElement>('.ui-acrc__node[data-crew-id]')];
      if(!nodes.length)return;
      nodes.forEach(n=>{n.style.minHeight='';});
      const cards=nodes.filter(n=>!n.parentElement?.classList.contains('ui-acrc__root'));
      if(cards.length<2)return;
      const heights=cards.map(n=>n.getBoundingClientRect().height);
      const h=Math.max(...heights);
      cards.forEach((n,index)=>{if(heights[index]<h)n.style.minHeight=h+'px';});
    };
    /* the problem dot sits on the centre line of the Solution tab icon above */
    const painHost=host.closest<HTMLElement>('.eb-crew');
    const alignPain=()=>{
      const pain=painHost?.querySelector<HTMLElement>('.eb-pain');
      if(!painHost||!pain)return;
      const icon=document.getElementById('blueprint-tab-work')?.querySelector<SVGElement>('svg');
      const dot=pain.querySelector<HTMLElement>('.eb-pain-dot');
      if(!icon||!dot){pain.style.paddingLeft='';return;}
      const base=painHost.getBoundingClientRect();
      const r=icon.getBoundingClientRect();
      if(!r.width)return;
      const shift=Math.max(0,r.left+r.width/2-base.left-dot.getBoundingClientRect().width/2);
      pain.style.paddingLeft=shift.toFixed(1)+'px';
    };
    const measure=()=>{
      alignPain();
      even(host);if(trackHost)even(trackHost);
      const main=collect(host);
      if(main){
        merge(main);
        const prev=crewLinesRef.current;if(!sameLines(prev.paths,main.paths,prev.dots,main.dots))setCrewLines(main);
      }
      if(trackHost){
        const track=collect(trackHost);
        if(track){const prev=trackLinesRef.current;if(!sameLines(prev.paths,track.paths,prev.dots,track.dots))setTrackLines(track);}
        const brace=braceOf(trackHost);
        setTrackBrace(prev=>prev&&brace&&prev.d===brace.d&&prev.left===brace.left&&prev.top===brace.top&&prev.height===brace.height?prev:brace);
      }
    };
    measure();
    const ro=new ResizeObserver(measure);
    const watch=(area:HTMLElement)=>{ro.observe(area);area.querySelectorAll('[data-crew-id]').forEach(el=>ro.observe(el));};
    watch(host);if(trackHost)watch(trackHost);
    window.addEventListener('resize',measure);
    if(typeof document!=='undefined'&&document.fonts?.ready)document.fonts.ready.then(measure).catch(()=>{});
    return()=>{ro.disconnect();window.removeEventListener('resize',measure);};
  },[item,lang,openId,wide,activeTab]);

  useLayoutEffect(()=>{if(scrollRef.current)scrollRef.current.scrollTop=0;},[activeTab]);
  useEffect(()=>{if(activeTab!=='work'){setOpenId(null);setPos(null);}},[activeTab]);

  /* ---------- reset on selection change ---------- */
  useEffect(()=>{setOpenId(null);setPos(null);if(scrollRef.current)scrollRef.current.scrollTop=0;},[item.id,lang]);

  /* ---------- details panel ---------- */
  useLayoutEffect(()=>{
    if(!openId||activeTab!=='work')return;
    const host=rootRef.current;
    if(!host)return;
    const place=()=>{
      const el=host.querySelector<HTMLElement>('[data-crew-id="'+openId+'"]');
      const panel=panelRef.current;
      if(!el||!panel)return;
      const r=el.getBoundingClientRect();
      const width=Math.min(Math.max(r.width,300),window.innerWidth-16);
      const left=Math.min(Math.max(8,r.left),Math.max(8,window.innerWidth-8-width));
      const height=panel.offsetHeight;
      let top=r.bottom+8;let up=false;
      if(top+height>window.innerHeight-8){top=Math.max(8,r.top-8-height);up=true;}
      setPos(prev=>prev&&prev.left===left&&prev.top===top&&prev.width===width&&prev.up===up?prev:{left,top,width,up});
    };
    place();
    const observer=new ResizeObserver(place);
    if(panelRef.current)observer.observe(panelRef.current);
    window.addEventListener('resize',place);
    window.addEventListener('scroll',place,true);
    return()=>{observer.disconnect();window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
  },[openId,lang,item,activeTab]);

  useEffect(()=>{
    if(!openId)return;
    const onDown=(event:PointerEvent)=>{
      const target=event.target as HTMLElement|null;
      if(!target)return;
      if(target.closest('[data-crew-id]'))return;
      if(panelRef.current&&panelRef.current.contains(target))return;
      setOpenId(null);setPos(null);
    };
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpenId(null);setPos(null);feedbackTrigger.current?.focus();}};
    document.addEventListener('pointerdown',onDown);
    document.addEventListener('keydown',onKey);
    return()=>{document.removeEventListener('pointerdown',onDown);document.removeEventListener('keydown',onKey);};
  },[openId]);

  const feedbackVisible=Boolean(openId&&pos);
  useEffect(()=>{
    if(feedbackVisible)panelRef.current?.querySelector('button')?.focus({preventScroll:true});
  },[feedbackVisible]);

  async function loadFeedback(){
    setFeedback({status:'loading'});
    try{
      const result=await fetch('/api/product-research/feedback',{signal:AbortSignal.timeout(7500)});
      if(!result.ok)throw new Error('Could not load issues');
      const {issues}=await result.json() as {issues:FeedbackIssue[]};
      setFeedback({status:'ready',issues});
    }catch{
      setFeedback({status:'error'});
    }
  }

  function toggleFeedback(id:string){
    setPos(null);
    setOpenId(current=>current===id?null:id);
    preview(id);
    if(feedback.status==='idle')void loadFeedback();
  }

  const renderNode=(node:SolutionNode,extra?:{under?:string;parent?:string;selectable?:boolean})=>{
    const isRoot=node.id==='lead';
    const selectable=extra?.selectable!==false;
    const inRoute=selectedRoute.some(step=>step.id===node.id);
    const link=node.integration&&node.integration!=='issues'?integrationLinks[node.integration]:null;
    const mark=link?<img src={link.logo} alt="" width={15} height={15}/>:
      node.integration==='issues'?<img src={feedbackConfig?.logo??'/brand/strategy/github.svg'} alt="" width={14} height={14}/>:
        isRoot?<img src={item.icon} alt="" width={16} height={16}/>:
          node.icon?solutionIcons[node.icon]:
            <span className="ui-acrc__mark">{patternOf(node.id).map((on,index)=><i key={index} data-on={on?'':undefined}/>)}</span>;
    return (
      <div className="ui-acrc__node" data-tone={node.tone} data-crew-id={node.id} data-route-active={inRoute||undefined}
        data-crew-under={extra?.under} data-crew-parent={extra?.parent}
        style={{'--ui-acrc-c':toneColor[node.tone]} as CSSProperties}>
        {selectable&&!isRoot&&<button type="button" className="eb-route-choice" aria-label={node.name}
          aria-pressed={selectedNode?.id===node.id} onClick={()=>preview(node.id)}/>}
        <div className="ui-acrc__top">
          {link?
            <a className="ui-acrc__avatar eb-service-action" href={link.href} target="_blank" rel="noopener noreferrer"
              aria-label={lang==='ko'?link.ko:link.en} onClick={selectable?()=>preview(node.id):undefined}>{mark}</a>:
            node.integration==='issues'?
              <button className="ui-acrc__avatar eb-service-action" ref={feedbackTrigger} type="button"
                aria-label={t(feedbackConfig?.label.en??'Open public reports',feedbackConfig?.label.ko??'공개 오류 신고 보기')} aria-haspopup="dialog"
                aria-expanded={openId===node.id} aria-controls={openId===node.id?'blueprint-feedback':undefined}
                onClick={()=>toggleFeedback(node.id)}>{mark}</button>:
              <span className="ui-acrc__avatar" aria-hidden="true">{mark}</span>}
          <span className="ui-acrc__who">
            <span className="ui-acrc__name" dir="auto">{node.name}</span>
          </span>
        </div>
        {node.activity&&<p className="ui-acrc__act" dir="auto">{node.activity}</p>}
        {isRoot&&node.sub&&<div className="eb-route-context" aria-live="polite">
          <GitBranch size={12} aria-hidden="true"/>
          <span className="eb-route-context-text">
            {selectedNode?
              <>{t('Showing path','선택한 경로')}: <strong>{selectedNode.name}</strong></>
              :lang==='ko'?
                <>다음 단계는 <strong>{node.sub}</strong>에 따라 달라집니다</>
                :<>What happens next depends on <strong>{node.sub}</strong>.</>}
          </span>
        </div>}
      </div>
    );
  };

  const renderHang=(agent:SolutionNode,extra?:{under?:string;parent?:string;col?:number}):ReactNode=>(
    <div
      key={agent.id}
      className="ui-acrc__hang"
      role="treeitem"
      aria-label={agent.name}
      {...(extra?.col?{style:{'--ui-acrc-col':extra.col} as CSSProperties}:{})}
    >
      {renderNode(agent,{under:extra?.under,parent:extra?.parent})}
      {agent.children&&agent.children.length>0&&(
        <div className="ui-acrc__below" role="group">
          {agent.children.map(child=>renderHang(child,{parent:agent.id}))}
        </div>
      )}
    </div>
  );

  const crewSvg=activeTab==='work'&&crewLines.paths.length>0?(
    <>
      <svg className="ui-acrc__links" data-routing={!!selectedNode||undefined} width="100%" height="100%" aria-hidden="true">
        {crewLines.paths.map(path=><path key={item.id+':'+path.key} className="ui-acrc__link" pathLength={1} d={path.d}
          data-inactive={!!selectedNode&&!selectedRoute.some(step=>step.id===path.key)||undefined} style={{'--ui-acrc-lc':path.lc} as CSSProperties}/>)}
        {crewLines.paths.map(path=><path key={'flow:'+item.id+':'+path.key} className="eb-line-flow" pathLength={1} d={path.d}
          data-inactive={!!selectedNode&&!selectedRoute.some(step=>step.id===path.key)||undefined} style={{'--ui-acrc-lc':path.lc} as CSSProperties}/>)}
        {selectedRoute.map((step,index)=>{
          const path=crewLines.paths.find(line=>line.key===step.id);
          if(!path)return null;
          const style={
            '--ui-acrc-lc':toneColor[step.tone],
            '--eb-route-delay':index*routeLegDuration+'ms',
            '--eb-route-duration':routeLegDuration+'ms',
          } as CSSProperties;
          return <g key={step.id} style={style}>
            <path className="eb-route-active" d={path.d}/>
            <g key={routePreview?.play} className="eb-route-signal" data-route-segment={step.id}>
              <path className="eb-route-pulse eb-route-halo" pathLength={1} d={path.d}/>
              <path className="eb-route-pulse eb-route-core" pathLength={1} d={path.d}/>
            </g>
          </g>;
        })}
      </svg>
      <svg className="ui-acrc__links ui-acrc__dots" width="100%" height="100%" aria-hidden="true">
        {crewLines.dots.map(dot=><circle key={dot.key} className="ui-acrc__dot" cx={dot.x} cy={dot.y} r={3} style={{'--ui-acrc-lc':dot.lc} as CSSProperties}/>)}
      </svg>
    </>
  ):null;

  const trackSvg=trackLead&&trackLines.paths.length>0?(
    <svg className="ui-acrc__links" width="100%" height="100%" aria-hidden="true">
      {trackLines.paths.map(path=><path key={'track:'+path.key} className="ui-acrc__link" pathLength={1} d={path.d} style={{'--ui-acrc-lc':path.lc} as CSSProperties}/>)}
      {trackLines.paths.map(path=><path key={'flow:track:'+path.key} className="eb-line-flow" pathLength={1} d={path.d} style={{'--ui-acrc-lc':path.lc} as CSSProperties}/>)}
      {trackBrace&&<path className="eb-track-brace" d={trackBrace.d}/>}
      {trackLines.dots.map(dot=><circle key={'track:'+dot.key} className="ui-acrc__dot" cx={dot.x} cy={dot.y} r={3} style={{'--ui-acrc-lc':dot.lc} as CSSProperties}/>)}
    </svg>
  ):null;

  return (
    <div className="eb-root" ref={rootRef}>
      <div className="eb-scroll" ref={scrollRef}>
        <div className="eb-inner">

          <section className="eb-section" id="blueprint-panel-work" role="tabpanel" aria-labelledby="blueprint-tab-work" hidden={activeTab!=='work'} tabIndex={0}>
            <section className="ui-acrc eb-crew" {...(wide?{'data-wide':''}:{})} aria-labelledby="blueprint-tab-work">
              <aside className="eb-pain">
                <span className="eb-pain-dot" aria-hidden="true"/>
                <p className="eb-pain-text" dir="auto"><span className="eb-pain-label">{t('Problem','문제점')}:</span> {item.problem}</p>
              </aside>
              <div className="ui-acrc__tree" role="tree" ref={treeRef} aria-label={item.title}>
                {crewSvg}
                <div className="ui-acrc__root" role="treeitem" aria-label={lead.name}>
                  {renderNode(lead)}
                  {branches.length>0&&<div className="ui-acrc__level" role="group">
                    {branches.map(child=>renderHang(child,{under:'lead',col:1}))}
                  </div>}
                </div>
              </div>
            </section>
            {trackLead&&(
              <section className="eb-track" data-nowrap={lang==='ko'?undefined:''} aria-label={t('Outcome tracking','성과 추적')}>
                <section className="ui-acrc" {...(wide?{'data-wide':''}:{})}>
                  <div className="ui-acrc__tree" role="tree" ref={trackRef} aria-label={t('Outcome tracking','성과 추적')}>
                    {trackSvg}
                    <div className="ui-acrc__root" role="treeitem" aria-label={trackLead.name}>
                      {renderNode(trackLead,{selectable:false})}
                      {trackBranches.length>0&&<div className="ui-acrc__below" role="group">
                        {trackBranches.map(child=><div key={child.id} className="ui-acrc__hang" role="treeitem" aria-label={child.name}>{renderNode(child,{parent:trackLead.id,selectable:false})}</div>)}
                      </div>}
                      <span className="eb-track-mark" aria-hidden="true" style={trackBrace?{left:trackBrace.left,top:trackBrace.top,height:trackBrace.height}:undefined}>
                        <span className="eb-track-tag">{t("How it's tracked",'성과 추적')}</span>
                      </span>
                    </div>
                  </div>
                </section>
              </section>
            )}
          </section>

          <section className="eb-section" id="blueprint-panel-flow" role="tabpanel" aria-labelledby="blueprint-tab-flow" hidden={activeTab!=='flow'} tabIndex={0}>
            {flow&&<IncrementalFlow flow={flow} lang={lang} active={activeTab==='flow'}/>}
          </section>

          <section className="eb-section" id="blueprint-panel-brief" role="tabpanel" aria-labelledby="blueprint-tab-brief" hidden={activeTab!=='brief'} tabIndex={0}>
            <header className="eb-bar">
              <span className="eb-bartitle">
                <ClipboardList size={14} aria-hidden="true"/>
                <span>{t('Product brief','제품 기획')}</span>
              </span>
              <span className="eb-sum">{item.brief?t(item.brief.cards.length+' cards · '+item.brief.risks.length+' risks','카드 '+item.brief.cards.length+' · 리스크 '+item.brief.risks.length):''}</span>
            </header>
            {item.brief&&<ProductBrief brief={item.brief} lang={lang}/>}
          </section>

          {activeTab==='work'&&openId&&(
            <div id="blueprint-feedback" className="ui-acrc__panel eb-panel eb-feedback" ref={panelRef}
              role="dialog" aria-labelledby="blueprint-feedback-title"
              style={{left:pos?.left??0,top:pos?.top??0,width:pos?.width??300,...(pos?{}:{visibility:'hidden'})}}>
              <div className="ui-acrc__panel-head">
                <span id="blueprint-feedback-title" className="ui-acrc__panel-name">{t(feedbackConfig?.title.en??'Public reports',feedbackConfig?.title.ko??'공개 오류 신고')}</span>
                <button type="button" className="ui-acrc__panel-close" aria-label={t('Close','닫기')}
                  onClick={()=>{setOpenId(null);setPos(null);feedbackTrigger.current?.focus();}}>×</button>
              </div>
              <div aria-live="polite" aria-busy={feedback.status==='loading'}>
                {feedback.status==='loading'&&<p>{t('Loading reports…','오류 신고를 불러오는 중…')}</p>}
                {feedback.status==='error'&&<p>{t('Could not load reports.','오류 신고를 불러오지 못했습니다.')} <button type="button" className="eb-feedback-retry" onClick={()=>void loadFeedback()}>{t('Retry','다시 시도')}</button></p>}
                {feedback.status==='ready'&&(feedback.issues.length>0?
                  <ul>{feedback.issues.map(issue=><li key={issue.url}><a href={issue.url} target="_blank" rel="noopener noreferrer">{issue.title}</a></li>)}</ul>:
                  <p>{t('No open reports match this search.','이 증상에 해당하는 진행 중인 신고가 없습니다.')}</p>)}
              </div>
              <a className="eb-feedback-link" href={feedbackSearch} target="_blank" rel="noopener noreferrer">{feedbackConfig?.linkLabel??'GitHub Issues'} <ArrowUpRight size={12} aria-hidden="true"/></a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
