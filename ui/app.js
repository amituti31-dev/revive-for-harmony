// ממשק התוכנה — מדבר רק עם השרת המקומי (app.py) דרך /api/*. כל טקסט כזוג L('עברית', 'English'), ראה i18n.js.

// שמות הכפתורים הפיזיים והמחוות, כפי שהשלט מכיר אותם
const KEY_LABELS = {
  VolumeUp: ['ווליום +', 'Volume +'], VolumeDown: ['ווליום −', 'Volume −'], VolumeMute: ['השתקה', 'Mute'],
  ChannelUp: ['ערוץ +', 'Channel +'], ChannelDown: ['ערוץ −', 'Channel −'], PrevChannel: ['ערוץ קודם', 'Previous channel'],
  DirectionUp: ['חץ למעלה', 'Up'], DirectionDown: ['חץ למטה', 'Down'], DirectionLeft: ['חץ שמאלה', 'Left'], DirectionRight: ['חץ ימינה', 'Right'],
  Select: ['OK', 'OK'], Menu: ['Menu', 'Menu'], Exit: ['Exit', 'Exit'], Guide: ['Guide', 'Guide'], Info: ['Info', 'Info'],
  Play: ['Play', 'Play'], Pause: ['Pause', 'Pause'], Stop: ['Stop', 'Stop'], Rewind: ['הרצה אחורה', 'Rewind'],
  FastForward: ['הרצה קדימה', 'Fast forward'], Record: ['הקלטה', 'Record'], DVR: ['DVR', 'DVR'],
  Red: ['אדום', 'Red'], Green: ['ירוק', 'Green'], Yellow: ['צהוב', 'Yellow'], Blue: ['כחול', 'Blue'],
  SwipeUp: ['החלקה למעלה', 'Swipe up'], SwipeDown: ['החלקה למטה', 'Swipe down'], SwipeLeft: ['החלקה שמאלה', 'Swipe left'],
  SwipeRight: ['החלקה ימינה', 'Swipe right'], Tap: ['הקשה', 'Tap'], LongPress: ['לחיצה ארוכה על המסך', 'Long press on the screen'],
};
const keyLabel = (k) => (KEY_LABELS[k] ? L(...KEY_LABELS[k]) : k);

// שמות הפקודות של Logitech ("DirectionUp", "InputHdmi1") בשפת המשתמש — לתצוגה בלבד, מה שנשלח לא משתנה
const COMMAND_LABELS = {
  PowerOn: ['הדלקה', 'Power on'], PowerOff: ['כיבוי', 'Power off'], PowerToggle: ['הדלקה/כיבוי', 'Power on/off'],
  VolumeUp: ['ווליום +', 'Volume +'], VolumeDown: ['ווליום −', 'Volume −'], Mute: ['השתקה', 'Mute'],
  ChannelUp: ['ערוץ +', 'Channel +'], ChannelDown: ['ערוץ −', 'Channel −'], ChannelPrev: ['ערוץ קודם', 'Previous channel'],
  PrevChannel: ['ערוץ קודם', 'Previous channel'], DirectionUp: ['חץ למעלה', 'Up'], DirectionDown: ['חץ למטה', 'Down'],
  DirectionLeft: ['חץ שמאלה', 'Left'], DirectionRight: ['חץ ימינה', 'Right'], OK: ['OK', 'OK'], Select: ['OK (בחירה)', 'OK (select)'],
  Enter: ['Enter', 'Enter'], Menu: ['תפריט', 'Menu'], Home: ['מסך הבית', 'Home'], Back: ['חזרה', 'Back'], Exit: ['יציאה', 'Exit'],
  Return: ['חזרה (Return)', 'Return'], Info: ['מידע', 'Info'], Guide: ['מדריך שידורים', 'Guide'], Options: ['אפשרויות', 'Options'],
  Settings: ['הגדרות', 'Settings'], Play: ['ניגון', 'Play'], Pause: ['השהיה', 'Pause'], 'Play/Pause': ['ניגון/השהיה', 'Play/pause'],
  Stop: ['עצירה', 'Stop'], Rewind: ['הרצה אחורה', 'Rewind'], FastForward: ['הרצה קדימה', 'Fast forward'], Record: ['הקלטה', 'Record'],
  SkipBack: ['דילוג אחורה', 'Skip back'], SkipForward: ['דילוג קדימה', 'Skip forward'], Eject: ['הוצאת דיסק', 'Eject'],
  Red: ['אדום', 'Red'], Green: ['ירוק', 'Green'], Yellow: ['צהוב', 'Yellow'], Blue: ['כחול', 'Blue'],
  InputNext: ['כניסה הבאה', 'Next input'], InputTv: ['כניסת טלוויזיה', 'TV input'], Input: ['בחירת כניסה', 'Input'],
  Sleep: ['טיימר שינה', 'Sleep'], Subtitle: ['כתוביות', 'Subtitles'], Caption: ['כתוביות', 'Captions'],
  PictureMode: ['מצב תמונה', 'Picture mode'], SoundMode: ['מצב סאונד', 'Sound mode'], Netflix: ['Netflix', 'Netflix'],
  PrimeVideo: ['Prime Video', 'Prime Video'], SmartMenu: ['תפריט חכם', 'Smart menu'], Function: ['מקור (Function)', 'Function'],
};
function cmdLabel(name) {
  if (COMMAND_LABELS[name]) return L(...COMMAND_LABELS[name]);
  const number = /^(?:Number)?(\d)$/.exec(name);
  if (number) return number[1];
  const input = /^Input(Hdmi|Av|Component|Video|Usb|Dvi|Pc|Scart)(\d*)$/i.exec(name);
  if (input) return `${{ hdmi: 'HDMI', av: 'AV', component: 'Component', video: 'Video', usb: 'USB', dvi: 'DVI', pc: 'PC', scart: 'SCART' }[input[1].toLowerCase()]}${input[2] ? ` ${input[2]}` : ''}`;
  // CamelCase למילים: "PictureMode" -> "Picture Mode", "Input3D" -> "Input 3D"
  return name.replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
}
const GROUPS = () => [
  ['hard', L('כפתורים פיזיים', 'Physical buttons')],
  ['soft', L('כפתורים במסך', 'On-screen buttons')],
  ['gesture', L('מחוות על המסך', 'Screen gestures')],
];
const DEVICE_ICONS = {
  Television: '📺', Amplifier: '🔊', AVReceiver: '🔊', Soundbar: '🔊', GameConsoleWithDvd: '🎮', GameConsole: '🎮',
  MediaPlayer: '📡', Roku: '📡', AppleTV: '📡', PVR: '📼', Projector: '📽️',
};
const SAVE = () => L('"שמור לשלט"', '"Save to the remote"');

let model = null;
let selected = null; // {kind: 'activity'|'device', id}
let busy = false;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function call(path, body) {
  const res = await fetch(path, {
    headers: { 'X-Lang': LANG, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || L('שגיאה', 'Error'));
  return data;
}

function toast(msg, isErr) {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'toast' + (isErr ? ' err' : '');
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), isErr ? 8000 : 4500);
}

async function run(label, fn) {
  if (busy) return;
  busy = true;
  $('busy-text').textContent = label || L('עובד…', 'Working…');
  const overlay = setTimeout(() => ($('busy').hidden = false), 250); // לא מהבהב בפעולות מהירות
  document.querySelectorAll('button, select, input').forEach((b) => (b.disabled = true));
  try {
    await fn();
  } catch (e) {
    toast(e.message, true);
  } finally {
    clearTimeout(overlay);
    $('busy').hidden = true;
    busy = false;
    document.querySelectorAll('button, select, input').forEach((b) => (b.disabled = false));
  }
}

// --- מצב חיבור ---
let lastStatus = null;

async function refreshStatus() {
  if (busy) return;
  let st;
  try {
    st = await call('/api/status');
  } catch {
    return;
  }
  lastStatus = st;
  showStatus(st);
}

function showStatus(st) {
  $('classic-note').hidden = st.mode !== 'classic';
  $('stuck-note').hidden = st.mode !== 'stuck';
  $('noip-note').hidden = st.mode !== 'noip';
  if (st.mode === 'noip' && st.appimage) {  // ב-AppImage אין תיקיית תוכנה עם touch-network.sh / install.sh
    $('noip-note').innerHTML = L(
      `<b>ה-Touch במצב תכנות, אבל לחיבור הרשת שלו אין כתובת.</b> סגור את התוכנה, הרץ בטרמינל <code>"${esc(st.appimage)}" --install</code> (פעם אחת — מאז זה יקרה לבד), והעבר את השלט שוב למצב תכנות.`,
      `<b>The Touch is in programming mode, but its network connection has no address.</b> Close the program, run <code>"${esc(st.appimage)}" --install</code> in a terminal (once — from then on it happens by itself), and switch the remote to programming mode again.`);
  }
  const text = {
    none: L('שלט לא מחובר', 'No remote connected'),
    stuck: L('שלט מחובר — Windows לא הפעיל אותו', 'Remote connected — Windows did not start it'),
    noip: L('Touch במצב תכנות — חסרה כתובת רשת', 'Touch in programming mode — no network address'),
    classic: L('Harmony 650 מחובר', 'Harmony 650 connected'),
    normal: L('Harmony Touch מחובר · מצב רגיל', 'Harmony Touch connected · normal mode'),
    program: L('Harmony Touch · מצב תכנות', 'Harmony Touch · programming mode'),
    restarting: L('השלט מאתחל…', 'The remote is restarting…'),
    unsupported: L(`${st.model || 'Harmony'} מחובר · לא נתמך`, `${st.model || 'Harmony'} connected · not supported`),
  }[st.mode];
  $('status-text').textContent = text;
  // המספר הסידורי רק ב-tooltip: הוא מבדיל בין שלטים, אבל לא אומר כלום למשתמש
  $('status').title = st.serial ? L(`מספר סידורי: ${st.serial}`, `Serial number: ${st.serial}`) : '';
  $('status').className = 'pill ' + ({ normal: 'warn', program: 'ok', classic: 'ok' }[st.mode] || '');
  $('mac-note').hidden = !st.touchUnsupported;
  $('unsupported-note').hidden = st.mode !== 'unsupported';
  if (st.mode === 'unsupported') $('unsupported-model').textContent = st.model || 'Harmony';
  $('btn-program').hidden = st.mode !== 'normal' || st.prepared === false || !!st.touchUnsupported;
  if (!st.touchUnsupported) updatePrep(st);
  $('btn-load').hidden = st.mode !== 'program' || !!model;
  $('btn-normal').hidden = st.mode !== 'program';
  $('btn-learn').hidden = st.mode !== 'normal' || !!st.touchUnsupported;
  const current = { none: 'connect', unsupported: 'connect', stuck: 'connect', noip: 'program', classic: 'load', normal: 'program', program: 'load', restarting: 'program' }[st.mode];
  const order = ['connect', 'program', 'load', 'edit'];
  document.querySelectorAll('#steps li').forEach((li) => {
    const i = order.indexOf(li.dataset.step);
    li.className = i < order.indexOf(current) ? 'done' : li.dataset.step === current ? 'current' : '';
  });
  $('btn-load-650').hidden = st.mode !== 'classic' || !!classic;
  $('btn-restore-650').hidden = st.mode !== 'classic' && st.mode !== 'program';
  if (st.mode !== 'program' && model) {
    model = null;
    render();
  }
  if (st.mode !== 'classic' && classic) {
    classic = null;
    renderClassic();
  }
}

// --- הכנה חד-פעמית של Touch (touch_prepare.py) ---
let prep = { stage: 'idle' };
let prepInfo = null;
let prepTimer = null;
let prepForce = false; // השלט אופס: מראים את האשף גם כשהתוכנה זוכרת שהוא כבר הוכן

async function updatePrep(st) {
  const active = !['idle', 'done'].includes(prep.stage) || prep.shownDone;
  const needs = st.mode === 'normal' && (st.prepared === false || prepForce);
  $('reprep').hidden = !(st.mode === 'normal' && st.prepared && !prepForce && !st.touchUnsupported);
  if (!active && !needs) { $('prep').hidden = true; prepInfo = null; return; }
  if (needs && !prepInfo && prep.stage === 'idle') {
    try { prepInfo = await call('/api/touch/info'); } catch { return; }
  }
  // אחרי האתחול: כשהשלט עולה במצב תכנות, השרת מסיים (בדיקה, גיבוי, חזרה למצב רגיל)
  if (prep.stage === 'rebooting' && st.mode === 'program') {
    // פעם אחת: עד שהתשובה חוזרת, בדיקת הסטטוס הבאה (כל 3 שניות) כבר לא תבקש שוב
    prep = { ...prep, stage: 'finishing', step: 'verify' };
    try { await call('/api/touch/prepare-finish', {}); } catch { /* כבר רץ בשרת — הסקירה תראה */ }
    pollPrep();
  }
  renderPrep(st);
}

function pollPrep() {
  clearInterval(prepTimer);
  prepTimer = setInterval(async () => {
    try { prep = await call('/api/touch/prepare-status'); } catch { return; }
    if (prep.stage === 'done') prep.shownDone = true;
    renderPrep(lastStatus || {});
    if (['done', 'error', 'rebooting', 'idle'].includes(prep.stage)) clearInterval(prepTimer);
  }, 1000);
}

