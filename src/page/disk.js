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
