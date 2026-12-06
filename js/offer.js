// הצעת מחיר או החלפה: offer.html?id=3
var user = requireUser();
var p = Store.product(param('id'));
var view = document.getElementById('view');
var st = { mode: 'price', amount: 0, msg: '', pick: null, topUp: 0, sent: null };

if (p) st.amount = Math.max(10, Math.round(p.price * 0.85 / 10) * 10);

function myItems() { return Store.myProducts().filter(function (x) { return !x.reserved; }); }

function render() {
  if (!user) return;
  if (!p || p.mine) { view.innerHTML = '<div class="empty">אי אפשר להציע על המוצר הזה. <a class="link" href="index.html">לכל המוצרים</a></div>'; return; }

  if (st.sent) {
    view.innerHTML = '<div class="narrow"><div class="success-icon"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#15131A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h1 class="page-title">ההצעה יצאה!</h1><p class="page-sub">' + esc(p.seller) + ' יקבל אותה ויענה. נעדכן אותך בפרופיל, וגם ההורים יקבלו הודעה.</p>' +
      '<div class="panel">' + miniHtml(p, st.sent.type === 'price' ? 'הצעת ' + priceText(st.sent.amount) + ' במקום ' + priceText(p.price) : 'הצעת החלפה' + (st.sent.topUp ? ' + ' + priceText(st.sent.topUp) : '')) + '</div>' +
      '<div class="actions" style="margin:0 6px 28px 0"><a class="btn primary" href="profile.html">לראות את ההצעות שלי</a><a class="btn secondary" href="index.html">חזרה לחיפוש</a></div></div>';
    return;
  }

  var pct = Math.round((1 - st.amount / p.price) * 100);
  var items = myItems();
  var chosen = items.find(function (x) { return x.id === st.pick; });
  var tradeValue = (chosen ? chosen.price : 0) + st.topUp;
  var gap = p.price - tradeValue;

  var priceTab =
    '<div class="field"><span class="label-text">כמה להציע?</span>' +
      '<div class="stepper"><button data-step="-10" aria-label="להוריד 10 שקלים"' + (st.amount <= 10 ? ' disabled' : '') + '>−</button>' +
      '<span class="val">' + priceText(st.amount) + '</span>' +
      '<button data-step="10" aria-label="להוסיף 10 שקלים"' + (st.amount >= p.price ? ' disabled' : '') + '>+</button></div>' +
      '<span class="hint">' + (st.amount >= p.price ? 'זה המחיר המלא. אפשר פשוט לקנות.' : 'פחות ב-' + pct + '% מהמחיר. ' + (pct > 30 ? 'זה חתוך, אבל לנסות זה בחינם.' : 'הצעה סבירה.')) + '</span></div>' +
    '<div class="field"><label for="msg">הודעה למוכר (לא חובה)</label><textarea class="textarea" id="msg" maxlength="200" placeholder="למשל: אפשר לאסוף ביום שלישי בהפסקה?">' + esc(st.msg) + '</textarea></div>';

  var tradeTab = items.length
    ? '<div class="field"><span class="label-text">מה את/ה מציע/ה בתמורה?</span><div class="pick-list">' + items.map(function (x) {
        return '<button class="pick" data-pick="' + x.id + '" aria-pressed="' + (st.pick === x.id) + '"><span class="dot"></span>' + miniHtml(x, priceText(x.price) + ' · ' + esc(x.cond)) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="field"><span class="label-text">תוספת כסף (לא חובה)</span>' +
        '<div class="stepper small"><button data-top="-10" aria-label="להוריד 10 שקלים"' + (st.topUp <= 0 ? ' disabled' : '') + '>−</button>' +
        '<span class="val">' + priceText(st.topUp) + '</span><button data-top="10" aria-label="להוסיף 10 שקלים">+</button></div>' +
        '<span class="hint">' + (chosen ? 'שווי ההצעה ' + priceText(tradeValue) + '. ' + (gap > 0 ? 'חסרים ' + priceText(gap) + ' למחיר המוצר.' : 'זה מכסה את המחיר. דיל!') : 'בחרו מוצר שלכם קודם.') + '</span></div>'
    : '<div class="empty-sm" style="margin-bottom:14px">עוד אין לך מוצרים להחלפה. <a class="link" href="sell.html">להעלות מוצר</a></div>';

  view.innerHTML =
    '<h1 class="page-title">להציע מחיר או החלפה</h1><p class="page-sub">המוכר יכול להסכים, לסרב או להציע מחיר אחר.</p>' +
    '<div class="narrow">' +
      '<div class="panel">' + miniHtml(p, 'המחיר המבוקש: ' + priceText(p.price)) + '</div>' +
      '<div class="tabs" role="tablist">' +
        '<button class="tab" role="tab" data-mode="price" aria-selected="' + (st.mode === 'price') + '">הצעת מחיר</button>' +
        '<button class="tab" role="tab" data-mode="trade" aria-selected="' + (st.mode === 'trade') + '">הצעת החלפה</button></div>' +
      (st.mode === 'price' ? priceTab : tradeTab) +
      (st.error ? '<div class="error-box">' + st.error + '</div>' : '') +
      '<button class="btn primary" id="send" style="width:100%;margin-bottom:28px">שולחים הצעה</button>' +
    '</div>';
}

view.addEventListener('click', function (e) {
  var t = e.target.closest('button'); if (!t) return;
  if (t.dataset.mode) { st.mode = t.dataset.mode; st.error = ''; }
  else if (t.dataset.step) st.amount = Math.min(p.price, Math.max(10, st.amount + Number(t.dataset.step)));
  else if (t.dataset.top) st.topUp = Math.max(0, st.topUp + Number(t.dataset.top));
  else if (t.dataset.pick) { st.pick = Number(t.dataset.pick); st.error = ''; }
  else if (t.id === 'send') {
    if (st.mode === 'trade' && !st.pick) { st.error = 'בחרו איזה מוצר שלכם מציעים.'; render(); return; }
    if (st.mode === 'price' && st.amount >= p.price) { location.href = 'checkout.html?id=' + p.id; return; }
    st.sent = Store.addOffer(st.mode === 'price'
      ? { productId: p.id, type: 'price', amount: st.amount, msg: st.msg.trim() }
      : { productId: p.id, type: 'trade', tradeProductId: st.pick, topUp: st.topUp });
  } else return;
  render();
});
view.addEventListener('input', function (e) { if (e.target.id === 'msg') st.msg = e.target.value; });
render();
