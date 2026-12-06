// צ'ק-אאוט: checkout.html?id=3 (ואחרי הצעה שהתקבלה: &offer=5)
var user = requireUser();
var p = Store.product(param('id'));
var offer = param('offer') ? Store.offers().find(function (o) { return o.id === Number(param('offer')); }) : null;
var view = document.getElementById('view');
var SHIP_FEE = 20;
var slots = nextSchoolDays(3).map(function (d, i) { return d + ', ' + ['10:15', '12:30', '10:15'][i]; });
var st = { method: 'pickup', slot: 0, address: '', error: '' };

function basePrice() { return offer && offer.status === 'accepted' ? (offer.final || offer.amount) : (offer && offer.status === 'countered' ? offer.counter : p.price); }

function render() {
  if (!user) return;
  if (!p) { view.innerHTML = '<div class="empty">המוצר לא נמצא. <a class="link" href="index.html">לכל המוצרים</a></div>'; return; }
  if (p.reserved || p.mine) {
    view.innerHTML = '<div class="empty">' + (p.mine ? 'אי אפשר לקנות מוצר של עצמך.' : 'המוצר כבר שמור לקונה אחר.') + ' <a class="link" href="index.html">לכל המוצרים</a></div>';
    return;
  }
  var fee = st.method === 'ship' ? SHIP_FEE : 0;
  var price = basePrice();
  view.innerHTML =
    '<h1 class="page-title">סיכום והזמנה</h1><p class="page-sub">עוד רגע זה שלך. רק צריך שהורה יגיד כן.</p>' +
    '<div class="two-col"><div>' +
      '<div class="panel">' + miniHtml(p) + '</div>' +
      '<div class="panel"><h2>איך מקבלים את המוצר?</h2><div class="choices">' +
        '<button class="choice big" data-method="pickup" aria-pressed="' + (st.method === 'pickup') + '">איסוף בבית הספר<small>בחינם, בהפסקה</small></button>' +
        '<button class="choice big" data-method="ship" aria-pressed="' + (st.method === 'ship') + '">משלוח הביתה<small>' + priceText(SHIP_FEE) + ' (להדגמה)</small></button>' +
      '</div>' +
      (st.method === 'pickup'
        ? '<h3 style="margin-top:16px">מתי נוח?</h3><div class="choices">' + slots.map(function (s, i) {
            return '<button class="choice" data-slot="' + i + '" aria-pressed="' + (st.slot === i) + '">' + s + '</button>';
          }).join('') + '</div><p class="muted" style="margin:12px 0 0">נפגשים ליד חדר המזכירות. ההורים של שניכם מקבלים את המועד.</p>'
        : '<div class="field" style="margin-top:16px"><label for="addr">כתובת למשלוח</label><input class="input" id="addr" value="' + esc(st.address) + '" placeholder="רחוב, מספר ועיר" autocomplete="street-address">' +
          '<span class="hint">הכתובת עוברת למוכר רק אחרי שהורה מאשר.</span></div>') +
      '</div>' +
    '</div><div>' +
      '<div class="panel"><h2>כמה זה יוצא</h2><div class="sum">' +
        '<div class="line"><span>' + (price !== p.price ? 'מחיר אחרי הצעה' : 'המוצר') + '</span><span class="price-font">' + priceText(price) + '</span></div>' +
        '<div class="line"><span>' + (st.method === 'ship' ? 'משלוח' : 'איסוף') + '</span><span class="price-font">' + (fee ? priceText(fee) : 'חינם') + '</span></div>' +
        '<div class="line total"><span>סך הכול</span><span class="price-font">' + priceText(price + fee) + '</span></div>' +
      '</div><p class="muted" style="margin:12px 0 0">אין תשלום באתר. ההורים מסדרים את התשלום ביניהם.</p></div>' +
      (st.error ? '<div class="error-box">' + st.error + '</div>' : '') +
      '<button class="btn primary" id="confirm" style="width:100%;margin-bottom:24px">שולחים להורה לאישור</button>' +
    '</div></div>';
}

view.addEventListener('click', function (e) {
  var m = e.target.closest('[data-method]');
  if (m) { st.method = m.dataset.method; st.error = ''; render(); return; }
  var s = e.target.closest('[data-slot]');
  if (s) { st.slot = Number(s.dataset.slot); render(); return; }
  if (e.target.id === 'confirm') {
    if (st.method === 'ship' && st.address.trim().length < 5) { st.error = 'חסרה כתובת למשלוח.'; render(); return; }
    var price = basePrice();
    var o = Store.addOrder({
      productId: p.id, method: st.method, slot: st.method === 'pickup' ? slots[st.slot] : null,
      address: st.method === 'ship' ? st.address.trim() : null, price: price,
      fee: st.method === 'ship' ? SHIP_FEE : 0, offerId: offer ? offer.id : null, rated: false
    });
    if (offer) Store.updateOffer(offer.id, { ordered: true });
    location.href = 'done.html?order=' + o.id;
  }
});
view.addEventListener('input', function (e) { if (e.target.id === 'addr') st.address = e.target.value; });
render();