function renderPrep(st) {
  const box = $('prep');
  box.hidden = false;
  if (prep.stage === 'uploading') {
    const pct = prep.total ? Math.floor((prep.sent / prep.total) * 100) : 0;
    box.innerHTML = `<h2>${L('מכין את השלט…', 'Preparing the remote…')}</h2>
      <p>${L('מעלה לשלט. אל תנתק את הכבל.', 'Uploading to the remote. Do not unplug the cable.')}</p>
      <div class="progress"><div style="width:${pct}%"></div></div><p class="muted small">${pct}%</p>`;
    return;
  }
  if (prep.stage === 'rebooting') {
    box.innerHTML = `<h2>${L('השלט מאתחל…', 'The remote is restarting…')}</h2>
      <p>${L('זה לוקח כדקה. כשהשלט יעלה במצב תכנות, התוכנה תבדוק שההכנה הצליחה ותגבה את השלט.', 'This takes about a minute. When it comes up in programming mode, the program checks the preparation and backs the remote up.')}</p>
      ${st.mode === 'noip' ? `<p class="muted">${L('השלט עלה, אבל לחיבור הרשת שלו אין כתובת — ראה את ההודעה למעלה.', 'The remote is up, but its network connection has no address — see the note above.')}</p>` : ''}
      ${st.platform === 'win32' ? `<p class="muted">${L('אם זו הפעם הראשונה שמחברים Touch במצב תכנות למחשב הזה: לחיצה כפולה על "התקנת דרייבר Touch.cmd" בתיקיית התוכנה, ואישור ההרשאה.',
        'If this is the first time a Touch in programming mode meets this computer: double-click "Install Touch driver.cmd" in the program\'s folder, and allow it.')}</p>` : ''}
      <div class="progress indeterminate"><div></div></div>`;
    return;
  }
  if (prep.stage === 'finishing') {
    const step = { verify: L('בודק את ההכנה…', 'Checking the preparation…'), backup: L('מגבה את כל השלט (כמה דקות)…', 'Backing up the whole remote (a few minutes)…'),
      normal: L('מחזיר את השלט למצב רגיל…', 'Returning the remote to normal mode…') }[prep.step] || '';
    box.innerHTML = `<h2>${L('כמעט סיימנו', 'Almost done')}</h2><p>${step}</p>
      ${prep.detail ? `<p class="muted small" dir="ltr">${esc(prep.detail)}</p>` : ''}<div class="progress indeterminate"><div></div></div>`;
    return;
  }
  if (prep.stage === 'done') {
    box.innerHTML = `<h2>${L('השלט מוכן ✓', 'The remote is ready ✓')}</h2>
      <p>${L('השלט חוזר עכשיו למצב רגיל. מעכשיו "כניסה למצב תכנות" עובדת בכל פעם שתרצה לערוך אותו.', 'The remote is returning to normal mode. From now on, "Enter programming mode" works whenever you want to edit it.')}</p>
      ${prep.backup ? `<p class="muted small">${L('גיבוי מלא של השלט נשמר ב:', 'A full backup of the remote was kept in:')} <span dir="ltr">${esc(prep.backup)}</span></p>` : ''}
      <button class="btn" id="prep-ok">${L('סגור', 'Close')}</button>`;
    $('prep-ok').addEventListener('click', () => { prep = { stage: 'idle' }; prepForce = false; $('prep').hidden = true; });
    return;
  }
  const info = prepInfo || {};
  const retry = prep.stage === 'error' && st.mode === 'program'
    ? `<p><button class="btn" id="prep-retry">${L('נסה לסיים שוב (בדיקה וגיבוי)', 'Try finishing again (check and backup)')}</button></p>` : '';
  const error = prep.stage === 'error' ? `<div class="notice">${L('ההכנה נעצרה:', 'The preparation stopped:')} ${esc(prep.error || '')}${retry}</div>` : '';
  box.innerHTML = `${error}<h2>${L('הכנה חד-פעמית של ה-Touch', 'One-time preparation of the Touch')}</h2>
    <p>${L('כדי שהתוכנה תוכל לתכנת את ה-Touch, צריך להתקין עליו פעם אחת שרת SSH קטן. הוא פועל רק במצב תכנות, והמסכים של Logitech נשארים כמו שהם.',
      'For the program to edit the Touch, a small SSH server has to be installed on it once. It runs only in programming mode, and Logitech\'s screens stay as they are.')}</p>
    <ul class="prep-list">
      <li>${L('זה לא רשמי ומשנה את השלט. אפשר לבטל באיפוס יצרן (Menu + Off כ-20 שניות) — אבל איפוס מוחק גם את ההגדרות שבשלט.',
        'This is unofficial and changes the remote. It can be undone by a factory reset (Menu + Off for about 20 seconds) — which also erases the remote\'s settings.')}</li>
      <li>${L('לוקח כ-3 דקות. אל תנתק את הכבל ואל תכבה את השלט באמצע.', 'Takes about 3 minutes. Do not unplug the cable or switch the remote off midway.')}</li>
      <li>${L('בסוף התוכנה שומרת במחשב גיבוי מלא של השלט.', 'At the end the program keeps a full backup of the remote on this computer.')}</li>
    </ul>
    <p class="muted small" dir="auto">${L('שלט:', 'Remote:')} <span dir="ltr">${esc(info.serial || '?')}</span> · ${L('קושחה:', 'firmware:')} <span dir="ltr">${esc(info.firmware || '?')}</span></p>
    ${info.firmware && !info.testedFirmware ? `<div class="notice">${L('ההכנה נבדקה רק על קושחה 4.15.330. בקושחה אחרת היא עלולה לא לעבוד.', 'The preparation was tested only on firmware 4.15.330. It may not work on other firmware.')}</div>` : ''}
    <label class="check"><input type="checkbox" id="prep-agree"> ${L('הבנתי, ואני רוצה להכין את השלט', 'I understand, and I want to prepare the remote')}</label>
    <div class="prep-actions"><button class="btn primary" id="prep-go" disabled>${L('הכן את השלט', 'Prepare the remote')}</button>
      <button class="link-btn" id="prep-already">${L('השלט הזה כבר הוכן', 'This remote is already prepared')}</button></div>`;
  if ($('prep-retry')) $('prep-retry').addEventListener('click', async () => {
    try { await call('/api/touch/prepare-finish', {}); } catch (e) { return toast(e.message, true); }
    prep = { stage: 'finishing', step: 'verify' };
    renderPrep(st);
    pollPrep();
  });
  $('prep-agree').addEventListener('change', (e) => { $('prep-go').disabled = !e.target.checked; });
  $('prep-go').addEventListener('click', async () => {
    try {
      await call('/api/touch/prepare', { serial: info.serial });
      prep = { stage: 'uploading', sent: 0, total: 0 };
      renderPrep(st);
      pollPrep();
    } catch (e) { toast(e.message, true); }
  });
  $('prep-already').addEventListener('click', async () => {
    if (!confirm(L('לסמן שהשלט הזה כבר הוכן? אם הוא לא הוכן, "כניסה למצב תכנות" תשאיר אותו בלי חיבור.',
      'Mark this remote as already prepared? If it was not, "Enter programming mode" will leave it without a connection.'))) return;
    try { await call('/api/touch/already-prepared', { serial: info.serial }); } catch (e) { return toast(e.message, true); }
    prepInfo = null;
    $('prep').hidden = true;
    refreshStatus();
  });
}

$('reprep').addEventListener('click', () => {
  prepForce = true;
  prepInfo = null;
  if (lastStatus) updatePrep(lastStatus);
});

// --- Harmony 650 (harmony-explorations, h650.py) ---
let classic = null;
let classicSel = null; // {kind: 'device'|'activity', i}

function renderClassic() {
  const on = !!classic;
  $('intro').hidden = on || !!model;
  $('sidebar').hidden = !on && !model;
  $('panel').hidden = !on && !model;
  if (!on) {
    if (!model) $('changes-bar').hidden = true;
    return;
  }
  $('changes-bar').hidden = true;
  classicSel ||= { kind: 'device', i: 0 };
  const item = (kind, i, icon, name, meta) => pickItem(`${kind}:${i}`, classicSel.kind === kind && classicSel.i === i,
    `data-kind="${kind}" data-i="${i}"`, icon, name, meta);
  $('sidebar').innerHTML = pickTools()
    + `<div class="side-group"><h3><span>${L('פעילויות', 'Activities')} · ${classic.activities.length}</span>${groupAction('activity', classic.activities.length, '<button class="side-add" id="btn-classic-act">' + L('+ הוסף פעילות', '+ Add activity') + '</button>')}</h3>
      ${classic.activities.map((a, i) => item('activity', i, '▶', a.name, plural(a.devices.length, 'מכשירים', 'device', 'devices'))).join('')}</div>
    <div class="side-group"><h3><span>${L('מכשירים', 'Devices')} · ${classic.devices.length}</span>${groupAction('device', classic.devices.length, '<button class="side-add" id="btn-cat-add">' + L('+ הוסף מכשיר', '+ Add device') + '</button>')}</h3>
      ${classic.devices.map((d, i) => item('device', i, '🔌', d.name, d.codes ? plural(d.codes, 'פקודות', 'command', 'commands') : L('ללא קודי IR', 'No IR codes'))).join('')}</div>
    <p class="muted small" style="padding:0 10px">Harmony 650 · ${L('נבנה', 'built')} ${esc((classic.builtAt || '').slice(0, 10))}</p>` + pickBar();
  wirePicking(renderClassic, removeClassicPicked);
  $('sidebar').querySelectorAll('.side-item').forEach((b) => b.addEventListener('click', () => {
    if (pick) return;
    classicSel = { kind: b.dataset.kind, i: Number(b.dataset.i) };
    renderClassic();
    window.scrollTo(0, 0);
  }));
  if ($('btn-cat-add')) $('btn-cat-add').addEventListener('click', () => openCatalogue('classic'));
  if ($('btn-classic-act')) $('btn-classic-act').addEventListener('click', () => openActivityDialog('classic'));

  // סרגל השינויים משותף לשני סוגי השלטים; כאן הוא של ה-650
  $('changes-bar').hidden = !classic.changes && !classic.undo;
  $('btn-undo').hidden = !classic.undo;
  $('btn-discard').hidden = $('btn-save').hidden = !classic.changes;
  $('changes-count').textContent = classic.changes;
  $('changes').innerHTML = (classic.added || []).map((a) => `<li>${esc(a)}</li>`).join('')
    + (classic.changes > (classic.added || []).length ? `<li>${L('כפתורים שהשתנו מסומנים בצהוב', 'Changed buttons are marked in yellow')}</li>` : '');

  let html = (classic.identifiedPending || []).filter((d) => !learnedDismissed.has(d.name)).map((d) => `
    <div class="notice learned-notice"><span>${L(`זיהית את <b dir="ltr">${esc(d.name)}</b> ועוד לא הוספת אותו ל-650.`, `You identified <b dir="ltr">${esc(d.name)}</b> and have not added it to the 650 yet.`)}</span>
    <span class="learned-actions"><button class="btn primary" data-add-ident="${esc(d.catalogue)}" data-name="${esc(d.name)}">${L('הוסף עכשיו', 'Add it now')}</button>
    <button class="btn ghost" data-dismiss-learned="${esc(d.name)}">${L('לא עכשיו', 'Not now')}</button></span></div>`).join('');
  html += `<div class="notice">${L('אפשר לשנות מה <b>כפתור פיזי</b> שולח, בפעילות או במכשיר. כפתורים שבמסך מוצגים בלבד, כי השם שמצויר עליהם לא משתנה.',
    'You can change what a <b>physical button</b> sends, in an activity or a device. On-screen buttons are shown only, since the label drawn on them cannot change.')}</div>`;
  const keypadCard = (title, rows) => rows.length ? `<section class="card"><div class="card-head"><h3>${title}</h3><span class="count">${rows.length}</span></div>
    <div class="btn-grid two"><div class="gh">${L('כפתור', 'Button')}</div><div class="gh">${L('שולח', 'Sends')}</div>
    ${rows.map((k) => { const cls = k.changed ? ' row-changed' : ''; return `<div class="bname${cls}">${esc(k.key)}</div>
      <div class="${cls}">${k.sel ? `<select data-list="${k.list}" data-entry="${k.entry}">${classicOptions(k.sel)}</select>` : esc(k.command)}</div>`; }).join('')}
    </div></section>` : '';
  if (classicSel.kind === 'activity') {
    const a = classic.activities[classicSel.i];
    html += `<div class="panel-head"><div><h2>${esc(a.name)}</h2>
      <div class="chips">${a.devices.map((n) => `<span class="chip">${esc(n)}</span>`).join('') || `<span class="chip">${L('אין מכשירים', 'No devices')}</span>`}</div></div>
      <div class="rename"><button id="btn-classic-remove" class="btn ghost danger">${L('הסר פעילות', 'Remove activity')}</button></div></div>`;
    html += keypadCard(L('כפתורים פיזיים בפעילות', 'Physical buttons in this activity'), a.keypad || []);
  } else {
    const d = classic.devices[classicSel.i];
    html += `<div class="panel-head"><div><h2>${esc(d.name)}</h2>
      <div class="chips"><span class="chip">${plural(d.codes, 'פקודות', 'command', 'commands')}</span>${d.pages ? `<span class="chip">${plural(d.pages, 'עמודים במסך', 'screen page', 'screen pages')}</span>` : ''}</div></div>
      <div class="rename"><button id="btn-classic-remove" class="btn ghost danger">${L('הסר מכשיר', 'Remove device')}</button></div></div>`;
    html += keypadCard(L('כפתורים פיזיים', 'Physical buttons'), d.keypad || []);
    const screen = d.screen || [];
    // מספר העמוד בתוך המסכים של המכשיר (1, 2…), לא המספר הפנימי שלו בקובץ
    const pages = [...new Set(screen.map((k) => k.page))].sort((x, y) => x - y);
    if (screen.length) {
      html += `<section class="card"><div class="card-head"><h3>${L('כפתורים במסך', 'On-screen buttons')}</h3><span class="count">${screen.length}</span></div>
        <div class="btn-grid two"><div class="gh">${L('כפתור', 'Button')}</div><div class="gh">${L('שולח', 'Sends')}</div>
        ${screen.map((k) => `<div class="bname">${esc(k.label || '—')}${pages.length > 1 ? `<span class="sub">${L('עמוד', 'Page')} ${pages.indexOf(k.page) + 1}</span>` : ''}</div><div>${esc(k.command)}</div>`).join('')}</div></section>`;
    }
    if (!d.keypad && !d.screen) html += `<section class="card"><div class="empty">${L('למכשיר הזה אין מפת כפתורים משלו.', 'This device has no button map of its own.')}</div></section>`;
  }
  $('panel').innerHTML = html;
  $('panel').querySelectorAll('[data-add-ident]').forEach((b) => b.addEventListener('click', () => {
    const [slug, file] = b.dataset.addIdent.split('/');
    run(L('מוסיף את המכשיר (מוריד את הקודים מהקטלוג)…', 'Adding the device (downloading its codes from the catalogue)…'),
      () => classicAddCatalogue(slug, file, b.dataset.name));
  }));
  $('panel').querySelectorAll('[data-dismiss-learned]').forEach((b) => b.addEventListener('click', () => {
    learnedDismissed.add(b.dataset.dismissLearned);
    renderClassic();
  }));
  $('panel').querySelectorAll('select[data-list]').forEach((s) => s.addEventListener('change', () => run(L('מעדכן…', 'Updating…'), async () => {
    const [group, code] = s.value.split(':').map(Number);
    await call('/api/classic/edit', { list: Number(s.dataset.list), entry: Number(s.dataset.entry), group, code });
    classic = await call('/api/classic/model');
    renderClassic();
  })));
  const remove = $('btn-classic-remove');
  if (remove) remove.addEventListener('click', () => {
    const onlyHere = L(`\n\nזה קורה רק בתוכנה עד שלוחצים ${SAVE()}.`, `\n\nThis happens only here until you click ${SAVE()}.`);
    if (classicSel.kind === 'activity') {
      const a = classic.activities[classicSel.i];
      if (!confirm(L(`להסיר את הפעילות "${a.name}"?\n\nהכפתור שהפעיל אותה יפתח במקומה את מסך "הוסף פעילות", כמו כפתור פעילות ריק אצל Logitech.`,
        `Remove the activity "${a.name}"?\n\nThe button that started it will open the "add an Activity" screen instead, as an empty activity button does on Logitech's.`) + onlyHere)) return;
      run(L('מסיר את הפעילות…', 'Removing the activity…'), async () => {
        await call('/api/classic/remove', { kind: 'activity', activity: a.index });
        classic = await call('/api/classic/model');
        classicSel = { kind: 'activity', i: 0 };
        if (!classic.activities.length) classicSel = { kind: 'device', i: 0 };
        renderClassic();
        toast(L(`הפעילות "${a.name}" הוסרה. כדי שזה יגיע לשלט — ${SAVE()}.`, `The activity "${a.name}" was removed. To put this on the remote, ${SAVE()}.`));
      });
      return;
    }
    const d = classic.devices[classicSel.i];
    if (d.usedBy && d.usedBy.length) {
      alert(L(`"${d.name}" נמצא בפעילויות: ${d.usedBy.join(', ')}.\n\nקודם צריך להסיר אותן (גם Logitech מוחקים פעילות שמשתמשת במכשיר שנמחק).`,
        `"${d.name}" is in these activities: ${d.usedBy.join(', ')}.\n\nRemove them first (Logitech too deletes an activity that uses a deleted device).`));
      return;
    }
    if (!confirm(L(`להסיר את "${d.name}" מהשלט?\n\nהוא ייעלם מרשימת המכשירים ויתפנה מקום למכשיר חדש.`,
      `Remove "${d.name}" from the remote?\n\nIt leaves the device list and makes room for a new device.`) + onlyHere)) return;
    run(L('מסיר את המכשיר… (עד דקה)', 'Removing the device… (up to a minute)'), async () => {
      await call('/api/classic/remove', { kind: 'device', group: d.group, mode: d.mode });
      classic = await call('/api/classic/model');
      classicSel = { kind: 'device', i: 0 };
      renderClassic();
      toast(L(`"${d.name}" הוסר. כדי שזה יגיע לשלט — ${SAVE()}.`, `"${d.name}" was removed. To put this on the remote, ${SAVE()}.`));
    });
  });
}

