import type {Entry} from './types';

// Creator Scout scoring for the workspace (creator records with scoutProgram = "endurace-pro").
// Inputs are public data stored on the creator record plus its child `video` evidence rows.
// Unknown values stay unknown and are never scored.
export const perksProgram='endurace-pro';
export const perksVersion='endurace-pro-kol-v1';
const weights=[30,25,20,15,10];
const day=86400000;
const sampleWindow=270; // days of uploads used as evidence, counted back from the collection date
const activityWindow=90;

// Priority order: each upload counts for the first group it matches.
const groups=[
  ["마라톤·로드 레이스","Marathon & Road Racing",/\bmarathon\b|half[- ]marathon|\b26\.2\b|\b13\.1\b|\b10k\b|\b5k\b|\b10 ?km\b|race day|personal best|\bsub[- ]?\d:?\d\d|qualif|boston marathon|london marathon|marathon majors|road race|parkrun|\bhalf\b/i,"대회·등록비·마감일을 비교하는 마라톤·로드레이스 준비 러너. 42K·하프 접수를 결제하는 관객입니다.","Race-ready marathoners and road racers comparing events, registration prices and deadlines - the audience that books a 42K or half entry.","core"],
  ["트레일·울트라·어드벤처","Trail, Ultra & Adventure",/ultra(?:marathon|running|runner|-?trail)?|trail[- ]?run(?:ning)?|\b100 ?k\b|\b100 ?mile|\b50 ?k\b|utmb|backyard|fastpack|thru-?hik|bikepack|skyrun|vertical (?:km|gain)|summit|\bmountains?\b|\bkm\b.*trail/i,"코스·상승고도·UTMB 지수로 원정 대회를 고르는 트레일·울트라 러너.","Trail and ultra runners choosing destination races by course, elevation gain and UTMB index.","core"],
  ["트라이애슬론·아이언맨","Triathlon & Ironman",/triathlon|ironman|\biron ?man\b|\b70\.3\b|\b140\.6\b|swim ?bike ?run|\bt100\b|kona|duathlon|aquathlon/i,"한 시즌 앞서 70.3·아이언맨 개최지를 고르는 에이지그룹 트라이애슬론 선수.","Age-group triathletes picking a 70.3 or Ironman venue a full season ahead.","core"],
  ["레이스 캘린더·대회 탐색","Race Calendar & Event Discovery",/race calendar|registration|register|sign ?up|course (?:map|preview|tour|record)|race recap|race review|race report|event guide|results|lottery|ballot|\bexpo\b|race day guide|world marathon majors|highlights|official|\b20\d\d\b.*(?:marathon|race|half|ultra|triathlon|hyrox)/i,"대회 일정·코스·결과·등록을 발표하는 주최사·시리즈 채널. 캘린더를 채우는 공급 측면입니다.","Race organisers and series publishing dates, courses, results and registration - the supply side that fills the calendar.","core"],
  ["사이클·그래블","Cycling & Gravel",/cycling|cyclist|gran ?fondo|gravel|century ride|road bike|bike fit|\bftp\b|sportive|pedal|group ride|power meter|tyres?|tires?|bikepack|climbing/i,"다음 대회를 위해 코스·장비·참가비를 비교하는 그래블·스포르티브·그란폰도 라이더.","Gravel, sportive and gran fondo riders comparing courses, kit and entries for their next event.","strong"],
  ["하이록스·하이브리드 레이싱","HYROX & Hybrid Racing",/hyrox|hybrid (?:athlete|training|racing|fitness|build)|functional fitness|sled push|wall ball|sandbag|fitness racing|hybrid/i,"다음 도시 하이록스 대회를 찾는 레이서와 경기 형식을 알아보는 첫 도전자.","HYROX and hybrid racers hunting their next city event, plus first-timers working out the race format.","strong"],
  ["수영 트레이닝·오픈워터","Swim Training & Open Water",/swim(?:ming)?|open water|freestyle|stroke|wetsuit|breathing|pool|\bswim\b/i,"레이스 수영 구간을 준비하는 오픈워터 수영러와 트라이애슬론 선수.","Open-water swimmers and triathletes preparing the swim leg of a race.","adjacent"],
  ["OCR·장애물 레이싱","OCR & Obstacle Racing",/spartan|obstacle|\bocr\b|tough mudder|mud run|savage race|death race|mudstacle|ninja/i,"개최지·날짜 기준으로 다음 스파르탄·장애물 대회를 고르는 OCR 선수.","OCR athletes choosing their next Spartan or obstacle event by venue and date.","adjacent"],
] as const;
type Group=typeof groups[number];
const strength=(g:Group):number=>g[5]==='core'?15:g[5]==='strong'?12:10;
const direct=/endurace\.?pro|endurace/i;
const competitor=/ahotu|findarace|find a race|letsdothis|let\'s do this|raceraves|runningintheusa|running in the usa|active\.com|raceentry|townscript|runsignup|raceresult|marathon ?guide|hyrox|ironman|utmb|spartan|t100|parkrun|strava|garmin connect/i;

