// 테스트용: 브라우저 없이 순수 모듈만 불러온다
import { readFileSync } from 'node:fs';
const src = p => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
export const { Tags, Models, Compose, Plan, Nai, Chars } = new Function(
    ['lib/tags.js', 'lib/compose.js', 'lib/plan.js', 'lib/novelai.js', 'lib/chars.js'].map(src).join('\n') + '\nreturn { Tags, Models, Compose, Plan, Nai, Chars };'
)();

export function loadPrefsAndAnalyst({ httpSend } = {}) {
    const store = new Map();
    const GM_getValue = (k, d) => (store.has(k) ? store.get(k) : d);
    const GM_setValue = (k, v) => { store.set(k, v); };
    const Http = { send: httpSend || (async () => ({})) };
    const { Prefs, Analyst } = new Function(
        'Tags', 'Models', 'Plan', 'Nai', 'Http', 'GM_getValue', 'GM_setValue',
        ['data/prefs.js', 'net/analyst.js'].map(src).join('\n') + '\nreturn { Prefs, Analyst };'
    )(Tags, Models, Plan, Nai, Http, GM_getValue, GM_setValue);
    return { Prefs, Analyst, store };
}
