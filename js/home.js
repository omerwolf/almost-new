// עמוד הבית: חיפוש, קטגוריות, המלצות ורשימת מוצרים
var state = { q: '', cat: 'הכל' };

var gridEl = document.getElementById('grid');
var chipsEl = document.getElementById('chips');
var emptyEl = document.getElementById('empty');
var headingEl = document.getElementById('heading');
var countEl = document.getElementById('count');

var u = Store.user();
if (u) document.getElementById('hello').textContent = 'היי ' + u.name + ', מה מחפשים היום?';

function cardHtml(p) {
  var r = Store.sellerRating(p);
  var flag = p.reserved ? statusHtml('reserved') : (p.mine && !p.approved ? statusHtml('listing_wait') : (p.mine ? '<span class="status info">שלך</span>' : ''));
  return '<a class="card' + (p.reserved ? ' reserved' : '') + '" href="product.html?id=' + p.id + '">' +
    stickerHtml(p) +
    '<div class="pic" style="background:' + esc(p.tint || '#fff') + '"><img src="' + esc(imgSrc(p)) + '" alt="' + esc(p.name) + '" loading="lazy">' +
    (flag ? '<span class="flag">' + flag + '</span>' : '') + '</div>' +
    '<div class="body">' +
      '<span class="name">' + esc(p.name) + '</span>' +
      '<div class="meta"><span class="tag ' + condClass(p.cond) + '">' + esc(p.cond) + '</span>' +
      '<span class="rate">' + (r.count ? '★ ' + r.avg.toFixed(1) : 'מוכר חדש') + '</span></div>' +
    '</div></a>';
}

function renderChips() {
  chipsEl.innerHTML = CATEGORIES.map(function (c) {
    return '<button class="chip" aria-pressed="' + (c === state.cat) + '" data-cat="' + c + '">' + c + '</button>';
  }).join('');
}

function renderRec() {
  var rec = Store.recommended();
  var box = document.getElementById('rec');
  var filtered = state.q.trim() !== '' || state.cat !== 'הכל';
  box.hidden = filtered || !rec.list.length;
  document.getElementById('rec-reason').textContent = rec.reason;
  document.getElementById('rec-grid').innerHTML = rec.list.map(cardHtml).join('');
}

function render() {
  var q = state.q.trim().toLowerCase();
  var list = Store.products().filter(function (p) {
    var okCat = state.cat === 'הכל' || p.cat === state.cat;
    var okQ = q === '' || (p.name + ' ' + p.cat + ' ' + (p.desc || '') + ' ' + p.seller).toLowerCase().includes(q);
    return okCat && okQ;
  });
  gridEl.innerHTML = list.map(cardHtml).join('');
  emptyEl.hidden = list.length > 0;
  var filtered = q !== '' || state.cat !== 'הכל';
  headingEl.textContent = filtered ? 'מה מצאנו' : 'כל המוצרים';
  countEl.textContent = list.length + ' מוצרים';
  renderRec();
}

chipsEl.addEventListener('click', function (e) {
  var btn = e.target.closest('[data-cat]');
  if (!btn) return;
  state.cat = btn.dataset.cat;
  renderChips();
  render();
});

document.getElementById('q').addEventListener('input', function (e) {
  state.q = e.target.value;
  render();
});

renderChips();
render();
