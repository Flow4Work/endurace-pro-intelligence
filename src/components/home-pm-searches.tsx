import shared from './home-profit-style.module.css';
import styles from './home-pm-searches.module.css';
import demand from '../../public/data/pm-search-demand.json';

const number = new Intl.NumberFormat('en-US');
const keywords = [...demand.rows]
  .sort((a, b) => b.volume - a.volume)
  .slice(0, demand.show);
const maxVolume = Math.max(1, ...keywords.map(({ volume }) => volume));

export function HomePmSearches({ ko }: { ko: boolean }) {
  return (
    <section className={shared.card} data-race-search-demand>
      <header className={shared.head}>
        <h2 id="overview-race-search-title">{ko ? '인기 레이스 검색어' : 'Top Race Searches'}</h2>
        <div className={shared.summaryMeta}>
          <a className={shared.summarySource} href={demand.sourceUrl} target="_blank" rel="noreferrer">
            {demand.source}
          </a>
        </div>
      </header>
      <table className={styles.searches} aria-labelledby="overview-race-search-title">
        <thead>
          <tr>
            <th scope="col">{ko ? '검색어' : 'Search term'}</th>
            <th scope="col" colSpan={2}>{ko ? '월평균 검색 횟수' : 'Average monthly searches'}</th>
          </tr>
        </thead>
        <tbody>
          {keywords.map(({ keyword, volume }) => (
            <tr key={keyword}>
              <th scope="row" lang="en">{keyword}</th>
              <td className={styles.bar} aria-hidden="true">
                <div className={shared.channelTrack}>
                  <i style={{ width: `${volume / maxVolume * 100}%` }} />
                </div>
              </td>
              <td className={shared.channelValue}>{number.format(volume)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${shared.overviewFooter} ${styles.description}`} lang="en">
        U.S. “near me” race searches (avg. per month).
      </p>
    </section>
  );
}
