type Copy = [string, string];
export type Workflow = {id:string; name:Copy; steps:Copy; measurement:Copy; channels:string[]};

export const workflows: Workflow[] = [
  {
    "id": "wf-discovery",
    "name": [
      "Discovery to spec loop",
      "발견에서 스펙까지"
    ],
    "steps": [
      "Interview athletes and organizers on the last race they registered for or listed, then write findings as friction points on one funnel step each.",
      "Turn each finding into a user story with acceptance criteria and a RICE score, and write the spec with the engineer who owns it."
    ],
    "measurement": [
      "Findings per interview that reach a story or a cut decision",
      "지적된 마찰이 스토리 또는 제외 결정으로 이어진 비율"
    ],
    "channels": [
      "product",
      "docs",
      "analytics"
    ]
  },
  {
    "id": "wf-feedback",
    "name": [
      "Weekly feedback loop",
      "주간 피드백 루프"
    ],
    "steps": [
      "Every Friday read reviews, athlete replies, organizer threads and tagged feedback, and group them into themes.",
      "Attach each theme to a PostHog funnel step, open at most three tickets, and report the top themes at the Monday planning call."
    ],
    "measurement": [
      "Feedback items per week and share tied to a funnel step",
      "주간 피드백 건수와 퍼널 단계에 연결된 비율"
    ],
    "channels": [
      "docs",
      "slack"
    ]
  },
  {
    "id": "wf-release",
    "name": [
      "Release validation (UAT)",
      "출시 검증(UAT)"
    ],
    "steps": [
      "Before a release, run the UAT checklist across 30 races in 5 countries and sign off each user story against its own acceptance criteria.",
      "Record every failed check with a screenshot, return it to the engineer, and block the release while any P0 story fails."
    ],
    "measurement": [
      "Stories passed at first UAT and P0 defects found before release",
      "1차 UAT 통과 스토리 수와 출시 전 발견 P0 결함"
    ],
    "channels": [
      "testing",
      "product"
    ]
  },
  {
    "id": "wf-metrics",
    "name": [
      "Metric review cadence",
      "지표 리뷰 주기"
    ],
    "steps": [
      "Keep the north star on a weekly board: race_page_view to register_click to outbound_redirect, by discipline and top 20 races.",
      "Once a month walk founders through the funnel, the last experiments and the organizer side, and record one stop and one scale decision."
    ],
    "measurement": [
      "North star weekly; 1 stop and 1 scale decision per month",
      "북극성 주간 추적, 월 1회 중단·확대 결정"
    ],
    "channels": [
      "analytics",
      "slack"
    ]
  }
];

const taskWorkflows: Record<string,string> = {
  "funnel-walk": "wf-discovery",
  "organizer-interviews": "wf-discovery",
  "athlete-interviews": "wf-discovery",
  "funnel-baseline": "wf-metrics",
  "rival-teardown": "wf-discovery",
  "race-page-spec": "wf-discovery",
  "user-stories-ac": "wf-discovery",
  "prototype-figma": "wf-discovery",
  "tracking-plan": "wf-metrics",
  "rice-backlog": "wf-discovery",
  "usability-sessions": "wf-release",
  "instrument-funnel": "wf-metrics",
  "uat-checklist": "wf-release",
  "division-ab-test": "wf-metrics",
  "release-walkthrough": "wf-release",
  "launch-race-page": "wf-release",
  "monthly-metric-review": "wf-metrics",
  "weekly-feedback-review": "wf-feedback",
  "next-quarter-brief": "wf-discovery"
};

export function workflowForTask(id:string) {
  return workflows.find(workflow => workflow.id === taskWorkflows[id]);
}
