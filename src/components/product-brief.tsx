'use client';

import {Fragment,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {ArrowRight,CircleCheck,CircleDashed,ClipboardList,FlaskConical,ListChecks,Scale,ShieldAlert,ShieldCheck,Target} from 'lucide-react';
import type {BriefItemKind,BriefView,UiLang} from '@/lib/pm-workspace';
const cardIcons:Record<string,ReactNode>={
  scope:<ClipboardList aria-hidden="true"/>,
  metric:<Target aria-hidden="true"/>,
  validation:<FlaskConical aria-hidden="true"/>,
};
const itemIcons:Record<BriefItemKind,ReactNode>={
  must:<CircleCheck aria-hidden="true"/>,
  later:<CircleDashed aria-hidden="true"/>,
  target:<Target aria-hidden="true"/>,
  rule:<Scale aria-hidden="true"/>,
  step:<ListChecks aria-hidden="true"/>,
  note:<ShieldCheck aria-hidden="true"/>,
};
type Link={key:string;x:number;y1:number;y2:number};

function sameLinks(a:Link[],b:Link[]){
  if(a.length!==b.length)return false;
  for(let i=0;i<a.length;i++)if(a[i].key!==b[i].key||Math.abs(a[i].x-b[i].x)>0.5||Math.abs(a[i].y1-b[i].y1)>0.5||Math.abs(a[i].y2-b[i].y2)>0.5)return false;
  return true;
}

export function ProductBrief({brief,lang}:{brief:BriefView;lang:UiLang}){
  const t=(en:string,ko:string)=>lang==='ko'?ko:en;
  const hostRef=useRef<HTMLDivElement>(null);
  const [open,setOpen]=useState<Record<string,boolean>>({});
  const [links,setLinks]=useState<Link[]>([]);

  useLayoutEffect(()=>{
    const host=hostRef.current;
    if(!host)return;
    const measure=()=>{
      const base=host.getBoundingClientRect();
      if(!base.width)return;
      const cards=[...host.querySelectorAll<HTMLElement>('.eb-bcard')];
      const cols=[...host.querySelectorAll<HTMLElement>('.eb-bcol')];
      const next:Link[]=[];
      cols.forEach((col,index)=>{
        const card=cards[index];
        if(!card)return;
        const cr=card.getBoundingClientRect(),rr=col.getBoundingClientRect();
        if(!cr.width||!rr.width)return;
        const x=Math.round((rr.left+rr.width/2-base.left)*100)/100;
        const y1=Math.round((cr.bottom-base.top)*100)/100;
        const y2=Math.round((rr.top-base.top)*100)/100;
        if(y2-y1>8)next.push({key:col.dataset.briefCol||String(index),x,y1,y2});
      });
      setLinks(prev=>sameLinks(prev,next)?prev:next);
    };
    measure();
    const ro=new ResizeObserver(measure);
    ro.observe(host);
    host.querySelectorAll('.eb-bcard,.eb-bcol').forEach(el=>ro.observe(el));
    window.addEventListener('resize',measure);
    if(typeof document!=='undefined'&&document.fonts?.ready)document.fonts.ready.then(measure).catch(()=>{});
    return()=>{ro.disconnect();window.removeEventListener('resize',measure);};
  },[brief,lang,open]);

  return (
    <>
      <div className="ui-ahc eb-brief" ref={hostRef} style={{'--n':brief.cards.length} as CSSProperties}>
        {links.length>0&&(
          <svg className="ui-ahc__lines" aria-hidden="true">
            <g data-passed="">
              {links.map(link=>(
                <g key={link.key}>
                  <path className="ui-ahc__line" d={'M'+link.x+' '+link.y1+'V'+link.y2}/>
                  <circle className="ui-ahc__dot" cx={link.x} cy={link.y1} r={3}/>
                  <circle className="ui-ahc__dot" cx={link.x} cy={link.y2} r={3}/>
                </g>
              ))}
            </g>
          </svg>
        )}
        <div className="ui-ahc__flow eb-brief__flow">
          {brief.cards.map((card,index)=>{
            const isOpen=open[card.id]!==false;
            return (
              <Fragment key={card.id}>
                <article className="ui-ahc__agent eb-bcard" style={{'--c':index*2+1} as CSSProperties} aria-label={card.title}>
                  <span className="ui-ahc__top">
                    <span className="ui-ahc__face" aria-hidden="true">{cardIcons[card.id]??<ClipboardList/>}</span>
                    <span className="ui-ahc__who">
                      <span className="ui-ahc__name" dir="auto">{card.title}</span>
                      <span className="ui-ahc__model" dir="auto">{card.sub}</span>
                    </span>
                  </span>
                  <span className="ui-ahc__desc" dir="auto">{card.desc}</span>
                  <span className="ui-ahc__now">
                    <span className="ui-ahc__swap">
                      <span className="ui-ahc__swap-layer">
                        <span className="ui-ahc__now-idle">{card.pillLabel}</span>
                        <span className="ui-ahc__now-task" dir="auto">{card.pillValue}</span>
                      </span>
                    </span>
                  </span>
                </article>
                <section className="ui-ahc__col eb-bcol" data-brief-col={card.id} style={{'--c':index*2+1} as CSSProperties} aria-label={card.listLabel}>
                  <span className="ui-ahc__col-head">
                    <span className="ui-ahc__col-who">
                      <span className="ui-ahc__col-face" aria-hidden="true">{cardIcons[card.id]??<ClipboardList/>}</span>
                      <span className="ui-ahc__col-name">{card.listLabel}</span>
                    </span>
                    <span className="ui-ahc__lane-n">{card.items.length}</span>
                  </span>
                  <ul className="ui-ahc__cards">
                    <li className="ui-ahc__card" data-open={isOpen||undefined}>
                      <button type="button" className="ui-ahc__card-main" aria-expanded={isOpen}
                        onClick={()=>setOpen(current=>({...current,[card.id]:!isOpen}))}>
                        <span className="ui-ahc__card-top">
                          <span className="ui-ahc__card-mark" aria-hidden="true"><ClipboardList/></span>
                          <span className="ui-ahc__card-title" dir="auto">{card.cardTitle}</span>
                        </span>
                        {card.cardDesc&&<span className="ui-ahc__card-desc" dir="auto">{card.cardDesc}</span>}
                      </button>
                      <div className="ui-ahc__fold" data-open={isOpen||undefined}>
                        <div className="ui-ahc__clip">
                          <ul className="ui-ahc__items">
                            {card.items.map(item=>(
                              <li key={item.id} className="ui-ahc__item-wrap">
                                <span className="ui-ahc__item" data-kind={item.kind}>
                                  <span className="ui-ahc__kind" aria-hidden="true">{itemIcons[item.kind]}</span>
                                  <span className="ui-ahc__label" dir="auto">{item.label}</span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </li>
                  </ul>
                </section>
              </Fragment>
            );
          })}
        </div>
      </div>
      <section className="eb-brief-risks" aria-label={t('Risks','리스크')}>
        <header className="eb-bar">
          <span className="eb-bartitle"><ShieldAlert size={14} aria-hidden="true"/><span>{t('Risks','리스크')}</span></span>
          <span className="eb-sum">{t(brief.risks.length+(brief.risks.length===1?' risk':' risks'),'리스크 '+brief.risks.length+'개')}</span>
        </header>
        <ul className="eb-risk-list">
          {brief.risks.map(risk=>(
            <li key={risk.id} className="eb-risk">
              <span className="eb-risk-q" dir="auto">{risk.risk}</span>
              <span className="eb-risk-arrow" aria-hidden="true"><ArrowRight size={13}/></span>
              <span className="eb-risk-a" dir="auto">{risk.fix}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