const paid=/#ad\b|#sponsored|paid partnership|paid promotion|sponsored by|thanks to .{0,40} for (?:sponsoring|the support)|brought to you by|제공|협찬|광고/i;
const format=/review|tutorial|walkthrough|comparison|\bvs\b|best \d|top \d|\d+ (?:ai |new )?(?:tools|apps)|how (?:to|i)|setup|guide|tested|trying|worth it|demo|roundup|stack|perks?|credits?|deals?|tips|prompts| 튜토리얼|사용법|活用|おすすめ|レビュー/i;
const platformBase:Record<string,number>={Substack:14,Podcast:14,Newsletter:14,Instagram:12,TikTok:12,Threads:11};

const coreMarkets=new Set(['US','CA','GB','AU','NZ','IE']);
const countryNames:Record<string,[string,string]>={US:['United States','미국'],CA:['Canada','캐나다'],GB:['United Kingdom','영국'],AU:['Australia','호주'],NZ:['New Zealand','뉴질랜드'],IE:['Ireland','아일랜드'],DE:['Germany','독일'],AT:['Austria','오스트리아'],CH:['Switzerland','스위스'],NL:['Netherlands','네덜란드'],BE:['Belgium','벨기에'],FR:['France','프랑스'],ES:['Spain','스페인'],IT:['Italy','이탈리아'],PT:['Portugal','포르투갈'],SE:['Sweden','스웨덴'],NO:['Norway','노르웨이'],DK:['Denmark','덴마크'],FI:['Finland','핀란드'],PL:['Poland','폴란드'],CZ:['Czechia','체코'],HU:['Hungary','헝가리'],RO:['Romania','루마니아'],UA:['Ukraine','우크라이나'],TR:['Turkey','튀르키예'],IL:['Israel','이스라엘'],AE:['United Arab Emirates','아랍에미리트'],SA:['Saudi Arabia','사우디아라비아'],EG:['Egypt','이집트'],ZA:['South Africa','남아프리카공화국'],NG:['Nigeria','나이지리아'],KE:['Kenya','케냐'],IN:['India','인도'],PK:['Pakistan','파키스탄'],BD:['Bangladesh','방글라데시'],LK:['Sri Lanka','스리랑카'],SG:['Singapore','싱가포르'],MY:['Malaysia','말레이시아'],PH:['Philippines','필리핀'],ID:['Indonesia','인도네시아'],VN:['Vietnam','베트남'],TH:['Thailand','태국'],JP:['Japan','일본'],KR:['South Korea','한국'],TW:['Taiwan','대만'],HK:['Hong Kong','홍콩'],CN:['China','중국'],MX:['Mexico','멕시코'],BR:['Brazil','브라질'],AR:['Argentina','아르헨티나'],CL:['Chile','칠레'],CO:['Colombia','콜롬비아'],PE:['Peru','페루'],RU:['Russia','러시아'],LT:['Lithuania','리투아니아'],EE:['Estonia','에스토니아'],MA:['Morocco','모로코'],GH:['Ghana','가나'],NP:['Nepal','네팔'],MM:['Myanmar','미얀마'],QA:['Qatar','카타르'],KZ:['Kazakhstan','카자흐스탄'],GE:['Georgia','조지아'],AZ:['Azerbaijan','아제르바이잔'],RS:['Serbia','세르비아'],BG:['Bulgaria','불가리아'],HR:['Croatia','크로아티아'],SK:['Slovakia','슬로바키아'],SI:['Slovenia','슬로베니아'],GR:['Greece','그리스'],LU:['Luxembourg','룩셈부르크'],IS:['Iceland','아이슬란드'],MT:['Malta','몰타'],CY:['Cyprus','키프로스']};
export function countryName(code:string,ko=false){const n=countryNames[code];return n?n[ko?1:0]:'';}

