// העלאת מוצר למכירה
var user = requireUser();
var view = document.getElementById('view');
var MAX_PHOTOS = 6;
var f = { photos: [], name: '', desc: '', flaw: '', cat: '', cond: 'כמעט חדש', price: '', trade: true };
var errors = {};

// מקטין תמונה ל-800 פיקסלים כדי שלא תמלא את הזיכרון של הדפדפן
function shrink(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, 800 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function fieldErr(k) { return errors[k] ? '<span class="err">' + errors[k] + '</span>' : ''; }
function cls(k) { return 'field' + (errors[k] ? ' invalid' : ''); }

function soldHtml() {
  if (!f.cat) return '<span class="hint">בחרו קטגוריה ונראה לכם מחירים של דברים דומים שנמכרו.</span>';
  var s = Store.similarSold(f.cat, f.name);
  if (!s) return '';
  return '<div class="sold-box" style="margin:6px 0 0"><h3>דומים שנמכרו לאחרונה</h3>' +
    s.list.map(function (x) { return '<div class="line"><span>' + esc(x.name) + '</span><b class="price-font">' + priceText(x.price) + '</b></div>'; }).join('') +
    '<div class="rec">מחיר מומלץ: ' + priceText(s.low) + ' עד ' + priceText(s.high) + '</div></div>';
}

function render() {
  if (!user) return;
  view.innerHTML =
    '<h1 class="page-title">מוכרים משהו?</h1><p class="page-sub">כמה שיותר תמונות, ותגידו את הפגם לפני שישאלו. ככה מוכרים מהר.</p>' +
    '<form class="two-col" id="form" novalidate><div>' +
      '<div class="panel"><h2>תמונות</h2>' +
        '<div class="photos">' +
          (f.photos.length < MAX_PHOTOS ? '<label class="photo-add"><input type="file" id="files" accept="image/*" multiple><span style="font-size:26px;line-height:1">+</span>הוספה</label>' : '') +
          f.photos.map(function (src, i) {
            return '<div class="photo"><img src="' + src + '" alt="תמונה ' + (i + 1) + '">' + (i === 0 ? '<span class="first">ראשית</span>' : '') +
              '<button type="button" data-del="' + i + '" aria-label="מחיקת תמונה ' + (i + 1) + '">×</button></div>';
          }).join('') +
        '</div>' +
        '<p class="muted" style="margin:10px 0 0">' + f.photos.length + ' מתוך ' + MAX_PHOTOS + '. חזית, גב, תווית והפגם. באור יום, בלי פלאש.</p>' + fieldErr('photos') +
      '</div>' +
      '<div class="panel"><h2>מה מוכרים</h2>' +
        '<div class="' + cls('name') + '"><label for="name">שם המוצר</label><input class="input" id="name" maxlength="60" value="' + esc(f.name) + '" placeholder="למשל: נעלי נייק, מידה 40">' + fieldErr('name') + '</div>' +
        '<div class="' + cls('desc') + '"><label for="desc">תיאור</label><textarea class="textarea" id="desc" maxlength="400" placeholder="מה זה, כמה השתמשת, מה כלול">' + esc(f.desc) + '</textarea>' + fieldErr('desc') + '</div>' +
        '<div class="field"><label for="flaw">הערה כנה: מה הפגם?</label><input class="input" id="flaw" maxlength="120" value="' + esc(f.flaw) + '" placeholder="למשל: שריטה קטנה בידית. עדיין מציאה."><span class="hint">אין פגם? אפשר להשאיר ריק.</span></div>' +
      '</div>' +
    '</div><div>' +
      '<div class="panel"><h2>פרטים</h2>' +
        '<div class="' + cls('cat') + '"><label for="cat">קטגוריה</label><select class="select" id="cat"><option value="">בחרו קטגוריה</option>' +
          CATEGORIES.slice(1).map(function (c) { return '<option' + (f.cat === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' + fieldErr('cat') + '</div>' +
        '<div class="field"><span class="label-text">מצב</span><div class="choices">' +
          CONDITIONS.map(function (c) { return '<button type="button" class="choice" data-cond="' + c + '" aria-pressed="' + (f.cond === c) + '">' + c + '</button>'; }).join('') + '</div></div>' +
        '<div class="' + cls('price') + '"><label for="price">מחיר בשקלים</label><input class="input" id="price" type="number" inputmode="numeric" min="1" max="20000" value="' + esc(f.price) + '" placeholder="180">' + fieldErr('price') +
          '<div id="sold">' + soldHtml() + '</div></div>' +
        '<label class="check"><input type="checkbox" id="trade"' + (f.trade ? ' checked' : '') + '>אפשר גם להחלפה במוצר אחר</label>' +
      '</div>' +
      (Object.keys(errors).length ? '<div class="error-box">כמעט! חסרים כמה פרטים, סימנו אותם.</div>' : '') +
      '<button class="btn primary" type="submit" style="width:100%;margin-bottom:10px">מעלים, ושולחים להורה לאישור</button>' +
      '<p class="muted" style="margin:0 6px 28px 0">המוצר יופיע לכולם אחרי שהורה יאשר אותו.</p>' +
    '</div></form>';
}

function validate() {
  errors = {};
  if (!f.photos.length) errors.photos = 'צריך לפחות תמונה אחת.';
  if (f.name.trim().length < 3) errors.name = 'שם קצר מדי.';
  if (f.desc.trim().length < 10) errors.desc = 'עוד כמה מילים, בבקשה.';
  if (!f.cat) errors.cat = 'בחרו קטגוריה.';
  var n = Number(f.price);
  if (!n || n < 1 || n > 20000) errors.price = 'מחיר בין 1 ל-20,000 ₪.';
  return !Object.keys(errors).length;
}

view.addEventListener('input', function (e) {
  var id = e.target.id;
  if (id in f && id !== 'photos' && id !== 'trade') f[id] = e.target.value;
  if (id === 'name' || id === 'cat') document.getElementById('sold').innerHTML = soldHtml();
});
view.addEventListener('change', function (e) {
  if (e.target.id === 'cat') { f.cat = e.target.value; document.getElementById('sold').innerHTML = soldHtml(); }
  if (e.target.id === 'trade') f.trade = e.target.checked;
  if (e.target.id === 'files') {
    var files = Array.prototype.slice.call(e.target.files, 0, MAX_PHOTOS - f.photos.length);
    Promise.all(files.map(shrink)).then(function (srcs) {
      f.photos = f.photos.concat(srcs); delete errors.photos; render();
    }).catch(function () { toast('את התמונה הזו לא הצלחנו לפתוח. נסו אחרת.'); });
  }
});
view.addEventListener('click', function (e) {
  var d = e.target.closest('[data-del]');
  if (d) { f.photos.splice(Number(d.dataset.del), 1); render(); return; }
  var c = e.target.closest('[data-cond]');
  if (c) { f.cond = c.dataset.cond; render(); }
});
view.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!validate()) { render(); window.scrollTo(0, 0); return; }
  var p = Store.addProduct({
    name: f.name.trim(), desc: f.desc.trim(), flaw: f.flaw.trim(), cat: f.cat, cond: f.cond,
    price: Math.round(Number(f.price)), trade: f.trade, photos: f.photos
  });
  if (!p) { toast('הזיכרון של הדפדפן מלא. נסו פחות תמונות.'); return; }
  location.href = 'product.html?id=' + p.id + '&new=1';
});
render();
