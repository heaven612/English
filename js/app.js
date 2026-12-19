(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const EXAM = window.EXAM;

/* ======================================================================
   CẤU TRÚC KHOÁ HỌC
   Mỗi đề (Mock Test) chia thành 4 nhiệm vụ ≈ 15 câu → mỗi ngày 1 nhiệm vụ
   (câu hỏi ~10 phút + góc Nghe ~3 phút + góc Nói ~3 phút = 15–20 phút)
   ====================================================================== */
const RANGES = [
  { r: [1, 15],  name: 'Phát âm & Xếp câu',      em: '🔊' },
  { r: [16, 31], name: 'Xếp câu & Ngữ pháp',     em: '🧩' },
  { r: [32, 46], name: 'Ngữ pháp thử thách',     em: '✏️' },
  { r: [47, 60], name: 'Ngữ pháp & Đọc hiểu',    em: '📖' }
];
const WORLDS = {
  1: { name: 'Rừng Xanh', em: '🌳', color: 'linear-gradient(135deg,#2fc27a,#1d9a5d)', read: '🎻' },
  2: { name: 'Đại Dương', em: '🌊', color: 'linear-gradient(135deg,#4c8dff,#2f6fd8)', read: '🎬' },
  4: { name: 'Vũ Trụ',    em: '🚀', color: 'linear-gradient(135deg,#8e6cff,#5b3fd1)', read: '🕳️' },
  5: { name: 'Núi Lửa',   em: '🌋', color: 'linear-gradient(135deg,#ff8a3d,#e0502a)', read: '🌟' }
};
const MISSIONS = [];
EXAM.forEach(t => RANGES.forEach((g, i) => MISSIONS.push({ id: `t${t.id}m${i + 1}`, test: t, idx: i, ...g })));
const TYPE_ICON = { stress: '🔊', sound: '🔤', reorder: '🧩', grammar: '✏️', read: '📖' };

/* ---------- Lưu tiến độ ---------- */
const KEY = 'english-adventure-grade6-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let S = Object.assign({ stars: 0, days: {}, missions: {}, wrong: {}, slow: false }, load());
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const dkey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function streak() {
  let n = 0, d = new Date();
  if (!S.days[dkey(d)]) d.setDate(d.getDate() - 1);
  while (S.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function refreshStats() {
  $('#streak').textContent = streak();
  $('#stars').textContent = S.stars;
  $('#slowState').textContent = S.slow ? 'Bật' : 'Tắt';
  $('#slowBtn').classList.toggle('on', S.slow);
}
const addStar = (n = 1) => { S.stars += n; save(); refreshStats(); };

/* ---------- Âm thanh & giọng đọc (Web Speech API) ---------- */
let actx;
function beep(freqs, dur = 0.12) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
      const t = actx.currentTime + i * dur;
      g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.start(t); o.stop(t + dur);
    });
  } catch {}
}
const sfx = { good: () => beep([660, 880, 1100]), bad: () => beep([220, 180], .18), win: () => beep([523, 659, 784, 1046], .15) };
let voice = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  voice = vs.find(v => /en-US/i.test(v.lang) && /(Google|Samantha|Aria|Jenny|Female)/i.test(v.name)) ||
          vs.find(v => /en-US/i.test(v.lang)) || vs[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text, rate) {
  return new Promise(res => {
    if (!('speechSynthesis' in window) || !text) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; if (voice) u.voice = voice;
    u.rate = rate || (S.slow ? 0.6 : 0.88); u.pitch = 1.05;
    u.onend = u.onerror = () => res();
    speechSynthesis.speak(u);
  });
}
const stop = () => 'speechSynthesis' in window && speechSynthesis.cancel();

