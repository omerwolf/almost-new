// הרשמה בשלושה צעדים: הילד, ההורה, ואימות הטלפון של ההורה
var view = document.getElementById('view');
var next = param('next') || 'profile.html';
var DEMO_CODE = '2468';
var existing = Store.user();
var f = existing && !existing.verified ? existing : { name: '', age: '', email: '', parent: { name: '', phone: '', email: '' }, rules: false };
var step = existing && !existing.verified ? 3 : 1;
var errors = {};
var code = '';

if (existing && existing.verified) {
  view.innerHTML = '<div class="narrow"><h1 class="page-title">כבר נרשמת, ' + esc(existing.name) + '</h1>' +
    '<div class="actions" style="margin-bottom:28px"><a class="btn primary" href="' + esc(next) + '">להמשיך</a><a class="btn secondary" href="profile.html">לפרופיל</a></div></div>';
} else render();

function err(k) { return errors[k] ? '<span class="err">' + errors[k] + '</span>' : ''; }
function cls(k) { return 'field' + (errors[k] ? ' invalid' : ''); }
function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }
function validPhone(s) { return /^05\d-?\d{7}$/.test(s.replace(/\s/g, '')); }

function render() {
  var bar = '<div class="steps">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= step ? 'on' : '') + '"></span>'; }).join('') + '</div>';
  var body;
  if (step === 1) {
    body = '<div class="panel"><h2>קודם, מי את/ה?</h2>' +
      '<div class="row2"><div class="' + cls('name') + '"><label for="name">שם פרטי</label><input class="input" id="name" maxlength="30" value="' + esc(f.name) + '" autocomplete="given-name">' + err('name') + '</div>' +
      '<div class="' + cls('age') + '"><label for="age">גיל</label><input class="input" id="age" type="number" inputmode="numeric" min="12" max="18" value="' + esc(f.age) + '">' + err('age') + '</div></div>' +
      '<div class="' + cls('email') + '"><label for="email">אימייל</label><input class="input" id="email" type="email" dir="ltr" value="' + esc(f.email) + '" autocomplete="email">' + err('email') + '</div>' +
      '</div><button class="btn primary" id="go" style="width:100%">ממשיכים להורה</button>';
  } else if (step === 2) {
    body = '<div class="panel"><h2>עכשיו ההורה</h2><p class="muted" style="margin:0 0 14px">חובה. ההורה מאשר כל קנייה, מכירה והחלפה. הטלפון שלו לא מוצג לאף אחד.</p>' +
      '<div class="' + cls('pname') + '"><label for="pname">שם מלא של ההורה</label><input class="input" id="pname" maxlength="40" value="' + esc(f.parent.name) + '">' + err('pname') + '</div>' +
      '<div class="' + cls('pphone') + '"><label for="pphone">טלפון נייד</label><input class="input" id="pphone" type="tel" dir="ltr" placeholder="050-1234567" value="' + esc(f.parent.phone) + '">' + err('pphone') + '<span class="hint">נשלח לשם קוד אימות.</span></div>' +
      '<div class="' + cls('pemail') + '"><label for="pemail">אימייל של ההורה</label><input class="input" id="pemail" type="email" dir="ltr" value="' + esc(f.parent.email) + '">' + err('pemail') + '</div>' +
      '<label class="check"><input type="checkbox" id="rules"' + (f.rules ? ' checked' : '') + '>קראתי את הכללים: מוכרים רק דברים שלי, אומרים את הפגם, ונפגשים רק במקום ציבורי.</label>' + err('rules') +
      '</div><div class="actions"><button class="btn secondary" id="back">חזרה</button><button class="btn primary" id="go">שולחים קוד להורה</button></div>';
  } else {
    body = '<div class="panel"><h2>שלחנו קוד להורה</h2><p class="muted" style="margin:0 0 14px">ההורה קיבל קוד בן 4 ספרות למספר שמסתיים ב-' + esc(f.parent.phone.slice(-2)) + '. בגרסת ההדגמה הקוד הוא <b>' + DEMO_CODE + '</b>.</p>' +
      '<div class="' + cls('code') + '"><label for="code">הקוד</label><input class="input code" id="code" inputmode="numeric" maxlength="4" dir="ltr" value="' + esc(code) + '" autocomplete="one-time-code">' + err('code') + '</div>' +
      '</div><div class="actions"><button class="btn secondary" id="back">לתקן פרטים</button><button class="btn primary" id="go">מאמתים</button></div>';
  }
  view.innerHTML = '<div class="narrow"><h1 class="page-title">נרשמים לכמעט חדש</h1><p class="page-sub">דקה וחצי, ואפשר לקנות, למכור ולהחליף.</p>' + bar + body + '<div style="height:28px"></div></div>';
}

view.addEventListener('input', function (e) {
  var id = e.target.id, v = e.target.value;
  if (id === 'name' || id === 'age' || id === 'email') f[id] = v;
  if (id === 'pname') f.parent.name = v;
  if (id === 'pphone') f.parent.phone = v;
  if (id === 'pemail') f.parent.email = v;
  if (id === 'code') code = v;
});
view.addEventListener('change', function (e) { if (e.target.id === 'rules') f.rules = e.target.checked; });
view.addEventListener('click', function (e) {
  if (e.target.id === 'back') { errors = {}; step = step === 3 ? 2 : 1; render(); return; }
  if (e.target.id !== 'go') return;
  errors = {};
  if (step === 1) {
    if (f.name.trim().length < 2) errors.name = 'מה השם?';
    var age = Number(f.age);
    if (!age || age < 12 || age > 18) errors.age = 'גיל בין 12 ל-18.';
    if (!validEmail(f.email)) errors.email = 'האימייל לא נראה תקין.';
    if (!Object.keys(errors).length) step = 2;
  } else if (step === 2) {
    if (f.parent.name.trim().length < 3) errors.pname = 'שם מלא, בבקשה.';
    if (!validPhone(f.parent.phone)) errors.pphone = 'מספר נייד ישראלי, למשל 050-1234567.';
    if (!validEmail(f.parent.email)) errors.pemail = 'האימייל לא נראה תקין.';
    if (!f.rules) errors.rules = 'צריך לסמן שקראת את הכללים.';
    if (!Object.keys(errors).length) {
      Store.setUser({ name: f.name.trim(), age: Number(f.age), email: f.email.trim(), parent: { name: f.parent.name.trim(), phone: f.parent.phone.trim(), email: f.parent.email.trim() }, verified: false, joined: Date.now() });
      step = 3;
    }
  } else {
    if (code.trim() !== DEMO_CODE) errors.code = 'הקוד לא נכון. נסו שוב.';
    else {
      var u = Store.user(); u.verified = true; Store.setUser(u);
      location.href = next; return;
    }
  }
  render();
});
