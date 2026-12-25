'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {ArrowUp,Check,LoaderCircle} from 'lucide-react';
import {useApp} from './context';
import s from './home-growth-chat.module.css';
import pmProblems from '../../public/data/pm-problems.json';
type Turn={question:string;displayQuestion?:string;answer?:string;error?:boolean};
type PmProblem={id:string;theme:string;problem:string;problemKo:string;fix:string;fixKo:string;severity:string};
type PmTheme={theme:string;label:string;labelKo:string;count:number};
const PM=(pmProblems as unknown as {count:number;highCount:number;themes:PmTheme[];problems:PmProblem[]});
// PM opening: the top problem clusters in the collected feedback, each with a concrete product fix proposal.
function pmSummary(ko:boolean){
 const th=PM.themes.slice(0,2);
 const t1=th[0]?th[0].count:0, t2=th[1]?th[1].count:0;
 const cut=(v:string,n:number)=>v.length<=n?v:(v.lastIndexOf(' ',n)>10?v.slice(0,v.lastIndexOf(' ',n)):v.slice(0,n))+'…';
 const fixOf=(theme:string)=>{const p=PM.problems.find(x=>x.theme===theme);return ko?cut(String(p?.fixKo||p?.fix||''),52):cut(String(p?.fix||''),102)};
 if(!PM.count) return ko?'Leo, 아직 확인된 사용자 피드백이 없어요.\n경쟁사 리뷰와 러닝 포럼에서 피드백을 모아 오면 바로 개선안으로 정리해 드릴게요.\n어떤 부분부터 볼까요?':'Leo, no user feedback has been collected yet.\nOnce rival reviews and race forums are pooled, I will turn them into concrete fixes.\nWhat should we look at first?';
 return ko
  ?'Leo, 수집한 사용자 피드백 '+PM.count+'건은 '+th[0].labelKo+'('+t1+'건)과 '+th[1].labelKo+'('+t2+'건)에 몰려 있어요.\n개선안 1: '+fixOf(th[0].theme)+'\n개선안 2: '+fixOf(th[1].theme)+'\n이 중 어떤 개선부터 시작할까요?'
  :'Leo, the '+PM.count+' collected user problems cluster in '+String(th[0].label||'').toLowerCase()+' ('+t1+') and '+String(th[1].label||'').toLowerCase()+' ('+t2+').\nImprovement one: '+fixOf(th[0].theme)+'.\nImprovement two: '+fixOf(th[1].theme)+'.\nWhich improvement should we ship first?';
}
export function HomeGrowthChat({search,bounce}:{search:number;bounce:number|null}){
 const {lang}=useApp(),ko=lang==='ko',t=(en:string,kr:string)=>lang==='ko'?kr:en;
 const [draft,setDraft]=useState(''),[turns,setTurns]=useState<Turn[]>([]),[busy,setBusy]=useState(false),[selected,setSelected]=useState<string|null>(null),[daily,setDaily]=useState<{en:string;kr:string}|null>(null);
 const scroll=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),lock=useRef(false);
 const summaryTitle=t("Leo, here's today's summary.",'Leo, 이건 오늘의 요약입니다.');
 const summaryFallback=pmSummary(lang==='ko');
const summary=daily?t(daily.en,daily.kr):summaryFallback;
 const choices=[
  {id:'A',title:ko?'A. 계정 안 환불 진행 상태':'A. Refund status in the account',body:ko?'티켓별 환불 규정, 청구 진행 상태, 기간 내 직접 환불':'Refund rules per ticket, a claim status tracker, and self-service refunds inside the quoted window.'},
  {id:'B',title:ko?'B. 접수 중 대회 필터':'B. Still-open race filter',body:ko?'카드마다 접수 마감·가격 구간 마감일 표시, \'접수 중\' 필터':'Entry and price-tier deadlines on every race card, with an open-only filter.'}
 ];
