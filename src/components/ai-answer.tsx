'use client';

import {useEffect, useMemo, useRef, useState} from 'react';

export type AiSource = {id: string; site: string; title: string; href?: string; logo?: string; snippet?: string; meta?: string};
export type AiRun = {text: string; bold?: boolean} | {cite: string[]};
export type AiBlock = {kind: 'p'; runs: AiRun[]} | {kind: 'ul'; items: AiRun[][]};
export type AiRelated = {id: string; text: string; hint?: string; onSelect: () => void};
export type AiAnswerLabels = {
  copy: string;
  copied: string;
  regenerate: string;
  good: string;
  bad: string;
  source: string;
  related: string;
  more: string;
  answeredIn: string;
  seconds: string;
  reasons: {id: string; label: string}[];
};
export type AiAnswerProps = {
  question?: string;
  label: string;
  sources?: AiSource[];
  blocks?: AiBlock[];
  pending?: boolean;
  sourcesLabel?: string;
  related?: AiRelated[];
  labels: AiAnswerLabels;
  copyText?: string;
  onRegenerate?: () => void;
  error?: boolean;
  className?: string;
  framed?: boolean;
  footer?: boolean;
};

const css = ".ui-ansc{--ui-ansc-card: var(--aui-surface, #ffffff);--ui-ansc-ink: var(--aui-ink, rgba(0, 0, 0, 0.88));--ui-ansc-strong: #000000;--ui-ansc-text: var(--aui-muted, rgba(0, 0, 0, 0.61));--ui-ansc-muted: var(--aui-muted, rgba(0, 0, 0, 0.45));--ui-ansc-faint: var(--aui-placeholder, rgba(0, 0, 0, 0.27));--ui-ansc-icon: var(--aui-muted, rgba(0, 0, 0, 0.447));--ui-ansc-line: var(--aui-border, rgba(0, 0, 0, 0.06));--ui-ansc-fill: var(--aui-subtle, rgba(0, 0, 0, 0.06));--ui-ansc-fill-strong: rgba(0, 0, 0, 0.1);--ui-ansc-wash: rgba(0, 0, 0, 0.015);--ui-ansc-accent: rgba(0, 96, 226, 0.765);--ui-ansc-ok: var(--aui-success, #1e8a4f);--ui-ansc-shine: rgba(255, 255, 255, 0.82);--ui-ansc-shadow: var(--aui-shadow-card, 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05));--ui-ansc-shadow-pop: var(--aui-shadow-popover, 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05));--ui-ansc-focus: var(--aui-focus, rgba(0, 96, 226, 0.7));--ui-ansc-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1));position: relative;box-sizing: border-box;container-type: inline-size;display: grid;grid-template-columns: minmax(0, 1fr);width: 100%;max-width: 640px;font-family: var(--aui-font, \"Inter\", \"InterVariable\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif);font-size: 13px;line-height: 20px;font-weight: 400;color: var(--ui-ansc-ink);-webkit-font-smoothing: antialiased}.ui-ansc *, .ui-ansc *::before, .ui-ansc *::after{box-sizing: border-box}:where(.ui-ansc) button{margin: 0;padding: 0;border: 0;background: none;font: inherit;color: inherit;cursor: pointer}:where(.ui-ansc) svg{display: block;flex: none}.ui-ansc button:focus-visible, .ui-ansc a:focus-visible{outline: 2px solid var(--ui-ansc-focus);outline-offset: 2px}.ui-ansc__body{overflow: visible clip;margin: -4px 0;transition: height 360ms var(--ui-ansc-ease)}.ui-ansc__inner{display: flow-root;padding: 4px 0}.ui-ansc[data-framed] .ui-ansc__card{overflow: hidden;border-radius: var(--aui-radius-lg, 10px);background: var(--ui-ansc-card);box-shadow: var(--ui-ansc-shadow)}.ui-ansc[data-framed] .ui-ansc__body{overflow: hidden;margin: 0}.ui-ansc[data-framed] .ui-ansc__inner{padding: 20px 20px 16px}.ui-ansc__question{margin: 0 0 14px;font-size: 15px;font-weight: 500;line-height: 24px;color: var(--ui-ansc-strong);overflow-wrap: anywhere}.ui-ansc__sources{--ui-ansc-shown: 3;display: grid;grid-template-columns: repeat(3, minmax(0, 1fr));gap: 8px}.ui-ansc__sources[data-more]{grid-template-columns: repeat(3, minmax(0, 1fr)) auto}.ui-ansc__source-wrap{display: flex;min-width: 0}.ui-ansc__sources:not([data-more]) > .ui-ansc__rest-wrap{display: none}.ui-ansc__source{display: flex;flex: 1;flex-direction: column;gap: 4px;min-width: 0;padding: 8px 10px 9px;border-radius: calc(var(--aui-radius-lg, 10px) - 2px);background: var(--ui-ansc-card);box-shadow: var(--ui-ansc-shadow);color: inherit;text-decoration: none;transition: background-color 160ms ease, box-shadow 200ms ease;animation: ui-ansc-card 460ms var(--ui-ansc-ease) both}a.ui-ansc__source:hover{background: var(--ui-ansc-wash)}.ui-ansc__source[data-lit]{background: var(--ui-ansc-wash);box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.1), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05)}.ui-ansc__site{display: flex;align-items: center;gap: 6px;min-width: 0;font-size: 12px;line-height: 16px;color: var(--ui-ansc-text)}.ui-ansc__site-name{flex: 1;min-width: 0;overflow: hidden;white-space: nowrap;text-overflow: ellipsis}.ui-ansc__num{flex: none;font-size: 10px;line-height: 16px;font-weight: 500;letter-spacing: 0.5px;font-variant-numeric: tabular-nums;color: var(--ui-ansc-faint)}.ui-ansc__favicon{display: grid;flex: none;width: 14px;height: 14px;overflow: hidden;border-radius: 4px;box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.1)}.ui-ansc__favicon[hidden]{display: none}.ui-ansc__favicon > *{width: 100%;height: 100%;object-fit: contain}.ui-ansc__rest{justify-content: space-between;min-width: 52px}.ui-ansc__rest-count{font-size: 13px;font-weight: 500;line-height: 20px;font-variant-numeric: tabular-nums;color: var(--ui-ansc-strong);white-space: nowrap}.ui-ansc__rest-count [data-narrow]{display: none}.ui-ansc__rest-label{font-size: 12px;line-height: 16px;color: var(--ui-ansc-text)}.ui-ansc__title{overflow-wrap: anywhere;display: -webkit-box;overflow: hidden;-webkit-line-clamp: 2;-webkit-box-orient: vertical;font-size: 13px;font-weight: 500;line-height: 20px;color: var(--ui-ansc-strong)}.ui-ansc__label{display: flex;align-items: center;gap: 6px;margin: 16px 0 6px;font-size: 12px;line-height: 16px;color: var(--ui-ansc-text)}.ui-ansc__mark{width: 16px;height: 16px;fill: var(--ui-ansc-accent);overflow: visible}.ui-ansc__mark path{transform-box: fill-box;transform-origin: center}.ui-ansc[data-phase=\"reading\"] .ui-ansc__mark-big, .ui-ansc[data-phase=\"writing\"] .ui-ansc__mark-big{animation: ui-ansc-breathe 1.4s ease-in-out infinite}.ui-ansc[data-phase=\"reading\"] .ui-ansc__mark-small, .ui-ansc[data-phase=\"writing\"] .ui-ansc__mark-small{animation: ui-ansc-twinkle 1.4s ease-in-out infinite}.ui-ansc__label-text{position: relative;animation: ui-ansc-fade 320ms var(--ui-ansc-ease) both}.ui-ansc[data-phase=\"done\"] .ui-ansc__label-text, .ui-ansc[data-phase=\"stopped\"] .ui-ansc__label-text{color: var(--ui-ansc-text)}.ui-ansc__answer{font-size: 13px;line-height: 20px;color: var(--ui-ansc-ink);overflow-wrap: anywhere}.ui-ansc__answer p{margin: 0 0 8px}.ui-ansc__answer ul{margin: 0 0 8px;padding: 0 0 0 18px}.ui-ansc__answer li{margin: 0 0 4px;padding-left: 2px}.ui-ansc__answer li::marker{color: var(--ui-ansc-faint)}.ui-ansc__answer > :last-child{margin-bottom: 0}.ui-ansc__empty{color: var(--ui-ansc-muted)}.ui-ansc__w{animation: ui-ansc-word 420ms var(--ui-ansc-ease) both}.ui-ansc__w[data-bold]{font-weight: 500;color: var(--ui-ansc-strong)}.ui-ansc__caret{display: inline-block;width: 6px;height: 6px;margin-left: 4px;border-radius: 1.5px;background: var(--ui-ansc-accent);vertical-align: 0.1em;animation: ui-ansc-pulse 1s ease-in-out infinite}.ui-ansc__cite{display: inline-flex;max-width: 100%;align-items: center;gap: 3px;height: 18px;margin: 0 1px 0 3px;padding: 0 6px;border-radius: var(--aui-radius-sm, 5px);background: var(--ui-ansc-fill);box-shadow: inset 0 0 0 0.5px var(--ui-ansc-line);font-size: 11px;font-weight: 500;line-height: 1;color: var(--ui-ansc-text);vertical-align: 0.1em;transition: background-color 160ms ease, color 160ms ease;animation: ui-ansc-chip 380ms var(--ui-ansc-ease) both}.ui-ansc__cite:hover, .ui-ansc__cite[data-lit]{background: var(--ui-ansc-fill-strong);color: var(--ui-ansc-ink)}.ui-ansc__cite-name{min-width: 0;overflow: hidden;white-space: nowrap;text-overflow: ellipsis}.ui-ansc__more{flex: none;opacity: 0.7}.ui-ansc__pop{position: absolute;z-index: 5;display: grid;gap: 2px;padding: 4px;border-radius: var(--aui-radius-lg, 10px);background: var(--aui-overlay, var(--ui-ansc-card));box-shadow: var(--ui-ansc-shadow-pop);animation: ui-ansc-pop 200ms var(--ui-ansc-ease) both}.ui-ansc__pop-item{display: grid;gap: 2px;padding: 8px 10px 9px;border-radius: calc(var(--aui-radius-sm, 5px) + 1px);color: inherit;text-decoration: none;transition: background-color 140ms ease}.ui-ansc__pop-item[href]:hover{background: var(--ui-ansc-wash)}.ui-ansc__pop-title{font-size: 13px;font-weight: 500;line-height: 20px;color: var(--ui-ansc-strong);overflow-wrap: anywhere}.ui-ansc__snippet{overflow-wrap: anywhere;display: -webkit-box;overflow: hidden;-webkit-line-clamp: 3;-webkit-box-orient: vertical;font-size: 12px;line-height: 16px;color: var(--ui-ansc-text)}.ui-ansc__follow{display: grid;grid-template-columns: minmax(0, 1fr);margin-top: 16px}.ui-ansc__follow-label{padding-bottom: 4px;font-size: 10px;font-weight: 500;line-height: 16px;letter-spacing: 0.5px;text-transform: uppercase;color: var(--ui-ansc-muted);animation: ui-ansc-fade 320ms var(--ui-ansc-ease) both}.ui-ansc__follow-item{display: flex;align-items: center;justify-content: space-between;gap: 12px;min-height: 32px;padding: 6px 0;border-top: 0.5px solid var(--ui-ansc-line);text-align: left;color: var(--ui-ansc-ink);animation: ui-ansc-fade 380ms var(--ui-ansc-ease) both}.ui-ansc__follow-item > span{min-width: 0;overflow-wrap: anywhere}.ui-ansc__follow-item .ui-ansc__glyph{color: var(--ui-ansc-faint);transition: transform 220ms var(--ui-ansc-ease), color 160ms ease}.ui-ansc__follow-item:hover .ui-ansc__glyph{color: var(--ui-ansc-ink);transform: translateX(2px)}.ui-ansc__foot{display: flex;align-items: center;justify-content: space-between;gap: 12px;height: 44px;margin-top: 4px}.ui-ansc[data-framed] .ui-ansc__foot{margin-top: 0;padding: 0 12px 0 8px;border-top: 0.5px solid var(--ui-ansc-line)}.ui-ansc__actions{display: flex;flex: none;gap: 2px}.ui-ansc__action{display: grid;place-items: center;width: 28px;height: 28px;border-radius: calc(var(--aui-radius-sm, 5px) + 1px);color: var(--ui-ansc-icon);transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;animation: ui-ansc-fade 320ms var(--ui-ansc-ease) both}.ui-ansc__action:nth-child(2){animation-delay: 40ms}.ui-ansc__action:nth-child(3){animation-delay: 80ms}.ui-ansc__action:nth-child(4){animation-delay: 120ms}.ui-ansc__action:hover{background: var(--ui-ansc-wash);color: var(--ui-ansc-ink)}.ui-ansc__action[aria-pressed=\"true\"]{background: var(--ui-ansc-fill);box-shadow: inset 0 0 0 0.5px var(--ui-ansc-line);color: var(--ui-ansc-ink)}.ui-ansc__glyph{width: 16px;height: 16px;fill: none;stroke: currentColor;stroke-width: 1.1;stroke-linecap: round;stroke-linejoin: round}.ui-ansc__glyph[data-solid]{fill: currentColor;stroke: none}.ui-ansc__down .ui-ansc__glyph{transform: scaleY(-1)}.ui-ansc__redo:active .ui-ansc__glyph{transform: rotate(120deg);transition: transform 300ms var(--ui-ansc-ease)}.ui-ansc__ok{color: var(--ui-ansc-ok);animation: ui-ansc-chip 260ms var(--ui-ansc-ease) both}.ui-ansc__action:has(.ui-ansc__ok){color: var(--ui-ansc-ok)}.ui-ansc__status{min-width: 0;overflow: hidden;text-overflow: ellipsis;font-size: 12px;line-height: 16px;white-space: nowrap;color: var(--ui-ansc-muted);animation: ui-ansc-fade 260ms var(--ui-ansc-ease) both}@container (max-width: 330px){.ui-ansc__status-lead{display: none}}.ui-ansc__stop{display: inline-flex;align-items: center;gap: 6px;height: 28px;padding: 0 10px 0 8px;border-radius: calc(var(--aui-radius-sm, 5px) + 1px);background: var(--ui-ansc-card);box-shadow: var(--ui-ansc-shadow);font-size: 13px;font-weight: 500;color: var(--ui-ansc-strong);transition: background-color 160ms ease;animation: ui-ansc-fade 260ms var(--ui-ansc-ease) both}.ui-ansc__stop:hover{background: #fafafa}.ui-ansc__stop-icon{width: 8px;height: 8px;margin: 0 2px;border-radius: 2px;background: var(--ui-ansc-ink)}.ui-ansc__reasons{display: grid;grid-template-columns: minmax(0, 1fr);grid-template-rows: 0fr;opacity: 0;transition: grid-template-rows 320ms var(--ui-ansc-ease), opacity 200ms ease}.ui-ansc__reasons[data-open=\"true\"]{grid-template-rows: 1fr;opacity: 1}.ui-ansc__reasons > div{display: flex;flex-wrap: wrap;gap: 8px;min-height: 0;overflow: visible clip;margin-top: -4px;padding: 4px 0 0}.ui-ansc__reasons[data-open=\"true\"] > div{padding-bottom: 4px}.ui-ansc[data-framed] .ui-ansc__reasons > div{overflow: hidden;padding: 4px 12px 0}.ui-ansc[data-framed] .ui-ansc__reasons[data-open=\"true\"] > div{padding-bottom: 12px}.ui-ansc__reasons button{min-height: 28px;max-width: 100%;padding: 4px 10px;overflow-wrap: anywhere;text-align: start;border-radius: calc(var(--aui-radius-sm, 5px) + 1px);box-shadow: inset 0 0 0 0.5px var(--ui-ansc-line);font-size: 13px;font-weight: 500;color: var(--ui-ansc-text);transition: color 140ms ease, background-color 140ms ease}.ui-ansc__reasons button:hover{color: var(--ui-ansc-ink);background: var(--ui-ansc-fill)}.ui-ansc__shimmer::after{content: attr(data-text);content: attr(data-text) / \"\";position: absolute;inset: 0;white-space: nowrap;color: transparent;background: linear-gradient(90deg, transparent 38%, var(--ui-ansc-shine) 50%, transparent 62%) 100% 0 / 300% 100% no-repeat;-webkit-background-clip: text;background-clip: text;animation: ui-ansc-sweep 1.6s linear infinite;pointer-events: none}@keyframes ui-ansc-word{from{opacity: 0;filter: blur(3px)}to{opacity: 1;filter: none}}@keyframes ui-ansc-card{from{opacity: 0;transform: translateY(4px) scale(0.97)}to{opacity: 1;transform: none}}@keyframes ui-ansc-chip{from{opacity: 0;transform: scale(0.8)}to{opacity: 1;transform: none}}@keyframes ui-ansc-fade{from{opacity: 0;transform: translateY(3px)}to{opacity: 1;transform: none}}@keyframes ui-ansc-pop{from{opacity: 0;transform: translateY(-4px) scale(0.98)}to{opacity: 1;transform: none}}@keyframes ui-ansc-pulse{50%{opacity: 0.3}}@keyframes ui-ansc-breathe{50%{transform: scale(0.86)}}@keyframes ui-ansc-twinkle{0%, 100%{opacity: 1;transform: none}50%{opacity: 0.3;transform: scale(0.6) rotate(45deg)}}@keyframes ui-ansc-sweep{from{background-position: 100% 0}to{background-position: 0% 0}}@container (max-width: 480px){.ui-ansc[data-framed] .ui-ansc__inner{padding: 16px 16px 14px}.ui-ansc__sources{--ui-ansc-shown: 2;grid-template-columns: repeat(2, minmax(0, 1fr))}.ui-ansc__sources[data-more-narrow]{grid-template-columns: repeat(2, minmax(0, 1fr)) auto}.ui-ansc__sources[data-more-narrow] > :nth-child(3){display: none}.ui-ansc__sources[data-more-narrow] > .ui-ansc__rest-wrap{display: flex}.ui-ansc__rest-count [data-wide]{display: none}.ui-ansc__rest-count [data-narrow]{display: inline}.ui-ansc__rest[data-lit-narrow]{background: var(--ui-ansc-wash);box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.1), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05)}}@media (hover: none) and (pointer: coarse){.ui-ansc__action{width: 36px;height: 36px}.ui-ansc__foot{height: 52px}.ui-ansc__stop{height: 34px}.ui-ansc__reasons button{min-height: 34px;padding: 4px 12px}.ui-ansc__follow-item{min-height: 44px}.ui-ansc__cite{position: relative}.ui-ansc__cite::after{content: \"\";position: absolute;inset: -10px -4px}}@media (prefers-reduced-motion: reduce){.ui-ansc *, .ui-ansc *::before, .ui-ansc *::after{animation: none !important;transition: none !important}}:where(.dark, [data-theme=\"dark\"]) .ui-ansc{--ui-ansc-card: var(--aui-surface, #1c1c1e);--ui-ansc-ink: var(--aui-ink, rgba(255, 255, 255, 0.9));--ui-ansc-strong: #ffffff;--ui-ansc-text: var(--aui-muted, rgba(255, 255, 255, 0.62));--ui-ansc-muted: var(--aui-muted, rgba(255, 255, 255, 0.46));--ui-ansc-faint: var(--aui-placeholder, rgba(255, 255, 255, 0.28));--ui-ansc-icon: var(--aui-muted, rgba(255, 255, 255, 0.5));--ui-ansc-line: var(--aui-border, rgba(255, 255, 255, 0.08));--ui-ansc-fill: var(--aui-subtle, rgba(255, 255, 255, 0.08));--ui-ansc-fill-strong: rgba(255, 255, 255, 0.13);--ui-ansc-wash: rgba(255, 255, 255, 0.025);--ui-ansc-accent: var(--aui-blue, #4fb0fe);--ui-ansc-ok: var(--aui-green, #5fc88a);--ui-ansc-shine: #ffffff;--ui-ansc-shadow: var(--aui-shadow-card, 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4));--ui-ansc-shadow-pop: var(--aui-shadow-popover, 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 28px -10px rgba(0, 0, 0, 0.6));--ui-ansc-focus: var(--aui-focus, rgba(77, 141, 255, 0.8))}:where(.dark, [data-theme=\"dark\"]) .ui-ansc__source[data-lit]{box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.16)}@container (max-width: 480px){:where(.dark, [data-theme=\"dark\"]) .ui-ansc__rest[data-lit-narrow]{box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.16)}}:where(.dark, [data-theme=\"dark\"]) .ui-ansc__stop:hover{background: #232326}:where(.dark, [data-theme=\"dark\"]) .ui-ansc__favicon{box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.14)}\n.ui-ansc{--aui-font:Pretendard,\"Inter\",\"InterVariable\",ui-sans-serif,system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif}\nbutton.ui-ansc__source{text-align:left}\nbutton.ui-ansc__source:hover{background:var(--ui-ansc-wash)}\n.ui-ansc__favicon.ui-ansc__mono{display:grid;place-items:center;background:var(--ui-ansc-fill);color:var(--ui-ansc-text);font-size:8px;font-weight:600;line-height:1}\n.ui-ansc__favicon img{display:block;width:100%;height:100%;object-fit:contain}\n.ui-ansc__pop{z-index:30}\n.ui-ansc[data-error] .ui-ansc__answer{color:var(--ui-ansc-text)}\n.ui-ansc__answer ul{list-style:disc outside}\n.ui-ansc__sources-label{display:block;padding-bottom:4px;font-size:10px;font-weight:500;line-height:16px;letter-spacing:.5px;text-transform:uppercase;color:var(--ui-ansc-muted)}\n.ui-ansc__inner > .ui-ansc__label:first-child{margin-top:0}\n.ui-ansc__follow-copy{display:grid;gap:2px;min-width:0}\n.ui-ansc__follow-item>.ui-ansc__follow-copy{overflow-wrap:anywhere}\n.ui-ansc__follow-hint{font-size:12px;line-height:17px;color:var(--ui-ansc-text)}\n";

