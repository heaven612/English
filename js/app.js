(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const LESSONS = window.LESSONS;

/* ---------- Lưu tiến độ (localStorage) ---------- */
const KEY = 'english-adventure-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let S = Object.assign({ stars: 0, days: {}, lessons: {}, slow: false }, load());
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const dkey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function streak() {
  let n = 0, d = new Date();
  if (!S.days[dkey(d)]) d.setDate(d.getDate() - 1);          // hôm nay chưa học vẫn giữ chuỗi
  while (S.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function refreshStats() {
  $('#streak').textContent = streak();
  $('#stars').textContent = S.stars;
  $('#slowState').textContent = S.slow ? 'Bật' : 'Tắt';
  $('#slowBtn').classList.toggle('on', S.slow);
}

/* ---------- Âm thanh & giọng đọc ---------- */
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
    if (!('speechSynthesis' in window)) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; if (voice) u.voice = voice;
    u.rate = rate || (S.slow ? 0.6 : 0.88); u.pitch = 1.05;
    u.onend = u.onerror = () => res();
    speechSynthesis.speak(u);
  });
}

/* ---------- Tiện ích ---------- */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pic = e => /\.(png|jpe?g|gif|svg|webp)$/i.test(e) ? `<img src="${esc(e)}" alt="" style="height:1.2em">` : esc(e);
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
const praise = ['Great job! 🎉', 'Awesome! 🌟', 'Well done! 👏', 'Super! 🚀', 'Perfect! 💯'];
const retry = ['Try again! 💪', 'Almost! Listen once more 👂', 'Nice try! 🙂'];
const rnd = a => a[Math.random() * a.length | 0];

/* ---------- Trang chủ ---------- */
function home() {
  speechSynthesis && speechSynthesis.cancel();
  const next = LESSONS.find(l => !(S.lessons[l.id] && S.lessons[l.id].stars)) || LESSONS[0];
  const today = !!S.days[dkey()];
  const wk = [];
  const now = new Date(); const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((n, i) => {
    const d = new Date(mon); d.setDate(mon.getDate() + i);
    wk.push(`<div class="day ${S.days[dkey(d)] ? 'done' : ''} ${dkey(d) === dkey() ? 'today' : ''}">${n}<br>${S.days[dkey(d)] ? '⭐' : '·'}</div>`);
  });
  app.innerHTML = `
  <section class="card hero">
    <div class="owl">🦉</div>
    <div style="flex:1;min-width:220px">
      <h1>${today ? 'Hôm nay con đã học rồi! 🎉' : 'Hello! Sẵn sàng học chưa?'}</h1>
      <p>Mỗi ngày 15–20 phút: <b>Từ vựng → Nghe → Nói → Ngữ pháp</b></p>
      <div class="row" style="justify-content:flex-start">
        <button class="btn orange lg" data-start="${next.id}">▶ Học bài hôm nay: ${next.emoji} ${esc(next.title)}</button>
      </div>
      <div class="week">${wk.join('')}</div>
    </div>
  </section>
  <h2>🗺️ Chọn chủ đề</h2>
  <div class="grid">
    ${LESSONS.map(l => {
      const r = S.lessons[l.id] || {};
      return `<button class="lesson ${r.stars ? 'done' : ''} ${l.id === next.id && !r.stars ? 'next' : ''}" data-start="${l.id}" style="border-top:8px solid ${l.color}">
        <div class="em">${pic(l.emoji)}</div><h3>${esc(l.title)}</h3><small>${esc(l.vi)}</small>
        <div class="stars-row">${[1, 2, 3].map(i => i <= (r.stars || 0) ? '⭐' : '☆').join('')}</div></button>`;
    }).join('')}
  </div>
  <p class="note">💡 Mẹo: dùng trình duyệt <b>Google Chrome</b> hoặc <b>Edge</b> để chấm điểm phần nói. Nhớ bấm "Cho phép" micro nhé!</p>`;
  app.querySelectorAll('[data-start]').forEach(b => b.onclick = () => startLesson(b.dataset.start));
  refreshStats();
}

/* ---------- Bài học ---------- */
let L, steps, idx, correct, total;
const PHASES = [['vocab', '📚 Từ vựng'], ['listen', '👂 Nghe'], ['speak', '🎤 Nói'], ['quiz', '✏️ Ngữ pháp']];

