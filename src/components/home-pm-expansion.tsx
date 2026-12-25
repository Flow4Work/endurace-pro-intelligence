import type { RaceExpansion } from '@/lib/race-expansion';
import styles from './home-pm-expansion.module.css';
import shared from './home-profit-style.module.css';

const number = new Intl.NumberFormat('en-US');
const sites = [
  { key: 'endurace', name: 'Endurace' },
  { key: 'ahotu', name: 'Ahotu' },
] as const;

export function HomePmExpansion({ ko, data }: { ko: boolean; data: RaceExpansion }) {
  const { listingGap, focusStates = [], organizersWithoutPages } = data;
  const maxCount = Math.max(1, ...focusStates.flatMap(({ endurace, ahotu }) => [endurace, ahotu]));
  const difference = number.format(Math.abs(listingGap));
  const leader = listingGap < 0 ? 'Endurace' : 'Ahotu';
  let usSummary = '—';
  if (Number.isFinite(listingGap)) {
    usSummary = listingGap === 0
      ? (ko ? '두 사이트가 같은 수의 대회를 게시' : 'Both sites list the same number')
      : (ko ? `${leader}가 ${difference}개 더 많음` : `${leader} lists ${difference} more`);
  }

  return (
    <section className={shared.card} data-pm-expansion>
      <header className={shared.head}>
        <h2>{ko ? '신규 대회 확보 기회' : 'Race Expansion Opportunity'}</h2>
        <ul className={styles.legend} aria-label={ko ? '사이트별 막대 색상' : 'Bar colors by site'}>
          {sites.map(({ key, name }) => (
            <li key={key}>
              <span className={styles[key]} aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </header>

      <figure className={styles.chart}>
        <figcaption>
          {ko ? '미국 주별 예정 대회 수' : 'Upcoming race listings by US state'}
        </figcaption>
        <dl className={styles.groups}>
          {focusStates.map((state) => (
            <div key={state.code}>
              <dt>{ko ? state.nameKo : state.name}</dt>
              <dd className={styles.pair}>
                {sites.map(({ key, name }) => (
                  <span key={key} className={styles.lane}>
                    <span className={`${styles.bar} ${styles[key]}`} style={{ height: `${state[key] / maxCount * 100}%` }}>
                      <span className={`${shared.channelValue} ${styles.value}`}>
                        <span className="sr-only">{name} </span>
                        {number.format(state[key])}
                      </span>
                    </span>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </figure>

      <dl className={styles.metrics}>
        <div className={shared.channelRow}>
          <dt>{ko ? '미국 전체 대회 수' : 'US race listings'}</dt>
          <dd className={shared.channelValue}>{usSummary}</dd>
        </div>
        <div className={shared.channelRow}>
          <dt>{ko ? 'Endurace에 페이지 없는 주최사' : 'Organizers without an Endurace page'}</dt>
          <dd className={shared.channelValue}>
            {number.format(organizersWithoutPages)}{ko ? '곳' : ''}
          </dd>
        </div>
      </dl>
    </section>
  );
}
