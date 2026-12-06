// layout.js: כותרת, כותרת תחתונה וכלים משותפים לכל הדפים
var MARK = '<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-8 60 60)"><path d="M44 20H92a10 10 0 0 1 10 10V90a10 10 0 0 1-10 10H28a10 10 0 0 1-10-10V46Z" fill="#FFD60A"/><circle cx="40" cy="43" r="5" fill="#15131A"/><path d="M46 68L58 80L82 50" stroke="#15131A" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="86" cy="86" r="5" fill="#FF5A4F"/></g></svg>';
var BACK_ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

(function renderLayout() {
  var page = document.body.dataset.page || '';
  var links = [['home', 'index.html', 'בית'], ['sell', 'sell.html', 'מכירה'], ['profile', 'profile.html', 'פרופיל']];
  var nav = links.map(function (l) {
    return '<a href="' + l[1] + '"' + (l[0] === page ? ' class="active" aria-current="page"' : '') + '>' + l[2] + '</a>';
  }).join('');
  var top = document.getElementById('top');
  if (top) {
    top.className = 'topbar';
    top.innerHTML = '<div class="wrap"><a class="logo" href="index.html" aria-label="כמעט חדש, לדף הבית">' + MARK +
      '<span class="wordmark">כמעט<span class="label">חדש</span></span></a>' +
      '<nav class="nav" aria-label="ניווט ראשי">' + nav + '</nav></div>';
  }
  var foot = document.getElementById('foot');
  if (foot) {
    foot.className = 'foot';
    foot.innerHTML = '<div class="wrap"><span class="tagline">כמעט חדש. <span class="hl">בלי כמעט במחיר.</span></span>' +
      '<small>כל הזמנה מחכה לאישור הורה. מסירה בבית הספר.</small></div>';
  }
})();

// מונע הכנסת קוד דרך טקסט שמשתמשים כותבים
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function param(name) { return new URLSearchParams(location.search).get(name); }

function toast(msg) {
  var t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function () { t.remove(); }, 2600);
}

// דפים שצריך בשבילם משתמש רשום: מפנים להרשמה וחוזרים אחר כך
function requireUser() {
  var u = Store.user();
  if (!u || !u.verified) {
    location.href = 'register.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
    return null;
  }
  return u;
}

function miniHtml(p, sub) {
  return '<div class="mini"><div class="thumb" style="background:' + esc(p.tint || '#fff') + '"><img src="' + esc(imgSrc(p)) + '" alt=""></div>' +
    '<div class="txt"><b>' + esc(p.name) + '</b><span>' + (sub || (esc(p.seller) + ' · ' + esc(p.cond))) + '</span></div></div>';
}

function stickerHtml(p, big) {
  return '<span class="sticker' + (big ? ' big' : '') + '">' + priceText(p.price) +
    (p.was ? ' <span class="was">' + priceText(p.was) + '</span>' : '') + '</span>';
}

var STATUS = {
  waiting: ['מחכה לאישור הורה', 'wait'], approved: ['ההורים אישרו', 'ok'], done: ['נמסר', 'ok'], cancelled: ['בוטל', 'off'],
  sent: ['מחכה לתשובה', 'wait'], accepted: ['התקבלה', 'ok'], rejected: ['נדחתה', 'off'], countered: ['הצעה נגדית', 'info'],
  listing_wait: ['מחכה לאישור הורה', 'wait'], listing_ok: ['באוויר', 'ok'], reserved: ['שמור לקונה', 'info']
};
function statusHtml(key) { var s = STATUS[key] || [key, 'info']; return '<span class="status ' + s[1] + '">' + s[0] + '</span>'; }

function starSvg(filled) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="' +
    (filled ? '#FFD60A' : '#FFFFFF') + '" stroke="#15131A" stroke-width="1.8" stroke-linejoin="round"/></svg>';
}

// ימי לימודים הקרובים (א׳ עד ה׳) למועדי מסירה
function nextSchoolDays(n) {
  var names = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  var out = []; var d = new Date();
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() <= 4) out.push('יום ' + names[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1));
  }
  return out;
}