/* ---------- Tiện ích ---------- */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rnd = a => a[Math.random() * a.length | 0];
const praise = ['Great job! 🎉', 'Awesome! 🌟', 'Well done! 👏', 'Super! 🚀', 'Perfect! 💯', 'Brilliant! ✨'];
const retry = ['Try again! 💪', 'Almost there! 🙂', 'Think once more 🤔'];
function confetti(n = 40) {
  const box = $('#confetti'), em = ['🎉', '⭐', '✨', '🎈', '🌟', '🍭'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDuration = 2 + Math.random() * 2 + 's';
    s.style.animationDelay = Math.random() * .6 + 's';
    box.appendChild(s); setTimeout(() => s.remove(), 5000);
  }
}
const normQ = s => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
const normW = s => normQ(s).toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const qkey = (t, it) => `${t.id}-${it.n}`;

/* Điền đáp án vào chỗ trống để có câu hoàn chỉnh (dùng cho nghe/nói) */
const BLANK = /(?:\.{3,}|…+|_{2,})/g;
function fillSentence(stem, opt) {
  const m = stem.match(BLANK);
  if (!m) return null;
  let parts = [opt];
  if (m.length > 1) {
    parts = opt.split(/\s+[\/–-]\s+/);
    if (parts.length !== m.length) return null;
  }
  let i = 0;
  let s = stem.replace(BLANK, () => { const p = parts[i++]; return p === 'X' ? '' : p; });
  s = normQ(s).replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
/* Tách câu thành các "thẻ chữ": dấu câu cuối tách riêng */
function tokens(sentence) {
  const out = [];
  normQ(sentence).split(/\s+/).filter(Boolean).forEach(w => {
    const m = w.match(/^(.*?)([.?!,]+)$/);
    if (m && m[1]) { out.push(m[1]); out.push(m[2]); } else out.push(w);
  });
  return out;
}
const joinTokens = arr => arr.join(' ').replace(/\s+([.?!,])/g, '$1');
const sameSentence = (a, b) => normQ(a).replace(/\s+/g, ' ').trim() === normQ(b).replace(/\s+/g, ' ').trim();

/* ---------- Đồng hồ buổi học ---------- */
let t0 = 0, tmr = null;
function startTimer() {
  t0 = Date.now(); $('#timer').hidden = false; clearInterval(tmr);
  tmr = setInterval(() => { const s = (Date.now() - t0) / 1000 | 0; $('#timer b').textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); }, 1000);
}
function stopTimer() { clearInterval(tmr); $('#timer').hidden = true; }

/* ======================================================================
   TRANG CHỦ
   ====================================================================== */