const CHEVRON = 'M10.85 7.65a.5.5 0 0 1 0 .7L7.2 12a.5.5 0 0 1-.7-.7L9.79 8 6.5 4.7a.5.5 0 1 1 .7-.7l3.65 3.65Z';
const GLYPH_COPY = 'M5.5 2A1.5 1.5 0 0 0 4 3.5V4h5A3 3 0 0 1 12 7v5h.5a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 12.5 2h-7ZM3.5 5A1.5 1.5 0 0 0 2 6.5v6A1.5 1.5 0 0 0 3.5 14H9a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 9 5H3.5Z';
const GLYPH_THUMB = 'M4.5 7v6.5H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1.5Zm1 6.5h5.95a1.5 1.5 0 0 0 1.47-1.2l.86-4.3A1.5 1.5 0 0 0 12.31 6.2H9.5l.42-2.08A1.4 1.4 0 0 0 7.3 3.1L5.5 6.8v6.7Z';
const GLYPH_CHECK = 'M3.2 8.4l3.1 3.1 6.5-7';

const plainRuns = (runs: AiRun[]) => runs.map((run) => ('cite' in run ? '' : run.text)).join('').trim();

export function AiAnswer({question, label, sources = [], blocks = [], pending = false, sourcesLabel, related = [], labels, copyText, onRegenerate, error, className, framed = true, footer = true}: AiAnswerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [run, setRun] = useState(0);
  const startRef = useRef<number>(Date.now());
  const [settled, setSettled] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [lit, setLit] = useState<string[] | null>(null);
  const [pop, setPop] = useState<{key: string; ids: string[]; left: number; top?: number; bottom?: number; width: number} | null>(null);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [reasonsOpen, setReasonsOpen] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w > 0) setNarrow(w <= 480);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (pending) {
      startRef.current = Date.now();
      setSettled(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setElapsed(Math.max(0.1, (Date.now() - startRef.current) / 1000));
      setSettled(true);
    }, run === 0 ? 460 : 300);
    return () => window.clearTimeout(timer);
  }, [pending, run]);

  useEffect(() => {
    if (!pop) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setPop(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPop(null);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [pop]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const sourceMap = useMemo(() => {
    const m = new Map<string, AiSource>();
    for (const s of sources) m.set(s.id, s);
    return m;
  }, [sources]);

  const openPopAt = (trigger: HTMLElement, key: string, ids: string[]) => {
    const root = rootRef.current;
    if (!root) return;
    const rr = root.getBoundingClientRect();
    const tr = trigger.getBoundingClientRect();
    const width = Math.max(180, Math.min(300, rr.width - 16));
    const left = Math.min(Math.max(8, tr.left - rr.left), Math.max(8, rr.width - width - 8));
    const est = 16 + ids.length * 70;
    const fitsBelow = tr.bottom + 6 + est <= window.innerHeight - 8;
    if (fitsBelow) setPop({key, ids, left, top: tr.bottom - rr.top + 6, width});
    else setPop({key, ids, left, bottom: rr.bottom - tr.top + 6, width});
  };
  const togglePop = (trigger: HTMLElement, key: string, ids: string[]) => {
    if (pop && pop.key === key) {
      setPop(null);
      return;
    }
    openPopAt(trigger, key, ids);
  };

  const regenerate = () => {
    startRef.current = Date.now();
    setSettled(false);
    setRun((v) => v + 1);
    if (onRegenerate) onRegenerate();
  };

  const plain = useMemo(() => {
    if (copyText) return copyText;
    return blocks
      .map((b) => (b.kind === 'p' ? plainRuns(b.runs) : b.items.map((item) => '- ' + plainRuns(item)).join('\n')))
      .filter(Boolean)
      .join('\n');
  }, [blocks, copyText]);

  const doCopy = () => {
    try {
      if (navigator.clipboard) void navigator.clipboard.writeText(plain);
    } catch {}
    setCopied(true);
  };

  const litIds = lit ?? (pop ? pop.ids : null);
  const isLit = (ids: string[]) => !!litIds && litIds.length === ids.length && ids.every((id, i) => litIds[i] === id);

  const renderCite = (key: string, ids: string[]) => {
    const cited = ids.map((id) => sourceMap.get(id)).filter(Boolean) as AiSource[];
    const first = cited[0];
    if (!first) return null;
    const more = cited.length - 1;
    const titleText = cited.map((s) => (s.snippet ? s.site + ' · ' + s.title : s.site)).join(', ');
    const active = isLit(ids) || !!(pop && pop.key === key);
    return (
      <button
        key={key}
        type="button"
        className="ui-ansc__cite"
        data-lit={active || undefined}
        title={titleText}
        aria-label={labels.source + ': ' + titleText}
        onMouseEnter={() => setLit(ids)}
        onMouseLeave={() => setLit(null)}
        onFocus={() => setLit(ids)}
        onBlur={() => setLit(null)}
        onClick={(e) => togglePop(e.currentTarget, key, ids)}
      >
        <span className="ui-ansc__cite-name">{first.site}</span>
        {more > 0 && <span className="ui-ansc__more">+{more}</span>}
      </button>
    );
  };

  const renderRuns = (runs: AiRun[], prefix: string) =>
    runs.map((r, i) => {
      if ('cite' in r) return renderCite(prefix + '-c' + i, r.cite);
      const words = r.text.split(' ');
      return words.map((w, j) => (
        <span key={prefix + '-w' + i + '-' + j} className="ui-ansc__w" data-bold={r.bold || undefined}>
          {w}
          {j < words.length - 1 ? ' ' : ''}
        </span>
      ));
    });

  const restIds = sources.slice(narrow ? 2 : 3).map((s) => s.id);
  const restLit = !!litIds && sources.some((s, i) => i >= 2 && litIds.includes(s.id));
  const showRest = sources.length > 2;

  return (
    <div
      ref={rootRef}
      className={['ui-ansc', className].filter(Boolean).join(' ')}
      data-framed={framed ? 'true' : undefined}
      data-phase={pending ? 'writing' : settled ? 'done' : 'reading'}
      data-error={error || undefined}
    >
      <style href="ui-ai-answer" precedence="default">{css}</style>
      <div className="ui-ansc__card">
        <div className="ui-ansc__body">
          <div className="ui-ansc__inner" key={run}>
            {question && <h3 className="ui-ansc__question" dir="auto">{question}</h3>}
            {sources.length > 0 && (
              <div className="ui-ansc__sources-wrap">
                {sourcesLabel && <span className="ui-ansc__sources-label">{sourcesLabel}</span>}
                <div
                className="ui-ansc__sources"
                aria-label="Sources"
                role="list"
                data-more={sources.length > 3 || undefined}
                data-more-narrow={sources.length > 2 || undefined}
              >
                {sources.slice(0, 3).map((src, i) => {
                  const body = (
                    <>
                      <span className="ui-ansc__site">
                        {src.logo ? (
                          <span className="ui-ansc__favicon">
                            <img src={src.logo} alt="" width={14} height={14} loading="lazy" />
                          </span>
                        ) : (
                          <span className="ui-ansc__favicon ui-ansc__mono" aria-hidden="true">{src.site.slice(0, 1).toUpperCase()}</span>
                        )}
                        <span className="ui-ansc__site-name" title={src.site}>{src.site}</span>
                        <span className="ui-ansc__num">{i + 1}</span>
                      </span>
                      <span className="ui-ansc__title" dir="auto" title={src.title}>{src.title}</span>
                    </>
                  );
                  const delay = {animationDelay: 120 + i * 90 + 'ms'};
                  return (
                    <div role="listitem" className="ui-ansc__source-wrap" key={src.id}>
                      {src.href ? (
                        <a className="ui-ansc__source" href={src.href} target="_blank" rel="noreferrer" style={delay} data-lit={!!litIds && litIds.includes(src.id) || undefined}>
                          {body}
                        </a>
                      ) : (
                        <div className="ui-ansc__source" style={delay} data-lit={!!litIds && litIds.includes(src.id) || undefined}>
                          {body}
                        </div>
                      )}
                    </div>
                  );
                })}
                {showRest && (
                  <div role="listitem" className="ui-ansc__source-wrap ui-ansc__rest-wrap">
                    <button
                      type="button"
                      className="ui-ansc__source ui-ansc__rest"
                      style={{animationDelay: 120 + Math.min(sources.length, 3) * 90 + 'ms'}}
                      data-lit-narrow={restLit || undefined}
                      aria-label={labels.source}
                      aria-expanded={!!(pop && pop.key === 'rest')}
                      onClick={(e) => togglePop(e.currentTarget, 'rest', restIds)}
                    >
                      <span className="ui-ansc__rest-count">
                        <span data-wide="true">+{Math.max(0, sources.length - 3)}</span>
                        <span data-narrow="true">+{sources.length - 2}</span>
                      </span>
                      <span className="ui-ansc__rest-label">{labels.more}</span>
                    </button>
                  </div>
                )}
              </div>
              </div>
            )}
            <div className="ui-ansc__label">
              <svg viewBox="0 0 16 16" className="ui-ansc__mark" aria-hidden="true">
                <path className="ui-ansc__mark-big" d="M6.5 2.2c.2 0 .36.14.4.33.53 2.6 1.4 3.48 4 4.02a.4.4 0 0 1 0 .79c-2.6.53-3.47 1.4-4 4a.4.4 0 0 1-.8 0c-.53-2.6-1.4-3.47-4-4a.4.4 0 0 1 0-.79c2.6-.54 3.47-1.42 4-4.02a.4.4 0 0 1 .4-.33Z" />
                <path className="ui-ansc__mark-small" d="M12 9.6c.12 0 .22.08.25.2.28 1.3.72 1.75 2.03 2.03a.25.25 0 0 1 0 .49c-1.31.28-1.75.72-2.03 2.03a.25.25 0 0 1-.5 0c-.28-1.31-.72-1.75-2.03-2.03a.25.25 0 0 1 0-.49c1.31-.28 1.75-.73 2.03-2.03a.25.25 0 0 1 .25-.2Z" />
              </svg>
              <span className={['ui-ansc__label-text', pending ? 'ui-ansc__shimmer' : ''].filter(Boolean).join(' ')} data-text={label}>{label}</span>
            </div>
            <div className="ui-ansc__answer" aria-busy={pending}>
              {pending ? (
                <p dir="auto"><span className="ui-ansc__caret" aria-hidden="true" /></p>
              ) : (
                blocks.map((b, i) =>
                  b.kind === 'p' ? (
                    <p dir="auto" key={i}>{renderRuns(b.runs, 'p' + i)}</p>
                  ) : (
                    <ul key={i}>
                      {b.items.map((item, j) => <li dir="auto" key={j}>{renderRuns(item, 'l' + i + '-' + j)}</li>)}
                    </ul>
                  )
                )
              )}
            </div>
            {related.length > 0 && (
              <div className="ui-ansc__follow">
                <span className="ui-ansc__follow-label">{labels.related}</span>
                {related.map((r, i) => (
                  <button key={r.id} type="button" className="ui-ansc__follow-item" style={{animationDelay: 80 + i * 60 + 'ms'}} onClick={r.onSelect}>
                    <span className="ui-ansc__follow-copy" dir="auto">
                      <span>{r.text}</span>
                      {r.hint && <span className="ui-ansc__follow-hint">{r.hint}</span>}
                    </span>
                    <svg viewBox="0 0 16 16" className="ui-ansc__glyph" data-solid="true" aria-hidden="true"><path d={CHEVRON} /></svg>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        {footer && !pending && (
          <div className="ui-ansc__foot">
            <div className="ui-ansc__actions">
              <button type="button" className="ui-ansc__action" aria-label={copied ? labels.copied : labels.copy} onClick={doCopy}>
                {copied ? (
                  <svg viewBox="0 0 16 16" className="ui-ansc__glyph ui-ansc__ok" aria-hidden="true"><path d={GLYPH_CHECK} /></svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="ui-ansc__glyph" data-solid="true" aria-hidden="true"><path d={GLYPH_COPY} /></svg>
                )}
              </button>
              <button type="button" className="ui-ansc__action ui-ansc__redo" aria-label={labels.regenerate} onClick={regenerate}>
                <svg viewBox="0 0 16 16" className="ui-ansc__glyph" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.46-3.54M13 2.5v2.5h-2.5" /></svg>
              </button>
              <button type="button" className="ui-ansc__action" aria-label={labels.good} aria-pressed={feedback === 'up'} onClick={() => { setFeedback(feedback === 'up' ? null : 'up'); setReasonsOpen(false); }}>
                <svg viewBox="0 0 16 16" className="ui-ansc__glyph" data-solid="true" aria-hidden="true"><path d={GLYPH_THUMB} /></svg>
              </button>
              <button type="button" className="ui-ansc__action ui-ansc__down" aria-label={labels.bad} aria-pressed={feedback === 'down'} onClick={() => { const next = feedback === 'down' ? null : 'down'; setFeedback(next); setReasonsOpen(next === 'down'); }}>
                <svg viewBox="0 0 16 16" className="ui-ansc__glyph" data-solid="true" aria-hidden="true"><path d={GLYPH_THUMB} /></svg>
              </button>
            </div>
            {settled && (
              <span className="ui-ansc__status" aria-live="polite" title={labels.answeredIn + elapsed.toFixed(1) + labels.seconds}>
                <span className="ui-ansc__status-lead">{labels.answeredIn}</span>{elapsed.toFixed(1)}{labels.seconds}
              </span>
            )}
          </div>
        )}
        <div className="ui-ansc__reasons" data-open={reasonsOpen}>
          <div>
            {labels.reasons.map((r) => (
              <button key={r.id} dir="auto" type="button" tabIndex={reasonsOpen ? 0 : -1} aria-pressed={reason === r.id} onClick={() => { setReason(r.id); setReasonsOpen(false); }}>{r.label}</button>
            ))}
          </div>
        </div>
        {pop && (
          <div className="ui-ansc__pop" role="dialog" style={{left: pop.left, top: pop.top, bottom: pop.bottom, width: pop.width}}>
            {pop.ids.map((id) => {
              const s = sourceMap.get(id);
              if (!s) return null;
              const title = s.snippet ? [s.site, s.title, s.meta].filter(Boolean).join(' · ') : s.site;
              const snippet = s.snippet ?? s.title;
              const body = (
                <>
                  <span className="ui-ansc__pop-title">{title}</span>
                  {snippet && <span className="ui-ansc__snippet">{snippet}</span>}
                </>
              );
              return s.href ? (
                <a key={id} className="ui-ansc__pop-item" href={s.href} target="_blank" rel="noreferrer" onClick={() => setPop(null)}>{body}</a>
              ) : (
                <div key={id} className="ui-ansc__pop-item">{body}</div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
