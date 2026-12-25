'use client';
import type {Lang} from '@/lib/types';
import {t} from '@/lib/i18n';
import {kolTabs,settingsTabs} from './context';
import {growthTabs} from '@/lib/growth-research';

const Bar=({w='100%',h=12}:{w?:string;h?:number})=><span className="ws-sk-bar" style={{width:w,height:h}}/>;
const Rows=({count=6,table=false}:{count?:number;table?:boolean})=><div className={table?'ws-sk-rows ws-sk-table':'ws-sk-rows'}>{Array.from({length:count},(_,i)=><div className="ws-sk-row" key={i}><Bar w={table?'36px':'26px'} h={table?30:24}/><div className="ws-sk-row-copy"><Bar w={i%2?'68%':'86%'}/><Bar w="43%" h={8}/></div>{table&&<><Bar w="60%"/><Bar w="52%"/><Bar w="55%"/><Bar w="23px" h={23}/></>}</div>)}</div>;
const Chart=()=> <div className="ws-sk-chart"><div className="ws-sk-axis">{[0,1,2,3].map(i=><Bar key={i} w="22px" h={8}/>)}</div><div className="ws-sk-chart-area">{[0,1,2,3].map(i=><span key={i}/>)}<div className="ws-sk-chart-bars">{[32,49,40,63,46,72,58,80,65,73,54,68].map((n,i)=><i key={i} style={{height:n+'%'}}/>)}</div></div></div>;
const Card=({children,wide=false}:{children:React.ReactNode;wide?:boolean})=><section className={'ws-sk-card'+(wide?' ws-sk-wide':'')}><div className="ws-sk-card-head"><Bar w="42%" h={14}/><Bar w="48px" h={10}/></div>{children}</section>;
const Tiles=()=> <div className="ws-sk-tiles">{Array.from({length:4},(_,i)=><div key={i}><Bar w="65%" h={10}/><Bar w="76%" h={28}/><Bar w="85%" h={8}/></div>)}</div>;
const Tabs=({items,active,lang}:{items:readonly (readonly [string,string])[];active:string;lang:Lang})=><div className="ws-sk-tabs">{items.map(([key,label])=><span key={key} className={'ws-sk-tab'+(key===active?' ws-sk-tab-active':'')}>{t(lang,label)}</span>)}</div>;
const Tools=()=> <div className="ws-sk-tools"><Bar w="220px" h={34}/><Bar w="108px" h={34}/><Bar w="90px" h={34}/></div>;
const Flow=()=> <div className="ws-sk-flow">{Array.from({length:3},(_,i)=><div className="ws-sk-lane" key={i}><Bar w="74%" h={13}/>{Array.from({length:3},(_,j)=><div key={j}><Bar w="85%" h={10}/><Bar w="42%" h={8}/></div>)}</div>)}</div>;
const Timeline=()=> <div className="ws-sk-timeline">{Array.from({length:8},(_,i)=><div key={i}><Bar w="82%" h={10}/><div><Bar w={((i%3+2)*16)+'%'} h={13}/></div></div>)}</div>;
const researchTitles:Record<string,[string,string]>=Object.fromEntries(growthTabs.map(([key,en,ko])=>[key,[en,ko]]));

/* Overview placeholder mirrors the real overview grid (3 KPI cards, third one dark,
   then reviews / competitors / agent chat) so the page does not visibly re-layout
   when data arrives. Lives entirely in this component to stay out of the design gate. */