const isDone = id => !!(S.missions[id] && S.missions[id].stars);
function home() {
  stop(); stopTimer();
  const next = MISSIONS.find(m => !isDone(m.id)) || MISSIONS[0];
  const doneN = MISSIONS.filter(m => isDone(m.id)).length;
  const today = !!S.days[dkey()];
  const nWrong = Object.keys(S.wrong).length;
  const wk = [];
  const now = new Date(); const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((n, i) => {
    const d = new Date(mon); d.setDate(mon.getDate() + i);
    wk.push(`<div class="day ${S.days[dkey(d)] ? 'done' : ''} ${dkey(d) === dkey() ? 'today' : ''}">${n}<br>${S.days[dkey(d)] ? '⭐' : '·'}</div>`);
  });
  const world = t => {
    const w = WORLDS[t.id];
    return `<div class="world" style="background:${w.color}"><span class="wem">${w.em}</span>
      <h3>${w.em} ${esc(t.title)} · ${w.name}</h3>
      <div class="levels">${MISSIONS.filter(m => m.test === t).map(m => `
        <button class="lvl ${isDone(m.id) ? 'done' : ''} ${m.id === next.id ? 'next' : ''}" data-m="${m.id}">
          <b>${m.em} Ngày ${m.idx + 1}</b><small>${m.name}</small>
          <span>${[1, 2, 3].map(i => i <= ((S.missions[m.id] || {}).stars || 0) ? '⭐' : '☆').join('')}</span></button>`).join('')}
      </div></div>`;
  };
  app.innerHTML = `
  <section class="card hero">
    <div class="owl">🦉</div>
    <div style="flex:1;min-width:230px">
      <h1>${today ? 'Hôm nay con đã học rồi! 🎉' : 'Hello! Sẵn sàng chinh phục lớp 6 chưa?'}</h1>
      <p>Mỗi ngày <b>15–20 phút</b>: làm bài → 👂 góc Nghe → 🎤 góc Nói</p>
      <div class="row" style="justify-content:flex-start">
        <button class="btn orange lg" data-m="${next.id}">▶ Nhiệm vụ hôm nay</button>
        ${nWrong ? `<button class="btn pink" id="rv">🔁 Ôn câu sai (${nWrong})</button>` : ''}
      </div>
      <small>${WORLDS[next.test.id].em} ${esc(next.test.title)} · Ngày ${next.idx + 1}: ${next.name} · Đã xong ${doneN}/${MISSIONS.length}</small>
      <div class="week">${wk.join('')}</div>
    </div>
  </section>
  <h2>🗺️ Bản đồ phiêu lưu</h2>
  <div class="worlds">
    ${world(EXAM[0])}${world(EXAM[1])}
    <div class="world locked"><span class="wem">🔒</span><h3>Mock Test 3</h3>
      <p class="tip" style="color:inherit;margin:.3em 0 0">File Mock Test 3 bạn gửi trùng nội dung Mock Test 2, nên mình chưa đưa vào. Gửi lại đề đúng, màn này sẽ mở.</p></div>
    ${world(EXAM[2])}${world(EXAM[3])}
  </div>
  <p class="note">💡 Dùng <b>Google Chrome</b> hoặc <b>Edge</b> để nghe giọng đọc và chấm điểm phần nói. Nhớ bấm "Cho phép" micro nhé!</p>`;
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => startMission(MISSIONS.find(m => m.id === b.dataset.m)));
  const rv = $('#rv'); if (rv) rv.onclick = startReview;
  refreshStats();
}

/* ======================================================================
   NHIỆM VỤ
   ====================================================================== */
let M, steps, idx, stat;   // stat: {first, total, bonus}
const PHASE = { quiz: '✏️ Làm bài', dict: '👂 Góc Nghe', shadow: '🎤 Góc Nói' };

