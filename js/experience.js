/* ------------------------------------------------------------
 * 외주 체험 (오프닝 확인창 '네' 다음 — 예전 A사 메시지 대화 자리)
 *   독자 = 디자이너. macOS 데스크톱 위 디자인 툴에서 포스터 시안을 만들고 보내는데,
 *   클라이언트 연락(알림·새벽 전화·부재중·마감 당김·glitch)이 계속 작업을 끊음.
 *   1 미션 → 2 1차 작업 → 3 2차 + 새벽 전화 → 4 3차 + 마감 D-3 + 부재중 10통
 *   → 5 의견을 말하면 glitch → 6 최종 제출과 정산(메시지 대화, 차단) → 7 결말(실제로 들은 말 + 동물 얼굴)
 *   이 장면은 클릭으로만 진행 (스크롤로 안 넘어감). 오른쪽 아래 '건너뛰기 ›' 는 7단계로 바로.
 *   7단계부터는 스크롤: 말이 한 줄씩 쌓이고 → 기존 검은 화면 두 문장(chat.outro) → 동물 나열
 *   문구·시간·개수는 data/people.js 의 "experience", 속도는 아래 EX 상수
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  const EX = {
    PROGRESS_AFTER: 5000,    // 1차: [시작] 뒤 첫 알림(얼마나 하셨죠?)까지 (ms)
    NOTE_HIDE: 9000,         // 보통 알림이 저절로 사라지기까지 (ms)
    NOTE_MAX: 3,             // 오른쪽 위 보통 알림을 최대 몇 개까지 겹칠지
    CONFIRM_AFTER: 900,      // 알림 뒤 [네][넵] 확인창이 뜨기까지 (ms)
    REF_NEXT: 1800,
    FADE_OUT_MS: 2600,       // 2026-12-19 대화 끝('안 읽음') 뒤 흐려지며 검게 되는 시간 (ms). 0 = 예전처럼 바로 결말
    FLOW_V2: true,           // 2026-12-19 흐름 정리: 2차 보냄 → (REF_AFTER) '레퍼런스 대체…' → 3차 작업 → (CONCEPT_IN4) '새 컨셉'+별 → 마감·부재중 / 3차 보냄 → '사족' → (SHUT2_AFTER) '시키는 대로만'
                             //   (예전: 2차 작업 시작 1.4초 뒤 바로 '새 컨셉', 2차 보내자마자 '레퍼런스', 3차 보내면 한 말풍선 '아, 그냥 시키는 대로…')
    REF_AFTER: 1600,         // 2차 시안 보낸 뒤 '레퍼런스 대체 뭘 보신 거예요?'까지 (ms)
    CONCEPT_IN4: 6000,       // 3차 작업 시작 뒤 '새 컨셉' 연락까지 — 잠깐 작업할 시간 (ms)
    SHUT2_AFTER: 1400,       // '왜 이렇게 사족이 많아요?' 뒤 '그냥 시키는 대로만 하세요.'까지 (ms)          // '레퍼런스…' 알림 뒤 3차 작업으로 넘어가기까지 (ms)
    CLOCK_TICK: 80,          // 메뉴바 시계 갱신 간격 (ms)
    CLOCK_SLOW: 0.5,         // 작업 중 시계가 흐르는 빠르기 (한 번 갱신에 몇 분)
    CLOCK_FAST: 5,           // 새벽 전화·최종 제출로 갈 때 빠르기 (한 번 갱신에 몇 분)
    RING_EVERY: 1700,        // 전화가 울리는(진동) 간격 (ms)
    QUOTE_MS: 2000,          // (예전) 전화를 받은 뒤 큰따옴표 문장이 떠 있는 시간 (ms)
    BACK_AFTER: 2000,        // 전화를 받은 뒤 [작업으로 돌아가기] 버튼이 뜨기까지 (ms)
    CONCEPT_AFTER: 1400,     // 작업 화면으로 돌아온 뒤 '새 컨셉' 알림까지 (ms)
    DEADLINE_AFTER: 1200,    // 3차 시작 뒤 마감 배지가 뜨기까지 (ms)
    DEADLINE_HOLD: 2600,     // 'D-30' 으로 보이다가 줄어들기 시작하기까지 (ms)
    DEADLINE_RUN: 1400,      // D-30 → D-3 으로 줄어드는 시간 (ms)
    MISSED_AFTER: 2200,      // 마감이 당겨진 뒤 부재중 전화가 쌓이기 시작하기까지 (ms)
    MISSED_GAP: [420, 90],   // 부재중 10통 사이 간격: 처음 → 마지막 (점점 빨라짐, ms)
    END_LIST: false,         // 2026-12-17: 받은 말 목록은 세 인물을 다 본 뒤 엔딩(js/ending.js)으로 옮김. true 면 작업실 결말에도 다시 보임
    CALL: true,              // 2026-12-17: 새벽 전화 다시 켬 — 이제 아이폰 화면이 아니라 오른쪽 위 macOS 전화 알림 카드 (예전: false, 아이폰 화면 끔). false 면 전화 없이 바로 2차 작업
    SHUT_AS_DM: true,        // 2026-12-18 true = '아, 그냥 시키는 대로…'를 메시지 창 말풍선으로 (false 면 예전 검은 화면 glitch)
    GLITCH_MS: 2800,         // glitch 문장이 떠 있는 시간 (ms)
    THREAD_TYPE_MS: 600,     // 메시지 대화: 상대 '…' 입력 중 시간 (ms)
    DM_GAP: 1300,            // 오른쪽 메시지 창에서 최종 대화가 한 줄씩 이어지는 간격 (ms)
    DM_TIME_GAP: 1800,       // '2주 후' 같은 시간 표시 뒤 멈춤 (ms)
    DEAD_HOLD: 2000,         // '차단되었습니다' 뒤 회색으로 멈춰 있는 시간 (ms)
    END_FADE: 1800,          // 결말: 화면이 검게 바뀌는 시간 (ms)
    END_CUE_AFTER: 2200,     // 결말 문장 뒤 'scroll'가 뜨기까지 (ms)
    END_STEP_VH: 0.45,       // 결말: 말 한 줄이 쌓이는 데 필요한 스크롤 (화면 높이 배수)
    END_TAIL_VH: 0.9,        // 결말: 다 쌓인 뒤 다음 장면까지 남는 스크롤 (화면 높이 배수)
    // 색상 패널(캔버스 오른쪽 위) 견본 — 5개씩 한 줄. 첫 번째가 처음 배경색
    COLORS: ['#ffffff', '#e5e5ea', '#8e8e93', '#3a3a3c', '#000000',
             '#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be',
             '#007aff', '#1100ff', '#5e2bff', '#af52de', '#ff2d55',
             '#ffd1dc', '#fff3b0', '#c9f2d4', '#cfe6ff', '#e6d6ff'],
    VIVID: { s: 75, l: [30, 70] },   // '쨍한 색' 판정 (check.vivid): 채도 ≥ s %, 밝기가 l 범위 안
    SIZE: [30, 260, 100],    // 그림 크기 조절 범위: 최소·최대·처음 (%)
    STAR_AT: [62, 22],       // 강제로 붙는 별 스티커 위치 (포스터 안 %, 왼쪽·위)
    TIMER_SEC: 30,           // 캔버스 왼쪽 위 째깍째깍 타이머: 몇 초부터 줄어드는지 (1초에 1씩, 시안 차수가 바뀔 때마다 다시 처음부터) (예전 15)
    SEL_PAD: 4,              // 선택 상자(파란 테두리)가 그림에서 떨어진 거리 (px)
    ROT_SNAP: 45,            // Shift 를 누른 채 돌리면 몇 도 단위로 맞춰지는지
    ROT_KEY: 15              // 키보드 [ ] 로 돌릴 때 한 번에 몇 도
  };

  const { esc } = App;
  const br = (t) => String(t || '').split('\n').map(esc).join('<br>');
  const reduce = () => App.reduceMotion();
  const hm = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const fmtClock = (min) => {
    const m = ((Math.round(min) % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
    return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${mm}`;
  };

  const ICON_BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C6.8 4 3 7.2 3 11c0 2.2 1.3 4.2 3.4 5.4L6 20l3.6-2.2c.8.1 1.6.2 2.4.2 5.2 0 9-3.2 9-7S17.2 4 12 4z" fill="#fff"/></svg>';
  const ICON_CALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>';
  const ICON_PHONE = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>';
  const SEND_UP = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // 독 아이콘 (2026-12-17 macOS 모양: Finder 폴더 · 메시지 · 빈 휴지통)
  const DOCK_FOLDER = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs>'
    + '<linearGradient id="exFdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5db4f2"/><stop offset="1" stop-color="#2f8ad8"/></linearGradient>'
    + '<linearGradient id="exFdF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad8fc"/><stop offset=".55" stop-color="#74c3f7"/><stop offset="1" stop-color="#4fa8ee"/></linearGradient></defs>'
    + '<path d="M5 16.5A3.5 3.5 0 0 1 8.5 13h14.3c1 0 1.9.4 2.6 1.1l2.6 2.7h27.5A3.5 3.5 0 0 1 59 20.3V50H5z" fill="url(#exFdB)"/>'
    + '<rect x="5" y="21" width="54" height="33.5" rx="3.6" fill="url(#exFdF)"/>'
    + '<path d="M8.6 21.6h46.8" stroke="#d9f1ff" stroke-width="1.1" stroke-linecap="round" opacity=".95"/>'
    + '<path d="M5.6 51.2c.4 1.9 1.6 3.1 3.4 3.3h46c1.8-.2 3-1.4 3.4-3.3" fill="none" stroke="#3b93dc" stroke-width=".9" opacity=".6"/></svg>';
  const DOCK_MSG = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs>'
    + '<linearGradient id="exMsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#72f774"/><stop offset="1" stop-color="#14bd36"/></linearGradient>'
    + '<linearGradient id="exMsB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e9efe9"/></linearGradient></defs>'
    + '<rect x="4" y="4" width="56" height="56" rx="13.5" fill="url(#exMsG)"/>'
    + '<rect x="4.5" y="4.5" width="55" height="55" rx="13" fill="none" stroke="#fff" stroke-opacity=".25"/>'
    + '<path d="M32 14.5c-11.6 0-20.5 7.4-20.5 16.6 0 5.3 2.9 10 7.5 13-.4 2.9-1.9 5.6-4.3 7.5 4.4.3 8.4-1.2 11.2-3.6 1.9.5 4 .8 6.1.8 11.6 0 20.5-7.4 20.5-16.7S43.6 14.5 32 14.5z" fill="url(#exMsB)"/>'
    + '<path d="M17 26.5c2.3-5.4 8.2-8.8 15-8.8 3.4 0 6.6.8 9.2 2.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/></svg>';
  const DOCK_TRASH = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs>'
    + '<linearGradient id="exTrB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9ebef" stop-opacity=".78"/><stop offset=".45" stop-color="#fff" stop-opacity=".92"/><stop offset="1" stop-color="#d9dce2" stop-opacity=".78"/></linearGradient>'
    + '<pattern id="exTrM" width="2.6" height="2.6" patternUnits="userSpaceOnUse"><circle cx="1.3" cy="1.3" r=".55" fill="#7b7f88" fill-opacity=".35"/></pattern>'
    + '<clipPath id="exTrC"><path d="M13.5 16 17.6 56.4a4 4 0 0 0 4 3.6h20.8a4 4 0 0 0 4-3.6L50.5 16z"/></clipPath></defs>'
    + '<path d="M13.5 16 17.6 56.4a4 4 0 0 0 4 3.6h20.8a4 4 0 0 0 4-3.6L50.5 16z" fill="url(#exTrB)"/>'
    + '<g clip-path="url(#exTrC)"><rect x="10" y="16" width="44" height="46" fill="url(#exTrM)"/>'
    + '<path d="M20 18l3 42M26 18l1.6 42M32 18v42M38 18l-1.6 42M44 18l-3 42" stroke="#8a8e97" stroke-opacity=".3" stroke-width="1.2"/></g>'
    + '<path d="M13.5 16 17.6 56.4a4 4 0 0 0 4 3.6h20.8a4 4 0 0 0 4-3.6L50.5 16" fill="none" stroke="#8d919a" stroke-opacity=".55" stroke-width="1.1"/>'
    + '<ellipse cx="32" cy="15.5" rx="19.5" ry="4.2" fill="#f4f5f7" stroke="#8d919a" stroke-opacity=".6" stroke-width="1.1"/>'
    + '<ellipse cx="32" cy="16" rx="16.5" ry="2.7" fill="#b9bdc5" fill-opacity=".45"/></svg>';
  /* (예전 독 아이콘 — 보관용)
  const DOCK_FOLDER = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 16a4 4 0 0 1 4-4h14l5 5h25a4 4 0 0 1 4 4v4H6z" fill="#3d9be9"/><rect x="6" y="22" width="52" height="32" rx="4" fill="#6cc0f5"/><rect x="6" y="22" width="52" height="5" fill="#8fd0f8"/></svg>';
  const DOCK_MSG = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="exDockG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6be46a"/><stop offset="1" stop-color="#20b93a"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="13" fill="url(#exDockG)"/><path d="M32 15c-11 0-19.5 7-19.5 15.6 0 4.8 2.7 9 6.9 11.9L18 50l8.4-4.3c1.8.4 3.7.6 5.6.6 11 0 19.5-7 19.5-15.7S43 15 32 15z" fill="#fff"/></svg>';
  const DOCK_TRASH = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 14h36l-3.5 42a4 4 0 0 1-4 3.6h-21a4 4 0 0 1-4-3.6z" fill="rgba(235,235,240,.75)" stroke="rgba(120,120,130,.6)" stroke-width="1.5"/><ellipse cx="32" cy="14" rx="18" ry="3.5" fill="#d9d9de" stroke="rgba(120,120,130,.6)" stroke-width="1.5"/><path d="M24 22l1.5 31M32 22v31M40 22l-1.5 31" stroke="rgba(120,120,130,.35)" stroke-width="1.5"/></svg>';
  */
  // (예전) 고른 그림 안에 넣던 오른쪽 아래 크기 조절 점 — 지금은 선택 상자(.ex-selbox)의 .ex-sb-handle
  const HANDLE = '<i class="ex-handle" aria-hidden="true"></i>';   // 고른 그림의 오른쪽 아래 크기 조절 점
  const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 L61 37 L96 37 L68 58 L78 92 L50 72 L22 92 L32 58 L4 37 L39 37 Z" fill="#ffd60a" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg>';

  const EYEDROP = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M19.6 4.4a2.3 2.3 0 0 0-3.2 0l-2.7 2.7-1.3-1.3-1.4 1.4 1.3 1.3-7 7c-.2.2-.3.4-.3.7v3.3h3.3c.3 0 .5-.1.7-.3l7-7 1.3 1.3 1.4-1.4-1.3-1.3 2.7-2.7a2.3 2.3 0 0 0 0-3.2zM7.9 17.5H6.5v-1.4l6.6-6.6 1.4 1.4z"/></svg>';

  function mount(root, data) {
    const x = data.experience || {};
    const ev = x.events || {};
    const tl = x.tools || {};
    const cf = x.confirm || {};
    const clk = x.clock || {};
    const sender = x.sender || 'A사 담당자';
    const animals = data.animals || {};
    const face = (who) => { const a = animals[who] || {}; return a.avatar || (a.faces ? a.faces + 'meh.svg' : '') || a.icon || ''; };   // 얼굴 그림: avatar → 표정 세트(meh) → 전신
    const thread = (x.thread || []).filter(Boolean);
    // 요청사항: 미션 카드에 보이고, 작업 중엔 캔버스 왼쪽 위 메모로 남음. 맞추면 체크 (1차는 다 맞춰야 보낼 수 있음)
    //   check: circleMin(동그라미 크기 ≥) · titleMax(글씨 크기 ≤) · bg(배경 색)
    const brief = (x.brief || []).filter((b) => b && b.text);
    const IP = (window.Descent && Descent.IPH) || {};   // 아이폰 아이콘 (js/descent.js)

    // 결말에 쌓일 말 (events 이름 순서대로)
    const endLines = (x.endingLines || Object.keys(ev)).map((k) => {
      if (k === 'thread:마지막') { const t = [...thread].reverse().find((i) => i.source); return t ? { text: t.text, source: t.source } : null; }
      const e = ev[k]; return e ? { text: e.line || e.text, source: e.source } : null;
    }).filter((l) => l && l.text);

    root.innerHTML = `
      <section class="ex" data-hint-off>
        <div class="ex-stage is-mission">
          <header class="ex-menubar" aria-hidden="true">
            <span class="ex-apple"></span><b>${esc(x.app || '시안.ai')}</b><span>파일</span><span>편집</span><span>보기</span><span>윈도우</span>
            <span class="ex-clock">${esc(fmtClock(hm(clk.start || '19:30')))}</span>
          </header>

          <div class="ex-deadline" aria-live="polite"><span>${esc((ev.deadline || {}).label || '마감')}</span> <b>D-${esc((ev.deadline || {}).from || 30)}</b></div>

          <div class="ex-win" role="application" aria-label="디자인 툴">
            <div class="ex-win-bar"><span class="ex-lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="ex-title"></span></div>
            <div class="ex-win-body">
              <div class="ex-canvas">
                <div class="ex-timer" role="timer" aria-label="남은 시간">
                  <svg class="ex-timer-dial" hidden viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#fff" stroke="currentColor" stroke-width="2.5"/><circle class="ex-timer-arc" cx="20" cy="20" r="11" fill="none" stroke="currentColor" stroke-width="22" pathLength="100" transform="rotate(-90 20 20)"/><line class="ex-timer-hand" x1="20" y1="20" x2="20" y2="6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>
                  <b class="ex-timer-t">0:${String(EX.TIMER_SEC).padStart(2, '0')}</b>
                </div>
                <!-- (예전: 타이머 아래 'A사 요청사항' 체크 메모 .ex-brief · 견본 20개 + 색조/채도/밝기 슬라이더 색상 패널 .ex-swatch — 2026-12-17 뺌. brief 데이터는 people.js 에 보관) -->
                <div class="ex-poster" style="--bg:${EX.COLORS[0]}">
                  <span class="ex-obj ex-circle" role="button" tabindex="0" aria-label="원 — 눌러서 선택·색 바꾸기, 끌어서 옮기기 (키보드: 방향키, +/-, [ ] 회전, Enter 색상)" style="--x:50%;--y:64%;--s:1;--r:0deg"></span>
                  <span class="ex-obj ex-ptitle" role="button" tabindex="0" aria-label="${esc(x.poster || 'NEW SINGLE')} — 눌러서 선택·색 바꾸기, 끌어서 옮기기 (키보드: 방향키, +/-, [ ] 회전, Enter 색상)" style="--x:50%;--y:30%;--s:1;--r:0deg">${esc(x.poster || 'NEW SINGLE')}</span>
                </div>
                <!-- 선택 상자: 파란 테두리 + 오른쪽 아래 크기 점 + 모서리 바깥 회전 구역 + 오른쪽 위 컬러 점 (배경 선택이면 포스터 둘레 회색 테두리 + 컬러 점) -->
                <div class="ex-selbox" hidden aria-hidden="true">
                  <i class="ex-sb-rot" data-c="tl"></i><i class="ex-sb-rot" data-c="tr"></i><i class="ex-sb-rot" data-c="bl"></i><i class="ex-sb-rot" data-c="br"></i>
                  <i class="ex-sb-handle"></i>
                  <i class="ex-sb-dot"></i>
                </div>
                <span class="ex-rot-lbl" hidden aria-hidden="true"></span>
                <!-- 색상 패널 (브라우저 기본 컬러 피커 모양): 선택한 대상(NEW SINGLE · 원 · 요소 · 배경)의 색 -->
                <aside class="ex-cp" hidden aria-label="${esc(tl.colorPanel || '색상')}">
                  <div class="ex-cp-head"><b>${esc(tl.colorPanel || '색상')}</b><span class="ex-cp-name"></span></div>
                  <div class="ex-cp-sv" tabindex="0" role="slider" aria-label="채도·밝기 (방향키)"><i class="ex-cp-knob"></i></div>
                  <div class="ex-cp-mid">
                    <button type="button" class="ex-cp-eye" aria-label="스포이트">${EYEDROP}</button>
                    <i class="ex-cp-cur" aria-hidden="true"></i>
                    <input type="range" class="ex-cp-hue" min="0" max="359" step="1" aria-label="색조">
                  </div>
                  <div class="ex-cp-rgb">${['R', 'G', 'B'].map((k) => `<label><input type="number" min="0" max="255" step="1" inputmode="numeric" aria-label="${k}"><span>${k}</span></label>`).join('')}</div>
                </aside>
              </div>
              <div class="ex-tools">
                <!-- (예전: 여기 배경 색 칩 4개 — 지금은 캔버스 오른쪽 위 색상 패널) -->
                <!-- (예전: 아래 '제목 크기' 슬라이더 — 지금은 그림을 누르면 모서리 점으로 바로 크기 조절)
                <label class="ex-tool"><em>제목 크기</em><input class="ex-size" type="range"></label> -->
                <span class="ex-tool-gap"></span>
                <button type="button" class="ex-explain" hidden>${esc(tl.explain || '제 의도를 설명할게요')}</button>
                <!-- (예전: 여기 [시안 보내기] — 지금은 메시지 창 입력줄의 보내기 화살표) -->
              </div>
              <form class="ex-say" hidden>
                <input class="ex-say-in" type="text" placeholder="${esc(tl.placeholder || '')}" aria-label="의도 설명">
                <button type="submit" class="ex-say-go">${esc(tl.submit || '보내기')}</button>
              </form>
            </div>
            <!-- 2026-12-18 (취소됨) 미션 카드를 인트로 확인창(.dlg) 모양으로 바꿨던 것 — 'Ai' 아이콘 + 제목 + 본문 + .dlg-btn [시작]. 지금은 아래 예전 각진 카드 -->
            <div class="ex-mission" role="dialog" aria-label="미션">
              <p>${br(x.mission || '')}</p>
              ${brief.length && x.missionCond !== false ? `<div class="ex-cond" role="group" aria-label="${esc(x.conditionTitle || '조건')}">
                <b class="ex-cond-h">${esc(x.conditionTitle || '조건')}</b>
                <ol class="ex-mission-brief">${brief.map((b, i) => `<li><span class="ex-cond-n">${i + 1}</span><span>${esc(b.text)}</span></li>`).join('')}</ol>
              </div>` : ''}
              <button type="button" class="ex-start">${esc(x.start || '시작')}</button>
            </div>
            <div class="ex-block" aria-hidden="true"></div>
          </div>

          <!-- 오른쪽 메시지 창 (넓은 화면): 담당자 연락과 내가 보낸 시안이 여기에 쌓임. 좁은 화면에선 예전처럼 오른쪽 위 알림 -->
          <aside class="ex-dm" aria-label="${esc(sender)} 메시지">
            <header class="ex-dm-head"><span class="ex-dm-ava" aria-hidden="true">${esc((x.dmAvatar || sender).charAt(0))}</span><b>${esc(sender)}</b><button type="button" class="ex-dm-x" aria-label="닫기 (닫히지 않음)">×</button></header>
            <div class="ex-dm-list" role="log" aria-live="polite">
              <p class="ex-dm-date">${(() => { const d = new Date(); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; })()}</p>
            </div>
            <div class="ex-dm-reply" hidden></div>
            <form class="ex-dm-input" autocomplete="off">
              <div class="ex-dm-field">
                <span class="ex-dm-att" hidden><i class="ex-dm-att-ic" aria-hidden="true"></i><b class="ex-dm-att-n"></b></span>
                <!-- (예전: 글 쓰는 입력칸 input.ex-dm-in — 없앰. 첨부된 시안 + 화살표만) -->
              </div>
              <button type="submit" class="ex-send" aria-label="${esc(tl.send || '시안 보내기')}">${SEND_UP}</button>
            </form>
          </aside>

          <!-- 독: 메시지 아이콘을 누르면 메시지 창이 열리고 닫힘. 창이 닫혀 있을 때 연락이 오면 빨간 숫자 + 통통 -->
          <nav class="ex-dock" aria-label="독">
            <span class="ex-dock-i" aria-hidden="true">${DOCK_FOLDER}</span>
            <button type="button" class="ex-dock-i ex-dock-msg" aria-label="메시지 열기">${DOCK_MSG}<b class="ex-dock-badge" hidden>0</b><i class="ex-dock-dot" aria-hidden="true"></i></button>
            <span class="ex-dock-i" aria-hidden="true">${DOCK_TRASH}</span>
          </nav>
          <div class="ex-notes" aria-live="polite"></div>
          <div class="ex-missed" hidden>
            <button type="button" class="ex-clear">${esc((ev.missed || {}).clear || '모두 지우기')}</button>
            <div class="ex-missed-list"></div>
          </div>

          <div class="ex-alert-wrap" hidden>
            <div class="ex-alert" role="alertdialog" aria-labelledby="exAlertT">
              <span class="ex-alert-ic" aria-hidden="true">${(App.ICONS || {}).message || ICON_BELL}</span>
              <p class="ex-alert-t" id="exAlertT"></p>
              <p class="ex-alert-s">${esc(sender)}</p>
              <div class="ex-alert-b">
                <button type="button" class="ex-yes">${esc(cf.yes || '네')}</button>
                <button type="button" class="ex-yes ex-yes--b">${esc(cf.yes2 || '넵')}</button>
              </div>
            </div>
          </div>

          <div class="ex-phone-wrap" hidden>
            <!-- 공통 아이폰 전화 화면 (js/phone.js, 원본 ../iphone-call.html). 예전: 인물 이야기의 .dc-iph → 그 전엔 선으로 그린 .phone -->
            ${window.Phone ? Phone.html({ time: (ev.call || {}).time || '2:00', caller: sender, sub: '휴대전화', slider: (ev.call || {}).slide || '밀어서 통화하기', after: (ev.call || {}).bubble || '' }) : ''}<!-- 2026-12-17 받으면 카드 아래 흰 말풍선 = call.bubble (바로 전: after '') -->
            <!-- 2026-12-17: 받은 뒤 폰 위 큰따옴표 문장 없앰 (예전: after 에 call.text 를 큰따옴표로 감싸 넣었음 — 문장은 people.js call.text 에 그대로) -->
            <button type="button" class="ex-back" hidden>${esc((ev.call || {}).back || '작업으로 돌아가기')}</button>
          </div>

          <div class="ex-quote" hidden><blockquote>“${br((ev.call || {}).text || '')}”</blockquote></div>
          <div class="ex-glitch" hidden><p class="ex-gl-t" data-t="${esc((ev.shut || {}).text || '')}">${esc((ev.shut || {}).text || '')}</p></div>

          <div class="ex-msg" hidden>
            <div class="ex-msg-win">
              <header class="ex-msg-head"><span class="ex-msg-ava" aria-hidden="true">${esc(sender.charAt(0))}</span><span>${esc(sender)}</span>
                <p class="ch-tap on">${esc(x.tapHint || '화면을 클릭해서 대화를 확인해보세요!')}</p></header>
              <div class="ex-msg-list" role="log" aria-live="polite">
                ${thread.map((t) => {
                  if (t.type === 'time') return `<p class="ms ms--time">${esc(t.text)}</p>`;
                  if (t.type === 'read') return `<p class="ms ms--read">${esc(t.text || '읽음')}</p>`;
                  if (t.type === 'system') return `<p class="ms ex-msg-sys">${esc(t.text)}</p>`;
                  return `<div class="ms ms--${t.type === 'me' ? 'me' : 'them'}">${esc(t.text)}</div>`;
                }).join('')}
                <div class="ms ms--typing" aria-hidden="true"><i></i><i></i><i></i></div>
              </div>
            </div>
          </div>

          <div class="ex-end" aria-live="polite">
            <p class="ex-end-t">${EX.END_LIST ? br(x.ending || '') : ''}</p>
            <ol class="ex-end-list">
              ${(EX.END_LIST ? endLines : []).map((l) => `<li><p>${esc(l.text)}</p>${face(l.source) ? `<img src="${esc(face(l.source))}" alt="${esc(l.source)}" data-ph>` : `<span class="ex-end-who">${esc(l.source || '')}</span>`}</li>`).join('')}
            </ol>
            <div class="ex-end-cue">${window.UI ? UI.cue(x.cue || 'scroll', '↓', 'is-dark') : ''}</div>
          </div>

          <button type="button" class="ex-skip">${esc(x.skip || '건너뛰기 ›')}</button>
        </div>
      </section>
      <div class="ex-after" hidden></div>`;

    const $ = (s) => root.querySelector(s);
    const scene = $('.ex'), stage = $('.ex-stage');
    // stage.appendChild($('.ex-mission'));   // (취소됨) 미션 확인창을 창 밖으로 옮기던 것
    const win = $('.ex-win'), title = $('.ex-title'), poster = $('.ex-poster'), ptitle = $('.ex-ptitle');
    const sendBtn = $('.ex-send'), explainBtn = $('.ex-explain'), sayForm = $('.ex-say'), sayIn = $('.ex-say-in');
    const notes = $('.ex-notes'), missedBox = $('.ex-missed'), missedList = $('.ex-missed-list');
    const alertWrap = $('.ex-alert-wrap'), alertT = $('.ex-alert-t');
    const phoneWrap = $('.ex-phone-wrap'), backBtn = $('.ex-back');
    const ph = window.Phone ? Phone.mount(phoneWrap.querySelector('.ph-box'), { onAnswer: () => later(() => { backBtn.hidden = false; backBtn.focus({ preventScroll: true }); }, EX.BACK_AFTER) }) : null;
    const quote = $('.ex-quote'), glitch = $('.ex-glitch'), msg = $('.ex-msg');
    const end = $('.ex-end'), endItems = [...root.querySelectorAll('.ex-end-list li')];
    const deadline = $('.ex-deadline'), clockEl = $('.ex-clock');
    const after = $('.ex-after');

    /* ---- 타이머 ---- */
    let alive = true;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, reduce() ? Math.min(ms, 300) : ms); timers.add(t); return t; };
    const clearAll = () => { timers.forEach(clearTimeout); timers.clear(); };

    /* ---- 받은 연락 + 진동 ---- */
    const buzz = (el, type = 'message', j = 0, k = 1) => {
      window.Counter && Counter.hit(el);
      if (type === 'message') App.ding && App.ding('message');
      if (window.Sound) Sound.buzz(Sound.plan(type, j, k), el, type === 'call' ? stage : null);
    };

    /* ---- 파일명 ---- */
    let ver = 1;
    /* ---- 째깍째깍 타이머 (캔버스 왼쪽 위): [시작] 부터 TIMER_SEC 초가 1초씩 줄어듦, 0 이면 빨갛게 깜박이며 멈춤.
       시안 차수가 바뀌면 다시 처음부터, 의견을 말하는 5단계부터는 사라짐 ---- */
    const timerEl = root.querySelector('.ex-timer');
    const timerT = root.querySelector('.ex-timer-t');
    const timerHand = root.querySelector('.ex-timer-hand');
    const timerArc = root.querySelector('.ex-timer-arc');
    let timerLeft = EX.TIMER_SEC, timerIv = 0, timerOn = false;
    function drawTimer() {
      const k = 1 - timerLeft / EX.TIMER_SEC;                     // 0 → 1
      timerT.textContent = `0:${String(timerLeft).padStart(2, '0')}`;
      timerHand.setAttribute('transform', `rotate(${k * 360} 20 20)`);
      timerArc.setAttribute('stroke-dasharray', `${(k * 100).toFixed(2)} 100`);
      timerEl.classList.toggle('low', timerLeft <= 5 && timerLeft > 0);
      timerEl.classList.toggle('over', timerLeft === 0);
    }
    function startTimer() {
      clearInterval(timerIv);
      timerOn = true; timerLeft = EX.TIMER_SEC; drawTimer();
      timerEl.classList.add('on');
      timerIv = setInterval(() => {
        if (!alive) { clearInterval(timerIv); return; }
        if (timerLeft <= 0) { clearInterval(timerIv); return; }
        if (win.classList.contains('is-blocked')) return;   // 전화·확인창·부재중이 덮고 있는 동안은 멈춤
        timerLeft--; drawTimer();
        if (timerLeft === 0) timeUp();
        timerEl.classList.remove('tick'); void timerEl.offsetWidth; timerEl.classList.add('tick');
      }, 1000);
    }
    // 시간이 다 되면: '마감하셨나요?' 알림(띠링) → 작업은 잠기고 [시안 보내기]만 누를 수 있음
    let forced = false;
    function timeUp() {
      if (!alive || step < 2 || step > 4) return;
      forced = true;
      notify({ sender, text: x.timeUp || '마감하셨나요?' });
      win.classList.add('is-timeup');
      sendBtn.classList.add('pulse');
      enableSend(true);
      dmOpen(true); sendBtn.focus({ preventScroll: true });
    }
    function releaseTimeUp() { forced = false; win.classList.remove('is-timeup'); sendBtn.classList.remove('pulse'); }
    function stopTimer() { clearInterval(timerIv); timerOn = false; timerEl.classList.remove('on'); }
    drawTimer();

    const setVer = (v) => { ver = v; title.textContent = `${x.file || '포스터_시안'}_${v}차.ai`; const n = root.querySelector('.ex-dm-att-n'); if (n) n.textContent = title.textContent; };
    setVer(1);

    /* ---- 시계 ---- */
    let cm = hm(clk.start || '19:30'), ct = cm, cspeed = EX.CLOCK_SLOW, cdone = null;
    const toMin = (s) => { let m = hm(s); while (m < hm(clk.start || '19:30')) m += 1440; return m; };
    const clockTimer = setInterval(() => {
      if (cm >= ct) return;
      cm = Math.min(ct, cm + cspeed);
      clockEl.textContent = fmtClock(cm);
      if (cm >= ct && cdone) { const f = cdone; cdone = null; f(); }
    }, EX.CLOCK_TICK);
    const clockTo = (min, speed, done) => { ct = Math.max(ct, min); cspeed = speed; cdone = done || null; if (reduce()) { cm = ct; clockEl.textContent = fmtClock(cm); if (done) { cdone = null; done(); } } };

    /* ---- 작업 막기 ---- */
    let blocks = 0;
    const block = (on) => { blocks = Math.max(0, blocks + (on ? 1 : -1)); win.classList.toggle('is-blocked', blocks > 0); win.inert = blocks > 0; };

    /* ---- 포스터 도구 (2026-12-17, 참고: 일러스트레이터)
       NEW SINGLE · 원 · 요소(별)를 누르면 선택 → 얇은 파란 상자 + 오른쪽 아래 흰 크기 점 + 오른쪽 위 컬러 점, 그리고 그 대상의 색상 패널이 뜸
       · 그림을 끌면 옮기기 · 크기 점을 끌면 크기 · 상자 모서리 바깥 근처를 끌면 가운데를 축으로 회전 (Shift = 45° 단위, 커서 옆에 각도)
       · 포스터 빈 곳을 누르면 배경 선택(포스터 둘레 회색 테두리 + 오른쪽 위 컬러 점) · 다른 곳을 누르면 선택 해제 + 패널 닫힘
       (예전: 그림 안 .ex-handle 로 크기만, 색은 오른쪽 견본 패널에서 배경만) ---- */
    const canvas = $('.ex-canvas');
    const sb = $('.ex-selbox'), sbDot = $('.ex-sb-dot'), rotLbl = $('.ex-rot-lbl');
    const num = (el, k) => parseFloat(el.style.getPropertyValue(k)) || 0;
    const setPos = (el, px, py) => { el.style.setProperty('--x', `${Math.max(4, Math.min(96, px))}%`); el.style.setProperty('--y', `${Math.max(4, Math.min(96, py))}%`); };
    const setSize = (el, v) => el.style.setProperty('--s', Math.max(EX.SIZE[0] / 100, Math.min(EX.SIZE[1] / 100, v)).toFixed(3));
    const rotOf = (el) => num(el, '--r');
    const setRot = (el, d) => el.style.setProperty('--r', `${(+d).toFixed(2)}deg`);
    const deg360 = (d) => ((d % 360) + 360) % 360;
    const checkBrief = () => true;   // (예전: 요청사항 체크 표시 — 화면에서 뺌. 부르는 곳은 그대로 두고 아무 일도 안 함)

    let sel = null;   // 선택된 것: .ex-obj 요소 · 'bg'(배경) · null
    function select(t) {
      sel = t || null;
      poster.querySelectorAll('.ex-obj').forEach((o) => o.classList.toggle('sel', o === sel));
      if (!sel) closeCp();
      placeSel();
    }
    // 선택 상자 위치: 그림의 가운데·크기(회전 전)·회전값 그대로 → 상자도 같이 기울어짐
    function placeSel() {
      if (!sel || (sel !== 'bg' && !sel.isConnected)) { sb.hidden = true; if (sel) { sel = null; closeCp(); } return; }
      const c = canvas.getBoundingClientRect(), p = poster.getBoundingClientRect();
      let cx, cy, w, h, r = 0;
      if (sel === 'bg') { cx = p.left + p.width / 2; cy = p.top + p.height / 2; w = p.width; h = p.height; }
      else {
        cx = p.left + p.width * num(sel, '--x') / 100; cy = p.top + p.height * num(sel, '--y') / 100;
        w = sel.offsetWidth + EX.SEL_PAD * 2; h = sel.offsetHeight + EX.SEL_PAD * 2; r = rotOf(sel);
      }
      sb.hidden = false;
      sb.classList.toggle('is-bg', sel === 'bg');
      sb.style.left = `${(cx - c.left).toFixed(1)}px`; sb.style.top = `${(cy - c.top).toFixed(1)}px`;
      sb.style.width = `${w.toFixed(1)}px`; sb.style.height = `${h.toFixed(1)}px`;
      sb.style.transform = `translate(-50%, -50%) rotate(${r}deg)`;
      sbDot.style.background = colorOf(sel);
      if (!cp.hidden) placeCp();
    }

    /* ---- 색 계산 ---- */
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const hex2rgb = (h) => { const n = parseInt(String(h).replace('#', '').slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const rgb2hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
    const css2hex = (v) => { v = String(v || '').trim(); if (v[0] === '#') return v.length === 4 ? '#' + [...v.slice(1)].map((ch) => ch + ch).join('') : v.slice(0, 7); const m = v.match(/[\d.]+/g); return m ? rgb2hex(+m[0], +m[1], +m[2]) : '#000000'; };
    function rgb2hsv(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      let h = 0;
      if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return { h: deg360(h * 60), s: mx ? d / mx : 0, v: mx, grey: !d };
    }
    function hsv2rgb(h, s, v) {
      const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
      return [f(5) * 255, f(3) * 255, f(1) * 255];
    }
    // 지금 색: 배경 = --bg, 원 = 배경색, NEW SINGLE = 글자색, 요소(별) = 별 안쪽 색
    function colorOf(t) {
      if (!t) return '#ffffff';
      if (t === 'bg') return css2hex(poster.style.getPropertyValue('--bg') || '#ffffff');
      if (t.classList.contains('ex-star')) { const pth = t.querySelector('path'); return css2hex(pth ? getComputedStyle(pth).fill : '#ffd60a'); }
      if (t.classList.contains('ex-circle')) return css2hex(getComputedStyle(t).backgroundColor);
      return css2hex(getComputedStyle(t).color);
    }
    const nameOf = (t) => t === 'bg' ? '배경' : t.classList.contains('ex-circle') ? '원' : t.classList.contains('ex-star') ? '요소' : (x.poster || 'NEW SINGLE');
    function setBg(hex) {
      poster.style.setProperty('--bg', hex);
      // 밝기(휘도)로 (아직 색을 안 바꾼) 글씨·원의 흑백을 바꿈
      const [r, g, b] = hex2rgb(hex);
      poster.classList.toggle('is-dark', 0.2126 * r + 0.7152 * g + 0.0722 * b < 140);
    }
    function applyColor(t, hex) {
      if (t === 'bg') setBg(hex); else t.style.setProperty('--fill', hex);
      sbDot.style.background = hex;
    }

    /* ---- 색상 패널 (브라우저 기본 컬러 피커 모양): 채도·밝기 사각형 + 스포이트 · 지금 색 · 색조 막대 + R G B ---- */
    const cp = $('.ex-cp'), cpSv = $('.ex-cp-sv'), cpKnob = $('.ex-cp-knob'), cpHue = $('.ex-cp-hue'), cpCur = $('.ex-cp-cur');
    const cpName = $('.ex-cp-name'), cpEye = $('.ex-cp-eye'), cpRgb = [...root.querySelectorAll('.ex-cp-rgb input')];
    const hsv = { h: 0, s: 0, v: 1 };
    let cpT = null;
    function openCp(t) {
      if (!t) return;
      cpT = t; cpName.textContent = nameOf(t);
      const o = rgb2hsv(...hex2rgb(colorOf(t)));
      hsv.s = o.s; hsv.v = o.v; if (!o.grey) hsv.h = o.h;
      cp.hidden = false; drawCp(); placeCp();
    }
    function closeCp() { cp.hidden = true; cpT = null; }
    function drawCp(keepInputs) {
      const rgb = hsv2rgb(hsv.h, hsv.s, hsv.v), hex = rgb2hex(...rgb);
      cp.style.setProperty('--hue', hsv.h.toFixed(1));
      cpKnob.style.left = `${(hsv.s * 100).toFixed(2)}%`; cpKnob.style.top = `${((1 - hsv.v) * 100).toFixed(2)}%`;
      cpKnob.style.background = hex; cpCur.style.background = hex;
      cpHue.value = Math.round(hsv.h);
      if (!keepInputs) cpRgb.forEach((inp, k) => { inp.value = Math.round(rgb[k]); });
      return hex;
    }
    function cpApply(keepInputs) { const hex = drawCp(keepInputs); if (cpT) applyColor(cpT, hex); }
    // 패널은 컬러 점 오른쪽에 (자리가 없으면 왼쪽), 캔버스 밖으로 안 나가게
    function placeCp() {
      const c = canvas.getBoundingClientRect(), d = sbDot.getBoundingClientRect();
      const w = cp.offsetWidth, h = cp.offsetHeight, m = 8;
      let left = d.right - c.left + 10, top = d.top - c.top - 6;
      if (left + w > c.width - m) left = d.left - c.left - w - 10;
      left = Math.max(m, Math.min(c.width - w - m, left));
      top = Math.max(m, Math.min(c.height - h - m, top));
      cp.style.left = `${left}px`; cp.style.top = `${top}px`;
    }
    const svAt = (e) => {
      const r = cpSv.getBoundingClientRect();
      hsv.s = clamp01((e.clientX - r.left) / r.width); hsv.v = 1 - clamp01((e.clientY - r.top) / r.height);
      cpApply();
    };
    let svDrag = false;
    cpSv.addEventListener('pointerdown', (e) => { e.preventDefault(); svDrag = true; cpSv.setPointerCapture(e.pointerId); cpSv.focus({ preventScroll: true }); svAt(e); });
    cpSv.addEventListener('pointermove', (e) => { if (svDrag) svAt(e); });
    const svEnd = () => { svDrag = false; };
    cpSv.addEventListener('pointerup', svEnd); cpSv.addEventListener('pointercancel', svEnd);
    cpSv.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[e.key];
      if (!d) return;
      e.preventDefault(); hsv.s = clamp01(hsv.s + d[0]); hsv.v = clamp01(hsv.v + d[1]); cpApply();
    });
    cpHue.addEventListener('input', () => { hsv.h = Number(cpHue.value); cpApply(); });
    cpRgb.forEach((inp) => inp.addEventListener('input', () => {
      const v = cpRgb.map((i) => Math.max(0, Math.min(255, Math.round(Number(i.value) || 0))));
      const o = rgb2hsv(...v);
      hsv.s = o.s; hsv.v = o.v; if (!o.grey) hsv.h = o.h;
      cpApply(true);
    }));
    cpRgb.forEach((inp) => inp.addEventListener('change', () => drawCp()));   // 칸을 벗어나면 0~255 로 정리
    // 스포이트: 브라우저가 지원하면(크롬 등) 화면에서 색을 집음
    if (!('EyeDropper' in window)) { cpEye.disabled = true; cpEye.title = '이 브라우저에서는 스포이트를 쓸 수 없어요'; }
    cpEye.addEventListener('click', () => {
      if (!('EyeDropper' in window)) return;
      new window.EyeDropper().open().then((r) => {
        if (!alive || !cpT || !r || !r.sRGBHexValue) return;
        const o = rgb2hsv(...hex2rgb(r.sRGBHexValue));
        hsv.s = o.s; hsv.v = o.v; if (!o.grey) hsv.h = o.h;
        cpApply();
      }).catch(() => {});
    });

    /* ---- 끌기: 옮기기 · 크기 · 회전 ---- */
    let drag = null;
    function startDrag(e, d) {
      drag = d; e.preventDefault();
      if (d.el) d.el.classList.add('is-drag');
      stage.classList.toggle('is-rotating', d.mode === 'rot');
      window.addEventListener('pointermove', onDrag);
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
    }
    function onDrag(e) {
      if (!drag) return;
      const el = drag.el;
      if (drag.mode === 'move') {
        const r = poster.getBoundingClientRect();
        setPos(el, ((e.clientX - drag.ox - r.left) / r.width) * 100, ((e.clientY - drag.oy - r.top) / r.height) * 100);
      } else if (drag.mode === 'size') {
        setSize(el, drag.s0 * Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / drag.d0);
      } else if (drag.mode === 'rot') {
        const a = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) * 180 / Math.PI;
        let r = drag.r0 + (a - drag.a0);
        if (e.shiftKey) r = Math.round(r / EX.ROT_SNAP) * EX.ROT_SNAP;
        setRot(el, r);
        // 커서 옆 회색 각도 라벨 (일러스트레이터처럼 0~360, 반시계가 + 가 아니라 화면 기준 시계 방향)
        const c = canvas.getBoundingClientRect();
        rotLbl.textContent = `${(Math.round(deg360(-r) * 100) / 100).toFixed(2).replace(/\.?0+$/, '')}°`;
        rotLbl.style.left = `${e.clientX - c.left + 16}px`; rotLbl.style.top = `${e.clientY - c.top + 16}px`;
        rotLbl.hidden = false;
      }
      placeSel();
    }
    function endDrag() {
      if (drag && drag.el) drag.el.classList.remove('is-drag');
      drag = null; rotLbl.hidden = true; stage.classList.remove('is-rotating');
      window.removeEventListener('pointermove', onDrag);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    }
    // 그림을 누르면 선택 + 색상 패널 + 옮기기, 포스터 빈 곳을 누르면 배경 선택 + 배경 패널
    poster.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const el = e.target.closest('.ex-obj');
      if (!el) { select('bg'); openCp('bg'); return; }
      select(el); openCp(el);
      const r = el.getBoundingClientRect();
      startDrag(e, { el, mode: 'move', ox: e.clientX - (r.left + r.width / 2), oy: e.clientY - (r.top + r.height / 2) });
      el.focus({ preventScroll: true });
    });
    // 선택 상자: 컬러 점 = 패널 열기, 오른쪽 아래 점 = 크기, 모서리 바깥 = 회전
    sb.addEventListener('pointerdown', (e) => {
      if (!sel || e.button > 0) return;
      if (e.target.closest('.ex-sb-dot')) { e.preventDefault(); openCp(sel); return; }
      if (sel === 'bg') return;
      const r = sel.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (e.target.closest('.ex-sb-handle')) startDrag(e, { el: sel, mode: 'size', cx, cy, d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, s0: num(sel, '--s') || 1 });
      else if (e.target.closest('.ex-sb-rot')) startDrag(e, { el: sel, mode: 'rot', cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI, r0: rotOf(sel) });
    });
    // 포스터·선택 상자·패널 바깥을 누르면 선택 해제 + 패널 닫힘
    stage.addEventListener('pointerdown', (e) => {
      if (!sel || e.target.closest('.ex-poster, .ex-selbox, .ex-cp')) return;
      select(null);
    });
    poster.addEventListener('focusin', (e) => { const el = e.target.closest('.ex-obj'); if (el && sel !== el) select(el); });
    poster.addEventListener('keydown', (e) => {
      const el = e.target.closest('.ex-obj'); if (!el) return;
      const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
      if (d) { e.preventDefault(); setPos(el, num(el, '--x') + d[0], num(el, '--y') + d[1]); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); setSize(el, num(el, '--s') + 0.1); }
      else if (e.key === '-') { e.preventDefault(); setSize(el, num(el, '--s') - 0.1); }
      else if (e.key === '[' || e.key === ']') { e.preventDefault(); setRot(el, rotOf(el) + (e.key === ']' ? EX.ROT_KEY : -EX.ROT_KEY)); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el); openCp(el); }
      else if (e.key === 'Escape') { select(null); }
      placeSel();
    });
    const onResize = () => placeSel();
    window.addEventListener('resize', onResize);
    const ro = window.ResizeObserver ? new ResizeObserver(onResize) : null;
    if (ro) ro.observe(poster);

    /* ---- 알림 (오른쪽 위 macOS 배너) ---- */
    const noteHTML = (who, text, type) => `
      <span class="ex-note-ic" aria-hidden="true">${((App.ICONS || {})[type === 'call' ? 'call' : 'message']) || (type === 'call' ? ICON_CALL : ICON_BELL)}</span>
      <span class="ex-note-tx"><span class="ex-note-row"><b>${esc(who)}</b><time>지금</time></span><span class="ex-note-m">${esc(text)}</span></span>
      <button type="button" class="ex-note-x" aria-label="알림 닫기">×</button>`;
    /* ---- 오른쪽 메시지 창 ---- */
    const dm = $('.ex-dm'), dmList = $('.ex-dm-list'), dmReply = $('.ex-dm-reply');
    const dmOn = () => true;   // (예전: 넓은 화면에서만 — 지금은 모든 화면에서 메시지 창)
    const dockMsg = $('.ex-dock-msg'), badge = $('.ex-dock-badge');
    const dmForm = $('.ex-dm-input'), att = $('.ex-dm-att'), attN = $('.ex-dm-att-n');
    let unread = 0;
    function dmOpen(on) {
      dm.classList.toggle('open', on);
      dm.inert = !on;
      dockMsg.classList.toggle('run', on);
      dockMsg.setAttribute('aria-label', on ? '메시지 닫기' : '메시지 열기');
      if (on) { unread = 0; badge.hidden = true; dockMsg.classList.remove('wait'); requestAnimationFrame(() => { dmList.scrollTop = dmList.scrollHeight; }); }
    }
    const isOpen = () => dm.classList.contains('open');
    dockMsg.addEventListener('click', () => dmOpen(!isOpen()));
    function bounce() {   // 창이 닫혀 있으면 독 아이콘이 통통 + 빨간 숫자
      if (isOpen()) return;
      unread++; badge.textContent = unread; badge.hidden = false;
      dockMsg.classList.remove('bounce'); void dockMsg.offsetWidth; dockMsg.classList.add('bounce');
    }
    dmOpen(false);
    // who: 'them'(왼쪽 회색 말풍선) · 'me'(오른쪽). 말풍선 아래에 메뉴바 시계 시각
    function dmAdd(who, html, extra = '') {
      const m = document.createElement('div');
      m.className = `ex-dm-m ex-dm-m--${who}${extra ? ' ' + extra : ''}`;
      m.innerHTML = `<div class="ex-dm-b">${html}</div><time>${esc(clockEl.textContent)}</time>`;
      dmList.appendChild(m);
      requestAnimationFrame(() => { dmList.scrollTop = dmList.scrollHeight; });
      dm.classList.remove('ping'); void dm.offsetWidth; dm.classList.add('ping');
      if (who === 'them') bounce();
      return m;
    }
    // 첫 문장은 굵게, 나머지는 본문 (참고: 민구홍 매뉴팩처링 대화창)
    const bubble = (e) => {
      let t = String(e.title || ''), b = String(e.body || '');
      if (!t) {
        const m = String(e.text || '').match(/^(.+?[.?!])\s+(.+)$/s);
        if (m) { t = m[1]; b = m[2]; } else t = e.text || '';
      }
      return `<b>${esc(t)}</b>${b ? `<p>${br(b)}</p>` : ''}`;
    };
    // 시안을 보내면 지금 포스터를 작게 찍어 내 쪽에 붙임 + 띠링
    function sendDraft(name) {
      // 2026-12-19 엔딩 '작업실로 돌아가는 중...' 뒤 흰 작업실에 다시 보여줄 '내 포스터' = 1차 시안 (js/ending.js .ef-desk)
      if (step === 2 || !window.__EX_POSTER1) {
        try {
          const keep = poster.cloneNode(true);
          keep.querySelectorAll('.sel').forEach((el) => el.classList.remove('sel'));
          keep.querySelectorAll('[tabindex],[role],[id]').forEach((el) => { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); el.removeAttribute('id'); });
          window.__EX_POSTER1 = { html: keep.outerHTML, name };
        } catch (_) {}
      }
      if (!dmOn()) return;
      const shot = poster.cloneNode(true);
      shot.querySelectorAll('.sel').forEach((el) => el.classList.remove('sel'));
      shot.querySelectorAll('[tabindex],[role]').forEach((el) => { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); });
      shot.classList.add('ex-dm-shot');
      shot.setAttribute('aria-label', name);
      const m = dmAdd('me', '', 'ex-dm-m--img');
      m.querySelector('.ex-dm-b').appendChild(shot);
      App.ding && App.ding('message');
      window.Counter && Counter.hit(m);
    }
    dm.querySelector('.ex-dm-x').addEventListener('click', () => {
      if (onYes) { dm.classList.remove('shake'); void dm.offsetWidth; dm.classList.add('shake'); return; }   // 답해야 할 땐 못 닫음
      dmOpen(false);
    });
    function notify(e) {
      if (!e || !(e.text || e.title)) return null;
      if (dmOn()) {   // 메시지 창에 상대 말풍선 + 띠링
        const m = dmAdd('them', bubble(e));
        buzz(m, 'message');
        return m;
      }
      const n = document.createElement('div');
      n.className = 'ex-note'; n.setAttribute('role', 'status');
      n.innerHTML = noteHTML(e.sender || sender, e.text, 'message');
      notes.prepend(n);
      while (notes.children.length > EX.NOTE_MAX) notes.lastElementChild.remove();
      requestAnimationFrame(() => n.classList.add('on'));
      buzz(n, 'message');
      later(() => n.remove(), EX.NOTE_HIDE);
      return n;
    }
    notes.addEventListener('click', (e) => { const b = e.target.closest('.ex-note-x'); if (b) b.closest('.ex-note').remove(); });

    /* ---- [네][넵] 확인창 ---- */
    let onYes = null;
    function confirm(text, next) {
      if (dmOn()) {   // 메시지 창 아래 빠른 답장 [네][넵] — 답해야 작업으로 돌아감
        onYes = next; block(true);
        if (!isOpen()) dockMsg.classList.add('wait');   // 창을 열 때까지 독 아이콘이 계속 통통
        dmReply.innerHTML = [cf.yes || '네', cf.yes2 || '넵'].map((t) => `<button type="button" class="ex-dm-yes">${esc(t)}</button>`).join('');
        dmReply.hidden = false;
        setTimeout(() => alive && dmReply.querySelector('button').focus({ preventScroll: true }), 50);
        return;
      }
      alertT.textContent = text; onYes = next;
      alertWrap.hidden = false; block(true);
      setTimeout(() => alertWrap.querySelector('.ex-yes').focus({ preventScroll: true }), 50);
    }
    dmReply.addEventListener('click', (e) => {
      const b = e.target.closest('.ex-dm-yes'); if (!b) return;
      dmReply.hidden = true; dmReply.innerHTML = ''; block(false);
      dmAdd('me', `<b>${esc(b.textContent)}</b>`);
      dockMsg.classList.remove('wait');
      const f = onYes; onYes = null; if (f) f();
    });
    alertWrap.addEventListener('click', (e) => {
      if (!e.target.closest('.ex-yes')) return;
      alertWrap.hidden = true; block(false);
      const f = onYes; onYes = null; if (f) f();
    });

    /* ---- 진행 ---- */
    let step = 1, progressed = false;
    // 보낼 수 있으면 입력줄에 지금 파일(포스터_시안_N차.ai)이 첨부된 채로 보이고 화살표가 파래짐
    let canSend = false;
    const attName = () => (step === 6 ? `${x.file || '포스터_시안'}_최종.ai` : title.textContent);
    function enableSend(on = true) {
      canSend = on;
      sendBtn.classList.toggle('ready', on);
      att.hidden = !on; attN.textContent = attName();
    }
    setBg(EX.COLORS[0]);   // 처음 배경색

    // 1 → 2: 미션 [시작]
    $('.ex-start').addEventListener('click', () => {
      $('.ex-mission').hidden = true; stage.classList.remove('is-mission'); step = 2; checkBrief(); startTimer(); enableSend();   // 2026-12-19 고침: 주석이 checkBrief·startTimer·enableSend 를 삼켜서 보내기가 안 됐음
      dmOpen(true);
      if (x.dmIntro) notify(x.dmIntro);   // 메시지 창 첫 의뢰
      clockTo(toMin('21:00'), EX.CLOCK_SLOW);
      later(() => { if (step !== 2) return; notify(ev.progress); progressed = true; }, EX.PROGRESS_AFTER);
    });
    // setTimeout(() => alive && $('.ex-start').focus({ preventScroll: true }), 400);   // 2026-12-18 자동 포커스 끔 — 이중 테두리처럼 보여서 (키보드 Tab 으로는 그대로 닿음)

    // 보내기: 쓴 글이 있으면 글 말풍선 먼저. 3차(step 4)에 의도를 써서 보내면 glitch
    dmForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (canSend) sendNow();
    });
    function sendNow() {
      if (!canSend) return;
      enableSend(false);
      if (forced) releaseTimeUp();
      if (step >= 2 && step <= 4) sendDraft(title.textContent);
      if (step >= 2 && step <= 4) { clearInterval(timerIv); timerEl.classList.remove('low', 'over'); }
      if (step === 2) {   // 1차 보냄 → '다시 해주세요.'
        notify(ev.redo);
        later(toStep3, EX.CONFIRM_AFTER);   // [네][넵] 없이 바로 2차 작업으로
        // (예전: later(() => confirm((ev.redo || {}).text || '', toStep3), EX.CONFIRM_AFTER);)
      } else if (step === 3) {   // 2차 보냄 → '레퍼런스 대체…' 는 알림만 (대답할 말이 아니라서 [네][넵] 창 없음)
        if (EX.FLOW_V2) later(() => { notify(ev.reference); later(toStep4, EX.REF_NEXT); }, EX.REF_AFTER);   // 2026-12-19 조금 있다가
        else { notify(ev.reference); later(toStep4, EX.REF_NEXT); }
        // (예전: later(() => confirm((ev.reference || {}).text || '', toStep4), EX.CONFIRM_AFTER);)
      } else if (step === 4) {   // 3차: 설명하지 않고 보내도 glitch
        shut();
      } else if (step === 6) {
        openThread();
      }
    }

    // 3: 2차 작업 + 새벽 전화
    function toStep3() {
      step = 3; setVer(2);
      clockTo(toMin(clk.call || '02:00'), EX.CLOCK_FAST, ring);
    }
    let ringT = 0;   // (예전 울림 타이머 — 지금은 js/phone.js 가 울림을 맡음)
    // 새벽 전화: 받기 전까지 계속 울리고 작업 불가 → 받으면 통화 중 화면 + 폰 아래 큰따옴표 → 2초 뒤 [작업으로 돌아가기]
    function ring() {
      // 2026-12-17: 새벽 전화 화면 없앰 — 02:00 이 되면 전화 없이 바로 2차 작업으로 (다시 켜려면 EX.CALL: true)
      if (!EX.CALL) { if (alive && step === 3) backToWork(); return; }
      if (!alive || step !== 3 || !ph) return;
      phoneWrap.hidden = false; block(true);
      ph.reset(); ph.ring(true);
      setTimeout(() => alive && (phoneWrap.querySelector('.ph-accept') || phoneWrap.querySelector('.ph-knob')).focus({ preventScroll: true }), 300);
    }
    backBtn.addEventListener('click', backToWork);
    function backToWork() {
      backBtn.hidden = true; phoneWrap.hidden = true;
      if (ph) { ph.ring(false); ph.reset(); } block(false);   // 끊기 버튼으론 안 끊기지만, 작업으로 돌아가면 창이 닫힘
      clockTo(toMin('02:40'), EX.CLOCK_SLOW);
      startTimer(); enableSend();   // 2차 작업 시작 — 바로 보낼 수 있음
      if (!EX.FLOW_V2) later(() => { if (step !== 3) return; notify(ev.concept); addStar(); }, EX.CONCEPT_AFTER);   // (v2: 새 컨셉은 3차 작업 중에)
    }
    /* (예전 실사 아이폰 .dc-iph 의 밀어서 받기 + 큰따옴표 화면 → js/phone.js 로 옮김. 예전 코드:
       answered(): phoneWrap.hidden = true; quote.hidden = false; → EX.QUOTE_MS 뒤 작업으로 복귀) */
    function addStar() {
      const s = document.createElement('span');
      s.className = 'ex-obj ex-star'; s.innerHTML = STAR;   // 별(요소)도 고르고 옮기고 키우고 돌리고 색을 바꿀 수 있음
      s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', '요소(별) — 눌러서 선택·색 바꾸기, 끌어서 옮기기 (키보드: 방향키, +/-, [ ] 회전, Enter 색상)');
      s.style.cssText = `--x:${EX.STAR_AT[0]}%;--y:${EX.STAR_AT[1]}%;--s:1;--r:-12deg`;
      poster.appendChild(s);
    }

    // 4: 3차 + 마감 당겨짐 + 부재중 10통
    function toStep4() {
      step = 4; setVer(3); startTimer(); enableSend();
      clockTo(toMin('03:30'), EX.CLOCK_SLOW);
      const dl = ev.deadline || {}, from = Number(dl.from) || 30, to = Number(dl.to) || 3;
      const num = deadline.querySelector('b');
      // 2026-12-19 v2: 잠깐 작업하다가 '새 컨셉' 연락(+별) → 그 뒤에 마감·부재중
      const wait4 = EX.FLOW_V2 ? EX.CONCEPT_IN4 : 0;
      if (EX.FLOW_V2) later(() => { if (step !== 4) return; notify(ev.concept); addStar(); }, wait4);
      later(() => {
        if (step !== 4) return;   // 이미 보냈으면 건너뜀
        deadline.classList.add('on'); buzz(deadline, 'message');
        later(() => {
          const t0 = performance.now();
          deadline.classList.add('hot');
          const run = (now) => {
            if (!alive) return;
            const k = reduce() ? 1 : Math.min(1, (now - t0) / EX.DEADLINE_RUN);
            num.textContent = 'D-' + Math.round(from + (to - from) * (1 - Math.pow(1 - k, 2)));
            if (k < 1) requestAnimationFrame(run);
            else { if (window.Sound) Sound.buzz(Sound.plan('message'), deadline); later(missed, EX.MISSED_AFTER); }
          };
          requestAnimationFrame(run);
        }, EX.DEADLINE_HOLD);
      }, wait4 + EX.DEADLINE_AFTER);
    }
    function missed() {
      if (step !== 4) return;
      const m = ev.missed || {}, k = Math.max(1, Number(m.count) || 10);
      missedBox.hidden = false; block(true);
      let j = 0;
      const one = () => {
        if (!alive) return;
        const n = document.createElement('div');
        n.className = 'ex-note ex-note--call on'; n.setAttribute('role', 'status');
        n.style.setProperty('--i', j);
        n.innerHTML = noteHTML(m.sender || '대표님', m.text || '부재중 전화', 'call');
        missedList.appendChild(n);
        buzz(n, 'call', j, k);
        j++;
        if (j < k) later(one, EX.MISSED_GAP[0] + (EX.MISSED_GAP[1] - EX.MISSED_GAP[0]) * (j / (k - 1)));
        else missedBox.querySelector('.ex-clear').focus({ preventScroll: true });
      };
      one();
      missedBox._total = k;
      missedBox._count = () => j;
    }
    function missedCheck() {
      if (missedList.children.length || (missedBox._count && missedBox._count() < missedBox._total)) return;
      missedBox.hidden = true; block(false);
      window.Sound && Sound.stop();
      enableSend();
      // (예전: [제 의도를 설명할게요] 버튼 — 지금은 메시지 창에 글을 써서 보내면 됨)
    }
    missedBox.addEventListener('click', (e) => {
      if (e.target.closest('.ex-clear')) {
        if (missedBox._count() < missedBox._total) return;   // 다 쌓일 때까지는 못 지움
        missedList.innerHTML = ''; missedCheck(); return;
      }
      const b = e.target.closest('.ex-note-x');
      if (b) { b.closest('.ex-note').remove(); missedCheck(); }
    });

    // 5: 의견을 말하려 하면 → glitch
    explainBtn.addEventListener('click', () => { sayForm.hidden = false; sayIn.focus({ preventScroll: true }); });
    sayForm.addEventListener('submit', (e) => { e.preventDefault(); if (step === 4) shut(); });
    function shut() {
      if (step !== 4) return;
      step = 5; enableSend(false); stopTimer(); releaseTimeUp();
      sayForm.hidden = true; explainBtn.hidden = true; sayIn.value = '';
      // 2026-12-18 검은 화면 지지직(glitch) 대신 문자 메시지 창 안에 상대 말풍선으로 (+ 띠링 · 받은 연락 +1)
      //   (예전: glitch.hidden=false · block(true) · run 클래스 · Sound.buzz · GLITCH_MS 뒤 숨김 → toStep6)
      if (EX.SHUT_AS_DM !== false && dmOn()) {
        notify(ev.shut || {});   // 말풍선 + 띠링 + 받은 연락 +1 (notify → buzz)
        if (EX.FLOW_V2 && ev.shut2) { later(() => notify(ev.shut2), EX.SHUT2_AFTER); later(toStep6, EX.SHUT2_AFTER + EX.GLITCH_MS); }   // 2026-12-19 두 말풍선
        else later(toStep6, EX.GLITCH_MS);
        return;
      }
      glitch.hidden = false; block(true);
      glitch.classList.toggle('run', !reduce());
      if (window.Sound) Sound.buzz(Sound.plan('message'), glitch);
      window.Counter && Counter.hit(glitch);
      later(() => { glitch.hidden = true; glitch.classList.remove('run'); block(false); toStep6(); }, EX.GLITCH_MS);
    }

    // 6: 최종 제출과 정산
    function toStep6() {
      step = 6; setVer(4);
      sendBtn.setAttribute('aria-label', tl.final || '최종 보내기');
      clockTo(toMin(clk.final || '04:20'), EX.CLOCK_FAST);
      enableSend(); dmOpen(true); sendBtn.focus({ preventScroll: true });
    }
    const tms = [...msg.querySelectorAll('.ex-msg-list > .ms:not(.ms--typing)')];
    let ti = 0, tbusy = false;
    function openThread() {
      if (dmOn()) { dmThread(); return; }
      step = 7; title.textContent = `${x.file || '포스터_시안'}_최종.ai`;
      msg.hidden = false; block(true);
      threadNext();
      msg.focus && msg.setAttribute('tabindex', '0');
      setTimeout(() => alive && msg.focus({ preventScroll: true }), 100);
    }
    async function threadNext() {
      if (tbusy || ti >= tms.length) return;
      tbusy = true;
      while (ti < tms.length && tms[ti].classList.contains('ms--time')) tms[ti++].classList.add('on', 'pop');
      const m = tms[ti];
      if (m && m.classList.contains('ms--them')) {
        const ty = msg.querySelector('.ms--typing');
        ty.classList.add('on'); await new Promise((r) => later(r, EX.THREAD_TYPE_MS)); ty.classList.remove('on');
      }
      if (m) {
        m.classList.add('on', 'pop'); ti++;
        if (m.classList.contains('ms--them')) buzz(m, 'message');
        if (tms[ti] && tms[ti].classList.contains('ms--read')) { await new Promise((r) => later(r, 500)); tms[ti++].classList.add('on', 'pop'); }
        if (m.classList.contains('ex-msg-sys')) {   // 차단 → 창이 회색으로 죽고 멈춤
          msg.classList.add('dead');
          later(ending, EX.DEAD_HOLD);
        } else if (ti >= tms.length) {               // 2026-12-17 '차단되었습니다'를 뺐을 때: 마지막 말 뒤 결말로
          msg.classList.add('dead');
          later(ending, EX.DEAD_HOLD);
        }
      }
      tbusy = false;
    }
    // 넓은 화면: 최종 제출과 정산도 오른쪽 메시지 창에서 저절로 이어짐 (클릭 필요 없음)
    async function dmThread() {
      step = 7;
      const fname = `${x.file || '포스터_시안'}_최종.ai`;
      title.textContent = fname;
      dmOpen(true);
      sendDraft(fname);
      block(true); enableSend(false);
      const wait = (ms) => new Promise((r) => later(r, ms));
      let lastMe = null;
      for (const t of thread) {
        await wait(t.type === 'time' ? EX.DM_GAP * 0.8 : EX.DM_GAP);
        if (!alive) return;
        if (t.type === 'time') {
          const p = document.createElement('p'); p.className = 'ex-dm-date ex-dm-gap'; p.textContent = t.text;
          dmList.appendChild(p); dmList.scrollTop = dmList.scrollHeight;
          await wait(EX.DM_TIME_GAP);
        } else if (t.type === 'read') {
          if (lastMe) { const r = document.createElement('span'); r.className = 'ex-dm-read'; r.textContent = t.text || '읽음'; lastMe.appendChild(r); dmList.scrollTop = dmList.scrollHeight; }
        } else if (t.type === 'system') {
          const p = document.createElement('p'); p.className = 'ex-dm-sys'; p.textContent = t.text;
          dmList.appendChild(p); dmList.scrollTop = dmList.scrollHeight;
          window.Counter && Counter.hit(p);
          if (window.Sound) Sound.buzz(Sound.plan('message'), p);
          dm.classList.add('dead');   // 차단: 창 전체가 회색으로 죽음
          later(ending, EX.DEAD_HOLD);
          return;
        } else if (t.type === 'me') {
          lastMe = dmAdd('me', `<b>${esc(t.text)}</b>`);
          App.ding && App.ding('message');
        } else {
          const ty = dmAdd('them', '<span class="ex-dm-typing"><i></i><i></i><i></i></span>');
          await wait(EX.THREAD_TYPE_MS);
          if (!alive) return;
          ty.remove();
          buzz(dmAdd('them', `<b>${esc(t.text)}</b>`), 'message');
        }
      }
      // 2026-12-17 '차단되었습니다'(system)를 뺐을 때: 마지막 말 뒤 잠깐 멈췄다가 결말로 (창은 회색으로 안 죽음)
      // 2026-12-19 마지막 '안 읽음' 뒤: 작업실 전체가 흐려지며(blur) 서서히 검게 → 결말 (예전: DEAD_HOLD 뒤 바로 결말)
      if (alive && EX.FADE_OUT_MS) {
        later(() => {
          let veil = stage.querySelector('.ex-fadeveil');
          if (!veil) { veil = document.createElement('div'); veil.className = 'ex-fadeveil'; veil.setAttribute('aria-hidden', 'true'); stage.appendChild(veil); }
          veil.style.setProperty('--fade', (reduce() ? 0 : EX.FADE_OUT_MS) + 'ms');
          stage.style.setProperty('--fade', (reduce() ? 0 : EX.FADE_OUT_MS) + 'ms');
          void veil.offsetWidth;   // 막을 먼저 그려야 서서히 어두워짐
          requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('is-fadeout')));
          later(ending, (reduce() ? 0 : EX.FADE_OUT_MS) + 200);
        }, EX.DEAD_HOLD);
      } else if (alive) later(ending, EX.DEAD_HOLD);
    }
    msg.addEventListener('click', () => { if (!msg.classList.contains('dead')) threadNext(); });
    msg.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !msg.classList.contains('dead')) { e.preventDefault(); threadNext(); } });

    // 7: 결말 — 검게 → 문장 → (스크롤) 말이 한 줄씩 + 동물 얼굴 → 기존 검은 화면 두 문장 → 동물 나열
    let ended = false, stopAfter = null;
    function ending() {
      if (ended) return;
      ended = true; step = 7;
      clearAll(); clearInterval(ringT); window.Sound && Sound.stop(); ph && ph.ring(false);
      [phoneWrap, quote, glitch, alertWrap, missedBox].forEach((el) => { el.hidden = true; });
      stage.classList.add('is-end');
      $('.ex-skip').hidden = true;
      scene.style.height = `${(1 + endItems.length * EX.END_STEP_VH + EX.END_TAIL_VH) * 100}vh`;
      if (EX.END_LIST) later(() => stage.classList.add('is-cue'), EX.END_FADE + EX.END_CUE_AFTER);   // 2026-12-18 목록 없으면 scroll 표시 안 함
      after.hidden = false;
      // 기존 검은 화면 두 문장(chat.outro → outro2) + 동물 나열은 scenes.js 의 대화 장면에서 '대화 없이' 가져옴
      stopAfter = window.Scenes && Scenes.mountOutro ? Scenes.mountOutro(after, data) : null;
      // 2026-12-18 받은 말 목록이 없으면(END_LIST false) 검은 화면 + scroll 만 멀뚱 있지 않게 → 바로 '시간을 가리지 않는…' 문장으로
      //   (예전: 결말 장면 높이 (1 + END_TAIL_VH)×100vh 를 스크롤해서 내려가야 문장이 나옴)
      if (!EX.END_LIST) {
        scene.style.height = '100vh';
        stage.classList.remove('is-cue');
        requestAnimationFrame(() => window.scrollTo({ top: after.getBoundingClientRect().top + window.scrollY, behavior: 'instant' }));
      }
      onScroll();
    }
    $('.ex-skip').addEventListener('click', ending);

    function onScroll() {
      if (!ended) return;
      const r = scene.getBoundingClientRect();
      const span = Math.max(1, scene.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / span));
      const used = endItems.length * EX.END_STEP_VH / (endItems.length * EX.END_STEP_VH + EX.END_TAIL_VH);
      const shown = Math.floor((p / used) * endItems.length + 0.15);
      endItems.forEach((li, i) => li.classList.toggle('on', i < shown));
      stage.classList.toggle('cue-off', p > 0.02);
      stage.classList.toggle('has-lines', shown > 0);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    if (window.Counter) Counter.show();

    return () => {
      alive = false; clearInterval(timerIv);
      endDrag(); window.removeEventListener('resize', onResize); if (ro) ro.disconnect();
      clearAll(); clearInterval(clockTimer); clearInterval(ringT); ph && ph.destroy();
      window.Sound && Sound.stop();
      window.removeEventListener('scroll', onScroll);
      if (stopAfter) stopAfter();
    };
  }

  window.Experience = { mount, EX };
})();
