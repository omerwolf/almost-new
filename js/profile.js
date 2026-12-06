// פרופיל: אזור הורה, הזמנות, הצעות, המוצרים שלי ודירוג מוכרים
var view = document.getElementById('view');
var user = Store.user();
var draft = {};       // דירוג שנבחר ועוד לא נשלח, לפי מספר הזמנה
var counterOpen = {}; // הצעה נגדית פתוחה לעריכה, לפי מספר הצעה
var STAR_WORDS = ['', 'לא טוב', 'ככה ככה', 'בסדר', 'טוב', 'מעולה'];

function maskPhone(ph) { var d = ph.replace(/\D/g, ''); return d.slice(0, 3) + '-•••-••' + d.slice(-2); }

function orderItem(o) {
  var p = Store.product(o.productId); if (!p) return '';
  var acts = '';
  if (o.status === 'waiting') acts = '<button class="btn secondary sm" data-cancel="' + o.id + '">לבטל</button>';
  if (o.status === 'approved') acts = '<button class="btn primary sm" data-got="' + o.id + '">קיבלתי את המוצר</button>';
  var rate = '';
  if (o.status === 'done' && !o.rated) {
    var s = draft[o.id] || 0;
    rate = '<div><b>איך היה עם ' + esc(p.seller) + '?</b><div class="stars" role="radiogroup" aria-label="דירוג מ-1 עד 5">' +
      [5, 4, 3, 2, 1].map(function (n) { return '<button data-rate="' + o.id + '" data-n="' + n + '" role="radio" aria-checked="' + (s === n) + '" aria-label="' + n + ' כוכבים">' + starSvg(n <= s) + '</button>'; }).join('') +
      '</div><span class="muted">' + (s ? STAR_WORDS[s] : 'בחרו כוכבים') + '</span>' +
      (s ? '<textarea class="textarea" id="rc-' + o.id + '" maxlength="200" placeholder="מה כדאי שאחרים יידעו? (לא חובה)" style="margin-top:8px;min-height:70px"></textarea>' +
        '<button class="btn primary sm" data-sendrate="' + o.id + '" style="margin-top:8px">שולחים דירוג</button>' : '') + '</div>';
  } else if (o.rated) rate = '<span class="muted">דירגת ' + o.rated + ' כוכבים. תודה!</span>';
  return '<div class="item"><div class="top">' + miniHtml(p, 'הזמנה ' + o.id + ' · ' + (o.method === 'pickup' ? 'איסוף ' + esc(o.slot) : 'משלוח') + ' · ' + priceText(o.price + o.fee)) + statusHtml(o.status) + '</div>' +
    (acts ? '<div class="acts">' + acts + '</div>' : '') + rate + '</div>';
}

