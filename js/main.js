{
  // ---------- 진료 과목 데이터 ----------
  const CARE = [
    { id: 'derm', tab: '피부 질환', title: '일반 피부 질환',
      desc: '건강보험이 적용되는 피부 질환 진료입니다. 증상이 반복되는 원인을 찾고, 생활 습관까지 함께 짚어드립니다.',
      items: [['여드름', '염증성 여드름, 좁쌀 여드름 치료'], ['아토피 피부염', '단계별 약물 치료와 보습 관리'],
              ['두드러기 · 습진', '원인 확인과 증상 완화'], ['사마귀 · 티눈', '냉동 치료와 레이저 치료'],
              ['두피 · 탈모', '지루성 두피염, 탈모 상담'], ['무좀 · 손발톱', '진균 검사와 약물 치료']] },
    { id: 'laser', tab: '레이저 · 색소', title: '레이저 · 색소 치료',
      desc: '색소의 깊이와 종류를 먼저 구분한 뒤, 피부 상태에 맞는 레이저와 강도를 정합니다.',
      items: [['기미 · 잡티', '저출력 레이저 토닝'], ['주근깨 · 흑자', '색소 레이저 치료'],
              ['홍조 · 혈관', '혈관 레이저 치료'], ['여드름 흉터', '프락셔널 레이저, 서브시전'],
              ['모공', '피부 결 개선 레이저'], ['점 · 쥐젖', '정밀 제거와 재생 관리']] },
    { id: 'lift', tab: '리프팅 · 탄력', title: '리프팅 · 탄력',
      desc: '얼굴 전체의 균형을 보고 처짐이 시작되는 부위를 중심으로, 자연스러운 변화를 목표로 합니다.',
      items: [['고주파 리프팅', '피부 속 탄력 개선'], ['초음파 리프팅', '처진 윤곽 정리'],
              ['스킨 부스터', '속건조와 잔주름 개선'], ['주름 개선 주사', '표정 주름 완화'],
              ['볼륨 보충', '꺼진 부위 자연스러운 보충'], ['실 리프팅', '처짐이 깊은 경우 상담 후 진행']] },
    { id: 'care', tab: '스킨케어', title: '메디컬 스킨케어',
      desc: '시술 전후 회복을 돕고, 집에서 이어갈 수 있는 관리 방법까지 안내합니다.',
      items: [['진정 관리', '시술 후 붉어짐 완화'], ['수분 관리', '건조하고 예민한 피부'],
              ['필링', '각질과 피부 톤 정리'], ['여드름 압출 관리', '피지 정리와 진정'],
              ['재생 관리', '장벽 회복 중심 관리'], ['홈케어 상담', '피부 타입별 제품 안내']] }
  ];

  const $ = (s) => document.querySelector(s);
  const tabs = $('#tabs'), panel = $('#panel');

  tabs.innerHTML = CARE.map((c, i) =>
    `<button role="tab" id="tab-${c.id}" aria-controls="panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${c.tab}</button>`
  ).join('');

  const show = (i, focus) => {
    const c = CARE[i];
    tabs.querySelectorAll('[role=tab]').forEach((b, j) => {
      b.setAttribute('aria-selected', j === i);
      b.tabIndex = j === i ? 0 : -1;
      if (j === i && focus) b.focus();
    });
    panel.setAttribute('aria-labelledby', 'tab-' + c.id);
    panel.innerHTML = `<div><h3>${c.title}</h3><p class="desc">${c.desc}</p>
      <a class="btn btn-ghost" style="margin-top:24px" href="#reserve" data-pick="${c.id}">이 진료 상담하기</a></div>
      <ul class="items">${c.items.map(([n, d]) => `<li><b>${n}</b><span>${d}</span></li>`).join('')}</ul>`;
  };

  let cur = 0;
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('[role=tab]');
    if (!b) return;
    cur = [...tabs.children].indexOf(b);
    show(cur);
  });
  tabs.addEventListener('keydown', (e) => {
    const n = CARE.length;
    if (e.key === 'ArrowRight') cur = (cur + 1) % n;
    else if (e.key === 'ArrowLeft') cur = (cur - 1 + n) % n;
    else if (e.key === 'Home') cur = 0;
    else if (e.key === 'End') cur = n - 1;
    else return;
    e.preventDefault();
    show(cur, true);
  });
  show(0);

  // ---------- 예약 폼: 진료 선택지 ----------
  const sel = $('#f-type');
  sel.innerHTML = '<option value="">선택해 주세요</option>' +
    CARE.map((c) => `<option value="${c.id}">${c.title}</option>`).join('') +
    '<option value="etc">기타 · 잘 모르겠어요</option>';
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('[data-pick]');
    if (a) sel.value = a.dataset.pick;
  });

  // 날짜: 오늘(로컬)부터 선택 가능
  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  $('#f-date').min = ymd(now);

  // ---------- 오늘 진료 시간 ----------
  const HOURS = { 0: null, 1: [10, 19], 2: [10, 19], 3: [10, 21], 4: [10, 19], 5: [10, 19], 6: [9.5, 15] };
  const fmt = (h) => `${pad(Math.floor(h))}:${pad(Math.round((h % 1) * 60))}`;
  const day = now.getDay(), h = HOURS[day];
  const t = now.getHours() + now.getMinutes() / 60;
  $('#todayHours').textContent = h ? `${fmt(h[0])} – ${fmt(h[1])}` : '휴진';
  $('#todayState').textContent = !h ? '' :
    t < h[0] ? '진료 전' :
    t >= h[1] ? '진료 종료' :
    (day !== 6 && t >= 13 && t < 14) ? '점심시간' : '진료 중';
  document.querySelectorAll('#hours tr').forEach((tr) => {
    if (tr.dataset.d.split(' ').includes(String(day))) tr.classList.add('today');
  });

  // ---------- 폼 제출 (샘플: 실제 전송 없음) ----------
  const form = $('#form'), err = $('#err');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [
      ['#f-name', (v) => v.trim().length > 0, '이름을 입력해 주세요.'],
      ['#f-tel', (v) => /^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.trim()), '연락처를 정확히 입력해 주세요. (예: 010-1234-5678)'],
      ['#f-type', (v) => v !== '', '희망 진료를 선택해 주세요.'],
      ['#f-date', (v) => v !== '' && v >= ymd(new Date()), '오늘 이후의 날짜를 선택해 주세요.']
    ];
    let msg = '';
    for (const [id, ok, m] of fields) {
      const el = $(id), good = ok(el.value);
      el.setAttribute('aria-invalid', !good);
      if (!good && !msg) { msg = m; el.focus(); }
    }
    if (!msg && !$('#f-agree').checked) msg = '개인정보 수집 및 이용에 동의해 주세요.';
    err.textContent = msg;
    if (msg) return;

    const [y, mo, d] = $('#f-date').value.split('-').map(Number);
    const date = new Date(y, mo - 1, d);
    const wd = '일월화수목금토'[date.getDay()];
    $('#doneText').textContent =
      `${$('#f-name').value.trim()}님, ${mo}월 ${d}일(${wd}) ${sel.options[sel.selectedIndex].text} 상담 신청 내용을 확인했습니다.` +
      (date.getDay() === 0 ? ' 일요일은 휴진이라 다른 날로 안내드릴 수 있습니다.' : '');
    $('#done').hidden = false;
  });
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));

  // ---------- 메뉴 ----------
  const menuBtn = $('#menuBtn'), menu = $('#menu');
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }
  });
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- 스크롤 등장 효과 ----------
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('in'));
  }
}
