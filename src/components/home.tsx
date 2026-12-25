'use client';
import {useEffect,useRef,useState} from 'react';
import {X} from 'lucide-react';
import {useApp} from './context';
import type {RaceExpansion} from '@/lib/race-expansion';
import type {RaceCompetition} from '@/lib/race-competition';
import shared from './home-dashboard.module.css';
import s from './home-profit-style.module.css';
import {HomePmExpansion} from './home-pm-expansion';
import {HomePmSearches} from './home-pm-searches';
import {HomePmGoal} from './home-pm-goal';
import {HomeSearchInterest} from './home-search-interest';
import {HomeReviewList} from './reviews';
import {HomeCompetitorBenchmark} from './home-competitor-benchmark';
import {HomeGrowthChat} from './home-growth-chat';
import snapshot from '../../public/data/growth-performance.json';
export {Activity} from './home-activity';
export function Home({raceExpansion,raceCompetition}:{raceExpansion:RaceExpansion;raceCompetition:RaceCompetition}){
 const {lang,records}=useApp();const ko=lang==='ko',t=(en:string,kr:string)=>ko?kr:en;
 const [d,setD]=useState(snapshot);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{let live=true;fetch('/data/growth-performance.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{if(live&&v?.months?.length&&v?.channels?.length)setD(v)}).catch(()=>{});return()=>{live=false}},[]);
 const channels=(d.channels as [string,string,number][]).filter(c=>typeof c[2]==='number'&&Number.isFinite(c[2])&&c[2]>0).sort((a,b)=>Number(b[2])-Number(a[2]));
 const search=Number(channels.find(c=>c[0]==='Search')?.[2]??0);
 const bounce=typeof d.engagement?.bounceRate==='number'&&Number.isFinite(d.engagement?.bounceRate)&&d.engagement.bounceRate>0?d.engagement.bounceRate:null;
 return <div className={shared.home+' '+s.home} data-overview-shell>
 <header className={s.heading}><h1>{t('Product Overview','제품 개요')}</h1></header>
 <div className={s.top} data-overview-grid>
  <HomePmExpansion ko={ko} data={raceExpansion}/>
  <HomePmSearches ko={ko}/>
  <HomePmGoal ko={ko} data={raceCompetition}/>
 </div>
 <div className={s.bottom}><HomeReviewList/><section className={s.roadmapSlot}><HomeCompetitorBenchmark ko={ko}/></section><HomeGrowthChat search={search} bounce={bounce}/></div>
 <dialog ref={dialog} className={s.dialog} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}><div className={s.dialogHead}><strong>{t('Performance details','성장 실적 상세')}</strong><button aria-label={t('Close','닫기')} onClick={()=>dialog.current?.close()}><X size={19}/></button></div><HomeSearchInterest records={records} lang={lang}/></dialog>
 </div>;
}