function startMission(m) {
  M = m;
  const t = m.test, [a, b] = m.r;
  const items = t.items.filter(it => it.n >= a && it.n <= b).map(it => ({ t, it }));
  begin(items, `${WORLDS[t.id].em} ${t.title} · Ngày ${m.idx + 1}`, m.id);
}
function startReview() {
  const items = [];
  Object.keys(S.wrong).slice(0, 12).forEach(k => {
    const [tid, n] = k.split('-').map(Number);
    const t = EXAM.find(x => x.id === tid); const it = t && t.items.find(x => x.n === n);
    if (it) items.push({ t, it });
  });
  M = { id: 'review', test: null, name: 'Ôn câu sai' };
  begin(items, '🔁 Ôn lại các câu sai', 'review');
}
function begin(items, title, id) {
  steps = []; idx = 0; stat = { first: 0, total: 0, bonus: 0, wrong: [], title, id };
  let lastPassage = null;
  items.forEach(({ t, it }) => {
    if (it.type === 'read' && lastPassage !== t.id) { steps.push({ kind: 'passage', t }); lastPassage = t.id; }
    steps.push({ kind: 'q', t, it });
  });
  // Góc Nghe & Góc Nói: ưu tiên câu làm sai, lấy từ chính các câu vừa học
  const pool = [];
  items.forEach(({ t, it }) => {
    let s = null;
    if (it.type === 'reorder') s = it.opts[it.a];
    else if (it.type === 'grammar') s = fillSentence(it.stem, it.opts[it.a]);
    if (!s) return;
    const n = tokens(s).length;
    if (n >= 5 && n <= 18 && !/[…_]|\.{3}/.test(s)) pool.push({ s, key: qkey(t, it) });
  });
  steps._pool = pool;
  stat.title = title;
  startTimer(); showStep();
}
function addTail() {
  // chọn câu cho Góc Nghe/Nói sau khi biết câu nào sai
  const pool = steps._pool.slice();
  pool.sort((a, b) => (stat.wrong.includes(b.key) ? 1 : 0) - (stat.wrong.includes(a.key) ? 1 : 0) || Math.random() - .5);
  const pick = pool.slice(0, 6);
  const dict = pick.slice(0, 3), sh = pick.slice(3, 6).concat(pick.slice(0, 3)).slice(0, 3);
  dict.forEach(p => steps.push({ kind: 'dict', s: p.s }));
  sh.forEach(p => steps.push({ kind: 'shadow', s: p.s }));
}
function header() {
  const st = steps[idx];
  const ph = st.kind === 'dict' ? 'dict' : st.kind === 'shadow' ? 'shadow' : 'quiz';
  const pct = Math.round(idx / steps.length * 100);
  return `<div class="progress"><i style="width:${pct}%"></i></div>
    <div class="steps">${Object.entries(PHASE).map(([k, n]) => `<span class="${k === ph ? 'on' : ''}">${n}</span>`).join('')}<span>${idx + 1}/${steps.length}</span></div>`;
}
function next() {
  idx++;
  if (idx >= steps.length && !steps._tail) { steps._tail = true; addTail(); }
  if (idx >= steps.length) return finish();
  showStep();
}
function showStep() {
  const st = steps[idx];
  ({ passage: stepPassage, q: stepQ, dict: stepDict, shadow: stepShadow })[st.kind](st);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Đoạn đọc (có nghe) ---------- */
function passageHTML(t, showVi) {
  return `<details class="passage" open><summary>${WORLDS[t.id].read} Bài đọc (bấm để thu gọn)</summary>
    <h3 style="margin:.2em 0">${esc(t.ptitle)}</h3>
    ${t.passage.map((p, i) => p.startsWith('__') ? `<p class="tip"><i>${esc(p.slice(2))}</i></p>` : `<p data-p="${i}">${esc(p)}</p>`).join('')}
    <div class="row" style="justify-content:flex-start;margin-top:8px">
      <button class="btn sm orange" id="pl">🔊 Nghe cả bài</button>
      <button class="btn sm ghost" id="pv">🇻🇳 Dịch tiếng Việt</button></div>
    <div class="vi" id="vi" hidden>${esc(t.trans)}</div></details>`;
}
function bindPassage(t) {
  let playing = false;
  $('#pl').onclick = async () => {
    if (playing) { playing = false; stop(); $('#pl').textContent = '🔊 Nghe cả bài'; return; }
    playing = true; $('#pl').textContent = '⏹ Dừng';
    for (let i = 0; i < t.passage.length && playing; i++) {
      const p = $(`[data-p="${i}"]`); if (p) p.classList.add('say');
      await say(t.passage[i].replace(/^__/, ''));
      if (p) p.classList.remove('say');
    }
    playing = false; const b = $('#pl'); if (b) b.textContent = '🔊 Nghe cả bài';
  };
  $('#pv').onclick = () => { const v = $('#vi'); v.hidden = !v.hidden; };
}
function stepPassage({ t }) {
  app.innerHTML = `${header()}<section class="card center">
    <div class="world-banner">${WORLDS[t.id].read}</div>
    <h2>Đọc & nghe bài đọc</h2><p class="muted">Đọc kỹ (hoặc bấm nghe) rồi trả lời 5 câu hỏi nhé.</p></section>
    ${passageHTML(t)}
    <div class="row"><button class="btn green lg" id="n">Bắt đầu trả lời ➜</button></div>`;
  bindPassage(t); $('#n').onclick = next;
}

/* ---------- Câu hỏi ---------- */
function done(it, t, firstTry) {
  stat.total++;
  const k = qkey(t, it);
  if (firstTry) { stat.first++; delete S.wrong[k]; } else { S.wrong[k] = 1; stat.wrong.push(k); }
  save();
}
function explHTML(it) {
  return `<div class="expl"><span class="topic">${esc(it.topic)}</span><br>${esc(it.expl).replace(/\* (Dịch nghĩa|Nghĩa của từ)/g, '<br><b>$1</b>').replace(/(Dẫn chứng trong bài:|Công thức:|Cấu trúc:)/, '<b>$1</b>')}</div>`;
}
function stepQ({ t, it }) {
  ({ stress: qStress, sound: qSound, reorder: qReorder, grammar: qMCQ, read: qMCQ })[it.type](t, it);
}
function frame(t, it, title, body) {
  const showPassage = it.type === 'read';
  app.innerHTML = `${header()}
    ${showPassage ? passageHTML(t) : ''}
    <section class="card center">
      <span class="badge">${TYPE_ICON[it.type]} ${esc(title)} · Câu ${it.n}</span>
      ${body}
      <div class="feedback" id="fb"></div>
      <div id="ex"></div>
      <div class="row"><button class="btn green lg" id="n" disabled>Tiếp theo ➜</button></div>
    </section>`;
  if (showPassage) bindPassage(t);
  $('#n').onclick = next;
}
function right(it, t, wrongs, extra) {
  const fb = $('#fb');
  fb.className = 'feedback good'; fb.textContent = rnd(praise);
  sfx.good(); addStar(wrongs ? 0 : 1);
  done(it, t, !wrongs);
  $('#ex').innerHTML = explHTML(it) + (extra || '');
  $('#n').disabled = false;
}
function bad() { sfx.bad(); const fb = $('#fb'); fb.className = 'feedback bad'; fb.textContent = rnd(retry); }

/* Trọng âm: nghe từng từ rồi chọn từ có trọng âm khác */
function qStress(t, it) {
  frame(t, it, 'Trọng âm', `<div class="qtext">Which word has a <u>different</u> stress pattern?</div>
    <p class="muted">Bấm 🔊 để nghe từng từ, rồi chọn từ có trọng âm khác với 3 từ còn lại.</p>
    <div class="opts two">${it.opts.map((w, i) => `<div class="opt word" data-i="${i}" role="button" tabindex="0"><span><b>${'ABCD'[i]}.</b> ${esc(w)}</span><button class="spk" data-s="${i}" aria-label="Nghe">🔊</button></div>`).join('')}</div>`);
  choose(t, it, w => say(it.opts[it.a]));
}
function qSound(t, it) {
  const mk = s => esc(s).replace(/\[([^\]]+)\]/g, '<u>$1</u>');
  frame(t, it, 'Phát âm', `<div class="qtext">Which underlined part is pronounced <u>differently</u>?</div>
    <p class="muted">Bấm 🔊 nghe từng từ. Phần <u style="text-decoration:none;background:#ffe9a8;border-bottom:3px solid #ff9f1c">gạch chân</u> là phần cần so sánh.</p>
    <div class="opts two">${it.marked.map((w, i) => `<div class="opt word" data-i="${i}" role="button" tabindex="0"><span><b>${'ABCD'[i]}.</b> ${mk(w)}</span><button class="spk" data-s="${i}" aria-label="Nghe">🔊</button></div>`).join('')}</div>`);
  choose(t, it, () => say(it.opts[it.a]), it.marked.map(w => w.replace(/[\[\]]/g, '')));
}
function choose(t, it, onRight, speak) {
  let wrongs = 0, ok = false;
  app.querySelectorAll('.spk').forEach(b => b.onclick = e => { e.stopPropagation(); say((speak || it.opts)[+b.dataset.s]); });
  app.querySelectorAll('.opt').forEach(o => o.onclick = () => {
    if (ok) return;
    if (+o.dataset.i === it.a) { ok = true; o.classList.add('right'); right(it, t, wrongs); onRight(); }
    else { wrongs++; o.classList.add('wrong'); bad(); }
  });
}

