'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useId, useState, type CSSProperties } from 'react';
import type { BenchmarkStatus, RaceCompetition } from '@/lib/race-competition';
import styles from './home-pm-goal.module.css';
import shared from './home-profit-style.module.css';

const indexFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const changeFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });

function periodRange({ start, end }: { start: string; end: string }) {
  return `${start.slice(5).replace('-', '/')}–${end.slice(5).replace('-', '/')}`;
}
const marks: Record<BenchmarkStatus, { symbol: string; en: string; ko: string }> = {
  yes: { symbol: '✓', en: 'Supported', ko: '지원' },
  partial: { symbol: '◐', en: 'Partial', ko: '일부 지원' },
  no: { symbol: '–', en: 'Unavailable', ko: '미지원' },
};

function RaceSearchTrends({ ko, trends }: { ko: boolean; trends: RaceCompetition['trends'] }) {
  const periods = [
    { key: 'prior', label: ko ? '직전 30일' : 'Prior 30d' },
    { key: 'recent', label: ko ? '최근 30일' : 'Last 30d' },
  ] as const;
  const max = Math.max(1, ...trends.rows.flatMap(({ prior, recent }) => [prior, recent]));

  return (
    <figure className={styles.trends} data-pm-race-trends>
      <figcaption className={styles.trendHeader}>
        <div className={styles.trendLegend}>
          {periods.map(({ key, label }) => (
            <span key={key} data-period={key}>
              <span className="sr-only">{label} </span>{periodRange(trends.periods[key])}
            </span>
          ))}
        </div>
        <a href={trends.sourceUrl} target="_blank" rel="noreferrer">Google Trends</a>
      </figcaption>
      <dl className={styles.trendPlot} style={{ '--trend-columns': trends.rows.length } as CSSProperties}>
        {trends.rows.map(row => (
          <div className={styles.trendGroup} key={row.query}>
            <dt>
              <span aria-hidden="true">{ko ? row.ko : row.en}</span>
              <span className="sr-only" lang="en">{row.query}</span>
            </dt>
            <dd className={styles.trendPair}>
              {periods.map(({ key, label }) => (
                <div className={styles.trendLane} key={key}>
                  <span className={styles.trendBar} data-period={key} style={{ height: `${row[key] / max * 100}%` }}>
                    <span className={styles.trendValue}>
                      <span className="sr-only">{label} </span>{indexFormat.format(row[key])}
                    </span>
                  </span>
                </div>
              ))}
            </dd>
            <dd className={styles.trendChange} data-up={row.change > 0 || undefined}>
              <span className="sr-only">{ko ? '지수 변화 ' : 'Index change '}</span>{changeFormat.format(row.change)}
            </dd>
          </div>
        ))}
      </dl>
      <p className={styles.trendUnit}>
        {ko ? '검색 관심도 지수 · 30일 평균' : 'Search interest index · 30-day average'}
      </p>
    </figure>
  );
}

function BenchmarkMatrix({ ko, data, titleId }: { ko: boolean; data: RaceCompetition['benchmark']; titleId: string }) {
  return (
    <div className={styles.benchmark} data-pm-benchmark>
      <table className={styles.table} aria-labelledby={titleId}>
        <colgroup>
          <col className={styles.featureColumn} />
          {data.columns.map(column => <col key={column.id} className={column.id === 'ahotu' ? styles.shortColumn : undefined} />)}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={styles.feature}><span className="sr-only">{ko ? '기능' : 'Feature'}</span></th>
            {data.columns.map(column => (
              <th scope="col" key={column.id} data-endurace={column.id === 'ours' || undefined}>
                {column.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map(row => (
            <tr key={row.id}>
              <th scope="row" className={styles.feature}>{ko ? row.labelKo : row.label}</th>
              {data.columns.map((column, index) => {
                const status = row.statuses[index];
                const mark = marks[status];
                return (
                  <td key={column.id} data-endurace={column.id === 'ours' || undefined}>
                    <span className={styles.mark} data-status={status} aria-hidden="true">{mark.symbol}</span>
                    <span className="sr-only">{ko ? mark.ko : mark.en}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.legend}>
        {Object.entries(marks).map(([status, mark]) => (
          <li key={status}>
            <span className={styles.mark} data-status={status} aria-hidden="true">{mark.symbol}</span>
            {ko ? mark.ko : mark.en}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HomePmGoal({ ko, data }: { ko: boolean; data: RaceCompetition }) {
  const [showDemand, setShowDemand] = useState(false);
  const titleId = useId();
  const title = showDemand
    ? (ko ? '미국 대회 검색 수요' : 'U.S. Race Search Demand')
    : (ko ? '제품 벤치마크' : 'Product Benchmark');

  function switchPanel() {
    setShowDemand(current => !current);
  }

  return (
    <section className={shared.pattern + ' ' + shared.kpiGoal} data-pm-competition aria-label={ko ? '경쟁 포지션' : 'Competitive position'}>
      <header className={shared.patternHead}>
        <h2 id={titleId} aria-live="polite">{title}</h2>
        <div>
          <button type="button" aria-label={ko ? '이전' : 'Previous'} onClick={switchPanel}>
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <span>{showDemand ? 2 : 1} / 2</span>
          <button type="button" aria-label={ko ? '다음' : 'Next'} onClick={switchPanel}>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className={styles.panels}>
        <div className={styles.panel} aria-hidden={showDemand || undefined} inert={showDemand}>
          <BenchmarkMatrix ko={ko} data={data.benchmark} titleId={titleId} />
        </div>
        <div className={styles.panel} aria-hidden={!showDemand || undefined} inert={!showDemand}>
          <RaceSearchTrends ko={ko} trends={data.trends} />
        </div>
      </div>
    </section>
  );
}