const ovCss=`.ws-sk-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ws-sk-overview>.ws-sk-card{margin:0;min-height:280px;display:flex;flex-direction:column;gap:8px}
.ws-sk-ov-bottom{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:12px}
.ws-sk-ov-bottom>.ws-sk-card{margin:0;min-height:380px;display:flex;flex-direction:column;gap:6px}
.ws-sk-ov-dark{background:#171717;border-color:#171717}
.ws-sk-ov-head{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:24px}
.ws-sk-ov-metric{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid var(--sk-border);padding:8px 0;min-height:32px}
.ws-sk-ov-channel{display:grid;grid-template-columns:86px minmax(0,1fr) 40px;align-items:center;gap:8px;min-height:17px}
.ws-sk-ov-track{height:7px;border-radius:4px;background:var(--sk-fill);position:relative;overflow:hidden}
.ws-sk-ov-track>i{position:absolute;inset:0 auto 0 0;border-radius:4px;background:var(--sk-shine)}
.ws-sk-ov-bars{flex:1 1 auto;min-height:112px;display:flex;align-items:flex-end;justify-content:space-around;gap:6px;margin-top:10px}
.ws-sk-ov-bars>i{display:block;flex:1;max-width:20px;border-radius:3px 3px 0 0;background:rgba(255,255,255,.16)}
.ws-sk-ov-bubble{background:#171717;border-radius:12px;padding:13px;display:flex;flex-direction:column;gap:9px}
.ws-sk-ov-bubble>.ws-sk-bar{background:linear-gradient(100deg,#2c2e32 30%,#3a3c41 48%,#2c2e32 66%);background-size:240% 100%;animation:ws-sk-shimmer 1.4s ease infinite}
.ws-sk-ov-choice{border:1px solid var(--sk-border);border-radius:9px;padding:9px 11px}
.ws-sk-ov-input{margin-top:auto;height:38px;border:1px solid var(--sk-border);border-radius:11px;display:flex;align-items:center;padding:0 12px}
@media(max-width:720px){.ws-sk-overview,.ws-sk-ov-bottom{grid-template-columns:1fr}.ws-sk-ov-bottom{margin-top:12px}}`;
const OvCard=({children,dark=false,min=280}:{children:React.ReactNode;dark?:boolean;min?:number})=><section className={'ws-sk-card'+(dark?' ws-sk-ov-dark':'')} style={{minHeight:min}}>{children}</section>;
const OvHead=({w='36%',dark=false}:{w?:string;dark?:boolean})=><div className="ws-sk-ov-head"><Bar w={w} h={13}/><Bar w="64px" h={10}/></div>;
const Metric=()=> <div className="ws-sk-ov-metric"><Bar w="40%" h={10}/><Bar w="17%" h={10}/></div>;
const Channel=({pct}:{pct:number})=> <div className="ws-sk-ov-channel"><Bar w="100%" h={10}/><div className="ws-sk-ov-track"><i style={{width:pct+'%'}}/></div><Bar w="32px" h={10}/></div>;
const Overview=()=> <div aria-hidden="true"><style dangerouslySetInnerHTML={{__html:ovCss}}/>
 <div className="ws-sk-overview">
  <OvCard><OvHead w="34%"/><Bar w="44%" h={36}/><div style={{marginTop:10}}><div className="ws-sk-ov-track" style={{height:7}}><i style={{width:'62%'}}/></div><div className="ws-sk-ov-head" style={{minHeight:14,marginTop:4,justifyContent:'space-between'}}><Bar w="14px" h={8}/><Bar w="64px" h={8}/></div></div><div style={{display:'flex',flexDirection:'column',marginTop:'auto'}}><Metric/><Metric/></div></OvCard>
  <OvCard><OvHead w="40%"/><div style={{display:'flex',alignItems:'baseline',gap:8,margin:'2px 0 6px'}}><Bar w="26%" h={30}/><Bar w="30%" h={10}/></div><div style={{display:'flex',flexDirection:'column',gap:6}}><Channel pct={81}/><Channel pct={34}/><Channel pct={22}/><Channel pct={13}/><Channel pct={7}/></div><div style={{marginTop:'auto'}}><Metric/></div></OvCard>
  <OvCard dark><OvHead w="42%" dark/><Bar w="30%" h={32}/><div className="ws-sk-ov-bars">{[26,38,31,47,40,56,49,68,58,74,64,82].map((n,i)=><i key={i} style={{height:n+'%'}}/>)}</div><div className="ws-sk-ov-head" style={{minHeight:14,justifyContent:'space-between'}}><Bar w="20px" h={8}/><Bar w="76px" h={8}/></div></OvCard>
 </div>
 <div className="ws-sk-ov-bottom">
  <OvCard min={380}><OvHead w="46%"/><div style={{display:'flex',flexDirection:'column'}}>{[0,1,2,3].map(i=><div key={i} style={{display:'flex',alignItems:'center',gap:12,minHeight:62,borderBottom:i<3?'1px solid var(--sk-border)':'0'}}><span style={{width:30,height:30,borderRadius:'50%',background:'var(--sk-fill)',flexShrink:0}}/><div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:8}}><Bar w={i%2?'58%':'72%'} h={10}/><Bar w="84%" h={8}/></div><Bar w="46px" h={11}/></div>)}</div><div style={{marginTop:'auto'}}><Metric/></div></OvCard>
  <OvCard min={380}><OvHead w="40%"/><Bar w="34%" h={12}/><div style={{marginTop:4}}><Rows count={7} table/></div></OvCard>
  <OvCard min={380}><div className="ws-sk-ov-head"><span style={{width:28,height:28,borderRadius:'50%',background:'var(--sk-fill)',flexShrink:0}}/><div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:6}}><Bar w="24%" h={11}/><Bar w="36%" h={8}/></div></div><div className="ws-sk-ov-bubble" style={{marginTop:8}}><Bar w="88%" h={9}/><Bar w="76%" h={9}/><Bar w="92%" h={9}/><Bar w="58%" h={9}/></div><div style={{display:'flex',flexDirection:'column',gap:7,marginTop:9}}><div className="ws-sk-ov-choice"><Bar w="72%" h={9}/></div><div className="ws-sk-ov-choice"><Bar w="64%" h={9}/></div></div><div className="ws-sk-ov-input"><Bar w="28%" h={10}/></div></OvCard>
 </div>
