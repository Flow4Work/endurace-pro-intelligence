import {loadInitialWorkspace} from '@/lib/initial-workspace';
import {getRaceExpansion} from '@/lib/race-expansion';
import {getRaceCompetition} from '@/lib/race-competition';
import Workspace from '@/components/workspace';
import {redirect} from 'next/navigation';
import {cookies} from 'next/headers';
const retiredRoutes = ['growth-agent', 'team-home', 'reviews'];
const legacyResearchTabs: Record<string, string> = {
  keywords: 'search',
  communities: 'demand',
  agencies: 'channels',
  'hot-deals': 'competitors',
};

export default async function Page({ params }: { params: Promise<{ route?: string[] }> }) {
  const { route = [] } = await params;
  const [section, tab] = route;
  if (section === 'creator-scout') redirect('/plan/research');
  if (retiredRoutes.includes(section)) redirect('/');
  if (section === 'market-research' && tab && legacyResearchTabs[tab]) {
    redirect('/market-research/' + legacyResearchTabs[tab]);
  }

  const jar = await cookies();
  const initialLang = jar.get('endurace-pro-language')?.value === 'ko' ? 'ko' : 'en';
  const isSharedRoute = section === 'shared' || section === 'join';
  const initial = isSharedRoute ? undefined : await loadInitialWorkspace(route?.[0] === 'plan' && route[1] === 'research');

  return (
    <Workspace
      key={isSharedRoute ? section : 'workspace'}
      initialLang={initialLang}
      homeProps={{ raceExpansion: getRaceExpansion(), raceCompetition: getRaceCompetition() }}
      {...initial}
    />
  );
}
