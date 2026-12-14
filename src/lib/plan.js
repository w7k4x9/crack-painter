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
