export type Task={id:string;en:string;ko:string;start:number;end:number;done:boolean;kind:string;sourceUrl?:string;channels?:string[];steps?:string[];stepsKo?:string[];status?:"planned"|"active"|"approval"|"waiting";progressDay?:number;phase?:number;milestones?:{day:number;en:string;ko:string}[];dependsOn?:string[];repeatEvery?:number;workDays?:number};
export const roadmapPhases:string[][]=[
  [
    "Discover",
    "발견·조사"
  ],
  [
    "Define",
    "정의·설계"
  ],
  [
    "Deliver",
    "개발·검증"
  ],
  [
    "Learn",
    "출시·피드백"
  ]
];
export const initial:Task[]=[
  {
    "id": "funnel-walk",
    "phase": 0,
    "start": 1,
    "end": 3,
    "kind": "research",
    "en": "Walk the race discovery funnel",
    "ko": "대회 탐색 퍼널 직접 체험",
    "channels": [
      "product"
    ],
    "steps": [
      "Sign up, find a race near Seoul, click Register.",
      "Write down every place the flow asks you to guess."
    ],
    "stepsKo": [
      "가입 후 서울 근처 대회를 찾아 등록 버튼을 누릅니다.",
      "흐름이 추측을 요구하는 지점을 모두 적습니다."
    ],
    "status": "planned",
    "done": true
  },
  {
    "id": "organizer-interviews",
    "phase": 0,
    "start": 6,
    "end": 14,
    "kind": "research",
    "en": "Interview five race organizers",
    "ko": "주최사 5곳 인터뷰",
    "channels": [
      "product",
      "gmail"
    ],
    "steps": [
      "Ask how they list races and where entries come from.",
      "Ask what happens between submitting and going live."
    ],
    "stepsKo": [
      "대회 등록 방식과 참가자 유입 경로를 묻습니다.",
      "제출과 공개 사이에 무슨 일이 있는지 묻습니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "funnel-walk"
    ]
  },
  {
    "id": "athlete-interviews",
    "phase": 0,
    "start": 1,
    "end": 9,
    "kind": "research",
    "en": "Interview six athletes",
    "ko": "선수 6명 인터뷰",
    "channels": [
      "product",
      "docs"
    ],
    "steps": [
      "Ask how they found and chose their last race.",
      "Ask which page they checked before paying."
    ],
    "stepsKo": [
      "지난 대회를 어떻게 찾고 골랐는지 묻습니다.",
      "결제 전에 어느 페이지를 봤는지 묻습니다."
    ],
    "status": "planned",
    "done": false
  },
  {
    "id": "funnel-baseline",
    "phase": 0,
    "start": 4,
    "end": 10,
    "kind": "analytics",
    "en": "Baseline the discovery funnel",
    "ko": "탐색 퍼널 기준선 측정",
    "channels": [
      "analytics"
    ],
    "steps": [
      "Pull 30 days of race views and outbound clicks.",
      "Write the four funnel rates on one page."
    ],
    "stepsKo": [
      "30일치 대회 조회와 외부 클릭을 뽑습니다.",
      "퍼널 전환율 4개를 한 장에 적습니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "funnel-walk"
    ]
  },
  {
    "id": "rival-teardown",
    "phase": 0,
    "start": 4,
    "end": 11,
    "kind": "research",
    "en": "Tear down three rival calendars",
    "ko": "경쟁 3사 캘린더 분석",
    "channels": [
      "product",
      "docs"
    ],
    "steps": [
      "Compare filters, race pages and register paths.",
      "Note every filter they have and we do not."
    ],
    "stepsKo": [
      "필터, 대회 페이지, 등록 동선을 비교합니다.",
      "경쟁사에 있고 우리에게 없는 필터를 적습니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "funnel-walk"
    ]
  },
  {
    "id": "race-page-spec",
    "phase": 1,
    "start": 12,
    "end": 20,
    "kind": "planning",
    "en": "Write the race page spec",
    "ko": "대회 페이지 스펙 작성",
    "channels": [
      "docs",
      "product"
    ],
    "steps": [
      "Cover the division picker and Register button.",
      "Set the requirements for filters and data quality."
    ],
    "stepsKo": [
      "부문 선택과 등록 버튼을 중심으로 씁니다.",
      "필터와 데이터 품질 요구사항을 정합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "athlete-interviews",
      "rival-teardown"
    ]
  },
  {
    "id": "user-stories-ac",
    "phase": 1,
    "start": 15,
    "end": 22,
    "kind": "documentation",
    "en": "Write user stories with criteria",
    "ko": "인수 조건 포함 유저 스토리",
    "channels": [
      "docs"
    ],
    "steps": [
      "Ten stories, each with testable acceptance lines.",
      "Review them with engineers before sprint planning."
    ],
    "stepsKo": [
      "검증 가능한 인수 조건을 붙여 10개 작성합니다.",
      "스프린트 계획 전에 엔지니어와 검토합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "athlete-interviews",
      "organizer-interviews"
    ]
  },
  {
    "id": "prototype-figma",
    "phase": 1,
    "start": 16,
    "end": 30,
    "kind": "building",
    "en": "Prototype the race page in Figma",
    "ko": "Figma로 대회 페이지 시제품",
    "channels": [
      "docs",
      "product"
    ],
    "steps": [
      "Two variants: current picker versus one default.",
      "Link both flows from listing card to Register."
    ],
    "stepsKo": [
      "현재 방식과 기본 부문 제안 두 안을 만듭니다.",
      "두 흐름 모두 목록 카드에서 등록까지 잇습니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "race-page-spec",
      "user-stories-ac"
    ]
  },
  {
    "id": "tracking-plan",
    "phase": 1,
    "start": 22,
    "end": 30,
    "kind": "documentation",
    "en": "Write the event tracking plan",
    "ko": "이벤트 추적 계획서 작성",
    "channels": [
      "analytics",
      "docs"
    ],
    "steps": [
      "Name nine funnel events with properties.",
      "Give every event a trigger and an owner."
    ],
    "stepsKo": [
      "퍼널 이벤트 9개와 속성을 정의합니다.",
      "이벤트마다 트리거와 담당자를 정합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "funnel-baseline",
      "race-page-spec"
    ]
  },
  {
    "id": "rice-backlog",
    "phase": 1,
    "start": 24,
    "end": 30,
    "kind": "planning",
    "en": "RICE-score the backlog with founders",
    "ko": "창업자와 RICE 백로그 정리",
    "channels": [
      "docs",
      "slack"
    ],
    "steps": [
      "Score reach, impact, confidence and effort.",
      "Agree the top five for the next two sprints."
    ],
    "stepsKo": [
      "도달, 영향, 확신, 노력을 점수화합니다.",
      "다음 두 스프린트 상위 5개를 합의합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "rival-teardown",
      "race-page-spec"
    ]
  },
  {
    "id": "usability-sessions",
    "phase": 2,
    "start": 28,
    "end": 38,
    "kind": "testing",
    "en": "Run five usability sessions",
    "ko": "사용성 테스트 5회 진행",
    "channels": [],
    "steps": [
      "Watch athletes pick a division and reach Register.",
      "Count where they hesitate or scroll back."
    ],
    "stepsKo": [
      "선수가 부문을 고르고 등록까지 가는지 봅니다.",
      "망설이거나 되돌아보는 지점을 셉니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "prototype-figma"
    ]
  },
  {
    "id": "instrument-funnel",
    "phase": 2,
    "start": 30,
    "end": 42,
    "kind": "analytics",
    "en": "Instrument the funnel in PostHog",
    "ko": "PostHog 퍼널 계측 구축",
    "channels": [
      "analytics",
      "github"
    ],
    "steps": [
      "Ship race_search through register_click events.",
      "Verify five events in live debug before sign-off."
    ],
    "stepsKo": [
      "race_search부터 register_click까지 심습니다.",
      "승인 전에 실제 이벤트 5개를 검증합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "tracking-plan"
    ]
  },
  {
    "id": "uat-checklist",
    "phase": 2,
    "start": 44,
    "end": 56,
    "kind": "testing",
    "en": "UAT the v2 race page",
    "ko": "v2 대회 페이지 UAT",
    "channels": [
      "product"
    ],
    "steps": [
      "Check 30 races in 5 countries before release.",
      "Sign off each story against its acceptance lines."
    ],
    "stepsKo": [
      "출시 전 5개국 30개 대회를 점검합니다.",
      "스토리마다 인수 조건 충족을 확인합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "prototype-figma",
      "instrument-funnel"
    ]
  },
  {
    "id": "division-ab-test",
    "phase": 2,
    "start": 34,
    "end": 52,
    "kind": "experiment",
    "en": "Run the division-picker A/B test",
    "ko": "부문 선택 A/B 테스트",
    "channels": [
      "analytics",
      "product"
    ],
    "steps": [
      "Split new visitors 50/50 for two weeks.",
      "Read the result on register clicks, not page views."
    ],
    "stepsKo": [
      "신규 방문자를 2주간 반반으로 나눕니다.",
      "조회수가 아닌 신청 클릭으로 결과를 판단합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "instrument-funnel",
      "usability-sessions"
    ]
  },
  {
    "id": "release-walkthrough",
    "phase": 2,
    "start": 46,
    "end": 53,
    "kind": "video",
    "en": "Record a 3-minute release walkthrough",
    "ko": "3분 릴리스 영상 녹화",
    "channels": [
      "slack"
    ],
    "steps": [
      "Show the new picker flow for the founders.",
      "Post the link and the decision log in Slack."
    ],
    "stepsKo": [
      "새 부문 선택 흐름을 창업자에게 보여줍니다.",
      "링크와 결정 기록을 슬랙에 올립니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "prototype-figma",
      "usability-sessions"
    ]
  },
  {
    "id": "launch-race-page",
    "phase": 2,
    "start": 54,
    "end": 62,
    "kind": "conversion",
    "en": "Ship v2 race page to everyone",
    "ko": "v2 대회 페이지 전체 배포",
    "channels": [
      "product",
      "slack"
    ],
    "steps": [
      "Flip the flag after UAT and the A/B readout.",
      "Watch the funnel hourly on release day."
    ],
    "stepsKo": [
      "UAT와 A/B 결과 확인 후 전체 공개합니다.",
      "출시 당일 시간별로 퍼널을 지켜봅니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "uat-checklist",
      "division-ab-test"
    ]
  },
  {
    "id": "monthly-metric-review",
    "phase": 3,
    "start": 70,
    "end": 84,
    "kind": "analytics",
    "en": "Monthly metric review with founders",
    "ko": "월간 지표 리뷰 미팅",
    "channels": [
      "analytics",
      "slack"
    ],
    "steps": [
      "Walk the north star and three funnel rates.",
      "Decide one thing to stop and one to scale."
    ],
    "stepsKo": [
      "북극성 지표와 퍼널 전환율 3개를 봅니다.",
      "중단 1개와 확대 1개를 정합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "instrument-funnel",
      "division-ab-test"
    ],
    "repeatEvery": 30
  },
  {
    "id": "weekly-feedback-review",
    "phase": 3,
    "start": 58,
    "end": 90,
    "kind": "monitoring",
    "en": "Run the weekly feedback review",
    "ko": "주간 피드백 리뷰 진행",
    "channels": [
      "docs",
      "slack"
    ],
    "steps": [
      "Read tagged feedback, bugs and reviews each Friday.",
      "Turn the top three into next week's tickets."
    ],
    "stepsKo": [
      "매주 금요일 의견, 버그, 후기를 읽습니다.",
      "상위 3개를 다음 주 티켓으로 만듭니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "launch-race-page"
    ],
    "repeatEvery": 7
  },
  {
    "id": "next-quarter-brief",
    "phase": 3,
    "start": 84,
    "end": 90,
    "kind": "documentation",
    "en": "Write the next-quarter product brief",
    "ko": "다음 분기 제품 브리프 작성",
    "channels": [
      "docs",
      "slack"
    ],
    "steps": [
      "Tie findings to the next ten backlog items.",
      "Close with the metric each item is expected to move."
    ],
    "stepsKo": [
      "조사 결과를 다음 백로그 10개로 잇습니다.",
      "항목마다 움직일 지표를 적어 마무리합니다."
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "monthly-metric-review",
      "rice-backlog"
    ]
  }
];