// --- הוספת מכשיר מקטלוג Logitech (650 ו-Touch): יצרן ← דגם ← שם ---
let catMakers = null;
let catModels = [];
let catPick = null; // {slug, maker, file, model}
let catTarget = 'classic'; // 'classic' = 650, 'touch' = Touch

async function openCatalogue(target) {
  catTarget = target === 'touch' ? 'touch' : 'classic';
  $('cat-label-hint').textContent = catTarget === 'touch'
    ? L('שם המכשיר בשלט (באנגלית — ל-Touch אין גופן עברי. למשל "LG TV")', 'The device\'s name on the remote (for example "LG TV")')
    : L('שם המכשיר בשלט (באנגלית, קצר — למשל "LG TV")', 'The device\'s name on the remote (English, short — for example "LG TV")');
  $('cat-label').maxLength = catTarget === 'touch' ? 30 : 16;
  if (!catMakers) {
    await run(L('טוען את רשימת היצרנים…', 'Loading the manufacturers…'), async () => { catMakers = await call('/api/catalogue/manufacturers'); });
    if (!catMakers) return;
  }
  catPick = null;
  catStep('maker');
  $('cat-dialog').showModal();
  $('cat-search').focus();
}

function catStep(step) {
  $('cat-search').value = '';
  $('cat-search').hidden = step === 'name';
  $('cat-list').hidden = step === 'name';
  $('cat-final').hidden = step !== 'name';
  $('cat-sub').textContent = {
    maker: L(`${catMakers.length.toLocaleString()} יצרנים בקטלוג של Logitech. בחר יצרן.`, `${catMakers.length.toLocaleString()} manufacturers in Logitech's catalogue. Choose one.`),
    model: L(`${catPick && catPick.maker}: ${catModels.length.toLocaleString()} דגמים. בחר דגם.`, `${catPick && catPick.maker}: ${catModels.length.toLocaleString()} models. Choose one.`),
    name: `${catPick && catPick.maker} ${catPick && catPick.model}`,
  }[step];
  catStep.current = step;
  renderCatList();
}

function renderCatList() {
  const q = $('cat-search').value.trim().toLowerCase();
  const rows = catStep.current === 'maker'
    ? catMakers.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 200)
        .map((m) => `<button class="cat-row" data-slug="${esc(m.slug)}" data-name="${esc(m.name)}">${esc(m.name)}<span>${plural(m.count, 'דגמים', 'model', 'models')}</span></button>`)
    : catModels.filter((m) => m.model.toLowerCase().includes(q)).slice(0, 200)
        .map((m) => `<button class="cat-row" data-file="${esc(m.file)}" data-model="${esc(m.model)}">${esc(m.model)}</button>`);
  $('cat-list').innerHTML = rows.join('') || `<p class="muted">${L('לא נמצא. נסה חיפוש אחר.', 'Nothing found. Try another search.')}</p>`;
  $('cat-list').querySelectorAll('.cat-row').forEach((b) => b.addEventListener('click', async () => {
    if (catStep.current === 'maker') {
      catPick = { slug: b.dataset.slug, maker: b.dataset.name };
      await run(L('טוען דגמים…', 'Loading models…'), async () => { catModels = await call('/api/catalogue/models', { slug: catPick.slug }); });
      catStep('model');
    } else {
      catPick.file = b.dataset.file;
      catPick.model = b.dataset.model;
      $('cat-label').value = catPick.maker.replace(/[^\x20-\x7e]/g, '').slice(0, 10).trim();
      catStep('name');
      $('cat-label').focus();
    }
  }));
}

$('cat-search').addEventListener('input', renderCatList);
$('cat-close').addEventListener('click', () => $('cat-dialog').close());
$('cat-back').addEventListener('click', () => catStep('model'));
$('cat-add').addEventListener('click', () => {
  const label = $('cat-label').value.trim();
  $('cat-dialog').close();
  const adding = L('מוסיף את המכשיר (מוריד את הקודים מהקטלוג)…', 'Adding the device (downloading its codes from the catalogue)…');
  if (catTarget === 'touch') {
    run(adding, async () => {
      const r = await call('/api/edit', { op: 'add_catalogue', slug: catPick.slug, file: catPick.file, label });
      selected = { kind: 'device', id: r.id };
      await reload();
      toast(L(`המכשיר נוסף עם ${r.commands} פקודות. כדי שיגיע לשלט — ${SAVE()}.`, `The device was added with ${r.commands} commands. To put it on the remote, ${SAVE()}.`));
    });
    return;
  }
  run(adding, () => classicAddCatalogue(catPick.slug, catPick.file, label));
});

function classicOptions(sel) {
  const byDevice = {};
  for (const c of classic.commands) (byDevice[c.device] ||= []).push(c);
  return Object.entries(byDevice).map(([dev, list]) => `<optgroup label="${esc(dev)}">${list.map((c) => {
    const v = `${c.group}:${c.code}`;
    return `<option value="${v}"${v === sel ? ' selected' : ''}>${esc(c.name)}  ·  ${esc(dev)}</option>`;
  }).join('')}</optgroup>`).join('');
}

async function classicSave() {
  const minutes = (classic.added || []).length ? '10' : '3';
  if (!confirm(L(`לכתוב ${classic.changes} שינויים ל-650?\n\nזה לוקח עד כ-${minutes} דקות. אל תנתק את השלט בזמן הכתיבה.\nלפני הכתיבה נשמר גיבוי במחשב.`,
    `Write ${classic.changes} changes to the 650?\n\nThis takes up to about ${minutes} minutes. Do not unplug the remote while it writes.\nA backup is kept on this computer first.`))) return;
  await run(L(`כותב ל-650 (עד כ-${minutes} דקות, אל תנתק)…`, `Writing to the 650 (up to about ${minutes} minutes, do not unplug)…`), async () => {
    const r = await call('/api/classic/save', {});
    if (!String(r.result).startsWith('written')) {
      classic = await call('/api/classic/model');
      renderClassic();
      return toast(r.result);
    }
    classic = null;
    renderClassic();
    $('btn-load-650').hidden = false;
    alert(L(`השינויים נכתבו ל-650 ואומתו.\n\nעכשיו: נתק את הכבל, הוצא את הסוללות והחזר אותן — רק אז השלט יטען את השינויים.\n\nגיבוי: ${r.backup || ''}`,
      `The changes were written to the 650 and verified.\n\nNow unplug the cable, take the batteries out and put them back — only then does the remote load the changes.\n\nBackup: ${r.backup || ''}`));
  });
}

$('btn-load-650').addEventListener('click', () => run(L('קורא הגדרות מה-650 (כדקה)…', 'Reading the 650\'s settings (about a minute)…'), async () => {
  await call('/api/classic/load', {});
  classic = await call('/api/classic/model');
  classicSel = null;
  $('btn-load-650').hidden = true;
  renderClassic();
  toast(L('ההגדרות נקראו מה-650, וגיבוי שלהן נשמר במחשב.', 'The 650\'s settings were read, and a backup of them was kept on this computer.'));
}));

// --- עריכה (Touch) ---
async function reload() {
  model = await call('/api/model');
  render();
}

const deviceById = (id) => model.devices.find((x) => x.id === id);
const deviceName = (id) => (deviceById(id) || { name: L(`מכשיר ${id}`, `Device ${id}`) }).name;
const deviceIcon = (d) => DEVICE_ICONS[d && d.type] || '🔌';

function render() {
  const loaded = !!model;
  $('intro').hidden = loaded;
  $('sidebar').hidden = !loaded;
  $('panel').hidden = !loaded;
  $('changes-bar').hidden = !loaded || (model.changes.length === 0 && !model.undo);
  if (loaded) { $('btn-undo').hidden = !model.undo; $('btn-discard').hidden = $('btn-save').hidden = !model.changes.length; }
  if (!loaded) return;
  $('changes-count').textContent = model.changes.length;
  $('changes').innerHTML = model.changes.map((c) => `<li>${esc(c)}</li>`).join('');
  if (!selected) {
    selected = model.activities.length
      ? { kind: 'activity', id: model.activities[0].id }
      : model.devices.length ? { kind: 'device', id: model.devices[0].id } : null;
  }
  renderSidebar();
  renderPanel();
}

