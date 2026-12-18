/* ------------------------------------------------------------
 * 아이폰 전화 수신 화면 — 사이트의 모든 전화 화면은 이것만 씀
 *   디자인 원본: ../iphone-call.html (모양·크기·색·아이콘·슬라이더 동작 그대로)
 *   2026-12-17: 수신 화면을 아이폰 15/16 실제 화면으로 바꿈 — 은색 티타늄 테두리 + 얇은 검은 베젤 + 옆 버튼(액션·볼륨 2·전원),
 *     다이내믹 아일랜드 양옆 칸 가운데에 시간 / 신호·와이파이·배터리(28), 차콜 → 회갈색 배경, 발신자 이름만(부제 없음),
 *     아래 [거절] [응답] 두 버튼. 거절을 누르면 안 끊기고 가운데에 '통화를 거절할 수 없습니다.'가 잠깐 떴다 사라짐(계속 울림),
 *     응답은 예전 '밀어서 받기'와 똑같이 answer() → 통화 중 화면. (예전 슬라이더·나중에 보기·메시지 버튼은 아래 html 주석에 보관)
 *
 *   쓰는 법
 *     ① 화면에 넣기:  el.innerHTML = Phone.html({ time, caller, sub, slider, after })
 *     ② 움직이게:     const ph = Phone.mount(el.querySelector('.ph-box'), { onAnswer, talk, ... })
 *        ph.ring(true/false)  울림 켜기/끄기 (진동 떨림 + sound.js 진동음 + 받은 연락 +1)
 *        ph.answer()          받기 (손잡이가 끝까지 → 통화 중 화면)
 *        ph.progress(0~1)     스크롤로 받을 때 (1 이 되면 받음. 예전엔 손잡이가 밀렸음)
 *        ph.reset()           처음(울리기 전 수신 화면)으로 되돌리기
 *        ph.answered          받았는지 (true/false), ph.byUser: 사용자가 직접 받았는지
 *        ph.destroy()         정리 (타이머 멈춤)
 *   옵션 (html)
 *     time: 상태바 시각 "2:00" / caller: 발신자 / after: 받은 뒤 폰 아래 큰따옴표 문장("" 이면 없음)
 *     decline·accept: 버튼 아래 글씨 (기본 '거절'·'응답') / declineText: 거절을 누르면 뜨는 알림 (기본 '통화를 거절할 수 없습니다.')
 *     (예전) sub: 이름 아래 회색 글씨 · slider: 슬라이더 문구 — 지금 수신 화면엔 안 보임
 *   옵션 (mount)
 *     talk: 받으면 통화 중 화면으로 바꿀지 (기본 true)
 *     onAnswer(): 받은 뒤 부를 함수 / afterDelay: 큰따옴표가 뜨기까지 ms (기본 PH.AFTER_MS, -1 이면 직접 ph.showAfter())
 *     endText: 끊기 버튼을 누를 때마다 쌓이는 문구 (기본 '전화를 끊을 수 없습니다.')
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  const PH = {
    BUZZ_ON: 900,           // 울림: 진동 켜짐 길이 (ms) — 원본과 같음
    BUZZ_OFF: 1100,         // 울림: 진동 꺼짐 길이 (ms)
    ANSWER_AT: 0.9,         // 손잡이를 이만큼(0~1) 넘게 밀면 받음, 아니면 튕겨 돌아감
    SWITCH_MS: 280,         // 받은 뒤 통화 중 화면으로 바뀌기까지 (ms)
    AFTER_MS: 1200,         // 통화 중 화면이 뜬 뒤 큰따옴표가 뜨기까지 (ms)
    END_TEXT: '전화를 끊을 수 없습니다.',   // 끊기 버튼을 누르면 쌓이는 문구
    LOG_MAX: 7,             // 그 문구를 최대 몇 줄까지 (모바일은 CSS 에서 3줄만 보임)
    DECLINE_TEXT: '통화를 거절할 수 없습니다.',   // 거절 버튼을 누르면 화면 가운데에 잠깐 뜨는 알림
    TOAST_MS: 1600,         // 그 알림이 떠 있는 시간 (ms)
    BATTERY: 28             // 상태바 배터리 %
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = () => (window.App && App.reduceMotion ? App.reduceMotion() : matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- 아이콘 (원본 그대로) ---- */
  const I = {
    signal: '<svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="#fff"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="#fff"/><rect x="10" y="3" width="3" height="9" rx="1" fill="#fff"/><rect x="15" y="0" width="3" height="12" rx="1" fill="#fff"/></svg>',
    wifi: '<svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5 10.6 8.4a3.6 3.6 0 0 0-5.2 0z" fill="#fff"/><path d="M3.6 6.5a6.3 6.3 0 0 1 8.8 0l1.5-1.7a8.6 8.6 0 0 0-11.8 0z" fill="#fff"/><path d="M.8 3.4a10.4 10.4 0 0 1 14.4 0L16 2.4a11.8 11.8 0 0 0-16 0z" fill="#fff" opacity=".9"/></svg>',
    battery: '<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="#fff" opacity=".5"/><rect x="2" y="2" width="9" height="9" rx="2" fill="#4cd964"/><path d="M13 2.5 9.5 7h3l-1.5 3.8L15 6h-3z" fill="#fff"/><rect x="24.5" y="4.5" width="1.8" height="4" rx="1" fill="#fff" opacity=".5"/></svg>',
    later: '<svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M4.2 3.3 2.4 5.1l2 2L6.2 5.3zM19.8 3.3l-2 2 1.8 1.8 2-2zM12 4.5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"/><path d="M12 8.5v4.3l2.6 1.6" stroke="#46503f" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
    message: '<svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M12 3.5c5 0 9 3.2 9 7.2s-4 7.2-9 7.2c-.9 0-1.8-.1-2.7-.3L4.6 20l1.3-3.6C4.1 15.1 3 13 3 10.7c0-4 4-7.2 9-7.2z"/></svg>',
    call: '<svg width="26" height="26" viewBox="0 0 24 24"><path fill="#34c759" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
    mute: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M4 4l16 16"/></svg>',
    keypad: '<svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><circle cx="6" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="18" cy="5" r="1.7"/><circle cx="6" cy="11" r="1.7"/><circle cx="12" cy="11" r="1.7"/><circle cx="18" cy="11" r="1.7"/><circle cx="6" cy="17" r="1.7"/><circle cx="12" cy="17" r="1.7"/><circle cx="18" cy="17" r="1.7"/><circle cx="12" cy="22" r="1.5"/></svg>',
    speaker: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke-linecap="round"/></svg>',
    add: '<svg width="26" height="26" viewBox="0 0 24 24" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    video: '<svg width="28" height="22" viewBox="0 0 28 20" fill="#fff"><rect x="1" y="3" width="17" height="14" rx="3.5"/><path d="M19.5 8.2 26 4v12l-6.5-4.2z"/></svg>',
    contact: '<svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="8" r="4"/><path d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6z"/></svg>',
    // 수신 화면 버튼: 거절 = 가로로 눕힌 굵은 수화기, 응답 = SF Symbols phone.fill 처럼 통통한 수화기
    decline: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 8.1c-3.9 0-7.5 1.2-9.8 3.3-.8.8-1 2-.4 2.9l1.1 1.7c.5.8 1.5 1.1 2.4.8l2.8-1c.8-.3 1.3-1 1.3-1.9v-1.8c.8-.2 1.7-.3 2.6-.3s1.8.1 2.6.3v1.8c0 .9.5 1.6 1.3 1.9l2.8 1c.9.3 1.9 0 2.4-.8l1.1-1.7c.6-.9.4-2.1-.4-2.9-2.3-2.1-5.9-3.3-9.8-3.3z"/></svg>',
    accept: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" stroke="#fff" stroke-width="1.1" stroke-linejoin="round" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
    end: '<svg width="30" height="30" viewBox="0 0 24 24"><path fill="#fff" d="M12 9c-2.2 0-4.3.4-6.2 1.1-.4.1-.6.5-.6.9v3c0 .6-.5 1-1 1H2c-.6 0-1-.4-1-1v-2.3c0-.3.1-.6.3-.8C4.4 8.4 8 7 12 7s7.6 1.4 10.7 3.9c.2.2.3.5.3.8V14c0 .6-.4 1-1 1h-2.2c-.5 0-1-.4-1-1v-3c0-.4-.2-.8-.6-.9C16.3 9.4 14.2 9 12 9z"/></svg>'
  };

  // 상태바 (iOS): 신호 4칸(마지막 칸 흐리게) · 와이파이 부채꼴 3단 · 배터리 몸통 안 숫자
  const SB = {
    signal: '<svg class="ph-sig" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="7.6" width="3.2" height="4.4" rx="1" fill="#fff"/><rect x="4.9" y="5.2" width="3.2" height="6.8" rx="1" fill="#fff"/><rect x="9.8" y="2.6" width="3.2" height="9.4" rx="1" fill="#fff"/><rect x="14.7" y="0" width="3.2" height="12" rx="1" fill="#fff" fill-opacity=".35"/></svg>',
    wifi: '<svg class="ph-wifi" viewBox="0 0 17 12" aria-hidden="true"><path d="M8.5 11.6 5.8 8.8a3.9 3.9 0 0 1 5.4 0z" fill="#fff"/><path d="M3.9 6.9a6.6 6.6 0 0 1 9.2 0" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><path d="M1.2 4.1a10.4 10.4 0 0 1 14.6 0" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/></svg>'
  };
  const fmtTime = (t) => String(t || '2:00').replace(/^0(\d:)/, '$1');   // '02:00' → '2:00'

  /* 2026-12-17 전화 = macOS 전화 수신 알림 카드 (인트로 알림과 같은 결)
   *   왼쪽 회색 사람 원 · 발신자 + '휴대폰 · 전화 수신 중…' · 오른쪽 [거절 빨강] [응답 초록]
   *   받으면 같은 카드가 '발신자 · 00:05' + 빨간 끊기 하나로. after(통화 중 말) = 카드 아래 흰 사각 말풍선
   *   클래스 이름(.ph · .ph-accept · .ph-decline · .ph-end · .ph-timer · .ph-after · .ph-log · .ph-toast)은 예전과 같아서 mount() 그대로 씀 */
  const CARD_AVA = '<svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="19" fill="#A9ABB2"/><circle cx="19" cy="15" r="6.2" fill="#fff"/><path d="M7.6 31.4c1.9-5.2 6.2-8 11.4-8s9.5 2.8 11.4 8A18.9 18.9 0 0 1 19 38a18.9 18.9 0 0 1-11.4-6.6z" fill="#fff"/></svg>';
  function html(o = {}) {
    const caller = o.caller || 'A사 담당자';
    return `
    <div class="ph-box ph-box--card" role="group" aria-label="${esc(caller)} 전화 수신">
      <div class="ph ph-card">
        <span class="ph-c-ava">${CARD_AVA}</span>
        <section class="ph-view ph-ring">
          <div class="ph-c-txt"><b class="ph-name">${esc(caller)}</b><span class="ph-c-sub">${esc(o.ringSub || '휴대폰 · 전화 수신 중…')}</span></div>
          <div class="ph-acts">
            <button class="ph-decline" type="button" aria-label="${esc(o.decline || '거절')}">${I.decline}</button>
            <button class="ph-accept" type="button" aria-label="${esc(o.accept || '응답')}">${I.accept}</button>
          </div>
        </section>
        <section class="ph-view ph-talk" hidden>
          <div class="ph-c-txt"><b><span class="ph-name">${esc(caller)}</span> · <span class="ph-timer">00:00</span></b><span class="ph-c-sub">${esc(o.talkSub || '휴대폰 · 통화 중')}</span></div>
          <div class="ph-acts"><button class="ph-end" type="button" aria-label="통화 종료">${I.end}</button></div>
        </section>
      </div>
      <!-- 2026-12-18 '통화를 거절할 수 없습니다.' = 인트로 확인창(.dlg) 모양으로 화면 가운데 (예전: <p class="ph-toast"> 카드 아래 어두운 작은 알림) -->
      <div class="ph-toast ph-toast--dlg" role="alert" hidden><div class="dlg"><div class="dlg-icon">${(window.App && App.PERSON_ICON) || ''}</div><p class="dlg-title">${esc(o.declineText || PH.DECLINE_TEXT)}</p></div></div>
      ${o.after ? `<p class="ph-after" aria-live="polite">${esc(o.after)}</p>` : ''}
      <div class="ph-log" aria-live="polite"></div>
    </div>`;
  }

  function htmlIphone(o = {}) {   // (예전) 아이폰 수신 화면 — 보관용. 2026-12-17 macOS 전화 알림 카드(html)로 바꿈
    const caller = o.caller || 'A사 담당자';
    const slider = o.slider || '밀어서 통화하기';
    const bat = PH.BATTERY;
    const gb = (icon, t) => `<span class="ph-gb"><i>${I[icon]}</i>${esc(t)}</span>`;
    return `
    <div class="ph-box" role="group" aria-label="${esc(caller)} 전화 수신">
      <div class="ph-log" aria-live="polite"></div>
      <div class="ph">
        <i class="ph-side ph-side--action" aria-hidden="true"></i><i class="ph-side ph-side--volup" aria-hidden="true"></i><i class="ph-side ph-side--voldn" aria-hidden="true"></i><i class="ph-side ph-side--power" aria-hidden="true"></i>
        <div class="ph-bezel">
        <div class="ph-screen">
          <div class="ph-status">
            <span class="ph-st-l">${esc(fmtTime(o.time))}</span>
            <span class="ph-island" aria-hidden="true"><i class="ph-cam"></i></span>
            <span class="ph-st-r" aria-hidden="true">${SB.signal}${SB.wifi}<span class="ph-bat"><span class="ph-bat-body"><i style="width:${bat}%"></i><b>${bat}</b></span><span class="ph-bat-cap"></span></span></span>
          </div>
          <section class="ph-view ph-ring">
            <p class="ph-name">${esc(caller)}</p>
            <div class="ph-spacer"></div>
            <div class="ph-acts">
              <span class="ph-act"><button class="ph-decline" type="button" aria-label="${esc(o.decline || '거절')}">${I.decline}</button><span>${esc(o.decline || '거절')}</span></span>
              <span class="ph-act"><button class="ph-accept" type="button" aria-label="${esc(o.accept || '응답')}">${I.accept}</button><span>${esc(o.accept || '응답')}</span></span>
            </div>
            <p class="ph-toast" role="status" aria-live="polite" hidden>${esc(o.declineText || PH.DECLINE_TEXT)}</p>
            <!-- (예전 수신 화면 — 보관용: 이름 아래 sub('휴대전화') · [나중에 보기][메시지] · '${esc(slider)}' 슬라이더(.ph-slider/.ph-knob, 손잡이를 밀어서 받기)) -->
          </section>
          <section class="ph-view ph-talk" hidden>
            <p class="ph-name">${esc(caller)}</p>
            <p class="ph-timer">00:00</p>
            <div class="ph-spacer"></div>
            <div class="ph-grid" aria-hidden="true">${gb('mute', '소리 끔')}${gb('keypad', '키패드')}${gb('speaker', '스피커')}${gb('add', '통화 추가')}${gb('video', 'FaceTime')}${gb('contact', '연락처')}</div>
            <button class="ph-end" type="button" aria-label="통화 종료">${I.end}</button>
          </section>
          <span class="ph-home" aria-hidden="true"></span>
        </div>
        </div>
      </div>
      ${o.after ? `<p class="ph-after" aria-live="polite">${esc(o.after)}</p>` : ''}
    </div>`;
  }

  function mount(box, o = {}) {
    const $ = (s) => box.querySelector(s);
    const phone = $('.ph'), acceptB = $('.ph-accept'), declineB = $('.ph-decline'), toast = $('.ph-toast');
    const ringV = $('.ph-ring'), talkV = $('.ph-talk'), timer = $('.ph-timer'), after = $('.ph-after'), log = $('.ph-log'), endB = $('.ph-end');
    const talk = o.talk !== false;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

    /* ---- 울림 ---- */
    let ringing = false, ringT = 0, counted = false;
    function pulse() {
      if (!ringing) return;
      if (!reduce()) phone.classList.add('buzz');
      if (window.Sound) { try { Sound.buzz(Sound.plan('call'), null); } catch (_) {} }   // sound.js 진동음 (+ 휴대폰 진동)
      ringT = setTimeout(() => { phone.classList.remove('buzz'); ringT = setTimeout(pulse, PH.BUZZ_OFF); }, PH.BUZZ_ON);
    }
    function ring(on) {
      if (on === ringing) return;
      ringing = !!on && !api.answered;
      clearTimeout(ringT); phone.classList.remove('buzz');
      if (ringing) {
        if (!counted && window.Counter) { Counter.hit(box); counted = true; }   // 받은 연락 +1 (한 번만)
        pulse();
      }
    }

    /* ---- 응답 · 거절 (2026-12-17) ----
       응답: 예전 '밀어서 받기'와 같음 → answer()
       거절: 안 끊김. 화면 가운데에 iOS 알림처럼 '통화를 거절할 수 없습니다.'가 잠깐 떴다 사라지고 계속 울림
       (예전 슬라이더 코드: 손잡이 pointerdown → 끝까지(ANSWER_AT) 밀면 answer(), 아니면 튕겨 돌아감) */
    const press = (b) => { b.classList.remove('press'); void b.offsetWidth; b.classList.add('press'); later(() => b.classList.remove('press'), 180); };
    acceptB.addEventListener('click', () => { if (api.answered) return; press(acceptB); api.byUser = true; answer(); });
    let toastT = 0;
    declineB.addEventListener('click', () => {
      if (api.answered) return;
      press(declineB);
      toast.hidden = false; toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
      clearTimeout(toastT);
      toastT = setTimeout(() => { toast.classList.remove('on'); toastT = setTimeout(() => { toast.hidden = true; }, 300); }, PH.TOAST_MS);
      if (!reduce()) { phone.classList.remove('shake'); void phone.offsetWidth; phone.classList.add('shake'); setTimeout(() => phone.classList.remove('shake'), 400); }
    });

    /* ---- 받기 → 통화 중 ---- */
    let sec = 0, tick = 0;
    const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    function showTalk(on) {
      ringV.hidden = on; talkV.hidden = !on;
      ringV.inert = on; talkV.inert = !on;
    }
    function answer() {
      if (api.answered) return;
      api.answered = true;
      ring(false);
      clearTimeout(toastT); toast.classList.remove('on'); toast.hidden = true;
      later(() => {
        if (!api.answered) return;
        if (talk) {
          showTalk(true);
          sec = 0; timer.textContent = fmt(0);
          clearInterval(tick); tick = setInterval(() => { timer.textContent = fmt(++sec); }, 1000);
        }
        const d = o.afterDelay == null ? PH.AFTER_MS : o.afterDelay;
        if (after && d >= 0) later(() => api.showAfter(1), reduce() ? 0 : d);
        if (o.onAnswer) o.onAnswer(api);
      }, reduce() ? 0 : PH.SWITCH_MS);
    }
    // 스크롤로 받을 때 (0~1). 1 이면 받음 — 가까워질수록 응답 버튼이 살짝 커짐 (예전: 손잡이가 밀렸음)
    function progress(a) {
      if (api.answered) return;
      a = Math.max(0, Math.min(1, a));
      acceptB.style.setProperty('--near', a.toFixed(3));
      if (a >= 1) answer();
    }

    /* ---- 끊기: 눌러도 안 끊김 — 시간은 계속 흐르고, 폰 바깥에 문구가 한 줄씩 쌓임 ---- */
    endB.addEventListener('click', () => {
      const line = document.createElement('p');
      line.textContent = o.endText || PH.END_TEXT;
      log.appendChild(line);
      while (log.children.length > PH.LOG_MAX) log.firstElementChild.remove();
      endB.classList.remove('press'); void endB.offsetWidth; endB.classList.add('press');
      later(() => endB.classList.remove('press'), 180);
      if (!reduce()) { phone.classList.remove('shake'); void phone.offsetWidth; phone.classList.add('shake'); }
    });

    /* ---- 처음으로 ---- */
    function reset() {
      timers.forEach(clearTimeout); timers.clear();
      clearInterval(tick); tick = 0;
      api.answered = false; api.byUser = false;
      showTalk(false); timer.textContent = '00:00';
      if (after) after.classList.remove('on');
      log.textContent = '';
      clearTimeout(toastT); toast.classList.remove('on'); toast.hidden = true;
      acceptB.style.removeProperty('--near');
    }

    const api = {
      answered: false, byUser: false,
      ring, answer, progress, reset,
      showAfter(v) { if (after) after.classList.toggle('on', !!v); },
      destroy() { ring(false); timers.forEach(clearTimeout); clearInterval(tick); clearTimeout(toastT); }
    };
    box._ph = api;
    showTalk(false);
    return api;
  }

  window.Phone = { html, htmlIphone, mount, PH };
})();
