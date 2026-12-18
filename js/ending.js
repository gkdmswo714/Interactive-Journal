/* ------------------------------------------------------------
 * 엔딩 (세 인물을 모두 본 뒤) — 2026-12-17
 *   콘셉트: 끝났다고 생각한 순간 끝나지 않는다.
 *   인트로 확인창(들어올 땐 '아니오'가 안 눌림)과 짝 → 엔딩에서는 '예(퇴근)'가 안 눌림 → 하루가 그대로 반복
 *
 *   (1 '열람 완료 3/3' 도장은 js/lineup.js 의 마지막 나열 Lineup.final)
 *   2 받은 말 목록   검정 바탕 + 흰 제목, 스크롤하면 한 줄씩 (experience.endingLines, 문장마다 cat 색 형광펜)
 *   3 퇴근하기       흰 화면 · 오른쪽 위 시계 · [퇴근하기]. 스크롤은 여기서 멈춤 (이 장면만), 눌러야 진행
 *   4 퇴근 확인창    인트로 확인창과 같은 모양. [예]는 흔들리기만, [아니오]는 아무 일 없음
 *                   → [예] 2번 또는 3초 뒤 5로
 *   5 마지막 알림    [답장] → 무엇을 쓰든 지워지고 "넵 가능합니다" → 읽음 → 1초 뒤 창이 닫힘
 *   6 다음 날        시계가 오후 11:58 → 오전 9:00 으로 촤르륵 → 인트로 첫 알림이 그대로 다시 + 몇 개 더
 *   7 끝 한 줄       0.8초에 걸쳐 검게 → ending.line 을 한 줄씩 (1.8초 뒤 0.4초 페이드로 다음 줄) → 2초 뒤 스크롤 안내
 *   8 크레딧         [ studio eul ] · 취재 정보 · 크레딧 · 참고한 작업 · 다시 보기 · 처음으로
 *   입력한 글은 어디에도 저장·전송하지 않음.
 *   문구는 data/people.js 의 "ending" · "info" · "references"
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  /* ===== 조절용 상수 ===== */
  const EF = {
    TRI: true,               // 2026-12-19 새 엔딩 앞부분: 검정 + 삼각형 세 동물 → 가운데 문장 한 줄씩 → '이제 다시, 당신의 차례입니다.' → '작업실로 돌아가는 중...' → 흰 작업실(내 포스터)
                             //   false = 예전 (검정 화면 문장 4줄 .ef-intro + 받은 말 목록)
    TRI_BLACK_MS: 800,       // 검게 바뀌는 시간
    TRI_IN: ['판다', '오리', '기린'],   // 나타나는 순서
    TRI_IN_GAP: 300,         // 동물 사이 간격
    TRI_IN_FADE: 500,        // 동물 하나가 나타나는 시간
    TRI_LINE_AFTER: 800,     // 세 동물이 다 나온 뒤 첫 줄까지
    TRI_LINE_HOLD: 2000,     // 한 줄이 떠 있는 시간
    TRI_LINE_FADE: 400,      // 줄이 바뀌는 페이드
    TRI_OUT: 500,            // 동물+문장이 함께 사라지는 시간
    TRI_TURN_HOLD: 2000,     // '이제 다시, 당신의 차례입니다.' 유지
    TRI_BACK_HOLD: 1500,     // '작업실로 돌아가는 중...' 유지
    TRI_WHITE_MS: 1500,      // 흰 화면으로 바뀌는 시간
    TRI_SCROLL_GAP: 650,     // 스크롤로 넘길 때 너무 빨리 여러 번 넘어가지 않게
    DESK_HOLD: 2600,         // 흰 작업실: 포스터·'수정 요청 대기 중'만 보이다가 '오늘 작업은 여기까지.' + [퇴근하기]가 나오기까지
    LIST: false,             // 2026-12-19 받은 말 목록 (true = 다시 보임)
    NEXT_DAY_NTS: false,   // 2026-12-19 true = 예전처럼 다음 날 09:00 에 알림이 띠링띠링 다시 쌓임
    LIST_HIDE_SRC: ['개미'],   // 2026-12-19 받은 말 목록에서 뺄 동물 (빈 배열이면 예전처럼 다 보임)
    LIST_STEP_VH: 0.16,      // 2: 한 줄이 쌓이는 데 필요한 스크롤 (화면 높이 배수) — 작을수록 빨리
    LIST_TAIL_VH: 0.35,      // 2: 다 쌓인 뒤 3번까지 남는 스크롤
    NUDGE_MS: 5000,          // 3: [퇴근하기]를 이만큼 안 누르면 버튼이 살짝 깜빡임
    DLG_AUTO_MS: 3000,       // 4: 확인창이 뜬 뒤 이만큼 지나면 알림이 들어옴
    DLG_YES_MAX: 2,          // 4: [예]를 이만큼 누르면 알림이 들어옴
    REPLY_IDLE_MS: 1400,     // 5: 입력을 멈추고 이만큼 지나면 저절로 지워지기 시작
    REPLY_EMPTY_MS: 4000,    // 5: 아무것도 안 쓰고 이만큼 지나면 저절로 쳐지기 시작
    REPLY_DEL_MS: 55,        // 5: 한 글자 지우는 간격
    REPLY_KEY_MS: 110,       // 5: "넵 가능합니다" 한 글자 치는 간격
    REPLY_PAUSE: 500,        // 5: 다 지운 뒤 / 다 친 뒤 멈춤
    REPLY_READ_MS: 1100,     // 5: 전송 후 '읽음'까지
    CLOSE_AFTER_READ: 1000,  // 5: '읽음' 뒤 확인창·알림이 닫히기까지
    SPIN_WAIT: 700,          // 6: 창이 닫히고 시계가 돌기 시작하기까지
    SPIN_MS: 2500,           // 6: 오후 11:58 → 오전 9:00 걸리는 시간
    NEXT_GAPS: [700, 450, 320],   // 6: 첫 알림 뒤 다음 알림들이 오는 간격 (이 개수만큼 더 옴)
    BLACK_MS: 800,           // 7: 검게 꺼지는 시간
    LINE_IN: 400,            // 7: 검게 된 뒤 첫 줄이 뜨기까지
    LINE_HOLD: 1800,         // 7: 한 줄이 떠 있는 시간 (그 뒤 다음 줄)
    LINE_FADE: 400,          // 7: 줄이 사라지는/나타나는 시간
    CUE_AFTER: 2000,         // 7: 마지막 줄 뒤 스크롤 안내 + 스크롤 풀림
    INTRO_VH: 1.6,           // 2026-12-18 1(새): 검정 화면 문장 장면 길이 (화면 높이 배수)
    INTRO_BLACK_MS: 800,     // 1(새): 검게 바뀌는 시간
    INTRO_GAP: 1200,         // 1(새): 줄과 줄 사이 간격
    INTRO_FADE: 400,         // 1(새): 줄이 나타나는 시간
    INTRO_CUE_AFTER: 2000    // 1(새): 마지막 줄 뒤 scroll ↓
  };

  const esc = (s) => App.esc(s);
  const br = (t) => String(t ?? '').split('\n').map(esc).join('<br>');
  const reduce = () => App.reduceMotion();
  const CATS = { edit: 1, time: 1, money: 1, due: 1, steal: 1 };
  const toMin = (s) => { const m = /(\d+):(\d+)/.exec(String(s || '')); return m ? (+m[1]) * 60 + (+m[2]) : 0; };
  const fmtClock = (min) => { min = ((Math.round(min) % 1440) + 1440) % 1440; const h = Math.floor(min / 60), m = min % 60; return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(m).padStart(2, '0')}`; };

  // 받은 말 목록: 작업실 결말에 쌓이던 말 (experience.endingLines 순서)
  function lines(data) {
    const x = data.experience || {}, ev = x.events || {}, thread = (x.thread || []).filter(Boolean);
    return (x.endingLines || Object.keys(ev)).map((k) => {
      if (k === 'thread:마지막') { const t = [...thread].reverse().find((i) => i.source); return t ? { text: t.text, source: t.source, cat: t.cat } : null; }
      const e = ev[k]; return e ? { text: e.line || e.text, source: e.source, cat: e.cat } : null;
    }).filter((l) => l && l.text && !(EF.LIST_HIDE_SRC || []).includes(l.source));   // 2026-12-19 개미는 이야기에서 빠져서 목록에서도 뺌 (예전: 다 보임)
  }
  const faceOf = (data, who) => { const a = (data.animals || {})[who] || {}; return a.avatar || (a.faces ? a.faces + 'meh.svg' : '') || a.icon || ''; };

  // 인트로 알림과 같은 카드 (js/scenes.js 랜딩과 같은 마크업)
  function ntHTML(n, extra = '') {
    const type = n.type === 'call' ? 'call' : 'message';
    return `<div class="nt nt--${type} ${extra}" style="--r:0" role="status" data-type="${type}">
        <div class="nt-icon">${(App.ICONS || {})[type] || ''}</div>
        <div class="nt-txt">
          <div class="nt-row"><span class="nt-name">${esc(n.sender)}</span><span class="nt-time">${esc(n.time || '지금')}</span></div>
          <p class="nt-msg">${esc(n.text || (type === 'call' ? '부재중 전화' : ''))}</p>
        </div>
      </div>`;
  }

  // 2026-12-19 삼각형 세 동물 장면 (EF.TRI)
  function triHTML(data) {
    const e = data.ending || {}, an = data.animals || {};
    const ord = (e.triOrder || ['기린', '판다', '오리']).filter((k) => an[k]);
    const pos = ['top', 'left', 'right'];
    return `<section class="ef-tri" data-hint-off aria-live="polite">
        <div class="ef-tri-stage">
          <div class="ef-tri-box">
            ${ord.map((k, i) => { const a = an[k] || {}; const n = EF.TRI_IN.indexOf(k); return `<figure class="ef-tri-a ef-tri-a--${pos[i]}" data-who="${esc(k)}" style="--n:${n < 0 ? i : n}">
              ${a.icon ? `<img src="${esc(a.icon)}" alt="" data-ph>` : ''}<figcaption>${esc(a.name || k)}</figcaption></figure>`; }).join('')}
            <div class="ef-tri-lines">${(e.intro || []).map((t) => `<p class="ef-tri-l quiet-line">${br(t)}</p>`).join('')}</div>
          </div>
          <p class="ef-tri-turn quiet-line">${br(e.turn || '이제 다시, 당신의 차례입니다.')}</p>
          <div class="ef-tri-back"><svg class="open-cover-star ef-tri-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.00,1.30 L14.59,9.24 L22.94,9.25 L16.18,14.16 L18.76,22.10 L12.00,17.20 L5.24,22.10 L7.82,14.16 L1.06,9.25 L9.41,9.24 Z" stroke="none"/><!-- 2026-12-19 뾰족한 별 (예전: 둥근 모서리 — d="M12 1.8l2.9 6.6…" stroke-linejoin round) --></svg><p class="open-cover-t">${esc(e.back || '작업실로 돌아가는 중...')}</p></div><!-- 2026-12-19 별: 처음('작업실을 여는 중...')과 반대 방향 · 회색 -->
          <div class="ef-tri-white" aria-hidden="true"></div>
        </div>
      </section>`;
  }
  // 흰 작업실: 독자가 만든 1차 포스터 (js/experience.js 가 window.__EX_POSTER1 에 남김. 체험을 건너뛰었으면 빈 포스터)
  function deskHTML(data) {
    const d = (data.ending || {}).desk || {};
    return `<div class="ef-desk">
        <div class="ef-desk-poster" aria-hidden="true"></div>
        <p class="ef-desk-file">${esc(d.file || '포스터_시안_1차.ai')}</p>
        <p class="ef-desk-st">${esc(d.status || '수정 요청 대기 중')}</p>
      </div>`;
  }

  function html(data) {
    const e = data.ending || {};
    const off = e.off || {}, dl = e.dialog || {}, n = e.notification || {};
    const info = data.info || {};
    const ls = lines(data);
    const ord = ((data.lineup || {}).order || []).filter((k) => (data.descents || []).some((d) => d && d.who === k));
    const lineArr = (Array.isArray(e.line) ? e.line : [e.line]).filter(Boolean);
    const studio = String((window.CONFIG || {}).STUDIO_NAME || 'studio eul').toLowerCase();
    return `
      <div class="ef">
        ${EF.TRI ? triHTML(data) : ''}
        <!-- 2026-12-18 1(새): '열람 완료' 도장 대신 검정 화면 + 한 줄씩 (ending.intro) — 2026-12-19 EF.TRI 이면 위 삼각형 장면이 대신 -->
        ${!EF.TRI && (e.intro || []).length ? `<section class="ef-intro" data-hint-off style="height:${EF.INTRO_VH * 100 + 100}vh">
          <div class="ef-intro-stage">
            <div class="ef-intro-lines">${e.intro.map((t, i) => `<p class="ef-intro-l quiet-line" style="--i:${i}">${br(t)}</p>`).join('')}</div>
            <div class="ef-intro-cue">${window.UI ? UI.cue(e.cue || 'scroll', '↓', 'is-dark') : ''}</div>
          </div>
        </section>` : ''}
        ${EF.LIST ? '' : '<!-- 2026-12-19 받은 말 목록은 EF.LIST = false 로 숨김 -->'}
        <section class="ef-list"${EF.LIST ? '' : ' hidden'} style="height:${(1 + ls.length * EF.LIST_STEP_VH + EF.LIST_TAIL_VH) * 100}vh">
          <div class="ef-list-stage">
            <h2 class="ef-list-t quiet-line">${esc(e.listTitle || '')}</h2>
            <ol class="ef-lines">
              ${ls.map((l) => `<li><p><mark class="ef-hl"${CATS[l.cat] ? ` data-cat="${esc(l.cat)}"` : ''}${l.source ? ` data-src="${esc(l.source)}"` : ''}>${esc(l.text)}</mark></p>
                <span class="ef-who">${esc(l.source || '')}${faceOf(data, l.source) ? `<img src="${esc(faceOf(data, l.source))}" alt="" data-ph>` : ''}</span></li>`).join('')}
            </ol>
          </div>
        </section>

        <section class="ef-off" data-hint-off>
          <div class="ef-stage">
            <p class="ef-clock" aria-hidden="true">${esc(fmtClock(toMin(off.clock || '23:58')))}</p>
            <p class="ef-count">${esc(e.count || '당신이 이 이야기를 보는 동안 받은 연락')} <b class="ef-n">0</b>${esc(e.unit || '통')}</p>
            <div class="ef-center">
              ${EF.TRI ? deskHTML(data) : ''}
              <p class="ef-center-t">${br(off.text || '오늘 작업은 여기까지.')}</p>
              <button type="button" class="ef-go">${esc(off.button || '퇴근하기')}</button>
            </div>

            <div class="dlg-wrap ef-dlg" aria-hidden="true">
              <div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="efDlgTitle">
                <div class="dlg-icon">${App.PERSON_ICON || ''}</div>
                <p class="dlg-title" id="efDlgTitle">${esc(dl.title || '퇴근하시겠습니까?')}</p>
                ${dl.body ? `<p class="dlg-body">${esc(dl.body)}</p>` : ''}
                <div class="dlg-btns">
                  <button type="button" class="dlg-btn dlg-no">${esc(dl.no || '아니오')}</button>
                  <button type="button" class="dlg-btn dlg-yes">${esc(dl.yes || '예')}</button>
                </div>
              </div>
            </div>

            <div class="ef-noti" hidden>
              <div class="ef-noti-card">
                ${ntHTML({ type: 'message', sender: n.sender || 'A사 담당자', time: n.time || '지금', text: n.text || '' }, 'on')}
                <button type="button" class="ef-reply">${esc(e.replyLabel || '답장')}</button>
              </div>
              <div class="ef-chat" hidden>
                <div class="ed-list ef-chat-list" role="log" aria-live="polite">
                  <div class="ms ms--them on">${esc(n.text || '')}</div>
                </div>
                <form class="ch-input ed-input ef-input" autocomplete="off">
                  <label class="ch-field ed-field"><span class="sr-only">${esc(e.placeholder || '메시지 입력')}</span>
                    <input type="text" class="ed-in" placeholder="${esc(e.placeholder || 'iMessage')}" maxlength="80" enterkeyhint="send">
                  </label>
                  <button type="submit" class="ch-send ed-send" aria-label="보내기"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                </form>
              </div>
            </div>

            <div class="nt-list ef-nts" aria-live="polite"></div>

            <div class="ef-black" aria-live="polite">
              ${lineArr.map((t) => `<p class="ef-line quiet-line">${br(t)}</p>`).join('')}
              <div class="ef-cue">${window.UI ? UI.cue(e.cue || 'scroll', '↓', 'is-dark') : ''}</div>
            </div>
          </div>
        </section>

        ${window.Guestbook ? `<section class="ef-gb">${Guestbook.html(data)}</section>` : ''}<!-- 2026-12-19 검정 화면과 흰 크레딧 사이 댓글 창 -->

        <section class="ef-credits">
          <div class="ef-cr-in">
            <!-- 2026-12-17 맨 위 제목 = 기사 제목 (index.html <title> 한 곳에서). 예전: <p class="ef-cr-studio">[ studio eul ]</p> -->
            <h2 class="ef-cr-title">${esc(document.title || studio)}</h2>
            ${Array.isArray(info.method) && info.method.length ? `<ul class="ef-cr-method">${info.method.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
            ${(info.credits || []).length ? `<dl class="ef-cr-credits">${info.credits.map((c) => `<div><dt>${esc(c.role)}</dt><dd>${esc(c.name)}</dd></div>`).join('')}</dl>` : ''}
            ${(data.references || []).length ? `<section class="ef-cr-refs"><h3>참고한 작업</h3><ul>${data.references.map((r) =>
              `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.who)}</a>${r.title ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener">〈${esc(r.title)}〉</a>` : ''}</li>`).join('')}</ul></section>` : ''}
            <!-- 2026-12-17 다시 보기 = 동물 얼굴 3개 (또잉또잉) + '클릭해서 다시 보기'. 예전: 테두리 사각 버튼 '{name} 다시 보기' -->
            <div class="ef-cr-replay ef-cr-faces">
              ${ord.map((k, i) => { const a = (data.animals || {})[k] || {}; const nm = a.name || k; const face = a.avatar || (a.faces ? a.faces + 'meh.svg' : ''); return `<button type="button" class="ef-replay ef-face" data-who="${esc(k)}" style="--i:${i}" title="${esc(nm)}" aria-label="${esc(nm)} 이야기 다시 보기">${face ? `<img src="${esc(face)}" alt="" data-ph>` : esc(nm)}</button>`; }).join('')}
              <span class="ef-face-t">${esc(e.replayHint || '클릭해서 다시 보기')}</span>
            </div>
            <div class="ef-cr-foot">
              <button type="button" class="ef-home">${esc(e.home || '처음으로')}</button>
              <p class="ef-copy">${esc(e.copyright || '')}</p>
            </div>
            <!-- 2026-12-19 댓글 창은 크레딧 위(검정 '퇴근' 화면 바로 다음)로 옮김. 예전 자리: 여기 (.ef-cr-foot 아래) -->
          </div>
        </section>
      </div>`;
  }

  function mount(root, data, container) {
    const e = data.ending || {};
    const forced = e.forced || '넵 가능합니다';
    const $ = (s) => root.querySelector(s);
    const listSec = $('.ef-list'), items = [...root.querySelectorAll('.ef-lines li')];
    const offSec = $('.ef-off'), stage = $('.ef-stage');
    const clock = $('.ef-clock'), nEl = $('.ef-n');
    const goBtn = $('.ef-go');
    const wrap = $('.ef-dlg'), box = wrap.querySelector('.dlg');
    const noti = $('.ef-noti'), card = noti.querySelector('.nt'), replyBtn = $('.ef-reply');
    const chat = $('.ef-chat'), chatList = $('.ef-chat-list'), form = $('.ef-input'), input = $('.ed-in'), field = $('.ed-field');
    const nts = $('.ef-nts'), black = $('.ef-black'), lineEls = [...root.querySelectorAll('.ef-line')];
    const html = document.documentElement;
    const rm = reduce();
    const timers = new Set();
    let alive = true, locked = false, released = false, phase = 'wait', nudgeT = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, rm ? Math.min(ms, 60) : ms); timers.add(t); return t; };
    const wait = (ms) => new Promise((res) => later(res, ms));
    const ding = (type) => App.ding && App.ding(type);
    const hit = (el) => { window.Counter && Counter.hit(el); nEl.textContent = window.Counter ? Counter.value() : 0; };

    /* ---- 1(새) 검정 화면 문장: 장면 위쪽이 화면 절반까지 오면 검게 → 한 줄씩 → scroll ↓ (위로 많이 올리면 처음부터) ---- */
    const intro = $('.ef-intro'), introLines = [...root.querySelectorAll('.ef-intro-l')];
    let introOn = false, introTs = [];
    function onIntro() {
      if (!intro) return;
      const r = intro.getBoundingClientRect(), vh = window.innerHeight;
      if (!introOn && r.top < vh * 0.5) {
        introOn = true; intro.classList.add('on');
        introLines.forEach((l, i) => introTs.push(later(() => l.classList.add('in'), EF.INTRO_BLACK_MS + i * EF.INTRO_GAP)));
        introTs.push(later(() => intro.classList.add('cue'), EF.INTRO_BLACK_MS + (introLines.length - 1) * EF.INTRO_GAP + EF.INTRO_FADE + EF.INTRO_CUE_AFTER));
      } else if (introOn && r.top > vh * 0.95) {
        introOn = false; introTs.forEach(clearTimeout); introTs = [];
        intro.classList.remove('on', 'cue'); introLines.forEach((l) => l.classList.remove('in'));
      }
      intro.classList.toggle('cue-off', -r.top > vh * 0.15 && intro.classList.contains('cue'));
    }

    /* ---- 2026-12-19 삼각형 장면 (EF.TRI): 닿으면 스크롤을 멈추고 시간으로 진행, 스크롤하면 다음 줄로 ---- */
    const tri = $('.ef-tri'), triLines = tri ? [...tri.querySelectorAll('.ef-tri-l')] : [];
    let triState = 'idle', triStep = -1, triT = 0, triLast = 0;
    const triTop = () => tri.getBoundingClientRect().top + window.scrollY;
    function triStart() {
      triState = 'run';
      window.scrollTo(0, triTop());
      html.classList.add('ef-locked');
      tri.classList.add('on');
      later(() => tri.classList.add('figs'), EF.TRI_BLACK_MS);
      const allIn = EF.TRI_BLACK_MS + (EF.TRI_IN.length - 1) * EF.TRI_IN_GAP + EF.TRI_IN_FADE;
      triT = later(() => triGo(0), allIn + EF.TRI_LINE_AFTER);
    }
    function triGo(n) {
      clearTimeout(triT); timers.delete(triT);
      triStep = n;
      const L = triLines.length;
      if (n < L) {
        triLines.forEach((l, i) => l.classList.toggle('in', i === n));
        triT = later(() => triGo(n + 1), EF.TRI_LINE_FADE + EF.TRI_LINE_HOLD);
      } else if (n === L) {            // 동물·문장이 함께 사라지고 → 차례 문장
        tri.classList.add('is-out');
        later(() => tri.classList.add('is-turn'), EF.TRI_OUT);
        triT = later(() => triGo(n + 1), EF.TRI_OUT + EF.TRI_LINE_FADE + EF.TRI_TURN_HOLD);
      } else if (n === L + 1) {        // 작업실로 돌아가는 중...
        tri.classList.remove('is-turn'); tri.classList.add('is-back');
        triT = later(() => triGo(n + 1), EF.TRI_LINE_FADE + EF.TRI_BACK_HOLD);
      } else {                         // 흰 화면으로 → 퇴근하기 장면
        triState = 'white';
        tri.classList.add('is-white');
        later(() => {
          triState = 'done';
          html.classList.remove('ef-locked');
          window.scrollTo(0, offTop());
          onScroll();
        }, EF.TRI_WHITE_MS);
      }
    }
    // 스크롤(휠·터치·키)로 다음 줄 / 차례 문장 → 작업실로
    function triNudge(ev) {
      if (triState !== 'run' || triStep < 0 || triStep > triLines.length) return;
      if (ev && ev.type === 'keydown' && !['ArrowDown', 'PageDown', ' ', 'Spacebar', 'Enter'].includes(ev.key)) return;
      if (ev && ev.type === 'wheel' && ev.deltaY <= 0) return;
      const now = performance.now();
      if (now - triLast < EF.TRI_SCROLL_GAP) return;
      triLast = now;
      triGo(triStep + 1);
    }
    let triTouchY = null;
    const onTouchS = (ev) => { triTouchY = ev.touches[0].clientY; };
    const onTouchM = (ev) => { if (triTouchY != null && triTouchY - ev.touches[0].clientY > 30) { triTouchY = null; triNudge(); } };
    if (tri) {
      window.addEventListener('wheel', triNudge, { passive: true });
      window.addEventListener('keydown', triNudge);
      window.addEventListener('touchstart', onTouchS, { passive: true });
      window.addEventListener('touchmove', onTouchM, { passive: true });
    }
    function onTri() {
      if (!tri) return;
      if (triState === 'idle' && tri.getBoundingClientRect().top <= window.innerHeight * 0.02) triStart();
      else if (triState === 'run' || triState === 'white') { const y = triTop(); if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y); }
    }
    // 내 1차 포스터
    const deskP = $('.ef-desk-poster');
    if (deskP) {
      const saved = window.__EX_POSTER1;
      if (saved && saved.html) deskP.innerHTML = saved.html;
      else deskP.innerHTML = '<div class="ex-poster ef-desk-blank"></div>';
      const pe = deskP.firstElementChild; if (pe) pe.classList.add('ef-desk-shot');
      if (saved && saved.name) { const f = $('.ef-desk-file'); if (f && /1차/.test(saved.name)) f.textContent = saved.name; }
    }

    /* ---- 2 받은 말 목록 ---- */
    function onList() {
      const r = listSec.getBoundingClientRect();
      const span = Math.max(1, listSec.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / span));
      const used = (items.length * EF.LIST_STEP_VH) / (items.length * EF.LIST_STEP_VH + EF.LIST_TAIL_VH);
      const shown = Math.floor((p / used) * items.length + 0.15);
      items.forEach((li, i) => li.classList.toggle('on', i < shown));
    }

    /* ---- 3 퇴근하기: 이 장면에 닿으면 스크롤을 멈춤 ---- */
    const offTop = () => offSec.getBoundingClientRect().top + window.scrollY;
    function lock() {
      if (locked || released) return;
      locked = true;
      window.scrollTo(0, offTop());
      html.classList.add('ef-locked');
      window.Counter && Counter.hide();
      nEl.textContent = window.Counter ? Counter.value() : 0;
      stage.classList.add('is-on');
      if (EF.TRI && deskP) { stage.classList.add('has-desk'); later(() => stage.classList.add('desk-done'), EF.DESK_HOLD); }   // 2026-12-19 포스터만 → 오늘 작업은 여기까지 + 퇴근하기
      nudgeT = later(() => goBtn.classList.add('nudge'), EF.NUDGE_MS + (EF.TRI ? EF.DESK_HOLD : 0));
      setTimeout(() => alive && goBtn.focus({ preventScroll: true }), 300);
    }
    function release() {
      released = true; locked = false;
      html.classList.remove('ef-locked');
    }
    function onScroll() {
      onTri();
      if (tri && triState !== 'done') return;   // 2026-12-19 삼각형 장면이 끝나기 전엔 아래로 안 감
      onIntro();
      onList();
      if (!released && !locked && offSec.getBoundingClientRect().top <= 1) lock();
      else if (locked) { const y = offTop(); if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y); }
    }

    /* ---- 4 퇴근 확인창 ---- */
    let yes = 0, autoT = 0;
    goBtn.addEventListener('click', () => {
      if (phase !== 'wait') return;
      phase = 'ask';
      clearTimeout(nudgeT); goBtn.classList.remove('nudge');
      if (!locked) lock();
      stage.classList.add('is-ask');
      wrap.setAttribute('aria-hidden', 'false'); wrap.inert = false;
      autoT = later(toNoti, EF.DLG_AUTO_MS);
      setTimeout(() => alive && wrap.querySelector('.dlg-yes').focus({ preventScroll: true }), 400);
    });
    wrap.inert = true;
    wrap.querySelector('.dlg-yes').addEventListener('click', () => {   // 예: 안 눌림 — 인트로 '아니오'처럼 흔들리기만
      if (phase !== 'ask') return;
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      if (++yes >= EF.DLG_YES_MAX) { clearTimeout(autoT); later(toNoti, 450); }
    });
    wrap.querySelector('.dlg-no').addEventListener('click', () => {});   // 아니오: 아무 일도 없음

    /* ---- 5 마지막 알림 → 강제 답장 ---- */
    function toNoti() {
      if (phase !== 'ask') return;
      phase = 'noti';
      noti.hidden = false;
      requestAnimationFrame(() => noti.classList.add('in'));
      ding('message'); hit(card);
      setTimeout(() => alive && replyBtn.focus({ preventScroll: true }), 500);
    }
    let idleT = 0;
    const armIdle = () => { clearTimeout(idleT); idleT = later(takeOver, input.value.length ? EF.REPLY_IDLE_MS : EF.REPLY_EMPTY_MS); };
    replyBtn.addEventListener('click', () => {
      if (phase !== 'noti') return;
      phase = 'typing';
      replyBtn.hidden = true; chat.hidden = false;
      input.focus({ preventScroll: true }); field.classList.add('focus');
      armIdle();
    });
    input.addEventListener('input', () => { if (phase === 'typing') { field.classList.toggle('has', input.value.length > 0); armIdle(); } });
    form.addEventListener('submit', (ev) => { ev.preventDefault(); takeOver(); });
    async function takeOver() {
      if (phase !== 'typing') return;
      phase = 'auto';
      clearTimeout(idleT);
      input.readOnly = true; field.classList.add('focus', 'has');
      await wait(EF.REPLY_PAUSE);
      const chars = Array.from(input.value);
      while (chars.length && alive) { chars.pop(); input.value = chars.join(''); await wait(EF.REPLY_DEL_MS); }
      await wait(EF.REPLY_PAUSE);
      const want = Array.from(forced);
      for (let i = 1; i <= want.length && alive; i++) { input.value = want.slice(0, i).join(''); await wait(EF.REPLY_KEY_MS); }
      await wait(EF.REPLY_PAUSE);
      if (!alive) return;
      const b = document.createElement('div');
      b.className = 'ms ms--me on pop'; b.textContent = forced;
      chatList.appendChild(b);
      input.value = ''; form.classList.add('sent');
      await wait(EF.REPLY_READ_MS);
      const r = document.createElement('p');
      r.className = 'ms ms--read on'; r.textContent = e.read || '읽음';
      chatList.appendChild(r);
      await wait(EF.CLOSE_AFTER_READ);
      // 확인창·알림이 저절로 닫힘
      stage.classList.remove('is-ask'); stage.classList.add('is-closed');
      wrap.setAttribute('aria-hidden', 'true'); wrap.inert = true;
      noti.classList.remove('in'); noti.classList.add('out');
      await wait(EF.SPIN_WAIT);
      spin();
    }

    /* ---- 6 다음 날 ---- */
    function spin() {
      phase = 'spin';
      const a = toMin((e.off || {}).clock || '23:58');
      let b = toMin(e.nextDay || '09:00'); if (b <= a) b += 1440;
      clock.classList.add('spin');
      const t0 = performance.now();
      const step = (now) => {
        if (!alive) return;
        const k = rm ? 1 : Math.min(1, (now - t0) / EF.SPIN_MS);
        const ek = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        clock.textContent = fmtClock(a + (b - a) * ek);
        if (k < 1) requestAnimationFrame(step); else { clock.classList.remove('spin'); nextDay(); }
      };
      requestAnimationFrame(step);
    }
    function nextDay() {
      phase = 'day';
      if (!EF.NEXT_DAY_NTS) { toBlack(); return; }   // 2026-12-19 다음 날 아침 띠링띠링 알림 폭탄 뺌 → 시계 돌고 바로 검게 + '내일도 가능하시죠?' (예전: 아래 알림이 쌓이다 꺼짐)
      const src = (((data.opening || {}).notifications) || []).filter(Boolean);
      const want = src.slice(0, 1 + EF.NEXT_GAPS.length);
      let i = 0;
      // 2026-12-17: 화면 위쪽부터 아래로 쌓임 (예전: 가장 최근 알림을 화면 가운데로 — nts.style.transform = translate(-50%, -(last.offsetTop + h/2)))
      const center = () => {};
      const add = () => {
        if (!alive || i >= want.length) return;
        const n = want[i];
        nts.insertAdjacentHTML('beforeend', ntHTML(n));
        const c = nts.lastElementChild;
        c.classList.add('on');   // 인트로처럼: 보이게 한 뒤 가장 최근 알림을 화면 가운데로
        center();
        hit(c);
        if (i === want.length - 1) { toBlack(); ding(c.dataset.type); }   // 쌓이는 도중 꺼짐 — 알림음은 이 한 번 더로 끝
        else ding(c.dataset.type);
        const gap = EF.NEXT_GAPS[i]; i++;
        if (gap != null) later(add, gap);
      };
      add();
    }

    /* ---- 7 끝 한 줄 ---- */
    function toBlack() {
      phase = 'black';
      black.classList.add('on');
      let t = EF.BLACK_MS + EF.LINE_IN;
      lineEls.forEach((el, i) => {
        later(() => el.classList.add('on'), t);
        if (i < lineEls.length - 1) { t += EF.LINE_HOLD; later(() => el.classList.remove('on'), t); t += EF.LINE_FADE; }
      });
      later(() => { black.classList.add('is-cue'); release(); }, t + EF.CUE_AFTER);
    }

    /* ---- 8 다시 보기 · 처음으로 ---- */
    root.addEventListener('click', (ev) => {
      const rb = ev.target.closest('.ef-replay');
      if (rb) {
        const who = rb.dataset.who;
        const story = [...(container || document).querySelectorAll('.dc')].find((d) => d.dataset.who === who);
        if (story) window.scrollTo(0, story.getBoundingClientRect().top + window.scrollY);
        return;
      }
      if (ev.target.closest('.ef-home')) {
        if (location.hash && location.hash !== '#/') { location.hash = '#/'; }
        window.scrollTo(0, 0);
        location.reload();
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    // 2026-12-18 크레딧 아래 댓글(단톡방) 창 — js/guestbook.js
    const gbEl = $('.gb'), stopGb = gbEl && window.Guestbook ? Guestbook.mount(gbEl, data) : null;
    return () => {
      if (stopGb) stopGb();
      alive = false; timers.forEach(clearTimeout); timers.clear(); clearTimeout(idleT);
      html.classList.remove('ef-locked');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', triNudge); window.removeEventListener('keydown', triNudge);
      window.removeEventListener('touchstart', onTouchS); window.removeEventListener('touchmove', onTouchM);
    };
  }

  window.Ending = { html, mount, EF };
})();
