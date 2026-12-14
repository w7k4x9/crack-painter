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