</div>;

export function WorkspaceSkeleton({section='',part='',lang='en'}:{section?:string;part?:string;lang?:Lang}){
 const home=!section,kol=section==='kol-scouting'||section==='creator-scout',research=section==='market-research',settings=section==='settings',strategy=section==='plan';
 const rt=researchTitles[part||'search'];
 const title=home?t(lang,'Product Overview','제품 개요'):kol?(section==='creator-scout'?'Creator Scout':'Korea KOL'):strategy?t(lang,'Plan','계획'):research?(rt?t(lang,...rt):t(lang,'Growth Research','시장 조사')):settings?t(lang,'Settings'):t(lang,'Loading');
 return <div className={'ws-sk ws-sk-'+(home?'home':kol?'kol':strategy?'strategy':research?'research':settings?'settings':'other')} role="status" aria-live="polite" aria-busy="true" aria-label={lang==='ko'?'화면을 불러오는 중':'Loading workspace'}>
 <div className="ws-sk-heading"><h1>{title}</h1><span className="ws-sk-caption"><i/>{lang==='ko'?'불러오는 중':'Loading'}</span></div>
 <div aria-hidden="true">
 {home?<Overview/>:
 kol?<><Tabs items={kolTabs} active={part||'discover'} lang={lang}/><Tools/><section className="ws-sk-card ws-sk-list"><Rows count={12} table/></section></>:
 strategy?<div className="ws-sk-strategy-mid"><Card><Timeline/></Card><Card><Flow/><Rows count={2}/></Card></div>:
 research?<><Card>{part==='search'?<><Chart/><Tools/><Rows count={5} table/></>:part==='demand'?<><Rows count={4}/><Tools/><Rows count={4}/></>:part==='competitors'?<Rows count={8} table/>:<><Tools/><Rows count={7}/></>}</Card></>:
 settings?<><Tabs items={settingsTabs} active={!part||part==='integrations'?'integrations':'workspace'} lang={lang}/>{part&&part!=='integrations'?<Card><Rows count={4}/></Card>:<><Card><Rows count={4}/></Card><Card><Rows count={3}/></Card></>}</>:
 <Card><Rows count={5}/></Card>}
 </div></div>;
}
export function ReportSkeleton({lang='en'}:{lang?:Lang}){return <div className="ws-sk" role="status" aria-busy="true" aria-label={lang==='ko'?'보고서 불러오는 중':'Loading report'}><div aria-hidden="true"><Card><Tiles/><Rows count={4}/></Card></div></div>}