function renderSidebar() {
  const item = (kind, id, icon, name, meta) => pickItem(`${kind}:${id}`, selected && selected.kind === kind && selected.id === id,
    `data-kind="${kind}" data-id="${id}"`, icon, name, meta);
  $('sidebar').innerHTML = pickTools()
    + `<div class="side-group"><h3><span>${L('פעילויות', 'Activities')} · ${model.activities.length}</span>${groupAction('activity', model.activities.length, '<button class="side-add" id="btn-add-activity">' + L('+ הוסף פעילות', '+ Add activity') + '</button>')}</h3>
      ${model.activities.map((a) => item('activity', a.id, '▶', a.name, plural(a.devices.length, 'מכשירים', 'device', 'devices'))).join('')}
    </div>
    <div class="side-group"><h3><span>${L('מכשירים', 'Devices')} · ${model.devices.length}</span>${groupAction('device', model.devices.length, '<button class="side-add" id="btn-add-device">' + L('+ הוסף מכשיר', '+ Add device') + '</button>')}</h3>
      ${model.devices.map((d) => item('device', d.id, deviceIcon(d), d.name, plural(d.commands.length, 'פקודות', 'command', 'commands'))).join('')}
    </div>` + pickBar();
  wirePicking(renderSidebar, removeTouchPicked);
  $('sidebar').querySelectorAll('.side-item').forEach((b) =>
    b.addEventListener('click', () => {
      if (pick) return;
      selected = { kind: b.dataset.kind, id: Number(b.dataset.id) };
      render();
      window.scrollTo(0, 0);
    }));
  if ($('btn-add-device')) $('btn-add-device').addEventListener('click', openLibrary);
  if ($('btn-add-activity')) $('btn-add-activity').addEventListener('click', () => openActivityDialog('touch'));
}

// --- בחירה של כמה פעילויות ומכשירים (שני סוגי השלטים) ---
// pick = null כשלא בוחרים; אחרת Set של "סוג:מזהה" (ב-650 המזהה הוא המקום ברשימה, ב-Touch ה-id).
let pick = null;

function pickItem(key, active, data, icon, name, meta) {
  const on = pick && pick.has(key);
  return `<button class="side-item${!pick && active ? ' active' : ''}${pick ? ' picking' : ''}${on ? ' picked' : ''}" ${data} data-key="${key}"
      ${pick ? `role="checkbox" aria-checked="${on ? 'true' : 'false'}"` : ''}>
      ${pick ? `<span class="pick-box" aria-hidden="true">${on ? '✓' : ''}</span>` : ''}
      <span class="ico">${icon}</span><span>${esc(name)}<span class="meta">${esc(meta)}</span></span>
    </button>`;
}

function pickTools() {
  return `<div class="side-tools"><button class="side-add" id="btn-pick">${pick ? L('סיום בחירה', 'Done selecting') : L('☐ בחירה של כמה', '☐ Select several')}</button></div>`;
}

// בזמן בחירה, במקום "+ הוסף" בכותרת הקבוצה: "בחר הכל" / "נקה"
function groupAction(kind, count, add) {
  if (!pick) return add;
  if (!count) return '';
  return `<button class="side-add" data-pick-all="${kind}">${L('בחר הכל', 'Select all')}</button>`;
}

function pickBar() {
  if (!pick) return '';
  const n = pick.size;
  return `<div class="pick-bar"><span>${n ? plural(n, 'נבחרו', 'selected', 'selected') : L('סמן פעילויות ומכשירים', 'Tick activities and devices')}</span>
    <button class="btn ghost danger" id="btn-pick-remove"${n ? '' : ' disabled'}>${L('הסר', 'Remove')}</button></div>`;
}

function wirePicking(rerender, removePicked) {
  $('btn-pick').addEventListener('click', () => { pick = pick ? null : new Set(); rerender(); });
  if (!pick) return;
  $('sidebar').querySelectorAll('.side-item').forEach((b) => b.addEventListener('click', () => {
    const key = b.dataset.key;
    if (pick.has(key)) pick.delete(key); else pick.add(key);
    rerender();
  }));
  $('sidebar').querySelectorAll('[data-pick-all]').forEach((b) => {
    const keys = [...$('sidebar').querySelectorAll(`.side-item[data-kind="${b.dataset.pickAll}"]`)].map((x) => x.dataset.key);
    const every = keys.every((k) => pick.has(k));
    b.textContent = every ? L('נקה', 'Clear') : L('בחר הכל', 'Select all');
    b.addEventListener('click', () => { keys.forEach((k) => (every ? pick.delete(k) : pick.add(k))); rerender(); });
  });
  $('btn-pick-remove').addEventListener('click', removePicked);
}

const pickedOf = (kind) => [...pick].filter((k) => k.startsWith(kind + ':')).map((k) => k.slice(kind.length + 1));
const ONLY_HERE = () => L(`\n\nזה קורה רק בתוכנה עד שלוחצים ${SAVE()}.`, `\n\nThis happens only here until you click ${SAVE()}.`);

function removeClassicPicked() {
  const acts = pickedOf('activity').map((i) => classic.activities[Number(i)]);
  const devs = pickedOf('device').map((i) => classic.devices[Number(i)]);
  const going = new Set(acts.map((a) => a.name));
  const blocked = devs.filter((d) => (d.usedBy || []).some((n) => !going.has(n)));
  if (blocked.length) {
    alert(blocked.map((d) => L(`"${d.name}" נמצא בפעילויות: ${d.usedBy.filter((n) => !going.has(n)).join(', ')}`,
      `"${d.name}" is in these activities: ${d.usedBy.filter((n) => !going.has(n)).join(', ')}`)).join('\n')
      + L('\n\nסמן גם אותן, או הסר קודם את המכשיר מהבחירה.', '\n\nTick those too, or untick the device.'));
    return;
  }
  if (acts.length && acts.length === classic.activities.length) {
    alert(L('חייבת להישאר לפחות פעילות אחת ב-650 (פעילות חדשה לוקחת ממנה את הגופן של מסך הפתיחה). הורד את הסימון מאחת הפעילויות.',
      'At least one activity has to stay on the 650 (a new activity takes its start screen\'s font from it). Untick one of the activities.'));
    return;
  }
  const names = [...acts.map((a) => a.name), ...devs.map((d) => d.name)];
  if (!confirm(L(`להסיר ${names.length === 1 ? '' : names.length + ' פריטים '}מהשלט?\n\n• ${names.join('\n• ')}`,
    `Remove ${names.length === 1 ? 'this' : names.length + ' items'} from the remote?\n\n• ${names.join('\n• ')}`) + ONLY_HERE())) return;
  run(L(`מסיר ${names.length} פריטים… (עד דקה לכל אחד)`, `Removing ${names.length} items… (up to a minute each)`), async () => {
    const r = await call('/api/classic/remove-many', {
      items: [...acts.map((a) => ({ kind: 'activity', activity: a.index })),
        ...devs.map((d) => ({ kind: 'device', group: d.group, mode: d.mode, name: d.name }))],
    });
    pick = null;
    classic = await call('/api/classic/model');
    classicSel = classic.activities.length ? { kind: 'activity', i: 0 } : { kind: 'device', i: 0 };
    renderClassic();
    if (!r.ok) {
      alert((r.removed.length ? L(`הוסרו: ${r.removed.join(', ')}.\n\n`, `Removed: ${r.removed.join(', ')}.\n\n`) : '')
        + L(`נעצר ב: ${r.error}`, `Stopped at: ${r.error}`));
      return;
    }
    toast(L(`הוסרו ${r.removed.length}: ${r.removed.join(', ')}. כדי שזה יגיע לשלט — ${SAVE()}.`,
      `Removed ${r.removed.length}: ${r.removed.join(', ')}. To put this on the remote, ${SAVE()}.`));
  });
}

function removeTouchPicked() {
  const acts = pickedOf('activity').map((id) => model.activities.find((a) => a.id === Number(id))).filter(Boolean);
  const devs = pickedOf('device').map((id) => deviceById(Number(id))).filter(Boolean);
  const going = new Set(acts.map((a) => a.id));
  const touched = model.activities.filter((a) => !going.has(a.id) && a.devices.some((id) => devs.some((d) => d.id === id)));
  let msg = L(`להסיר מהשלט?\n\n• ${[...acts.map((a) => a.name), ...devs.map((d) => d.name)].join('\n• ')}`,
    `Remove from the remote?\n\n• ${[...acts.map((a) => a.name), ...devs.map((d) => d.name)].join('\n• ')}`);
  if (touched.length) msg += L(`\n\nהמכשירים ייצאו גם מהפעילויות: ${touched.map((a) => a.name).join(', ')} (פעילות שלא יישאר בה מכשיר תימחק).`,
    `\n\nThe devices also leave these activities: ${touched.map((a) => a.name).join(', ')} (an activity left with no device is removed).`);
  if (!confirm(msg + ONLY_HERE())) return;
  run(L('מסיר…', 'Removing…'), async () => {
    const removed = [];
    for (const a of acts) { await call('/api/edit', { op: 'remove_activity', id: a.id }); removed.push(a.name); }
    for (const d of devs) {
      if (!(await call('/api/model')).devices.some((x) => x.id === d.id)) continue;
      await call('/api/edit', { op: 'remove_device', id: d.id }); removed.push(d.name);
    }
    pick = null;
    selected = null;
    await reload();
    toast(L(`הוסרו ${removed.length}: ${removed.join(', ')}. כדי שזה יגיע לשלט — ${SAVE()}.`,
      `Removed ${removed.length}: ${removed.join(', ')}. To put this on the remote, ${SAVE()}.`));
  });
}

// --- פעילות חדשה (Touch וגם 650) ---
// actDevices: [{id, name, icon, type, inputs: [{value, label}]}] — id הוא Id- ב-Touch ו-group ב-650
let actTarget = 'touch';
let actDevices = [];
let actLetters = null; // ב-650: האותיות שאפשר לצייר בשם, או null

async function openActivityDialog(target) {
  actTarget = target === 'classic' ? 'classic' : 'touch';
  if (actTarget === 'touch') {
    actDevices = model.devices.map((d) => ({ id: d.id, name: d.name, icon: deviceIcon(d), type: d.type || '',
      inputs: d.inputs.map((i) => ({ value: i, label: i })) }));
    $('act-name-hint').textContent = L('שם הפעילות (באנגלית — ל-Touch אין גופן עברי)', 'Activity name');
    $('newact-name').dir = 'ltr';
    $('newact-name').placeholder = L('למשל: Watch TV', 'for example: Watch TV');
    actLetters = null;
  } else {
    let info = null;
    await run(L('קורא את המכשירים והכניסות…', 'Reading the devices and inputs…'), async () => { info = await call('/api/classic/activity-info'); });
    if (!info) return;
    // ב-650 לכניסות אין שמות, רק מספרים — לכן מראים איזו פעילות קיימת כבר משתמשת בכל אחת
    actDevices = info.devices.map((d) => ({ id: d.group, name: d.name, icon: '🔌', type: '',
      inputs: Array.from({ length: d.inputs }, (_, v) => {
        const used = info.activities.filter((a) => a.inputs[d.group] === v).map((a) => a.name);
        return { value: v, label: L(`כניסה ${v + 1}`, `Input ${v + 1}`) + (used.length ? L(` (כמו ב: ${used.join(', ')})`, ` (as in: ${used.join(', ')})`) : '') };
      }) }));
    $('act-name-hint').textContent = L('שם הפעילות (עברית או אנגלית — רק אותיות שכבר מופיעות בשלט, עד 20 תווים)',
      'Activity name (only letters the remote already holds, up to 20 characters)');
    $('newact-name').dir = 'auto';
    $('newact-name').placeholder = L('למשל: סרט', 'for example: TV');
    actLetters = info.letters || null;
  }
  $('newact-name').value = '';
  $('act-letters').hidden = !actLetters;
  checkActivityName();
  $('act-devices').innerHTML = actDevices.map((d) => `
    <div class="act-dev">
      <label><input type="checkbox" data-dev="${d.id}"> ${d.icon} ${esc(d.name)}</label>
      ${d.inputs.length ? `<select data-input="${d.id}" title="${L('הכניסה שהמכשיר עובר אליה', 'The input the device switches to')}">
        <option value="">${L('בלי החלפת כניסה', 'Don\'t change input')}</option>
        ${d.inputs.map((i) => `<option value="${esc(String(i.value))}">${esc(i.label)}</option>`).join('')}</select>` : ''}
    </div>`).join('');
  $('act-devices').querySelectorAll('input[type=checkbox]').forEach((c) => c.addEventListener('change', fillActivityRoles));
  fillActivityRoles();
  $('act-dialog').showModal();
  $('newact-name').focus();
}

function checkActivityName() {
  if (!actLetters) return true;
  const bad = [...new Set([...$('newact-name').value].filter((ch) => !actLetters.includes(ch)))];
  // אנגלית ועברית בנפרד, כל אחת בכיוון משלה — מחרוזת אחת מעורבבת נקראת כגוש
  const latin = [...actLetters].filter((ch) => /[A-Za-z0-9]/.test(ch)).join(' ');
  const hebrew = [...actLetters].filter((ch) => /[א-ת]/.test(ch)).join(' ');
  const allowed = `<span dir="ltr" class="letters">${esc(latin)}</span>${hebrew ? ` · <span dir="rtl" class="letters">${esc(hebrew)}</span>` : ''}`;
  $('act-letters').innerHTML = bad.length
    ? `<b class="danger-text">${L('אין בשלט את:', 'The remote has no:')} ${esc(bad.join(' '))}</b><br>${L('אפשר:', 'You can use:')} ${allowed}`
    : `${L('אותיות שאפשר להשתמש בהן (ורווח):', 'Letters you can use (and space):')} ${allowed}<br>${L('ה-650 מכיל רק אותיות ש-Logitech כבר ציירו בו.', 'A 650 holds only the letters Logitech already drew on it.')}`;
  return bad.length === 0;
}
$('newact-name').addEventListener('input', checkActivityName);

function checkedActivityDevices() {
  return [...$('act-devices').querySelectorAll('input[type=checkbox]:checked')].map((c) => Number(c.dataset.dev));
}