const roadmapVersion = "20261223-endurace-pro-v1";

/** Reads the saved plan only when it belongs to this roadmap revision; otherwise restores the generated defaults. */
export function readStoredStrategyTasks(): Task[] {
  try {
    const key = 'endurace-pro-growth-strategy-v1';
    const revisionKey = 'endurace-pro-growth-strategy-revision';
    const raw = localStorage.getItem(key);
    if (raw && localStorage.getItem(revisionKey) === roadmapVersion) {
      const saved: Task[] = JSON.parse(raw);
      if (Array.isArray(saved) && saved.every(task => task && typeof task.id === 'string' &&
        typeof task.en === 'string' && Number.isFinite(task.start) && Number.isFinite(task.end))) return saved;
    }
    localStorage.setItem(key, JSON.stringify(initial));
    localStorage.setItem(revisionKey, roadmapVersion);
  } catch { /* Use defaults if the saved plan is unreadable. */ }
  return initial;
}

export const planDetails:Record<string,{priority:string;evidence:string;evidenceKo:string;hypothesis:string;hypothesisKo:string;brief:string;briefKo:string;kpi:string;kpiKo:string;gate:string;gateKo:string;url:string}>=
{
  "funnel-walk": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Create an athlete account on endurace.pro, set the city to Seoul, find a race and press the register button on a mobile-sized window. Log every step where the page asks you to guess: the header city, the popular row, the filters, the sold-out price and the 43-division picker.",
    "briefKo": "엔듀라스에 선수 계정을 만들고 도시를 서울로 두고 대회를 찾아 등록 버튼까지 눌러 봅니다. 헤더 도시, 인기 줄, 필터, 매진 가격, 43개 부문 선택처럼 추측을 요구하는 지점을 모두 기록합니다.",
    "kpi": "One end-to-end walk with 8 or more logged friction points",
    "kpiKo": "이탈·마찰 지점 8개 이상 기록한 완주 1건",
    "gate": "",
    "gateKo": "",
    "url": "/events/south-korea/incheon/hybrid/byd-hyrox-incheon-2027"
  },
  "organizer-interviews": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Talk to five organizers: two with a free listing, two on another registration platform, one running a large multi-division event. Ask how they list races today, where entries come from and what happens between submitting an event and seeing it live.",
    "briefKo": "주최사 다섯 곳과 이야기합니다. 무료 등록 2곳, 다른 등록 플랫폼 사용 2곳, 대형 멀티 부문 대회 1곳입니다. 오늘 어떻게 대회를 등록하는지, 참가자가 어디서 오는지, 제출과 공개 사이에 무슨 일이 있는지 묻습니다.",
    "kpi": "5 interviews, a quote and a workaround from each",
    "kpiKo": "인터뷰 5건, 각 1개 인용과 우회 방법",
    "gate": "",
    "gateKo": "",
    "url": "/for-organizers"
  },
  "athlete-interviews": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Interview six athletes across road running, triathlon and HYROX: two first-timers, two who race more than three times a year, two who travel abroad for races. Reconstruct the last race they actually registered for, step by step, and ask which page they trusted before paying.",
    "briefKo": "로드 러닝·트라이애슬론·하이록스를 오가는 선수 6명을 인터뷰합니다. 첫 도전 2명, 연 3회 이상 2명, 해외 원정 2명입니다. 마지막으로 실제 신청한 대회를 단계별로 되짚고 결제 전에 어느 페이지를 믿었는지 묻습니다.",
    "kpi": "6 interviews with the last registration retold step by step",
    "kpiKo": "마지막 신청 과정을 단계별로 재구성한 인터뷰 6건",
    "gate": "",
    "gateKo": "",
    "url": "/events/south-korea/incheon/hybrid/byd-hyrox-incheon-2027"
  },
  "funnel-baseline": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Before changing anything, write the baseline for the north star: race_page_view, division_selected, register_click and outbound_redirect for the last 30 days, split by discipline and by top 20 races. If a step is not tracked yet, record that gap in the tracking plan instead of estimating.",
    "briefKo": "무엇도 바꾸기 전에 북극성 지표의 기준선을 적습니다. 최근 30일의 race_page_view, division_selected, register_click, outbound_redirect를 종목별·상위 20개 대회별로 나눕니다. 아직 계측되지 않은 단계는 추정하지 말고 추적 계획서에 공백으로 기록합니다.",
    "kpi": "Baseline table for 4 funnel events over 30 days",
    "kpiKo": "30일치 퍼널 이벤트 4개 기준선 표",
    "gate": "",
    "gateKo": "",
    "url": "/events"
  },
  "rival-teardown": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Tear down three rivals that publish a public race calendar: World's Marathons, Find a Race and one more accessible calendar such as Race Roster. Capture how they narrow a large calendar (continent, country, month, distance, this weekend, near me), what a listing card shows, and how many clicks it takes to reach registration. Ahotu and Let's Do This blocked automated access and are left out.",
    "briefKo": "공개 대회 캘린더를 운영하는 경쟁 3사를 분석합니다. World's Marathons, Find a Race, 그리고 Race Roster 같은 접근 가능한 캘린더 1곳입니다. 큰 캘린더를 어떻게 좁히는지(대륙·국가·월·거리·이번 주말·내 주변), 카드에 무엇을 보여 주는지, 신청까지 몇 번 클릭하는지 기록합니다. Ahotu와 Let's Do This는 접근이 막혀 제외합니다.",
    "kpi": "3 rivals compared on 6 filters, card fields and click depth",
    "kpiKo": "경쟁 3사, 필터 6종·카드 필드·클릭 수 비교",
    "gate": "",
    "gateKo": "",
    "url": "/events?discipline=triathlon"
  },
  "race-page-spec": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Write one spec for the race page that covers: a recommended division on events with more than 10 divisions, a one-click \"see all divisions\", server-applied filters in the URL, a start time shown only when known, and price status rules so a sold-out race never reads Free. Attach the wireframe from Figma and the acceptance criteria from the user stories.",
    "briefKo": "대회 페이지 스펙 하나를 씁니다. 부문이 10개를 넘는 대회의 추천 부문, 한 번에 여는 전체 부문, URL에 담겨 서버에서 적용되는 필터, 확인된 경우에만 보이는 시작 시간, 매진 대회가 Free로 읽히지 않는 가격 상태 규칙을 담습니다. Figma 와이어프레임과 유저 스토리의 인수 조건을 붙입니다.",
    "kpi": "Spec reviewed by 2 engineers and 1 founder, no open questions left",
    "kpiKo": "엔지니어 2명·창업자 1명 검토, 미해결 질문 0건",
    "gate": "Spec reviewed before the prototype starts",
    "gateKo": "시제품 시작 전 스펙 검토 완료",
    "url": "/events/south-korea/incheon/hybrid/byd-hyrox-incheon-2027"
  },
  "user-stories-ac": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Write ten user stories from the interviews and the funnel baseline, each with testable acceptance criteria in the Given/When/Then form so QA and UAT can run them. Cover the athlete and organizer roles; keep each story small enough for one sprint.",
    "briefKo": "인터뷰와 퍼널 기준선에서 유저 스토리 10개를 씁니다. QA와 UAT가 그대로 실행할 수 있도록 검증 가능한 인수 조건을 붙입니다. 선수와 주최사 역할을 모두 다루고, 스토리 하나가 한 스프린트에 들어가게 작게 유지합니다.",
    "kpi": "10 stories, each with 2 or more acceptance criteria",
    "kpiKo": "스토리 10개, 각 인수 조건 2개 이상",
    "gate": "Every story reviewed by an engineer before sprint planning",
    "gateKo": "스프린트 계획 전 엔지니어 검토 완료",
    "url": "/docs"
  },
  "prototype-figma": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Build a clickable Figma prototype of the race page in two variants: today's 43-division picker, and one with a recommended division, a short reason and a single \"see all\" link. Both paths must run from the listing card to the register button so the usability sessions can compare the two.",
    "briefKo": "대회 페이지 클릭 가능한 Figma 시제품을 두 안으로 만듭니다. 오늘의 43개 부문 선택 화면과, 추천 부문 1개·짧은 이유·전체 보기 링크가 있는 화면입니다. 사용성 테스트에서 두 안을 비교할 수 있도록 두 경로 모두 목록 카드에서 등록 버튼까지 이어져야 합니다.",
    "kpi": "2 linked variants covering card to register",
    "kpiKo": "카드에서 등록까지 이어지는 두 안",
    "gate": "Prototype link usable on mobile without a walkthrough",
    "gateKo": "설명 없이 모바일에서 쓸 수 있는 시제품 링크",
    "url": "/events/south-korea/incheon/hybrid/byd-hyrox-incheon-2027"
  },
  "tracking-plan": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Write the tracking plan for the discovery funnel in PostHog: race_search, filter_applied, race_page_view, division_selected, register_click, outbound_redirect, signup_started, signup_completed, organizer_lead. For each, give the trigger, client or server side, properties, and the one question it answers.",
    "briefKo": "탐색 퍼널 추적 계획서를 PostHog 기준으로 씁니다. race_search, filter_applied, race_page_view, division_selected, register_click, outbound_redirect, signup_started, signup_completed, organizer_lead입니다. 이벤트마다 트리거, 클라이언트/서버 구분, 속성, 답하려는 질문 하나를 적습니다.",
    "kpi": "9 events with trigger, side and properties signed off",
    "kpiKo": "이벤트 9개 트리거·발생 위치·속성 승인",
    "gate": "Engineer signs off that each event can be shipped as written",
    "gateKo": "적힌 그대로 구현 가능하다는 엔지니어 승인",
    "url": "/events"
  },
  "rice-backlog": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Run one 90-minute scoring session with the founders using RICE: reach from the funnel baseline, impact on register_click or paid entries, confidence from the interviews, effort from the engineers' estimates. Publish the ranked list and mark what falls below the line for the quarter.",
    "briefKo": "창업자와 90분짜리 RICE 점수 회의를 한 번 엽니다. 도달은 퍼널 기준선에서, 영향은 register_click 또는 유료 참가 건에서, 확신은 인터뷰에서, 노력은 엔지니어 추정에서 가져옵니다. 순위표를 공개하고 이번 분기 기준선 아래 항목을 표시합니다.",
    "kpi": "Ranked backlog agreed by all founders in one session",
    "kpiKo": "한 회의에서 창업자 전원이 합의한 백로그 순위표",
    "gate": "Top 5 items agreed before the next sprint starts",
    "gateKo": "다음 스프린트 시작 전 상위 5개 합의",
    "url": "/"
  },
  "usability-sessions": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Run five moderated sessions of 20 minutes with athletes who have registered for a race in the last year, three of them first-timers on multi-division events. Give each the same task: \"You want to enter HYROX Incheon in May. Find out what it costs and start your entry.\" Record time to click, wrong turns and verbatim quotes.",
    "briefKo": "최근 1년 안에 대회를 신청한 선수 5명과 20분 중재 세션을 엽니다. 3명은 멀티 부문 대회 첫 도전자입니다. 같은 과제를 줍니다. \"5월 하이록스 인천에 나가고 싶다. 비용을 알아보고 신청을 시작해 보세요.\" 클릭까지 걸린 시간, 잘못 든 길, 원문 인용을 기록합니다.",
    "kpi": "5 sessions; variant B reaches register with fewer wrong turns",
    "kpiKo": "세션 5건, B안이 오클릭 더 적게 등록 도달",
    "gate": "Both variants tested with at least 2 first-timers",
    "gateKo": "두 안 모두 첫 도전자 2명 이상 테스트",
    "url": "/events/south-korea/incheon/hybrid/byd-hyrox-incheon-2027"
  },
  "instrument-funnel": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Ship the nine tracking events from the plan to production in PostHog, starting with the ones that answer the north star: race_page_view, register_click and outbound_redirect with the placement and division properties. Check each event in live debug on three real race pages and one organizer flow before calling it done.",
    "briefKo": "추적 계획서의 이벤트 9개를 PostHog에 배포합니다. 북극성에 답하는 race_page_view, register_click, outbound_redirect부터 노출 위치와 부문 속성을 붙여 심습니다. 실제 대회 페이지 3곳과 주최사 흐름 1곳에서 라이브 디버그로 확인한 뒤 완료로 표시합니다.",
    "kpi": "9 events live, verified on 4 pages",
    "kpiKo": "이벤트 9개 배포, 4개 페이지에서 확인",
    "gate": "North-star events verified before any A/B test starts",
    "gateKo": "A/B 테스트 시작 전 북극성 이벤트 검증",
    "url": "/events"
  },
  "uat-checklist": {
    "priority": "P2",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Write and run the UAT checklist for the v2 race page across 30 races in 5 countries: recommended division appears only on events with more than 10 divisions, filters stay in the URL after reload, no unknown start time is shown, a sold-out race never shows Free. Each user story is signed off against its own acceptance criteria, and anything that fails goes back to the engineer with a screenshot.",
    "briefKo": "v2 대회 페이지 UAT 체크리스트를 만들어 5개국 30개 대회에서 실행합니다. 추천 부문은 부문이 10개를 넘는 대회에만 나오는지, 새로고침 후에도 필터가 URL에 남는지, 모르는 시작 시간이 표시되지 않는지, 매진 대회가 Free를 보여 주지 않는지 확인합니다. 유저 스토리마다 인수 조건으로 승인하고, 실패 항목은 스크린샷과 함께 엔지니어에게 돌려보냅니다.",
    "kpi": "30 races in 5 countries checked; 0 P0 defects open at sign-off",
    "kpiKo": "5개국 30개 대회 점검, 승인 시 P0 결함 0건",
    "gate": "No release until every P0 story passes UAT",
    "gateKo": "P0 스토리 전부 UAT 통과 전까지 배포 없음",
    "url": "/events?discipline=triathlon"
  },
  "division-ab-test": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Run a 50/50 test on the top 20 multi-division races for 14 days: control is the current picker, variant is one recommended division with a see-all link. The primary metric is register_click per race_page_view, the guardrail is outbound_redirect completion and the share of visitors who open the division list. Stop early only if the guardrail breaks.",
    "briefKo": "상위 멀티 부문 대회 20개에서 14일간 반반 테스트를 합니다. 대조군은 지금의 부문 선택, 실험군은 추천 부문 1개와 전체 보기 링크입니다. 주 지표는 대회 페이지 조회 대비 register_click, 가드레일은 외부 이동 완료율과 부문 목록을 여는 비율입니다. 가드레일이 깨질 때만 조기 중단합니다.",
    "kpi": "Variant lifts register_click per race_page_view by 20% relative",
    "kpiKo": "실험군이 조회 대비 register_click 20% 상대 상승",
    "gate": "Pre-registered metric and sample size before launch",
    "gateKo": "시작 전 지표와 표본 크기 사전 등록",
    "url": "/events/south-korea/incheon/hybrid/byd-hyrox-incheon-2027"
  },
  "release-walkthrough": {
    "priority": "P2",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Record a three-minute walkthrough for the founders and the organizer team: what changed on the race page, why the division picker changed, and what the funnel numbers will be read against. Post it with the decision log so support answers use the same words.",
    "briefKo": "창업자와 주최사 팀을 위한 3분 영상을 녹화합니다. 대회 페이지에서 무엇이 바뀌었는지, 부문 선택을 왜 바꿨는지, 퍼널 숫자를 무엇과 비교해 읽을지 담습니다. 결정 기록과 함께 올려 고객 응대가 같은 표현을 쓰게 합니다.",
    "kpi": "1 video under 3 minutes, posted with the decision log",
    "kpiKo": "3분 이내 영상 1개, 결정 기록과 함께 게시",
    "gate": "Founders confirm the change and the metric in writing",
    "gateKo": "창업자가 변경 내용과 지표를 서면 확인",
    "url": "/events"
  },
  "launch-race-page": {
    "priority": "P2",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "After UAT passes and the A/B readout is in, roll the v2 race page out to 100% of traffic. Watch race_page_view to register_click hourly on day one, check the organizer console numbers match PostHog by race_id, and write a short release note for the changelog.",
    "briefKo": "UAT를 통과하고 A/B 결과가 나오면 v2 대회 페이지를 전체 트래픽에 배포합니다. 첫날 시간별로 대회 페이지 조회 대비 신청 클릭을 보고, 주최사 콘솔 숫자가 race_id 기준 PostHog와 같은지 확인한 뒤 변경 기록에 짧은 릴리스 노트를 남깁니다.",
    "kpi": "100% traffic on v2; day-1 funnel matches the test variant",
    "kpiKo": "트래픽 100% v2 적용, 첫날 퍼널이 실험군과 일치",
    "gate": "UAT signed off and A/B readout shared before the flag flips",
    "gateKo": "플래그 전환 전 UAT 승인과 A/B 결과 공유",
    "url": "/events/south-korea/incheon/hybrid/byd-hyrox-incheon-2027"
  },
  "monthly-metric-review": {
    "priority": "P3",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Once a month walk the founders through the north star, race_search to race_page_view, race_page_view to register_click, register_click to outbound_redirect, and the organizer side: organizer_lead to event_submitted to event_approved. Decide one thing to stop and one to scale, and write both into the next backlog review.",
    "briefKo": "한 달에 한 번 창업자에게 북극성 지표, race_search→race_page_view, race_page_view→register_click, register_click→outbound_redirect, 그리고 주최사 쪽 organizer_lead→event_submitted→event_approved를 보여 줍니다. 중단할 것 하나와 확대할 것 하나를 정해 다음 백로그 회의에 적습니다.",
    "kpi": "Monthly review held; 1 stop and 1 scale decision recorded",
    "kpiKo": "월간 리뷰 개최, 중단 1·확대 1 결정 기록",
    "gate": "Review written up within 2 days of the meeting",
    "gateKo": "회의 후 2일 안에 리뷰 문서 작성",
    "url": "/"
  },
  "weekly-feedback-review": {
    "priority": "P3",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Every Friday read everything that came in: reviews left on race pages, replies from interviewed athletes, organizer support threads, App Store-style complaints and the tagged feedback channel. Group into themes, match each theme to a PostHog funnel step, and open at most three tickets for next week.",
    "briefKo": "매주 금요일 들어온 것을 모두 읽습니다. 대회 페이지 후기, 인터뷰 선수들의 답장, 주최사 문의 스레드, 사용자 불만, 태그된 피드백 채널입니다. 주제별로 묶어 각 주제를 PostHog 퍼널 단계에 연결하고 다음 주 티켓을 최대 3개 엽니다.",
    "kpi": "1 review per week; themes tied to a funnel step",
    "kpiKo": "주 1회 리뷰, 주제를 퍼널 단계에 연결",
    "gate": "3 tickets or fewer opened per week from feedback",
    "gateKo": "피드백에서 주당 티켓 3개 이하 생성",
    "url": "/organizers/ironman"
  },
  "next-quarter-brief": {
    "priority": "P3",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Close the 90 days with a one-page product brief for the next quarter: what the interviews and the funnel proved, what was cut, the ten backlog items that remain, and the single metric each is expected to move. Attach the interview notes so the next person does not re-run discovery.",
    "briefKo": "90일을 다음 분기 1페이지 제품 브리프로 마무리합니다. 인터뷰와 퍼널이 증명한 것, 잘라낸 것, 남은 백로그 10개, 각 항목이 움직일 지표 하나를 적습니다. 다음 사람이 발견을 다시 하지 않도록 인터뷰 노트를 붙입니다.",
    "kpi": "1-page brief with 10 items and their metric",
    "kpiKo": "지표를 붙인 항목 10개짜리 1페이지 브리프",
    "gate": "Founders sign off the brief before quarter end",
    "gateKo": "분기 종료 전 창업자 승인",
    "url": "/"
  }
};
