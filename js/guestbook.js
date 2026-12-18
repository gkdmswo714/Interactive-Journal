/* ------------------------------------------------------------
 * 댓글(단톡방) 창 — 2026-12-18, 엔딩 크레딧 바로 아래 (js/ending.js 가 html · mount 를 부름)
 *   저장소: Supabase, 테이블 public.guestbook (2026-12-18 Firebase → Supabase. 예전 코드는 js/guestbook_firebase_prev.js.txt)
 *     열: id · name(비어 있으면 '익명') · text · client_id(이 브라우저의 무작위 문자열) · created_at(서버 시간)
 *   연결 설정: js/config.js 의 SUPABASE { url, key } (비어 있으면 '댓글 기능 준비 중입니다.' 한 줄만)
 *   보안: RLS — 누구나 읽기 · 새 글 쓰기만 (수정/삭제 불가). 실시간: supabase_realtime 에 guestbook 추가됨
 *   숨기기: js/config.js GUESTBOOK_HIDDEN_IDS 또는 data/people.js guestbook.hiddenIds 에 문서 ID
 *
 *   내 글(이 브라우저 clientId) = 오른쪽 진한 회색, 다른 사람 글 = 왼쪽 회색 + 이름 + 아바타
 *   글자는 전부 textContent 로만 넣음 (HTML 로 해석하지 않음)
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  /* ===== 조절용 상수 ===== */
  const GB = {
    SDK: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm',   // Supabase JS (CDN)
    COLLECTION: 'guestbook',
    LIMIT: 300,            // 화면에 불러오는 최근 글 수
    NAME_MAX: 20,
    TEXT_MAX: 300,
    GAP_MS: 10000,         // 같은 브라우저에서 글 하나 보낸 뒤 다음 글까지 (ms)
    ROOM: '외주 스튜디오 이야기'
  };
  const LS = { id: 'gb.clientId', name: 'gb.name', last: 'gb.last' };
  // 개인정보로 보이는 글자: 링크 · 전화번호 · 이메일
  const PII = /(https?:\/\/|www\.|\b[\w.-]+\.(com|net|kr|io|me|co)\b|\b0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}\b|[\w.+-]+@[\w-]+\.[\w.]+)/i;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  };
  function clientId() {
    let id = store.get(LS.id);
    if (!id || id.length < 8) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, '') : Math.random().toString(36).slice(2) + Date.now().toString(36);
      store.set(LS.id, id);
    }
    return id;
  }
  const cfg = () => (window.CONFIG || {}).SUPABASE || {};
  const ready = () => !!(cfg().url && cfg().key);
  const esc = (s) => (window.App && App.esc ? App.esc(s) : String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  const SEND_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PERSON = '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill="#C7C7CC"/><circle cx="14" cy="11" r="4.6" fill="#fff"/><path d="M5.6 23.2c1.4-4 4.6-5.8 8.4-5.8s7 1.8 8.4 5.8" fill="#fff"/></svg>';

  function html(data) {
    const g = (data && data.guestbook) || {};
    const head = `
      <h3 class="gb-title">${esc(g.title || '댓글을 달아주세요!')}</h3>
      <p class="gb-sub">${esc(g.sub || '이 이야기를 본 사람들과 이야기를 나눠보세요.')}</p>`;
    if (!ready()) return `<section class="gb gb--off" aria-label="댓글">${head}<p class="gb-off">${esc(g.off || '댓글 기능 준비 중입니다.')}</p></section>`;
    return `
      <section class="gb" aria-label="댓글">
        ${head}
        <div class="gb-win">
          <header class="gb-head">
            <span class="gb-ava" aria-hidden="true"><i></i><i></i><i></i></span>
            <b class="gb-room">${esc(g.room || GB.ROOM)} <span class="gb-n">(0명)</span></b>
          </header>
          <div class="gb-list" role="log" aria-live="polite" tabindex="0" aria-label="댓글 목록"><p class="gb-empty">불러오는 중…</p></div>
          <form class="gb-form" autocomplete="off">
            <input class="gb-name" type="text" maxlength="${GB.NAME_MAX}" placeholder="이름(선택)" aria-label="이름(선택)">
            <div class="gb-row">
              <textarea class="gb-text" rows="1" maxlength="${GB.TEXT_MAX}" placeholder="메시지를 남겨주세요!" aria-label="메시지"></textarea>
              <button type="submit" class="gb-send" aria-label="보내기" disabled>${SEND_UP}</button>
            </div>
            <p class="gb-warn" role="status" aria-live="polite"></p>
          </form>
        </div>
      </section>`;
  }

  // 날짜·시간 글자
  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const dayText = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`;
  const timeText = (d) => { const h = d.getHours(), m = d.getMinutes(); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(m).padStart(2, '0')}`; };

  function mount(root, data) {
    if (!root || root.classList.contains('gb--off')) return () => {};
    const $ = (s) => root.querySelector(s);
    const list = $('.gb-list'), form = $('.gb-form'), nameIn = $('.gb-name'), textIn = $('.gb-text'), sendB = $('.gb-send'), warn = $('.gb-warn'), nEl = $('.gb-n');
    const me = clientId();
    const hidden = new Set([...(((window.CONFIG || {}).GUESTBOOK_HIDDEN_IDS) || []), ...((((data || {}).guestbook) || {}).hiddenIds || [])]);
    let docs = [];                  // Firestore 에서 온 글
    const pending = new Map();      // 내가 보냈지만 아직 저장 확인 전 / 실패한 글 (id → 글)
    let alive = true, unsub = null, api = null, first = true;

    nameIn.value = store.get(LS.name) || '';
    const syncBtn = () => { sendB.disabled = !textIn.value.trim(); };
    const say = (t) => { warn.textContent = t || ''; };

    function row(m, prev) {
      const mine = m.clientId === me;
      const d = m.at;
      const frag = document.createDocumentFragment();
      if (!prev || dayKey(prev.at) !== dayKey(d)) {
        const sep = document.createElement('p'); sep.className = 'gb-day'; sep.textContent = dayText(d); frag.appendChild(sep);
      }
      const cont = prev && prev.clientId === m.clientId && dayKey(prev.at) === dayKey(d);   // 같은 사람이 연달아 → 이름·아바타 첫 글에만
      const r = document.createElement('div');
      r.className = 'gb-m ' + (mine ? 'gb-m--me' : 'gb-m--them') + (cont ? ' gb-m--cont' : '') + (m.failed ? ' is-failed' : '') + (m.pending ? ' is-pending' : '');
      if (!mine) {
        const av = document.createElement('span'); av.className = 'gb-m-ava'; av.setAttribute('aria-hidden', 'true');
        if (!cont) av.innerHTML = PERSON;                 // 고정된 그림만 (글자는 넣지 않음)
        r.appendChild(av);
      }
      const col = document.createElement('div'); col.className = 'gb-m-col';
      if (!mine && !cont) { const nm = document.createElement('span'); nm.className = 'gb-m-name'; nm.textContent = m.name || '익명'; col.appendChild(nm); }
      const line = document.createElement('div'); line.className = 'gb-m-line';
      const b = document.createElement('p'); b.className = 'gb-m-b'; b.textContent = m.text;
      const meta = document.createElement('span'); meta.className = 'gb-m-t';
      if (m.failed) {
        meta.classList.add('gb-m-fail');
        const t = document.createElement('span'); t.textContent = '전송 실패 · ';
        const again = document.createElement('button'); again.type = 'button'; again.className = 'gb-retry'; again.dataset.id = m.id; again.textContent = '다시 보내기';
        meta.append(t, again);
      } else meta.textContent = timeText(d);
      line.append(b, meta);
      col.appendChild(line);
      r.appendChild(col);
      frag.appendChild(r);
      return frag;
    }

    function render() {
      const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
      const all = docs.filter((m) => !hidden.has(m.id));
      pending.forEach((m) => { if (!all.some((x) => x.id === m.id)) all.push(m); });
      all.sort((a, b) => a.at - b.at);
      list.textContent = '';
      if (!all.length) { const e = document.createElement('p'); e.className = 'gb-empty'; e.textContent = '아직 댓글이 없어요. 첫 메시지를 남겨주세요!'; list.appendChild(e); }
      let prev = null;
      all.forEach((m) => { list.appendChild(row(m, prev)); prev = m; });
      nEl.textContent = `(${new Set(all.map((m) => m.clientId)).size}명)`;
      if (first || atBottom) list.scrollTop = list.scrollHeight;   // 처음 열면 맨 아래 · 맨 아래 보고 있으면 새 글 따라감
      first = false;
    }

    const toMsg = (r) => ({ id: String(r.id), name: String(r.name || '익명').slice(0, GB.NAME_MAX), text: String(r.text || '').slice(0, GB.TEXT_MAX), clientId: String(r.client_id || ''), at: r.created_at ? new Date(r.created_at) : new Date() });
    function addDoc(r) {
      const m = toMsg(r);
      if (!docs.some((d) => d.id === m.id)) docs.push(m);
    }
    const fail = () => { list.textContent = ''; const e = document.createElement('p'); e.className = 'gb-empty'; e.textContent = '댓글을 불러오지 못했어요.'; list.appendChild(e); };

    async function connect() {
      try {
        const { createClient } = await import(GB.SDK);
        if (!alive) return;
        const sb = createClient(cfg().url, cfg().key, { auth: { persistSession: false, autoRefreshToken: false } });
        api = { sb };
        const { data: rows, error } = await sb.from(GB.COLLECTION).select('id,name,text,client_id,created_at').order('created_at', { ascending: false }).limit(GB.LIMIT);
        if (!alive) return;
        if (error) { fail(); return; }
        docs = (rows || []).reverse().map(toMsg);
        render();
        // 실시간: 다른 사람이 쓴 글이 새로고침 없이 들어옴
        const ch = sb.channel('guestbook-room')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: GB.COLLECTION }, (payload) => {
            addDoc(payload.new);
            pending.forEach((p, k) => { if (p.serverId && p.serverId === String(payload.new.id)) pending.delete(k); });
            render();
          })
          .subscribe();
        unsub = () => { try { sb.removeChannel(ch); } catch (_) {} };
      } catch (_) { fail(); }
    }

    async function write(m) {
      if (!api) { m.failed = true; render(); return; }
      m.failed = false; m.pending = true; render();
      try {
        const { data: row, error } = await api.sb.from(GB.COLLECTION).insert({ name: m.name, text: m.text, client_id: me }).select('id,name,text,client_id,created_at').single();
        if (error) throw error;
        m.pending = false; m.serverId = String(row.id);
        pending.delete(m.id);
        addDoc(row);
        render();
      } catch (_) {
        m.pending = false; m.failed = true; render();
      }
    }

    function send() {
      const text = textIn.value.replace(/\s+$/, '').slice(0, GB.TEXT_MAX);
      if (!text.trim()) return;
      const last = Number(store.get(LS.last)) || 0;
      if (Date.now() - last < GB.GAP_MS) { say('잠시 후 다시 보내주세요'); return; }
      const name = nameIn.value.trim().slice(0, GB.NAME_MAX) || '익명';
      store.set(LS.name, nameIn.value.trim().slice(0, GB.NAME_MAX));
      store.set(LS.last, String(Date.now()));
      say(PII.test(text) || PII.test(name) ? '개인정보는 남기지 말아주세요.' : '');
      const id = 'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const m = { id, name, text, clientId: me, at: new Date(), pending: true };
      pending.set(id, m);                     // 바로 내 말풍선으로 (낙관적 표시)
      textIn.value = ''; syncBtn();
      first = true; render();
      write(m);
    }

    form.addEventListener('submit', (e) => { e.preventDefault(); send(); });
    textIn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }   // Enter 전송 · Shift+Enter 줄바꿈
    });
    textIn.addEventListener('input', () => {
      syncBtn();
      textIn.style.height = 'auto'; textIn.style.height = Math.min(textIn.scrollHeight, 120) + 'px';
      if (PII.test(textIn.value)) say('개인정보는 남기지 말아주세요.'); else if (warn.textContent === '개인정보는 남기지 말아주세요.') say('');
    });
    list.addEventListener('click', (e) => {
      const b = e.target.closest('.gb-retry'); if (!b) return;
      const m = pending.get(b.dataset.id); if (m) write(m);
    });

    // 테스트용: window.__GB_MOCK = [{id,name,text,clientId,at}] 이 있으면 서버 대신 그것으로 그림
    if (Array.isArray(window.__GB_MOCK)) { docs = window.__GB_MOCK.map((m) => ({ ...m, at: new Date(m.at) })); render(); }
    else connect();

    return () => { alive = false; if (unsub) unsub(); };
  }

  window.Guestbook = { html, mount, GB, ready };
})();
