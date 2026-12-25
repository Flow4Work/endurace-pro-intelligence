import data from '../../public/data/growth-competitor-benchmark.json';
import s from './home-competitor-benchmark.module.css';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

const compact=(n:number)=>Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n);

/* Competitor traffic — Vaneform monthly visits and search share per competitor.
   Own visits are not indexed, so there is no baseline or gap column: only competitor visits and search share. */
export function HomeCompetitorBenchmark({ko}:{ko:boolean}){
 const t=(en:string,kr:string)=>ko?kr:en;
 const rows=(data.rows as any[]).filter(r=>r.group!=='base'&&Number.isFinite(r.visits)).sort((a,b)=>b.visits-a.visits);
 const period=String((data as any).period||'').replace('-','.');
 const maxVisits=Math.max(1,...rows.map(r=>Number(r.visits)||0));
 const searchLabel=t('Percentage of all visits that come from search engines.','전체 방문 중 검색 엔진을 통해 유입된 방문의 비율입니다.');
 return <section className={s.card} data-competitor-benchmark>
  <div className={s.header}><h2>{t('Competitor traffic','경쟁사 트래픽')}</h2><a className={s.source} href="https://vaneform.com/" target="_blank" rel="noreferrer"><img src="/brands/vaneform.png" width={12} height={12} alt=""/> Vaneform <span title={t('Traffic estimate','트래픽 추정치')}>{period} {t('Est.','추정')}</span></a></div>
  <div className={s.content}>
   <div className={s.chartWrap}>
    <div className={s.chart} style={{gridTemplateColumns:'minmax(78px,1fr) minmax(46px,1.1fr) 72px 70px'}} aria-label={t('Monthly visits and search traffic share by competitor','경쟁사별 월간 방문과 검색 유입률')}>
     <div className={s.tableHead}>
      <div className={s.colName} style={{gridColumn:'1'}}>{t('Platform','플랫폼')}</div>
      <div aria-hidden="true" style={{gridColumn:'2'}}/>
      <div className={s.colVisits} style={{gridColumn:'3'}}>{t('Visits','월간 방문')}</div>
      <div className={s.colSearch} style={{gridColumn:'4'}}><TooltipProvider delayDuration={150}><Tooltip><TooltipTrigger type="button" className={s.searchTrigger} aria-label={t('About search traffic share','검색 유입률 설명')}>{t('Search %','검색 유입률')}<svg aria-hidden="true" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="6" cy="6" r="5"/><path d="M6 5.3v3M6 3.3v.7" strokeLinecap="round"/></svg></TooltipTrigger><TooltipContent side="top" align="end" sideOffset={8} collisionPadding={12} className={s.searchTooltip}>
       <div className={s.tooltipTitle}>{t('Search traffic share','검색 유입 비중')}</div>
       <div className={s.tooltipDescription}>{searchLabel}</div>
       <div className={s.tooltipExample}>{t('25% = 1 in 4 visits from search.','25% = 방문 4건 중 1건이 검색 유입.')}</div>
       <div className={s.tooltipSource}>{t('Vaneform estimate, '+period,'Vaneform 추정치, '+period)}</div>
      </TooltipContent></Tooltip></TooltipProvider></div>
     </div>
     <div className={s.rows}>
      {rows.map(r=><div className={s.row} key={r.name}>
       <a className={s.name} href={r.source} target="_blank" rel="noreferrer" title={r.name+' · Vaneform · '+String((data as any).period||'')+' · estimated'}>{r.name}</a>
       <div aria-hidden="true" style={{height:8,borderRadius:4,background:'var(--db-track)',overflow:'hidden'}}><i style={{display:'block',height:'100%',width:Math.max(3,Math.round((Number(r.visits)||0)/maxVisits*100))+'%',background:'#287aff',borderRadius:4}}/></div>
       <strong>{compact(r.visits)}</strong>
       <span className={s.secondary}>{typeof r.search==='number'?r.search.toFixed(1)+'%':'—'}</span>
      </div>)}
     </div>
    </div>
   </div>
  </div>
 </section>;
}
