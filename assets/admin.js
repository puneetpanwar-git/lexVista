(function () {
  "use strict";
  var S = window.SITE || {};
  var KEY = "lv_admin";
  var page = document.body.getAttribute("data-page");
  var $ = function (s) { return document.querySelector(s); };
  var mem = null;

  function base() { return String(S.supabaseUrl || "").replace(/\/+$/, ""); }
  function configured() { return !!(S.supabaseUrl && S.supabaseKey); }
  function getS() { try { return JSON.parse(localStorage.getItem(KEY) || "null") || mem; } catch (e) { return mem; } }
  function setS(s) { mem = s; try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) {} }

  function auth(path, body) {
    return fetch(base() + "/auth/v1/" + path, {
      method: "POST", headers: { "apikey": S.supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify(body)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); });
  }
  function toSession(j, old) {
    return { access_token: j.access_token, refresh_token: j.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      email: (j.user && j.user.email) || (old && old.email) || "" };
  }
  function refresh() {
    var s = getS();
    if (!s || !s.refresh_token) return Promise.reject(new Error("no session"));
    return auth("token?grant_type=refresh_token", { refresh_token: s.refresh_token }).then(function (r) {
      if (!r.ok || !r.j.access_token) { setS(null); throw new Error("expired"); }
      var n = toSession(r.j, s); setS(n); return n;
    });
  }
  function token() {
    var s = getS();
    if (!s) return Promise.reject(new Error("no session"));
    if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s);
    return refresh();
  }
  function api(method, path, body, retried) {
    return token().then(function (s) {
      return fetch(base() + "/rest/v1/" + path, {
        method: method,
        headers: { "apikey": S.supabaseKey, "Authorization": "Bearer " + s.access_token, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: body ? JSON.stringify(body) : undefined
      }).then(function (r) {
        if (r.status === 401 && !retried) return refresh().then(function () { return api(method, path, body, true); });
        if (!r.ok) throw new Error("http " + r.status);
        return method === "GET" ? r.json() : null;
      });
    });
  }

  /* ---------------- login page ---------------- */
  if (page === "login") {
    var form = $("#loginForm"), err = $("#err"), setup = $("#setup"), btn = $("#go");
    if (!configured()) { setup.classList.add("show"); }
    else if (getS()) { token().then(function () { location.replace("../"); }, function () {}); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      err.classList.remove("show");
      if (!configured()) { setup.classList.add("show"); return; }
      btn.disabled = true;
      auth("token?grant_type=password", { email: $("#email").value.trim(), password: $("#password").value })
        .then(function (r) {
          if (!r.ok || !r.j.access_token) { err.textContent = "Wrong email or password."; err.classList.add("show"); btn.disabled = false; return; }
          setS(toSession(r.j)); location.href = "../";
        })
        .catch(function () { err.textContent = "Could not reach the server. Check your connection and try again."; err.classList.add("show"); btn.disabled = false; });
    });
    return;
  }

  /* ---------------- dashboard ---------------- */
  var STATUSES = ["new", "contacted", "scheduled", "closed"];
  var LABEL = { "new": "New", contacted: "Contacted", scheduled: "Scheduled", closed: "Closed" };
  var rows = [];
  var grid = $("#grid"), summary = $("#summary"), q = $("#q"), fs = $("#fStatus"), fa = $("#fAdv"), toast = $("#toast");

  function say(t) { toast.textContent = t; toast.classList.add("show"); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove("show"); }, 2600); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
  function when(iso) {
    var d = new Date(iso); if (isNaN(d)) return "";
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    var h = d.getHours(), ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12;
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + ", " + h + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()) + " " + ap;
  }
  function kv(dl, k, v, small) { var w = el("div"); w.appendChild(el("dt", "", k)); w.appendChild(el("dd", small ? "sm" : "", v || "—")); dl.appendChild(w); }

  function card(r) {
    var c = el("article", "card");
    var head = el("div", "head");
    head.appendChild(el("h3", "", r.name));
    head.appendChild(el("span", "badge s-" + r.status, LABEL[r.status] || r.status));
    c.appendChild(head);
    var ct = el("div", "contact");
    var tel = el("a", "", r.mobile); tel.href = "tel:" + r.mobile.replace(/[^\d+]/g, ""); ct.appendChild(tel);
    if (r.email) { ct.appendChild(document.createTextNode(" · ")); var m = el("a", "", r.email); m.href = "mailto:" + r.email; ct.appendChild(m); }
    c.appendChild(ct);
    var dl = el("dl", "kv");
    kv(dl, "Area", r.area); kv(dl, "Matter", r.matter); kv(dl, "Advocate", r.advocate);
    kv(dl, "Preferred", [r.preferred_date, r.slot].filter(Boolean).join(" · "), true);
    kv(dl, "Language", r.language); kv(dl, "Received", when(r.created_at), true);
    c.appendChild(dl);
    c.appendChild(el("div", "msg", r.message || "No message."));
    var acts = el("div", "acts"); acts.appendChild(el("span", "lbl", "MOVE TO"));
    STATUSES.filter(function (s) { return s !== r.status; }).forEach(function (s) {
      var b = el("button", "", LABEL[s]); b.type = "button";
      b.addEventListener("click", function () {
        b.disabled = true;
        api("PATCH", "enquiries?id=eq." + encodeURIComponent(r.id), { status: s })
          .then(function () { r.status = s; render(); say("Moved to " + LABEL[s]); })
          .catch(function () { b.disabled = false; say("Could not update. Try again."); });
      });
      acts.appendChild(b);
    });
    var del = el("button", "del", "Delete"); del.type = "button";
    del.addEventListener("click", function () {
      if (!del.classList.contains("sure")) { del.classList.add("sure"); del.textContent = "Confirm delete"; setTimeout(function () { del.classList.remove("sure"); del.textContent = "Delete"; }, 4000); return; }
      del.disabled = true;
      api("DELETE", "enquiries?id=eq." + encodeURIComponent(r.id))
        .then(function () { rows = rows.filter(function (x) { return x.id !== r.id; }); render(); say("Enquiry deleted"); })
        .catch(function () { del.disabled = false; say("Could not delete. Try again."); });
    });
    acts.appendChild(del);
    c.appendChild(acts);
    return c;
  }

  function filtered() {
    var t = q.value.trim().toLowerCase();
    return rows.filter(function (r) {
      if (fs.value && r.status !== fs.value) return false;
      if (fa.value && (r.advocate || "") !== fa.value) return false;
      if (!t) return true;
      return [r.name, r.mobile, r.email, r.area, r.matter, r.message, r.advocate].join(" ").toLowerCase().indexOf(t) !== -1;
    });
  }
  function render() {
    var list = filtered();
    grid.textContent = "";
    if (!list.length) {
      var e = el("div", "empty"); e.appendChild(el("b", "", rows.length ? "No enquiries match" : "No enquiries yet"));
      e.appendChild(el("span", "", rows.length ? "Try a different search or filter." : "New consultation requests from the website will appear here."));
      grid.appendChild(e);
    } else list.forEach(function (r) { grid.appendChild(card(r)); });
    var n = rows.filter(function (r) { return r.status === "new"; }).length;
    summary.textContent = rows.length + " enquir" + (rows.length === 1 ? "y" : "ies") + " · " + n + " new" + (list.length !== rows.length ? " · showing " + list.length : "");
  }
  function fillAdvocates() {
    var cur = fa.value, set = {};
    ["Udit Thakur", "Monika Dagar"].forEach(function (a) { set[a] = 1; });
    rows.forEach(function (r) { if (r.advocate) set[r.advocate] = 1; });
    fa.textContent = ""; var all = el("option", "", "All advocates"); all.value = ""; fa.appendChild(all);
    Object.keys(set).forEach(function (a) { var o = el("option", "", a); o.value = a; fa.appendChild(o); });
    fa.value = cur;
  }
  function load() {
    summary.textContent = "Loading…";
    return api("GET", "enquiries?select=*&order=created_at.desc&limit=2000").then(function (d) { rows = d || []; fillAdvocates(); render(); })
      .catch(function (e) {
        if (String(e.message).indexOf("session") !== -1 || e.message === "expired") { location.replace("login/"); return; }
        summary.textContent = "Could not load enquiries. Check the setup steps in the README, then press Refresh.";
      });
  }
  function csv() {
    var cols = ["created_at", "name", "mobile", "email", "area", "matter", "advocate", "preferred_date", "slot", "language", "status", "message"];
    var esc = function (v) { v = v == null ? "" : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var out = [cols.join(",")].concat(filtered().map(function (r) { return cols.map(function (c) { return esc(r[c]); }).join(","); })).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + out], { type: "text/csv;charset=utf-8" }));
    a.download = "lexvista-enquiries.csv"; document.body.appendChild(a); a.click(); a.remove();
  }

  if (!configured() || !getS()) { location.replace("login/"); return; }
  $("#who").textContent = getS().email || "";
  $("#signout").addEventListener("click", function () {
    var s = getS();
    if (s && configured()) { fetch(base() + "/auth/v1/logout", { method: "POST", headers: { "apikey": S.supabaseKey, "Authorization": "Bearer " + s.access_token } }).catch(function () {}); }
    setS(null); location.replace("login/");
  });
  $("#refresh").addEventListener("click", function () { load().then(function () { say("Updated"); }); });
  $("#export").addEventListener("click", csv);
  [q, fs, fa].forEach(function (n) { n.addEventListener("input", render); n.addEventListener("change", render); });
  load();
})();