async function send(q:string,pick?:string,displayQuestion?:string){q=q.trim();if(!q||lock.current)return;lock.current=true;setBusy(true);if(pick)setSelected(pick);setDraft('');
 const seed={question:t('What should we work on today?','오늘 무엇을 해야 할까요?'),answer:['Estimated search traffic: '+search.toFixed(1)+'%',summaryTitle,...choices.map(v=>v.title+' '+v.body),bounce===null?'':'Estimated bounce rate: '+bounce.toFixed(1)+'%'].join('\n')};
 const history=[seed,...turns.filter(v=>v.answer).map(v=>({question:v.question,answer:v.answer!}))].slice(-3);
 setTurns(v=>[...v,{question:q,displayQuestion}]);try{const r=await fetch('/api/growth-agent-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,lang,history}),signal:AbortSignal.timeout(35000)});const j=await r.json();if(!r.ok||typeof j.answer!=='string'||!j.answer.trim())throw Error();setTurns(v=>v.map((x,i)=>i===v.length-1?{...x,answer:j.answer}:x));}catch{setTurns(v=>v.map((x,i)=>i===v.length-1?{...x,error:true}:x));}finally{lock.current=false;setBusy(false);}}
 function submit(e:FormEvent){e.preventDefault();void send(draft);}
 useEffect(()=>{if(turns.length&&scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight;},[turns,busy]);
 useEffect(()=>{let on=true;fetch('/api/growth-daily-summary',{signal:AbortSignal.timeout(30000)}).then(r=>r.ok?r.json():null).then(j=>{if(on&&j&&typeof j.en==='string'&&typeof j.kr==='string'&&j.en.trim()&&j.kr.trim())setDaily({en:j.en,kr:j.kr})}).catch(()=>{});return()=>{on=false}},[]);
 return <section className={s.panel} data-home-growth-chat aria-label="Growth Agent">
 <header className={s.header}><img className={s.avatar} src="/brand/agent-mochi.webp" alt=""/><div className={s.identity}><h2>Leo</h2><span>{t("Here's today's summary.",'이건 오늘의 요약입니다.')}</span></div></header>
 <div className={s.thread} ref={scroll} role="log" aria-live="polite" aria-label={t('Conversation','대화')}>
 
 <div className={s.agent+' '+s.greeting}><div>{summary}</div>
 <div className={s.choices} role="group" aria-label={t('Choose a starting point','시작할 항목 선택')}>{choices.map(v=><button key={v.id} type="button" aria-pressed={selected===v.id} disabled={busy} onClick={()=>void send('I choose '+v.title+'. What should I do first, and why? Answer briefly.',v.id,v.title)}><span className={s.choiceLetter}>{v.id}</span><span className={s.choiceCopy}>{v.title.slice(3)}<small>{v.body}</small></span>{selected===v.id&&<Check aria-hidden="true" size={14} className={s.choiceCheck}/>}</button>)}</div></div>
 {turns.map((v,i)=><div key={i} className={s.turn}><div className={s.user}>{v.displayQuestion??v.question}</div>{v.answer?<div className={s.agent}>{v.answer}</div>:v.error?<div className={s.failure} role="alert">{t('AI connection unavailable.','AI 연결이 원활하지 않습니다.')} <button type="button" disabled={busy} onClick={()=>void send(v.question,undefined,v.displayQuestion)}>{t('Retry','다시 시도')}</button></div>:<div className={s.agent}><LoaderCircle size={13} className={s.spin}/> {t('Preparing reply…','답변 작성 중…')}</div>}</div>)}
 </div><form className={s.composer} onSubmit={submit}><input ref={input} aria-label={t('Message Growth Agent','Growth Agent에게 메시지')} placeholder={t('Message Growth Agent…','메시지 입력…')} value={draft} maxLength={1500} onChange={e=>setDraft(e.target.value)}/><button type="submit" disabled={!draft.trim()||busy} aria-label={t('Send message','메시지 보내기')}><ArrowUp size={17}/></button></form></section>;
}
