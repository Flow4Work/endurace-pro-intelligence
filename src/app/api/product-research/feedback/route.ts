import researchConfigJson from '@/lib/pm-research-config.json';

export const runtime = 'nodejs';

type FeedbackConfig = { repo?: string; query?: string };
const feedback = (researchConfigJson as { feedback?: FeedbackConfig }).feedback;

type GitHubIssue = { number?: unknown; title?: unknown; pull_request?: unknown };

export async function GET() {
  if (!feedback?.repo || !feedback?.query) {
    return Response.json({ error: 'issues_unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  const search = `repo:${feedback.repo} is:issue is:open ${feedback.query}`;
  const endpoint = 'https://api.github.com/search/issues?' + new URLSearchParams({
    q: search,
    sort: 'updated',
    order: 'desc',
    per_page: '5',
  });
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Product-Research-Portfolio' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error('GitHub unavailable');

    const { items } = await response.json() as { items?: GitHubIssue[] };
    if (!Array.isArray(items)) throw new Error('Unexpected GitHub response');
    const issues = items.flatMap(issue => {
      if (typeof issue.number !== 'number' || !Number.isInteger(issue.number) ||
          typeof issue.title !== 'string' || !issue.title.trim() || issue.pull_request) return [];
      return [{
        title: issue.title.trim(),
        url: 'https://github.com/' + feedback.repo + '/issues/' + issue.number,
      }];
    });
    return Response.json({ issues });
  } catch {
    return Response.json({ error: 'issues_unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
