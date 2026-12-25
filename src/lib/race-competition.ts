import 'server-only';
import snapshot from '../../data/pm-competition.json';
import raceTrends from '../../data/pm-race-trends.json';

export type BenchmarkStatus = 'yes' | 'partial' | 'no';

const periodDays = 30;
const previousDays = raceTrends.daily.slice(0, periodDays);
const recentDays = raceTrends.daily.slice(periodDays);

function averageIndex(days: number[][], column: number) {
  return days.reduce((total, day) => total + day[column], 0) / periodDays;
}

export function getRaceCompetition() {
  const { benchmark } = snapshot;

  return {
    trends: {
      sourceUrl: raceTrends.sourceUrl,
      periods: raceTrends.periods,
      rows: raceTrends.terms.map((term, column) => {
        const prior = averageIndex(previousDays, column);
        const recent = averageIndex(recentDays, column);
        return { ...term, prior, recent, change: recent - prior };
      }).sort((a, b) => b.recent - a.recent),
    },
    benchmark: {
      columns: benchmark.columns,
      rows: benchmark.rows.map(({ id, label, labelKo, cells }) => {
        const rowCells: Record<string, { v: string }> = cells;

        return {
          id,
          label,
          labelKo,
          statuses: benchmark.columns.map((column): BenchmarkStatus => {
            const value = rowCells[column.id]?.v;
            return value === 'yes' || value === 'partial' ? value : 'no';
          }),
        };
      }),
    },
  };
}

export type RaceCompetition = ReturnType<typeof getRaceCompetition>;
