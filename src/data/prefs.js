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