function fillActivityRoles() {
  const ids = checkedActivityDevices();
  const dev = (id) => actDevices.find((d) => d.id === id) || { name: String(id), type: '' };
  const opts = (sel, none, guess) => {
    const keep = sel.value === '' ? undefined : Number(sel.value);
    sel.innerHTML = (none ? `<option value="">${none}</option>` : '') +
      ids.map((id) => `<option value="${id}">${esc(dev(id).name)}</option>`).join('');
    const pick = ids.includes(keep) ? keep : guess;
    if (pick !== undefined) sel.value = String(pick);
  };
  const find = (re) => ids.find((id) => re.test(`${dev(id).type} ${dev(id).name}`));
  const tv = find(/Television|Projector|Monitor|\bTV\b|טלוויזיה|מקרן/i);
  const amp = find(/Amplifier|Receiver|\bAmp\b|רסיבר|מגבר/i);
  opts($('act-display'), L('אין מסך', 'No screen'), tv);
  opts($('act-main'), ids.length ? '' : L('בחר מכשירים', 'Choose devices'), ids.find((id) => id !== tv && id !== amp) ?? tv ?? ids[0]);
  opts($('act-volume'), L('בלי ווליום', 'No volume'), amp ?? tv);
}

$('act-close').addEventListener('click', () => $('act-dialog').close());
$('act-add').addEventListener('click', () => {
  const devices = checkedActivityDevices();
  const num = (id) => ($(id).value === '' ? null : Number($(id).value));
  const inputs = {};
  devices.forEach((id) => {
    const s = $('act-devices').querySelector(`select[data-input="${id}"]`);
    if (s && s.value !== '') inputs[id] = actTarget === 'classic' ? Number(s.value) : s.value;
  });
  const name = $('newact-name').value.trim();
  const roles = { display: num('act-display'), main: num('act-main'), volume: num('act-volume') };
  if (!name) return alert(L('צריך שם לפעילות', 'The activity needs a name'));
  if (!checkActivityName()) return alert(L('יש בשם אותיות שלא קיימות בשלט — ראה את הרשימה מתחת לשם.', 'The name has letters the remote does not hold — see the list under the name.'));
  if (!devices.length) return alert(L('צריך לבחור לפחות מכשיר אחד', 'Choose at least one device'));
  $('act-dialog').close();
  if (actTarget === 'classic') {
    run(L('בונה את הפעילות (מסכים, תפריט וכפתורים)…', 'Building the activity (screens, menu and buttons)…'), async () => {
      await call('/api/classic/add-activity', { label: name, devices, inputs, ...roles });
      classic = await call('/api/classic/model');
      classicSel = { kind: 'activity', i: classic.activities.length - 1 };
      renderClassic();
      toast(L(`הפעילות נוספה. כדי שתגיע לשלט — ${SAVE()}.`, `The activity was added. To put it on the remote, ${SAVE()}.`));
    });
    return;
  }
  run(L('יוצר פעילות…', 'Creating the activity…'), async () => {
    const r = await call('/api/edit', { op: 'add_activity', name, devices, inputs, ...roles });
    selected = { kind: 'activity', id: r.id };
    await reload();
    toast(L(`הפעילות נוצרה. כדי שתגיע לשלט — ${SAVE()}.`, `The activity was created. To put it on the remote, ${SAVE()}.`));
  });
});

// --- הוספת מכשיר מהספרייה (Touch) ---
let libItems = [];

async function openLibrary() {
  await run(L('טוען מכשירים…', 'Loading devices…'), async () => {
    libItems = await call('/api/library');
  });
  $('lib-search').value = '';
  renderLibrary();
  $('lib-dialog').showModal();
  $('lib-search').focus();
}

function renderLibrary() {
  const q = $('lib-search').value.trim().toLowerCase();
  const items = libItems.filter((e) => !q || `${e.name} ${e.type}`.toLowerCase().includes(q));
  if (!libItems.length) {
    $('lib-list').innerHTML = `<p class="muted">${L('כאן יופיעו גם המכשירים של השלטים האחרים שלך, אחרי שתקרא פעם אחת את ההגדרות שלהם.',
      'Devices from your other remotes appear here too, once you have read their settings.')}</p>`;
    return;
  }
  const bySerial = {};
  items.forEach((e) => (bySerial[e.serial] ||= []).push(e));
  $('lib-list').innerHTML = Object.entries(bySerial).map(([serial, list]) => `
    <div class="lib-group"><h4 title="${esc(serial)}">${serial === 'learned' ? L('מכשירים שלמדת', 'Devices you learned') : `${L('משלט', 'From remote')} …${esc(serial.slice(-6))}`}</h4>
      ${list.map((e) => `
        <div class="lib-item">
          <span class="ico">${deviceIcon(e)}</span>
          <div class="info"><b>${esc(e.name)}</b><span>${esc(e.type || '')} · ${plural(e.commandCount, 'פקודות', 'command', 'commands')}</span></div>
          ${e.present ? `<span class="tag">${L('כבר בשלט', 'Already on the remote')}</span>`
            : !e.commandCount ? `<span class="tag" title="${L('המכשיר נשלט דרך ה-Hub (Bluetooth/רשת), לא ב-IR', 'Controlled through the Hub (Bluetooth/network), not IR')}">${L('אין קודי IR', 'No IR codes')}</span>`
            : `<button class="btn primary" data-key="${esc(e.key)}">${L('הוסף', 'Add')}</button>`}
        </div>`).join('')}
    </div>`).join('') || `<p class="muted">${L('לא נמצא מכשיר שמתאים לחיפוש.', 'No device matches the search.')}</p>`;
  $('lib-list').querySelectorAll('button[data-key]').forEach((b) => b.addEventListener('click', () => {
    $('lib-dialog').close();
    run(L('מוסיף מכשיר…', 'Adding the device…'), async () => {
      const r = await call('/api/edit', { op: 'add_device', key: b.dataset.key });
      selected = { kind: 'device', id: r.id };
      await reload();
      toast(L(`המכשיר נוסף. כדי שיגיע לשלט — ${SAVE()}.`, `The device was added. To put it on the remote, ${SAVE()}.`));
    });
  }));
}

$('lib-search').addEventListener('input', renderLibrary);
$('lib-catalogue').addEventListener('click', () => { $('lib-dialog').close(); openCatalogue('touch'); });
$('lib-close').addEventListener('click', () => $('lib-dialog').close());

function commandOptions(current, allowNone) {
  const cur = current && current.deviceId ? `${current.deviceId}|${current.command}` : '';
  let html = allowNone ? `<option value="">${L('— ללא —', '— none —')}</option>` : '';
  if (current && current.other) html += `<option value="" selected>${L('(פעולה מיוחדת)', '(special action)')}</option>`;
  for (const d of model.devices) {
    html += `<optgroup label="${esc(d.name)}">`;
    // שם המכשיר בטקסט עצמו — בתיבה סגורה לא רואים את ה-optgroup, ו-"Back" לבד לא אומר של מי
    for (const c of d.commands) {
      const v = `${d.id}|${c.name}`;
      html += `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(cmdLabel(c.name))}  ·  ${esc(d.name)}</option>`;
    }
    html += `</optgroup>`;
  }
  return html;
}

function buttonsCard(map, kind, title) {
  const rows = map.buttons.map((b, i) => ({ b, i })).filter(({ b }) => b.kind === kind);
  if (!rows.length) return '';
  let html = `<section class="card"><div class="card-head"><h3>${title}</h3><span class="count">${rows.length}</span></div>
    <div class="btn-grid"><div class="gh">${L('כפתור', 'Button')}</div><div class="gh">${L('לחיצה', 'Press')}</div><div class="gh">${L('לחיצה ארוכה', 'Long press')}</div>`;
  for (const { b, i } of rows) {
    const cls = b.changed ? ' row-changed' : '';
    html += `<div class="bname${cls}">${esc(keyLabel(b.label))}</div>
      <div class="${cls}"><select data-button="${i}" data-which="press" title="${L('לחיצה', 'Press')}">${commandOptions(b.press, false)}</select></div>
      <div class="${cls}">${b.long
        ? `<select data-button="${i}" data-which="long" title="${L('לחיצה ארוכה', 'Long press')}">${commandOptions(b.long, true)}</select>`
        : `<button class="link-btn" data-add-long="${i}">${L('+ לחיצה ארוכה', '+ long press')}</button>`}</div>`;
  }
  return html + `</div></section>`;
}

// מכשיר שנלמד נשמר קודם רק במחשב; כאן מציעים להוסיף אותו לשלט שנקרא, בלחיצה אחת
let learnedDismissed = new Set();
function learnedNotice() {
  const names = (model.learnedPending || []).filter((n) => !learnedDismissed.has(n));
  return names.map((n) => `<div class="notice learned-notice"><span>${L(`למדת את <b dir="ltr">${esc(n)}</b> ועוד לא הוספת אותו לשלט הזה.`,
    `You learned <b dir="ltr">${esc(n)}</b> and have not added it to this remote yet.`)}</span>
    <span class="learned-actions"><button class="btn primary" data-add-learned="${esc(n)}">${L('הוסף עכשיו', 'Add it now')}</button>
    <button class="btn ghost" data-dismiss-learned="${esc(n)}">${L('לא עכשיו', 'Not now')}</button></span></div>`).join('');
}
function wireLearnedNotice(p) {
  p.querySelectorAll('[data-add-learned]').forEach((b) => b.addEventListener('click', () => run(L('מוסיף…', 'Adding…'), async () => {
    const r = await call('/api/edit', { op: 'add_device', key: `learned:${b.dataset.addLearned}` });
    selected = { kind: 'device', id: r.id };
    await reload();
    toast(L(`"${b.dataset.addLearned}" נוסף. כדי שיגיע לשלט — ${SAVE()}, ואחר כך "החזר למצב רגיל".`,
      `"${b.dataset.addLearned}" was added. To put it on the remote, ${SAVE()}, then "Back to normal mode".`));
  })));
  p.querySelectorAll('[data-dismiss-learned]').forEach((b) => b.addEventListener('click', () => {
    learnedDismissed.add(b.dataset.dismissLearned);
    renderPanel();
  }));
}

function renderPanel() {
  const p = $('panel');
  if (!selected) {
    p.innerHTML = learnedNotice() + `<section class="card"><div class="empty">${L('אין בשלט מכשירים או פעילויות. התחל ב"+ הוסף מכשיר".', 'The remote has no devices or activities. Start with "+ Add device".')}</div></section>`;
    wireLearnedNotice(p);
    return;
  }
  const map = model.maps.find((m) => m.kind === selected.kind && m.ownerId === selected.id);
  let html = learnedNotice();
  if (selected.kind === 'activity') {
    const a = model.activities.find((x) => x.id === selected.id);
    html += `<div class="panel-head"><div><h2>${esc(a.name)}</h2>
        <div class="chips">${a.devices.map((id) => `<span class="chip">${deviceIcon(deviceById(id))} ${esc(deviceName(id))}</span>`).join('') || `<span class="chip">${L('אין מכשירים', 'No devices')}</span>`}</div></div>
      <div class="rename"><input id="act-name" value="${esc(a.name)}" maxlength="40" aria-label="${L('שם הפעילות', 'Activity name')}"><button id="btn-rename" class="btn ghost">${L('שנה שם', 'Rename')}</button>
        <button id="btn-remove" class="btn ghost danger">${L('הסר פעילות', 'Remove activity')}</button></div></div>`;
  } else {
    const d = deviceById(selected.id);
    html += `<div class="panel-head"><div><h2>${deviceIcon(d)} ${esc(d.name)}</h2>
      <div class="chips">${d.model ? `<span class="chip">${esc(d.model)}</span>` : ''}<span class="chip">${esc(d.type || L('מכשיר', 'Device'))}</span><span class="chip">${plural(d.commands.length, 'פקודות', 'command', 'commands')}</span></div></div>
      <div class="rename"><button id="btn-remove" class="btn ghost danger">${L('הסר מכשיר', 'Remove device')}</button></div></div>`;
  }
  if (map) {
    html += GROUPS().map(([kind, title]) => buttonsCard(map, kind, title)).join('');
  } else {
    html += `<section class="card"><div class="empty">${selected.kind === 'activity'
      ? L('אין מפת כפתורים לפעילות הזו.', 'This activity has no button map.')
      : L('אין מפת כפתורים למכשיר הזה.', 'This device has no button map.')}</div></section>`;
  }
  if (selected.kind === 'device') {
    const d = deviceById(selected.id);
    html += `<section class="card"><div class="card-head"><h3>${L('כל הפקודות של המכשיר', 'All of the device\'s commands')}</h3><span class="count">${d.commands.length}</span></div>
      <div class="cmd-list">${d.commands.map((c) => `<span title="${esc(c.name)}">${esc(cmdLabel(c.name))}</span>`).join('')}</div></section>`;
  }
  p.innerHTML = html;
  wireLearnedNotice(p);

  const remove = $('btn-remove');
  if (remove) remove.addEventListener('click', () => {
    const id = selected.id;
    const onlyHere = L(`\n\nזה קורה רק בתוכנה עד שלוחצים ${SAVE()}.`, `\n\nThis happens only here until you click ${SAVE()}.`);
    if (selected.kind === 'device') {
      const name = deviceName(id);
      const inActs = model.activities.filter((a) => a.devices.includes(id));
      const emptied = inActs.filter((a) => a.devices.length === 1).map((a) => a.name);
      let msg = L(`להסיר את "${name}" מהשלט?`, `Remove "${name}" from the remote?`);
      if (inActs.length) msg += L(`\n\nהוא יוצא מהפעילויות: ${inActs.map((a) => a.name).join(', ')}. כפתורים שהפעילו אותו יישארו בלי פעולה.`,
        `\n\nIt leaves these activities: ${inActs.map((a) => a.name).join(', ')}. Buttons that controlled it will do nothing.`);
      if (emptied.length) msg += L(`\n\nהפעילויות האלה יימחקו, כי לא יישאר בהן אף מכשיר: ${emptied.join(', ')}.`,
        `\n\nThese activities will be removed, since no device would be left in them: ${emptied.join(', ')}.`);
      if (!confirm(msg + onlyHere)) return;
      run(L('מסיר מכשיר…', 'Removing the device…'), async () => {
        const r = await call('/api/edit', { op: 'remove_device', id });
        selected = null;
        await reload();
        const also = r.removedActivities.length ? L(` (וגם הפעילויות: ${r.removedActivities.join(', ')})`, ` (and the activities: ${r.removedActivities.join(', ')})`) : '';
        toast(L(`"${name}" הוסר${also}. כדי שיגיע לשלט — ${SAVE()}.`, `"${name}" was removed${also}. To put this on the remote, ${SAVE()}.`));
      });
    } else {
      const a = model.activities.find((x) => x.id === id);
      if (!confirm(L(`להסיר את הפעילות "${a.name}"?`, `Remove the activity "${a.name}"?`) + onlyHere)) return;
      run(L('מסיר פעילות…', 'Removing the activity…'), async () => {
        await call('/api/edit', { op: 'remove_activity', id });
        selected = null;
        await reload();
        toast(L(`הפעילות "${a.name}" הוסרה. כדי שזה יגיע לשלט — ${SAVE()}.`, `The activity "${a.name}" was removed. To put this on the remote, ${SAVE()}.`));
      });
    }
  });

  const rename = $('btn-rename');
  if (rename) {
    const doRename = () => run(L('שומר שם…', 'Saving the name…'), async () => {
      await call('/api/edit', { op: 'rename_activity', id: selected.id, name: $('act-name').value });
      await reload();
    });
    rename.addEventListener('click', doRename);
    $('act-name').addEventListener('keydown', (e) => e.key === 'Enter' && doRename());
  }
  const onChange = (s) => s.addEventListener('change', () => run(L('מעדכן…', 'Updating…'), async () => {
    const [devId, ...rest] = s.value.split('|');
    await call('/api/edit', {
      op: 'set_button', map: map.index, button: Number(s.dataset.button), which: s.dataset.which,
      deviceId: s.value ? Number(devId) : null, command: s.value ? rest.join('|') : null,
    });
    await reload();
  }));
  p.querySelectorAll('select').forEach(onChange);
  // לחיצה ארוכה שאין לה פעולה: קישור קטן במקום תיבה מלאה של "— ללא —" בכל שורה
  p.querySelectorAll('[data-add-long]').forEach((b) => b.addEventListener('click', () => {
    const cell = b.parentElement;
    cell.innerHTML = `<select data-button="${b.dataset.addLong}" data-which="long" title="${L('לחיצה ארוכה', 'Long press')}">${commandOptions(null, true)}</select>`;
    const sel = cell.querySelector('select');
    onChange(sel);
    sel.focus();
  }));
}

