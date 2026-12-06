// עמוד מוצר: product.html?id=3
var p = Store.product(param('id'));
var view = document.getElementById('view');

function render() {
  if (!p) {
    view.innerHTML = '<div class="empty">אופס, המוצר הזה לא נמצא. <a class="link" href="index.html">חזרה לכל המוצרים</a></div>';
    return;
  }
  document.title = 'כמעט חדש: ' + p.name;
  var r = Store.sellerRating(p);
  var photos = (p.photos && p.photos.length) ? p.photos : [imgSrc(p)];
  var sold = Store.similarSold(p.cat, p.name);

  var priceNote = '';
  if (sold) {
    var verdict = p.price <= sold.high ? 'המחיר הוגן.' : 'המחיר קצת גבוה. שווה להציע פחות.';
    priceNote = '<div class="sold-box"><h3>דומים שנמכרו לאחרונה</h3>' +
      sold.list.map(function (s) { return '<div class="line"><span>' + esc(s.name) + '</span><b class="price-font">' + priceText(s.price) + '</b></div>'; }).join('') +
      '<div class="rec">ממוצע ' + priceText(sold.avg) + '. ' + verdict + '</div></div>';
  }

  var actions;
  if (p.mine) {
    actions = '<div class="notice">זה המוצר שלך. ' + (p.approved ? 'הוא באוויר וכולם רואים אותו.' : 'הוא מחכה לאישור הורה בפרופיל.') + ' <a class="link" href="profile.html">לפרופיל</a></div>';
  } else if (p.reserved) {
    actions = '<div class="notice" style="background:#F3F3EE">המוצר שמור לקונה אחר. אולי יתפנה, תבדקו שוב בקרוב.</div>';
  } else {
    actions = '<div class="actions bar">' +
      '<a class="btn primary" href="checkout.html?id=' + p.id + '">אני רוצה ב-' + priceText(p.price) + '</a>' +
      '<a class="btn secondary" href="offer.html?id=' + p.id + '">להציע מחיר או החלפה</a></div>';
  }

  view.innerHTML =
    '<div class="product">' +
      '<div>' +
        '<div class="gallery" style="background:' + esc(p.tint || '#fff') + '"><img id="main-img" src="' + esc(photos[0]) + '" alt="' + esc(p.name) + '"></div>' +
        (photos.length > 1 ? '<div class="thumbs">' + photos.map(function (src, i) {
          return '<button data-i="' + i + '" aria-label="תמונה ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><img src="' + esc(src) + '" alt=""></button>';
        }).join('') + '</div>' : '') +
      '</div>' +
      '<div>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<div class="price-row">' + stickerHtml(p, true) + '<span class="tag ' + condClass(p.cond) + '">' + esc(p.cond) + '</span>' +
          (p.trade ? '<span class="tag good">אפשר להחלפה</span>' : '') + '</div>' +
        '<p class="desc">' + esc(p.desc) + '</p>' +
        (p.flaw ? '<div class="honest"><b>הערה כנה:</b> ' + esc(p.flaw) + '</div>' : '') +
        priceNote +
        '<div class="seller">' +
          '<div class="avatar">' + esc(p.seller.charAt(0)) + '</div>' +
          '<div class="who"><b>' + esc(p.seller) + '</b><span>' + (r.count ? '★ ' + r.avg.toFixed(1) + ' · ' + r.count + ' דירוגים של קונים' : 'מוכר חדש, עוד אין דירוגים') + '</span></div>' +
          '<span class="tag parent">הורה מאשר</span>' +
        '</div>' +
        actions +
      '</div>' +
    '</div>';

  var thumbs = view.querySelector('.thumbs');
  if (thumbs) thumbs.addEventListener('click', function (e) {
    var b = e.target.closest('[data-i]'); if (!b) return;
    document.getElementById('main-img').src = photos[Number(b.dataset.i)];
    thumbs.querySelectorAll('button').forEach(function (x) { x.removeAttribute('aria-current'); });
    b.setAttribute('aria-current', 'true');
  });
}
render();
if (param('new') && p) toast('המוצר עלה! עכשיו הורה צריך לאשר אותו בפרופיל.');
