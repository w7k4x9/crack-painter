// ==UserScript==
// @name         크랙 페인터
// @namespace    https://github.com/w7k4x9/crack-painter
// @version      2.7.0
// @description  크랙(crack.wrtn.ai) 채팅 장면을 NovelAI 삽화로. 작가·화풍은 베이스, 인물은 캐릭터 칸으로 정확히 나눠 보냄.
// @author       w7k4x9
// @match        https://crack.wrtn.ai/*
// @icon         data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='5.5' x2='0' y2='122.5' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0' stop-color='%232C9BFF'/%3E%3Cstop offset='1' stop-color='%23047CFF'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M122.5 64.0 L122.4 68.9 L122.0 73.2 L121.5 77.2 L120.7 81.1 L119.7 84.8 L118.4 88.4 L117.0 91.9 L115.3 95.2 L113.5 98.3 L111.4 101.3 L109.1 104.1 L106.7 106.7 L104.1 109.1 L101.3 111.4 L98.3 113.5 L95.2 115.3 L91.9 117.0 L88.4 118.4 L84.8 119.7 L81.1 120.7 L77.2 121.5 L73.2 122.0 L68.9 122.4 L64.0 122.5 L59.1 122.4 L54.8 122.0 L50.8 121.5 L46.9 120.7 L43.2 119.7 L39.6 118.4 L36.1 117.0 L32.8 115.3 L29.7 113.5 L26.7 111.4 L23.9 109.1 L21.3 106.7 L18.9 104.1 L16.6 101.3 L14.5 98.3 L12.7 95.2 L11.0 91.9 L9.6 88.4 L8.3 84.8 L7.3 81.1 L6.5 77.2 L6.0 73.2 L5.6 68.9 L5.5 64.0 L5.6 59.1 L6.0 54.8 L6.5 50.8 L7.3 46.9 L8.3 43.2 L9.6 39.6 L11.0 36.1 L12.7 32.8 L14.5 29.7 L16.6 26.7 L18.9 23.9 L21.3 21.3 L23.9 18.9 L26.7 16.6 L29.7 14.5 L32.8 12.7 L36.1 11.0 L39.6 9.6 L43.2 8.3 L46.9 7.3 L50.8 6.5 L54.8 6.0 L59.1 5.6 L64.0 5.5 L68.9 5.6 L73.2 6.0 L77.2 6.5 L81.1 7.3 L84.8 8.3 L88.4 9.6 L91.9 11.0 L95.2 12.7 L98.3 14.5 L101.3 16.6 L104.1 18.9 L106.7 21.3 L109.1 23.9 L111.4 26.7 L113.5 29.7 L115.3 32.8 L117.0 36.1 L118.4 39.6 L119.7 43.2 L120.7 46.9 L121.5 50.8 L122.0 54.8 L122.4 59.1Z' fill='url%28%23g%29'/%3E%3Cpath d='M93 31 68 63' stroke='%23fff' stroke-width='15' stroke-linecap='round'/%3E%3Cpath d='M58 71c-9.5-2.2-18.6 3.4-21 12.6-1.5 5.6-4.4 9.6-10 11.6 9.6 5 22.4 4.2 30-3.4 6.4-6.4 7.6-14.4 1-20.8z' fill='%23fff'/%3E%3C/svg%3E
// @homepageURL  https://github.com/w7k4x9/crack-painter
// @downloadURL  https://raw.githubusercontent.com/w7k4x9/crack-painter/main/crack-painter.user.js
// @updateURL    https://raw.githubusercontent.com/w7k4x9/crack-painter/main/crack-painter.user.js
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @connect      image.novelai.net
// @connect      api.novelai.net
// @connect      generativelanguage.googleapis.com
// @connect      api.anthropic.com
// @connect      api.deepseek.com
// @require      https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js
// @run-at       document-idle
// @noframes
// ==/UserScript==

