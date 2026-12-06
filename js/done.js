// אישור הזמנה: done.html?order=1041
var o = Store.order(param('order'));
var view = document.getElementById('view');

if (!o) {
  view.innerHTML = '<div class="empty" style="margin-top:24px">לא מצאנו את ההזמנה. <a class="link" href="profile.html">להזמנות שלי</a></div>';
} else {
  var p = Store.product(o.productId);
  view.innerHTML =
    '<div class="narrow">' +
      '<div class="success-icon"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#15131A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h1 class="page-title">ההזמנה נקלטה!</h1>' +
      '<p class="page-sub">הורה צריך להגיד כן קודם. שלחנו לו הודעה עם כל הפרטים.</p>' +
      '<div class="panel">' +
        (p ? miniHtml(p, 'הזמנה מספר ' + o.id) : '') +
        '<div class="sum" style="margin-top:14px">' +
          '<div class="line"><span>מסירה</span><span>' + (o.method === 'pickup' ? 'בבית הספר, ' + esc(o.slot) : 'משלוח ל' + esc(o.address)) + '</span></div>' +
          '<div class="line total"><span>סך הכול</span><span class="price-font">' + priceText(o.price + o.fee) + '</span></div>' +
        '</div>' +
        '<p style="margin:12px 0 0">' + statusHtml(o.status) + '</p>' +
      '</div>' +
      '<div class="panel"><h3>מה עכשיו?</h3><ol style="margin:0;padding-inline-start:20px;line-height:1.8">' +
        '<li>ההורה מאשר את ההזמנה (בפרופיל יש אזור הורה להדגמה).</li>' +
        '<li>נפגשים במועד ומקבלים את המוצר.</li>' +
        '<li>מסמנים "קיבלתי" ומדרגים את המוכר.</li></ol></div>' +
      '<div class="actions" style="margin:0 6px 28px 0"><a class="btn primary" href="profile.html">להזמנות שלי</a><a class="btn secondary" href="index.html">להמשיך לחפש</a></div>' +
    '</div>';
}
