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
