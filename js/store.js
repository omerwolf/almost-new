// store.js: כל הנתונים של האתר נשמרים כאן, ב-localStorage של הדפדפן.
// בשלב הענן מחליפים רק את הקובץ הזה בשירות כמו Firebase או Supabase.
var Store = (function () {
  var P = 'an_';

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(P + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(P + key, JSON.stringify(val)); return true; }
    catch (e) { return false; } // למשל כשהזיכרון של הדפדפן מלא בגלל תמונות
  }
  function nextId(list) { return list.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; }
  function now() { return Date.now(); }

  // ---------- התחלה: טעינת נתוני ההדגמה בפעם הראשונה ----------
  function seed() {
    if (load('seeded', false)) return;
    save('products', PRODUCTS.map(function (p) {
      return Object.assign({ count: 8 + (p.id * 3) % 17, approved: true, reserved: false }, p);
    }));
    save('orders', []);
    save('ratings', []);
    // הצעה לדוגמה שמחכה לך על העכבר (המוצר שלך)
    save('offers', [{ id: 1, productId: 7, type: 'price', amount: 30, msg: 'אפשר לאסוף מחר בהפסקה?', from: 'יונתן מ.', toMe: true, status: 'sent', createdAt: now() }]);
    save('seeded', true);
  }
  seed();

  // ---------- משתמש ----------
  function user() { return load('user', null); }
  function setUser(u) { save('user', u); }
  function logout() { try { localStorage.removeItem(P + 'user'); } catch (e) {} }
  function myName() { var u = user(); return u ? u.name : 'אני'; }

  // ---------- מוצרים ----------
  function products() { return load('products', []); }
  function product(id) { return products().find(function (p) { return p.id === Number(id); }); }
  function saveProducts(list) { return save('products', list); }
  function updateProduct(id, changes) {
    var list = products();
    var p = list.find(function (x) { return x.id === Number(id); });
    if (p) { Object.assign(p, changes); saveProducts(list); }
    return p;
  }
  function addProduct(data) {
    var list = products();
    var p = Object.assign({
      id: nextId(list), seller: myName(), mine: true, rating: 0, count: 0,
      tint: '#FFFFFF', approved: false, reserved: false, createdAt: now()
    }, data);
    list.unshift(p);
    if (!saveProducts(list)) return null;
    return p;
  }
  function myProducts() { return products().filter(function (p) { return p.mine; }); }

  // ---------- דירוג מוכרים ----------
  function ratings() { return load('ratings', []); }
  function addRating(r) { var l = ratings(); r.id = nextId(l); r.createdAt = now(); l.push(r); save('ratings', l); }
  // ממוצע של הדירוג ההתחלתי יחד עם הדירוגים החדשים
  function sellerRating(p) {
    var mine = ratings().filter(function (r) { return r.seller === p.seller; });
    var sum = (p.rating || 0) * (p.count || 0) + mine.reduce(function (s, r) { return s + r.stars; }, 0);
    var n = (p.count || 0) + mine.length;
    return { avg: n ? sum / n : 0, count: n };
  }

  // ---------- הזמנות ----------
  function orders() { return load('orders', []); }
  function order(id) { return orders().find(function (o) { return o.id === Number(id); }); }
  function addOrder(o) {
    var l = orders();
    o.id = nextId(l) + 1040; // מספר הזמנה שנראה אמיתי
    o.status = 'waiting';     // מחכה לאישור הורה
    o.createdAt = now();
    l.unshift(o); save('orders', l);
    updateProduct(o.productId, { reserved: true });
    return o;
  }
  function updateOrder(id, changes) {
    var l = orders(); var o = l.find(function (x) { return x.id === Number(id); });
    if (o) { Object.assign(o, changes); save('orders', l); }
    if (o && changes.status === 'cancelled') updateProduct(o.productId, { reserved: false });
    return o;
  }

  // ---------- הצעות ----------
  function offers() { return load('offers', []); }
  function addOffer(o) {
    var l = offers(); o.id = nextId(l); o.status = 'sent'; o.createdAt = now(); o.toMe = false; o.from = myName();
    l.unshift(o); save('offers', l); return o;
  }
  function updateOffer(id, changes) {
    var l = offers(); var o = l.find(function (x) { return x.id === Number(id); });
    if (o) { Object.assign(o, changes); save('offers', l); }
    return o;
  }
  // הדמיה: המוכר עונה להצעה שלך כ-15 שניות אחרי שנשלחה
  function simulateSellerReplies() {
    var l = offers(); var changed = false;
    l.forEach(function (o) {
      if (o.toMe || o.status !== 'sent' || now() - o.createdAt < 15000) return;
      var p = product(o.productId); if (!p) return;
      if (o.type === 'price') {
        if (o.amount >= p.price * 0.85) { o.status = 'accepted'; o.final = o.amount; }
        else { o.status = 'countered'; o.counter = Math.round((o.amount + p.price) / 2 / 5) * 5; }
      } else {
        var mineP = product(o.tradeProductId);
        var value = (mineP ? mineP.price : 0) + (o.topUp || 0);
        o.status = value >= p.price * 0.8 ? 'accepted' : 'rejected';
      }
      o.repliedAt = now(); changed = true;
    });
    if (changed) save('offers', l);
  }

  // ---------- מחיר מומלץ לפי מוצרים דומים שנמכרו ----------
  function similarSold(cat, name) {
    var words = (name || '').split(/[\s,]+/).filter(function (w) { return w.length > 2; });
    var sameCat = SOLD.filter(function (s) { return s.cat === cat; });
    var scored = sameCat.map(function (s) {
      var score = words.filter(function (w) { return s.name.includes(w); }).length;
      return { s: s, score: score };
    }).sort(function (a, b) { return b.score - a.score; });
    var list = scored.slice(0, 3).map(function (x) { return x.s; });
    if (!list.length) return null;
    var avg = list.reduce(function (t, s) { return t + s.price; }, 0) / list.length;
    return { list: list, avg: Math.round(avg), low: Math.round(avg * 0.9 / 5) * 5, high: Math.round(avg * 1.05 / 5) * 5 };
  }

  // ---------- המלצות לפי קניות קודמות ----------
  function recommended() {
    var cats = orders().map(function (o) { var p = product(o.productId); return p && p.cat; }).filter(Boolean);
    var bought = orders().map(function (o) { return o.productId; });
    var pool = products().filter(function (p) { return !p.mine && !p.reserved && bought.indexOf(p.id) < 0; });
    if (cats.length) {
      var picks = pool.filter(function (p) { return cats.indexOf(p.cat) >= 0; });
      if (picks.length) return { reason: 'לפי מה שקנית: ' + cats[0], list: picks.slice(0, 4) };
    }
    return { reason: 'המוכרים עם הדירוג הכי גבוה', list: pool.sort(function (a, b) { return b.rating - a.rating; }).slice(0, 4) };
  }

  function reset() {
    try {
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf(P) === 0) localStorage.removeItem(k); });
    } catch (e) {}
  }

  return {
    user: user, setUser: setUser, logout: logout, myName: myName,
    products: products, product: product, updateProduct: updateProduct, addProduct: addProduct, myProducts: myProducts,
    ratings: ratings, addRating: addRating, sellerRating: sellerRating,
    orders: orders, order: order, addOrder: addOrder, updateOrder: updateOrder,
    offers: offers, addOffer: addOffer, updateOffer: updateOffer, simulateSellerReplies: simulateSellerReplies,
    similarSold: similarSold, recommended: recommended, reset: reset
  };
})();