function buildSteps(l) {
  const out = [];
  l.vocab.forEach(v => out.push({ type: 'vocab', v }));
  // Nghe: tự tạo từ vựng (5 câu) + câu nghe riêng
  shuffle(l.vocab).slice(0, 5).forEach(v => {
    const others = shuffle(l.vocab.filter(x => x !== v)).slice(0, 2);
    const opts = shuffle([v, ...others]).map(x => ({ e: x.e, l: x.w }));
    out.push({ type: 'listen', say: v.w, opts, ans: opts.findIndex(o => o.l === v.w), word: true });
  });
  (l.listenSentences || []).forEach(s => out.push(Object.assign({ type: 'listen' }, s)));
  l.speak.forEach(s => out.push({ type: 'speak', s }));
  l.quiz.forEach(q => out.push({ type: 'quiz', q }));
  return out;
}
function startLesson(id) {
  L = LESSONS.find(l => l.id === id);
  steps = buildSteps(L); idx = 0; correct = 0; total = 0;
  showStep();
}
function header() {
  const cur = steps[idx].type;
  const pct = Math.round(idx / steps.length * 100);
  return `<div class="progress"><i style="width:${pct}%"></i></div>
    <div class="steps">${PHASES.map(([k, n]) => `<span class="${k === cur ? 'on' : ''}">${n}</span>`).join('')}</div>`;
}
function next() { idx++; idx >= steps.length ? finish() : showStep(); }
function showStep() {
  const st = steps[idx];
  ({ vocab: stepVocab, listen: stepListen, speak: stepSpeak, quiz: stepQuiz })[st.type](st);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* 1) Từ vựng */
function stepVocab({ v }) {
  app.innerHTML = `${header()}
  <section class="card center">
    <span class="badge">Từ mới ${idx + 1}/${L.vocab.length}</span>
    <span class="big-emoji">${pic(v.e)}</span>
    <div class="word">${esc(v.w)}</div>
    <div class="muted" id="vi" style="visibility:hidden">${esc(v.vi)}</div>
    <div class="example">💬 ${esc(v.ex)}</div>
    <div class="row">
      <button class="btn" id="w">🔊 Nghe từ</button>
      <button class="btn ghost" id="s">🔊 Nghe câu</button>
      <button class="btn ghost" id="t">🇻🇳 Xem nghĩa</button>
    </div>
    <div class="row"><button class="btn green lg" id="n">Tiếp theo ➜</button></div>
  </section>`;
  $('#w').onclick = () => say(v.w); $('#s').onclick = () => say(v.ex);
  $('#t').onclick = () => $('#vi').style.visibility = 'visible';
  $('#n').onclick = next;
  say(v.w).then(() => say(v.ex));
}

/* 2) Nghe */
function stepListen(st) {
  let answered = false, wrong = 0;
  app.innerHTML = `${header()}
  <section class="card center">
    <span class="badge">👂 Nghe và chọn đáp án đúng</span>
    <div class="row"><button class="btn orange lg" id="play">🔊 Nghe</button><button class="btn ghost" id="slow">🐢 Nghe chậm</button></div>
    <div class="opts">${st.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="em">${pic(o.e)}</span>${st.word ? '' : esc(o.l)}</button>`).join('')}</div>
    <div class="feedback" id="fb"></div>
    <div class="row"><button class="btn green lg" id="n" disabled>Tiếp theo ➜</button></div>
  </section>`;
  $('#play').onclick = () => say(st.say); $('#slow').onclick = () => say(st.say, .55);
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (answered) return;
    const ok = +b.dataset.i === st.ans;
    if (ok) {
      answered = true; total++; if (!wrong) correct++;
      b.classList.add('right'); sfx.good(); S.stars++; save(); refreshStats();
      $('#fb').className = 'feedback good'; $('#fb').textContent = rnd(praise); $('#n').disabled = false;
    } else {
      wrong++; b.classList.add('wrong'); sfx.bad();
      $('#fb').className = 'feedback bad'; $('#fb').textContent = rnd(retry);
    }
  });
  $('#n').onclick = next;
  setTimeout(() => say(st.say), 300);
}

/* 3) Nói */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
function stepSpeak({ s }) {
  let tries = 0, done = false;
  const words = norm(s.t).split(' ');
  app.innerHTML = `${header()}
  <section class="card center">
    <span class="badge">🎤 Nghe rồi nói theo nhé!</span>
    <div class="sentence" id="sent" style="margin:14px 0">${words.map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</div>
    <div class="muted">${esc(s.vi)}</div>
    <div class="row"><button class="btn" id="hear">🔊 Nghe mẫu</button><button class="btn ghost" id="slow">🐢 Chậm</button></div>
    ${SR ? `<button class="mic" id="mic" aria-label="Bấm để nói">🎤</button>
            <div class="muted" id="hint">Bấm micro rồi đọc to cả câu</div>
            <div class="heard" id="heard"></div>`
         : `<div class="note">Trình duyệt này chưa hỗ trợ chấm điểm tự động. Con hãy đọc to rồi tự chấm nhé!</div>
            <div class="row"><button class="btn green" id="self">😀 Con đọc được rồi!</button></div>`}
    <div class="feedback" id="fb"></div>
    <div class="row"><button class="btn green lg" id="n" disabled>Tiếp theo ➜</button> <button class="btn ghost" id="skip">Bỏ qua</button></div>
  </section>`;
  const finishOK = (msg) => {
    if (done) return; done = true; total++; if (tries <= 1) correct++;
    sfx.good(); S.stars++; save(); refreshStats();
    $('#fb').className = 'feedback good'; $('#fb').textContent = msg || rnd(praise); $('#n').disabled = false;
  };
  $('#hear').onclick = () => say(s.t); $('#slow').onclick = () => say(s.t, .55);
  $('#n').onclick = next; $('#skip').onclick = () => { if (!done) total++; next(); };
  if (!SR) { $('#self').onclick = () => finishOK(); }
  else {
    let rec = null;
    $('#mic').onclick = () => {
      if (rec) { rec.stop(); return; }
      speechSynthesis.cancel();
      rec = new SR(); rec.lang = 'en-US'; rec.maxAlternatives = 3; rec.interimResults = false;
      $('#mic').classList.add('rec'); $('#hint').textContent = 'Đang nghe con nói...';
      rec.onresult = e => {
        const alts = [...e.results[0]].map(a => norm(a.transcript));
        const heard = alts[0]; $('#heard').textContent = '“' + heard + '”';
        // chọn phương án khớp nhất
        let best = { hit: -1 };
        alts.forEach(a => { const set = new Set(a.split(' ')); const hit = words.filter(w => set.has(w)); if (hit.length > best.hit) best = { hit: hit.length, set }; });
        $('#sent').innerHTML = words.map(w => `<span class="w ${best.set.has(w) ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ');
        tries++;
        const score = best.hit / words.length;
        if (score >= 0.75) finishOK(score === 1 ? 'Perfect pronunciation! 🌟' : rnd(praise));
        else { sfx.bad(); $('#fb').className = 'feedback bad'; $('#fb').textContent = tries >= 3 ? 'Không sao! Bấm "Bỏ qua" hoặc thử lại 💪' : 'Gần được rồi, thử lại nhé! (từ màu đỏ cần đọc rõ hơn)'; }
      };
      rec.onerror = e => { $('#fb').className = 'feedback bad'; $('#fb').textContent = e.error === 'not-allowed' ? 'Hãy cho phép dùng micro nhé 🎤' : 'Chưa nghe rõ, thử lại nhé!'; };
      rec.onend = () => { rec = null; $('#mic').classList.remove('rec'); $('#hint').textContent = 'Bấm micro rồi đọc to cả câu'; };
      try { rec.start(); } catch { rec = null; }
    };
  }
  setTimeout(() => say(s.t), 300);
}