(() => {
'use strict';

const VERSION = "2.7.0";

const SHELL_CSS = "/* 크랙 페인터 · 창과 컨트롤 (Shadow DOM 안). macOS 느낌. */\r\n:host { all: initial; }\r\n\r\n/* ── 색과 글꼴 ───────────────────────────────────────── */\r\n.shell {\r\n  --font: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Apple SD Gothic Neo\", \"Pretendard Variable\", Pretendard, \"Noto Sans KR\", system-ui, sans-serif;\r\n  --mono: ui-monospace, \"SF Mono\", Menlo, Consolas, monospace;\r\n  --accent: #007aff; --accent-soft: rgba(0, 122, 255, .14); --ring: rgba(0, 122, 255, .38);\r\n  --text: #1d1d1f; --text2: #6e6e73; --text3: #a1a1a6;\r\n  --win: rgba(246, 246, 248, .92); --win-solid: #f6f6f8;\r\n  --bar: rgba(236, 236, 240, .78); --side: rgba(232, 232, 237, .72); --stage: #e9e9ee;\r\n  --card: #fff; --field: #fff; --btn: #fff; --btn-hover: #f4f4f6;\r\n  --line: rgba(0, 0, 0, .09); --line-strong: rgba(0, 0, 0, .16);\r\n  --track: rgba(0, 0, 0, .065); --hover: rgba(0, 0, 0, .045);\r\n  --shadow: 0 0 0 .5px rgba(0, 0, 0, .22), 0 24px 70px rgba(0, 0, 0, .28), 0 4px 14px rgba(0, 0, 0, .12);\r\n  --ctl: 0 .5px 1.5px rgba(0, 0, 0, .18), 0 0 0 .5px rgba(0, 0, 0, .08);\r\n  --red: #ff3b30; --orange: #ff9500; --green: #28cd41; --yellow: #ffcc00; --purple: #af52de; --teal: #30b0c7; --pink: #ff2d55;\r\n  font: 13px/1.38 var(--font);\r\n  letter-spacing: -.003em;\r\n  color: var(--text);\r\n  -webkit-font-smoothing: antialiased;\r\n}\r\n.shell.dark {\r\n  --accent: #0a84ff; --accent-soft: rgba(10, 132, 255, .22); --ring: rgba(10, 132, 255, .5);\r\n  --text: #f5f5f7; --text2: #a1a1a6; --text3: #6e6e73;\r\n  --win: rgba(36, 36, 40, .9); --win-solid: #242428;\r\n  --bar: rgba(44, 44, 48, .82); --side: rgba(40, 40, 44, .7); --stage: #1b1b1e;\r\n  --card: rgba(255, 255, 255, .055); --field: rgba(255, 255, 255, .07); --btn: rgba(255, 255, 255, .12); --btn-hover: rgba(255, 255, 255, .17);\r\n  --line: rgba(255, 255, 255, .08); --line-strong: rgba(255, 255, 255, .16);\r\n  --track: rgba(255, 255, 255, .09); --hover: rgba(255, 255, 255, .06);\r\n  --shadow: 0 0 0 .5px rgba(255, 255, 255, .12), 0 0 0 1px rgba(0, 0, 0, .6), 0 24px 70px rgba(0, 0, 0, .55);\r\n  --ctl: 0 0 0 .5px rgba(255, 255, 255, .06), 0 1px 1px rgba(0, 0, 0, .3);\r\n  --red: #ff453a; --orange: #ff9f0a; --green: #32d74b; --yellow: #ffd60a; --purple: #bf5af2; --teal: #40c8e0; --pink: #ff375f;\r\n}\r\n*, *::before, *::after { box-sizing: border-box; }\r\nbutton, input, textarea, select { font: inherit; color: inherit; letter-spacing: inherit; }\r\nsvg { display: block; }\r\n.hide { display: none !important; }\r\n.dim { color: var(--text2); }\r\n.small { font-size: 11px; }\r\n.fill { flex: 1; }\r\n.line { display: flex; align-items: center; gap: 8px; }\r\n.scroll { overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent; }\r\n.scroll::-webkit-scrollbar { width: 10px; height: 10px; }\r\n.scroll::-webkit-scrollbar-thumb { border: 3px solid transparent; border-radius: 10px; background: var(--line-strong); background-clip: content-box; }\r\n@keyframes appear { from { opacity: 0; transform: scale(.97); } to { opacity: 1; transform: none; } }\r\n@keyframes fade-in { from { opacity: 0; } }\r\n\r\n/* ── 창 ─────────────────────────────────────────────── */\r\n.stage-layer { position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; }\r\n.scrim { position: fixed; inset: 0; pointer-events: auto; background: rgba(0, 0, 0, .18); animation: fade-in .18s ease; }\r\n.shell.dark .scrim { background: rgba(0, 0, 0, .35); }\r\n.window {\r\n  position: fixed; display: flex; flex-direction: column; min-width: 320px; min-height: 240px;\r\n  pointer-events: auto; overflow: hidden; border-radius: 12px;\r\n  background: var(--win); box-shadow: var(--shadow);\r\n  -webkit-backdrop-filter: blur(40px) saturate(180%); backdrop-filter: blur(40px) saturate(180%);\r\n  animation: appear .22s cubic-bezier(.2, .9, .3, 1.1);\r\n}\r\n.window.is-zoomed { inset: 12px !important; width: auto !important; height: auto !important; }\r\n.window-body { flex: 1; min-height: 0; }\r\n\r\n.chrome {\r\n  flex: none; height: 52px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px;\r\n  padding: 0 14px 0 16px; background: var(--bar); border-bottom: .5px solid var(--line-strong);\r\n  user-select: none; cursor: default; touch-action: none;\r\n}\r\n.chrome-l, .chrome-r { display: flex; align-items: center; gap: 8px; min-width: 0; }\r\n.chrome-r { justify-content: flex-end; }\r\n.chrome-r .dropdown { max-width: 170px; }\r\n.chrome-c { min-width: 0; text-align: center; }\r\n.chrome-c b, .chrome-c small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r\n.chrome-c b { font-size: 13px; font-weight: 600; }\r\n.chrome-c small { margin-top: 1px; font-size: 11px; color: var(--text2); }\r\n.traffic { display: flex; gap: 8px; margin-right: 6px; }\r\n.traffic i { width: 12px; height: 12px; border-radius: 50%; border: .5px solid rgba(0, 0, 0, .18); cursor: pointer; }\r\n.traffic .t-close { background: #ff5f57; }\r\n.traffic .t-zoom { background: #28c840; }\r\n.traffic i:hover { filter: brightness(.92); }\r\n.traffic .t-off { background: var(--track); cursor: default; }\r\n\r\n/* ── 버튼 ─────────────────────────────────────────── */\r\n.button {\r\n  display: inline-flex; align-items: center; justify-content: center; gap: 5px;\r\n  height: 26px; padding: 0 10px; border: 0; border-radius: 6px;\r\n  background: var(--btn); box-shadow: var(--ctl);\r\n  font-size: 12.5px; font-weight: 500; white-space: nowrap; cursor: pointer;\r\n}\r\na.button { color: inherit; text-decoration: none; }\r\n.button:hover { background: var(--btn-hover); }\r\n.button:active { filter: brightness(.94); }\r\n.button:disabled { opacity: .45; pointer-events: none; }\r\n.button svg { width: 14px; height: 14px; }\r\n.button.is-primary {\r\n  color: #fff; background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 88%, #fff), var(--accent));\r\n  box-shadow: 0 .5px 1px rgba(0, 0, 0, .25), inset 0 .5px 0 rgba(255, 255, 255, .25);\r\n}\r\n.button.is-primary:hover { background: var(--accent); }\r\n.button.is-danger { color: var(--red); }\r\n.button.is-ghost { background: transparent; box-shadow: none; }\r\n.button.is-ghost:hover { background: var(--hover); }\r\n.button.is-mini { height: 22px; padding: 0 7px; font-size: 11.5px; gap: 4px; }\r\n.button.is-mini svg { width: 12px; height: 12px; }\r\n.button.is-large { height: 28px; padding: 0 14px; border-radius: 7px; }\r\n.button.is-armed, .iconbutton.is-armed { width: auto; gap: 4px; padding: 0 8px; background: var(--red) !important; color: #fff !important; font-size: 12px; font-weight: 600; }\r\n.iconbutton.is-armed svg { width: 13px; height: 13px; }\r\n.iconbutton {\r\n  display: inline-grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 6px;\r\n  background: transparent; color: var(--text2); cursor: pointer;\r\n}\r\n.iconbutton:hover { background: var(--hover); color: var(--text); }\r\n.iconbutton svg { width: 16px; height: 16px; }\r\n.iconbutton.is-small { width: 22px; height: 22px; }\r\n.iconbutton.is-small svg { width: 13px; height: 13px; }\r\n.keys { margin-left: 2px; font-size: 11px; opacity: .75; }\r\n\r\n/* ── 입력 ─────────────────────────────────────────── */\r\n.input, .textarea, .dropdown {\r\n  width: 100%; min-height: 24px; padding: 4px 8px; border: 0; outline: 0; border-radius: 6px;\r\n  background: var(--field); box-shadow: var(--ctl); transition: box-shadow .12s;\r\n}\r\n.input:focus, .textarea:focus, .dropdown:focus { box-shadow: 0 0 0 .5px var(--accent), 0 0 0 3.5px var(--ring); }\r\n.input::placeholder, .textarea::placeholder { color: var(--text3); }\r\n.textarea { display: block; min-height: 54px; padding: 7px 10px; resize: vertical; font: 12.5px/1.5 var(--font); }\r\n.textarea.is-short { min-height: 38px; }\r\n.is-mono.textarea, .is-mono.input { font-family: var(--mono); font-size: 12px; }\r\n.input.is-num { width: 72px; text-align: right; font-variant-numeric: tabular-nums; }\r\n.dropdown {\r\n  height: 26px; min-height: 0; padding-right: 26px; appearance: none; -webkit-appearance: none; cursor: pointer;\r\n  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='12' viewBox='0 0 8 12'%3E%3Cpath d='M1 4.5 4 1.5l3 3M1 7.5l3 3 3-3' fill='none' stroke='%23888' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\");\r\n  background-repeat: no-repeat; background-position: right 8px center;\r\n}\r\n.shell.dark .dropdown option { background: #2c2c30; }\r\n\r\n.segmented { flex: none; display: inline-flex; gap: 2px; padding: 2px; border-radius: 7px; background: var(--track); }\r\n.segmented button {\r\n  height: 20px; padding: 0 10px; border: 0; border-radius: 5px; background: transparent;\r\n  font-size: 12px; font-weight: 500; white-space: nowrap; color: var(--text); cursor: pointer;\r\n}\r\n.segmented button.is-on { background: var(--btn); box-shadow: var(--ctl); }\r\n.shell.dark .segmented button.is-on { background: rgba(255, 255, 255, .2); }\r\n.segmented.is-small button { height: 18px; padding: 0 7px; font-size: 11px; }\r\n\r\n.toggle { position: relative; flex: none; width: 32px; height: 19px; }\r\n.toggle input { position: absolute; inset: 0; z-index: 1; margin: 0; opacity: 0; cursor: pointer; }\r\n.toggle span { position: absolute; inset: 0; border-radius: 99px; background: var(--track); box-shadow: inset 0 0 0 .5px var(--line); transition: background .2s; }\r\n.toggle span::after {\r\n  content: ''; position: absolute; top: 2px; left: 2px; width: 15px; height: 15px; border-radius: 50%;\r\n  background: #fff; box-shadow: 0 1px 2px rgba(0, 0, 0, .3); transition: transform .2s cubic-bezier(.3, .7, .4, 1.2);\r\n}\r\n.toggle input:checked + span { background: var(--accent); }\r\n.toggle input:checked + span::after { transform: translateX(13px); }\r\n\r\n.tag { display: inline-flex; align-items: center; height: 17px; padding: 0 6px; border-radius: 5px; font-size: 10.5px; font-weight: 600; white-space: nowrap; background: var(--track); color: var(--text2); }\r\n.tag.is-blue { background: var(--accent-soft); color: var(--accent); }\r\n.tag.is-orange { background: color-mix(in srgb, var(--orange) 18%, transparent); color: var(--orange); }\r\n\r\n/* ── 목록 카드 (시스템 설정처럼) ─────────────────────── */\r\n.caption { display: flex; align-items: center; gap: 6px; margin: 18px 4px 6px; font-size: 11px; font-weight: 600; color: var(--text2); }\r\n.caption:first-child { margin-top: 0; }\r\n.caption .fill + * { font-weight: 500; }\r\n.card { border-radius: 10px; background: var(--card); box-shadow: 0 0 0 .5px var(--line); }\r\n.card > .cell { position: relative; display: flex; align-items: center; gap: 8px; min-height: 38px; padding: 9px 12px; }\r\n.card > .cell + .cell::before { content: ''; position: absolute; top: 0; left: 12px; right: 0; border-top: .5px solid var(--line); }\r\n.card > .block + .cell, .card > .cell + .block { border-top: .5px solid var(--line); }\r\n.card > .cell.is-foot { min-height: 34px; padding: 6px 12px; }\r\n.card > .cell.is-col { flex-direction: column; align-items: stretch; gap: 7px; padding: 10px 12px; }\r\n.card > .cell > .button, .card > .cell > .iconbutton { flex: none; }\r\n.cell-label { flex: 1; min-width: 0; }\r\n.cell-label b { display: block; font-weight: 500; }\r\n.cell-label small { display: block; margin-top: 1px; font-size: 11.5px; color: var(--text2); }\r\n.aside { margin: 6px 4px 0; font-size: 11.5px; line-height: 1.45; color: var(--text2); }\r\n.aside code { padding: 0 4px; border-radius: 4px; background: var(--track); font: 11px var(--mono); }\r\n\r\n/* ── 스튜디오 ─────────────────────────────────────── */\r\n.studio { width: min(1180px, calc(100vw - 32px)); height: min(820px, calc(100vh - 32px)); }\r\n.studio .window-body { display: grid; grid-template-columns: minmax(300px, 1fr) minmax(380px, 460px); }\r\n.stage { position: relative; display: flex; flex-direction: column; min-height: 0; background: var(--stage); border-right: .5px solid var(--line-strong); }\r\n.canvas { position: relative; flex: 1 1 0; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 20px; overflow: hidden; }\r\n.canvas img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 6px; box-shadow: 0 8px 30px rgba(0, 0, 0, .18), 0 0 0 .5px var(--line); cursor: zoom-in; }\r\n.empty-state { display: flex; flex-direction: column; align-items: center; gap: 10px; max-width: 280px; text-align: center; color: var(--text3); }\r\n.empty-state svg { width: 44px; height: 44px; opacity: .6; }\r\n.empty-state b { font-size: 14px; font-weight: 600; color: var(--text2); }\r\n.busy {\r\n  position: absolute; inset: 0; display: grid; place-items: center;\r\n  background: color-mix(in srgb, var(--stage) 55%, transparent);\r\n  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);\r\n}\r\n.busy-card { display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 220px; padding: 18px 22px; border-radius: 14px; background: var(--win); box-shadow: var(--shadow); }\r\n.spinner { position: relative; width: 22px; height: 22px; }\r\n.spinner i { position: absolute; left: 10px; top: 1px; width: 2.2px; height: 6px; border-radius: 2px; background: var(--text2); transform-origin: 1.1px 10px; animation: tick 1s linear infinite; }\r\n@keyframes tick { from { opacity: 1; } to { opacity: .15; } }\r\n.strip { flex: none; display: flex; align-items: center; gap: 8px; padding: 10px 14px; overflow-x: auto; background: var(--bar); border-top: .5px solid var(--line); }\r\n.thumb { position: relative; flex: none; width: 46px; height: 46px; padding: 0; border: 0; border-radius: 7px; overflow: hidden; background: var(--track); box-shadow: 0 0 0 .5px var(--line); cursor: default; }\r\n.thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }\r\n.thumb.is-on { box-shadow: 0 0 0 2px var(--accent); }\r\n.pin { position: absolute; display: grid; place-items: center; border-radius: 50%; background: var(--accent); color: #fff; }\r\n.thumb .pin { right: 2px; bottom: 2px; width: 12px; height: 12px; }\r\n.thumb .pin svg { width: 8px; height: 8px; }\r\n.strip-tools { display: flex; gap: 2px; margin-left: auto; }\r\n\r\n.panel { display: flex; flex-direction: column; min-height: 0; background: var(--win); }\r\n.panel-scroll { flex: 1; padding: 14px 16px 24px; }\r\n.panel-foot { flex: none; display: flex; flex-direction: column; gap: 8px; padding: 10px 14px; background: var(--bar); border-top: .5px solid var(--line-strong); }\r\n\r\n.block { display: flex; flex-direction: column; gap: 7px; padding: 10px 12px 12px; }\r\n.block + .block { border-top: .5px solid var(--line); }\r\n.block-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-height: 24px; }\r\n.block-name { font-size: 13px; font-weight: 600; }\r\n.swatch { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }\r\n.block-head .tokens { margin-left: auto; font-variant-numeric: tabular-nums; }\r\n.sublabel { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: var(--text2); }\r\n.sublabel .dim { font-weight: 400; }\r\n.subrow { display: flex; align-items: center; gap: 6px; min-height: 22px; margin-top: 2px; }\r\n.gen-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\r\n.gen-grid label { display: flex; flex-direction: column; gap: 4px; font-size: 11px; font-weight: 600; color: var(--text2); }\r\n.gen-grid .input { width: 100%; }\r\n.block.is-off > :not(.block-head) { display: none; }\r\n.block.is-off .block-name { color: var(--text3); }\r\n.layer-hint { display: inline-flex; align-items: center; gap: 4px; font-size: 10.5px; font-weight: 600; letter-spacing: .02em; color: var(--text2); }\r\n.layer-hint svg { width: 11px; height: 11px; }\r\n\r\n.hints { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }\r\n.hints:empty { display: none; }\r\n.hint { display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; border-radius: 8px; font-size: 12px; background: var(--card); box-shadow: 0 0 0 .5px var(--line); }\r\n.hint svg { flex: none; width: 14px; height: 14px; margin-top: 1px; color: var(--accent); }\r\n.hint.is-warn svg { color: var(--orange); }\r\n.hint.is-error svg { color: var(--red); }\r\n.hint code { font: 11px var(--mono); }\r\n\r\ndetails > summary { list-style: none; cursor: pointer; }\r\ndetails > summary::-webkit-details-marker { display: none; }\r\ndetails > summary svg { width: 10px; height: 10px; transition: transform .15s; }\r\ndetails[open] > summary svg { transform: rotate(90deg); }\r\ndetails.more { margin-top: 18px; }\r\ndetails.more > summary { margin: 0 4px 6px; }\r\ndetails.payload { margin-top: 14px; }\r\ndetails.payload > summary { display: flex; align-items: center; gap: 4px; padding: 5px 4px; font-size: 11px; font-weight: 600; color: var(--text2); }\r\ndetails.payload pre {\r\n  max-height: 320px; overflow: auto; margin: 4px 0 0; padding: 10px 12px; border-radius: 8px;\r\n  white-space: pre-wrap; word-break: break-word; font: 11px/1.5 var(--mono);\r\n  background: var(--card); box-shadow: 0 0 0 .5px var(--line);\r\n}\r\ndetails.payload pre .key { color: var(--purple); }\r\n\r\n.gauge { display: flex; flex-direction: column; gap: 4px; }\r\n.gauge-bar { display: flex; height: 6px; overflow: hidden; border-radius: 99px; background: var(--track); }\r\n.gauge-bar i { display: block; height: 100%; background: var(--c); }\r\n.gauge-bar i + i { box-shadow: -1px 0 0 var(--win-solid); }\r\n.gauge-legend { display: flex; flex-wrap: wrap; gap: 2px 10px; font-size: 11px; color: var(--text2); font-variant-numeric: tabular-nums; }\r\n.gauge-legend span { display: inline-flex; align-items: center; gap: 4px; }\r\n.gauge-legend span::before { content: ''; width: 7px; height: 7px; border-radius: 2px; background: var(--c); }\r\n.gauge-legend .gauge-total { margin-left: auto; font-weight: 600; color: var(--text); }\r\n.gauge.is-over .gauge-total { color: var(--red); }\r\n.k-style { --c: var(--purple); } .k-scene { --c: var(--accent); }\r\n.k-0 { --c: var(--orange); } .k-1 { --c: var(--green); } .k-2 { --c: var(--pink); } .k-3 { --c: var(--teal); } .k-4 { --c: var(--yellow); } .k-5 { --c: #8e8e93; }\r\n\r\n/* ── 팝오버 ──────────────────────────────────────── */\r\n.popover {\r\n  position: fixed; z-index: 5; min-width: 200px; max-width: 320px; max-height: 60vh; overflow: auto; padding: 5px;\r\n  pointer-events: auto; border-radius: 9px; background: var(--win); box-shadow: var(--shadow);\r\n  -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%);\r\n  animation: fade-in .1s;\r\n}\r\n.popover > button { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 24px; padding: 4px 10px; border: 0; border-radius: 5px; background: transparent; font-size: 13px; text-align: left; cursor: default; }\r\n.popover > button small { display: block; font-size: 11px; color: var(--text2); }\r\n.popover > button:hover { background: var(--accent); color: #fff; }\r\n.popover > button:hover small { color: rgba(255, 255, 255, .8); }\r\n.popover hr { margin: 4px 8px; border: 0; border-top: .5px solid var(--line-strong); }\r\n.popover-head { padding: 4px 10px 2px; font-size: 11px; font-weight: 600; color: var(--text2); }\r\n.popover-ask { min-width: 300px; }\r\n.popover-ask .line { padding: 4px 6px 6px; }\r\n.popover-ask .input { flex: 1; min-width: 0; }\r\n.popover-ask .button { flex: none; padding: 0 12px; }\r\n\r\n/* ── 설정 ─────────────────────────────────────────── */\r\n.settings { width: min(920px, calc(100vw - 32px)); height: min(680px, calc(100vh - 32px)); }\r\n.settings .window-body { display: grid; grid-template-columns: 200px 1fr; }\r\n.settings-side { display: flex; flex-direction: column; min-height: 0; background: var(--side); border-right: .5px solid var(--line-strong); }\r\n.settings-side .chrome { grid-template-columns: auto 1fr; background: transparent; border: 0; }\r\n.settings-nav { display: flex; flex-direction: column; gap: 2px; padding: 4px 10px 12px; }\r\n.settings-nav button { display: flex; align-items: center; gap: 9px; height: 32px; padding: 0 8px; border: 0; border-radius: 7px; background: transparent; font-size: 13px; text-align: left; cursor: pointer; }\r\n.settings-nav button:hover { background: var(--hover); }\r\n.settings-nav button.is-on { background: var(--accent); color: #fff; }\r\n.nav-icon { flex: none; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 5px; color: #fff; }\r\n.nav-icon svg { width: 12px; height: 12px; }\r\n.settings-main { display: flex; flex-direction: column; min-height: 0; }\r\n.settings-main .chrome { grid-template-columns: auto 1fr auto; }\r\n.settings-main .chrome-c { text-align: left; }\r\n.settings-main .chrome-c b { font-size: 15px; font-weight: 700; }\r\n.saved-pill { font-size: 11.5px; font-weight: 600; color: var(--green); opacity: 0; transition: opacity .2s; }\r\n.saved-pill.is-on { opacity: 1; }\r\n.settings-pane { flex: 1; padding: 10px 24px 28px; }\r\n.ok-text { color: var(--green); }\r\n.warn-text { color: var(--orange); }\r\n.bad-text { color: var(--red); }\r\n.toolbar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 4px 0 12px; }\r\n.toolbar .input { flex: 1; min-width: 140px; height: 28px; }\r\n.paste-box { margin-bottom: 12px; }\r\n.paste-box .textarea { min-height: 110px; }\r\n.people { display: flex; flex-direction: column; }\r\n.person-row { position: relative; display: flex; align-items: center; gap: 8px; padding: 5px 12px 5px 6px; }\r\n.person-row + .person-row::before { content: ''; position: absolute; top: 0; left: 46px; right: 0; border-top: .5px solid var(--line); }\r\n.person-row:hover { background: var(--hover); }\r\n.person-row:first-child { border-radius: 10px 10px 0 0; }\r\n.person-row:last-child { border-radius: 0 0 10px 10px; }\r\n.person-open { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 5px 6px; border: 0; background: transparent; text-align: left; cursor: pointer; }\r\n.person-acts { display: flex; align-items: center; gap: 4px; flex: none; }\r\n.person-acts .toggle { margin-left: 8px; }\r\n.person-row .who { flex: 1; min-width: 0; }\r\n.person-row .who b { display: flex; align-items: center; gap: 6px; font-weight: 500; }\r\n.person-row .who small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 11.5px; color: var(--text2); }\r\n.avatar { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; color: #fff; font-size: 12px; font-weight: 600; }\r\n.chev { flex: none; width: 8px; height: 13px; color: var(--text3); }\r\n\r\n/* ── 알림 ─────────────────────────────────────────── */\r\n.notices { position: fixed; top: 14px; right: 14px; z-index: 10; display: flex; flex-direction: column; gap: 8px; width: min(356px, calc(100vw - 28px)); pointer-events: none; }\r\n.notice {\r\n  display: flex; align-items: flex-start; gap: 10px; padding: 11px 12px; border-radius: 16px; pointer-events: auto;\r\n  background: var(--win); box-shadow: var(--shadow);\r\n  -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%);\r\n  animation: slide-in .32s cubic-bezier(.2, .9, .3, 1.1);\r\n}\r\n.notice.is-leaving { animation: slide-out .2s ease forwards; }\r\n@keyframes slide-in { from { opacity: 0; transform: translateX(30px); } }\r\n@keyframes slide-out { to { opacity: 0; transform: translateX(30px); } }\r\n.notice-icon { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; color: #fff; background: linear-gradient(180deg, #2c9bff, #047cff); }\r\n.notice-icon svg { width: 18px; height: 18px; }\r\n.notice-icon.is-err { background: linear-gradient(135deg, #ff6a5c, #ff3b30); }\r\n.notice-icon.is-ok { background: linear-gradient(135deg, #5ee07a, #28c840); }\r\n.notice-text { flex: 1; min-width: 0; }\r\n.notice-text b { display: block; font-size: 13px; font-weight: 600; }\r\n.notice-text p { margin: 1px 0 0; font-size: 12.5px; color: var(--text2); word-break: break-word; }\r\n.notice-acts { display: flex; gap: 6px; margin-top: 8px; }\r\n.notice-progress { height: 3px; margin-top: 8px; overflow: hidden; border-radius: 99px; background: var(--track); }\r\n.notice-progress i { display: block; width: 40%; height: 100%; border-radius: 99px; background: var(--accent); animation: sweep 1.2s ease-in-out infinite; }\r\n@keyframes sweep { from { transform: translateX(-100%); } to { transform: translateX(250%); } }\r\n.notice-x { margin: -4px -4px 0 0; opacity: 0; transition: opacity .15s; }\r\n.notice:hover .notice-x { opacity: 1; }\r\n\r\n.fullview { position: fixed; inset: 0; display: grid; place-items: center; pointer-events: auto; background: rgba(0, 0, 0, .82); cursor: zoom-out; animation: fade-in .15s; }\r\n.fullview img { max-width: 94vw; max-height: 94vh; border-radius: 6px; }\r\n\r\n/* ── 갤러리 ─────────────────────────────────────── */\r\n.gallery { width: min(1100px, calc(100vw - 32px)); height: min(780px, calc(100vh - 32px)); }\r\n.gallery .window-body { display: flex; flex-direction: column; }\r\n.wall { flex: 1; min-height: 0; padding: 6px 18px 24px; }\r\n.wall-day { position: sticky; top: 0; z-index: 1; padding: 12px 2px 8px; font-size: 13px; font-weight: 700; background: linear-gradient(var(--win-solid) 70%, transparent); }\r\n.wall-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 4px; }\r\n.tile { position: relative; aspect-ratio: 2 / 3; padding: 0; border: 0; border-radius: 4px; overflow: hidden; background: var(--track); cursor: default; }\r\n.tile img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .2s; }\r\n.tile:hover img { transform: scale(1.025); }\r\n.tile:focus-visible { outline: 3px solid var(--ring); }\r\n.tile .pin { right: 5px; bottom: 5px; width: 16px; height: 16px; box-shadow: 0 1px 3px rgba(0, 0, 0, .3); }\r\n.tile .pin svg { width: 9px; height: 9px; }\r\n.wall-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px; text-align: center; color: var(--text3); }\r\n.wall-empty svg { width: 46px; height: 46px; opacity: .55; }\r\n.wall-empty b { font-size: 14px; color: var(--text2); }\r\n.look { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 340px; }\r\n.look-stage { position: relative; display: flex; align-items: center; justify-content: center; min-height: 0; padding: 16px 52px; overflow: hidden; background: var(--stage); border-right: .5px solid var(--line-strong); }\r\n.look-stage img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 6px; box-shadow: 0 8px 30px rgba(0, 0, 0, .18); cursor: zoom-in; }\r\n.look-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 32px; height: 32px; border-radius: 50%; background: var(--win); box-shadow: var(--ctl); }\r\n.look-nav.is-prev { left: 12px; }\r\n.look-nav.is-next { right: 12px; }\r\n.look-nav:disabled { opacity: .3; }\r\n.look-side { min-height: 0; padding: 12px 16px 20px; }\r\n.look-prompt { margin: 0; padding: 10px 12px; border-radius: 8px; white-space: pre-wrap; word-break: break-word; font: 11.5px/1.55 var(--mono); background: var(--card); box-shadow: 0 0 0 .5px var(--line); }\r\n\r\n/* ── 오류 자세히 ─────────────────────────────────── */\r\n.errors { width: min(720px, calc(100vw - 32px)); height: min(560px, calc(100vh - 32px)); }\r\n.errors .window-body { display: flex; flex-direction: column; }\r\n.errors pre { margin: 0; white-space: pre-wrap; word-break: break-word; font: 11.5px/1.55 var(--mono); }\r\n.errors .errors-text { flex: 1; min-height: 0; padding: 14px 16px; }\r\n.errors .errors-foot { padding: 10px 14px; background: var(--bar); border-top: .5px solid var(--line-strong); }\r\n\r\n/* ── 좁은 화면: 꽉 채운 시트 ──────────────────────── */\r\n@media (max-width: 760px) {\r\n  .window { inset: 0 !important; width: auto !important; height: auto !important; border-radius: 0; }\r\n  .chrome { grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; padding: 0 10px; }\r\n  .chrome-c { text-align: left; }\r\n  .chrome-c small { display: none; }\r\n  .chrome-r .dropdown { max-width: 116px; }\r\n  .traffic { margin-right: 0; }\r\n  .studio .window-body { grid-template-columns: 1fr; grid-template-rows: minmax(220px, 42%) 1fr; }\r\n  .stage { border-right: 0; border-bottom: .5px solid var(--line-strong); }\r\n  .panel-scroll { padding: 12px 12px 20px; }\r\n  .block-head .dim.small, .keys { display: none; }\r\n  .settings .window-body { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }\r\n  .settings-side { border-right: 0; border-bottom: .5px solid var(--line-strong); }\r\n  .settings-side .chrome { display: none; }\r\n  .settings-nav { flex-direction: row; overflow-x: auto; padding: 8px; }\r\n  .settings-nav button { flex: none; }\r\n  .settings-pane { padding: 6px 14px 24px; }\r\n  .look { grid-template-columns: 1fr; grid-template-rows: 55% 1fr; }\r\n  .look-stage { padding: 10px 44px; border-right: 0; border-bottom: .5px solid var(--line-strong); }\r\n  .wall { padding: 4px 8px 16px; }\r\n  .wall-grid { grid-template-columns: repeat(3, 1fr); gap: 2px; }\r\n}\r\n";

const PAGE_CSS = "/* 크랙 페인터 · 채팅 화면에 직접 붙는 것 (메시지 버튼, 채팅 속 삽화) */\r\n.kp-msg-btn {\r\n  all: unset; box-sizing: border-box;\r\n  display: inline-flex; align-items: center; justify-content: center;\r\n  width: 28px; height: 28px; border-radius: 8px;\r\n  color: currentColor; opacity: .62; cursor: pointer;\r\n  transition: opacity .15s, background-color .15s;\r\n}\r\n.kp-msg-btn:hover { opacity: 1; background-color: rgba(127, 127, 127, .14); }\r\n.kp-msg-btn svg { display: block; width: 18px; height: 18px; }\r\n.kp-msg-btn.kp-run { opacity: 1; color: #0a84ff; animation: kp-blink 1.2s ease-in-out infinite; }\r\n@keyframes kp-blink { 50% { opacity: .45; } }\r\n\r\n.kp-figure { position: relative; display: flex; flex-direction: column; align-items: center; max-width: 100%; margin: 14px 0; }\r\n.kp-frame {\r\n  position: relative; display: inline-block; max-width: 100%; line-height: 0;\r\n  border-radius: 10px; overflow: hidden;\r\n  box-shadow: 0 0 0 .5px rgba(0, 0, 0, .12), 0 6px 22px rgba(0, 0, 0, .14);\r\n}\r\n.kp-frame img { display: block; max-width: 100%; max-height: 78vh; height: auto; cursor: zoom-in; }\r\n.kp-tools {\r\n  position: absolute; left: 50%; bottom: 10px; transform: translate(-50%, 6px);\r\n  display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: 10px;\r\n  line-height: 1; white-space: nowrap; color: #fff;\r\n  font: 500 12px -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Apple SD Gothic Neo\", Pretendard, system-ui, sans-serif;\r\n  background: rgba(30, 30, 32, .62);\r\n  -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%);\r\n  box-shadow: 0 0 0 .5px rgba(255, 255, 255, .14), 0 4px 16px rgba(0, 0, 0, .25);\r\n  opacity: 0; transition: opacity .16s, transform .16s;\r\n}\r\n.kp-figure:hover .kp-tools, .kp-figure:focus-within .kp-tools, .kp-figure.kp-tapped .kp-tools { opacity: 1; transform: translate(-50%, 0); }\r\n.kp-tools button {\r\n  all: unset; display: inline-flex; align-items: center; justify-content: center;\r\n  min-width: 28px; height: 26px; padding: 0 4px; border-radius: 7px; color: #fff; cursor: pointer;\r\n}\r\n.kp-tools button:hover { background: rgba(255, 255, 255, .16); }\r\n.kp-tools button:disabled { opacity: .35; pointer-events: none; }\r\n.kp-tools button.is-armed { gap: 4px; padding: 0 8px; background: #ff3b30; font-size: 12px; font-weight: 600; }\r\n.kp-tools svg { display: block; width: 15px; height: 15px; }\r\n.kp-tools button.is-armed svg { width: 13px; height: 13px; }\r\n.kp-count { padding: 0 4px; font-size: 11.5px; font-variant-numeric: tabular-nums; opacity: .9; }\r\n.kp-divider { width: .5px; height: 16px; margin: 0 3px; background: rgba(255, 255, 255, .25); }\r\n.kp-busy {\r\n  position: absolute; inset: 0; display: grid; place-items: center;\r\n  background: rgba(0, 0, 0, .28); color: #fff; line-height: 1.4;\r\n  font: 600 12px -apple-system, system-ui, sans-serif;\r\n}\r\nbody.kp-off .kp-figure, body.kp-off .kp-msg-btn { display: none !important; }\r\n";

// ── lib/tags.js ──
// Tags — 쉼표 태그 문자열 다루기. DOM·네트워크를 쓰지 않아서 Node에서 바로 테스트한다.
const Tags = (() => {
    'use strict';

    const OPENERS = '{[(';
    const CLOSERS = '}])';
    // `1.2::` 처럼 숫자 바로 뒤에 오는 :: 는 가중치 묶음의 시작이다.
    const WEIGHT_START = /(?:^|[\s,])-?\d+(?:\.\d+)?$/;

    /** 맨 바깥 쉼표·줄바꿈에서만 나눈다. 괄호와 `N::…::` 묶음 안은 한 덩어리로 둔다. */
    function split(input) {
        const text = input == null ? '' : String(input);
        const out = [];
        let piece = '';
        let nesting = 0;
        let inWeight = false;
        const push = () => {
            const t = piece.trim();
            if (t) out.push(t);
            piece = '';
        };
        for (let i = 0; i < text.length; i += 1) {
            const c = text[i];
            if (c === ':' && text[i + 1] === ':') {
                inWeight = inWeight ? false : WEIGHT_START.test(piece);
                piece += '::';
                i += 1;
                continue;
            }
            if (OPENERS.includes(c)) nesting += 1;
            else if (CLOSERS.includes(c) && nesting > 0) nesting -= 1;
            if ((c === ',' || c === '\n') && nesting === 0 && !inWeight) {
                push();
                continue;
            }
            piece += c;
        }
        push();
        return out;
    }

    function join(list) {
        const flat = [];
        for (const item of list) {
            if (Array.isArray(item)) flat.push(...item);
            else flat.push(item);
        }
        return flat.map(x => (x == null ? '' : String(x)).trim()).filter(x => x !== '').join(', ');
    }

    const PAIR = { '{': '}', '[': ']', '(': ')' };
    function peel(s) {
        let t = s.trim();
        while (t.length > 1 && PAIR[t[0]] && t.endsWith(PAIR[t[0]])) t = t.slice(1, -1).trim();
        return t;
    }

    /** 비교용 이름: 가중치·감싼 괄호·밑줄을 걷어내고 소문자로. */
    function key(tag) {
        const bare = String(tag || '').trim().replace(/^-?\d+(?:\.\d+)?::\s*/, '').replace(/\s*::$/, '');
        return peel(bare).split('_').join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
    }

    function unique(list) {
        const seen = new Set();
        return list.filter(t => {
            const k = key(t);
            if (!k || seen.has(k)) return false;
            seen.add(k);
            return true;
        });
    }

    // ── 종류 판별 ─────────────────────────────────────────
    const QUALITY_WORDS = new Set(('masterpiece|best quality|high quality|good quality|great quality|amazing quality|normal quality|'
        + 'very aesthetic|aesthetic|absurdres|highres|incredibly absurdres|no text|very awa|newest|recent|ultra detailed|'
        + 'extremely detailed|8k|4k|hdr').split('|'));
    const STYLE_WORDS = new Set(('traditional media|digital media|official art|game cg|anime coloring|anime screencap|realistic|'
        + 'photorealistic|semi-realistic|lineart|flat color|cel shading|oekaki|watercolor|oil painting|impasto|pixel art|chibi').split('|'));
    const COUNT_FORM = /^(?:(?:\d+|6\+)(?:girls?|boys?|others?)|solo|solo focus|multiple (?:girls|boys|others)|no humans|\d+people)$/;

    const COLOR = '(?:light |dark |pale |bright )?(?:black|brown|blonde|blond|red|white|silver|grey|gray|pink|blue|green|purple|orange|aqua|yellow|multicolored|two-tone|gradient|streaked)';
    const LOOK_FORMS = [
        new RegExp(`^${COLOR} (?:hair|eyes)$`),
        /^(?:very short|short|medium|long|very long|absurdly long) hair$/,
        /^(?:straight|wavy|curly) hair$/,
        /^(?:(?:high|low|side|short) )?ponytail$/,
        /^(?:(?:low|short) )?twintails$/,
        /^(?:single |twin |side |french )?braids?$/,
        /^(?:single |double )?hair bun$/,
        /^(?:bob|hime|pixie) cut$/,
        /^(?:twin drills|drill hair|ahoge|sidelocks|hair between eyes|hair intakes|heterochromia)$/,
        /^(?:(?:blunt|swept|parted|asymmetrical) )?bangs$/,
        /^(?:dark|pale|tan|tanned) skin$/,
        /^dark-skinned (?:male|female)$/
    ];

    const isStyle = k => k.startsWith('artist:') || k.endsWith('(artist)') || /^by [a-z0-9]/.test(k)
        || /^(?:year )?\d{4}s?$/.test(k)
        || /\((?:style|medium)\)$/.test(k) || /(?:^| )style$/.test(k) || STYLE_WORDS.has(k);

    /** 'style' | 'quality' | 'count' | 'appearance' | 'other' | 'empty' */
    function kind(tag) {
        const k = key(tag);
        if (!k) return 'empty';
        if (isStyle(k)) return 'style';
        if (QUALITY_WORDS.has(k)) return 'quality';
        if (COUNT_FORM.test(k)) return 'count';
        if (LOOK_FORMS.some(re => re.test(k))) return 'appearance';
        return 'other';
    }

    const isFrame = t => { const k = kind(t); return k === 'style' || k === 'quality'; };

    /** 캐릭터 칸에서는 2girls 같은 인원수 대신 girl/boy/other 를 쓴다. */
    function countAsSubject(tag) {
        const m = key(tag).match(/^(?:\d+|6\+)(girl|boy|other)s?$/);
        return m ? m[1] : '';
    }

    function subjectOf(text) {
        const ks = split(text).map(key);
        if (ks.some(k => ['1boy', 'boy', 'male', 'man', 'bishounen', 'old man'].includes(k))) return 'boy';
        if (ks.some(k => ['1girl', 'girl', 'female', 'woman', 'old woman'].includes(k))) return 'girl';
        return 'other';
    }

    /** ['girl','boy','boy'] → '1girl, 2boys' */
    function countLabel(subjects) {
        const tally = { girl: 0, boy: 0, other: 0 };
        for (const s of subjects) tally[s] = (tally[s] || 0) + 1;
        const word = (n, noun) => (n === 0 ? '' : n === 1 ? `1${noun}` : `${n > 5 ? '6+' : n}${noun}s`);
        return [word(tally.girl, 'girl'), word(tally.boy, 'boy'), word(tally.other, 'other')].filter(Boolean).join(', ');
    }

    const reEscape = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    /** NAI는 이름을 엉뚱한 인물로 읽어서, AI가 쓴 글에서 인물 이름을 지운다. */
    function dropNames(text, names) {
        let out = String(text || '');
        for (const n of names) {
            const name = String(n || '').trim();
            if (name.length < 2) continue;
            const pattern = /^[A-Za-z0-9 _-]+$/.test(name)
                ? new RegExp(`(^|[^A-Za-z0-9_])${reEscape(name)}(?=$|[^A-Za-z0-9_])`, 'gi')
                : new RegExp(reEscape(name), 'g');
            out = out.replace(pattern, pattern.flags.includes('i') ? '$1' : '');
        }
        return out.replace(/\s*,\s*(,\s*)+/g, ', ').replace(/^[\s,]+|[\s,]+$/g, '').replace(/ {2,}/g, ' ');
    }

    /** T5 토큰 수 어림값 (쉼표 조각마다 단어 수 × 1.3 + 구분자 1). */
    function tokens(text) {
        let total = 0;
        for (const raw of String(text || '').trim().split(',')) {
            const p = raw.trim();
            if (!p) continue;
            const words = p.split(/[\s_\-()[\]{}:.|]+/).filter(Boolean).length;
            total += Math.max(1, Math.round(words * 1.3)) + 1;
        }
        return total;
    }

    /** 값이 무엇이든 태그 문자열 하나로 (배열·객체는 펼쳐서). */
    function text(v) {
        if (v == null) return '';
        if (Array.isArray(v)) return join(v.map(text));
        if (typeof v === 'object') return join(Object.values(v).map(text));
        return String(v).trim();
    }

    return { split, join, key, unique, kind, isFrame, countAsSubject, subjectOf, countLabel, dropNames, tokens, text };
})();


// ── lib/compose.js ──
// Models · Compose — 스튜디오 상태를 NAI가 받는 두 갈래로 나눈다.
//   베이스(base_caption)   : 그림 전체 — 작가·화풍·퀄리티, 인원수, 구도·배경·조명
//   캐릭터(char_captions)  : 인물 한 명 — 외형·의상·자세·표정
// 칸에 맞지 않는 태그는 보내기 직전에 옮기거나 빼고, 한 일을 notes 로 알려 준다.
const Models = (() => {
    'use strict';
    const make = (id, family, label, maxChars, budget) => Object.freeze({ id, family, label, maxChars, budget, shared: family === 'v4.5', grid: family === 'v4.5' });
    const ALL = Object.freeze({
        'nai-diffusion-5-full': make('nai-diffusion-5-full', 'v5', 'V5 Full', 22, 1471),
        'nai-diffusion-5-curated': make('nai-diffusion-5-curated', 'v5', 'V5 Curated', 22, 703),
        'nai-diffusion-4-5-full': make('nai-diffusion-4-5-full', 'v4.5', 'V4.5 Full', 6, 512),
        'nai-diffusion-4-5-curated': make('nai-diffusion-4-5-curated', 'v4.5', 'V4.5 Curated', 6, 512)
    });
    const DEFAULT = 'nai-diffusion-5-full';
    const get = id => ALL[id] || ALL[DEFAULT];
    const list = () => Object.values(ALL);
    const isV5 = id => get(id).family === 'v5';
    return { ALL, DEFAULT, get, list, isV5 };
})();

const Compose = (() => {
    'use strict';
    const T = Tags;

    /** left/center/right 또는 {x,y} → NAI 좌표. V4.5는 5×5 칸 가운데(0.1, 0.3 …)에 맞춘다. */
    function center(position, index, total, snapToGrid) {
        let x;
        let y = 0.5;
        if (position && typeof position === 'object' && Number.isFinite(+position.x)) {
            x = +position.x;
            if (Number.isFinite(+position.y)) y = +position.y;
        } else {
            const spots = { left: 0.3, center: 0.5, right: 0.7 };
            const named = spots[String(position || '').toLowerCase()];
            x = named != null ? named : total <= 1 ? 0.5 : 0.2 + (0.6 * index) / (total - 1);
        }
        const clamp = v => Math.min(0.9, Math.max(0.1, v));
        x = clamp(x);
        y = clamp(y);
        if (snapToGrid) {
            const snap = v => Math.round((Math.round((v - 0.1) / 0.2) * 0.2 + 0.1) * 10) / 10;
            x = snap(x);
            y = snap(y);
        }
        const r3 = v => Math.round(v * 1000) / 1000;
        return { x: r3(x), y: r3(y) };
    }

    const allNames = chars => (chars || []).flatMap(c => [c.name, ...(c.aliases || [])]).filter(Boolean);

    // 사용자 외형 칸 정리: 작가·퀄리티는 베이스로 보내고, 인원수는 girl/boy 로 바꾼다.
    function sortLook(look) {
        const keep = [];
        const lifted = [];
        for (const t of T.split(look)) {
            const k = T.kind(t);
            if (k === 'style' || k === 'quality') lifted.push(t);
            else if (k === 'count') { const s = T.countAsSubject(t); if (s) keep.push(s); }
            else keep.push(t);
        }
        return { keep, lifted };
    }

    const notFrameOrCount = t => !['style', 'quality', 'count'].includes(T.kind(t));

    /**
     * state = { style:{pos,neg}, scene:{tags,caption,count}, chars:[{id,name,aliases,look,action,caption,uc,position,enabled,source}], neg }
     * → { model, family, base, baseNeg, count, chars:[{id,name,prompt,uc,center,tokens}], budget, notes }
     */
    function build(state, modelId) {
        const m = Models.get(modelId);
        const v5 = m.family === 'v5';
        const st = state || {};
        const style = st.style || {};
        const scene = st.scene || {};
        const notes = [];
        const names = allNames(st.chars);

        const active = (st.chars || []).filter(c => c && c.enabled !== false);
        if (active.length > m.maxChars) {
            notes.push({ level: 'warn', text: `${m.label}는 캐릭터 칸이 최대 ${m.maxChars}개라서 ${active.length - m.maxChars}명은 빠졌어.` });
        }
        const slots = active.slice(0, m.maxChars);

        const liftedStyle = [];
        const subjects = [];
        const chars = [];
        slots.forEach((c, i) => {
            const label = c.name || `인물 ${i + 1}`;
            const { keep, lifted } = sortLook(c.look);
            if (lifted.length) {
                liftedStyle.push(...lifted);
                notes.push({ level: 'info', text: `'${label}' 외형 칸의 작가·화풍 태그 ${lifted.length}개를 베이스로 옮겼어.` });
            }
            const action = T.split(T.dropNames(c.action, names)).filter(notFrameOrCount);
            const sentence = v5 ? T.dropNames(c.caption, names).trim() : '';
            const prompt = T.join(T.unique([...keep, ...action, ...(sentence ? [sentence] : [])]));
            if (!prompt) return;
            subjects.push(T.subjectOf(T.join(keep)));
            chars.push({
                id: c.id || `c${i}`,
                name: label,
                prompt,
                uc: T.join(T.unique(T.split(c.uc))),
                center: center(c.position, i, slots.length, m.grid),
                tokens: T.tokens(prompt)
            });
        });

        // 장면 칸: 작가·퀄리티·인원수는 빼고, 캐릭터 칸이 있으면 머리색 같은 외형도 뺀다(다른 인물에게 번진다).
        let droppedLooks = 0;
        const sceneTags = T.split(T.dropNames(scene.tags, names)).filter(t => {
            if (!notFrameOrCount(t)) return false;
            if (chars.length && T.kind(t) === 'appearance') { droppedLooks += 1; return false; }
            return true;
        });
        if (droppedLooks) notes.push({ level: 'info', text: `장면 칸의 머리색·눈색 같은 외형 태그 ${droppedLooks}개는 캐릭터 칸이 맡으니까 뺐어.` });
        const sceneSentence = v5 ? T.dropNames(scene.caption, names).trim() : '';

        let count = String(scene.count || '').trim();
        if (!count && chars.length) count = chars.length === 1 ? `${T.countLabel(subjects)}, solo` : T.countLabel(subjects);

        const styleTags = T.unique([...T.split(style.pos), ...liftedStyle]);
        const baseTags = T.unique([...styleTags, ...T.split(count), ...sceneTags]);
        const base = T.join([...baseTags, ...(sceneSentence ? [sceneSentence] : [])]);
        const baseNeg = T.join(T.unique([...T.split(style.neg), ...T.split(st.neg)]));

        const baseTokens = T.tokens(base);
        const charTokens = chars.reduce((sum, c) => sum + c.tokens, 0);
        const used = m.shared ? baseTokens + charTokens : baseTokens;
        const budget = {
            shared: m.shared, limit: m.budget, used, base: baseTokens, chars: charTokens, over: used > m.budget,
            parts: {
                style: T.tokens(T.join(styleTags)),
                scene: T.tokens(T.join([count, ...sceneTags, sceneSentence])),
                chars: chars.map(c => ({ name: c.name, tokens: c.tokens }))
            }
        };
        if (budget.over) {
            notes.push({
                level: 'warn',
                text: m.shared
                    ? `${m.label}는 베이스와 캐릭터 칸이 ${m.budget}토큰을 나눠 써. 지금 약 ${used}토큰이라 뒤쪽 태그가 잘릴 수 있어.`
                    : `베이스가 약 ${used}/${m.budget}토큰이라 뒤쪽이 잘릴 수 있어.`
            });
        }
        return { model: m.id, family: m.family, base, baseNeg, count, chars, budget, notes };
    }

    /** 인원수 칸을 비워 두면 들어갈 자동 값 (입력칸 안내 문구용). */
    function autoCount(state, modelId) {
        return build({ ...state, scene: { ...(state?.scene || {}), count: '' } }, modelId).count;
    }

    return { build, center, autoCount, allNames };
})();


// ── lib/plan.js ──
// Plan — 분석 AI가 돌려준 장면 JSON을 스튜디오 상태로 바꾼다.
const Plan = (() => {
    'use strict';
    const T = Tags;

    const norm = s => String(s || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();
    const stripMeta = s => String(s || '').normalize('NFKC')
        .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
        .replace(/(?:씨|님|군|양|선배|후배|형|오빠|누나|언니|대표|팀장|사장|교수|선생|박사|경감|형사|의|이|가|은|는|을|를)$/g, '')
        .trim();
    const tokensOf = s => String(s || '').normalize('NFKC')
        .replace(/[()[\]·•,/|_-]+/g, ' ')
        .split(/\s+/)
        .map(x => norm(stripMeta(x)))
        .filter(x => x.length >= 2);
    const GENERIC_NAMES = new Set(['남자', '남성', '남', '그', '상대', '상대남', '상대남성', '여자', '여성', '여', '그녀', '상대여', '상대여성', '인물', '주인공', '엑스트라', 'man', 'male', 'boy', 'guy', 'he', 'him', 'woman', 'female', 'girl', 'she', 'her', 'person', 'character']);

    function candidateKeys(c) {
        const raw = [c?.name, ...(c?.aliases || [])].filter(Boolean);
        const exact = new Set();
        const parts = new Set();
        for (const r of raw) {
            const k = norm(r);
            if (k) exact.add(k);
            const stripped = norm(stripMeta(r));
            if (stripped) exact.add(stripped);
            for (const tok of tokensOf(r)) parts.add(tok);
        }
        return { exact, parts };
    }

    function matchIn(item, library) {
        if (!library?.length) return null;
        const id = String(item?.id || '').trim();
        if (id) {
            const byId = library.find(c => c.id === id);
            if (byId) return byId;
        }
        const rawName = String(item?.name || '').trim();
        const want = norm(rawName);
        if (!want) return null;
        const wantStripped = norm(stripMeta(rawName));
        const wantTokens = tokensOf(rawName);
        const indexed = library.map(c => ({ c, ...candidateKeys(c) }));

        // 1) 이름·별칭 정확 일치 (공백·괄호·호칭 정리 포함)
        for (const e of indexed) {
            if (e.exact.has(want) || (wantStripped && e.exact.has(wantStripped))) return e.c;
        }
        // 2) 풀네임의 일부(성/이름) 또는 토큰이 유일하게 일치 ("그레이슨 하트" ↔ "그레이슨")
        const tokHits = indexed.filter(e =>
            (wantStripped.length >= 2 && e.parts.has(wantStripped))
            || wantTokens.some(t => e.exact.has(t) || e.parts.has(t))
        );
        if (tokHits.length === 1) return tokHits[0].c;
        // 3) 2글자 이상 부분 문자열이 유일하게 일치 ("그레이슨씨" ↔ "그레이슨")
        if (wantStripped.length >= 2) {
            const subHits = indexed.filter(e => [...e.exact].some(k => k.length >= 2 && (k.includes(wantStripped) || wantStripped.includes(k))));
            if (subHits.length === 1) return subHits[0].c;
        }
        return null;
    }

    function lookup(item, library, allLibrary = []) {
        const hit = matchIn(item, library);
        if (hit) return hit;
        // 이 방에 켠 인물이 딱 1명뿐이고 AI가 '남자/그' 같은 일반 호칭으로 돌려준 경우 (성별 충돌 없을 때만)
        const want = norm(stripMeta(item?.name || ''));
        if (library?.length === 1 && (!want || GENERIC_NAMES.has(want))) {
            const only = library[0];
            const lookSubj = item?.look ? T.subjectOf(item.look) : 'other';
            const onlySubj = T.subjectOf(T.join([only.look, only.outfit]));
            if (lookSubj === 'other' || onlySubj === 'other' || lookSubj === onlySubj) return only;
        }
        // 이 방에 안 켜져 있어도 전체 등록 인물 중 이름·별칭이 일치하면 매칭
        if (allLibrary?.length) return matchIn(item, allLibrary);
        return null;
    }

    const NUDE_TAGS = new Set(['nude', 'naked', 'completely nude', 'uncensored nude']);
    const UPPER_GARMENT_RE = /\b(shirt|t-shirt|tee|polo|sweater|jacket|coat|hoodie|blazer|vest|cardigan|blouse|top|turtleneck|suit|uniform|collar|tie|necktie|scarf|pullover|knit)\b/i;

    /** 장면에서 옷을 바꿨을 때: keep(그대로) · replace(새 옷/탈의) · modify(일부 빼고 더하기) */
    function dress(saved, outfit, actionTags = '') {
        const look = saved.look || '';
        const usual = saved.outfit || '';
        const add = T.text(outfit?.add);
        const mode = String(outfit?.mode || 'keep').toLowerCase();
        if (mode === 'replace' || mode === 'remove' || mode === 'none') {
            return T.join([look, add]);
        }
        if (mode === 'modify') {
            const removes = T.split(outfit?.remove).map(T.key).filter(Boolean);
            const drop = tag => {
                const k = T.key(tag);
                return removes.some(r => k === r || (r.length >= 3 && (k.includes(r) || r.includes(k))));
            };
            return T.join([look, ...T.split(usual).filter(t => !drop(t)), add]);
        }
        // mode === 'keep' 이어도 행동 태그에 알몸/상의탈의가 명시됐으면 기본 의상 충돌을 제거
        const actKeys = T.split(actionTags).map(T.key);
        if (actKeys.some(k => NUDE_TAGS.has(k))) return look;
        if (actKeys.some(k => k === 'shirtless' || k === 'topless')) {
            return T.join([look, ...T.split(usual).filter(t => !UPPER_GARMENT_RE.test(T.key(t)))]);
        }
        return T.join([look, usual]);
    }

    function slot(fields) {
        return { aliases: [], uc: '', position: null, enabled: true, caption: '', action: '', ...fields };
    }

    /** characters: 이 방 등록 인물, allCharacters: 전체 등록 인물(이 방에 없을 때 이름으로 폴백) */
    function toState(plan, characters, style, allCharacters = []) {
        const p = plan && typeof plan === 'object' ? plan : {};
        const library = Array.isArray(characters) ? characters : [];
        const all = Array.isArray(allCharacters) ? allCharacters : [];
        const chars = [];
        const taken = new Set();
        for (const item of Array.isArray(p.characters) ? p.characters : []) {
            const saved = lookup(item, library, all);
            const common = { action: T.text(item?.tags), caption: T.text(item?.caption), position: item?.position || null };
            if (saved) {
                if (taken.has(saved.id)) continue;
                taken.add(saved.id);
                chars.push(slot({ ...common, id: saved.id, source: 'saved', name: saved.name, aliases: saved.aliases || [], look: dress(saved, item?.outfit, common.action), uc: saved.uc || '' }));
                continue;
            }
            const look = T.text(item?.look || item?.appearance);
            if (!look) continue;
            chars.push(slot({ ...common, id: `extra${chars.length}`, source: 'extra', name: String(item?.name || '').trim() || `엑스트라 ${chars.length + 1}`, look }));
        }
        const para = Number.parseInt(p.insertAfterParagraph, 10);
        return {
            title: String(p.title || p.sceneTitle || '').trim().slice(0, 80),
            moment: String(p.moment || '').trim(),
            paragraph: Number.isFinite(para) && para >= 0 ? para : 0,
            style: { pos: style?.pos || '', neg: style?.neg || '' },
            scene: { tags: T.join([T.text(p.scene?.composition), T.text(p.scene?.tags)]), caption: T.text(p.scene?.caption), count: '' },
            chars,
            neg: ''
        };
    }

    /** AI가 채운 칸에서 그 칸에 올 수 없는 태그를 미리 뺀다. 그래야 스튜디오에 보이는 것 = 보내는 것. */
    function clean(state) {
        const names = Compose.allNames(state.chars);
        const tidy = (text, noLooks) => T.join(T.unique(T.split(T.dropNames(text, names)).filter(t => {
            const k = T.kind(t);
            if (k === 'style' || k === 'quality' || k === 'count') return false;
            return !(noLooks && k === 'appearance');
        })));
        const hasPeople = (state.chars || []).length > 0;
        state.scene.tags = tidy(state.scene.tags, hasPeople);
        state.scene.caption = T.dropNames(state.scene.caption, names);
        for (const c of state.chars || []) {
            c.action = tidy(c.action, false);
            c.caption = T.dropNames(c.caption, names);
            if (c.source === 'extra') c.look = T.join(T.split(c.look).filter(t => !T.isFrame(t)));
        }
        return state;
    }

    const CAMERA_POV = '2::pov, portrait, candid shot::';
    const CAMERA_OBSERVER = '4::bust shot, close-up, candid shot::';
    const POV_DROP = new Set(['portrait', 'candid shot', 'pov', 'snapshot', 'portrait, candid shot', 'portrait, candid shot,', 'pov, portrait, candid shot', 'pov, portrait, candid shot,']);
    const OBSERVER_DROP = new Set(['portrait', 'bust shot', 'close-up', 'candid shot', 'snapshot', 'pov', 'pov hands', 'first-person', 'first-person view', 'bust shot, close-up, candid shot', 'portrait, bust shot, candid shot, snapshot', 'portrait, candid shot', 'pov, portrait, candid shot']);
    const POV_ACTION_DROP = new Set(['pov', 'pov hands', 'first-person', 'first-person view']);

    /** 카메라 모드에 맞춰 구도 태그를 보장한다 (pov / observer / free). */
    function applyCamera(state, camera) {
        if (camera === 'free' || !state?.scene) return state;
        if (camera === 'observer') {
            const rest = T.split(state.scene.tags).filter(t => !OBSERVER_DROP.has(T.key(t)));
            state.scene.tags = T.join([CAMERA_OBSERVER, ...rest]);
            for (const c of state.chars || []) {
                c.action = T.join(T.split(c.action).filter(t => !POV_ACTION_DROP.has(T.key(t))));
            }
            return state;
        }
        const rest = T.split(state.scene.tags).filter(t => !POV_DROP.has(T.key(t)));
        state.scene.tags = T.join([CAMERA_POV, ...rest]);
        return state;
    }

    /** 카메라 고정 구도 태그(POV/3인칭)를 제거한다 (자유 모드로 전환 시). */
    function stripCamera(state) {
        if (!state?.scene) return state;
        const drop = new Set([T.key(CAMERA_POV), T.key(CAMERA_OBSERVER)]);
        state.scene.tags = T.join(T.split(state.scene.tags).filter(t => !drop.has(T.key(t))));
        return state;
    }

    /** 코드펜스나 앞뒤 설명이 붙은 응답에서도 JSON을 꺼낸다. */
    function parse(reply) {
        const raw = String(reply || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
        try {
            return JSON.parse(raw);
        } catch (_) {
            const from = raw.indexOf('{');
            const to = raw.lastIndexOf('}');
            if (from < 0 || to <= from) throw new Error('분석 응답에서 JSON을 찾지 못했어.');
            return JSON.parse(raw.slice(from, to + 1));
        }
    }

    return { toState, clean, applyCamera, stripCamera, dress, parse, CAMERA_TAG: CAMERA_POV, CAMERA_OBSERVER };
})();


// ── lib/novelai.js ──
// Nai — NovelAI 이미지 요청 만들기·보내기·응답에서 그림 꺼내기.
// 요청 필드는 NovelAI 웹판이 보내는 것과 같다 (V5 = params_version 4, V4.5 = 3).
const Nai = (() => {
    'use strict';
    const T = Tags;

    // NovelAI 웹판의 UC 프리셋 문구
    const HEAVY = 'lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page';
    const HUMAN = `${HEAVY}, @_@, mismatched pupils, glowing eyes, bad anatomy`;
    const FURRY = '{worst quality}, distracting watermark, unfinished, bad quality, {widescreen}, upscale, {sequence}, {{grandfathered content}}, blurred foreground, chromatic aberration, sketch, everyone, [sketch background], simple, [flat colors], ych (character), outline, multiple scenes, [[horror (theme)]], comic';
    const UC = Object.freeze({
        v5: { 0: HEAVY, 1: 'lowres, bad hands, bad anatomy, artistic error, sepia, white haze, worst quality, very displeasing, jpeg artifacts, 0::ai-generated::', 3: HUMAN, 4: FURRY },
        full: { 0: HEAVY, 1: 'lowres, artistic error, scan artifacts, worst quality, bad quality, jpeg artifacts, multiple views, very displeasing, too many watermarks, negative space, blank page', 3: HUMAN, 4: FURRY },
        curated: {
            0: 'blurry, lowres, upscaled, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, halftone, multiple views, logo, too many watermarks, negative space, blank page',
            1: 'blurry, lowres, upscaled, artistic error, scan artifacts, jpeg artifacts, logo, too many watermarks, negative space, blank page',
            3: 'blurry, lowres, upscaled, artistic error, film grain, scan artifacts, bad anatomy, bad hands, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, halftone, multiple views, logo, too many watermarks, @_@, mismatched pupils, glowing eyes, negative space, blank page'
        }
    });
    const UC_NAMES = Object.freeze({ 0: 'Heavy', 1: 'Light', 3: 'Human Focus', 4: 'Furry Focus', 2: 'None' });
    const NONE = 2;
    const V5_UC_ID = { 0: 'heavy', 1: 'light', 2: 'none', 3: 'human', 4: 'furry' };
    const V5_UC_HINT = { 0: 2, 1: 1, 2: 0, 3: 3, 4: 4 };
    const V5_QUALITY = Object.freeze({ none: '', light: 'very aesthetic, amazing quality, no text', standard: 'very aesthetic, masterpiece, no text' });

    const SIZES = Object.freeze({
        portrait: { w: 832, h: 1216, label: '세로' },
        landscape: { w: 1216, h: 832, label: '가로' },
        square: { w: 1024, h: 1024, label: '정사각' }
    });

    const GEN_DEFAULTS = Object.freeze({
        size: 'portrait', steps: 28, scaleV5: 5, scaleV45: 6, rescaleV5: 0, rescaleV45: 0,
        sampler: 'k_euler_ancestral', noise: 'karras', seed: '', ucPreset: 0,
        qualityV45: true, qualityV5: 'standard', useCoords: false
    });

    function ucTable(modelId) {
        const m = Models.get(modelId);
        if (m.family === 'v5') return UC.v5;
        return m.id.includes('curated') ? UC.curated : UC.full;
    }

    /** 모델에 없는 프리셋 번호면 Heavy(0)로. */
    function ucPick(modelId, preset) {
        const n = Number(preset);
        if (n === NONE) return NONE;
        return ucTable(modelId)[n] ? n : 0;
    }

    function negative(neg, modelId, preset) {
        const p = ucPick(modelId, preset);
        const fromPreset = p === NONE ? '' : ucTable(modelId)[p] || '';
        return T.join(T.unique([...T.split(fromPreset), ...T.split(neg)]));
    }

    const randomSeed = () => Math.floor(Math.random() * 4294967295);

    /** assembled = Compose.build() 결과 */
    function payload(assembled, gen, seed) {
        const g = { ...GEN_DEFAULTS, ...(gen || {}) };
        const m = Models.get(assembled.model);
        const { w, h } = SIZES[g.size] || SIZES.portrait;
        const chars = assembled.chars || [];
        const coords = Boolean(g.useCoords) && chars.length > 1;
        const neg = negative(assembled.baseNeg, m.id, g.ucPreset);
        const uc = ucPick(m.id, g.ucPreset);
        const captions = pick => chars.map(c => ({ char_caption: pick(c), centers: [c.center] }));
        const common = {
            width: w, height: h, sampler: g.sampler, steps: Number(g.steps), seed, n_samples: 1, noise_schedule: g.noise,
            dynamic_thresholding: false, controlnet_strength: 1, legacy: false, legacy_v3_extend: false,
            deliberate_euler_ancestral_bug: false, prefer_brownian: true, negative_prompt: neg
        };

        if (m.family === 'v5') {
            const quality = V5_QUALITY[g.qualityV5] ?? V5_QUALITY.standard;
            const base = T.join([assembled.base, quality]);
            return {
                input: base, model: m.id, action: 'generate', use_new_shared_trial: true,
                parameters: {
                    ...common,
                    params_version: 4,
                    scale: Number(g.scaleV5),
                    cfg_rescale: Number(g.rescaleV5),
                    ucPresetId: V5_UC_ID[uc] || 'heavy',
                    qualityPresetId: 'none',
                    autoSmea: false,
                    add_original_image: true,
                    use_coords: coords,
                    legacy_uc: false,
                    normalize_reference_strength_multiple: true,
                    inpaintImg2ImgStrength: 1,
                    characterPrompts: [],
                    straight_alpha: true,
                    tag_hint_qt: quality ? 1 : 0,
                    tag_hint_uc_preset: V5_UC_HINT[uc] ?? 2,
                    v4_prompt: { caption: { base_caption: base, char_captions: captions(c => c.prompt) }, use_coords: coords, use_order: true },
                    v4_negative_prompt: { caption: { base_caption: neg, char_captions: captions(c => c.uc || '') }, legacy_uc: false },
                    image_format: 'png',
                    stream: 'msgpack'
                }
            };
        }

        const flags = { use_coords: coords, use_order: true, legacy_uc: false };
        return {
            input: assembled.base, model: m.id, action: 'generate',
            parameters: {
                ...common,
                params_version: 3,
                scale: Number(g.scaleV45),
                cfg_rescale: Number(g.rescaleV45),
                uc: neg,
                ucPreset: uc,
                qualityToggle: g.qualityV45 !== false,
                sm: false,
                sm_dyn: false,
                add_original_image: false,
                uncond_scale: 1,
                reference_information_extracted_multiple: [],
                reference_strength_multiple: [],
                v4_prompt: { caption: { base_caption: assembled.base, char_captions: captions(c => c.prompt) }, ...flags },
                v4_negative_prompt: { caption: { base_caption: neg, char_captions: captions(c => c.uc || '') }, ...flags }
            }
        };
    }

    // ── 응답에서 그림 꺼내기 ───────────────────────────────
    const starts = (b, sig, at = 0) => sig.every((v, i) => v == null || b[at + i] === v);
    const SIG = { png: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A], jpeg: [0xFF, 0xD8, 0xFF], zip: [0x50, 0x4B, 0x03, 0x04] };

    function sniff(b) {
        if (!b || !b.length) return 'empty';
        if (starts(b, SIG.zip)) return 'zip';
        if (starts(b, SIG.png.slice(0, 4))) return 'png';
        if (starts(b, SIG.jpeg)) return 'jpeg';
        if (starts(b, [0x52, 0x49, 0x46, 0x46, null, null, null, null, 0x57, 0x45])) return 'webp';
        const head = new TextDecoder().decode(b.subarray(0, 200)).trim();
        return /^[{[<]/.test(head) ? 'text' : 'unknown';
    }

    function indexOf(b, sig, from) {
        for (let i = from; i <= b.length - sig.length; i += 1) if (starts(b, sig, i)) return i;
        return -1;
    }

    // V5 스트림에는 중간 미리보기(JPEG)들 뒤에 최종 PNG가 있다. 끝까지 온전한 마지막 PNG를 고른다.
    function lastPng(b) {
        let found = null;
        for (let at = indexOf(b, SIG.png, 0); at >= 0; at = indexOf(b, SIG.png, at + 1)) {
            let o = at + 8;
            while (o + 12 <= b.length) {
                const len = ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3];
                if (len > b.length - o - 12) break;
                const isEnd = starts(b, [0x49, 0x45, 0x4E, 0x44], o + 4);
                o += 12 + len;
                if (isEnd) { found = b.slice(at, o); break; }
            }
        }
        return found;
    }

    function firstJpeg(b) {
        const at = indexOf(b, SIG.jpeg, 0);
        if (at < 0) return null;
        for (let end = b.length - 2; end > at; end -= 1) if (b[end] === 0xFF && b[end + 1] === 0xD9) return b.slice(at, end + 2);
        return null;
    }

    function serverText(b) {
        try {
            const t = new TextDecoder().decode(b.subarray(0, 4000)).trim();
            try {
                const j = JSON.parse(t);
                return j.message || j.error?.message || j.error || t;
            } catch (_) {
                return t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            }
        } catch (_) {
            return '';
        }
    }

    const MIME = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' };
    const mimeOfName = n => (/\.webp$/i.test(n) ? MIME.webp : /\.jpe?g$/i.test(n) ? MIME.jpeg : MIME.png);

    function image(arrayBuffer) {
        const b = new Uint8Array(arrayBuffer);
        const type = sniff(b);
        if (MIME[type]) return new Blob([b], { type: MIME[type] });
        if (type === 'zip') {
            const unzip = (typeof fflate !== 'undefined' ? fflate : window.fflate).unzipSync;
            const files = unzip(b);
            const hit = Object.keys(files).find(n => /\.(png|jpe?g|webp)$/i.test(n));
            if (!hit) throw new Error(serverText(Object.values(files)[0] || new Uint8Array()) || 'NAI 응답 압축 안에 이미지가 없어.');
            return new Blob([files[hit]], { type: mimeOfName(hit) });
        }
        if (type === 'unknown') {
            const png = lastPng(b);
            if (png) return new Blob([png], { type: MIME.png });
            const jpg = firstJpeg(b);
            if (jpg) return new Blob([jpg], { type: MIME.jpeg });
        }
        throw new Error(serverText(b) || 'NAI 응답에서 이미지를 찾지 못했어.');
    }

    // 서버가 400으로 거절할 값은 보내기 전에 잡는다
    function check(body) {
        const p = body.parameters;
        const bad = [];
        if (!Number.isInteger(p.steps) || p.steps < 1 || p.steps > 50) bad.push(`스텝 ${p.steps} (1~50)`);
        if (!Number.isFinite(p.scale) || p.scale < 0 || p.scale > 10) bad.push(`Guidance ${p.scale} (0~10)`);
        if (!Number.isFinite(p.cfg_rescale) || p.cfg_rescale < 0 || p.cfg_rescale > 1) bad.push(`Rescale ${p.cfg_rescale} (0~1)`);
        if (p.width % 64 || p.height % 64) bad.push(`크기 ${p.width}×${p.height}`);
        if (!String(body.input || '').trim()) bad.push('베이스 프롬프트가 비어 있음');
        if (bad.length) throw Object.assign(new Error(`생성 옵션 값이 잘못됐어: ${bad.join(', ')}. 설정 → 생성 옵션에서 고쳐줘.`), { pane: 'gen' });
    }

    function summary(body, assembled) {
        const p = body.parameters;
        const cap = p.v4_prompt.caption;
        return [
            `model: ${body.model} (params_version ${p.params_version})`,
            `size: ${p.width}x${p.height} · steps ${p.steps} · scale ${p.scale} · rescale ${p.cfg_rescale} · ${p.sampler}/${p.noise_schedule}`,
            `uc preset: ${p.ucPresetId ?? p.ucPreset} · coords: ${p.v4_prompt.use_coords} · characters: ${cap.char_captions.length}`,
            `tokens(추정): base ${assembled.budget.base} · chars ${assembled.budget.chars} / ${assembled.budget.limit}`,
            '',
            `[base_caption] ${cap.base_caption}`,
            ...cap.char_captions.map((c, i) => `[char ${i}] (${c.centers[0].x},${c.centers[0].y}) ${c.char_caption}`),
            `[negative] ${p.negative_prompt}`
        ].join('\n');
    }

    async function draw({ assembled, gen, apiKey, seed, signal }) {
        if (!apiKey) throw Object.assign(new Error('NovelAI 키가 없어. 설정 → 연결에서 넣어줘.'), { code: 'NO_KEY', pane: 'api' });
        const useSeed = seed === '' || seed == null || !Number.isFinite(Number(seed)) ? randomSeed() : Number(seed);
        const body = payload(assembled, gen, useSeed);
        check(body);
        const v5 = assembled.family === 'v5';
        let data = body;
        if (v5) {
            data = new FormData();
            data.append('request', new Blob([JSON.stringify(body)], { type: 'application/json' }), 'blob');
        }
        const headers = { Authorization: `Bearer ${apiKey}` };
        if (!v5) headers['Content-Type'] = 'application/json';
        const buffer = await Http.send({
            method: 'POST',
            url: 'https://image.novelai.net/ai/generate-image',
            headers, data, raw: v5, responseType: 'arraybuffer', timeout: 180000, signal,
            onFail: err => { err.diag = summary(body, assembled); }
        });
        return { blob: image(buffer), seed: useSeed, payload: body };
    }

    return { SIZES, GEN_DEFAULTS, UC_NAMES, V5_QUALITY, ucTable, ucPick, negative, payload, image, draw, randomSeed };
})();


// ── lib/chars.js ──
// Chars — 캐릭터 복사·붙여넣기·일괄 가져오기 (텍스트 · JSON · NAI 오토세이버 대기열).
const Chars = (() => {
    'use strict';
    const T = Tags;

    const clean = c => ({
        name: String(c?.name || '').trim(),
        aliases: (Array.isArray(c?.aliases) ? c.aliases : String(c?.aliases || '').split(','))
            .map(a => String(a || '').trim()).filter(Boolean),
        look: String(c?.look || '').trim(),
        outfit: String(c?.outfit || '').trim(),
        uc: String(c?.uc || '').trim()
    });

    /** 캐릭터 1명 또는 여러 명을 사람이 읽고 고치기도 쉬운 텍스트로 포맷 (그대로 다시 붙여넣기 가능). */
    function format(list) {
        const arr = (Array.isArray(list) ? list : [list]).map(clean).filter(c => c.name || c.look || c.outfit);
        return arr.map(c => {
            const lines = [];
            if (c.name) lines.push(`이름: ${c.name}`);
            if (c.aliases.length) lines.push(`별칭: ${c.aliases.join(', ')}`);
            if (c.look) lines.push(`외형: ${c.look}`);
            if (c.outfit) lines.push(`의상: ${c.outfit}`);
            if (c.uc) lines.push(`UC: ${c.uc}`);
            return lines.join('\n');
        }).join('\n\n');
    }

    /** NAI 오토세이버 대기열 JSON → 캐릭터별 공통 외형·UC 추출 */
    function fromNaiQueue(obj) {
        const items = Array.isArray(obj?.queue?.items) ? obj.queue.items : Array.isArray(obj?.items) ? obj.items : [];
        if (!items.length) return { chars: [], style: null };
        const groups = new Map();
        for (const it of items) {
            const rawName = String(it?.axes?.char || it?.folderName || String(it?.title || '').split('_')[0] || '').trim();
            const prompt = String(it?.characterPrompt || it?.prompt || '').trim();
            if (!rawName || !prompt) continue;
            if (!groups.has(rawName)) groups.set(rawName, []);
            groups.get(rawName).push({ prompt, uc: String(it?.negativePrompt || '').trim() });
        }
        const chars = [];
        for (const [name, list] of groups) {
            const tagLists = list.map(x => T.split(x.prompt).filter(t => !T.isFrame(t) && T.key(t) !== 'solo'));
            let picked;
            if (tagLists.length >= 2) {
                // 같은 캐릭터의 여러 장면에서 공통(과반 이상)으로 나오는 태그만 외형으로 추출
                const counts = new Map();
                const firstForm = new Map();
                for (const tags of tagLists) {
                    const seen = new Set();
                    for (const t of tags) {
                        const k = T.key(t);
                        if (!k || seen.has(k)) continue;
                        seen.add(k);
                        counts.set(k, (counts.get(k) || 0) + 1);
                        if (!firstForm.has(k)) firstForm.set(k, t);
                    }
                }
                const need = Math.ceil(tagLists.length * 0.6);
                picked = [];
                for (const [k, n] of counts) if (n >= need) picked.push(firstForm.get(k));
                if (!picked.length) picked = tagLists[0];
            } else {
                picked = tagLists[0];
            }
            const uc = list.find(x => x.uc)?.uc || '';
            chars.push(clean({ name, look: T.join(picked), uc }));
        }
        const first = items.find(x => x?.basePrompt || x?.baseNegativePrompt);
        const style = first ? { pos: String(first.basePrompt || '').trim(), neg: String(first.baseNegativePrompt || '').trim() } : null;
        return { chars, style };
    }

    /** JSON 객체에서 캐릭터 목록 추출 (크랙 페인터 백업·배열·단일 객체·NAI 오토세이버 지원). */
    function fromJson(data) {
        if (!data || typeof data !== 'object') return { chars: [], style: null };
        if (data.app === 'NAI-Auto-Saver' || Array.isArray(data.queue?.items)) return fromNaiQueue(data);
        if (Array.isArray(data)) {
            return { chars: data.map(x => clean(x)).filter(c => c.name || c.look || c.outfit), style: null };
        }
        if (Array.isArray(data.characters)) {
            return { chars: data.characters.map(clean).filter(c => c.name || c.look || c.outfit), style: null };
        }
        if (Array.isArray(data.settings?.characters)) {
            return {
                chars: data.settings.characters.map(clean).filter(c => c.name || c.look || c.outfit),
                style: data.settings.style || null
            };
        }
        if (Array.isArray(data.works)) {
            const chars = [];
            for (const w of data.works) for (const c of (w?.chars || [])) chars.push(clean(c));
            return { chars: chars.filter(c => c.name || c.look || c.outfit), style: null };
        }
        if ('name' in data || 'look' in data || 'outfit' in data || 'characterPrompt' in data) {
            const c = clean({ ...data, look: data.look ?? data.characterPrompt ?? '', uc: data.uc ?? data.negativePrompt ?? '' });
            return { chars: c.name || c.look || c.outfit ? [c] : [], style: null };
        }
        return { chars: [], style: null };
    }

    const FIELD_RE = /^(이름|name|별칭|aliases?|외형|look|prompt|의상|복장|outfit|uc|네거티브|negative)\s*[:：]\s*(.*)$/i;
    const FIELD_MAP = {
        이름: 'name', name: 'name',
        별칭: 'aliases', alias: 'aliases', aliases: 'aliases',
        외형: 'look', look: 'look', prompt: 'look',
        의상: 'outfit', 복장: 'outfit', outfit: 'outfit',
        uc: 'uc', 네거티브: 'uc', negative: 'uc'
    };

    /**
     * 텍스트 또는 JSON 문자열을 캐릭터 배열로 파싱.
     * 지원 형식:
     * 1) JSON (단일/배열/크랙 페인터 백업/NAI 오토세이버 대기열)
     * 2) 블록 형식 (이름:/별칭:/외형:/의상:/UC:, 빈 줄로 여러 명 구분)
     * 3) 한 줄 형식 (`민지: 1girl, black hair, ...` 또는 `민지 | 1girl, black hair`)
     * 4) 태그 덩어리만 붙여넣기 (`1boy, white hair, green eyes, ...`)
     */
    function parse(raw) {
        const text = String(raw || '').trim();
        if (!text) return { chars: [], style: null };

        // 1) JSON 시도
        if (text.startsWith('{') || text.startsWith('[')) {
            try {
                const res = fromJson(JSON.parse(text));
                if (res.chars.length) return res;
            } catch (_) { /* 일반 텍스트로 계속 */ }
        }

        const lines = text.split(/\r?\n/);
        // 2) 라벨 블록 형식 (`이름: ...`, `외형: ...`)
        if (lines.some(l => FIELD_RE.test(l.trim()))) {
            const chars = [];
            let cur = null;
            let lastKey = '';
            const flush = () => {
                if (cur && (cur.name || cur.look || cur.outfit || cur.uc)) chars.push(clean(cur));
                cur = null;
                lastKey = '';
            };
            for (const line of lines) {
                const t = line.trim();
                if (!t) { flush(); continue; }
                const m = t.match(FIELD_RE);
                if (m) {
                    const key = FIELD_MAP[m[1].toLowerCase()];
                    if (key === 'name' && cur && (cur.name || cur.look || cur.outfit)) flush();
                    if (!cur) cur = { name: '', aliases: '', look: '', outfit: '', uc: '' };
                    cur[key] = cur[key] ? `${cur[key]}, ${m[2].trim()}` : m[2].trim();
                    lastKey = key;
                } else if (cur && lastKey) {
                    cur[lastKey] = cur[lastKey] ? `${cur[lastKey]}\n${t}` : t;
                }
            }
            flush();
            if (chars.length) return { chars, style: null };
        }

        // 3) 한 줄씩 `이름: 태그` 또는 `이름 | 태그` (단, `2::...::` 나 `artist:` 같은 NAI 문법과 구분)
        const lineChars = [];
        for (const line of lines) {
            const t = line.trim();
            if (!t) continue;
            const pipe = t.match(/^([^|]{1,30})\s*\|\s*(.+)$/);
            if (pipe) {
                const parts = t.split('|').map(s => s.trim());
                lineChars.push(clean({ name: parts[0], look: parts[1] || '', outfit: parts[2] || '', uc: parts[3] || '' }));
                continue;
            }
            const colon = t.match(/^([가-힣A-Za-z0-9 _()-]{1,24})\s*[:：]\s*(.+)$/);
            if (colon && !/^artist$/i.test(colon[1].trim()) && !/^-?\d+(?:\.\d+)?$/.test(colon[1].trim()) && !t.startsWith(`${colon[1]}::`)) {
                lineChars.push(clean({ name: colon[1], look: colon[2] }));
            }
        }
        if (lineChars.length && lineChars.length === lines.filter(l => l.trim()).length) {
            return { chars: lineChars, style: null };
        }

        // 4) 순수 태그 덩어리 → 외형으로 1명 생성
        return { chars: [clean({ name: '', look: text })], style: null };
    }

    return { clean, format, parse, fromJson, fromNaiQueue };
})();


// ── net/http.js ──
// Http — GM_xmlhttpRequest를 Promise로. 실패하면 사람 말로 된 오류를 만든다.
const Http = (() => {
    'use strict';

    const SERVICES = [[/novelai\.net/, 'NovelAI'], [/googleapis\.com/, 'Gemini'], [/anthropic\.com/, 'Claude'], [/deepseek\.com/, 'DeepSeek']];
    const serviceOf = url => (SERVICES.find(([re]) => re.test(String(url || ''))) || [null, '서버'])[1];

    const STATUS_WORDS = {
        400: '요청 형식 오류', 401: '키가 틀렸거나 만료됐어', 402: 'Anlas(결제 잔액)가 부족해', 403: '권한이 없어',
        404: '주소나 모델을 찾지 못했어', 409: '이미 다른 생성이 진행 중이야', 429: '요청이 너무 잦아 · 잠깐 뒤에 다시',
        500: '서버 오류', 503: '서버가 바빠'
    };

    function detailOf(text) {
        try {
            const j = JSON.parse(text);
            return j?.error?.message || j?.message || (typeof j?.error === 'string' ? j.error : '') || '';
        } catch (_) {
            return String(text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
        }
    }

    // 서비스마다 흔한 실패는 원인과 고칠 곳(pane)을 같이 알려 준다.
    function known(service, status, detail) {
        if (service === 'Gemini' && (status === 403 || /API key not valid|API_KEY_INVALID|api key/i.test(detail))) {
            return { text: 'Gemini 키가 올바르지 않아. NovelAI 토큰(pst-…)이 아니라 Google AI Studio에서 받은 AIza… 키를 넣어야 해.', pane: 'api' };
        }
        if (service === 'Claude' && status === 401) return { text: 'Claude 키가 올바르지 않아. Anthropic 콘솔에서 받은 sk-ant-… 키를 넣어줘.', pane: 'api' };
        if (service === 'Claude' && status === 400 && /credit balance/i.test(detail)) return { text: 'Claude API 크레딧 잔액이 부족해. Anthropic 콘솔에서 크레딧을 충전해줘.' };
        if (service === 'DeepSeek' && status === 401) return { text: 'DeepSeek 키가 올바르지 않아.', pane: 'api' };
        if (service === 'NovelAI') {
            if (status === 401) return { text: 'NovelAI 토큰이 틀렸거나 만료됐어. NovelAI 설정에서 새 토큰을 받아 넣어줘.', pane: 'api' };
            if (status === 402) return { text: 'NovelAI 구독이 없거나 Anlas가 부족해.' };
            if (status === 400) return { text: `NovelAI가 요청 내용을 거부했어. 토큰 문제는 아니야(토큰이 틀리면 401이 떠).${detail ? ` 서버 메시지: ${detail}` : ''}` };
        }
        return null;
    }

    function cancelled() {
        return Object.assign(new Error('취소했어.'), { name: 'AbortError' });
    }

    function bodyText(res) {
        if (typeof res.responseText === 'string' && res.responseText) return res.responseText;
        if (res.response instanceof ArrayBuffer) {
            try { return new TextDecoder().decode(new Uint8Array(res.response).subarray(0, 4000)); } catch (_) { return ''; }
        }
        return String(res.response || '');
    }

    function failure(url, res) {
        const text = bodyText(res);
        const service = serviceOf(url);
        const detail = detailOf(text);
        const hit = known(service, res.status, detail);
        const message = hit ? hit.text : `${service}: ${STATUS_WORDS[res.status] || '요청 실패'} (HTTP ${res.status})${detail ? ` · ${detail}` : ''}`;
        const err = Object.assign(new Error(message), { status: res.status, service, body: text });
        if (hit?.pane) err.pane = hit.pane;
        return err;
    }

    /** raw: data를 그대로 보냄(FormData 등). 아니면 JSON으로. responseType 'arraybuffer' 면 버퍼, 아니면 JSON을 돌려준다. */
    function send({ method = 'GET', url, headers = {}, data, raw = false, responseType = 'text', timeout = 120000, signal, onFail }) {
        return new Promise((resolve, reject) => {
            if (signal?.aborted) { reject(cancelled()); return; }
            let settled = false;
            let handle = null;
            const settle = (fn, value) => {
                if (settled) return;
                settled = true;
                signal?.removeEventListener?.('abort', stop);
                fn(value);
            };
            const stop = () => {
                try { handle?.abort?.(); } catch (_) { /* 이미 끝남 */ }
                settle(reject, cancelled());
            };
            signal?.addEventListener?.('abort', stop, { once: true });
            handle = GM_xmlhttpRequest({
                method, url, headers, timeout, responseType,
                data: data == null ? undefined : raw ? data : JSON.stringify(data),
                onload: res => {
                    if (res.status < 200 || res.status >= 300) {
                        const err = failure(url, res);
                        try { onFail?.(err); } catch (_) { /* 진단 정보는 없어도 됨 */ }
                        settle(reject, err);
                        return;
                    }
                    if (responseType === 'arraybuffer') { settle(resolve, res.response); return; }
                    try { settle(resolve, JSON.parse(res.responseText)); } catch (_) { settle(reject, new Error('응답을 JSON으로 읽지 못했어.')); }
                },
                onerror: () => settle(reject, new Error('네트워크 오류 · 연결이나 확장 프로그램의 도메인 허용을 확인해줘.')),
                ontimeout: () => settle(reject, new Error('응답 시간이 초과됐어.')),
                onabort: () => settle(reject, cancelled())
            });
        });
    }

    return { send, cancelled };
})();


// ── net/analyst.js ──
// Analyst — 채팅 답변을 읽고 그릴 장면을 JSON으로 받아 온다 (Gemini / Claude / DeepSeek).
// AI 몫은 장면과 인물별 행동뿐이다. 작가·화풍·퀄리티는 사용자가 정하고, 섞여 와도 Compose가 걸러 낸다.
const Analyst = (() => {
    'use strict';

    const GEMINI_MODELS = Object.freeze([
        ['gemini-3.8-flash', 'Gemini 3.8 Flash'],
        ['gemini-3.7-flash', 'Gemini 3.7 Flash'],
        ['gemini-3.6-flash', 'Gemini 3.6 Flash'],
        ['gemini-3.5-flash', 'Gemini 3.5 Flash'],
        ['gemini-3.5-flash-lite', 'Gemini 3.5 Flash-Lite'],
        ['gemini-3.1-flash-lite', 'Gemini 3.1 Flash-Lite'],
        ['gemini-3.1-pro-preview', 'Gemini 3.1 Pro (Preview)'],
        ['gemini-3-flash-preview', 'Gemini 3 Flash (Preview)']
    ]);
    const CLAUDE_MODELS = Object.freeze([
        ['claude-sonnet-5-5', 'Claude Sonnet 5.5'],
        ['claude-haiku-5-5', 'Claude Haiku 5.5'],
        ['claude-opus-5-5', 'Claude Opus 5.5'],
        ['claude-sonnet-4-6', 'Claude Sonnet 4.6'],
        ['claude-haiku-4-5', 'Claude Haiku 4.5'],
        ['claude-opus-4-6', 'Claude Opus 4.6']
    ]);
    const DEEPSEEK_MODELS = Object.freeze([
        ['deepseek-v4-flash', 'DeepSeek V4 Flash'],
        ['deepseek-v4-pro', 'DeepSeek V4 Pro']
    ]);

    // ── 지시문 ──────────────────────────────────────────
    function system(family) {
        const v5 = family === 'v5';
        const sceneCaption = v5 ? '영어 현재형 짧은 문장 1~3개. 인물·사물의 공간 배치, 빛이 오는 방향, 앞뒤 거리감, 시선이 흐르는 방향' : '빈 문자열';
        const charCaption = v5 ? '이 인물에게만 해당하는 영어 문장 0~2개 (향한 방향, 거리, 태그로 못 쓰는 복합 동작)' : '빈 문자열';
        return `역할: 롤플레이 채팅 답변 하나를 NovelAI 삽화 한 장으로 바꾸는 연출 담당.
할 일: 대상 답변에서 멈춘 그림 한 장으로 담을 수 있는 딱 한 순간을 골라, 아래 모양의 JSON 하나만 돌려준다. JSON 밖에 아무것도 쓰지 않는다(설명, 코드펜스 없음).

{
  "insertAfterParagraph": 0,
  "title": "장면 제목, 한국어 15자 이내",
  "moment": "고른 순간을 한국어 한 문장으로",
  "scene": {
    "composition": "카메라 거리와 각도 Danbooru 태그 (예: cowboy shot, from side)",
    "tags": "장소, 배경, 시간대, 날씨, 조명, 꼭 필요한 소품 Danbooru 태그",
    "caption": "${sceneCaption}"
  },
  "characters": [
    {
      "id": "등록 인물이면 그 id, 아니면 빈 문자열",
      "name": "등록 인물은 등록 이름 그대로, 아니면 짧은 한국어 호칭",
      "look": "등록 안 된 인물만 채운다: 1girl/1boy 같은 성별 하나 + 외형 + 옷 태그. 등록 인물은 빈 문자열",
      "tags": "이 인물의 자세, 표정, 시선, 동작 Danbooru 태그",
      "caption": "${charCaption}",
      "position": "left | center | right",
      "outfit": { "mode": "keep | replace | modify", "add": "", "remove": "" }
    }
  ]
}

규칙 1 · 칸마다 맡은 것이 따로 있다
- 작가, 화풍, 퀄리티, 연도 태그(artist:…, masterpiece, very aesthetic, year 2024, …style 같은 것)는 어디에도 쓰지 않는다. 사용자가 따로 정해 둔다.
- 인원수 태그(1girl, 2boys, solo …)는 scene 과 tags 에 쓰지 않는다. 프로그램이 직접 센다. 예외는 미등록 인물 look 의 성별 태그 하나.
- 등록 인물의 머리색, 눈색, 체형은 다시 쓰지 않는다. 이미 저장돼 있다.
- 대명사('그', '그녀')나 호칭·직함('팀장', '대표' 등)으로만 나와도 앞 대화와 문맥상 [등록 인물] 중 한 명이면 절대 미등록 엑스트라로 만들지 말고, 반드시 해당 등록 인물의 id와 등록 이름을 그대로 쓴다. 성/이름 일부만 나오거나 영어/한국어 표기가 달라도 같은 인물이면 그 id를 쓴다.
- 기본 의상 변경 (중요): 대화·상황·배경상 지금 입고 있는 옷이 [등록 인물]의 '기본 의상'과 다르면(잠옷, 운동복, 사복, 정장, 셔츠, 가운, 수영복, 젖은 옷, 상의 탈의, 알몸, 겉옷 벗음 등) 반드시 outfit 으로 반영한다.
  · 다른 옷으로 갈아입었거나 알몸/탈의면 mode: "replace", add: "현재 입은 옷 태그 (예: white dress shirt, loosened necktie 또는 nude, shirtless)".
  · 기본 의상에서 일부만 벗거나(재킷·스웨터 등) 바꾸면 mode: "modify", remove: "벗은 기본 의상 태그", add: "추가/변형 태그".
  · 옷 언급이 없고 평소 기본 의상 그대로일 때만 mode: "keep". 바뀐 옷 태그는 tags가 아니라 outfit.add에 넣는다.
- 이름과 고유명사는 tags 에도 caption 에도 넣지 않는다. caption 에서 인물을 가리킬 때는 "the man on the right" 처럼 화면 속 위치로 부른다.

규칙 2 · 원문에 있는 것만 (단, 사용자 수정 요청이 최우선)
- 대상 답변과 앞 대화에 나온 것만 그린다. 원문에 없는 스킨십, 표정, 소품, 노출을 지어내지 않는다.
- 단, [사용자 수정 요청]이 있으면 원문보다 사용자 요청이 최우선이다. 원문에 없는 표정·눈물·포즈·배경·조명·의상이라도 사용자가 요청했으면 반드시 확실한 태그로 반영한다.
- 다른 시점에 일어난 동작들을 한 화면에 합치지 않는다. 대사 속의 상상이나 계획은 그리지 않는다.
- characters 에는 그 순간 화면에 실제로 보이는 인물만 넣는다. 1인칭 화자 본인은 넣지 않는다.
- insertAfterParagraph 는 고른 순간이 끝나는 문단의 번호다.

규칙 3 · 태그 쓰는 법
- 쉼표로 구분한 영어 Danbooru 태그. 널리 쓰이고 결과가 안정적인 태그로 짧게.
- 뜻이 같은 분위기 형용사를 여러 개 겹쳐 쓰지 않는다.
${v5
        ? '- V5 는 문장을 잘 알아듣는다. 태그로는 빠지기 쉬운 관계, 배치, 빛의 방향은 caption 에 영어 문장으로 쓴다. 감정을 선언하거나 줄거리를 요약하는 문장은 쓰지 않는다.'
        : '- V4.5 는 문장보다 태그가 안정적이다. caption 은 전부 빈 문자열로 둔다.'}`;
    }

    function castRule(people, focus) {
        const n = Number(people);
        if (!n) return '';
        const who = focus ? ` 한 명만 그릴 때는 '${focus.name}'(id=${focus.id})를 그린다.` : '';
        if (n === 1) return `[인원 · 가장 먼저 지킬 것] characters 에는 딱 1명만 넣는다. 장면의 중심 인물 한 명을 혼자(solo) 있는 구도로 그리고, 다른 인물은 화면 밖에 둔다. 손이나 뒷모습 같은 일부도 넣지 않는다.${who}`;
        return `[인원 · 가장 먼저 지킬 것] characters 는 ${n}명까지. 중요한 인물부터 순서대로 넣는다.${who}`;
    }

    // 카메라 모드: observer(3인칭·유저 미참여) / pov(1인칭 스냅) / free(자유)
    function cameraRule(camera) {
        if (camera === 'free') return '';
        if (camera === 'observer') {
            return `[카메라 · 3인칭 (유저 미참여)]
- 유저(1인칭 화자)는 화면에 전혀 참여하지 않는다. 제3자 관찰자 카메라가 캐릭터의 자연스러운 순간만 포착한 일러스트다.
- scene.composition 맨 앞에 반드시 4::bust shot, close-up, candid shot:: 를 그대로 넣는다.
- pov, pov hands, first-person, 유저의 손·팔·몸, 1인칭 시점 개입은 절대 넣지 않는다. 유저와 스킨십·대화하는 장면이라도 유저 몸을 그리지 말고 캐릭터의 표정·자세·분위기 중심으로 잡는다.
- three quarter view, eye level, spontaneous moment, cinematic atmosphere 같은 자연스러운 인물 컷 구도를 활용한다.
- looking at viewer 는 인물이 정면을 바라보는 표정이 핵심일 때만 쓰고, 아니면 시선을 자연스럽게 둔다.`;
        }
        return `[카메라 · POV 스냅]
- 이 그림은 유저(1인칭 화자)의 눈높이에서 찍힌 스냅사진 한 장이다. scene.composition 맨 앞에 반드시 2::pov, portrait, candid shot:: 를 그대로 넣는다 (snapshot 은 넣지 않는다).
- 인물은 카메라를 의식하지 않는 자연스러운 순간으로 잡는다. 포즈를 잡거나 정면으로 서 있는 증명사진, 전신 컷은 피한다.
- looking at viewer 는 원문에서 인물이 유저를 보고 있을 때만 쓴다. 아니면 하던 동작과 시선을 그대로 둔다.
- 거리와 각도는 유저가 실제로 있는 자리를 기준으로 정한다 (마주 앉음 → 정면 가까이, 옆에 누움 → from side 가까이, 올려다봄 → from below).
- 그 순간 원문에서 유저의 손이나 팔이 화면에 들어온다면 composition 에 pov hands 를 넣는다. 유저의 얼굴과 몸은 그리지 않는다.`;
    }

    function user({ characters, allCharacters = [], note, context, paragraphs, fixedParagraph, request, people, focus, camera }) {
        const fmt = list => list.map(c => {
            const alias = c.aliases?.length ? ` | 별칭=${c.aliases.join(', ')}` : '';
            const look = String(c.look || '').trim().slice(0, 220);
            const outfit = String(c.outfit || '').trim().slice(0, 180);
            return `- id=${c.id} | 이름=${c.name}${alias} | 외형(참고만)=${look}${outfit ? ` | 기본 의상=${outfit}` : ' | 기본 의상=(없음)'}`;
        }).join('\n');
        const cast = characters.length
            ? fmt(characters)
            : allCharacters.length
                ? `(이 방에 켜진 인물 없음 · 아래 전체 등록 인물 중 이름·맥락이 일치하면 그 id를 쓴다)\n${fmt(allCharacters.slice(0, 20))}`
                : '(등록 인물 없음 · 화면에 나오는 인물은 모두 미등록으로 보고 look 을 채운다)';
        const blocks = [
            `[등록 인물]\n${cast}`,
            note && `[세계관·장소 메모]\n${note}`,
            context && `[앞 대화]\n${context}`,
            `[대상 답변 · 앞의 숫자가 문단 번호]\n${paragraphs.map(p => `[${p.index}] ${p.text}`).join('\n')}`,
            Number.isInteger(fixedParagraph) && `[고정] insertAfterParagraph=${fixedParagraph} 문단의 순간을 그린다. 다른 장면으로 바꾸지 않는다.`,
            castRule(people, focus),
            cameraRule(camera),
            request && `[사용자 수정 요청 · 가장 우선]\n${request}`
        ];
        return blocks.filter(Boolean).join('\n\n');
    }

    // ── Gemini ──────────────────────────────────────────
    function geminiConfig(model, thinking) {
        const cfg = {};
        const m = String(model);
        const newFlash = /^gemini-3\.(?:6|7|8)-flash$/.test(m);
        if (!newFlash) Object.assign(cfg, { temperature: 0.3, topP: 0.9 });
        if (m === 'gemini-3.8-flash') cfg.responseFormat = { text: { mimeType: 'application/json' } };
        else cfg.responseMimeType = 'application/json';
        if (m.startsWith('gemini-3')) {
            const level = { fast: 'low', normal: 'medium', deep: 'high' }[thinking] || (m === 'gemini-3.8-flash' ? 'medium' : '');
            if (level) cfg.thinkingConfig = { thinkingLevel: level };
        }
        return cfg;
    }

    const OPEN_SAFETY = ['SEXUALLY_EXPLICIT', 'HATE_SPEECH', 'HARASSMENT', 'DANGEROUS_CONTENT'].map(c => ({ category: `HARM_CATEGORY_${c}`, threshold: 'BLOCK_NONE' }));
    const wait = ms => new Promise(r => setTimeout(r, ms));

    async function gemini({ key, model, thinking, sys, prompt, signal }) {
        if (!key) throw Object.assign(new Error('Gemini 키가 없어. 설정 → 연결에서 넣어줘.'), { code: 'NO_KEY', pane: 'api' });
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
        const body = {
            systemInstruction: { parts: [{ text: sys }] },
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: geminiConfig(model, thinking),
            safetySettings: OPEN_SAFETY
        };
        const post = () => Http.send({ method: 'POST', url, headers: { 'Content-Type': 'application/json' }, data: body, signal, timeout: 120000 });
        let res;
        try {
            res = await post();
        } catch (e) {
            if (e.status === 400 && /mime|responseFormat|response_format|json/i.test(e.message)) {
                // 이 모델이 JSON 출력 옵션을 모르면 그 옵션만 빼고 다시
                delete body.generationConfig.responseFormat;
                delete body.generationConfig.responseMimeType;
                res = await post();
            } else if (e.status === 503 || e.status === 429) {
                await wait(2500);
                res = await post();
            } else {
                throw e;
            }
        }
        if (res?.promptFeedback?.blockReason) throw new Error(`Gemini가 요청을 막았어 (${res.promptFeedback.blockReason}).`);
        const first = res?.candidates?.[0];
        const reply = (first?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
        if (!reply) throw new Error(`Gemini 응답이 비었어${first?.finishReason ? ` (${first.finishReason})` : ''}.`);
        return reply;
    }

    // ── Claude ──────────────────────────────────────────
    async function claude({ key, model, thinking, sys, prompt, signal }) {
        if (!key) throw Object.assign(new Error('Claude 키가 없어. 설정 → 연결에서 넣어줘.'), { code: 'NO_KEY', pane: 'api' });
        const body = {
            model,
            max_tokens: 2500,
            system: sys,
            messages: [{ role: 'user', content: prompt }]
        };
        if (thinking === 'normal' || thinking === 'deep') {
            const budget = thinking === 'deep' ? 4096 : 1536;
            body.thinking = { type: 'enabled', budget_tokens: budget };
            body.max_tokens = budget + 2500;
        }
        const post = () => Http.send({
            method: 'POST',
            url: 'https://api.anthropic.com/v1/messages',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': key,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true'
            },
            data: body,
            signal,
            timeout: 180000
        });
        let res;
        try {
            res = await post();
        } catch (first) {
            if (first.status === 400 && body.thinking) {
                delete body.thinking;
                body.max_tokens = 2500;
                try { res = await post(); } catch (_) { throw first; }
            } else if (first.status === 429 || first.status === 503 || first.status === 529) {
                await wait(2500);
                res = await post();
            } else {
                throw first;
            }
        }
        const reply = (res?.content || []).filter(b => b.type === 'text').map(b => b.text || '').join('').trim();
        if (!reply) {
            const why = res?.stop_reason === 'refusal' ? ' (안전 정책으로 거절됨)' : res?.stop_reason ? ` (${res.stop_reason})` : '';
            throw new Error(`Claude 응답이 비었어${why}.`);
        }
        return reply;
    }

    // ── DeepSeek ────────────────────────────────────────
    async function deepseek({ key, model, thinking, sys, prompt, signal }) {
        if (!key) throw Object.assign(new Error('DeepSeek 키가 없어. 설정 → 연결에서 넣어줘.'), { code: 'NO_KEY', pane: 'api' });
        const body = {
            model,
            messages: [{ role: 'system', content: sys }, { role: 'user', content: prompt }],
            stream: false,
            response_format: { type: 'json_object' }
        };
        if (thinking === 'fast') body.thinking = { type: 'disabled' };
        else Object.assign(body, { thinking: { type: 'enabled' }, reasoning_effort: thinking === 'deep' ? 'max' : 'high' });
        const post = () => Http.send({
            method: 'POST', url: 'https://api.deepseek.com/chat/completions',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            data: body, signal, timeout: 180000
        });
        let res;
        try {
            res = await post();
        } catch (first) {
            // 400이면 선택 옵션(생각 모드, JSON 강제)을 빼고 한 번만 더. 또 실패하면 처음 오류를 보여 준다.
            if (first.status !== 400) throw first;
            ['thinking', 'reasoning_effort', 'response_format'].forEach(k => delete body[k]);
            try { res = await post(); } catch (_) { throw first; }
        }
        const reply = String(res?.choices?.[0]?.message?.content || '').trim();
        if (!reply) throw new Error('DeepSeek 응답이 비었어.');
        return reply;
    }

    function ask(provider, opts) {
        if (provider === 'claude') return claude(opts);
        if (provider === 'deepseek') return deepseek(opts);
        return gemini(opts);
    }

    async function run(input, { prefs, keys, signal }) {
        const a = prefs.analyzer;
        const pick = {
            claude: [keys.claudeKey, a.claudeModel],
            deepseek: [keys.deepseekKey, a.deepseekModel],
            gemini: [keys.geminiKey, a.geminiModel]
        }[a.provider] || [keys.geminiKey, a.geminiModel];
        const reply = await ask(a.provider, {
            key: pick[0],
            model: pick[1],
            thinking: a.thinking,
            sys: system(Models.get(prefs.model).family),
            prompt: user(input),
            signal
        });
        return Plan.parse(reply);
    }

    function refineSystem(family) {
        const v5 = family === 'v5';
        const sceneCaption = v5 ? '영어 현재형 짧은 문장 1~3개 (수정 요청 반영)' : '빈 문자열';
        const charCaption = v5 ? '이 인물에게만 해당하는 영어 문장 0~2개 (수정 요청 반영)' : '빈 문자열';
        return `역할: 현재 NovelAI 삽화 프롬프트를 사용자의 수정 요청에 맞게 고치는 연출 담당.
할 일: 아래 [현재 프롬프트]를 바탕으로 [사용자 수정 요청]을 확실하게 반영해, 아래 모양의 JSON 하나만 돌려준다. JSON 밖에 아무것도 쓰지 않는다(설명, 코드펜스 없음).

{
  "title": "장면 제목, 한국어 15자 이내",
  "moment": "수정된 장면을 한국어 한 문장으로",
  "scene": {
    "composition": "카메라 거리와 각도 Danbooru 태그",
    "tags": "장소, 배경, 시간대, 날씨, 조명, 소품 Danbooru 태그",
    "caption": "${sceneCaption}"
  },
  "characters": [
    {
      "id": "기존 인물의 id 그대로 유지 (새 등록 인물이면 그 id, 미등록이면 빈 문자열)",
      "name": "인물 이름 그대로 유지",
      "look": "기존 인물은 빈 문자열 (옷을 바꿀 때만 outfit 사용). 새로 추가하는 미등록 인물만 외형 채움",
      "tags": "이 인물의 수정된 자세, 표정, 시선, 동작 Danbooru 태그",
      "caption": "${charCaption}",
      "position": "left | center | right",
      "outfit": { "mode": "keep | replace | modify", "add": "", "remove": "" }
    }
  ]
}

규칙:
1. [사용자 수정 요청]이 절대 최우선이다. 원문에 없는 표정·눈물·감정·자세·구도·배경·조명·소품·의상이라도 사용자가 요청했으면 반드시 강하고 명확한 Danbooru 태그(필요하면 1.3::...:: 같은 가중치 포함)로 반영한다.
2. 요청과 충돌하는 기존 태그는 반드시 제거한다 (예: '슬픈 눈물' 요청 시 기존 smile, happy, cheerful 등은 삭제하고 sad, crying, tears, tear-filled eyes, glistening eyes 등 추가).
3. 사용자가 바꾸라고 하지 않은 인물(id·name·배치)과 나머지 배경·구도는 최대한 그대로 유지한다.
4. 작가, 화풍, 퀄리티, 연도 태그(artist:…, masterpiece 등)와 인원수 태그(1girl, solo 등)는 쓰지 않는다.
5. ${v5 ? 'V5는 문장을 잘 알아듣는다. 수정된 표정·빛·분위기를 caption 영어 문장에도 자연스럽게 반영한다.' : 'V4.5는 caption을 빈 문자열로 둔다.'}`;
    }

    function refineUser({ state, request, characters, note, camera }) {
        const currentChars = (state?.chars || []).map((c, i) =>
            `- slot=${i} | id=${c.id || ''} | 이름=${c.name || `인물 ${i + 1}`} | 위치=${c.position || 'auto'} | 외형=${String(c.look || '').slice(0, 160)} | 현재 행동·표정=${c.action || ''}${c.caption ? ` | 현재 문장=${c.caption}` : ''}`
        ).join('\n') || '(현재 인물 없음)';
        const reg = (characters || []).length
            ? characters.map(c => `- id=${c.id} | 이름=${c.name}${c.aliases?.length ? ` (${c.aliases.join(', ')})` : ''}`).join('\n')
            : '';
        return [
            `[현재 프롬프트]\n제목: ${state?.title || ''}\n장면 태그: ${state?.scene?.tags || ''}${state?.scene?.caption ? `\n장면 문장: ${state.scene.caption}` : ''}\n인물:\n${currentChars}`,
            reg && `[참고 · 등록 인물 목록]\n${reg}`,
            note && `[세계관·장소 메모]\n${note}`,
            cameraRule(camera),
            `[사용자 수정 요청 · 절대 최우선]\n${request}`
        ].filter(Boolean).join('\n\n');
    }

    async function refine(input, { prefs, keys, signal }) {
        const a = prefs.analyzer;
        const pick = {
            claude: [keys.claudeKey, a.claudeModel],
            deepseek: [keys.deepseekKey, a.deepseekModel],
            gemini: [keys.geminiKey, a.geminiModel]
        }[a.provider] || [keys.geminiKey, a.geminiModel];
        const reply = await ask(a.provider, {
            key: pick[0],
            model: pick[1],
            thinking: a.thinking,
            sys: refineSystem(Models.get(prefs.model).family),
            prompt: refineUser(input),
            signal
        });
        return Plan.parse(reply);
    }

    async function ping(provider, key, model) {
        return Plan.parse(await ask(provider, { key, model, thinking: 'fast', sys: 'Reply with JSON only.', prompt: 'Return {"ok":true}' }));
    }

    return { GEMINI_MODELS, CLAUDE_MODELS, DEEPSEEK_MODELS, system, user, run, refine, refineUser, ping };
})();


// ── data/prefs.js ──
// Prefs — 설정과 API 키 (유저스크립트 저장소).
// 탭마다 낡은 사본을 들고 있다가 통째로 덮어쓰면 다른 탭에서 넣은 키가 지워진다.
// 그래서 사본을 두지 않는다: 읽을 때마다 새로 읽고, 쓸 때도 새로 읽어서 바꾼 곳만 고친다.
// 저장 이름(cp_settings_v1, cp_secrets_v1)은 예전 버전과 같아서 쓰던 설정·키가 그대로 이어진다.
const Prefs = (() => {
    'use strict';

    const SETTINGS = 'cp_settings_v1';
    const SECRETS = 'cp_secrets_v1';
    const KEY_FIELDS = ['naiKey', 'geminiKey', 'claudeKey', 'deepseekKey'];

    const subscribers = new Set();
    const subscribe = fn => { subscribers.add(fn); return () => subscribers.delete(fn); };
    const notify = (what, fromOtherTab = false) => {
        for (const fn of subscribers) {
            try { fn(what, fromOtherTab); } catch (e) { console.error('[크랙 페인터]', e); }
        }
    };

    function load(name) {
        try {
            const raw = GM_getValue(name, null);
            if (raw == null) return {};
            const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
            return value && typeof value === 'object' ? value : {};
        } catch (e) {
            console.warn('[크랙 페인터] 저장값을 읽지 못했어', name, e);
            return {};
        }
    }
    const store = (name, value) => GM_setValue(name, JSON.stringify(value));

    function newId(prefix = 'id') {
        const tail = globalThis.crypto?.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
        return `${prefix}_${Date.now().toString(36)}${tail}`;
    }

    function blank() {
        return {
            v: 1,
            analyzer: { provider: 'gemini', geminiModel: 'gemini-3.7-flash', claudeModel: 'claude-sonnet-5-5', deepseekModel: 'deepseek-v4-flash', thinking: 'auto' },
            model: Models.DEFAULT,
            gen: { ...Nai.GEN_DEFAULTS },
            style: { pos: '', neg: '' },
            presets: [],
            characters: [],
            rooms: {},
            storyChars: {},
            storyStyle: {},
            ui: { contextTurns: 4 },
            scene: { people: 'auto', camera: 'pov' },
            folder: { enabled: false, perRoom: true, download: false }
        };
    }

    const list = v => (Array.isArray(v) ? v : []);
    const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

    function person(c) {
        const aliases = Array.isArray(c?.aliases) ? c.aliases : String(c?.aliases || '').split(',');
        return {
            id: String(c?.id || newId('ch')),
            name: String(c?.name || '').trim(),
            aliases: aliases.map(a => String(a).trim()).filter(Boolean),
            look: String(c?.look || ''),
            outfit: String(c?.outfit || ''),
            uc: String(c?.uc || '')
        };
    }

    function shape(raw) {
        const d = blank();
        const s = obj(raw);
        const out = { ...d, ...s };
        for (const part of ['analyzer', 'gen', 'style', 'ui', 'scene', 'folder']) out[part] = { ...d[part], ...obj(s[part]) };
        out.presets = list(s.presets);
        out.characters = list(s.characters).map(person);
        out.rooms = s.rooms && typeof s.rooms === 'object' ? s.rooms : {};
        out.storyChars = s.storyChars && typeof s.storyChars === 'object' ? s.storyChars : {};
        out.storyStyle = s.storyStyle && typeof s.storyStyle === 'object' ? s.storyStyle : {};
        if (!Models.ALL[out.model]) out.model = Models.DEFAULT;
        return out;
    }

    const get = () => shape(load(SETTINGS));

    /** edit(draft => { draft.x = … }) — 쓰기 직전에 새로 읽어서 다른 탭이 바꾼 걸 덮지 않는다. */
    function edit(change) {
        const draft = shape(load(SETTINGS));
        const replaced = change(draft);
        store(SETTINGS, shape(replaced || draft));
        notify('settings');
    }

    function keys() {
        const s = load(SECRETS);
        return Object.fromEntries(KEY_FIELDS.map(f => [f, typeof s[f] === 'string' ? s[f].trim() : '']));
    }

    function setKey(field, value) {
        if (!KEY_FIELDS.includes(field)) return;
        const s = load(SECRETS);
        s[field] = String(value || '').trim();
        store(SECRETS, s);
        notify('secrets');
    }

    try {
        if (typeof GM_addValueChangeListener === 'function') {
            GM_addValueChangeListener(SETTINGS, (_k, _old, _new, remote) => { if (remote) notify('settings', true); });
            GM_addValueChangeListener(SECRETS, (_k, _old, _new, remote) => { if (remote) notify('secrets', true); });
        }
    } catch (_) { /* 리스너 없는 환경 */ }

    /** 이 채팅방(또는 같은 스토리 기본값)에서 켠 인물 id 집합 */
    function activeCharIds(roomId, s = get(), storyId = '') {
        const sid = storyId || (typeof Site !== 'undefined' ? Site.storyPeek().id : '');
        const r = roomId ? s.rooms?.[roomId] : null;
        if (r && Array.isArray(r.chars)) return new Set(r.chars);
        if (sid && Array.isArray(s.storyChars?.[sid])) return new Set(s.storyChars[sid]);
        return new Set();
    }

    /** 이 채팅방에서 켠 등록 인물 */
    function cast(roomId, s = get(), storyId = '') {
        const on = activeCharIds(roomId, s, storyId);
        return s.characters.filter(c => on.has(c.id));
    }

    function room(s, roomId) {
        if (!s.rooms[roomId]) s.rooms[roomId] = {};
        return s.rooms[roomId];
    }

    /** 현재 스토리(지정된 프리셋이 있으면 그것, 없으면 기본 스타일)의 스타일 */
    function styleFor(storyId = '', s = get()) {
        const sid = storyId || (typeof Site !== 'undefined' ? Site.storyPeek().id : '');
        const pid = sid ? s.storyStyle?.[sid] : '';
        if (pid) {
            const ps = s.presets.find(x => x.id === pid);
            if (ps) return { pos: ps.pos || '', neg: ps.neg ?? s.style.neg ?? '' };
        }
        return { pos: s.style.pos || '', neg: s.style.neg || '' };
    }

    /** 방(및 같은 스토리 기본 캐스트)의 인물 켜기/끄기 */
    function setRoomChar(roomId, charId, on, storyId = '') {
        if (!roomId) return;
        const sid = storyId || (typeof Site !== 'undefined' ? Site.storyPeek().id : '');
        edit(p => {
            const ids = activeCharIds(roomId, p, sid);
            if (on) ids.add(charId); else ids.delete(charId);
            const next = [...ids];
            room(p, roomId).chars = next;
            if (sid) p.storyChars[sid] = next;
        });
    }

    /** 여러 인물을 한 번에 병합 등록 (같은 이름이면 갱신, 새 인물이면 추가). */
    function importChars(items, { roomId = '', storyId = '', activate = true } = {}) {
        const sid = storyId || (typeof Site !== 'undefined' ? Site.storyPeek().id : '');
        let added = 0;
        let updated = 0;
        const ids = [];
        edit(d => {
            for (const raw of list(items)) {
                const c = person(raw);
                if (!c.name && !c.look && !c.outfit) continue;
                const idx = c.name ? d.characters.findIndex(x => x.name && x.name === c.name) : -1;
                if (idx >= 0) {
                    const prev = d.characters[idx];
                    d.characters[idx] = {
                        ...prev,
                        aliases: c.aliases.length ? c.aliases : prev.aliases,
                        look: c.look || prev.look,
                        outfit: c.outfit || prev.outfit,
                        uc: c.uc || prev.uc
                    };
                    ids.push(prev.id);
                    updated += 1;
                } else {
                    d.characters.push(c);
                    ids.push(c.id);
                    added += 1;
                }
            }
            if (activate && roomId && ids.length) {
                const on = activeCharIds(roomId, d, sid);
                for (const id of ids) on.add(id);
                const next = [...on];
                room(d, roomId).chars = next;
                if (sid) d.storyChars[sid] = next;
            }
        });
        return { added, updated, ids };
    }

    // ── 설정 백업 · 복원 ────────────────────────────────
    function backup(withKeys = false) {
        const out = {
            app: 'crack-painter',
            kind: 'settings-backup',
            version: 2,
            exportedAt: new Date().toISOString(),
            settings: get()
        };
        if (withKeys) out.keys = keys();
        return out;
    }

    function restore(data) {
        if (!data || data.app !== 'crack-painter' || data.kind !== 'settings-backup') {
            throw new Error('크랙 페인터 설정 백업 파일이 아니야.');
        }
        const counts = { characters: 0, presets: 0, rooms: 0, keys: 0 };
        const keyMap = { nai: 'naiKey', gemini: 'geminiKey', claude: 'claudeKey', deepseek: 'deepseekKey' };
        if (data.version === 1) {
            // 2.0.1 백업 호환: 기본 스타일·인물·키 가져오기
            const src = obj(data.settings);
            const works = list(data.works);
            edit(draft => {
                if (src.base && !draft.style.pos) draft.style.pos = String(src.base);
                if (src.baseNeg && !draft.style.neg) draft.style.neg = String(src.baseNeg);
                for (const w of works) {
                    for (const raw of list(w?.chars)) {
                        const c = person(raw);
                        if (!c.name) continue;
                        const idx = draft.characters.findIndex(x => x.id === c.id || (x.name && x.name === c.name));
                        if (idx >= 0) draft.characters[idx] = { ...c, id: draft.characters[idx].id };
                        else draft.characters.push(c);
                        counts.characters += 1;
                    }
                }
            });
        } else if (data.settings && typeof data.settings === 'object') {
            const incoming = shape(data.settings);
            edit(draft => {
                for (const part of ['analyzer', 'gen', 'style', 'ui', 'scene', 'folder']) draft[part] = incoming[part];
                draft.model = incoming.model;
                // 프리셋 병합 (같은 id 또는 이름이면 갱신)
                for (const p of incoming.presets) {
                    if (!p?.name) continue;
                    const idx = draft.presets.findIndex(x => x.id === p.id || (x.name && x.name === p.name));
                    if (idx >= 0) draft.presets[idx] = { ...p, id: draft.presets[idx].id };
                    else draft.presets.push({ ...p, id: p.id || newId('ps') });
                    counts.presets += 1;
                }
                // 캐릭터 병합 (기존 id 유지 + 채팅방 참조 id 매핑)
                const idMap = new Map();
                for (const c of incoming.characters) {
                    const idx = draft.characters.findIndex(x => x.id === c.id || (c.name && x.name === c.name));
                    if (idx >= 0) {
                        const kept = draft.characters[idx].id;
                        idMap.set(c.id, kept);
                        draft.characters[idx] = { ...c, id: kept };
                    } else {
                        idMap.set(c.id, c.id);
                        draft.characters.push(c);
                    }
                    counts.characters += 1;
                }
                // 채팅방별 설정 병합
                for (const [roomId, r] of Object.entries(incoming.rooms)) {
                    if (!r || typeof r !== 'object') continue;
                    const next = { ...r };
                    if (Array.isArray(r.chars)) next.chars = [...new Set(r.chars.map(id => idMap.get(id) || id))];
                    draft.rooms[roomId] = { ...(draft.rooms[roomId] || {}), ...next };
                    counts.rooms += 1;
                }
                for (const [sid, arr] of Object.entries(incoming.storyChars || {})) {
                    if (Array.isArray(arr)) draft.storyChars[sid] = [...new Set(arr.map(id => idMap.get(id) || id))];
                }
                for (const [sid, pid] of Object.entries(incoming.storyStyle || {})) {
                    if (typeof pid === 'string' && pid) draft.storyStyle[sid] = pid;
                }
            });
        }
        if (data.keys && typeof data.keys === 'object') {
            for (const [k, val] of Object.entries(data.keys)) {
                const field = KEY_FIELDS.includes(k) ? k : keyMap[k];
                if (field && typeof val === 'string' && val.trim()) {
                    setKey(field, val);
                    counts.keys += 1;
                }
            }
        }
        return counts;
    }

    return { get, edit, keys, setKey, backup, restore, subscribe, notify, activeCharIds, cast, room, styleFor, setRoomChar, importChars, newId };
})();


// ── data/vault.js ──
// Vault — 그림과 기록 (IndexedDB 'crack-painter').
// 표 이름과 기록 모양은 예전 버전과 같아서 그동안 만든 삽화가 그대로 보인다.
//   images  : imageId → Blob
//   meta    : 'folder' → 폴더 핸들 …
//   records : { key:'방|메시지', roomId, messageKey, roomName, title, paragraph, index,
//               history:[{ imageId, seed, model, gen, state, sent, createdAt }], updatedAt }
const Vault = (() => {
    'use strict';
    let opening = null;

    function open() {
        if (opening) return opening;
        opening = new Promise((resolve, reject) => {
            const req = indexedDB.open('crack-painter', 2);
            req.onupgradeneeded = () => {
                const db = req.result;
                const has = n => db.objectStoreNames.contains(n);
                if (!has('images')) db.createObjectStore('images');
                if (!has('meta')) db.createObjectStore('meta');
                if (!has('records')) db.createObjectStore('records', { keyPath: 'key' }).createIndex('room', 'roomId');
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => { opening = null; reject(req.error); };
        });
        return opening;
    }

    const done = request => new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });

    async function read(table, use) {
        const db = await open();
        return done(use(db.transaction(table).objectStore(table)));
    }

    async function write(table, use) {
        const db = await open();
        return new Promise((resolve, reject) => {
            const t = db.transaction(table, 'readwrite');
            use(t.objectStore(table));
            t.oncomplete = () => resolve();
            t.onerror = () => reject(t.error);
            t.onabort = () => reject(t.error || new Error('저장소 작업이 중단됐어.'));
        });
    }

    // 다른 탭에 "이 방 기록이 바뀌었다"고 알린다
    const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('crack-painter') : null;
    if (channel) channel.onmessage = ev => Prefs.notify(`records:${ev.data?.roomId || ''}`);
    const changed = roomId => { channel?.postMessage({ roomId }); Prefs.notify(`records:${roomId}`); };

    const recordKey = (roomId, messageKey) => `${roomId}|${messageKey}`;

    async function saveImage(blob) {
        const id = Prefs.newId('img');
        await write('images', s => s.put(blob, id));
        return id;
    }
    const image = id => read('images', s => s.get(id));
    const dropImage = id => write('images', s => s.delete(id));

    const record = async (roomId, messageKey) => (await read('records', s => s.get(recordKey(roomId, messageKey)))) || null;
    const roomList = roomId => read('records', s => s.index('room').getAll(roomId));
    const everything = () => read('records', s => s.getAll());

    async function saveRecord(rec) {
        rec.key = recordKey(rec.roomId, rec.messageKey);
        rec.updatedAt = Date.now();
        await write('records', s => s.put(rec));
        changed(rec.roomId);
        return rec;
    }

    async function dropRecord(roomId, messageKey) {
        const rec = await record(roomId, messageKey);
        if (!rec) return;
        for (const h of rec.history || []) await dropImage(h.imageId).catch(() => {});
        await write('records', s => s.delete(recordKey(roomId, messageKey)));
        changed(roomId);
    }

    const meta = key => read('meta', s => s.get(key));
    const setMeta = (key, value) => write('meta', s => (value == null ? s.delete(key) : s.put(value, key)));

    async function usage() {
        try {
            const e = await navigator.storage?.estimate?.();
            return e ? { used: e.usage || 0, quota: e.quota || 0 } : null;
        } catch (_) {
            return null;
        }
    }

    return { saveImage, image, dropImage, record, roomList, everything, saveRecord, dropRecord, meta, setMeta, usage };
})();


// ── page/site.js ──
// Site — crack.wrtn.ai 채팅 화면 읽기.
// 크랙 화면에서 확인한 구조: 메시지 묶음마다 data-message-group-id, 본문은 .wrtn-markdown,
// AI 답변 아래 줄에는 "메시지 옵션" 버튼이 있다. 유저 메시지는 말풍선 배경 클래스로 구분된다.
const Site = (() => {
    'use strict';

    const MINE = '.kp-figure, .kp-msg-btn, .kp-menu-row, #kp-host';
    const SKIP = `${MINE}, pre, .wrtn-codeblock, .not-wrtn-markdown`;
    const GROUP = '[data-message-group-id]';
    const USER_BUBBLE = '.bg-surface_chat_secondary';
    const USER_MARKDOWN = '.wrtn-markdown.css-cbn3z5, .wrtn-markdown.css-1el105x, .wrtn-markdown.css-peb4p4';
    const USER_BAR = 'div.flex-row.items-end.justify-between.border-y';
    const BLOCK_TAGS = new Set(['P', 'BLOCKQUOTE', 'UL', 'OL', 'TABLE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DIV']);

    function room() {
        const m = location.pathname.match(/\/episodes\/([^/?#]+)/);
        return m ? m[1] : '';
    }

    // 짧은 문자열 지문 (djb2, 36진수). 예전 기록의 메시지 키와 같은 값이 나와야 한다.
    function fingerprint(s) {
        const str = String(s || '');
        let h = 5381;
        for (let i = 0; i < str.length; i += 1) h = (Math.imul(h, 33) + str.charCodeAt(i)) >>> 0;
        return h.toString(36);
    }

    /** 요소의 글자 (내가 붙인 것·코드 블록 빼고), 공백은 하나로. */
    function text(el) {
        if (!el) return '';
        const copy = el.cloneNode(true);
        for (const n of copy.querySelectorAll(SKIP)) n.remove();
        return copy.textContent.replace(/\s+/g, ' ').trim();
    }

    const groupFor = node => node?.closest?.(GROUP) || null;

    function keyOf(markdown) {
        const id = groupFor(markdown)?.getAttribute('data-message-group-id');
        return id ? `msg_${fingerprint(id)}` : `text_${fingerprint(text(markdown).slice(0, 4000))}`;
    }

    // 유저 메시지: 말풍선 배경 안/밖, 유저용 본문 클래스, 유저 메시지 아래 테두리 줄 중 하나라도 있으면
    function isUser(node) {
        if (!node) return false;
        const near = sel => Boolean(node.closest?.(sel) || node.querySelector?.(sel));
        return near(USER_BUBBLE) || Boolean(node.matches?.(USER_MARKDOWN) || node.querySelector?.(USER_MARKDOWN)) || near(USER_BAR);
    }

    const isBody = el => Boolean(el?.classList?.contains('wrtn-markdown')) && !el.closest('.not-wrtn-markdown, .kp-figure, button');

    function bodyOf(group) {
        return [...group.querySelectorAll('.wrtn-markdown')].find(md => isBody(md) && !isUser(md)) || null;
    }

    function actionBar(group) {
        const options = group.querySelector('button[aria-label="메시지 옵션"]');
        if (!options) return null;
        const bar = options.closest('div.flex.items-center.justify-between.mt-2') || options.closest('[class*="justify-between"][class*="mt-2"]');
        return bar && group.contains(bar) ? bar : null;
    }

    const before = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

    /** 화면에 그려진 AI 답변들, 위에서 아래 순서: [{ group, markdown, footer }] */
    function replies(scope = document) {
        const groups = new Set(scope.querySelectorAll?.(GROUP) || []);
        if (scope.matches?.(GROUP)) groups.add(scope);
        const found = [];
        for (const group of groups) {
            if (isUser(group) || group.closest('button[aria-label="답변 수정"]')) continue;
            if (group.querySelector('.ProseMirror[contenteditable="true"], .__chat_input_textarea')) continue;
            const markdown = bodyOf(group);
            const footer = markdown && actionBar(group);
            if (!footer || text(markdown).length < 5) continue;
            found.push({ group, markdown, footer });
        }
        return found.sort((a, b) => before(a.group, b.group));
    }

    /** 삽화를 넣을 수 있는 문단 블록 (본문의 직계 자식). */
    function sections(markdown) {
        return [...(markdown?.children || [])].filter(el => BLOCK_TAGS.has(el.tagName) && !el.matches(SKIP) && text(el) !== '');
    }

    function paragraphs(markdown) {
        const list = sections(markdown).map((el, index) => ({ index, text: text(el) }));
        if (list.length) return list;
        const all = text(markdown);
        return all ? [{ index: 0, text: all }] : [];
    }

    /** 대상 답변 앞의 대화 (화면에 그려진 만큼). */
    function history(markdown, turns = 4, limit = 3500) {
        const target = groupFor(markdown);
        if (!target) return '';
        const earlier = [...document.querySelectorAll(GROUP)].filter(g => g !== target && before(g, target) < 0);
        const lines = [];
        for (const g of earlier.slice(-turns * 2)) {
            const md = [...g.querySelectorAll('.wrtn-markdown')].find(isBody);
            const t = text(md || g);
            if (t) lines.push(`${isUser(g) ? '사용자' : 'AI'}: ${t}`);
        }
        const all = lines.join('\n');
        return all.length > limit ? `…${all.slice(-limit)}` : all;
    }

    /** 문단 index 뒤에 그림을 둔다. 다른 그림은 먼저 뺀다. */
    function place(markdown, figure, index) {
        for (const f of markdown.querySelectorAll(':scope > .kp-figure')) if (f !== figure) f.remove();
        const list = sections(markdown);
        const at = list[Math.max(0, Math.min(Number(index) || 0, list.length - 1))];
        if (at && at.parentElement === markdown) at.after(figure);
        else markdown.append(figure);
    }

    const byKey = key => replies().find(r => keyOf(r.markdown) === key)?.markdown || null;

    /** 오른쪽 메뉴의 "상황 이미지 보기" 줄 */
    function menuModelRow() {
        for (const sw of document.querySelectorAll('button[role="switch"]')) {
            const row = sw.closest('.px-2\\.5') || sw.parentElement?.parentElement;
            if (row && [...row.querySelectorAll('span')].some(s => s.textContent.replace(/\s+/g, ' ').trim() === '상황 이미지 보기')) return row;
        }
        return null;
    }

    function theme() {
        const marks = [document.body, document.documentElement].map(el => `${el.getAttribute('data-theme') || ''} ${el.className || ''}`).join(' ').toLowerCase();
        if (/\bdark\b/.test(marks)) return 'dark';
        if (/\blight\b/.test(marks)) return 'light';
        try {
            const rgba = getComputedStyle(document.body).backgroundColor.match(/\d+(\.\d+)?/g)?.map(Number);
            if (rgba && rgba.length >= 3 && (rgba[3] === undefined || rgba[3] > 0.3)) {
                const lum = (0.2126 * rgba[0] + 0.7152 * rgba[1] + 0.0722 * rgba[2]) / 255;
                return lum < 0.4 ? 'dark' : 'light';
            }
        } catch (_) { /* 기본값으로 */ }
        return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    const safeName = s => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'untitled';

    /** 채팅방 이름: 위쪽 헤더 제목 → 문서 제목 → 방 id */
    function roomTitle() {
        const head = document.querySelector('.z-docked button .line-clamp-1, header button .line-clamp-1')?.textContent?.trim();
        if (head) return safeName(head);
        const t = document.title.replace(/\s*[|·-]\s*(크랙|crack|wrtn).*$/i, '').trim();
        return safeName(t && !/^(크랙|crack)$/i.test(t) ? t : room());
    }

    // ── 스토리 정보 (스토리별 폴더 저장용) ────────────────────
    const storyCache = new Map();       // roomId → { id, name, roomId }
    const storyInflight = new Map();

    function storyIdFromUrl() {
        const m = location.pathname.match(/\/(?:stories|characters)\/([^/?#]+)/);
        return m ? m[1] : '';
    }

    function accessToken() {
        const m = document.cookie.match(/(?:^|;\s*)access_token=([^;]+)/);
        return m ? decodeURIComponent(m[1]) : '';
    }

    /** 동기 조회: 캐시가 있으면 스토리 정보를, 없으면 URL·화면 제목 기반 임시값을 돌려준다. */
    function storyPeek() {
        const roomId = room();
        if (!roomId) return { id: '', name: '', roomId: '' };
        return storyCache.get(roomId) || { id: storyIdFromUrl() || roomId, name: roomTitle(), roomId };
    }

    /** 현재 채팅방이 속한 스토리의 id·이름을 크랙 API에서 확인(캐시). 실패하면 화면 제목으로 폴백. */
    async function story() {
        const roomId = room();
        if (!roomId) return { id: '', name: '', roomId: '' };
        if (storyCache.has(roomId)) return storyCache.get(roomId);
        if (storyInflight.has(roomId)) return storyInflight.get(roomId);
        const fallback = { id: storyIdFromUrl() || roomId, name: roomTitle(), roomId };
        const p = (async () => {
            try {
                const tok = accessToken();
                const headers = tok ? { Authorization: `Bearer ${tok}` } : {};
                const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
                const t = ctrl ? setTimeout(() => ctrl.abort(), 3000) : 0;
                const res = await fetch(`https://crack-api.wrtn.ai/crack-gen/v3/chats/${encodeURIComponent(roomId)}`, {
                    headers, credentials: 'include', signal: ctrl?.signal
                });
                if (t) clearTimeout(t);
                if (res.ok) {
                    const j = await res.json();
                    const d = j?.data ?? j ?? {};
                    const id = String(d?.story?._id || d?.character?._id || d?.storyId || d?.characterId || fallback.id);
                    const rawName = d?.story?.name || d?.story?.title || d?.character?.name || d?.title || '';
                    const info = { id, name: rawName ? safeName(rawName) : fallback.name, roomId };
                    storyCache.set(roomId, info);
                    return info;
                }
            } catch (_) { /* API 불가 시 화면 제목 폴백 */ }
            return fallback;
        })().finally(() => { storyInflight.delete(roomId); });
        storyInflight.set(roomId, p);
        return p;
    }

    return { MINE, room, fingerprint, keyOf, replies, paragraphs, history, place, byKey, menuModelRow, theme, text, roomTitle, story, storyPeek, safeName };
})();


// ── page/disk.js ──
// Disk — 만든 삽화를 내 컴퓨터 폴더에도 PNG로 저장.
// 스토리 전용 폴더가 지정돼 있으면 그 스토리 삽화만 전용 폴더에 바로 저장하고,
// 전용 폴더가 없으면 기본 폴더 안의 스토리별 하위 폴더(기본폴더/스토리이름/)에 저장한다.
// 폴더 권한은 브라우저를 다시 열면 다시 물어볼 수 있고, 클릭 직후에만 물을 수 있다.
// 그래서 생성 버튼을 누른 순간 warm()으로 미리 물어 둔다.
const Disk = (() => {
    'use strict';
    const supported = typeof window.showDirectoryPicker === 'function';
    let dir = null;
    let loading = null;
    const storyDirs = new Map();        // storyId → FileSystemDirectoryHandle | null
    const storyLoading = new Map();
    let warnedOnce = false;

    const storyKey = storyId => `folder:story:${storyId}`;

    async function load(storyId = '') {
        if (!loading) loading = Vault.meta('folder').then(h => (dir = h || null)).catch(() => null);
        await loading;
        if (storyId && !storyDirs.has(storyId)) {
            if (!storyLoading.has(storyId)) {
                const p = Vault.meta(storyKey(storyId))
                    .then(h => { storyDirs.set(storyId, h || null); return h || null; })
                    .catch(() => null)
                    .finally(() => { storyLoading.delete(storyId); });
                storyLoading.set(storyId, p);
            }
            await storyLoading.get(storyId);
        }
        return storyId ? storyDirs.get(storyId) || null : dir;
    }

    async function choose(storyId = '') {
        if (!supported) throw new Error('이 브라우저는 폴더 지정을 지원하지 않아. Chrome·Edge·Whale에서 쓸 수 있어.');
        const picked = await window.showDirectoryPicker({ id: 'crack-painter', mode: 'readwrite', startIn: 'pictures' });
        if (storyId) {
            storyDirs.set(storyId, picked);
            await Vault.setMeta(storyKey(storyId), picked);
        } else {
            dir = picked;
            loading = Promise.resolve(dir);
            await Vault.setMeta('folder', dir);
        }
        return picked;
    }

    async function clear(storyId = '') {
        if (storyId) {
            storyDirs.set(storyId, null);
            await Vault.setMeta(storyKey(storyId), null);
        } else {
            dir = null;
            loading = Promise.resolve(null);
            await Vault.setMeta('folder', null);
        }
    }

    async function status(storyId = '') {
        const handle = await load(storyId);
        if (!handle) return { set: false };
        let permission = 'prompt';
        try { permission = await handle.queryPermission({ mode: 'readwrite' }); } catch (_) { /* 모름 */ }
        return { set: true, name: handle.name, permission };
    }

    function request(handle) {
        try {
            return handle.queryPermission({ mode: 'readwrite' })
                .then(p => (p === 'granted' ? true : handle.requestPermission({ mode: 'readwrite' }).then(r => r === 'granted')))
                .catch(() => false);
        } catch (_) {
            return Promise.resolve(false);
        }
    }

    /** 클릭 핸들러 안에서 바로 부른다. 권한을 아직 안 줬으면 이때 허용 창이 뜬다. storyId === null 이면 기본 폴더만. */
    function warm(force = false, storyId) {
        if (storyId !== null) {
            const sid = storyId || Site.storyPeek().id;
            if (sid && !storyDirs.has(sid)) load(sid).catch(() => {});
            const dedicated = sid ? storyDirs.get(sid) : null;
            if (dedicated) return request(dedicated);
            if (storyId) return Promise.resolve(false);
        }
        if (!dir || (!force && !Prefs.get().folder?.enabled)) return Promise.resolve(false);
        return request(dir);
    }

    function fileName(title, seed) {
        const d = new Date();
        const two = n => String(n).padStart(2, '0');
        const stamp = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`;
        return `${stamp}_${Site.safeName(title || 'scene')}_${seed}.png`;
    }

    function download(blob, name) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }

    async function save(blob, { title, seed, story } = {}) {
        const opt = Prefs.get().folder || {};
        const name = fileName(title, seed);
        const st = story || await Site.story();
        const sid = st?.id || '';
        const sname = st?.name || Site.roomTitle();
        await load(sid);

        const dedicated = sid ? storyDirs.get(sid) : null;
        if (dedicated) {
            try {
                if ((await dedicated.queryPermission({ mode: 'readwrite' })) !== 'granted') throw new Error(`'${sname}' 전용 폴더 권한이 없어. 설정 → 저장 공간에서 "다시 허용"을 눌러줘.`);
                const w = await (await dedicated.getFileHandle(name, { create: true })).createWritable();
                await w.write(blob);
                await w.close();
                return { ok: true, where: `${dedicated.name}/${name}` };
            } catch (e) {
                if (!warnedOnce) {
                    warnedOnce = true;
                    Kit.toast({ title: '스토리 폴더에 저장하지 못했어', body: `${e.message} (브라우저 안에는 저장됐어)`, kind: 'err', actions: [{ label: '설정 열기', onClick: () => Settings.open('storage') }] });
                }
                return { ok: false };
            }
        }

        if (opt.enabled && dir) {
            try {
                if ((await dir.queryPermission({ mode: 'readwrite' })) !== 'granted') throw new Error('폴더 권한이 없어. 설정 → 저장 공간에서 "다시 허용"을 눌러줘.');
                const perStory = opt.perRoom !== false;
                const target = perStory ? await dir.getDirectoryHandle(sname, { create: true }) : dir;
                const w = await (await target.getFileHandle(name, { create: true })).createWritable();
                await w.write(blob);
                await w.close();
                return { ok: true, where: [dir.name, perStory && sname, name].filter(Boolean).join('/') };
            } catch (e) {
                if (!warnedOnce) {
                    warnedOnce = true;
                    Kit.toast({ title: '폴더에 저장하지 못했어', body: `${e.message} (브라우저 안에는 저장됐어)`, kind: 'err', actions: [{ label: '설정 열기', onClick: () => Settings.open('storage') }] });
                }
                return { ok: false };
            }
        }
        if (opt.download) {
            download(blob, sname ? `${sname}_${name}` : name);
            return { ok: true, where: `다운로드/${sname ? `${sname}_${name}` : name}` };
        }
        return { ok: false };
    }

    return { supported, load, choose, clear, status, warm, save, download };
})();


// ── data/import2.js ──
// Import2 — 2.0(11/23~11/24에 잠깐 올라갔던 전면 개편판)에서 새로 만든 삽화를 한 번만 가져온다.
// 2.0은 'crack-painter-2' 저장소에 따로 보관했다. 예전 삽화를 복사해 둔 것(legacy)은 원래 자리에 그대로 있으니 건너뛴다.
const Import2 = (() => {
    'use strict';
    const FLAG = 'cp_imported_v2';

    const done = r => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });

    async function exists() {
        if (!indexedDB.databases) return false;
        return (await indexedDB.databases()).some(d => d.name === 'crack-painter-2');
    }

    function openOld() {
        return new Promise((resolve, reject) => {
            const r = indexedDB.open('crack-painter-2');
            r.onupgradeneeded = () => r.transaction.abort();      // 없으면 만들지 않는다
            r.onsuccess = () => resolve(r.result);
            r.onerror = () => reject(r.error);
        });
    }

    // 2.0이 보낸 내용으로 스튜디오 상태를 만든다 (리롤·프롬프트 불러오기가 같은 그림을 다시 만들게)
    function stateFrom(shot) {
        const sent = shot.sent || {};
        const counts = Tags.split(sent.base).filter(t => Tags.kind(t) === 'count');
        return {
            title: shot.title || '', moment: '', paragraph: shot.para || 0,
            style: { pos: sent.base || '', neg: sent.baseNeg || '' },
            scene: { tags: '', caption: '', count: Tags.join(counts) },
            chars: (sent.chars || []).map((c, i) => ({ id: `v2_${i}`, source: 'extra', name: c.name || `인물 ${i + 1}`, aliases: [], look: c.prompt || '', action: '', caption: '', uc: c.neg || '', position: c.center || null, enabled: true })),
            neg: ''
        };
    }

    async function run() {
        if (GM_getValue(FLAG, false)) return 0;
        let moved = 0;
        try {
            if (await exists()) {
                const db = await openOld();
                const shots = db.objectStoreNames.contains('shots') ? await done(db.transaction('shots').objectStore('shots').getAll()) : [];
                db.close();
                for (const shot of shots.filter(x => !x.legacy && x.blob && x.room && x.msg).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))) {
                    const messageKey = `msg_${Site.fingerprint(shot.msg)}`;
                    const rec = (await Vault.record(shot.room, messageKey)) || { roomId: shot.room, messageKey, history: [], index: 0, paragraph: shot.para || 0, title: shot.title || '', roomName: shot.roomName || '' };
                    const sent = shot.sent || {};
                    rec.history.push({
                        imageId: await Vault.saveImage(shot.blob),
                        seed: shot.seed,
                        model: Models.ALL[shot.model] ? shot.model : Models.DEFAULT,
                        gen: { ...Nai.GEN_DEFAULTS, size: 'landscape', ucPreset: 2, qualityV5: 'none' },
                        state: stateFrom(shot),
                        sent: { base: sent.base || '', negative: sent.baseNeg || '', chars: (sent.chars || []).map(c => ({ name: c.name, prompt: c.prompt, uc: c.neg || '' })) },
                        createdAt: shot.createdAt || Date.now()
                    });
                    rec.index = rec.history.length - 1;
                    await Vault.saveRecord(rec);
                    moved += 1;
                }
            }
        } catch (e) {
            console.warn('[크랙 페인터] 2.0 삽화 가져오기 실패', e);
            return 0;    // 다음에 다시 시도
        }
        GM_setValue(FLAG, true);
        if (moved) Kit.toast({ title: `2.0에서 만든 삽화 ${moved}장을 가져왔어`, kind: 'ok', body: '채팅과 삽화 갤러리에서 볼 수 있어.' });
        return moved;
    }

    return { run, stateFrom };
})();


// ── ui/kit.js ──
// Kit — 화면 부품: Shadow DOM 무대, 테마, 아이콘, 창, 팝오버, 알림, 크게 보기, 작은 컨트롤.
const Kit = (() => {
    'use strict';

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const attr = (name, on) => (on ? ` ${name}` : '');

    const svg = (paths, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${paths}</svg>`;
    const icon = {
        art: svg('<path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M4.5 17.5 9 13l3.5 3.5 2-2 5 4.5"/><circle cx="9" cy="8.8" r="1.4"/><path d="M18 2.6l.85 2.05 2.05.85-2.05.85L18 8.4l-.85-2.05-2.05-.85 2.05-.85z" fill="currentColor" stroke-width="1"/>'),
        bolt: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
        again: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
        back: svg('<path d="m15 18-6-6 6-6"/>'),
        next: svg('<path d="m9 18 6-6-6-6"/>'),
        save: svg('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
        bin: svg('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>'),
        pen: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
        cog: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
        close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 'stroke-width="3"'),
        add: svg('<path d="M12 5v14M5 12h14"/>'),
        magic: svg('<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
        info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5v.5"/>'),
        warn: svg('<path d="M12 3 2 20h20z"/><path d="M12 10v4"/><path d="M12 17v.5"/>'),
        photo: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>'),
        key: svg('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9"/><path d="m17 6 3 3"/><path d="m15 8 2 2"/>'),
        person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
        palette: svg('<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
        sliders: svg('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
        house: svg('<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>'),
        disk: svg('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
        check: svg('<path d="m5 12 5 5 9-10"/>', 'stroke-width="2.4"'),
        chevron: svg('<path d="m9 6 6 6-6 6"/>', 'stroke-width="2.6"'),
        pin: svg('<path d="m5 12 5 5 9-10"/>', 'stroke-width="3.4"'),
        stack: svg('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
        copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
        paste: svg('<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>'),
        upload: svg('<path d="M12 15V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>')
    };

    // ── 무대 (Shadow DOM) ─────────────────────────────────
    let host = null;
    let stage = null;
    let shell = null;
    let notices = null;

    function mount() {
        if (shell?.isConnected) return shell;
        host = document.createElement('div');
        host.id = 'kp-host';
        const shadow = host.attachShadow({ mode: 'open' });
        const style = document.createElement('style');
        style.textContent = SHELL_CSS;
        shell = document.createElement('div');
        shell.className = 'shell';
        stage = document.createElement('div');
        stage.className = 'stage-layer';
        notices = document.createElement('div');
        notices.className = 'notices';
        shell.append(stage, notices);
        shadow.append(style, shell);
        document.body.append(host);
        followTheme();
        const watch = new MutationObserver(followTheme);
        for (const el of [document.body, document.documentElement]) watch.observe(el, { attributes: true, attributeFilter: ['data-theme', 'class'] });
        matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', followTheme);
        return shell;
    }

    function followTheme() {
        shell?.classList.toggle('dark', Site.theme() === 'dark');
    }

    function pageStyle() {
        if (document.getElementById('kp-page-style')) return;
        const st = document.createElement('style');
        st.id = 'kp-page-style';
        st.textContent = PAGE_CSS;
        document.head.append(st);
    }

    // ── 창 ──────────────────────────────────────────────
    const windows = new Map();
    const topWindow = () => [...windows.values()].pop();
    const isTyping = el => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);

    const trafficLights = (zoom = true) => `<div class="traffic"><i class="t-close" data-light="close" aria-label="닫기"></i><i class="t-off"></i><i class="${zoom ? 't-zoom' : 't-off'}" data-light="${zoom ? 'zoom' : ''}" aria-label="크게"></i></div>`;

    /** sidebar: 창 위 제목 줄 없이 몸통이 스스로 제목 줄을 그린다(설정 창). */
    function window_({ id, cls = '', title = '', sub = '', sidebar = false, onClose }) {
        mount();
        if (windows.has(id)) {
            const w = windows.get(id);
            w.raise();
            return w;
        }
        const scrim = document.createElement('div');
        scrim.className = 'scrim';
        const el = document.createElement('div');
        el.className = `window ${cls}`;
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', title);
        el.innerHTML = `${sidebar ? '' : `
            <header class="chrome" data-drag>
              <div class="chrome-l">${trafficLights()}</div>
              <div class="chrome-c"><b></b><small></small></div>
              <div class="chrome-r"></div>
            </header>`}<div class="window-body"></div>`;
        stage.append(scrim, el);

        const onKey = ev => {
            if (topWindow() !== win || ev.key !== 'Escape' || ev.target.closest?.('.popover')) return;
            ev.stopPropagation();
            if (closeMenu()) return;
            // 입력하던 중이면 창은 그대로 두고 입력칸에서만 빠져나온다
            const target = ev.composedPath?.()[0];
            if (isTyping(target)) { target.blur(); return; }
            win.close();
        };

        const win = {
            id, el,
            body: el.querySelector('.window-body'),
            title(text, subtitle = '') {
                const b = el.querySelector('.chrome-c b');
                const s = el.querySelector('.chrome-c small');
                if (b) b.textContent = text;
                if (s) { s.textContent = subtitle; s.classList.toggle('hide', !subtitle); }
            },
            right(html) { const r = el.querySelector('.chrome-r'); if (r) r.innerHTML = html; },
            raise() { stage.append(scrim, el); windows.delete(id); windows.set(id, win); },
            close() {
                if (windows.get(id) !== win) return;
                windows.delete(id);
                el.remove();
                scrim.remove();
                document.removeEventListener('keydown', onKey, true);
                onClose?.();
            }
        };
        win.title(title, sub);

        el.addEventListener('click', ev => {
            const light = ev.target.closest('[data-light]')?.dataset.light;
            if (light === 'close') win.close();
            else if (light === 'zoom') el.classList.toggle('is-zoomed');
        });
        scrim.addEventListener('click', () => win.close());
        document.addEventListener('keydown', onKey, true);
        dragByTitle(el);
        requestAnimationFrame(() => {
            const r = el.getBoundingClientRect();
            el.style.left = `${Math.max(8, (innerWidth - r.width) / 2)}px`;
            el.style.top = `${Math.max(8, (innerHeight - r.height) / 2 - 10)}px`;
        });
        windows.set(id, win);
        return win;
    }

    function dragByTitle(el) {
        const interactive = 'button, input, select, textarea, a, .traffic, .segmented';
        el.addEventListener('pointerdown', ev => {
            if (!ev.target.closest('[data-drag]') || ev.target.closest(interactive) || el.classList.contains('is-zoomed') || innerWidth <= 760) return;
            const r = el.getBoundingClientRect();
            const ox = ev.clientX - r.left;
            const oy = ev.clientY - r.top;
            const move = e => {
                el.style.left = `${Math.min(innerWidth - 80, Math.max(120 - r.width, e.clientX - ox))}px`;
                el.style.top = `${Math.min(innerHeight - 40, Math.max(0, e.clientY - oy))}px`;
            };
            const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
            addEventListener('pointermove', move);
            addEventListener('pointerup', up);
        });
        el.addEventListener('dblclick', ev => {
            if (ev.target.closest('[data-drag]') && !ev.target.closest(interactive)) el.classList.toggle('is-zoomed');
        });
    }

    // ── 누른 자리에서 한 번 더 눌러 확인 (3초 안) ─────────────
    function confirmTap(btn, label = '한 번 더') {
        if (btn.dataset.armed) {
            clearTimeout(btn.kpTimer);
            delete btn.dataset.armed;
            btn.classList.remove('is-armed');
            btn.innerHTML = btn.kpHtml;
            return true;
        }
        btn.dataset.armed = '1';
        btn.kpHtml = btn.innerHTML;
        btn.classList.add('is-armed');
        btn.innerHTML = `${icon.bin}<span>${esc(label)}</span>`;
        btn.kpTimer = setTimeout(() => {
            delete btn.dataset.armed;
            btn.classList.remove('is-armed');
            btn.innerHTML = btn.kpHtml;
        }, 3000);
        return false;
    }

    // ── 팝오버 ──────────────────────────────────────────
    let popover = null;
    function closeMenu() {
        const el = popover;
        if (!el) return false;
        popover = null;
        el.remove();
        el.kpCancel?.();
        return true;
    }

    function showPopover(anchor, cls, html) {
        closeMenu();
        mount();
        const el = document.createElement('div');
        el.className = `popover ${cls}`;
        el.innerHTML = html;
        stage.append(el);
        const a = anchor.getBoundingClientRect();
        const p = el.getBoundingClientRect();
        el.style.left = `${Math.max(8, Math.min(innerWidth - p.width - 8, a.left))}px`;
        el.style.top = `${a.bottom + 4 + p.height > innerHeight ? Math.max(8, a.top - p.height - 4) : a.bottom + 4}px`;
        popover = el;
        return el;
    }

    // 팝오버 바깥을 누르면 닫는다 (여는 클릭은 건너뛰도록 다음 틱부터)
    function closeOnOutside(el, onOutside) {
        setTimeout(() => {
            const off = ev => {
                if (popover === el && ev.composedPath().includes(el)) return;
                document.removeEventListener('pointerdown', off, true);
                if (popover === el) onOutside();
            };
            document.addEventListener('pointerdown', off, true);
        });
    }

    /** items: [{label, sub, value} | {header} | {sep:true}] */
    function menu(anchor, items, onPick) {
        const el = showPopover(anchor, '', items.map((it, i) => {
            if (it.sep) return '<hr>';
            if (it.header) return `<div class="popover-head">${esc(it.header)}</div>`;
            return `<button data-i="${i}"><span class="fill">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span></button>`;
        }).join(''));
        el.addEventListener('click', ev => {
            const i = ev.target.closest('button')?.dataset.i;
            if (i == null) return;
            closeMenu();
            onPick(items[Number(i)]);
        });
        closeOnOutside(el, closeMenu);
    }

    /** 작은 이름 입력 팝오버 → 입력값 또는 null */
    function ask(anchor, { title = '', placeholder = '', value = '', ok = '저장' } = {}) {
        return new Promise(resolve => {
            const el = showPopover(anchor, 'popover-ask', `${title ? `<div class="popover-head">${esc(title)}</div>` : ''}
                <div class="line"><input class="input" placeholder="${esc(placeholder)}" value="${esc(value)}"><button class="button is-primary" data-ok>${esc(ok)}</button></div>`);
            const input = el.querySelector('input');
            let answered = false;
            const answer = v => {
                if (answered) return;
                answered = true;
                if (popover === el) closeMenu();
                resolve(v);
            };
            el.kpCancel = () => answer(null);
            input.focus();
            input.addEventListener('keydown', ev => {
                if (ev.key === 'Enter') { ev.preventDefault(); answer(input.value.trim() || null); }
                if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); answer(null); }
            });
            el.querySelector('[data-ok]').addEventListener('click', () => answer(input.value.trim() || null));
            closeOnOutside(el, () => answer(null));
        });
    }

    // ── 알림 ─────────────────────────────────────────────
    /** toast({ title, body, kind:'info'|'ok'|'err', progress, actions:[{label, primary, onClick}], timeout, onDismiss }) */
    function toast(opts) {
        mount();
        const el = document.createElement('div');
        el.className = 'notice';
        let timer = 0;
        const handle = { el, update, close };

        function update(more = {}) {
            Object.assign(opts, more);
            const kind = opts.kind || 'info';
            const badge = kind === 'err' ? ['is-err', icon.warn] : kind === 'ok' ? ['is-ok', icon.check] : ['', icon.art];
            const acts = opts.actions || [];
            el.innerHTML = `
              <div class="notice-icon ${badge[0]}">${badge[1]}</div>
              <div class="notice-text"><b>${esc(opts.title || '크랙 페인터')}</b>${opts.body ? `<p>${esc(opts.body)}</p>` : ''}
                ${opts.progress ? '<div class="notice-progress"><i></i></div>' : ''}
                ${acts.length ? `<div class="notice-acts">${acts.map((a, i) => `<button class="button${a.primary ? ' is-primary' : ''}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div>` : ''}
              </div>
              <button class="iconbutton is-small notice-x" data-x title="닫기">${icon.close}</button>`;
            clearTimeout(timer);
            const stay = opts.progress || acts.length;
            const ms = opts.timeout ?? (stay ? 0 : kind === 'err' ? 7000 : 3200);
            if (ms) timer = setTimeout(close, ms);
        }

        function close() {
            clearTimeout(timer);
            el.classList.add('is-leaving');
            setTimeout(() => el.remove(), 200);
        }

        el.addEventListener('click', ev => {
            if (ev.target.closest('[data-x]')) { opts.onDismiss?.(); close(); return; }
            const i = ev.target.closest('[data-i]')?.dataset.i;
            if (i == null) return;
            const a = opts.actions[Number(i)];
            if (a.keepOpen !== true) close();
            a.onClick?.();
        });
        update();
        notices.prepend(el);
        return handle;
    }

    function lightbox(src) {
        mount();
        const el = document.createElement('div');
        el.className = 'fullview';
        const img = document.createElement('img');
        img.alt = '';
        img.src = src;
        el.append(img);
        const leave = () => { el.remove(); document.removeEventListener('keydown', onKey, true); };
        const onKey = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); leave(); } };
        el.addEventListener('click', leave);
        document.addEventListener('keydown', onKey, true);
        stage.append(el);
    }

    // ── 작은 컨트롤 (HTML 문자열) ──────────────────────────
    const spinner = () => `<div class="spinner">${Array.from({ length: 8 }, (_, i) => `<i style="transform:rotate(${i * 45}deg);animation-delay:${(i - 8) / 8}s"></i>`).join('')}</div>`;

    const seg = (name, choices, value, cls = '') => `<div class="segmented ${cls}" data-seg="${esc(name)}">${choices.map(([v, label]) => `<button type="button" data-v="${esc(v)}"${String(v) === String(value) ? ' class="is-on"' : ''}>${esc(label)}</button>`).join('')}</div>`;

    const options = (choices, value) => choices.map(([v, label]) => `<option value="${esc(v)}"${attr('selected', String(v) === String(value))}>${esc(label)}</option>`).join('');

    const toggle = (name, on) => `<label class="toggle"><input type="checkbox" data-sw="${esc(name)}"${attr('checked', on)}><span></span></label>`;

    return { esc, icon, mount, pageStyle, window: window_, windows, menu, closeMenu, confirmTap, ask, toast, lightbox, spinner, seg, options, toggle };
})();


// ── app/engine.js ──
// Engine — 분석 → 생성 → 기록 저장 흐름과 오류 안내.
const Engine = (() => {
    'use strict';
    const HISTORY_LIMIT = 20;              // 답변 하나에 남기는 그림 수
    const running = new Map();             // messageKey → { controller }
    const copy = v => JSON.parse(JSON.stringify(v ?? null));

    // ── 그림 주소 (Blob URL) ───────────────────────────
    const urls = new Map();
    async function imageUrl(id) {
        if (!id) return '';
        if (!urls.has(id)) {
            const blob = await Vault.image(id);
            if (!blob) return '';
            urls.set(id, URL.createObjectURL(blob));
        }
        return urls.get(id);
    }
    function forget(id) {
        if (urls.has(id)) URL.revokeObjectURL(urls.get(id));
        urls.delete(id);
    }
    function forgetAll() {
        for (const u of urls.values()) URL.revokeObjectURL(u);
        urls.clear();
    }

    // ── 지금 방의 기록 (다른 탭이 바꾸면 BroadcastChannel로 알림이 온다) ──
    let book = { roomId: null, map: new Map(), loading: null };
    function records(roomId = Site.room()) {
        if (book.roomId !== roomId || !book.loading) {
            const b = { roomId, map: new Map(), loading: null };
            b.loading = Vault.roomList(roomId)
                .then(list => { for (const r of list) b.map.set(r.messageKey, r); return b.map; })
                .catch(() => b.map);
            book = b;
        }
        return book.loading;
    }
    Prefs.subscribe(what => {
        if (what === `records:${book.roomId}`) {
            book.loading = null;
            records().then(() => Inline.scan());
        }
        if (what === 'settings') Studio.prefsChanged();
    });

    // ── 오류 ───────────────────────────────────────────
    function report(err, title = '실패했어') {
        if (err?.name === 'AbortError') { Kit.toast({ title: '취소했어' }); return; }
        console.error('[크랙 페인터]', err, err?.diag || '');
        const actions = [];
        if (err?.pane) actions.push({ label: '설정 열기', primary: true, onClick: () => Settings.open(err.pane) });
        if (err?.diag || err?.body) actions.push({ label: '자세히', onClick: () => details(title, err) });
        Kit.toast({ title, body: err?.message || String(err), kind: 'err', actions, timeout: actions.length ? 0 : 8000 });
    }

    // 서버 원문과 보낸 요청 요약 (키는 넣지 않는다)
    function details(title, err) {
        const text = [
            `[${err.service || '오류'}] HTTP ${err.status || '-'}`,
            err.message,
            '',
            '── 서버 응답 원문 ──',
            String(err.body || '(없음)').slice(0, 3000),
            ...(err.diag ? ['', '── 보낸 요청 요약 ──', err.diag] : [])
        ].join('\n');
        const w = Kit.window({ id: 'error-detail', cls: 'errors', title: '오류 자세히', sub: title });
        w.body.innerHTML = `<div class="errors-text scroll"><pre>${Kit.esc(text)}</pre></div>
          <div class="errors-foot line"><span class="dim small fill">API 키는 들어 있지 않아.</span><button class="button is-primary" data-copy>복사</button></div>`;
        w.body.querySelector('[data-copy]').addEventListener('click', async ev => {
            try { await navigator.clipboard.writeText(text); ev.target.textContent = '복사했어'; } catch (_) { ev.target.textContent = '복사 실패'; }
        });
    }

    // ── 분석 ───────────────────────────────────────────
    /** 그릴 인원: 이 방 설정이 있으면 그것, 없으면 전체 설정. 1명일 때 그릴 인물(focus)은 방 설정. */
    function castFor(roomId, s = Prefs.get()) {
        const r = s.rooms?.[roomId] || {};
        const setting = r.people && r.people !== 'default' ? r.people : s.scene.people;
        const chars = Prefs.cast(roomId, s);
        return { people: setting === 'auto' ? 0 : Number(setting) || 0, focus: chars.find(c => c.id === r.focus) || null, chars };
    }

    function limit(state, people, focus) {
        if (!people) return state;
        if (focus) {
            const at = state.chars.findIndex(c => c.id === focus.id);
            if (at > 0) state.chars.unshift(...state.chars.splice(at, 1));
        }
        state.chars.forEach((c, i) => { if (i >= people) c.enabled = false; });
        return state;
    }

    function cameraFor(roomId, s = Prefs.get()) {
        const r = s.rooms?.[roomId] || {};
        return r.camera && r.camera !== 'default' ? r.camera : (s.scene.camera || 'pov');
    }

    function inputFor(markdown, { fixedParagraph, request } = {}) {
        const s = Prefs.get();
        const roomId = Site.room();
        const { people, focus, chars } = castFor(roomId, s);
        return {
            people, focus, characters: chars, allCharacters: s.characters,
            note: s.rooms?.[roomId]?.note || '',
            context: Site.history(markdown, Number(s.ui.contextTurns) || 4),
            paragraphs: Site.paragraphs(markdown),
            fixedParagraph, request,
            camera: cameraFor(roomId, s)
        };
    }

    async function analyze(markdown, opts = {}, signal) {
        const s = Prefs.get();
        const input = inputFor(markdown, opts);
        if (!input.paragraphs.length) throw new Error('이 답변에서 문단을 찾지 못했어.');
        const style = Prefs.styleFor('', s);
        if (s.analyzer.provider === 'none') {
            // 분석 AI 없이: 등록 인물만 넣은 빈 장면. 장면 태그는 스튜디오에서 직접 쓴다.
            const who = input.focus ? [input.focus] : input.characters;
            const plan = { insertAfterParagraph: input.paragraphs.length - 1, characters: who.map(c => ({ id: c.id, name: c.name })) };
            return Plan.applyCamera(limit(Plan.toState(plan, input.characters, style), input.people || 1, input.focus), input.camera);
        }
        const plan = await Analyst.run(input, { prefs: s, keys: Prefs.keys(), signal });
        const state = Plan.applyCamera(limit(Plan.clean(Plan.toState(plan, input.characters, style, s.characters)), input.people, input.focus), input.camera);
        state.paragraph = Number.isInteger(opts.fixedParagraph) ? opts.fixedParagraph : Math.min(state.paragraph, input.paragraphs.length - 1);
        return state;
    }

    /** 현재 스튜디오 프롬프트를 AI 수정 요청으로 다듬는다 (기존 인물·외형·스타일·문단 위치 유지). */
    async function refine(currentState, request, signal) {
        const s = Prefs.get();
        if (s.analyzer.provider === 'none') throw Object.assign(new Error('장면 분석 AI가 꺼져 있어. 설정 → 연결에서 AI를 켜 줘.'), { pane: 'api' });
        const roomId = Site.room();
        const { people, focus, chars } = castFor(roomId, s);
        const camera = cameraFor(roomId, s);
        const plan = await Analyst.refine({
            state: currentState,
            request,
            characters: chars.length ? chars : s.characters.slice(0, 20),
            note: s.rooms?.[roomId]?.note || '',
            camera
        }, { prefs: s, keys: Prefs.keys(), signal });

        // 기존 스튜디오 캐릭터의 id·외형·UC를 우선 보존하고 행동·표정·문장·의상 변경만 반영
        const prevChars = currentState?.chars || [];
        const lib = [...prevChars.map(c => ({ id: c.id, name: c.name, aliases: c.aliases || [], look: c.look, outfit: '', uc: c.uc || '' })), ...chars];
        const next = Plan.toState(plan, lib, currentState?.style || s.style, s.characters);
        next.chars = next.chars.map(c => {
            const matchedPrev = prevChars.find(p => p.id === c.id || (p.name && p.name === c.name));
            if (matchedPrev) {
                const rawItem = (plan.characters || []).find(it => it.id === matchedPrev.id || it.name === matchedPrev.name);
                const outfitMode = String(rawItem?.outfit?.mode || 'keep').toLowerCase();
                const saved = s.characters.find(x => x.id === matchedPrev.id);
                const nextLook = outfitMode === 'keep'
                    ? matchedPrev.look
                    : saved ? Plan.dress(saved, rawItem?.outfit, c.action) : c.look;
                return {
                    ...matchedPrev,
                    look: nextLook,
                    action: c.action,
                    caption: c.caption,
                    position: c.position || matchedPrev.position,
                    enabled: matchedPrev.enabled !== false
                };
            }
            return c;
        });
        next.paragraph = currentState?.paragraph ?? 0;
        next.scene.count = currentState?.scene?.count || '';
        next.neg = currentState?.neg || '';
        return Plan.applyCamera(limit(Plan.clean(next), people, focus), camera);
    }

    // ── 생성 → 저장 → 채팅에 표시 ───────────────────────
    async function generate({ roomId, messageKey, markdown, state, model, gen, signal }) {
        const assembled = Compose.build(state, model);
        if (!assembled.base && !assembled.chars.length) throw new Error('프롬프트가 비어 있어.');
        const story = await Site.story();
        const { blob, seed } = await Nai.draw({ assembled, gen, apiKey: Prefs.keys().naiKey, seed: gen.seed, signal });
        const imageId = await Vault.saveImage(blob);
        Disk.save(blob, { title: state.title, seed, story }).catch(() => {});

        const rec = (await Vault.record(roomId, messageKey)) || { roomId, messageKey, history: [], index: 0 };
        rec.paragraph = state.paragraph ?? rec.paragraph ?? 0;
        rec.title = state.title || rec.title || '';
        const here = roomId === Site.room();
        if (here) rec.roomName = story.name || Site.roomTitle();
        rec.history.push({
            imageId, seed, model, gen: copy(gen), state: copy(state),
            sent: {
                base: assembled.base,
                negative: Nai.negative(assembled.baseNeg, model, gen.ucPreset),
                chars: assembled.chars.map(({ name, prompt, uc }) => ({ name, prompt, uc }))
            },
            createdAt: Date.now()
        });
        while (rec.history.length > HISTORY_LIMIT) {
            const oldest = rec.history.shift();
            await Vault.dropImage(oldest.imageId).catch(() => {});
            forget(oldest.imageId);
        }
        rec.index = rec.history.length - 1;
        await Vault.saveRecord(rec);
        (await records(roomId)).set(messageKey, rec);
        if (here) {
            const md = markdown?.isConnected ? markdown : Site.byKey(messageKey);
            if (md) await Inline.render(md, rec);
        }
        return { rec, blob, seed, assembled };
    }

    const genPrefs = () => { const s = Prefs.get(); return { model: s.model, gen: { ...s.gen } }; };

    /** 시작 전에 필요한 키가 다 있는지. 없으면 설정의 그 칸을 바로 연다. */
    function ready() {
        const s = Prefs.get();
        const k = Prefs.keys();
        const need = [];
        if (!k.naiKey) need.push('NovelAI 토큰');
        if (s.analyzer.provider === 'gemini' && !k.geminiKey) need.push('Gemini 키');
        if (s.analyzer.provider === 'claude' && !k.claudeKey) need.push('Claude 키');
        if (s.analyzer.provider === 'deepseek' && !k.deepseekKey) need.push('DeepSeek 키');
        if (!need.length) return true;
        Settings.open('api');
        Kit.toast({ title: '시작하려면 키가 필요해', body: `빠진 것: ${need.join(', ')}. 분석 AI 없이 쓰려면 '사용할 AI'를 '안 씀'으로 바꿔.`, timeout: 7000 });
        return false;
    }

    /** 스튜디오의 엑스트라 칸을 등록 인물로 저장하고 이 방에서 켠다 → 새 id */
    function adopt(slot) {
        const id = Prefs.newId('ch');
        const roomId = Site.room();
        Prefs.edit(d => {
            d.characters.push({ id, name: slot.name, aliases: [], look: slot.look || '', outfit: '', uc: slot.uc || '' });
            if (roomId) { const r = Prefs.room(d, roomId); r.chars = [...new Set([...(r.chars || []), id])]; }
        });
        return id;
    }

    function begin(messageKey) {
        const controller = new AbortController();
        running.set(messageKey, { controller });
        return controller;
    }

    /** ⚡ 바로 생성: 분석과 생성을 알림 하나로 */
    async function quick(markdown) {
        if (!ready()) return;
        const roomId = Site.room();
        const messageKey = Site.keyOf(markdown);
        if (running.has(messageKey)) { Kit.toast({ title: '이미 만들고 있어', body: '이 답변의 삽화를 생성 중이야.' }); return; }
        Disk.warm();
        const controller = begin(messageKey);
        Inline.markRunning(messageKey, true);
        const t = Kit.toast({ title: '장면 분석 중', body: '어떤 순간을 그릴지 고르고 있어.', progress: true, actions: [{ label: '취소', onClick: () => controller.abort() }] });
        try {
            const state = await analyze(markdown, {}, controller.signal);
            t.update({ title: '그리는 중', body: state.title || state.moment || 'NovelAI에 요청했어.' });
            await generate({ roomId, messageKey, markdown, state, ...genPrefs(), signal: controller.signal });
            t.close();
            Kit.toast({ title: '삽화 완성', body: state.title || '', kind: 'ok' });
        } catch (err) {
            t.close();
            report(err, '삽화를 만들지 못했어');
        } finally {
            running.delete(messageKey);
            Inline.markRunning(messageKey, false);
        }
    }

    /** ↻ 지금 보이는 그림의 프롬프트 그대로, 시드만 새로 */
    async function reroll(messageKey) {
        if (running.has(messageKey)) return;
        const roomId = Site.room();
        const rec = (await records(roomId)).get(messageKey);
        const shown = rec?.history?.[rec.index];
        if (!shown) return;
        Disk.warm();
        const controller = begin(messageKey);
        Inline.busy(messageKey, true);
        try {
            const freshState = { ...copy(shown.state), style: Prefs.styleFor() };
            const gp = genPrefs();
            await generate({ roomId, messageKey, markdown: Site.byKey(messageKey), state: freshState, model: gp.model, gen: { ...shown.gen, seed: '' }, signal: controller.signal });
        } catch (err) {
            report(err, '리롤 실패');
        } finally {
            running.delete(messageKey);
            Inline.busy(messageKey, false);
        }
    }

    /** 기록에서 그림 한 장 지우기. 마지막 장이면 기록째 지운다. */
    async function removeShot(roomId, messageKey, index) {
        // 다른 방 기록(갤러리 '전체')을 지울 때는 지금 방 캐시를 건드리지 않는다
        const map = roomId === Site.room() ? await records(roomId) : null;
        const rec = map?.get(messageKey) || (await Vault.record(roomId, messageKey));
        if (!rec) return;
        const [gone] = rec.history.splice(index, 1);
        if (gone) { await Vault.dropImage(gone.imageId).catch(() => {}); forget(gone.imageId); }
        if (!rec.history.length) {
            await Vault.dropRecord(roomId, messageKey);
            map?.delete(messageKey);
            Inline.figureOf(messageKey)?.remove();
        } else {
            rec.index = Math.min(rec.index, rec.history.length - 1);
            await Vault.saveRecord(rec);
            const md = Site.byKey(messageKey);
            if (md) Inline.render(md, rec);
        }
        Studio.recordChanged(messageKey);
    }

    function downloadShot(blob, title, seed) {
        Disk.download(blob, `crack-painter_${(title || 'scene').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 40)}_${seed}.png`);
    }

    return { running, copy, imageUrl, forgetAll, records, report, analyze, refine, generate, genPrefs, ready, adopt, begin, quick, reroll, removeShot, downloadShot };
})();


// ── app/inline.js ──
// Inline — 채팅 화면 안: 답변 아래 버튼 두 개, 답변 사이 삽화, 오른쪽 메뉴 두 줄, 화면 감시.
const Inline = (() => {
    'use strict';
    const { esc, icon } = Kit;

    // ── 켜기/끄기 (이 브라우저에만) ────────────────────
    function enabled() {
        try { return localStorage.getItem('cp_enabled') !== 'off'; } catch (_) { return true; }
    }
    function setEnabled(on) {
        try { localStorage.setItem('cp_enabled', on ? 'on' : 'off'); } catch (_) { /* 저장 못 해도 이번엔 적용 */ }
        document.body.classList.toggle('kp-off', !on);
        scan();
    }

    // ── 채팅 속 삽화 ────────────────────────────────────
    function toolbar(rec) {
        const n = rec.history.length;
        const i = rec.index;
        const b = (act, title, svg, off = false) => `<button data-kp="${act}" title="${title}"${off ? ' disabled' : ''}>${svg}</button>`;
        return [
            b('prev', '이전', icon.back, i <= 0),
            `<span class="kp-count">${i + 1} / ${n}</span>`,
            b('next', '다음', icon.next, i >= n - 1),
            '<span class="kp-divider"></span>',
            b('reroll', '같은 프롬프트로 다시', icon.again),
            b('studio', '스튜디오에서 편집', icon.pen),
            b('save', '저장', icon.save),
            b('delete', '이 장 삭제', icon.bin)
        ].join('');
    }

    async function render(markdown, rec) {
        const shot = rec.history[rec.index];
        if (!shot) { markdown.querySelectorAll(':scope > .kp-figure').forEach(f => f.remove()); return; }
        let fig = markdown.querySelector(':scope > .kp-figure');
        if (!fig) {
            fig = document.createElement('div');
            fig.className = 'kp-figure';
            fig.contentEditable = 'false';
            fig.innerHTML = '<div class="kp-frame"><img alt="" loading="lazy" decoding="async"><div class="kp-tools"></div></div>';
        }
        fig.dataset.key = rec.messageKey;
        const img = fig.querySelector('img');
        const url = await Engine.imageUrl(shot.imageId);
        if (img.getAttribute('src') !== url) img.src = url;
        img.alt = rec.title || '장면 삽화';
        fig.querySelector('.kp-tools').innerHTML = toolbar(rec);
        Site.place(markdown, fig, rec.paragraph);
    }

    const figureOf = key => [...document.querySelectorAll('.kp-figure')].find(f => f.dataset.key === key) || null;

    function busy(key, on) {
        const fig = figureOf(key);
        if (!fig) return;
        fig.querySelector('.kp-busy')?.remove();
        if (!on) return;
        const veil = document.createElement('div');
        veil.className = 'kp-busy';
        veil.textContent = '다시 그리는 중…';
        fig.querySelector('.kp-frame').append(veil);
    }

    async function onFigure(fig, act, btn) {
        const key = fig.dataset.key;
        const roomId = Site.room();
        const rec = (await Engine.records(roomId)).get(key);
        if (!rec) return;
        const md = fig.closest('.wrtn-markdown');
        const shot = rec.history[rec.index];
        switch (act) {
            case 'prev':
            case 'next':
                rec.index = Math.max(0, Math.min(rec.history.length - 1, rec.index + (act === 'next' ? 1 : -1)));
                await Vault.saveRecord(rec);
                if (md) render(md, rec);
                break;
            case 'reroll': Engine.reroll(key); break;
            case 'studio': if (md) Studio.open(md); break;
            case 'save': {
                const blob = await Vault.image(shot.imageId);
                if (blob) Engine.downloadShot(blob, rec.title, shot.seed);
                break;
            }
            case 'delete':
                if (Kit.confirmTap(btn, '삭제')) await Engine.removeShot(roomId, key, rec.index);
                break;
            default:
        }
    }

    document.addEventListener('click', ev => {
        const fig = ev.target.closest?.('.kp-figure');
        if (!fig) return;
        const btn = ev.target.closest('[data-kp]');
        if (btn) {
            ev.preventDefault();
            ev.stopPropagation();
            onFigure(fig, btn.dataset.kp, btn).catch(err => Engine.report(err));
            return;
        }
        if (ev.target.tagName !== 'IMG') return;
        ev.preventDefault();
        ev.stopPropagation();
        // 터치 화면: 첫 탭은 도구 줄만 보이기
        if (matchMedia('(hover: none)').matches && !fig.classList.contains('kp-tapped')) { fig.classList.add('kp-tapped'); return; }
        Kit.lightbox(ev.target.src);
    }, true);

    // ── 답변 아래 버튼 ──────────────────────────────────
    function messageButton(kind, title, svg) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `kp-msg-btn kp-${kind}`;
        b.title = title;
        b.setAttribute('aria-label', title);
        b.innerHTML = svg;
        return b;
    }

    function markRunning(key, on) {
        for (const b of document.querySelectorAll('.kp-msg-btn.kp-quick')) if (b.dataset.key === key) b.classList.toggle('kp-run', on);
    }

    document.addEventListener('click', ev => {
        const btn = ev.target.closest?.('.kp-msg-btn');
        if (!btn) return;
        ev.preventDefault();
        ev.stopPropagation();
        const reply = Site.replies(btn.closest('[data-message-group-id]') || document).find(r => r.footer.contains(btn));
        if (!reply) return;
        if (btn.classList.contains('kp-quick')) Engine.quick(reply.markdown);
        else if (Engine.ready()) Studio.open(reply.markdown);
    }, true);

    function addButtons(footer, key) {
        let slot = footer.children[0];
        if (!slot) {
            slot = document.createElement('div');
            slot.className = 'flex items-center space-x-3';
            footer.prepend(slot);
        }
        if (!slot.querySelector('.kp-studio')) slot.prepend(messageButton('studio', '삽화 스튜디오', icon.art), messageButton('quick', '바로 삽화 생성', icon.bolt));
        for (const b of slot.querySelectorAll('.kp-msg-btn')) b.dataset.key = key;
        slot.querySelector('.kp-quick')?.classList.toggle('kp-run', Engine.running.has(key));
    }

    // ── 오른쪽 메뉴: "상황 이미지 보기" 줄을 본떠 두 줄을 붙인다 ─────────
    //   AI 삽화 (스위치 = 켜고 끄기, 글자 = 설정)   ·   삽화 갤러리
    const MENU_GLYPHS = {
        sparkle: '<path d="M10 2.8l1.95 5.25L17.2 10l-5.25 1.95L10 17.2l-1.95-5.25L2.8 10l5.25-1.95z"/><path d="M18.2 13.2l.95 2.45 2.45.95-2.45.95-.95 2.45-.95-2.45-2.45-.95 2.45-.95z"/><path d="M17.6 2.4l.65 1.55 1.55.65-1.55.65-.65 1.55-.65-1.55-1.55-.65 1.55-.65z"/>',
        frame: '<path fill-rule="evenodd" clip-rule="evenodd" d="M20.2 2.2a1.3 1.3 0 0 1 1.3 1.3v16.7a1.3 1.3 0 0 1-1.3 1.3H3.5a1.3 1.3 0 0 1-1.3-1.3V3.5a1.3 1.3 0 0 1 1.3-1.3zM3.8 19.9h16.1V3.8H3.8z"/><path d="m5.6 17.6 4-5.2 2.9 3.5 1.9-2.3 3.9 4z"/><circle cx="15.6" cy="7.9" r="1.7"/>'
    };
    const SVG_NS = 'http://www.w3.org/2000/svg';

    // 크랙 원래 줄을 복제해서 글자와 아이콘만 바꾼다 (그래야 글자 크기·간격이 크랙과 같다)
    function menuRow(model, cls, label, glyph, withSwitch) {
        const row = model.cloneNode(true);
        row.classList.add('kp-menu-row', cls);
        const textSpan = [...row.querySelectorAll('span')].find(s => !s.querySelector('span') && s.textContent.trim() === '상황 이미지 보기');
        if (textSpan) textSpan.textContent = label;
        const old = row.querySelector('svg');
        if (old) {
            const fresh = document.createElementNS(SVG_NS, 'svg');
            for (const a of ['xmlns', 'fill', 'viewBox', 'width', 'height', 'color', 'class']) if (old.hasAttribute(a)) fresh.setAttribute(a, old.getAttribute(a));
            fresh.innerHTML = MENU_GLYPHS[glyph];
            old.replaceWith(fresh);
        }
        if (!withSwitch) row.querySelector('button[role="switch"]')?.closest('span')?.remove();
        return row;
    }

    function paintSwitch(sw) {
        if (!sw) return;
        const on = enabled();
        const state = on ? 'checked' : 'unchecked';
        sw.setAttribute('aria-checked', String(on));
        sw.setAttribute('data-state', state);
        sw.querySelector('span')?.setAttribute('data-state', state);
    }

    function addMenuRows() {
        const model = Site.menuModelRow();
        if (!model) return;
        const a = model.nextElementSibling;
        if (a?.classList?.contains('kp-row-main') && a.nextElementSibling?.classList?.contains('kp-row-gallery')) return;
        document.querySelectorAll('.kp-menu-row').forEach(r => r.remove());

        const main = menuRow(model, 'kp-row-main', 'AI 삽화', 'sparkle', true);
        const sw = main.querySelector('button[role="switch"]');
        paintSwitch(sw);
        main.addEventListener('click', ev => {
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.target.closest('button[role="switch"]')) { setEnabled(!enabled()); paintSwitch(sw); } else Settings.open();
        }, true);

        const gallery = menuRow(model, 'kp-row-gallery', '삽화 갤러리', 'frame', false);
        gallery.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); Gallery.open(); }, true);

        model.after(main, gallery);
    }

    // ── 화면 훑기 ───────────────────────────────────────
    let scanning = false;
    async function scan() {
        if (scanning) return;
        scanning = true;
        try {
            Kit.pageStyle();
            const on = enabled();
            document.body.classList.toggle('kp-off', !on);
            addMenuRows();
            const roomId = Site.room();
            if (!roomId) return;
            const map = await Engine.records(roomId);
            for (const { markdown, footer } of Site.replies()) {
                const key = Site.keyOf(markdown);
                if (on) addButtons(footer, key);
                const rec = map.get(key);
                const fig = markdown.querySelector(':scope > .kp-figure');
                if (rec?.history?.length) { if (!fig || fig.dataset.key !== key) await render(markdown, rec); }
                else if (fig) fig.remove();
            }
        } catch (e) {
            console.warn('[크랙 페인터] 화면 훑기', e);
        } finally {
            scanning = false;
        }
    }

    let timer = 0;
    const soon = () => { clearTimeout(timer); timer = setTimeout(scan, 180); };

    function start() {
        Kit.pageStyle();
        const warmStory = () => Site.story().then(st => Disk.load(st.id)).catch(() => Disk.load());
        warmStory();
        let path = location.pathname;
        new MutationObserver(changes => {
            if (changes.some(c => !c.target.closest?.(Site.MINE) && c.target.id !== 'kp-host')) soon();
            if (location.pathname !== path) {
                path = location.pathname;
                Engine.forgetAll();
                warmStory();
                soon();
            }
        }).observe(document.body, { childList: true, subtree: true });
        soon();
        setInterval(scan, 4000);
        Import2.run().then(n => { if (n) soon(); });
        try {
            GM_registerMenuCommand?.('설정 열기', () => Settings.open());
            GM_registerMenuCommand?.('삽화 갤러리', () => Gallery.open());
            GM_registerMenuCommand?.('삽화 보이기/숨기기', () => setEnabled(!enabled()));
        } catch (_) { /* 메뉴 없는 관리자 */ }
    }

    return { start, scan, render, figureOf, busy, markRunning, enabled, setEnabled };
})();


// ── app/studio.js ──
// Studio — 답변 하나를 분석해서 칸별로 확인·수정하고 그린다.
// 오른쪽 칸 구성이 NAI 요청 모양 그대로다:
//   베이스 프롬프트 = 스타일(직접 고정) + 장면(AI)   → base_caption
//   캐릭터 프롬프트 = 인물마다 한 칸                 → char_captions[]
const Studio = (() => {
    'use strict';
    const { esc, icon } = Kit;

    let s = null;                 // 열린 스튜디오 하나
    const drafts = new Map();     // 실수로 닫아도 고치던 내용을 메시지별로 기억

    const busy = () => Boolean(s && s.phase !== 'idle');
    const v5 = () => Models.isV5(s.model);
    const swatch = i => `k-${i % 6}`;

    function open(markdown) {
        const messageKey = Site.keyOf(markdown);
        const existing = Kit.windows.get('studio');
        if (s && existing && s.messageKey === messageKey) { existing.raise(); return; }
        if (s) existing?.close();
        const p = Prefs.get();
        s = {
            roomId: Site.room(), messageKey, markdown,
            paragraphs: Site.paragraphs(markdown),
            state: null, model: p.model, gen: { ...p.gen, seed: '' },
            styleEdited: false, dirty: false, restored: false, showMore: false, showGen: false,
            phase: 'idle', phaseText: '', error: '', controller: null,
            rec: null, view: -1, request: ''
        };
        const me = s;
        s.win = Kit.window({
            id: 'studio', cls: 'studio', title: '삽화 스튜디오',
            onClose: () => {
                if (me.phase === 'analyzing') me.controller?.abort();
                if (me.state && me.dirty) drafts.set(me.messageKey, { state: Engine.copy(me.state), gen: { ...me.gen }, styleEdited: me.styleEdited });
                if (s === me) s = null;
            }
        });
        s.win.right(`
            <select class="dropdown" data-model style="width:auto">${Kit.options(Models.list().map(m => [m.id, `NAI ${m.label}`]), s.model)}</select>
            <button class="iconbutton" data-do="gallery" title="삽화 갤러리">${icon.photo}</button>
            <button class="iconbutton" data-do="settings" title="설정">${icon.cog}</button>`);
        wire(s.win.el);
        start(s);
    }

    async function start(me) {
        me.rec = (await Engine.records(me.roomId)).get(me.messageKey) || null;
        if (s !== me) return;
        const shots = me.rec?.history || [];
        if (shots.length) me.view = me.rec.index;
        const draft = drafts.get(me.messageKey);
        if (draft) {
            Object.assign(me, { state: draft.state, styleEdited: draft.styleEdited, dirty: true, restored: true });
            me.gen = { ...me.gen, ...draft.gen };
            draw();
        } else if (shots.length) {
            const shown = shots[me.rec.index];
            me.state = Engine.copy(shown.state);
            me.state.style = Prefs.styleFor();
            me.gen.size = shown.gen?.size || me.gen.size;
            draw();
        } else {
            draw();
            analyze();
        }
    }

    // ── 동작 ───────────────────────────────────────────
    async function analyze(opts = {}) {
        const me = s;
        if (!me || busy()) return;
        me.controller = new AbortController();
        Object.assign(me, { phase: 'analyzing', phaseText: opts.request ? '요청을 반영해 다시 고르는 중' : '어떤 순간을 그릴지 고르는 중', error: '' });
        draw();
        try {
            const before = me.state;
            const next = await Engine.analyze(me.markdown, opts, me.controller.signal);
            if (s !== me) return;
            if (before && me.styleEdited) next.style = before.style;   // 손본 스타일은 재분석해도 남긴다
            Object.assign(me, { state: next, request: '', dirty: true, restored: false });
        } catch (err) {
            if (s !== me) return;
            if (err?.name !== 'AbortError') { me.error = err.message; Engine.report(err, '장면 분석 실패'); }
            if (!me.state) me.state = Plan.toState({ insertAfterParagraph: 0 }, Prefs.cast(me.roomId), Prefs.styleFor());
        } finally {
            if (s === me) { Object.assign(me, { phase: 'idle', controller: null }); draw(); }
        }
    }

    async function refine(andGenerate = false) {
        const me = s;
        if (!me || busy()) return;
        const request = me.request.trim();
        if (!request) {
            Kit.toast({ title: '원하는 수정 내용을 적어 줘', body: '예: 슬픈 눈물이 흐르게, 더 가까이 클로즈업, 조명 어둡게' });
            me.win.el.querySelector('[data-request]')?.focus();
            return;
        }
        if (!me.state) { analyze({ request }); return; }
        if (andGenerate) Disk.warm();
        me.controller = new AbortController();
        Object.assign(me, { phase: 'analyzing', phaseText: '요청대로 프롬프트 조정하는 중', error: '' });
        draw();
        let ok = false;
        try {
            const next = await Engine.refine(me.state, request, me.controller.signal);
            if (s !== me) return;
            Object.assign(me, { state: next, request: '', dirty: true, restored: false });
            ok = true;
        } catch (err) {
            if (s !== me) return;
            if (err?.name !== 'AbortError') { me.error = err.message; Engine.report(err, '프롬프트 수정 실패'); }
        } finally {
            if (s === me) { Object.assign(me, { phase: 'idle', controller: null }); draw(); }
        }
        if (ok && s === me) {
            if (andGenerate) generate();
            else Kit.toast({ title: '요청대로 프롬프트를 고쳤어', kind: 'ok', body: '확인하고 [생성]을 눌러줘.' });
        }
    }

    function reanalyze() {
        const request = s.request.trim();
        if (request && s.state) { refine(false); return; }
        analyze();
    }

    async function generate() {
        const me = s;
        if (!me || busy() || !me.state) return;
        const assembled = Compose.build(me.state, me.model);
        if (!assembled.base && !assembled.chars.length) { Engine.report(new Error('프롬프트가 비어 있어.')); return; }
        if (Engine.running.has(me.messageKey)) { Kit.toast({ title: '이 답변은 이미 생성 중이야' }); return; }
        Disk.warm();
        me.controller = Engine.begin(me.messageKey);
        Object.assign(me, { phase: 'generating', phaseText: 'NovelAI가 그리는 중', error: '' });
        draw();
        try {
            const { rec } = await Engine.generate({
                roomId: me.roomId, messageKey: me.messageKey, markdown: me.markdown,
                state: me.state, model: me.model, gen: { ...me.gen }, signal: me.controller.signal
            });
            drafts.delete(me.messageKey);
            if (s !== me) { Kit.toast({ title: '삽화 완성', kind: 'ok', body: me.state.title || '채팅에 넣었어.' }); return; }
            Object.assign(me, { rec, view: rec.index, dirty: false, restored: false });
        } catch (err) {
            if (s === me && err?.name !== 'AbortError') me.error = err.message;
            Engine.report(err, '생성 실패');
        } finally {
            Engine.running.delete(me.messageKey);
            if (s === me) { Object.assign(me, { phase: 'idle', controller: null }); draw(); }
        }
    }

    // ── 그리기 ─────────────────────────────────────────
    function draw() {
        if (!s) return;
        const st = s.state;
        s.win.title(st?.title || '삽화 스튜디오', s.paragraphs.length ? `문단 ${(st?.paragraph ?? 0) + 1} 뒤에 넣음 · ${Models.get(s.model).label}` : '');
        const keepScroll = s.win.body.querySelector('.panel-scroll')?.scrollTop || 0;
        s.win.body.innerHTML = `${stageHtml()}<div class="panel">${st ? `<div class="panel-scroll scroll">${panelHtml()}</div>${footHtml()}` : '<div class="panel-scroll"></div>'}</div>`;
        const scroller = s.win.body.querySelector('.panel-scroll');
        if (scroller) scroller.scrollTop = keepScroll;
        loadImages();
        s.win.body.querySelectorAll('textarea').forEach(grow);
        update();
    }

    function grow(ta) {
        ta.style.height = 'auto';
        ta.style.height = `${Math.min(260, ta.scrollHeight + 2)}px`;
    }

    async function loadImages() {
        for (const img of s.win.body.querySelectorAll('img[data-img]')) {
            const url = await Engine.imageUrl(img.dataset.img);
            if (url) img.src = url;
        }
    }

    function stageHtml() {
        const shots = s.rec?.history || [];
        const shot = shots[s.view];
        const overlay = busy() ? `<div class="busy"><div class="busy-card">${Kit.spinner()}<b>${esc(s.phaseText)}</b><button class="button" data-do="cancel">취소</button></div></div>` : '';
        const picture = shot
            ? `<img data-img="${esc(shot.imageId)}" alt="">`
            : `<div class="empty-state">${icon.photo}<b>${s.state ? '아직 그림이 없어' : '장면을 읽는 중'}</b><span>${s.state ? '칸별 프롬프트를 확인하고 생성을 눌러줘.' : ''}</span></div>`;
        const strip = shots.length ? `
          <div class="strip scroll">
            ${shots.map((x, i) => `<button class="thumb${i === s.view ? ' is-on' : ''}" data-thumb="${i}" title="${i + 1}번째 · seed ${x.seed}"><img data-img="${esc(x.imageId)}" alt="">${i === s.rec.index ? `<span class="pin" title="채팅에 보이는 그림">${icon.pin}</span>` : ''}</button>`).join('')}
            <div class="strip-tools">
              <button class="iconbutton" data-do="show-in-chat" title="이 그림을 채팅에 표시"${s.view === s.rec.index ? ' disabled' : ''}>${icon.check}</button>
              <button class="iconbutton" data-do="load-prompt" title="이 그림의 프롬프트 불러오기">${icon.stack}</button>
              <button class="iconbutton" data-do="reuse-seed" title="이 그림의 시드 쓰기">${icon.again}</button>
              <button class="iconbutton" data-do="delete-view" title="이 그림 삭제">${icon.bin}</button>
            </div>
          </div>` : '';
        return `<div class="stage"><div class="canvas">${picture}${overlay}</div>${strip}</div>`;
    }

    const sub = (label, note = '') => `<span class="sublabel">${label}${note ? ` <span class="dim">${note}</span>` : ''}</span>`;
    const area = (bind, value, { mono = true, short = false, placeholder = '' } = {}) =>
        `<textarea class="textarea${mono ? ' is-mono' : ''}${short ? ' is-short' : ''}" data-bind="${bind}" spellcheck="false" placeholder="${esc(placeholder)}">${esc(value)}</textarea>`;

    const SAMPLERS = [
        ['k_euler_ancestral', 'Euler Ancestral'], ['k_euler', 'Euler'],
        ['k_dpmpp_2s_ancestral', 'DPM++ 2S Ancestral'], ['k_dpmpp_2m_sde', 'DPM++ 2M SDE'],
        ['k_dpmpp_2m', 'DPM++ 2M'], ['k_dpmpp_sde', 'DPM++ SDE']
    ];
    const NOISES = [['karras', 'Karras'], ['exponential', 'Exponential'], ['polyexponential', 'Polyexponential']];

    function panelHtml() {
        const st = s.state;
        const m = Models.get(s.model);
        const p = Prefs.get();
        const r = s.roomId ? (p.rooms?.[s.roomId] || {}) : {};
        const curCam = r.camera && r.camera !== 'default' ? r.camera : (p.scene.camera || 'pov');
        const curPeople = r.people && r.people !== 'default' ? String(r.people) : String(p.scene.people || 'auto');
        const g = s.gen;
        const isV5 = v5();
        const cfg = isV5 ? g.scaleV5 : g.scaleV45;
        const rescale = isV5 ? g.rescaleV5 : g.rescaleV45;
        const samplerShort = (SAMPLERS.find(([k]) => k === g.sampler)?.[1] || g.sampler).replace('Ancestral', 'A');
        const paraChoices = s.paragraphs.map(x => [x.index, `문단 ${x.index + 1} · ${x.text.slice(0, 34)}${x.text.length > 34 ? '…' : ''}`]);
        const ucChoices = [[2, 'UC 프리셋 없음'], ...Object.keys(Nai.ucTable(s.model)).map(k => [k, `${Nai.UC_NAMES[k]} UC`])];
        return `
        <div class="caption"><span>장면 · AI 수정</span><span class="fill"></span><button class="button is-ghost is-mini" data-do="reanalyze-fresh" title="채팅 답변을 처음부터 새로 분석">${icon.again}처음부터 다시</button></div>
        <div class="card">
          <div class="cell"><span class="cell-label"><b>넣을 위치</b></span><select class="dropdown" data-para style="max-width:240px">${Kit.options(paraChoices, st.paragraph)}</select></div>
          <div class="cell"><span class="cell-label"><b>카메라</b></span>${Kit.seg('camera', [['observer', '3인칭'], ['pov', 'POV'], ['free', '자유']], curCam, 'is-small')}</div>
          <div class="cell"><span class="cell-label"><b>그릴 인원</b></span>${Kit.seg('people', [['auto', '자동'], ['1', '1명'], ['2', '2명'], ['3', '3명']], curPeople, 'is-small')}</div>
          ${st.moment ? `<div class="cell"><span class="cell-label dim">${esc(st.moment)}</span></div>` : ''}
          <div class="cell is-col">
            <input class="input" data-request placeholder="AI에게 수정 부탁 · 예: 슬픈 눈물이 흐르게, 더 가까이, 어두운 조명…" value="${esc(s.request)}">
            <div class="line" style="flex-wrap:wrap">
              <span class="dim small fill">현재 인물·구도 유지하고 원하는 부분만 조정 (Enter)</span>
              <button class="button" data-do="refine">${icon.magic}AI 수정</button>
              <button class="button is-primary" data-do="refine-go">${icon.bolt}수정 후 생성</button>
            </div>
          </div>
        </div>

        <div class="caption"><span>베이스 프롬프트</span><span class="layer-hint">${icon.stack}base_caption · 그림 전체</span><span class="fill"></span><span class="tag" data-tok="base"></span></div>
        <div class="card">
          <div class="block">
            <div class="block-head"><span class="swatch k-style"></span><span class="block-name">스타일</span><span class="dim small">작가 · 화풍 · 퀄리티 — 직접 고정</span>
              <span class="fill"></span>
              <button class="button is-ghost" data-do="preset">프리셋</button>
              <button class="button is-ghost" data-do="save-style" title="모든 장면에 쓰는 기본 스타일로 저장">기본값으로 저장</button>
            </div>
            ${area('style.pos', st.style.pos, { placeholder: 'artist:이름, 화풍 태그…  (캐릭터 칸에 넣은 작가 태그도 여기로 올라와)' })}
          </div>
          <div class="block">
            <div class="block-head"><span class="swatch k-scene"></span><span class="block-name">장면</span><span class="dim small">인원수 · 구도 · 배경 · 조명 — AI</span></div>
            <div class="line"><span class="sublabel" style="width:44px">인원수</span><input class="input is-mono" data-bind="scene.count" placeholder="자동: ${esc(Compose.autoCount(st, s.model) || '없음')}" value="${esc(st.scene.count)}"></div>
            ${area('scene.tags', st.scene.tags, { placeholder: 'cowboy shot, indoors, bedroom, night, lamplight…' })}
            ${isV5 ? `${sub('장면 문장', 'V5 자연어')}${area('scene.caption', st.scene.caption, { mono: false, short: true, placeholder: 'Soft light falls from the window on the left…' })}` : ''}
          </div>
        </div>

        <div class="caption"><span>캐릭터 프롬프트</span><span class="layer-hint">${icon.person}char_captions · 인물마다</span><span class="fill"></span><span class="tag" data-tok="chars"></span></div>
        <div class="card">
          ${st.chars.length ? st.chars.map(charHtml).join('') : '<div class="cell"><span class="cell-label dim">이 장면에 인물 칸이 없어. 배경만 그리거나 아래에서 추가해.</span></div>'}
          <div class="cell is-foot"><button class="button is-ghost is-mini" data-do="add-char" style="margin-left:-6px">${icon.add}인물 추가</button><span class="fill"></span><span class="dim small">${m.label} 최대 ${m.maxChars}명</span></div>
        </div>

        <details class="more" data-more="neg"${s.showMore ? ' open' : ''}><summary class="caption">${icon.chevron}<span>네거티브 · UC</span><span class="dim" style="font-weight:400">필요할 때만</span></summary>
          <div class="card"><div class="block">
            <div class="line"><span class="sublabel fill">기본 네거티브 <span class="dim">스타일과 같이 저장</span></span>
              <select class="dropdown" data-uc style="width:auto">${Kit.options(ucChoices, Nai.ucPick(s.model, s.gen.ucPreset))}</select></div>
            ${area('style.neg', st.style.neg, { short: true, placeholder: 'lowres, bad anatomy…' })}
            ${sub('이 장면만')}
            ${area('neg', st.neg, { short: true })}
          </div></div>
        </details>

        <details class="more" data-more="gen"${s.showGen ? ' open' : ''}><summary class="caption">${icon.chevron}<span>생성 옵션</span><span class="dim" style="font-weight:400" data-gen-sum>${esc(g.steps)}스텝 · CFG ${esc(cfg)} · ${esc(samplerShort)}</span></summary>
          <div class="card">
            <div class="cell is-col">
              <div class="gen-grid">
                <label>스텝<input class="input is-num is-mono" type="number" step="1" data-gen="steps" data-num value="${esc(g.steps)}"></label>
                <label>Guidance<input class="input is-num is-mono" type="number" step="0.1" data-gen="${isV5 ? 'scaleV5' : 'scaleV45'}" data-num value="${esc(cfg)}"></label>
                <label>Rescale<input class="input is-num is-mono" type="number" step="0.01" data-gen="${isV5 ? 'rescaleV5' : 'rescaleV45'}" data-num value="${esc(rescale)}"></label>
              </div>
            </div>
            <div class="cell"><span class="cell-label"><b>샘플러</b></span><select class="dropdown" data-gen="sampler" style="width:auto">${Kit.options(SAMPLERS, g.sampler)}</select></div>
            <div class="cell"><span class="cell-label"><b>노이즈 스케줄</b></span><select class="dropdown" data-gen="noise" style="width:auto">${Kit.options(NOISES, g.noise)}</select></div>
            <div class="cell"><span class="cell-label"><b>퀄리티 태그</b></span>${isV5
                ? Kit.seg('qualityV5', [['none', '없음'], ['light', 'Light'], ['standard', 'Standard']], g.qualityV5, 'is-small')
                : Kit.toggle('qualityV45', g.qualityV45 !== false)}</div>
            <div class="cell"><span class="cell-label"><b>좌우 위치 지정</b><small>2명 이상일 때 좌·중·우 선택</small></span>${Kit.toggle('useCoords', Boolean(g.useCoords))}</div>
          </div>
        </details>

        <div class="hints" data-hints></div>
        <details class="payload"><summary>${icon.chevron}실제로 보내는 내용</summary><pre data-payload></pre></details>`;
    }

    function charHtml(c, i) {
        const off = c.enabled === false;
        const saved = c.source === 'saved';
        return `
          <div class="block${off ? ' is-off' : ''}" data-slot="${i}">
            <div class="block-head">
              <span class="swatch ${swatch(i)}"></span>
              <span class="block-name">${esc(c.name || `인물 ${i + 1}`)}</span>
              <span class="tag ${saved ? 'is-blue' : 'is-orange'}">${saved ? '등록' : '엑스트라'}</span>
              <span class="tag tokens" data-tok="char${i}"></span>
              <span class="fill"></span>
              ${s.gen.useCoords ? Kit.seg(`pos${i}`, [['left', '좌'], ['center', '중'], ['right', '우']], c.position || '', 'is-small') : ''}
              ${saved
                ? `<button class="iconbutton is-small" data-do="reload-look" data-i="${i}" title="저장된 외형으로 되돌리기">${icon.again}</button>`
                : `<button class="button is-ghost" data-do="adopt" data-i="${i}" title="다음 장면부터 같은 외형으로 그리게 캐릭터로 저장">${icon.add}등록</button>`}
              <button class="iconbutton is-small" data-do="copy-char" data-i="${i}" title="이 인물 복사">${icon.copy}</button>
              <button class="iconbutton is-small" data-do="remove-char" data-i="${i}" title="이 칸 빼기">${icon.close}</button>
              ${Kit.toggle(`char${i}`, !off)}
            </div>
            <div class="subrow">
              <span class="sublabel fill">외형 · 의상</span>
              <button class="button is-ghost is-mini" data-do="swap-char" data-i="${i}" title="등록된 캐릭터 외형·의상으로 교체 (행동·표정은 유지)">${icon.person}기존 캐 불러오기</button>
            </div>
            ${area(`chars.${i}.look`, c.look, { short: true, placeholder: 'girl, black hair, school uniform…' })}
            ${sub('행동 · 표정 · 자세', 'AI')}
            ${area(`chars.${i}.action`, c.action, { short: true, placeholder: 'sitting, looking at viewer…' })}
            ${v5() ? `${sub('인물 문장', 'V5')}${area(`chars.${i}.caption`, c.caption, { mono: false, short: true })}` : ''}
            ${s.showMore || c.uc ? `${sub('UC')}<input class="input is-mono" data-bind="chars.${i}.uc" spellcheck="false" value="${esc(c.uc)}">` : ''}
          </div>`;
    }

    function footHtml() {
        const mac = /Mac/.test(navigator.platform);
        return `
          <div class="panel-foot">
            <div class="gauge" data-gauge></div>
            <div class="line">
              ${Kit.seg('size', Object.entries(Nai.SIZES).map(([k, v]) => [k, v.label]), s.gen.size)}
              <input class="input is-num is-mono" data-seed placeholder="랜덤" title="시드 (비우면 랜덤)" value="${esc(s.gen.seed)}">
              <span class="fill"></span>
              ${busy()
                ? '<button class="button is-large" data-do="cancel">취소</button>'
                : `<button class="button is-primary is-large" data-do="generate">${icon.art}생성<span class="keys">${mac ? '⌘↵' : 'Ctrl+↵'}</span></button>`}
            </div>
          </div>`;
    }

    // 글자를 칠 때마다 전체를 다시 그리지 않고, 계산해서 나오는 부분만 바꾼다
    function update() {
        if (!s?.state) return;
        const out = Compose.build(s.state, s.model);
        const box = s.win.body;
        const b = out.budget;
        const put = (sel, text) => { const el = box.querySelector(sel); if (el) el.textContent = text; };
        put('[data-tok="base"]', `약 ${b.base} 토큰`);
        put('[data-tok="chars"]', `약 ${b.chars} 토큰`);
        s.state.chars.forEach((c, i) => {
            const sent = out.chars.find(x => x.id === (c.id || `c${i}`));
            put(`[data-tok="char${i}"]`, sent ? String(sent.tokens) : '—');
        });
        const count = box.querySelector('[data-bind="scene.count"]');
        if (count && !s.state.scene.count) count.placeholder = `자동: ${Compose.autoCount(s.state, s.model) || '없음'}`;

        const gauge = box.querySelector('[data-gauge]');
        if (gauge) {
            const parts = [['k-style', '스타일', b.parts.style], ['k-scene', '장면', b.parts.scene]];
            if (b.shared) {
                for (const c of out.chars) {
                    const at = s.state.chars.findIndex((x, j) => (x.id || `c${j}`) === c.id);
                    parts.push([swatch(at >= 0 ? at : 0), c.name, c.tokens]);
                }
            }
            gauge.className = `gauge${b.over ? ' is-over' : ''}`;
            gauge.innerHTML = `
              <div class="gauge-bar">${parts.map(([k, , n]) => `<i class="${k}" style="width:${Math.min(100, (n / b.limit) * 100)}%"></i>`).join('')}</div>
              <div class="gauge-legend">${parts.map(([k, name, n]) => `<span class="${k}">${esc(name)} ${n}</span>`).join('')}
                <span class="gauge-total">${b.shared ? '합산' : '베이스'} 약 ${b.shared ? b.used : b.base} / ${b.limit}</span></div>
              ${!b.shared && b.chars ? `<div class="gauge-legend"><span class="dim">V5는 캐릭터 칸(약 ${b.chars})이 베이스 예산과 따로야.</span></div>` : ''}`;
        }

        const hints = box.querySelector('[data-hints]');
        if (hints) {
            const list = [...out.notes];
            if (s.error) list.unshift({ level: 'error', text: s.error });
            if (s.restored) list.unshift({ level: 'info', text: '창을 닫기 전에 고치던 내용을 불러왔어.', act: ['discard-draft', '버리고 처음부터'] });
            hints.innerHTML = list.map(n => `<div class="hint is-${n.level}">${n.level === 'info' ? icon.info : icon.warn}<span class="fill">${esc(n.text)}</span>${n.act ? `<button class="button" data-do="${n.act[0]}">${esc(n.act[1])}</button>` : ''}</div>`).join('');
        }

        const pre = box.querySelector('[data-payload]');
        if (pre) {
            const quality = v5() ? Nai.V5_QUALITY[s.gen.qualityV5] : s.gen.qualityV45 !== false ? '(서버가 퀄리티 태그 추가)' : '';
            pre.innerHTML = [
                `<span class="key">base_caption</span>\n${esc(out.base)}${quality ? `\n<span class="dim">+ ${esc(quality)}</span>` : ''}`,
                ...out.chars.map((c, i) => `<span class="key">char_captions[${i}] · ${esc(c.name)}</span> <span class="dim">(${c.center.x}, ${c.center.y})</span>\n${esc(c.prompt)}${c.uc ? `\n<span class="dim">UC: ${esc(c.uc)}</span>` : ''}`),
                `<span class="key">negative</span>\n${esc(Nai.negative(out.baseNeg, s.model, s.gen.ucPreset))}`
            ].join('\n\n');
        }
    }

    // ── 입력 ───────────────────────────────────────────
    function assign(target, path, value) {
        const keys = path.split('.');
        const last = keys.pop();
        keys.reduce((o, k) => o[k], target)[last] = value;
    }

    function wire(el) {
        el.addEventListener('input', ev => {
            if (!s) return;
            const t = ev.target;
            if (t.dataset.bind) {
                assign(s.state, t.dataset.bind, t.value);
                s.dirty = true;
                if (t.dataset.bind.startsWith('style.')) s.styleEdited = true;
                if (t.tagName === 'TEXTAREA') grow(t);
                update();
            } else if ('request' in t.dataset) {
                s.request = t.value;
            } else if ('seed' in t.dataset) {
                s.gen.seed = t.value.replace(/\D/g, '');
            }
        });
        el.addEventListener('change', ev => {
            if (!s) return;
            const t = ev.target;
            if ('model' in t.dataset) {
                s.model = t.value;
                Prefs.edit(d => { d.model = t.value; });
                draw();
            } else if ('para' in t.dataset) {
                s.state.paragraph = Number(t.value);
                draw();
            } else if ('uc' in t.dataset) {
                s.gen.ucPreset = Number(t.value);
                Prefs.edit(d => { d.gen.ucPreset = Number(t.value); });
                update();
            } else if (t.dataset.gen) {
                const key = t.dataset.gen;
                const val = 'num' in t.dataset ? Number(t.value) : t.value;
                s.gen[key] = val;
                Prefs.edit(d => { d.gen[key] = val; });
                const sum = s.win.body.querySelector('[data-gen-sum]');
                if (sum) {
                    const cfg = v5() ? s.gen.scaleV5 : s.gen.scaleV45;
                    const sName = (SAMPLERS.find(([k]) => k === s.gen.sampler)?.[1] || s.gen.sampler).replace('Ancestral', 'A');
                    sum.textContent = `${s.gen.steps}스텝 · CFG ${cfg} · ${sName}`;
                }
                update();
            } else if (t.dataset.sw === 'qualityV45' || t.dataset.sw === 'useCoords') {
                const key = t.dataset.sw;
                s.gen[key] = t.checked;
                Prefs.edit(d => { d.gen[key] = t.checked; });
                draw();
            } else if (t.dataset.sw?.startsWith('char')) {
                s.state.chars[Number(t.dataset.sw.slice(4))].enabled = t.checked;
                draw();
            }
        });
        el.addEventListener('toggle', ev => {
            if (!s || !ev.target.matches?.('details.more')) return;
            const which = ev.target.dataset.more;
            if (which === 'gen') { s.showGen = ev.target.open; return; }
            if (s.showMore !== ev.target.open) { s.showMore = ev.target.open; draw(); }
        }, true);
        el.addEventListener('keydown', ev => {
            if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') { ev.preventDefault(); generate(); }
            else if (ev.key === 'Enter' && ev.target.dataset && 'request' in ev.target.dataset) { ev.preventDefault(); reanalyze(); }
        });
        el.addEventListener('click', ev => {
            if (!s) return;
            const seg = ev.target.closest('.segmented button');
            if (seg) { pickSegment(seg.parentElement.dataset.seg, seg.dataset.v); return; }
            const thumb = ev.target.closest('[data-thumb]');
            if (thumb) { s.view = Number(thumb.dataset.thumb); draw(); return; }
            const big = ev.target.closest('.canvas img');
            if (big) { Kit.lightbox(big.src); return; }
            const btn = ev.target.closest('[data-do]');
            if (btn && !btn.closest('.traffic')) actions[btn.dataset.do]?.(btn);
        });
    }

    function pickSegment(name, v) {
        if (name === 'size') {
            s.gen.size = v;
            Prefs.edit(d => { d.gen.size = v; });
        } else if (name === 'qualityV5') {
            s.gen.qualityV5 = v;
            Prefs.edit(d => { d.gen.qualityV5 = v; });
        } else if (name === 'camera') {
            Prefs.edit(d => {
                if (s.roomId) Prefs.room(d, s.roomId).camera = v;
                else d.scene.camera = v;
            });
            if (s.state) {
                if (v === 'free') Plan.stripCamera(s.state);
                else Plan.applyCamera(s.state, v);
                s.dirty = true;
            }
        } else if (name === 'people') {
            Prefs.edit(d => {
                if (s.roomId) Prefs.room(d, s.roomId).people = v;
                else d.scene.people = v;
            });
        } else if (name.startsWith('pos')) {
            const c = s.state.chars[Number(name.slice(3))];
            c.position = c.position === v ? null : v;
        }
        draw();
    }

    const shotInView = () => s.rec?.history?.[s.view];

    const actions = {
        settings: () => Settings.open(),
        gallery: () => Gallery.open(),
        cancel: () => s.controller?.abort(),
        generate: () => generate(),
        refine: () => refine(false),
        'refine-go': () => refine(true),
        reanalyze: () => reanalyze(),
        'reanalyze-fresh': () => analyze(),
        'save-style': () => {
            const { pos, neg } = s.state.style;
            const sid = Site.storyPeek().id;
            Prefs.edit(d => {
                d.style = { pos, neg };
                if (sid && d.storyStyle?.[sid]) delete d.storyStyle[sid];
            });
            s.styleEdited = false;
            Kit.toast({ title: '기본 스타일로 저장했어', kind: 'ok', body: '앞으로 모든 장면의 베이스 맨 앞에 들어가.' });
        },
        preset: btn => {
            const p = Prefs.get();
            const saved = p.presets.length
                ? p.presets.map(x => ({ label: x.name, sub: x.pos.slice(0, 60), value: x }))
                : [{ label: '저장된 프리셋 없음', sub: '설정 → 스타일에서 만들 수 있어', value: null }];
            Kit.menu(btn, [{ header: '스타일 프리셋' }, ...saved, { sep: true }, { label: '설정의 기본 스타일 불러오기', value: 'default' }, { label: '지금 스타일을 새 프리셋으로 저장…', value: 'new' }], async ({ value }) => {
                if (!value) return;
                if (value === 'new') {
                    const name = await Kit.ask(btn, { title: '새 스타일 프리셋', placeholder: '이름 · 예: 수채화 kawacy' });
                    if (!name) return;
                    const { pos, neg } = s.state.style;
                    Prefs.edit(d => { d.presets.push({ id: Prefs.newId('ps'), name: name.trim().slice(0, 40), pos, neg }); });
                    Kit.toast({ title: '프리셋 저장', kind: 'ok', body: name });
                    return;
                }
                if (value === 'default') {
                    s.state.style = Prefs.styleFor();
                    s.styleEdited = false;
                } else {
                    s.state.style = { pos: value.pos, neg: value.neg ?? s.state.style.neg };
                    s.styleEdited = true;
                }
                draw();
            });
        },
        'add-char': btn => {
            const p = Prefs.get();
            const here = new Set(s.state.chars.map(c => c.id));
            const inRoom = Prefs.activeCharIds(s.roomId, p);
            const left = p.characters.filter(c => !here.has(c.id));
            const items = left.length ? [{ header: '등록 인물' }, ...left.map(c => ({ label: c.name, sub: inRoom.has(c.id) ? '이 방에서 사용 중' : '다른 방 인물', value: c }))] : [];
            Kit.menu(btn, [...items, { sep: true }, { label: '빈 엑스트라 칸', value: 'extra' }], ({ value }) => {
                const base = { aliases: [], action: '', caption: '', position: null, enabled: true };
                if (value === 'extra') s.state.chars.push({ ...base, id: `extra${Date.now()}`, source: 'extra', name: `엑스트라 ${s.state.chars.length + 1}`, look: '', uc: '' });
                else if (value?.id) s.state.chars.push({ ...base, id: value.id, source: 'saved', name: value.name, aliases: value.aliases, look: Tags.join([value.look, value.outfit]), uc: value.uc });
                draw();
            });
        },
        'discard-draft': () => {
            drafts.delete(s.messageKey);
            Object.assign(s, { restored: false, dirty: false });
            const shown = s.rec?.history?.[s.rec.index];
            if (shown) { s.state = Engine.copy(shown.state); draw(); } else { s.state = null; draw(); analyze(); }
        },
        adopt: btn => {
            const c = s.state.chars[Number(btn.dataset.i)];
            if (!c.look.trim()) { Kit.toast({ title: '외형을 먼저 채워줘', body: '외형·의상 칸이 비어 있으면 등록해도 쓸 게 없어.' }); return; }
            c.id = Engine.adopt(c);
            c.source = 'saved';
            draw();
            Kit.toast({ title: `'${c.name}'을(를) 등록했어`, kind: 'ok', body: '이 채팅방에서 켜졌어. 이름과 외형은 설정 → 캐릭터에서 다듬을 수 있어.' });
        },
        'swap-char': btn => {
            const idx = Number(btn.dataset.i);
            const slot = s.state.chars[idx];
            if (!slot) return;
            const p = Prefs.get();
            if (!p.characters.length) {
                Kit.toast({ title: '등록된 캐릭터가 없어', body: '설정 → 캐릭터에서 먼저 등록해 줘.', actions: [{ label: '캐릭터 설정', primary: true, onClick: () => Settings.open('chars') }] });
                return;
            }
            const inRoom = Prefs.activeCharIds(s.roomId, p);
            const sorted = [...p.characters].sort((a, b) => Number(inRoom.has(b.id)) - Number(inRoom.has(a.id)));
            const items = [
                { header: '기존 캐릭터로 교체 (행동·표정 유지)' },
                ...sorted.map(c => ({
                    label: c.name || '(이름 없음)',
                    sub: `${inRoom.has(c.id) ? '이 방 · ' : ''}${Tags.join([c.look, c.outfit]).slice(0, 56)}`,
                    value: c
                }))
            ];
            Kit.menu(btn, items, ({ value }) => {
                if (!value) return;
                Object.assign(slot, {
                    id: value.id,
                    source: 'saved',
                    name: value.name,
                    aliases: [...(value.aliases || [])],
                    look: Tags.join([value.look, value.outfit]),
                    uc: value.uc || ''
                });
                s.dirty = true;
                draw();
                Kit.toast({ title: `'${value.name}' 외형을 불러왔어`, kind: 'ok' });
            });
        },
        'copy-char': async btn => {
            const c = s.state.chars[Number(btn.dataset.i)];
            if (!c) return;
            const text = Chars.format({ name: c.name, aliases: c.aliases, look: c.look, outfit: '', uc: c.uc });
            try { await navigator.clipboard.writeText(text); } catch (_) { /* 무시 */ }
            Kit.toast({ title: `'${c.name || '인물'}' 복사했어`, kind: 'ok', body: '설정 → 캐릭터 → 붙여넣기로 바로 등록할 수 있어.' });
        },
        'remove-char': btn => { s.state.chars.splice(Number(btn.dataset.i), 1); draw(); },
        'reload-look': btn => {
            const c = s.state.chars[Number(btn.dataset.i)];
            const saved = Prefs.get().characters.find(x => x.id === c.id);
            if (!saved) { Kit.toast({ title: '저장된 인물을 찾지 못했어', kind: 'err' }); return; }
            Object.assign(c, { look: Tags.join([saved.look, saved.outfit]), uc: saved.uc, name: saved.name });
            draw();
        },
        'show-in-chat': async () => {
            s.rec.index = s.view;
            await Vault.saveRecord(s.rec);
            const md = s.markdown?.isConnected ? s.markdown : Site.byKey(s.messageKey);
            if (md) Inline.render(md, s.rec);
            draw();
        },
        'load-prompt': () => {
            const shot = shotInView();
            if (!shot) return;
            s.state = Engine.copy(shot.state);
            s.styleEdited = true;
            draw();
            Kit.toast({ title: '그 그림의 프롬프트를 불러왔어' });
        },
        'reuse-seed': () => {
            const shot = shotInView();
            if (!shot) return;
            s.gen.seed = String(shot.seed);
            draw();
        },
        'delete-view': async btn => {
            if (Kit.confirmTap(btn, '삭제')) await Engine.removeShot(s.roomId, s.messageKey, s.view);
        }
    };

    // ── 바깥에서 바뀐 것 반영 ──────────────────────────
    async function recordChanged(key) {
        if (!s || s.messageKey !== key) return;
        const me = s;
        const rec = (await Engine.records(me.roomId)).get(key) || null;
        if (s !== me) return;
        me.rec = rec;
        me.view = rec ? Math.min(me.view, rec.history.length - 1) : -1;
        draw();
    }

    function prefsChanged() {
        if (!s || busy()) return;
        const p = Prefs.get();
        const curStyle = Prefs.styleFor('', p);
        let changed = false;
        if (p.model !== s.model) { s.model = p.model; changed = true; }
        const focused = s.win.el.getRootNode().activeElement;
        const editingStyle = focused && s.win.el.contains(focused) && focused.dataset?.bind?.startsWith('style.');
        if (s.state && !editingStyle && (curStyle.pos !== s.state.style.pos || curStyle.neg !== s.state.style.neg)) {
            s.state.style = { ...curStyle };
            s.styleEdited = false;
            changed = true;
        }
        if (p.gen.useCoords !== s.gen.useCoords) { s.gen.useCoords = p.gen.useCoords; changed = true; }
        for (const k of ['steps', 'scaleV5', 'scaleV45', 'rescaleV5', 'rescaleV45', 'sampler', 'noise', 'qualityV45', 'qualityV5', 'ucPreset']) s.gen[k] = p.gen[k];
        if (!changed) return;
        const select = s.win.el.querySelector('[data-model]');
        if (select) select.value = s.model;
        if (focused && s.win.el.contains(focused)) update(); else draw();   // 입력 중이면 통째로 다시 그리지 않는다
    }

    return { open, recordChanged, prefsChanged };
})();


// ── app/gallery.js ──
// Gallery — 지금까지 만든 삽화 모아 보기 (이 채팅방 / 전체, 날짜별, 크게 보기).
const Gallery = (() => {
    'use strict';
    const { esc, icon } = Kit;
    let g = null;

    async function open() {
        const existing = Kit.windows.get('gallery');
        if (g && existing) { existing.raise(); return; }
        const win = Kit.window({ id: 'gallery', cls: 'gallery', title: '삽화 갤러리', onClose: () => { g?.watcher?.disconnect(); document.removeEventListener('keydown', onKey, true); g = null; } });
        g = { win, scope: Site.room() ? 'room' : 'all', all: [], items: [], view: -1, watcher: null };
        win.el.addEventListener('click', onClick);
        document.addEventListener('keydown', onKey, true);
        await reload();
    }

    async function reload() {
        const recs = await Vault.everything().catch(() => []);
        if (!g) return;
        const here = Site.room();
        const items = [];
        for (const rec of recs) {
            const roomName = rec.roomName || (rec.roomId === here ? Site.roomTitle() : `채팅방 ${String(rec.roomId).slice(0, 6)}`);
            (rec.history || []).forEach((shot, index) => items.push({
                roomId: rec.roomId, roomName, messageKey: rec.messageKey,
                title: shot.state?.title || rec.title || '',
                index, shot, shown: index === rec.index
            }));
        }
        g.all = items.sort((a, b) => (b.shot.createdAt || 0) - (a.shot.createdAt || 0));
        narrow();
    }

    function narrow() {
        const here = Site.room();
        g.items = g.scope === 'room' ? g.all.filter(x => x.roomId === here) : g.all;
        g.view = -1;
        draw();
    }

    function day(ts) {
        if (!ts) return '';
        const d = new Date(ts);
        const now = new Date();
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        if (d.toDateString() === now.toDateString()) return '오늘';
        if (d.toDateString() === yesterday.toDateString()) return '어제';
        return `${d.getFullYear() !== now.getFullYear() ? `${d.getFullYear()}년 ` : ''}${d.getMonth() + 1}월 ${d.getDate()}일`;
    }

    const clock = ts => { const d = new Date(ts || 0); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

    function draw() {
        g.win.title('삽화 갤러리', `${g.items.length}장`);
        g.win.right(Kit.seg('scope', [['room', '이 채팅방'], ['all', '전체']], g.scope));
        if (g.view >= 0) { drawOne(); return; }
        if (!g.items.length) {
            g.win.body.innerHTML = `<div class="wall-empty">${icon.photo}<b>${g.scope === 'room' ? '이 채팅방에서 만든 삽화가 없어' : '아직 만든 삽화가 없어'}</b><span>답변 아래의 붓이나 번개 버튼으로 만들어 봐.</span></div>`;
            return;
        }
        // 같은 날(전체 보기면 같은 날·같은 방)끼리 묶는다
        const sections = [];
        g.items.forEach((it, i) => {
            const label = `${day(it.shot.createdAt)}${g.scope === 'all' ? ` · ${it.roomName}` : ''}`;
            if (sections.at(-1)?.label !== label) sections.push({ label, cells: [] });
            sections.at(-1).cells.push(`<button class="tile" data-i="${i}" title="${esc(it.title || '장면')} · ${clock(it.shot.createdAt)}"><img data-lazy="${esc(it.shot.imageId)}" alt="">${it.shown ? `<span class="pin" title="채팅에 보이는 그림">${icon.pin}</span>` : ''}</button>`);
        });
        g.win.body.innerHTML = `<div class="wall scroll">${sections.map(sec => `<div class="wall-day">${esc(sec.label)}</div><div class="wall-grid">${sec.cells.join('')}</div>`).join('')}</div>`;
        lazyLoad();
    }

    // 화면에 들어온 썸네일만 불러온다
    function lazyLoad() {
        g.watcher?.disconnect();
        const wall = g.win.body.querySelector('.wall');
        if (!wall) return;
        const watcher = new IntersectionObserver(seen => {
            for (const e of seen) {
                if (!e.isIntersecting) continue;
                watcher.unobserve(e.target);
                Engine.imageUrl(e.target.dataset.lazy).then(u => { if (u) e.target.src = u; });
            }
        }, { root: wall, rootMargin: '300px' });
        wall.querySelectorAll('img[data-lazy]').forEach(img => watcher.observe(img));
        g.watcher = watcher;
    }

    function promptText(sent = {}) {
        return [
            `[베이스]\n${sent.base || ''}`,
            ...(sent.chars || []).map(c => `[${c.name}]\n${c.prompt}${c.uc ? `\nUC: ${c.uc}` : ''}`),
            sent.negative ? `[네거티브]\n${sent.negative}` : ''
        ].filter(Boolean).join('\n\n');
    }

    function drawOne() {
        const it = g.items[g.view];
        if (!it) { g.view = -1; draw(); return; }
        const { shot } = it;
        const here = it.roomId === Site.room();
        const away = here ? '' : ' disabled title="그 채팅방에서 열어야 해"';
        const size = Nai.SIZES[shot.gen?.size] || Nai.SIZES.portrait;
        g.win.title(it.title || '장면', `${g.view + 1} / ${g.items.length}`);
        g.win.body.innerHTML = `
          <div class="look">
            <div class="look-stage">
              <button class="iconbutton look-nav is-prev" data-do="prev"${g.view <= 0 ? ' disabled' : ''} title="이전 (←)">${icon.back}</button>
              <img alt="">
              <button class="iconbutton look-nav is-next" data-do="next"${g.view >= g.items.length - 1 ? ' disabled' : ''} title="다음 (→)">${icon.next}</button>
            </div>
            <div class="look-side scroll">
              <button class="button is-ghost" data-do="back">${icon.back}모든 삽화</button>
              <div class="caption">정보</div>
              <div class="card">
                <div class="cell"><span class="cell-label"><b>${esc(it.title || '제목 없음')}</b><small>${esc(it.roomName)} · ${day(shot.createdAt)} ${clock(shot.createdAt)}</small></span></div>
                <div class="cell"><span class="cell-label dim small">${esc(Models.get(shot.model).label)} · ${size.w}×${size.h} · 시드 ${esc(shot.seed)}</span></div>
              </div>
              <div class="line" style="margin:12px 0 0;flex-wrap:wrap">
                <button class="button" data-do="save">${icon.save}저장</button>
                <button class="button" data-do="goto"${away}>${icon.next}채팅에서 보기</button>
                <button class="button" data-do="studio"${away}>${icon.pen}스튜디오</button>
                <span class="fill"></span>
                <button class="button is-danger" data-do="delete">${icon.bin}</button>
              </div>
              <div class="caption"><span>보낸 프롬프트</span><span class="fill"></span><button class="button is-ghost" data-do="copy">복사</button></div>
              <pre class="look-prompt">${esc(promptText(shot.sent))}</pre>
            </div>
          </div>`;
        Engine.imageUrl(shot.imageId).then(u => { const img = g?.win.body.querySelector('.look-stage img'); if (img && u) img.src = u; });
    }

    function answerOnScreen(it) {
        const md = Site.byKey(it.messageKey);
        if (!md) Kit.toast({ title: '그 답변이 화면에 없어', body: '위로 스크롤해서 그 답변을 불러온 다음 다시 눌러줘.' });
        return md;
    }

    async function onClick(ev) {
        if (!g) return;
        const seg = ev.target.closest('.segmented button');
        if (seg) { g.scope = seg.dataset.v; narrow(); return; }
        const tile = ev.target.closest('.tile');
        if (tile) { g.view = Number(tile.dataset.i); draw(); return; }
        const big = ev.target.closest('.look-stage img');
        if (big) { Kit.lightbox(big.src); return; }
        const btn = ev.target.closest('[data-do]');
        const it = g.items[g.view];
        switch (btn?.dataset.do) {
            case 'back': g.view = -1; draw(); break;
            case 'prev': g.view = Math.max(0, g.view - 1); draw(); break;
            case 'next': g.view = Math.min(g.items.length - 1, g.view + 1); draw(); break;
            case 'save': {
                const blob = it && await Vault.image(it.shot.imageId);
                if (blob) Engine.downloadShot(blob, it.title, it.shot.seed);
                break;
            }
            case 'copy':
                try { await navigator.clipboard.writeText(promptText(it.shot.sent)); Kit.toast({ title: '프롬프트를 복사했어', kind: 'ok' }); } catch (_) { Kit.toast({ title: '복사하지 못했어', kind: 'err' }); }
                break;
            case 'goto': {
                const md = it && answerOnScreen(it);
                if (md) { g.win.close(); md.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
                break;
            }
            case 'studio': {
                const md = it && answerOnScreen(it);
                if (md) { g.win.close(); Studio.open(md); }
                break;
            }
            case 'delete': {
                if (!it || !Kit.confirmTap(btn, '삭제')) return;
                const at = g.view;
                await Engine.removeShot(it.roomId, it.messageKey, it.index);
                await reload();
                if (g) { g.view = Math.min(at, g.items.length - 1); draw(); }
                break;
            }
            default:
        }
    }

    function onKey(ev) {
        if (!g || g.view < 0 || Kit.windows.get('gallery') !== g.win) return;
        if (ev.target?.closest?.('input, textarea')) return;
        if (ev.key === 'ArrowLeft' && g.view > 0) { g.view -= 1; draw(); ev.preventDefault(); }
        else if (ev.key === 'ArrowRight' && g.view < g.items.length - 1) { g.view += 1; draw(); ev.preventDefault(); }
    }

    // 새 삽화가 생기거나 지워지면 열린 목록을 새로 고친다
    Prefs.subscribe(what => { if (g && what.startsWith('records:') && g.view < 0) reload(); });

    return { open };
})();


// ── app/settings.js ──
// Settings — 시스템 설정처럼 생긴 창. 입력한 칸 하나만 그때그때 저장한다(Prefs.edit / Prefs.setKey).
const Settings = (() => {
    'use strict';
    const { esc, icon } = Kit;

    const PANES = [
        { id: 'api', label: '연결', icon: icon.key, color: '#0a84ff' },
        { id: 'style', label: '스타일', icon: icon.palette, color: '#bf5af2' },
        { id: 'chars', label: '캐릭터', icon: icon.person, color: '#ff9f0a' },
        { id: 'room', label: '이 채팅방', icon: icon.house, color: '#30b0c7' },
        { id: 'gen', label: '생성 옵션', icon: icon.sliders, color: '#8e8e93' },
        { id: 'storage', label: '저장 공간', icon: icon.disk, color: '#34c759' }
    ];
    const AVATAR_COLORS = ['#ff9f0a', '#34c759', '#ff375f', '#30b0c7', '#bf5af2', '#0a84ff'];

    let win = null;
    let pane = 'api';
    let person = null;      // 캐릭터 화면에서 열어 둔 인물 id
    let stopListening = null;
    let backupWithKeys = false;
    let charQuery = '';
    let charFilter = 'all'; // 'all' | 'room'
    let pasteOpen = false;
    let pasteDraft = '';
    let savedTimer = 0;
    const pendingSaves = new Map();

    function flashSaved() {
        const pill = win?.el.querySelector('[data-saved]');
        if (!pill) return;
        pill.classList.add('is-on');
        clearTimeout(savedTimer);
        savedTimer = setTimeout(() => pill.classList.remove('is-on'), 1600);
    }

    function flushPending() {
        for (const [k, job] of pendingSaves) {
            clearTimeout(job.timer);
            pendingSaves.delete(k);
            job.run();
        }
    }

    function cancelPending(key) {
        const job = pendingSaves.get(key);
        if (job) { clearTimeout(job.timer); pendingSaves.delete(key); }
    }

    function scheduleSave(key, run, delay = 220) {
        cancelPending(key);
        const timer = setTimeout(() => {
            pendingSaves.delete(key);
            run();
            flashSaved();
        }, delay);
        pendingSaves.set(key, { timer, run });
    }

    function grow(ta) {
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = `${Math.min(300, Math.max(54, ta.scrollHeight + 2))}px`;
    }

    async function copyText(text, title = '복사했어', body = '') {
        try {
            await navigator.clipboard.writeText(text);
            Kit.toast({ title, kind: 'ok', body });
        } catch (_) {
            const ta = Object.assign(document.createElement('textarea'), { value: text });
            ta.style.cssText = 'position:fixed;opacity:0';
            document.body.append(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            Kit.toast({ title, kind: 'ok', body });
        }
    }

    function open(which) {
        if (which) pane = which;
        if (win && Kit.windows.has('settings')) { win.raise(); draw(); return; }
        win = Kit.window({
            id: 'settings', cls: 'settings', title: '크랙 페인터 설정', sidebar: true,
            onClose: () => { flushPending(); win = null; stopListening?.(); stopListening = null; }
        });
        win.body.innerHTML = `
          <div class="settings-side">
            <div class="chrome" data-drag><div class="chrome-l"><div class="traffic"><i class="t-close" data-light="close" aria-label="닫기"></i><i class="t-off"></i><i class="t-off"></i></div></div></div>
            <nav class="settings-nav scroll">${PANES.map(p => `<button data-pane="${p.id}"><span class="nav-icon" style="background:${p.color}">${p.icon}</span>${p.label}</button>`).join('')}</nav>
          </div>
          <div class="settings-main">
            <div class="chrome" data-drag><div class="chrome-l"></div><div class="chrome-c"><b></b></div><div class="chrome-r"><span class="saved-pill" data-saved>저장됨</span></div></div>
            <div class="settings-pane scroll"></div>
          </div>`;
        wire(win.el);
        // 다른 탭에서 바꾸면 새로 그린다 (입력 중이면 기다린다)
        stopListening = Prefs.subscribe((what, remote) => {
            if (!remote || (what !== 'settings' && what !== 'secrets') || !win) return;
            const focused = win.el.getRootNode().activeElement;
            if (!(focused && win.el.contains(focused) && /INPUT|TEXTAREA|SELECT/.test(focused.tagName))) draw();
        });
        draw();
    }

    function draw() {
        if (!win) return;
        for (const b of win.el.querySelectorAll('.settings-nav button')) b.classList.toggle('is-on', b.dataset.pane === pane);
        win.el.querySelector('.settings-main .chrome-c b').textContent = PANES.find(p => p.id === pane).label;
        const box = win.el.querySelector('.settings-pane');
        const y = box.scrollTop;
        box.innerHTML = { api: apiPane, style: stylePane, chars: charsPane, room: roomPane, gen: genPane, storage: storagePane }[pane]();
        box.scrollTop = y;
        box.querySelectorAll('textarea').forEach(grow);
        if (pane === 'storage') fillStorage();
    }

    const v = x => esc(x ?? '');
    const row = (label, small, control) => `<div class="cell"><span class="cell-label"><b>${label}</b>${small ? `<small>${small}</small>` : ''}</span>${control}</div>`;
    const select = (k, choices, value, extra = '') => `<select class="dropdown" data-k="${k}"${extra} style="width:auto">${Kit.options(choices, value)}</select>`;

    // ── 연결 ───────────────────────────────────────────
    const SHAPES = { naiKey: /^pst-/, geminiKey: /^AIza/, claudeKey: /^sk-ant-/, deepseekKey: /^sk-(?!ant-)/ };
    const KEY_NAMES = { naiKey: 'NovelAI 토큰(pst-…)', geminiKey: 'Gemini 키(AIza…)', claudeKey: 'Claude 키(sk-ant-…)', deepseekKey: 'DeepSeek 키(sk-…)' };
    const PREFIX = { naiKey: 'pst-', geminiKey: 'AIza', claudeKey: 'sk-ant-', deepseekKey: 'sk-' };
    const whoseKey = value => Object.keys(SHAPES).find(f => SHAPES[f].test(value)) || null;

    function keyHint(field, value) {
        if (!value) return '아직 없음';
        const owner = whoseKey(value);
        if (owner && owner !== field) return `<span class="bad-text">이건 ${KEY_NAMES[owner]}야. 여기엔 ${KEY_NAMES[field]}를 넣어야 해.</span>`;
        if (!owner) return `<span class="warn-text">저장됨 · 보통 ${PREFIX[field]} 로 시작하는데 형식이 달라</span>`;
        return '저장됨 · 이 브라우저의 확장 프로그램 저장소에만 있어';
    }

    function keyRow(field, label, placeholder, keys) {
        return `<div class="cell"><span class="cell-label"><b>${label}</b><small data-hint="${field}">${keyHint(field, keys[field])}</small></span>
            <input class="input is-mono" type="password" autocomplete="off" data-secret="${field}" placeholder="${placeholder}" value="${v(keys[field])}" style="max-width:260px"></div>`;
    }

    function apiPane() {
        const p = Prefs.get();
        const k = Prefs.keys();
        const a = p.analyzer;
        let analyzer;
        if (a.provider === 'none') {
            analyzer = '<div class="cell"><span class="cell-label dim">분석 AI 없이 NovelAI 토큰만으로 써. 스튜디오를 열면 등록 인물만 채워진 빈 장면이 나오고, 장면 태그와 자세는 직접 쓰면 돼. ⚡ 바로 생성은 외형·스타일만으로 그려.</span></div>';
        } else {
            analyzer = a.provider === 'claude'
                ? keyRow('claudeKey', 'Claude 키', 'sk-ant-…', k) + row('모델', '<a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener" style="color:var(--accent)">Anthropic Console</a>에서 발급', select('analyzer.claudeModel', Analyst.CLAUDE_MODELS, a.claudeModel))
                : a.provider === 'deepseek'
                    ? keyRow('deepseekKey', 'DeepSeek 키', 'sk-…', k) + row('모델', '', select('analyzer.deepseekModel', Analyst.DEEPSEEK_MODELS, a.deepseekModel))
                    : keyRow('geminiKey', 'Gemini 키', 'AIza…', k) + row('모델', '<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--accent)">Google AI Studio</a>에서 무료로 키를 받을 수 있어', select('analyzer.geminiModel', Analyst.GEMINI_MODELS, a.geminiModel));
            analyzer += row('생각 깊이', '깊을수록 장면 선택이 정확하지만 느려', select('analyzer.thinking', [['auto', '자동'], ['fast', '빠르게'], ['normal', '보통'], ['deep', '깊게']], a.thinking))
                + '<div class="cell"><span class="cell-label" data-llm-status><small>키와 모델이 맞는지 짧은 요청으로 확인해</small></span><button class="button" data-do="test-llm">확인</button></div>';
        }
        return `
          <div class="caption">NovelAI (그림)</div>
          <div class="card">
            ${keyRow('naiKey', 'API 토큰', 'pst-…', k)}
            <div class="cell"><span class="cell-label" data-nai-status><small>NovelAI 계정 설정 → Get Persistent API Token</small></span><button class="button" data-do="test-nai">확인</button></div>
          </div>
          <div class="caption">장면 분석 AI</div>
          <div class="card">
            ${row('사용할 AI', '채팅을 읽고 어떤 장면을 그릴지 고르는 역할 · NovelAI 토큰과는 별개야', Kit.seg('provider', [['gemini', 'Gemini'], ['claude', 'Claude'], ['deepseek', 'DeepSeek'], ['none', '안 씀']], a.provider))}
            ${analyzer}
          </div>
          <p class="aside">키는 Tampermonkey/Violentmonkey 저장소에 저장돼. 탭을 여러 개 열어도 다른 탭이 지우지 않아. 스크립트를 지우고 새로 설치하면 저장소도 같이 지워지니까, 업데이트는 설치된 스크립트를 덮어쓰는 방식으로 해줘.</p>`;
    }

    // 붙여넣은 키 저장. 다른 서비스 키 모양이면 맞는 칸으로 옮긴다.
    const lastSaved = {};
    function saveKey(field, raw) {
        const value = String(raw || '').replace(/^Bearer\s+/i, '').replace(/\s+/g, '');
        if (lastSaved[field] === value) return;
        lastSaved[field] = value;
        const owner = whoseKey(value);
        if (owner && owner !== field) {
            Prefs.setKey(owner, value);
            const current = Prefs.keys()[field];
            if (current && whoseKey(current) && whoseKey(current) !== field) Prefs.setKey(field, '');
            Kit.toast({ title: `${KEY_NAMES[owner]}이라 그 칸에 넣었어`, body: `${KEY_NAMES[field]} 칸에는 그 서비스의 키를 따로 넣어줘.`, kind: 'ok' });
            draw();
            return;
        }
        Prefs.setKey(field, value);
        const hint = win?.el.querySelector(`[data-hint="${field}"]`);
        if (hint) hint.innerHTML = keyHint(field, value);
    }

    // ── 스타일 ─────────────────────────────────────────
    function stylePane() {
        const p = Prefs.get();
        const peek = Site.storyPeek();
        const storyPresetId = peek.id ? (p.storyStyle?.[peek.id] || '') : '';
        const storyChoices = [['', '기본 스타일 사용'], ...p.presets.map(x => [x.id, x.name])];
        const storyRow = peek.id && p.presets.length
            ? `<div class="caption">이 스토리 스타일 · ${esc(peek.name || '현재 스토리')}</div>
               <div class="card">${row('사용할 스타일', '이 스토리에서만 이 프리셋을 써. 다른 스토리에는 영향 없어.', `<select class="dropdown" data-story-style style="width:auto">${Kit.options(storyChoices, storyPresetId)}</select>`)}</div>`
            : '';
        const presets = p.presets.length
            ? p.presets.map(x => `<div class="cell"><span class="cell-label"><b>${esc(x.name)}${storyPresetId === x.id ? ' <span class="tag is-blue">이 스토리</span>' : ''}</b><small class="is-mono">${esc(x.pos.slice(0, 90) || '(포지티브 없음)')}</small></span>
                <button class="button" data-do="preset-apply" data-id="${esc(x.id)}">적용</button>
                <button class="button is-ghost is-mini" data-do="preset-overwrite" data-id="${esc(x.id)}" title="지금 기본 스타일 내용으로 이 프리셋 덮어쓰기">덮어쓰기</button>
                <button class="iconbutton is-small" data-do="preset-del" data-id="${esc(x.id)}" title="삭제">${icon.bin}</button></div>`).join('')
            : '<div class="cell"><span class="cell-label dim">저장된 프리셋이 없어. 작가 조합을 바꿔 가며 쓸 때 편해.</span></div>';
        return `
          ${storyRow}
          <div class="caption"><span>기본 스타일</span><span class="fill"></span>
            <button class="button is-ghost is-mini" data-do="style-copy">${icon.copy}복사</button>
            <button class="button is-ghost is-mini is-danger" data-do="style-clear">비우기</button>
          </div>
          <div class="card">
            <div class="cell is-col"><span>포지티브 · 작가 · 화풍 · 퀄리티</span><textarea class="textarea is-mono" data-k="style.pos" spellcheck="false" placeholder="artist:이름, 0.8::artist:다른작가::, painterly, …">${v(p.style.pos)}</textarea></div>
            <div class="cell is-col"><span>네거티브</span><textarea class="textarea is-mono is-short" data-k="style.neg" spellcheck="false" placeholder="lowres, bad anatomy, …">${v(p.style.neg)}</textarea></div>
          </div>
          <p class="aside">여기서 바꾸면 열려 있는 스튜디오와 다음 리롤·생성에 바로 적용돼.</p>
          <div class="caption"><span>프리셋</span><span class="fill"></span><button class="button" data-do="preset-new">${icon.add}지금 스타일로 추가</button></div>
          <div class="card">${presets}</div>`;
    }

    // ── 캐릭터 ─────────────────────────────────────────
    function strayHtml(c) {
        const stray = Tags.split(Tags.join([c.look, c.outfit])).filter(Tags.isFrame);
        return stray.length
            ? `<div class="hints"><div class="hint is-warn">${icon.warn}<span class="fill">작가·화풍 태그가 섞여 있어: <code>${esc(stray.join(', '))}</code><br>이건 그림 전체에 걸리는 태그라 캐릭터 칸이 아니라 베이스에 있어야 해.</span><button class="button" data-do="person-lift">스타일로 옮기기</button></div></div>`
            : '';
    }

    function visibleChars(p, roomId, inRoom) {
        const q = charQuery.trim().toLowerCase();
        return p.characters
            .map((c, idx) => ({ c, idx, on: Boolean(roomId && inRoom.has(c.id)) }))
            .filter(({ c, on }) => {
                if (charFilter === 'room' && roomId && !on) return false;
                if (!q) return true;
                return [c.name, ...(c.aliases || []), c.look, c.outfit].join(' ').toLowerCase().includes(q);
            })
            .sort((a, b) => Number(b.on) - Number(a.on) || a.idx - b.idx);
    }

    function charsPane() {
        const p = Prefs.get();
        const roomId = Site.room();
        const inRoom = Prefs.activeCharIds(roomId, p);
        const open_ = p.characters.find(x => x.id === person);
        if (open_) return personPane(open_, roomId, inRoom.has(open_.id));

        const shown = visibleChars(p, roomId, inRoom);
        const pasteCard = pasteOpen ? `
          <div class="card paste-box">
            <div class="cell is-col">
              <div class="line">
                <b>텍스트 · JSON으로 한 번에 붙여넣기</b>
                <span class="fill"></span>
                <button class="button" data-do="paste-clipboard">${icon.paste}클립보드 읽기</button>
                <button class="iconbutton is-small" data-do="paste-close" title="닫기">${icon.close}</button>
              </div>
              <textarea class="textarea is-mono" data-paste-text spellcheck="false" placeholder="지원 형식:&#10;1) 이름: 1boy, white hair, green eyes… (한 줄에 한 명씩)&#10;2) 복사 버튼으로 복사한 캐릭터 블록 / 여러 명&#10;3) 크랙 페인터 JSON · NAI 오토세이버 대기열 JSON&#10;4) 외형 태그 덩어리만 붙여넣기">${esc(pasteDraft)}</textarea>
              <div class="line">
                <span class="dim small fill">같은 이름이 있으면 내용을 업데이트하고, 새 인물은 이 방에 바로 켜 줘.</span>
                <button class="button is-primary" data-do="paste-apply">등록하기</button>
              </div>
            </div>
          </div>` : '';

        const list = shown.length
            ? `<div class="card people">${shown.map(({ c, idx, on }) => `
                <div class="person-row">
                  <button class="person-open" data-person="${esc(c.id)}">
                    <span class="avatar" style="background:${AVATAR_COLORS[idx % AVATAR_COLORS.length]}">${esc((c.name || '?').slice(0, 1))}</span>
                    <span class="who">
                      <b>${esc(c.name || '(이름 없음)')}${c.aliases?.length ? `<span class="dim small">${esc(c.aliases.join(', '))}</span>` : ''}</b>
                      <small class="is-mono">${esc(Tags.join([c.look, c.outfit]).slice(0, 90) || '외형 없음')}</small>
                    </span>
                  </button>
                  <div class="person-acts">
                    <button class="iconbutton is-small" data-do="row-copy" data-id="${esc(c.id)}" title="클립보드에 복사">${icon.copy}</button>
                    <button class="iconbutton is-small" data-do="row-dup" data-id="${esc(c.id)}" title="복제">${icon.stack}</button>
                    <button class="iconbutton is-small" data-do="row-del" data-id="${esc(c.id)}" title="삭제">${icon.bin}</button>
                    ${roomId ? Kit.toggle(`room-${c.id}`, on) : ''}
                  </div>
                </div>`).join('')}</div>`
            : `<div class="card"><div class="cell"><span class="cell-label dim">${p.characters.length ? '검색 조건에 맞는 인물이 없어.' : '아직 없어. [+ 새 인물]이나 [붙여넣기] / [JSON]으로 바로 추가해 봐.'}</span></div></div>`;

        return `
          <div class="toolbar">
            <button class="button is-primary" data-do="person-new">${icon.add}새 인물</button>
            <button class="button" data-do="paste-toggle">${icon.paste}붙여넣기</button>
            <button class="button" data-do="chars-file">${icon.upload}JSON 불러오기</button>
            <input type="file" accept=".json,application/json" data-chars-file class="hide">
            ${p.characters.length ? `<button class="button" data-do="chars-copy" title="보이는 인물 전부 복사">${icon.copy}복사</button>` : ''}
            <span class="fill"></span>
            ${roomId && p.characters.length ? Kit.seg('char-filter', [['all', `전체 ${p.characters.length}`], ['room', `이 방 ${inRoom.size}`]], charFilter, 'is-small') : ''}
          </div>
          ${pasteCard}
          ${p.characters.length >= 4 ? `<div class="toolbar"><input class="input" data-char-search value="${esc(charQuery)}" placeholder="이름 · 별칭 · 태그 검색…"></div>` : ''}
          ${list}
          <p class="aside">목록에서 바로 복사 · 복제 · 삭제 · 이 방 켜기/끄기가 돼. 같은 스토리에서 새 채팅방을 열면 마지막으로 쓰던 인물을 자동으로 이어받아.</p>`;
    }

    function personPane(c, roomId, inRoom) {
        return `
          <div class="line" style="margin-bottom:12px">
            <button class="button is-ghost" data-do="person-back">${icon.back}모든 인물</button>
            <span class="fill"></span>
            <button class="button" data-do="person-copy">${icon.copy}복사</button>
            <button class="button" data-do="person-dup">${icon.stack}복제</button>
            <button class="button is-danger" data-do="person-del">삭제</button>
          </div>
          <div class="card">
            ${row('이름', '채팅에 나오는 이름 그대로', `<input class="input" data-c="name" value="${v(c.name)}" style="max-width:260px">`)}
            ${row('별칭', '쉼표로 구분 · 성만, 애칭 등', `<input class="input" data-c="aliases" value="${v(c.aliases.join(', '))}" style="max-width:260px">`)}
            ${roomId ? row('이 채팅방에서 사용', '같은 스토리의 다음 채팅방에서도 유지돼', Kit.toggle('person-room', inRoom)) : ''}
          </div>
          <div class="caption"><span>캐릭터 프롬프트</span><span class="layer-hint">${icon.person}char_captions</span></div>
          <div class="card">
            <div class="cell is-col"><span>외형 · 성별, 머리, 눈, 체형</span><textarea class="textarea is-mono" data-c="look" spellcheck="false" placeholder="girl, long black hair, red eyes, slender">${v(c.look)}</textarea></div>
            <div class="cell is-col"><span>기본 의상 · 장면에서 갈아입으면 AI가 바꿔</span><textarea class="textarea is-mono is-short" data-c="outfit" spellcheck="false" placeholder="white shirt, black skirt">${v(c.outfit)}</textarea></div>
            <div class="cell is-col"><span>이 인물만의 UC</span><input class="input is-mono" data-c="uc" spellcheck="false" value="${v(c.uc)}"></div>
          </div>
          <p class="aside">치는 대로 자동 저장돼. 오른쪽 위 '저장됨' 표시가 뜨면 완료야.</p>
          <div data-stray>${strayHtml(c)}</div>`;
    }

    // ── 이 채팅방 ──────────────────────────────────────
    function roomPane() {
        const roomId = Site.room();
        if (!roomId) return '<div class="card"><div class="cell"><span class="cell-label dim">채팅방을 열면 방별 설정이 보여.</span></div></div>';
        const p = Prefs.get();
        const r = p.rooms[roomId] || {};
        const inRoom = Prefs.activeCharIds(roomId, p);
        const peopleName = { auto: '자동', 1: '1명', 2: '최대 2명', 3: '최대 3명' }[p.scene.people] || '자동';
        const camName = { observer: '3인칭 (유저 미참여)', pov: 'POV 스냅', free: '자유' }[p.scene.camera || 'pov'] || 'POV 스냅';
        const cast = p.characters.length
            ? p.characters.map(c => row(esc(c.name || '(이름 없음)'), `<span class="is-mono">${esc(Tags.join([c.look, c.outfit]).slice(0, 70))}</span>`, Kit.toggle(`room-${c.id}`, inRoom.has(c.id)))).join('')
            : '<div class="cell"><span class="cell-label dim">등록한 인물이 없어.</span><button class="button" data-do="goto-chars">캐릭터 등록</button></div>';
        const focusChoices = [['', '자동'], ...p.characters.filter(c => inRoom.has(c.id)).map(c => [c.id, c.name])];
        return `
          <div class="caption">
            <span>이 방에 나오는 인물 (${inRoom.size}/${p.characters.length})</span>
            <span class="fill"></span>
            ${p.characters.length ? '<button class="button is-ghost" data-do="room-all-on">모두 켜기</button><button class="button is-ghost" data-do="room-all-off">모두 끄기</button>' : ''}
            <button class="button" data-do="goto-chars">${icon.person}캐릭터 관리</button>
          </div>
          <div class="card">${cast}</div>
          <div class="caption">인원</div>
          <div class="card">
            ${row('그릴 인원', `기본값: ${esc(peopleName)}`, Kit.seg('room-people', [['default', '기본값'], ['auto', '자동'], ['1', '1명'], ['2', '최대 2명']], String(r.people || 'default')))}
            ${row('꼭 그릴 인물', '인원을 1명으로 하면 이 인물을 그려 · 자동이면 AI가 장면의 중심 인물을 골라', `<select class="dropdown" data-room="focus" style="width:auto">${Kit.options(focusChoices, r.focus || '')}</select>`)}
            ${row('카메라', `기본값: ${esc(camName)}`, Kit.seg('room-camera', [['default', '기본값'], ['observer', '3인칭'], ['pov', 'POV'], ['free', '자유']], String(r.camera || 'default')))}
          </div>
          <div class="caption">세계관 · 장소 메모</div>
          <div class="card"><div class="cell is-col"><textarea class="textarea" data-room="note" placeholder="예: 1920년대 경성. 주인공 집은 한옥, 카페는 서양식 인테리어.">${v(r.note)}</textarea></div></div>
          <p class="aside">장면 분석 AI에게 참고로 줘. 프롬프트에 그대로 들어가지는 않아.</p>
          <div class="caption">맥락</div>
          <div class="card">${row('앞 대화 몇 턴까지 읽을지', '화면에 그려진 메시지 기준', select('ui.contextTurns', [[0, '안 읽음'], [2, '2턴'], [4, '4턴'], [6, '6턴'], [10, '10턴']], p.ui.contextTurns, ' data-num'))}</div>`;
    }

    // ── 생성 옵션 ──────────────────────────────────────
    function genPane() {
        const p = Prefs.get();
        const g = p.gen;
        const isV5 = Models.isV5(p.model);
        const num = (k, label, step, small = '') => row(label, small, `<input class="input is-num is-mono" type="number" step="${step}" data-k="gen.${k}" data-num value="${v(g[k])}">`);
        const samplers = [['k_euler_ancestral', 'Euler Ancestral'], ['k_euler', 'Euler'], ['k_dpmpp_2s_ancestral', 'DPM++ 2S Ancestral'], ['k_dpmpp_2m_sde', 'DPM++ 2M SDE'], ['k_dpmpp_2m', 'DPM++ 2M'], ['k_dpmpp_sde', 'DPM++ SDE']];
        const noises = [['karras', 'Karras'], ['exponential', 'Exponential'], ['polyexponential', 'Polyexponential']];
        const ucChoices = [[2, '없음'], ...Object.keys(Nai.ucTable(p.model)).map(k => [k, Nai.UC_NAMES[k]])];
        return `
          <div class="caption">인원</div>
          <div class="card">
            ${row('그릴 인원', '1명이면 장면의 중심 인물 한 명만 solo로 그려. 채팅방마다 따로 정할 수도 있어.', Kit.seg('people', [['auto', '자동'], ['1', '1명'], ['2', '최대 2명'], ['3', '최대 3명']], String(p.scene.people)))}
            ${row('카메라', '3인칭: 유저 미참여(4::bust shot, close-up, candid shot::). POV: 1인칭(2::pov, portrait, candid shot::). 자유: AI 선택.', Kit.seg('camera', [['observer', '3인칭 (유저 미참여)'], ['pov', 'POV 스냅'], ['free', '자유']], String(p.scene.camera || 'pov')))}
          </div>
          <div class="caption">모델</div>
          <div class="card">
            ${row('NovelAI 모델', isV5 ? 'V5: 캐릭터 칸이 베이스 예산과 따로 · 최대 22명' : 'V4.5: 베이스+캐릭터 합산 512토큰 · 최대 6명', select('model', Models.list().map(m => [m.id, m.label]), p.model))}
            ${row('크기', '', Kit.seg('size', Object.entries(Nai.SIZES).map(([k, x]) => [k, `${x.label} ${x.w}×${x.h}`]), g.size))}
          </div>
          <div class="caption">품질</div>
          <div class="card">
            ${isV5
                ? row('퀄리티 태그', `베이스 끝에 붙어 · ${esc(Nai.V5_QUALITY[g.qualityV5] || '없음')}`, Kit.seg('qualityV5', [['none', '없음'], ['light', 'Light'], ['standard', 'Standard']], g.qualityV5))
                : row('퀄리티 태그 추가', 'NovelAI 서버가 붙여', Kit.toggle('qualityV45', g.qualityV45 !== false))}
            ${row('UC 프리셋', '', select('gen.ucPreset', ucChoices, Nai.ucPick(p.model, g.ucPreset), ' data-num'))}
          </div>
          <div class="caption">샘플링</div>
          <div class="card">
            ${num('steps', '스텝', 1, '28 이하는 Opus 무료')}
            ${isV5 ? num('scaleV5', 'Guidance', 0.1, 'V5 기본 5') : num('scaleV45', 'Guidance', 0.1, 'V4.5 기본 6')}
            ${isV5 ? num('rescaleV5', 'Rescale', 0.01) : num('rescaleV45', 'Rescale', 0.01)}
            ${row('샘플러', '', select('gen.sampler', samplers, g.sampler))}
            ${row('노이즈 스케줄', '', select('gen.noise', noises, g.noise))}
          </div>
          <div class="caption">인물 배치</div>
          <div class="card">${row('좌우 위치 지정', '켜면 AI가 고른 좌·중·우 위치를 NAI에 보내. 2명 이상일 때만 쓰여.', Kit.toggle('useCoords', Boolean(g.useCoords)))}</div>`;
    }

    // ── 저장 공간 ──────────────────────────────────────
    function storagePane() {
        const f = Prefs.get().folder;
        const peek = Site.storyPeek();
        const storyBox = Disk.supported && peek.id
            ? `<div class="caption">이 스토리 전용 폴더 · <span data-story-name>${esc(peek.name || '현재 스토리')}</span></div>
               <div class="card">
                 <div class="cell">
                   <span class="cell-label"><b>전용 저장 폴더</b><small data-story-folder>확인 중…</small></span>
                   <button class="button" data-do="story-folder-pick">폴더 선택…</button>
                   <button class="button hide" data-do="story-folder-grant">다시 허용</button>
                   <button class="button is-danger hide" data-do="story-folder-clear">해제</button>
                 </div>
               </div>
               <p class="aside">이 스토리에서 만든 삽화만 이 폴더에 바로 저장돼. 다른 스토리 삽화는 여기 들어오지 않아.</p>`
            : '';
        const folder = Disk.supported
            ? row('기본 폴더에도 저장', '전용 폴더가 없는 스토리의 삽화를 이 폴더에 저장해. NovelAI 메타데이터(프롬프트·시드)도 그대로 들어 있어.', Kit.toggle('folder-enabled', Boolean(f.enabled)))
              + '<div class="cell"><span class="cell-label"><b>기본 저장 폴더</b><small data-folder>확인 중…</small></span><button class="button" data-do="folder-pick">폴더 선택…</button><button class="button hide" data-do="folder-grant">다시 허용</button></div>'
              + row('스토리별 하위 폴더', '폴더/스토리 이름/날짜_제목_시드.png (같은 스토리의 다른 채팅방도 한 폴더에 모여)', Kit.toggle('folder-perRoom', f.perRoom !== false))
            : row('이 브라우저는 폴더 지정을 지원하지 않아', 'Chrome · Edge · Whale 에서 쓸 수 있어. 대신 생성할 때마다 다운로드 폴더로 받을 수 있어.', '');
        return `
          ${storyBox}
          <div class="caption">내 컴퓨터 폴더 (기본)</div>
          <div class="card">
            ${folder}
            ${row('생성할 때마다 다운로드', `${Disk.supported ? '폴더 저장을 끈 경우에만 · ' : ''}브라우저 다운로드 폴더로 받아`, Kit.toggle('folder-download', Boolean(f.download)))}
          </div>
          <p class="aside">채팅 안에 보이는 삽화는 폴더 저장과 상관없이 이 브라우저(IndexedDB)에 따로 보관돼. 브라우저를 다시 열면 폴더 권한을 한 번 더 물어볼 수 있어.</p>
          <div class="caption">이 브라우저</div>
          <div class="card">
            <div class="cell"><span class="cell-label"><b>사용량</b></span><span class="dim" data-usage>계산 중…</span></div>
            <div class="cell"><span class="cell-label"><b>이 채팅방 삽화</b></span><span class="dim" data-room-count>…</span><button class="button" data-do="open-gallery">갤러리</button><button class="button is-danger" data-do="clear-room">모두 지우기</button></div>
          </div>
          <p class="aside">다른 기기와는 공유되지 않아.</p>
          <div class="caption">설정 백업</div>
          <div class="card">
            <div class="cell">
              <span class="cell-label"><b>설정 · 캐릭터 · 스타일</b><small>파일 하나로 받아 두면 재설치나 다른 브라우저에서도 그대로 복원할 수 있어. 삽화 이미지는 들어가지 않아.</small></span>
              <button class="button" data-do="backup-export">백업 받기</button>
              <button class="button" data-do="backup-import">불러오기…</button>
              <input type="file" accept=".json,application/json" data-backup-file class="hide">
            </div>
            ${row('API 키도 함께 넣기', '켜면 백업 파일에 API 키가 포함돼. 남에게 공유하지 마.', Kit.toggle('backup-keys', backupWithKeys))}
          </div>
          <div class="caption">정보</div>
          <div class="card">${row('Crack Painter', `버전 ${esc(VERSION)}`, '<a class="button" href="https://github.com/w7k4x9/crack-painter" target="_blank" rel="noopener">GitHub</a>')}</div>`;
    }

    async function fillFolder() {
        const label = win?.el.querySelector('[data-folder]');
        if (label) {
            const st = await Disk.status();
            const grant = win?.el.querySelector('[data-do="folder-grant"]');
            if (!st.set) {
                label.textContent = '아직 안 골랐어';
                grant?.classList.add('hide');
            } else {
                const ok = st.permission === 'granted';
                label.innerHTML = `<b style="font-weight:500;color:var(--text)">${esc(st.name)}</b> · ${ok ? '<span class="ok-text">쓰기 허용됨</span>' : '<span class="warn-text">권한 다시 필요</span>'}`;
                grant?.classList.toggle('hide', ok);
                const pick = win?.el.querySelector('[data-do="folder-pick"]');
                if (pick) pick.textContent = '변경…';
            }
        }
        const sLabel = win?.el.querySelector('[data-story-folder]');
        if (sLabel) {
            const info = await Site.story();
            const nameEl = win?.el.querySelector('[data-story-name]');
            if (nameEl && info.name) nameEl.textContent = info.name;
            const st = info.id ? await Disk.status(info.id) : { set: false };
            const grant = win?.el.querySelector('[data-do="story-folder-grant"]');
            const clear = win?.el.querySelector('[data-do="story-folder-clear"]');
            const pick = win?.el.querySelector('[data-do="story-folder-pick"]');
            if (!st.set) {
                sLabel.textContent = '지정 안 함 (기본 폴더의 스토리별 하위 폴더 사용)';
                grant?.classList.add('hide');
                clear?.classList.add('hide');
                if (pick) pick.textContent = '폴더 선택…';
            } else {
                const ok = st.permission === 'granted';
                sLabel.innerHTML = `<b style="font-weight:500;color:var(--text)">${esc(st.name)}</b> · ${ok ? '<span class="ok-text">쓰기 허용됨</span>' : '<span class="warn-text">권한 다시 필요</span>'}`;
                grant?.classList.toggle('hide', ok);
                clear?.classList.remove('hide');
                if (pick) pick.textContent = '변경…';
            }
        }
    }

    async function fillStorage() {
        fillFolder();
        const size = b => (b > 1e9 ? `${(b / 1e9).toFixed(1)}GB` : `${Math.round(b / 1e6)}MB`);
        const u = await Vault.usage();
        const usage = win?.el.querySelector('[data-usage]');
        if (usage) usage.textContent = u ? `${size(u.used)} / ${size(u.quota)}` : '알 수 없음';
        const count = win?.el.querySelector('[data-room-count]');
        if (!count) return;
        const roomId = Site.room();
        if (!roomId) { count.textContent = '채팅방 밖'; return; }
        const recs = await Vault.roomList(roomId);
        count.textContent = `${recs.length}개 답변 · ${recs.reduce((n, r) => n + (r.history?.length || 0), 0)}장`;
    }

    // ── 입력 ───────────────────────────────────────────
    function assign(target, path, value) {
        const keys = path.split('.');
        const last = keys.pop();
        const parent = keys.reduce((o, k) => (o[k] = o[k] || {}), target);
        parent[last] = value;
    }

    const editPerson = change => Prefs.edit(d => { const c = d.characters.find(x => x.id === person); if (c) change(c, d); });

    const SEGMENTS = {
        provider: (d, x) => { d.analyzer.provider = x; },
        size: (d, x) => { d.gen.size = x; },
        qualityV5: (d, x) => { d.gen.qualityV5 = x; },
        people: (d, x) => { d.scene.people = x; },
        camera: (d, x) => { d.scene.camera = x; },
        'room-people': (d, x) => { if (Site.room()) Prefs.room(d, Site.room()).people = x; },
        'room-camera': (d, x) => { if (Site.room()) Prefs.room(d, Site.room()).camera = x; }
    };

    function duplicateChar(id, roomId, openAfter = false) {
        const src = Prefs.get().characters.find(x => x.id === id);
        if (!src) return;
        const copyId = Prefs.newId('ch');
        const sid = Site.storyPeek().id;
        Prefs.edit(d => {
            d.characters.push({
                ...src,
                id: copyId,
                name: src.name ? `${src.name} (복사)` : '복사본',
                aliases: [...(src.aliases || [])]
            });
            if (roomId) {
                const on = Prefs.activeCharIds(roomId, d, sid);
                on.add(copyId);
                const next = [...on];
                Prefs.room(d, roomId).chars = next;
                if (sid) d.storyChars[sid] = next;
            }
        });
        if (openAfter) person = copyId;
        draw();
        flashSaved();
        Kit.toast({ title: `'${src.name || '인물'}' 복제했어`, kind: 'ok' });
    }

    function deleteChar(id) {
        Prefs.edit(d => {
            d.characters = d.characters.filter(x => x.id !== id);
            for (const r of Object.values(d.rooms)) if (r.chars) r.chars = r.chars.filter(x => x !== id);
            for (const sid of Object.keys(d.storyChars || {})) d.storyChars[sid] = d.storyChars[sid].filter(x => x !== id);
        });
        if (person === id) person = null;
        draw();
        flashSaved();
    }

    function applyParsedImport(res, roomId) {
        if (!res.chars.length) {
            Kit.toast({ title: '가져올 캐릭터를 찾지 못했어', kind: 'bad', body: '이름: 외형 태그, 복사한 캐릭터, 또는 JSON을 넣어줘.' });
            return;
        }
        const r = Prefs.importChars(res.chars, { roomId, activate: true });
        pasteOpen = false;
        pasteDraft = '';
        if (res.chars.length === 1 && !res.chars[0].name && r.ids[0]) person = r.ids[0];
        draw();
        flashSaved();
        const msg = [r.added && `새로 ${r.added}명`, r.updated && `업데이트 ${r.updated}명`].filter(Boolean).join(' · ');
        const actions = res.style?.pos ? [{
            label: '기본 스타일도 적용',
            onClick: () => {
                Prefs.edit(d => { d.style = { pos: res.style.pos, neg: res.style.neg || d.style.neg }; });
                draw();
                Kit.toast({ title: '기본 스타일도 적용했어', kind: 'ok' });
            }
        }] : undefined;
        Kit.toast({ title: `캐릭터 ${msg || '가져왔어'}`, kind: 'ok', body: roomId ? '이 방에서도 바로 켜 뒀어.' : '', actions, timeout: actions ? 9000 : 4500 });
    }

    async function act(name, btn) {
        const roomId = Site.room();
        switch (name) {
            case 'story-folder-pick': {
                const peek = Site.storyPeek();
                if (!peek.id) return;
                try {
                    await Disk.choose(peek.id);
                    const info = await Site.story();
                    if (info.id && info.id !== peek.id) {
                        const handle = await Disk.load(peek.id);
                        if (handle) {
                            await Vault.setMeta(`folder:story:${info.id}`, handle);
                            await Disk.load(info.id);
                            await Disk.clear(peek.id);
                        }
                    }
                    fillFolder();
                    Kit.toast({ title: `'${info.name || peek.name}' 전용 폴더를 정했어`, kind: 'ok', body: '이 스토리 삽화만 이 폴더에 저장돼.' });
                } catch (e) {
                    if (e?.name !== 'AbortError') Engine.report(e, '폴더를 열지 못했어');
                }
                break;
            }
            case 'story-folder-grant': {
                const sid = Site.storyPeek().id;
                if (sid) await Disk.warm(true, sid);
                fillFolder();
                break;
            }
            case 'story-folder-clear': {
                const info = await Site.story();
                if (info.id) await Disk.clear(info.id);
                fillFolder();
                Kit.toast({ title: '전용 폴더를 해제했어', kind: 'ok' });
                break;
            }
            case 'folder-pick':
                try {
                    await Disk.choose();
                    Prefs.edit(d => { d.folder.enabled = true; });
                    draw();
                    Kit.toast({ title: '기본 저장 폴더를 정했어', kind: 'ok', body: '전용 폴더가 없는 스토리는 이 폴더의 스토리별 하위 폴더에 저장돼.' });
                } catch (e) {
                    if (e?.name !== 'AbortError') Engine.report(e, '폴더를 열지 못했어');
                }
                break;
            case 'folder-grant': await Disk.warm(true, null); fillFolder(); break;
            case 'open-gallery': Gallery.open(); break;
            case 'test-nai': testNai(); break;
            case 'test-llm': testLlm(); break;
            case 'style-copy': {
                flushPending();
                const st = Prefs.get().style;
                await copyText(st.pos || '', '기본 스타일 복사했어');
                break;
            }
            case 'style-clear':
                if (!Kit.confirmTap(btn, '정말 비우기')) return;
                flushPending();
                Prefs.edit(d => { d.style = { pos: '', neg: '' }; });
                draw();
                flashSaved();
                break;
            case 'preset-new': {
                flushPending();
                const name_ = await Kit.ask(btn, { title: '새 스타일 프리셋', placeholder: '이름 · 예: 수채화 kawacy' });
                if (!name_) return;
                Prefs.edit(d => { d.presets.push({ id: Prefs.newId('ps'), name: name_.trim().slice(0, 40), pos: d.style.pos, neg: d.style.neg }); });
                draw();
                flashSaved();
                break;
            }
            case 'preset-apply': {
                flushPending();
                const sid = Site.storyPeek().id;
                Prefs.edit(d => {
                    const x = d.presets.find(p => p.id === btn.dataset.id);
                    if (x) {
                        d.style = { pos: x.pos, neg: x.neg ?? d.style.neg };
                        if (sid && d.storyStyle?.[sid]) delete d.storyStyle[sid];
                    }
                });
                draw();
                flashSaved();
                Kit.toast({ title: '스타일을 바꿨어', kind: 'ok', body: '열린 스튜디오와 다음 리롤·생성에 바로 적용돼.' });
                break;
            }
            case 'preset-overwrite':
                flushPending();
                Prefs.edit(d => { const x = d.presets.find(p => p.id === btn.dataset.id); if (x) { x.pos = d.style.pos; x.neg = d.style.neg; } });
                draw();
                flashSaved();
                Kit.toast({ title: '프리셋을 지금 스타일로 덮어썼어', kind: 'ok' });
                break;
            case 'preset-del':
                Prefs.edit(d => {
                    d.presets = d.presets.filter(x => x.id !== btn.dataset.id);
                    for (const sid of Object.keys(d.storyStyle || {})) if (d.storyStyle[sid] === btn.dataset.id) delete d.storyStyle[sid];
                });
                draw();
                flashSaved();
                break;
            case 'person-new': {
                const id = Prefs.newId('ch');
                const sid = Site.storyPeek().id;
                Prefs.edit(d => {
                    d.characters.push({ id, name: '', aliases: [], look: '', outfit: '', uc: '' });
                    if (roomId) {
                        const on = Prefs.activeCharIds(roomId, d, sid);
                        on.add(id);
                        const next = [...on];
                        Prefs.room(d, roomId).chars = next;
                        if (sid) d.storyChars[sid] = next;
                    }
                });
                person = id;
                draw();
                win.el.querySelector('[data-c="name"]')?.focus();
                break;
            }
            case 'paste-toggle':
                pasteOpen = !pasteOpen;
                draw();
                if (pasteOpen) win.el.querySelector('[data-paste-text]')?.focus();
                break;
            case 'paste-close':
                pasteOpen = false;
                draw();
                break;
            case 'paste-clipboard':
                try {
                    const clip = await navigator.clipboard.readText();
                    if (!clip.trim()) { Kit.toast({ title: '클립보드가 비어 있어' }); break; }
                    pasteDraft = clip;
                    const ta = win.el.querySelector('[data-paste-text]');
                    if (ta) { ta.value = clip; grow(ta); ta.focus(); }
                    Kit.toast({ title: '클립보드 내용을 넣었어', kind: 'ok', body: '확인하고 [등록하기]를 눌러줘.' });
                } catch (_) {
                    Kit.toast({ title: '클립보드 읽기 권한이 없어', body: '아래 입력칸에 직접 Ctrl+V로 붙여넣어 줘.' });
                    win.el.querySelector('[data-paste-text]')?.focus();
                }
                break;
            case 'paste-apply':
                applyParsedImport(Chars.parse(pasteDraft), roomId);
                break;
            case 'chars-file':
                win?.el.querySelector('[data-chars-file]')?.click();
                break;
            case 'chars-copy': {
                const p = Prefs.get();
                const inRoom = Prefs.activeCharIds(roomId, p);
                const list = visibleChars(p, roomId, inRoom).map(x => x.c);
                if (!list.length) break;
                await copyText(Chars.format(list), `캐릭터 ${list.length}명 복사했어`, '다른 곳에서 [붙여넣기]로 바로 넣을 수 있어.');
                break;
            }
            case 'row-copy': {
                const c = Prefs.get().characters.find(x => x.id === btn.dataset.id);
                if (c) await copyText(Chars.format(c), `'${c.name || '인물'}' 복사했어`, '[붙여넣기]에 넣으면 그대로 복원돼.');
                break;
            }
            case 'row-dup':
                duplicateChar(btn.dataset.id, roomId, false);
                break;
            case 'row-del':
                if (!Kit.confirmTap(btn, '삭제')) return;
                deleteChar(btn.dataset.id);
                break;
            case 'person-back': flushPending(); person = null; draw(); break;
            case 'person-copy': {
                flushPending();
                const c = Prefs.get().characters.find(x => x.id === person);
                if (c) await copyText(Chars.format(c), `'${c.name || '인물'}' 복사했어`, '[붙여넣기]에 넣으면 그대로 복원돼.');
                break;
            }
            case 'person-dup':
                flushPending();
                if (person) duplicateChar(person, roomId, true);
                break;
            case 'person-del': {
                if (!Kit.confirmTap(btn, '모든 방에서 삭제')) return;
                if (person) deleteChar(person);
                break;
            }
            case 'room-all-on':
            case 'room-all-off': {
                if (!roomId) break;
                const sid = Site.storyPeek().id;
                Prefs.edit(d => {
                    const next = name === 'room-all-on' ? d.characters.map(c => c.id) : [];
                    Prefs.room(d, roomId).chars = next;
                    if (sid) d.storyChars[sid] = next;
                });
                draw();
                flashSaved();
                break;
            }
            case 'person-lift':
                editPerson((c, d) => {
                    const lifted = [];
                    const keep = text => Tags.join(Tags.split(text).filter(t => (Tags.isFrame(t) ? (lifted.push(t), false) : true)));
                    c.look = keep(c.look);
                    c.outfit = keep(c.outfit);
                    d.style.pos = Tags.join(Tags.unique([...Tags.split(d.style.pos), ...lifted]));
                });
                draw();
                Kit.toast({ title: '스타일로 옮겼어', kind: 'ok', body: '설정 → 스타일에서 확인할 수 있어.' });
                break;
            case 'goto-chars': pane = 'chars'; draw(); break;
            case 'backup-export': {
                const data = Prefs.backup(backupWithKeys);
                const now = new Date();
                const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
                const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
                const a = Object.assign(document.createElement('a'), { href: url, download: `크랙페인터_설정백업_${stamp}.json` });
                document.body.append(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 5000);
                Kit.toast({ title: '설정 백업 파일을 받았어', kind: 'ok', body: backupWithKeys ? 'API 키가 포함돼 있으니 남에게 공유하지 마.' : '설정·캐릭터·스타일이 들어 있어.' });
                break;
            }
            case 'backup-import':
                win?.el.querySelector('[data-backup-file]')?.click();
                break;
            case 'clear-room': {
                if (!roomId || !Kit.confirmTap(btn, '정말 모두 삭제')) return;
                for (const r of await Vault.roomList(roomId)) await Vault.dropRecord(roomId, r.messageKey);
                document.querySelectorAll('.kp-figure').forEach(f => f.remove());
                fillStorage();
                break;
            }
            default:
        }
    }

    function savePersonField(field, value) {
        editPerson(c => { c[field] = field === 'aliases' ? value.split(',').map(a => a.trim()).filter(Boolean) : value; });
        if (field === 'look' || field === 'outfit') {
            const box = win?.el.querySelector('[data-stray]');
            const cur = Prefs.get().characters.find(x => x.id === person);
            if (box && cur) box.innerHTML = strayHtml(cur);
        }
    }

    function wire(el) {
        // 모든 입력칸은 치는 대로 자동 저장 (포커스 안 날림, 창 닫아도 유지)
        el.addEventListener('input', ev => {
            const t = ev.target;
            const d = t.dataset;
            const roomId = Site.room();
            if (t.tagName === 'TEXTAREA') grow(t);
            if ('pasteText' in d) {
                pasteDraft = t.value;
            } else if ('charSearch' in d) {
                charQuery = t.value;
                const pos = t.selectionStart;
                draw();
                const again = win?.el.querySelector('[data-char-search]');
                if (again) { again.focus(); again.setSelectionRange(pos, pos); }
            } else if ('storyStyle' in d) {
                const sid = Site.storyPeek().id;
                if (sid) {
                    Prefs.edit(p => { if (t.value) p.storyStyle[sid] = t.value; else delete p.storyStyle[sid]; });
                    draw();
                    flashSaved();
                    Kit.toast({ title: t.value ? '이 스토리 스타일을 바꿨어' : '기본 스타일을 쓰도록 바꿨어', kind: 'ok' });
                }
            } else if (d.secret) {
                scheduleSave(`secret:${d.secret}`, () => saveKey(d.secret, t.value), 350);
            } else if (d.c) {
                const val = t.value;
                scheduleSave(`c:${person}:${d.c}`, () => savePersonField(d.c, val));
            } else if (d.k && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) {
                const val = 'num' in d ? Number(t.value) : t.value;
                scheduleSave(`k:${d.k}`, () => Prefs.edit(p => assign(p, d.k, val)));
            } else if (d.room && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) {
                const val = t.value;
                if (roomId) scheduleSave(`room:${roomId}:${d.room}`, () => Prefs.edit(p => { p.rooms[roomId] = { ...(p.rooms[roomId] || {}), [d.room]: val }; }));
            }
        });
        el.addEventListener('click', ev => {
            const nav = ev.target.closest('[data-pane]');
            if (nav) { flushPending(); pane = nav.dataset.pane; person = null; draw(); return; }
            const who = ev.target.closest('[data-person]');
            if (who) { flushPending(); person = who.dataset.person; draw(); return; }
            const seg = ev.target.closest('.segmented button');
            if (seg) {
                const key = seg.parentElement.dataset.seg;
                if (key === 'char-filter') { charFilter = seg.dataset.v; draw(); return; }
                const set = SEGMENTS[key];
                if (set) { Prefs.edit(d => set(d, seg.dataset.v)); flashSaved(); }
                draw();
                return;
            }
            const btn = ev.target.closest('[data-do]');
            if (btn && !btn.closest('.traffic')) act(btn.dataset.do, btn);
        });
        el.addEventListener('change', async ev => {
            const t = ev.target;
            const d = t.dataset;
            const roomId = Site.room();
            if ('charsFile' in d) {
                const file = t.files?.[0];
                t.value = '';
                if (!file) return;
                try {
                    const data = JSON.parse(await file.text());
                    applyParsedImport(Chars.fromJson(data), roomId);
                } catch (e) {
                    Kit.toast({ title: 'JSON을 읽지 못했어', kind: 'bad', body: String(e?.message || e) });
                }
            } else if ('backupFile' in d) {
                const file = t.files?.[0];
                t.value = '';
                if (!file) return;
                try {
                    const data = JSON.parse(await file.text());
                    const c = Prefs.restore(data);
                    draw();
                    const parts = [
                        c.characters && `캐릭터 ${c.characters}`,
                        c.presets && `프리셋 ${c.presets}`,
                        c.rooms && `채팅방 ${c.rooms}`,
                        c.keys && `API 키 ${c.keys}`
                    ].filter(Boolean);
                    Kit.toast({ title: '설정을 불러왔어', kind: 'ok', body: parts.length ? parts.join(' · ') : '기본 설정을 적용했어.' });
                } catch (e) {
                    Kit.toast({ title: '백업을 불러오지 못했어', kind: 'bad', body: String(e?.message || e) });
                }
            } else if ('storyStyle' in d) {
                const sid = Site.storyPeek().id;
                if (sid) {
                    Prefs.edit(p => { if (t.value) p.storyStyle[sid] = t.value; else delete p.storyStyle[sid]; });
                    draw();
                    flashSaved();
                    Kit.toast({ title: t.value ? '이 스토리 스타일을 바꿨어' : '기본 스타일을 쓰도록 바꿨어', kind: 'ok' });
                }
            } else if (d.secret) {
                cancelPending(`secret:${d.secret}`);
                saveKey(d.secret, t.value);
                flashSaved();
            } else if (d.k) {
                cancelPending(`k:${d.k}`);
                const value = 'num' in d ? Number(t.value) : t.value;
                Prefs.edit(p => assign(p, d.k, value));
                flashSaved();
                if (d.k === 'model') draw();
            } else if (d.c) {
                cancelPending(`c:${person}:${d.c}`);
                savePersonField(d.c, t.value);
                flashSaved();
            } else if (d.room) {
                cancelPending(`room:${roomId}:${d.room}`);
                if (roomId) { Prefs.edit(p => { p.rooms[roomId] = { ...(p.rooms[roomId] || {}), [d.room]: t.value }; }); flashSaved(); }
            } else if (d.sw) {
                toggled(d.sw, t.checked, roomId);
            }
        });
    }

    function toggled(name, on, roomId) {
        if (name === 'backup-keys') {
            backupWithKeys = on;
        } else if (name.startsWith('folder-')) {
            const key = name.slice(7);
            Prefs.edit(p => { p.folder[key] = on; });
            flashSaved();
            if (key === 'enabled' && on) Disk.status().then(st => { if (!st.set) win?.el.querySelector('[data-do="folder-pick"]')?.click(); });
        } else if (name === 'qualityV45' || name === 'useCoords') {
            Prefs.edit(p => { p.gen[name] = on; });
            flashSaved();
        } else if (name === 'person-room' || name.startsWith('room-')) {
            if (!roomId) return;
            const id = name === 'person-room' ? person : name.slice(5);
            Prefs.setRoomChar(roomId, id, on);
            flashSaved();
            if (pane === 'chars' && !person) draw();
            if (pane === 'room') draw();
        }
    }

    async function testNai() {
        const box = win?.el.querySelector('[data-nai-status]');
        if (!box) return;
        const key = Prefs.keys().naiKey;
        if (!key) { box.innerHTML = '<b class="bad-text">토큰이 없어</b>'; return; }
        box.innerHTML = '<small>확인 중…</small>';
        try {
            const sub = await Http.send({ url: 'https://image.novelai.net/user/subscription', headers: { Authorization: `Bearer ${key}` }, timeout: 20000 });
            const tier = ['Paper', 'Tablet', 'Scroll', 'Opus'][sub?.tier] || `Tier ${sub?.tier}`;
            const left = sub?.trainingStepsLeft || {};
            const anlas = (left.fixedTrainingStepsLeft || 0) + (left.purchasedTrainingSteps || 0);
            box.innerHTML = `<b class="ok-text">연결됨</b><small>${esc(tier)} · Anlas ${anlas.toLocaleString()}${sub?.active === false ? ' · 구독 비활성' : ''}</small>`;
        } catch (e) {
            box.innerHTML = `<b class="bad-text">실패</b><small>${esc(e.message)}</small>`;
        }
    }

    async function testLlm() {
        const box = win?.el.querySelector('[data-llm-status]');
        if (!box) return;
        const p = Prefs.get();
        const k = Prefs.keys();
        const prov = p.analyzer.provider;
        const pick = {
            claude: [k.claudeKey, p.analyzer.claudeModel],
            deepseek: [k.deepseekKey, p.analyzer.deepseekModel],
            gemini: [k.geminiKey, p.analyzer.geminiModel]
        }[prov] || [k.geminiKey, p.analyzer.geminiModel];
        box.innerHTML = '<small>확인 중…</small>';
        try {
            await Analyst.ping(prov, pick[0], pick[1]);
            box.innerHTML = '<b class="ok-text">연결됨</b><small>JSON 응답 확인</small>';
        } catch (e) {
            box.innerHTML = `<b class="bad-text">실패</b><small>${esc(e.message)}</small>`;
        }
    }

    return { open };
})();


// ── boot.js ──
// 시작 — 한 페이지에 한 번만
if (!window.__crackPainter) {
    window.__crackPainter = VERSION;
    const go = () => {
        try { Inline.start(); } catch (e) { console.error('[크랙 페인터] 시작하지 못했어', e); }
    };
    if (document.body) setTimeout(go, 600);
    else addEventListener('DOMContentLoaded', () => setTimeout(go, 600));
}

})();