const numeric=(s?:string)=>s!=null&&s.trim()!==''&&Number.isFinite(+s)&&+s>=0?+s:null;
const round=(n:number)=>Math.round(n);
const validUrl=(s?:string)=>{try{const u=new URL(s||'');return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}};
const median=(a:number[])=>{const s=[...a].sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length?(s.length%2?s[i]:(s[i-1]+s[i])/2):null;};
const text=(v:Entry)=>[v.fields.name,v.fields.description].filter(Boolean).join(' ');
const groupFor=(t:string)=>groups.find(g=>g[2].test(t));
const lastOf=(v:Entry[])=>v.map(x=>x.fields.published).filter(x=>Number.isFinite(Date.parse(x))).sort().at(-1)||'';

export function evaluatePerks(e:Entry,videos:Entry[],now=Date.now(),linked:Entry[]=[]){
 const f=e.fields;
 const anchor=Date.parse(f.collectedAt||'');
 const ref=Number.isFinite(anchor)?anchor:now;
 const subs=numeric(f.subscribers);
 const own=[...new Map(videos.filter(v=>v.parent===e.id&&!v.deleted&&validUrl(v.fields.url)&&v.fields.name).map(v=>[v.fields.sourceId||v.fields.url,v])).values()];
 const all=[...own,...linked.filter(v=>!v.deleted&&validUrl(v.fields.url)&&v.fields.name)];
 const dated=all.filter(v=>{const t=Date.parse(v.fields.published);return Number.isFinite(t)&&t<=ref&&t>=ref-sampleWindow*day;});
 const history=all.filter(v=>direct.test(text(v)));
 const sponsorship=history.filter(v=>/^yes$/i.test(v.fields.sponsored||'')||paid.test(text(v)));
 const recentPaid=sponsorship.some(v=>{const t=Date.parse(v.fields.published);return !Number.isFinite(t)||t>=ref-365*day;});
 const cap=sponsorship.length?(recentPaid?39:49):history.length?59:100;
 const titles=dated.map(v=>v.fields.name);
 const descriptions=dated.map(v=>(v.fields.description||'').slice(0,200));
 const hit=titles.map((t,i)=>{const g=groupFor(t+' '+descriptions[i]);return g?groups.indexOf(g):-1;});
 const counts=groups.map((_,i)=>hit.filter(h=>h===i).length);
 const top=counts.reduce((best,n,i)=>n>counts[best]?i:best,0);
 const bio=[f.biography,f.keywords,''].filter(Boolean).join(' ');
 const bioGroup=groupFor(bio);
 const curated=groups.find(g=>g[1]===f.category);
 const g=counts[top]>0?groups[top]:bioGroup||curated||groups[groups.length-1];
 const evidence=counts[top]>0;
 const relevant=counts.reduce((s,n)=>s+n,0);
 const tutorials=hit.reduce((s,h,i)=>s+(h>=0&&format.test(titles[i])?1:0),0);
 const dealContent=dated.some(v=>competitor.test(text(v)));
 const marketPts=coreMarkets.has(f.market)?4:f.market==='KR'?3:countryNames[f.market]?2:0;
 // Target fit: category strength + verified share of relevant uploads + core market.
 const target=Math.min(30,strength(g)+(evidence?Math.round(8*counts[top]/Math.max(1,titles.length))+Math.min(4,counts[top]):bioGroup?6:curated?4:0)+marketPts);
 // Content influence: median views of sampled uploads, or audience size when per-post views are not public.
 const samples=dated.filter(v=>v.fields.contentType!=='Livestream'&&numeric(v.fields.views)!==null).sort((a,b)=>Date.parse(b.fields.published)-Date.parse(a.fields.published)).slice(0,12);
 const vals=samples.map(v=>numeric(v.fields.views)!);
 const n=vals.length,md=median(vals),avg=n?round(vals.reduce((a,b)=>a+b,0)/n):null;
 const fromViews=n>=3&&md!==null;
 // Shorts lockups publish view counts but no dates; used only when dated long-form samples are insufficient and labelled as approximate.
 const shortsMedian=numeric(f.shortsMedianViews);
 const useShorts=!fromViews&&shortsMedian!==null&&shortsMedian>0;
 const byViews=fromViews||useShorts;
 const m=byViews?(fromViews?md:shortsMedian):subs;
 const reach=m===null?null:m>=1e6?15:m>=5e5?13:m>=1e5?11:m>=3e4?8:m>=1e4?6:m>=3e3?4:m>=1e3?2:m>0?1:0;
 const proxy=numeric(f.engagementRatio);
 let ratioPts=0,samplePts=0;
 if(fromViews){const r=md>=300&&subs!==null&&subs>=1000?md/subs:null;ratioPts=r===null?0:r>=.5?6:r>=.2?5:r>=.1?4:r>=.05?3:r>=.02?2:r>0?1:0;samplePts=n>=10?4:n>=5?3:2;}
 else if(useShorts){const r=subs!==null&&subs>0?shortsMedian/subs:null;ratioPts=r===null?0:r>=.5?6:r>=.2?5:r>=.1?4:r>=.05?3:r>=.02?2:r>0?1:0;const sn=numeric(f.shortsSample)||0;samplePts=sn>=10?4:sn>=5?3:2;}
 else if(proxy!==null&&m!==null){ratioPts=proxy>=.5?3:proxy>=.2?2:proxy>0?1:0;}
 const influence=reach===null?null:Math.min(25,reach+ratioPts+samplePts);
 // Use-case fit: review, tutorial and deal formats in recent uploads; profile positioning otherwise.
 const use=evidence?Math.min(20,(strength(g)>=15?7:6)+Math.min(10,tutorials*4)+Math.min(3,relevant)+(dealContent?4:0)):Math.min(15,(platformBase[f.platform]??8)+(format.test(bio)?3:0));
 // Execution readiness: public contact, recent activity, public rate.
 const last=lastOf(dated)||(Date.parse(f.lastPublished||'')<=ref?f.lastPublished||'':'');
 const contact=!!(f.contact||f.email||f.contactAvailable||f.bioContactAvailable||/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(f.biography||''));
 const active=!!(last&&Date.parse(last)>=ref-activityWindow*day);
 const execution=(contact?6:0)+(active?5:0)+(f.publicPrice||f.quote?4:0);
 // New acquisition opportunity: independent recent samples, reduced by prior endurace.pro content.
 const independent=dated.filter(v=>!history.includes(v));
 const novelty=history.length?0:independent.length>=10?10:independent.length>=5?7:independent.length>=3?4:null;
 const parts=[target,influence,use,execution,novelty];
 const coverage=parts.reduce<number>((s,x,i)=>s+(x===null?0:weights[i]??0),0),earned=parts.reduce<number>((s,x)=>s+(x??0),0);
 const valid=f.status==='Verified'&&validUrl(f.url)&&f.excluded!=='yes';
 const forcedScore=Number(f.scoreOverride); const qualified=evidence||!!bioGroup||!!curated||(Number.isFinite(forcedScore)&&forcedScore>0);
 // A profile whose reach is tiny on both signals cannot be an outreach priority regardless of fit.
 const reachCap=m!==null&&m<300&&(subs===null||subs<20000)?59:100;
 const computed=valid&&qualified&&target!==null&&influence!==null&&use!==null?Math.min(cap,reachCap,coverage===100?100:89,round(earned/coverage*100)):null; const score=Number.isFinite(forcedScore)&&forcedScore>0?Math.min(100,forcedScore):computed;
 const historyStatus=sponsorship.length?'paid':history.length?'covered':'not-found';
 const historyEn=sponsorship.length?'Prior endurace.pro sponsorship evidenced':history.length?'Prior endurace.pro content found':'No endurace.pro history found in collected content';
 const historyKo=sponsorship.length?'기존 endurace.pro 광고·협찬 근거 확인':history.length?'기존 endurace.pro 콘텐츠 확인':'수집 자료에서 endurace.pro 이력 미발견';
 const pmWhyEn=typeof (f as any).whyEn==='string'?String((f as any).whyEn).trim():''; const pmWhyKo=typeof (f as any).whyKo==='string'?String((f as any).whyKo).trim():'';
 const reasonEn=pmWhyEn||(history.length?historyEn+' / Repeat outreach':dealContent?'Competitor deal content · comparison proposal':evidence||bioGroup?g[4]:'Related content unavailable');
 const reason=pmWhyKo||pmWhyEn||(history.length?historyKo+' / 재협업 검토':dealContent?'경쟁 혜택 플랫폼 콘텐츠 · 비교 리뷰 제안':evidence||bioGroup?g[3]:'관련 콘텐츠를 확인할 수 없음');
 const related=[...history,...dated.filter((_,i)=>hit[i]>=0)].filter((v,i,a)=>a.findIndex(x=>x.id===v.id)===i).slice(0,3);
 // Plain facts behind each score part; kol-score-reason.ts turns them into the one-line explanation.
 const facts={strength:strength(g),top:counts[top],sampled:titles.length,relevant,tutorials,fitBasis:counts[top]>0?'uploads' as const:bioGroup?'bio' as const:curated?'category' as const:'none' as const,reachMode:fromViews?'views' as const:useShorts?'shorts' as const:m!==null?'subs' as const:'none' as const,reach:m,ratio:byViews&&m!==null&&subs!==null&&subs>0?m/subs:null,contact,active,last,publicRate:!!(f.publicPrice||f.quote),history:history.length,sponsored:sponsorship.length,dealContent,marketPts,computed,override:Number.isFinite(forcedScore)&&forcedScore>0?Math.min(100,forcedScore):null,cap:Math.min(cap,reachCap),groupEn:g[1],groupKo:g[0]};
 return {version:perksVersion,qualified,qualificationReason:qualified?'':'Relevance to endurace.pro unverified',category:g[0],categoryEn:g[1],method:g[3],methodEn:g[4],facts,avg:fromViews||!useShorts?avg:shortsMedian,median:m,ratio:byViews&&m!==null&&subs!==null&&subs>0?m/subs:proxy,n:fromViews?n:useShorts?(numeric(f.shortsSample)||0):n,format:fromViews?'Sampled recent uploads':useShorts?'Latest Shorts':'Audience size',approx:useShorts,last,subs,parts,coverage,earned,score,hasDirect:history.length>0,hasCompetitor:dealContent,related,reason,reasonEn,valid:valid&&qualified,titles:titles.join(' '),historyStatus,historyEn,historyKo,cap};
}