// --- כפתורים עליונים ---
$('btn-program').addEventListener('click', () => run(L('מעביר את השלט למצב תכנות…', 'Switching the remote to programming mode…'), async () => {
  await call('/api/program-mode', {});
  toast(L('השלט מאתחל למצב תכנות. זה לוקח כ-15 שניות.', 'The remote is restarting into programming mode. This takes about 15 seconds.'));
}));
function openRestore(backups, empty = true) {
  $('restore-list').innerHTML = backups.length ? backups.map((b) => `
    <div class="lib-item">
      <span class="ico">🗂️</span>
      <div class="info"><b>${esc(b.when)}</b><span>${b.kind === 'full' ? L('גיבוי מלא', 'Full backup') : L('גיבוי לפני שמירה', 'Backup before a save')}
        · ${plural(b.devices.length, 'מכשירים', 'device', 'devices')} · ${plural(b.activities.length, 'פעילויות', 'activity', 'activities')}</span>
        <span>${esc([...b.devices, ...b.activities].join(', '))}</span></div>
      <button class="btn primary" data-restore="${esc(b.id)}">${L('שחזר', 'Restore')}</button>
    </div>`).join('')
    : `<p class="muted">${L('אין במחשב גיבוי של השלט הזה עם הגדרות. אפשר לסנכרן אותו מחדש בשירות של Logitech, אם הוא עוד פועל, או לחכות לגרסה שתדע לבנות הגדרות מאפס.',
      'There is no backup of this remote with settings on this computer. You can sync it again through Logitech\'s service if that still works, or wait for a version that can build settings from scratch.')}</p>`;
  // "להתחיל מאפס" מוחק הכול — רק לשלט שאופס, לא לשלט עם הגדרות
  if (empty) $('restore-list').insertAdjacentHTML('beforeend', `
    <div class="lib-item">
      <span class="ico">✨</span>
      <div class="info"><b>${L('להתחיל מאפס', 'Start from scratch')}</b>
        <span>${L('הגדרות ריקות — ואז מוסיפים מכשירים מהקטלוג ויוצרים פעילויות.', 'Empty settings — then add devices from the catalogue and create activities.')}</span></div>
      <button class="btn" id="restore-blank">${L('התחל מאפס', 'Start empty')}</button>
    </div>`);
  if (empty) $('restore-blank').addEventListener('click', () => {
    $('restore-dialog').close();
    run(L('מכין הגדרות ריקות בשלט…', 'Setting up empty settings on the remote…'), async () => {
      await call('/api/touch-blank', {});
      selected = null;
      await reload();
      $('btn-load').hidden = true;
      toast(L('השלט מוכן להגדרה מאפס. התחל ב"+ הוסף מכשיר".', 'The remote is ready to set up from scratch. Start with "+ Add device".'));
    });
  });
  $('restore-list').querySelectorAll('[data-restore]').forEach((b) => b.addEventListener('click', () => {
    if (!empty) {
      const unsaved = model && model.changes.length ? L(`\n\nיש ${model.changes.length} שינויים שלא נשמרו — הם יימחקו.`, `\n\nThere are ${model.changes.length} unsaved changes — they will be lost.`) : '';
      if (!confirm(L('להחליף את ההגדרות שבשלט בגיבוי הזה?\n\nמה שיש בשלט עכשיו יישמר קודם כגיבוי, כך שאפשר לחזור אליו.',
        'Replace the remote\'s settings with this backup?\n\nWhat the remote holds now is backed up first, so you can go back to it.') + unsaved)) return;
    }
    $('restore-dialog').close();
    run(L('משחזר את ההגדרות לשלט…', 'Restoring the settings to the remote…'), async () => {
      await call('/api/restore', { id: b.dataset.restore });
      selected = null;
      await reload();
      $('btn-load').hidden = true;
      toast(L('ההגדרות שוחזרו לשלט. כדי שהשלט יטען אותן — "החזר למצב רגיל".', 'The settings were restored to the remote. For the remote to load them, click "Back to normal mode".'));
    });
  }));
  $('restore-dialog').showModal();
}
$('restore-close').addEventListener('click', () => $('restore-dialog').close());

$('btn-load').addEventListener('click', () => run(L('קורא הגדרות מהשלט…', 'Reading the remote\'s settings…'), async () => {
  const r = await call('/api/load', {});
  if (r.empty) return openRestore(r.backups || []);
  selected = null;
  await reload();
  $('btn-load').hidden = true;
  toast(L('ההגדרות נקראו מהשלט.', 'The remote\'s settings were read.'));
}));
$('btn-normal').addEventListener('click', () => run(L('מחזיר את השלט למצב רגיל…', 'Switching the remote back to normal mode…'), async () => {
  await call('/api/normal-mode', {});
  model = null;
  render();
  toast(L('השלט מאתחל למצב רגיל ויטען את ההגדרות.', 'The remote is restarting into normal mode and will load the settings.'));
}));
$('btn-save').addEventListener('click', () => {
  if (classic) return classicSave();
  if (!confirm(L(`לכתוב ${model.changes.length} שינויים לשלט?`, `Write ${model.changes.length} changes to the remote?`))) return;
  run(L('שומר לשלט…', 'Saving to the remote…'), async () => {
    await call('/api/save', {});
    await reload();
    toast(L('נשמר לשלט, וגיבוי נשמר במחשב. כדי שהשלט יטען את השינויים — "החזר למצב רגיל".',
      'Saved to the remote, and a backup was kept on this computer. For the remote to load the changes, click "Back to normal mode".'));
  });
});
// ביטול הפעולה האחרונה: השרת שומר עותק לפני כל שינוי (app.UNDO)
function undoLast() {
  if ($('btn-undo').hidden || $('changes-bar').hidden) return;
  run(L('מבטל את הפעולה האחרונה…', 'Undoing the last action…'), async () => {
    if (classic) {
      await call('/api/undo', { kind: 'classic' });
      classic = await call('/api/classic/model');
      if (classicSel && classicSel.kind === 'activity' && !classic.activities[classicSel.i]) classicSel = { kind: 'device', i: 0 };
      if (classicSel && classicSel.kind === 'device' && !classic.devices[classicSel.i]) classicSel = { kind: 'device', i: 0 };
      renderClassic();
    } else {
      await call('/api/undo', { kind: 'touch' });
      model = await call('/api/model');
      const exists = selected && (selected.kind === 'activity' ? model.activities : model.devices).some((x) => x.id === selected.id);
      if (!exists) selected = null;
      render();
    }
    toast(L('הפעולה האחרונה בוטלה.', 'The last action was undone.'));
  });
}
$('btn-undo').addEventListener('click', undoLast);
document.addEventListener('keydown', (e) => {
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName);
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !typing && !document.querySelector('dialog[open]')) {
    e.preventDefault();
    undoLast();
  }
});
$('btn-discard').addEventListener('click', () => {
  const n = classic ? classic.changes : model.changes.length;
  if (!confirm(L(`לבטל את כל ${n === 1 ? 'השינוי' : n + ' השינויים'} שלא נשמרו?\n\nהשלט עצמו לא משתנה. רק העבודה בתוכנה מאז השמירה האחרונה תימחק, ואי אפשר להחזיר אותה.`,
    `Discard all ${n === 1 ? 'the change' : n + ' changes'} not saved yet?\n\nThe remote itself does not change. Only the work in the program since the last save is lost, and it cannot be brought back.`))) return;
  discardAll();
});
const discardAll = () => run(L('מבטל…', 'Discarding…'), async () => {
  if (classic) {
    await call('/api/classic/edit', { discard: true });
    classic = await call('/api/classic/model');
    return renderClassic();
  }
  await call('/api/edit', { op: 'discard' });
  await reload();
});

// --- שפה ---
$('btn-lang').addEventListener('click', async () => {
  setLang(LANG === 'he' ? 'en' : 'he');
  if (lastStatus) showStatus(lastStatus);
  // שמות השינויים ושמות הכפתורים בשרת הם בשפה שבה נשאלו — שואלים שוב
  if (model) await reload().catch(() => {});
  if (classic) {
    classic = await call('/api/classic/model').catch(() => classic);
    renderClassic();
  }
});