/* Trắc nghiệm ngữ pháp / đọc hiểu */
function qMCQ(t, it) {
  const stemHTML = esc(it.stem).replace(BLANK, '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>');
  const long = it.opts.some(o => o.length > 28);
  frame(t, it, it.type === 'read' ? 'Đọc hiểu' : 'Ngữ pháp & Từ vựng', `
    <div class="qtext">${stemHTML}</div>
    <div class="row" style="margin-top:0"><button class="btn sm ghost" id="rd">🔊 Nghe câu hỏi</button></div>
    <div class="opts ${long ? 'list' : 'two'}">${it.opts.map((o, i) => `<button class="opt txt" data-i="${i}"><span class="lt">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>`);
  $('#rd').onclick = () => say(it.stem.replace(BLANK, ' blank ') + (it.type === 'read' ? ' ' + it.opts.join('. ') : ''));
  let wrongs = 0, ok = false;
  const full = it.type === 'grammar' ? fillSentence(it.stem, it.opts[it.a]) : null;
  app.querySelectorAll('.opt').forEach(o => o.onclick = () => {
    if (ok) return;
    if (+o.dataset.i === it.a) {
      ok = true; o.classList.add('right');
      right(it, t, wrongs, full ? `<div class="row"><button class="btn sm orange" id="hear">🔊 Nghe câu hoàn chỉnh</button><button class="btn sm pink" id="say">🎤 Đọc theo (+⭐)</button></div><div class="heard" id="heard"></div>` : '');
      if (full) {
        say(full);
        $('#hear').onclick = () => say(full);
        $('#say').onclick = () => listen(full, ok2 => { if (ok2) { stat.bonus++; addStar(1); $('#say').disabled = true; $('#say').textContent = '⭐ +1'; } }, $('#heard'), $('#say'));
      }
    } else { wrongs++; o.classList.add('wrong'); bad(); }
  });
}

/* Xếp từ thành câu (kéo bằng cách bấm) */
function qReorder(t, it) {
  const correct = it.opts[it.a];
  const toks = tokens(correct);
  frame(t, it, 'Xếp từ thành câu', `
    <div class="qtext">Tap the words in the right order.</div>
    <p class="muted">Bấm các từ để ghép thành câu đúng. Bấm vào từ trong khung để gỡ ra.</p>
    <div class="chips slot" id="slot"></div>
    <div class="chips tray" id="tray"></div>
    <div class="row"><button class="btn" id="chk">✔ Kiểm tra</button><button class="btn ghost" id="rst">↺ Làm lại</button></div>`);
  buildChips(toks, ok => {
    right(it, t, ok.wrongs, `<div class="row"><button class="btn sm orange" id="hear">🔊 Nghe câu</button></div>`);
    say(correct); $('#hear').onclick = () => say(correct);
  }, correct, true);
}
/* dùng chung cho xếp câu & chép chính tả nghe */
function buildChips(toks, onOk, correct, allowReveal) {
  const slot = $('#slot'), tray = $('#tray');
  let order = shuffle(toks.map((w, i) => ({ w, i }))), placed = [], wrongs = 0, ok = false;
  const draw = () => {
    slot.innerHTML = placed.map((p, k) => `<button class="chip-w" data-k="${k}">${esc(p.w)}</button>`).join('');
    tray.innerHTML = order.map(o => `<button class="chip-w ${placed.includes(o) ? 'used' : ''}" data-i="${o.i}">${esc(o.w)}</button>`).join('');
    slot.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (ok) return; placed.splice(+b.dataset.k, 1); slot.className = 'chips slot'; draw(); });
    tray.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { if (ok) return; placed.push(order.find(o => o.i === +b.dataset.i)); draw(); });
  };
  draw();
  $('#rst').onclick = () => { if (ok) return; placed = []; slot.className = 'chips slot'; draw(); };
  $('#chk').onclick = () => {
    if (ok || !placed.length) return;
    if (sameSentence(joinTokens(placed.map(p => p.w)), correct)) {
      ok = true; slot.className = 'chips slot ok'; onOk({ wrongs });
    } else {
      wrongs++; slot.className = 'chips slot no'; bad();
      if (allowReveal && wrongs >= 3) { $('#ex').innerHTML = `<div class="expl">Đáp án: <b>${esc(correct)}</b></div>`; }
    }
  };
}

/* ---------- Góc Nghe: chép chính tả bằng cách xếp từ ---------- */
function stepDict({ s }) {
  const toks = tokens(s); let wrongs = 0;
  app.innerHTML = `${header()}<section class="card center">
    <span class="badge">👂 Góc Nghe · Nghe rồi xếp lại câu</span>
    <div class="owl-say"><i>🦉</i><span>Nghe thật kỹ nhé! Con có thể nghe lại nhiều lần.</span></div>
    <div class="row"><button class="btn orange lg" id="pl">🔊 Nghe</button><button class="btn ghost" id="sl">🐢 Nghe chậm</button></div>
    <div class="chips slot" id="slot"></div><div class="chips tray" id="tray"></div>
    <div class="row"><button class="btn" id="chk">✔ Kiểm tra</button><button class="btn ghost" id="rst">↺ Làm lại</button></div>
    <div class="feedback" id="fb"></div><div id="ex"></div>
    <div class="row"><button class="btn green lg" id="n" disabled>Tiếp theo ➜</button></div></section>`;
  $('#pl').onclick = () => say(s); $('#sl').onclick = () => say(s, .55); $('#n').onclick = next;
  buildChips(toks, o => {
    const fb = $('#fb'); fb.className = 'feedback good'; fb.textContent = rnd(praise); sfx.good(); addStar(o.wrongs ? 0 : 1); $('#n').disabled = false;
    $('#ex').innerHTML = `<div class="expl"><b>${esc(s)}</b></div>`;
  }, s, true);
  setTimeout(() => say(s), 300);
}

/* ---------- Góc Nói: nghe mẫu rồi đọc theo, trình duyệt chấm điểm ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(target, cb, heardEl, micBtn) {
  const words = normW(target).split(' ');
  if (!SR) { cb(true); return; }
  stop();
  const rec = new SR(); rec.lang = 'en-US'; rec.maxAlternatives = 3; rec.interimResults = false;
  if (micBtn) micBtn.classList.add('rec');
  let got = false;
  rec.onresult = e => {
    got = true;
    const alts = [...e.results[0]].map(a => normW(a.transcript));
    if (heardEl) heardEl.textContent = '“' + alts[0] + '”';
    let best = { hit: -1, set: new Set() };
    alts.forEach(a => { const set = new Set(a.split(' ')); const hit = words.filter(w => set.has(w)).length; if (hit > best.hit) best = { hit, set }; });
    cb(best.hit / words.length >= .75, best);
  };
  rec.onerror = e => { if (heardEl) heardEl.textContent = e.error === 'not-allowed' ? 'Hãy cho phép dùng micro nhé 🎤' : 'Chưa nghe rõ, thử lại nhé!'; };
  rec.onend = () => { if (micBtn) micBtn.classList.remove('rec'); };
  try { rec.start(); } catch {}
}
function stepShadow({ s }) {
  const words = normW(s).split(' ');
  let tries = 0, ok = false;
  app.innerHTML = `${header()}<section class="card center">
    <span class="badge">🎤 Góc Nói · Nghe rồi đọc theo</span>
    <div class="sentence" id="sent" style="margin:14px 0">${esc(s)}</div>
    <div class="row"><button class="btn" id="hear">🔊 Nghe mẫu</button><button class="btn ghost" id="sl">🐢 Chậm</button></div>
    ${SR ? `<button class="mic" id="mic" aria-label="Bấm để nói">🎤</button><div class="muted" id="hint">Bấm micro rồi đọc to cả câu</div><div class="heard" id="heard"></div>`
         : `<div class="note">Trình duyệt này chưa chấm điểm tự động được. Con đọc to rồi tự chấm nhé!</div><div class="row"><button class="btn green" id="self">😀 Con đọc được rồi!</button></div>`}
    <div class="feedback" id="fb"></div>
    <div class="row"><button class="btn green lg" id="n" disabled>Tiếp theo ➜</button><button class="btn ghost" id="skip">Bỏ qua</button></div></section>`;
  const good = msg => {
    if (ok) return; ok = true; sfx.good(); addStar(tries <= 1 ? 2 : 1);
    const fb = $('#fb'); fb.className = 'feedback good'; fb.textContent = msg || rnd(praise); $('#n').disabled = false;
  };
  $('#hear').onclick = () => say(s); $('#sl').onclick = () => say(s, .55);
  $('#n').onclick = next; $('#skip').onclick = next;
  if (!SR) $('#self').onclick = () => good();
  else $('#mic').onclick = () => {
    if (ok) return;
    listen(s, (pass, best) => {
      tries++;
      $('#sent').innerHTML = esc(s).split(' ').map((w, i) => `<span class="w ${best.set.has(normW(w)) || !normW(w) ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ');
      if (pass) good(best.hit === words.length ? 'Perfect pronunciation! 🌟' : null);
      else { sfx.bad(); const fb = $('#fb'); fb.className = 'feedback bad'; fb.textContent = tries >= 3 ? 'Không sao! Bấm "Bỏ qua" hoặc thử lại 💪' : 'Gần được rồi! Từ màu đỏ cần đọc rõ hơn, thử lại nhé.'; }
    }, $('#heard'), $('#mic'));
  };
  setTimeout(() => say(s), 300);
}