/* 4) Ngữ pháp / đọc hiểu */
function stepQuiz({ q }) {
  let answered = false, wrong = 0;
  const order = shuffle(q.o.map((t, i) => ({ t, i })));
  app.innerHTML = `${header()}
  <section class="card center">
    <span class="badge">✏️ Câu hỏi</span>
    <div class="sentence" style="margin:14px 0">${esc(q.q)}</div>
    <div class="row"><button class="btn ghost" id="read">🔊 Đọc câu hỏi</button></div>
    <div class="opts">${order.map(o => `<button class="opt" data-i="${o.i}">${esc(o.t)}</button>`).join('')}</div>
    <div class="feedback" id="fb"></div>
    <div class="row"><button class="btn green lg" id="n" disabled>Tiếp theo ➜</button></div>
  </section>`;
  $('#read').onclick = () => say(q.q.replace(/_+/g, 'blank'));
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (answered) return;
    if (+b.dataset.i === q.a) {
      answered = true; total++; if (!wrong) correct++;
      b.classList.add('right'); sfx.good(); S.stars++; save(); refreshStats();
      $('#fb').className = 'feedback good'; $('#fb').innerHTML = rnd(praise) + (q.tip ? `<div class="muted" style="font-weight:600;font-size:.95rem">💡 ${esc(q.tip)}</div>` : '');
      $('#n').disabled = false;
    } else { wrong++; b.classList.add('wrong'); sfx.bad(); $('#fb').className = 'feedback bad'; $('#fb').textContent = rnd(retry); }
  });
  $('#n').onclick = next;
}

/* Kết thúc */
function finish() {
  const acc = total ? correct / total : 1;
  const stars = acc >= .85 ? 3 : acc >= .6 ? 2 : 1;
  const r = S.lessons[L.id] || {};
  S.lessons[L.id] = { stars: Math.max(r.stars || 0, stars), last: dkey() };
  S.days[dkey()] = true; S.stars += 5 * stars; save(); refreshStats();
  sfx.win(); confetti(60);
  app.innerHTML = `<section class="card center result">
    <div class="trophy">🏆</div>
    <h1>Hoàn thành bài "${esc(L.title)}"!</h1>
    <div class="big-stars">${[1, 2, 3].map(i => i <= stars ? '⭐' : '☆').join('')}</div>
    <p>Trả lời đúng ngay lần đầu: <b>${correct}/${total}</b> · Thưởng <b>+${5 * stars}</b> ⭐</p>
    <p>🔥 Chuỗi ngày học: <b>${streak()}</b> ngày</p>
    <p class="muted">Giỏi lắm! Mai quay lại học tiếp nhé 🦉</p>
    <div class="row"><button class="btn orange" id="again">🔁 Học lại bài này</button><button class="btn green lg" id="home">🏠 Về trang chủ</button></div>
  </section>`;
  $('#again').onclick = () => startLesson(L.id); $('#home').onclick = home;
}

/* ---------- Khởi động ---------- */
$('#homeBtn').onclick = home;
$('#slowBtn').onclick = () => { S.slow = !S.slow; save(); refreshStats(); };
home();
})();
