'use client';

import { useState } from 'react';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from './item';
import { Rating } from './rating';
import feedback from '../../../public/data/pm-problems.json';

export const PM_HAS_PROBLEMS = feedback.problems.length > 0;

export function PmProblemList({ lang }: { lang: 'en' | 'ko' }) {
  const ko = lang === 'ko';
  const [selectedId, setSelectedId] = useState(feedback.problems[0]?.id);

  return (
    <div className="intel-grid customer-workspace alps-source">
      <section className="customer-index">
        <div className="customer-panel-head ov-head">
          <h2>{ko ? '사용자가 겪는 문제' : 'User Problems'}</h2>
          <span className="review-count">
            {ko ? `${feedback.problems.length}건` : `${feedback.problems.length} items`}
          </span>
        </div>
        <div className="customer-index-body">
          <div className="review-index home-review-list">
            {feedback.problems.map((problem) => {
              const name = problem.company && problem.company !== 'category-wide'
                ? problem.company
                : problem.sourceName;
              const active = problem.id === selectedId;
              const note = ko ? problem.evidenceKo : problem.evidence;

              return (
                <Item
                  key={problem.id}
                  size="sm"
                  className={`home-review-item review-index-row${active ? ' is-selected' : ''}`}
                  onClick={(event) => {
                    if (!(event.target as HTMLElement).closest('a, button')) setSelectedId(problem.id);
                  }}
                >
                  <ItemContent className="home-review-content">
                    <button
                      className="home-review-select"
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedId(problem.id)}
                    >
                      <span className="swiss-meta">
                        <span className="company-brand-slot is-fallback" aria-hidden="true">
                          <span className="brand-fallback-letter">{name.charAt(0)}</span>
                        </span>
                        <strong>{name}</strong>
                        <span>{problem.date}</span>
                        {typeof problem.rating === 'number' ? (
                          <Rating
                            rating={problem.rating}
                            size="sm"
                            role="img"
                            aria-label={ko ? `별점 5점 만점에 ${problem.rating}점` : `Rated ${problem.rating} out of 5`}
                          />
                        ) : name !== problem.sourceName && <span>{problem.sourceName}</span>}
                      </span>
                      <ItemTitle className="swiss-topic swiss-red">
                        {ko ? problem.problemKo : problem.problem}
                      </ItemTitle>
                      <ItemDescription className="home-review-note" title={note}>{note}</ItemDescription>
                    </button>
                  </ItemContent>
                  {problem.url && (
                    <ItemActions>
                      <a className="home-original" href={problem.url} target="_blank" rel="noopener noreferrer">
                        {ko ? '원문' : 'Source'}
                      </a>
                    </ItemActions>
                  )}
                </Item>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