/* ---------- Kết thúc ---------- */
function finish() {
  stopTimer();
  const mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
  const acc = stat.total ? stat.first / stat.total : 1;
  const stars = acc >= .85 ? 3 : acc >= .6 ? 2 : 1;
  if (stat.id !== 'review') {
    const r = S.missions[stat.id] || {};
    S.missions[stat.id] = { stars: Math.max(r.stars || 0, stars), last: dkey() };
  }
  S.days[dkey()] = true; save(); addStar(5 * stars);
  sfx.win(); confetti(60);
  const misses = stat.wrong.map(k => { const [tid, n] = k.split('-').map(Number); const t = EXAM.find(x => x.id === tid); return t.items.find(x => x.n === n); });
  app.innerHTML = `<section class="card center result">
    <div class="trophy">🏆</div><h1>${esc(stat.title)} – hoàn thành!</h1>
    <div class="big-stars">${[1, 2, 3].map(i => i <= stars ? '⭐' : '☆').join('')}</div>
    <p>Đúng ngay lần đầu: <b>${stat.first}/${stat.total}</b> · Thời gian: <b>${mins} phút</b> · Thưởng <b>+${5 * stars}</b> ⭐</p>
    <p>🔥 Chuỗi ngày học: <b>${streak()}</b> ngày</p>
    <p class="muted">${mins < 12 ? 'Con làm nhanh quá! Có thể ôn lại câu sai nhé.' : 'Giỏi lắm! Mai quay lại học tiếp nhé 🦉'}</p>
    <div class="row"><button class="btn green lg" id="home">🏠 Về trang chủ</button></div></section>
    ${misses.length ? `<section class="card"><h3>📝 Các câu cần xem lại</h3>${misses.map(it => `<div class="miss"><div><b>Câu ${it.n}.</b> ${esc(it.stem || it.opts.join(' / '))}<br>👉 <b>${esc(it.marked ? it.marked[it.a].replace(/[\[\]]/g, '') : it.opts[it.a])}</b>${explHTML(it)}</div></div>`).join('')}</section>` : ''}`;
  $('#home').onclick = home;
}

/* ---------- Khởi động ---------- */
$('#homeBtn').onclick = home;
$('#slowBtn').onclick = () => { S.slow = !S.slow; save(); refreshStats(); };
home();
})();