// --- אודות: הרכיבים של צד שלישי והרישיונות שלהם (licenses/THIRD-PARTY.md) ---
function renderMarkdownLite(md) {
  const inline = (t) => esc(t)
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
  const out = [];
  let para = [];
  let rows = [];
  const flush = () => {
    if (para.length) out.push(`<p>${para.map((l) => `<span dir="auto" class="md-line">${inline(l)}</span>`).join('')}</p>`);
    para = [];
    if (rows.length) {
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const [head, , ...body] = rows;
      out.push(`<div class="table-wrap"><table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>`
        + `<tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    }
    rows = [];
  };
  for (const line of md.split('\n')) {
    if (line.startsWith('|')) { if (para.length && !rows.length) { const keep = rows; rows = []; flush(); rows = keep; } rows.push(line); continue; }
    if (rows.length) flush();
    if (!line.trim()) { flush(); continue; }
    if (line.startsWith('# ')) { flush(); out.push(`<h3>${inline(line.slice(2))}</h3>`); continue; }
    para.push(line);
  }
  flush();
  return out.join('');
}

$('btn-about').addEventListener('click', async () => {
  let about = null;
  try { about = await call('/api/about'); } catch (e) { return toast(e.message, true); }
  $('about-version').textContent = about.version ? L(`גרסה ${about.version}`, `Version ${about.version}`) : '';
  $('about-body').innerHTML = renderMarkdownLite(about.thirdParty || '')
    + `<p class="muted small">${L('טקסטי הרישיונות המלאים נמצאים בתיקייה licenses שליד התוכנה.', 'The full licence texts are in the licenses folder next to the program.')}</p>`;
  $('about-dialog').showModal();
});
$('about-close').addEventListener('click', () => $('about-dialog').close());

// --- הפעלה ---
applyLang();
// הכנה של Touch שרצה בשרת ממשיכה גם אחרי רענון של הדף
call('/api/touch/prepare-status').then((p) => {
  if (!['idle', 'done'].includes(p.stage)) { prep = p; if (p.stage !== 'rebooting') pollPrep(); }
}).catch(() => {});
// רענון של הדף לא מאבד עבודה: אם השרת כבר מחזיק הגדרות, מציגים אותן
reload().catch(() => call('/api/classic/model').then((m) => { classic = m; renderClassic(); })).catch(() => {}).finally(() => {
  refreshStatus();
  setInterval(refreshStatus, 3000);
});

// סרגל השינויים קבוע בתחתית החלון; --changes-h שומר לו מקום בסוף העמוד ובתחתית הרשימה בצד
{
  const bar = $('changes-bar');
  const fit = () => document.documentElement.style.setProperty('--changes-h', bar.hidden ? '0px' : `${bar.offsetHeight}px`);
  new MutationObserver(fit).observe(bar, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
  new ResizeObserver(fit).observe(bar);
  window.addEventListener('resize', fit);
  fit();
}

// --- לימוד מכשיר ב-Touch (touch_learn): במצב רגיל לומדים, המכשיר נשמר במחשב, ובמצב תכנות מוסיפים אותו מ"הוסף מכשיר" ---
const LEARN_GROUPS = () => [
  [L('הדלקה', 'Power'), ['PowerToggle', 'PowerOn', 'PowerOff']],
  [L('עוצמה', 'Volume'), ['VolumeUp', 'VolumeDown', 'Mute']],
  [L('ערוצים', 'Channels'), ['ChannelUp', 'ChannelDown', 'Guide', 'Info']],
  [L('ניווט', 'Navigation'), ['DirectionUp', 'DirectionDown', 'DirectionLeft', 'DirectionRight', 'OK', 'Menu', 'Back', 'Exit', 'Home']],
  [L('כניסות', 'Inputs'), ['Input']],
  [L('ניגון', 'Playback'), ['Play', 'Pause', 'Stop', 'Rewind', 'FastForward', 'Record']],
  [L('מספרים', 'Numbers'), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']],
  [L('צבעים', 'Colours'), ['Red', 'Green', 'Yellow', 'Blue']],
];
const LEARN_TYPES = () => [[1, L('טלוויזיה', 'TV')], [5, L('רסיבר / מגבר', 'Receiver / amplifier')], [7, L('מקרן', 'Projector')],
  [4, L('DVD / Blu-ray', 'DVD / Blu-ray')], [14, L('ממיר כבלים', 'Cable box')], [16, L('ממיר לווין', 'Satellite')],
  [63, L('נגן מדיה', 'Media player')], [9, L('קונסולת משחקים', 'Game console')], [0, L('אחר', 'Other')]];
let learnCodes = {};
let learnExtra = [];
let learnSeq = null;
let learnDirty = false;   // נלמדו כפתורים שעוד לא נשמרו
let learnEditing = null;  // שם מכשיר שנלמד קודם ונפתח להמשך

// כפתור שקיבל בדיוק את הקוד של כפתור אחר — כמעט תמיד לחיצה על הכפתור הלא נכון בשלט המקורי (נמדד אצל המשתמש: "ערוץ למעלה"
// = "ווליום למעלה"). שלושת כפתורי ההדלקה מותר שיהיו זהים (שלט עם כפתור הדלקה אחד).
const POWER_NAMES = new Set(['PowerToggle', 'PowerOn', 'PowerOff']);
function learnTwin(name) {
  const c = learnCodes[name];
  if (!c || !c.sig) return null;
  return Object.keys(learnCodes).find((o) => o !== name && learnCodes[o].sig === c.sig
    && !(POWER_NAMES.has(o) && POWER_NAMES.has(name))) || null;
}

function learnedText(c, name) {
  if (c.bad) return L('⚠ נקלט רק חלק מהקוד — לחץ "שוב"', '⚠ Only part of the code was picked up — press "Again"');
  const twin = name && learnTwin(name);
  if (twin) return L(`⚠ אותו קוד כמו "${cmdLabel(twin)}" — לחצת על הכפתור הנכון?`, `⚠ Same code as "${cmdLabel(twin)}" — right button?`);
  const what = c.nec ? `NEC ${c.nec.address}·${c.nec.command}` : L(`${c.count} הבהובים`, `${c.count} flashes`);
  const sure = c.agree >= 2 ? L(` · ${c.agree} לחיצות זהות`, ` · ${c.agree} matching presses`) : '';
  return `✓ ${what}${sure}`;
}

function renderLearn() {
  const row = (name) => {
    const c = learnCodes[name];
    return `<div class="learn-row${c ? ' done' : ''}"><span class="name">${esc(cmdLabel(name))}</span>
      <span class="got${c && (c.bad || learnTwin(name)) ? ' warn' : ''}">${c ? esc(learnedText(c, name)) : ''}</span>
      <button class="btn ghost" data-learn="${esc(name)}"${learnSeq ? ' disabled' : ''}>${c ? L('שוב', 'Again') : L('למד', 'Learn')}</button></div>`;
  };
  const groups = LEARN_GROUPS();
  if (learnExtra.length) groups.push([L('כפתורים נוספים', 'More buttons'), learnExtra]);
  $('learn-buttons').innerHTML = groups.map(([title, names]) =>
    `<div class="learn-group"><h4>${title}</h4>${names.map(row).join('')}</div>`).join('');
  $('learn-buttons').querySelectorAll('[data-learn]').forEach((b) => b.addEventListener('click', () => learnOne(b.dataset.learn)));
  const n = Object.keys(learnCodes).length;
  $('learn-count').textContent = n ? plural(n, 'כפתורים נלמדו', 'button learned', 'buttons learned') : '';
  $('learn-save').disabled = !n || !!learnSeq;
}

function learnOne(name) {
  run(L(`מקשיב… לחץ עכשיו על "${cmdLabel(name)}" בשלט המקורי, מכוון אל הקצה של ה-Touch (לחיצה אחת)`,
    `Listening… press "${cmdLabel(name)}" on the original remote now, aimed at the end of the Touch (one press)`), async () => {
    const r = await call('/api/learn/capture', { timeout: 15 });
    if (!r.ok) return toast(r.error || L('לא נקלט קוד', 'No code was picked up'), true);
    learnCodes[name] = r.code;
    learnDirty = true;
    renderLearn();
    const twin = learnTwin(name);
    if (twin) toast(L(`"${cmdLabel(name)}" קיבל בדיוק את הקוד של "${cmdLabel(twin)}". אם לחצת בטעות על כפתור אחר — לחץ "שוב".`,
      `"${cmdLabel(name)}" got exactly the code of "${cmdLabel(twin)}". If you pressed another button by mistake, press "Again".`), true);
  });
}

async function renderLearnExisting() {
  let list = [];
  try { list = await call('/api/learn/list'); } catch (e) { /* בלי רשימה — אפשר עדיין ללמד */ }
  $('learn-existing').className = list.length ? 'learn-existing' : '';
  $('learn-existing').innerHTML = list.length ? `<h4>${L('מכשירים שכבר למדת', 'Devices you already learned')}</h4>` + list.map((d) => `
    <div class="item"><b dir="ltr">${esc(d.name)}</b><span class="muted small">${plural(d.commands.length, 'כפתורים', 'button', 'buttons')}</span>
      <button class="btn ghost" data-learn-open="${esc(d.name)}">${L('המשך / הוסף כפתורים', 'Continue / add buttons')}</button>
      <button class="btn ghost danger" data-learn-del="${esc(d.name)}">${L('מחק', 'Delete')}</button></div>`).join('') : '';
  $('learn-existing').querySelectorAll('[data-learn-open]').forEach((b) => b.addEventListener('click', () => run(L('טוען…', 'Loading…'), async () => {
    if (learnDirty && !confirm(L('הכפתורים שלמדת עכשיו עוד לא נשמרו. לפתוח מכשיר אחר ולוותר עליהם?', 'The buttons you just learned are not saved. Open another device and drop them?'))) return;
    const d = await call('/api/learn/get', { name: b.dataset.learnOpen });
    learnCodes = Object.fromEntries(d.commands.map((c) => [c.name, { raw: c.raw, nec: c.nec || null, sig: c.sig || null, bad: !!c.bad, count: (c.raw.match(/P/g) || []).length, agree: 0 }]));
    const known = new Set(LEARN_GROUPS().flatMap(([, n]) => n));
    learnExtra = d.commands.map((c) => c.name).filter((n) => !known.has(n));
    learnEditing = d.name;
    learnDirty = false;
    $('learn-name').value = d.name;
    $('learn-type').value = String(d.deviceType || 0);
    renderLearn();
  })));
  $('learn-existing').querySelectorAll('[data-learn-del]').forEach((b) => b.addEventListener('click', () => {
    const name = b.dataset.learnDel;
    if (!confirm(L(`למחוק מהמחשב את המכשיר שלמדת "${name}"?\n\nזה לא מוחק אותו מהשלט, אם כבר הוספת אותו.`,
      `Delete the learned device "${name}" from this computer?\n\nThis does not remove it from the remote, if you already added it there.`))) return;
    run(L('מוחק…', 'Deleting…'), async () => {
      await call('/api/learn/delete', { name });
      if (learnEditing === name) learnEditing = null;
      await renderLearnExisting();
    });
  }));
}

function openLearn() {
  identSigs = [];
  $('ident-results').innerHTML = '';
  learnCodes = {};
  learnExtra = [];
  learnDirty = false;
  learnEditing = null;
  renderLearnExisting();
  $('learn-name').value = '';
  $('learn-custom').value = '';
  $('learn-type').innerHTML = LEARN_TYPES().map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('');
  renderLearn();
  $('learn-dialog').showModal();
  $('learn-name').focus();
}

$('btn-learn').addEventListener('click', openLearn);
function learnMayClose() {
  return !learnDirty || confirm(L('הכפתורים שלמדת עוד לא נשמרו. לסגור בלי לשמור?', 'The buttons you learned are not saved. Close without saving?'));
}
$('learn-close').addEventListener('click', () => { if (!learnMayClose()) return; stopSequence(); learnDirty = false; $('learn-dialog').close(); });
$('learn-dialog').addEventListener('cancel', (e) => { if (!learnMayClose()) e.preventDefault(); else { stopSequence(); learnDirty = false; } });
$('learn-dialog').addEventListener('close', stopSequence);

// לימוד ברצף: האזנה לכפתור, ומיד אחריה לבא בתור; "דלג" ו"סיום" עוצרים את ההאזנה שרצה (/api/learn/cancel)
function stopSequence() {
  if (!learnSeq) return;
  learnSeq.action = 'stop';
  call('/api/learn/cancel', {}).catch(() => {});
}
async function runSequence() {
  const order = [...LEARN_GROUPS().flatMap(([, names]) => names), ...learnExtra].filter((n) => !learnCodes[n]);
  if (!order.length) return toast(L('כל הכפתורים כבר נלמדו', 'Every button is learned already'));
  learnSeq = { order, i: 0, action: null, learned: 0 };
  $('learn-seq-panel').hidden = false;
  $('learn-seq-panel').classList.remove('ok');
  $('learn-seq-last').textContent = L('כוון את השלט המקורי אל הקצה של ה-Touch, 2-5 ס"מ.', 'Aim the original remote at the end of the Touch, 2-5 cm away.');
  for (const b of ['learn-seq', 'learn-save', 'learn-custom-add']) $(b).disabled = true;
  while (learnSeq && learnSeq.i < learnSeq.order.length) {
    const name = learnSeq.order[learnSeq.i];
    $('learn-seq-progress').textContent = L(`כפתור ${learnSeq.i + 1} מתוך ${learnSeq.order.length}`, `Button ${learnSeq.i + 1} of ${learnSeq.order.length}`);
    $('learn-seq-name').textContent = cmdLabel(name);
    let r;
    try { r = await call('/api/learn/capture', { timeout: 20 }); } catch (e) { r = { error: e.message }; }
    if (!learnSeq || learnSeq.action === 'stop') break;
    if (r.error && !r.nothing) {
      // תקלה אמיתית (ה-Touch התנתק או עבר למצב תכנות): עוצרים ומסבירים, במקום לדלג על כל הכפתורים
      learnSeq = null;
      alert(L(`הלימוד ברצף נעצר: ${r.error}`, `Learning in sequence stopped: ${r.error}`));
      break;
    }
    if (r.ok && learnSeq.action !== 'skip') {
      learnCodes[name] = r.code;
      learnDirty = true;
      learnSeq.learned += 1;
      $('learn-seq-last').textContent = `${cmdLabel(name)}: ${learnedText(r.code)}`;
      $('learn-seq-panel').classList.add('ok');
      renderLearn();
      $('learn-seq-name').textContent = L('שחרר את הכפתור…', 'Let go of the button…');
      await new Promise((ok) => setTimeout(ok, 1000));  // שסוף הלחיצה לא ייקלט ככפתור הבא
      $('learn-seq-panel').classList.remove('ok');
    } else {
      $('learn-seq-last').textContent = learnSeq.action === 'skip' || r.cancelled
        ? L(`דילגת על "${cmdLabel(name)}"`, `Skipped "${cmdLabel(name)}"`)
        : L(`"${cmdLabel(name)}" לא נקלט — דילגתי. אפשר ללמד אותו אחר כך ברשימה.`, `"${cmdLabel(name)}" was not picked up — skipped. You can learn it later from the list.`);
    }
    if (learnSeq) { learnSeq.action = null; learnSeq.i += 1; }
  }
  const learned = learnSeq ? learnSeq.learned : 0;
  learnSeq = null;
  $('learn-seq-panel').hidden = true;
  for (const b of ['learn-seq', 'learn-custom-add']) $(b).disabled = false;
  renderLearn();
  if (learned) toast(L(`נלמדו ${learned} כפתורים ברצף. אפשר לשמור את המכשיר.`, `${learned} buttons learned in sequence. You can save the device.`));
}
$('learn-seq').addEventListener('click', runSequence);
$('learn-seq-skip').addEventListener('click', () => {
  if (!learnSeq) return;
  learnSeq.action = 'skip';
  call('/api/learn/cancel', {}).catch(() => {});
});
$('learn-seq-stop').addEventListener('click', stopSequence);
$('learn-custom-add').addEventListener('click', () => {
  const name = $('learn-custom').value.trim().replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+-]{1,24}$/.test(name)) return toast(L('שם הכפתור באותיות אנגליות וספרות, בלי רווחים', 'The button name in English letters and digits, without spaces'), true);
  if (!LEARN_GROUPS().some(([, names]) => names.includes(name)) && !learnExtra.includes(name)) learnExtra.push(name);
  $('learn-custom').value = '';
  renderLearn();
  learnOne(name);
});
$('learn-save').addEventListener('click', () => {
  const name = $('learn-name').value.trim();
  if (!name) { $('learn-name').focus(); return toast(L('צריך שם למכשיר', 'The device needs a name'), true); }
  run(L('שומר…', 'Saving…'), async () => {
    const body = { name, deviceType: Number($('learn-type').value), overwrite: learnEditing === name,
      commands: Object.entries(learnCodes).map(([n, c]) => ({ name: n, raw: c.raw, nec: c.nec })) };
    let r = await call('/api/learn/save', body);
    if (r.exists) {
      if (!confirm(L(`כבר שמרת מכשיר בשם "${name}". להחליף אותו במה שלמדת עכשיו?\n\n(כדי להוסיף לו כפתורים בלי למחוק את הקודמים: "המשך / הוסף כפתורים" למעלה.)`,
        `A device called "${name}" is already saved. Replace it with what you just learned?\n\n(To add buttons to it without losing the old ones: "Continue / add buttons" above.)`))) return;
      r = await call('/api/learn/save', { ...body, overwrite: true });
    }
    learnDirty = false;
    $('learn-dialog').close();
    alert(L(`המכשיר "${name}" נשמר במחשב — עוד לא בשלט.\n\nכדי להכניס אותו לשלט: "כניסה למצב תכנות" ← "קרא הגדרות מהשלט", ואז יופיע למעלה "הוסף עכשיו". אחר כך "שמור לשלט".`,
      `The device "${name}" is saved on this computer — not on the remote yet.\n\nTo put it on the remote: "Enter programming mode" → "Read settings from the remote", and "Add it now" appears at the top. Then "Save to the remote".`));
  });
});

// --- שחזור גיבוי ל-650: כל קריאה וכל כתיבה שמרו עותק; גם כשקריאת ההגדרות נכשלת (אחרי כתיבה שנקטעה) ---
function backupTime(t) {
  const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})/.exec(t);
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : t;
}
$('btn-restore-650').addEventListener('click', () => {
  if (lastStatus && lastStatus.mode === 'program') {
    return run(L('טוען גיבויים…', 'Loading backups…'), async () => {
      const r = await call('/api/restore-list');
      openRestore(r.backups, false);
    });
  }
  restore650();
});
const restore650 = () => run(L('טוען גיבויים…', 'Loading backups…'), async () => {
  const list = await call('/api/classic/backups');
  $('r650-list').innerHTML = list.length ? list.map((b) => `
    <div class="lib-item"><div class="info"><b>${esc(backupTime(b.time))}</b>
      <span>${b.kind === 'read' ? L('נקרא מהשלט', 'Read from the remote') : L('מה שהיה בשלט לפני כתיבה', 'What the remote held before a write')}</span></div>
      <button class="btn" data-r650="${esc(b.id)}" data-time="${esc(backupTime(b.time))}">${L('שחזר', 'Restore')}</button></div>`).join('')
    : `<p class="muted">${L('אין גיבויים של 650 במחשב הזה.', 'There are no 650 backups on this computer.')}</p>`;
  $('r650-list').querySelectorAll('[data-r650]').forEach((b) => b.addEventListener('click', () => {
    const unsaved = classic && classic.changes ? L(`\n\nיש ${classic.changes} שינויים שלא נשמרו — הם יימחקו.`, `\n\nThere are ${classic.changes} unsaved changes — they will be lost.`) : '';
    if (!confirm(L(`לשחזר ל-650 את הגיבוי מ-${b.dataset.time}?\n\nזה לוקח עד כ-10 דקות. אל תנתק את השלט בזמן הכתיבה. מה שיש בשלט עכשיו יישמר קודם.`,
      `Restore the backup from ${b.dataset.time} to the 650?\n\nThis takes up to about 10 minutes. Do not unplug the remote while it writes. What is on the remote now is kept first.`) + unsaved)) return;
    $('r650-dialog').close();
    run(L('משחזר ל-650 (עד כ-10 דקות, אל תנתק)…', 'Restoring to the 650 (up to about 10 minutes, do not unplug)…'), async () => {
      await call('/api/classic/restore', { id: b.dataset.r650 });
      classic = null;
      classicSel = null;
      renderClassic();
      alert(L('הגיבוי נכתב ל-650 ואומת.\n\nעכשיו: נתק את הכבל, הוצא את הסוללות והחזר אותן — רק אז השלט יטען אותו.',
        'The backup was written to the 650 and verified.\n\nNow: unplug the cable, take the batteries out and put them back — only then does the remote load it.'));
    });
  }));
  $('r650-dialog').showModal();
});
$('r650-close').addEventListener('click', () => $('r650-dialog').close());

// סגירת הלשונית עם שינויים שלא נשמרו: הדפדפן שואל (התוכנה עצמה שומרת אותם עד שהיא נסגרת, אבל לא אחרי)
// חלון התוכנה (appwindow.py) לא נסגר כשהתוכנה כותבת לשלט או כשיש שינויים — ושואל כאן, בשפה של הממשק
window.closeAsked = async (reason) => {
  if (reason === 'busy') {
    alert(L('התוכנה כותבת עכשיו לשלט. אל תסגור אותה עד שהפעולה תסתיים — סגירה באמצע עלולה להשאיר את השלט בלי הגדרות תקינות.',
      'The program is writing to the remote right now. Do not close it until that finishes — closing in the middle can leave the remote without working settings.'));
    return;
  }
  if (confirm(L('יש שינויים שעוד לא נשמרו לשלט. לסגור בכל זאת? השינויים יאבדו.',
    'There are changes not yet saved to the remote. Close anyway? The changes will be lost.'))) {
    try { await call('/api/quit', {}); } catch (e) { toast(e.message, true); }
  }
};

window.addEventListener('beforeunload', (e) => {
  const pending = (classic && classic.changes) || (model && model.changes && model.changes.length);
  if (pending) { e.preventDefault(); e.returnValue = ''; }
});

// מכשיר מהקטלוג ל-650 (מחלון הקטלוג, או מכשיר שזוהה אוטומטית): גם השאלה על מעבר ל-8 מכשירים
async function classicAddCatalogue(slug, file, label) {
    let r = await call('/api/classic/add-device', { slug, file, label });
    if (r.limit) {
      const go = confirm(L('ב-650 כבר יש 8 מכשירים — המספר ש-Logitech הרשו בשירות שלהם.\n\n'
        + 'זו מגבלה של השירות שלהם, לא מגבלה ידועה של השלט: 650 עם 9 מכשירים כבר עבד אצל משתמש, '
        + 'אבל זה עדיין ניסיוני.\n\nלהוסיף בכל זאת? לפני השמירה נשמר גיבוי, ואם השלט לא יעבוד טוב — משחזרים אותו.',
      'The 650 already has 8 devices — the number Logitech\'s service allowed.\n\n'
        + 'That was their service\'s limit, not a known limit of the remote: a 650 with 9 devices has worked for a user, '
        + 'but it is still experimental.\n\nAdd it anyway? A backup is kept before saving, and if the remote misbehaves you can restore it.'));
      if (!go) return;
      r = await call('/api/classic/add-device', { slug, file, label, beyond: true });
    }
    classic = await call('/api/classic/model');
    classicSel = { kind: 'device', i: classic.devices.findIndex((d) => d.name === label) };
    renderClassic();
    const renamed = (r.summary.relabelled || []).length
      ? L(` שמות שהשלט לא יכול לצייר שונו במסך: ${r.summary.relabelled.join(', ')}.`, ` Names the remote cannot draw were changed on screen: ${r.summary.relabelled.join(', ')}.`) : '';
    toast(L(`${label} נוסף עם ${r.summary.catalogueCommands} פקודות.${renamed} כדי שיגיע לשלט — ${SAVE()}.`,
      `${label} was added with ${r.summary.catalogueCommands} commands.${renamed} To put it on the remote, ${SAVE()}.`));
}

// --- זיהוי אוטומטי (ir_match): לחיצה על השלט המקורי → מותג וסוג מהקטלוג, ואז המכשיר המלא נכנס כמו מכשיר מהקטלוג ---
const TYPE_SHORT = { 1: 'TV', 4: 'DVD', 5: 'Receiver', 7: 'Projector', 9: 'Console', 14: 'Cable Box', 16: 'Satellite', 18: 'DVR', 19: 'Amp', 63: 'Player' };
const typeName = (t) => { const f = LEARN_TYPES().find(([v]) => v === t); return f ? f[1] : L('מכשיר', 'Device'); };
let identSigs = [];
function identify() {
  run(L('מקשיב… לחץ פעם אחת על כפתור כלשהו בשלט המקורי (למשל הדלקה), מכוון אל הקצה של ה-Touch',
    'Listening… press any button once on the original remote (for example power), aimed at the end of the Touch'), async () => {
    const r = await call('/api/learn/identify', { capture: true, sigs: identSigs, timeout: 15 });
    if (!r.ok) return toast(r.error || L('לא נקלט קוד', 'No code was picked up'), true);
    identSigs = r.sigs;
    renderIdent(r);
  });
}
function renderIdent(r) {
  const presses = identSigs.length === 1 ? L('לחיצה אחת', 'one press') : plural(identSigs.length, 'לחיצות', 'press', 'presses');
  if (!r.groups.length) {
    $('ident-results').innerHTML = `<p>${L(`לא נמצא בקטלוג מכשיר שמתאים ל-${presses}. אפשר ללמוד את הכפתורים אחד אחד למטה.`,
      `No device in the catalogue matches ${presses}. You can learn the buttons one by one below.`)}</p>
      <div class="ident-actions"><button class="btn ghost" id="ident-reset">${L('להתחיל מחדש', 'Start over')}</button></div>`;
  } else {
    $('ident-results').innerHTML = `<p class="muted small">${L(`לפי ${presses}:`, `From ${presses}:`)}</p>` + r.groups.map((g, i) => `
      <div class="ident-row"><div class="what"><b>${esc(g.brand)} · ${esc(typeName(g.deviceType))}</b>
        <span>${L(`${g.codesets} התאמות בקטלוג · למשל ${esc(g.example)}`, `${g.codesets} matches in the catalogue · e.g. ${esc(g.example)}`)}${g.buttons.length ? ` · ${L('זיהיתי', 'recognised')}: ${g.buttons.map((b) => esc(cmdLabel(b.split('/')[0]))).join(', ')}` : ''}</span></div>
        <button class="btn ${i === 0 ? 'primary' : 'ghost'}" data-ident="${i}">${L('זה המכשיר', 'This is it')}</button></div>`).join('')
      + `<div class="ident-actions">${r.total > 1 ? `<button class="btn ghost" id="ident-more">${L('לחץ עוד כפתור כדי לדייק', 'Press another button to narrow it down')}</button>` : ''}
        <button class="btn ghost" id="ident-reset">${L('להתחיל מחדש', 'Start over')}</button></div>`;
    $('ident-results').querySelectorAll('[data-ident]').forEach((b) => b.addEventListener('click', () => identChoose(r.groups[Number(b.dataset.ident)])));
  }
  const more = $('ident-more');
  if (more) more.addEventListener('click', identify);
  $('ident-reset').addEventListener('click', () => { identSigs = []; $('ident-results').innerHTML = ''; });
}
function identChoose(g) {
  const name = `${g.brand} ${TYPE_SHORT[g.deviceType] || ''}`.trim().slice(0, 20);
  run(L('שומר…', 'Saving…'), async () => {
    const body = { name, catalogue: g.device, deviceType: g.deviceType, brand: g.brand };
    let r = await call('/api/learn/save', body);
    if (r.exists) {
      if (!confirm(L(`כבר יש מכשיר שמור בשם "${name}". להחליף אותו?`, `A device called "${name}" is already saved. Replace it?`))) return;
      r = await call('/api/learn/save', { ...body, overwrite: true });
    }
    learnDirty = false;
    identSigs = [];
    $('learn-dialog').close();
    alert(L(`זוהה: ${g.brand} ${typeName(g.deviceType)} — נשמר במחשב בשם "${name}", עם כל הכפתורים מהקטלוג.\n\nכדי להכניס אותו לשלט:\n• Touch: "כניסה למצב תכנות" ← "קרא הגדרות מהשלט", ולמעלה יופיע "הוסף עכשיו".\n• 650: "קרא הגדרות מה-650", ולמעלה יופיע "הוסף עכשיו".\nואז "שמור לשלט".`,
      `Identified: ${g.brand} ${typeName(g.deviceType)} — saved on this computer as "${name}", with all its buttons from the catalogue.\n\nTo put it on a remote:\n• Touch: "Enter programming mode" → "Read settings from the remote", and "Add it now" appears at the top.\n• 650: "Read the 650's settings", and "Add it now" appears at the top.\nThen "Save to the remote".`));
  });
}
$('ident-start').addEventListener('click', () => { identSigs = []; identify(); });
