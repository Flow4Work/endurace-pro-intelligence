export const growthTabs=[['search','Search Intelligence','검색 인텔리전스'],['competitors','Competitor Intelligence','경쟁사 분석'],['demand','Market Demand','시장 수요'],['channels','Channel Opportunities','획득 채널'],['opportunities','Growth Opportunities','성장 기회']] as const;
export type GrowthTab=typeof growthTabs[number][0];
