(function () {
  "use strict";
  var $app = document.getElementById("app"), TOKEN = null;
  try { TOKEN = sessionStorage.getItem("sm_admin"); } catch (e) {}
  var S = { tab: "pay", status: "pending", pays: [], users: [], sup: [], supStatus: "open", pendingN: 0, supN: 0, open: {}, q: "" };
  var PLAN = { trial: "تجربة مجانية · 24 ساعة", monthly: "شهر · 50ج", quarterly: "3 شهور · 100ج", manual: "يدوي" };
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function when(ms) { try { return new Date(ms).toLocaleString("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ""; } }
  function toast(m, bad) { var d = document.createElement("div"); d.className = "toast" + (bad ? " bad" : ""); d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function api(method, path, body) {
    return fetch(path, { method: method, headers: Object.assign({ "Content-Type": "application/json" }, TOKEN ? { Authorization: "Bearer " + TOKEN } : {}), body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && TOKEN) { logout(true); throw new Error("expired"); }
        if (!r.ok) throw new Error((j.error && j.error.message) || "حصل خطأ");
        return j;
      });
    });
  }
  function logout(expired) { TOKEN = null; try { sessionStorage.removeItem("sm_admin"); } catch (e) {} render(); if (expired) toast("الجلسة انتهت، سجّل دخول تاني.", true); }
  /* ---------- الدخول ---------- */
  function viewLogin() {
    return '<img class="brand" src="/logo.png" alt="studiQ" style="margin-top:34px"><h1 style="margin:14px 0 6px">لوحة الأدمن</h1><p class="muted">دخول المسؤول فقط.</p><form class="card" data-form="login"><label style="margin-top:0">الإيميل</label><input name="email" type="email" required dir="ltr" autocomplete="username"><label>كلمة السر</label><input name="password" type="password" required dir="ltr" autocomplete="current-password"><button class="btn" style="width:100%;margin-top:14px" type="submit">دخول</button></form>';
  }
  /* ---------- الطلبات ---------- */
  function viewPay() {
    var h = '<div class="row wrapx" style="margin-top:12px">' + [["pending", "قيد المراجعة"], ["approved", "مقبولة"], ["rejected", "مرفوضة"]].map(function (x) { return '<button class="chip' + (S.status === x[0] ? " on" : "") + '" data-act="status" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>";
    if (!S.pays.length) return h + '<div class="card"><p class="muted">مفيش طلبات هنا.</p></div>';
    return h + S.pays.map(function (p) {
      var o = S.open[p.id];
      return '<div class="card"><div class="row between"><b>' + esc(p.name) + '</b><span class="badge ' + (p.status === "approved" ? "ok" : p.status === "rejected" ? "bad" : "warn") + '">' + (p.status === "approved" ? "مقبول" : p.status === "rejected" ? "مرفوض" : "قيد المراجعة") + "</span></div>" +
        '<p class="muted num" style="text-align:start">' + esc(p.email) + "</p>" +
        '<p style="margin-top:6px">' + (PLAN[p.planCode] || esc(p.planCode)) + " — <b>" + p.amount + 'ج</b></p><p class="muted">من رقم: <span class="num">' + esc(p.senderPhone) + "</span> · " + when(p.createdAt) + "</p>" +
        (p.note ? '<p class="muted">ملاحظة: ' + esc(p.note) + "</p>" : "") +
        '<div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="img" data-id="' + p.id + '">' + (o ? "إخفاء الصورة" : "عرض صورة التحويل") + "</button></div>" + (o ? (o === 1 ? '<p class="muted">جاري التحميل…</p>' : '<img class="pic" alt="" src="' + o + '">') : "") +
        (p.status === "pending" ? '<label>سبب الرفض (اختياري)</label><input data-note="' + p.id + '" maxlength="300"><div class="row" style="margin-top:10px"><button class="btn grow" data-act="approve" data-id="' + p.id + '">قبول وتفعيل الاشتراك</button><button class="btn bad" data-act="reject" data-id="' + p.id + '">رفض</button></div>' : "") + "</div>";
    }).join("");
  }
  /* ---------- المشتركين ---------- */
  function viewUsers() {
    var qq = S.q.toLowerCase(), list = S.users.filter(function (u) { return !qq || (u.name + " " + u.email).toLowerCase().indexOf(qq) > -1; });
    var tp = S.temp ? '<div class="card" style="outline:2px solid var(--acc)"><b>كلمة سر مؤقتة لـ ' + esc(S.temp.name) + '</b><p class="muted num" style="text-align:start">' + esc(S.temp.email) + '</p><p class="num" style="font-size:28px;font-weight:800;margin:8px 0;text-align:center;user-select:all">' + esc(S.temp.password) + '</p><p class="muted">ابعتها للطالب (مش هتظهر تاني). أول ما يدخل بيها هيختار كلمة سر جديدة، وأول جهاز يدخل بيها بيتربط بالحساب.</p><div class="row" style="margin-top:10px"><button class="btn grow" data-act="copyTemp">نسخ رسالة جاهزة</button><button class="btn ghost" data-act="tempDone">تمام</button></div></div>' : '';
    return tp + '<input id="uq" placeholder="ابحث بالاسم أو الإيميل" value="' + esc(S.q) + '" style="margin-top:12px">' + (list.length ? list.map(function (u) {
      var s = u.subscription || {}, st = s.active ? (s.trialActive ? '<span class="badge ok">تجربة · ' + s.hoursLeft + " س</span>" : '<span class="badge ok">فاضل ' + s.daysLeft + " يوم</span>") : s.trialExpired ? '<span class="badge bad">تجربة منتهية</span>' : s.expired ? '<span class="badge bad">منتهي</span>' : '<span class="badge">مفيش اشتراك</span>';
      return '<div class="card"><div class="row between"><b>' + esc(u.name) + "</b>" + st + '</div><p class="muted num" style="text-align:start">' + esc(u.email) + '</p><div class="row wrapx" style="margin-top:10px"><button class="btn ghost sm" data-act="grant" data-id="' + u.id + '">+ إضافة أيام</button><button class="btn ghost sm" data-act="reset" data-id="' + u.id + '">فك ربط الجهاز</button><button class="btn ghost sm" data-act="tempPw" data-id="' + u.id + '">نسيت كلمة السر</button></div></div>';
    }).join("") : '<div class="card"><p class="muted">مفيش نتايج.</p></div>');
  }
  /* ---------- الدعم ---------- */
  function viewSup() {
    var h = '<div class="row wrapx" style="margin-top:12px">' + [["open", "مفتوحة"], ["answered", "اتردّ عليها"]].map(function (x) { return '<button class="chip' + (S.supStatus === x[0] ? " on" : "") + '" data-act="supStatus" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>";
    if (!S.sup.length) return h + '<div class="card"><p class="muted">مفيش رسائل.</p></div>';
    return h + S.sup.map(function (m) {
      return '<div class="card"><div class="row between"><b>' + esc(m.subject) + '</b><span class="muted">' + when(m.createdAt) + '</span></div><p class="muted">' + esc(m.name) + ' · <span class="num">' + esc(m.email) + '</span></p><p style="margin-top:6px;white-space:pre-wrap">' + esc(m.message) + "</p>" +
        (m.reply ? '<p class="muted" style="margin-top:8px;white-space:pre-wrap">ردّك: ' + esc(m.reply) + "</p>" : "") +
        (m.status === "open" ? '<label>الرد</label><textarea data-reply="' + m.id + '" maxlength="2000"></textarea><button class="btn sm" style="margin-top:8px" data-act="reply" data-id="' + m.id + '">إرسال الرد</button>' : "") + "</div>";
    }).join("");
  }
  function viewMain() {
    return '<div class="row between" style="margin-top:6px"><h1>لوحة الأدمن</h1><div class="row"><button class="btn ghost sm" data-act="refresh">تحديث</button><button class="btn ghost sm" data-act="logout">خروج</button></div></div>' +
      '<div class="tabs"><button class="' + (S.tab === "pay" ? "on" : "") + '" data-act="tab" data-v="pay">الطلبات' + (S.pendingN ? '<span class="dot">' + S.pendingN + "</span>" : "") + '</button><button class="' + (S.tab === "users" ? "on" : "") + '" data-act="tab" data-v="users">المشتركين</button><button class="' + (S.tab === "sup" ? "on" : "") + '" data-act="tab" data-v="sup">الدعم' + (S.supN ? '<span class="dot">' + S.supN + "</span>" : "") + "</button></div>" +
      (S.tab === "pay" ? viewPay() : S.tab === "users" ? viewUsers() : viewSup());
  }
  function render() {
    var keep = {}; $app.querySelectorAll("[data-note],[data-reply]").forEach(function (el) { keep[(el.dataset.note ? "n" : "r") + (el.dataset.note || el.dataset.reply)] = el.value; });
    $app.innerHTML = TOKEN ? viewMain() : viewLogin();
    $app.querySelectorAll("[data-note],[data-reply]").forEach(function (el) { var k = (el.dataset.note ? "n" : "r") + (el.dataset.note || el.dataset.reply); if (keep[k]) el.value = keep[k]; });
    document.title = (S.pendingN ? "(" + S.pendingN + ") " : "") + "لوحة الأدمن";
  }
  function load(quiet) {
    if (!TOKEN) return Promise.resolve();
    var jobs = [api("GET", "/api/admin/payments?status=pending").then(function (r) { S.pendingN = r.payments.length; if (S.status === "pending") S.pays = r.payments; }),
      api("GET", "/api/admin/support?status=open").then(function (r) { S.supN = r.messages.length; if (S.supStatus === "open") S.sup = r.messages; })];
    if (S.status !== "pending") jobs.push(api("GET", "/api/admin/payments?status=" + S.status).then(function (r) { S.pays = r.payments; }));
    if (S.supStatus !== "open") jobs.push(api("GET", "/api/admin/support?status=" + S.supStatus).then(function (r) { S.sup = r.messages; }));
    if (S.tab === "users") jobs.push(api("GET", "/api/admin/users").then(function (r) { S.users = r.users; }));
    return Promise.all(jobs).then(render).catch(function (e) { if (!quiet && e.message !== "expired") toast(e.message, true); });
  }
  document.addEventListener("submit", function (e) {
    var f = e.target; if (f.dataset.form !== "login") return; e.preventDefault();
    var btn = f.querySelector("button"); btn.disabled = true;
    api("POST", "/api/admin/login", { email: f.email.value, password: f.password.value }).then(function (r) { TOKEN = r.token; try { sessionStorage.setItem("sm_admin", TOKEN); } catch (x) {} render(); return load(); })
      .catch(function (er) { toast(er.message, true); btn.disabled = false; });
  });
  document.addEventListener("input", function (e) { if (e.target.id === "uq") { S.q = e.target.value; var pos = e.target.selectionStart; render(); var i = document.getElementById("uq"); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return; var a = b.dataset.act, v = b.dataset.v, id = Number(b.dataset.id);
    if (a === "logout") return logout();
    if (a === "refresh") return load();
    if (a === "tab") { S.tab = v; render(); return load(); }
    if (a === "status") { S.status = v; S.open = {}; return load(); }
    if (a === "supStatus") { S.supStatus = v; return load(); }
    if (a === "img") {
      if (S.open[id]) { if (typeof S.open[id] === "string") URL.revokeObjectURL(S.open[id]); delete S.open[id]; return render(); }
      S.open[id] = 1; render();
      return fetch("/api/admin/payments/" + id + "/image", { headers: { Authorization: "Bearer " + TOKEN } }).then(function (r) { if (!r.ok) throw new Error("الصورة مش موجودة"); return r.blob(); })
        .then(function (bl) { S.open[id] = URL.createObjectURL(bl); render(); }).catch(function (er) { delete S.open[id]; render(); toast(er.message, true); });
    }
    if (a === "approve") { if (!confirm("تأكيد قبول الدفع وتفعيل الاشتراك؟")) return; b.disabled = true; return api("POST", "/api/admin/payments/" + id + "/approve", {}).then(function () { toast("تم قبول الطلب وتفعيل الاشتراك ✓"); return load(); }).catch(function (er) { toast(er.message, true); b.disabled = false; }); }
    if (a === "reject") { var n = $app.querySelector('[data-note="' + id + '"]'); if (!confirm("تأكيد رفض الطلب؟")) return; b.disabled = true; return api("POST", "/api/admin/payments/" + id + "/reject", { note: n ? n.value : "" }).then(function () { toast("تم رفض الطلب"); return load(); }).catch(function (er) { toast(er.message, true); b.disabled = false; }); }
    if (a === "grant") { var d = prompt("عدد الأيام اللي هتتضاف (1 إلى 730):", "30"); if (!d) return; return api("POST", "/api/admin/users/" + id + "/grant", { days: Number(d) }).then(function () { toast("تمت إضافة الأيام ✓"); return load(); }).catch(function (er) { toast(er.message, true); }); }
    if (a === "reset") { if (!confirm("فك ربط الجهاز؟ أول جهاز يسجّل دخول بعدها هيتربط.")) return; return api("POST", "/api/admin/users/" + id + "/reset-device", {}).then(function () { toast("تم فك الربط ✓"); }).catch(function (er) { toast(er.message, true); }); }
    if (a === "tempPw") { if (!confirm("هتتعمل كلمة سر مؤقتة للطالب ده، والجلسات القديمة هتتقفل. متأكد؟")) return; return api("POST", "/api/admin/users/" + id + "/reset-password", {}).then(function (r) { S.temp = r; render(); window.scrollTo(0, 0); }).catch(function (er) { toast(er.message, true); }); }
    if (a === "tempDone") { S.temp = null; return render(); }
    if (a === "copyTemp") { var msg = "كلمة السر المؤقتة لحسابك على studiQ: " + S.temp.password + "\nادخل بيها وهيطلب منك تختار كلمة سر جديدة."; return (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(function () { toast("اتنسخت ✓"); }).catch(function () { prompt("انسخ الرسالة:", msg); }); }
    if (a === "reply") { var t = $app.querySelector('[data-reply="' + id + '"]'); if (!t || !t.value.trim()) return toast("اكتب الرد الأول", true); return api("POST", "/api/admin/support/" + id + "/reply", { reply: t.value }).then(function () { toast("تم إرسال الرد ✓"); return load(); }).catch(function (er) { toast(er.message, true); }); }
  });
  setInterval(function () { if (TOKEN && document.visibilityState === "visible" && S.tab === "pay" && S.status === "pending" && !document.activeElement.matches("input,textarea")) load(true); }, 30000);
  render(); load();
})();