function sentOfferItem(o) {
  var p = Store.product(o.productId); if (!p) return '';
  var what = o.type === 'price' ? 'הצעת ' + priceText(o.amount) + ' במקום ' + priceText(p.price)
    : 'החלפה ב' + esc((Store.product(o.tradeProductId) || {}).name || 'מוצר שלך') + (o.topUp ? ' + ' + priceText(o.topUp) : '');
  var acts = '';
  if (o.status === 'accepted' && !o.ordered) acts = o.type === 'price'
    ? '<a class="btn primary sm" href="checkout.html?id=' + p.id + '&offer=' + o.id + '">לקנות ב-' + priceText(o.final || o.amount) + '</a>'
    : '<button class="btn primary sm" data-trade="' + o.id + '">לשלוח את ההחלפה להורה</button>';
  if (o.status === 'countered' && !o.ordered) acts = '<span class="muted" style="align-self:center">' + esc(p.seller) + ' מציע/ה ' + priceText(o.counter) + '.</span>' +
    '<a class="btn primary sm" href="checkout.html?id=' + p.id + '&offer=' + o.id + '">מסכים/ה, ב-' + priceText(o.counter) + '</a>' +
    '<button class="btn secondary sm" data-drop="' + o.id + '">לוותר</button>';
  if (o.ordered) acts = '<span class="muted">הפכה להזמנה. ראו למעלה.</span>';
  return '<div class="item"><div class="top">' + miniHtml(p, what) + statusHtml(o.status) + '</div>' +
    (o.status === 'sent' ? '<span class="muted">בהדגמה המוכר עונה תוך כ-15 שניות. הדף מתעדכן לבד.</span>' : '') +
    (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div>';
}

function gotOfferItem(o) {
  var p = Store.product(o.productId); if (!p) return '';
  var what = o.type === 'price' ? esc(o.from) + ' מציע/ה ' + priceText(o.amount) + ' (ביקשת ' + priceText(p.price) + ')' : esc(o.from) + ' מציע/ה החלפה';
  var acts = '';
  if (o.status === 'sent') {
    acts = counterOpen[o.id]
      ? '<div class="stepper small" style="flex:1"><button data-cstep="' + o.id + '" data-d="-5" aria-label="פחות 5">−</button><span class="val">' + priceText(counterOpen[o.id]) + '</span><button data-cstep="' + o.id + '" data-d="5" aria-label="עוד 5">+</button></div>' +
        '<button class="btn primary sm" data-csend="' + o.id + '">שולחים הצעה נגדית</button>'
      : '<button class="btn primary sm" data-accept="' + o.id + '">מסכים/ה</button><button class="btn secondary sm" data-counter="' + o.id + '">הצעה נגדית</button><button class="btn secondary sm" data-reject="' + o.id + '">לא, תודה</button>';
  }
  return '<div class="item"><div class="top">' + miniHtml(p, what) + statusHtml(o.status) + '</div>' +
    (o.msg ? '<span class="muted">"' + esc(o.msg) + '"</span>' : '') +
    (o.status === 'countered' ? '<span class="muted">הצעת ' + priceText(o.counter) + '. מחכים לתשובה.</span>' : '') +
    (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div>';
}

function productItem(p) {
  var key = p.reserved ? 'reserved' : (p.approved ? 'listing_ok' : 'listing_wait');
  return '<a class="item" href="product.html?id=' + p.id + '"><div class="top">' + miniHtml(p, priceText(p.price) + ' · ' + esc(p.cond)) + statusHtml(key) + '</div></a>';
}

function section(title, items, emptyText) {
  return '<div class="panel"><h2>' + title + '</h2>' + (items.length ? '<div class="list">' + items.join('') + '</div>' : '<div class="empty-sm">' + emptyText + '</div>') + '</div>';
}

function render() {
  if (!user || !user.verified) {
    view.innerHTML = '<div class="narrow"><h1 class="page-title">עוד לא נרשמת</h1><p class="page-sub">בלי הרשמה אפשר רק להסתכל. עם הרשמה (וגם הורה) אפשר לקנות, למכור ולהחליף.</p>' +
      '<div class="actions" style="margin-bottom:28px"><a class="btn primary" href="register.html">להירשם</a><a class="btn secondary" href="index.html">להמשיך להסתכל</a></div></div>';
    return;
  }
  Store.simulateSellerReplies();
  var orders = Store.orders();
  var offers = Store.offers();
  var mine = Store.myProducts();
  var waitOrders = orders.filter(function (o) { return o.status === 'waiting'; });
  var waitListings = mine.filter(function (p) { return !p.approved; });

  var parent = '<div class="panel parent-zone"><h2>אזור הורה (הדגמה)</h2><p style="margin:0 0 12px">באפליקציה האמיתית ' + esc(user.parent.name) + ' מאשר/ת מהטלפון. כאן אפשר לנסות את זה.</p>' +
    (waitOrders.length || waitListings.length ? '<div class="list">' +
      waitOrders.map(function (o) { var p = Store.product(o.productId); return p ? '<div class="item"><div class="top">' + miniHtml(p, 'קנייה ב-' + priceText(o.price + o.fee)) + '</div><div class="acts"><button class="btn primary sm" data-papprove="' + o.id + '">לאשר קנייה</button><button class="btn secondary sm" data-pdecline="' + o.id + '">לא לאשר</button></div></div>' : ''; }).join('') +
      waitListings.map(function (p) { return '<div class="item"><div class="top">' + miniHtml(p, 'מוצר חדש למכירה ב-' + priceText(p.price)) + '</div><div class="acts"><button class="btn primary sm" data-plist="' + p.id + '">לאשר פרסום</button></div></div>'; }).join('') +
    '</div>' : '<div class="empty-sm" style="background:#fff">אין כרגע מה לאשר.</div>') + '</div>';

  view.innerHTML =
    '<h1 class="page-title">היי ' + esc(user.name) + '</h1><p class="page-sub">בן/בת ' + esc(user.age) + ' · הורה: ' + esc(user.parent.name) + ', <bdi dir="ltr">' + maskPhone(user.parent.phone) + '</bdi></p>' +
    '<div class="two-col"><div>' +
      parent +
      section('ההזמנות שלי', orders.map(orderItem), 'עוד לא קנית כלום. <a class="link" href="index.html">לך תמצא משהו כמעט חדש</a>') +
      section('הצעות ששלחתי', offers.filter(function (o) { return !o.toMe; }).map(sentOfferItem), 'עוד לא הצעת על שום דבר.') +
    '</div><div>' +
      section('הצעות שקיבלתי', offers.filter(function (o) { return o.toMe; }).map(gotOfferItem), 'אין הצעות חדשות.') +
      section('המוצרים שלי', mine.map(productItem), 'עוד לא העלית מוצר. <a class="link" href="sell.html">למכור משהו</a>') +
      '<div class="panel"><h2>הגדרות</h2><div class="acts" style="display:flex;gap:10px;flex-wrap:wrap">' +
        '<button class="btn secondary sm" id="logout">יציאה</button><button class="btn secondary sm" id="reset">איפוס נתוני ההדגמה</button></div>' +
        '<p class="muted" id="reset-note" style="margin:10px 0 0" hidden>בטוח? זה מוחק הזמנות, הצעות ומוצרים שהעלית. <button class="link" id="reset-yes">כן, לאפס</button></p></div>' +
    '</div></div>';
}

view.addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  var d = b.dataset;
  if (d.papprove) { Store.updateOrder(d.papprove, { status: 'approved' }); toast('אושר! עכשיו נפגשים במועד.'); }
  else if (d.pdecline) { Store.updateOrder(d.pdecline, { status: 'cancelled' }); toast('ההזמנה בוטלה.'); }
  else if (d.plist) { Store.updateProduct(d.plist, { approved: true }); toast('המוצר באוויר!'); }
  else if (d.cancel) { Store.updateOrder(d.cancel, { status: 'cancelled' }); }
  else if (d.got) { Store.updateOrder(d.got, { status: 'done' }); }
  else if (d.rate) { draft[d.rate] = Number(d.n); }
  else if (d.sendrate) {
    var o = Store.order(d.sendrate), p = Store.product(o.productId), c = document.getElementById('rc-' + o.id);
    Store.addRating({ seller: p.seller, stars: draft[o.id], comment: c ? c.value.trim() : '', orderId: o.id });
    Store.updateOrder(o.id, { rated: draft[o.id] }); toast('תודה! הדירוג עוזר לכולם.');
  }
  else if (d.trade) {
    var of = Store.offers().find(function (x) { return x.id === Number(d.trade); });
    Store.addOrder({ productId: of.productId, method: 'pickup', slot: nextSchoolDays(1)[0] + ', 10:15', address: null, price: of.topUp || 0, fee: 0, offerId: of.id, trade: of.tradeProductId, rated: false });
    Store.updateProduct(of.tradeProductId, { reserved: true });
    Store.updateOffer(of.id, { ordered: true }); toast('נשלח להורים לאישור.');
  }
  else if (d.drop) { Store.updateOffer(d.drop, { status: 'rejected' }); }
  else if (d.accept) { Store.updateOffer(d.accept, { status: 'accepted' }); toast('אישרת. הקונה יקבל הודעה.'); }
  else if (d.reject) { Store.updateOffer(d.reject, { status: 'rejected' }); }
  else if (d.counter) { var x = Store.offers().find(function (y) { return y.id === Number(d.counter); }); var pp = Store.product(x.productId); counterOpen[x.id] = Math.round((x.amount + pp.price) / 2 / 5) * 5; }
  else if (d.cstep) { counterOpen[d.cstep] = Math.max(5, counterOpen[d.cstep] + Number(d.d)); }
  else if (d.csend) { Store.updateOffer(d.csend, { status: 'countered', counter: counterOpen[d.csend] }); delete counterOpen[d.csend]; toast('ההצעה הנגדית נשלחה.'); }
  else if (b.id === 'logout') { Store.logout(); location.href = 'index.html'; return; }
  else if (b.id === 'reset') { document.getElementById('reset-note').hidden = false; return; }
  else if (b.id === 'reset-yes') { Store.reset(); location.href = 'index.html'; return; }
  else return;
  render();
});

render();
// בודק כל כמה שניות אם המוכר ענה להצעה (הדמיה)
setInterval(function () {
  var before = JSON.stringify(Store.offers());
  Store.simulateSellerReplies();
  if (JSON.stringify(Store.offers()) !== before && !document.activeElement.matches('textarea, input')) render();
}, 4000);
