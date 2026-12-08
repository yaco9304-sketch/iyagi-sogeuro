"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a2, b3) => (typeof require !== "undefined" ? require : a2)[b3]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // web/dist/react/shared-UMM5QLAE.js
  var g = Object.create;
  var e = Object.defineProperty;
  var h = Object.getOwnPropertyDescriptor;
  var i = Object.getOwnPropertyNames;
  var j = Object.getPrototypeOf;
  var k = Object.prototype.hasOwnProperty;
  var m = (b3, a2) => () => {
    try {
      return a2 || b3((a2 = { exports: {} }).exports, a2), a2.exports;
    } catch (c) {
      throw a2 = 0, c;
    }
  };
  var l = (b3, a2, c, f) => {
    if (a2 && typeof a2 == "object" || typeof a2 == "function") for (let d2 of i(a2)) !k.call(b3, d2) && d2 !== c && e(b3, d2, { get: () => a2[d2], enumerable: !(f = h(a2, d2)) || f.enumerable });
    return b3;
  };
  var o = (b3, a2, c) => (c = b3 != null ? g(j(b3)) : {}, l(a2 || !b3 || !b3.__esModule ? e(c, "default", { value: b3, enumerable: true }) : c, b3));

  // web/dist/react/shared-ZE5UKAQV.js
  var J0 = m((N) => {
    "use strict";
    var Rf = /* @__PURE__ */ Symbol.for("react.transitional.element"), ed = /* @__PURE__ */ Symbol.for("react.portal"), fd = /* @__PURE__ */ Symbol.for("react.fragment"), cd = /* @__PURE__ */ Symbol.for("react.strict_mode"), id = /* @__PURE__ */ Symbol.for("react.profiler"), vd = /* @__PURE__ */ Symbol.for("react.consumer"), yd = /* @__PURE__ */ Symbol.for("react.context"), od = /* @__PURE__ */ Symbol.for("react.forward_ref"), md = /* @__PURE__ */ Symbol.for("react.suspense"), dd = /* @__PURE__ */ Symbol.for("react.memo"), Q0 = /* @__PURE__ */ Symbol.for("react.lazy"), hd = /* @__PURE__ */ Symbol.for("react.activity"), gd = /* @__PURE__ */ Symbol.for("react.view_transition"), q0 = Symbol.iterator;
    function Sd(l4) {
      return l4 === null || typeof l4 != "object" ? null : (l4 = q0 && l4[q0] || l4["@@iterator"], typeof l4 == "function" ? l4 : null);
    }
    var j0 = { isMounted: function() {
      return false;
    }, enqueueForceUpdate: function() {
    }, enqueueReplaceState: function() {
    }, enqueueSetState: function() {
    } }, V0 = Object.assign, Z0 = {};
    function xu(l4, t, u2) {
      this.props = l4, this.context = t, this.refs = Z0, this.updater = u2 || j0;
    }
    xu.prototype.isReactComponent = {};
    xu.prototype.setState = function(l4, t) {
      if (typeof l4 != "object" && typeof l4 != "function" && l4 != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
      this.updater.enqueueSetState(this, l4, t, "setState");
    };
    xu.prototype.forceUpdate = function(l4) {
      this.updater.enqueueForceUpdate(this, l4, "forceUpdate");
    };
    function x0() {
    }
    x0.prototype = xu.prototype;
    function Yf(l4, t, u2) {
      this.props = l4, this.context = t, this.refs = Z0, this.updater = u2 || j0;
    }
    var qf = Yf.prototype = new x0();
    qf.constructor = Yf;
    V0(qf, xu.prototype);
    qf.isPureReactComponent = true;
    var B0 = Array.isArray;
    function Hf() {
    }
    var p = { H: null, A: null, T: null, S: null }, L0 = Object.prototype.hasOwnProperty;
    function Bf(l4, t, u2) {
      var a2 = u2.ref;
      return { $$typeof: Rf, type: l4, key: t, ref: a2 !== void 0 ? a2 : null, props: u2 };
    }
    function Td(l4, t) {
      return Bf(l4.type, t, l4.props);
    }
    function Gf(l4) {
      return typeof l4 == "object" && l4 !== null && l4.$$typeof === Rf;
    }
    function Ed(l4) {
      var t = { "=": "=0", ":": "=2" };
      return "$" + l4.replace(/[=:]/g, function(u2) {
        return t[u2];
      });
    }
    var G0 = /\/+/g;
    function Cf(l4, t) {
      return typeof l4 == "object" && l4 !== null && l4.key != null ? Ed("" + l4.key) : t.toString(36);
    }
    function sd(l4) {
      switch (l4.status) {
        case "fulfilled":
          return l4.value;
        case "rejected":
          throw l4.reason;
        default:
          switch (typeof l4.status == "string" ? l4.then(Hf, Hf) : (l4.status = "pending", l4.then(function(t) {
            l4.status === "pending" && (l4.status = "fulfilled", l4.value = t);
          }, function(t) {
            l4.status === "pending" && (l4.status = "rejected", l4.reason = t);
          })), l4.status) {
            case "fulfilled":
              return l4.value;
            case "rejected":
              throw l4.reason;
          }
      }
      throw l4;
    }
    function Zu(l4, t, u2, a2, n2) {
      var e3 = typeof l4;
      (e3 === "undefined" || e3 === "boolean") && (l4 = null);
      var f = false;
      if (l4 === null) f = true;
      else switch (e3) {
        case "bigint":
        case "string":
        case "number":
          f = true;
          break;
        case "object":
          switch (l4.$$typeof) {
            case Rf:
            case ed:
              f = true;
              break;
            case Q0:
              return f = l4._init, Zu(f(l4._payload), t, u2, a2, n2);
          }
      }
      if (f) return n2 = n2(l4), f = a2 === "" ? "." + Cf(l4, 0) : a2, B0(n2) ? (u2 = "", f != null && (u2 = f.replace(G0, "$&/") + "/"), Zu(n2, t, u2, "", function(y2) {
        return y2;
      })) : n2 != null && (Gf(n2) && (n2 = Td(n2, u2 + (n2.key == null || l4 && l4.key === n2.key ? "" : ("" + n2.key).replace(G0, "$&/") + "/") + f)), t.push(n2)), 1;
      f = 0;
      var c = a2 === "" ? "." : a2 + ":";
      if (B0(l4)) for (var i3 = 0; i3 < l4.length; i3++) a2 = l4[i3], e3 = c + Cf(a2, i3), f += Zu(a2, t, u2, e3, n2);
      else if (i3 = Sd(l4), typeof i3 == "function") for (l4 = i3.call(l4), i3 = 0; !(a2 = l4.next()).done; ) a2 = a2.value, e3 = c + Cf(a2, i3++), f += Zu(a2, t, u2, e3, n2);
      else if (e3 === "object") {
        if (typeof l4.then == "function") return Zu(sd(l4), t, u2, a2, n2);
        throw t = String(l4), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(l4).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
      }
      return f;
    }
    function xn(l4, t, u2) {
      if (l4 == null) return l4;
      var a2 = [], n2 = 0;
      return Zu(l4, a2, "", "", function(e3) {
        return t.call(u2, e3, n2++);
      }), a2;
    }
    function zd(l4) {
      if (l4._status === -1) {
        var t = l4._result, u2 = t();
        u2.then(function(a2) {
          (l4._status === 0 || l4._status === -1) && (l4._status = 1, l4._result = a2, u2.status === void 0 && (u2.status = "fulfilled", u2.value = a2));
        }, function(a2) {
          (l4._status === 0 || l4._status === -1) && (l4._status = 2, l4._result = a2, u2.status === void 0 && (u2.status = "rejected", u2.reason = a2));
        }), l4._status === -1 && (l4._status = 0, l4._result = u2);
      }
      if (l4._status === 1) return l4._result.default;
      throw l4._result;
    }
    var X0 = typeof reportError == "function" ? reportError : function(l4) {
      if (typeof window == "object" && typeof window.ErrorEvent == "function") {
        var t = new window.ErrorEvent("error", { bubbles: true, cancelable: true, message: typeof l4 == "object" && l4 !== null && typeof l4.message == "string" ? String(l4.message) : String(l4), error: l4 });
        if (!window.dispatchEvent(t)) return;
      } else if (typeof process == "object" && typeof process.emit == "function") {
        process.emit("uncaughtException", l4);
        return;
      }
      console.error(l4);
    };
    function p0(l4) {
      var t = p.T, u2 = {};
      u2.types = t !== null ? t.types : null, p.T = u2;
      try {
        var a2 = l4(), n2 = p.S;
        n2 !== null && n2(u2, a2), typeof a2 == "object" && a2 !== null && typeof a2.then == "function" && a2.then(Hf, X0);
      } catch (e3) {
        X0(e3);
      } finally {
        t !== null && u2.types !== null && (t.types = u2.types), p.T = t;
      }
    }
    function K0(l4) {
      var t = p.T;
      if (t !== null) {
        var u2 = t.types;
        u2 === null ? t.types = [l4] : u2.indexOf(l4) === -1 && u2.push(l4);
      } else p0(K0.bind(null, l4));
    }
    var bd = { map: xn, forEach: function(l4, t, u2) {
      xn(l4, function() {
        t.apply(this, arguments);
      }, u2);
    }, count: function(l4) {
      var t = 0;
      return xn(l4, function() {
        t++;
      }), t;
    }, toArray: function(l4) {
      return xn(l4, function(t) {
        return t;
      }) || [];
    }, only: function(l4) {
      if (!Gf(l4)) throw Error("React.Children.only expected to receive a single React element child.");
      return l4;
    } };
    N.Activity = hd;
    N.Children = bd;
    N.Component = xu;
    N.Fragment = fd;
    N.Profiler = id;
    N.PureComponent = Yf;
    N.StrictMode = cd;
    N.Suspense = md;
    N.ViewTransition = gd;
    N.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = p;
    N.__COMPILER_RUNTIME = { __proto__: null, c: function(l4) {
      return p.H.useMemoCache(l4);
    } };
    N.addTransitionType = K0;
    N.cache = function(l4) {
      return function() {
        return l4.apply(null, arguments);
      };
    };
    N.cacheSignal = function() {
      return null;
    };
    N.cloneElement = function(l4, t, u2) {
      if (l4 == null) throw Error("The argument must be a React element, but you passed " + l4 + ".");
      var a2 = V0({}, l4.props), n2 = l4.key;
      if (t != null) for (e3 in t.key !== void 0 && (n2 = "" + t.key), t) !L0.call(t, e3) || e3 === "key" || e3 === "__self" || e3 === "__source" || e3 === "ref" && t.ref === void 0 || (a2[e3] = t[e3]);
      var e3 = arguments.length - 2;
      if (e3 === 1) a2.children = u2;
      else if (1 < e3) {
        for (var f = Array(e3), c = 0; c < e3; c++) f[c] = arguments[c + 2];
        a2.children = f;
      }
      return Bf(l4.type, n2, a2);
    };
    N.createContext = function(l4) {
      return l4 = { $$typeof: yd, _currentValue: l4, _currentValue2: l4, _threadCount: 0, Provider: null, Consumer: null }, l4.Provider = l4, l4.Consumer = { $$typeof: vd, _context: l4 }, l4;
    };
    N.createElement = function(l4, t, u2) {
      var a2, n2 = {}, e3 = null;
      if (t != null) for (a2 in t.key !== void 0 && (e3 = "" + t.key), t) L0.call(t, a2) && a2 !== "key" && a2 !== "__self" && a2 !== "__source" && (n2[a2] = t[a2]);
      var f = arguments.length - 2;
      if (f === 1) n2.children = u2;
      else if (1 < f) {
        for (var c = Array(f), i3 = 0; i3 < f; i3++) c[i3] = arguments[i3 + 2];
        n2.children = c;
      }
      if (l4 && l4.defaultProps) for (a2 in f = l4.defaultProps, f) n2[a2] === void 0 && (n2[a2] = f[a2]);
      return Bf(l4, e3, n2);
    };
    N.createRef = function() {
      return { current: null };
    };
    N.forwardRef = function(l4) {
      return { $$typeof: od, render: l4 };
    };
    N.isValidElement = Gf;
    N.lazy = function(l4) {
      return { $$typeof: Q0, _payload: { _status: -1, _result: l4 }, _init: zd };
    };
    N.memo = function(l4, t) {
      return { $$typeof: dd, type: l4, compare: t === void 0 ? null : t };
    };
    N.startTransition = p0;
    N.unstable_useCacheRefresh = function() {
      return p.H.useCacheRefresh();
    };
    N.use = function(l4) {
      return p.H.use(l4);
    };
    N.useActionState = function(l4, t, u2) {
      return p.H.useActionState(l4, t, u2);
    };
    N.useCallback = function(l4, t) {
      return p.H.useCallback(l4, t);
    };
    N.useContext = function(l4) {
      return p.H.useContext(l4);
    };
    N.useDebugValue = function() {
    };
    N.useDeferredValue = function(l4, t) {
      return p.H.useDeferredValue(l4, t);
    };
    N.useEffect = function(l4, t) {
      return p.H.useEffect(l4, t);
    };
    N.useEffectEvent = function(l4) {
      return p.H.useEffectEvent(l4);
    };
    N.useId = function() {
      return p.H.useId();
    };
    N.useImperativeHandle = function(l4, t, u2) {
      return p.H.useImperativeHandle(l4, t, u2);
    };
    N.useInsertionEffect = function(l4, t) {
      return p.H.useInsertionEffect(l4, t);
    };
    N.useLayoutEffect = function(l4, t) {
      return p.H.useLayoutEffect(l4, t);
    };
    N.useMemo = function(l4, t) {
      return p.H.useMemo(l4, t);
    };
    N.useOptimistic = function(l4, t) {
      return p.H.useOptimistic(l4, t);
    };
    N.useReducer = function(l4, t, u2) {
      return p.H.useReducer(l4, t, u2);
    };
    N.useRef = function(l4) {
      return p.H.useRef(l4);
    };
    N.useState = function(l4) {
      return p.H.useState(l4);
    };
    N.useSyncExternalStore = function(l4, t, u2) {
      return p.H.useSyncExternalStore(l4, t, u2);
    };
    N.useTransition = function() {
      return p.H.useTransition();
    };
    N.version = "19.3.1";
  });
  var Xf = m((qS, w0) => {
    "use strict";
    w0.exports = J0();
  });
  var a1 = m((W) => {
    "use strict";
    function Zf(l4, t) {
      var u2 = l4.length;
      l4.push(t);
      l: for (; 0 < u2; ) {
        var a2 = u2 - 1 >>> 1, n2 = l4[a2];
        if (0 < Ln2(n2, t)) l4[a2] = t, l4[u2] = n2, u2 = a2;
        else break l;
      }
    }
    function ct2(l4) {
      return l4.length === 0 ? null : l4[0];
    }
    function Kn(l4) {
      if (l4.length === 0) return null;
      var t = l4[0], u2 = l4.pop();
      if (u2 !== t) {
        l4[0] = u2;
        l: for (var a2 = 0, n2 = l4.length, e3 = n2 >>> 1; a2 < e3; ) {
          var f = 2 * (a2 + 1) - 1, c = l4[f], i3 = f + 1, y2 = l4[i3];
          if (0 > Ln2(c, u2)) i3 < n2 && 0 > Ln2(y2, c) ? (l4[a2] = y2, l4[i3] = u2, a2 = i3) : (l4[a2] = c, l4[f] = u2, a2 = f);
          else if (i3 < n2 && 0 > Ln2(y2, u2)) l4[a2] = y2, l4[i3] = u2, a2 = i3;
          else break l;
        }
      }
      return t;
    }
    function Ln2(l4, t) {
      var u2 = l4.sortIndex - t.sortIndex;
      return u2 !== 0 ? u2 : l4.id - t.id;
    }
    W.unstable_now = void 0;
    typeof performance == "object" && typeof performance.now == "function" ? (W0 = performance, W.unstable_now = function() {
      return W0.now();
    }) : (Qf = Date, F0 = Qf.now(), W.unstable_now = function() {
      return Qf.now() - F0;
    });
    var W0, Qf, F0, Ot2 = [], jt = [], Od = 1, pl = null, El = 3, xf = false, ja = false, Va = false, Lf = false, k0 = typeof setTimeout == "function" ? setTimeout : null, P0 = typeof clearTimeout == "function" ? clearTimeout : null, $0 = typeof setImmediate < "u" ? setImmediate : null;
    function pn(l4) {
      for (var t = ct2(jt); t !== null; ) {
        if (t.callback === null) Kn(jt);
        else if (t.startTime <= l4) Kn(jt), t.sortIndex = t.expirationTime, Zf(Ot2, t);
        else break;
        t = ct2(jt);
      }
    }
    function pf(l4) {
      if (Va = false, pn(l4), !ja) if (ct2(Ot2) !== null) ja = true, pu || (pu = true, Lu());
      else {
        var t = ct2(jt);
        t !== null && Kf(pf, t.startTime - l4);
      }
    }
    var pu = false, Za = -1, l1 = 5, t1 = -1;
    function u1() {
      return Lf ? true : !(W.unstable_now() - t1 < l1);
    }
    function jf() {
      if (Lf = false, pu) {
        var l4 = W.unstable_now();
        t1 = l4;
        var t = true;
        try {
          l: {
            ja = false, Va && (Va = false, P0(Za), Za = -1), xf = true;
            var u2 = El;
            try {
              t: {
                for (pn(l4), pl = ct2(Ot2); pl !== null && !(pl.expirationTime > l4 && u1()); ) {
                  var a2 = pl.callback;
                  if (typeof a2 == "function") {
                    pl.callback = null, El = pl.priorityLevel;
                    var n2 = a2(pl.expirationTime <= l4);
                    if (l4 = W.unstable_now(), typeof n2 == "function") {
                      pl.callback = n2, pn(l4), t = true;
                      break t;
                    }
                    pl === ct2(Ot2) && Kn(Ot2), pn(l4);
                  } else Kn(Ot2);
                  pl = ct2(Ot2);
                }
                if (pl !== null) t = true;
                else {
                  var e3 = ct2(jt);
                  e3 !== null && Kf(pf, e3.startTime - l4), t = false;
                }
              }
              break l;
            } finally {
              pl = null, El = u2, xf = false;
            }
            t = void 0;
          }
        } finally {
          t ? Lu() : pu = false;
        }
      }
    }
    var Lu;
    typeof $0 == "function" ? Lu = function() {
      $0(jf);
    } : typeof MessageChannel < "u" ? (Vf = new MessageChannel(), I0 = Vf.port2, Vf.port1.onmessage = jf, Lu = function() {
      I0.postMessage(null);
    }) : Lu = function() {
      k0(jf, 0);
    };
    var Vf, I0;
    function Kf(l4, t) {
      Za = k0(function() {
        l4(W.unstable_now());
      }, t);
    }
    W.unstable_IdlePriority = 5;
    W.unstable_ImmediatePriority = 1;
    W.unstable_LowPriority = 4;
    W.unstable_NormalPriority = 3;
    W.unstable_Profiling = null;
    W.unstable_UserBlockingPriority = 2;
    W.unstable_cancelCallback = function(l4) {
      l4.callback = null;
    };
    W.unstable_forceFrameRate = function(l4) {
      0 > l4 || 125 < l4 ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : l1 = 0 < l4 ? Math.floor(1e3 / l4) : 5;
    };
    W.unstable_getCurrentPriorityLevel = function() {
      return El;
    };
    W.unstable_next = function(l4) {
      switch (El) {
        case 1:
        case 2:
        case 3:
          var t = 3;
          break;
        default:
          t = El;
      }
      var u2 = El;
      El = t;
      try {
        return l4();
      } finally {
        El = u2;
      }
    };
    W.unstable_requestPaint = function() {
      Lf = true;
    };
    W.unstable_runWithPriority = function(l4, t) {
      switch (l4) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          l4 = 3;
      }
      var u2 = El;
      El = l4;
      try {
        return t();
      } finally {
        El = u2;
      }
    };
    W.unstable_scheduleCallback = function(l4, t, u2) {
      var a2 = W.unstable_now();
      switch (typeof u2 == "object" && u2 !== null ? (u2 = u2.delay, u2 = typeof u2 == "number" && 0 < u2 ? a2 + u2 : a2) : u2 = a2, l4) {
        case 1:
          var n2 = -1;
          break;
        case 2:
          n2 = 250;
          break;
        case 5:
          n2 = 1073741823;
          break;
        case 4:
          n2 = 1e4;
          break;
        default:
          n2 = 5e3;
      }
      return n2 = u2 + n2, l4 = { id: Od++, callback: t, priorityLevel: l4, startTime: u2, expirationTime: n2, sortIndex: -1 }, u2 > a2 ? (l4.sortIndex = u2, Zf(jt, l4), ct2(Ot2) === null && l4 === ct2(jt) && (Va ? (P0(Za), Za = -1) : Va = true, Kf(pf, u2 - a2))) : (l4.sortIndex = n2, Zf(Ot2, l4), ja || xf || (ja = true, pu || (pu = true, Lu()))), l4;
    };
    W.unstable_shouldYield = u1;
    W.unstable_wrapCallback = function(l4) {
      var t = El;
      return function() {
        var u2 = El;
        El = t;
        try {
          return l4.apply(this, arguments);
        } finally {
          El = u2;
        }
      };
    };
  });
  var e1 = m((GS, n1) => {
    "use strict";
    n1.exports = a1();
  });
  var i1 = m((sl) => {
    "use strict";
    var _d = Xf();
    function c1(l4) {
      var t = "https://react.dev/errors/" + l4;
      if (1 < arguments.length) {
        t += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var u2 = 2; u2 < arguments.length; u2++) t += "&args[]=" + encodeURIComponent(arguments[u2]);
      }
      return "Minified React error #" + l4 + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function Vt() {
    }
    var bl = { d: { f: Vt, r: function() {
      throw Error(c1(522));
    }, D: Vt, C: Vt, L: Vt, m: Vt, X: Vt, S: Vt, M: Vt }, p: 0, findDOMNode: null }, Ad = /* @__PURE__ */ Symbol.for("react.portal"), Nd = /* @__PURE__ */ Symbol.for("react.recoverable"), f1 = /* @__PURE__ */ Symbol.for("react.optimistic_key");
    function Dd(l4, t, u2) {
      var a2 = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
      return { $$typeof: Ad, key: a2 == null ? null : a2 === f1 ? f1 : "" + a2, children: l4, containerInfo: t, implementation: u2 };
    }
    var xa = _d.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function Jn(l4, t) {
      if (l4 === "font") return "";
      if (typeof t == "string") return t === "use-credentials" ? t : "";
    }
    sl.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = bl;
    sl.browser = function(l4) {
      return { $$typeof: Nd, _reason: l4 };
    };
    sl.createPortal = function(l4, t) {
      var u2 = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(c1(299));
      return Dd(l4, t, null, u2);
    };
    sl.flushSync = function(l4) {
      var t = xa.T, u2 = bl.p;
      try {
        if (xa.T = null, bl.p = 2, l4) return l4();
      } finally {
        xa.T = t, bl.p = u2, bl.d.f();
      }
    };
    sl.preconnect = function(l4, t) {
      typeof l4 == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, bl.d.C(l4, t));
    };
    sl.prefetchDNS = function(l4) {
      typeof l4 == "string" && bl.d.D(l4);
    };
    sl.preinit = function(l4, t) {
      if (typeof l4 == "string" && t && typeof t.as == "string") {
        var u2 = t.as, a2 = Jn(u2, t.crossOrigin), n2 = typeof t.integrity == "string" ? t.integrity : void 0, e3 = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
        u2 === "style" ? bl.d.S(l4, typeof t.precedence == "string" ? t.precedence : void 0, { crossOrigin: a2, integrity: n2, fetchPriority: e3 }) : u2 === "script" && bl.d.X(l4, { crossOrigin: a2, integrity: n2, fetchPriority: e3, nonce: typeof t.nonce == "string" ? t.nonce : void 0 });
      }
    };
    sl.preinitModule = function(l4, t) {
      if (typeof l4 == "string") if (typeof t == "object" && t !== null) {
        if (t.as == null || t.as === "script") {
          var u2 = Jn(t.as, t.crossOrigin);
          bl.d.M(l4, { crossOrigin: u2, integrity: typeof t.integrity == "string" ? t.integrity : void 0, nonce: typeof t.nonce == "string" ? t.nonce : void 0, fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0 });
        }
      } else t == null && bl.d.M(l4);
    };
    sl.preload = function(l4, t) {
      if (typeof l4 == "string" && typeof t == "object" && t !== null && typeof t.as == "string") {
        var u2 = t.as, a2 = Jn(u2, t.crossOrigin);
        bl.d.L(l4, u2, { crossOrigin: a2, integrity: typeof t.integrity == "string" ? t.integrity : void 0, nonce: typeof t.nonce == "string" ? t.nonce : void 0, type: typeof t.type == "string" ? t.type : void 0, fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0, referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0, imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0, imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0, media: typeof t.media == "string" ? t.media : void 0 });
      }
    };
    sl.preloadModule = function(l4, t) {
      if (typeof l4 == "string") if (t) {
        var u2 = Jn(t.as, t.crossOrigin);
        bl.d.m(l4, { as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0, crossOrigin: u2, integrity: typeof t.integrity == "string" ? t.integrity : void 0, nonce: typeof t.nonce == "string" ? t.nonce : void 0, fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0 });
      } else bl.d.m(l4);
    };
    sl.requestFormReset = function(l4) {
      bl.d.r(l4);
    };
    sl.unstable_batchedUpdates = function(l4, t) {
      return l4(t);
    };
    sl.useFormState = function(l4, t, u2) {
      return xa.H.useFormState(l4, t, u2);
    };
    sl.useFormStatus = function() {
      return xa.H.useHostTransitionStatus();
    };
    sl.version = "19.3.1";
  });
  var o1 = m((QS, y1) => {
    "use strict";
    function v1() {
      if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function")) try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(v1);
      } catch (l4) {
        console.error(l4);
      }
    }
    v1(), y1.exports = i1();
  });
  var km = m((Uf) => {
    "use strict";
    var fl = e1(), $v = Xf(), Md = o1();
    function E2(l4) {
      var t = "https://react.dev/errors/" + l4;
      if (1 < arguments.length) {
        t += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var u2 = 2; u2 < arguments.length; u2++) t += "&args[]=" + encodeURIComponent(arguments[u2]);
      }
      return "Minified React error #" + l4 + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function Iv(l4) {
      return !(!l4 || l4.nodeType !== 1 && l4.nodeType !== 9 && l4.nodeType !== 11);
    }
    function Cn(l4) {
      for (var t = l4, u2 = t; u2 && !u2.alternate; ) t = u2, (t.flags & 4098) !== 0 && (l4 = t.return), u2 = t.return;
      for (; t.return; ) t = t.return;
      return t.tag === 3 ? l4 : null;
    }
    function kv(l4) {
      if (l4.tag === 13) {
        var t = l4.memoizedState;
        if (t === null && (l4 = l4.alternate, l4 !== null && (t = l4.memoizedState)), t !== null) return t.dehydrated;
      }
      return null;
    }
    function Pv(l4) {
      if (l4.tag === 31) {
        var t = l4.memoizedState;
        if (t === null && (l4 = l4.alternate, l4 !== null && (t = l4.memoizedState)), t !== null) return t.dehydrated;
      }
      return null;
    }
    function m1(l4) {
      if (Cn(l4) !== l4) throw Error(E2(188));
    }
    function Ud(l4) {
      var t = l4.alternate;
      if (!t) {
        if (t = Cn(l4), t === null) throw Error(E2(188));
        return t !== l4 ? null : l4;
      }
      for (var u2 = l4, a2 = t; ; ) {
        var n2 = u2.return;
        if (n2 === null) break;
        var e3 = n2.alternate;
        if (e3 === null) {
          if (a2 = n2.return, a2 !== null) {
            u2 = a2;
            continue;
          }
          break;
        }
        if (n2.child === e3.child) {
          for (e3 = n2.child; e3; ) {
            if (e3 === u2) return m1(n2), l4;
            if (e3 === a2) return m1(n2), t;
            e3 = e3.sibling;
          }
          throw Error(E2(188));
        }
        if (u2.return !== a2.return) u2 = n2, a2 = e3;
        else {
          for (var f = false, c = n2.child; c; ) {
            if (c === u2) {
              f = true, u2 = n2, a2 = e3;
              break;
            }
            if (c === a2) {
              f = true, a2 = n2, u2 = e3;
              break;
            }
            c = c.sibling;
          }
          if (!f) {
            for (c = e3.child; c; ) {
              if (c === u2) {
                f = true, u2 = e3, a2 = n2;
                break;
              }
              if (c === a2) {
                f = true, a2 = e3, u2 = n2;
                break;
              }
              c = c.sibling;
            }
            if (!f) throw Error(E2(189));
          }
        }
        if (u2.alternate !== a2) throw Error(E2(190));
      }
      if (u2.tag !== 3) throw Error(E2(188));
      return u2.stateNode.current === u2 ? l4 : t;
    }
    function ly(l4) {
      var t = l4.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return l4;
      for (l4 = l4.child; l4 !== null; ) {
        if (t = ly(l4), t !== null) return t;
        l4 = l4.sibling;
      }
      return null;
    }
    function Hl(l4, t, u2, a2, n2, e3) {
      for (; l4 !== null; ) {
        if ((l4.tag === 5 || l4.tag === 27 || l4.tag === 6) && u2(l4, a2, n2, e3) || (l4.tag !== 22 || l4.memoizedState === null) && (t || l4.tag !== 5 && l4.tag !== 27) && Hl(l4.child, t, u2, a2, n2, e3)) return true;
        l4 = l4.sibling;
      }
      return false;
    }
    function Gu(l4) {
      for (l4 = l4.return; l4 !== null; ) {
        if (l4.tag === 3 || l4.tag === 5 || l4.tag === 27) return l4;
        l4 = l4.return;
      }
      return null;
    }
    function d1(l4) {
      var t = false;
      for (l4 = l4.return; l4 !== null && (l4.tag === 4 && (t = true), !(l4.tag === 3 || l4.tag === 5 || l4.tag === 27)); ) l4 = l4.return;
      return t;
    }
    function ty(l4) {
      var t = [null, null], u2 = Gu(l4);
      return u2 === null || uy(t, l4, u2.child, { foundSelf: false }), t;
    }
    function uy(l4, t, u2, a2) {
      for (; u2 !== null; ) {
        if (u2 === t) a2.foundSelf = true;
        else if (u2.tag === 5 || u2.tag === 27 || u2.tag === 6) {
          if (a2.foundSelf) return l4[1] = u2, true;
          l4[0] = u2;
        } else if ((u2.tag !== 22 || u2.memoizedState === null) && uy(l4, t, u2.child, a2)) return true;
        u2 = u2.sibling;
      }
      return false;
    }
    function el(l4) {
      switch (l4.tag) {
        case 5:
        case 27:
        case 6:
          return l4.stateNode;
        case 3:
          return l4.stateNode.containerInfo;
        default:
          throw Error(E2(559));
      }
    }
    var Iu = null, _c = null;
    function rd(l4, t, u2) {
      return l4 === u2 ? true : l4 === t ? (Iu = l4, true) : false;
    }
    function Cd(l4, t, u2) {
      return l4 === u2 ? (_c = l4, false) : l4 === t ? (_c !== null && (Iu = l4), true) : false;
    }
    function h1(l4) {
      if (l4 === null) return null;
      do
        l4 = l4 === null ? null : l4.return;
      while (l4 && l4.tag !== 5 && l4.tag !== 27 && l4.tag !== 3);
      return l4 || null;
    }
    function Ac(l4, t, u2) {
      for (var a2 = 0, n2 = l4; n2; n2 = u2(n2)) a2++;
      n2 = 0;
      for (var e3 = t; e3; e3 = u2(e3)) n2++;
      for (; 0 < a2 - n2; ) l4 = u2(l4), a2--;
      for (; 0 < n2 - a2; ) t = u2(t), n2--;
      for (; a2--; ) {
        if (l4 === t || t !== null && l4 === t.alternate) return l4;
        l4 = u2(l4), t = u2(t);
      }
      return null;
    }
    var L = Object.assign, Hd = /* @__PURE__ */ Symbol.for("react.element"), wn = /* @__PURE__ */ Symbol.for("react.transitional.element"), Fa = /* @__PURE__ */ Symbol.for("react.portal"), ku = /* @__PURE__ */ Symbol.for("react.fragment"), ay = /* @__PURE__ */ Symbol.for("react.strict_mode"), Nc = /* @__PURE__ */ Symbol.for("react.profiler"), ny = /* @__PURE__ */ Symbol.for("react.consumer"), dt2 = /* @__PURE__ */ Symbol.for("react.context"), qi = /* @__PURE__ */ Symbol.for("react.forward_ref"), Dc = /* @__PURE__ */ Symbol.for("react.suspense"), Mc = /* @__PURE__ */ Symbol.for("react.suspense_list"), Bi = /* @__PURE__ */ Symbol.for("react.memo"), pt2 = /* @__PURE__ */ Symbol.for("react.lazy"), Uc = /* @__PURE__ */ Symbol.for("react.activity"), Rd = /* @__PURE__ */ Symbol.for("react.legacy_hidden"), Yd = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), rc = /* @__PURE__ */ Symbol.for("react.view_transition"), qd = /* @__PURE__ */ Symbol.for("react.recoverable"), g1 = Symbol.iterator;
    function La(l4) {
      return l4 === null || typeof l4 != "object" ? null : (l4 = g1 && l4[g1] || l4["@@iterator"], typeof l4 == "function" ? l4 : null);
    }
    var Bd = /* @__PURE__ */ Symbol.for("react.client.reference");
    function Cc(l4) {
      if (l4 == null) return null;
      if (typeof l4 == "function") return l4.$$typeof === Bd ? null : l4.displayName || l4.name || null;
      if (typeof l4 == "string") return l4;
      switch (l4) {
        case ku:
          return "Fragment";
        case Nc:
          return "Profiler";
        case ay:
          return "StrictMode";
        case Dc:
          return "Suspense";
        case Mc:
          return "SuspenseList";
        case Uc:
          return "Activity";
        case rc:
          return "ViewTransition";
      }
      if (typeof l4 == "object") switch (l4.$$typeof) {
        case Fa:
          return "Portal";
        case dt2:
          return l4.displayName || "Context";
        case ny:
          return (l4._context.displayName || "Context") + ".Consumer";
        case qi:
          var t = l4.render;
          return l4 = l4.displayName, l4 || (l4 = t.displayName || t.name || "", l4 = l4 !== "" ? "ForwardRef(" + l4 + ")" : "ForwardRef"), l4;
        case Bi:
          return t = l4.displayName || null, t !== null ? t : Cc(l4.type) || "Memo";
        case pt2:
          t = l4._payload, l4 = l4._init;
          try {
            return Cc(l4(t));
          } catch {
          }
      }
      return null;
    }
    var $a = Array.isArray, A = $v.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, G2 = Md.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, _u = { pending: false, data: null, method: null, action: null }, Hc = [], Pu = -1;
    function zt(l4) {
      return { current: l4 };
    }
    function hl(l4) {
      0 > Pu || (l4.current = Hc[Pu], Hc[Pu] = null, Pu--);
    }
    function w2(l4, t) {
      Pu++, Hc[Pu] = l4.current, l4.current = t;
    }
    var Tt2 = zt(null), hn = zt(null), Pt2 = zt(null), Ye2 = zt(null);
    function qe(l4, t) {
      switch (w2(Pt2, t), w2(hn, l4), w2(Tt2, null), t.nodeType) {
        case 9:
        case 11:
          l4 = (l4 = t.documentElement) && (l4 = l4.namespaceURI) ? rv(l4) : 0;
          break;
        default:
          if (l4 = t.tagName, t = t.namespaceURI) t = rv(t), l4 = Mm(t, l4);
          else switch (l4) {
            case "svg":
              l4 = 1;
              break;
            case "math":
              l4 = 2;
              break;
            default:
              l4 = 0;
          }
      }
      hl(Tt2), w2(Tt2, l4);
    }
    function sa() {
      hl(Tt2), hl(hn), hl(Pt2);
    }
    function Rc(l4) {
      var t = l4.memoizedState;
      t !== null && (ra._currentValue = t.memoizedState, w2(Ye2, l4)), t = Tt2.current;
      var u2 = Mm(t, l4.type);
      t !== u2 && (w2(hn, l4), w2(Tt2, u2));
    }
    function Be2(l4) {
      hn.current === l4 && (hl(Tt2), hl(hn)), Ye2.current === l4 && (hl(Ye2), ra._currentValue = _u);
    }
    var Jf, S1;
    function xt(l4) {
      if (Jf === void 0) try {
        throw Error();
      } catch (u2) {
        var t = u2.stack.trim().match(/\n( *(at )?)/);
        Jf = t && t[1] || "", S1 = -1 < u2.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < u2.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
      return `
` + Jf + l4 + S1;
    }
    var wf = false;
    function Wf(l4, t) {
      if (!l4 || wf) return "";
      wf = true;
      var u2 = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var a2 = { DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var T2 = function() {
                throw Error();
              };
              if (Object.defineProperty(T2.prototype, "props", { set: function() {
                throw Error();
              } }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(T2, []);
                } catch (s) {
                  var o5 = s;
                }
                Reflect.construct(l4, [], T2);
              } else {
                try {
                  T2.call();
                } catch (s) {
                  o5 = s;
                }
                T2 = false;
                try {
                  var h2 = Object.getOwnPropertyDescriptor(l4.prototype, "props");
                  Object.defineProperty(l4.prototype, "props", { configurable: true, set: function() {
                    throw Error();
                  } }), T2 = true, new l4();
                } finally {
                  T2 && (h2 !== void 0 ? Object.defineProperty(l4.prototype, "props", h2) : delete l4.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (s) {
                o5 = s;
              }
              (T2 = l4()) && typeof T2.catch == "function" && T2.catch(function() {
              });
            }
          } catch (s) {
            if (s && o5 && typeof s.stack == "string") return [s.stack, o5.stack];
          }
          return [null, null];
        } };
        a2.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
        var n2 = Object.getOwnPropertyDescriptor(a2.DetermineComponentFrameRoot, "name");
        n2 && n2.configurable && Object.defineProperty(a2.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
        var e3 = a2.DetermineComponentFrameRoot(), f = e3[0], c = e3[1];
        if (f && c) {
          var i3 = f.split(`
`), y2 = c.split(`
`);
          for (n2 = a2 = 0; a2 < i3.length && !i3[a2].includes("DetermineComponentFrameRoot"); ) a2++;
          for (; n2 < y2.length && !y2[n2].includes("DetermineComponentFrameRoot"); ) n2++;
          if (a2 === i3.length || n2 === y2.length) for (a2 = i3.length - 1, n2 = y2.length - 1; 1 <= a2 && 0 <= n2 && i3[a2] !== y2[n2]; ) n2--;
          for (; 1 <= a2 && 0 <= n2; a2--, n2--) if (i3[a2] !== y2[n2]) {
            if (a2 !== 1 || n2 !== 1) do
              if (a2--, n2--, 0 > n2 || i3[a2] !== y2[n2]) {
                var g2 = `
` + i3[a2].replace(" at new ", " at ");
                return l4.displayName && g2.includes("<anonymous>") && (g2 = g2.replace("<anonymous>", l4.displayName)), g2;
              }
            while (1 <= a2 && 0 <= n2);
            break;
          }
        }
      } finally {
        wf = false, Error.prepareStackTrace = u2;
      }
      return (u2 = l4 ? l4.displayName || l4.name : "") ? xt(u2) : "";
    }
    function Gd(l4, t) {
      switch (l4.tag) {
        case 26:
        case 27:
        case 5:
          return xt(l4.type);
        case 16:
          return xt("Lazy");
        case 13:
          return l4.child !== t && t !== null ? xt("Suspense Fallback") : xt("Suspense");
        case 19:
          return xt("SuspenseList");
        case 0:
        case 15:
          return Wf(l4.type, false);
        case 11:
          return Wf(l4.type.render, false);
        case 1:
          return Wf(l4.type, true);
        case 31:
          return xt("Activity");
        case 30:
          return xt("ViewTransition");
        default:
          return "";
      }
    }
    function T1(l4) {
      try {
        var t = "", u2 = null;
        do
          t += Gd(l4, u2), u2 = l4, l4 = l4.return;
        while (l4);
        return t;
      } catch (a2) {
        return `
Error generating stack: ` + a2.message + `
` + a2.stack;
      }
    }
    var Yc = Object.prototype.hasOwnProperty, Gi = fl.unstable_scheduleCallback, Ff = fl.unstable_cancelCallback, Xd = fl.unstable_shouldYield, Qd = fl.unstable_requestPaint, Ql = fl.unstable_now, jd = fl.unstable_getCurrentPriorityLevel, ey = fl.unstable_ImmediatePriority, fy = fl.unstable_UserBlockingPriority, Ge2 = fl.unstable_NormalPriority, Vd = fl.unstable_LowPriority, cy = fl.unstable_IdlePriority, Zd = fl.log, xd = fl.unstable_setDisableYieldValue, Hn = null, jl = null;
    function wt2(l4) {
      if (typeof Zd == "function" && xd(l4), jl && typeof jl.setStrictMode == "function") try {
        jl.setStrictMode(Hn, l4);
      } catch {
      }
    }
    var Vl = Math.clz32 ? Math.clz32 : Kd, Ld = Math.log, pd = Math.LN2;
    function Kd(l4) {
      return l4 >>>= 0, l4 === 0 ? 32 : 31 - (Ld(l4) / pd | 0) | 0;
    }
    var Wn = 256, Fn = 262144, $n = 4194304;
    function Eu(l4) {
      var t = l4 & 42;
      if (t !== 0) return t;
      switch (l4 & -l4) {
        case 1:
          return 1;
        case 2:
          return 2;
        case 4:
          return 4;
        case 8:
          return 8;
        case 16:
          return 16;
        case 32:
          return 32;
        case 64:
          return 64;
        case 128:
          return 128;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
          return l4 & -l4;
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return l4 & 3932160;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return l4 & 62914560;
        case 67108864:
          return 67108864;
        case 134217728:
          return 134217728;
        case 268435456:
          return 268435456;
        case 536870912:
          return 536870912;
        case 1073741824:
          return 0;
        default:
          return l4;
      }
    }
    function vf(l4, t, u2) {
      var a2 = l4.pendingLanes;
      if (a2 === 0) return 0;
      var n2 = 0, e3 = l4.suspendedLanes, f = l4.pingedLanes;
      l4 = l4.warmLanes;
      var c = a2 & 134217727;
      return c !== 0 ? (a2 = c & ~e3, a2 !== 0 ? n2 = Eu(a2) : (f &= c, f !== 0 ? n2 = Eu(f) : u2 || (u2 = c & ~l4, u2 !== 0 && (n2 = Eu(u2))))) : (c = a2 & ~e3, c !== 0 ? n2 = Eu(c) : f !== 0 ? n2 = Eu(f) : u2 || (u2 = a2 & ~l4, u2 !== 0 && (n2 = Eu(u2)))), n2 === 0 ? 0 : t !== 0 && t !== n2 && (t & e3) === 0 && (e3 = n2 & -n2, u2 = t & -t, e3 >= u2 || e3 === 32 && (u2 & 4194048) !== 0) ? t : n2;
    }
    function Rn(l4, t) {
      return (l4.pendingLanes & ~(l4.suspendedLanes & ~l4.pingedLanes) & t) === 0;
    }
    function iy(l4, t) {
      (t & 8) !== 0 && (t |= t & 32);
      var u2 = l4.entangledLanes;
      if (u2 !== 0) for (l4 = l4.entanglements, u2 &= t; 0 < u2; ) {
        var a2 = 31 - Vl(u2), n2 = 1 << a2;
        t |= l4[a2], u2 &= ~n2;
      }
      return t;
    }
    function Jd(l4, t) {
      switch (l4) {
        case 1:
        case 2:
        case 4:
        case 8:
        case 64:
          return t + 250;
        case 16:
        case 32:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return t + 5e3;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return -1;
        case 67108864:
        case 134217728:
        case 268435456:
        case 536870912:
        case 1073741824:
          return -1;
        default:
          return -1;
      }
    }
    function vy() {
      var l4 = $n;
      return $n <<= 1, ($n & 62914560) === 0 && ($n = 4194304), l4;
    }
    function $f(l4) {
      for (var t = [], u2 = 0; 31 > u2; u2++) t.push(l4);
      return t;
    }
    function Yn(l4, t) {
      l4.pendingLanes |= t, t !== 268435456 && (l4.suspendedLanes = 0, l4.pingedLanes = 0, l4.warmLanes = 0);
    }
    function wd(l4, t, u2, a2, n2, e3) {
      var f = l4.pendingLanes;
      l4.pendingLanes = u2, l4.suspendedLanes = 0, l4.pingedLanes = 0, l4.warmLanes = 0, l4.expiredLanes &= u2, l4.entangledLanes &= u2, l4.errorRecoveryDisabledLanes &= u2, l4.shellSuspendCounter = 0;
      var c = l4.entanglements, i3 = l4.expirationTimes, y2 = l4.hiddenUpdates;
      for (u2 = f & ~u2; 0 < u2; ) {
        var g2 = 31 - Vl(u2), T2 = 1 << g2;
        c[g2] = 0, i3[g2] = -1;
        var o5 = y2[g2];
        if (o5 !== null) for (y2[g2] = null, g2 = 0; g2 < o5.length; g2++) {
          var h2 = o5[g2];
          h2 !== null && (h2.lane &= -536870913);
        }
        u2 &= ~T2;
      }
      a2 !== 0 && yy(l4, a2, 0), e3 !== 0 && n2 === 0 && l4.tag !== 0 && (l4.suspendedLanes |= e3 & ~(f & ~t));
    }
    function yy(l4, t, u2) {
      l4.pendingLanes |= t, l4.suspendedLanes &= ~t;
      var a2 = 31 - Vl(t);
      l4.entangledLanes |= t, l4.entanglements[a2] = l4.entanglements[a2] | 1073741824 | u2 & 261930;
    }
    function oy(l4, t) {
      var u2 = l4.entangledLanes |= t;
      for (l4 = l4.entanglements; u2; ) {
        var a2 = 31 - Vl(u2), n2 = 1 << a2;
        n2 & t | l4[a2] & t && (l4[a2] |= t), u2 &= ~n2;
      }
    }
    function my(l4, t) {
      var u2 = t & -t;
      return u2 = (u2 & 42) !== 0 ? 1 : Xi(u2), (u2 & (l4.suspendedLanes | t)) !== 0 ? 0 : u2;
    }
    function Xi(l4) {
      switch (l4) {
        case 2:
          l4 = 1;
          break;
        case 8:
          l4 = 4;
          break;
        case 32:
          l4 = 16;
          break;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          l4 = 128;
          break;
        case 268435456:
          l4 = 134217728;
          break;
        default:
          l4 = 0;
      }
      return l4;
    }
    function Qi(l4) {
      return l4 &= -l4, 2 < l4 ? 8 < l4 ? (l4 & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
    }
    function dy() {
      var l4 = G2.p;
      return l4 !== 0 ? l4 : (l4 = window.event, l4 === void 0 ? 32 : Fm(l4.type));
    }
    function E1(l4, t) {
      var u2 = G2.p;
      try {
        return G2.p = l4, t();
      } finally {
        G2.p = u2;
      }
    }
    var Bt2 = Math.random().toString(36).slice(2), ml = "__reactFiber$" + Bt2, Rl = "__reactProps$" + Bt2, Ra = "__reactContainer$" + Bt2, s1 = "__reactEvents$" + Bt2, Wd = "__reactListeners$" + Bt2, Fd = "__reactHandles$" + Bt2, z1 = "__reactResources$" + Bt2, qn = "__reactMarker$" + Bt2, Xe2 = "__reactLoad$" + Bt2;
    function yf(l4) {
      delete l4[ml], delete l4[Rl], delete l4[Wd], delete l4[Fd];
    }
    function bu(l4) {
      var t;
      if (t = l4[ml]) return t;
      for (var u2 = l4.parentNode; u2; ) {
        if (t = u2[Ra] || u2[ml]) {
          if (u2 = t.alternate, t.child !== null || u2 !== null && u2.child !== null) for (l4 = Xv(l4); l4 !== null; ) {
            if (u2 = l4[ml]) return u2;
            l4 = Xv(l4);
          }
          return t;
        }
        l4 = u2, u2 = l4.parentNode;
      }
      return null;
    }
    function Ya(l4) {
      if (l4 = l4[ml] || l4[Ra]) {
        var t = l4.tag;
        if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return l4;
      }
      return null;
    }
    function Ia(l4) {
      var t = l4.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return l4.stateNode;
      throw Error(E2(33));
    }
    function va(l4) {
      var t = l4[z1];
      return t || (t = l4[z1] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
    }
    function vl(l4) {
      l4[qn] = true;
    }
    function hy(l4) {
      l4[Xe2] = void 0;
    }
    var gy = /* @__PURE__ */ new Set(), Sy = {};
    function Xu(l4, t) {
      za(l4, t), za(l4 + "Capture", t);
    }
    function za(l4, t) {
      for (Sy[l4] = t, l4 = 0; l4 < t.length; l4++) gy.add(t[l4]);
    }
    var $d = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), b1 = {}, O1 = {};
    function Id(l4) {
      return Yc.call(O1, l4) ? true : Yc.call(b1, l4) ? false : $d.test(l4) ? O1[l4] = true : (b1[l4] = true, false);
    }
    var q = false;
    function _1() {
      var l4 = q;
      return q = false, l4;
    }
    function he2(l4, t, u2) {
      if (Id(t)) if (u2 === null) l4.removeAttribute(t);
      else {
        switch (typeof u2) {
          case "undefined":
          case "function":
          case "symbol":
            l4.removeAttribute(t);
            return;
          case "boolean":
            var a2 = t.toLowerCase().slice(0, 5);
            if (a2 !== "data-" && a2 !== "aria-") {
              l4.removeAttribute(t);
              return;
            }
        }
        l4.setAttribute(t, u2);
      }
    }
    function In(l4, t, u2) {
      if (u2 === null) l4.removeAttribute(t);
      else {
        switch (typeof u2) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            l4.removeAttribute(t);
            return;
        }
        l4.setAttribute(t, u2);
      }
    }
    function _t(l4, t, u2, a2) {
      if (a2 === null) l4.removeAttribute(u2);
      else {
        switch (typeof a2) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            l4.removeAttribute(u2);
            return;
        }
        l4.setAttributeNS(t, u2, a2);
      }
    }
    function ql(l4) {
      switch (typeof l4) {
        case "bigint":
        case "boolean":
        case "number":
        case "string":
        case "undefined":
          return l4;
        case "object":
          return l4;
        default:
          return "";
      }
    }
    function Ty(l4) {
      var t = l4.type;
      return (l4 = l4.nodeName) && l4.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
    }
    function kd(l4, t, u2) {
      var a2 = Object.getOwnPropertyDescriptor(l4.constructor.prototype, t);
      if (!l4.hasOwnProperty(t) && typeof a2 < "u" && typeof a2.get == "function" && typeof a2.set == "function") {
        var n2 = a2.get, e3 = a2.set;
        return Object.defineProperty(l4, t, { configurable: true, get: function() {
          return n2.call(this);
        }, set: function(f) {
          u2 = "" + f, e3.call(this, f);
        } }), Object.defineProperty(l4, t, { enumerable: a2.enumerable }), { getValue: function() {
          return u2;
        }, setValue: function(f) {
          u2 = "" + f;
        }, stopTracking: function() {
          l4._valueTracker = null, delete l4[t];
        } };
      }
    }
    function qc(l4) {
      if (!l4._valueTracker) {
        var t = Ty(l4) ? "checked" : "value";
        l4._valueTracker = kd(l4, t, "" + l4[t]);
      }
    }
    function Ey(l4) {
      if (!l4) return false;
      var t = l4._valueTracker;
      if (!t) return true;
      var u2 = t.getValue(), a2 = "";
      return l4 && (a2 = Ty(l4) ? l4.checked ? "true" : "false" : l4.value), l4 = a2, l4 !== u2 ? (t.setValue(l4), true) : false;
    }
    var Pd = /[\n"\\]/g;
    function Fl(l4) {
      return l4.replace(Pd, function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      });
    }
    function Bc(l4, t, u2, a2, n2, e3, f, c) {
      l4.name = "", f != null && typeof f != "function" && typeof f != "symbol" && typeof f != "boolean" ? l4.type = f : l4.removeAttribute("type"), t != null ? f === "number" ? (t === 0 && l4.value === "" || l4.value != t) && (l4.value = "" + ql(t)) : l4.value !== "" + ql(t) && (l4.value = "" + ql(t)) : f !== "submit" && f !== "reset" || l4.removeAttribute("value"), t != null ? f === "number" && l4.value == t ? If(l4, ql(l4.value)) : If(l4, ql(t)) : u2 != null ? If(l4, ql(u2)) : a2 != null && l4.removeAttribute("value"), n2 == null && e3 != null && (l4.defaultChecked = !!e3), n2 != null && (l4.checked = n2 && typeof n2 != "function" && typeof n2 != "symbol"), c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" ? l4.name = "" + ql(c) : l4.removeAttribute("name");
    }
    function sy(l4, t, u2, a2, n2, e3, f, c) {
      if (e3 != null && typeof e3 != "function" && typeof e3 != "symbol" && typeof e3 != "boolean" && (l4.type = e3), t != null || u2 != null) {
        if (!(e3 !== "submit" && e3 !== "reset" || t != null)) {
          qc(l4);
          return;
        }
        u2 = u2 != null ? "" + ql(u2) : "", t = t != null ? "" + ql(t) : u2, c || t === l4.value || (l4.value = t), l4.defaultValue = t;
      }
      a2 = a2 ?? n2, a2 = typeof a2 != "function" && typeof a2 != "symbol" && !!a2, l4.checked = c ? l4.checked : !!a2, l4.defaultChecked = !!a2, f != null && typeof f != "function" && typeof f != "symbol" && typeof f != "boolean" && (l4.name = f), qc(l4);
    }
    function If(l4, t) {
      l4.defaultValue !== "" + t && (l4.defaultValue = "" + t);
    }
    function ya(l4, t, u2, a2) {
      if (l4 = l4.options, t) {
        t = {};
        for (var n2 = 0; n2 < u2.length; n2++) t["$" + u2[n2]] = true;
        for (u2 = 0; u2 < l4.length; u2++) n2 = t.hasOwnProperty("$" + l4[u2].value), l4[u2].selected !== n2 && (l4[u2].selected = n2), n2 && a2 && (l4[u2].defaultSelected = true);
      } else {
        for (u2 = "" + ql(u2), t = null, n2 = 0; n2 < l4.length; n2++) {
          if (l4[n2].value === u2) {
            l4[n2].selected = true, a2 && (l4[n2].defaultSelected = true);
            return;
          }
          t !== null || l4[n2].disabled || (t = l4[n2]);
        }
        t !== null && (t.selected = true);
      }
    }
    function zy(l4, t, u2) {
      if (t != null && (t = "" + ql(t), t !== l4.value && (l4.value = t), u2 == null)) {
        l4.defaultValue !== t && (l4.defaultValue = t);
        return;
      }
      l4.defaultValue = u2 != null ? "" + ql(u2) : "";
    }
    function by(l4, t, u2, a2) {
      if (t == null) {
        if (a2 != null) {
          if (u2 != null) throw Error(E2(92));
          if ($a(a2)) {
            if (1 < a2.length) throw Error(E2(93));
            a2 = a2[0];
          }
          u2 = a2;
        }
        u2 == null && (u2 = ""), t = u2;
      }
      u2 = ql(t), l4.defaultValue = u2, a2 = l4.textContent, a2 === u2 && a2 !== "" && a2 !== null && (l4.value = a2), qc(l4);
    }
    function ba(l4, t) {
      if (t) {
        var u2 = l4.firstChild;
        if (u2 && u2 === l4.lastChild && u2.nodeType === 3) {
          u2.nodeValue = t;
          return;
        }
      }
      l4.textContent = t;
    }
    var lh = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
    function A1(l4, t, u2) {
      var a2 = t.indexOf("--") === 0;
      u2 == null || typeof u2 == "boolean" || u2 === "" ? a2 ? l4.setProperty(t, "") : t === "float" ? l4.cssFloat = "" : l4[t] = "" : a2 ? l4.setProperty(t, u2) : typeof u2 != "number" || u2 === 0 || lh.has(t) ? t === "float" ? l4.cssFloat = u2 : l4[t] = ("" + u2).trim() : l4[t] = u2 + "px";
    }
    function Oy(l4, t, u2) {
      if (t != null && typeof t != "object") throw Error(E2(62));
      if (l4 = l4.style, u2 != null) {
        for (var a2 in u2) !u2.hasOwnProperty(a2) || t != null && t.hasOwnProperty(a2) || (a2.indexOf("--") === 0 ? l4.setProperty(a2, "") : a2 === "float" ? l4.cssFloat = "" : l4[a2] = "", q = true);
        for (var n2 in t) a2 = t[n2], t.hasOwnProperty(n2) && u2[n2] !== a2 && (A1(l4, n2, a2), q = true);
      } else for (var e3 in t) t.hasOwnProperty(e3) && A1(l4, e3, t[e3]);
    }
    function ji(l4) {
      if (l4.indexOf("-") === -1) return false;
      switch (l4) {
        case "annotation-xml":
        case "color-profile":
        case "font-face":
        case "font-face-src":
        case "font-face-uri":
        case "font-face-format":
        case "font-face-name":
        case "missing-glyph":
          return false;
        default:
          return true;
      }
    }
    var th = /* @__PURE__ */ new Map([["acceptCharset", "accept-charset"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"], ["crossOrigin", "crossorigin"], ["accentHeight", "accent-height"], ["alignmentBaseline", "alignment-baseline"], ["arabicForm", "arabic-form"], ["baselineShift", "baseline-shift"], ["capHeight", "cap-height"], ["clipPath", "clip-path"], ["clipRule", "clip-rule"], ["colorInterpolation", "color-interpolation"], ["colorInterpolationFilters", "color-interpolation-filters"], ["colorProfile", "color-profile"], ["colorRendering", "color-rendering"], ["dominantBaseline", "dominant-baseline"], ["enableBackground", "enable-background"], ["fillOpacity", "fill-opacity"], ["fillRule", "fill-rule"], ["floodColor", "flood-color"], ["floodOpacity", "flood-opacity"], ["fontFamily", "font-family"], ["fontSize", "font-size"], ["fontSizeAdjust", "font-size-adjust"], ["fontStretch", "font-stretch"], ["fontStyle", "font-style"], ["fontVariant", "font-variant"], ["fontWeight", "font-weight"], ["glyphName", "glyph-name"], ["glyphOrientationHorizontal", "glyph-orientation-horizontal"], ["glyphOrientationVertical", "glyph-orientation-vertical"], ["horizAdvX", "horiz-adv-x"], ["horizOriginX", "horiz-origin-x"], ["imageRendering", "image-rendering"], ["letterSpacing", "letter-spacing"], ["lightingColor", "lighting-color"], ["markerEnd", "marker-end"], ["markerMid", "marker-mid"], ["markerStart", "marker-start"], ["maskType", "mask-type"], ["overlinePosition", "overline-position"], ["overlineThickness", "overline-thickness"], ["paintOrder", "paint-order"], ["panose-1", "panose-1"], ["pointerEvents", "pointer-events"], ["renderingIntent", "rendering-intent"], ["shapeRendering", "shape-rendering"], ["stopColor", "stop-color"], ["stopOpacity", "stop-opacity"], ["strikethroughPosition", "strikethrough-position"], ["strikethroughThickness", "strikethrough-thickness"], ["strokeDasharray", "stroke-dasharray"], ["strokeDashoffset", "stroke-dashoffset"], ["strokeLinecap", "stroke-linecap"], ["strokeLinejoin", "stroke-linejoin"], ["strokeMiterlimit", "stroke-miterlimit"], ["strokeOpacity", "stroke-opacity"], ["strokeWidth", "stroke-width"], ["textAnchor", "text-anchor"], ["textDecoration", "text-decoration"], ["textRendering", "text-rendering"], ["transformOrigin", "transform-origin"], ["underlinePosition", "underline-position"], ["underlineThickness", "underline-thickness"], ["unicodeBidi", "unicode-bidi"], ["unicodeRange", "unicode-range"], ["unitsPerEm", "units-per-em"], ["vAlphabetic", "v-alphabetic"], ["vHanging", "v-hanging"], ["vIdeographic", "v-ideographic"], ["vMathematical", "v-mathematical"], ["vectorEffect", "vector-effect"], ["vertAdvY", "vert-adv-y"], ["vertOriginX", "vert-origin-x"], ["vertOriginY", "vert-origin-y"], ["wordSpacing", "word-spacing"], ["writingMode", "writing-mode"], ["xmlnsXlink", "xmlns:xlink"], ["xHeight", "x-height"]]), uh = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function ge2(l4) {
      return uh.test("" + l4) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : l4;
    }
    function ht2() {
    }
    var Gc = null;
    function Vi(l4) {
      return l4 = l4.target || l4.srcElement || window, l4.correspondingUseElement && (l4 = l4.correspondingUseElement), l4.nodeType === 3 ? l4.parentNode : l4;
    }
    var la = null, oa = null;
    function N1(l4) {
      var t = Ya(l4);
      if (t && (l4 = t.stateNode)) {
        var u2 = l4[Rl] || null;
        l: switch (l4 = t.stateNode, t.type) {
          case "input":
            if (Bc(l4, u2.value, u2.defaultValue, u2.defaultValue, u2.checked, u2.defaultChecked, u2.type, u2.name), t = u2.name, u2.type === "radio" && t != null) {
              for (u2 = l4; u2.parentNode; ) u2 = u2.parentNode;
              for (u2 = u2.querySelectorAll('input[name="' + Fl("" + t) + '"][type="radio"]'), t = 0; t < u2.length; t++) {
                var a2 = u2[t];
                if (a2 !== l4 && a2.form === l4.form) {
                  var n2 = a2[Rl] || null;
                  if (!n2) throw Error(E2(90));
                  Bc(a2, n2.value, n2.defaultValue, n2.defaultValue, n2.checked, n2.defaultChecked, n2.type, n2.name);
                }
              }
              for (t = 0; t < u2.length; t++) a2 = u2[t], a2.form === l4.form && Ey(a2);
            }
            break l;
          case "textarea":
            zy(l4, u2.value, u2.defaultValue);
            break l;
          case "select":
            t = u2.value, t != null && ya(l4, !!u2.multiple, t, false);
        }
      }
    }
    var kf = false;
    function _y(l4, t, u2) {
      if (kf) return l4(t, u2);
      kf = true;
      try {
        var a2 = l4(t);
        return a2;
      } finally {
        if (kf = false, (la !== null || oa !== null) && (Af(), la && (t = la, l4 = oa, oa = la = null, N1(t), l4))) for (t = 0; t < l4.length; t++) N1(l4[t]);
      }
    }
    function gn(l4, t) {
      var u2 = l4.stateNode;
      if (u2 === null) return null;
      var a2 = u2[Rl] || null;
      if (a2 === null) return null;
      u2 = a2[t];
      l: switch (t) {
        case "onClick":
        case "onClickCapture":
        case "onDoubleClick":
        case "onDoubleClickCapture":
        case "onMouseDown":
        case "onMouseDownCapture":
        case "onMouseMove":
        case "onMouseMoveCapture":
        case "onMouseUp":
        case "onMouseUpCapture":
        case "onMouseEnter":
          (a2 = !a2.disabled) || (l4 = l4.type, a2 = !(l4 === "button" || l4 === "input" || l4 === "select" || l4 === "textarea")), l4 = !a2;
          break l;
        default:
          l4 = false;
      }
      if (l4) return null;
      if (u2 && typeof u2 != "function") throw Error(E2(231, t, typeof u2));
      return u2;
    }
    var rt2 = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Xc = false;
    if (rt2) try {
      Ku = {}, Object.defineProperty(Ku, "passive", { get: function() {
        Xc = true;
      } }), window.addEventListener("test", Ku, Ku), window.removeEventListener("test", Ku, Ku);
    } catch {
      Xc = false;
    }
    var Ku, Wt = null, Zi = null, Se = null;
    function Ay() {
      if (Se) return Se;
      var l4, t = Zi, u2 = t.length, a2, n2 = "value" in Wt ? Wt.value : Wt.textContent, e3 = n2.length;
      for (l4 = 0; l4 < u2 && t[l4] === n2[l4]; l4++) ;
      var f = u2 - l4;
      for (a2 = 1; a2 <= f && t[u2 - a2] === n2[e3 - a2]; a2++) ;
      return Se = n2.slice(l4, 1 < a2 ? 1 - a2 : void 0);
    }
    function Te2(l4) {
      var t = l4.keyCode;
      return "charCode" in l4 ? (l4 = l4.charCode, l4 === 0 && t === 13 && (l4 = 13)) : l4 = t, l4 === 10 && (l4 = 13), 32 <= l4 || l4 === 13 ? l4 : 0;
    }
    function kn() {
      return true;
    }
    function D1() {
      return false;
    }
    function Nl(l4) {
      function t(u2, a2, n2, e3, f) {
        this._reactName = u2, this._targetInst = n2, this.type = a2, this.nativeEvent = e3, this.target = f, this.currentTarget = null;
        for (var c in l4) l4.hasOwnProperty(c) && (u2 = l4[c], this[c] = u2 ? u2(e3) : e3[c]);
        return this.isDefaultPrevented = (e3.defaultPrevented != null ? e3.defaultPrevented : e3.returnValue === false) ? kn : D1, this.isPropagationStopped = D1, this;
      }
      return L(t.prototype, { preventDefault: function() {
        this.defaultPrevented = true;
        var u2 = this.nativeEvent;
        u2 && (u2.preventDefault ? u2.preventDefault() : typeof u2.returnValue != "unknown" && (u2.returnValue = false), this.isDefaultPrevented = kn);
      }, stopPropagation: function() {
        var u2 = this.nativeEvent;
        u2 && (u2.stopPropagation ? u2.stopPropagation() : typeof u2.cancelBubble != "unknown" && (u2.cancelBubble = true), this.isPropagationStopped = kn);
      }, persist: function() {
      }, isPersistent: kn }), t;
    }
    var hu = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(l4) {
      return l4.timeStamp || Date.now();
    }, defaultPrevented: 0, isTrusted: 0 }, of = Nl(hu), Bn = L({}, hu, { view: 0, detail: 0 }), ah = Nl(Bn), Pf, lc, pa, mf = L({}, Bn, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: xi, button: 0, buttons: 0, relatedTarget: function(l4) {
      return l4.relatedTarget === void 0 ? l4.fromElement === l4.srcElement ? l4.toElement : l4.fromElement : l4.relatedTarget;
    }, movementX: function(l4) {
      return "movementX" in l4 ? l4.movementX : (l4 !== pa && (pa && l4.type === "mousemove" ? (Pf = l4.screenX - pa.screenX, lc = l4.screenY - pa.screenY) : lc = Pf = 0, pa = l4), Pf);
    }, movementY: function(l4) {
      return "movementY" in l4 ? l4.movementY : lc;
    } }), M1 = Nl(mf), nh = L({}, mf, { dataTransfer: 0 }), eh = Nl(nh), fh = L({}, Bn, { relatedTarget: 0 }), tc = Nl(fh), ch = L({}, hu, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), ih = Nl(ch), vh = L({}, hu, { clipboardData: function(l4) {
      return "clipboardData" in l4 ? l4.clipboardData : window.clipboardData;
    } }), yh = Nl(vh), oh = L({}, hu, { data: 0 }), U1 = Nl(oh), mh = { Esc: "Escape", Spacebar: " ", Left: "ArrowLeft", Up: "ArrowUp", Right: "ArrowRight", Down: "ArrowDown", Del: "Delete", Win: "OS", Menu: "ContextMenu", Apps: "ContextMenu", Scroll: "ScrollLock", MozPrintableKey: "Unidentified" }, dh = { 8: "Backspace", 9: "Tab", 12: "Clear", 13: "Enter", 16: "Shift", 17: "Control", 18: "Alt", 19: "Pause", 20: "CapsLock", 27: "Escape", 32: " ", 33: "PageUp", 34: "PageDown", 35: "End", 36: "Home", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 45: "Insert", 46: "Delete", 112: "F1", 113: "F2", 114: "F3", 115: "F4", 116: "F5", 117: "F6", 118: "F7", 119: "F8", 120: "F9", 121: "F10", 122: "F11", 123: "F12", 144: "NumLock", 145: "ScrollLock", 224: "Meta" }, hh = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
    function gh(l4) {
      var t = this.nativeEvent;
      return t.getModifierState ? t.getModifierState(l4) : (l4 = hh[l4]) ? !!t[l4] : false;
    }
    function xi() {
      return gh;
    }
    var Sh = L({}, Bn, { key: function(l4) {
      if (l4.key) {
        var t = mh[l4.key] || l4.key;
        if (t !== "Unidentified") return t;
      }
      return l4.type === "keypress" ? (l4 = Te2(l4), l4 === 13 ? "Enter" : String.fromCharCode(l4)) : l4.type === "keydown" || l4.type === "keyup" ? dh[l4.keyCode] || "Unidentified" : "";
    }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: xi, charCode: function(l4) {
      return l4.type === "keypress" ? Te2(l4) : 0;
    }, keyCode: function(l4) {
      return l4.type === "keydown" || l4.type === "keyup" ? l4.keyCode : 0;
    }, which: function(l4) {
      return l4.type === "keypress" ? Te2(l4) : l4.type === "keydown" || l4.type === "keyup" ? l4.keyCode : 0;
    } }), Th = Nl(Sh), Eh = L({}, mf, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), r1 = Nl(Eh), sh = L({}, hu, { submitter: 0 }), zh = Nl(sh), bh = L({}, Bn, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: xi }), Oh = Nl(bh), _h = L({}, hu, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Ah = Nl(_h), Nh = L({}, mf, { deltaX: function(l4) {
      return "deltaX" in l4 ? l4.deltaX : "wheelDeltaX" in l4 ? -l4.wheelDeltaX : 0;
    }, deltaY: function(l4) {
      return "deltaY" in l4 ? l4.deltaY : "wheelDeltaY" in l4 ? -l4.wheelDeltaY : "wheelDelta" in l4 ? -l4.wheelDelta : 0;
    }, deltaZ: 0, deltaMode: 0 }), Dh = Nl(Nh), Mh = L({}, hu, { newState: 0, oldState: 0, source: 0 }), Uh = Nl(Mh), rh = [9, 13, 27, 32], Li = rt2 && "CompositionEvent" in window, ln = null;
    rt2 && "documentMode" in document && (ln = document.documentMode);
    var Ch = rt2 && "TextEvent" in window && !ln, Ny = rt2 && (!Li || ln && 8 < ln && 11 >= ln), C1 = " ", H1 = false;
    function Dy(l4, t) {
      switch (l4) {
        case "keyup":
          return rh.indexOf(t.keyCode) !== -1;
        case "keydown":
          return t.keyCode !== 229;
        case "keypress":
        case "mousedown":
        case "focusout":
          return true;
        default:
          return false;
      }
    }
    function My(l4) {
      return l4 = l4.detail, typeof l4 == "object" && "data" in l4 ? l4.data : null;
    }
    var ta = false;
    function Hh(l4, t) {
      switch (l4) {
        case "compositionend":
          return My(t);
        case "keypress":
          return t.which !== 32 ? null : (H1 = true, C1);
        case "textInput":
          return l4 = t.data, l4 === C1 && H1 ? null : l4;
        default:
          return null;
      }
    }
    function Rh(l4, t) {
      if (ta) return l4 === "compositionend" || !Li && Dy(l4, t) ? (l4 = Ay(), Se = Zi = Wt = null, ta = false, l4) : null;
      switch (l4) {
        case "paste":
          return null;
        case "keypress":
          if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
            if (t.char && 1 < t.char.length) return t.char;
            if (t.which) return String.fromCharCode(t.which);
          }
          return null;
        case "compositionend":
          return Ny && t.locale !== "ko" ? null : t.data;
        default:
          return null;
      }
    }
    var Yh = { color: true, date: true, datetime: true, "datetime-local": true, email: true, month: true, number: true, password: true, range: true, search: true, tel: true, text: true, time: true, url: true, week: true };
    function R1(l4) {
      var t = l4 && l4.nodeName && l4.nodeName.toLowerCase();
      return t === "input" ? !!Yh[l4.type] : t === "textarea";
    }
    function Uy(l4, t, u2, a2) {
      la ? oa ? oa.push(a2) : oa = [a2] : la = a2, t = ef(t, "onChange"), 0 < t.length && (u2 = new of("onChange", "change", null, u2, a2), l4.push({ event: u2, listeners: t }));
    }
    var tn = null, Sn = null;
    function qh(l4) {
      Am(l4, 0);
    }
    function df(l4) {
      var t = Ia(l4);
      if (Ey(t)) return l4;
    }
    function Y1(l4, t) {
      if (l4 === "change") return t;
    }
    var ry = false;
    rt2 && (rt2 ? (le = "oninput" in document, le || (uc = document.createElement("div"), uc.setAttribute("oninput", "return;"), le = typeof uc.oninput == "function"), Pn = le) : Pn = false, ry = Pn && (!document.documentMode || 9 < document.documentMode));
    var Pn, le, uc;
    function q1() {
      tn && (tn.detachEvent("onpropertychange", Cy), Sn = tn = null);
    }
    function Cy(l4) {
      if (l4.propertyName === "value" && df(Sn)) {
        var t = [];
        Uy(t, Sn, l4, Vi(l4)), _y(qh, t);
      }
    }
    function Bh(l4, t, u2) {
      l4 === "focusin" ? (q1(), tn = t, Sn = u2, tn.attachEvent("onpropertychange", Cy)) : l4 === "focusout" && q1();
    }
    function Gh(l4) {
      if (l4 === "selectionchange" || l4 === "keyup" || l4 === "keydown") return df(Sn);
    }
    function Xh(l4, t) {
      if (l4 === "click") return df(t);
    }
    function Qh(l4, t) {
      if (l4 === "input" || l4 === "change") return df(t);
    }
    function jh(l4, t) {
      return l4 === t && (l4 !== 0 || 1 / l4 === 1 / t) || l4 !== l4 && t !== t;
    }
    var xl = typeof Object.is == "function" ? Object.is : jh;
    function Tn(l4, t) {
      if (xl(l4, t)) return true;
      if (typeof l4 != "object" || l4 === null || typeof t != "object" || t === null) return false;
      var u2 = Object.keys(l4), a2 = Object.keys(t);
      if (u2.length !== a2.length) return false;
      for (a2 = 0; a2 < u2.length; a2++) {
        var n2 = u2[a2];
        if (!Yc.call(t, n2) || !xl(l4[n2], t[n2])) return false;
      }
      return true;
    }
    function Qc(l4) {
      if (l4 = l4 || (typeof document < "u" ? document : void 0), typeof l4 > "u") return null;
      try {
        return l4.activeElement || l4.body;
      } catch {
        return l4.body;
      }
    }
    function B1(l4) {
      for (; l4 && l4.firstChild; ) l4 = l4.firstChild;
      return l4;
    }
    function G1(l4, t) {
      var u2 = B1(l4);
      l4 = 0;
      for (var a2; u2; ) {
        if (u2.nodeType === 3) {
          if (a2 = l4 + u2.textContent.length, l4 <= t && a2 >= t) return { node: u2, offset: t - l4 };
          l4 = a2;
        }
        l: {
          for (; u2; ) {
            if (u2.nextSibling) {
              u2 = u2.nextSibling;
              break l;
            }
            u2 = u2.parentNode;
          }
          u2 = void 0;
        }
        u2 = B1(u2);
      }
    }
    function Hy(l4, t) {
      return l4 && t ? l4 === t ? true : l4 && l4.nodeType === 3 ? false : t && t.nodeType === 3 ? Hy(l4, t.parentNode) : "contains" in l4 ? l4.contains(t) : l4.compareDocumentPosition ? !!(l4.compareDocumentPosition(t) & 16) : false : false;
    }
    function Ry(l4) {
      l4 = l4 != null && l4.ownerDocument != null && l4.ownerDocument.defaultView != null ? l4.ownerDocument.defaultView : window;
      for (var t = Qc(l4.document); t instanceof l4.HTMLIFrameElement; ) {
        try {
          var u2 = typeof t.contentWindow.location.href == "string";
        } catch {
          u2 = false;
        }
        if (u2) l4 = t.contentWindow;
        else break;
        t = Qc(l4.document);
      }
      return t;
    }
    function pi(l4) {
      var t = l4 && l4.nodeName && l4.nodeName.toLowerCase();
      return t && (t === "input" && (l4.type === "text" || l4.type === "search" || l4.type === "tel" || l4.type === "url" || l4.type === "password") || t === "textarea" || l4.contentEditable === "true");
    }
    var Vh = rt2 && "documentMode" in document && 11 >= document.documentMode, ua = null, jc = null, un = null, Vc = false;
    function X1(l4, t, u2) {
      var a2 = u2.window === u2 ? u2.document : u2.nodeType === 9 ? u2 : u2.ownerDocument;
      Vc || ua == null || ua !== Qc(a2) || (a2 = ua, "selectionStart" in a2 && pi(a2) ? a2 = { start: a2.selectionStart, end: a2.selectionEnd } : (a2 = (a2.ownerDocument && a2.ownerDocument.defaultView || window).getSelection(), a2 = { anchorNode: a2.anchorNode, anchorOffset: a2.anchorOffset, focusNode: a2.focusNode, focusOffset: a2.focusOffset }), un && Tn(un, a2) || (un = a2, a2 = ef(jc, "onSelect"), 0 < a2.length && (t = new of("onSelect", "select", null, t, u2), l4.push({ event: t, listeners: a2 }), t.target = ua)));
    }
    function Su(l4, t) {
      var u2 = {};
      return u2[l4.toLowerCase()] = t.toLowerCase(), u2["Webkit" + l4] = "webkit" + t, u2["Moz" + l4] = "moz" + t, u2;
    }
    var aa = { animationend: Su("Animation", "AnimationEnd"), animationiteration: Su("Animation", "AnimationIteration"), animationstart: Su("Animation", "AnimationStart"), transitionrun: Su("Transition", "TransitionRun"), transitionstart: Su("Transition", "TransitionStart"), transitioncancel: Su("Transition", "TransitionCancel"), transitionend: Su("Transition", "TransitionEnd") }, ac = {}, Yy = {};
    rt2 && (Yy = document.createElement("div").style, "AnimationEvent" in window || (delete aa.animationend.animation, delete aa.animationiteration.animation, delete aa.animationstart.animation), "TransitionEvent" in window || delete aa.transitionend.transition);
    function Qu(l4) {
      if (ac[l4]) return ac[l4];
      if (!aa[l4]) return l4;
      var t = aa[l4], u2;
      for (u2 in t) if (t.hasOwnProperty(u2) && u2 in Yy) return ac[l4] = t[u2];
      return l4;
    }
    var qy = Qu("animationend"), By = Qu("animationiteration"), Gy = Qu("animationstart"), Zh = Qu("transitionrun"), xh = Qu("transitionstart"), Lh = Qu("transitioncancel"), Xy = Qu("transitionend"), Qy = /* @__PURE__ */ new Map(), Zc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
    Zc.push("scrollEnd");
    function et2(l4, t) {
      Qy.set(l4, t), Xu(t, [l4]);
    }
    var ph = 0;
    function Ct2(l4, t) {
      if (l4.name != null && l4.name !== "auto") return l4.name;
      if (t.autoName !== null) return t.autoName;
      l4 = nt2.identifierPrefix;
      var u2 = ph++;
      return l4 = "_" + l4 + "t_" + u2.toString(32) + "_", t.autoName = l4;
    }
    function Q1(l4) {
      if (l4 == null || typeof l4 == "string") return l4;
      var t = null, u2 = Ea;
      if (u2 !== null) for (var a2 = 0; a2 < u2.length; a2++) {
        var n2 = l4[u2[a2]];
        if (n2 != null) {
          if (n2 === "none") return "none";
          t = t == null ? n2 : t + (" " + n2);
        }
      }
      return t ?? l4.default;
    }
    function Gt(l4, t) {
      return l4 = Q1(l4), t = Q1(t), t == null ? l4 === "auto" ? null : l4 : t === "auto" ? null : t;
    }
    var Qe2 = typeof reportError == "function" ? reportError : function(l4) {
      if (typeof window == "object" && typeof window.ErrorEvent == "function") {
        var t = new window.ErrorEvent("error", { bubbles: true, cancelable: true, message: typeof l4 == "object" && l4 !== null && typeof l4.message == "string" ? String(l4.message) : String(l4), error: l4 });
        if (!window.dispatchEvent(t)) return;
      } else if (typeof process == "object" && typeof process.emit == "function") {
        process.emit("uncaughtException", l4);
        return;
      }
      console.error(l4);
    }, Jl = [], na = 0, Ki = 0;
    function hf() {
      for (var l4 = na, t = Ki = na = 0; t < l4; ) {
        var u2 = Jl[t];
        Jl[t++] = null;
        var a2 = Jl[t];
        Jl[t++] = null;
        var n2 = Jl[t];
        Jl[t++] = null;
        var e3 = Jl[t];
        if (Jl[t++] = null, a2 !== null && n2 !== null) {
          var f = a2.pending;
          f === null ? n2.next = n2 : (n2.next = f.next, f.next = n2), a2.pending = n2;
        }
        e3 !== 0 && jy(u2, n2, e3);
      }
    }
    function gf(l4, t, u2, a2) {
      Jl[na++] = l4, Jl[na++] = t, Jl[na++] = u2, Jl[na++] = a2, Ki |= a2, l4.lanes |= a2, l4 = l4.alternate, l4 !== null && (l4.lanes |= a2);
    }
    function Ji(l4, t, u2, a2) {
      return gf(l4, t, u2, a2), je2(l4);
    }
    function ju(l4, t) {
      return gf(l4, null, null, t), je2(l4);
    }
    function jy(l4, t, u2) {
      l4.lanes |= u2;
      var a2 = l4.alternate;
      a2 !== null && (a2.lanes |= u2);
      for (var n2 = false, e3 = l4.return; e3 !== null; ) e3.childLanes |= u2, a2 = e3.alternate, a2 !== null && (a2.childLanes |= u2), e3.tag === 22 && (l4 = e3.stateNode, l4 === null || l4._visibility & 1 || (n2 = true)), l4 = e3, e3 = e3.return;
      return l4.tag === 3 ? (e3 = l4.stateNode, n2 && t !== null && (n2 = 31 - Vl(u2), l4 = e3.hiddenUpdates, a2 = l4[n2], a2 === null ? l4[n2] = [t] : a2.push(t), t.lane = u2 | 536870912), e3) : null;
    }
    function je2(l4) {
      if (50 < dn) throw dn = 0, Me2 = null, Error(E2(185));
      for (var t = l4.return; t !== null; ) l4 = t, t = l4.return;
      return l4.tag === 3 ? l4.stateNode : null;
    }
    var ea = {};
    function Kh(l4, t, u2, a2) {
      this.tag = l4, this.key = u2, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a2, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
    }
    function rl(l4, t, u2, a2) {
      return new Kh(l4, t, u2, a2);
    }
    function wi(l4) {
      return l4 = l4.prototype, !(!l4 || !l4.isReactComponent);
    }
    function Mt2(l4, t) {
      var u2 = l4.alternate;
      return u2 === null ? (u2 = rl(l4.tag, t, l4.key, l4.mode), u2.elementType = l4.elementType, u2.type = l4.type, u2.stateNode = l4.stateNode, u2.alternate = l4, l4.alternate = u2) : (u2.pendingProps = t, u2.type = l4.type, u2.flags = 0, u2.subtreeFlags = 0, u2.deletions = null), u2.flags = l4.flags & 1206910976, u2.childLanes = l4.childLanes, u2.lanes = l4.lanes, u2.child = l4.child, u2.memoizedProps = l4.memoizedProps, u2.memoizedState = l4.memoizedState, u2.updateQueue = l4.updateQueue, t = l4.dependencies, u2.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, u2.sibling = l4.sibling, u2.index = l4.index, u2.ref = l4.ref, u2.refCleanup = l4.refCleanup, u2;
    }
    function Vy(l4, t) {
      l4.flags &= 1206910978;
      var u2 = l4.alternate;
      return u2 === null ? (l4.childLanes = 0, l4.lanes = t, l4.child = null, l4.subtreeFlags = 0, l4.memoizedProps = null, l4.memoizedState = null, l4.updateQueue = null, l4.dependencies = null, l4.stateNode = null) : (l4.childLanes = u2.childLanes, l4.lanes = u2.lanes, l4.child = u2.child, l4.subtreeFlags = 0, l4.deletions = null, l4.memoizedProps = u2.memoizedProps, l4.memoizedState = u2.memoizedState, l4.updateQueue = u2.updateQueue, l4.type = u2.type, t = u2.dependencies, l4.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }), l4;
    }
    function Ee(l4, t, u2, a2, n2, e3) {
      var f = 0;
      if (a2 = l4, typeof a2 == "function") wi(a2) && (f = 1);
      else if (typeof a2 == "string") f = TS(l4, u2, Tt2.current) ? 26 : l4 === "html" || l4 === "head" || l4 === "body" ? 27 : 5;
      else l: switch (a2) {
        case Uc:
          return l4 = rl(31, u2, t, n2), l4.elementType = Uc, l4.lanes = e3, l4;
        case ku:
          return Au(u2.children, n2, e3, t);
        case ay:
          f = 8, n2 |= 24;
          break;
        case Nc:
          return l4 = rl(12, u2, t, n2 | 2), l4.elementType = Nc, l4.lanes = e3, l4;
        case Dc:
          return l4 = rl(13, u2, t, n2), l4.elementType = Dc, l4.lanes = e3, l4;
        case Mc:
          return l4 = rl(19, u2, t, n2), l4.elementType = Mc, l4.lanes = e3, l4;
        case Rd:
        case rc:
          return l4 = n2 | 32, l4 = rl(30, u2, t, l4), l4.elementType = rc, l4.lanes = e3, l4.stateNode = { autoName: null, paired: null, clones: null, ref: null }, l4;
        default:
          if (typeof a2 == "object" && a2 !== null) switch (a2.$$typeof) {
            case dt2:
              f = 10;
              break l;
            case ny:
              f = 9;
              break l;
            case qi:
              f = 11;
              break l;
            case Bi:
              f = 14;
              break l;
            case pt2:
              f = 16, a2 = null;
              break l;
          }
          f = 29, u2 = Error(E2(130, l4 === null ? "null" : typeof l4, "")), a2 = null;
      }
      return t = rl(f, u2, t, n2), t.elementType = l4, t.type = a2, t.lanes = e3, t;
    }
    function Au(l4, t, u2, a2) {
      return l4 = rl(7, l4, a2, t), l4.lanes = u2, l4;
    }
    function nc(l4, t, u2) {
      return l4 = rl(6, l4, null, t), l4.lanes = u2, l4;
    }
    function Zy(l4) {
      var t = rl(18, null, null, 0);
      return t.stateNode = l4, t;
    }
    function ec(l4, t, u2) {
      return t = rl(4, l4.children !== null ? l4.children : [], l4.key, t), t.lanes = u2, t.stateNode = { containerInfo: l4.containerInfo, pendingChildren: null, implementation: l4.implementation }, t;
    }
    var j1 = /* @__PURE__ */ new WeakMap();
    function $l(l4, t) {
      if (typeof l4 == "object" && l4 !== null) {
        var u2 = j1.get(l4);
        return u2 !== void 0 ? u2 : (t = { value: l4, source: t, stack: T1(t) }, j1.set(l4, t), t);
      }
      return { value: l4, source: t, stack: T1(t) };
    }
    var fa = [], ca = 0, Ve2 = null, En = 0, wl = [], Wl = 0, vu = null, gt2 = 1, St2 = "";
    function Nt(l4, t) {
      fa[ca++] = En, fa[ca++] = Ve2, Ve2 = l4, En = t;
    }
    function xy(l4, t, u2) {
      wl[Wl++] = gt2, wl[Wl++] = St2, wl[Wl++] = vu, vu = l4;
      var a2 = gt2;
      l4 = St2;
      var n2 = 32 - Vl(a2) - 1;
      a2 &= ~(1 << n2), u2 += 1;
      var e3 = 32 - Vl(t) + n2;
      if (30 < e3) {
        var f = n2 - n2 % 5;
        e3 = (a2 & (1 << f) - 1).toString(32), a2 >>= f, n2 -= f, gt2 = 1 << 32 - Vl(t) + n2 | u2 << n2 | a2, St2 = e3 + l4;
      } else gt2 = 1 << e3 | u2 << n2 | a2, St2 = l4;
    }
    function Sf(l4) {
      l4.return !== null && (Nt(l4, 1), xy(l4, 1, 0));
    }
    function Wi(l4) {
      for (; l4 === Ve2; ) Ve2 = fa[--ca], fa[ca] = null, En = fa[--ca], fa[ca] = null;
      for (; l4 === vu; ) vu = wl[--Wl], wl[Wl] = null, St2 = wl[--Wl], wl[Wl] = null, gt2 = wl[--Wl], wl[Wl] = null;
    }
    function Ly(l4, t) {
      wl[Wl++] = gt2, wl[Wl++] = St2, wl[Wl++] = vu, gt2 = t.id, St2 = t.overflow, vu = l4;
    }
    var yl = null, J = null, U = false, lu = null, Il = false, xc = Error(E2(519));
    function yu(l4) {
      var t = Error(E2(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""));
      throw sn($l(t, l4)), xc;
    }
    function V1(l4) {
      var t = l4.stateNode, u2 = l4.type, a2 = l4.memoizedProps;
      switch (t[ml] = l4, t[Rl] = a2, u2) {
        case "dialog":
          r("cancel", t), r("close", t);
          break;
        case "iframe":
        case "object":
        case "embed":
          r("load", t);
          break;
        case "video":
        case "audio":
          for (u2 = 0; u2 < _n.length; u2++) r(_n[u2], t);
          break;
        case "source":
          r("error", t);
          break;
        case "img":
        case "image":
        case "link":
          r("error", t), r("load", t);
          break;
        case "details":
          r("toggle", t);
          break;
        case "input":
          r("invalid", t), sy(t, a2.value, a2.defaultValue, a2.checked, a2.defaultChecked, a2.type, a2.name, true);
          break;
        case "select":
          r("invalid", t);
          break;
        case "textarea":
          r("invalid", t), by(t, a2.value, a2.defaultValue, a2.children);
      }
      u2 = a2.children, typeof u2 != "string" && typeof u2 != "number" && typeof u2 != "bigint" || t.textContent === "" + u2 || a2.suppressHydrationWarning === true || Dm(t.textContent, u2) ? (a2.popover != null && (r("beforetoggle", t), r("toggle", t)), a2.onScroll != null && r("scroll", t), a2.onScrollEnd != null && r("scrollend", t), a2.onClick != null && (t.onclick = ht2), t = true) : t = false, t || yu(l4, true);
    }
    function Ze2(l4) {
      for (yl = l4.return; yl; ) switch (yl.tag) {
        case 5:
        case 31:
        case 13:
          Il = false;
          return;
        case 27:
        case 3:
          Il = true;
          return;
        default:
          yl = yl.return;
      }
    }
    function Ju(l4) {
      if (l4 !== yl) return false;
      if (!U) return Ze2(l4), U = true, false;
      var t = l4.tag, u2;
      if ((u2 = t !== 3 && t !== 27) && ((u2 = t === 5) && (u2 = l4.type, u2 = !(u2 !== "form" && u2 !== "button") || Di(l4.type, l4.memoizedProps)), u2 = !u2), u2 && J && yu(l4), Ze2(l4), t === 13) {
        if (l4 = l4.memoizedState, l4 = l4 !== null ? l4.dehydrated : null, !l4) throw Error(E2(317));
        J = Gv(l4);
      } else if (t === 31) {
        if (l4 = l4.memoizedState, l4 = l4 !== null ? l4.dehydrated : null, !l4) throw Error(E2(317));
        J = Gv(l4);
      } else t === 27 ? (t = J, gu(l4.type) ? (l4 = Ci, Ci = null, J = l4) : J = t) : J = yl ? kl(l4.stateNode.nextSibling) : null;
      return true;
    }
    function Uu() {
      J = yl = null, U = false;
    }
    function fc() {
      var l4 = lu;
      return l4 !== null && (Ml === null ? Ml = l4 : Ml.push.apply(Ml, l4), lu = null), l4;
    }
    function sn(l4) {
      lu === null ? lu = [l4] : lu.push(l4);
    }
    var Lc = zt(null), Vu = null, Dt2 = null;
    function Ft(l4, t, u2) {
      w2(Lc, t._currentValue), t._currentValue = u2;
    }
    function Ut2(l4) {
      l4._currentValue = Lc.current, hl(Lc);
    }
    function se2(l4, t, u2) {
      for (; l4 !== null; ) {
        var a2 = l4.alternate;
        if ((l4.childLanes & t) !== t ? (l4.childLanes |= t, a2 !== null && (a2.childLanes |= t)) : a2 !== null && (a2.childLanes & t) !== t && (a2.childLanes |= t), l4 === u2) break;
        l4 = l4.return;
      }
    }
    function pc(l4, t, u2, a2) {
      var n2 = l4.child;
      for (n2 !== null && (n2.return = l4); n2 !== null; ) {
        var e3 = n2.dependencies;
        if (e3 !== null) {
          var f = n2.child;
          e3 = e3.firstContext;
          l: for (; e3 !== null; ) {
            var c = e3;
            e3 = n2;
            for (var i3 = 0; i3 < t.length; i3++) if (c.context === t[i3]) {
              e3.lanes |= u2, c = e3.alternate, c !== null && (c.lanes |= u2), se2(e3.return, u2, l4), a2 || (f = null);
              break l;
            }
            e3 = c.next;
          }
        } else if (n2.tag === 18) {
          if (f = n2.return, f === null) throw Error(E2(341));
          f.lanes |= u2, e3 = f.alternate, e3 !== null && (e3.lanes |= u2), se2(f, u2, l4), f = null;
        } else n2.tag === 13 && n2.memoizedState !== null && n2.memoizedState.dehydrated === null ? (n2.lanes |= u2, f = n2.alternate, f !== null && (f.lanes |= u2), se2(n2.return, u2, l4), f = n2.child, f = f !== null ? f.sibling : null) : f = n2.child;
        if (f !== null) f.return = n2;
        else for (f = n2; f !== null; ) {
          if (f === l4) {
            f = null;
            break;
          }
          if (n2 = f.sibling, n2 !== null) {
            n2.return = f.return, f = n2;
            break;
          }
          f = f.return;
        }
        n2 = f;
      }
    }
    function ru(l4, t, u2, a2) {
      l4 = null;
      for (var n2 = t, e3 = false; n2 !== null; ) {
        if (!e3) {
          if ((n2.flags & 524288) !== 0) e3 = true;
          else if ((n2.flags & 262144) !== 0) break;
        }
        if (n2.tag === 10) {
          var f = n2.alternate;
          if (f === null) throw Error(E2(387));
          if (f = f.memoizedProps, f !== null) {
            var c = n2.type;
            xl(n2.pendingProps.value, f.value) || (l4 !== null ? l4.push(c) : l4 = [c]);
          }
        } else if (n2 === Ye2.current) {
          if (f = n2.alternate, f === null) throw Error(E2(387));
          f.memoizedState.memoizedState !== n2.memoizedState.memoizedState && (l4 !== null ? l4.push(ra) : l4 = [ra]);
        }
        n2 = n2.return;
      }
      return l4 !== null && pc(t, l4, u2, a2), t.flags |= 262144, l4 !== null;
    }
    function xe2(l4) {
      for (l4 = l4.firstContext; l4 !== null; ) {
        if (!xl(l4.context._currentValue, l4.memoizedValue)) return true;
        l4 = l4.next;
      }
      return false;
    }
    function Cu(l4) {
      Vu = l4, Dt2 = null, l4 = l4.dependencies, l4 !== null && (l4.firstContext = null);
    }
    function dl(l4) {
      return py(Vu, l4);
    }
    function te(l4, t) {
      return Vu === null && Cu(l4), py(l4, t);
    }
    function py(l4, t) {
      var u2 = t._currentValue;
      if (t = { context: t, memoizedValue: u2, next: null }, Dt2 === null) {
        if (l4 === null) throw Error(E2(308));
        Dt2 = t, l4.dependencies = { lanes: 0, firstContext: t }, l4.flags |= 524288;
      } else Dt2 = Dt2.next = t;
      return u2;
    }
    var Jh = typeof AbortController < "u" ? AbortController : function() {
      var l4 = [], t = this.signal = { aborted: false, addEventListener: function(u2, a2) {
        l4.push(a2);
      } };
      this.abort = function() {
        t.aborted = true, l4.forEach(function(u2) {
          return u2();
        });
      };
    }, wh = fl.unstable_scheduleCallback, Wh = fl.unstable_NormalPriority, ul = { $$typeof: dt2, Consumer: null, Provider: null, _currentValue: null, _currentValue2: null, _threadCount: 0 };
    function Fi() {
      return { controller: new Jh(), data: /* @__PURE__ */ new Map(), refCount: 0 };
    }
    function Gn(l4) {
      l4.refCount--, l4.refCount === 0 && wh(Wh, function() {
        l4.controller.abort();
      });
    }
    function Z1(l4, t) {
      if ((l4.pendingLanes & 4194048) !== 0) {
        var u2 = l4.transitionTypes;
        for (u2 === null && (u2 = l4.transitionTypes = []), l4 = 0; l4 < t.length; l4++) {
          var a2 = t[l4];
          u2.indexOf(a2) === -1 && u2.push(a2);
        }
      }
    }
    var ka = null;
    function Fh(l4) {
      var t = l4.transitionTypes;
      return l4.transitionTypes = null, t;
    }
    var an = null, Kc = 0, Hu = 0, ma = null;
    function $h(l4, t) {
      if (an === null) {
        var u2 = an = [];
        Kc = 0, Hu = _0(), ma = { status: "pending", value: void 0, then: function(a2) {
          u2.push(a2);
        } };
      }
      return Kc++, t.then(x1, x1), t;
    }
    function x1() {
      if (--Kc === 0 && (ka = null, an !== null)) {
        ma !== null && (ma.status = "fulfilled");
        var l4 = an;
        an = null, Hu = 0, ma = null;
        for (var t = 0; t < l4.length; t++) (0, l4[t])();
      }
    }
    function Ih(l4, t) {
      var u2 = [], a2 = { status: "pending", value: null, reason: null, then: function(n2) {
        u2.push(n2);
      } };
      return l4.then(function() {
        a2.status = "fulfilled", a2.value = t;
        for (var n2 = 0; n2 < u2.length; n2++) (0, u2[n2])(t);
      }, function(n2) {
        for (a2.status = "rejected", a2.reason = n2, n2 = 0; n2 < u2.length; n2++) (0, u2[n2])(void 0);
      }), a2;
    }
    var L1 = A.S;
    A.S = function(l4, t) {
      if (vm = Ql(), typeof t == "object" && t !== null && typeof t.then == "function" && $h(l4, t), ka !== null) for (var u2 = Da; u2 !== null; ) Z1(u2, ka), u2 = u2.next;
      if (u2 = l4.types, u2 !== null) {
        for (var a2 = Da; a2 !== null; ) Z1(a2, u2), a2 = a2.next;
        if (Hu !== 0) {
          a2 = ka, a2 === null && (a2 = ka = []);
          for (var n2 = 0; n2 < u2.length; n2++) {
            var e3 = u2[n2];
            a2.indexOf(e3) === -1 && a2.push(e3);
          }
        }
      }
      L1 !== null && L1(l4, t);
    };
    var Nu = zt(null);
    function $i() {
      var l4 = Nu.current;
      return l4 !== null ? l4 : x.pooledCache;
    }
    function ze2(l4, t) {
      t === null ? w2(Nu, Nu.current) : w2(Nu, t.pool);
    }
    function Ky() {
      var l4 = $i();
      return l4 === null ? null : { parent: ul._currentValue, pool: l4 };
    }
    var qa = Error(E2(460)), Ii = Error(E2(474)), Tf = Error(E2(542)), Le = { then: function() {
    } };
    function p1(l4) {
      return l4 = l4.status, l4 === "fulfilled" || l4 === "rejected";
    }
    function Jy(l4, t, u2) {
      switch (u2 = l4[u2], u2 === void 0 ? l4.push(t) : u2 !== t && (t.then(ht2, ht2), t = u2), t.status) {
        case "fulfilled":
          return t.value;
        case "rejected":
          throw l4 = t.reason, J1(l4), l4 === void 0 && !("reason" in t) ? Error(E2(600)) : l4;
        default:
          if (typeof t.status == "string") t.then(ht2, ht2);
          else {
            if (l4 = x, l4 !== null && 100 < l4.shellSuspendCounter) throw Error(E2(482));
            l4 = t, l4.status = "pending", l4.then(function(a2) {
              if (t.status === "pending") {
                var n2 = t;
                n2.status = "fulfilled", n2.value = a2;
              }
            }, function(a2) {
              if (t.status === "pending") {
                var n2 = t;
                n2.status = "rejected", n2.reason = a2;
              }
            });
          }
          switch (t.status) {
            case "fulfilled":
              return t.value;
            case "rejected":
              throw l4 = t.reason, J1(l4), l4;
          }
          throw Du = t, qa;
      }
    }
    function su(l4) {
      try {
        var t = l4._init;
        return t(l4._payload);
      } catch (u2) {
        throw u2 !== null && typeof u2 == "object" && typeof u2.then == "function" ? (Du = u2, qa) : u2;
      }
    }
    var Du = null;
    function K1() {
      if (Du === null) throw Error(E2(459));
      var l4 = Du;
      return Du = null, l4;
    }
    function J1(l4) {
      if (l4 === qa || l4 === Tf) throw Error(E2(483));
    }
    var da = null, zn = 0;
    function ue(l4) {
      var t = zn;
      return zn += 1, da === null && (da = []), Jy(da, l4, t);
    }
    function Zt(l4, t) {
      t = t.props.ref, l4.ref = t !== void 0 ? t : null;
    }
    function ae(l4, t) {
      throw t.$$typeof === Hd ? Error(E2(525)) : (l4 = Object.prototype.toString.call(t), Error(E2(31, l4 === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : l4)));
    }
    function wy(l4) {
      function t(m2, v) {
        if (l4) {
          var d2 = m2.deletions;
          d2 === null ? (m2.deletions = [v], m2.flags |= 16) : d2.push(v);
        }
      }
      function u2(m2, v) {
        if (!l4) return null;
        for (; v !== null; ) t(m2, v), v = v.sibling;
        return null;
      }
      function a2(m2) {
        for (var v = /* @__PURE__ */ new Map(); m2 !== null; ) m2.key === null ? v.set(m2.index, m2) : v.set(m2.key, m2), m2 = m2.sibling;
        return v;
      }
      function n2(m2, v) {
        return m2 = Mt2(m2, v), m2.index = 0, m2.sibling = null, m2;
      }
      function e3(m2, v, d2) {
        return m2.index = d2, l4 ? (d2 = m2.alternate, d2 !== null ? (d2 = d2.index, d2 < v ? (m2.flags |= 2, v) : d2) : (m2.flags |= 134217730, v)) : (m2.flags |= 1048576, v);
      }
      function f(m2) {
        return l4 && m2.alternate === null && (m2.flags |= 134217730), m2;
      }
      function c(m2, v, d2, S2) {
        return v === null || v.tag !== 6 ? (v = nc(d2, m2.mode, S2), v.return = m2, v) : (v = n2(v, d2), v.return = m2, v);
      }
      function i3(m2, v, d2, S2) {
        var z2 = d2.type;
        return z2 === ku ? (m2 = g2(m2, v, d2.props.children, S2, d2.key), Zt(m2, d2), m2) : v !== null && (v.elementType === z2 || typeof z2 == "object" && z2 !== null && z2.$$typeof === pt2 && su(z2) === v.type) ? (v = n2(v, d2.props), Zt(v, d2), v.return = m2, v) : (v = Ee(d2.type, d2.key, d2.props, null, m2.mode, S2), Zt(v, d2), v.return = m2, v);
      }
      function y2(m2, v, d2, S2) {
        return v === null || v.tag !== 4 || v.stateNode.containerInfo !== d2.containerInfo || v.stateNode.implementation !== d2.implementation ? (v = ec(d2, m2.mode, S2), v.return = m2, v) : (v = n2(v, d2.children || []), v.return = m2, v);
      }
      function g2(m2, v, d2, S2, z2) {
        return v === null || v.tag !== 7 ? (v = Au(d2, m2.mode, S2, z2), v.return = m2, v) : (v = n2(v, d2), v.return = m2, v);
      }
      function T2(m2, v, d2) {
        if (typeof v == "string" && v !== "" || typeof v == "number" || typeof v == "bigint") return v = nc("" + v, m2.mode, d2), v.return = m2, v;
        if (typeof v == "object" && v !== null) {
          switch (v.$$typeof) {
            case wn:
              return d2 = Ee(v.type, v.key, v.props, null, m2.mode, d2), Zt(d2, v), d2.return = m2, d2;
            case Fa:
              return v = ec(v, m2.mode, d2), v.return = m2, v;
            case pt2:
              return v = su(v), T2(m2, v, d2);
          }
          if ($a(v) || La(v)) return v = Au(v, m2.mode, d2, null), v.return = m2, v;
          if (typeof v.then == "function") return T2(m2, ue(v), d2);
          if (v.$$typeof === dt2) return T2(m2, te(m2, v), d2);
          ae(m2, v);
        }
        return null;
      }
      function o5(m2, v, d2, S2) {
        var z2 = v !== null ? v.key : null;
        if (typeof d2 == "string" && d2 !== "" || typeof d2 == "number" || typeof d2 == "bigint") return z2 !== null ? null : c(m2, v, "" + d2, S2);
        if (typeof d2 == "object" && d2 !== null) {
          switch (d2.$$typeof) {
            case wn:
              return d2.key === z2 ? i3(m2, v, d2, S2) : null;
            case Fa:
              return d2.key === z2 ? y2(m2, v, d2, S2) : null;
            case pt2:
              return d2 = su(d2), o5(m2, v, d2, S2);
          }
          if ($a(d2) || La(d2)) return z2 !== null ? null : g2(m2, v, d2, S2, null);
          if (typeof d2.then == "function") return o5(m2, v, ue(d2), S2);
          if (d2.$$typeof === dt2) return o5(m2, v, te(m2, d2), S2);
          ae(m2, d2);
        }
        return null;
      }
      function h2(m2, v, d2, S2, z2) {
        if (typeof S2 == "string" && S2 !== "" || typeof S2 == "number" || typeof S2 == "bigint") return m2 = m2.get(d2) || null, c(v, m2, "" + S2, z2);
        if (typeof S2 == "object" && S2 !== null) {
          switch (S2.$$typeof) {
            case wn:
              return m2 = m2.get(S2.key === null ? d2 : S2.key) || null, i3(v, m2, S2, z2);
            case Fa:
              return m2 = m2.get(S2.key === null ? d2 : S2.key) || null, y2(v, m2, S2, z2);
            case pt2:
              return S2 = su(S2), h2(m2, v, d2, S2, z2);
          }
          if ($a(S2) || La(S2)) return m2 = m2.get(d2) || null, g2(v, m2, S2, z2, null);
          if (typeof S2.then == "function") return h2(m2, v, d2, ue(S2), z2);
          if (S2.$$typeof === dt2) return h2(m2, v, d2, te(v, S2), z2);
          ae(v, S2);
        }
        return null;
      }
      function s(m2, v, d2, S2) {
        for (var z2 = null, H = null, O2 = v, _ = v = 0, ll = null; O2 !== null && _ < d2.length; _++) {
          O2.index > _ ? (ll = O2, O2 = null) : ll = O2.sibling;
          var Y = o5(m2, O2, d2[_], S2);
          if (Y === null) {
            O2 === null && (O2 = ll);
            break;
          }
          l4 && O2 && Y.alternate === null && t(m2, O2), v = e3(Y, v, _), H === null ? z2 = Y : H.sibling = Y, H = Y, O2 = ll;
        }
        if (_ === d2.length) return u2(m2, O2), U && Nt(m2, _), z2;
        if (O2 === null) {
          for (; _ < d2.length; _++) O2 = T2(m2, d2[_], S2), O2 !== null && (v = e3(O2, v, _), H === null ? z2 = O2 : H.sibling = O2, H = O2);
          return U && Nt(m2, _), z2;
        }
        for (O2 = a2(O2); _ < d2.length; _++) ll = h2(O2, m2, _, d2[_], S2), ll !== null && (l4 && (Y = ll.alternate, Y !== null && O2.delete(Y.key === null ? _ : Y.key)), v = e3(ll, v, _), H === null ? z2 = ll : H.sibling = ll, H = ll);
        return l4 && O2.forEach(function(Qt) {
          return t(m2, Qt);
        }), U && Nt(m2, _), z2;
      }
      function b3(m2, v, d2, S2) {
        if (d2 == null) throw Error(E2(151));
        for (var z2 = null, H = null, O2 = v, _ = v = 0, ll = null, Y = d2.next(); O2 !== null && !Y.done; _++, Y = d2.next()) {
          O2.index > _ ? (ll = O2, O2 = null) : ll = O2.sibling;
          var Qt = o5(m2, O2, Y.value, S2);
          if (Qt === null) {
            O2 === null && (O2 = ll);
            break;
          }
          l4 && O2 && Qt.alternate === null && t(m2, O2), v = e3(Qt, v, _), H === null ? z2 = Qt : H.sibling = Qt, H = Qt, O2 = ll;
        }
        if (Y.done) return u2(m2, O2), U && Nt(m2, _), z2;
        if (O2 === null) {
          for (; !Y.done; _++, Y = d2.next()) Y = T2(m2, Y.value, S2), Y !== null && (v = e3(Y, v, _), H === null ? z2 = Y : H.sibling = Y, H = Y);
          return U && Nt(m2, _), z2;
        }
        for (O2 = a2(O2); !Y.done; _++, Y = d2.next()) Y = h2(O2, m2, _, Y.value, S2), Y !== null && (l4 && (ll = Y.alternate, ll !== null && O2.delete(ll.key === null ? _ : ll.key)), v = e3(Y, v, _), H === null ? z2 = Y : H.sibling = Y, H = Y);
        return l4 && O2.forEach(function(nd) {
          return t(m2, nd);
        }), U && Nt(m2, _), z2;
      }
      function D2(m2, v, d2, S2) {
        if (typeof d2 == "object" && d2 !== null && d2.type === ku && d2.key === null && d2.props.ref === void 0 && (d2 = d2.props.children), typeof d2 == "object" && d2 !== null) {
          switch (d2.$$typeof) {
            case wn:
              l: {
                for (var z2 = d2.key; v !== null; ) {
                  if (v.key === z2) {
                    if (z2 = d2.type, z2 === ku) {
                      if (v.tag === 7) {
                        u2(m2, v.sibling), S2 = n2(v, d2.props.children), Zt(S2, d2), S2.return = m2, m2 = S2;
                        break l;
                      }
                    } else if (v.elementType === z2 || typeof z2 == "object" && z2 !== null && z2.$$typeof === pt2 && su(z2) === v.type) {
                      u2(m2, v.sibling), S2 = n2(v, d2.props), Zt(S2, d2), S2.return = m2, m2 = S2;
                      break l;
                    }
                    u2(m2, v);
                    break;
                  } else t(m2, v);
                  v = v.sibling;
                }
                d2.type === ku ? (S2 = Au(d2.props.children, m2.mode, S2, d2.key), Zt(S2, d2), S2.return = m2, m2 = S2) : (S2 = Ee(d2.type, d2.key, d2.props, null, m2.mode, S2), Zt(S2, d2), S2.return = m2, m2 = S2);
              }
              return f(m2);
            case Fa:
              l: {
                for (z2 = d2.key; v !== null; ) {
                  if (v.key === z2) if (v.tag === 4 && v.stateNode.containerInfo === d2.containerInfo && v.stateNode.implementation === d2.implementation) {
                    u2(m2, v.sibling), S2 = n2(v, d2.children || []), S2.return = m2, m2 = S2;
                    break l;
                  } else {
                    u2(m2, v);
                    break;
                  }
                  else t(m2, v);
                  v = v.sibling;
                }
                S2 = ec(d2, m2.mode, S2), S2.return = m2, m2 = S2;
              }
              return f(m2);
            case pt2:
              return d2 = su(d2), D2(m2, v, d2, S2);
          }
          if ($a(d2)) return s(m2, v, d2, S2);
          if (La(d2)) {
            if (z2 = La(d2), typeof z2 != "function") throw Error(E2(150));
            return d2 = z2.call(d2), b3(m2, v, d2, S2);
          }
          if (typeof d2.then == "function") return D2(m2, v, ue(d2), S2);
          if (d2.$$typeof === dt2) return D2(m2, v, te(m2, d2), S2);
          ae(m2, d2);
        }
        return typeof d2 == "string" && d2 !== "" || typeof d2 == "number" || typeof d2 == "bigint" ? (d2 = "" + d2, v !== null && v.tag === 6 ? (u2(m2, v.sibling), S2 = n2(v, d2), S2.return = m2, m2 = S2) : (u2(m2, v), S2 = nc(d2, m2.mode, S2), S2.return = m2, m2 = S2), f(m2)) : u2(m2, v);
      }
      return function(m2, v, d2, S2) {
        try {
          zn = 0;
          var z2 = D2(m2, v, d2, S2);
          return da = null, z2;
        } catch (O2) {
          if (O2 === qa || O2 === Tf) throw O2;
          var H = rl(29, O2, null, m2.mode);
          return H.lanes = S2, H.return = m2, H;
        }
      };
    }
    var Ru = wy(true), Wy = wy(false), Kt = false;
    function ki(l4) {
      l4.updateQueue = { baseState: l4.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, lanes: 0, hiddenCallbacks: null }, callbacks: null };
    }
    function Jc(l4, t) {
      l4 = l4.updateQueue, t.updateQueue === l4 && (t.updateQueue = { baseState: l4.baseState, firstBaseUpdate: l4.firstBaseUpdate, lastBaseUpdate: l4.lastBaseUpdate, shared: l4.shared, callbacks: null });
    }
    function tu(l4) {
      return { lane: l4, tag: 0, payload: null, callback: null, next: null };
    }
    function uu(l4, t, u2) {
      var a2 = l4.updateQueue;
      if (a2 === null) return null;
      if (a2 = a2.shared, (B2 & 2) !== 0) {
        var n2 = a2.pending;
        return n2 === null ? t.next = t : (t.next = n2.next, n2.next = t), a2.pending = t, t = je2(l4), jy(l4, null, u2), t;
      }
      return gf(l4, a2, t, u2), je2(l4);
    }
    function nn(l4, t, u2) {
      if (t = t.updateQueue, t !== null && (t = t.shared, (u2 & 4194048) !== 0)) {
        var a2 = t.lanes;
        a2 &= l4.pendingLanes, u2 |= a2, t.lanes = u2, oy(l4, u2);
      }
    }
    function cc(l4, t) {
      var u2 = l4.updateQueue, a2 = l4.alternate;
      if (a2 !== null && (a2 = a2.updateQueue, u2 === a2)) {
        var n2 = null, e3 = null;
        if (u2 = u2.firstBaseUpdate, u2 !== null) {
          do {
            var f = { lane: u2.lane, tag: u2.tag, payload: u2.payload, callback: null, next: null };
            e3 === null ? n2 = e3 = f : e3 = e3.next = f, u2 = u2.next;
          } while (u2 !== null);
          e3 === null ? n2 = e3 = t : e3 = e3.next = t;
        } else n2 = e3 = t;
        u2 = { baseState: a2.baseState, firstBaseUpdate: n2, lastBaseUpdate: e3, shared: a2.shared, callbacks: a2.callbacks }, l4.updateQueue = u2;
        return;
      }
      l4 = u2.lastBaseUpdate, l4 === null ? u2.firstBaseUpdate = t : l4.next = t, u2.lastBaseUpdate = t;
    }
    var wc = false;
    function en() {
      if (wc) {
        var l4 = ma;
        if (l4 !== null) throw l4;
      }
    }
    function fn(l4, t, u2, a2) {
      wc = false;
      var n2 = l4.updateQueue;
      Kt = false;
      var e3 = n2.firstBaseUpdate, f = n2.lastBaseUpdate, c = n2.shared.pending;
      if (c !== null) {
        n2.shared.pending = null;
        var i3 = c, y2 = i3.next;
        i3.next = null, f === null ? e3 = y2 : f.next = y2, f = i3;
        var g2 = l4.alternate;
        g2 !== null && (g2 = g2.updateQueue, c = g2.lastBaseUpdate, c !== f && (c === null ? g2.firstBaseUpdate = y2 : c.next = y2, g2.lastBaseUpdate = i3));
      }
      if (e3 !== null) {
        var T2 = n2.baseState;
        f = 0, g2 = y2 = i3 = null, c = e3;
        do {
          var o5 = c.lane & -536870913, h2 = o5 !== c.lane;
          if (h2 ? (R & o5) === o5 : (a2 & o5) === o5) {
            o5 !== 0 && o5 === Hu && (wc = true), g2 !== null && (g2 = g2.next = { lane: 0, tag: c.tag, payload: c.payload, callback: null, next: null });
            l: {
              var s = l4, b3 = c;
              o5 = t;
              var D2 = u2;
              switch (b3.tag) {
                case 1:
                  if (s = b3.payload, typeof s == "function") {
                    T2 = s.call(D2, T2, o5);
                    break l;
                  }
                  T2 = s;
                  break l;
                case 3:
                  s.flags = s.flags & -65537 | 128;
                case 0:
                  if (s = b3.payload, o5 = typeof s == "function" ? s.call(D2, T2, o5) : s, o5 == null) break l;
                  T2 = L({}, T2, o5);
                  break l;
                case 2:
                  Kt = true;
              }
            }
            o5 = c.callback, o5 !== null && (l4.flags |= 64, h2 && (l4.flags |= 8192), h2 = n2.callbacks, h2 === null ? n2.callbacks = [o5] : h2.push(o5));
          } else h2 = { lane: o5, tag: c.tag, payload: c.payload, callback: c.callback, next: null }, g2 === null ? (y2 = g2 = h2, i3 = T2) : g2 = g2.next = h2, f |= o5;
          if (c = c.next, c === null) {
            if (c = n2.shared.pending, c === null) break;
            h2 = c, c = h2.next, h2.next = null, n2.lastBaseUpdate = h2, n2.shared.pending = null;
          }
        } while (true);
        g2 === null && (i3 = T2), n2.baseState = i3, n2.firstBaseUpdate = y2, n2.lastBaseUpdate = g2, e3 === null && (n2.shared.lanes = 0), du |= f, l4.lanes = f, l4.memoizedState = T2;
      }
    }
    function Fy(l4, t) {
      if (typeof l4 != "function") throw Error(E2(191, l4));
      l4.call(t);
    }
    function $y(l4, t) {
      var u2 = l4.callbacks;
      if (u2 !== null) for (l4.callbacks = null, l4 = 0; l4 < u2.length; l4++) Fy(u2[l4], t);
    }
    var ou = zt(null), pe2 = zt(0);
    function w1(l4, t) {
      l4 = qt2, w2(pe2, l4), w2(ou, t), qt2 = l4 | t.baseLanes;
    }
    function Wc() {
      w2(pe2, qt2), w2(ou, ou.current);
    }
    function Pi() {
      qt2 = pe2.current, hl(ou), hl(pe2);
    }
    var Tl = zt(null), zl = null;
    function au(l4) {
      var t = l4.alternate;
      w2(gl, gl.current & 1), w2(Tl, l4), zl === null && (t === null || ou.current !== null || t.memoizedState !== null) && (zl = l4);
    }
    function Fc(l4) {
      w2(gl, gl.current), w2(Tl, l4), zl === null && (zl = l4);
    }
    function Iy(l4) {
      l4.tag === 22 ? (w2(gl, gl.current), w2(Tl, l4), zl === null && (zl = l4)) : nu();
    }
    function nu() {
      w2(gl, gl.current), w2(Tl, Tl.current);
    }
    function Bl(l4) {
      hl(Tl), zl === l4 && (zl = null), hl(gl);
    }
    var gl = zt(0);
    function bn(l4, t) {
      w2(Tl, Tl.current), w2(gl, t);
    }
    function l0(l4) {
      hl(gl), hl(Tl), zl === l4 && (zl = null);
    }
    function Ke2(l4) {
      for (var t = l4; t !== null; ) {
        if (t.tag === 13) {
          var u2 = t.memoizedState;
          if (u2 !== null && (u2 = u2.dehydrated, u2 === null || ri(u2) || M0(u2))) return t;
        } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
          if ((t.flags & 128) !== 0) return t;
        } else if (t.child !== null) {
          t.child.return = t, t = t.child;
          continue;
        }
        if (t === l4) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === l4) return null;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
      return null;
    }
    var Ht = 0, M = null, Z2 = null, tl = null, Je2 = false, ha = false, Yu = false, we2 = 0, On = 0, ga = null, kh = 0;
    function I2() {
      throw Error(E2(321));
    }
    function t0(l4, t) {
      if (t === null) return false;
      for (var u2 = 0; u2 < t.length && u2 < l4.length; u2++) if (!xl(l4[u2], t[u2])) return false;
      return true;
    }
    function u0(l4, t, u2, a2, n2, e3) {
      return Ht = e3, M = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, A.H = l4 === null || l4.memoizedState === null ? ro : Co, Yu = false, e3 = u2(a2, n2), Yu = false, ha && (e3 = Py(t, u2, a2, n2)), ky(l4), e3;
    }
    function ky(l4) {
      A.H = We2;
      var t = Z2 !== null && Z2.next !== null;
      if (Ht = 0, tl = Z2 = M = null, Je2 = false, On = 0, ga = null, t) throw Error(E2(300));
      l4 === null || al || (l4 = l4.dependencies, l4 !== null && xe2(l4) && (al = true));
    }
    function Py(l4, t, u2, a2) {
      M = l4;
      var n2 = 0;
      do {
        if (ha && (ga = null), On = 0, ha = false, 25 <= n2) throw Error(E2(301));
        if (n2 += 1, tl = Z2 = null, l4.updateQueue != null) {
          var e3 = l4.updateQueue;
          e3.lastEffect = null, e3.events = null, e3.stores = null, e3.memoCache != null && (e3.memoCache.index = 0);
        }
        A.H = fg, e3 = t(u2, a2);
      } while (ha);
      return e3;
    }
    function Ph() {
      var l4 = A.H, t = l4.useState()[0];
      return t = typeof t.then == "function" ? Xn(t) : t, l4 = l4.useState()[0], (Z2 !== null ? Z2.memoizedState : null) !== l4 && (M.flags |= 1024), t;
    }
    function a0() {
      var l4 = we2 !== 0;
      return we2 = 0, l4;
    }
    function n0(l4, t, u2) {
      t.updateQueue = l4.updateQueue, t.flags &= -2053, l4.lanes &= ~u2;
    }
    function e0(l4) {
      if (Je2) {
        for (l4 = l4.memoizedState; l4 !== null; ) {
          var t = l4.queue;
          t !== null && (t.pending = null), l4 = l4.next;
        }
        Je2 = false;
      }
      Ht = 0, tl = Z2 = M = null, ha = false, On = we2 = 0, ga = null;
    }
    function Al() {
      var l4 = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
      return tl === null ? M.memoizedState = tl = l4 : tl = tl.next = l4, tl;
    }
    function P() {
      if (Z2 === null) {
        var l4 = M.alternate;
        l4 = l4 !== null ? l4.memoizedState : null;
      } else l4 = Z2.next;
      var t = tl === null ? M.memoizedState : tl.next;
      if (t !== null) tl = t, Z2 = l4;
      else {
        if (l4 === null) throw M.alternate === null ? Error(E2(467)) : Error(E2(310));
        Z2 = l4, l4 = { memoizedState: Z2.memoizedState, baseState: Z2.baseState, baseQueue: Z2.baseQueue, queue: Z2.queue, next: null }, tl === null ? M.memoizedState = tl = l4 : tl = tl.next = l4;
      }
      return tl;
    }
    function Ef() {
      return { lastEffect: null, events: null, stores: null, memoCache: null };
    }
    function Xn(l4) {
      var t = On;
      return On += 1, ga === null && (ga = []), l4 = Jy(ga, l4, t), t = M, (tl === null ? t.memoizedState : tl.next) === null && (t = t.alternate, A.H = t === null || t.memoizedState === null ? ro : Co), l4;
    }
    function sf(l4) {
      if (l4 !== null && typeof l4 == "object") {
        if (typeof l4.then == "function") return Xn(l4);
        if (l4.$$typeof === qd) return;
        if (l4.$$typeof === dt2) return dl(l4);
      }
      throw Error(E2(438, String(l4)));
    }
    function f0(l4) {
      var t = null, u2 = M.updateQueue;
      if (u2 !== null && (t = u2.memoCache), t == null) {
        var a2 = M.alternate;
        a2 !== null && (a2 = a2.updateQueue, a2 !== null && (a2 = a2.memoCache, a2 != null && (t = { data: a2.data.map(function(n2) {
          return n2.slice();
        }), index: 0 })));
      }
      if (t == null && (t = { data: [], index: 0 }), u2 === null && (u2 = Ef(), M.updateQueue = u2), u2.memoCache = t, u2 = t.data[t.index], u2 === void 0) for (u2 = t.data[t.index] = Array(l4), a2 = 0; a2 < l4; a2++) u2[a2] = Yd;
      return t.index++, u2;
    }
    function Rt(l4, t) {
      return typeof t == "function" ? t(l4) : t;
    }
    function be2(l4) {
      var t = P();
      return c0(t, Z2, l4);
    }
    function c0(l4, t, u2) {
      var a2 = l4.queue;
      if (a2 === null) throw Error(E2(311));
      a2.lastRenderedReducer = u2;
      var n2 = l4.baseQueue, e3 = a2.pending;
      if (e3 !== null) {
        if (n2 !== null) {
          var f = n2.next;
          n2.next = e3.next, e3.next = f;
        }
        t.baseQueue = n2 = e3, a2.pending = null;
      }
      if (e3 = l4.baseState, n2 === null) l4.memoizedState = e3;
      else {
        t = n2.next;
        var c = f = null, i3 = null, y2 = t, g2 = false;
        do {
          var T2 = y2.lane & -536870913;
          if (T2 !== y2.lane ? (R & T2) === T2 : (Ht & T2) === T2) {
            var o5 = y2.revertLane;
            if (o5 === 0) i3 !== null && (i3 = i3.next = { lane: 0, revertLane: 0, gesture: null, action: y2.action, hasEagerState: y2.hasEagerState, eagerState: y2.eagerState, next: null }), T2 === Hu && (g2 = true);
            else if ((Ht & o5) === o5) {
              y2 = y2.next, o5 === Hu && (g2 = true);
              continue;
            } else T2 = { lane: 0, revertLane: y2.revertLane, gesture: null, action: y2.action, hasEagerState: y2.hasEagerState, eagerState: y2.eagerState, next: null }, i3 === null ? (c = i3 = T2, f = e3) : i3 = i3.next = T2, M.lanes |= o5, du |= o5;
            T2 = y2.action, Yu && u2(e3, T2), e3 = y2.hasEagerState ? y2.eagerState : u2(e3, T2);
          } else o5 = { lane: T2, revertLane: y2.revertLane, gesture: y2.gesture, action: y2.action, hasEagerState: y2.hasEagerState, eagerState: y2.eagerState, next: null }, i3 === null ? (c = i3 = o5, f = e3) : i3 = i3.next = o5, M.lanes |= T2, du |= T2;
          y2 = y2.next;
        } while (y2 !== null && y2 !== t);
        if (i3 === null ? f = e3 : i3.next = c, !xl(e3, l4.memoizedState) && (al = true, g2 && (u2 = ma, u2 !== null))) throw u2;
        l4.memoizedState = e3, l4.baseState = f, l4.baseQueue = i3, a2.lastRenderedState = e3;
      }
      return n2 === null && (a2.lanes = 0), [l4.memoizedState, a2.dispatch];
    }
    function ic(l4) {
      var t = P(), u2 = t.queue;
      if (u2 === null) throw Error(E2(311));
      u2.lastRenderedReducer = l4;
      var a2 = u2.dispatch, n2 = u2.pending, e3 = t.memoizedState;
      if (n2 !== null) {
        u2.pending = null;
        var f = n2 = n2.next;
        do
          e3 = l4(e3, f.action), f = f.next;
        while (f !== n2);
        xl(e3, t.memoizedState) || (al = true), t.memoizedState = e3, t.baseQueue === null && (t.baseState = e3), u2.lastRenderedState = e3;
      }
      return [e3, a2];
    }
    function lo(l4, t, u2) {
      var a2 = M, n2 = P(), e3 = U;
      if (e3) {
        if (u2 === void 0) throw Error(E2(407));
        u2 = u2();
      } else u2 = t();
      var f = !xl((Z2 || n2).memoizedState, u2);
      if (f && (n2.memoizedState = u2, al = true), n2 = n2.queue, i0(ao.bind(null, a2, n2, l4), [l4]), l4 = n2.getSnapshot !== t || f || tl !== null && (tl.memoizedState.tag & 1) !== 0, Oa(l4 ? 9 : 8, { destroy: void 0 }, uo.bind(null, a2, n2, u2, t), null), l4) {
        if (a2.flags |= 2048, x === null) throw Error(E2(349));
        e3 || (Ht & 127) !== 0 || to(a2, t, u2);
      }
      return u2;
    }
    function to(l4, t, u2) {
      l4.flags |= 16384, l4 = { getSnapshot: t, value: u2 }, t = M.updateQueue, t === null ? (t = Ef(), M.updateQueue = t, t.stores = [l4]) : (u2 = t.stores, u2 === null ? t.stores = [l4] : u2.push(l4));
    }
    function uo(l4, t, u2, a2) {
      t.value = u2, t.getSnapshot = a2, no(t) && eo(l4);
    }
    function ao(l4, t, u2) {
      return u2(function() {
        no(t) && eo(l4);
      });
    }
    function no(l4) {
      var t = l4.getSnapshot;
      l4 = l4.value;
      try {
        var u2 = t();
        return !xl(l4, u2);
      } catch {
        return true;
      }
    }
    function eo(l4) {
      var t = ju(l4, 2);
      t !== null && Cl(t, l4, 2);
    }
    function $c(l4) {
      var t = Al();
      if (typeof l4 == "function") {
        var u2 = l4;
        if (l4 = u2(), Yu) {
          wt2(true);
          try {
            u2();
          } finally {
            wt2(false);
          }
        }
      }
      return t.memoizedState = t.baseState = l4, t.queue = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Rt, lastRenderedState: l4 }, t;
    }
    function fo(l4, t, u2, a2) {
      return l4.baseState = u2, c0(l4, Z2, typeof a2 == "function" ? a2 : Rt);
    }
    function lg(l4, t, u2, a2, n2) {
      if (bf(l4)) throw Error(E2(485));
      if (l4 = t.action, l4 !== null) {
        var e3 = { payload: n2, action: l4, next: null, isTransition: true, status: "pending", value: null, reason: null, listeners: [], then: function(f) {
          e3.listeners.push(f);
        } };
        A.T !== null ? u2(true) : e3.isTransition = false, a2(e3), u2 = t.pending, u2 === null ? (e3.next = t.pending = e3, co(t, e3)) : (e3.next = u2.next, t.pending = u2.next = e3);
      }
    }
    function co(l4, t) {
      var u2 = t.action, a2 = t.payload, n2 = l4.state;
      if (t.isTransition) {
        var e3 = A.T, f = {};
        f.types = e3 !== null ? e3.types : null, A.T = f;
        try {
          var c = u2(n2, a2), i3 = A.S;
          i3 !== null && i3(f, c), W1(l4, t, c);
        } catch (y2) {
          Ic(l4, t, y2);
        } finally {
          e3 !== null && f.types !== null && (e3.types = f.types), A.T = e3;
        }
      } else try {
        e3 = u2(n2, a2), W1(l4, t, e3);
      } catch (y2) {
        Ic(l4, t, y2);
      }
    }
    function W1(l4, t, u2) {
      u2 !== null && typeof u2 == "object" && typeof u2.then == "function" ? u2.then(function(a2) {
        F1(l4, t, a2);
      }, function(a2) {
        return Ic(l4, t, a2);
      }) : F1(l4, t, u2);
    }
    function F1(l4, t, u2) {
      t.status = "fulfilled", t.value = u2, io(t), l4.state = u2, t = l4.pending, t !== null && (u2 = t.next, u2 === t ? l4.pending = null : (u2 = u2.next, t.next = u2, co(l4, u2)));
    }
    function Ic(l4, t, u2) {
      var a2 = l4.pending;
      if (l4.pending = null, a2 !== null) {
        a2 = a2.next;
        do
          t.status = "rejected", t.reason = u2, io(t), t = t.next;
        while (t !== a2);
      }
      l4.action = null;
    }
    function io(l4) {
      l4 = l4.listeners;
      for (var t = 0; t < l4.length; t++) (0, l4[t])();
    }
    function vo(l4, t) {
      return t;
    }
    function $1(l4, t) {
      if (U) {
        var u2 = x.formState;
        if (u2 !== null) {
          l: {
            var a2 = M;
            if (U) {
              if (J) {
                t: {
                  for (var n2 = J, e3 = Il; n2.nodeType !== 8; ) {
                    if (!e3) {
                      n2 = null;
                      break t;
                    }
                    if (n2 = kl(n2.nextSibling), n2 === null) {
                      n2 = null;
                      break t;
                    }
                  }
                  e3 = n2.data, n2 = e3 === "F!" || e3 === "F" ? n2 : null;
                }
                if (n2) {
                  J = kl(n2.nextSibling), a2 = n2.data === "F!";
                  break l;
                }
              }
              yu(a2);
            }
            a2 = false;
          }
          a2 && (t = u2[0]);
        }
      }
      return u2 = Al(), u2.memoizedState = u2.baseState = t, a2 = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: vo, lastRenderedState: t }, u2.queue = a2, u2 = Do.bind(null, M, a2), a2.dispatch = u2, a2 = $c(false), e3 = m0.bind(null, M, false, a2.queue), a2 = Al(), n2 = { state: t, dispatch: null, action: l4, pending: null }, a2.queue = n2, u2 = lg.bind(null, M, n2, e3, u2), n2.dispatch = u2, a2.memoizedState = l4, [t, u2, false];
    }
    function I1(l4) {
      var t = P();
      return yo(t, Z2, l4);
    }
    function yo(l4, t, u2) {
      if (t = c0(l4, t, vo)[0], l4 = be2(Rt)[0], typeof t == "object" && t !== null && typeof t.then == "function") try {
        var a2 = Xn(t);
      } catch (f) {
        throw f === qa ? Tf : f;
      }
      else a2 = t;
      t = P();
      var n2 = t.queue, e3 = n2.dispatch;
      return u2 !== t.memoizedState && (M.flags |= 2048, Oa(9, { destroy: void 0 }, tg.bind(null, n2, u2), null)), [a2, e3, l4];
    }
    function tg(l4, t) {
      l4.action = t;
    }
    function k1(l4) {
      var t = P(), u2 = Z2;
      if (u2 !== null) return yo(t, u2, l4);
      P(), t = t.memoizedState, u2 = P();
      var a2 = u2.queue.dispatch;
      return u2.memoizedState = l4, [t, a2, false];
    }
    function Oa(l4, t, u2, a2) {
      return l4 = { tag: l4, create: u2, deps: a2, inst: t, next: null }, t = M.updateQueue, t === null && (t = Ef(), M.updateQueue = t), u2 = t.lastEffect, u2 === null ? t.lastEffect = l4.next = l4 : (a2 = u2.next, u2.next = l4, l4.next = a2, t.lastEffect = l4), l4;
    }
    function oo() {
      return P().memoizedState;
    }
    function Oe2(l4, t, u2, a2) {
      var n2 = Al();
      M.flags |= l4, n2.memoizedState = Oa(1 | t, { destroy: void 0 }, u2, a2 === void 0 ? null : a2);
    }
    function zf(l4, t, u2, a2) {
      var n2 = P();
      a2 = a2 === void 0 ? null : a2;
      var e3 = n2.memoizedState.inst;
      Z2 !== null && a2 !== null && t0(a2, Z2.memoizedState.deps) ? n2.memoizedState = Oa(t, e3, u2, a2) : (M.flags |= l4, n2.memoizedState = Oa(1 | t, e3, u2, a2));
    }
    function P1(l4, t) {
      Oe2(8390656, 8, l4, t);
    }
    function i0(l4, t) {
      zf(2048, 8, l4, t);
    }
    function ug(l4) {
      M.flags |= 4;
      var t = M.updateQueue;
      if (t === null) t = Ef(), M.updateQueue = t, t.events = [l4];
      else {
        var u2 = t.events;
        u2 === null ? t.events = [l4] : u2.push(l4);
      }
    }
    function mo(l4) {
      var t = P().memoizedState;
      return ug({ ref: t, nextImpl: l4 }), function() {
        if ((B2 & 2) !== 0) throw Error(E2(440));
        return t.impl.apply(void 0, arguments);
      };
    }
    function ho(l4, t) {
      return zf(4, 2, l4, t);
    }
    function go(l4, t) {
      return zf(4, 4, l4, t);
    }
    function So(l4, t) {
      if (typeof t == "function") {
        l4 = l4();
        var u2 = t(l4);
        return function() {
          typeof u2 == "function" ? u2() : t(null);
        };
      }
      if (t != null) return l4 = l4(), t.current = l4, function() {
        t.current = null;
      };
    }
    function To(l4, t, u2) {
      u2 = u2 != null ? u2.concat([l4]) : null, zf(4, 4, So.bind(null, t, l4), u2);
    }
    function v0() {
    }
    function Eo(l4, t) {
      var u2 = P();
      t = t === void 0 ? null : t;
      var a2 = u2.memoizedState;
      return t !== null && t0(t, a2[1]) ? a2[0] : (u2.memoizedState = [l4, t], l4);
    }
    function so(l4, t) {
      var u2 = P();
      t = t === void 0 ? null : t;
      var a2 = u2.memoizedState;
      if (t !== null && t0(t, a2[1])) return a2[0];
      if (a2 = l4(), Yu) {
        wt2(true);
        try {
          l4();
        } finally {
          wt2(false);
        }
      }
      return u2.memoizedState = [a2, t], a2;
    }
    function y0(l4, t, u2) {
      return u2 === void 0 || (Ht & 1073741824) !== 0 && (R & 261930) === 0 ? l4.memoizedState = t : (l4.memoizedState = u2, l4 = om(), M.lanes |= l4, du |= l4, u2);
    }
    function zo(l4, t, u2, a2) {
      return xl(u2, t) ? u2 : ou.current !== null ? (l4 = y0(l4, u2, a2), xl(l4, t) || (al = true), l4) : (Ht & 106) === 0 || (Ht & 1073741824) !== 0 && (R & 261930) === 0 ? (al = true, l4.memoizedState = u2) : (l4 = om(), M.lanes |= l4, du |= l4, t);
    }
    function bo(l4, t, u2, a2, n2) {
      var e3 = G2.p;
      G2.p = e3 !== 0 && 8 > e3 ? e3 : 8;
      var f = A.T, c = {};
      c.types = f !== null ? f.types : null, A.T = c, m0(l4, false, t, u2);
      try {
        var i3 = n2(), y2 = A.S;
        if (y2 !== null && y2(c, i3), i3 !== null && typeof i3 == "object" && typeof i3.then == "function") {
          var g2 = Ih(i3, a2);
          cn(l4, t, g2, Zl(l4));
        } else cn(l4, t, a2, Zl(l4));
      } catch (T2) {
        cn(l4, t, { then: function() {
        }, status: "rejected", reason: T2 }, Zl());
      } finally {
        G2.p = e3, f !== null && c.types !== null && (f.types = c.types), A.T = f;
      }
    }
    function ag() {
    }
    function kc(l4, t, u2, a2) {
      if (l4.tag !== 5) throw Error(E2(476));
      var n2 = Oo(l4).queue;
      bo(l4, n2, t, _u, u2 === null ? ag : function() {
        return _o(l4), u2(a2);
      });
    }
    function Oo(l4) {
      var t = l4.memoizedState;
      if (t !== null) return t;
      t = { memoizedState: _u, baseState: _u, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Rt, lastRenderedState: _u }, next: null };
      var u2 = {};
      return t.next = { memoizedState: u2, baseState: u2, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Rt, lastRenderedState: u2 }, next: null }, l4.memoizedState = t, l4 = l4.alternate, l4 !== null && (l4.memoizedState = t), t;
    }
    function _o(l4) {
      var t = Oo(l4);
      t.next === null && (t = l4.alternate.memoizedState), cn(l4, t.next.queue, {}, Zl());
    }
    function o0() {
      return dl(ra);
    }
    function Ao() {
      return P().memoizedState;
    }
    function No() {
      return P().memoizedState;
    }
    function ng(l4) {
      for (var t = l4.return; t !== null; ) {
        switch (t.tag) {
          case 24:
          case 3:
            var u2 = Zl();
            l4 = tu(u2);
            var a2 = uu(t, l4, u2);
            a2 !== null && (Cl(a2, t, u2), nn(a2, t, u2)), t = { cache: Fi() }, l4.payload = t;
            return;
        }
        t = t.return;
      }
    }
    function eg(l4, t, u2) {
      var a2 = Zl();
      u2 = { lane: a2, revertLane: 0, gesture: null, action: u2, hasEagerState: false, eagerState: null, next: null }, bf(l4) ? Mo(t, u2) : (u2 = Ji(l4, t, u2, a2), u2 !== null && (Cl(u2, l4, a2), Uo(u2, t, a2)));
    }
    function Do(l4, t, u2) {
      var a2 = Zl();
      cn(l4, t, u2, a2);
    }
    function cn(l4, t, u2, a2) {
      var n2 = { lane: a2, revertLane: 0, gesture: null, action: u2, hasEagerState: false, eagerState: null, next: null };
      if (bf(l4)) Mo(t, n2);
      else {
        var e3 = l4.alternate;
        if (l4.lanes === 0 && (e3 === null || e3.lanes === 0) && (e3 = t.lastRenderedReducer, e3 !== null)) try {
          var f = t.lastRenderedState, c = e3(f, u2);
          if (n2.hasEagerState = true, n2.eagerState = c, xl(c, f)) return gf(l4, t, n2, 0), x === null && hf(), false;
        } catch {
        }
        if (u2 = Ji(l4, t, n2, a2), u2 !== null) return Cl(u2, l4, a2), Uo(u2, t, a2), true;
      }
      return false;
    }
    function m0(l4, t, u2, a2) {
      if (a2 = { lane: 2, revertLane: _0(), gesture: null, action: a2, hasEagerState: false, eagerState: null, next: null }, bf(l4)) {
        if (t) throw Error(E2(479));
      } else t = Ji(l4, u2, a2, 2), t !== null && Cl(t, l4, 2);
    }
    function bf(l4) {
      var t = l4.alternate;
      return l4 === M || t !== null && t === M;
    }
    function Mo(l4, t) {
      ha = Je2 = true;
      var u2 = l4.pending;
      u2 === null ? t.next = t : (t.next = u2.next, u2.next = t), l4.pending = t;
    }
    function Uo(l4, t, u2) {
      if ((u2 & 4194048) !== 0) {
        var a2 = t.lanes;
        a2 &= l4.pendingLanes, u2 |= a2, t.lanes = u2, oy(l4, u2);
      }
    }
    var We2 = { readContext: dl, use: sf, useCallback: I2, useContext: I2, useEffect: I2, useImperativeHandle: I2, useLayoutEffect: I2, useInsertionEffect: I2, useMemo: I2, useReducer: I2, useRef: I2, useState: I2, useDebugValue: I2, useDeferredValue: I2, useTransition: I2, useSyncExternalStore: I2, useId: I2, useHostTransitionStatus: I2, useFormState: I2, useActionState: I2, useOptimistic: I2, useMemoCache: I2, useCacheRefresh: I2, useEffectEvent: I2 }, ro = { readContext: dl, use: sf, useCallback: function(l4, t) {
      return Al().memoizedState = [l4, t === void 0 ? null : t], l4;
    }, useContext: dl, useEffect: P1, useImperativeHandle: function(l4, t, u2) {
      u2 = u2 != null ? u2.concat([l4]) : null, Oe2(4194308, 4, So.bind(null, t, l4), u2);
    }, useLayoutEffect: function(l4, t) {
      return Oe2(4194308, 4, l4, t);
    }, useInsertionEffect: function(l4, t) {
      Oe2(4, 2, l4, t);
    }, useMemo: function(l4, t) {
      var u2 = Al();
      t = t === void 0 ? null : t;
      var a2 = l4();
      if (Yu) {
        wt2(true);
        try {
          l4();
        } finally {
          wt2(false);
        }
      }
      return u2.memoizedState = [a2, t], a2;
    }, useReducer: function(l4, t, u2) {
      var a2 = Al();
      if (u2 !== void 0) {
        var n2 = u2(t);
        if (Yu) {
          wt2(true);
          try {
            u2(t);
          } finally {
            wt2(false);
          }
        }
      } else n2 = t;
      return a2.memoizedState = a2.baseState = n2, l4 = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: l4, lastRenderedState: n2 }, a2.queue = l4, l4 = l4.dispatch = eg.bind(null, M, l4), [a2.memoizedState, l4];
    }, useRef: function(l4) {
      var t = Al();
      return l4 = { current: l4 }, t.memoizedState = l4;
    }, useState: function(l4) {
      l4 = $c(l4);
      var t = l4.queue, u2 = Do.bind(null, M, t);
      return t.dispatch = u2, [l4.memoizedState, u2];
    }, useDebugValue: v0, useDeferredValue: function(l4, t) {
      var u2 = Al();
      return y0(u2, l4, t);
    }, useTransition: function() {
      var l4 = $c(false);
      return l4 = bo.bind(null, M, l4.queue, true, false), Al().memoizedState = l4, [false, l4];
    }, useSyncExternalStore: function(l4, t, u2) {
      var a2 = M, n2 = Al();
      if (U) {
        if (u2 === void 0) throw Error(E2(407));
        u2 = u2();
      } else {
        if (u2 = t(), x === null) throw Error(E2(349));
        (R & 127) !== 0 || to(a2, t, u2);
      }
      n2.memoizedState = u2;
      var e3 = { value: u2, getSnapshot: t };
      return n2.queue = e3, P1(ao.bind(null, a2, e3, l4), [l4]), a2.flags |= 2048, Oa(9, { destroy: void 0 }, uo.bind(null, a2, e3, u2, t), null), u2;
    }, useId: function() {
      var l4 = Al(), t = x.identifierPrefix;
      if (U) {
        var u2 = St2, a2 = gt2;
        u2 = (a2 & ~(1 << 32 - Vl(a2) - 1)).toString(32) + u2, t = "_" + t + "R_" + u2, u2 = we2++, 0 < u2 && (t += "H" + u2.toString(32)), t += "_";
      } else u2 = kh++, t = "_" + t + "r_" + u2.toString(32) + "_";
      return l4.memoizedState = t;
    }, useHostTransitionStatus: o0, useFormState: $1, useActionState: $1, useOptimistic: function(l4) {
      var t = Al();
      t.memoizedState = t.baseState = l4;
      var u2 = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: null, lastRenderedState: null };
      return t.queue = u2, t = m0.bind(null, M, true, u2), u2.dispatch = t, [l4, t];
    }, useMemoCache: f0, useCacheRefresh: function() {
      return Al().memoizedState = ng.bind(null, M);
    }, useEffectEvent: function(l4) {
      var t = Al(), u2 = { impl: l4 };
      return t.memoizedState = u2, function() {
        if ((B2 & 2) !== 0) throw Error(E2(440));
        return u2.impl.apply(void 0, arguments);
      };
    } }, Co = { readContext: dl, use: sf, useCallback: Eo, useContext: dl, useEffect: i0, useImperativeHandle: To, useInsertionEffect: ho, useLayoutEffect: go, useMemo: so, useReducer: be2, useRef: oo, useState: function() {
      return be2(Rt);
    }, useDebugValue: v0, useDeferredValue: function(l4, t) {
      var u2 = P();
      return zo(u2, Z2.memoizedState, l4, t);
    }, useTransition: function() {
      var l4 = be2(Rt)[0], t = P().memoizedState;
      return [typeof l4 == "boolean" ? l4 : Xn(l4), t];
    }, useSyncExternalStore: lo, useId: Ao, useHostTransitionStatus: o0, useFormState: I1, useActionState: I1, useOptimistic: function(l4, t) {
      var u2 = P();
      return fo(u2, Z2, l4, t);
    }, useMemoCache: f0, useCacheRefresh: No, useEffectEvent: mo }, fg = { readContext: dl, use: sf, useCallback: Eo, useContext: dl, useEffect: i0, useImperativeHandle: To, useInsertionEffect: ho, useLayoutEffect: go, useMemo: so, useReducer: ic, useRef: oo, useState: function() {
      return ic(Rt);
    }, useDebugValue: v0, useDeferredValue: function(l4, t) {
      var u2 = P();
      return Z2 === null ? y0(u2, l4, t) : zo(u2, Z2.memoizedState, l4, t);
    }, useTransition: function() {
      var l4 = ic(Rt)[0], t = P().memoizedState;
      return [typeof l4 == "boolean" ? l4 : Xn(l4), t];
    }, useSyncExternalStore: lo, useId: Ao, useHostTransitionStatus: o0, useFormState: k1, useActionState: k1, useOptimistic: function(l4, t) {
      var u2 = P();
      return Z2 !== null ? fo(u2, Z2, l4, t) : (u2.baseState = l4, [l4, u2.queue.dispatch]);
    }, useMemoCache: f0, useCacheRefresh: No, useEffectEvent: mo };
    function vc(l4, t, u2, a2) {
      t = l4.memoizedState, u2 = u2(a2, t), u2 = u2 == null ? t : L({}, t, u2), l4.memoizedState = u2, l4.lanes === 0 && (l4.updateQueue.baseState = u2);
    }
    var Pc = { enqueueSetState: function(l4, t, u2) {
      l4 = l4._reactInternals;
      var a2 = Zl(), n2 = tu(a2);
      n2.payload = t, u2 != null && (n2.callback = u2), t = uu(l4, n2, a2), t !== null && (Cl(t, l4, a2), nn(t, l4, a2));
    }, enqueueReplaceState: function(l4, t, u2) {
      l4 = l4._reactInternals;
      var a2 = Zl(), n2 = tu(a2);
      n2.tag = 1, n2.payload = t, u2 != null && (n2.callback = u2), t = uu(l4, n2, a2), t !== null && (Cl(t, l4, a2), nn(t, l4, a2));
    }, enqueueForceUpdate: function(l4, t) {
      l4 = l4._reactInternals;
      var u2 = Zl(), a2 = tu(u2);
      a2.tag = 2, t != null && (a2.callback = t), t = uu(l4, a2, u2), t !== null && (Cl(t, l4, u2), nn(t, l4, u2));
    } };
    function lv(l4, t, u2, a2, n2, e3, f) {
      return l4 = l4.stateNode, typeof l4.shouldComponentUpdate == "function" ? l4.shouldComponentUpdate(a2, e3, f) : t.prototype && t.prototype.isPureReactComponent ? !Tn(u2, a2) || !Tn(n2, e3) : true;
    }
    function tv(l4, t, u2, a2) {
      l4 = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(u2, a2), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(u2, a2), t.state !== l4 && Pc.enqueueReplaceState(t, t.state, null);
    }
    function qu(l4, t) {
      var u2 = t;
      if ("ref" in t) {
        u2 = {};
        for (var a2 in t) a2 !== "ref" && (u2[a2] = t[a2]);
      }
      if (l4 = l4.defaultProps) {
        u2 === t && (u2 = L({}, u2));
        for (var n2 in l4) u2[n2] === void 0 && (u2[n2] = l4[n2]);
      }
      return u2;
    }
    function Ho(l4) {
      Qe2(l4);
    }
    function Ro(l4) {
      console.error(l4);
    }
    function Yo(l4) {
      Qe2(l4);
    }
    function Fe2(l4, t) {
      try {
        var u2 = l4.onUncaughtError;
        u2(t.value, { componentStack: t.stack });
      } catch (a2) {
        setTimeout(function() {
          throw a2;
        });
      }
    }
    function uv(l4, t, u2) {
      try {
        var a2 = l4.onCaughtError;
        a2(u2.value, { componentStack: u2.stack, errorBoundary: t.tag === 1 ? t.stateNode : null });
      } catch (n2) {
        setTimeout(function() {
          throw n2;
        });
      }
    }
    function li(l4, t, u2) {
      return u2 = tu(u2), u2.tag = 3, u2.payload = { element: null }, u2.callback = function() {
        Fe2(l4, t);
      }, u2;
    }
    function qo(l4) {
      return l4 = tu(l4), l4.tag = 3, l4;
    }
    function Bo(l4, t, u2, a2) {
      var n2 = u2.type.getDerivedStateFromError;
      if (typeof n2 == "function") {
        var e3 = a2.value;
        l4.payload = function() {
          return n2(e3);
        }, l4.callback = function() {
          uv(t, u2, a2);
        };
      }
      var f = u2.stateNode;
      f !== null && typeof f.componentDidCatch == "function" && (l4.callback = function() {
        uv(t, u2, a2), typeof n2 != "function" && (eu === null ? eu = /* @__PURE__ */ new Set([this]) : eu.add(this));
        var c = a2.stack;
        this.componentDidCatch(a2.value, { componentStack: c !== null ? c : "" });
      });
    }
    function cg(l4, t, u2, a2, n2) {
      if (u2.flags |= 32768, a2 !== null && typeof a2 == "object" && typeof a2.then == "function") {
        if (t = u2.alternate, t !== null && ru(t, u2, n2, true), u2 = Tl.current, u2 !== null) {
          switch (u2.tag) {
            case 31:
            case 13:
            case 19:
              return zl === null ? af() : u2.alternate === null && k2 === 0 && (k2 = 3), u2.flags &= -257, u2.flags |= 65536, u2.lanes = n2, a2 === Le ? u2.flags |= 16384 : (t = u2.updateQueue, t === null ? u2.updateQueue = /* @__PURE__ */ new Set([a2]) : t.add(a2), Sc(l4, a2, n2)), false;
            case 22:
              return u2.flags |= 65536, a2 === Le ? u2.flags |= 16384 : (t = u2.updateQueue, t === null ? (t = { transitions: null, markerInstances: null, retryQueue: /* @__PURE__ */ new Set([a2]) }, u2.updateQueue = t) : (u2 = t.retryQueue, u2 === null ? t.retryQueue = /* @__PURE__ */ new Set([a2]) : u2.add(a2)), Sc(l4, a2, n2)), false;
          }
          throw Error(E2(435, u2.tag));
        }
        return Sc(l4, a2, n2), af(), false;
      }
      if (U) return t = Tl.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = n2, a2 !== xc && (l4 = Error(E2(422), { cause: a2 }), sn($l(l4, u2)))) : (a2 !== xc && (t = Error(E2(423), { cause: a2 }), sn($l(t, u2))), l4 = l4.current.alternate, l4.flags |= 65536, n2 &= -n2, l4.lanes |= n2, a2 = $l(a2, u2), n2 = li(l4.stateNode, a2, n2), cc(l4, n2), k2 !== 4 && (k2 = 2)), false;
      var e3 = Error(E2(520), { cause: a2 });
      if (e3 = $l(e3, u2), mn === null ? mn = [e3] : mn.push(e3), k2 !== 4 && (k2 = 2), t === null) return true;
      a2 = $l(a2, u2), u2 = t;
      do {
        switch (u2.tag) {
          case 3:
            return u2.flags |= 65536, l4 = n2 & -n2, u2.lanes |= l4, l4 = li(u2.stateNode, a2, l4), cc(u2, l4), false;
          case 1:
            if (t = u2.type, e3 = u2.stateNode, (u2.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || e3 !== null && typeof e3.componentDidCatch == "function" && (eu === null || !eu.has(e3)))) return u2.flags |= 65536, n2 &= -n2, u2.lanes |= n2, n2 = qo(n2), Bo(n2, l4, u2, a2), cc(u2, n2), false;
            break;
          case 22:
            if (u2.memoizedState !== null) return u2.flags |= 65536, false;
        }
        u2 = u2.return;
      } while (u2 !== null);
      return false;
    }
    var d0 = Error(E2(461)), al = false;
    function nl(l4, t, u2, a2) {
      t.child = l4 === null ? Wy(t, null, u2, a2) : Ru(t, l4.child, u2, a2);
    }
    function av(l4, t, u2, a2, n2) {
      u2 = u2.render;
      var e3 = t.ref;
      if ("ref" in a2) {
        var f = {};
        for (var c in a2) c !== "ref" && (f[c] = a2[c]);
      } else f = a2;
      return Cu(t), a2 = u0(l4, t, u2, f, e3, n2), c = a0(), l4 !== null && !al ? (n0(l4, t, n2), Yt(l4, t, n2)) : (U && c && Sf(t), t.flags |= 1, nl(l4, t, a2, n2), t.child);
    }
    function nv(l4, t, u2, a2, n2) {
      if (l4 === null) {
        var e3 = u2.type;
        return typeof e3 == "function" && !wi(e3) && e3.defaultProps === void 0 && u2.compare === null ? (t.tag = 15, t.type = e3, Go(l4, t, e3, a2, n2)) : (l4 = Ee(u2.type, null, a2, t, t.mode, n2), l4.ref = t.ref, l4.return = t, t.child = l4);
      }
      if (e3 = l4.child, !g0(l4, n2)) {
        var f = e3.memoizedProps;
        if (u2 = u2.compare, u2 = u2 !== null ? u2 : Tn, u2(f, a2) && l4.ref === t.ref) return Yt(l4, t, n2);
      }
      return t.flags |= 1, l4 = Mt2(e3, a2), l4.ref = t.ref, l4.return = t, t.child = l4;
    }
    function Go(l4, t, u2, a2, n2) {
      if (l4 !== null) {
        var e3 = l4.memoizedProps;
        if (Tn(e3, a2) && l4.ref === t.ref) if (al = false, t.pendingProps = a2 = e3, g0(l4, n2)) (l4.flags & 131072) !== 0 && (al = true);
        else return t.lanes = l4.lanes, Yt(l4, t, n2);
      }
      return ti(l4, t, u2, a2, n2);
    }
    function Xo(l4, t, u2, a2) {
      var n2 = a2.children, e3 = l4 !== null ? l4.memoizedState : null;
      if (l4 === null && t.stateNode === null && (t.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), a2.mode === "hidden") {
        if ((t.flags & 128) !== 0) {
          if (e3 = e3 !== null ? e3.baseLanes | u2 : u2, l4 !== null) {
            for (a2 = t.child = l4.child, n2 = 0; a2 !== null; ) n2 = n2 | a2.lanes | a2.childLanes, a2 = a2.sibling;
            a2 = n2 & ~e3;
          } else a2 = 0, t.child = null;
          return ev(l4, t, e3, u2, a2);
        }
        if ((u2 & 536870912) !== 0) t.memoizedState = { baseLanes: 0, cachePool: null }, l4 !== null && ze2(t, e3 !== null ? e3.cachePool : null), e3 !== null ? w1(t, e3) : Wc(), Iy(t);
        else return a2 = t.lanes = 536870912, ev(l4, t, e3 !== null ? e3.baseLanes | u2 : u2, u2, a2);
      } else e3 !== null ? (ze2(t, e3.cachePool), w1(t, e3), nu(), t.memoizedState = null) : (l4 !== null && ze2(t, null), Wc(), nu());
      return nl(l4, t, n2, u2), t.child;
    }
    function vn(l4, t) {
      return l4 !== null && l4.tag === 22 || t.stateNode !== null || (t.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), t.sibling;
    }
    function ev(l4, t, u2, a2, n2) {
      var e3 = $i();
      return e3 = e3 === null ? null : { parent: ul._currentValue, pool: e3 }, t.memoizedState = { baseLanes: u2, cachePool: e3 }, l4 !== null && ze2(t, null), Wc(), Iy(t), l4 !== null && ru(l4, t, a2, true), t.childLanes = n2, null;
    }
    function _e2(l4, t) {
      return t = Of({ mode: t.mode, children: t.children }, l4.mode), t.ref = l4.ref, l4.child = t, t.return = l4, t;
    }
    function fv(l4, t, u2) {
      return Ru(t, l4.child, null, u2), l4 = _e2(t, t.pendingProps), l4.flags |= 2, Bl(t), t.memoizedState = null, l4;
    }
    function ig(l4, t, u2) {
      var a2 = t.pendingProps, n2 = (t.flags & 128) !== 0;
      if (t.flags &= -129, l4 === null) {
        if (U) {
          if (a2.mode === "hidden") return l4 = _e2(t, a2), t.lanes = 536870912, l4.memoizedState = { baseLanes: 0, cachePool: null }, vn(null, l4);
          if (Fc(t), (l4 = J) ? (l4 = Xm(l4, Il), l4 = l4 !== null && l4.data === "&" ? l4 : null, l4 !== null && (t.memoizedState = { dehydrated: l4, treeContext: vu !== null ? { id: gt2, overflow: St2 } : null, retryLane: 536870912, hydrationErrors: null }, u2 = Zy(l4), u2.return = t, t.child = u2, yl = t, J = null)) : l4 = null, l4 === null) throw yu(t);
          return t.lanes = 536870912, null;
        }
        return _e2(t, a2);
      }
      var e3 = l4.memoizedState;
      if (e3 !== null) {
        var f = e3.dehydrated;
        if (Fc(t), n2) if (t.flags & 256) t.flags &= -257, t = fv(l4, t, u2);
        else if (t.memoizedState !== null) t.child = l4.child, t.flags |= 128, t = null;
        else throw Error(E2(558));
        else if (al || ru(l4, t, u2, false), n2 = (u2 & l4.childLanes) !== 0, al || n2) {
          if (ou.current === null) {
            if (a2 = x, a2 !== null && (f = my(a2, u2), f !== 0 && f !== e3.retryLane)) throw e3.retryLane = f, ju(l4, f), Cl(a2, l4, f), d0;
            af();
          }
          t = fv(l4, t, u2);
        } else l4 = e3.treeContext, J = kl(f.nextSibling), yl = t, U = true, lu = null, Il = false, l4 !== null && Ly(t, l4), t = _e2(t, a2), t.flags |= 134221824;
        return t;
      }
      return l4 = Mt2(l4.child, { mode: a2.mode, children: a2.children }), l4.ref = t.ref, t.child = l4, l4.return = t, l4;
    }
    function Wu(l4, t) {
      var u2 = t.ref;
      if (u2 === null) l4 !== null && l4.ref !== null && (t.flags |= 4194816);
      else {
        if (typeof u2 != "function" && typeof u2 != "object") throw Error(E2(284));
        (l4 === null || l4.ref !== u2) && (t.flags |= 4194816);
      }
    }
    function ti(l4, t, u2, a2, n2) {
      return Cu(t), u2 = u0(l4, t, u2, a2, void 0, n2), a2 = a0(), l4 !== null && !al ? (n0(l4, t, n2), Yt(l4, t, n2)) : (U && a2 && Sf(t), t.flags |= 1, nl(l4, t, u2, n2), t.child);
    }
    function cv(l4, t, u2, a2, n2, e3) {
      return Cu(t), t.updateQueue = null, u2 = Py(t, a2, u2, n2), ky(l4), a2 = a0(), l4 !== null && !al ? (n0(l4, t, e3), Yt(l4, t, e3)) : (U && a2 && Sf(t), t.flags |= 1, nl(l4, t, u2, e3), t.child);
    }
    function iv(l4, t, u2, a2, n2) {
      if (Cu(t), t.stateNode === null) {
        var e3 = ea, f = u2.contextType;
        typeof f == "object" && f !== null && (e3 = dl(f)), e3 = new u2(a2, e3), t.memoizedState = e3.state !== null && e3.state !== void 0 ? e3.state : null, e3.updater = Pc, t.stateNode = e3, e3._reactInternals = t, e3 = t.stateNode, e3.props = a2, e3.state = t.memoizedState, e3.refs = {}, ki(t), f = u2.contextType, e3.context = typeof f == "object" && f !== null ? dl(f) : ea, e3.state = t.memoizedState, f = u2.getDerivedStateFromProps, typeof f == "function" && (vc(t, u2, f, a2), e3.state = t.memoizedState), typeof u2.getDerivedStateFromProps == "function" || typeof e3.getSnapshotBeforeUpdate == "function" || typeof e3.UNSAFE_componentWillMount != "function" && typeof e3.componentWillMount != "function" || (f = e3.state, typeof e3.componentWillMount == "function" && e3.componentWillMount(), typeof e3.UNSAFE_componentWillMount == "function" && e3.UNSAFE_componentWillMount(), f !== e3.state && Pc.enqueueReplaceState(e3, e3.state, null), fn(t, a2, e3, n2), en(), e3.state = t.memoizedState), typeof e3.componentDidMount == "function" && (t.flags |= 4194308), a2 = true;
      } else if (l4 === null) {
        e3 = t.stateNode;
        var c = t.memoizedProps, i3 = qu(u2, c);
        e3.props = i3;
        var y2 = e3.context, g2 = u2.contextType;
        f = ea, typeof g2 == "object" && g2 !== null && (f = dl(g2));
        var T2 = u2.getDerivedStateFromProps;
        g2 = typeof T2 == "function" || typeof e3.getSnapshotBeforeUpdate == "function", c = t.pendingProps !== c, g2 || typeof e3.UNSAFE_componentWillReceiveProps != "function" && typeof e3.componentWillReceiveProps != "function" || (c || y2 !== f) && tv(t, e3, a2, f), Kt = false;
        var o5 = t.memoizedState;
        e3.state = o5, fn(t, a2, e3, n2), en(), y2 = t.memoizedState, c || o5 !== y2 || Kt ? (typeof T2 == "function" && (vc(t, u2, T2, a2), y2 = t.memoizedState), (i3 = Kt || lv(t, u2, i3, a2, o5, y2, f)) ? (g2 || typeof e3.UNSAFE_componentWillMount != "function" && typeof e3.componentWillMount != "function" || (typeof e3.componentWillMount == "function" && e3.componentWillMount(), typeof e3.UNSAFE_componentWillMount == "function" && e3.UNSAFE_componentWillMount()), typeof e3.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof e3.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a2, t.memoizedState = y2), e3.props = a2, e3.state = y2, e3.context = f, a2 = i3) : (typeof e3.componentDidMount == "function" && (t.flags |= 4194308), a2 = false);
      } else {
        e3 = t.stateNode, Jc(l4, t), f = t.memoizedProps, g2 = qu(u2, f), e3.props = g2, T2 = t.pendingProps, o5 = e3.context, y2 = u2.contextType, i3 = ea, typeof y2 == "object" && y2 !== null && (i3 = dl(y2)), c = u2.getDerivedStateFromProps, (y2 = typeof c == "function" || typeof e3.getSnapshotBeforeUpdate == "function") || typeof e3.UNSAFE_componentWillReceiveProps != "function" && typeof e3.componentWillReceiveProps != "function" || (f !== T2 || o5 !== i3) && tv(t, e3, a2, i3), Kt = false, o5 = t.memoizedState, e3.state = o5, fn(t, a2, e3, n2), en();
        var h2 = t.memoizedState;
        f !== T2 || o5 !== h2 || Kt || l4 !== null && l4.dependencies !== null && xe2(l4.dependencies) ? (typeof c == "function" && (vc(t, u2, c, a2), h2 = t.memoizedState), (g2 = Kt || lv(t, u2, g2, a2, o5, h2, i3) || l4 !== null && l4.dependencies !== null && xe2(l4.dependencies)) ? (y2 || typeof e3.UNSAFE_componentWillUpdate != "function" && typeof e3.componentWillUpdate != "function" || (typeof e3.componentWillUpdate == "function" && e3.componentWillUpdate(a2, h2, i3), typeof e3.UNSAFE_componentWillUpdate == "function" && e3.UNSAFE_componentWillUpdate(a2, h2, i3)), typeof e3.componentDidUpdate == "function" && (t.flags |= 4), typeof e3.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof e3.componentDidUpdate != "function" || f === l4.memoizedProps && o5 === l4.memoizedState || (t.flags |= 4), typeof e3.getSnapshotBeforeUpdate != "function" || f === l4.memoizedProps && o5 === l4.memoizedState || (t.flags |= 1024), t.memoizedProps = a2, t.memoizedState = h2), e3.props = a2, e3.state = h2, e3.context = i3, a2 = g2) : (typeof e3.componentDidUpdate != "function" || f === l4.memoizedProps && o5 === l4.memoizedState || (t.flags |= 4), typeof e3.getSnapshotBeforeUpdate != "function" || f === l4.memoizedProps && o5 === l4.memoizedState || (t.flags |= 1024), a2 = false);
      }
      return e3 = a2, Wu(l4, t), a2 = (t.flags & 128) !== 0, e3 || a2 ? (e3 = t.stateNode, u2 = a2 && typeof u2.getDerivedStateFromError != "function" ? null : e3.render(), t.flags |= 1, l4 !== null && a2 ? (t.child = Ru(t, l4.child, null, n2), t.child = Ru(t, null, u2, n2)) : nl(l4, t, u2, n2), t.memoizedState = e3.state, l4 = t.child) : l4 = Yt(l4, t, n2), l4;
    }
    function vv(l4, t, u2, a2) {
      return Uu(), t.flags |= 256, nl(l4, t, u2, a2), t.child;
    }
    var ui = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
    function ai(l4) {
      return { baseLanes: l4, cachePool: Ky() };
    }
    function ni(l4, t, u2) {
      return l4 = l4 !== null ? l4.childLanes & ~u2 : 0, t && (l4 |= Xl), l4;
    }
    function Qo(l4, t, u2) {
      var a2 = t.pendingProps, n2 = false, e3 = (t.flags & 128) !== 0, f;
      if ((f = e3) || (f = l4 !== null && l4.memoizedState === null ? false : (gl.current & 2) !== 0), f && (n2 = true, t.flags &= -129), f = (t.flags & 32) !== 0, t.flags &= -33, l4 === null) {
        if (U) {
          if (n2 ? au(t) : nu(), (l4 = J) ? (l4 = Xm(l4, Il), l4 = l4 !== null && l4.data !== "&" ? l4 : null, l4 !== null && (t.memoizedState = { dehydrated: l4, treeContext: vu !== null ? { id: gt2, overflow: St2 } : null, retryLane: 536870912, hydrationErrors: null }, u2 = Zy(l4), u2.return = t, t.child = u2, yl = t, J = null)) : l4 = null, l4 === null) throw yu(t);
          return M0(l4) ? t.lanes = 32 : t.lanes = 536870912, null;
        }
        return e3 = a2.children, a2 = a2.fallback, n2 ? (nu(), n2 = t.mode, e3 = Of({ mode: "hidden", children: e3 }, n2), a2 = Au(a2, n2, u2, null), e3.return = t, a2.return = t, e3.sibling = a2, t.child = e3, a2 = t.child, a2.memoizedState = ai(u2), a2.childLanes = ni(l4, f, u2), t.memoizedState = ui, vn(null, a2)) : (au(t), h0(t, e3));
      }
      var c = l4.memoizedState;
      if (c !== null) {
        var i3 = c.dehydrated;
        if (i3 !== null) return vg(l4, t, e3, f, a2, i3, c, u2);
      }
      return n2 ? (nu(), n2 = a2.fallback, e3 = t.mode, c = l4.child, i3 = c.sibling, a2 = Mt2(c, { mode: "hidden", children: a2.children }), a2.subtreeFlags = c.subtreeFlags & 1206910976, i3 !== null ? n2 = Mt2(i3, n2) : (n2 = Au(n2, e3, u2, null), n2.flags |= 2), n2.return = t, a2.return = t, a2.sibling = n2, t.child = a2, vn(null, a2), a2 = t.child, n2 = l4.child.memoizedState, n2 === null ? n2 = ai(u2) : (e3 = n2.cachePool, e3 !== null ? (c = ul._currentValue, e3 = e3.parent !== c ? { parent: c, pool: c } : e3) : e3 = Ky(), n2 = { baseLanes: n2.baseLanes | u2, cachePool: e3 }), a2.memoizedState = n2, a2.childLanes = ni(l4, f, u2), t.memoizedState = ui, vn(l4.child, a2)) : (au(t), u2 = l4.child, l4 = u2.sibling, u2 = Mt2(u2, { mode: "visible", children: a2.children }), u2.return = t, u2.sibling = null, l4 !== null && (f = t.deletions, f === null ? (t.deletions = [l4], t.flags |= 16) : f.push(l4)), t.child = u2, t.memoizedState = null, u2);
    }
    function h0(l4, t) {
      return t = Of({ mode: "visible", children: t }, l4.mode), t.return = l4, l4.child = t;
    }
    function Of(l4, t) {
      return l4 = rl(22, l4, null, t), l4.lanes = 0, l4;
    }
    function ne(l4, t, u2) {
      return Ru(t, l4.child, null, u2), l4 = h0(t, t.pendingProps.children), l4.flags |= 2, t.memoizedState = null, l4;
    }
    function vg(l4, t, u2, a2, n2, e3, f, c) {
      if (u2) return t.flags & 256 ? (au(t), t.flags &= -257, ne(l4, t, c)) : t.memoizedState !== null ? (nu(), t.child = l4.child, t.flags |= 128, null) : (nu(), e3 = n2.fallback, f = t.mode, n2 = Of({ mode: "visible", children: n2.children }, f), e3 = Au(e3, f, c, null), e3.flags |= 2, n2.return = t, e3.return = t, n2.sibling = e3, t.child = n2, Ru(t, l4.child, null, c), n2 = t.child, n2.memoizedState = ai(c), n2.childLanes = ni(l4, a2, c), t.memoizedState = ui, vn(null, n2));
      if (au(t), M0(e3)) {
        if (a2 = e3.nextSibling && e3.nextSibling.dataset, a2) var i3 = a2.dgst;
        return a2 = i3, a2 !== "" && (n2 = Error(E2(419)), n2.stack = "", n2.digest = a2, sn({ value: n2, source: null, stack: null })), ne(l4, t, c);
      }
      if (al || ru(l4, t, c, false), a2 = (c & l4.childLanes) !== 0, al || a2) {
        if (ou.current !== null) return ne(l4, t, c);
        if (a2 = x, a2 !== null && (n2 = my(a2, c), n2 !== 0 && n2 !== f.retryLane)) throw f.retryLane = n2, ju(l4, n2), Cl(a2, l4, n2), d0;
        return ri(e3) || af(), ne(l4, t, c);
      }
      return ri(e3) ? (t.flags |= 192, t.child = l4.child, null) : (l4 = f.treeContext, J = kl(e3.nextSibling), yl = t, U = true, lu = null, Il = false, l4 !== null && Ly(t, l4), t = h0(t, n2.children), t.flags |= 134221824, t);
    }
    function yv(l4, t, u2) {
      l4.lanes |= t;
      var a2 = l4.alternate;
      a2 !== null && (a2.lanes |= t), se2(l4.return, t, u2);
    }
    function ov(l4) {
      for (var t = null; l4 !== null; ) {
        var u2 = l4.alternate;
        u2 !== null && Ke2(u2) === null && (t = l4), l4 = l4.sibling;
      }
      return t;
    }
    function ee2(l4, t, u2, a2, n2, e3) {
      var f = l4.memoizedState;
      f === null ? l4.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: a2, tail: u2, tailMode: n2, treeForkCount: e3 } : (f.isBackwards = t, f.rendering = null, f.renderingStartTime = 0, f.last = a2, f.tail = u2, f.tailMode = n2, f.treeForkCount = e3);
    }
    function yc(l4) {
      var t = l4.child;
      for (l4.child = null; t !== null; ) {
        var u2 = t.sibling;
        t.sibling = l4.child, l4.child = t, t = u2;
      }
    }
    function ei(l4, t, u2) {
      var a2 = t.pendingProps, n2 = a2.revealOrder, e3 = a2.tail;
      a2 = a2.children;
      var f = gl.current;
      if (t.flags & 128) return bn(t, f), null;
      var c = (f & 2) !== 0;
      if (c ? (f = f & 1 | 2, t.flags |= 128) : f &= 1, bn(t, f), n2 === "backwards" && l4 !== null ? (yc(l4), nl(l4, t, a2, u2), yc(l4)) : nl(l4, t, a2, u2), a2 = U ? En : 0, !c && l4 !== null && (l4.flags & 128) !== 0) l: for (l4 = t.child; l4 !== null; ) {
        if (l4.tag === 13) l4.memoizedState !== null && yv(l4, u2, t);
        else if (l4.tag === 19) yv(l4, u2, t);
        else if (l4.child !== null) {
          l4.child.return = l4, l4 = l4.child;
          continue;
        }
        if (l4 === t) break l;
        for (; l4.sibling === null; ) {
          if (l4.return === null || l4.return === t) break l;
          l4 = l4.return;
        }
        l4.sibling.return = l4.return, l4 = l4.sibling;
      }
      switch (n2) {
        case "backwards":
          u2 = ov(t.child), u2 === null ? (n2 = t.child, t.child = null) : (n2 = u2.sibling, u2.sibling = null, yc(t)), ee2(t, true, n2, null, e3, a2);
          break;
        case "unstable_legacy-backwards":
          for (u2 = null, n2 = t.child, t.child = null; n2 !== null; ) {
            if (l4 = n2.alternate, l4 !== null && Ke2(l4) === null) {
              t.child = n2;
              break;
            }
            l4 = n2.sibling, n2.sibling = u2, u2 = n2, n2 = l4;
          }
          ee2(t, true, u2, null, e3, a2);
          break;
        case "together":
          ee2(t, false, null, null, void 0, a2);
          break;
        case "independent":
          t.memoizedState = null;
          break;
        default:
          u2 = ov(t.child), u2 === null ? (n2 = t.child, t.child = null) : (n2 = u2.sibling, u2.sibling = null), ee2(t, false, n2, u2, e3, a2);
      }
      return t.child;
    }
    function mv(l4, t, u2) {
      var a2 = t.pendingProps;
      return Ft(t, t.type, a2.value), nl(l4, t, a2.children, u2), t.child;
    }
    function Yt(l4, t, u2) {
      if (l4 !== null && (t.dependencies = l4.dependencies), du |= t.lanes, (u2 & t.childLanes) === 0) if (l4 !== null) {
        if (ru(l4, t, u2, false), (u2 & t.childLanes) === 0) return null;
      } else return null;
      if (l4 !== null && t.child !== l4.child) throw Error(E2(153));
      if (t.child !== null) {
        for (l4 = t.child, u2 = Mt2(l4, l4.pendingProps), t.child = u2, u2.return = t; l4.sibling !== null; ) l4 = l4.sibling, u2 = u2.sibling = Mt2(l4, l4.pendingProps), u2.return = t;
        u2.sibling = null;
      }
      return t.child;
    }
    function g0(l4, t) {
      return (l4.lanes & t) !== 0 ? true : (l4 = l4.dependencies, !!(l4 !== null && xe2(l4)));
    }
    function yg(l4, t, u2) {
      switch (t.tag) {
        case 3:
          qe(t, t.stateNode.containerInfo), Ft(t, ul, l4.memoizedState.cache), Uu();
          break;
        case 27:
        case 5:
          Rc(t);
          break;
        case 4:
          qe(t, t.stateNode.containerInfo);
          break;
        case 10:
          Ft(t, t.type, t.memoizedProps.value);
          break;
        case 31:
          if (t.memoizedState !== null) return t.flags |= 128, Fc(t), null;
          break;
        case 13:
          var a2 = t.memoizedState;
          if (a2 !== null) {
            if (a2.dehydrated !== null) return au(t), t.flags |= 128, null;
            a2 = ru(l4, t, u2, false);
            var n2 = t.child.childLanes;
            return a2 || (u2 & n2) !== 0 ? Qo(l4, t, u2) : (au(t), l4 = Yt(l4, t, u2), l4 !== null ? l4.sibling : null);
          }
          au(t);
          break;
        case 19:
          if (t.flags & 128) return ei(l4, t, u2);
          if (n2 = (l4.flags & 128) !== 0, a2 = (u2 & t.childLanes) !== 0, a2 || (ru(l4, t, u2, false), a2 = (u2 & t.childLanes) !== 0), n2) {
            if (a2) return ei(l4, t, u2);
            t.flags |= 128;
          }
          if (n2 = t.memoizedState, n2 !== null && (n2.rendering = null, n2.tail = null, n2.lastEffect = null), bn(t, gl.current), a2) break;
          return null;
        case 22:
          return t.lanes = 0, Xo(l4, t, u2, t.pendingProps);
        case 24:
          Ft(t, ul, l4.memoizedState.cache);
      }
      return Yt(l4, t, u2);
    }
    function jo(l4, t, u2) {
      if (l4 !== null) if (l4.memoizedProps !== t.pendingProps) al = true;
      else {
        if (!g0(l4, u2) && (t.flags & 128) === 0) return al = false, yg(l4, t, u2);
        al = (l4.flags & 131072) !== 0;
      }
      else al = false, U && (t.flags & 1048576) !== 0 && xy(t, En, t.index);
      switch (t.lanes = 0, t.tag) {
        case 16:
          l: {
            var a2 = t.pendingProps;
            if (l4 = su(t.elementType), t.type = l4, typeof l4 == "function") wi(l4) ? (a2 = qu(l4, a2), t.tag = 1, t = iv(null, t, l4, a2, u2)) : (t.tag = 0, t = ti(null, t, l4, a2, u2));
            else {
              if (l4 != null) {
                var n2 = l4.$$typeof;
                if (n2 === qi) {
                  t.tag = 11, t = av(null, t, l4, a2, u2);
                  break l;
                } else if (n2 === Bi) {
                  t.tag = 14, t = nv(null, t, l4, a2, u2);
                  break l;
                } else if (n2 === dt2) {
                  t.tag = 10, t.type = l4, t = mv(null, t, u2);
                  break l;
                }
              }
              throw t = Cc(l4) || l4, Error(E2(306, t, ""));
            }
          }
          return t;
        case 0:
          return ti(l4, t, t.type, t.pendingProps, u2);
        case 1:
          return a2 = t.type, n2 = qu(a2, t.pendingProps), iv(l4, t, a2, n2, u2);
        case 3:
          l: {
            if (qe(t, t.stateNode.containerInfo), l4 === null) throw Error(E2(387));
            a2 = t.pendingProps;
            var e3 = t.memoizedState;
            n2 = e3.element, Jc(l4, t), fn(t, a2, null, u2);
            var f = t.memoizedState;
            if (a2 = f.cache, Ft(t, ul, a2), a2 !== e3.cache && pc(t, [ul], u2, true), en(), a2 = f.element, e3.isDehydrated) if (e3 = { element: a2, isDehydrated: false, cache: f.cache }, t.updateQueue.baseState = e3, t.memoizedState = e3, t.flags & 256) {
              t = vv(l4, t, a2, u2);
              break l;
            } else if (a2 !== n2) {
              n2 = $l(Error(E2(424)), t), sn(n2), t = vv(l4, t, a2, u2);
              break l;
            } else for (l4 = t.stateNode.containerInfo, l4.nodeType === 9 ? l4 = l4.body : l4 = l4.nodeName === "HTML" ? l4.ownerDocument.body : l4, J = kl(l4.firstChild), yl = t, U = true, lu = null, Il = true, u2 = Wy(t, null, a2, u2), t.child = u2; u2; ) u2.flags = u2.flags & -3 | 134221824, u2 = u2.sibling;
            else {
              if (Uu(), a2 === n2) {
                t = Yt(l4, t, u2);
                break l;
              }
              nl(l4, t, a2, u2);
            }
            t = t.child;
          }
          return t;
        case 26:
          return Wu(l4, t), l4 === null ? (u2 = jv(t.type, null, t.pendingProps, null)) ? t.memoizedState = u2 : U || (t.stateNode = Um(t.type, t.pendingProps, Pt2.current, t)) : t.memoizedState = jv(t.type, l4.memoizedProps, t.pendingProps, l4.memoizedState), null;
        case 27:
          return Rc(t), l4 === null && U && (a2 = t.stateNode = Qm(t.type, t.pendingProps, Pt2.current), yl = t, Il = true, n2 = J, gu(t.type) ? (Ci = n2, J = kl(a2.firstChild)) : J = n2), nl(l4, t, t.pendingProps.children, u2), Wu(l4, t), l4 === null && (t.flags |= 4194304), t.child;
        case 5:
          return l4 === null && U && ((n2 = a2 = J) && (a2 = uS(a2, t.type, t.pendingProps, Il), a2 !== null ? (t.stateNode = a2, yl = t, J = kl(a2.firstChild), Il = false, n2 = true) : n2 = false), n2 || yu(t)), Rc(t), n2 = t.type, e3 = t.pendingProps, f = l4 !== null ? l4.memoizedProps : null, a2 = e3.children, Di(n2, e3) ? a2 = null : f !== null && Di(n2, f) && (t.flags |= 32), t.memoizedState !== null && (n2 = u0(l4, t, Ph, null, null, u2), ra._currentValue = n2), Wu(l4, t), nl(l4, t, a2, u2), t.child;
        case 6:
          return l4 === null && U && ((l4 = u2 = J) && (u2 = aS(u2, t.pendingProps, Il), u2 !== null ? (t.stateNode = u2, yl = t, J = null, l4 = true) : l4 = false), l4 || yu(t)), null;
        case 13:
          return Qo(l4, t, u2);
        case 4:
          return qe(t, t.stateNode.containerInfo), a2 = t.pendingProps, l4 === null ? t.child = Ru(t, null, a2, u2) : nl(l4, t, a2, u2), t.child;
        case 11:
          return av(l4, t, t.type, t.pendingProps, u2);
        case 7:
          return a2 = t.pendingProps, Wu(l4, t), nl(l4, t, a2, u2), t.child;
        case 8:
          return nl(l4, t, t.pendingProps.children, u2), t.child;
        case 12:
          return nl(l4, t, t.pendingProps.children, u2), t.child;
        case 10:
          return mv(l4, t, u2);
        case 9:
          return n2 = t.type._context, a2 = t.pendingProps.children, Cu(t), n2 = dl(n2), a2 = a2(n2), t.flags |= 1, nl(l4, t, a2, u2), t.child;
        case 14:
          return nv(l4, t, t.type, t.pendingProps, u2);
        case 15:
          return Go(l4, t, t.type, t.pendingProps, u2);
        case 19:
          return ei(l4, t, u2);
        case 31:
          return ig(l4, t, u2);
        case 22:
          return Xo(l4, t, u2, t.pendingProps);
        case 24:
          return Cu(t), a2 = dl(ul), l4 === null ? (n2 = $i(), n2 === null && (n2 = x, e3 = Fi(), n2.pooledCache = e3, e3.refCount++, e3 !== null && (n2.pooledCacheLanes |= u2), n2 = e3), t.memoizedState = { parent: a2, cache: n2 }, ki(t), Ft(t, ul, n2)) : ((l4.lanes & u2) !== 0 && (Jc(l4, t), fn(t, null, null, u2), en()), n2 = l4.memoizedState, e3 = t.memoizedState, n2.parent !== a2 ? (n2 = { parent: a2, cache: a2 }, t.memoizedState = n2, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = n2), Ft(t, ul, a2)) : (a2 = e3.cache, Ft(t, ul, a2), a2 !== n2.cache && pc(t, [ul], u2, true))), nl(l4, t, t.pendingProps.children, u2), t.child;
        case 30:
          return t.stateNode === null && (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }), a2 = t.pendingProps, a2.name != null && a2.name !== "auto" ? t.flags |= l4 === null ? 18882560 : 18874368 : U && Sf(t), l4 !== null && l4.memoizedProps.name !== a2.name ? t.flags |= 4194816 : Wu(l4, t), nl(l4, t, a2.children, u2), t.child;
        case 29:
          throw t.pendingProps;
      }
      throw Error(E2(156, t.tag));
    }
    function At2(l4) {
      l4.flags |= 4;
    }
    function oc(l4, t, u2, a2, n2) {
      var e3;
      if ((e3 = (l4.mode & 32) !== 0) && (e3 = u2 === null ? xv(t, a2) : xv(t, a2) && (a2.src !== u2.src || a2.srcSet !== u2.srcSet)), e3) {
        if (l4.flags |= 16777216, (n2 & 335544128) === n2) if (l4.stateNode.complete) l4.flags |= 8192;
        else if (hm()) l4.flags |= 8192;
        else throw Du = Le, Ii;
      } else l4.flags &= -16777217;
    }
    function dv(l4, t) {
      if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0) l4.flags &= -16777217;
      else if (l4.flags |= 16777216, !xm(t)) if (hm()) l4.flags |= 8192;
      else throw Du = Le, Ii;
    }
    function fe2(l4, t) {
      t !== null && (l4.flags |= 4), l4.flags & 16384 && (t = l4.tag !== 22 ? vy() : 536870912, l4.lanes |= t, _a |= t);
    }
    function Ka(l4, t) {
      if (!U) switch (l4.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var u2 = l4.tail, a2 = null; u2 !== null; ) u2.alternate !== null && (a2 = u2), u2 = u2.sibling;
          a2 === null ? t || l4.tail === null ? l4.tail = null : l4.tail.sibling = null : a2.sibling = null;
          break;
        default:
          for (t = l4.tail, u2 = null; t !== null; ) t.alternate !== null && (u2 = t), t = t.sibling;
          u2 === null ? l4.tail = null : u2.sibling = null;
      }
    }
    function K2(l4) {
      var t = l4.alternate !== null && l4.alternate.child === l4.child, u2 = 0, a2 = 0;
      if (t) for (var n2 = l4.child; n2 !== null; ) u2 |= n2.lanes | n2.childLanes, a2 |= n2.subtreeFlags & 1206910976, a2 |= n2.flags & 1206910976, n2.return = l4, n2 = n2.sibling;
      else for (n2 = l4.child; n2 !== null; ) u2 |= n2.lanes | n2.childLanes, a2 |= n2.subtreeFlags, a2 |= n2.flags, n2.return = l4, n2 = n2.sibling;
      return l4.subtreeFlags |= a2, l4.childLanes = u2, t;
    }
    function og(l4, t, u2) {
      var a2 = t.pendingProps;
      switch (Wi(t), t.tag) {
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
          return K2(t), null;
        case 1:
          return K2(t), null;
        case 3:
          return u2 = t.stateNode, a2 = null, l4 !== null && (a2 = l4.memoizedState.cache), t.memoizedState.cache !== a2 && (t.flags |= 2048), Ut2(ul), sa(), u2.pendingContext && (u2.context = u2.pendingContext, u2.pendingContext = null), (l4 === null || l4.child === null) && (Ju(t) ? At2(t) : l4 === null || l4.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, fc())), K2(t), null;
        case 26:
          var n2 = t.type, e3 = t.memoizedState;
          return l4 === null ? (At2(t), e3 !== null ? (K2(t), dv(t, e3)) : (K2(t), oc(t, n2, null, a2, u2))) : e3 ? e3 !== l4.memoizedState ? (At2(t), K2(t), dv(t, e3)) : (K2(t), t.flags &= -16777217) : (l4 = l4.memoizedProps, l4 !== a2 && At2(t), K2(t), oc(t, n2, l4, a2, u2)), null;
        case 27:
          if (Be2(t), u2 = Pt2.current, n2 = t.type, l4 !== null && t.stateNode != null) l4.memoizedProps !== a2 && At2(t);
          else {
            if (!a2) {
              if (t.stateNode === null) throw Error(E2(166));
              return K2(t), t.subtreeFlags &= -33554433, null;
            }
            l4 = Tt2.current, Ju(t) ? V1(t, l4) : (l4 = Qm(n2, a2, u2), t.stateNode = l4, At2(t));
          }
          return K2(t), t.subtreeFlags &= -33554433, null;
        case 5:
          if (Be2(t), n2 = t.type, l4 !== null && t.stateNode != null) l4.memoizedProps !== a2 && At2(t);
          else {
            if (!a2) {
              if (t.stateNode === null) throw Error(E2(166));
              return K2(t), t.subtreeFlags &= -33554433, null;
            }
            if (e3 = Tt2.current, Ju(t)) V1(t, e3);
            else {
              var f = Nn(Pt2.current);
              switch (e3) {
                case 1:
                  e3 = f.createElementNS("http://www.w3.org/2000/svg", n2);
                  break;
                case 2:
                  e3 = f.createElementNS("http://www.w3.org/1998/Math/MathML", n2);
                  break;
                default:
                  switch (n2) {
                    case "svg":
                      e3 = f.createElementNS("http://www.w3.org/2000/svg", n2);
                      break;
                    case "math":
                      e3 = f.createElementNS("http://www.w3.org/1998/Math/MathML", n2);
                      break;
                    case "script":
                      e3 = f.createElement("div"), e3.innerHTML = "<script><\/script>", e3 = e3.removeChild(e3.firstChild);
                      break;
                    case "select":
                      e3 = typeof a2.is == "string" ? f.createElement("select", { is: a2.is }) : f.createElement("select"), a2.multiple ? e3.multiple = true : a2.size && (e3.size = a2.size);
                      break;
                    default:
                      e3 = typeof a2.is == "string" ? f.createElement(n2, { is: a2.is }) : f.createElement(n2);
                  }
              }
              e3[ml] = t, e3[Rl] = a2;
              l: for (f = t.child; f !== null; ) {
                if (f.tag === 5 || f.tag === 6) e3.appendChild(f.stateNode);
                else if (f.tag !== 4 && f.tag !== 27 && f.child !== null) {
                  f.child.return = f, f = f.child;
                  continue;
                }
                if (f === t) break l;
                for (; f.sibling === null; ) {
                  if (f.return === null || f.return === t) break l;
                  f = f.return;
                }
                f.sibling.return = f.return, f = f.sibling;
              }
              t.stateNode = e3;
              l: switch (Sl(e3, n2, a2), n2) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  a2 = !!a2.autoFocus;
                  break l;
                case "img":
                  a2 = true;
                  break l;
                default:
                  a2 = false;
              }
              a2 && At2(t);
            }
          }
          return K2(t), t.subtreeFlags &= -33554433, oc(t, t.type, l4 === null ? null : l4.memoizedProps, t.pendingProps, u2), null;
        case 6:
          if (l4 && t.stateNode != null) l4.memoizedProps !== a2 && At2(t);
          else {
            if (typeof a2 != "string" && t.stateNode === null) throw Error(E2(166));
            if (l4 = Pt2.current, Ju(t)) {
              if (l4 = t.stateNode, u2 = t.memoizedProps, a2 = null, n2 = yl, n2 !== null) switch (n2.tag) {
                case 27:
                case 5:
                  a2 = n2.memoizedProps;
              }
              l4[ml] = t, l4 = !!(l4.nodeValue === u2 || a2 !== null && a2.suppressHydrationWarning === true || Dm(l4.nodeValue, u2)), l4 || yu(t, true);
            } else l4 = Nn(l4).createTextNode(a2), l4[ml] = t, t.stateNode = l4;
          }
          return K2(t), null;
        case 31:
          if (u2 = t.memoizedState, l4 === null || l4.memoizedState !== null) {
            if (a2 = Ju(t), u2 !== null) {
              if (l4 === null) {
                if (!a2) throw Error(E2(318));
                if (l4 = t.memoizedState, l4 = l4 !== null ? l4.dehydrated : null, !l4) throw Error(E2(557));
                l4[ml] = t;
              } else Uu(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
              K2(t), l4 = false;
            } else u2 = fc(), l4 !== null && l4.memoizedState !== null && (l4.memoizedState.hydrationErrors = u2), l4 = true;
            if (!l4) return t.flags & 256 ? (Bl(t), t) : (Bl(t), null);
            if ((t.flags & 128) !== 0) throw Error(E2(558));
          }
          return K2(t), null;
        case 13:
          if (a2 = t.memoizedState, l4 === null || l4.memoizedState !== null && l4.memoizedState.dehydrated !== null) {
            if (n2 = Ju(t), a2 !== null && a2.dehydrated !== null) {
              if (l4 === null) {
                if (!n2) throw Error(E2(318));
                if (n2 = t.memoizedState, n2 = n2 !== null ? n2.dehydrated : null, !n2) throw Error(E2(317));
                n2[ml] = t;
              } else Uu(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
              K2(t), n2 = false;
            } else n2 = fc(), l4 !== null && l4.memoizedState !== null && (l4.memoizedState.hydrationErrors = n2), n2 = true;
            if (!n2) return t.flags & 256 ? (Bl(t), t) : (Bl(t), null);
          }
          return Bl(t), (t.flags & 128) !== 0 ? (t.lanes = u2, t) : (u2 = a2 !== null, l4 = l4 !== null && l4.memoizedState !== null, u2 && (a2 = t.child, n2 = null, a2.alternate !== null && a2.alternate.memoizedState !== null && a2.alternate.memoizedState.cachePool !== null && (n2 = a2.alternate.memoizedState.cachePool.pool), e3 = null, a2.memoizedState !== null && a2.memoizedState.cachePool !== null && (e3 = a2.memoizedState.cachePool.pool), e3 !== n2 && (a2.flags |= 2048)), u2 !== l4 && u2 && (t.child.flags |= 8192), fe2(t, t.updateQueue), K2(t), null);
        case 4:
          return sa(), l4 === null && A0(t.stateNode.containerInfo), t.flags |= 67108864, K2(t), null;
        case 10:
          return Ut2(t.type), K2(t), null;
        case 19:
          if (l0(t), a2 = t.memoizedState, a2 === null) return K2(t), null;
          if (n2 = (t.flags & 128) !== 0, e3 = a2.rendering, e3 === null) if (n2) Ka(a2, false);
          else {
            if (k2 !== 0 || l4 !== null && (l4.flags & 128) !== 0) for (l4 = t.child; l4 !== null; ) {
              if (e3 = Ke2(l4), e3 !== null) {
                for (t.flags |= 128, Ka(a2, false), l4 = e3.updateQueue, t.updateQueue = l4, fe2(t, l4), t.subtreeFlags = 0, l4 = u2, u2 = t.child; u2 !== null; ) Vy(u2, l4), u2 = u2.sibling;
                return bn(t, gl.current & 1 | 2), U && Nt(t, a2.treeForkCount), t.child;
              }
              l4 = l4.sibling;
            }
            a2.tail !== null && Ql() > tf && (t.flags |= 128, n2 = true, Ka(a2, false), t.lanes = 4194304);
          }
          else {
            if (!n2) if (l4 = Ke2(e3), l4 !== null) {
              if (t.flags |= 128, n2 = true, l4 = l4.updateQueue, t.updateQueue = l4, fe2(t, l4), Ka(a2, true), a2.tail === null && a2.tailMode !== "collapsed" && a2.tailMode !== "visible" && !e3.alternate && !U) return K2(t), null;
            } else 2 * Ql() - a2.renderingStartTime > tf && u2 !== 536870912 && (t.flags |= 128, n2 = true, Ka(a2, false), t.lanes = 4194304);
            a2.isBackwards ? (e3.sibling = t.child, t.child = e3) : (l4 = a2.last, l4 !== null ? l4.sibling = e3 : t.child = e3, a2.last = e3);
          }
          if (a2.tail !== null) {
            l4 = a2.tail;
            l: {
              for (u2 = l4; u2 !== null; ) {
                if (u2.alternate !== null) {
                  u2 = false;
                  break l;
                }
                u2 = u2.sibling;
              }
              u2 = true;
            }
            return a2.rendering = l4, a2.tail = l4.sibling, a2.renderingStartTime = Ql(), l4.sibling = null, e3 = gl.current, e3 = n2 ? e3 & 1 | 2 : e3 & 1, a2.tailMode === "visible" || a2.tailMode === "collapsed" || !u2 || U ? bn(t, e3) : (u2 = e3, w2(Tl, t), w2(gl, u2), zl === null && (zl = t)), U && Nt(t, a2.treeForkCount), l4;
          }
          return K2(t), null;
        case 22:
        case 23:
          return Bl(t), Pi(), a2 = t.memoizedState !== null, l4 !== null ? l4.memoizedState !== null !== a2 && (t.flags |= 8192) : a2 && (t.flags |= 8192), a2 ? (u2 & 536870912) !== 0 && (t.flags & 128) === 0 && (K2(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : K2(t), u2 = t.updateQueue, u2 !== null && fe2(t, u2.retryQueue), u2 = null, l4 !== null && l4.memoizedState !== null && l4.memoizedState.cachePool !== null && (u2 = l4.memoizedState.cachePool.pool), a2 = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a2 = t.memoizedState.cachePool.pool), a2 !== u2 && (t.flags |= 2048), l4 !== null && hl(Nu), null;
        case 24:
          return u2 = null, l4 !== null && (u2 = l4.memoizedState.cache), t.memoizedState.cache !== u2 && (t.flags |= 2048), Ut2(ul), K2(t), null;
        case 25:
          return null;
        case 30:
          return t.flags |= 33554432, K2(t), null;
      }
      throw Error(E2(156, t.tag));
    }
    function mg(l4, t) {
      switch (Wi(t), t.tag) {
        case 1:
          return l4 = t.flags, l4 & 65536 ? (t.flags = l4 & -65537 | 128, t) : null;
        case 3:
          return Ut2(ul), sa(), l4 = t.flags, (l4 & 65536) !== 0 && (l4 & 128) === 0 ? (t.flags = l4 & -65537 | 128, t) : null;
        case 26:
        case 27:
        case 5:
          return Be2(t), null;
        case 31:
          if (t.memoizedState !== null) {
            if (Bl(t), t.alternate === null) throw Error(E2(340));
            Uu();
          }
          return l4 = t.flags, l4 & 65536 ? (t.flags = l4 & -65537 | 128, t) : null;
        case 13:
          if (Bl(t), l4 = t.memoizedState, l4 !== null && l4.dehydrated !== null) {
            if (t.alternate === null) throw Error(E2(340));
            Uu();
          }
          return l4 = t.flags, l4 & 65536 ? (t.flags = l4 & -65537 | 128, t) : null;
        case 19:
          return l0(t), l4 = t.flags, l4 & 65536 ? (t.flags = l4 & -65537 | 128, l4 = t.memoizedState, l4 !== null && (l4.rendering = null, l4.tail = null), t.flags |= 4, t) : null;
        case 4:
          return sa(), null;
        case 10:
          return Ut2(t.type), null;
        case 22:
        case 23:
          return Bl(t), Pi(), l4 !== null && hl(Nu), l4 = t.flags, l4 & 65536 ? (t.flags = l4 & -65537 | 128, t) : null;
        case 24:
          return Ut2(ul), null;
        case 25:
          return null;
        default:
          return null;
      }
    }
    function Vo(l4, t) {
      switch (Wi(t), t.tag) {
        case 3:
          Ut2(ul), sa();
          break;
        case 26:
        case 27:
        case 5:
          Be2(t);
          break;
        case 4:
          sa();
          break;
        case 31:
          t.memoizedState !== null && Bl(t);
          break;
        case 13:
          Bl(t);
          break;
        case 19:
          l0(t);
          break;
        case 10:
          Ut2(t.type);
          break;
        case 22:
        case 23:
          Bl(t), Pi(), l4 !== null && hl(Nu);
          break;
        case 24:
          Ut2(ul);
      }
    }
    function Qn(l4, t) {
      try {
        var u2 = t.updateQueue, a2 = u2 !== null ? u2.lastEffect : null;
        if (a2 !== null) {
          var n2 = a2.next;
          u2 = n2;
          do {
            if ((u2.tag & l4) === l4) {
              a2 = void 0;
              var e3 = u2.create, f = u2.inst;
              a2 = e3(), f.destroy = a2;
            }
            u2 = u2.next;
          } while (u2 !== n2);
        }
      } catch (c) {
        V2(t, t.return, c);
      }
    }
    function mu(l4, t, u2) {
      try {
        var a2 = t.updateQueue, n2 = a2 !== null ? a2.lastEffect : null;
        if (n2 !== null) {
          var e3 = n2.next;
          a2 = e3;
          do {
            if ((a2.tag & l4) === l4) {
              var f = a2.inst, c = f.destroy;
              if (c !== void 0) {
                f.destroy = void 0, n2 = t;
                var i3 = u2, y2 = c;
                try {
                  y2();
                } catch (g2) {
                  V2(n2, i3, g2);
                }
              }
            }
            a2 = a2.next;
          } while (a2 !== e3);
        }
      } catch (g2) {
        V2(t, t.return, g2);
      }
    }
    function Zo(l4) {
      var t = l4.updateQueue;
      if (t !== null) {
        var u2 = l4.stateNode;
        try {
          $y(t, u2);
        } catch (a2) {
          V2(l4, l4.return, a2);
        }
      }
    }
    function xo(l4, t, u2) {
      u2.props = qu(l4.type, l4.memoizedProps), u2.state = l4.memoizedState;
      try {
        u2.componentWillUnmount();
      } catch (a2) {
        V2(l4, t, a2);
      }
    }
    function ot2(l4, t) {
      try {
        var u2 = l4.ref;
        if (u2 !== null) {
          switch (l4.tag) {
            case 26:
            case 27:
            case 5:
              var a2 = l4.stateNode;
              break;
            case 30:
              var n2 = l4.stateNode, e3 = Ct2(l4.memoizedProps, n2);
              (n2.ref === null || n2.ref.name !== e3) && (n2.ref = Rm(e3)), a2 = n2.ref;
              break;
            case 7:
              if (l4.stateNode === null) {
                var f = new Ll(l4);
                Hl(l4.child, false, lS, f, void 0, void 0), l4.stateNode = f;
              }
              a2 = l4.stateNode;
              break;
            default:
              a2 = l4.stateNode;
          }
          typeof u2 == "function" ? l4.refCleanup = u2(a2) : u2.current = a2;
        }
      } catch (c) {
        V2(l4, t, c);
      }
    }
    function ol(l4, t) {
      var u2 = l4.ref, a2 = l4.refCleanup;
      if (u2 !== null) if (typeof a2 == "function") try {
        a2();
      } catch (n2) {
        V2(l4, t, n2);
      } finally {
        l4.refCleanup = null, l4 = l4.alternate, l4 != null && (l4.refCleanup = null);
      }
      else if (typeof u2 == "function") try {
        u2(null);
      } catch (n2) {
        V2(l4, t, n2);
      }
      else u2.current = null;
    }
    function $e2(l4, t) {
      if ((l4.tag === 5 || l4.tag === 27 || l4.tag === 6) && l4.alternate === null && t !== null) for (var u2 = 0; u2 < t.length; u2++) Gm(l4.stateNode, t[u2]);
    }
    function hv(l4) {
      for (var t = l4.return; t !== null && (T0(t) && Gm(l4.stateNode, t.stateNode), !S0(t)); ) t = t.return;
    }
    function yn(l4) {
      for (var t = l4.return; t !== null && (T0(t) && tS(l4.stateNode, t.stateNode), !S0(t)); ) t = t.return;
    }
    function S0(l4) {
      return l4.tag === 5 || l4.tag === 3 || l4.tag === 27;
    }
    function T0(l4) {
      return l4 && l4.tag === 7 && l4.stateNode !== null;
    }
    function fi(l4) {
      var t = l4.type, u2 = l4.memoizedProps, a2 = l4.stateNode;
      try {
        l: switch (t) {
          case "button":
          case "input":
          case "select":
          case "textarea":
            u2.autoFocus && a2.focus();
            break l;
          case "img":
            u2.src ? a2.src = u2.src : u2.srcSet && (a2.srcset = u2.srcSet);
        }
      } catch (n2) {
        V2(l4, l4.return, n2);
      }
    }
    function mc(l4, t, u2) {
      try {
        var a2 = l4.stateNode;
        Gg(a2, l4.type, u2, t), a2[Rl] = t;
      } catch (n2) {
        V2(l4, l4.return, n2);
      }
    }
    function Lo(l4) {
      return l4.tag === 5 || l4.tag === 3 || l4.tag === 26 || l4.tag === 27 && gu(l4.type) || l4.tag === 4;
    }
    function dc(l4) {
      l: for (; ; ) {
        for (; l4.sibling === null; ) {
          if (l4.return === null || Lo(l4.return)) return null;
          l4 = l4.return;
        }
        for (l4.sibling.return = l4.return, l4 = l4.sibling; l4.tag !== 5 && l4.tag !== 6 && l4.tag !== 18; ) {
          if (l4.tag === 27 && gu(l4.type) || l4.flags & 2 || l4.child === null || l4.tag === 4) continue l;
          l4.child.return = l4, l4 = l4.child;
        }
        if (!(l4.flags & 2)) return l4.stateNode;
      }
    }
    function ci(l4, t, u2, a2) {
      var n2 = l4.tag;
      if (n2 === 5 || n2 === 6) n2 = l4.stateNode, t ? (u2.nodeType === 9 ? u2.body : u2.nodeName === "HTML" ? u2.ownerDocument.body : u2).insertBefore(n2, t) : (t = u2.nodeType === 9 ? u2.body : u2.nodeName === "HTML" ? u2.ownerDocument.body : u2, t.appendChild(n2), u2 = u2._reactRootContainer, u2 != null || t.onclick !== null || (t.onclick = ht2)), $e2(l4, a2), q = true;
      else if (n2 !== 4 && (n2 === 27 && ($e2(l4, a2), a2 = null, gu(l4.type) && (u2 = l4.stateNode, t = null)), l4 = l4.child, l4 !== null)) for (ci(l4, t, u2, a2), l4 = l4.sibling; l4 !== null; ) ci(l4, t, u2, a2), l4 = l4.sibling;
    }
    function Ie(l4, t, u2, a2) {
      var n2 = l4.tag;
      if (n2 === 5 || n2 === 6) n2 = l4.stateNode, t ? u2.insertBefore(n2, t) : u2.appendChild(n2), $e2(l4, a2), q = true;
      else if (n2 !== 4 && (n2 === 27 && ($e2(l4, a2), a2 = null, gu(l4.type) && (u2 = l4.stateNode)), l4 = l4.child, l4 !== null)) for (Ie(l4, t, u2, a2), l4 = l4.sibling; l4 !== null; ) Ie(l4, t, u2, a2), l4 = l4.sibling;
    }
    function po(l4) {
      var t = l4.stateNode, u2 = l4.memoizedProps;
      try {
        for (var a2 = l4.type, n2 = t.attributes; n2.length; ) t.removeAttributeNode(n2[0]);
        Sl(t, a2, u2), t[ml] = l4, t[Rl] = u2;
      } catch (e3) {
        V2(l4, l4.return, e3);
      }
    }
    var ke2 = false, Gl = null;
    function gv(l4) {
      (l4.tag === 30 || (l4.subtreeFlags & 33554432) !== 0) && (ke2 = true);
    }
    var mt2 = null;
    function Sv() {
      var l4 = mt2;
      return mt2 = null, l4;
    }
    var Ul = 0;
    function Ba(l4, t, u2, a2, n2) {
      return Ul = 0, Ko(l4.child, t, u2, a2, n2);
    }
    function Ko(l4, t, u2, a2, n2) {
      for (var e3 = false; l4 !== null; ) {
        if (l4.tag === 5) {
          var f = l4.stateNode;
          if (a2 !== null) {
            var c = Mi(f);
            a2.push(c), c.view && (e3 = true);
          } else e3 || Mi(f).view && (e3 = true);
          ke2 = true, rm(f, Ul === 0 ? t : t + "_" + Ul, u2), Ul++;
        } else (l4.tag !== 22 || l4.memoizedState === null) && (l4.tag === 30 && n2 || Ko(l4.child, t, u2, a2, n2) && (e3 = true));
        l4 = l4.sibling;
      }
      return e3;
    }
    function st2(l4, t) {
      for (; l4 !== null; ) l4.tag === 5 ? Cm(l4.stateNode, l4.memoizedProps) : (l4.tag !== 22 || l4.memoizedState === null) && (l4.tag === 30 && t || st2(l4.child, t)), l4 = l4.sibling;
    }
    function Ae(l4) {
      if ((l4.subtreeFlags & 18874368) !== 0) for (l4 = l4.child; l4 !== null; ) {
        if ((l4.tag !== 22 || l4.memoizedState === null) && (Ae(l4), l4.tag === 30 && (l4.flags & 18874368) !== 0 && l4.stateNode.paired)) {
          var t = l4.memoizedProps;
          if (t.name == null || t.name === "auto") throw Error(E2(544));
          var u2 = t.name;
          t = Gt(t.default, t.share), t !== "none" && (Ba(l4, u2, t, null, false) || st2(l4.child, false));
        }
        l4 = l4.sibling;
      }
    }
    function ii(l4, t) {
      if (l4.tag === 30) {
        var u2 = l4.stateNode, a2 = l4.memoizedProps, n2 = Ct2(a2, u2), e3 = Gt(a2.default, u2.paired ? a2.share : a2.enter);
        e3 !== "none" ? Ba(l4, n2, e3, null, false) ? (Ae(l4), u2.paired || t || Aa(l4, a2.onEnter)) : st2(l4.child, false) : Ae(l4);
      } else if ((l4.subtreeFlags & 33554432) !== 0) for (l4 = l4.child; l4 !== null; ) ii(l4, t), l4 = l4.sibling;
      else Ae(l4);
    }
    function vi(l4) {
      if (Gl !== null && Gl.size !== 0) {
        var t = Gl;
        if ((l4.subtreeFlags & 18874368) !== 0) for (l4 = l4.child; l4 !== null; ) {
          if (l4.tag !== 22 || l4.memoizedState === null) {
            if (l4.tag === 30 && (l4.flags & 18874368) !== 0) {
              var u2 = l4.memoizedProps, a2 = u2.name;
              if (a2 != null && a2 !== "auto") {
                var n2 = t.get(a2);
                if (n2 !== void 0) {
                  var e3 = Gt(u2.default, u2.share);
                  if (e3 !== "none" && (Ba(l4, a2, e3, null, false) ? (e3 = l4.stateNode, n2.paired = e3, e3.paired = n2, Aa(l4, u2.onShare)) : st2(l4.child, false)), t.delete(a2), t.size === 0) break;
                }
              }
            }
            vi(l4);
          }
          l4 = l4.sibling;
        }
      }
    }
    function yi(l4) {
      if (l4.tag === 30) {
        var t = l4.memoizedProps, u2 = Ct2(t, l4.stateNode), a2 = Gl !== null ? Gl.get(u2) : void 0, n2 = Gt(t.default, a2 !== void 0 ? t.share : t.exit);
        n2 !== "none" && (Ba(l4, u2, n2, null, false) ? a2 !== void 0 ? (n2 = l4.stateNode, a2.paired = n2, n2.paired = a2, Gl.delete(u2), Aa(l4, t.onShare)) : Aa(l4, t.onExit) : st2(l4.child, false)), Gl !== null && vi(l4);
      } else if ((l4.subtreeFlags & 33554432) !== 0) for (l4 = l4.child; l4 !== null; ) yi(l4), l4 = l4.sibling;
      else Gl !== null && vi(l4);
    }
    function Jo(l4) {
      for (l4 = l4.child; l4 !== null; ) {
        if (l4.tag === 30) {
          var t = l4.memoizedProps, u2 = Ct2(t, l4.stateNode);
          t = Gt(t.default, t.update), l4.flags &= -5, t !== "none" && Ba(l4, u2, t, l4.memoizedState = [], false);
        } else (l4.subtreeFlags & 33554432) !== 0 && Jo(l4);
        l4 = l4.sibling;
      }
    }
    function oi(l4) {
      if ((l4.subtreeFlags & 18874368) !== 0) for (l4 = l4.child; l4 !== null; ) {
        if (l4.tag !== 22 || l4.memoizedState === null) {
          if (l4.tag === 30 && (l4.flags & 18874368) !== 0) {
            var t = l4.stateNode;
            t.paired !== null && (t.paired = null, st2(l4.child, false));
          }
          oi(l4);
        }
        l4 = l4.sibling;
      }
    }
    function Ne(l4) {
      if (l4.tag === 30) l4.stateNode.paired = null, st2(l4.child, false), oi(l4);
      else if ((l4.subtreeFlags & 33554432) !== 0) for (l4 = l4.child; l4 !== null; ) Ne(l4), l4 = l4.sibling;
      else oi(l4);
    }
    function wo(l4) {
      for (l4 = l4.child; l4 !== null; ) l4.tag === 30 ? st2(l4.child, false) : (l4.subtreeFlags & 33554432) !== 0 && wo(l4), l4 = l4.sibling;
    }
    function E0(l4, t, u2, a2, n2, e3, f) {
      for (var c = false; t !== null; ) {
        if (t.tag === 5) {
          var i3 = t.stateNode;
          if (e3 !== null && Ul < e3.length) {
            var y2 = e3[Ul], g2 = Mi(i3);
            (y2.view || g2.view) && (c = true);
            var T2;
            if (T2 = (l4.flags & 4) === 0) if (g2.clip) T2 = true;
            else {
              T2 = y2.rect;
              var o5 = g2.rect;
              T2 = T2.y !== o5.y || T2.x !== o5.x || T2.height !== o5.height || T2.width !== o5.width;
            }
            T2 && (l4.flags |= 4), g2.abs ? g2 = !y2.abs : (y2 = y2.rect, g2 = g2.rect, g2 = y2.height !== g2.height || y2.width !== g2.width), g2 && (l4.flags |= 32);
          } else l4.flags |= 32;
          (l4.flags & 4) !== 0 && rm(i3, Ul === 0 ? u2 : u2 + "_" + Ul, n2), c && (l4.flags & 4) !== 0 || (mt2 === null && (mt2 = []), mt2.push(i3, Ul === 0 ? a2 : a2 + "_" + Ul, t.memoizedProps)), Ul++;
        } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && f ? l4.flags |= t.flags & 32 : E0(l4, t.child, u2, a2, n2, e3, f) && (c = true));
        t = t.sibling;
      }
      return c;
    }
    function Wo(l4, t) {
      for (l4 = l4.child; l4 !== null; ) {
        if (l4.tag === 30) {
          var u2 = l4.memoizedProps, a2 = l4.stateNode, n2 = Ct2(u2, a2), e3 = Gt(u2.default, u2.update);
          if (t) {
            a2 = a2.clones;
            var f = a2 === null ? null : a2.map(xg);
          } else f = l4.memoizedState, l4.memoizedState = null;
          a2 = l4;
          var c = l4.child;
          Ul = 0, n2 = E0(a2, c, n2, n2, e3, f, false), (l4.flags & 4) !== 0 && n2 && (t || Aa(l4, u2.onUpdate));
        } else (l4.subtreeFlags & 33554432) !== 0 && Wo(l4, t);
        l4 = l4.sibling;
      }
    }
    var cl = false, X2 = false, it2 = false, hc = false, Tv = typeof WeakSet == "function" ? WeakSet : Set, il = null, vt = false, Pa = false, Pe = false, mi = false;
    function dg(l4, t, u2) {
      if (l4 = l4.containerInfo, Ai = Ca, l4 = Ry(l4), pi(l4)) {
        if ("selectionStart" in l4) var a2 = { start: l4.selectionStart, end: l4.selectionEnd };
        else l: {
          a2 = (a2 = l4.ownerDocument) && a2.defaultView || window;
          var n2 = a2.getSelection && a2.getSelection();
          if (n2 && n2.rangeCount !== 0) {
            a2 = n2.anchorNode;
            var e3 = n2.anchorOffset, f = n2.focusNode;
            n2 = n2.focusOffset;
            try {
              a2.nodeType, f.nodeType;
            } catch {
              a2 = null;
              break l;
            }
            var c = 0, i3 = -1, y2 = -1, g2 = 0, T2 = 0, o5 = l4, h2 = null;
            t: for (; ; ) {
              for (var s; o5 !== a2 || e3 !== 0 && o5.nodeType !== 3 || (i3 = c + e3), o5 !== f || n2 !== 0 && o5.nodeType !== 3 || (y2 = c + n2), o5.nodeType === 3 && (c += o5.nodeValue.length), (s = o5.firstChild) !== null; ) h2 = o5, o5 = s;
              for (; ; ) {
                if (o5 === l4) break t;
                if (h2 === a2 && ++g2 === e3 && (i3 = c), h2 === f && ++T2 === n2 && (y2 = c), (s = o5.nextSibling) !== null) break;
                o5 = h2, h2 = o5.parentNode;
              }
              o5 = s;
            }
            a2 = i3 === -1 || y2 === -1 ? null : { start: i3, end: y2 };
          } else a2 = null;
        }
        a2 = a2 || { start: 0, end: 0 };
      } else a2 = null;
      for (Ni = { focusedElem: l4, selectionRange: a2 }, Ca = false, u2 = (u2 & 335544064) === u2, il = t, t = u2 ? 9270 : 1024; il !== null; ) {
        if (l4 = il, u2 && (a2 = l4.deletions, a2 !== null)) for (e3 = 0; e3 < a2.length; e3++) u2 && yi(a2[e3]);
        if (l4.alternate === null && (l4.flags & 2) !== 0) u2 && gv(l4), ce2(u2);
        else {
          if (l4.tag === 22) {
            if (a2 = l4.alternate, l4.memoizedState !== null) {
              a2 !== null && a2.memoizedState === null && u2 && yi(a2), ce2(u2);
              continue;
            } else if (a2 !== null && a2.memoizedState !== null) {
              u2 && gv(l4), ce2(u2);
              continue;
            }
          }
          a2 = l4.child, (l4.subtreeFlags & t) !== 0 && a2 !== null ? (a2.return = l4, il = a2) : (u2 && Jo(l4), ce2(u2));
        }
      }
      Gl = null;
    }
    function ce2(l4) {
      for (; il !== null; ) {
        var t = il, u2 = l4, a2 = t.alternate, n2 = t.flags;
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            break;
          case 1:
            if ((n2 & 1024) !== 0 && a2 !== null) {
              u2 = void 0, n2 = a2.memoizedProps, a2 = a2.memoizedState;
              var e3 = t.stateNode;
              try {
                var f = qu(t.type, n2);
                u2 = e3.getSnapshotBeforeUpdate(f, a2), e3.__reactInternalSnapshotBeforeUpdate = u2;
              } catch (c) {
                V2(t, t.return, c);
              }
            }
            break;
          case 3:
            if ((n2 & 1024) !== 0) {
              if (a2 = t.stateNode.containerInfo, u2 = a2.nodeType, u2 === 9) Ui(a2);
              else if (u2 === 1) switch (a2.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Ui(a2);
                  break;
                default:
                  a2.textContent = "";
              }
            }
            break;
          case 5:
          case 26:
          case 27:
          case 6:
          case 4:
          case 17:
            break;
          case 30:
            u2 && a2 !== null && (u2 = Ct2(a2.memoizedProps, a2.stateNode), n2 = t.memoizedProps, n2 = Gt(n2.default, n2.update), n2 !== "none" && Ba(a2, u2, n2, a2.memoizedState = [], true));
            break;
          default:
            if ((n2 & 1024) !== 0) throw Error(E2(163));
        }
        if (a2 = t.sibling, a2 !== null) {
          a2.return = t.return, il = a2;
          break;
        }
        il = t.return;
      }
    }
    function Fo(l4, t, u2) {
      var a2 = u2.flags;
      switch (u2.tag) {
        case 0:
        case 11:
        case 15:
          yt2(l4, u2), a2 & 4 && Qn(5, u2);
          break;
        case 1:
          if (yt2(l4, u2), a2 & 4) if (l4 = u2.stateNode, t === null) try {
            l4.componentDidMount();
          } catch (f) {
            V2(u2, u2.return, f);
          }
          else {
            var n2 = qu(u2.type, t.memoizedProps);
            t = t.memoizedState;
            try {
              l4.componentDidUpdate(n2, t, l4.__reactInternalSnapshotBeforeUpdate);
            } catch (f) {
              V2(u2, u2.return, f);
            }
          }
          a2 & 64 && Zo(u2), a2 & 512 && ot2(u2, u2.return);
          break;
        case 3:
          if (yt2(l4, u2), a2 & 64 && (l4 = u2.updateQueue, l4 !== null)) {
            if (t = null, u2.child !== null) switch (u2.child.tag) {
              case 27:
              case 5:
                t = u2.child.stateNode;
                break;
              case 1:
                t = u2.child.stateNode;
            }
            try {
              $y(l4, t);
            } catch (f) {
              V2(u2, u2.return, f);
            }
          }
          break;
        case 27:
          t === null && a2 & 4 && po(u2);
        case 26:
        case 5:
          yt2(l4, u2), t === null && a2 & 4 && fi(u2), a2 & 512 && ot2(u2, u2.return);
          break;
        case 12:
          yt2(l4, u2);
          break;
        case 31:
          yt2(l4, u2), a2 & 4 && Po(l4, u2);
          break;
        case 13:
          yt2(l4, u2), a2 & 4 && lm(l4, u2), a2 & 64 && (l4 = u2.memoizedState, l4 !== null && (l4 = l4.dehydrated, l4 !== null && (u2 = Ng.bind(null, u2), nS(l4, u2))));
          break;
        case 22:
          if (a2 = u2.memoizedState !== null || cl, !a2) {
            var e3 = t !== null && t.memoizedState !== null || X2;
            t = cl, n2 = X2, cl = a2, (X2 = e3) && !n2 ? (a2 = 2, (u2.subtreeFlags & 8772) !== 0 && (a2 |= 1), tt2(l4, u2, a2)) : yt2(l4, u2), cl = t, X2 = n2;
          }
          break;
        case 30:
          yt2(l4, u2), a2 & 512 && ot2(u2, u2.return);
          break;
        case 7:
          a2 & 512 && ot2(u2, u2.return);
        default:
          yt2(l4, u2);
      }
    }
    function di(l4, t) {
      for (l4 = l4.child; l4 !== null; ) $o(l4, t), l4 = l4.sibling;
    }
    function $o(l4, t) {
      switch (l4.tag) {
        case 5:
        case 26:
          try {
            var u2 = l4.stateNode;
            if (t) {
              var a2 = u2.style;
              typeof a2.setProperty == "function" ? a2.setProperty("display", "none", "important") : a2.display = "none";
            } else {
              var n2 = l4.stateNode, e3 = l4.memoizedProps.style, f = e3 != null && e3.hasOwnProperty("display") ? e3.display : null;
              n2.style.display = f == null || typeof f == "boolean" ? "" : ("" + f).trim();
            }
          } catch (i3) {
            V2(l4, l4.return, i3);
          }
          hi(l4, t);
          break;
        case 6:
          try {
            l4.stateNode.nodeValue = t ? "" : l4.memoizedProps, q = true;
          } catch (i3) {
            V2(l4, l4.return, i3);
          }
          break;
        case 18:
          try {
            var c = l4.stateNode;
            t ? Yv(c, true) : Yv(l4.stateNode, false);
          } catch (i3) {
            V2(l4, l4.return, i3);
          }
          break;
        case 22:
        case 23:
          l4.memoizedState === null && di(l4, t);
          break;
        default:
          di(l4, t);
      }
    }
    function hi(l4, t) {
      if (l4.subtreeFlags & 67108864) for (l4 = l4.child; l4 !== null; ) {
        l: {
          var u2 = l4, a2 = t;
          switch (u2.tag) {
            case 4:
              $o(u2, a2);
              break l;
            case 22:
              u2.memoizedState === null && hi(u2, a2);
              break l;
            default:
              hi(u2, a2);
          }
        }
        l4 = l4.sibling;
      }
    }
    function Io(l4) {
      var t = l4.alternate;
      t !== null && (l4.alternate = null, Io(t)), l4.child = null, l4.deletions = null, l4.sibling = null, l4.tag === 5 && (t = l4.stateNode, t !== null && yf(t)), l4.stateNode = null, l4.return = null, l4.dependencies = null, l4.memoizedProps = null, l4.memoizedState = null, l4.pendingProps = null, l4.stateNode = null, l4.updateQueue = null;
    }
    var F2 = null, Dl = false;
    function lt2(l4, t, u2) {
      for (u2 = u2.child; u2 !== null; ) ko(l4, t, u2), u2 = u2.sibling;
    }
    function ko(l4, t, u2) {
      if (jl && typeof jl.onCommitFiberUnmount == "function") try {
        jl.onCommitFiberUnmount(Hn, u2);
      } catch {
      }
      switch (u2.tag) {
        case 26:
          X2 || ol(u2, t), lt2(l4, t, u2), u2.memoizedState ? u2.memoizedState.count-- : u2.stateNode && !X2 && (u2 = u2.stateNode, u2.parentNode.removeChild(u2));
          break;
        case 27:
          X2 || ol(u2, t), yn(u2);
          var a2 = F2, n2 = Dl;
          gu(u2.type) && (F2 = u2.stateNode, Dl = false), lt2(l4, t, u2), jm(u2.stateNode, u2.type, u2.memoizedProps), F2 = a2, Dl = n2;
          break;
        case 5:
          X2 || ol(u2, t), yn(u2);
        case 6:
          if (u2.tag === 6 && yn(u2), a2 = F2, n2 = Dl, F2 = null, lt2(l4, t, u2), F2 = a2, Dl = n2, F2 !== null) if (Dl) try {
            (F2.nodeType === 9 ? F2.body : F2.nodeName === "HTML" ? F2.ownerDocument.body : F2).removeChild(u2.stateNode), q = true;
          } catch (e3) {
            V2(u2, t, e3);
          }
          else try {
            F2.removeChild(u2.stateNode), q = true;
          } catch (e3) {
            V2(u2, t, e3);
          }
          break;
        case 18:
          F2 !== null && (Dl ? (l4 = F2, Rv(l4.nodeType === 9 ? l4.body : l4.nodeName === "HTML" ? l4.ownerDocument.body : l4, u2.stateNode), Ha(l4)) : Rv(F2, u2.stateNode));
          break;
        case 4:
          a2 = F2, n2 = Dl, F2 = u2.stateNode.containerInfo, Dl = true, lt2(l4, t, u2), F2 = a2, Dl = n2;
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          mu(2, u2, t), X2 || mu(4, u2, t), lt2(l4, t, u2);
          break;
        case 1:
          X2 || (ol(u2, t), a2 = u2.stateNode, typeof a2.componentWillUnmount == "function" && xo(u2, t, a2)), lt2(l4, t, u2);
          break;
        case 21:
          lt2(l4, t, u2);
          break;
        case 22:
          X2 = (a2 = X2) || u2.memoizedState !== null, lt2(l4, t, u2), X2 = a2;
          break;
        case 30:
          ol(u2, t), lt2(l4, t, u2);
          break;
        case 7:
          X2 || ol(u2, t), lt2(l4, t, u2);
          break;
        default:
          lt2(l4, t, u2);
      }
    }
    function Po(l4, t) {
      if (t.memoizedState === null && (l4 = t.alternate, l4 !== null && (l4 = l4.memoizedState, l4 !== null))) {
        l4 = l4.dehydrated;
        try {
          Ha(l4);
        } catch (u2) {
          V2(t, t.return, u2);
        }
      }
    }
    function lm(l4, t) {
      if (t.memoizedState === null && (l4 = t.alternate, l4 !== null && (l4 = l4.memoizedState, l4 !== null && (l4 = l4.dehydrated, l4 !== null)))) try {
        Ha(l4);
      } catch (u2) {
        V2(t, t.return, u2);
      }
    }
    function hg(l4) {
      switch (l4.tag) {
        case 31:
        case 13:
        case 19:
          var t = l4.stateNode;
          return t === null && (t = l4.stateNode = new Tv()), t;
        case 22:
          return l4 = l4.stateNode, t = l4._retryCache, t === null && (t = l4._retryCache = new Tv()), t;
        default:
          throw Error(E2(435, l4.tag));
      }
    }
    function ie(l4, t) {
      var u2 = hg(l4);
      t.forEach(function(a2) {
        if (!u2.has(a2)) {
          u2.add(a2);
          var n2 = Dg.bind(null, l4, a2);
          a2.then(n2, n2);
        }
      });
    }
    function Ol(l4, t, u2) {
      var a2 = t.deletions;
      if (a2 !== null) for (var n2 = 0; n2 < a2.length; n2++) {
        var e3 = a2[n2], f = l4, c = t, i3 = c;
        l: for (; i3 !== null; ) {
          switch (i3.tag) {
            case 27:
              if (gu(i3.type)) {
                F2 = i3.stateNode, Dl = false;
                break l;
              }
              break;
            case 5:
              F2 = i3.stateNode, Dl = false;
              break l;
            case 3:
            case 4:
              F2 = i3.stateNode.containerInfo, Dl = true;
              break l;
          }
          i3 = i3.return;
        }
        if (F2 === null) throw Error(E2(160));
        ko(f, c, e3), F2 = null, Dl = false, f = e3.alternate, f !== null && (f.return = null), e3.return = null;
      }
      if (t.subtreeFlags & 13886) for (t = t.child; t !== null; ) tm(t, l4, u2), t = t.sibling;
    }
    var ut2 = null;
    function tm(l4, t, u2) {
      var a2 = l4.alternate, n2 = l4.flags;
      switch (l4.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          if (n2 & 4 && (a2 = l4.updateQueue, a2 = a2 !== null ? a2.events : null, a2 !== null)) for (var e3 = 0; e3 < a2.length; e3++) {
            var f = a2[e3];
            f.ref.impl = f.nextImpl;
          }
          Ol(t, l4, u2), _l(l4), n2 & 4 && (mu(3, l4, l4.return), Qn(3, l4), mu(5, l4, l4.return));
          break;
        case 1:
          Ol(t, l4, u2), _l(l4), n2 & 512 && (X2 || a2 === null || ol(a2, a2.return)), n2 & 64 && cl && (l4 = l4.updateQueue, l4 !== null && (t = l4.callbacks, t !== null && (u2 = l4.shared.hiddenCallbacks, l4.shared.hiddenCallbacks = u2 === null ? t : u2.concat(t))));
          break;
        case 26:
          if (e3 = ut2, Ol(t, l4, u2), _l(l4), n2 & 512 && (X2 || a2 === null || ol(a2, a2.return)), n2 & 4) if (n2 = a2 !== null ? a2.memoizedState : null, u2 = l4.memoizedState, a2 === null) if (u2 === null) if (l4.stateNode === null) if (cl) l4.stateNode = Um(l4.type, l4.memoizedProps, t.containerInfo, l4);
          else {
            l: {
              t = l4.type, u2 = l4.memoizedProps, n2 = e3.ownerDocument || e3;
              t: switch (t) {
                case "title":
                  a2 = n2.getElementsByTagName("title")[0], (!a2 || a2[qn] || a2[ml] || a2.namespaceURI === "http://www.w3.org/2000/svg" || a2.hasAttribute("itemprop")) && (a2 = n2.createElement(t), n2.head.insertBefore(a2, n2.querySelector("head > title"))), Sl(a2, t, u2), a2[ml] = l4, vl(a2), t = a2;
                  break l;
                case "link":
                  if (e3 = Zv("link", "href", n2).get(t + (u2.href || ""))) {
                    for (f = 0; f < e3.length; f++) if (a2 = e3[f], a2.getAttribute("href") === (u2.href == null || u2.href === "" ? null : u2.href) && a2.getAttribute("rel") === (u2.rel == null ? null : u2.rel) && a2.getAttribute("title") === (u2.title == null ? null : u2.title) && a2.getAttribute("crossorigin") === (u2.crossOrigin == null ? null : u2.crossOrigin)) {
                      e3.splice(f, 1);
                      break t;
                    }
                  }
                  a2 = n2.createElement(t), Sl(a2, t, u2), n2.head.appendChild(a2);
                  break;
                case "meta":
                  if (e3 = Zv("meta", "content", n2).get(t + (u2.content || ""))) {
                    for (f = 0; f < e3.length; f++) if (a2 = e3[f], a2.getAttribute("content") === (u2.content == null ? null : "" + u2.content) && a2.getAttribute("name") === (u2.name == null ? null : u2.name) && a2.getAttribute("property") === (u2.property == null ? null : u2.property) && a2.getAttribute("http-equiv") === (u2.httpEquiv == null ? null : u2.httpEquiv) && a2.getAttribute("charset") === (u2.charSet == null ? null : u2.charSet)) {
                      e3.splice(f, 1);
                      break t;
                    }
                  }
                  a2 = n2.createElement(t), Sl(a2, t, u2), n2.head.appendChild(a2);
                  break;
                default:
                  throw Error(E2(468, t));
              }
              a2[ml] = l4, vl(a2), t = a2;
            }
            l4.stateNode = t;
          }
          else cl || Hi(e3, l4.type, l4.stateNode);
          else l4.stateNode = Vv(e3, u2, l4.memoizedProps);
          else n2 !== u2 ? (n2 === null ? (t = a2.stateNode, t === null || X2 || t.parentNode.removeChild(t)) : n2.count--, u2 === null ? cl || Hi(e3, l4.type, l4.stateNode) : Vv(e3, u2, l4.memoizedProps)) : u2 === null && l4.stateNode !== null && mc(l4, l4.memoizedProps, a2.memoizedProps);
          break;
        case 27:
          Ol(t, l4, u2), _l(l4), n2 & 512 && (X2 || a2 === null || ol(a2, a2.return)), a2 !== null && n2 & 4 && mc(l4, l4.memoizedProps, a2.memoizedProps);
          break;
        case 5:
          if (e3 = it2, it2 = false, Ol(t, l4, u2), it2 = e3, _l(l4), n2 & 512 && (X2 || a2 === null || ol(a2, a2.return)), l4.flags & 32) {
            t = l4.stateNode;
            try {
              ba(t, ""), q = true;
            } catch (g2) {
              V2(l4, l4.return, g2);
            }
          }
          n2 & 4 && l4.stateNode != null && (t = l4.memoizedProps, mc(l4, t, a2 !== null ? a2.memoizedProps : t)), n2 & 1024 && (hc = true);
          break;
        case 6:
          if (Ol(t, l4, u2), _l(l4), n2 & 4) {
            if (l4.stateNode === null) throw Error(E2(162));
            t = l4.memoizedProps, u2 = l4.stateNode;
            try {
              u2.nodeValue = t, q = true;
            } catch (g2) {
              V2(l4, l4.return, g2);
            }
          }
          break;
        case 3:
          if (q = false, re = null, e3 = ut2, ut2 = Dn(t.containerInfo), Ol(t, l4, u2), ut2 = e3, _l(l4), n2 & 4 && a2 !== null && a2.memoizedState.isDehydrated) try {
            Ha(t.containerInfo);
          } catch (g2) {
            V2(l4, l4.return, g2);
          }
          hc && (hc = false, um(l4)), q = false;
          break;
        case 4:
          n2 = it2, it2 = cl, a2 = _1(), e3 = ut2, ut2 = Dn(l4.stateNode.containerInfo), Ol(t, l4, u2), _l(l4), ut2 = e3, q && Pa && (Pe = true), q = a2, it2 = n2;
          break;
        case 12:
          Ol(t, l4, u2), _l(l4);
          break;
        case 31:
          Ol(t, l4, u2), _l(l4), n2 & 4 && (t = l4.updateQueue, t !== null && (l4.updateQueue = null, ie(l4, t)));
          break;
        case 13:
          Ol(t, l4, u2), _l(l4), l4.child.flags & 8192 && l4.memoizedState !== null != (a2 !== null && a2.memoizedState !== null) && (_f = Ql()), n2 & 4 && (t = l4.updateQueue, t !== null && (l4.updateQueue = null, ie(l4, t)));
          break;
        case 22:
          e3 = l4.memoizedState !== null, f = a2 !== null && a2.memoizedState !== null;
          var c = cl, i3 = X2, y2 = it2;
          cl = c || e3, it2 = y2 || e3, X2 = i3 || f, Ol(t, l4, u2), X2 = i3, it2 = y2, cl = c, _l(l4), n2 & 8192 && (t = l4.stateNode, t._visibility = e3 ? t._visibility & -2 : t._visibility | 1, !e3 || a2 === null || f || cl || X2 || (t = f || X2, u2 = cl, a2 = X2, cl = e3 || cl, X2 = t, Lt2(l4, 2), cl = u2, X2 = a2), !e3 && it2 || di(l4, e3)), n2 & 4 && (t = l4.updateQueue, t !== null && (u2 = t.retryQueue, u2 !== null && (t.retryQueue = null, ie(l4, u2))));
          break;
        case 19:
          Ol(t, l4, u2), _l(l4), n2 & 4 && (t = l4.updateQueue, t !== null && (l4.updateQueue = null, ie(l4, t)));
          break;
        case 30:
          n2 & 512 && (X2 || a2 === null || ol(a2, a2.return)), n2 = _1(), e3 = Pa, f = (u2 & 335544064) === u2, c = l4.memoizedProps, Pa = f && Gt(c.default, c.update) !== "none", Ol(t, l4, u2), _l(l4), f && a2 !== null && q && (l4.flags |= 4), Pa = e3, q = n2;
          break;
        case 21:
          break;
        case 7:
          n2 & 512 && (X2 || a2 === null || ol(a2, a2.return)), a2 && a2.stateNode !== null && (a2.stateNode._fragmentFiber = l4);
        default:
          Ol(t, l4, u2), _l(l4);
      }
    }
    function _l(l4) {
      var t = l4.flags;
      if (t & 2) {
        try {
          for (var u2, a2 = l4.return; a2 !== null; ) {
            if (Lo(a2)) {
              u2 = a2;
              break;
            }
            a2 = a2.return;
          }
          a2 = null;
          for (var n2 = l4.return; n2 !== null; ) {
            if (T0(n2)) {
              var e3 = n2.stateNode;
              a2 === null ? a2 = [e3] : a2.push(e3);
            }
            if (S0(n2)) break;
            n2 = n2.return;
          }
          var f = a2;
          if (u2 == null) throw Error(E2(160));
          switch (u2.tag) {
            case 27:
              var c = u2.stateNode, i3 = dc(l4);
              Ie(l4, i3, c, f);
              break;
            case 5:
              var y2 = u2.stateNode;
              u2.flags & 32 && (ba(y2, ""), u2.flags &= -33);
              var g2 = dc(l4);
              Ie(l4, g2, y2, f);
              break;
            case 3:
            case 4:
              var T2 = u2.stateNode.containerInfo, o5 = dc(l4);
              ci(l4, o5, T2, f);
              break;
            default:
              throw Error(E2(161));
          }
        } catch (h2) {
          V2(l4, l4.return, h2);
        }
        l4.flags &= -3;
      }
      t & 4096 && (l4.flags &= -4097);
    }
    function um(l4) {
      if (l4.subtreeFlags & 1024) for (l4 = l4.child; l4 !== null; ) {
        var t = l4;
        um(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Ca = true, t.reset(), Ca = false), l4 = l4.sibling;
      }
    }
    function wu(l4, t) {
      if (t.subtreeFlags & 9270) for (t = t.child; t !== null; ) am(t, l4), t = t.sibling;
      else Wo(t, false);
    }
    function am(l4, t) {
      var u2 = l4.alternate;
      if (u2 === null) ii(l4, false);
      else switch (l4.tag) {
        case 3:
          if (mi = vt = false, Sv(), wu(t, l4), !vt && !Pe) {
            if (l4 = mt2, l4 !== null) for (var a2 = 0; a2 < l4.length; a2 += 3) {
              u2 = l4[a2];
              var n2 = l4[a2 + 1];
              Cm(u2, l4[a2 + 2]), u2 = u2.ownerDocument.documentElement, u2 !== null && u2.animate({ opacity: [0, 0], pointerEvents: ["none", "none"] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition-group(" + n2 + ")" });
            }
            l4 = t.containerInfo, l4 = l4.nodeType === 9 ? l4.documentElement : l4.ownerDocument.documentElement, l4 !== null && l4.style.viewTransitionName === "" && (l4.style.viewTransitionName = "none", l4.animate({ opacity: [0, 0], pointerEvents: ["none", "none"] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition-group(root)" }), l4.animate({ width: [0, 0], height: [0, 0] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition" })), mi = true;
          }
          mt2 = null;
          break;
        case 5:
          wu(t, l4);
          break;
        case 4:
          a2 = vt, vt = false, wu(t, l4), vt && (Pe = true), vt = a2;
          break;
        case 22:
          l4.memoizedState === null && (u2.memoizedState !== null ? ii(l4, false) : wu(t, l4));
          break;
        case 30:
          a2 = vt, n2 = Sv(), vt = false, wu(t, l4), vt && (l4.flags |= 4);
          var e3 = l4.memoizedProps, f = l4.stateNode;
          t = Ct2(e3, f), f = Ct2(u2.memoizedProps, f);
          var c = Gt(e3.default, e3.update);
          c === "none" ? t = false : (e3 = u2.memoizedState, u2.memoizedState = null, u2 = l4.child, Ul = 0, t = E0(l4, u2, t, f, c, e3, true), Ul !== (e3 === null ? 0 : e3.length) && (l4.flags |= 32)), (l4.flags & 4) !== 0 && t ? (Aa(l4, l4.memoizedProps.onUpdate), mt2 = n2) : n2 !== null && (n2.push.apply(n2, mt2), mt2 = n2), vt = (l4.flags & 32) !== 0 ? true : a2;
          break;
        default:
          wu(t, l4);
      }
    }
    function yt2(l4, t) {
      if (t.subtreeFlags & 8772) for (t = t.child; t !== null; ) Fo(l4, t.alternate, t), t = t.sibling;
    }
    function Lt2(l4, t) {
      for (l4 = l4.child; l4 !== null; ) {
        var u2 = l4, a2 = t;
        switch (u2.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            mu(4, u2, u2.return), Lt2(u2, a2);
            break;
          case 1:
            ol(u2, u2.return);
            var n2 = u2.stateNode;
            typeof n2.componentWillUnmount == "function" && xo(u2, u2.return, n2), Lt2(u2, a2);
            break;
          case 27:
            (a2 & 2) !== 0 && jm(u2.stateNode, u2.type, u2.memoizedProps);
          case 5:
            ol(u2, u2.return), u2.tag !== 5 && u2.tag !== 27 || yn(u2), Lt2(u2, a2);
            break;
          case 6:
            yn(u2);
            break;
          case 26:
            ol(u2, u2.return), n2 = u2.stateNode, u2.memoizedState !== null || n2 === null || X2 || n2.parentNode.removeChild(n2), Lt2(u2, a2);
            break;
          case 22:
            u2.memoizedState === null && Lt2(u2, a2);
            break;
          case 30:
            ol(u2, u2.return), Lt2(u2, a2);
            break;
          case 7:
            ol(u2, u2.return);
          default:
            Lt2(u2, a2);
        }
        l4 = l4.sibling;
      }
    }
    function tt2(l4, t, u2) {
      for (u2 = (t.subtreeFlags & 8772) !== 0 ? u2 : u2 & -2, t = t.child; t !== null; ) {
        var a2 = t.alternate, n2 = l4, e3 = t, f = e3.flags, c = (u2 & 1) !== 0;
        switch (e3.tag) {
          case 0:
          case 11:
          case 15:
            tt2(n2, e3, u2), Qn(4, e3);
            break;
          case 1:
            if (tt2(n2, e3, u2), a2 = e3, n2 = a2.stateNode, typeof n2.componentDidMount == "function") try {
              n2.componentDidMount();
            } catch (g2) {
              V2(a2, a2.return, g2);
            }
            if (a2 = e3, n2 = a2.updateQueue, n2 !== null) {
              var i3 = a2.stateNode;
              try {
                var y2 = n2.shared.hiddenCallbacks;
                if (y2 !== null) for (n2.shared.hiddenCallbacks = null, n2 = 0; n2 < y2.length; n2++) Fy(y2[n2], i3);
              } catch (g2) {
                V2(a2, a2.return, g2);
              }
            }
            c && f & 64 && Zo(e3), ot2(e3, e3.return);
            break;
          case 27:
            (u2 & 2) !== 0 && po(e3);
          case 5:
            e3.tag !== 5 && e3.tag !== 27 || hv(e3), tt2(n2, e3, u2), c && a2 === null && f & 4 && fi(e3), ot2(e3, e3.return);
            break;
          case 6:
            hv(e3);
            break;
          case 26:
            i3 = e3.stateNode, e3.memoizedState !== null || i3 === null || cl || Hi(Dn(i3.ownerDocument), e3.type, i3), tt2(n2, e3, u2), c && a2 === null && f & 4 && fi(e3), ot2(e3, e3.return);
            break;
          case 12:
            tt2(n2, e3, u2);
            break;
          case 31:
            tt2(n2, e3, u2), c && f & 4 && Po(n2, e3);
            break;
          case 13:
            tt2(n2, e3, u2), c && f & 4 && lm(n2, e3);
            break;
          case 22:
            e3.memoizedState === null && tt2(n2, e3, u2), ot2(e3, e3.return);
            break;
          case 30:
            tt2(n2, e3, u2), ot2(e3, e3.return);
            break;
          case 7:
            ot2(e3, e3.return);
          default:
            tt2(n2, e3, u2);
        }
        t = t.sibling;
      }
    }
    function s0(l4, t) {
      var u2 = null;
      l4 !== null && l4.memoizedState !== null && l4.memoizedState.cachePool !== null && (u2 = l4.memoizedState.cachePool.pool), l4 = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l4 = t.memoizedState.cachePool.pool), l4 !== u2 && (l4 != null && l4.refCount++, u2 != null && Gn(u2));
    }
    function z0(l4, t) {
      l4 = null, t.alternate !== null && (l4 = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== l4 && (t.refCount++, l4 != null && Gn(l4));
    }
    function Kl(l4, t, u2, a2) {
      var n2 = (u2 & 335544064) === u2;
      if (t.subtreeFlags & (n2 ? 10262 : 10256)) for (t = t.child; t !== null; ) nm(l4, t, u2, a2), t = t.sibling;
      else n2 && wo(t);
    }
    function nm(l4, t, u2, a2) {
      var n2 = (u2 & 335544064) === u2;
      n2 && t.alternate === null && t.return !== null && t.return.alternate !== null && Ne(t);
      var e3 = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          Kl(l4, t, u2, a2), e3 & 2048 && Qn(9, t);
          break;
        case 1:
          Kl(l4, t, u2, a2);
          break;
        case 3:
          Kl(l4, t, u2, a2), n2 && mi && (l4 = l4.containerInfo, l4 = l4.nodeType === 9 ? l4.body : l4.nodeName === "HTML" ? l4.ownerDocument.body : l4, l4.style.viewTransitionName === "root" && (l4.style.viewTransitionName = ""), l4 = l4.ownerDocument.documentElement, l4 !== null && l4.style.viewTransitionName === "none" && (l4.style.viewTransitionName = "")), e3 & 2048 && (e3 = null, t.alternate !== null && (e3 = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e3 && (t.refCount++, e3 != null && Gn(e3)));
          break;
        case 12:
          if (e3 & 2048) {
            Kl(l4, t, u2, a2), e3 = t.stateNode;
            try {
              var f = t.memoizedProps, c = f.id, i3 = f.onPostCommit;
              typeof i3 == "function" && i3(c, t.alternate === null ? "mount" : "update", e3.passiveEffectDuration, -0);
            } catch (y2) {
              V2(t, t.return, y2);
            }
          } else Kl(l4, t, u2, a2);
          break;
        case 31:
          Kl(l4, t, u2, a2);
          break;
        case 13:
          Kl(l4, t, u2, a2);
          break;
        case 23:
          break;
        case 22:
          f = t.stateNode, c = t.alternate, t.memoizedState !== null ? (n2 && c !== null && c.memoizedState === null && Ne(c), f._visibility & 2 ? Kl(l4, t, u2, a2) : on(l4, t)) : (n2 && c !== null && c.memoizedState !== null && Ne(t), f._visibility & 2 ? Kl(l4, t, u2, a2) : (f._visibility |= 2, Fu(l4, t, u2, a2, (t.subtreeFlags & 10256) !== 0 || false))), e3 & 2048 && s0(c, t);
          break;
        case 24:
          Kl(l4, t, u2, a2), e3 & 2048 && z0(t.alternate, t);
          break;
        case 30:
          n2 && (e3 = t.alternate, e3 !== null && (st2(e3.child, true), st2(t.child, true))), Kl(l4, t, u2, a2);
          break;
        default:
          Kl(l4, t, u2, a2);
      }
    }
    function Fu(l4, t, u2, a2, n2) {
      for (n2 = n2 && ((t.subtreeFlags & 10256) !== 0 || false), t = t.child; t !== null; ) {
        var e3 = l4, f = t, c = u2, i3 = a2, y2 = f.flags;
        switch (f.tag) {
          case 0:
          case 11:
          case 15:
            Fu(e3, f, c, i3, n2), Qn(8, f);
            break;
          case 23:
            break;
          case 22:
            var g2 = f.stateNode;
            f.memoizedState !== null ? g2._visibility & 2 ? Fu(e3, f, c, i3, n2) : on(e3, f) : (g2._visibility |= 2, Fu(e3, f, c, i3, n2)), n2 && y2 & 2048 && s0(f.alternate, f);
            break;
          case 24:
            Fu(e3, f, c, i3, n2), n2 && y2 & 2048 && z0(f.alternate, f);
            break;
          default:
            Fu(e3, f, c, i3, n2);
        }
        t = t.sibling;
      }
    }
    function on(l4, t) {
      if (t.subtreeFlags & 10256) for (t = t.child; t !== null; ) {
        var u2 = l4, a2 = t, n2 = a2.flags;
        switch (a2.tag) {
          case 22:
            on(u2, a2), n2 & 2048 && s0(a2.alternate, a2);
            break;
          case 24:
            on(u2, a2), n2 & 2048 && z0(a2.alternate, a2);
            break;
          default:
            on(u2, a2);
        }
        t = t.sibling;
      }
    }
    var zu = 8192;
    function Tu(l4, t, u2) {
      if (l4.subtreeFlags & zu) for (l4 = l4.child; l4 !== null; ) em(l4, t, u2), l4 = l4.sibling;
    }
    function em(l4, t, u2) {
      switch (l4.tag) {
        case 26:
          Tu(l4, t, u2), l4.flags & zu && (l4.memoizedState !== null ? ES(u2, ut2, l4.memoizedState, l4.memoizedProps) : (l4 = l4.stateNode, (t & 335544128) === t && Lv(u2, l4)));
          break;
        case 5:
          Tu(l4, t, u2), l4.flags & zu && (l4 = l4.stateNode, (t & 335544128) === t && Lv(u2, l4));
          break;
        case 3:
        case 4:
          var a2 = ut2;
          ut2 = Dn(l4.stateNode.containerInfo), Tu(l4, t, u2), ut2 = a2;
          break;
        case 22:
          l4.memoizedState === null && (a2 = l4.alternate, a2 !== null && a2.memoizedState !== null ? (a2 = zu, zu = 16777216, Tu(l4, t, u2), zu = a2) : Tu(l4, t, u2));
          break;
        case 30:
          if ((l4.flags & zu) !== 0 && (a2 = l4.memoizedProps.name, a2 != null && a2 !== "auto")) {
            var n2 = l4.stateNode;
            n2.paired = null, Gl === null && (Gl = /* @__PURE__ */ new Map()), Gl.set(a2, n2);
          }
          Tu(l4, t, u2);
          break;
        default:
          Tu(l4, t, u2);
      }
    }
    function fm(l4) {
      var t = l4.alternate;
      if (t !== null && (l4 = t.child, l4 !== null)) {
        t.child = null;
        do
          t = l4.sibling, l4.sibling = null, l4 = t;
        while (l4 !== null);
      }
    }
    function Ja(l4) {
      var t = l4.deletions;
      if ((l4.flags & 16) !== 0) {
        if (t !== null) for (var u2 = 0; u2 < t.length; u2++) {
          var a2 = t[u2];
          il = a2, im(a2, l4);
        }
        fm(l4);
      }
      if (l4.subtreeFlags & 10256) for (l4 = l4.child; l4 !== null; ) cm(l4), l4 = l4.sibling;
    }
    function cm(l4) {
      switch (l4.tag) {
        case 0:
        case 11:
        case 15:
          Ja(l4), l4.flags & 2048 && mu(9, l4, l4.return);
          break;
        case 3:
          Ja(l4);
          break;
        case 12:
          Ja(l4);
          break;
        case 22:
          var t = l4.stateNode;
          l4.memoizedState !== null && t._visibility & 2 && (l4.return === null || l4.return.tag !== 13) ? (t._visibility &= -3, De2(l4)) : Ja(l4);
          break;
        default:
          Ja(l4);
      }
    }
    function De2(l4) {
      var t = l4.deletions;
      if ((l4.flags & 16) !== 0) {
        if (t !== null) for (var u2 = 0; u2 < t.length; u2++) {
          var a2 = t[u2];
          il = a2, im(a2, l4);
        }
        fm(l4);
      }
      for (l4 = l4.child; l4 !== null; ) {
        switch (t = l4, t.tag) {
          case 0:
          case 11:
          case 15:
            mu(8, t, t.return), De2(t);
            break;
          case 22:
            u2 = t.stateNode, u2._visibility & 2 && (u2._visibility &= -3, De2(t));
            break;
          default:
            De2(t);
        }
        l4 = l4.sibling;
      }
    }
    function im(l4, t) {
      for (; il !== null; ) {
        var u2 = il;
        switch (u2.tag) {
          case 0:
          case 11:
          case 15:
            mu(8, u2, t);
            break;
          case 23:
          case 22:
            if (u2.memoizedState !== null && u2.memoizedState.cachePool !== null) {
              var a2 = u2.memoizedState.cachePool.pool;
              a2 != null && a2.refCount++;
            }
            break;
          case 24:
            Gn(u2.memoizedState.cache);
        }
        if (a2 = u2.child, a2 !== null) a2.return = u2, il = a2;
        else l: for (u2 = l4; il !== null; ) {
          a2 = il;
          var n2 = a2.sibling, e3 = a2.return;
          if (Io(a2), a2 === u2) {
            il = null;
            break l;
          }
          if (n2 !== null) {
            n2.return = e3, il = n2;
            break l;
          }
          il = e3;
        }
      }
    }
    var gg = { getCacheForType: function(l4) {
      var t = dl(ul), u2 = t.data.get(l4);
      return u2 === void 0 && (u2 = l4(), t.data.set(l4, u2)), u2;
    }, cacheSignal: function() {
      return dl(ul).controller.signal;
    } }, Sg = typeof WeakMap == "function" ? WeakMap : Map, B2 = 0, x = null, C2 = null, R = 0, Q2 = 0, Yl = null, $t2 = false, Ga = false, b0 = false, qt2 = 0, k2 = 0, du = 0, Mu = 0, lf = 0, Xl = 0, _a = 0, mn = null, Ml = null, gi = false, _f = 0, vm = 0, tf = 1 / 0, uf = null, eu = null, $2 = 0, nt2 = null, Bu = null, Et2 = 0, Si = 0, Ti = null, ym = null, Sa = null, Ta = null, Ea = null, dn = 0, Me2 = null;
    function Zl() {
      return (B2 & 2) !== 0 && R !== 0 ? R & -R : A.T !== null ? _0() : dy();
    }
    function om() {
      if (Xl === 0) if ((R & 536870912) === 0 || U) {
        var l4 = Fn;
        Fn <<= 1, (Fn & 3932160) === 0 && (Fn = 262144), Xl = l4;
      } else Xl = 536870912;
      return l4 = Tl.current, l4 !== null && (l4.flags |= 32), Xl;
    }
    function Aa(l4, t) {
      if (t != null) {
        var u2 = l4.stateNode, a2 = u2.ref;
        a2 === null && (a2 = u2.ref = Rm(Ct2(l4.memoizedProps, u2))), Ta === null && (Ta = []), Ta.push(t.bind(null, a2));
      }
    }
    function Cl(l4, t, u2) {
      (l4 === x && (Q2 === 2 || Q2 === 9) || l4.cancelPendingCommit !== null) && (Na(l4, 0), It2(l4, R, Xl, false)), Yn(l4, u2), ((B2 & 2) === 0 || l4 !== x) && (l4 === x && ((B2 & 2) === 0 && (Mu |= u2), k2 === 4 && It2(l4, R, Xl, false)), bt(l4));
    }
    function mm(l4, t, u2) {
      if ((B2 & 6) !== 0) throw Error(E2(327));
      var a2 = !u2 && (t & 127) === 0 && (t & l4.expiredLanes) === 0 || Rn(l4, t), n2 = a2 ? sg(l4, t) : gc(l4, t, true), e3 = a2;
      do {
        if (n2 === 0) {
          Ga && !a2 && It2(l4, t, 0, false);
          break;
        } else {
          if (u2 = l4.current.alternate, e3 && !Tg(u2)) {
            n2 = gc(l4, t, false), e3 = false;
            continue;
          }
          if (n2 === 2) {
            if (e3 = t, l4.errorRecoveryDisabledLanes & e3) var f = 0;
            else f = l4.pendingLanes & -536870913, f = f !== 0 ? f : f & 536870912 ? 536870912 : 0;
            if (f !== 0) {
              t = f;
              l: {
                var c = l4;
                n2 = mn;
                var i3 = c.current.memoizedState.isDehydrated;
                if (i3 && (Na(c, f).flags |= 256), f = gc(c, f, false), f !== 2 && f !== 6) {
                  if (b0 && !i3) {
                    c.errorRecoveryDisabledLanes |= e3, Mu |= e3, n2 = 4;
                    break l;
                  }
                  e3 = Ml, Ml = n2, e3 !== null && (Ml === null ? Ml = e3 : Ml.push.apply(Ml, e3));
                }
                n2 = f;
              }
              if (e3 = false, n2 !== 2) continue;
            }
          }
          if (n2 === 1) {
            Na(l4, 0), It2(l4, t, 0, true);
            break;
          }
          l: {
            switch (a2 = l4, e3 = n2, e3) {
              case 0:
              case 1:
                throw Error(E2(345));
              case 4:
                if ((t & 4194048) !== t && (t & 62914560) !== t) break;
              case 6:
                It2(a2, t, Xl, !$t2);
                break l;
              case 2:
                Ml = null;
                break;
              case 3:
              case 5:
                break;
              default:
                throw Error(E2(329));
            }
            if ((t & 62914560) === t && (n2 = _f + 300 - Ql(), 10 < n2)) {
              if (It2(a2, t, Xl, !$t2), vf(a2, 0, true) !== 0) break l;
              Et2 = t, a2.timeoutHandle = N0(Ev.bind(null, a2, u2, Ml, uf, gi, t, Xl, Mu, _a, $t2, e3, "Throttled", -0, 0), n2);
              break l;
            }
            Ev(a2, u2, Ml, uf, gi, t, Xl, Mu, _a, $t2, e3, null, -0, 0);
          }
        }
        break;
      } while (true);
      bt(l4);
    }
    function Ev(l4, t, u2, a2, n2, e3, f, c, i3, y2, g2, T2, o5, h2) {
      l4.timeoutHandle = -1;
      var s = t.subtreeFlags, b3 = (e3 & 335544064) === e3;
      if (T2 = null, (b3 || s & 8192 || (s & 16785408) === 16785408) && (T2 = { stylesheets: null, count: 0, imgCount: 0, imgBytes: 0, suspenseyImages: [], waitingForImages: true, waitingForViewTransition: false, unsuspend: ht2 }, Gl = null, em(t, e3, T2), b3 && (s = T2, b3 = l4.containerInfo, b3 = (b3.nodeType === 9 ? b3 : b3.ownerDocument).__reactViewTransition, b3 != null && (s.count++, s.waitingForViewTransition = true, s = Mn.bind(s), b3.finished.then(s, s))), s = (e3 & 62914560) === e3 ? _f - Ql() : (e3 & 4194048) === e3 ? vm - Ql() : 0, s = sS(T2, s), s !== null)) {
        Et2 = e3, l4.cancelPendingCommit = s(zv.bind(null, l4, t, e3, u2, a2, n2, f, c, i3, y2, g2, T2, null, o5, h2)), It2(l4, e3, f, !y2);
        return;
      }
      zv(l4, t, e3, u2, a2, n2, f, c, i3, y2, g2, T2);
    }
    function Tg(l4) {
      for (var t = l4; ; ) {
        var u2 = t.tag;
        if ((u2 === 0 || u2 === 11 || u2 === 15) && t.flags & 16384 && (u2 = t.updateQueue, u2 !== null && (u2 = u2.stores, u2 !== null))) for (var a2 = 0; a2 < u2.length; a2++) {
          var n2 = u2[a2], e3 = n2.getSnapshot;
          n2 = n2.value;
          try {
            if (!xl(e3(), n2)) return false;
          } catch {
            return false;
          }
        }
        if (u2 = t.child, t.subtreeFlags & 16384 && u2 !== null) u2.return = t, t = u2;
        else {
          if (t === l4) break;
          for (; t.sibling === null; ) {
            if (t.return === null || t.return === l4) return true;
            t = t.return;
          }
          t.sibling.return = t.return, t = t.sibling;
        }
      }
      return true;
    }
    function It2(l4, t, u2, a2) {
      t = iy(l4, t), t &= ~lf, t &= ~Mu, l4.suspendedLanes |= t, l4.pingedLanes &= ~t, a2 && (l4.warmLanes |= t), a2 = l4.expirationTimes;
      for (var n2 = t; 0 < n2; ) {
        var e3 = 31 - Vl(n2), f = 1 << e3;
        a2[e3] = -1, n2 &= ~f;
      }
      u2 !== 0 && yy(l4, u2, t);
    }
    function Af() {
      return (B2 & 6) === 0 ? (jn(0, false), false) : true;
    }
    function O0() {
      if (C2 !== null) {
        if (Q2 === 0) var l4 = C2.return;
        else l4 = C2, Dt2 = Vu = null, e0(l4), da = null, zn = 0, l4 = C2;
        for (; l4 !== null; ) Vo(l4.alternate, l4), l4 = l4.return;
        C2 = null;
      }
    }
    function Na(l4, t) {
      var u2 = l4.timeoutHandle;
      return u2 !== -1 && (l4.timeoutHandle = -1, jg(u2)), u2 = l4.cancelPendingCommit, u2 !== null && (l4.cancelPendingCommit = null, u2()), Et2 = 0, O0(), x = l4, C2 = u2 = Mt2(l4.current, null), R = t, Q2 = 0, Yl = null, $t2 = false, Ga = Rn(l4, t), b0 = false, _a = Xl = lf = Mu = du = k2 = 0, Ml = mn = null, gi = false, qt2 = iy(l4, t), hf(), u2;
    }
    function dm(l4, t) {
      M = null, A.H = We2, t === qa || t === Tf ? (t = K1(), Q2 = 3) : t === Ii ? (t = K1(), Q2 = 4) : Q2 = t === d0 ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Yl = t, C2 === null && (k2 = 1, Fe2(l4, $l(t, l4.current)));
    }
    function hm() {
      var l4 = Tl.current;
      return l4 === null ? true : (R & 4194048) === R ? zl === null : (R & 62914560) === R || (R & 536870912) !== 0 ? l4 === zl : false;
    }
    function gm() {
      var l4 = A.H;
      return A.H = We2, l4 === null ? We2 : l4;
    }
    function Sm() {
      var l4 = A.A;
      return A.A = gg, l4;
    }
    function af() {
      k2 = 4, $t2 || (R & 4194048) !== R && Tl.current !== null || (Ga = true), (du & 134217727) === 0 && (Mu & 134217727) === 0 || x === null || It2(x, R, Xl, false);
    }
    function gc(l4, t, u2) {
      var a2 = B2;
      B2 |= 2;
      var n2 = gm(), e3 = Sm();
      (x !== l4 || R !== t) && (uf = null, Na(l4, t)), t = false;
      var f = k2;
      l: do
        try {
          if (Q2 !== 0 && C2 !== null) {
            var c = C2, i3 = Yl;
            switch (Q2) {
              case 8:
                O0(), f = 6;
                break l;
              case 3:
              case 2:
              case 9:
              case 6:
                Tl.current === null && (t = true);
                var y2 = Q2;
                if (Q2 = 0, Yl = null, ia(l4, c, i3, y2), u2 && Ga) {
                  f = 0;
                  break l;
                }
                break;
              default:
                y2 = Q2, Q2 = 0, Yl = null, ia(l4, c, i3, y2);
            }
          }
          Eg(), f = k2;
          break;
        } catch (g2) {
          dm(l4, g2);
        }
      while (true);
      return t && l4.shellSuspendCounter++, Dt2 = Vu = null, B2 = a2, A.H = n2, A.A = e3, C2 === null && (x = null, R = 0, hf()), f;
    }
    function Eg() {
      for (; C2 !== null; ) Tm(C2);
    }
    function sg(l4, t) {
      var u2 = B2;
      B2 |= 2;
      var a2 = gm(), n2 = Sm();
      x !== l4 || R !== t ? (uf = null, tf = Ql() + 500, Na(l4, t)) : Ga = Rn(l4, t);
      l: do
        try {
          if (Q2 !== 0 && C2 !== null) {
            t = C2;
            var e3 = Yl;
            t: switch (Q2) {
              case 1:
                Q2 = 0, Yl = null, ia(l4, t, e3, 1);
                break;
              case 2:
              case 9:
                if (p1(e3)) {
                  Q2 = 0, Yl = null, sv(t);
                  break;
                }
                t = function() {
                  Q2 !== 2 && Q2 !== 9 || x !== l4 || (Q2 = 7), bt(l4);
                }, e3.then(t, t);
                break l;
              case 3:
                Q2 = 7;
                break l;
              case 4:
                Q2 = 5;
                break l;
              case 7:
                p1(e3) ? (Q2 = 0, Yl = null, sv(t)) : (Q2 = 0, Yl = null, ia(l4, t, e3, 7));
                break;
              case 5:
                var f = null;
                switch (C2.tag) {
                  case 26:
                    f = C2.memoizedState;
                  case 5:
                  case 27:
                    var c = C2;
                    if (f ? xm(f) : c.stateNode.complete) {
                      Q2 = 0, Yl = null;
                      var i3 = c.sibling;
                      if (i3 !== null) C2 = i3;
                      else {
                        var y2 = c.return;
                        y2 !== null ? (C2 = y2, Nf(y2)) : C2 = null;
                      }
                      break t;
                    }
                }
                Q2 = 0, Yl = null, ia(l4, t, e3, 5);
                break;
              case 6:
                Q2 = 0, Yl = null, ia(l4, t, e3, 6);
                break;
              case 8:
                O0(), k2 = 6;
                break l;
              default:
                throw Error(E2(462));
            }
          }
          zg();
          break;
        } catch (g2) {
          dm(l4, g2);
        }
      while (true);
      return Dt2 = Vu = null, A.H = a2, A.A = n2, B2 = u2, C2 !== null ? 0 : (x = null, R = 0, hf(), k2);
    }
    function zg() {
      for (; C2 !== null && !Xd(); ) Tm(C2);
    }
    function Tm(l4) {
      var t = jo(l4.alternate, l4, qt2);
      l4.memoizedProps = l4.pendingProps, t === null ? Nf(l4) : C2 = t;
    }
    function sv(l4) {
      var t = l4, u2 = t.alternate;
      switch (t.tag) {
        case 15:
        case 0:
          t = cv(u2, t, t.pendingProps, t.type, void 0, R);
          break;
        case 11:
          t = cv(u2, t, t.pendingProps, t.type.render, t.ref, R);
          break;
        case 5:
          e0(t);
          var a2 = t;
          a2 === yl && (U ? (Ze2(a2), a2.tag === 5 && a2.stateNode != null && (J = a2.stateNode)) : (Ze2(a2), U = true));
        default:
          Vo(u2, t), t = C2 = Vy(t, qt2), t = jo(u2, t, qt2);
      }
      l4.memoizedProps = l4.pendingProps, t === null ? Nf(l4) : C2 = t;
    }
    function ia(l4, t, u2, a2) {
      Dt2 = Vu = null, e0(t), da = null, zn = 0;
      var n2 = t.return;
      try {
        if (cg(l4, n2, t, u2, R)) {
          k2 = 1, Fe2(l4, $l(u2, l4.current)), C2 = null;
          return;
        }
      } catch (e3) {
        if (n2 !== null) throw C2 = n2, e3;
        k2 = 1, Fe2(l4, $l(u2, l4.current)), C2 = null;
        return;
      }
      t.flags & 32768 ? (U || a2 === 1 ? l4 = true : Ga || (R & 536870912) !== 0 ? l4 = false : ($t2 = l4 = true, (a2 === 2 || a2 === 9 || a2 === 3 || a2 === 6) && (a2 = Tl.current, a2 !== null && a2.tag === 13 && (a2.flags |= 16384))), Em(t, l4)) : Nf(t);
    }
    function Nf(l4) {
      var t = l4;
      do {
        if ((t.flags & 32768) !== 0) {
          Em(t, $t2);
          return;
        }
        l4 = t.return;
        var u2 = og(t.alternate, t, qt2);
        if (u2 !== null) {
          C2 = u2;
          return;
        }
        if (t = t.sibling, t !== null) {
          C2 = t;
          return;
        }
        C2 = t = l4;
      } while (t !== null);
      k2 === 0 && (k2 = 5);
    }
    function Em(l4, t) {
      do {
        var u2 = mg(l4.alternate, l4);
        if (u2 !== null) {
          u2.flags &= 32767, C2 = u2;
          return;
        }
        if (u2 = l4.return, u2 !== null && (u2.flags |= 32768, u2.subtreeFlags = 0, u2.deletions = null), !t && (l4 = l4.sibling, l4 !== null)) {
          C2 = l4;
          return;
        }
        C2 = l4 = u2;
      } while (l4 !== null);
      k2 = 6, C2 = null;
    }
    function zv(l4, t, u2, a2, n2, e3, f, c, i3, y2, g2, T2) {
      l4.cancelPendingCommit = null;
      do
        Df();
      while ($2 !== 0);
      if ((B2 & 6) !== 0) throw Error(E2(327));
      if (t !== null) {
        if (t === l4.current) throw Error(E2(177));
        l4 === x && (C2 = x = null, R = 0), Bu = t, nt2 = l4, Et2 = u2, Ti = n2, ym = a2, bg(l4, t, u2, f, c, i3, T2);
      }
    }
    function bg(l4, t, u2, a2, n2, e3, f) {
      var c = t.lanes | t.childLanes;
      if (Si = c, c |= Ki, wd(l4, u2, c, a2, n2, e3), Ta = null, (u2 & 335544064) === u2 ? (Ea = Fh(l4), a2 = 10262) : (Ea = null, a2 = 10256), (t.subtreeFlags & a2) !== 0 || (t.flags & a2) !== 0 ? (l4.callbackNode = null, l4.callbackPriority = 0, Mg(Ge2, function() {
        return bi(), null;
      })) : (l4.callbackNode = null, l4.callbackPriority = 0), ke2 = false, a2 = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a2) {
        a2 = A.T, A.T = null, n2 = G2.p, G2.p = 2, e3 = B2, B2 |= 4;
        try {
          dg(l4, t, u2);
        } finally {
          B2 = e3, G2.p = n2, A.T = a2;
        }
      }
      $2 = 1, ke2 ? Sa = Kg(f, l4.containerInfo, Ea, Ei, si, _g, zi, bi, Og, null, null) : (Ei(), si(), zi());
    }
    function Og(l4) {
      if ($2 !== 0) {
        var t = nt2.onRecoverableError;
        t(l4, { componentStack: null });
      }
    }
    function _g() {
      $2 === 3 && ($2 = 0, am(Bu, nt2), $2 = 4);
    }
    function Ei() {
      if ($2 === 1) {
        $2 = 0;
        var l4 = nt2, t = Bu, u2 = Et2, a2 = (t.flags & 13878) !== 0;
        if ((t.subtreeFlags & 13878) !== 0 || a2) {
          a2 = A.T, A.T = null;
          var n2 = G2.p;
          G2.p = 2;
          var e3 = B2;
          B2 |= 4;
          try {
            Pa = Pe = false, tm(t, l4, u2), u2 = Ni;
            var f = Ry(l4.containerInfo), c = u2.focusedElem, i3 = u2.selectionRange;
            if (f !== c && c && c.ownerDocument && Hy(c.ownerDocument.documentElement, c)) {
              if (i3 !== null && pi(c)) {
                var y2 = i3.start, g2 = i3.end;
                if (g2 === void 0 && (g2 = y2), "selectionStart" in c) c.selectionStart = y2, c.selectionEnd = Math.min(g2, c.value.length);
                else {
                  var T2 = c.ownerDocument || document, o5 = T2 && T2.defaultView || window;
                  if (o5.getSelection) {
                    var h2 = o5.getSelection(), s = c.textContent.length, b3 = Math.min(i3.start, s), D2 = i3.end === void 0 ? b3 : Math.min(i3.end, s);
                    !h2.extend && b3 > D2 && (f = D2, D2 = b3, b3 = f);
                    var m2 = G1(c, b3), v = G1(c, D2);
                    if (m2 && v && (h2.rangeCount !== 1 || h2.anchorNode !== m2.node || h2.anchorOffset !== m2.offset || h2.focusNode !== v.node || h2.focusOffset !== v.offset)) {
                      var d2 = T2.createRange();
                      d2.setStart(m2.node, m2.offset), h2.removeAllRanges(), b3 > D2 ? (h2.addRange(d2), h2.extend(v.node, v.offset)) : (d2.setEnd(v.node, v.offset), h2.addRange(d2));
                    }
                  }
                }
              }
              for (T2 = [], h2 = c; h2 = h2.parentNode; ) h2.nodeType === 1 && T2.push({ element: h2, left: h2.scrollLeft, top: h2.scrollTop });
              for (typeof c.focus == "function" && c.focus(), c = 0; c < T2.length; c++) {
                var S2 = T2[c];
                S2.element.scrollLeft = S2.left, S2.element.scrollTop = S2.top;
              }
            }
            Ca = !!Ai, Ni = Ai = null;
          } finally {
            B2 = e3, G2.p = n2, A.T = a2;
          }
        }
        l4.current = t, $2 = 2;
      }
    }
    function si() {
      if ($2 === 2) {
        $2 = 0;
        var l4 = nt2, t = Bu, u2 = (t.flags & 8772) !== 0;
        if ((t.subtreeFlags & 8772) !== 0 || u2) {
          u2 = A.T, A.T = null;
          var a2 = G2.p;
          G2.p = 2;
          var n2 = B2;
          B2 |= 4;
          try {
            Fo(l4, t.alternate, t);
          } finally {
            B2 = n2, G2.p = a2, A.T = u2;
          }
        }
        $2 = 3;
      }
    }
    function zi() {
      if ($2 === 4 || $2 === 3) {
        $2 = 0;
        var l4 = Sa;
        Sa = null, Qd();
        var t = nt2, u2 = Bu, a2 = Et2, n2 = ym, e3 = (a2 & 335544064) === a2 ? 10262 : 10256;
        if ((u2.subtreeFlags & e3) !== 0 || (u2.flags & e3) !== 0 ? $2 = 5 : ($2 = 0, Bu = nt2 = null, sm(t, t.pendingLanes)), e3 = t.pendingLanes, e3 === 0 && (eu = null), Qi(a2), u2 = u2.stateNode, jl && typeof jl.onCommitFiberRoot == "function") try {
          jl.onCommitFiberRoot(Hn, u2, void 0, (u2.current.flags & 128) === 128);
        } catch {
        }
        if (n2 !== null) {
          u2 = A.T, e3 = G2.p, G2.p = 2, A.T = null;
          try {
            for (var f = t.onRecoverableError, c = 0; c < n2.length; c++) {
              var i3 = n2[c];
              f(i3.value, { componentStack: i3.stack });
            }
          } finally {
            A.T = u2, G2.p = e3;
          }
        }
        if (n2 = Ta, f = Ea, Ea = null, n2 !== null && (Ta = null, f === null && (f = []), l4 !== null)) for (i3 = 0; i3 < n2.length; i3++) u2 = (0, n2[i3])(f), u2 !== void 0 && l4.finished.finally(u2);
        (Et2 & 3) !== 0 && Df(), bt(t), e3 = t.pendingLanes, (a2 & 261930) !== 0 && (e3 & 42) !== 0 ? t === Me2 ? dn++ : (dn = 0, Me2 = t) : (dn = 0, Me2 = null), jn(0, false);
      }
    }
    function sm(l4, t) {
      (l4.pooledCacheLanes &= t) === 0 && (t = l4.pooledCache, t != null && (l4.pooledCache = null, Gn(t)));
    }
    function Df() {
      return Sa !== null && (Sa.skipTransition(), Sa = null), Ei(), si(), zi(), bi();
    }
    function bi() {
      if ($2 !== 5) return false;
      var l4 = nt2, t = Si;
      Si = 0;
      var u2 = Qi(Et2), a2 = A.T, n2 = G2.p;
      try {
        G2.p = 32 > u2 ? 32 : u2, A.T = null, u2 = Ti, Ti = null;
        var e3 = nt2, f = Et2;
        if ($2 = 0, Bu = nt2 = null, Et2 = 0, (B2 & 6) !== 0) throw Error(E2(331));
        var c = B2;
        if (B2 |= 4, cm(e3.current), nm(e3, e3.current, f, u2), B2 = c, jn(0, false), jl && typeof jl.onPostCommitFiberRoot == "function") try {
          jl.onPostCommitFiberRoot(Hn, e3);
        } catch {
        }
        return true;
      } finally {
        G2.p = n2, A.T = a2, sm(l4, t);
      }
    }
    function bv(l4, t, u2) {
      t = $l(u2, t), t = li(l4.stateNode, t, 2), l4 = uu(l4, t, 2), l4 !== null && (Yn(l4, 2), bt(l4));
    }
    function V2(l4, t, u2) {
      if (l4.tag === 3) bv(l4, l4, u2);
      else for (; t !== null; ) {
        if (t.tag === 3) {
          bv(t, l4, u2);
          break;
        } else if (t.tag === 1) {
          var a2 = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a2.componentDidCatch == "function" && (eu === null || !eu.has(a2))) {
            l4 = $l(u2, l4), u2 = qo(2), a2 = uu(t, u2, 2), a2 !== null && (Bo(u2, a2, t, l4), Yn(a2, 2), bt(a2));
            break;
          }
        }
        t = t.return;
      }
    }
    function Sc(l4, t, u2) {
      var a2 = l4.pingCache;
      if (a2 === null) {
        a2 = l4.pingCache = new Sg();
        var n2 = /* @__PURE__ */ new Set();
        a2.set(t, n2);
      } else n2 = a2.get(t), n2 === void 0 && (n2 = /* @__PURE__ */ new Set(), a2.set(t, n2));
      n2.has(u2) || (b0 = true, n2.add(u2), l4 = Ag.bind(null, l4, t, u2), t.then(l4, l4));
    }
    function Ag(l4, t, u2) {
      var a2 = l4.pingCache;
      a2 !== null && a2.delete(t), l4.pingedLanes |= l4.suspendedLanes & u2, l4.warmLanes &= ~u2, x === l4 && (R & u2) === u2 && ((k2 === 4 || k2 === 3 && (R & 62914560) === R && 300 > Ql() - _f) && (B2 & 2) === 0 ? Na(l4, 0) : lf |= u2, _a === R && (_a = 0)), bt(l4);
    }
    function zm(l4, t) {
      t === 0 && (t = vy()), l4 = ju(l4, t), l4 !== null && (Yn(l4, t), bt(l4));
    }
    function Ng(l4) {
      var t = l4.memoizedState, u2 = 0;
      t !== null && (u2 = t.retryLane), zm(l4, u2);
    }
    function Dg(l4, t) {
      var u2 = 0;
      switch (l4.tag) {
        case 31:
        case 13:
          var a2 = l4.stateNode, n2 = l4.memoizedState;
          n2 !== null && (u2 = n2.retryLane);
          break;
        case 19:
          a2 = l4.stateNode;
          break;
        case 22:
          a2 = l4.stateNode._retryCache;
          break;
        default:
          throw Error(E2(314));
      }
      a2 !== null && a2.delete(t), zm(l4, u2);
    }
    function Mg(l4, t) {
      return Gi(l4, t);
    }
    var Da = null, $u = null, Oi = false, nf = false, Tc = false, kt = 0;
    function bt(l4) {
      l4 !== $u && l4.next === null && ($u === null ? Da = $u = l4 : $u = $u.next = l4), nf = true, Oi || (Oi = true, rg());
    }
    function jn(l4, t) {
      if (!Tc && nf) {
        Tc = true;
        do
          for (var u2 = false, a2 = Da; a2 !== null; ) {
            if (!t) if (l4 !== 0) {
              var n2 = a2.pendingLanes;
              if (n2 === 0) var e3 = 0;
              else {
                var f = a2.suspendedLanes, c = a2.pingedLanes;
                e3 = (1 << 31 - Vl(42 | l4) + 1) - 1, e3 &= n2 & ~(f & ~c), e3 = e3 & 201326741 ? e3 & 201326741 | 1 : e3 ? e3 | 2 : 0;
              }
              e3 !== 0 && (u2 = true, Ov(a2, e3));
            } else e3 = R, e3 = vf(a2, a2 === x ? e3 : 0, a2.cancelPendingCommit !== null || a2.timeoutHandle !== -1), (e3 & 3) === 0 || Rn(a2, e3) || (u2 = true, Ov(a2, e3));
            a2 = a2.next;
          }
        while (u2);
        Tc = false;
      }
    }
    function Ug() {
      bm();
    }
    function bm() {
      nf = Oi = false;
      var l4 = 0;
      kt !== 0 && Qg() && (l4 = kt);
      for (var t = Ql(), u2 = null, a2 = Da; a2 !== null; ) {
        var n2 = a2.next, e3 = Om(a2, t);
        e3 === 0 ? (a2.next = null, u2 === null ? Da = n2 : u2.next = n2, n2 === null && ($u = u2)) : (u2 = a2, (l4 !== 0 || (e3 & 3) !== 0) && (nf = true)), a2 = n2;
      }
      $2 !== 0 && $2 !== 5 || jn(l4, false), kt !== 0 && (kt = 0);
    }
    function Om(l4, t) {
      for (var u2 = l4.suspendedLanes, a2 = l4.pingedLanes, n2 = l4.expirationTimes, e3 = l4.pendingLanes & -62914561; 0 < e3; ) {
        var f = 31 - Vl(e3), c = 1 << f, i3 = n2[f];
        i3 === -1 ? ((c & u2) === 0 || (c & a2) !== 0) && (n2[f] = Jd(c, t)) : i3 <= t && (l4.expiredLanes |= c), e3 &= ~c;
      }
      if (t = x, u2 = R, u2 = vf(l4, l4 === t ? u2 : 0, l4.cancelPendingCommit !== null || l4.timeoutHandle !== -1), a2 = l4.callbackNode, u2 === 0 || l4 === t && (Q2 === 2 || Q2 === 9) || l4.cancelPendingCommit !== null) return a2 !== null && a2 !== null && Ff(a2), l4.callbackNode = null, l4.callbackPriority = 0;
      if ((u2 & 3) === 0 || Rn(l4, u2)) {
        if (t = u2 & -u2, t === l4.callbackPriority) return t;
        switch (a2 !== null && Ff(a2), Qi(u2)) {
          case 2:
          case 8:
            u2 = fy;
            break;
          case 32:
            u2 = Ge2;
            break;
          case 268435456:
            u2 = cy;
            break;
          default:
            u2 = Ge2;
        }
        return a2 = _m.bind(null, l4), u2 = Gi(u2, a2), l4.callbackPriority = t, l4.callbackNode = u2, t;
      }
      return a2 !== null && a2 !== null && Ff(a2), l4.callbackPriority = 2, l4.callbackNode = null, 2;
    }
    function _m(l4, t) {
      if ($2 !== 0 && $2 !== 5) return l4.callbackNode = null, l4.callbackPriority = 0, null;
      var u2 = l4.callbackNode;
      if (Df() && l4.callbackNode !== u2) return null;
      var a2 = R;
      return a2 = vf(l4, l4 === x ? a2 : 0, l4.cancelPendingCommit !== null || l4.timeoutHandle !== -1), a2 === 0 ? null : (mm(l4, a2, t), Om(l4, Ql()), l4.callbackNode != null && l4.callbackNode === u2 ? _m.bind(null, l4) : null);
    }
    function Ov(l4, t) {
      if (Df()) return null;
      mm(l4, t, true);
    }
    function rg() {
      Vg(function() {
        (B2 & 6) !== 0 ? Gi(ey, Ug) : bm();
      });
    }
    function _0() {
      if (kt === 0) {
        var l4 = Hu;
        l4 === 0 && (l4 = Wn, Wn <<= 1, (Wn & 261888) === 0 && (Wn = 256)), kt = l4;
      }
      return kt;
    }
    function _v(l4) {
      return l4 == null || typeof l4 == "symbol" || typeof l4 == "boolean" ? null : typeof l4 == "function" ? l4 : ge2(l4);
    }
    function Cg(l4, t, u2, a2, n2) {
      if (t === "submit" && u2 && u2.stateNode === n2) {
        var e3 = _v((n2[Rl] || null).action), f = a2.submitter;
        f && (t = (t = f[Rl] || null) ? _v(t.formAction) : f.getAttribute("formAction"), t !== null && (e3 = t, f = null));
        var c = new of("action", "action", null, a2, n2);
        l4.push({ event: c, listeners: [{ instance: null, listener: function() {
          if (a2.defaultPrevented) {
            if (kt !== 0) {
              var i3 = new FormData(n2, f);
              kc(u2, { pending: true, data: i3, method: n2.method, action: e3 }, null, i3);
            }
          } else typeof e3 == "function" && (c.preventDefault(), i3 = new FormData(n2, f), kc(u2, { pending: true, data: i3, method: n2.method, action: e3 }, e3, i3));
        }, currentTarget: n2 }] });
      }
    }
    for (ve2 = 0; ve2 < Zc.length; ve2++) ye2 = Zc[ve2], Av = ye2.toLowerCase(), Nv = ye2[0].toUpperCase() + ye2.slice(1), et2(Av, "on" + Nv);
    var ye2, Av, Nv, ve2;
    et2(qy, "onAnimationEnd");
    et2(By, "onAnimationIteration");
    et2(Gy, "onAnimationStart");
    et2("dblclick", "onDoubleClick");
    et2("focusin", "onFocus");
    et2("focusout", "onBlur");
    et2(Zh, "onTransitionRun");
    et2(xh, "onTransitionStart");
    et2(Lh, "onTransitionCancel");
    et2(Xy, "onTransitionEnd");
    za("onMouseEnter", ["mouseout", "mouseover"]);
    za("onMouseLeave", ["mouseout", "mouseover"]);
    za("onPointerEnter", ["pointerout", "pointerover"]);
    za("onPointerLeave", ["pointerout", "pointerover"]);
    Xu("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
    Xu("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
    Xu("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
    Xu("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
    Xu("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
    Xu("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
    var _n = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Hg = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(_n));
    function Am(l4, t) {
      t = (t & 4) !== 0;
      for (var u2 = 0; u2 < l4.length; u2++) {
        var a2 = l4[u2], n2 = a2.event;
        a2 = a2.listeners;
        l: {
          var e3 = void 0;
          if (t) for (var f = a2.length - 1; 0 <= f; f--) {
            var c = a2[f], i3 = c.instance, y2 = c.currentTarget;
            if (c = c.listener, i3 !== e3 && n2.isPropagationStopped()) break l;
            e3 = c, n2.currentTarget = y2;
            try {
              e3(n2);
            } catch (g2) {
              Qe2(g2);
            }
            n2.currentTarget = null, e3 = i3;
          }
          else for (f = 0; f < a2.length; f++) {
            if (c = a2[f], i3 = c.instance, y2 = c.currentTarget, c = c.listener, i3 !== e3 && n2.isPropagationStopped()) break l;
            e3 = c, n2.currentTarget = y2;
            try {
              e3(n2);
            } catch (g2) {
              Qe2(g2);
            }
            n2.currentTarget = null, e3 = i3;
          }
        }
      }
    }
    function r(l4, t) {
      var u2 = t[s1];
      u2 === void 0 && (u2 = t[s1] = /* @__PURE__ */ new Set());
      var a2 = l4 + "__bubble";
      u2.has(a2) || (Nm(t, l4, 2, false), u2.add(a2));
    }
    function Ec(l4, t, u2) {
      var a2 = 0;
      t && (a2 |= 4), Nm(u2, l4, a2, t);
    }
    var oe2 = "_reactListening" + Math.random().toString(36).slice(2);
    function A0(l4) {
      if (!l4[oe2]) {
        l4[oe2] = true, gy.forEach(function(u2) {
          u2 !== "selectionchange" && (Hg.has(u2) || Ec(u2, false, l4), Ec(u2, true, l4));
        });
        var t = l4.nodeType === 9 ? l4 : l4.ownerDocument;
        t === null || t[oe2] || (t[oe2] = true, Ec("selectionchange", false, t));
      }
    }
    function Nm(l4, t, u2, a2) {
      switch (Fm(t)) {
        case 2:
          var n2 = _S;
          break;
        case 8:
          n2 = AS;
          break;
        default:
          n2 = H0;
      }
      u2 = n2.bind(null, t, u2, l4), n2 = void 0, !Xc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (n2 = true), a2 ? n2 !== void 0 ? l4.addEventListener(t, u2, { capture: true, passive: n2 }) : l4.addEventListener(t, u2, true) : n2 !== void 0 ? l4.addEventListener(t, u2, { passive: n2 }) : l4.addEventListener(t, u2, false);
    }
    function sc(l4, t, u2, a2, n2) {
      var e3 = a2;
      if ((t & 1) === 0 && (t & 2) === 0 && a2 !== null) l: for (; ; ) {
        if (a2 === null) return;
        var f = a2.tag;
        if (f === 3 || f === 4) {
          var c = a2.stateNode.containerInfo;
          if (c === n2) break;
          if (f === 4) for (f = a2.return; f !== null; ) {
            var i3 = f.tag;
            if ((i3 === 3 || i3 === 4) && f.stateNode.containerInfo === n2) return;
            f = f.return;
          }
          for (; c !== null; ) {
            if (f = bu(c), f === null) return;
            if (i3 = f.tag, i3 === 5 || i3 === 6 || i3 === 26 || i3 === 27) {
              a2 = e3 = f;
              continue l;
            }
            c = c.parentNode;
          }
        }
        a2 = a2.return;
      }
      _y(function() {
        var y2 = e3, g2 = Vi(u2), T2 = [];
        l: {
          var o5 = Qy.get(l4);
          if (o5 !== void 0) {
            var h2 = of, s = l4;
            switch (l4) {
              case "keypress":
                if (Te2(u2) === 0) break l;
              case "keydown":
              case "keyup":
                h2 = Th;
                break;
              case "focusin":
                s = "focus", h2 = tc;
                break;
              case "focusout":
                s = "blur", h2 = tc;
                break;
              case "beforeblur":
              case "afterblur":
                h2 = tc;
                break;
              case "click":
                if (u2.button === 2) break l;
              case "auxclick":
              case "dblclick":
              case "mousedown":
              case "mousemove":
              case "mouseup":
              case "mouseout":
              case "mouseover":
              case "contextmenu":
                h2 = M1;
                break;
              case "drag":
              case "dragend":
              case "dragenter":
              case "dragexit":
              case "dragleave":
              case "dragover":
              case "dragstart":
              case "drop":
                h2 = eh;
                break;
              case "touchcancel":
              case "touchend":
              case "touchmove":
              case "touchstart":
                h2 = Oh;
                break;
              case qy:
              case By:
              case Gy:
                h2 = ih;
                break;
              case Xy:
                h2 = Ah;
                break;
              case "scroll":
              case "scrollend":
                h2 = ah;
                break;
              case "wheel":
                h2 = Dh;
                break;
              case "copy":
              case "cut":
              case "paste":
                h2 = yh;
                break;
              case "gotpointercapture":
              case "lostpointercapture":
              case "pointercancel":
              case "pointerdown":
              case "pointermove":
              case "pointerout":
              case "pointerover":
              case "pointerup":
                h2 = r1;
                break;
              case "submit":
                h2 = zh;
                break;
              case "toggle":
              case "beforetoggle":
                h2 = Uh;
            }
            var b3 = (t & 4) !== 0, D2 = !b3 && (l4 === "scroll" || l4 === "scrollend"), m2 = b3 ? o5 !== null ? o5 + "Capture" : null : o5;
            b3 = [];
            for (var v = y2, d2; v !== null; ) {
              var S2 = v;
              if (d2 = S2.stateNode, S2 = S2.tag, S2 !== 5 && S2 !== 26 && S2 !== 27 || d2 === null || m2 === null || (S2 = gn(v, m2), S2 != null && b3.push(An(v, S2, d2))), D2) break;
              v = v.return;
            }
            0 < b3.length && (o5 = new h2(o5, s, null, u2, g2), T2.push({ event: o5, listeners: b3 }));
          }
        }
        if ((t & 7) === 0) {
          l: {
            if (h2 = l4 === "mouseover" || l4 === "pointerover", o5 = l4 === "mouseout" || l4 === "pointerout", h2 && u2 !== Gc && (s = u2.relatedTarget || u2.fromElement) && (bu(s) || s[Ra])) break l;
            (o5 || h2) && (s = g2.window === g2 ? g2 : (h2 = g2.ownerDocument) ? h2.defaultView || h2.parentWindow : window, o5 ? (h2 = u2.relatedTarget || u2.toElement, o5 = y2, h2 = h2 ? bu(h2) : null, h2 !== null && (D2 = Cn(h2), b3 = h2.tag, h2 !== D2 || b3 !== 5 && b3 !== 27 && b3 !== 6) && (h2 = null)) : (o5 = null, h2 = y2), o5 !== h2 && (b3 = M1, S2 = "onMouseLeave", m2 = "onMouseEnter", v = "mouse", (l4 === "pointerout" || l4 === "pointerover") && (b3 = r1, S2 = "onPointerLeave", m2 = "onPointerEnter", v = "pointer"), D2 = o5 == null ? s : Ia(o5), d2 = h2 == null ? s : Ia(h2), s = new b3(S2, v + "leave", o5, u2, g2), s.target = D2, s.relatedTarget = d2, S2 = null, bu(g2) === y2 && (b3 = new b3(m2, v + "enter", h2, u2, g2), b3.target = d2, b3.relatedTarget = D2, S2 = b3), D2 = S2, b3 = o5 && h2 ? Ac(o5, h2, Rg) : null, o5 !== null && Dv(T2, s, o5, b3, false), h2 !== null && D2 !== null && Dv(T2, D2, h2, b3, true)));
          }
          l: {
            if (o5 = y2 ? Ia(y2) : window, h2 = o5.nodeName && o5.nodeName.toLowerCase(), h2 === "select" || h2 === "input" && o5.type === "file") var z2 = Y1;
            else if (R1(o5)) if (ry) z2 = Qh;
            else {
              z2 = Gh;
              var H = Bh;
            }
            else h2 = o5.nodeName, !h2 || h2.toLowerCase() !== "input" || o5.type !== "checkbox" && o5.type !== "radio" ? y2 && ji(y2.elementType) && (z2 = Y1) : z2 = Xh;
            if (z2 && (z2 = z2(l4, y2))) {
              Uy(T2, z2, u2, g2);
              break l;
            }
            H && H(l4, o5, y2);
          }
          switch (H = y2 ? Ia(y2) : window, l4) {
            case "focusin":
              (R1(H) || H.contentEditable === "true") && (ua = H, jc = y2, un = null);
              break;
            case "focusout":
              un = jc = ua = null;
              break;
            case "mousedown":
              Vc = true;
              break;
            case "contextmenu":
            case "mouseup":
            case "dragend":
              Vc = false, X1(T2, u2, g2);
              break;
            case "selectionchange":
              if (Vh) break;
            case "keydown":
            case "keyup":
              X1(T2, u2, g2);
          }
          var O2;
          if (Li) l: {
            switch (l4) {
              case "compositionstart":
                var _ = "onCompositionStart";
                break l;
              case "compositionend":
                _ = "onCompositionEnd";
                break l;
              case "compositionupdate":
                _ = "onCompositionUpdate";
                break l;
            }
            _ = void 0;
          }
          else ta ? Dy(l4, u2) && (_ = "onCompositionEnd") : l4 === "keydown" && u2.keyCode === 229 && (_ = "onCompositionStart");
          _ && (Ny && u2.locale !== "ko" && (ta || _ !== "onCompositionStart" ? _ === "onCompositionEnd" && ta && (O2 = Ay()) : (Wt = g2, Zi = "value" in Wt ? Wt.value : Wt.textContent, ta = true)), H = ef(y2, _), 0 < H.length && (_ = new U1(_, l4, null, u2, g2), T2.push({ event: _, listeners: H }), O2 ? _.data = O2 : (O2 = My(u2), O2 !== null && (_.data = O2)))), (O2 = Ch ? Hh(l4, u2) : Rh(l4, u2)) && (_ = ef(y2, "onBeforeInput"), 0 < _.length && (H = new U1("onBeforeInput", "beforeinput", null, u2, g2), T2.push({ event: H, listeners: _ }), H.data = O2)), Cg(T2, l4, y2, u2, g2);
        }
        Am(T2, t);
      });
    }
    function An(l4, t, u2) {
      return { instance: l4, listener: t, currentTarget: u2 };
    }
    function ef(l4, t) {
      for (var u2 = t + "Capture", a2 = []; l4 !== null; ) {
        var n2 = l4, e3 = n2.stateNode;
        if (n2 = n2.tag, n2 !== 5 && n2 !== 26 && n2 !== 27 || e3 === null || (n2 = gn(l4, u2), n2 != null && a2.unshift(An(l4, n2, e3)), n2 = gn(l4, t), n2 != null && a2.push(An(l4, n2, e3))), l4.tag === 3) return a2;
        l4 = l4.return;
      }
      return [];
    }
    function Rg(l4) {
      if (l4 === null) return null;
      do
        l4 = l4.return;
      while (l4 && l4.tag !== 5 && l4.tag !== 27);
      return l4 || null;
    }
    function Dv(l4, t, u2, a2, n2) {
      for (var e3 = t._reactName, f = []; u2 !== null && u2 !== a2; ) {
        var c = u2, i3 = c.alternate, y2 = c.stateNode;
        if (c = c.tag, i3 !== null && i3 === a2) break;
        c !== 5 && c !== 26 && c !== 27 || y2 === null || (i3 = y2, n2 ? (y2 = gn(u2, e3), y2 != null && f.unshift(An(u2, y2, i3))) : n2 || (y2 = gn(u2, e3), y2 != null && f.push(An(u2, y2, i3)))), u2 = u2.return;
      }
      f.length !== 0 && l4.push({ event: t, listeners: f });
    }
    var Yg = /\r\n?/g, qg = /\u0000|\uFFFD/g;
    function Mv(l4) {
      return (typeof l4 == "string" ? l4 : "" + l4).replace(Yg, `
`).replace(qg, "");
    }
    function Dm(l4, t) {
      return t = Mv(t), Mv(l4) === t;
    }
    function j2(l4, t, u2, a2, n2, e3) {
      switch (u2) {
        case "children":
          if (typeof a2 == "string") t === "body" || t === "textarea" && a2 === "" || ba(l4, a2);
          else if (typeof a2 == "number" || typeof a2 == "bigint") t !== "body" && ba(l4, "" + a2);
          else return;
          break;
        case "className":
          In(l4, "class", a2);
          break;
        case "tabIndex":
          In(l4, "tabindex", a2);
          break;
        case "dir":
        case "role":
        case "viewBox":
        case "width":
        case "height":
          In(l4, u2, a2);
          break;
        case "style":
          Oy(l4, a2, e3);
          return;
        case "data":
          if (t !== "object") {
            In(l4, "data", a2);
            break;
          }
        case "src":
        case "href":
          if (a2 === "" && (t !== "a" || u2 !== "href")) {
            l4.removeAttribute(u2);
            break;
          }
          if (a2 == null || typeof a2 == "function" || typeof a2 == "symbol" || typeof a2 == "boolean") {
            l4.removeAttribute(u2);
            break;
          }
          a2 = ge2(a2), l4.setAttribute(u2, a2);
          break;
        case "action":
        case "formAction":
          if (typeof a2 == "function") {
            l4.setAttribute(u2, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
            break;
          } else typeof e3 == "function" && (u2 === "formAction" ? (t !== "input" && j2(l4, t, "name", n2.name, n2, null), j2(l4, t, "formEncType", n2.formEncType, n2, null), j2(l4, t, "formMethod", n2.formMethod, n2, null), j2(l4, t, "formTarget", n2.formTarget, n2, null)) : (j2(l4, t, "encType", n2.encType, n2, null), j2(l4, t, "method", n2.method, n2, null), j2(l4, t, "target", n2.target, n2, null)));
          if (a2 == null || typeof a2 == "symbol" || typeof a2 == "boolean") {
            l4.removeAttribute(u2);
            break;
          }
          a2 = ge2(a2), l4.setAttribute(u2, a2);
          break;
        case "onClick":
          a2 != null && (l4.onclick = ht2);
          return;
        case "onScroll":
          a2 != null && r("scroll", l4);
          return;
        case "onScrollEnd":
          a2 != null && r("scrollend", l4);
          return;
        case "dangerouslySetInnerHTML":
          if (a2 != null) {
            if (typeof a2 != "object" || !("__html" in a2)) throw Error(E2(61));
            if (u2 = a2.__html, u2 != null) {
              if (n2.children != null) throw Error(E2(60));
              e3?.__html !== u2 && (l4.innerHTML = u2);
            }
          }
          break;
        case "multiple":
          l4.multiple = a2 && typeof a2 != "function" && typeof a2 != "symbol";
          break;
        case "muted":
          l4.muted = a2 && typeof a2 != "function" && typeof a2 != "symbol";
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "defaultValue":
        case "defaultChecked":
        case "innerHTML":
        case "ref":
          break;
        case "autoFocus":
          break;
        case "xlinkHref":
          if (a2 == null || typeof a2 == "function" || typeof a2 == "boolean" || typeof a2 == "symbol") {
            l4.removeAttribute("xlink:href");
            break;
          }
          u2 = ge2(a2), l4.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", u2);
          break;
        case "contentEditable":
        case "spellCheck":
        case "draggable":
        case "value":
        case "autoReverse":
        case "externalResourcesRequired":
        case "focusable":
        case "preserveAlpha":
          a2 != null && typeof a2 != "function" && typeof a2 != "symbol" ? l4.setAttribute(u2, a2) : l4.removeAttribute(u2);
          break;
        case "inert":
        case "allowFullScreen":
        case "async":
        case "autoPlay":
        case "controls":
        case "credentialless":
        case "default":
        case "defer":
        case "disabled":
        case "disablePictureInPicture":
        case "disableRemotePlayback":
        case "formNoValidate":
        case "hidden":
        case "loop":
        case "noModule":
        case "noValidate":
        case "open":
        case "playsInline":
        case "readOnly":
        case "required":
        case "reversed":
        case "scoped":
        case "seamless":
        case "itemScope":
          a2 && typeof a2 != "function" && typeof a2 != "symbol" ? l4.setAttribute(u2, "") : l4.removeAttribute(u2);
          break;
        case "capture":
        case "download":
          a2 === true ? l4.setAttribute(u2, "") : a2 !== false && a2 != null && typeof a2 != "function" && typeof a2 != "symbol" ? l4.setAttribute(u2, a2) : l4.removeAttribute(u2);
          break;
        case "cols":
        case "rows":
        case "size":
        case "span":
          a2 != null && typeof a2 != "function" && typeof a2 != "symbol" && !isNaN(a2) && 1 <= a2 ? l4.setAttribute(u2, a2) : l4.removeAttribute(u2);
          break;
        case "rowSpan":
        case "start":
          a2 == null || typeof a2 == "function" || typeof a2 == "symbol" || isNaN(a2) ? l4.removeAttribute(u2) : l4.setAttribute(u2, a2);
          break;
        case "popover":
          r("beforetoggle", l4), r("toggle", l4), he2(l4, "popover", a2);
          break;
        case "xlinkActuate":
          _t(l4, "http://www.w3.org/1999/xlink", "xlink:actuate", a2);
          break;
        case "xlinkArcrole":
          _t(l4, "http://www.w3.org/1999/xlink", "xlink:arcrole", a2);
          break;
        case "xlinkRole":
          _t(l4, "http://www.w3.org/1999/xlink", "xlink:role", a2);
          break;
        case "xlinkShow":
          _t(l4, "http://www.w3.org/1999/xlink", "xlink:show", a2);
          break;
        case "xlinkTitle":
          _t(l4, "http://www.w3.org/1999/xlink", "xlink:title", a2);
          break;
        case "xlinkType":
          _t(l4, "http://www.w3.org/1999/xlink", "xlink:type", a2);
          break;
        case "xmlBase":
          _t(l4, "http://www.w3.org/XML/1998/namespace", "xml:base", a2);
          break;
        case "xmlLang":
          _t(l4, "http://www.w3.org/XML/1998/namespace", "xml:lang", a2);
          break;
        case "xmlSpace":
          _t(l4, "http://www.w3.org/XML/1998/namespace", "xml:space", a2);
          break;
        case "is":
          he2(l4, "is", a2);
          break;
        case "innerText":
        case "textContent":
          return;
        default:
          if (!(2 < u2.length) || u2[0] !== "o" && u2[0] !== "O" || u2[1] !== "n" && u2[1] !== "N") u2 = th.get(u2) || u2, he2(l4, u2, a2);
          else return;
      }
      q = true;
    }
    function _i(l4, t, u2, a2, n2, e3) {
      switch (u2) {
        case "style":
          Oy(l4, a2, e3);
          return;
        case "dangerouslySetInnerHTML":
          if (a2 != null) {
            if (typeof a2 != "object" || !("__html" in a2)) throw Error(E2(61));
            if (u2 = a2.__html, u2 != null) {
              if (n2.children != null) throw Error(E2(60));
              e3?.__html !== u2 && (l4.innerHTML = u2);
            }
          }
          break;
        case "children":
          if (typeof a2 == "string") ba(l4, a2);
          else if (typeof a2 == "number" || typeof a2 == "bigint") ba(l4, "" + a2);
          else return;
          break;
        case "onScroll":
          a2 != null && r("scroll", l4);
          return;
        case "onScrollEnd":
          a2 != null && r("scrollend", l4);
          return;
        case "onClick":
          a2 != null && (l4.onclick = ht2);
          return;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "innerHTML":
        case "ref":
          return;
        case "innerText":
        case "textContent":
          return;
        default:
          if (!Sy.hasOwnProperty(u2)) l: {
            if (u2[0] === "o" && u2[1] === "n" && (n2 = u2.endsWith("Capture"), e3 = u2.slice(2, n2 ? u2.length - 7 : void 0), t = l4[Rl] || null, t = t != null ? t[u2] : null, typeof t == "function" && l4.removeEventListener(e3, t, n2), typeof a2 == "function")) {
              typeof t != "function" && t !== null && (u2 in l4 ? l4[u2] = null : l4.hasAttribute(u2) && l4.removeAttribute(u2)), l4.addEventListener(e3, a2, n2);
              break l;
            }
            q = true, u2 in l4 ? l4[u2] = a2 : a2 === true ? l4.setAttribute(u2, "") : he2(l4, u2, a2);
          }
          return;
      }
      q = true;
    }
    function Sl(l4, t, u2) {
      switch (t) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
          break;
        case "img":
          r("error", l4), r("load", l4);
          var a2 = false, n2 = false, e3;
          for (e3 in u2) if (u2.hasOwnProperty(e3)) {
            var f = u2[e3];
            if (f != null) switch (e3) {
              case "src":
                a2 = true;
                break;
              case "srcSet":
                n2 = true;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(E2(137, t));
              default:
                j2(l4, t, e3, f, u2, null);
            }
          }
          n2 && j2(l4, t, "srcSet", u2.srcSet, u2, null), a2 && j2(l4, t, "src", u2.src, u2, null);
          return;
        case "input":
          r("invalid", l4);
          var c = e3 = f = n2 = null, i3 = null, y2 = null;
          for (a2 in u2) if (u2.hasOwnProperty(a2)) {
            var g2 = u2[a2];
            if (g2 != null) switch (a2) {
              case "name":
                n2 = g2;
                break;
              case "type":
                f = g2;
                break;
              case "checked":
                i3 = g2;
                break;
              case "defaultChecked":
                y2 = g2;
                break;
              case "value":
                e3 = g2;
                break;
              case "defaultValue":
                c = g2;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (g2 != null) throw Error(E2(137, t));
                break;
              default:
                j2(l4, t, a2, g2, u2, null);
            }
          }
          sy(l4, e3, c, i3, y2, f, n2, false);
          return;
        case "select":
          r("invalid", l4), a2 = f = e3 = null;
          for (n2 in u2) if (u2.hasOwnProperty(n2) && (c = u2[n2], c != null)) switch (n2) {
            case "value":
              e3 = c;
              break;
            case "defaultValue":
              f = c;
              break;
            case "multiple":
              a2 = c;
            default:
              j2(l4, t, n2, c, u2, null);
          }
          t = e3, u2 = f, l4.multiple = !!a2, t != null ? ya(l4, !!a2, t, false) : u2 != null && ya(l4, !!a2, u2, true);
          return;
        case "textarea":
          r("invalid", l4), e3 = n2 = a2 = null;
          for (f in u2) if (u2.hasOwnProperty(f) && (c = u2[f], c != null)) switch (f) {
            case "value":
              a2 = c;
              break;
            case "defaultValue":
              n2 = c;
              break;
            case "children":
              e3 = c;
              break;
            case "dangerouslySetInnerHTML":
              if (c != null) throw Error(E2(91));
              break;
            default:
              j2(l4, t, f, c, u2, null);
          }
          by(l4, a2, n2, e3);
          return;
        case "option":
          for (i3 in u2) u2.hasOwnProperty(i3) && (a2 = u2[i3], a2 != null) && (i3 === "selected" ? l4.selected = a2 && typeof a2 != "function" && typeof a2 != "symbol" : j2(l4, t, i3, a2, u2, null));
          return;
        case "dialog":
          r("beforetoggle", l4), r("toggle", l4), r("cancel", l4), r("close", l4);
          break;
        case "iframe":
        case "object":
          r("load", l4);
          break;
        case "video":
        case "audio":
          for (a2 = 0; a2 < _n.length; a2++) r(_n[a2], l4);
          break;
        case "image":
          r("error", l4), r("load", l4);
          break;
        case "details":
          r("toggle", l4);
          break;
        case "embed":
        case "source":
        case "link":
          r("error", l4), r("load", l4);
        case "area":
        case "base":
        case "br":
        case "col":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "track":
        case "wbr":
        case "menuitem":
          for (y2 in u2) if (u2.hasOwnProperty(y2) && (a2 = u2[y2], a2 != null)) switch (y2) {
            case "children":
            case "dangerouslySetInnerHTML":
              throw Error(E2(137, t));
            default:
              j2(l4, t, y2, a2, u2, null);
          }
          return;
        default:
          if (ji(t)) {
            for (g2 in u2) u2.hasOwnProperty(g2) && (a2 = u2[g2], a2 !== void 0 && _i(l4, t, g2, a2, u2, void 0));
            return;
          }
      }
      for (c in u2) u2.hasOwnProperty(c) && (a2 = u2[c], a2 != null && j2(l4, t, c, a2, u2, null));
    }
    var Bg = {};
    function Gg(l4, t, u2, a2) {
      switch (t) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
          break;
        case "input":
          var n2 = null, e3 = null, f = null, c = null, i3 = null, y2 = null, g2 = null;
          for (h2 in u2) {
            var T2 = u2[h2];
            if (u2.hasOwnProperty(h2) && T2 != null) switch (h2) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                i3 = T2;
              default:
                a2.hasOwnProperty(h2) || j2(l4, t, h2, null, a2, T2);
            }
          }
          for (var o5 in a2) {
            var h2 = a2[o5];
            if (T2 = u2[o5], a2.hasOwnProperty(o5) && (h2 != null || T2 != null)) switch (o5) {
              case "type":
                h2 !== T2 && (q = true), e3 = h2;
                break;
              case "name":
                h2 !== T2 && (q = true), n2 = h2;
                break;
              case "checked":
                h2 !== T2 && (q = true), y2 = h2;
                break;
              case "defaultChecked":
                h2 !== T2 && (q = true), g2 = h2;
                break;
              case "value":
                h2 !== T2 && (q = true), f = h2;
                break;
              case "defaultValue":
                h2 !== T2 && (q = true), c = h2;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (h2 != null) throw Error(E2(137, t));
                break;
              default:
                h2 !== T2 && j2(l4, t, o5, h2, a2, T2);
            }
          }
          Bc(l4, f, c, i3, y2, g2, e3, n2);
          return;
        case "select":
          h2 = f = c = o5 = null;
          for (e3 in u2) if (i3 = u2[e3], u2.hasOwnProperty(e3) && i3 != null) switch (e3) {
            case "value":
              break;
            case "multiple":
              h2 = i3;
            default:
              a2.hasOwnProperty(e3) || j2(l4, t, e3, null, a2, i3);
          }
          for (n2 in a2) if (e3 = a2[n2], i3 = u2[n2], a2.hasOwnProperty(n2) && (e3 != null || i3 != null)) switch (n2) {
            case "value":
              e3 !== i3 && (q = true), o5 = e3;
              break;
            case "defaultValue":
              e3 !== i3 && (q = true), c = e3;
              break;
            case "multiple":
              e3 !== i3 && (q = true), f = e3;
            default:
              e3 !== i3 && j2(l4, t, n2, e3, a2, i3);
          }
          t = c, u2 = f, a2 = h2, o5 != null ? ya(l4, !!u2, o5, false) : !!a2 != !!u2 && (t != null ? ya(l4, !!u2, t, true) : ya(l4, !!u2, u2 ? [] : "", false));
          return;
        case "textarea":
          h2 = o5 = null;
          for (c in u2) if (n2 = u2[c], u2.hasOwnProperty(c) && n2 != null && !a2.hasOwnProperty(c)) switch (c) {
            case "value":
              break;
            case "children":
              break;
            default:
              j2(l4, t, c, null, a2, n2);
          }
          for (f in a2) if (n2 = a2[f], e3 = u2[f], a2.hasOwnProperty(f) && (n2 != null || e3 != null)) switch (f) {
            case "value":
              n2 !== e3 && (q = true), o5 = n2;
              break;
            case "defaultValue":
              n2 !== e3 && (q = true), h2 = n2;
              break;
            case "children":
              break;
            case "dangerouslySetInnerHTML":
              if (n2 != null) throw Error(E2(91));
              break;
            default:
              n2 !== e3 && j2(l4, t, f, n2, a2, e3);
          }
          zy(l4, o5, h2);
          return;
        case "option":
          for (var s in u2) o5 = u2[s], u2.hasOwnProperty(s) && o5 != null && !a2.hasOwnProperty(s) && (s === "selected" ? l4.selected = false : j2(l4, t, s, null, a2, o5));
          for (i3 in a2) o5 = a2[i3], h2 = u2[i3], a2.hasOwnProperty(i3) && o5 !== h2 && (o5 != null || h2 != null) && (i3 === "selected" ? (o5 !== h2 && (q = true), l4.selected = o5 && typeof o5 != "function" && typeof o5 != "symbol") : j2(l4, t, i3, o5, a2, h2));
          return;
        case "img":
        case "link":
        case "area":
        case "base":
        case "br":
        case "col":
        case "embed":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "source":
        case "track":
        case "wbr":
        case "menuitem":
          for (var b3 in u2) o5 = u2[b3], u2.hasOwnProperty(b3) && o5 != null && !a2.hasOwnProperty(b3) && j2(l4, t, b3, null, a2, o5);
          for (y2 in a2) if (o5 = a2[y2], h2 = u2[y2], a2.hasOwnProperty(y2) && o5 !== h2 && (o5 != null || h2 != null)) switch (y2) {
            case "children":
            case "dangerouslySetInnerHTML":
              if (o5 != null) throw Error(E2(137, t));
              break;
            default:
              j2(l4, t, y2, o5, a2, h2);
          }
          return;
        default:
          if (ji(t)) {
            for (var D2 in u2) o5 = u2[D2], u2.hasOwnProperty(D2) && o5 !== void 0 && !a2.hasOwnProperty(D2) && _i(l4, t, D2, void 0, a2, o5);
            for (g2 in a2) o5 = a2[g2], h2 = u2[g2], !a2.hasOwnProperty(g2) || o5 === h2 || o5 === void 0 && h2 === void 0 || _i(l4, t, g2, o5, a2, h2);
            return;
          }
      }
      for (var m2 in u2) o5 = u2[m2], u2.hasOwnProperty(m2) && o5 != null && !a2.hasOwnProperty(m2) && j2(l4, t, m2, null, a2, o5);
      for (T2 in a2) o5 = a2[T2], h2 = u2[T2], !a2.hasOwnProperty(T2) || o5 === h2 || o5 == null && h2 == null || j2(l4, t, T2, o5, a2, h2);
    }
    function Uv(l4) {
      switch (l4) {
        case "css":
        case "script":
        case "font":
        case "img":
        case "image":
        case "input":
        case "link":
          return true;
        default:
          return false;
      }
    }
    function Xg() {
      if (typeof performance.getEntriesByType == "function") {
        for (var l4 = 0, t = 0, u2 = performance.getEntriesByType("resource"), a2 = 0; a2 < u2.length; a2++) {
          var n2 = u2[a2], e3 = n2.transferSize, f = n2.initiatorType, c = n2.duration;
          if (e3 && c && Uv(f)) {
            for (f = 0, c = n2.responseEnd, a2 += 1; a2 < u2.length; a2++) {
              var i3 = u2[a2], y2 = i3.startTime;
              if (y2 > c) break;
              var g2 = i3.transferSize, T2 = i3.initiatorType;
              g2 && Uv(T2) && (i3 = i3.responseEnd, f += g2 * (i3 < c ? 1 : (c - y2) / (i3 - y2)));
            }
            if (--a2, t += 8 * (e3 + f) / (n2.duration / 1e3), l4++, 10 < l4) break;
          }
        }
        if (0 < l4) return t / l4 / 1e6;
      }
      return navigator.connection && (l4 = navigator.connection.downlink, typeof l4 == "number") ? l4 : 5;
    }
    var Ai = null, Ni = null;
    function Nn(l4) {
      return l4.nodeType === 9 ? l4 : l4.ownerDocument;
    }
    function rv(l4) {
      switch (l4) {
        case "http://www.w3.org/2000/svg":
          return 1;
        case "http://www.w3.org/1998/Math/MathML":
          return 2;
        default:
          return 0;
      }
    }
    function Mm(l4, t) {
      if (l4 === 0) switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
      return l4 === 1 && t === "foreignObject" ? 0 : l4;
    }
    function Um(l4, t, u2, a2) {
      return u2 = Nn(u2).createElement(l4), u2[ml] = a2, u2[Rl] = t, Sl(u2, l4, t), vl(u2), u2;
    }
    function Di(l4, t) {
      return l4 === "textarea" || l4 === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
    }
    var zc = null;
    function Qg() {
      var l4 = window.event;
      return l4 && l4.type === "popstate" ? l4 === zc ? false : (zc = l4, true) : (zc = null, false);
    }
    var N0 = typeof setTimeout == "function" ? setTimeout : void 0, jg = typeof clearTimeout == "function" ? clearTimeout : void 0, Cv = typeof Promise == "function" ? Promise : void 0, Hv = typeof requestAnimationFrame == "function" ? requestAnimationFrame : N0, Vg = typeof queueMicrotask == "function" ? queueMicrotask : typeof Cv < "u" ? function(l4) {
      return Cv.resolve(null).then(l4).catch(Zg);
    } : N0;
    function Zg(l4) {
      setTimeout(function() {
        throw l4;
      });
    }
    function gu(l4) {
      return l4 === "head";
    }
    function Rv(l4, t) {
      var u2 = t, a2 = 0;
      do {
        var n2 = u2.nextSibling;
        if (l4.removeChild(u2), n2 && n2.nodeType === 8) if (u2 = n2.data, u2 === "/$" || u2 === "/&") {
          if (a2 === 0) {
            l4.removeChild(n2), Ha(t);
            return;
          }
          a2--;
        } else if (u2 === "$" || u2 === "$?" || u2 === "$~" || u2 === "$!" || u2 === "&") a2++;
        else if (u2 === "html") Oc(l4.ownerDocument.documentElement);
        else if (u2 === "head") {
          u2 = l4.ownerDocument.head, Oc(u2);
          for (var e3 = u2.firstChild; e3; ) {
            var f = e3.nextSibling, c = e3.nodeName;
            e3[qn] || c === "SCRIPT" || c === "STYLE" || c === "LINK" && e3.rel.toLowerCase() === "stylesheet" || u2.removeChild(e3), e3 = f;
          }
        } else u2 === "body" && Oc(l4.ownerDocument.body);
        u2 = n2;
      } while (u2);
      Ha(t);
    }
    function Yv(l4, t) {
      var u2 = l4;
      l4 = 0;
      do {
        var a2 = u2.nextSibling;
        if (u2.nodeType === 1 ? t ? (u2._stashedDisplay = u2.style.display, u2.style.display = "none") : (u2.style.display = u2._stashedDisplay || "", u2.getAttribute("style") === "" && u2.removeAttribute("style")) : u2.nodeType === 3 && (t ? (u2._stashedText = u2.nodeValue, u2.nodeValue = "") : u2.nodeValue = u2._stashedText || ""), a2 && a2.nodeType === 8) if (u2 = a2.data, u2 === "/$") {
          if (l4 === 0) break;
          l4--;
        } else u2 !== "$" && u2 !== "$?" && u2 !== "$~" && u2 !== "$!" || l4++;
        u2 = a2;
      } while (u2);
    }
    function rm(l4, t, u2) {
      if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, l4.style.viewTransitionName = t, u2 != null && (l4.style.viewTransitionClass = u2), u2 = getComputedStyle(l4), u2.display === "inline") {
        if (t = l4.getClientRects(), t.length === 1) var a2 = 1;
        else for (var n2 = a2 = 0; n2 < t.length; n2++) {
          var e3 = t[n2];
          0 < e3.width && 0 < e3.height && a2++;
        }
        a2 === 1 && (l4 = l4.style, l4.display = t.length === 1 ? "inline-block" : "block", l4.marginTop = "-" + u2.paddingTop, l4.marginBottom = "-" + u2.paddingBottom);
      }
    }
    function Cm(l4, t) {
      l4 = l4.style, t = t.style;
      var u2 = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
      l4.viewTransitionName = u2 == null || typeof u2 == "boolean" ? "" : ("" + u2).trim(), u2 = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, l4.viewTransitionClass = u2 == null || typeof u2 == "boolean" ? "" : ("" + u2).trim(), l4.display === "inline-block" && (t == null ? l4.display = l4.margin = "" : (u2 = t.display, l4.display = u2 == null || typeof u2 == "boolean" ? "" : u2, u2 = t.margin, u2 != null ? l4.margin = u2 : (u2 = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], l4.marginTop = u2 == null || typeof u2 == "boolean" ? "" : u2, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], l4.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
    }
    function Hm(l4, t, u2) {
      return u2 = u2.ownerDocument.defaultView, { rect: l4, abs: t.position === "absolute" || t.position === "fixed", clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px", view: 0 <= l4.bottom && 0 <= l4.right && l4.top <= u2.innerHeight && l4.left <= u2.innerWidth };
    }
    function Mi(l4) {
      var t = l4.getBoundingClientRect(), u2 = getComputedStyle(l4);
      return Hm(t, u2, l4);
    }
    function xg(l4) {
      var t = l4.getBoundingClientRect();
      t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
      var u2 = getComputedStyle(l4);
      return Hm(t, u2, l4);
    }
    function Lg(l4) {
      return l4.documentElement.clientHeight;
    }
    function pg(l4) {
      this.addEventListener("load", l4), this.addEventListener("error", l4);
    }
    function Kg(l4, t, u2, a2, n2, e3, f, c, i3) {
      var y2 = t.nodeType === 9 ? t : t.ownerDocument;
      try {
        var g2 = y2.startViewTransition({ update: function() {
          var o5 = y2.defaultView, h2 = o5.navigation && o5.navigation.transition, s = y2.fonts.status;
          a2();
          var b3 = [];
          if (s === "loaded" && (Lg(y2), y2.fonts.status === "loading" && b3.push(y2.fonts.ready)), s = b3.length, l4 !== null) for (var D2 = l4.suspenseyImages, m2 = 0, v = 0; v < D2.length; v++) {
            var d2 = D2[v];
            if (!d2.complete) {
              var S2 = d2.getBoundingClientRect();
              if (0 < S2.bottom && 0 < S2.right && S2.top < o5.innerHeight && S2.left < o5.innerWidth) {
                if (m2 += Lm(d2), m2 > Ce) {
                  b3.length = s;
                  break;
                }
                d2 = new Promise(pg.bind(d2)), b3.push(d2);
              }
            }
          }
          if (0 < b3.length) return o5 = Promise.race([Promise.all(b3), new Promise(function(z2) {
            return setTimeout(z2, 500);
          })]).then(n2, n2), (h2 ? Promise.allSettled([h2.finished, o5]) : o5).then(e3, e3);
          if (n2(), h2) return h2.finished.then(e3, e3);
          e3();
        }, types: u2 });
        y2.__reactViewTransition = g2;
        var T2 = [];
        return g2.ready.then(function() {
          for (var o5 = y2.documentElement.getAnimations({ subtree: true }), h2 = 0; h2 < o5.length; h2++) {
            var s = o5[h2], b3 = s.effect, D2 = b3.pseudoElement;
            if (D2 != null && D2.startsWith("::view-transition")) {
              T2.push(s), s = b3.getKeyframes();
              for (var m2 = D2 = void 0, v = true, d2 = 0; d2 < s.length; d2++) {
                var S2 = s[d2], z2 = S2.width;
                if (D2 === void 0) D2 = z2;
                else if (D2 !== z2) {
                  v = false;
                  break;
                }
                if (z2 = S2.height, m2 === void 0) m2 = z2;
                else if (m2 !== z2) {
                  v = false;
                  break;
                }
                delete S2.width, delete S2.height, S2.transform === "none" && delete S2.transform;
              }
              v && D2 !== void 0 && m2 !== void 0 && (b3.setKeyframes(s), v = getComputedStyle(b3.target, b3.pseudoElement), v.width !== D2 || v.height !== m2) && (v = s[0], v.width = D2, v.height = m2, v = s[s.length - 1], v.width = D2, v.height = m2, b3.setKeyframes(s));
            }
          }
          f();
        }, function(o5) {
          y2.__reactViewTransition === g2 && (y2.__reactViewTransition = null);
          try {
            typeof o5 == "object" && o5 !== null && o5.name === "InvalidStateError" && (o5.message === "View transition was skipped because document visibility state is hidden." || o5.message === "Skipping view transition because document visibility state has become hidden." || o5.message === "Skipping view transition because viewport size changed." || o5.message === "Transition was aborted because of invalid state") && (o5 = null), o5 !== null && i3(o5);
          } finally {
            a2(), n2(), f();
          }
        }), g2.finished.finally(function() {
          for (var o5 = 0; o5 < T2.length; o5++) T2[o5].cancel();
          y2.__reactViewTransition === g2 && (y2.__reactViewTransition = null), c();
        }), g2;
      } catch {
        return a2(), n2(), f(), null;
      }
    }
    function Ou(l4, t) {
      this._scope = document.documentElement, this._selector = "::view-transition-" + l4 + "(" + t + ")";
    }
    Ou.prototype.animate = function(l4, t) {
      return t = typeof t == "number" ? { duration: t } : L({}, t), t.pseudoElement = this._selector, this._scope.animate(l4, t);
    };
    Ou.prototype.getAnimations = function() {
      for (var l4 = this._scope, t = this._selector, u2 = l4.getAnimations({ subtree: true }), a2 = [], n2 = 0; n2 < u2.length; n2++) {
        var e3 = u2[n2].effect;
        e3 !== null && e3.target === l4 && e3.pseudoElement === t && a2.push(u2[n2]);
      }
      return a2;
    };
    Ou.prototype.getComputedStyle = function() {
      return getComputedStyle(this._scope, this._selector);
    };
    function Rm(l4) {
      return { name: l4, group: new Ou("group", l4), imagePair: new Ou("image-pair", l4), old: new Ou("old", l4), new: new Ou("new", l4) };
    }
    function Ll(l4) {
      this._fragmentFiber = l4, this._observers = this._eventListeners = null;
    }
    Ll.prototype.addEventListener = function(l4, t, u2) {
      var a2 = null, n2 = null;
      if (!(u2 != null && typeof u2 != "boolean" && (a2 = u2.signal || null, a2 !== null && a2.aborted))) {
        this._eventListeners === null && (this._eventListeners = []);
        var e3 = this._eventListeners;
        if (Ym(e3, l4, t, u2) === -1) {
          var f = this, c = t;
          u2 != null && typeof u2 != "boolean" && u2.once === true && (c = function(i3) {
            f.removeEventListener(l4, t, u2), typeof t == "function" ? t.call(this, i3) : t.handleEvent(i3);
          }), a2 !== null && (n2 = f.removeEventListener.bind(f, l4, t, u2), a2.addEventListener("abort", n2, { once: true }), n2 = a2.removeEventListener.bind(a2, "abort", n2)), a2 = Ma(u2), e3.push({ type: l4, listener: t, optionsOrUseCapture: u2, attachedListener: c, cleanup: n2 }), Hl(this._fragmentFiber.child, false, Jg, l4, c, a2);
        }
        this._eventListeners = e3;
      }
    };
    function Jg(l4, t, u2, a2) {
      return el(l4).addEventListener(t, u2, a2), false;
    }
    Ll.prototype.removeEventListener = function(l4, t, u2) {
      var a2 = this._eventListeners;
      if (a2 !== null && (t = Ym(a2, l4, t, u2), t !== -1)) {
        var n2 = a2[t];
        u2 = n2.attachedListener;
        var e3 = n2.cleanup;
        n2 = Ma(n2.optionsOrUseCapture), Hl(this._fragmentFiber.child, false, wg, l4, u2, n2), a2.splice(t, 1), e3 !== null && e3();
      }
    };
    function wg(l4, t, u2, a2) {
      return el(l4).removeEventListener(t, u2, a2), false;
    }
    function Ma(l4) {
      return l4 != null && typeof l4 != "boolean" && (l4.once === true || l4.signal instanceof AbortSignal) ? { capture: l4.capture, passive: l4.passive } : l4;
    }
    function qv(l4) {
      return l4 == null ? "c=0" : typeof l4 == "boolean" ? "c=" + (l4 ? "1" : "0") : "c=" + (l4.capture ? "1" : "0");
    }
    function Ym(l4, t, u2, a2) {
      if (l4.length === 0) return -1;
      a2 = qv(a2);
      for (var n2 = 0; n2 < l4.length; n2++) {
        var e3 = l4[n2];
        if (e3.type === t && e3.listener === u2 && qv(e3.optionsOrUseCapture) === a2) return n2;
      }
      return -1;
    }
    Ll.prototype.dispatchEvent = function(l4) {
      var t = Gu(this._fragmentFiber);
      if (t === null) return true;
      t = el(t);
      var u2 = this._eventListeners;
      if (u2 !== null && 0 < u2.length || !l4.bubbles) {
        var a2 = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
        if (u2) for (var n2 = 0; n2 < u2.length; n2++) {
          var e3 = u2[n2];
          a2.addEventListener(e3.type, e3.attachedListener, Ma(e3.optionsOrUseCapture));
        }
        if (t.appendChild(a2), l4 = a2.dispatchEvent(l4), u2) for (n2 = 0; n2 < u2.length; n2++) e3 = u2[n2], a2.removeEventListener(e3.type, e3.attachedListener, Ma(e3.optionsOrUseCapture));
        return t.removeChild(a2), l4;
      }
      return t.dispatchEvent(l4);
    };
    Ll.prototype.focus = function(l4) {
      Hl(this._fragmentFiber.child, true, qm, l4, void 0, void 0);
    };
    function qm(l4, t) {
      return l4.tag === 6 ? false : (l4 = el(l4), eS(l4, t));
    }
    Ll.prototype.focusLast = function(l4) {
      var t = [];
      Hl(this._fragmentFiber.child, true, D0, t, void 0, void 0);
      for (var u2 = t.length - 1; 0 <= u2 && !qm(t[u2], l4); u2--) ;
    };
    function D0(l4, t) {
      return t.push(l4), false;
    }
    Ll.prototype.blur = function() {
      var l4 = Gu(this._fragmentFiber);
      l4 !== null && (l4 = el(l4), l4 = Nn(l4).activeElement, l4 !== null && Hl(this._fragmentFiber.child, false, Wg, l4, void 0, void 0));
    };
    function Wg(l4, t) {
      return l4.tag === 6 ? false : (l4 = el(l4), l4 === t || l4.contains(t) ? (t.blur(), true) : false);
    }
    Ll.prototype.observeUsing = function(l4) {
      this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(l4), Hl(this._fragmentFiber.child, false, Fg, l4, void 0, void 0);
    };
    function Fg(l4, t) {
      return l4.tag === 6 || (l4 = el(l4), t.observe(l4)), false;
    }
    Ll.prototype.unobserveUsing = function(l4) {
      var t = this._observers;
      if (t !== null && t.has(l4)) {
        t.delete(l4), Hl(this._fragmentFiber.child, false, $g, l4, void 0, void 0);
        for (var u2 = t = 0; u2 < at2.length; u2++) {
          var a2 = at2[u2];
          a2.fragmentInstance === this && a2.observer === l4 ? l4.unobserve(a2.instance) : at2[t++] = a2;
        }
        at2.length = t;
      }
    };
    function $g(l4, t) {
      return l4.tag === 6 || (l4 = el(l4), t.unobserve(l4)), false;
    }
    var at2 = [], bc = false;
    function Ig(l4, t, u2) {
      at2.push({ fragmentInstance: l4, observer: t, instance: u2 }), bc || (bc = true, fS(function() {
        bc = false;
        var a2 = at2;
        at2 = [];
        for (var n2 = 0; n2 < a2.length; n2++) {
          var e3 = a2[n2];
          e3.observer.unobserve(e3.instance);
        }
      }));
    }
    Ll.prototype.getClientRects = function() {
      var l4 = [];
      return Hl(this._fragmentFiber.child, false, kg, l4, void 0, void 0), l4;
    };
    function kg(l4, t) {
      if (l4.tag === 6) {
        l4 = l4.stateNode;
        var u2 = l4.ownerDocument.createRange();
        u2.selectNodeContents(l4), t.push.apply(t, u2.getClientRects());
      } else l4 = el(l4), t.push.apply(t, l4.getClientRects());
      return false;
    }
    Ll.prototype.getRootNode = function(l4) {
      var t = Gu(this._fragmentFiber);
      return t === null ? this : el(t).getRootNode(l4);
    };
    Ll.prototype.compareDocumentPosition = function(l4) {
      var t = Gu(this._fragmentFiber);
      if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var u2 = [];
      Hl(this._fragmentFiber.child, false, D0, u2, void 0, void 0);
      var a2 = el(t);
      if (u2.length === 0) {
        if (u2 = a2, d1(this._fragmentFiber)) {
          l: {
            for (t = this._fragmentFiber.return; t !== null; ) {
              if (t.tag === 4) {
                t = t.stateNode.containerInfo;
                break l;
              }
              if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
              t = t.return;
            }
            t = null;
          }
          t != null && (u2 = t);
        }
        t = this._fragmentFiber;
        var n2 = a2 = u2.compareDocumentPosition(l4);
        return u2 === l4 ? n2 = Node.DOCUMENT_POSITION_CONTAINS : a2 & Node.DOCUMENT_POSITION_CONTAINED_BY && (u2 = ty(t)[1], u2 === null ? n2 = Node.DOCUMENT_POSITION_PRECEDING : (l4 = el(u2).compareDocumentPosition(l4), n2 = l4 === 0 || l4 & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), n2 |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
      }
      t = el(u2[0]), n2 = el(u2[u2.length - 1]);
      var e3 = d1(this._fragmentFiber) ? t.parentElement : a2;
      if (e3 == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      a2 = e3.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, e3 = e3.compareDocumentPosition(n2) & Node.DOCUMENT_POSITION_CONTAINED_BY;
      var f = t.compareDocumentPosition(l4), c = n2.compareDocumentPosition(l4), i3 = f & Node.DOCUMENT_POSITION_CONTAINED_BY || c & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return c = a2 && e3 && f & Node.DOCUMENT_POSITION_FOLLOWING && c & Node.DOCUMENT_POSITION_PRECEDING, t = a2 && t === l4 || e3 && n2 === l4 || i3 || c ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a2 && t === l4 || !e3 && n2 === l4 ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : f, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Pg(t, this._fragmentFiber, u2[0], u2[u2.length - 1], l4) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    };
    function Pg(l4, t, u2, a2, n2) {
      var e3 = bu(n2);
      if (l4 & Node.DOCUMENT_POSITION_CONTAINED_BY) {
        if (u2 = !!e3) l: {
          for (; e3 !== null; ) {
            if (e3.tag === 7 && (e3 === t || e3.alternate === t)) {
              u2 = true;
              break l;
            }
            e3 = e3.return;
          }
          u2 = false;
        }
        return u2;
      }
      if (l4 & Node.DOCUMENT_POSITION_CONTAINS) {
        if (e3 === null) return e3 = n2.ownerDocument, n2 === e3 || n2 === e3.documentElement || n2 === e3.body;
        l: {
          for (e3 = t, t = Gu(t); e3 !== null; ) {
            if (!(e3.tag !== 5 && e3.tag !== 3 && e3.tag !== 27 || e3 !== t && e3.alternate !== t)) {
              e3 = true;
              break l;
            }
            e3 = e3.return;
          }
          e3 = false;
        }
        return e3;
      }
      return l4 & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!e3) && !(t = e3 === u2) && (t = Ac(u2, e3, h1), t === null ? t = false : (Hl(t, true, rd, e3, u2), e3 = Iu, Iu = null, t = e3 !== null)), t) : l4 & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!e3) && !(t = e3 === a2) && (t = Ac(a2, e3, h1), t === null ? t = false : (Hl(t, true, Cd, e3, a2), e3 = Iu, _c = Iu = null, t = e3 !== null)), t) : false;
    }
    function Bv(l4, t) {
      var u2 = l4.ownerDocument.createRange();
      u2.selectNodeContents(l4), l4 = u2.getBoundingClientRect(), window.scrollTo(window.scrollX + l4.left, t ? window.scrollY + l4.top : window.scrollY + l4.bottom - window.innerHeight);
    }
    Ll.prototype.scrollIntoView = function(l4) {
      if (typeof l4 == "object") throw Error(E2(566));
      var t = [];
      Hl(this._fragmentFiber.child, false, D0, t, void 0, void 0);
      var u2 = l4 !== false;
      if (t.length === 0) {
        var a2 = ty(this._fragmentFiber);
        if (a2 = u2 ? a2[1] || a2[0] || Gu(this._fragmentFiber) : a2[0] || a2[1], a2 === null) return;
        if (a2.tag === 6) {
          l4 = el(a2), Bv(l4, u2);
          return;
        }
        if (a2 = el(a2), a2.nodeType !== 9) {
          if (a2.nodeType === 11) {
            u2 = "host" in a2 ? a2.host : null, u2 !== null && u2.scrollIntoView(l4);
            return;
          }
          a2.scrollIntoView(l4);
        }
      }
      for (a2 = u2 ? t.length - 1 : 0; a2 !== (u2 ? -1 : t.length); ) {
        var n2 = t[a2];
        n2.tag === 6 ? (n2 = el(n2), Bv(n2, u2)) : el(n2).scrollIntoView(l4), a2 += u2 ? -1 : 1;
      }
    };
    function lS(l4, t) {
      return l4 = el(l4), Bm(l4, t), false;
    }
    function Bm(l4, t) {
      l4.reactFragments == null && (l4.reactFragments = /* @__PURE__ */ new Set()), l4.reactFragments.add(t);
    }
    function Gm(l4, t) {
      var u2 = t._eventListeners;
      if (u2 !== null) for (var a2 = 0; a2 < u2.length; a2++) {
        var n2 = u2[a2];
        l4.addEventListener(n2.type, n2.attachedListener, Ma(n2.optionsOrUseCapture));
      }
      l4.nodeType !== 3 && (u2 = t._observers, u2 !== null && u2.forEach(function(e3) {
        for (var f = 0, c = 0; c < at2.length; c++) {
          var i3 = at2[c];
          (i3.fragmentInstance !== t || i3.observer !== e3 || i3.instance !== l4) && (at2[f++] = i3);
        }
        at2.length = f, e3.observe(l4);
      }), Bm(l4, t));
    }
    function tS(l4, t) {
      var u2 = t._eventListeners;
      if (u2 !== null) for (var a2 = 0; a2 < u2.length; a2++) {
        var n2 = u2[a2];
        l4.removeEventListener(n2.type, n2.attachedListener, Ma(n2.optionsOrUseCapture));
      }
      l4.nodeType !== 3 && (u2 = t._observers, u2 !== null && u2.forEach(function(e3) {
        typeof e3.rootMargin == "string" ? Ig(t, e3, l4) : e3.unobserve(l4);
      }), l4.reactFragments != null && l4.reactFragments.delete(t));
    }
    function Ui(l4) {
      var t = l4.firstChild;
      for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
        var u2 = t;
        switch (t = t.nextSibling, u2.nodeName) {
          case "HTML":
          case "HEAD":
          case "BODY":
            Ui(u2), yf(u2);
            continue;
          case "SCRIPT":
          case "STYLE":
            continue;
          case "LINK":
            if (u2.rel.toLowerCase() === "stylesheet") continue;
        }
        l4.removeChild(u2);
      }
    }
    function uS(l4, t, u2, a2) {
      for (; l4.nodeType === 1; ) {
        var n2 = u2;
        if (l4.nodeName.toLowerCase() !== t.toLowerCase()) {
          if (!a2 && (l4.nodeName !== "INPUT" || l4.type !== "hidden")) break;
        } else if (a2) {
          if (!l4[qn]) switch (t) {
            case "meta":
              if (!l4.hasAttribute("itemprop")) break;
              return l4;
            case "link":
              if (e3 = l4.getAttribute("rel"), e3 === "stylesheet" && l4.hasAttribute("data-precedence")) break;
              if (e3 !== n2.rel || l4.getAttribute("href") !== (n2.href == null || n2.href === "" ? null : n2.href) || l4.getAttribute("crossorigin") !== (n2.crossOrigin == null ? null : n2.crossOrigin) || l4.getAttribute("title") !== (n2.title == null ? null : n2.title)) break;
              return l4;
            case "style":
              if (l4.hasAttribute("data-precedence")) break;
              return l4;
            case "script":
              if (e3 = l4.getAttribute("src"), (e3 !== (n2.src == null ? null : n2.src) || l4.getAttribute("type") !== (n2.type == null ? null : n2.type) || l4.getAttribute("crossorigin") !== (n2.crossOrigin == null ? null : n2.crossOrigin)) && e3 && l4.hasAttribute("async") && !l4.hasAttribute("itemprop")) break;
              return l4;
            default:
              return l4;
          }
        } else if (t === "input" && l4.type === "hidden") {
          var e3 = n2.name == null ? null : "" + n2.name;
          if (n2.type === "hidden" && l4.getAttribute("name") === e3) return l4;
        } else return l4;
        if (l4 = kl(l4.nextSibling), l4 === null) break;
      }
      return null;
    }
    function aS(l4, t, u2) {
      if (t === "") return null;
      for (; l4.nodeType !== 3; ) if ((l4.nodeType !== 1 || l4.nodeName !== "INPUT" || l4.type !== "hidden") && !u2 || (l4 = kl(l4.nextSibling), l4 === null)) return null;
      return l4;
    }
    function Xm(l4, t) {
      for (; l4.nodeType !== 8; ) if ((l4.nodeType !== 1 || l4.nodeName !== "INPUT" || l4.type !== "hidden") && !t || (l4 = kl(l4.nextSibling), l4 === null)) return null;
      return l4;
    }
    function ri(l4) {
      return l4.data === "$?" || l4.data === "$~";
    }
    function M0(l4) {
      return l4.data === "$!" || l4.data === "$?" && l4.ownerDocument.readyState !== "loading";
    }
    function nS(l4, t) {
      var u2 = l4.ownerDocument;
      if (l4.data === "$~") l4._reactRetry = t;
      else if (l4.data !== "$?" || u2.readyState !== "loading") t();
      else {
        var a2 = function() {
          t(), u2.removeEventListener("DOMContentLoaded", a2);
        };
        u2.addEventListener("DOMContentLoaded", a2), l4._reactRetry = a2;
      }
    }
    function kl(l4) {
      for (; l4 != null; l4 = l4.nextSibling) {
        var t = l4.nodeType;
        if (t === 1 || t === 3) break;
        if (t === 8) {
          if (t = l4.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
          if (t === "/$" || t === "/&") return null;
        }
      }
      return l4;
    }
    var Ci = null;
    function Gv(l4) {
      l4 = l4.nextSibling;
      for (var t = 0; l4; ) {
        if (l4.nodeType === 8) {
          var u2 = l4.data;
          if (u2 === "/$" || u2 === "/&") {
            if (t === 0) return kl(l4.nextSibling);
            t--;
          } else u2 !== "$" && u2 !== "$!" && u2 !== "$?" && u2 !== "$~" && u2 !== "&" || t++;
        }
        l4 = l4.nextSibling;
      }
      return null;
    }
    function Xv(l4) {
      l4 = l4.previousSibling;
      for (var t = 0; l4; ) {
        if (l4.nodeType === 8) {
          var u2 = l4.data;
          if (u2 === "$" || u2 === "$!" || u2 === "$?" || u2 === "$~" || u2 === "&") {
            if (t === 0) return l4;
            t--;
          } else u2 !== "/$" && u2 !== "/&" || t++;
        }
        l4 = l4.previousSibling;
      }
      return null;
    }
    function eS(l4, t) {
      function u2() {
        a2 = true;
      }
      if (l4.ownerDocument.activeElement === l4) return true;
      var a2 = false;
      try {
        l4.ownerDocument.addEventListener("focus", u2, true), (l4.focus || HTMLElement.prototype.focus).call(l4, t);
      } finally {
        l4.ownerDocument.removeEventListener("focus", u2, true);
      }
      return a2;
    }
    function fS(l4) {
      Hv(function() {
        Hv(function(t) {
          return l4(t);
        });
      });
    }
    function Qm(l4, t, u2) {
      switch (t = Nn(u2), l4) {
        case "html":
          if (l4 = t.documentElement, !l4) throw Error(E2(452));
          return l4;
        case "head":
          if (l4 = t.head, !l4) throw Error(E2(453));
          return l4;
        case "body":
          if (l4 = t.body, !l4) throw Error(E2(454));
          return l4;
        default:
          throw Error(E2(451));
      }
    }
    function jm(l4, t, u2) {
      for (var a2 in u2) {
        var n2 = u2[a2];
        u2.hasOwnProperty(a2) && n2 != null && j2(l4, t, a2, null, Bg, n2);
      }
      u2.dangerouslySetInnerHTML != null && (l4.textContent = ""), l4.onclick === ht2 && (l4.onclick = null), yf(l4);
    }
    function Oc(l4) {
      for (var t = l4.attributes; t.length; ) l4.removeAttributeNode(t[0]);
      yf(l4);
    }
    var Pl = /* @__PURE__ */ new Map(), Qv = /* @__PURE__ */ new Set();
    function Dn(l4) {
      if (typeof l4.getRootNode == "function") {
        var t = l4.getRootNode();
        if (t.nodeType === 9 || t.nodeType === 11) return t;
      }
      return l4.nodeType === 9 ? l4 : l4.ownerDocument;
    }
    var Xt = G2.d;
    G2.d = { f: cS, r: iS, D: vS, C: yS, L: oS, m: mS, X: hS, S: dS, M: gS };
    function cS() {
      var l4 = Xt.f(), t = Af();
      return l4 || t;
    }
    function iS(l4) {
      var t = Ya(l4);
      t !== null && t.tag === 5 && t.type === "form" ? _o(t) : Xt.r(l4);
    }
    var Xa = typeof document > "u" ? null : document;
    function Vm(l4, t, u2) {
      var a2 = Xa;
      if (a2 && typeof t == "string" && t) {
        var n2 = Fl(t);
        n2 = 'link[rel="' + l4 + '"][href="' + n2 + '"]', typeof u2 == "string" && (n2 += '[crossorigin="' + u2 + '"]'), Qv.has(n2) || (Qv.add(n2), l4 = { rel: l4, crossOrigin: u2, href: t }, a2.querySelector(n2) === null && (t = a2.createElement("link"), Sl(t, "link", l4), vl(t), a2.head.appendChild(t)));
      }
    }
    function vS(l4) {
      Xt.D(l4), Vm("dns-prefetch", l4, null);
    }
    function yS(l4, t) {
      Xt.C(l4, t), Vm("preconnect", l4, t);
    }
    function oS(l4, t, u2) {
      Xt.L(l4, t, u2);
      var a2 = Xa;
      if (a2 && l4 && t) {
        var n2 = 'link[rel="preload"][as="' + Fl(t) + '"]';
        t === "image" && u2 && u2.imageSrcSet ? (n2 += '[imagesrcset="' + Fl(u2.imageSrcSet) + '"]', typeof u2.imageSizes == "string" && (n2 += '[imagesizes="' + Fl(u2.imageSizes) + '"]')) : n2 += '[href="' + Fl(l4) + '"]';
        var e3 = n2;
        switch (t) {
          case "style":
            e3 = Ua(l4);
            break;
          case "script":
            e3 = Qa(l4);
        }
        if (!(Pl.has(e3) || (l4 = L({ rel: "preload", href: t === "image" && u2 && u2.imageSrcSet ? void 0 : l4, as: t }, u2), Pl.set(e3, l4), a2.querySelector(n2) !== null || t === "style" && a2.querySelector(Vn(e3)) || t === "script" && a2.querySelector(Zn(e3))))) {
          var f = a2.createElement("link");
          Sl(f, "link", l4), t === "style" && (f[Xe2] = true, f.onload = f.onerror = function() {
            hy(f);
          }), vl(f), a2.head.appendChild(f);
        }
      }
    }
    function mS(l4, t) {
      Xt.m(l4, t);
      var u2 = Xa;
      if (u2 && l4) {
        var a2 = t && typeof t.as == "string" ? t.as : "script", n2 = 'link[rel="modulepreload"][as="' + Fl(a2) + '"][href="' + Fl(l4) + '"]', e3 = n2;
        switch (a2) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            e3 = Qa(l4);
        }
        if (!Pl.has(e3) && (l4 = L({ rel: "modulepreload", href: l4 }, t), Pl.set(e3, l4), u2.querySelector(n2) === null)) {
          switch (a2) {
            case "audioworklet":
            case "paintworklet":
            case "serviceworker":
            case "sharedworker":
            case "worker":
            case "script":
              if (u2.querySelector(Zn(e3))) return;
          }
          a2 = u2.createElement("link"), Sl(a2, "link", l4), vl(a2), u2.head.appendChild(a2);
        }
      }
    }
    function dS(l4, t, u2) {
      Xt.S(l4, t, u2);
      var a2 = Xa;
      if (a2 && l4) {
        var n2 = va(a2).hoistableStyles, e3 = Ua(l4);
        t = t || "default";
        var f = n2.get(e3);
        if (!f) {
          var c = { loading: 0, preload: null };
          if (f = a2.querySelector(Vn(e3))) c.loading = 5;
          else {
            l4 = L({ rel: "stylesheet", href: l4, "data-precedence": t }, u2), (u2 = Pl.get(e3)) && U0(l4, u2);
            var i3 = f = a2.createElement("link");
            vl(i3), Sl(i3, "link", l4), i3._p = new Promise(function(y2, g2) {
              i3.onload = y2, i3.onerror = g2;
            }), i3.addEventListener("load", function() {
              c.loading |= 1;
            }), i3.addEventListener("error", function() {
              c.loading |= 2;
            }), c.loading |= 4, Ue2(f, t, a2);
          }
          f = { type: "stylesheet", instance: f, count: 1, state: c }, n2.set(e3, f);
        }
      }
    }
    function hS(l4, t) {
      Xt.X(l4, t);
      var u2 = Xa;
      if (u2 && l4) {
        var a2 = va(u2).hoistableScripts, n2 = Qa(l4), e3 = a2.get(n2);
        e3 || (e3 = u2.querySelector(Zn(n2)), e3 || (l4 = L({ src: l4, async: true }, t), (t = Pl.get(n2)) && r0(l4, t), e3 = u2.createElement("script"), vl(e3), Sl(e3, "link", l4), u2.head.appendChild(e3)), e3 = { type: "script", instance: e3, count: 1, state: null }, a2.set(n2, e3));
      }
    }
    function gS(l4, t) {
      Xt.M(l4, t);
      var u2 = Xa;
      if (u2 && l4) {
        var a2 = va(u2).hoistableScripts, n2 = Qa(l4), e3 = a2.get(n2);
        e3 || (e3 = u2.querySelector(Zn(n2)), e3 || (l4 = L({ src: l4, async: true, type: "module" }, t), (t = Pl.get(n2)) && r0(l4, t), e3 = u2.createElement("script"), vl(e3), Sl(e3, "link", l4), u2.head.appendChild(e3)), e3 = { type: "script", instance: e3, count: 1, state: null }, a2.set(n2, e3));
      }
    }
    function jv(l4, t, u2, a2) {
      var n2 = (n2 = Pt2.current) ? Dn(n2) : null;
      if (!n2) throw Error(E2(446));
      switch (l4) {
        case "meta":
        case "title":
          return null;
        case "style":
          return typeof u2.precedence == "string" && typeof u2.href == "string" ? (u2 = Ua(u2.href), t = va(n2).hoistableStyles, a2 = t.get(u2), a2 || (a2 = { type: "style", instance: null, count: 0, state: null }, t.set(u2, a2)), a2) : { type: "void", instance: null, count: 0, state: null };
        case "link":
          if (u2.rel === "stylesheet" && typeof u2.href == "string" && typeof u2.precedence == "string") {
            l4 = Ua(u2.href);
            var e3 = va(n2).hoistableStyles, f = e3.get(l4);
            if (f || (n2 = n2.ownerDocument || n2, f = { type: "stylesheet", instance: null, count: 0, state: { loading: 0, preload: null } }, e3.set(l4, f), (e3 = n2.querySelector(Vn(l4))) ? e3._p || (f.instance = e3, f.state.loading = 5) : (e3 = Pl.get(l4), e3 || (e3 = { rel: "preload", as: "style", href: u2.href, crossOrigin: u2.crossOrigin, integrity: u2.integrity, media: u2.media, hrefLang: u2.hrefLang, referrerPolicy: u2.referrerPolicy }, Pl.set(l4, e3)), SS(n2, l4, e3, f.state))), t && a2 === null) throw Error(E2(528, ""));
            return f;
          }
          if (t && a2 !== null) throw Error(E2(529, ""));
          return null;
        case "script":
          return t = u2.async, u2 = u2.src, typeof u2 == "string" && t && typeof t != "function" && typeof t != "symbol" ? (u2 = Qa(u2), t = va(n2).hoistableScripts, a2 = t.get(u2), a2 || (a2 = { type: "script", instance: null, count: 0, state: null }, t.set(u2, a2)), a2) : { type: "void", instance: null, count: 0, state: null };
        default:
          throw Error(E2(444, l4));
      }
    }
    function Ua(l4) {
      return 'href="' + Fl(l4) + '"';
    }
    function Vn(l4) {
      return 'link[rel="stylesheet"][' + l4 + "]";
    }
    function Zm(l4) {
      return L({}, l4, { "data-precedence": l4.precedence, precedence: null });
    }
    function SS(l4, t, u2, a2) {
      if (t = l4.querySelector('link[rel="preload"][as="style"][' + t + "]")) {
        if (t[Xe2] !== true) {
          a2.loading = 1;
          return;
        }
      } else t = l4.createElement("link"), t[Xe2] = true, t.onload = t.onerror = hy.bind(null, t), Sl(t, "link", u2), vl(t), l4.head.appendChild(t);
      a2.preload = t, t.addEventListener("load", function() {
        return a2.loading |= 1;
      }), t.addEventListener("error", function() {
        return a2.loading |= 2;
      });
    }
    function Qa(l4) {
      return '[src="' + Fl(l4) + '"]';
    }
    function Zn(l4) {
      return "script[async]" + l4;
    }
    function Vv(l4, t, u2) {
      if (t.count++, t.instance === null) switch (t.type) {
        case "style":
          var a2 = l4.querySelector('style[data-href~="' + Fl(u2.href) + '"]');
          if (a2) return t.instance = a2, vl(a2), a2;
          var n2 = L({}, u2, { "data-href": u2.href, "data-precedence": u2.precedence, href: null, precedence: null });
          return a2 = (l4.ownerDocument || l4).createElement("style"), vl(a2), Sl(a2, "style", n2), Ue2(a2, u2.precedence, l4), t.instance = a2;
        case "stylesheet":
          n2 = Ua(u2.href);
          var e3 = l4.querySelector(Vn(n2));
          if (e3) return t.state.loading |= 4, t.instance = e3, vl(e3), e3;
          a2 = Zm(u2), (n2 = Pl.get(n2)) && U0(a2, n2), e3 = (l4.ownerDocument || l4).createElement("link"), vl(e3);
          var f = e3;
          return f._p = new Promise(function(c, i3) {
            f.onload = c, f.onerror = i3;
          }), Sl(e3, "link", a2), t.state.loading |= 4, Ue2(e3, u2.precedence, l4), t.instance = e3;
        case "script":
          return e3 = Qa(u2.src), (n2 = l4.querySelector(Zn(e3))) ? (t.instance = n2, vl(n2), n2) : (a2 = u2, (n2 = Pl.get(e3)) && (a2 = L({}, u2), r0(a2, n2)), l4 = l4.ownerDocument || l4, n2 = l4.createElement("script"), vl(n2), Sl(n2, "link", a2), l4.head.appendChild(n2), t.instance = n2);
        case "void":
          return null;
        default:
          throw Error(E2(443, t.type));
      }
      else t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a2 = t.instance, t.state.loading |= 4, Ue2(a2, u2.precedence, l4));
      return t.instance;
    }
    function Ue2(l4, t, u2) {
      for (var a2 = u2.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'), n2 = a2.length ? a2[a2.length - 1] : null, e3 = n2, f = 0; f < a2.length; f++) {
        var c = a2[f];
        if (c.dataset.precedence === t) e3 = c;
        else if (e3 !== n2) break;
      }
      e3 ? e3.parentNode.insertBefore(l4, e3.nextSibling) : (t = u2.nodeType === 9 ? u2.head : u2, t.insertBefore(l4, t.firstChild));
    }
    function U0(l4, t) {
      l4.crossOrigin == null && (l4.crossOrigin = t.crossOrigin), l4.referrerPolicy == null && (l4.referrerPolicy = t.referrerPolicy), l4.title == null && (l4.title = t.title);
    }
    function r0(l4, t) {
      l4.crossOrigin == null && (l4.crossOrigin = t.crossOrigin), l4.referrerPolicy == null && (l4.referrerPolicy = t.referrerPolicy), l4.integrity == null && (l4.integrity = t.integrity);
    }
    var re = null;
    function Zv(l4, t, u2) {
      if (re === null) {
        var a2 = /* @__PURE__ */ new Map(), n2 = re = /* @__PURE__ */ new Map();
        n2.set(u2, a2);
      } else n2 = re, a2 = n2.get(u2), a2 || (a2 = /* @__PURE__ */ new Map(), n2.set(u2, a2));
      if (a2.has(l4)) return a2;
      for (a2.set(l4, null), u2 = u2.getElementsByTagName(l4), n2 = 0; n2 < u2.length; n2++) {
        var e3 = u2[n2];
        if (!(e3[qn] || e3[ml] || l4 === "link" && e3.getAttribute("rel") === "stylesheet") && e3.namespaceURI !== "http://www.w3.org/2000/svg") {
          var f = e3.getAttribute(t) || "";
          f = l4 + f;
          var c = a2.get(f);
          c ? c.push(e3) : a2.set(f, [e3]);
        }
      }
      return a2;
    }
    function Hi(l4, t, u2) {
      l4 = l4.ownerDocument || l4, l4.head.insertBefore(u2, t === "title" ? l4.querySelector("head > title") : null);
    }
    function TS(l4, t, u2) {
      if (u2 === 1 || t.itemProp != null) return false;
      switch (l4) {
        case "meta":
        case "title":
          return true;
        case "style":
          if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
          return true;
        case "link":
          if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
          return t.rel === "stylesheet" ? (l4 = t.disabled, typeof t.precedence == "string" && l4 == null) : true;
        case "script":
          if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return true;
      }
      return false;
    }
    function xv(l4, t) {
      return l4 === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
    }
    function xm(l4) {
      return !(l4.type === "stylesheet" && (l4.state.loading & 3) === 0);
    }
    function Lm(l4) {
      return (l4.width || 100) * (l4.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
    }
    function Lv(l4, t) {
      typeof t.decode == "function" && (l4.imgCount++, t.complete || (l4.imgBytes += Lm(t), l4.suspenseyImages.push(t)), l4 = zS.bind(l4), t.decode().then(l4, l4));
    }
    function ES(l4, t, u2, a2) {
      if (u2.type === "stylesheet" && (typeof a2.media != "string" || matchMedia(a2.media).matches !== false) && (u2.state.loading & 4) === 0) {
        if (u2.instance === null) {
          var n2 = Ua(a2.href), e3 = t.querySelector(Vn(n2));
          if (e3) {
            t = e3._p, t !== null && typeof t == "object" && typeof t.then == "function" && (l4.count++, l4 = Mn.bind(l4), t.then(l4, l4)), u2.state.loading |= 4, u2.instance = e3, vl(e3);
            return;
          }
          e3 = t.ownerDocument || t, a2 = Zm(a2), (n2 = Pl.get(n2)) && U0(a2, n2), e3 = e3.createElement("link"), vl(e3);
          var f = e3;
          f._p = new Promise(function(c, i3) {
            f.onload = c, f.onerror = i3;
          }), Sl(e3, "link", a2), u2.instance = e3;
        }
        l4.stylesheets === null && (l4.stylesheets = /* @__PURE__ */ new Map()), l4.stylesheets.set(u2, t), (t = u2.state.preload) && (u2.state.loading & 3) === 0 && (l4.count++, u2 = Mn.bind(l4), t.addEventListener("load", u2), t.addEventListener("error", u2));
      }
    }
    var Ce = 0;
    function sS(l4, t) {
      return l4.stylesheets && l4.count === 0 && He2(l4, l4.stylesheets), 0 < l4.count || 0 < l4.imgCount ? function(u2) {
        var a2 = setTimeout(function() {
          if (l4.stylesheets && He2(l4, l4.stylesheets), l4.unsuspend) {
            var e3 = l4.unsuspend;
            l4.unsuspend = null, e3();
          }
        }, 6e4 + t);
        0 < l4.imgBytes && Ce === 0 && (Ce = 62500 * Xg());
        var n2 = setTimeout(function() {
          if (l4.waitingForImages = false, l4.count === 0 && (l4.stylesheets && He2(l4, l4.stylesheets), l4.unsuspend)) {
            var e3 = l4.unsuspend;
            l4.unsuspend = null, e3();
          }
        }, (l4.imgBytes > Ce ? 50 : 800) + t);
        return l4.unsuspend = u2, function() {
          l4.unsuspend = null, clearTimeout(a2), clearTimeout(n2);
        };
      } : null;
    }
    function pm(l4) {
      if (l4.count === 0 && (l4.imgCount === 0 || !l4.waitingForImages)) {
        if (l4.stylesheets) He2(l4, l4.stylesheets);
        else if (l4.unsuspend) {
          var t = l4.unsuspend;
          l4.unsuspend = null, t();
        }
      }
    }
    function Mn() {
      this.count--, pm(this);
    }
    function zS() {
      this.imgCount--, pm(this);
    }
    var ff = null;
    function He2(l4, t) {
      l4.stylesheets = null, l4.unsuspend !== null && (l4.count++, ff = /* @__PURE__ */ new Map(), t.forEach(bS, l4), ff = null, Mn.call(l4));
    }
    function bS(l4, t) {
      if (!(t.state.loading & 4)) {
        var u2 = ff.get(l4);
        if (u2) var a2 = u2.get(null);
        else {
          u2 = /* @__PURE__ */ new Map(), ff.set(l4, u2);
          for (var n2 = l4.querySelectorAll("link[data-precedence],style[data-precedence]"), e3 = 0; e3 < n2.length; e3++) {
            var f = n2[e3];
            (f.nodeName === "LINK" || f.getAttribute("media") !== "not all") && (u2.set(f.dataset.precedence, f), a2 = f);
          }
          a2 && u2.set(null, a2);
        }
        n2 = t.instance, f = n2.getAttribute("data-precedence"), e3 = u2.get(f) || a2, e3 === a2 && u2.set(null, n2), u2.set(f, n2), this.count++, a2 = Mn.bind(this), n2.addEventListener("load", a2), n2.addEventListener("error", a2), e3 ? e3.parentNode.insertBefore(n2, e3.nextSibling) : (l4 = l4.nodeType === 9 ? l4.head : l4, l4.insertBefore(n2, l4.firstChild)), t.state.loading |= 4;
      }
    }
    var ra = { $$typeof: dt2, Provider: null, Consumer: null, _currentValue: _u, _currentValue2: _u, _threadCount: 0 };
    function OS(l4, t, u2, a2, n2, e3, f, c, i3) {
      this.tag = 1, this.containerInfo = l4, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = $f(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = $f(0), this.hiddenUpdates = $f(null), this.identifierPrefix = a2, this.onUncaughtError = n2, this.onCaughtError = e3, this.onRecoverableError = f, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = i3, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
    }
    function Km(l4, t, u2, a2, n2, e3, f, c, i3, y2, g2, T2) {
      return l4 = new OS(l4, t, u2, f, i3, y2, g2, T2, c), t = 1, e3 === true && (t |= 24), e3 = rl(3, null, null, t), l4.current = e3, e3.stateNode = l4, t = Fi(), t.refCount++, l4.pooledCache = t, t.refCount++, e3.memoizedState = { element: a2, isDehydrated: u2, cache: t }, ki(e3), l4;
    }
    function Jm(l4) {
      return l4 ? (l4 = ea, l4) : ea;
    }
    function wm(l4, t, u2, a2, n2, e3) {
      n2 = Jm(n2), a2.context === null ? a2.context = n2 : a2.pendingContext = n2, a2 = tu(t), a2.payload = { element: u2 }, e3 = e3 === void 0 ? null : e3, e3 !== null && (a2.callback = e3), u2 = uu(l4, a2, t), u2 !== null && (Cl(u2, l4, t), nn(u2, l4, t));
    }
    function pv(l4, t) {
      if (l4 = l4.memoizedState, l4 !== null && l4.dehydrated !== null) {
        var u2 = l4.retryLane;
        l4.retryLane = u2 !== 0 && u2 < t ? u2 : t;
      }
    }
    function C0(l4, t) {
      pv(l4, t), (l4 = l4.alternate) && pv(l4, t);
    }
    function Wm(l4) {
      if (l4.tag === 13 || l4.tag === 31) {
        var t = ju(l4, 67108864);
        t !== null && Cl(t, l4, 67108864), C0(l4, 67108864);
      }
    }
    function Kv(l4) {
      if (l4.tag === 13 || l4.tag === 31) {
        var t = Zl();
        t = Xi(t);
        var u2 = ju(l4, t);
        u2 !== null && Cl(u2, l4, t), C0(l4, t);
      }
    }
    var Ca = true;
    function _S(l4, t, u2, a2) {
      var n2 = A.T;
      A.T = null;
      var e3 = G2.p;
      try {
        G2.p = 2, H0(l4, t, u2, a2);
      } finally {
        G2.p = e3, A.T = n2;
      }
    }
    function AS(l4, t, u2, a2) {
      var n2 = A.T;
      A.T = null;
      var e3 = G2.p;
      try {
        G2.p = 8, H0(l4, t, u2, a2);
      } finally {
        G2.p = e3, A.T = n2;
      }
    }
    function H0(l4, t, u2, a2) {
      if (Ca) {
        var n2 = Ri(a2);
        if (n2 === null) sc(l4, t, a2, cf, u2), Jv(l4, a2);
        else if (DS(n2, l4, t, u2, a2)) a2.stopPropagation();
        else if (Jv(l4, a2), t & 4 && -1 < NS.indexOf(l4)) {
          for (; n2 !== null; ) {
            var e3 = Ya(n2);
            if (e3 !== null) switch (e3.tag) {
              case 3:
                if (e3 = e3.stateNode, e3.current.memoizedState.isDehydrated) {
                  var f = Eu(e3.pendingLanes);
                  if (f !== 0) {
                    var c = e3;
                    for (c.pendingLanes |= 2, c.entangledLanes |= 2; f; ) {
                      var i3 = 1 << 31 - Vl(f);
                      c.entanglements[1] |= i3, f &= ~i3;
                    }
                    bt(e3), (B2 & 6) === 0 && (tf = Ql() + 500, jn(0, false));
                  }
                }
                break;
              case 31:
              case 13:
                c = ju(e3, 2), c !== null && Cl(c, e3, 2), Af(), C0(e3, 2);
            }
            if (e3 = Ri(a2), e3 === null && sc(l4, t, a2, cf, u2), e3 === n2) break;
            n2 = e3;
          }
          n2 !== null && a2.stopPropagation();
        } else sc(l4, t, a2, null, u2);
      }
    }
    function Ri(l4) {
      return l4 = Vi(l4), R0(l4);
    }
    var cf = null;
    function R0(l4) {
      if (cf = null, l4 = bu(l4), l4 !== null) {
        var t = Cn(l4);
        if (t === null) l4 = null;
        else {
          var u2 = t.tag;
          if (u2 === 13) {
            if (l4 = kv(t), l4 !== null) return l4;
            l4 = null;
          } else if (u2 === 31) {
            if (l4 = Pv(t), l4 !== null) return l4;
            l4 = null;
          } else if (u2 === 3) {
            if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
            l4 = null;
          } else t !== l4 && (l4 = null);
        }
      }
      return cf = l4, null;
    }
    function Fm(l4) {
      switch (l4) {
        case "beforetoggle":
        case "cancel":
        case "click":
        case "close":
        case "contextmenu":
        case "copy":
        case "cut":
        case "auxclick":
        case "dblclick":
        case "dragend":
        case "dragstart":
        case "drop":
        case "focusin":
        case "focusout":
        case "input":
        case "invalid":
        case "keydown":
        case "keypress":
        case "keyup":
        case "mousedown":
        case "mouseup":
        case "paste":
        case "pause":
        case "play":
        case "pointercancel":
        case "pointerdown":
        case "pointerup":
        case "ratechange":
        case "reset":
        case "seeked":
        case "submit":
        case "toggle":
        case "touchcancel":
        case "touchend":
        case "touchstart":
        case "volumechange":
        case "change":
        case "selectionchange":
        case "textInput":
        case "compositionstart":
        case "compositionend":
        case "compositionupdate":
        case "beforeblur":
        case "afterblur":
        case "beforeinput":
        case "blur":
        case "fullscreenchange":
        case "fullscreenerror":
        case "focus":
        case "hashchange":
        case "popstate":
        case "select":
        case "selectstart":
          return 2;
        case "drag":
        case "dragenter":
        case "dragexit":
        case "dragleave":
        case "dragover":
        case "mousemove":
        case "mouseout":
        case "mouseover":
        case "pointermove":
        case "pointerout":
        case "pointerover":
        case "resize":
        case "scroll":
        case "touchmove":
        case "wheel":
        case "mouseenter":
        case "mouseleave":
        case "pointerenter":
        case "pointerleave":
          return 8;
        case "message":
          switch (jd()) {
            case ey:
              return 2;
            case fy:
              return 8;
            case Ge2:
            case Vd:
              return 32;
            case cy:
              return 268435456;
            default:
              return 32;
          }
        default:
          return 32;
      }
    }
    var Yi = false, fu = null, cu = null, iu = null, Un = /* @__PURE__ */ new Map(), rn = /* @__PURE__ */ new Map(), Jt = [], NS = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
    function Jv(l4, t) {
      switch (l4) {
        case "focusin":
        case "focusout":
          fu = null;
          break;
        case "dragenter":
        case "dragleave":
          cu = null;
          break;
        case "mouseover":
        case "mouseout":
          iu = null;
          break;
        case "pointerover":
        case "pointerout":
          Un.delete(t.pointerId);
          break;
        case "gotpointercapture":
        case "lostpointercapture":
          rn.delete(t.pointerId);
      }
    }
    function wa(l4, t, u2, a2, n2, e3) {
      return l4 === null || l4.nativeEvent !== e3 ? (l4 = { blockedOn: t, domEventName: u2, eventSystemFlags: a2, nativeEvent: e3, targetContainers: [n2] }, t !== null && (t = Ya(t), t !== null && Wm(t)), l4) : (l4.eventSystemFlags |= a2, t = l4.targetContainers, n2 !== null && t.indexOf(n2) === -1 && t.push(n2), l4);
    }
    function DS(l4, t, u2, a2, n2) {
      switch (t) {
        case "focusin":
          return fu = wa(fu, l4, t, u2, a2, n2), true;
        case "dragenter":
          return cu = wa(cu, l4, t, u2, a2, n2), true;
        case "mouseover":
          return iu = wa(iu, l4, t, u2, a2, n2), true;
        case "pointerover":
          var e3 = n2.pointerId;
          return Un.set(e3, wa(Un.get(e3) || null, l4, t, u2, a2, n2)), true;
        case "gotpointercapture":
          return e3 = n2.pointerId, rn.set(e3, wa(rn.get(e3) || null, l4, t, u2, a2, n2)), true;
      }
      return false;
    }
    function $m(l4) {
      var t = bu(l4.target);
      if (t !== null) {
        var u2 = Cn(t);
        if (u2 !== null) {
          if (t = u2.tag, t === 13) {
            if (t = kv(u2), t !== null) {
              l4.blockedOn = t, E1(l4.priority, function() {
                Kv(u2);
              });
              return;
            }
          } else if (t === 31) {
            if (t = Pv(u2), t !== null) {
              l4.blockedOn = t, E1(l4.priority, function() {
                Kv(u2);
              });
              return;
            }
          } else if (t === 3 && u2.stateNode.current.memoizedState.isDehydrated) {
            l4.blockedOn = u2.tag === 3 ? u2.stateNode.containerInfo : null;
            return;
          }
        }
      }
      l4.blockedOn = null;
    }
    function Re(l4) {
      if (l4.blockedOn !== null) return false;
      for (var t = l4.targetContainers; 0 < t.length; ) {
        var u2 = Ri(l4.nativeEvent);
        if (u2 === null) {
          u2 = l4.nativeEvent;
          var a2 = new u2.constructor(u2.type, u2);
          Gc = a2, u2.target.dispatchEvent(a2), Gc = null;
        } else return t = Ya(u2), t !== null && Wm(t), l4.blockedOn = u2, false;
        t.shift();
      }
      return true;
    }
    function wv(l4, t, u2) {
      Re(l4) && u2.delete(t);
    }
    function MS() {
      Yi = false, fu !== null && Re(fu) && (fu = null), cu !== null && Re(cu) && (cu = null), iu !== null && Re(iu) && (iu = null), Un.forEach(wv), rn.forEach(wv);
    }
    function me2(l4, t) {
      l4.blockedOn === t && (l4.blockedOn = null, Yi || (Yi = true, fl.unstable_scheduleCallback(fl.unstable_NormalPriority, MS)));
    }
    var de2 = null;
    function Wv(l4) {
      de2 !== l4 && (de2 = l4, fl.unstable_scheduleCallback(fl.unstable_NormalPriority, function() {
        de2 === l4 && (de2 = null);
        for (var t = 0; t < l4.length; t += 3) {
          var u2 = l4[t], a2 = l4[t + 1], n2 = l4[t + 2];
          if (typeof a2 != "function") {
            if (R0(a2 || u2) === null) continue;
            break;
          }
          var e3 = Ya(u2);
          e3 !== null && (l4.splice(t, 3), t -= 3, kc(e3, { pending: true, data: n2, method: u2.method, action: a2 }, a2, n2));
        }
      }));
    }
    function Ha(l4) {
      function t(i3) {
        return me2(i3, l4);
      }
      fu !== null && me2(fu, l4), cu !== null && me2(cu, l4), iu !== null && me2(iu, l4), Un.forEach(t), rn.forEach(t);
      for (var u2 = 0; u2 < Jt.length; u2++) {
        var a2 = Jt[u2];
        a2.blockedOn === l4 && (a2.blockedOn = null);
      }
      for (; 0 < Jt.length && (u2 = Jt[0], u2.blockedOn === null); ) $m(u2), u2.blockedOn === null && Jt.shift();
      if (u2 = (l4.ownerDocument || l4).$$reactFormReplay, u2 != null) for (a2 = 0; a2 < u2.length; a2 += 3) {
        var n2 = u2[a2], e3 = u2[a2 + 1], f = n2[Rl] || null;
        if (typeof e3 == "function") f || Wv(u2);
        else if (f) {
          var c = null;
          if (e3 && e3.hasAttribute("formAction")) {
            if (n2 = e3, f = e3[Rl] || null) c = f.formAction;
            else if (R0(n2) !== null) continue;
          } else c = f.action;
          typeof c == "function" ? u2[a2 + 1] = c : (u2.splice(a2, 3), a2 -= 3), Wv(u2);
        }
      }
    }
    function Im() {
      function l4(e3) {
        e3.canIntercept && e3.info === "react-transition" && e3.intercept({ handler: function() {
          return new Promise(function(f) {
            return n2 = f;
          });
        }, focusReset: "manual", scroll: "manual" });
      }
      function t() {
        n2 !== null && (n2(), n2 = null), a2 || setTimeout(u2, 20);
      }
      function u2() {
        if (!a2 && !navigation.transition) {
          var e3 = navigation.currentEntry;
          e3 && e3.url != null && navigation.navigate(e3.url, { state: e3.getState(), info: "react-transition", history: "replace" });
        }
      }
      if (typeof navigation == "object") {
        var a2 = false, n2 = null;
        return navigation.addEventListener("navigate", l4), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(u2, 100), function() {
          a2 = true, navigation.removeEventListener("navigate", l4), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), n2 !== null && (n2(), n2 = null);
        };
      }
    }
    function Y0(l4) {
      this._internalRoot = l4;
    }
    Mf.prototype.render = Y0.prototype.render = function(l4) {
      var t = this._internalRoot;
      if (t === null) throw Error(E2(409));
      var u2 = t.current, a2 = Zl();
      wm(u2, a2, l4, t, null, null);
    };
    Mf.prototype.unmount = Y0.prototype.unmount = function() {
      var l4 = this._internalRoot;
      if (l4 !== null) {
        this._internalRoot = null;
        var t = l4.containerInfo;
        wm(l4.current, 2, null, l4, null, null), Af(), t[Ra] = null;
      }
    };
    function Mf(l4) {
      this._internalRoot = l4;
    }
    Mf.prototype.unstable_scheduleHydration = function(l4) {
      if (l4) {
        var t = dy();
        l4 = { blockedOn: null, target: l4, priority: t };
        for (var u2 = 0; u2 < Jt.length && t !== 0 && t < Jt[u2].priority; u2++) ;
        Jt.splice(u2, 0, l4), u2 === 0 && $m(l4);
      }
    };
    var Fv = $v.version;
    if (Fv !== "19.3.1") throw Error(E2(527, Fv, "19.3.1"));
    G2.findDOMNode = function(l4) {
      var t = l4._reactInternals;
      if (t === void 0) throw typeof l4.render == "function" ? Error(E2(188)) : (l4 = Object.keys(l4).join(","), Error(E2(268, l4)));
      return l4 = Ud(t), l4 = l4 !== null ? ly(l4) : null, l4 = l4 === null ? null : l4.stateNode, l4;
    };
    var US = { bundleType: 0, version: "19.3.1", rendererPackageName: "react-dom", currentDispatcherRef: A, reconcilerVersion: "19.3.1" };
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && (Wa = __REACT_DEVTOOLS_GLOBAL_HOOK__, !Wa.isDisabled && Wa.supportsFiber)) try {
      Hn = Wa.inject(US), jl = Wa;
    } catch {
    }
    var Wa;
    Uf.createRoot = function(l4, t) {
      if (!Iv(l4)) throw Error(E2(299));
      var u2 = false, a2 = "", n2 = Ho, e3 = Ro, f = Yo;
      return t != null && (t.unstable_strictMode === true && (u2 = true), t.identifierPrefix !== void 0 && (a2 = t.identifierPrefix), t.onUncaughtError !== void 0 && (n2 = t.onUncaughtError), t.onCaughtError !== void 0 && (e3 = t.onCaughtError), t.onRecoverableError !== void 0 && (f = t.onRecoverableError)), t = Km(l4, 1, false, null, null, u2, a2, null, n2, e3, f, Im), l4[Ra] = t.current, A0(l4), new Y0(t);
    };
    Uf.hydrateRoot = function(l4, t, u2) {
      if (!Iv(l4)) throw Error(E2(299));
      var a2 = false, n2 = "", e3 = Ho, f = Ro, c = Yo, i3 = null;
      return u2 != null && (u2.unstable_strictMode === true && (a2 = true), u2.identifierPrefix !== void 0 && (n2 = u2.identifierPrefix), u2.onUncaughtError !== void 0 && (e3 = u2.onUncaughtError), u2.onCaughtError !== void 0 && (f = u2.onCaughtError), u2.onRecoverableError !== void 0 && (c = u2.onRecoverableError), u2.formState !== void 0 && (i3 = u2.formState)), t = Km(l4, 1, true, t, u2 ?? null, a2, n2, i3, e3, f, c, Im), t.context = Jm(null), u2 = t.current, a2 = Zl(), a2 = Xi(a2), n2 = tu(a2), n2.callback = null, uu(u2, n2, a2), u2 = a2, t.current.lanes = u2, Yn(t, u2), bt(t), l4[Ra] = t.current, A0(l4), new Mf(t);
    };
    Uf.version = "19.3.1";
  });
  var rS = m((VS, ld) => {
    "use strict";
    function Pm() {
      if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function")) try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Pm);
      } catch (l4) {
        console.error(l4);
      }
    }
    Pm(), ld.exports = km();
  });
  var ud = m((rf) => {
    "use strict";
    var CS = /* @__PURE__ */ Symbol.for("react.transitional.element"), HS = /* @__PURE__ */ Symbol.for("react.fragment");
    function td(l4, t, u2) {
      var a2 = null;
      if (u2 !== void 0 && (a2 = "" + u2), t.key !== void 0 && (a2 = "" + t.key), "key" in t) {
        u2 = {};
        for (var n2 in t) n2 !== "key" && (u2[n2] = t[n2]);
      } else u2 = t;
      return t = u2.ref, { $$typeof: CS, type: l4, key: a2, ref: t !== void 0 ? t : null, props: u2 };
    }
    rf.Fragment = HS;
    rf.jsx = td;
    rf.jsxs = td;
  });
  var RS = m((xS, ad) => {
    "use strict";
    ad.exports = ud();
  });

  // web/dist/react/shared-YI2BN6FA.js
  var a = o(Xf(), 1);
  var o2 = o(RS(), 1);
  function u({ title: n2, label: i3 = n2, children: l4 }) {
    let t = (0, a.useId)(), e3 = (0, a.useRef)(null);
    return (0, o2.jsxs)(o2.Fragment, { children: [(0, o2.jsxs)("button", { type: "button", className: "story-info-trigger", "aria-haspopup": "dialog", "aria-controls": t, onClick: (c) => {
      c.currentTarget.focus({ preventScroll: true }), e3.current?.showModal();
    }, children: [(0, o2.jsxs)("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [(0, o2.jsx)("circle", { cx: "12", cy: "12", r: "9" }), (0, o2.jsx)("path", { d: "M12 10v7m0-10v.1" })] }), (0, o2.jsx)("span", { children: i3 }), (0, o2.jsx)("span", { className: "story-info-view", children: "\uBCF4\uAE30" })] }), (0, o2.jsxs)("dialog", { id: t, className: "story-info-dialog", ref: e3, "aria-labelledby": `${t}-title`, children: [(0, o2.jsxs)("header", { className: "story-info-header", children: [(0, o2.jsx)("h2", { id: `${t}-title`, children: n2 }), (0, o2.jsxs)("button", { type: "button", className: "story-info-close", autoFocus: true, "aria-label": "\uC548\uB0B4 \uB2EB\uAE30", onClick: () => e3.current?.close(), children: ["\uB2EB\uAE30 ", (0, o2.jsx)("span", { "aria-hidden": "true", children: "\xD7" })] })] }), (0, o2.jsx)("div", { className: "story-info-body", children: l4 }), (0, o2.jsx)("footer", { className: "story-info-footer", children: (0, o2.jsx)("button", { type: "button", className: "story-button", onClick: () => e3.current?.close(), children: "\uB2EB\uACE0 \uACC4\uC18D\uD558\uAE30" }) })] })] });
  }

  // web/dist/react/shared-GAX2C664.js
  function b(n2) {
    globalThis.document?.dispatchEvent(new CustomEvent("iyagi-sound", { detail: n2 }));
  }

  // web/dist/react/shared-MRZLSHIS.js
  var e2 = { rabbit: { known: "\uC6A9\uC655\uC774 \uBCD1\uC744 \uACE0\uCE58\uB824\uACE0 \uB0B4 \uAC04\uC744 \uAD6C\uD55C\uB2E4. \uC790\uB77C\uC640 \uD568\uAED8 \uC218\uAD81\uC5D0 \uC640 \uC788\uB2E4.", purpose: "\uC0B4\uC544\uC11C \uC721\uC9C0\uB85C \uB3CC\uC544\uAC08 \uAE38\uC744 \uCC3E\uACE0 \uC2F6\uB2E4.", constraint: "\uBC14\uB2E4\uB97C \uAC74\uB108\uC654\uACE0, \uC9C0\uAE08\uC740 \uC6A9\uC655 \uC55E\uC5D0 \uC788\uB2E4.", unknown: "\uB0B4 \uB9D0\uC744 \uB4E3\uACE0 \uC6A9\uC655\uACFC \uC790\uB77C\uAC00 \uC5B4\uB5BB\uAC8C \uB2F5\uD560\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4." }, turtle: { known: "\uB0B4\uAC00 \uB370\uB824\uC628 \uD1A0\uB07C\uAC00 \uAC04\uC744 \uBAB8 \uBC16\uC5D0 \uB450\uACE0 \uC654\uB2E4\uACE0 \uB9D0\uD55C\uB2E4.", purpose: "\uC6A9\uC655\uC758 \uBCD1\uC744 \uACE0\uCE60 \uC218 \uC788\uB3C4\uB85D \uB9E1\uC740 \uC77C\uC744 \uD574\uB0B4\uACE0 \uC2F6\uB2E4.", constraint: "\uB098\uB294 \uD1A0\uB07C\uAC00 \uB9D0\uD558\uB294 \uAC04\uC744 \uC9C1\uC811 \uBCF8 \uC801\uC774 \uC5C6\uB2E4.", unknown: "\uD1A0\uB07C\uC758 \uB9D0\uC774 \uCC38\uC778\uC9C0, \uAC70\uC9D3\uC778\uC9C0 \uC544\uC9C1 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uB2E4." }, king: { known: "\uC790\uB77C\uAC00 \uB370\uB824\uC628 \uD1A0\uB07C\uB294 \uAC04\uC744 \uC0B0\uC5D0 \uB450\uACE0 \uC654\uB2E4\uACE0 \uD55C\uB2E4.", purpose: "\uBCD1\uC744 \uACE0\uCE60 \uBC29\uBC95\uC744 \uCC3E\uACE0 \uC2F6\uB2E4.", constraint: "\uBAB8\uC774 \uC544\uD504\uACE0, \uD1A0\uB07C\uC758 \uB9D0\uC744 \uBC14\uB85C \uD655\uC778\uD560 \uC218 \uC5C6\uB2E4.", unknown: "\uD1A0\uB07C\uAC00 \uB0B4\uAC8C \uD558\uB294 \uB9D0\uB9CC\uC73C\uB85C\uB294 \uAC04\uC774 \uC788\uB294 \uACF3\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uB2E4." }, gildong: { known: "\uB098\uB294 \uC544\uBC84\uC9C0\uC640 \uD615\uC744 \uB2E4\uB978 \uC9D1 \uC790\uC2DD\uB4E4\uCC98\uB7FC \uBD80\uB974\uC9C0 \uBABB\uD55C\uB2E4.", purpose: "\uC0BC\uCF30\uB358 \uB9D0\uACFC \uC11C\uB7EC\uC6B4 \uB9C8\uC74C\uC744 \uC544\uBC84\uC9C0\uAED8 \uC804\uD558\uACE0 \uC2F6\uB2E4.", constraint: "\uC5B4\uBA38\uB2C8\uC758 \uC2E0\uBD84 \uB54C\uBB38\uC5D0 \uC9D1\uC548\uC5D0\uC11C \uD638\uCE6D\uC744 \uD5C8\uB77D\uD558\uC9C0 \uC54A\uB294\uB2E4.", unknown: "\uC544\uBC84\uC9C0\uAC00 \uC18D\uC73C\uB85C \uB098\uB97C \uC5B4\uB5BB\uAC8C \uC0DD\uAC01\uD558\uB294\uC9C0\uB294 \uC9C1\uC811 \uC54C \uC218 \uC5C6\uB2E4." }, father: { known: "\uBC24\uB2A6\uC740 \uB9C8\uB2F9\uC5D0\uC11C \uAE38\uB3D9\uC774 \uB0B4 \uC55E\uC5D0 \uC11C \uC788\uB2E4.", purpose: "\uC544\uC774\uC5D0\uAC8C \uB2F5\uD558\uBA74\uC11C \uC9D1\uC548\uC758 \uBC95\uB3C4\uB3C4 \uC9C0\uD0A4\uACE0 \uC2F6\uB2E4.", constraint: "\uC544\uC774\uAC00 \uAC00\uC5FE\uC9C0\uB9CC, \uC704\uB85C\uD558\uBA74 \uBC95\uB3C4\uB97C \uB118\uC73C\uB824 \uD560\uAE4C \uAC71\uC815\uB41C\uB2E4.", unknown: "\uB0B4 \uB300\uB2F5\uC744 \uB4E4\uC740 \uB4A4 \uAE38\uB3D9\uC774 \uC5B4\uB5A4 \uB9D0\uC744 \uB354 \uD560\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4." }, "prince-statue": { known: "\uC800 \uCC3D\uAC00\uC5D0 \uBC14\uB290\uC9C8\uD558\uB294 \uC5B4\uBA38\uB2C8\uC640 \uC544\uD508 \uC544\uC774\uAC00 \uBCF4\uC778\uB2E4. \uACC1\uC5D0 \uC81C\uBE44\uAC00 \uC788\uB2E4.", purpose: "\uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uBCF4\uB0B4 \uC800 \uC9D1\uC744 \uB3D5\uACE0 \uC2F6\uB2E4.", constraint: "\uBC1C\uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4 \uC9C1\uC811 \uAC08 \uC218 \uC5C6\uB2E4.", unknown: "\uC81C\uBE44\uAC00 \uB0B4 \uBD80\uD0C1\uC5D0 \uC5B4\uB5BB\uAC8C \uB2F5\uD560\uC9C0\uB294 \uC544\uC9C1 \uB4E3\uC9C0 \uBABB\uD588\uB2E4." }, "prince-swallow": { known: "\uC5B4\uC82F\uBC24 \uB8E8\uBE44\uB97C \uC804\uD588\uB2E4. \uC624\uB298 \uBC24 \uC655\uC790\uC758 \uB450 \uB208\uC740 \uC544\uC9C1 \uD478\uB974\uAC8C \uBE5B\uB09C\uB2E4.", purpose: "\uC655\uC790\uC5D0\uAC8C \uC778\uC0AC\uD558\uACE0 \uC774\uC9D1\uD2B8\uB85C \uB5A0\uB098\uACE0 \uC2F6\uB2E4.", constraint: "\uBC24\uBC14\uB78C\uC774 \uCC28\uAC11\uACE0, \uC655\uC790\uAC00 \uB0B4 \uC55E\uC5D0 \uC788\uB2E4.", unknown: "\uC624\uB298 \uBC24 \uC655\uC790\uAC00 \uBB34\uC2A8 \uB9D0\uC744 \uD560\uC9C0\uB294 \uC544\uC9C1 \uB4E3\uC9C0 \uBABB\uD588\uB2E4." }, "shirt-changnam": { known: "\uBD88\uC774 \uB09C \uB4A4 \uC5B4\uBA38\uB2C8\uAED8 \uC154\uCE20\uB97C \uB4DC\uB838\uB2E4. \uC9C0\uAE08 \uC6C3\uC637 \uC548\uC5D0\uB294 \uC154\uCE20\uAC00 \uC5C6\uB2E4.", purpose: "\uCCB4\uC870 \uC2DC\uAC04\uC5D0 \uB0B4 \uC0AC\uC815\uC744 \uC5B4\uB5BB\uAC8C \uB9D0\uD560\uC9C0 \uC815\uD558\uACE0 \uC2F6\uB2E4.", constraint: "\uC120\uC0DD\uB2D8\uACFC \uCE5C\uAD6C\uB4E4\uC774 \uC788\uB294 \uC6B4\uB3D9\uC7A5\uC5D0\uC11C \uB9D0\uC744 \uD574\uC57C \uD55C\uB2E4.", unknown: "\uCE5C\uAD6C\uB4E4\uC774 \uB0B4 \uC0AC\uC815\uC744 \uC54C\uACE0 \uC5B4\uB5A4 \uBC18\uC751\uC744 \uBCF4\uC77C\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4." }, "shirt-teacher": { known: "\uCCB4\uC870 \uC2DC\uAC04\uC5D0 \uB2E4\uB978 \uD559\uC0DD\uB4E4\uC740 \uC6C3\uC637\uC744 \uBC97\uC5C8\uB294\uB370 \uCC3D\uB0A8\uC774\uB294 \uADF8\uB300\uB85C \uC788\uB2E4.", purpose: "\uCC3D\uB0A8\uC774\uC5D0\uAC8C \uB9D0\uC744 \uAC74\uB124\uACE0 \uC218\uC5C5\uC744 \uC774\uC5B4\uAC00\uB824 \uD55C\uB2E4.", constraint: "\uB2E4\uB978 \uD559\uC0DD\uB4E4\uC774 \uAE30\uB2E4\uB9AC\uACE0, \uCC3D\uB0A8\uC774\uAC00 \uBC97\uC9C0 \uC54A\uB294 \uAE4C\uB2ED\uC740 \uB4E3\uC9C0 \uBABB\uD588\uB2E4.", unknown: "\uCC3D\uB0A8\uC774\uC758 \uC637 \uC18D\uC774\uB098 \uC9D1\uC548 \uC0AC\uC815\uC740 \uC544\uC9C1 \uC54C\uC9C0 \uBABB\uD55C\uB2E4." }, "emperor-minister": { known: "\uC0C8 \uC637\uC744 \uC0B4\uD53C\uB7EC \uC654\uC9C0\uB9CC \uB0B4 \uB208\uC5D0\uB294 \uC637\uAC10\uC774 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB2E4.", purpose: "\uC784\uAE08\uAED8 \uC0C8 \uC637\uC5D0 \uB300\uD574 \uBB34\uC5C7\uC744 \uC544\uB8B8\uC9C0 \uC815\uD558\uB824 \uD55C\uB2E4.", constraint: "\uC637\uC744 \uBABB \uBCF4\uBA74 \uC5B4\uB9AC\uC11D\uAC70\uB098 \uC9C1\uCC45\uC5D0 \uB9DE\uC9C0 \uC54A\uB294\uB2E4\uB294 \uB9D0\uC744 \uB4E4\uC5C8\uB2E4.", unknown: "\uB2E4\uB978 \uC0AC\uB78C \uB208\uC5D0\uB294 \uBB34\uC5C7\uC774 \uBCF4\uC774\uB294\uC9C0 \uC9C1\uC811 \uC54C \uC218 \uC5C6\uB2E4." }, "emperor-king": { known: "\uC2E0\uD558\uB4E4\uC740 \uC637\uC774 \uC544\uB984\uB2F5\uB2E4\uACE0 \uD55C\uB2E4. \uB0B4 \uB208\uC5D0\uB294 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB2E4.", purpose: "\uD070 \uD589\uC9C4\uC5D0\uC11C \uBB34\uC5C7\uC744 \uC785\uC744\uC9C0 \uC815\uD558\uB824 \uD55C\uB2E4.", constraint: "\uB0B4\uAC00 \uC784\uAE08 \uB178\uB987\uC744 \uD560 \uC790\uACA9\uC774 \uC5C6\uC5B4\uC11C \uC548 \uBCF4\uC774\uB294 \uAC83\uC77C\uAE4C \uB450\uB835\uB2E4.", unknown: "\uC2E0\uD558\uB4E4\uB3C4 \uB098\uCC98\uB7FC \uC637\uC744 \uBCF4\uC9C0 \uBABB\uD558\uB294\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4." } };
  function o3(t) {
    return e2[t] ? { ...e2[t] } : null;
  }
  var i2 = { "honggildong-v3": { title: "\uD64D\uAE38\uB3D9\uC804", intro: ["\uD55C\uC9D1\uC5D0 \uC0B4\uC9C0\uB9CC, \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD80\uB97C \uC218 \uC5C6\uB294 \uC544\uC774\uAC00 \uC788\uC5B4\uC694.", "\uAE38\uB3D9\uC740 \uB2EC\uBC24\uC5D0 \uC544\uBC84\uC9C0 \uC55E\uC5D0 \uC130\uC5B4\uC694."], art: "assets/scenes/S05.webp", source: "\uD64D\uAE38\uB3D9\uC804 30\uC7A5 \uACBD\uD310\uBCF8 \xB7 \uAE30\uC874 \uC704\uD0A4\uBB38\uD5CC \uC804\uC0AC\uBCF8", scope: "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.", parts: [{ title: "\uAC00\uC871 \uC548\uC758 \uBCBD", text: "\uAE38\uB3D9\uC740 \uC5B4\uBA38\uB2C8\uC758 \uC2E0\uBD84 \uB54C\uBB38\uC5D0 \uAC00\uC871\uC744 \uBD80\uB974\uB294 \uB9D0\uB3C4 \uB9C8\uC74C\uB300\uB85C \uD560 \uC218 \uC5C6\uC5C8\uC5B4\uC694. \uC544\uBC84\uC9C0 \uC55E\uC5D0\uC11C \uADF8 \uC11C\uB7EC\uC6C0\uC744 \uAEBC\uB0C8\uC9C0\uB9CC, \uAFB8\uC9C0\uB78C\uC744 \uB4E4\uC5C8\uC5B4\uC694.", location: "003\u2013026" }, { title: "\uC9D1\uC744 \uB5A0\uB098\uB2E4", text: "\uADF8 \uB4A4, \uC9D1\uC548\uC5D0\uC11C \uAE38\uB3D9\uC744 \uD574\uCE58\uB824\uB294 \uC77C\uC774 \uBC8C\uC5B4\uC84C\uC5B4\uC694. \uC704\uAE30\uB97C \uBC97\uC5B4\uB098 \uB5A0\uB098\uB824\uB294 \uAE38\uB3D9\uC5D0\uAC8C \uC544\uBC84\uC9C0\uB294 \uAC00\uC871\uC744 \uBD80\uB974\uB294 \uB9D0\uC744 \uD5C8\uB77D\uD588\uC5B4\uC694.", location: "027\u2013088" }, { title: "\uD65C\uBE48\uB2F9", text: "\uAE38\uB3D9\uC740 \uB3C4\uC801 \uBB34\uB9AC\uC758 \uC6B0\uB450\uBA38\uB9AC\uAC00 \uB418\uC5B4 \uD65C\uBE48\uB2F9\uC744 \uC774\uB04C\uC5C8\uC5B4\uC694. \uC791\uD488\uC740 \uD65C\uBE48\uB2F9\uC774 \uAD00\uB9AC\uC758 \uBD80\uB2F9\uD55C \uC7AC\uBB3C\uC744 \uBE7C\uC557\uACE0, \uAC00\uB09C\uD55C \uC0AC\uB78C\uC744 \uB3C4\uC654\uB2E4\uACE0 \uC804\uD574\uC694. \uD55C\uD3B8 \uAE38\uB3D9\uACFC \uBB34\uB9AC\uB294 \uC808\uACFC \uAD00\uCCAD\uC758 \uC7AC\uBB3C\uC744 \uBE7C\uC557\uACE0 \uBD88\uC744 \uC9C8\uB7EC \uC18C\uB780\uC744 \uC77C\uC73C\uCF30\uC5B4\uC694. \uAD00\uCCAD\uACFC \uB098\uB77C\uB294 \uAE38\uB3D9\uC744 \uC7A1\uC73C\uB824 \uD588\uC5B4\uC694.", location: "092\u2013130" }, { title: "\uBCBC\uC2AC\uC744 \uBC1B\uC740 \uB4A4\uC5D0\uB3C4", text: "\uC9D1\uC744 \uB5A0\uB09C \uC9C0 \uBA87 \uD574 \uB4A4, \uAE38\uB3D9\uC740 \uBCD1\uC870\uD310\uC11C\uB77C\uB294 \uB192\uC740 \uBCBC\uC2AC\uC744 \uBC1B\uC558\uC5B4\uC694. \uD558\uC9C0\uB9CC \uADF8\uACF3\uC5D0 \uBA38\uBB3C\uC9C0 \uC54A\uACE0 \uC870\uC815\uC744 \uB5A0\uB0AC\uC5B4\uC694.", location: "176\u2013227" }, { title: "\uBC14\uB2E4 \uAC74\uB108\uC758 \uC0B6", text: "\uAE38\uB3D9\uC740 \uBB34\uB9AC\uC640 \uD568\uAED8 \uBC14\uB2E4 \uAC74\uB108 \uC12C\uC73C\uB85C \uC62E\uACA8 \uAC14\uC5B4\uC694. \uC544\uBC84\uC9C0\uAC00 \uB3CC\uC544\uAC00\uC2DC\uC790 \uC12C\uC73C\uB85C \uBAA8\uC154 \uC7A5\uB840\uB97C \uCE58\uB800\uC5B4\uC694. \uC5B4\uBA38\uB2C8\uB3C4 \uC12C\uC5D0\uC11C \uD568\uAED8 \uC0B4\uC558\uC5B4\uC694.", location: "230\u2013252; 280\u2013315" }, { title: "\uC774\uBBF8 \uC788\uB358 \uB098\uB77C\uB85C", text: "\uADF8 \uB4A4 \uAE38\uB3D9\uC740 \uAD70\uC0AC\uB97C \uC774\uB04C\uACE0 \uC728\uB3C4\uAD6D\uC744 \uACF5\uACA9\uD588\uC5B4\uC694. \uAE38\uB3D9\uC740 \uADF8 \uB098\uB77C\uC758 \uC655\uC774 \uB418\uC5C8\uC5B4\uC694.", location: "316\u2013330" }, { title: "\uC774 \uD310\uBCF8\uC758 \uB05D", text: "\uC138\uC6D4\uC774 \uD750\uB978 \uB4A4, \uAE38\uB3D9\uACFC \uB450 \uBD80\uC778\uC740 \uC2E0\uBE44\uB86D\uAC8C \uC0AC\uB77C\uC84C\uC5B4\uC694. \uC774 \uD310\uBCF8\uC5D0\uC11C\uB294 \uAE38\uB3D9\uC758 \uC544\uB4E4\uC774 \uC655\uC704\uB97C \uC774\uC5B4\uBC1B\uC544\uC694.", location: "331\u2013355" }] }, "happy-prince-v1": { title: "\uD589\uBCF5\uD55C \uC655\uC790", intro: ["\uB530\uB73B\uD55C \uB098\uB77C\uB85C \uAC00\uB358 \uC81C\uBE44\uAC00 \uB0AF\uC120 \uB3C4\uC2DC\uC5D0\uC11C \uC26C\uC5B4 \uAC00\uB824 \uD574\uC694.", "\uADF8\uB7F0\uB370 \uB192\uC740 \uACF3\uC5D0 \uC120 \uC655\uC790 \uB3D9\uC0C1\uC774 \uC6B8\uACE0 \uC788\uC5B4\uC694."], art: "assets/scenes/prince-request-v1.webp", source: "Oscar Wilde, The Happy Prince \xB7 PG902\uC758 1910 \uD310\uBCF8", scope: "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.", parts: [{ title: "\uB3D9\uC0C1\uC758 \uB208\uBB3C", text: "\uB3C4\uC2DC \uB192\uC740 \uACF3\uC758 \uC655\uC790 \uB3D9\uC0C1\uC740 \uC0AC\uB78C\uB4E4\uC758 \uC5B4\uB824\uC6C0\uC744 \uBCF4\uACE0 \uB208\uBB3C\uC744 \uD758\uB838\uC5B4\uC694. \uB530\uB73B\uD55C \uB098\uB77C\uB85C \uAC00\uB358 \uC81C\uBE44\uAC00 \uC655\uC790\uB97C \uB9CC\uB0AC\uC5B4\uC694.", location: "001\u2013027" }, { title: "\uCCAB \uBD80\uD0C1", text: "\uC655\uC790\uB294 \uCE7C\uC790\uB8E8\uC758 \uBD89\uC740 \uBCF4\uC11D\uC744 \uC544\uD508 \uC544\uC774\uC758 \uC5B4\uBA38\uB2C8\uC5D0\uAC8C \uC804\uD574 \uB2EC\uB77C\uACE0 \uD588\uC5B4\uC694. \uC81C\uBE44\uB294 \uBCF4\uC11D\uC744 \uC804\uD558\uACE0, \uC544\uC774 \uACC1\uC5D0\uC11C \uB0A0\uAC2F\uC9D3\uC73C\uB85C \uBC14\uB78C\uC744 \uBCF4\uB0B4 \uC8FC\uC5C8\uC5B4\uC694.", location: "027\u2013038" }, { title: "\uCCAB \uBC88\uC9F8 \uB208\uC758 \uBCF4\uC11D", text: "\uB2E4\uC74C\uC5D0\uB294 \uCD94\uC704\uC640 \uBC30\uACE0\uD514\uC5D0 \uC9C0\uCE5C \uCCAD\uB144\uC774 \uC788\uC5C8\uC5B4\uC694. \uC655\uC790\uB294 \uB208\uC758 \uD478\uB978 \uBCF4\uC11D \uD558\uB098\uB97C \uC81C\uBE44\uC5D0\uAC8C \uB0B4\uC5B4 \uC8FC\uC5C8\uC5B4\uC694.", location: "044\u2013050" }, { title: "\uB0A8\uC740 \uB208\uC758 \uBCF4\uC11D", text: "\uC131\uB0E5\uC744 \uBABB \uC4F0\uAC8C \uB41C \uC544\uC774\uC5D0\uAC8C\uB294 \uB0A8\uC740 \uB208\uC758 \uBCF4\uC11D\uC744 \uBCF4\uB0C8\uC5B4\uC694. \uC655\uC790\uAC00 \uC55E\uC744 \uBCFC \uC218 \uC5C6\uAC8C \uB418\uC790, \uC81C\uBE44\uB294 \uACC1\uC5D0 \uB0A8\uAE30\uB85C \uD588\uC5B4\uC694.", location: "055\u2013060" }, { title: "\uAE08\uBE5B\uC774 \uC0AC\uB77C\uC9C0\uB2E4", text: "\uC81C\uBE44\uB294 \uB3C4\uC2DC\uB97C \uB3CC\uC544\uBCF4\uACE0, \uC655\uC790\uB294 \uBAB8\uC758 \uAE08\uBC15\uB3C4 \uB098\uB204\uC5B4 \uC8FC\uC5C8\uC5B4\uC694. \uC0AC\uB78C\uB4E4\uC774 \uB3C4\uC6C0\uC744 \uBC1B\uB294 \uB3D9\uC548, \uB3D9\uC0C1\uC740 \uC810\uC810 \uD68C\uC0C9\uBE5B\uC774 \uB418\uC5C8\uC5B4\uC694.", location: "061\u2013067" }, { title: "\uACA8\uC6B8\uBC24", text: "\uACA8\uC6B8\uC774 \uAE4A\uC5B4\uC9C0\uC790 \uC81C\uBE44\uB294 \uD798\uC744 \uC783\uACE0 \uC655\uC790 \uACC1\uC5D0\uC11C \uC8FD\uC5C8\uC5B4\uC694. \uADF8\uB54C \uB3D9\uC0C1 \uC548\uC758 \uB0A9 \uC2EC\uC7A5\uB3C4 \uB450 \uC870\uAC01\uC73C\uB85C \uAC08\uB77C\uC84C\uC5B4\uC694.", location: "068\u2013074" }, { title: "\uAD11\uC7A5\uC758 \uC0AC\uB78C\uB4E4", text: "\uC2DC\uC7A5\uACFC \uC2DC\uC758\uC6D0\uB4E4\uC740 \uCD08\uB77C\uD574\uC9C4 \uB3D9\uC0C1\uC744 \uBCF4\uACE0 \uCE58\uC6B0\uAE30\uB85C \uD588\uC5B4\uC694. \uB3D9\uC0C1\uC744 \uB179\uC600\uC9C0\uB9CC \uB0A9 \uC2EC\uC7A5\uC740 \uB179\uC9C0 \uC54A\uC558\uACE0, \uC8FD\uC740 \uC81C\uBE44\uC640 \uD568\uAED8 \uBC84\uB824\uC84C\uC5B4\uC694.", location: "075\u2013083" }, { title: "\uB9C8\uC9C0\uB9C9\uC758 \uB2E4\uB978 \uD3C9\uAC00", text: "\uCC9C\uC0AC\uB294 \uB0A9 \uC2EC\uC7A5\uACFC \uC8FD\uC740 \uC81C\uBE44\uB97C \uAC00\uC7A5 \uADC0\uD55C \uB450 \uAC00\uC9C0\uB85C \uAC00\uC838\uC640\uC694. \uD558\uB290\uB2D8\uC740 \uC791\uC740 \uC0C8\uAC00 \uB099\uC6D0\uC758 \uC815\uC6D0\uC5D0\uC11C \uC601\uC6D0\uD788 \uB178\uB798\uD558\uACE0 \uC655\uC790\uAC00 \uD669\uAE08\uC758 \uB3C4\uC2DC\uC5D0\uC11C \uCC2C\uC591\uD560 \uAC83\uC774\uB77C\uACE0 \uB9D0\uD574\uC694.", location: "084\u2013085" }] }, "everlasting-shirt-v1": { title: "\uB9CC\uB144 \uC0E4\uC4F0", intro: ["\uCC3D\uB0A8\uC774\uB294 \uD574\uC9C4 \uC637\uC744 \uC785\uACE0\uB3C4 \uCE5C\uAD6C\uB4E4\uC744 \uC6C3\uAC8C \uD558\uB358 \uC544\uC774\uC608\uC694.", "\uADF8\uB7F0 \uCC3D\uB0A8\uC774\uAC00 \uC6C3\uC637\uC744 \uBC97\uC73C\uB77C\uB294 \uB9D0\uC5D0 \uBA38\uBB47\uAC70\uB824\uC694."], art: "assets/scenes/shirt-class-v1.webp", source: "\uBC29\uC815\uD658, \uB9CC\uB144 \uC154\uCE20 \xB7 \uAE30\uC874 \uC704\uD0A4\uBB38\uD5CC \uC804\uC0AC\uBCF8(1927 \uCD08\uCD9C \uC601\uC778 \uB300\uC870 \uBBF8\uC644\uB8CC)", scope: "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.", parts: [{ title: "\uD3C9\uC18C\uC758 \uCC3D\uB0A8", text: "\uCC3D\uB0A8\uC774\uB294 \uBA3C \uAE38\uC744 \uAC78\uC5B4 \uD559\uAD50\uC5D0 \uB2E4\uB154\uC5B4\uC694. \uD574\uC9C4 \uC637\uC744 \uC785\uACE0\uB3C4 \uCF8C\uD65C\uD558\uACE0 \uC6B0\uC2A4\uC6B4 \uB9D0\uC744 \uC798\uD574 \uCE5C\uAD6C\uB4E4\uC5D0\uAC8C \uC778\uAE30\uAC00 \uC788\uC5C8\uC5B4\uC694.", location: "003\u2013037" }, { title: "\uB2A6\uC740 \uC544\uCE68", text: "\uCD94\uC6B4 \uB0A0, \uCC3D\uB0A8\uC774\uB294 \uC218\uC5C5\uC5D0 \uB2A6\uC5C8\uC5B4\uC694. \uB0A1\uC740 \uC2E0\uBC1C\uC744 \uC5EC\uB7EC \uBC88 \uACE0\uCE58\uB290\uB77C \uB2A6\uC5C8\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694.", location: "039\u2013051" }, { title: "\uBC97\uC9C0 \uBABB\uD55C \uC6C3\uC637", text: "\uCCB4\uC870 \uC2DC\uAC04, \uC120\uC0DD\uB2D8\uC774 \uC6C3\uC637\uC744 \uBC97\uC73C\uB77C\uACE0 \uD588\uC5B4\uC694. \uCC3D\uB0A8\uC774\uB294 \uD3C9\uC18C\uC640 \uB2EC\uB9AC \uBA38\uBB47\uAC70\uB838\uC5B4\uC694. \uC548\uC5D0 \uC785\uC744 \uC154\uCE20\uAC00 \uC5C6\uC5C8\uC5B4\uC694.", location: "052\u2013066" }, { title: "\uB9CC\uB144 \uC0E4\uC4F0\uB77C\uB294 \uB9D0", text: "\uCC3D\uB0A8\uC774\uB294 \uC790\uC2E0\uC758 \uBAB8\uC744 \uB450\uACE0 \uB9CC\uB144 \uC0E4\uC4F0\uB77C\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC544\uC774\uB4E4\uC740 \uC6C3\uC5C8\uC9C0\uB9CC, \uC544\uC9C1 \uADF8 \uC0AC\uC815\uC744 \uB2E4 \uC54C\uC9C0\uB294 \uBABB\uD588\uC5B4\uC694.", location: "067\u2013082" }, { title: "\uB2E4\uC74C \uB0A0\uC758 \uC774\uC57C\uAE30", text: "\uB2E4\uC74C \uB0A0, \uCC3D\uB0A8\uC774\uB294 \uB9C8\uC744\uC5D0 \uBD88\uC774 \uB0AC\uB358 \uC0AC\uC5F0\uC744 \uB4E4\uB824\uC92C\uC5B4\uC694. \uC9D1\uB3C4 \uC77C\uBD80 \uD0D4\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uC758 \uB73B\uC5D0 \uB530\uB77C \uC774\uC6C3\uC5D0\uAC8C \uC637\uC744 \uB098\uB204\uC5B4 \uC8FC\uC5C8\uC5B4\uC694.", location: "083\u2013100" }, { title: "\uC5B4\uBA38\uB2C8\uAC00 \uBAB0\uB790\uB358 \uAC83", text: "\uCCB4\uC870\uAC00 \uC788\uB358 \uB0A0 \uC544\uCE68, \uCC3D\uB0A8\uC774\uB294 \uC154\uCE20 \uD55C \uBC8C\uC744 \uB450 \uBC8C\uC774\uB77C \uC18D\uC5EC \uC5B4\uBA38\uB2C8\uAED8 \uB4DC\uB838\uC5B4\uC694. \uC55E\uC744 \uBABB \uBCF4\uB294 \uC5B4\uBA38\uB2C8\uB294 \uC544\uB4E4\uC5D0\uAC8C \uC154\uCE20\uAC00 \uB0A8\uC740 \uC904 \uC54C\uC558\uC5B4\uC694.", location: "100\u2013108" }, { title: "\uC6C3\uC74C \uB4A4\uC758 \uCE68\uBB35", text: "\uC0AC\uC5F0\uC744 \uB4E4\uC740 \uC120\uC0DD\uB2D8\uACFC \uCE5C\uAD6C\uB4E4\uC740 \uC870\uC6A9\uD574\uC84C\uC5B4\uC694. \uC120\uC0DD\uB2D8\uB3C4 \uB208\uBB3C\uC744 \uD758\uB838\uACE0, \uC5EC\uAE30\uC800\uAE30\uC11C \uC6B0\uB294 \uC18C\uB9AC\uAC00 \uB4E4\uB838\uC5B4\uC694.", location: "109" }] }, "emperor-clothes-v1": { title: "\uBC8C\uAC70\uBC97\uC740 \uC784\uAE08\uB2D8", intro: ["\uC5B4\uB9AC\uC11D\uAC70\uB098 \uC790\uAE30 \uC77C\uC744 \uBABB\uD558\uBA74 \uBCFC \uC218 \uC5C6\uB2E4\uB294 \uC637\uAC10.", "\uC544\uBB34\uAC83\uB3C4 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB370, \uBAA8\uB450 \uC544\uB984\uB2F5\uB2E4\uACE0 \uB9D0\uD574\uC694."], art: "assets/scenes/emperor-check-v1.webp", source: "H. C. Andersen, Keiserens nye Kl\xE6der \xB7 1837 \uB374\uB9C8\uD06C\uC5B4 \uAE30\uC874 \uC704\uD0A4\uBB38\uD5CC \uC804\uC0AC\uBCF8", scope: "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.", parts: [{ title: "\uC774\uC0C1\uD55C \uC57D\uC18D", text: "\uC637\uC744 \uC88B\uC544\uD558\uB294 \uC784\uAE08\uC5D0\uAC8C \uB450 \uC0AC\uAE30\uAFBC\uC774 \uCC3E\uC544\uC654\uC5B4\uC694. \uC5B4\uB9AC\uC11D\uAC70\uB098 \uC790\uAE30 \uC77C\uC744 \uBABB\uD558\uB294 \uC0AC\uB78C\uC5D0\uAC8C\uB294 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uC637\uAC10\uC774\uB77C\uACE0 \uD588\uC5B4\uC694.", location: "001\u2013005" }, { title: "\uC2E0\uD558\uC758 \uC18D\uB9D0", text: "\uC2E0\uD558\uB294 \uC544\uBB34\uAC83\uB3C4 \uBCF4\uC9C0 \uBABB\uD574 \uB450\uB824\uC6CC\uC84C\uC5B4\uC694. \uC790\uC2E0\uC774 \uBB34\uB2A5\uD558\uB2E4\uACE0 \uC5EC\uACA8\uC9C8\uAE4C \uBD10, \uC637\uAC10\uC774 \uC544\uB984\uB2F5\uB2E4\uACE0 \uBCF4\uACE0\uD588\uC5B4\uC694.", location: "006\u2013017" }, { title: "\uC784\uAE08\uB3C4 \uBCF4\uC9C0 \uBABB\uD588\uB2E4", text: "\uC784\uAE08\uB3C4 \uC637\uAC10\uC744 \uBCFC \uC218 \uC5C6\uC5C8\uC5B4\uC694. \uD558\uC9C0\uB9CC \uC544\uBB34\uAC83\uB3C4 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB2E4\uACE0 \uB9D0\uD558\uC9C0 \uBABB\uD558\uACE0 \uCE6D\uCC2C\uD588\uC5B4\uC694.", location: "018\u2013019" }, { title: "\uC5C6\uB294 \uC637\uC758 \uC900\uBE44", text: "\uC0AC\uAE30\uAFBC\uB4E4\uC740 \uC5C6\uB294 \uC637\uC744 \uC7AC\uB2E8\uD558\uACE0 \uC785\uD788\uB294 \uD749\uB0B4\uB97C \uB0C8\uC5B4\uC694. \uC2DC\uC885\uB4E4\uB3C4 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uC637\uC790\uB77D\uC744 \uB4DC\uB294 \uCC99\uD588\uC5B4\uC694.", location: "020\u2013028" }, { title: "\uAC70\uB9AC\uC5D0 \uB098\uC628 \uD589\uB82C", text: "\uC784\uAE08\uC774 \uD589\uB82C\uC5D0 \uB098\uC11C\uC790 \uC0AC\uB78C\uB4E4\uC740 \uC637\uC744 \uCE6D\uCC2C\uD588\uC5B4\uC694. \uC544\uBB34\uB3C4 \uC5B4\uB9AC\uC11D\uB2E4\uB294 \uB9D0\uC744 \uB4E3\uACE0 \uC2F6\uC9C0 \uC54A\uC558\uC5B4\uC694.", location: "029" }, { title: "\uC544\uC774\uC758 \uD55C\uB9C8\uB514", text: "\uD55C \uC544\uC774\uAC00 \uC784\uAE08\uC774 \uC544\uBB34\uAC83\uB3C4 \uC785\uC9C0 \uC54A\uC558\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC544\uBC84\uC9C0\uAC00 \uC544\uC774\uC758 \uB9D0\uC744 \uB4E4\uC5B4 \uBCF4\uB77C\uACE0 \uD558\uC790, \uC0AC\uB78C\uB4E4\uC774 \uC18D\uC0AD\uC5EC \uC804\uD558\uB2E4 \uBAA8\uB450\uAC00 \uC678\uCCE4\uC5B4\uC694.", location: "030\u2013031" }, { title: "\uADF8\uB798\uB3C4 \uACC4\uC18D\uB418\uB294 \uD589\uB82C", text: "\uC784\uAE08\uC740 \uC0AC\uB78C\uB4E4\uC774 \uC633\uC740 \uB9D0\uC744 \uD55C\uB2E4\uACE0 \uC0DD\uAC01\uD558\uBA74\uC11C\uB3C4 \uD589\uB82C\uC744 \uACC4\uC18D\uD588\uC5B4\uC694. \uC2DC\uC885\uB4E4\uB3C4 \uC5C6\uB294 \uC637\uC790\uB77D\uC744 \uACC4\uC18D \uB4E4\uACE0 \uAC14\uC5B4\uC694.", location: "031" }] }, "palace-draft-v4": { title: "\uD1A0\uB07C\uC804", intro: ["\uBCD1\uB4E0 \uC6A9\uC655\uC740 \uD1A0\uB07C\uC758 \uAC04\uC744 \uAD6C\uD558\uB824 \uD574\uC694.", "\uC790\uB77C\uB97C \uB530\uB77C \uC218\uAD81\uC5D0 \uC628 \uD1A0\uB07C\uB294 \uB4A4\uB2A6\uAC8C \uADF8 \uC0AC\uC2E4\uC744 \uC54C\uAC8C \uB3FC\uC694."], art: "assets/reading/tokki-king-ill-v1.webp", source: "\u300E\uD1A0\uC0DD\uC804\u300F \xB7 \uAD6D\uB9BD\uC911\uC559\uB3C4\uC11C\uAD00 \uC18C\uC7A5 \uD544\uC0AC\uBCF8 KOL000022582", scope: "\uC774 \uD544\uC0AC\uBCF8\uC758 \uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.", parts: [{ title: "\uBCD1\uB4E0 \uC6A9\uC655", text: "\uC6A9\uC655\uC774 \uBCD1\uB4E4\uC790 \uC5EC\uB7EC \uC758\uC6D0\uC774 \uCE58\uB8CC\uD558\uB824 \uD588\uC5B4\uC694. \uD55C \uB3C4\uC0AC\uAC00 \uD1A0\uB07C\uC758 \uAC04\uC73C\uB85C \uC57D\uC744 \uB9CC\uB4E4\uBA74 \uB0AB\uB294\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uD1A0\uB07C\uB97C \uB370\uB824\uC624\uACA0\uB2E4\uBA70 \uC721\uC9C0\uB85C \uB098\uC130\uC5B4\uC694.", location: "PDF 2\u20135\uCABD" }, { title: "\uC790\uB77C\uC758 \uAD8C\uC720", text: "\uC721\uC9C0\uC5D0\uC11C \uD1A0\uB07C\uB97C \uB9CC\uB09C \uC790\uB77C\uB294 \uC218\uAD81\uC5D0 \uAC00\uBA74 \uBCBC\uC2AC\uC744 \uC5BB\uC744 \uC218 \uC788\uB2E4\uACE0 \uAD8C\uD588\uC5B4\uC694. \uD1A0\uB07C\uB294 \uB3CC\uC544\uC624\uAE30 \uC5B4\uB824\uC6B8\uAE4C \uAC71\uC815\uD588\uC9C0\uB9CC, \uC790\uB77C\uC758 \uB9D0\uC744 \uB4E3\uACE0 \uB4F1\uC5D0 \uC62C\uB77C \uBC14\uB2E4\uB97C \uAC74\uB11C\uC5B4\uC694.", location: "PDF 6\u201317\uCABD" }, { title: "\uC218\uAD81\uC5D0\uC11C \uC54C\uAC8C \uB41C \uC0AC\uC2E4", text: "\uC218\uAD81\uC5D0 \uB3C4\uCC29\uD55C \uD1A0\uB07C\uB294 \uC6A9\uC655\uC774 \uBCD1\uC744 \uACE0\uCE58\uB824\uACE0 \uC790\uAE30 \uAC04\uC744 \uAD6C\uD55C\uB2E4\uB294 \uAC83\uC744 \uC54C\uAC8C \uB418\uC5C8\uC5B4\uC694. \uD1A0\uB07C\uB294 \uC18D\uC558\uB2E4\uB294 \uAC83\uC744 \uAE68\uB2EB\uACE0 \uC0B4\uC544 \uB098\uAC08 \uBC29\uBC95\uC744 \uC0DD\uAC01\uD588\uC5B4\uC694.", location: "PDF 18\u201321\uCABD" }, { title: "\uAC04\uC744 \uB450\uACE0 \uC654\uB2E4\uB294 \uB9D0", text: "\uD1A0\uB07C\uB294 \uAC04\uC744 \uBAB8 \uBC16\uC5D0 \uB450\uC5C8\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uBC18\uBC15\uD558\uACE0, \uC6A9\uC655\uB3C4 \uC758\uC2EC\uD588\uC5B4\uC694. \uC6A9\uC655\uC774 \uC99D\uAC70\uB97C \uBB3C\uC5C8\uC9C0\uB9CC \uD1A0\uB07C\uB294 \uAC04\uC744 \uB530\uB85C \uB450\uC5C8\uB2E4\uB294 \uC124\uBA85\uC744 \uACC4\uC18D\uD588\uC5B4\uC694.", location: "PDF 21\u201327\uCABD" }, { title: "\uC721\uC9C0\uB85C \uB3CC\uC544\uAC00\uB294 \uAE38", text: "\uC6A9\uC655\uC740 \uAC04\uC744 \uAC00\uC838\uC640 \uBCD1\uC744 \uB0AB\uAC8C \uD574 \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uD1A0\uB07C\uC640 \uD568\uAED8 \uC721\uC9C0\uB85C \uD5A5\uD588\uC5B4\uC694.", location: "PDF 32\u201335\uCABD" }, { title: "\uC721\uC9C0\uC5D0\uC11C\uB3C4 \uC774\uC5B4\uC9C4 \uAC70\uC9D3\uB9D0", text: "\uC721\uC9C0\uC5D0 \uB2FF\uC790 \uC790\uB77C\uB294 \uAC04\uC744 \uCC3E\uC544 \uB3CC\uC544\uAC00\uC790\uACE0 \uD588\uC5B4\uC694. \uD1A0\uB07C\uB294 \uAC10\uCDB0 \uB454 \uAC04\uC774 \uB354\uC704\uC5D0 \uC0C1\uD588\uC744\uC9C0\uB3C4 \uBAA8\uB978\uB2E4\uBA70 \uC790\uB77C\uC5D0\uAC8C \uBA3C\uC800 \uB3CC\uC544\uAC00\uB77C\uACE0 \uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uBE48\uC190\uC73C\uB85C \uB3CC\uC544\uAC00\uBA74 \uBAA9\uC228\uC744 \uC783\uC744\uAE4C \uB450\uB824\uC6CC \uB0A8\uC740 \uAC83\uC774\uB77C\uB3C4 \uB2EC\uB77C\uACE0 \uC560\uC6D0\uD588\uC5B4\uC694.", location: "PDF 35\u201338\uCABD" }, { title: "\uC0B0\uC73C\uB85C \uB5A0\uB098\uB294 \uD1A0\uB07C", text: "\uD1A0\uB07C\uB294 \uBAB8\uC18D\uC758 \uAC04\uC744 \uC5B4\uB5BB\uAC8C \uB123\uC5C8\uB2E4 \uBE90\uB2E4 \uD560 \uC218 \uC788\uACA0\uB290\uB0D0\uBA70 \uC790\uB77C\uB97C \uAFB8\uC9D6\uC5C8\uC5B4\uC694. \uC790\uB77C\uAC00 \uB2E4\uC2DC \uB9D0\uC744 \uB4E4\uC5B4 \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD588\uC9C0\uB9CC, \uD1A0\uB07C\uB294 \uB2E4\uC2DC \uC18D\uC9C0 \uC54A\uACA0\uB2E4\uBA70 \uC0B0\uC73C\uB85C \uB5A0\uB0AC\uC5B4\uC694. \uC0B0\uC5D0\uC11C \uC544\uB0B4\uB97C \uB9CC\uB09C \uD1A0\uB07C\uB294 \uC218\uAD81\uC5D0\uC11C \uACAA\uC740 \uC77C\uC744 \uB4E4\uB824\uC92C\uC5B4\uC694.", location: "PDF 38\u201339\uCABD, 44\u201354\uCABD" }, { title: "\uC790\uB77C\uC758 \uB9C8\uC9C0\uB9C9", text: "\uD1A0\uB07C\uB97C \uB193\uCE5C \uC790\uB77C\uB294 \uBE48\uC190\uC73C\uB85C \uB3CC\uC544\uAC08 \uC77C\uC744 \uB450\uB824\uC6CC\uD558\uACE0 \uC6A9\uC655\uC744 \uC6D0\uB9DD\uD588\uC5B4\uC694. \uC774 \uD310\uBCF8\uC5D0\uC11C \uC790\uB77C\uB294 \uC218\uAD81\uC73C\uB85C \uB3CC\uC544\uAC00\uC9C0 \uBABB\uD558\uACE0 \uADF8\uACF3\uC5D0\uC11C \uC0DD\uC744 \uB9C8\uCCD0\uC694. \uAC70\uBD81\uC774 \uC790\uB77C\uB97C \uBC1C\uACAC\uD574 \uC218\uAD81\uC5D0 \uADF8 \uC18C\uC2DD\uC744 \uC54C\uB838\uC5B4\uC694.", location: "PDF 55\u201358\uCABD" }, { title: "\uC6A9\uC655\uC758 \uB9C8\uC9C0\uB9C9", text: "\uC218\uAD81\uC5D0\uC11C\uB294 \uD1A0\uB07C\uB97C \uC7A1\uC73C\uB7EC \uAD70\uC0AC\uB97C \uBCF4\uB0B4\uC790\uB294 \uB9D0\uAE4C\uC9C0 \uB098\uC654\uC5B4\uC694. \uC2E0\uD558\uB4E4 \uC0AC\uC774\uC5D0 \uB2E4\uD23C\uC774 \uC774\uC5B4\uC9C0\uACE0, \uC6A9\uC655\uC758 \uBCD1\uC740 \uB0AB\uC9C0 \uC54A\uC558\uC5B4\uC694. \uACB0\uAD6D \uC6A9\uC655\uC740 \uD0DC\uC790\uC5D0\uAC8C \uB2F9\uBD80\uB97C \uB0A8\uAE30\uACE0 \uC8FD\uC5C8\uC5B4\uC694.", location: "PDF 59\u201363\uCABD" }, { title: "\uC0C8 \uC6A9\uC655\uC774 \uB2E4\uC2A4\uB9AC\uB294 \uB098\uB77C", text: "\uD0DC\uC790\uAC00 \uC655\uC704\uB97C \uC774\uC5B4\uBC1B\uC558\uC5B4\uC694. \uD1A0\uB07C\uB294 \uC0C8 \uC6A9\uC655 \uC55E\uC5D0\uC11C \uBB34\uB364 \uC790\uB9AC\uC5D0 \uAD00\uD55C \uC758\uACAC\uC744 \uB0B4\uACE0, \uBCBC\uC2AC\uC744 \uBC1B\uC558\uC5B4\uC694. \uC774 \uD310\uBCF8\uC740 \uC0C8 \uC6A9\uC655\uC774 \uB098\uB77C\uB97C \uD3C9\uC548\uD558\uAC8C \uB2E4\uC2A4\uB9AC\uB294 \uBAA8\uC2B5\uC73C\uB85C \uB05D\uB098\uC694.", location: "PDF 63\u201369\uCABD" }] } };
  var l2 = { "palace-draft-v4": { title: "\uD1A0\uB07C\uC804", book: "\uD1A0\uB07C\uC804 \uB610\uB294 \uBCC4\uC8FC\uBD80\uC804", sourceLabel: "\uD1A0\uC0DD\uC804 \uD544\uC0AC\uBCF8 \uC0AC\uC9C4", url: "https://commons.wikimedia.org/w/index.php?title=File:CNTS-00047982738_\u514E\u751F\u50B3.pdf&oldid=1081086617", sourceNote: "\uC61B\uAE00\uC744 \uC190\uC73C\uB85C \uBCA0\uAEF4 \uC4F4 \uCC45\uC774\uC5D0\uC694. \uC77D\uAE30 \uC5B4\uB824\uC6B4 \uACF3\uC740 \uC120\uC0DD\uB2D8\uACFC \uD568\uAED8 \uC0B4\uD3B4\uBCF4\uC138\uC694.", bookNote: "\uD1A0\uB07C\uC804\uC740 \uCC45\uB9C8\uB2E4 \uB05D \uC774\uC57C\uAE30\uAC00 \uB2EC\uB77C\uC694. \uC77D\uC740 \uCC45\uC758 \uC81C\uBAA9\uACFC \uB9C8\uC9C0\uB9C9 \uC7A5\uBA74\uC744 \uD655\uC778\uD574 \uBCF4\uC138\uC694.", next: "\uC790\uB77C\uAC00 \uD1A0\uB07C\uB97C \uCC3E\uC544\uC624\uB294 \uC55E\uBD80\uBD84\uACFC \uD1A0\uB07C\uAC00 \uC721\uC9C0\uB85C \uB3CC\uC544\uC628 \uB4A4\uC5D0 \uC624\uAC04 \uB9D0\uC744 \uC77D\uC5B4 \uBCF4\uC138\uC694.", pairLesson: "\uD1A0\uB07C\uC640 \uC790\uB77C\uAC00 \uC6A9\uC655 \uC55E\uC5D0\uC11C \uC8FC\uACE0\uBC1B\uC740 \uCCAB\uB9D0\uC744 \uC9DA\uC2B5\uB2C8\uB2E4. \uC790\uB77C\uAC00 \uB4E4\uC740 \uB9D0\uB85C \uD1A0\uB07C\uC758 \uC18D\uB73B\uAE4C\uC9C0 \uC54C \uC218 \uC788\uC744\uC9C0 \uB450 \uC30D\uC774 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4.", lessons: ["\uC6A9\uC655\uC774 \uC65C \uAC04\uC744 \uAD6C\uD558\uB294\uC9C0\uBD80\uD130 \uD1A0\uB07C\uAC00 \uC721\uC9C0\uB85C \uB3CC\uC544\uC624\uAE30\uAE4C\uC9C0 \uC904\uAC70\uB9AC\uB97C \uC77D\uC2B5\uB2C8\uB2E4. \uC6D0\uC791 \uB300\uBAA9\uC5D0\uC11C \uD1A0\uB07C\uAC00 \uC7A5\uB2F4\uD55C \uB9D0\uACFC \uC6A9\uC655\uC774 \uB418\uBB3B\uB294 \uB9D0\uC744 \uCC3E\uC2B5\uB2C8\uB2E4.", "\uD1A0\uB07C\uB97C \uB9E1\uC544 \uD55C \uBC88 \uB05D\uAE4C\uC9C0 \uC9C4\uD589\uD569\uB2C8\uB2E4. \uC6A9\uAD81\uC758 \uAC19\uC740 \uAC08\uB9BC\uAE38\uC5D0\uC11C \uD1A0\uB07C\uC758 \uB9D0\uC744 \uD558\uB098 \uBC14\uAFB8\uC5B4 \uBD05\uB2C8\uB2E4. \uC790\uB77C\uAC00 \uC55E\uC11C \uB4E4\uC740 \uB9D0\uC744 \uAE30\uC5B5\uD558\uB294\uC9C0, \uC6A9\uC655\uC774 \uC5B4\uB5BB\uAC8C \uB2F5\uD558\uB294\uC9C0 \uB450 \uBC88\uC758 \uCCB4\uD5D8\uC744 \uACAC\uC8FC\uC5B4 \uBD05\uB2C8\uB2E4.", "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uC6A9\uAD81\uC758 \uD1A0\uB07C\uB97C \uB9E1\uC2B5\uB2C8\uB2E4. \uD1A0\uB07C\uB294 \uC0B4\uC544 \uB3CC\uC544\uAC00\uC57C \uD558\uACE0 \uC0C1\uB300\uB294 \uC99D\uAC70\uB97C \uC694\uAD6C\uD569\uB2C8\uB2E4. \uC774 \uC0C1\uD669\uC5D0\uC11C \uC65C \uADF8 \uB9D0\uC744 \uACE8\uB790\uB294\uC9C0 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4.", "\uD1A0\uB07C\uC758 \u201C\uBD84\uBA85\uD569\uB2C8\uB2E4\u201D\uC640 \uC6A9\uC655\uC774 \uC99D\uAC70\uB97C \uB418\uBB3B\uB294 \uB9D0\uC744 \uB2E4\uC2DC \uC77D\uC2B5\uB2C8\uB2E4. \uC721\uC9C0\uC5D0\uC11C \uC790\uB77C\uAC00 \uD1A0\uB07C\uC758 \uC6C3\uC74C\uC744 \uC5B4\uB5BB\uAC8C \uBC1B\uC544\uB4E4\uC600\uB294\uC9C0\uB3C4 \uC0B4\uD3B4\uBCF4\uACE0, \uD574\uB2F9 \uB300\uBAA9\uC744 \uC9DA\uC5B4 \uC790\uAE30 \uD574\uC11D\uC744 \uC124\uBA85\uD569\uB2C8\uB2E4."], load: "\uD1A0\uB07C\uB85C \uD55C \uBC88 \uB05D\uAE4C\uC9C0 \uC9C4\uD589\uD55C \uB4A4 \uAC08\uB9BC\uAE38 \uD55C \uACF3\uC5D0\uC11C \uB450 \uC120\uD0DD\uC744 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC790\uB77C\uC640 \uC6A9\uC655 \uCCB4\uD5D8\uC740 \uC120\uD0DD \uD65C\uB3D9\uC73C\uB85C \uB461\uB2C8\uB2E4.", adjust: "\uC77D\uC744 \uC2DC\uAC04\uC774 \uB354 \uD544\uC694\uD558\uBA74 \uB2E4\uB978 \uC778\uBB3C\uB85C \uB2E4\uC2DC \uD574 \uBCF4\uB294 \uC2DC\uAC04\uC744 \uC6A9\uAD81\uACFC \uC721\uC9C0 \uB300\uBAA9\uC744 \uD568\uAED8 \uC77D\uB294 \uB370 \uC501\uB2C8\uB2E4. \uD310\uBCF8\uB9C8\uB2E4 \uACB0\uB9D0\uC774 \uC5B4\uB5BB\uAC8C \uB2E4\uB978\uC9C0\uB294 \uCC45\uC73C\uB85C \uC774\uC5B4 \uC77D\uC744 \uB54C \uBE44\uAD50\uD569\uB2C8\uB2E4." }, "honggildong-v3": { title: "\uD64D\uAE38\uB3D9\uC804", book: "\uD64D\uAE38\uB3D9\uC804", sourceLabel: "\uD64D\uAE38\uB3D9\uC804 30\uC7A5 \uACBD\uD310\uBCF8\uC744 \uC61B \uD45C\uAE30 \uADF8\uB300\uB85C \uC62E\uAE34 \uAE00", url: "https://ko.wikisource.org/w/index.php?title=\uD64D\uAE38\uB3D9\uC804_(30\uC7A5_\uACBD\uD310\uBCF8)&oldid=460078", sourceNote: "\uC61B\uAE00\uC744 \uB2F9\uC2DC \uD45C\uAE30 \uADF8\uB300\uB85C \uC62E\uAE34 \uC790\uB8CC\uC608\uC694. \uC571\uC5D0\uC11C\uB294 \uAC19\uC740 \uB300\uBAA9\uC744 \uC26C\uC6B4 \uB9D0\uB85C \uC62E\uACBC\uC5B4\uC694.", bookNote: "\uCC45\uB9C8\uB2E4 \uC904\uC778 \uC7A5\uBA74\uACFC \uACB0\uB9D0\uC774 \uB2EC\uB77C\uC694. \uC77D\uC740 \uCC45\uC774 \uC5B4\uB290 \uD310\uBCF8\uC778\uC9C0, \uB204\uAC00 \uC5EE\uC5C8\uB294\uC9C0 \uD655\uC778\uD574 \uBCF4\uC138\uC694.", next: "\uB2EC\uBC24\uC5D0 \uC544\uBC84\uC9C0\uC640 \uC774\uC57C\uAE30\uD55C \uB4A4 \uAE38\uB3D9\uC774 \uC65C \uC9D1\uC744 \uB5A0\uB098\uB824 \uD588\uB294\uC9C0 \uC77D\uC5B4 \uBCF4\uC138\uC694. \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD88\uB7EC\uB3C4 \uB41C\uB2E4\uB294 \uD5C8\uB77D\uC744 \uBC1B\uC740 \uB4A4 \uB5A0\uB098\uB294 \uC7A5\uBA74\uB3C4 \uC774\uC5B4 \uC77D\uC5B4 \uBCF4\uC138\uC694.", pairLesson: "\uAE38\uB3D9\uACFC \uC544\uBC84\uC9C0\uAC00 \uB2EC\uBC24\uC5D0 \uC8FC\uACE0\uBC1B\uC740 \uB9D0 \uD558\uB098\uC529\uC744 \uC9DA\uC2B5\uB2C8\uB2E4. \uAC19\uC740 \uD638\uCE6D\uC744 \uB450 \uC0AC\uB78C\uC774 \uC5B4\uB5BB\uAC8C \uBC1B\uC544\uB4E4\uC600\uB294\uC9C0 \uB450 \uC30D\uC774 \uACAC\uC90D\uB2C8\uB2E4.", lessons: ["\uC804\uCCB4 \uC904\uAC70\uB9AC\uC5D0\uC11C \uB2EC\uBC24\uC5D0 \uC544\uBC84\uC9C0\uC640 \uB098\uB208 \uB300\uD654\uC640 \uC9D1\uC744 \uB5A0\uB098\uB294 \uB54C\uB97C \uCC3E\uC2B5\uB2C8\uB2E4. \uAE38\uB3D9\uC774 \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD80\uB974\uC9C0 \uBABB\uD558\uB294 \uB300\uBAA9\uC744 \uC77D\uACE0 \uCC98\uC74C \uC0DD\uAC01\uC744 \uC801\uC2B5\uB2C8\uB2E4.", "\uAE38\uB3D9\uC774 \uB418\uC5B4 \uC544\uBC84\uC9C0\uC5D0\uAC8C \uD560 \uB9D0\uC744 \uACE0\uB985\uB2C8\uB2E4. \uAC19\uC740 \uC790\uB9AC\uC5D0\uC11C \uB2E4\uB978 \uB9D0\uC744 \uACE8\uB790\uC744 \uB54C\uC640 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC774\uC5B4\uC9C0\uB294 \uC9D1\uC548\uC758 \uC704\uD611\uACFC \uAE38\uB3D9\uC774 \uB5A0\uB098\uBA70 \uC778\uC0AC\uD558\uB294 \uC7A5\uBA74\uC740 \uC694\uC57D\uACFC \uC6D0\uC791\uC5D0\uC11C \uC62E\uAE34 \uB300\uBAA9\uC744 \uAD6C\uBCC4\uD558\uBA70 \uC77D\uC2B5\uB2C8\uB2E4.", "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uB2EC\uBC24\uC758 \uAE38\uB3D9\uC744 \uB9E1\uC2B5\uB2C8\uB2E4. \uC774\uB54C \uAE38\uB3D9\uC774 \uC544\uB294 \uC77C\uC744 \uBC14\uD0D5\uC73C\uB85C, \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD80\uB974\uACE0 \uC2F6\uC740 \uAE4C\uB2ED\uC744 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4. \uD638\uCE6D\uC744 \uD5C8\uB77D\uBC1B\uB294 \uC77C\uC740 \uC774 \uB300\uD654 \uB4A4\uC5D0 \uC77C\uC5B4\uB0A9\uB2C8\uB2E4.", "\uAE38\uB3D9\uC774 \uB418\uD480\uC774\uD55C \uB9D0\uACFC \uC544\uBC84\uC9C0\uAC00 \uC18D\uC73C\uB85C \uD55C \uC0DD\uAC01, \uAE38\uB3D9\uC744 \uAFB8\uC9D6\uC740 \uB9D0\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uC2DC\uAC04\uC774 \uB0A8\uC73C\uBA74 \uC791\uBCC4 \uC778\uC0AC\uC5D0 \uB098\uC624\uB294 \u201C\uC18C\uC778\u201D\uACFC \u201C\uC18C\uC790\u201D\uB97C \uBE44\uAD50\uD574 \uD574\uC11D\uC5D0 \uB367\uBD99\uC785\uB2C8\uB2E4."], load: "\uC120\uD0DD \uD65C\uB3D9\uC740 \uAC00\uC871 \uC548\uC5D0\uC11C \uBD80\uB974\uB294 \uD638\uCE6D\uACFC \uC9D1\uC744 \uB5A0\uB098\uB294 \uC77C\uC5D0 \uC9D1\uC911\uD569\uB2C8\uB2E4. \uD65C\uBE48\uB2F9\uACFC \uC728\uB3C4\uAD6D \uC774\uC57C\uAE30\uB294 \uCC45\uC73C\uB85C \uC774\uC5B4 \uC77D\uC2B5\uB2C8\uB2E4.", adjust: "\uC774\uC5B4\uC9C0\uB294 \uC7A5\uBA74\uC744 \uCDA9\uBD84\uD788 \uC77D\uC5B4\uC57C \uD55C\uB2E4\uBA74 \uC544\uBC84\uC9C0\uB85C \uB2E4\uC2DC \uCCB4\uD5D8\uD558\uB294 \uC2DC\uAC04\uC744 \uC904\uC785\uB2C8\uB2E4. \uD65C\uBE48\uB2F9\uACFC \uC728\uB3C4\uAD6D\uC744 \uCC45\uC5D0\uC11C \uC77D\uC744 \uB54C\uB294 \uAC01 \uC7A5\uBA74\uC5D0\uC11C \uAE38\uB3D9\uC774 \uC5B4\uB5A4 \uCC98\uC9C0\uC5D0\uC11C \uD310\uB2E8\uD588\uB294\uC9C0 \uB2EC\uBC24\uACFC \uACAC\uC8FC\uC5B4 \uBD05\uB2C8\uB2E4." }, "happy-prince-v1": { title: "\uD589\uBCF5\uD55C \uC655\uC790", book: "\uC624\uC2A4\uCE74 \uC640\uC77C\uB4DC\uC758 \uD589\uBCF5\uD55C \uC655\uC790", sourceLabel: "The Happy Prince \uC601\uC5B4 \uC6D0\uBB38", url: "https://www.gutenberg.org/cache/epub/902/pg902-images.html", sourceNote: "\uC601\uC5B4\uB85C \uB41C \uB3D9\uD654\uC9D1\uC774\uC5D0\uC694. \uBAA9\uCC28\uC5D0\uC11C The Happy Prince\uB97C \uACE0\uB974\uBA74 \uC601\uC5B4 \uC6D0\uBB38\uC774 \uB098\uC640\uC694.", bookNote: "\uC6B0\uB9AC\uB9D0\uB85C \uB05D\uAE4C\uC9C0 \uC77D\uACE0 \uC2F6\uB2E4\uBA74 \uB3C4\uC11C\uAD00\uC5D0\uC11C \uBC88\uC5ED\uBCF8\uC744 \uCC3E\uC544\uBCF4\uC138\uC694. \uAC19\uC740 \uC7A5\uBA74\uB3C4 \uC62E\uAE34\uC774\uB9C8\uB2E4 \uD45C\uD604\uC774 \uB2EC\uB77C\uC694.", next: "\uC81C\uBE44\uAC00 \uCC98\uC74C\uC5D0 \uC65C \uADF8\uACF3\uC5D0 \uBA38\uBB3C\uB800\uB294\uC9C0 \uC77D\uC5B4 \uBCF4\uC138\uC694. \uC774\uC57C\uAE30 \uB05D\uC5D0\uC11C \uC0AC\uB78C\uB4E4\uC774 \uB3D9\uC0C1\uC744 \uB450\uACE0 \uD55C \uB9D0\uACFC \uB0A9 \uC2EC\uC7A5 \uC7A5\uBA74\uC744 \uD568\uAED8 \uC0B4\uD3B4\uBCF4\uC138\uC694.", pairLesson: "\uCCAB\uB0A0 \uBC24\uC5D0 \uC655\uC790\uC640 \uC81C\uBE44\uAC00 \uB098\uB208 \uB9D0\uC744 \uC9DA\uC2B5\uB2C8\uB2E4. \uC81C\uBE44\uAC00 \uB354 \uBA38\uBB3C\uAC70\uB098 \uB5A0\uB098\uBA74 \uC655\uC790\uAC00 \uBB34\uC5C7\uC744 \uC54C \uC218 \uC788\uB294\uC9C0 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4.", lessons: ["\uC804\uCCB4 \uC904\uAC70\uB9AC\uC640 \uC655\uC790\uAC00 \uB208\uBB3C\uC744 \uD758\uB9AC\uB294 \uCCAB \uB300\uD654 \uB300\uBAA9\uC744 \uC77D\uACE0 \uCCAB \uBD80\uD0C1\uC774 \uB098\uC628 \uAE4C\uB2ED\uC744 \uC0B4\uD3B4\uBD05\uB2C8\uB2E4. \uB2F4\uC7A5 \uC548\uC5D0\uC11C \uD589\uBCF5\uC774\uB77C \uBD88\uB9AC\uB358 \uC0B6\uACFC \uB192\uC740 \uAE30\uB465 \uC704 \uB0A9 \uC2EC\uC7A5\uC758 \uB208\uBB3C\uC744 \uBE44\uAD50\uD558\uBA70, \uCCAB\uB0A0 \uBC24\uC758 \uC655\uC790\uAC00 \uC54C\uACE0 \uC788\uB358 \uC77C\uC744 \uACB0\uB9D0\uC744 \uBBF8\uB9AC \uC77D\uC740 \uD559\uC0DD\uC774 \uC544\uB294 \uC77C\uACFC \uB098\uB204\uC5B4 \uBD05\uB2C8\uB2E4.", "\uCCAB \uD654\uBA74\uC5D0\uC11C \u2018\uD63C\uC790 \uD558\uAE30\u2019\uB97C \uB20C\uB7EC \uCC45\uC7A5\uC744 \uC5FD\uB2C8\uB2E4. \uD589\uBCF5\uD55C \uC655\uC790\uB97C \uD3BC\uCE58\uACE0 \uC655\uC790\uB098 \uC81C\uBE44\uB97C \uACE8\uB77C \uD55C \uBC88 \uC9C4\uD589\uD569\uB2C8\uB2E4. \uD604\uC7A5\uC744 \uC9C1\uC811 \uBCF8 \uC81C\uBE44\uC640 \uC804\uD574 \uB4E3\uB294 \uC655\uC790\uC758 \uCC28\uC774\uB97C \uC0B4\uD53C\uACE0, \uB05D\uAE4C\uC9C0 \uC77D\uC740 \uD559\uC0DD\uC740 \uAD81\uAE08\uD55C \uBC24\uC758 \uAC08\uB9BC\uAE38\uB85C \uB3CC\uC544\uAC00 \uB2E4\uB978 \uC120\uD0DD\uACFC \uACB0\uACFC\uB97C \uBE44\uAD50\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC6D0\uC791 \uC804\uCCB4\uB97C \uD55C\uAEBC\uBC88\uC5D0 \uB2E4\uC2DC \uC77D\uB294 \uACFC\uC81C\uB85C \uB298\uB9AC\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "\uC655\uC790\uB098 \uC81C\uBE44 \uD55C \uC778\uBB3C\uC744 \uB9E1\uC544 \uCCAB \uC120\uD0DD\uC758 \uAE4C\uB2ED\uC744 \uB098\uB208 \uB4A4 \uAC01\uC790 \uB2E4\uC2DC \uACE0\uB985\uB2C8\uB2E4. \uAC19\uC740 \uC778\uBB3C\uC744 \uB9E1\uACE0\uB3C4 \uCE5C\uAD6C\uAC00 \uB2E4\uB978 \uB9D0\uC744 \uACE0\uB978 \uAE4C\uB2ED\uC744 \uB4E4\uC5B4 \uBD05\uB2C8\uB2E4.", "\uCCB4\uD5D8\uC5D0\uC11C \uB4E4\uC740 \uB9D0\uC774\uB098 \uBCF8 \uD589\uB3D9 \uD558\uB098\uB97C \uC6D0\uC791\uC5D0\uC11C \uC9DA\uC740 \uD45C\uD604\uACFC \uBE44\uAD50\uD558\uACE0 \uCC98\uC74C \uC0DD\uAC01\uACFC \uB098\uB780\uD788 \uB3CC\uC544\uBD05\uB2C8\uB2E4. \uB3C4\uC6C0\uC744 \uBC1B\uC740 \uC0AC\uB78C\uB4E4\uACFC \uACC1\uC744 \uC9C0\uD0A8 \uC81C\uBE44, \uAC89\uBAA8\uC2B5\uACFC \uC4F8\uBAA8\uB97C \uB530\uC9C4 \uC2DC\uC7A5\uACFC \uBBF8\uC220 \uAD50\uC218, \uB0A9 \uC2EC\uC7A5\uACFC \uC8FD\uC740 \uC0C8\uB97C \uACE0\uB978 \uB9C8\uC9C0\uB9C9 \uC7A5\uBA74\uC744 \uB300\uC870\uD558\uBA70 \uC790\uAE30 \uD574\uC11D\uACFC \uC791\uAC00\uC758 \uAD6C\uC131 \uC758\uB3C4\uB97C \uC124\uBA85\uD569\uB2C8\uB2E4."], lessonBudgets: { 2: [["\uC218\uC5C5 \uCC38\uAC00", 5], ["\uC778\uBB3C \uC120\uD0DD\uACFC \uB300\uD654 \uC77D\uAE30", 20], ["\uACB0\uACFC\uC640 \uC6D0\uC791 \uC77D\uAE30", 10], ["\uD1A0\uC758\uC640 \uC815\uB9AC", 5]] }, load: "3\uCC28\uC2DC\uC5D0\uB294 \uBAA8\uB460 \uC218\uC5C5 \uD55C \uBC29\uC2DD\uB9CC \uC9C4\uD589\uD569\uB2C8\uB2E4. \uC2DC\uAC04 \uBC30\uBD84\uC740 40\uBD84 \uC218\uC5C5\uC744 \uC704\uD55C \uC81C\uC548\uC785\uB2C8\uB2E4. \uAC19\uC740 \uC778\uBB3C \uC218\uC5C5\uC5D0\uC11C\uB294 20\uBD84 \uC911 7\uBD84\uC744 \uCCAB \uC120\uD0DD, 7\uBD84\uC744 \uD1A0\uC758, 6\uBD84\uC744 \uC7AC\uC120\uD0DD\uC5D0 \uC501\uB2C8\uB2E4. \uC2E4\uC81C \uC811\uC18D\uACFC \uC77D\uAE30\uC5D0 \uAC78\uB9B0 \uC2DC\uAC04\uC740 \uC218\uC5C5\uC5D0\uC11C \uB530\uB85C \uAE30\uB85D\uD569\uB2C8\uB2E4.", adjust: "\uD55C \uCC28\uC2DC\uC5D0 \uC0AC\uAC74\uC744 \uB2E4 \uC77D\uAE30 \uC5B4\uB835\uB2E4\uBA74 \uC77D\uB294 \uC911\uC778 \uC7A5\uBA74\uC744 \uC774\uC5B4\uC11C \uD560 \uC218 \uC788\uAC8C \uB450\uACE0, \uB2E4\uC74C \uCC28\uC2DC\uC5D0 \uC6D0\uC791 \uBE44\uAD50\uC640 \uAC10\uC0C1 \uC2DC\uAC04\uC744 \uD655\uBCF4\uD569\uB2C8\uB2E4. \uC6D0\uC791 \uC77D\uAE30 \uCC3D\uC758 \u2018\uC904\uAC70\uB9AC\uC640 \uB2E4\uB978 \uC778\uBB3C\uC758 \uB300\uBAA9\u2019\uC744 \uD3BC\uCE58\uBA74 \uC7AC\uBD09\uC0AC\uB098 \uC2DC\uC7A5\uC774 \uB098\uC624\uB294 \uB300\uBAA9\uC744 \uACE8\uB77C \uC77D\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC5B4\uBA38\uB2C8\uAC00 \uC5B4\uB5A4 \uC0C1\uD0DC\uC600\uB294\uC9C0, \uC2DC\uC7A5\uACFC \uBBF8\uC220 \uAD50\uC218\uAC00 \uB3D9\uC0C1\uC744 \uBCF4\uACE0 \uBB34\uC2A8 \uB9D0\uC744 \uD588\uB294\uC9C0 \uD568\uAED8 \uC0B4\uD3B4\uBD05\uB2C8\uB2E4." }, "everlasting-shirt-v1": { title: "\uB9CC\uB144 \uC0E4\uC4F0", book: "\uBC29\uC815\uD658\uC758 \uB9CC\uB144 \uC0E4\uC4F0 \uB610\uB294 \uB9CC\uB144 \uC154\uCE20", sourceLabel: "\uB9CC\uB144 \uC154\uCE20\uB97C \uC62E\uACA8 \uC801\uC740 \uD55C\uAD6D\uC5B4 \uC804\uBB38", url: "https://ko.wikisource.org/w/index.php?title=\uB9CC\uB144_\uC154\uCE20&oldid=263594", sourceNote: "\uC61B\uB9D0\uACFC \uD45C\uAE30\uAC00 \uB0A8\uC544 \uC788\uB294 \uD55C\uAD6D\uC5B4 \uAE00 \uC804\uCCB4\uB97C \uBCFC \uC218 \uC788\uC5B4\uC694. \uCC98\uC74C \uBC1C\uD45C\uD55C \uC778\uC1C4\uBCF8\uACFC\uB294 \uC544\uC9C1 \uB300\uC870\uB97C \uB9C8\uCE58\uC9C0 \uBABB\uD588\uC5B4\uC694.", bookNote: "\uB3C4\uC11C\uAD00\uC5D0\uC11C \u201C\uB9CC\uB144 \uC154\uCE20\u201D\uB77C\uB294 \uC81C\uBAA9\uC73C\uB85C\uB3C4 \uCC3E\uC544\uBCF4\uC138\uC694. \uC5B4\uB824\uC6B4 \uB0B1\uB9D0\uC774 \uB098\uC624\uBA74 \uC120\uC0DD\uB2D8\uACFC \uD568\uAED8 \uC77D\uC5B4 \uBCF4\uC138\uC694.", next: "\uD3C9\uC18C \uCC3D\uB0A8\uC774\uAC00 \uC5B4\uB5A4 \uC544\uC774\uC600\uB294\uC9C0 \uC77D\uC5B4 \uBCF4\uC138\uC694. \uB2E4\uC74C \uB0A0 \uCC3D\uB0A8\uC774\uAC00 \uBD88\uC774 \uB0AC\uB358 \uC77C\uACFC \uC5B4\uBA38\uB2C8 \uC774\uC57C\uAE30\uB97C \uB4E4\uB824\uC8FC\uB294 \uC7A5\uBA74\uAE4C\uC9C0 \uC774\uC5B4 \uC77D\uC5B4 \uBCF4\uC138\uC694.", pairLesson: "\uC6B4\uB3D9\uC7A5\uC5D0\uC11C \uC120\uC0DD\uB2D8\uC774 \uCC98\uC74C \uBCF8 \uAC83\uACFC \uCC3D\uB0A8\uC774\uAC00 \uC9C1\uC811 \uB9D0\uD55C \uAC83\uC744 \uAD6C\uBCC4\uD569\uB2C8\uB2E4. \uCC3D\uB0A8\uC774\uAC00 \uB9D0\uD558\uC9C0 \uC54A\uC740 \uC0AC\uC815\uC744 \uC9DD\uC5D0\uAC8C \uB300\uC2E0 \uC124\uBA85\uD560 \uD544\uC694\uB294 \uC5C6\uC2B5\uB2C8\uB2E4.", lessons: ["\uC804\uCCB4 \uC904\uAC70\uB9AC\uC5D0\uC11C \uCCB4\uC870\uB97C \uD55C \uB0A0\uACFC \uCC3D\uB0A8\uC774\uAC00 \uC9C0\uB09C \uC77C\uC744 \uB4E4\uB824\uC900 \uB2E4\uC74C \uB0A0\uC744 \uAD6C\uBCC4\uD569\uB2C8\uB2E4. \uD3C9\uC18C\uC640 \uB2EC\uB9AC \uCC3D\uB0A8\uC774\uAC00 \uBA38\uBB47\uAC70\uB9AC\uB294 \uB300\uBAA9\uC744 \uCC3E\uC544 \uC77D\uC2B5\uB2C8\uB2E4.", "\uCC3D\uB0A8\uC774\uB97C \uB9E1\uC544 \uD55C \uACBD\uB85C\uB97C \uCCB4\uD5D8\uD569\uB2C8\uB2E4. \uC0AC\uC815\uC744 \uC804\uD558\uB294 \uB9D0\uC744 \uBC14\uAFB8\uBA74 \uC5B4\uB5A4 \uBC18\uC751\uC774 \uB3CC\uC544\uC624\uB294\uC9C0 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uB2E4\uB978 \uC778\uBB3C\uC774 \uC54C\uAC8C \uB41C \uC0AC\uC2E4\uACFC \uB0B4\uAC00 \uC9D0\uC791\uD55C \uADF8 \uC778\uBB3C\uC758 \uB9C8\uC74C\uC744 \uB098\uB204\uC5B4 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4.", "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uC6B4\uB3D9\uC7A5\uC758 \uCC3D\uB0A8\uC774\uB97C \uB9E1\uC544 \uC5B4\uB5A4 \uB9D0\uB85C \uC0AC\uC815\uC744 \uC804\uD560\uC9C0 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4. \uD559\uC0DD\uC740 \uC791\uD488 \uC18D \uCC3D\uB0A8\uC774\uC758 \uC0AC\uC815\uC744 \uB450\uACE0 \uB9D0\uD569\uB2C8\uB2E4. \uC790\uAE30 \uAC00\uC815 \uC774\uC57C\uAE30\uB294 \uC694\uAD6C\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "\uC6C3\uC74C \uB4A4\uC758 \uCE68\uBB35\uACFC \uC120\uC0DD\uB2D8\uC758 \uB9D0\uD22C\uAC00 \uB2EC\uB77C\uC9C4 \uB300\uBAA9\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uCC3D\uB0A8\uC774\uAC00 \uD55C \uBC8C\uC744 \uB450 \uBC8C\uC774\uB77C\uACE0 \uB9D0\uD55C \uC77C\uC744 \uB3CC\uC544\uBCF4\uB294 \uB300\uBAA9\uB3C4 \uC77D\uACE0 \uCC98\uC74C \uC0DD\uAC01\uACFC \uACAC\uC90D\uB2C8\uB2E4."], load: "\uCCAB\uB0A0 \uC6B4\uB3D9\uC7A5\uC5D0\uC11C \uC788\uC5C8\uB358 \uC77C\uC744 \uB2E4\uC74C \uB0A0 \uCC3D\uB0A8\uC774\uC758 \uC774\uC57C\uAE30\uC640 \uC5F0\uACB0\uD574 \uC77D\uC2B5\uB2C8\uB2E4. \uCC3D\uB0A8\uC774\uC640 \uC120\uC0DD\uB2D8 \uC911 \uD55C \uC5ED\uD560\uB9CC \uCCB4\uD5D8\uD574\uB3C4 \uB429\uB2C8\uB2E4.", adjust: "\uAD50\uC0AC\uAC00 \uBA3C\uC800 \uC18C\uB9AC \uB0B4\uC5B4 \uC77D\uACE0 \uD559\uC0DD\uC774 \uB2E4\uC2DC \uC77D\uAC8C \uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uBA3C\uC800 \uC77D\uC740 \uD559\uC0DD\uC5D0\uAC8C\uB294 \uC55E\uBD80\uBD84\uC5D0\uC11C \uCC3D\uB0A8\uC774\uC758 \uC775\uC0B4\uC2A4\uB7EC\uC6B4 \uB9D0\uC774\uB098 \uD589\uB3D9\uC744 \uCC3E\uC544 \uCCB4\uC870 \uB0A0\uACFC \uACAC\uC8FC\uC5B4 \uBCF4\uAC8C \uD569\uB2C8\uB2E4. \uAC01\uC790 \uC790\uAE30 \uC18D\uB3C4\uB85C \uC77D\uC744 \uC2DC\uAC04\uC744 \uC90D\uB2C8\uB2E4." }, "emperor-clothes-v1": { title: "\uBC8C\uAC70\uBC97\uC740 \uC784\uAE08\uB2D8", book: "\uC548\uB370\uB974\uC13C\uC758 \uBC8C\uAC70\uBC97\uC740 \uC784\uAE08\uB2D8 \uB610\uB294 \uD669\uC81C\uC758 \uC0C8 \uC637", sourceLabel: "Keiserens nye Kl\xE6der \uB374\uB9C8\uD06C\uC5B4 \uC6D0\uBB38", url: "https://da.wikisource.org/w/index.php?title=Keiserens_nye_Kl\xE6der&oldid=68277", sourceNote: "\uB374\uB9C8\uD06C\uC5B4\uB85C \uC4F4 \uC6D0\uBB38\uC774\uC5D0\uC694.", bookNote: "\uC6B0\uB9AC\uB9D0\uB85C \uB05D\uAE4C\uC9C0 \uC77D\uACE0 \uC2F6\uB2E4\uBA74 \uB3C4\uC11C\uAD00\uC5D0\uC11C \uBC88\uC5ED\uBCF8\uC744 \uCC3E\uC544\uBCF4\uC138\uC694. \uC62E\uAE34\uC774\uC5D0 \uB530\uB77C \uC81C\uBAA9\uACFC \uBB38\uC7A5\uC774 \uB2EC\uB77C\uC694.", next: "\uBE48 \uBCA0\uD2C0 \uC55E\uC5D0\uC11C \uC2E0\uD558\uC640 \uC784\uAE08\uC774 \uD55C \uB9D0, \uAC70\uB9AC\uC5D0\uC11C \uC544\uC774\uAC00 \uD55C \uB9D0\uC744 \uC774\uC5B4 \uC77D\uC5B4 \uBCF4\uC138\uC694.", pairLesson: "\uC2E0\uD558\uAC00 \uBCA0\uD2C0\uC5D0\uC11C \uBCF8 \uAC83\uACFC \uC784\uAE08\uC5D0\uAC8C \uBCF4\uACE0\uD55C \uB9D0\uC744 \uACAC\uC90D\uB2C8\uB2E4. \uC784\uAE08\uC774 \uBCF4\uACE0\uB97C \uB4E3\uACE0 \uBB34\uC5C7\uC744 \uD655\uC778\uD560 \uC218 \uC788\uC5C8\uB294\uC9C0 \uBB3B\uC2B5\uB2C8\uB2E4.", lessons: ["\uC804\uCCB4 \uC904\uAC70\uB9AC\uC640 \uBE48 \uBCA0\uD2C0 \uC7A5\uBA74\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \u201C\uBCF4\uC9C0 \uBABB\uD558\uBA74 \uC5B4\uB9AC\uC11D\uB2E4\u201D\uB294 \uC9C1\uACF5\uC758 \uC8FC\uC7A5\uC785\uB2C8\uB2E4. \uBCA0\uD2C0 \uC55E\uC5D0\uC11C \uC2E4\uC81C\uB85C \uBB34\uC5C7\uC744 \uBCFC \uC218 \uC788\uC5C8\uB294\uC9C0 \uADF8 \uB9D0\uACFC \uAD6C\uBCC4\uD569\uB2C8\uB2E4.", "\uC2E0\uD558\uB97C \uB9E1\uC544 \uC9C1\uC811 \uBCF8 \uAC83\uC744 \uB5A0\uC62C\uB9AC\uACE0 \uC784\uAE08\uC5D0\uAC8C \uC804\uD560 \uB9D0\uC744 \uACE8\uB77C \uBC18\uC751\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uAC19\uC740 \uC790\uB9AC\uC5D0\uC11C \uB2E4\uB978 \uB9D0\uC744 \uD588\uC744 \uB54C\uC640 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC2E0\uD558\uAC00 \uADF8\uB54C \uC54C \uC218 \uC788\uB294 \uC77C\uC744 \uBA3C\uC800 \uC9DA\uC2B5\uB2C8\uB2E4. \uB2E4\uB978 \uC778\uBB3C\uC758 \uC18D\uC0DD\uAC01\uC740 \uC6D0\uC791\uC744 \uC77D\uC744 \uB54C \uD655\uC778\uD569\uB2C8\uB2E4.", "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uC784\uAE08\uC5D0\uAC8C \uBCF4\uACE0\uD558\uB294 \uC2E0\uD558\uB97C \uB9E1\uC2B5\uB2C8\uB2E4. \uC9C1\uC811 \uBCF8 \uAC83\uACFC \uB4E4\uC740 \uB9D0, \uC9D0\uC791\uD55C \uAC83\uC744 \uB098\uB204\uC5B4 \uCCAB \uC120\uD0DD\uC758 \uAE4C\uB2ED\uC744 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4. \uCE5C\uAD6C\uC758 \uB9D0\uC744 \uB4E3\uACE0 \uAC01\uC790 \uB2E4\uC2DC \uC120\uD0DD\uD569\uB2C8\uB2E4.", "\uC778\uBB3C\uC774 \uC18D\uC73C\uB85C \uD55C \uC0DD\uAC01\uACFC \uC785 \uBC16\uC73C\uB85C \uB0B8 \uCE6D\uCC2C\uC744 \uB098\uB780\uD788 \uC77D\uC2B5\uB2C8\uB2E4. \uC544\uC774\uAC00 \uB9D0\uD55C \uB4A4\uC5D0\uB3C4 \uC784\uAE08\uC774 \uD589\uC9C4\uC744 \uACC4\uC18D\uD558\uB294 \uB300\uBAA9\uC744 \uC0B4\uD3B4\uBCF4\uACE0, \uC791\uD488 \uC18D \uB9D0\uC744 \uB4E4\uC5B4 \uADF8 \uC778\uBB3C\uC744 \uC5B4\uB5BB\uAC8C \uBCF4\uC558\uB294\uC9C0 \uC124\uBA85\uD569\uB2C8\uB2E4."], load: "\uC2E0\uD558\uAC00 \uD310\uB2E8\uD558\uB294 \uC7A5\uBA74\uC744 \uC911\uC2EC\uC73C\uB85C \uC77D\uC2B5\uB2C8\uB2E4. \uC6D0\uC791\uC5D0\uC11C \uC778\uBB3C\uC758 \uC18D\uC0DD\uAC01\uACFC \uC785 \uBC16\uC73C\uB85C \uD55C \uB9D0\uC774 \uB4DC\uB7EC\uB098\uB294 \uB300\uBAA9\uC744 \uD568\uAED8 \uBD05\uB2C8\uB2E4. \uB354 \uBE44\uAD50\uD574 \uBCF4\uACE0 \uC2F6\uC740 \uD559\uC0DD\uC740 \uC784\uAE08\uC758 \uAD00\uC810\uC73C\uB85C\uB3C4 \uCCB4\uD5D8\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", adjust: "\uC2DC\uAC04\uC774 \uBD80\uC871\uD558\uBA74 \uC784\uAE08 \uC5ED\uD560 \uCCB4\uD5D8\uC744 \uC904\uC774\uACE0 \uC784\uAE08\uC774 \uB098\uC624\uB294 \uC6D0\uC791 \uB300\uBAA9\uC744 \uD568\uAED8 \uC77D\uC2B5\uB2C8\uB2E4. \uC544\uC774\uC758 \uB9D0\uC774 \uAC70\uB9AC\uC5D0\uC11C \uC5B4\uB5BB\uAC8C \uD37C\uC9C0\uB294\uC9C0\uB294 \uC774\uC5B4 \uC77D\uAE30 \uC9C8\uBB38\uC73C\uB85C \uB0A8\uAE38 \uC218 \uC788\uC2B5\uB2C8\uB2E4." } };

  // web/dist/react/shared-AMEDSZTZ.js
  var o4 = () => new Error("\uC774\uC57C\uAE30 \uC815\uBCF4\uC758 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC5F0\uACB0\uD574 \uC8FC\uC138\uC694.");
  function d(e3) {
    if (!e3 || typeof e3 != "object" || Array.isArray(e3)) throw o4();
    return Object.fromEntries(Object.entries(e3));
  }
  function l3(e3) {
    if (typeof e3 != "string") throw o4();
    return e3;
  }
  function b2(e3) {
    if (typeof e3 != "number" || !Number.isFinite(e3)) throw o4();
    return e3;
  }
  function y(e3, n2) {
    if (!Array.isArray(e3)) throw o4();
    return e3.map((r) => n2(r));
  }
  var I = { same: "\uC0DD\uAC01\uC774 \uADF8\uB300\uB85C\uC608\uC694", clearer: "\uC0DD\uAC01\uC740 \uAC19\uACE0, \uAE4C\uB2ED\uC774 \uB354 \uBD84\uBA85\uD574\uC84C\uC5B4\uC694", changed: "\uC0DD\uAC01\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694" };
  function $(e3) {
    return e3 ? "\uCC98\uC74C \uC0DD\uAC01\uACFC \uACAC\uC8FC\uC5B4, \uC9C0\uAE08 \uC0DD\uAC01\uC758 \uAE4C\uB2ED\uC774 \uB418\uB294 \uB9D0\uC744 \uC368 \uBCF4\uC138\uC694. \uC0DD\uAC01\uC774 \uADF8\uB300\uB85C\uC5EC\uB3C4 \uAD1C\uCC2E\uC544\uC694." : "\uC791\uD488\uC5D0\uC11C \uC5B4\uB5A4 \uB9D0\uC774\uB098 \uD589\uB3D9\uC744 \uC77D\uACE0 \uADF8\uB807\uAC8C \uC0DD\uAC01\uD588\uB294\uC9C0 \uD568\uAED8 \uC368 \uBCF4\uC138\uC694.";
  }

  // web/dist/react/prince-workspace.js
  var mt = o(Xf(), 1);
  var wt = o(rS(), 1);
  var S = o(Xf(), 1);
  var et = o(o1(), 1);
  var T = { version: "prince-entry-reading-v1", source: "Oscar Wilde, The Happy Prince \xB7 Project Gutenberg #902", url: "https://www.gutenberg.org/files/902/902-h/902-h.htm", evidence: "evidence/literature/phase37/happy-prince.txt", label: "\uC6D0\uC791 \uB300\uBAA9 \xB7 \uD55C\uAD6D\uC5B4 \uC62E\uAE40", omissions: "\uC81C\uBE44\uAC00 \uB3C4\uC2DC\uC5D0 \uB3C4\uCC29\uD558\uAE30 \uC804 \uC774\uC57C\uAE30\uB294 \uC55E\uC5D0 \uB354 \uC788\uC5B4\uC694. \uB450 \uBC88\uC9F8\uC640 \uC138 \uBC88\uC9F8 \uB300\uBAA9 \uC0AC\uC774\uC5D0\uC11C\uB294 \uC81C\uBE44\uAC00 \uB3D9\uC0C1\uC758 \uC7AC\uB8CC\uB97C \uD63C\uC7A3\uB9D0\uB85C \uC0DD\uAC01\uD558\uB294 \uBD80\uBD84\uC744 \uC0DD\uB7B5\uD588\uC5B4\uC694. \uB300\uBAA9 \uC81C\uBAA9\uC740 \uC77D\uAE30 \uC27D\uAC8C \uBD99\uC600\uC5B4\uC694.", question: "\uC655\uC790\uB294 \uAD81\uC804\uC5D0 \uC788\uC744 \uB54C\uC640 \uC9C0\uAE08, \uBB34\uC5C7\uC744 \uB2E4\uB974\uAC8C \uBCF4\uACE0 \uC788\uB098\uC694? \uAE00\uC5D0\uC11C \uCC3E\uC740 \uB9D0\uC744 \uD568\uAED8 \uB0A8\uACA8\uB3C4 \uC88B\uC544\uC694.", pages: [{ title: "\uD589\uBCF5\uD55C \uC655\uC790\uC758 \uB208\uBB3C", lines: [565, 578], paragraphs: ["\uD589\uBCF5\uD55C \uC655\uC790\uC758 \uB208\uC5D0\uB294 \uB208\uBB3C\uC774 \uAC00\uB4DD\uD588\uACE0, \uB208\uBB3C\uC740 \uAE08\uBE5B \uBEA8\uC744 \uD0C0\uACE0 \uD758\uB800\uB2E4. \uB2EC\uBE5B\uC5D0 \uBE44\uCE5C \uC5BC\uAD74\uC774 \uB108\uBB34\uB098 \uC544\uB984\uB2E4\uC6CC \uC791\uC740 \uC81C\uBE44\uB294 \uAC00\uC5FE\uC740 \uB9C8\uC74C\uC774 \uB4E4\uC5C8\uB2E4.", `\u201C\uB204\uAD6C\uC138\uC694?\u201D \uC81C\uBE44\uAC00 \uBB3C\uC5C8\uB2E4.
\u201C\uB098\uB294 \uD589\uBCF5\uD55C \uC655\uC790\uC57C.\u201D
\u201C\uADF8\uB7F0\uB370 \uC65C \uC6B8\uACE0 \uACC4\uC138\uC694?\u201D \uC81C\uBE44\uAC00 \uBB3C\uC5C8\uB2E4. \u201C\uC800\uB97C \uD760\uBED1 \uC801\uC168\uC796\uC544\uC694.\u201D`] }, { title: "\uB2F4\uC7A5 \uC548\uACFC \uB192\uC740 \uBC1B\uCE68\uB300", lines: [581, 593], paragraphs: ["\u201C\uB0B4\uAC00 \uC0B4\uC544\uC11C \uC0AC\uB78C\uC758 \uC2EC\uC7A5\uC744 \uAC00\uC9C0\uACE0 \uC788\uC744 \uB54C\uB294 \uB208\uBB3C\uC774 \uBB34\uC5C7\uC778\uC9C0 \uBAB0\uB790\uC5B4. \uC2AC\uD514\uC774 \uB4E4\uC5B4\uC62C \uC218 \uC5C6\uB294 \uC0C1\uC218\uC2DC \uAD81\uC804\uC5D0\uC11C \uC0B4\uC558\uAC70\uB4E0. \uB0AE\uC5D0\uB294 \uC815\uC6D0\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uACFC \uB180\uACE0, \uC800\uB141\uC5D0\uB294 \uD070 \uD640\uC5D0\uC11C \uC55E\uC7A5\uC11C \uCDA4\uC744 \uCD94\uC5C8\uC9C0. \uC815\uC6D0 \uB458\uB808\uC5D0\uB294 \uC544\uC8FC \uB192\uC740 \uB2F4\uC7A5\uC774 \uC788\uC5C8\uC9C0\uB9CC, \uADF8 \uB108\uBA38\uC5D0 \uBB34\uC5C7\uC774 \uC788\uB294\uC9C0 \uBB3C\uC73C\uB824 \uD558\uC9C0 \uC54A\uC558\uC5B4. \uB0B4 \uC8FC\uC704\uB294 \uBAA8\uB450 \uC544\uB984\uB2E4\uC6E0\uC73C\uB2C8\uAE4C. \uC2E0\uD558\uB4E4\uC740 \uB098\uB97C \uD589\uBCF5\uD55C \uC655\uC790\uB77C \uBD88\uB800\uACE0, \uC990\uAC70\uC6C0\uC774 \uD589\uBCF5\uC774\uB77C\uBA74 \uB098\uB294 \uC815\uB9D0 \uD589\uBCF5\uD588\uC9C0.\u201D", "\u201C\uADF8\uB807\uAC8C \uC0B4\uB2E4\uAC00 \uC8FD\uC5C8\uC5B4. \uC774\uC81C \uC0AC\uB78C\uB4E4\uC740 \uC8FD\uC740 \uB098\uB97C \uC774 \uB192\uC740 \uACF3\uC5D0 \uC138\uC6CC \uB193\uC558\uC9C0. \uADF8\uB798\uC11C \uB098\uB294 \uC6B0\uB9AC \uB3C4\uC2DC\uC758 \uCD94\uD55C \uBAA8\uC2B5\uACFC \uC628\uAC16 \uBE44\uCC38\uD568\uC744 \uBCFC \uC218 \uC788\uC5B4. \uB0B4 \uC2EC\uC7A5\uC740 \uB0A9\uC73C\uB85C \uB418\uC5B4 \uC788\uC9C0\uB9CC, \uADF8\uB798\uB3C4 \uC6B8\uC9C0 \uC54A\uC744 \uC218 \uC5C6\uAD6C\uB098.\u201D"] }, { title: "\uCC3D\uBB38 \uB108\uBA38\uC758 \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", lines: [601, 614], paragraphs: ["\u201C\uBA40\uB9AC, \uC800 \uC791\uC740 \uAC70\uB9AC\uC5D0\uB294 \uAC00\uB09C\uD55C \uC9D1\uC774 \uC788\uC5B4.\u201D \uB3D9\uC0C1\uC774 \uB0AE\uACE0 \uC74C\uC545 \uAC19\uC740 \uBAA9\uC18C\uB9AC\uB85C \uB9D0\uC744 \uC774\uC5C8\uB2E4. \u201C\uCC3D\uBB38 \uD558\uB098\uAC00 \uC5F4\uB824 \uC788\uC5B4\uC11C, \uD0C1\uC790\uC5D0 \uC549\uC740 \uC5EC\uC790\uAC00 \uBCF4\uC5EC. \uC5BC\uAD74\uC740 \uC5EC\uC704\uACE0 \uC9C0\uCCE4\uACE0, \uAC70\uCE60\uACE0 \uBD89\uC740 \uC190\uC5D0\uB294 \uBC14\uB298\uC5D0 \uCC14\uB9B0 \uC790\uAD6D\uC774 \uAC00\uB4DD\uD574. \uBC14\uB290\uC9C8\uD558\uB294 \uC0AC\uB78C\uC774\uAC70\uB4E0. \uB2E4\uC74C \uAD81\uC911 \uBB34\uB3C4\uD68C\uC5D0\uC11C \uC655\uBE44\uC758 \uAC00\uC7A5 \uC544\uB984\uB2E4\uC6B4 \uC2DC\uB140\uAC00 \uC785\uC744 \uACF5\uB2E8 \uB4DC\uB808\uC2A4\uC5D0 \uC2DC\uACC4\uAF43\uC744 \uC218\uB193\uACE0 \uC788\uC5B4.\u201D", "\u201C\uBC29\uAD6C\uC11D \uCE68\uB300\uC5D0\uB294 \uC5B4\uB9B0 \uC544\uB4E4\uC774 \uC544\uD30C\uC11C \uB204\uC6CC \uC788\uC5B4. \uC5F4\uC774 \uB098\uC11C \uC624\uB80C\uC9C0\uB97C \uB2EC\uB77C\uACE0 \uD558\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uAC00 \uC904 \uAC83\uC774\uB77C\uACE0\uB294 \uAC15\uBB3C\uBFD0\uC774\uB77C \uC544\uC774\uAC00 \uC6B8\uACE0 \uC788\uAD6C\uB098. \uC81C\uBE44\uC57C, \uC81C\uBE44\uC57C, \uC791\uC740 \uC81C\uBE44\uC57C, \uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC800 \uC5EC\uC790\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uC9C0 \uC54A\uACA0\uB2C8? \uB0B4 \uBC1C\uC740 \uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4\uC11C \uC6C0\uC9C1\uC77C \uC218\uAC00 \uC5C6\uC5B4.\u201D"] }] };
  function $e() {
    return { version: T.version, page: 0, note: "", entered: false };
  }
  function Te(e3) {
    return e3 && e3.version === T.version && Number.isInteger(e3.page) && e3.page >= 0 && e3.page <= T.pages.length && typeof e3.note == "string" && e3.note.length <= 2e3 && typeof e3.entered == "boolean";
  }
  var de = { status: "\uC6D0\uC791 \uC77D\uAE30 \uCD08\uC548 \uBBF8\uAC80\uC218; \uC804\uCCB4 \uC791\uD488 \uB300\uCCB4 \uC544\uB2D8", source: "evidence/literature/phase37/happy-prince.txt", pages: [{ id: "first-request", title: "\uCCAB \uBD80\uD0C1", source_lines: [[598, 645]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC655\uC790\uB294 \uBC14\uB290\uC9C8\uD558\uB294 \uC5B4\uBA38\uB2C8\uC640 \uC544\uD508 \uC544\uC774\uB97C \uBCF4\uACE0 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uAC00\uC838\uB2E4\uB2EC\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uAC00 \uC774\uC9D1\uD2B8\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uC774 \uAE30\uB2E4\uB9B0\uB2E4\uACE0 \uD558\uC790 \uC655\uC790\uB294 \uAC70\uB4ED \uBD88\uB800\uB2E4. \u201C\uC81C\uBE44\uC57C, \uC81C\uBE44\uC57C, \uC791\uC740 \uC81C\uBE44\uC57C. \uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uB7EC \uB0B4 \uC2EC\uBD80\uB984\uC744 \uD574 \uC8FC\uC9C0 \uC54A\uACA0\uB2C8?\u201D \uC81C\uBE44\uB294 \uCDA5\uC9C0\uB9CC \u201C\uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uBA70 \uC2EC\uBD80\uB984\uC744 \uD574 \uC904\uAC8C\u201D\uB77C\uACE0 \uD588\uB2E4.", question: "\uAC70\uB4ED \uBD80\uB974\uB294 \uC655\uC790\uC758 \uB9D0\uACFC \u201C\uD558\uB8FB\uBC24\u201D\uC774\uB77C\uB294 \uC81C\uBE44\uC758 \uB300\uB2F5\uC740 \uC5B4\uB5BB\uAC8C \uB4E4\uB9AC\uB098\uC694?" }, { id: "warmth", title: "\uCD94\uC6B4 \uBC24\uC758 \uB9D0", source_lines: [[673, 691]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC81C\uBE44\uB294 \uC5B4\uBA38\uB2C8\uC758 \uACE8\uBB34 \uACC1\uC5D0 \uB8E8\uBE44\uB97C \uB193\uACE0, \uC544\uC774\uC758 \uC774\uB9C8\uC5D0 \uB0A0\uAC2F\uC9D3\uC73C\uB85C \uBC14\uB78C\uC744 \uBCF4\uB0B4 \uC8FC\uC5C8\uB2E4. \uB3CC\uC544\uC628 \uC81C\uBE44\uAC00 \uB9D0\uD588\uB2E4. \u201C\uC774\uB807\uAC8C \uCD94\uC6B4\uB370, \uC9C0\uAE08\uC740 \uC544\uC8FC \uB530\uB73B\uD574.\u201D \uC655\uC790\uB294 \u201C\uC88B\uC740 \uC77C\uC744 \uD588\uAE30 \uB54C\uBB38\uC774\uB780\uB2E4\u201D\uB77C\uACE0 \uB2F5\uD588\uB2E4.", question: "\uCD94\uC6B4 \uBC24\uC778\uB370 \u201C\uB530\uB73B\uD574\u201D\uB77C\uACE0 \uD558\uB294 \uC81C\uBE44\uC758 \uB9D0\uC740 \uC5B4\uB5A4 \uB290\uB08C\uC744 \uC8FC\uB098\uC694?" }, { id: "second-night", title: "\uB450 \uBC88\uC9F8 \uBC24", source_lines: [[732, 757]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC655\uC790\uB294 \uCD94\uC704\uC640 \uBC30\uACE0\uD514 \uB54C\uBB38\uC5D0 \uAE00\uC744 \uB05D\uB0B4\uC9C0 \uBABB\uD558\uB294 \uCCAD\uB144\uC744 \uBCF4\uC558\uB2E4. \uC81C\uBE44\uB294 \uD558\uB8FB\uBC24 \uB354 \uBA38\uBB3C\uBA70 \uB8E8\uBE44\uB97C \uD558\uB098 \uB354 \uAC00\uC838\uB2E4\uC904\uC9C0 \uBB3C\uC5C8\uB2E4. \uC655\uC790\uB294 \uB8E8\uBE44\uAC00 \uC5C6\uB2E4\uBA70 \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4\uB97C \uCCAD\uB144\uC5D0\uAC8C \uC804\uD558\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uB294 \u201C\uC655\uC790\uC57C, \uADF8\uAC74 \uBABB \uD558\uACA0\uC5B4\u201D\uB77C\uACE0 \uB9D0\uD558\uBA70 \uC6B8\uAE30 \uC2DC\uC791\uD588\uB2E4.", question: "\uB8E8\uBE44\uB97C \uB354 \uAC00\uC838\uB2E4\uC904\uC9C0 \uBB3B\uB358 \uC81C\uBE44\uC758 \uB9D0\uC740 \uB208\uC758 \uBCF4\uC11D\uC744 \uBD80\uD0C1\uBC1B\uC740 \uB4A4 \uC5B4\uB5BB\uAC8C \uB2EC\uB77C\uC9C0\uB098\uC694?" }, { id: "words-of-request", title: "\uBD80\uD0C1\uC5D0\uC11C \uBA85\uB839\uC73C\uB85C", source_lines: [[748, 775]], kind: "\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40+\uC694\uC57D", text: "\u201C\uB0B4 \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4 \uD558\uB098\uB97C \uBE7C\uC11C \uCCAD\uB144\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uB834.\u201D \uC81C\uBE44\uAC00 \uBABB \uD558\uACA0\uB2E4\uACE0 \uD558\uC790 \uC655\uC790\uB294 \uB9D0\uD588\uB2E4. \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834.\u201D \uC81C\uBE44\uB294 \uC0AC\uD30C\uC774\uC5B4\uB97C \uC2DC\uB4E0 \uC81C\uBE44\uAF43 \uC704\uC5D0 \uB193\uC558\uB2E4. \uCCAD\uB144\uC740 \uC790\uAE30 \uAE00\uC744 \uC88B\uC544\uD558\uB294 \uC0AC\uB78C\uC774 \uBCF4\uB0B4 \uC900 \uAC83\uC774\uB77C \uC0DD\uAC01\uD588\uB2E4.", question: "\u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uC740 \uC55E\uC120 \uBD80\uD0C1\uACFC \uC5B4\uB5BB\uAC8C \uB2E4\uB974\uAC8C \uB4E4\uB9AC\uB098\uC694?" }, { id: "third-night", title: "\uB9C8\uC9C0\uB9C9 \uB208", source_lines: [[786, 833]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC81C\uBE44\uB294 \uC791\uBCC4\uD558\uB7EC \uC654\uB2E4. \uC655\uC790\uB294 \uC131\uB0E5\uC744 \uB5A8\uC5B4\uB728\uB9B0 \uC544\uC774\uC5D0\uAC8C \uB0A8\uC740 \uB208\uC758 \uBCF4\uC11D\uC744 \uC804\uD558\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uB294 \u201C\uADF8\uB7EC\uBA74 \uC544\uBB34\uAC83\uB3C4 \uBCFC \uC218 \uC5C6\uC796\uC544\u201D\uB77C\uACE0 \uD588\uB2E4. \uC655\uC790\uB294 \uB2E4\uC2DC \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uC774\uB77C\uACE0 \uB9D0\uD588\uB2E4. \uC81C\uBE44\uB294 \uC544\uC774\uC758 \uC190\uC5D0 \uBCF4\uC11D\uC744 \uC804\uD588\uB2E4. \uC544\uC774\uB294 \uADF8\uAC83\uC744 \uC720\uB9AC \uC870\uAC01\uC774\uB77C \uBD80\uB974\uBA70 \uC6C3\uACE0 \uB3CC\uC544\uAC14\uB2E4.", question: "\u201C\uC544\uBB34\uAC83\uB3C4 \uBCFC \uC218 \uC5C6\uC796\uC544\u201D\uB77C\uB294 \uB9D0\uACFC \uC544\uC774\uC758 \uC6C3\uC74C\uC744 \uD568\uAED8 \uC77D\uC73C\uBA74 \uC5B4\uB5A4 \uC0DD\uAC01\uC774 \uB4DC\uB098\uC694?" }, { id: "stay-or-go", title: "\uAC00\uB77C\uB294 \uB9D0\uACFC \uB0A8\uACA0\uB2E4\uB294 \uB9D0", source_lines: [[831, 841]], kind: "\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\u201C\uC774\uC81C \uB124\uAC00 \uC55E\uC744 \uBCFC \uC218 \uC5C6\uC73C\uB2C8, \uC5B8\uC81C\uB098 \uB124 \uACC1\uC5D0 \uC788\uC744\uAC8C.\u201D \uC81C\uBE44\uAC00 \uB9D0\uD588\uB2E4. \uC655\uC790\uB294 \uB2F5\uD588\uB2E4. \u201C\uC544\uB2C8\uC57C, \uC81C\uBE44\uC57C. \uB108\uB294 \uC774\uC9D1\uD2B8\uB85C \uAC00\uC57C \uD574.\u201D \uC81C\uBE44\uB294 \u201C\uB09C \uC5B8\uC81C\uB098 \uB124 \uACC1\uC5D0 \uC788\uC744\uAC8C\u201D\uB77C\uACE0 \uB9D0\uD558\uACE0 \uC655\uC790\uC758 \uBC1C\uCE58\uC5D0\uC11C \uC7A0\uB4E4\uC5C8\uB2E4.", question: "\uAC00\uB77C\uB294 \uC655\uC790\uC640 \uB0A8\uACA0\uB2E4\uB294 \uC81C\uBE44\uC758 \uB9D0\uC5D0\uC11C \uC11C\uB85C\uB97C \uC5B4\uB5BB\uAC8C \uC0DD\uAC01\uD558\uB294 \uAC83 \uAC19\uB098\uC694?" }, { id: "looking-and-listening", title: "\uB204\uAC00 \uBB34\uC5C7\uC744 \uBCFC\uAE4C", source_lines: [[844, 876]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uB2E4\uC74C \uB0A0 \uC81C\uBE44\uB294 \uB0AF\uC120 \uB098\uB77C\uC5D0\uC11C \uBCF8 \uC774\uC57C\uAE30\uB97C \uB4E4\uB824\uC8FC\uC5C8\uB2E4. \uC655\uC790\uB294 \uADF8\uBCF4\uB2E4 \uB354 \uB180\uB77C\uC6B4 \uAC83\uC740 \uC0AC\uB78C\uB4E4\uC758 \uAD34\uB85C\uC6C0\uC774\uB77C\uACE0 \uD588\uB2E4. \u201C\uB3C4\uC2DC\uB97C \uB0A0\uC544\uB2E4\uB2C8\uBA70 \uBB34\uC5C7\uC774 \uBCF4\uC774\uB294\uC9C0 \uB4E4\uB824\uC8FC\uB834.\u201D \uC81C\uBE44\uB294 \uB2E4\uB140\uC640\uC11C \uC790\uC2E0\uC774 \uBCF8 \uAC83\uC744 \uC655\uC790\uC5D0\uAC8C \uC774\uC57C\uAE30\uD588\uB2E4.", question: "\uC655\uC790\uAC00 \uC9C1\uC811 \uBCF4\uB358 \uB3C4\uC2DC\uB97C \uC774\uC81C \uC81C\uBE44\uC5D0\uAC8C \uB4E3\uB294\uB2E4\uB294 \uAC83\uC740 \uC5B4\uB5A4 \uCC28\uC774\uAC00 \uC788\uC744\uAE4C\uC694?" }, { id: "gold", title: "\uADF8 \uB4A4\uC758 \uAE08\uBC15", source_lines: [[879, 890]], kind: "\uC694\uC57D", text: "\uC655\uC790\uB294 \uBAB8\uC744 \uB36E\uC740 \uAE08\uBC15\uC744 \uD55C \uC7A5\uC529 \uB5BC\uC5B4 \uAC00\uB09C\uD55C \uC0AC\uB78C\uB4E4\uC5D0\uAC8C \uC8FC\uB77C\uACE0 \uD588\uB2E4. \uAE08\uBC15\uC774 \uC0AC\uB77C\uC9C4 \uC655\uC790\uB294 \uBE5B\uC744 \uC783\uACE0 \uD68C\uC0C9\uC774 \uB418\uC5C8\uB2E4. \uC544\uC774\uB4E4\uC740 \uBA39\uC744 \uBE75\uC774 \uC0DD\uACBC\uB2E4\uACE0 \uC678\uCCE4\uB2E4.", question: "\uC655\uC790\uB294 \uD68C\uC0C9\uC774 \uB418\uACE0 \uC544\uC774\uB4E4\uC5D0\uAC8C\uB294 \uBE75\uC774 \uC0DD\uACA8\uC694. \uB450 \uBCC0\uD654\uB97C \uD568\uAED8 \uBCF4\uBA74 \uC5B4\uB5A4 \uB290\uB08C\uC778\uAC00\uC694?" }, { id: "winter", title: "\uACA8\uC6B8\uC774 \uC628 \uB4A4", source_lines: [[893, 901]], kind: "\uC694\uC57D", text: "\uB208\uC774 \uB0B4\uB9AC\uACE0 \uC11C\uB9AC\uAC00 \uB0B4\uB838\uB2E4. \uC81C\uBE44\uB294 \uC810\uC810 \uCD94\uC6CC\uC84C\uC9C0\uB9CC \uC655\uC790\uB97C \uB5A0\uB098\uB824 \uD558\uC9C0 \uC54A\uC558\uB2E4. \uC11C\uC220\uC790\uB294 \uC81C\uBE44\uAC00 \uC655\uC790\uB97C \uB108\uBB34 \uC0AC\uB791\uD588\uAE30 \uB54C\uBB38\uC774\uB77C\uACE0 \uB9D0\uD55C\uB2E4.", question: "\uC11C\uC220\uC790\uAC00 \uC54C\uB824 \uC900 \uC81C\uBE44\uC758 \uB9C8\uC74C\uC744 \uC54C\uACE0 \uB098\uB2C8, \uC655\uC790 \uACC1\uC5D0 \uB0A8\uC558\uB358 \uD589\uB3D9\uC774 \uC5B4\uB5BB\uAC8C \uBCF4\uC774\uB098\uC694?" }, { id: "last-goodbye", title: "\uB2E4\uB974\uAC8C \uC54C\uC544\uB4E4\uC740 \uC778\uC0AC", source_lines: [[906, 930]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC81C\uBE44\uAC00 \uC655\uC790\uC758 \uC5B4\uAE68\uB85C \uB0A0\uC544\uC640 \uB9D0\uD588\uB2E4. \u201C\uC798 \uC788\uC5B4, \uC0AC\uB791\uD558\uB294 \uC655\uC790\uC57C. \uB124 \uC190\uC5D0 \uC785\uC744 \uB9DE\uCD94\uC5B4\uB3C4 \uB420\uAE4C?\u201D \uC655\uC790\uB294 \uB9D0\uD588\uB2E4. \u201C\uB4DC\uB514\uC5B4 \uC774\uC9D1\uD2B8\uB85C \uAC04\uB2E4\uB2C8 \uAE30\uC058\uAD6C\uB098. \uD558\uC9C0\uB9CC \uB0B4 \uC785\uC220\uC5D0 \uC785\uC744 \uB9DE\uCD94\uB834. \uB098\uB294 \uB108\uB97C \uC0AC\uB791\uD558\uB2C8\uAE4C.\u201D \uC81C\uBE44\uB294 \u201C\uC774\uC9D1\uD2B8\uB85C \uAC00\uB294 \uAC8C \uC544\uB2C8\uC57C. \uC8FD\uC74C\uC758 \uC9D1\uC73C\uB85C \uAC00\uB294 \uAC70\uC57C\u201D\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uAC00 \uC655\uC790\uC758 \uBC1C\uCE58\uC5D0\uC11C \uC8FD\uC790 \uB3D9\uC0C1 \uC548\uC758 \uB0A9 \uC2EC\uC7A5\uC774 \uB450 \uC870\uAC01\uC73C\uB85C \uAC08\uB77C\uC84C\uB2E4.", question: "\uAC19\uC740 \uC791\uBCC4 \uC778\uC0AC\uB97C \uB450 \uC778\uBB3C\uC774 \uB2E4\uB974\uAC8C \uC54C\uC544\uB4E4\uC740 \uC7A5\uBA74\uC740 \uC5B4\uB5A4 \uB290\uB08C\uC744 \uC8FC\uB098\uC694?" }, { id: "mayor", title: "\uC2DC\uC7A5\uC774 \uBCF8 \uC655\uC790", source_lines: [[933, 961]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC2DC\uC7A5\uC740 \uB8E8\uBE44\uB3C4 \uB208\uB3C4 \uAE08\uBE5B\uB3C4 \uC5C6\uC5B4\uC9C4 \uC655\uC790\uB97C \uBCF4\uBA70 \uAC70\uC9C0\uC640 \uB2E4\uB97C \uBC14 \uC5C6\uB2E4\uACE0 \uD588\uB2E4. \uC2DC\uC758\uC6D0\uB4E4\uC740 \uC2DC\uC7A5\uC758 \uB9D0\uC744 \uADF8\uB300\uB85C \uB530\uB77C \uD588\uB2E4. \uB300\uD559\uC758 \uBBF8\uC220 \uAD50\uC218\uB294 \uB9D0\uD588\uB2E4. \u201C\uC774\uC81C \uC544\uB984\uB2F5\uC9C0 \uC54A\uC73C\uB2C8 \uC4F8\uBAA8\uB3C4 \uC5C6\uC5B4.\u201D \uC0AC\uB78C\uB4E4\uC740 \uB3D9\uC0C1\uC744 \uB04C\uC5B4\uB0B4\uB838\uB2E4.", question: "\uC655\uC790\uAC00 \uBCF4\uC11D\uACFC \uAE08\uBC15\uC744 \uB0B4\uC900 \uC55E \uC7A5\uBA74\uC744 \uC77D\uC740 \uB4A4, \u201C\uC544\uB984\uB2F5\uC9C0 \uC54A\uC73C\uB2C8 \uC4F8\uBAA8\uB3C4 \uC5C6\uC5B4\u201D\uB77C\uB294 \uB9D0\uC740 \uC5B4\uB5BB\uAC8C \uB4E4\uB9AC\uB098\uC694?" }, { id: "quarrel", title: "\uB2E4\uC74C \uB3D9\uC0C1\uC740 \uB204\uAD6C\uC77C\uAE4C", source_lines: [[965, 974]], kind: "\uC694\uC57D", text: "\uB3D9\uC0C1\uC744 \uB179\uC778 \uB4A4 \uC2DC\uC7A5\uC740 \uC790\uAE30 \uB3D9\uC0C1\uC744 \uC138\uC6B0\uC790\uACE0 \uD588\uB2E4. \uC2DC\uC758\uC6D0\uB4E4\uB3C4 \uC800\uB9C8\uB2E4 \uC790\uAE30 \uB3D9\uC0C1\uC774\uC5B4\uC57C \uD55C\uB2E4\uACE0 \uB2E4\uD25C\uB2E4. \uC11C\uC220\uC790\uB294 \uB9C8\uC9C0\uB9C9\uC73C\uB85C \uB4E4\uC5C8\uC744 \uB54C\uB3C4 \uADF8\uB4E4\uC774 \uC5EC\uC804\uD788 \uB2E4\uD22C\uACE0 \uC788\uC5C8\uB2E4\uACE0 \uB9D0\uD55C\uB2E4.", question: "\uC2DC\uC7A5\uC758 \uB9D0\uC744 \uB530\uB77C \uD558\uB358 \uC2DC\uC758\uC6D0\uB4E4\uC774 \uC790\uAE30 \uB3D9\uC0C1\uC744 \uC138\uC6B0\uC790\uBA70 \uB2E4\uD22C\uB294 \uBAA8\uC2B5\uC740 \uC5B4\uB5BB\uAC8C \uBCF4\uC774\uB098\uC694?" }, { id: "precious", title: "\uB2E4\uB978 \uAE30\uC900\uC758 \uADC0\uC911\uD568", source_lines: [[977, 992]], kind: "\uC694\uC57D", text: "\uB179\uC9C0 \uC54A\uC740 \uB0A9 \uC2EC\uC7A5\uC740 \uC8FD\uC740 \uC81C\uBE44\uAC00 \uC788\uB358 \uC4F0\uB808\uAE30 \uB354\uBBF8\uC5D0 \uBC84\uB824\uC84C\uB2E4. \uC2E0\uC774 \uB3C4\uC2DC\uC5D0\uC11C \uAC00\uC7A5 \uADC0\uC911\uD55C \uB450 \uAC00\uC9C0\uB97C \uAC00\uC838\uC624\uB77C\uACE0 \uD558\uC790, \uCC9C\uC0AC\uB294 \uB0A9 \uC2EC\uC7A5\uACFC \uC8FD\uC740 \uC0C8\uB97C \uAC00\uC838\uAC14\uB2E4. \uC2E0\uC740 \uC62C\uBC14\uB974\uAC8C \uACE8\uB790\uB2E4\uACE0 \uB9D0\uD588\uB2E4.", question: "\uBC84\uB824\uC9C4 \uB0A9 \uC2EC\uC7A5\uACFC \uC8FD\uC740 \uC0C8\uAC00 \u201C\uAC00\uC7A5 \uADC0\uC911\uD55C\u201D \uAC83\uC73C\uB85C \uBF51\uD78C \uAE4C\uB2ED\uC744 \uC5B4\uB290 \uC7A5\uBA74\uC5D0\uC11C \uCC3E\uC744 \uC218 \uC788\uB098\uC694?" }], omissions: "\uC774\uAD6D \uD48D\uACBD\uC758 \uAE34 \uB098\uC5F4\xB7\uC77C\uBD80 \uC8FC\uBCC0 \uB300\uD654 \uC0DD\uB7B5. \uC0AC\uAC74\uC758 \uC55E\uB4A4 \uC5F0\uACB0\uC740 \uC694\uC57D\uC774\uBA70 \uC5F0\uC18D \uC9C1\uC5ED \uBC1C\uCDCC\uB77C\uACE0 \uD45C\uC2DC\uD558\uC9C0 \uC54A\uC74C. \uAE30\uC900 \uC6D0\uC791\uC758 \uC885\uAD50\uC801 \uACB0\uB9D0\uB3C4 \uC694\uC57D\uD558\uB418 \uD574\uC11D\uC758 \uC815\uB2F5\uC73C\uB85C \uAC15\uC694\uD558\uC9C0 \uC54A\uC74C.", context_rule: "\uACAA\uC74C/\uB2E4\uB974\uAC8C \uD568/\uACAA\uC9C0 \uC54A\uC74C\uC744 \uC774\uB825\uC73C\uB85C \uAD6C\uBD84. \uC774\uC9D1\uD2B8 \uC9C8\uBB38 \uACBD\uB85C\uB294 looking-and-listening\uC5D0 \uC5F0\uACB0. \uBAA8\uB4E0 \uACBD\uB85C\uC5D0 \uBAA8\uB4E0 \uB300\uBAA9 \uC811\uADFC." };
  function pe(e3) {
    let t = de.pages[e3];
    return t?.kind.includes("\uC62E\uAE40") ? [...t.text.matchAll(/“([^”]+)”/g)].map((i3, r) => ({ page: e3, quote: r, text: i3[1] })) : [];
  }
  function Q(e3) {
    if (!Number.isInteger(e3?.page) || !Number.isInteger(e3?.quote)) return null;
    let t = pe(e3.page)[e3.quote];
    return t ? { ...t, label: "\uC6D0\uC791 \uB300\uC0AC \xB7 \uD55C\uAD6D\uC5B4 \uC62E\uAE40", title: de.pages[e3.page].title } : null;
  }
  function Me(e3, t, i3, r, a2) {
    return r === 3 && e3.phase === "n1_context" ? ge[a2] || ge.swallow : r === 2 || r === 3 ? i3 : e3.phase !== "n1_context" ? null : t === 1 ? { scene: "window", speaker: "\uB0B4\uAC00 \uBC14\uB77C\uBCF4\uB294 \uACF3", text: "\uC800 \uCC3D\uBB38 \uC548\uC5D0 \uBC14\uB290\uC9C8\uD558\uB294 \uC5B4\uBA38\uB2C8\uC640 \uB204\uC6CC \uC788\uB294 \uC544\uC774\uAC00 \uBCF4\uC778\uB2E4.", next: "\uACC1\uC758 \uC81C\uBE44\uC5D0\uAC8C \uC2DC\uC120 \uB3CC\uB9AC\uAE30" } : { scene: "swallow", speaker: t === 0 ? "\uB098, \uC655\uC790" : i3.speaker, text: i3.text, next: "\uC800 \uCC3D\uBB38 \uBC14\uB77C\uBCF4\uAE30" };
  }
  function Ue(e3) {
    return e3.ruby === 1 ? { present: true, text: "\uB0B4 \uCE7C\uC790\uB8E8\uC5D0\uB294 \uC544\uC9C1 \uB8E8\uBE44\uAC00 \uC788\uB2E4." } : { present: false, text: "\uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uC5D0\uAC8C \uBCF4\uB0C8\uB2E4." };
  }
  function De(e3) {
    return e3.eyes > 0 && !["reading", "utterance_preview"].includes(e3.phase);
  }
  var D = { context: [{ scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC65C \uC6B8\uACE0 \uC788\uC5B4? \uB124 \uB208\uBB3C\uC5D0 \uB0B4\uAC00 \uD760\uBED1 \uC816\uC5C8\uC796\uC544.", note: "\uB098\uB294 \uB192\uC740 \uBC1B\uCE68\uB300 \uC704\uC5D0 \uC11C \uC788\uB2E4. \uBC1C\uC774 \uBD99\uC5B4 \uC788\uC5B4 \uC6C0\uC9C1\uC77C \uC218 \uC5C6\uB2E4.", next: "\uC81C\uBE44\uC5D0\uAC8C \uC800 \uC9D1 \uC774\uC57C\uAE30\uD558\uAE30", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [565, 593, 611, 614] }, { scene: "window", speaker: "\uB0B4\uAC00 \uBC14\uB77C\uBCF4\uB294 \uACF3", text: "\uC800 \uC9D1\uC5D0\uC11C \uC5B4\uBA38\uB2C8\uAC00 \uBC14\uB290\uC9C8\uD558\uACE0 \uC788\uB2E4. \uC5F4\uC774 \uB098\uB294 \uC544\uC774\uAC00 \uC624\uB80C\uC9C0\uB97C \uB2EC\uB77C\uBA70 \uC6B8\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uC5D0\uAC8C\uB294 \uAC15\uBB3C\uBC16\uC5D0 \uC5C6\uB2E4.", next: "\uC81C\uBE44\uC5D0\uAC8C \uBD80\uD0C1\uD560 \uB9D0 \uC0DD\uAC01\uD558\uAE30", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [601, 614] }, { scene: "swallow", speaker: "\uC81C\uBE44\uC5D0\uAC8C \uC774\uB807\uAC8C \uB9D0\uD560\uAE4C?", text: "\uC800 \uC9D1\uC758 \uC544\uC774\uAC00 \uC544\uD508\uB370, \uC5B4\uBA38\uB2C8\uB294 \uC904 \uAC83\uC774 \uC5C6\uB300. \uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC5B4\uBA38\uB2C8\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uACA0\uB2C8? \uB098\uB294 \uC6C0\uC9C1\uC77C \uC218 \uC5C6\uC5B4.", kind: "\uC6D0\uC791 \uBD80\uD0C1\uC744 \uC9E7\uAC8C \uC62E\uAE34 \uB300\uC0AC", sourceLines: [601, 614] }], acceptance: [{ scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC774\uC9D1\uD2B8\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uC774 \uB098\uB97C \uAE30\uB2E4\uB9AC\uACE0 \uC788\uC5B4.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [617, 624] }, { scene: "swallow", speaker: "\uB0B4\uAC00 \uB2E4\uC2DC \uD55C \uBD80\uD0C1", text: "\uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uBA70 \uB0B4 \uC2EC\uBD80\uB984\uC744 \uD574 \uC8FC\uACA0\uB2C8? \uC544\uC774\uB294 \uBAB9\uC2DC \uBAA9\uC774 \uB9C8\uB974\uACE0, \uC5B4\uBA38\uB2C8\uB294 \uC2AC\uD37C\uD558\uACE0 \uC788\uC5B4.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [627, 630] }, { scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC5EC\uAE30\uB294 \uBAB9\uC2DC \uCDA5\uC9C0\uB9CC, \uD558\uB8FB\uBC24 \uBA38\uBB3C\uBA70 \uB124 \uC2EC\uBD80\uB984\uC744 \uD574 \uC904\uAC8C.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [642, 645] }] };
  function Oe(e3, t, i3) {
    if (i3 === 3 && e3.night === 1) {
      if (e3.phase === "n1_context") return [ge.swallow];
      if (e3.phase === "n1_reply") return [D.acceptance[0]];
      if (e3.phase === "acceptance") return [D.acceptance[2]];
    }
    return ![2, 3].includes(i3) || e3.night !== 1 ? t : e3.phase === "n1_context" ? D.context : e3.phase === "acceptance" ? D.acceptance : e3.phase === "return_response" ? [{ scene: "away", speaker: "\uB0B4\uAC00 \uBCF4\uB294 \uAC83", text: "\uC81C\uBE44\uAC00 \uB8E8\uBE44\uB97C \uBB3C\uACE0 \uC9C0\uBD95 \uB108\uBA38\uB85C \uB0A0\uC544\uAC14\uB2E4. \uB098\uB294 \uC774 \uC790\uB9AC\uC5D0\uC11C \uB3CC\uC544\uC624\uAE30\uB97C \uAE30\uB2E4\uB9B0\uB2E4.", next: "\uC81C\uBE44\uAC00 \uB3CC\uC544\uC624\uAE30\uB97C \uAE30\uB2E4\uB9AC\uAE30", kind: "\uC6D0\uC791 \uD589\uB3D9\uACFC \uC81C\uC791\uC9C4 \uAD00\uCC30 \uC5F0\uACB0", sourceLines: [651, 653] }, { scene: "swallow", speaker: "\uB0B4 \uACC1\uC73C\uB85C \uB3CC\uC544\uC628 \uC81C\uBE44", text: "\uC81C\uBE44\uAC00 \uB3CC\uC544\uC640 \uB0B4 \uACC1\uC5D0 \uC549\uB294\uB2E4.", kind: "\uC6D0\uC791 \uD589\uB3D9\uC758 1\uC778\uCE6D \uC62E\uAE40", sourceLines: [683, 686] }, ...t.slice(1)] : t;
  }
  var ge = { swallow: { scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC65C \uC6B8\uACE0 \uC788\uC5B4? \uB124 \uB208\uBB3C\uC5D0 \uB0B4\uAC00 \uD760\uBED1 \uC816\uC5C8\uC796\uC544.", note: "\uB098\uB294 \uB192\uC740 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC11C \uC788\uB2E4. \uC800 \uC9D1\uC758 \uC544\uC774\uC5D0\uAC8C \uB3C4\uC6C0\uC774 \uD544\uC694\uD558\uB2E4.", sourceLines: [565, 601, 614] }, window: { ...D.context[1], next: void 0 }, ruby: { scene: "swallow", speaker: "\uB0B4\uAC00 \uD560 \uC218 \uC788\uB294 \uC77C", text: "\uB0B4 \uCE7C\uC790\uB8E8\uC5D0\uB294 \uB8E8\uBE44\uAC00 \uC788\uB2E4. \uD558\uC9C0\uB9CC \uBC1C\uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4, \uB0B4\uAC00 \uC9C1\uC811 \uC800 \uC9D1\uC73C\uB85C \uAC08 \uC218\uB294 \uC5C6\uB2E4.", sourceLines: [611, 614] } };
  function Pt(e3) {
    switch (e3.phase) {
      case "acceptance":
        return e3.night === 1 ? "n1_accept" : e3.night === 2 ? "n2_accept" : e3.eyes === 1 ? "n3_accept_one_eye" : "n3_accept_two_eyes";
      case "n3_context":
        return e3.eyes === 1 ? "n3_context_after_delivery" : "n3_context_after_withdrawal";
      case "n3_request":
        return "n3_selected_request";
      case "eye_refusal":
        return e3.eyes === 1 ? "eye_refusal_one" : "eye_refusal_two";
      case "utterance_preview":
        return "maintain_request";
      case "return_response":
        return e3.night === 1 ? "n1_return" : e3.night === 2 ? "n2_return" : `n3_return_${e3.currentTarget}`;
      case "withdraw_response":
        return e3.night === 2 ? "withdraw_n2" : e3.eyes === 1 ? "withdraw_n3_one" : "withdraw_n3_two";
      case "closure_sighted":
        return e3.closureReason;
      case "closure_blind":
        return "blind_stays";
      case "closure_response":
        return { ask_about_egypt: "sighted_ask_egypt", say_goodbye: "sighted_say_goodbye", ask_city_report: "blind_report", ask_leave_for_egypt: "blind_departure_request" }[e3.closureAction];
      default:
        return e3.phase;
    }
  }
  function V(e3, t) {
    if (t.phase === "n1_reply") return [D.acceptance[0]];
    let i3 = e3.entries.find((a2) => a2.id === Pt(t));
    if (!i3) throw Error(`Missing manuscript: ${t.phase}`);
    return (i3.variants.find((a2) => Object.entries(a2.when).every(([o5, s]) => t[o5] === s))?.beats || i3.beats).map((a2) => ({ ...a2, text: a2.text.replaceAll("{recipient}", e3.placeholders.recipient[t.currentTarget] || "").replaceAll("{egypt_story}", e3.placeholders.egypt_story[t.night]) }));
  }
  function Be(e3, t, i3) {
    if (e3.eyes === 0) return null;
    if (e3.night === 1 && e3.ruby === 1 && (e3.phase === "n1_context" && i3?.scene === "swallow" || ["n1_reply", "acceptance", "delivery_pending"].includes(e3.phase))) return { file: "prince-ruby-before-v5.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uB0B4 \uCE7C\uC790\uB8E8\uC5D0 \uB0A8\uC544 \uC788\uB294 \uB8E8\uBE44\uB97C \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uC655\uC790\uC758 \uB208\uC73C\uB85C \uB0B4\uB824\uB2E4\uBCF8 \uAE08\uBE5B \uBAB8\uACFC \uCE7C\uC790\uB8E8\uC758 \uBD89\uC740 \uB8E8\uBE44. \uBC1C \uC55E \uBC1B\uCE68\uB300\uC5D0 \uC791\uC740 \uC81C\uBE44\uAC00 \uC549\uC544 \uC788\uB2E4.", detail: [0.34, 0.24, 0.4, 0.4] };
    if (e3.phase === "n1_context" && i3?.scene === "window") return { file: "prince-window-observation-v3.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uAC00 \uC788\uB294 \uCC3D\uBB38\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uB192\uC740 \uACF3\uC5D0\uC11C \uC9C0\uBD95\uB4E4 \uB108\uBA38\uB85C \uBC14\uB77C\uBCF8 \uCC3D\uBB38. \uC5B4\uBA38\uB2C8\uAC00 \uBC14\uB290\uC9C8\uD558\uACE0 \uC544\uC774\uB294 \uCE68\uB300\uC5D0 \uB204\uC6CC \uC788\uB2E4.", detail: [0.46, 0.28, 0.21, 0.29] };
    if (!e3.deliveries.some((o5) => o5.recipient === "writer") && t === 1 && (e3.phase === "n2_context" || e3.phase === "n3_context" && e3.eyes === 2)) return { file: "prince-writer-observation-v1.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uCCAD\uB144\uC774 \uC788\uB294 \uB2E4\uB77D\uBC29\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uC9C0\uBD95\uB4E4 \uB108\uBA38 \uB2E4\uB77D\uBC29. \uCCAD\uB144\uC740 \uCC45\uC0C1\uC5D0 \uC5CE\uB4DC\uB824 \uC788\uACE0 \uD39C\uC744 \uB193\uC558\uB2E4. \uAF43\uC740 \uC2DC\uB4E4\uC5C8\uACE0 \uB09C\uB85C\uC5D0\uB294 \uBD88\uC774 \uC5C6\uB2E4.", detail: [0.28, 0.43, 0.2, 0.27] };
    if (!e3.deliveries.some((o5) => o5.recipient === "matchgirl") && e3.phase === "n3_context" && t === (e3.eyes === 1 ? 1 : 2)) return { file: "prince-matchgirl-observation-v5.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uB9E8\uBC1C\uC778 \uC544\uC774\uC640 \uBB3C\uAC00\uC5D0 \uB5A8\uC5B4\uC9C4 \uC131\uB0E5\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uB192\uC740 \uACF3\uC5D0\uC11C \uB0B4\uB824\uB2E4\uBCF8 \uC816\uC740 \uAC70\uB9AC. \uB9E8\uBC1C\uC778 \uC544\uC774\uAC00 \uC5BC\uAD74\uC5D0 \uC190\uC744 \uB300\uACE0 \uC11C \uC788\uACE0, \uBC1C\uCE58 \uBB3C\uAC00\uC5D0 \uC131\uB0E5\uC774 \uB5A8\uC5B4\uC838 \uC788\uB2E4.", detail: [0.47, 0.27, 0.5, 0.58] };
    if (e3.ruby === 0 && i3 && (e3.night > 1 || e3.phase === "return_response")) {
      let o5 = i3.scene === "away";
      return { file: o5 ? "prince-ruby-away-v5.webp" : "prince-ruby-returned-v5.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uB8E8\uBE44\uB97C \uBCF4\uB0B8 \uB4A4\uC758 \uBE48 \uCE7C\uC790\uB8E8 \uC7A5\uC2DD\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: o5 ? "\uC655\uC790\uC758 \uB208\uC73C\uB85C \uB0B4\uB824\uB2E4\uBCF8 \uBE48 \uBC1B\uCE68\uB300\uC640 \uCE7C\uC790\uB8E8. \uC81C\uBE44\uB294 \uB5A0\uB0AC\uACE0 \uB465\uADFC \uAE08 \uC7A5\uC2DD \uC548\uC758 \uB8E8\uBE44\uB294 \uC5C6\uB2E4." : "\uC655\uC790\uC758 \uB208\uC73C\uB85C \uB0B4\uB824\uB2E4\uBCF8 \uBC1C \uC55E\uC758 \uC81C\uBE44. \uC81C\uBE44\uC758 \uBD80\uB9AC\uB294 \uBE44\uC5B4 \uC788\uACE0 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB3C4 \uC5C6\uB2E4.", detail: [0.34, 0.24, 0.4, 0.4] };
    }
    return null;
  }
  var qt = { request: "\uD558\uB8FB\uBC24 \uB354 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30", finish_request: "\uC624\uB298 \uBD80\uD0C1 \uB9C8\uCE58\uAE30", target_writer: "\uCCAD\uB144\uC5D0\uAC8C \uC804\uD574 \uB2EC\uB77C\uACE0 \uD558\uAE30", target_matchgirl: "\uC544\uC774\uC5D0\uAC8C \uC804\uD574 \uB2EC\uB77C\uACE0 \uD558\uAE30", change_target: "\uC804\uD560 \uACF3 \uB2E4\uC2DC \uACE0\uB974\uAE30", maintain: "\uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uB294 \uBD80\uD0C1 \uC720\uC9C0\uD558\uAE30", withdraw: "\uB208\uC758 \uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1 \uAC70\uB450\uAE30", confirm: "\uC774\uB807\uAC8C \uB9D0\uD558\uAE30", change_choice: "\uBD80\uD0C1\uC744 \uB2E4\uC2DC \uC0DD\uAC01\uD558\uAE30", ask_about_egypt: "\uC774\uC9D1\uD2B8 \uC774\uC57C\uAE30\uB97C \uB4E4\uB824 \uB2EC\uB77C\uACE0 \uD558\uAE30", say_goodbye: "\uC798 \uAC00\uB77C\uACE0 \uC778\uC0AC\uD558\uAE30", ask_city_report: "\uB3C4\uC2DC\uC5D0\uC11C \uBCF8 \uC77C\uC744 \uB4E4\uB824 \uB2EC\uB77C\uACE0 \uD558\uAE30", ask_leave_for_egypt: "\uC774\uC9D1\uD2B8\uB85C \uAC00\uB77C\uACE0 \uB9D0\uD558\uAE30", read_original: "\uC791\uD488\uC5D0\uC11C\uB294 \uC5B4\uB5BB\uAC8C \uD588\uC744\uAE4C?", continue: "\uC774\uC5B4\uC11C \uB4E3\uAE30" };
  function je(e3) {
    return e3 === "prince-three-nights-prototype-v2" ? "\uBD80\uD0C1\uC744 \uB2E4\uC2DC \uC0DD\uAC01\uD558\uAE30\uB97C \uB204\uB974\uBA74 \uC4F0\uB358 \uAE00\uC740 \uC9C0\uC6CC\uC838\uC694." : "\uC4F4 \uAE00\uC740 \uADF8\uB300\uB85C \uB0A8\uC544\uC694. \uACE0\uB97C \uB73B\uC740 \uC544\uB798\uC5D0\uC11C \uC120\uD0DD\uD574\uC694.";
  }
  function Fe(e3, t, i3 = "prince-three-nights-prototype-v3") {
    if (t.phase === "utterance_preview" && i3 !== "prince-three-nights-prototype-v2") {
      if (e3 === "confirm") return "\uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uB294 \uB73B\uC73C\uB85C \uB9D0\uD558\uAE30";
      if (e3 === "change_choice") return "\uBD80\uD0C1 \uAC70\uB450\uAE30";
    }
    return e3 === "ask_stay" ? "\uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD558\uAE30" : e3 === "finish_request" && t.phase === "n1_reply" ? "\uBD80\uD0C1\uC744 \uAC70\uB450\uAE30" : e3 === "request" ? t.phase === "n3_request" ? "\uC774\uACF3\uC5D0 \uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uACE0 \uD558\uAE30" : t.night === 1 ? "\uD558\uB8FB\uBC24 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30" : "\uD558\uB8FB\uBC24 \uB354 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30" : e3 === "continue" && ["return_response", "withdraw_response"].includes(t.phase) ? t.night < 3 ? "\uB2E4\uC74C \uB0A0 \uBC24" : "\uADF8 \uBC24\uC774 \uC9C0\uB09C \uB4A4" : e3 === "continue" && t.phase === "delivery_pending" ? "\uC81C\uBE44\uAC00 \uB3CC\uC544\uC624\uAE30\uB97C \uAE30\uB2E4\uB9AC\uAE30" : e3 === "continue" && t.phase === "n2_eye_offer" ? "\uC81C\uBE44\uC758 \uB300\uB2F5 \uB4E3\uAE30" : qt[e3];
  }
  function Ke(e3, t) {
    let i3 = { "first-request": 1, warmth: 1, "second-night": 2, "words-of-request": 2, "third-night": 3 }[e3.id];
    if (e3.id === "stay-or-go" && t.state.closureAction === "ask_leave_for_egypt" || e3.id === "looking-and-listening" && ["ask_city_report", "ask_about_egypt"].includes(t.state.closureAction)) return "\uB0B4\uAC00 \uD55C \uB9D0\uACFC \uACAC\uC8FC\uC5B4 \uC77D\uAE30";
    if (e3.id === "stay-or-go" && t.state.eyes === 0 && t.state.closureAction === "ask_city_report") return "\uB0B4\uAC00 \uB4E4\uC740 \uC81C\uBE44\uC758 \uB9D0\uACFC \uACAC\uC8FC\uC5B4 \uC77D\uAE30";
    if (!i3) return "\uC6D0\uC791\uC5D0\uC11C \uC774\uC5B4\uC9C0\uB294 \uC774\uC57C\uAE30";
    let r = t.state.history.find((o5) => o5.night === i3);
    if (!r) return "\uB0B4 \uCCB4\uD5D8\uC5D0\uC11C\uB294 \uC774\uC5B4 \uAC00\uC9C0 \uC54A\uC740 \uBC24";
    let a2 = ["seamstress", "writer", "matchgirl"][i3 - 1];
    return r.action === "D" && r.target === a2 ? "\uAC19\uC740 \uACF3\uC5D0 \uBCF4\uC11D\uC744 \uBCF4\uB0B8 \uBC24 \xB7 \uB9D0\uACFC \uC804\uAC1C\uB294 \uACAC\uC8FC\uC5B4 \uC77D\uAE30" : "\uB0B4 \uC120\uD0DD\uACFC \uB2E4\uB974\uAC8C \uC774\uC5B4\uC9C4 \uC6D0\uC791\uC758 \uBC24";
  }
  function He(e3) {
    let t = ["seamstress", "writer", "matchgirl"], i3 = e3.state.history.find((r) => r.action !== "D" || r.target !== t[r.night - 1]);
    return i3 ? [0, 2, 4][i3.night - 1] : e3.edition === "prince-three-nights-prototype-v4" ? 0 : ["ask_city_report", "ask_about_egypt"].includes(e3.state.closureAction) ? 6 : 5;
  }
  function z(e3) {
    return e3.action === "D" ? "\uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uB294 \uBD80\uD0C1" : e3.action === "K" ? "\uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1 \uAC70\uB450\uAE30" : "\uC624\uB298 \uBD80\uD0C1 \uB9C8\uCE58\uAE30";
  }
  function Je(e3, t) {
    if (e3.id === "first-request" && t.events.some((o5) => o5.type === "ask_stay" || o5.type === "request" && t.edition === "prince-three-nights-prototype-v4")) return t.events.some((o5) => o5.type === "ask_stay") ? "\uB098\uB294 \uB2E4\uC2DC \uBD80\uD0C1\uD588\uC5B4\uC694. \uAC70\uB4ED \uBD80\uB974\uB294 \u201C\uC81C\uBE44\uC57C\u201D\uC640 \uC81C\uBE44\uC758 \u201C\uD558\uB8FB\uBC24\u201D\uC744 \uD568\uAED8 \uC77D\uC73C\uBA74 \uB450 \uC778\uBB3C\uC740 \uC11C\uB85C\uB97C \uC5B4\uB5BB\uAC8C \uB300\uD558\uB294 \uAC83 \uAC19\uB098\uC694?" : "\uB098\uB294 \uBD80\uD0C1\uC744 \uAC70\uB450\uC5C8\uC5B4\uC694. \uAC70\uB4ED \uBD80\uB974\uB294 \u201C\uC81C\uBE44\uC57C\u201D\uC640 \uC81C\uBE44\uC758 \u201C\uD558\uB8FB\uBC24\u201D\uC744 \uD568\uAED8 \uC77D\uC73C\uBA74 \uB450 \uC778\uBB3C\uC740 \uC11C\uB85C\uB97C \uC5B4\uB5BB\uAC8C \uB300\uD558\uB294 \uAC83 \uAC19\uB098\uC694?";
    let i3 = { "first-request": 1, warmth: 1, "second-night": 2, "words-of-request": 2, "third-night": 3 }[e3.id], r = t.state.history.find((o5) => o5.night === i3);
    if (!r) return e3.question;
    if (r.authored?.trim()) return e3.id === "words-of-request" ? "\uC6D0\uC791\uC758 \uC655\uC790\uB294 \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uC774\uB77C\uACE0 \uD588\uC5B4\uC694. \uB0B4\uAC00 \uC4F4 \uB9D0\uACFC \uACAC\uC8FC\uBA74 \uC5B4\uB5BB\uAC8C \uB2E4\uB974\uAC8C \uB4E4\uB9AC\uB098\uC694?" : e3.question;
    let a2 = r.action === "D" ? "\uB098\uB294 \uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uACE0 \uD588\uC5B4\uC694." : r.action === "K" ? "\uB098\uB294 \uB208\uC758 \uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1\uC744 \uAC70\uB450\uC5C8\uC5B4\uC694." : "\uB098\uB294 \uADF8 \uBC24\uC758 \uBD80\uD0C1\uC744 \uB9C8\uCCE4\uC5B4\uC694.";
    return e3.id === "words-of-request" ? `${a2} \uC6D0\uC791\uC758 \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uACFC \uB0B4 \uB9D0\uC740 \uC5B4\uB5BB\uAC8C \uB2E4\uB974\uAC8C \uB4E4\uB9AC\uB098\uC694?` : `${a2} ${e3.question}`;
  }
  function We(e3, t, i3) {
    if (e3.id === "stay-or-go" && t.state.eyes === 0 && t.state.closureAction === "ask_city_report") return `\uB0B4\uAC00 \uB4E4\uC740 \uC81C\uBE44\uC758 \uB9D0: ${V(i3, { ...t.state, phase: "closure_blind" }).find((s) => s.speaker === "\uC81C\uBE44").text}`;
    if (["stay-or-go", "looking-and-listening"].includes(e3.id) && t.state.closureAction) {
      let o5 = V(i3, { ...t.state, phase: "closure_response" }).find((s) => s.speaker === "\uB098\uC758 \uB9D0");
      return o5 ? `\uB0B4\uAC00 \uD55C \uB9D0: ${o5.text}` : "";
    }
    let r = { "first-request": 1, warmth: 1, "second-night": 2, "words-of-request": 2, "third-night": 3 }[e3.id], a2 = t.state.history.find((o5) => o5.night === r);
    return a2 ? a2.authored?.trim() ? `\uB0B4\uAC00 \uC4F4 \uB9D0: ${a2.authored}
\uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B: ${z(a2)}` : a2.action === "K" && i3 ? `\uB0B4\uAC00 \uD55C \uB9D0: ${V(i3, { ...t.state, night: r, currentTarget: a2.target, phase: "withdraw_response", eyes: 2 - t.state.history.filter((s) => s.night <= r && s.night > 1 && s.action === "D").length }).find((s) => s.speaker === "\uB098\uC758 \uB9D0").text}
\uB0B4\uAC00 \uACE0\uB978 \uD589\uB3D9: ${z(a2)}` : a2.action === "D" && r > 1 ? "\uB0B4\uAC00 \uC804\uD55C \uB9D0: \uC81C\uBE44\uC57C, \uB0B4 \uBD80\uD0C1\uB300\uB85C \uD574 \uC8FC\uB834." : `\uB0B4\uAC00 \uACE0\uB978 \uD589\uB3D9: ${a2.action === "F" ? "\uC624\uB298 \uBD80\uD0C1 \uB9C8\uCE58\uAE30" : a2.action === "K" ? "\uB208\uC758 \uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1 \uAC70\uB450\uAE30" : "\uD558\uB8FB\uBC24 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30"}` : "";
  }
  var fe = "prince-three-nights-prototype-v4";
  var he = "prince-three-nights-prototype-v2";
  var Qe = (e3) => [fe, he, "prince-three-nights-prototype-v3"].includes(e3);
  function F(e3 = crypto.randomUUID(), t = null, i3 = fe) {
    return { edition: i3, id: e3, parentId: t, events: [], state: { phase: "n1_context", night: 1, ruby: 1, eyes: 2, agreedNights: 0, currentTarget: "seamstress", history: [], deliveries: [], draft: "", closureAction: null, closureReason: null, revision: 0 } };
  }
  function ye(e3) {
    if (!Qe(e3?.edition)) return [];
    let t = e3.state;
    switch (t.phase) {
      case "n1_reply":
        return ["ask_stay", "finish_request"];
      case "n1_context":
      case "n2_context":
        return ["request", "finish_request"];
      case "n3_context":
        return t.currentTarget ? ["request", "finish_request"] : ["continue"];
      case "target_choice":
        return ["target_writer", "target_matchgirl", "finish_request"];
      case "n3_request":
        return ["request", "change_target"];
      case "eye_refusal":
        return ["maintain", "withdraw"];
      case "utterance_preview":
        return ["write", "confirm", "change_choice"];
      case "acceptance":
      case "n2_eye_offer":
      case "delivery_pending":
      case "return_response":
      case "withdraw_response":
        return ["continue"];
      case "closure_sighted":
        return ["ask_about_egypt", "say_goodbye"];
      case "closure_blind":
        return ["ask_city_report", "ask_leave_for_egypt"];
      case "closure_response":
        return ["read_original"];
      default:
        return [];
    }
  }
  function oe(e3, t, i3) {
    let r = `night-${e3.night}`;
    if (e3.history.some((a2) => a2.turnId === r)) throw Error("Night already committed");
    if (e3.history.push({ turnId: r, night: e3.night, action: t, target: t === "F" ? null : e3.currentTarget, ...(i3 === he ? t === "D" && e3.draft : e3.draft.trim()) ? { authored: e3.draft } : {} }), t === "D") {
      let a2 = e3.ruby ? "ruby" : "eye";
      a2 === "ruby" ? e3.ruby-- : e3.eyes--, e3.deliveries.push({ turnId: r, night: e3.night, gem: a2, recipient: e3.currentTarget });
    }
    e3.draft = "";
  }
  function Ct(e3) {
    e3.night === 3 ? (e3.closureReason = e3.eyes === 0 ? "blind_stays" : "swallow_initiated_departure", e3.phase = e3.eyes === 0 ? "closure_blind" : "closure_sighted") : (e3.night++, e3.phase = `n${e3.night}_context`, e3.currentTarget = e3.night === 2 ? "writer" : e3.history.at(-1).action === "K" ? null : "matchgirl");
  }
  function Z(e3, t) {
    if (!t || t.revision !== e3.state.revision || !ye(e3).includes(t.type) || t.type === "write" && (typeof t.value != "string" || t.value.length > 2e3)) return e3;
    let i3 = structuredClone(e3), r = i3.state;
    switch (t.type) {
      case "request":
        i3.edition === fe && r.phase === "n1_context" ? r.phase = "n1_reply" : (r.agreedNights++, r.phase = "acceptance");
        break;
      case "ask_stay":
        r.agreedNights++, r.phase = "acceptance";
        break;
      case "finish_request":
        oe(r, "F", i3.edition), r.currentTarget = null, r.closureReason = "student_stop_request", r.phase = "closure_sighted";
        break;
      case "target_writer":
      case "target_matchgirl":
        r.currentTarget = t.type.slice(7), r.phase = "n3_request";
        break;
      case "change_target":
        r.currentTarget = null, r.phase = "target_choice";
        break;
      case "maintain":
        r.phase = "utterance_preview";
        break;
      case "write":
        r.draft = t.value;
        break;
      case "change_choice":
        i3.edition === he ? (r.draft = "", r.phase = "eye_refusal") : (oe(r, "K", i3.edition), r.phase = "withdraw_response");
        break;
      case "withdraw":
        oe(r, "K", i3.edition), r.phase = "withdraw_response";
        break;
      case "confirm":
        r.phase = "delivery_pending";
        break;
      case "continue":
        r.phase === "acceptance" ? r.phase = r.night === 1 ? "delivery_pending" : r.night === 2 ? "n2_eye_offer" : "eye_refusal" : r.phase === "n2_eye_offer" ? r.phase = "eye_refusal" : r.phase === "n3_context" ? r.phase = "target_choice" : r.phase === "delivery_pending" ? (oe(r, "D", i3.edition), r.phase = "return_response") : Ct(r);
        break;
      case "ask_about_egypt":
      case "say_goodbye":
      case "ask_city_report":
      case "ask_leave_for_egypt":
        r.closureAction = t.type, r.phase = "closure_response";
        break;
      case "read_original":
        r.phase = "reading";
        break;
    }
    return r.revision++, i3.events.push({ type: t.type, revision: t.revision, ...t.type === "write" ? { value: t.value } : {} }), i3;
  }
  function ee(e3) {
    try {
      if (!Qe(e3?.edition) || typeof e3.id != "string" || !e3.id || e3.id.length > 100 || !(e3.parentId === null || typeof e3.parentId == "string" && e3.parentId && e3.parentId.length <= 100 && e3.parentId !== e3.id) || !Array.isArray(e3.events)) return null;
      let t = F(e3.id, e3.parentId);
      t.edition = e3.edition;
      for (let i3 of e3.events) {
        let r = Z(t, i3);
        if (r === t) return null;
        t = r;
      }
      return JSON.stringify(t) === JSON.stringify(e3) ? t : null;
    } catch {
      return null;
    }
  }
  function se(e3, t = crypto.randomUUID()) {
    if (!ee(e3) || t === e3.id || typeof t != "string" || !t || t.length > 100) return null;
    let i3 = F(t, e3.id, e3.edition);
    for (let r of e3.events) if (i3 = Z(i3, r), i3.state.phase === "n2_context") return i3;
    return null;
  }
  var Et = ["n1_context", "n1_reply", "n2_context", "n3_context", "target_choice", "n3_request", "eye_refusal", "utterance_preview", "acceptance", "n2_eye_offer", "delivery_pending", "return_response", "withdraw_response", "closure_sighted", "closure_blind", "closure_response", "reading"];
  var O = (e3) => !!(e3 && typeof e3 == "object" && !Array.isArray(e3));
  var E = (e3) => typeof e3 == "number" && Number.isFinite(e3);
  var me = (e3) => e3 === "seamstress" || e3 === "writer" || e3 === "matchgirl";
  var we = (e3) => e3 === void 0 || typeof e3 == "string";
  function Ve(e3) {
    return O(e3) && typeof e3.phase == "string" && Et.some((t) => t === e3.phase) && ["night", "ruby", "eyes", "agreedNights", "revision"].every((t) => E(e3[t])) && typeof e3.draft == "string" && (e3.currentTarget === null || me(e3.currentTarget)) && (e3.closureAction === null || typeof e3.closureAction == "string") && (e3.closureReason === null || typeof e3.closureReason == "string") && Array.isArray(e3.history) && e3.history.every((t) => O(t) && typeof t.turnId == "string" && E(t.night) && (t.action === "D" || t.action === "K" || t.action === "F") && (t.target === null || me(t.target)) && we(t.authored)) && Array.isArray(e3.deliveries) && e3.deliveries.every((t) => O(t) && typeof t.turnId == "string" && E(t.night) && typeof t.gem == "string" && me(t.recipient));
  }
  function St(e3) {
    return O(e3) && E(e3.beat) && E(e3.page) && typeof e3.reflection == "string" && (e3.evidence === null || E(e3.evidence)) && typeof e3.completed == "boolean" && we(e3.firstLook) && we(e3.thoughtChange) && (e3.firstRequestPresentation === void 0 || E(e3.firstRequestPresentation)) && (e3.evidenceMark == null || O(e3.evidenceMark) && E(e3.evidenceMark.page) && E(e3.evidenceMark.quote)) && (e3.entryReading === void 0 || O(e3.entryReading) && typeof e3.entryReading.version == "string" && E(e3.entryReading.page) && typeof e3.entryReading.note == "string" && typeof e3.entryReading.entered == "boolean");
  }
  function It(e3) {
    return O(e3) && E(e3.version) && E(e3.revision) && typeof e3.activeId == "string" && Array.isArray(e3.attempts) && e3.attempts.every((t) => O(t) && O(t.record) && typeof t.record.edition == "string" && typeof t.record.id == "string" && (t.record.parentId === null || typeof t.record.parentId == "string") && Array.isArray(t.record.events) && Ve(t.record.state) && St(t.ui));
  }
  function B(e3) {
    if (!It(e3)) throw Error("\uC800\uC7A5\uB41C \uCCB4\uD5D8\uC744 \uC77D\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC6D0\uBCF8 \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB450\uC5C8\uC2B5\uB2C8\uB2E4.");
    return e3;
  }
  function C(e3) {
    let t = e3.attempts.find((i3) => i3.record.id === e3.activeId);
    if (!t) throw Error("\uCCB4\uD5D8\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC5B4\uC694.");
    return t;
  }
  function G(e3) {
    let t = d(e3);
    return { speaker: l3(t.speaker), text: l3(t.text), ...typeof t.scene == "string" ? { scene: t.scene } : {}, ...typeof t.note == "string" ? { note: t.note } : {}, ...typeof t.next == "string" ? { next: t.next } : {} };
  }
  function ze(e3, t) {
    let i3 = d(e3), r = d(t), a2 = d(i3.placeholders), o5 = (s) => Object.fromEntries(Object.entries(d(s)).map(([p, u2]) => [p, l3(u2)]));
    return { manuscript: { entries: y(i3.entries, (s) => {
      let p = d(s);
      return { id: l3(p.id), ...p.beats === void 0 ? {} : { beats: y(p.beats, G) }, variants: y(p.variants, (u2) => {
        let d2 = d(u2);
        return { when: d(d2.when), beats: y(d2.beats, G) };
      }) };
    }), placeholders: { recipient: o5(a2.recipient), egypt_story: o5(a2.egypt_story) } }, reading: { omissions: l3(r.omissions), pages: y(r.pages, (s) => {
      let p = d(s);
      return { id: l3(p.id), title: l3(p.title), kind: l3(p.kind), text: l3(p.text), question: l3(p.question) };
    }) } };
  }
  function Ge(e3) {
    if (e3 === null) return null;
    let t = d(e3);
    return { file: l3(t.file), alt: l3(t.alt), detailLabel: l3(t.detailLabel), detail: y(t.detail, b2) };
  }
  function be(e3) {
    if (!Ve(e3)) throw Error("\uCCB4\uD5D8 \uC790\uB8CC\uB97C \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
    return e3;
  }
  var At = ["request", "ask_stay", "finish_request", "target_writer", "target_matchgirl", "change_target", "maintain", "withdraw", "write", "confirm", "change_choice", "continue", "ask_about_egypt", "say_goodbye", "ask_city_report", "ask_leave_for_egypt", "read_original"];
  function Xe(e3) {
    let t = At.find((i3) => i3 === e3);
    if (!t) throw Error("\uCCB4\uD5D8\uC758 \uD589\uB3D9\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
    return t;
  }
  var n = o(RS(), 1);
  var X = o(Xf(), 1);
  function w({ state: e3, action: t, children: i3, onClick: r, allow: a2 = false, disabled: o5 = false, hidden: s = false, type: p = "button", className: u2, pressed: d2 }) {
    return (0, n.jsx)("button", { type: p, hidden: s, "data-action": t, disabled: o5 || !!(e3.pending && !a2), className: u2, "aria-pressed": d2, onClick: r, children: i3 });
  }
  function tt({ state: e3, store: t }) {
    let i3 = e3.pending;
    return (0, n.jsx)("p", { id: "save-status", role: "status", children: i3 ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)("span", { children: i3.reason === "conflict" ? "\uB2E4\uB978 \uD0ED\uC5D0\uC11C \uAE30\uB85D\uC774 \uBC14\uB00C\uC5C8\uC5B4\uC694. \uC774 \uCC3D\uC758 \uAE00\uC744 \uB0B4\uB824\uBC1B\uC740 \uB4A4 \uC0C8\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694." : "\uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC774 \uCC3D\uC744 \uB2EB\uAE30 \uC804\uC5D0 \uB2E4\uC2DC \uC800\uC7A5\uD574 \uC8FC\uC138\uC694." }), (0, n.jsx)(w, { state: e3, store: t, allow: true, action: "download-unsaved", onClick: () => t.download(), children: "\uAE00 \uB0B4\uB824\uBC1B\uAE30" }), i3.reason !== "conflict" ? (0, n.jsx)(w, { state: e3, store: t, allow: true, action: "retry-save", onClick: () => {
      t.retrySave();
    }, children: "\uB2E4\uC2DC \uC800\uC7A5" }) : null] }) : e3.notice });
  }
  function nt(e3) {
    e3 && (e3.autofocus = true);
  }
  function K({ kind: e3, title: t, children: i3, destructive: r = false, ...a2 }) {
    let o5 = (0, S.useRef)(null), s = (0, S.useRef)(false);
    return (0, S.useLayoutEffect)(() => {
      s.current = true;
      let p = o5.current, u2 = () => a2.store.close(e3);
      return e3 === "synopsis" && window.addEventListener("hashchange", u2), p && !p.open && p.showModal(), () => {
        s.current = false, e3 === "synopsis" && window.removeEventListener("hashchange", u2), p?.open && p.close();
      };
    }, []), (0, et.createPortal)((0, n.jsxs)("dialog", { ref: o5, id: e3 === "records" ? "records-dialog" : e3 === "delete" ? "delete-prince-records" : e3 === "synopsis" ? "work-synopsis" : void 0, className: e3 === "scene-detail" ? "scene-detail-dialog" : e3 === "synopsis" ? "work-synopsis" : void 0, "aria-labelledby": e3 === "records" ? "records-title" : `prince-${e3}-title`, onClose: (p) => {
      s.current && !p.currentTarget.open && a2.store.close(e3);
    }, children: [(0, n.jsxs)("header", { children: [(0, n.jsx)("h2", { id: e3 === "records" ? "records-title" : `prince-${e3}-title`, tabIndex: -1, ref: r ? null : nt, children: t }), (0, n.jsx)("form", { method: "dialog", children: (0, n.jsx)("button", { type: "submit", children: "\uB2EB\uAE30" }) })] }), a2.state.modals.at(-1) === e3 ? (0, n.jsx)(tt, { ...a2 }) : null, i3] }), document.body);
  }
  function Ye({ entry: e3, store: t }) {
    return (0, n.jsx)("ol", { className: "trace", children: t.trace(e3).map((i3, r) => (0, n.jsx)("li", { children: i3 }, r)) });
  }
  function rt({ s: e3 }) {
    return (0, n.jsxs)("details", { className: "inventory", children: [(0, n.jsxs)("summary", { children: ["\uB0B4\uAC8C \uB0A8\uC740 \uBCF4\uC11D \xB7 \uB8E8\uBE44 ", e3.ruby, "\uAC1C, \uC0AC\uD30C\uC774\uC5B4 ", e3.eyes, "\uAC1C"] }), (0, n.jsx)("p", { children: e3.eyes > 0 ? "\uB098\uB294 \uC544\uC9C1 \uB3C4\uC2DC\uB97C \uBCFC \uC218 \uC788\uB2E4." : "\uB098\uB294 \uB3C4\uC2DC\uB97C \uBCFC \uC218 \uC5C6\uB2E4. \uC81C\uBE44\uAC00 \uB4E4\uB824\uC8FC\uB294 \uB9D0\uC744 \uB4E3\uB294\uB2E4." }), (0, n.jsx)("ul", { children: e3.deliveries.map((t) => (0, n.jsxs)("li", { children: [t.night, "\uBC88\uC9F8 \uBC24 \xB7 ", t.gem === "ruby" ? "\uB8E8\uBE44" : "\uC0AC\uD30C\uC774\uC5B4", " \u2192", " ", { seamstress: "\uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", writer: "\uCCAD\uB144", matchgirl: "\uC131\uB0E5\uD314\uC774 \uC544\uC774" }[t.recipient]] }, t.turnId)) })] });
  }
  function it({ page: e3, children: t }) {
    return (0, n.jsxs)("article", { className: "source", children: [(0, n.jsxs)("small", { children: ["\uC791\uD488\uC5D0\uC11C \xB7 ", e3.kind.replace(/제작진\s*/g, "")] }), (0, n.jsx)("h2", { children: e3.title }), (0, n.jsx)("p", { children: e3.text }), t] });
  }
  function at({ page: e3 }) {
    return (0, n.jsxs)("article", { className: "source entry-passage", children: [(0, n.jsx)("small", { children: T.label }), (0, n.jsx)("h2", { children: e3.title }), e3.paragraphs.map((t, i3) => (0, n.jsx)("p", { children: t }, i3))] });
  }
  function Lt() {
    let e3 = d(o3("prince-statue"));
    return (0, n.jsxs)("div", { className: "first-reading-role-boundary", children: [(0, n.jsxs)(u, { title: "\uC778\uBB3C\uC774 \uB418\uC5B4 \uC2DC\uC791\uD560 \uB54C, \uB0B4\uAC00 \uC544\uB294 \uAC83\uC740?", label: "\uC778\uBB3C\uC758 \uCC98\uC9C0", children: [(0, n.jsx)("dl", { className: "role-briefing-facts", "data-role-briefing": true, children: [["known", "\uB0B4\uAC00 \uC544\uB294 \uC77C"], ["purpose", "\uD574 \uBCF4\uACE0 \uC2F6\uC740 \uC77C"], ["constraint", "\uAC78\uB9AC\uB294 \uAC83"]].map(([t, i3]) => (0, n.jsxs)("div", { children: [(0, n.jsx)("dt", { children: i3 }), (0, n.jsx)("dd", { children: t ? l3(e3[t]) : "" })] }, t)) }), (0, n.jsx)("p", { className: "writing-help", children: "\uC6D0\uC791\uC5D0\uC11C \uC77D\uC740 \uC81C\uBE44\uC758 \uC18D\uB9C8\uC74C\uC740, \uC655\uC790\uAC00 \uC9C1\uC811 \uB4E4\uC740 \uB9D0\uACFC \uB2EC\uB77C\uC694." })] }), (0, n.jsxs)(u, { title: "\uC544\uC9C1 \uBAA8\uB974\uB294 \uAC83\uACFC \uC55E\uB4A4 \uC0C1\uD669", label: "\uC7A5\uBA74\uC758 \uC0C1\uD669", children: [(0, n.jsx)("p", { "data-role-unknown": true, children: l3(e3.unknown) }), (0, n.jsx)("p", { className: "small-note", children: "\uCCB4\uD5D8\uC744 \uC2DC\uC791\uD558\uB294 \uCC98\uC9C0\uB97C \uC815\uB9AC\uD55C \uC548\uB0B4\uC608\uC694. \uB2E4\uB978 \uB9D0\uC774\uB098 \uD589\uB3D9\uC744 \uC120\uD0DD\uD574\uB3C4 \uAD1C\uCC2E\uC544\uC694." })] })] });
  }
  function $t(e3) {
    let { state: t, store: i3 } = e3, r = C(t.bundle), a2 = r.ui.entryReading, o5 = (0, S.useRef)(false);
    if (!a2) return null;
    let s = T.pages.length, p = T.pages[a2.page], u2 = a2.page > 0 ? (0, n.jsx)(w, { ...e3, action: "entry-previous", onClick: () => i3.changeEntry({ page: a2.page - 1 }), children: "\u2190 \uC55E \uB300\uBAA9" }) : null;
    return (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)("h1", { tabIndex: -1, children: a2.page < s ? "\uC655\uC790\uB97C \uB9CC\uB098\uAE30 \uC804\uC5D0" : "\uC77D\uACE0 \uB5A0\uC624\uB978 \uC0DD\uAC01" }), (0, n.jsx)("p", { className: "entry-progress", children: a2.page < s ? `\uC6D0\uC791 \uB300\uBAA9 ${a2.page + 1} / ${s}` : "\uC774\uC81C \uC655\uC790\uC758 \uC790\uB9AC\uC5D0\uC11C \uC774\uC57C\uAE30\uB97C \uC2DC\uC791\uD574\uC694." }), p ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)(at, { page: p }), (0, n.jsxs)("nav", { className: "actions", "aria-label": "\uCCAB \uC77D\uAE30 \uC774\uB3D9", children: [u2, (0, n.jsx)(w, { ...e3, action: "entry-next", onClick: () => i3.changeEntry({ page: a2.page + 1 }), children: a2.page < s - 1 ? "\uB2E4\uC74C \uB300\uBAA9 \u2192" : "\uC0DD\uAC01\uD574 \uBCF4\uAE30 \u2192" })] })] }) : (0, n.jsxs)("form", { "aria-label": "\uCCB4\uD5D8 \uC804 \uC0DD\uAC01", onSubmit: (d2) => {
      d2.preventDefault(), !o5.current && !t.pending && i3.changeEntry({ entered: true });
    }, onKeyDown: (d2) => {
      d2.key === "Enter" && (d2.nativeEvent.isComposing || o5.current) && d2.preventDefault();
    }, children: [(0, n.jsx)("p", { id: "entry-question", children: T.question }), (0, n.jsx)(Lt, {}), (0, n.jsx)("label", { htmlFor: "entry-note", children: "\uC9C0\uAE08 \uB5A0\uC624\uB978 \uC0DD\uAC01 \xB7 \uC4F0\uC9C0 \uC54A\uC544\uB3C4 \uAD1C\uCC2E\uC544\uC694." }), (0, n.jsx)("textarea", { id: "entry-note", name: "initial-thought", maxLength: 2e3, value: C(t.pending?.bundle ?? t.bundle).ui.entryReading?.note ?? a2.note, "aria-describedby": "entry-question entry-save-help", onChange: (d2) => i3.changeEntry({ note: d2.currentTarget.value }), onCompositionStart: () => {
      o5.current = true;
    }, onCompositionEnd: () => {
      o5.current = false;
    }, onBlur: () => {
      o5.current = false;
    } }), (0, n.jsx)("p", { className: "writing-help", id: "entry-save-help", children: "\uC774 \uAE30\uAE30\uC5D0\uB9CC \uC800\uC7A5\uB3FC\uC694. \uCCB4\uD5D8 \uB4A4\uC5D0 \uB2E4\uC2DC \uBCFC \uC218 \uC788\uC5B4\uC694." }), (0, n.jsxs)("nav", { className: "actions", "aria-label": "\uCCAB \uC77D\uAE30 \uC774\uB3D9", children: [u2, (0, n.jsx)(w, { ...e3, type: "submit", action: "entry-start", children: "\uC655\uC790\uAC00 \uB418\uC5B4 \uC2DC\uC791\uD558\uAE30" })] })] })] });
  }
  function Tt(e3) {
    let { state: t, store: i3 } = e3, r = i3.model(), { entry: a2, s: o5, index: s, beats: p, view: u2, departed: d2, art: m2 } = r, h2 = (0, S.useRef)(false), I2 = Ue(o5), A = o5.phase === "delivery_pending" ? { action: "D", authored: o5.draft } : o5.phase === "withdraw_response" ? o5.history.at(-1) : null, j2 = (y2) => y2 === "finish_request" ? o5.phase === "n1_reply" ? "\uBD80\uD0C1\uC744 \uAC70\uB450\uAE30" : o5.phase === "n1_context" && a2.ui.firstRequestPresentation === 3 ? "\uC9C0\uAE08\uC740 \uBD80\uD0C1\uD558\uC9C0 \uC54A\uAE30" : "\uBD80\uD0C1\uC744 \uADF8\uB9CC\uD558\uACE0 \uC791\uBCC4\uD558\uAE30" : o5.phase === "n1_context" && y2 === "request" ? "\uB8E8\uBE44\uB97C \uC804\uD574 \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD558\uAE30" : o5.night === 1 && o5.phase === "delivery_pending" && y2 === "continue" ? "\uB8E8\uBE44\uB97C \uBCF4\uB0B4\uACE0 \uC81C\uBE44 \uAE30\uB2E4\uB9AC\uAE30" : l3(Fe(y2, o5, a2.record.edition)), te = m2 ? `${i3.production ? "../" : "/"}assets/scenes/${m2.file}` : i3.scene, H = m2?.alt || (["window", "away"].includes(u2?.scene ?? "") ? "\uC81C\uBE44\uAC00 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uB3C4\uC2DC \uC9C0\uBD95 \uBD80\uBD84\uC744 \uD655\uB300\uD55C \uC0BD\uD654" : "\uB192\uC740 \uBC1B\uCE68\uB300\uC5D0\uC11C \uBC14\uB77C\uBCF4\uB294 \uBC24\uC758 \uB3C4\uC2DC\uC640 \uACC1\uC758 \uC81C\uBE44"), v = C(t.pending?.bundle ?? t.bundle).record.state.draft, P = (0, n.jsxs)("div", { className: "actions", children: [s > 0 ? (0, n.jsx)(w, { ...e3, action: "previous-beat", onClick: () => i3.changeUi({ beat: s - 1 }), children: o5.phase === "n1_context" ? s === 1 ? "\uCC98\uC74C \uC7A5\uBA74\uC73C\uB85C" : "\uCC3D\uBB38 \uB2E4\uC2DC \uBCF4\uAE30" : "\uC55E\uC758 \uB9D0" }) : null, s < p.length - 1 ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)(w, { ...e3, action: "next-beat", onClick: () => i3.changeUi({ beat: s + 1 }), children: u2?.next || "\uC774\uC5B4\uC11C \uB4E3\uAE30" }), o5.phase === "n1_context" && s === 0 ? (0, n.jsx)(w, { ...e3, action: "look-swallow", onClick: () => i3.changeUi({ beat: p.length - 1 }), children: "\uACC1\uC758 \uC81C\uBE44\uC5D0\uAC8C \uB9D0 \uAC78\uAE30" }) : null] }) : r.actions.map((y2) => (0, X.createElement)(w, { ...e3, key: y2, action: y2, type: o5.phase === "utterance_preview" && y2 === "confirm" ? "submit" : "button", ...o5.phase === "utterance_preview" && y2 === "confirm" ? {} : { onClick: () => i3.command(y2, void 0, o5.phase === "utterance_preview" ? void 0 : o5.revision) } }, j2(y2)))] }, `${o5.phase}:${s}`), L = (0, n.jsxs)(n.Fragment, { children: [u2?.note ? (0, n.jsx)("p", { className: "scene-note", children: u2.note }) : null, o5.night === 1 && o5.phase === "acceptance" && a2.ui.firstRequestPresentation === 2 && s === 0 ? (0, n.jsxs)("p", { className: "my-request", children: ["\uB0B4\uAC00 \uD55C \uBD80\uD0C1: ", D.context[2]?.text] }) : null, o5.phase === "acceptance" && o5.night === 1 && a2.ui.firstRequestPresentation === 3 ? (0, n.jsx)("p", { className: "my-request", children: "\uB0B4\uAC00 \uD55C \uBD80\uD0C1: \uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uBA70 \uB0B4 \uC2EC\uBD80\uB984\uC744 \uD574 \uC8FC\uACA0\uB2C8?" }) : null, o5.phase === "n1_reply" ? (0, n.jsx)("p", { className: "my-request", children: "\uB0B4\uAC00 \uD55C \uBD80\uD0C1: \uB8E8\uBE44\uB97C \uC800 \uC9D1\uC5D0 \uAC00\uC838\uB2E4\uC8FC\uACA0\uB2C8?" }) : null, (0, n.jsx)("p", { className: "speaker", children: u2?.speaker || (["utterance_preview", "n3_request"].includes(o5.phase) ? "\uC774\uB807\uAC8C \uB9D0\uD560\uAE4C?" : { \uB098: "\uB0B4\uAC00 \uBCF4\uACE0 \uB290\uB080 \uAC83", "\uB098\uC758 \uB9D0": "\uB0B4\uAC00 \uD55C \uB9D0" }[r.beat.speaker] || r.beat.speaker) }), (0, n.jsx)("p", { className: "utterance", children: u2?.text || r.beat.text }), o5.night === 1 && o5.phase === "acceptance" && a2.ui.firstRequestPresentation === void 0 ? (() => {
      let y2 = t.data.manuscript.entries.find((J) => J.id === "n1_context")?.beats?.find((J) => J.speaker === "\uB098\uC758 \uB9D0");
      return y2 ? (0, n.jsxs)("details", { className: "my-request", children: [(0, n.jsx)("summary", { children: "\uB0B4\uAC00 \uD55C \uBD80\uD0C1" }), (0, n.jsx)("p", { children: y2.text })] }) : null;
    })() : null, A?.authored?.trim() ? (0, n.jsx)("p", { className: "my-words", children: `\uB0B4\uAC00 \uC4F4 \uB9D0: ${A.authored}
\uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B: ${z(A)}` }) : null, a2.ui.firstRequestPresentation === 3 && o5.phase === "n1_context" ? (0, n.jsx)("div", { className: "observations", role: "group", "aria-label": "\uB0B4\uAC00 \uC0B4\uD3B4\uBCFC \uACF3", children: [["window", "\uC800 \uCC3D\uBB38 \uC0B4\uD53C\uAE30"], ["ruby", "\uB0B4\uAC00 \uD560 \uC218 \uC788\uB294 \uC77C \uC0B4\uD53C\uAE30"]].map(([y2, J]) => (0, X.createElement)(w, { ...e3, key: y2, action: "look-" + y2, pressed: a2.ui.firstLook === y2, onClick: () => {
      y2 && i3.changeUi({ firstLook: a2.ui.firstLook === y2 ? "swallow" : y2 });
    } }, J)) }) : null, o5.phase === "utterance_preview" && s === p.length - 1 ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)("label", { htmlFor: "utterance-draft", children: "\uB0B4\uAC00 \uC4F8 \uB9D0 \xB7 \uC4F0\uC9C0 \uC54A\uC544\uB3C4 \uAD1C\uCC2E\uC544\uC694." }), (0, n.jsx)("p", { className: "writing-help", id: "utterance-help", children: je(a2.record.edition) }), (0, n.jsx)("textarea", { id: "utterance-draft", name: "utterance", maxLength: 2e3, value: v, "aria-describedby": "utterance-help", onChange: (y2) => i3.command("write", y2.currentTarget.value), onCompositionStart: () => {
      h2.current = true;
    }, onCompositionEnd: () => {
      h2.current = false;
    }, onBlur: () => {
      h2.current = false;
    } }), (0, n.jsx)("p", { className: "chosen-meaning", children: "\uB0B4\uAC00 \uACE0\uB978 \uB73B: \uBCF4\uC11D\uC744 \uBD80\uD0C1\uD558\uAC70\uB098, \uBD80\uD0C1\uC744 \uAC70\uB458 \uC218 \uC788\uC5B4\uC694." })] }) : null, P] });
    return (0, n.jsxs)(n.Fragment, { children: [(0, n.jsxs)("div", { className: "scene-heading", children: [(0, n.jsxs)("span", { children: [o5.night, "\uBC88\uC9F8 \uBC24 \xB7 \uB098, \uC655\uC790"] }), (0, n.jsx)(rt, { s: o5 })] }), (0, n.jsxs)("figure", { className: `scene${o5.eyes === 0 || d2 && !m2 ? " listening" : ""}${m2 ? " observation" : ""}`, "data-view": u2?.scene || "swallow", children: [d2 && !m2 ? (0, n.jsx)("p", { children: "\uC81C\uBE44\uAC00 \uC2DC\uC57C\uC5D0\uC11C \uBA40\uC5B4\uC9C4\uB2E4." }) : o5.eyes > 0 ? m2 ? (0, n.jsx)("div", { className: "observation-frame", children: (0, n.jsx)("img", { src: te, alt: H }) }) : ["window", "away"].includes(u2?.scene ?? "") ? (0, n.jsxs)("div", { className: "city-crop", children: [(0, n.jsx)("img", { src: te, alt: H }), u2?.scene === "window" ? (0, n.jsx)("span", { className: "window-anchor", children: (0, n.jsx)("span", { className: "window-cue", children: "\uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uAC00 \uC788\uB294 \uC9D1" }) }) : null] }) : (0, n.jsx)("img", { src: te, alt: H }) : (0, n.jsx)("p", { children: `\uC774\uC81C \uB3C4\uC2DC\uB97C \uBCFC \uC218 \uC5C6\uB2E4.
\uACC1\uC5D0 \uC788\uB294 \uC81C\uBE44\uC758 \uB9D0\uC744 \uB4E3\uB294\uB2E4.` }), o5.eyes > 0 && (!d2 || m2) ? (0, n.jsxs)("figcaption", { className: "ruby-trace", "data-ruby": I2.present ? "present" : "sent", children: [(0, n.jsx)("span", { className: "ruby-mark", "aria-hidden": "true" }), (0, n.jsx)("span", { children: I2.text }), m2 ? (0, n.jsx)(w, { ...e3, action: "scene-detail", className: "scene-detail", onClick: () => i3.open("scene-detail"), children: "\uADF8\uB9BC \uC790\uC138\uD788 \uBCF4\uAE30" }) : null] }) : null] }), (0, n.jsx)("section", { className: "speech", "aria-label": "\uC9C0\uAE08 \uC624\uAC00\uB294 \uB9D0", tabIndex: -1, children: o5.phase === "utterance_preview" ? (0, n.jsx)("form", { "aria-label": "\uB0B4\uAC00 \uC4F8 \uB9D0\uACFC \uD589\uB3D9", onSubmit: (y2) => {
      y2.preventDefault(), h2.current || i3.command("confirm");
    }, onKeyDown: (y2) => {
      y2.key === "Enter" && (y2.nativeEvent.isComposing || h2.current) && y2.preventDefault();
    }, children: L }) : L }), (0, n.jsxs)("div", { className: "provenance", children: [(0, n.jsx)("small", { children: "\uC791\uD488\uC5D0\uC11C \uCD9C\uBC1C\uD55C \uAC00\uC0C1 \uCCB4\uD5D8 \xB7 \uC6D0\uC791\uC758 \uB2E4\uC74C \uB300\uBAA9\uC740 \uCCB4\uD5D8 \uB4A4\uC5D0 \uD568\uAED8 \uC77D\uC5B4\uC694." }), i3.initial() ? (0, n.jsx)(w, { ...e3, action: "entry-passages", onClick: () => i3.open("entry-passages"), children: "\uCC98\uC74C \uC77D\uC740 \uB300\uBAA9" }) : null] })] });
  }
  function ot({ entry: e3, ...t }) {
    return (0, n.jsxs)("section", { className: "record-tools", "data-record-tools": true, children: [(0, n.jsx)("p", { children: "\uC774 \uAE30\uAE30\uC5D0 \uC800\uC7A5\uB3FC\uC694. \uAC19\uC740 \uAE30\uAE30\uB97C \uC4F0\uB294 \uB2E4\uB978 \uC0AC\uB78C\uB3C4 \uC774 \uAE30\uB85D\uC744 \uC5F4 \uC218 \uC788\uC5B4\uC694." }), (0, n.jsxs)("div", { className: "actions", children: [(0, n.jsx)(w, { ...t, allow: true, action: "download-records", onClick: () => t.store.download(e3?.record.id), children: e3 ? "\uC774 \uCCB4\uD5D8 \uAE00 \uB0B4\uB824\uBC1B\uAE30" : "\uBAA8\uB4E0 \uCCB4\uD5D8 \uAE00 \uB0B4\uB824\uBC1B\uAE30" }), (0, n.jsx)(w, { ...t, allow: true, action: "delete-records", onClick: () => t.store.open("delete"), children: "\uC138 \uBC24 \uAE30\uB85D \uBAA8\uB450 \uC9C0\uC6B0\uAE30" })] })] });
  }
  function Mt(e3) {
    let { store: t, state: i3 } = e3, r = t.readingModel(), { entry: a2, page: o5, parent: s, comparison: p } = r, u2 = t.initial(a2), d2 = Q(a2.ui.evidenceMark), m2 = Object.entries(I).find(([h2]) => h2 === a2.ui.thoughtChange)?.[1];
    return (0, n.jsxs)(n.Fragment, { children: [(0, n.jsxs)("div", { className: "scene-heading", tabIndex: -1, children: [(0, n.jsx)("h1", { children: "\uB0B4 \uB9D0 \uB4A4\uC5D0 \uB2E4\uC2DC \uC77D\uB294 \uC791\uD488" }), (0, n.jsx)(w, { ...e3, action: "contents", onClick: () => t.open("contents"), children: "\uB2E4\uB978 \uB300\uBAA9" })] }), (0, n.jsx)("p", { className: "reading-question", children: r.question }), p ? (0, n.jsx)(w, { ...e3, action: "compare-replay", onClick: () => t.open("compare"), children: "\uB450 \uBC88\uC9F8 \uBC24\uC758 \uB450 \uC120\uD0DD \uBE44\uAD50\uD558\uAE30" }) : null, u2?.entered ? (0, n.jsxs)("details", { className: "initial-thought", children: [(0, n.jsx)("summary", { children: "\uCCB4\uD5D8 \uC804\uC5D0 \uB0A8\uAE34 \uC0DD\uAC01" }), (0, n.jsx)("p", { className: "my-words", children: u2.note || "\uAE00\uB85C \uB0A8\uAE34 \uC0DD\uAC01\uC740 \uC5C6\uC5B4\uC694." })] }) : null, a2.ui.completed ? null : (0, n.jsx)("div", { className: "actions reading-action", children: (0, n.jsx)(w, { ...e3, action: "reflection", onClick: () => t.open("writing"), children: a2.ui.reflection ? "\uC4F0\uB358 \uC0DD\uAC01 \uC774\uC5B4 \uC4F0\uAE30" : "\uC791\uD488\uC744 \uBCF4\uBA70 \uB0B4 \uC0DD\uAC01 \uC4F0\uAE30" }) }), (0, n.jsxs)("div", { className: "reading-layout", children: [(0, n.jsxs)("article", { className: "source", children: [(0, n.jsx)("p", { className: "relation", children: Ke(o5, a2.record) }), (0, n.jsxs)("small", { children: ["\uC791\uD488\uC5D0\uC11C \xB7 ", o5.kind.replace(/제작진\s*/g, "")] }), (0, n.jsx)("h2", { children: o5.title }), (0, n.jsx)("p", { children: o5.text }), (0, n.jsxs)("nav", { className: "actions", children: [a2.ui.page > 0 ? (0, n.jsxs)(w, { ...e3, action: "previous-page", onClick: () => t.changeUi({ page: a2.ui.page - 1 }), children: ["\u2190 ", i3.data.reading.pages[a2.ui.page - 1]?.title] }) : null, a2.ui.page < i3.data.reading.pages.length - 1 ? (0, n.jsxs)(w, { ...e3, action: "next-page", onClick: () => t.changeUi({ page: a2.ui.page + 1 }), children: [i3.data.reading.pages[a2.ui.page + 1]?.title, " \u2192"] }) : null] })] }), (0, n.jsxs)("aside", { className: "own", children: [(0, n.jsx)("h2", { children: "\uB0B4 \uCCB4\uD5D8" }), (0, n.jsx)("p", { className: "my-words", children: r.own }), (0, n.jsx)(Ye, { entry: a2, store: t }), (0, n.jsx)(rt, { s: a2.record.state })] })] }), a2.ui.completed ? (0, n.jsxs)("section", { className: "result", children: [(0, n.jsx)("h2", { children: "\uB0B4\uAC00 \uB0A8\uAE34 \uC0DD\uAC01" }), (0, n.jsx)("p", { children: a2.ui.reflection || "\uAE00 \uB300\uC2E0 \uB9D0\uB85C \uC0DD\uAC01\uC744 \uB098\uB204\uC5C8\uC5B4\uC694." }), a2.ui.evidence !== null ? (0, n.jsxs)("p", { children: ["\uD568\uAED8 \uC77D\uC740 \uB300\uBAA9:", " ", i3.data.reading.pages[a2.ui.evidence]?.title] }) : null, d2 ? (0, n.jsxs)("p", { children: [d2.label, "\uC5D0\uC11C \uC9DA\uC740 \uB9D0: \u201C", d2.text, "\u201D"] }) : null, m2 ? (0, n.jsxs)("p", { children: ["\uC77D\uACE0 \uB09C \uB0B4 \uC0DD\uAC01: ", m2] }) : null, se(a2.record) ? (0, n.jsx)(w, { ...e3, action: "retry-night", onClick: t.retryNight, children: "\uB450 \uBC88\uC9F8 \uBC24\uC5D0\uC11C \uB2E4\uB974\uAC8C \uB9D0\uD574 \uBCF4\uAE30" }) : null, s ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)("h2", { children: "\uB2E4\uC2DC \uB9D0\uD558\uAE30 \uC804\uC758 \uB0B4 \uCCB4\uD5D8" }), (0, n.jsx)(Ye, { entry: s, store: t }), (0, n.jsx)("p", { children: s.ui.reflection })] }) : null, t.production ? (0, n.jsx)("a", { href: "../index.html#character-experience:happy-prince-v1/prince-swallow", children: "\uC81C\uBE44\uC758 \uC790\uB9AC\uC5D0\uC11C \uCCB4\uD5D8\uD558\uAE30" }) : null, (0, n.jsx)(ot, { ...e3, entry: a2 })] }) : null] });
  }
  function Ut(e3) {
    let { store: t, state: i3 } = e3, r = t.readingModel(), a2 = C(i3.pending?.bundle ?? i3.bundle).ui, { page: o5, entry: s } = r, p = t.initial(), u2 = Q(a2.evidenceMark), d2 = pe(s.ui.page), m2 = (0, S.useRef)(false);
    return (0, n.jsx)(K, { ...e3, kind: "writing", title: "\uC791\uD488\uC744 \uBCF4\uBA70 \uB0B4 \uC0DD\uAC01 \uC4F0\uAE30", children: (0, n.jsxs)("div", { className: "reading-layout", children: [(0, n.jsxs)(it, { page: o5, children: [d2.length ? (0, n.jsxs)("details", { className: "evidence-quotes", children: [(0, n.jsx)("summary", { children: "\uB300\uC0AC\uC5D0\uC11C \uADFC\uAC70 \uC9DA\uAE30" }), (0, n.jsx)("p", { children: "\uB2E4\uB978 \uB9D0\uC744 \uC9DA\uC73C\uBA74 \uC55E\uC11C \uC9DA\uC740 \uB9D0\uC774 \uBC14\uB00C\uC5B4\uC694." }), d2.map((h2) => (0, X.createElement)(w, { ...e3, key: h2.quote, action: "mark-evidence", pressed: u2?.page === s.ui.page && u2?.quote === h2.quote, onClick: () => t.changeUi({ evidence: s.ui.page, evidenceMark: { page: s.ui.page, quote: h2.quote } }, false) }, "\u201C", h2.text, "\u201D \uC9DA\uAE30"))] }) : null, (0, n.jsx)("nav", { className: "actions", "aria-label": "\uAE00\uC744 \uC4F0\uBA70 \uC6D0\uC791 \uCABD \uB118\uAE30\uAE30", children: [[-1, "\u2190 \uC55E\uCABD", "writing-previous"], [1, "\uB4A4\uCABD \u2192", "writing-next"]].map(([h2, I2, A]) => {
      let j2 = s.ui.page + Number(h2);
      return (0, X.createElement)(w, { ...e3, key: String(A), action: String(A), disabled: j2 < 0 || j2 >= i3.data.reading.pages.length, onClick: () => t.changeUi({ page: j2 }, false) }, I2);
    }) })] }), (0, n.jsxs)("section", { children: [(0, n.jsx)("p", { className: "writing-question", id: "reflection-writing-focus", children: r.question }), (0, n.jsx)("p", { className: "draft-note", id: "reflection-writing-hint", children: $(!!p?.entered) }), p?.entered ? (0, n.jsxs)("details", { className: "initial-thought", children: [(0, n.jsx)("summary", { children: "\uCCB4\uD5D8 \uC804\uC5D0 \uB0A8\uAE34 \uB0B4 \uC0DD\uAC01" }), (0, n.jsx)("p", { children: p.note || "\uCC98\uC74C \uC0DD\uAC01\uC740 \uAE00\uB85C \uB0A8\uAE30\uC9C0 \uC54A\uC558\uC5B4\uC694." })] }) : null, r.own ? (0, n.jsx)("p", { className: "my-words", children: r.own }) : null, (0, n.jsxs)("label", { className: "evidence", children: [(0, n.jsx)("input", { type: "checkbox", checked: a2.evidence === s.ui.page, onChange: (h2) => t.changeUi({ evidence: h2.currentTarget.checked ? s.ui.page : null, evidenceMark: null }, false) }), "\uC774 \uB300\uBAA9\uC744 \uADFC\uAC70\uB85C \uB0A8\uAE30\uAE30"] }), (0, n.jsx)("p", { className: "my-words", "data-selected-evidence": true, role: "status", children: u2 ? `${u2.label} \xB7 ${u2.title} \xB7 \u201C${u2.text}\u201D` : a2.evidence !== null ? `\uADFC\uAC70\uB85C \uACE0\uB978 \uB300\uBAA9: ${i3.data.reading.pages[a2.evidence]?.title} \xB7 ${i3.data.reading.pages[a2.evidence]?.kind}` : "\uC544\uC9C1 \uC9DA\uC740 \uB9D0\uC774 \uC5C6\uC5B4\uC694. \uD45C\uC2DC\uD558\uC9C0 \uC54A\uACE0 \uB9D0\uB85C \uC774\uC57C\uAE30\uD574\uB3C4 \uC88B\uC544\uC694." }), (0, n.jsx)(w, { ...e3, action: "clear-evidence-mark", hidden: !u2, onClick: () => t.changeUi({ evidenceMark: null }, false), children: "\uC9DA\uC740 \uB9D0 \uC9C0\uC6B0\uAE30" }), (0, n.jsx)("label", { htmlFor: "reflection-draft", children: "\uB0B4 \uB290\uB08C\uACFC \uADF8 \uAE4C\uB2ED \xB7 \uB9D0\uB85C \uB098\uB204\uC5B4\uB3C4 \uC88B\uC544\uC694." }), (0, n.jsx)("textarea", { id: "reflection-draft", name: "reflection", maxLength: 2e3, value: a2.reflection, "aria-describedby": "reflection-writing-focus reflection-writing-hint", onChange: (h2) => t.changeUi({ reflection: h2.currentTarget.value }, false), onCompositionStart: () => {
      m2.current = true;
    }, onCompositionEnd: () => {
      m2.current = false;
    }, onBlur: () => {
      m2.current = false;
    } }), (0, n.jsxs)("fieldset", { "data-thought-change": true, children: [(0, n.jsx)("legend", { children: "\uC6D0\uC791\uC744 \uC77D\uACE0 \uB09C \uB0B4 \uC0DD\uAC01 \xB7 \uC120\uD0DD" }), Object.entries(I).map(([h2, I2]) => (0, n.jsxs)("label", { className: "evidence", children: [(0, n.jsx)("input", { type: "radio", name: "prince-thought-change", value: h2, checked: a2.thoughtChange === h2, onChange: () => t.changeUi({ thoughtChange: h2 }, false) }), I2] }, h2)), (0, n.jsx)(w, { ...e3, action: "clear-thought-change", onClick: () => t.changeUi({ thoughtChange: "" }, false), children: "\uC120\uD0DD \uC9C0\uC6B0\uAE30" })] }), (0, n.jsx)(w, { ...e3, action: "finish", onClick: () => {
      !m2.current && t.changeUi({ completed: true }) && t.close("writing");
    }, children: "\uC0DD\uAC01 \uB0A8\uAE30\uACE0 \uB9C8\uCE58\uAE30" })] })] }) });
  }
  function Ze() {
    let e3 = l2["happy-prince-v1"];
    return (0, n.jsxs)("details", { className: "work-reading-route", children: [(0, n.jsx)("summary", { children: "\uCC45\uC73C\uB85C \uB354 \uC77D\uACE0 \uC2F6\uB2E4\uBA74" }), (0, n.jsx)("p", { children: "\uCC45\uC7A5\uC5D0\uC11C \uC791\uD488\uC744 \uACE0\uB974\uBA74 \uC6D0\uC791 \uC804\uCCB4\uB3C4 \uC77D\uC744 \uC218 \uC788\uC5B4\uC694." }), (0, n.jsx)("p", { children: e3.next }), (0, n.jsxs)("p", { children: ["\uD559\uAD50\uB098 \uB3C4\uC11C\uAD00\uC5D0\uC11C ", (0, n.jsx)("strong", { children: e3.book }), "\uC744 \uCC3E\uC544\uBCF4\uC138\uC694. ", e3.bookNote] })] });
  }
  function Dt({ kind: e3, ...t }) {
    let { store: i3, state: r } = t;
    if (e3 === "writing") return (0, n.jsx)(Ut, { ...t });
    if (e3 === "records") return (0, n.jsx)(K, { ...t, kind: e3, title: "\uB0B4 \uCCB4\uD5D8", children: (0, n.jsxs)("div", { id: "records-list", children: [r.cleared ? (0, n.jsx)("p", { children: "\uB0A8\uC544 \uC788\uB294 \uC138 \uBC24 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694." }) : (0, n.jsxs)(n.Fragment, { children: [r.bundle.attempts.map((o5, s) => (0, X.createElement)(w, { ...t, key: o5.record.id, action: "record-" + s, onClick: () => i3.selectRecord(o5.record.id) }, s + 1, "\uBC88\uC9F8 \uCCB4\uD5D8 \xB7", " ", o5.ui.entryReading && !o5.ui.entryReading.entered ? "\uCCB4\uD5D8 \uC804 \uC6D0\uC791 \uC77D\uB294 \uC911" : o5.ui.completed ? "\uC0DD\uAC01 \uB0A8\uAE40" : o5.record.state.phase === "reading" ? "\uC791\uD488 \uC77D\uB294 \uC911" : `${o5.record.state.night}\uBC88\uC9F8 \uBC24`)), (0, n.jsx)(ot, { ...t })] }), (0, n.jsx)(w, { ...t, action: "new", onClick: i3.startNew, children: "\uCC98\uC74C\uBD80\uD130 \uC0C8 \uCCB4\uD5D8" })] }) });
    if (e3 === "delete") return (0, n.jsxs)(K, { ...t, kind: e3, title: "\uC138 \uBC24 \uAE30\uB85D\uC744 \uC774 \uAE30\uAE30\uC5D0\uC11C \uBAA8\uB450 \uC9C0\uC6B8\uAE4C\uC694?", destructive: true, children: [(0, n.jsxs)("p", { children: ["\uC774 \uAE30\uAE30\uC5D0 \uB0A8\uAE34 \uC655\uC790\uC758 \uC138 \uBC24 \uB300\uC0AC\uC640 \uC0DD\uAC01\uC744 \uBAA8\uB450 \uC9C0\uC6CC\uC694. \uC9C0\uC6B0\uBA74 \uB418\uB3CC\uB9B4 \uC218 \uC5C6\uC5B4\uC694. \uB2E4\uB978 \uC778\uBB3C\uC758 \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB0A8\uC544\uC694.", i3.hasOldPrince() ? " \uC608\uC804\uC5D0 \uD55C \uC655\uC790 \uCCB4\uD5D8\uC740 \uC804\uCCB4 \uAE30\uB85D\uC5D0\uC11C \uB530\uB85C \uC9C0\uC6B8 \uC218 \uC788\uC5B4\uC694." : ""] }), (0, n.jsx)("p", { role: "status", children: r.deleteError }), (0, n.jsxs)("div", { className: "actions", children: [(0, n.jsx)("button", { type: "button", ref: nt, "data-action": "cancel-delete", onClick: () => i3.close("delete"), children: "\uCDE8\uC18C" }), (0, n.jsx)(w, { ...t, allow: true, action: "confirm-delete", onClick: i3.deleteRecords, children: "\uBAA8\uB4E0 \uC138 \uBC24 \uAE30\uB85D \uC9C0\uC6B0\uAE30" })] })] });
    if (e3 === "entry-passages") {
      let o5 = i3.initial();
      return (0, n.jsxs)(K, { ...t, kind: e3, title: "\uCC98\uC74C \uC77D\uC740 \uB300\uBAA9", children: [T.pages.map((s, p) => (0, n.jsx)(at, { page: s }, p)), o5?.note ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)("h3", { children: "\uCCB4\uD5D8 \uC804\uC5D0 \uB0A8\uAE34 \uC0DD\uAC01" }), (0, n.jsx)("p", { className: "my-words", children: o5.note })] }) : null] });
    }
    if (e3 === "contents") return (0, n.jsxs)(K, { ...t, kind: e3, title: "\uC791\uD488 \uB300\uBAA9 \uACE0\uB974\uAE30", children: [(0, n.jsx)("nav", { className: "contents", children: r.data.reading.pages.map((o5, s) => (0, X.createElement)(w, { ...t, key: o5.id, action: "page-" + s, onClick: () => {
      i3.changeUi({ page: s }) && i3.close(e3);
    } }, o5.title)) }), (0, n.jsx)(Ze, {})] });
    if (e3 === "compare") {
      let o5 = i3.readingModel(), s = o5.comparison;
      if (!s) return null;
      let p = r.data.reading.pages.find((u2) => u2.id === "second-night");
      return (0, n.jsxs)(K, { ...t, kind: e3, title: "\uB450 \uBC88\uC9F8 \uBC24\uC758 \uB450 \uC120\uD0DD", children: [(0, n.jsxs)("p", { children: ["\uAC19\uC740 \uCD9C\uBC1C \uC0C1\uD669 \xB7 \uB8E8\uBE44 ", s.start.ruby, "\uAC1C, \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4 ", s.start.eyes, "\uAC1C. \uCCAB\uB0A0\uC758 \uB8E8\uBE44\uB294 \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uC5D0\uAC8C \uBCF4\uB0C8\uACE0, \uB0B4 \uBC1C\uC740 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4\uC694."] }), (0, n.jsx)("div", { className: "reading-layout", children: [{ label: "\uC55E\uC120 \uCCB4\uD5D8", path: s.before }, { label: "\uB2E4\uC2DC \uD55C \uCCB4\uD5D8", path: s.after }].map(({ label: u2, path: d2 }) => (0, n.jsxs)("section", { className: "own", children: [(0, n.jsx)("h3", { children: u2 }), (0, n.jsxs)("p", { children: ["\uB0B4\uAC00 \uACE0\uB978 \uB73B: ", z(d2.turn)] }), d2.turn.authored ? (0, n.jsxs)("p", { className: "my-words", children: ["\uB0B4\uAC00 \uC4F4 \uB9D0: ", d2.turn.authored] }) : null, (0, n.jsxs)("p", { children: ["\uADF8 \uC120\uD0DD \uB4A4 \xB7 \uB8E8\uBE44 ", d2.result.ruby, "\uAC1C, \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4", " ", d2.result.eyes, "\uAC1C"] }), (0, n.jsx)("p", { children: d2.result.deliveries.find((m2) => m2.night === 2) ? "\uCCAD\uB144\uC5D0\uAC8C \uC0AC\uD30C\uC774\uC5B4\uB97C \uBCF4\uB0C8\uC5B4\uC694." : "\uC774\uBC88 \uC120\uD0DD\uC5D0\uC11C\uB294 \uCCAD\uB144\uC5D0\uAC8C \uBCF4\uC11D\uC744 \uBCF4\uB0B4\uC9C0 \uC54A\uC558\uC5B4\uC694." }), (0, n.jsxs)("details", { children: [(0, n.jsx)("summary", { children: "\uC774 \uC120\uD0DD\uC5D0 \uC774\uC5B4\uC9C4 \uBC18\uC751" }), y(V(r.data.manuscript, d2.result), G).map((m2, h2) => (0, n.jsxs)("p", { children: [m2.speaker, ": ", m2.text] }, h2))] })] }, u2)) }), (0, n.jsx)("p", { className: "replay-unchanged", children: "\uB450 \uC120\uD0DD \uB4A4\uC5D0\uB3C4 \uB098\uB294 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4 \uC9C1\uC811 \uAC08 \uC218 \uC5C6\uC5B4\uC694." }), (0, n.jsx)("p", { children: s.sameAction ? "\uAC19\uC740 \uB73B\uC744 \uACE8\uB790\uC5B4\uC694. \uC9C1\uC811 \uC4F4 \uB9D0\uC774\uB098 \uADF8 \uAE4C\uB2ED\uC740 \uB2EC\uB790\uB098\uC694?" : "\uBD80\uD0C1\uC744 \uBC14\uAFB8\uB2C8 \uBB34\uC5C7\uC774 \uB2EC\uB77C\uC9C0\uACE0, \uBB34\uC5C7\uC740 \uADF8\uB300\uB85C \uB0A8\uC558\uB098\uC694?" }), p ? (0, n.jsx)(it, { page: p }) : null, (0, n.jsx)("p", { className: "provenance", children: "\uB450 \uBC88\uC9F8 \uBC24\uC758 \uC120\uD0DD \uC9C1\uD6C4\uB97C \uBE44\uAD50\uD574\uC694. \uADF8 \uB4A4\uC5D0 \uD55C \uC120\uD0DD\uAE4C\uC9C0 \uD55C \uBC88\uC5D0 \uBC14\uAFBC \uD6A8\uACFC\uB85C \uBCF4\uC9C0\uB294 \uC54A\uC544\uC694." })] });
    }
    if (e3 === "scene-detail") {
      let o5 = i3.model(), s = o5.art;
      if (!s) return null;
      let [p = 0, u2 = 0, d2 = 1, m2 = 1] = s.detail;
      return (0, n.jsxs)(K, { ...t, kind: e3, title: "\uADF8\uB9BC \uC790\uC138\uD788 \uBCF4\uAE30", children: [(0, n.jsx)("p", { children: s.detailLabel }), (0, n.jsx)("figure", { className: "observation-closeup", style: { aspectRatio: String(1672 * d2 / (941 * m2)) }, children: (0, n.jsx)("img", { src: `${i3.production ? "../" : "/"}assets/scenes/${s.file}`, alt: s.alt, style: { width: `${100 / d2}%`, height: `${100 / m2}%`, left: `${-100 * p / d2}%`, top: `${-100 * u2 / m2}%` } }) })] });
    }
    if (e3 === "synopsis") {
      let o5 = i2["happy-prince-v1"];
      return (0, n.jsx)(K, { ...t, kind: e3, title: o5.title + " \xB7 \uC904\uAC70\uB9AC", children: (0, n.jsxs)("article", { children: [(0, n.jsx)("p", { children: "\uC904\uAC70\uB9AC\uB294 \uCCB4\uD5D8\uC744 \uB9C8\uCE5C \uB4A4 \uC77D\uC5B4\uB3C4 \uC88B\uC544\uC694." }), (0, n.jsx)("p", { className: "synopsis-scope", children: o5.scope }), o5.parts.map((s, p) => (0, n.jsxs)("section", { children: [(0, n.jsx)("h3", { children: s.title }), (0, n.jsx)("p", { children: s.text })] }, p)), (0, n.jsxs)("footer", { children: [(0, n.jsx)("p", { children: "\uC6D0\uC791 \uC694\uC57D" }), (0, n.jsx)(Ze, {})] })] }) });
    }
    return e3;
  }
  function _e({ store: e3, disabled: t }) {
    return (0, n.jsxs)("header", { className: "top", children: [(0, n.jsx)("span", { children: "\uD589\uBCF5\uD55C \uC655\uC790 \xB7 \uC655\uC790\uC758 \uC138 \uBC24" }), e3.production ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)("a", { href: "../index.html#solo", children: "\uB2E4\uC12F \uC791\uD488 \uCC45\uC7A5\uC73C\uB85C" }), (0, n.jsx)("a", { href: "../index.html#records", children: "\uC804\uCCB4 \uAE30\uB85D" })] }) : (0, n.jsx)("small", { children: "\uB0B4\uBD80 \uAC80\uD1A0\uC6A9 \xB7 \uBCF8\uD3B8 \uBBF8\uC801\uC6A9" }), (0, n.jsxs)("div", { className: "reference-tools", children: [(0, n.jsx)("button", { id: "synopsis", type: "button", disabled: e3.getSnapshot().kind !== "ready", "aria-haspopup": "dialog", onClick: () => e3.open("synopsis"), children: "\uC904\uAC70\uB9AC \uC77D\uAE30" }), (0, n.jsx)("button", { id: "records", type: "button", disabled: t, onClick: () => e3.open("records"), children: "\uB0B4 \uCCB4\uD5D8" })] })] });
  }
  function st({ store: e3 }) {
    let t = (0, S.useSyncExternalStore)(e3.subscribe, e3.getSnapshot), i3 = (0, S.useRef)(null), r = t.kind === "ready" ? t.focus : 0;
    if ((0, S.useLayoutEffect)(() => {
      if (t.kind !== "ready" || t.modals.length) return;
      let u2 = C(t.bundle), d2 = t.cleared ? "[data-action=new]" : u2.ui.entryReading && !u2.ui.entryReading.entered ? "h1" : u2.record.state.phase === "reading" ? ".scene-heading" : ".speech";
      i3.current?.querySelector(d2)?.focus({ preventScroll: true });
      let h2 = i3.current?.closest(".prince-page");
      h2 ? h2.scrollTo(0, 0) : window.scrollTo(0, 0);
    }, [r, e3]), t.kind === "loading") return (0, n.jsxs)("div", { className: e3.production ? "prince-page" : void 0, children: [(0, n.jsx)(_e, { store: e3, disabled: true }), (0, n.jsx)("main", { id: "stage", children: (0, n.jsx)("h1", { children: "\uC774\uC57C\uAE30\uB97C \uC900\uBE44\uD558\uACE0 \uC788\uC5B4\uC694" }) })] });
    if (t.kind === "error") return (0, n.jsxs)("div", { className: e3.production ? "prince-page" : void 0, children: [(0, n.jsx)(_e, { store: e3, disabled: true }), (0, n.jsx)("main", { id: "stage", children: (0, n.jsx)("p", { id: "save-status", role: "status", children: t.message }) })] });
    let a2 = C(t.bundle), o5 = a2.ui.entryReading && !a2.ui.entryReading.entered, s = a2.record.state.phase === "reading", p = !o5 && !s && !t.cleared && De(a2.record.state);
    return (0, n.jsxs)(n.Fragment, { children: [(0, n.jsxs)("div", { className: e3.production ? "prince-page" : void 0, children: [(0, n.jsx)(_e, { store: e3, disabled: !!t.pending }), t.modals.length ? null : (0, n.jsx)(tt, { state: t, store: e3 }), (0, n.jsx)("main", { ref: i3, id: "stage", "data-phase": t.cleared ? void 0 : o5 ? "entry_reading" : a2.record.state.phase, className: `${p ? "scene-stage " : ""}${!o5 && !s && !t.cleared && e3.model().art ? "observation-stage" : ""}`, children: t.cleared ? (0, n.jsxs)(n.Fragment, { children: [(0, n.jsx)("h1", { children: "\uC774 \uAE30\uAE30\uC5D0 \uB0A8\uC740 \uC138 \uBC24 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694." }), (0, n.jsx)(w, { state: t, store: e3, action: "new", onClick: e3.startNew, children: "\uCC98\uC74C\uBD80\uD130 \uC0C8 \uCCB4\uD5D8" })] }) : o5 ? (0, n.jsx)($t, { state: t, store: e3 }) : s ? (0, n.jsx)(Mt, { state: t, store: e3 }) : (0, n.jsx)(Tt, { state: t, store: e3 }) })] }), t.modals.map((u2) => (0, n.jsx)(Dt, { kind: u2, state: t, store: e3 }, u2))] });
  }
  var ve = "iyagi-internal-prince-preview-v1";
  function ce(e3, { entryReading: t = false } = {}) {
    return { record: e3, ui: { firstRequestPresentation: e3.edition === "prince-three-nights-prototype-v4" ? 3 : 2, firstLook: "swallow", beat: 0, page: 0, reflection: "", evidence: null, completed: false, ...t && !e3.parentId ? { entryReading: $e() } : {} } };
  }
  function ct(e3 = crypto.randomUUID(), t) {
    return { version: 1, revision: 0, activeId: e3, attempts: [ce(F(e3), t)] };
  }
  function ke(e3) {
    return e3.attempts.find((t) => t.record.id === e3.activeId);
  }
  function ut(e3, t = ke(e3)) {
    let i3 = /* @__PURE__ */ new Set();
    for (; t && !i3.has(t.record.id); ) {
      if (t.ui.entryReading) return t.ui.entryReading;
      i3.add(t.record.id), t = e3.attempts.find((r) => r.record.id === t.record.parentId);
    }
    return null;
  }
  function lt(e3) {
    try {
      if (!e3 || e3.version !== 1 || !Number.isSafeInteger(e3.revision) || e3.revision < 0 || !Array.isArray(e3.attempts) || !e3.attempts.length) return null;
      let t = /* @__PURE__ */ new Set();
      for (let { record: i3, ui: r } of e3.attempts) {
        if (!ee(i3) || t.has(i3.id) || !r || !(r.entryReading === void 0 || Te(r.entryReading) && (r.entryReading.entered || i3.state.phase === "n1_context" && i3.state.history.length === 0)) || !(r.firstRequestPresentation === void 0 || r.firstRequestPresentation === 2 || r.firstRequestPresentation === 3) || !(r.firstLook === void 0 || ["swallow", "window", "ruby"].includes(r.firstLook)) || !Number.isInteger(r.beat) || r.beat < 0 || r.beat > 30 || !Number.isInteger(r.page) || r.page < 0 || r.page >= 13 || typeof r.reflection != "string" || r.reflection.length > 2e3 || !(r.evidence === null || Number.isInteger(r.evidence) && r.evidence >= 0 && r.evidence < 13) || !(r.evidenceMark == null || Q(r.evidenceMark) && r.evidenceMark.page === r.evidence) || !(r.thoughtChange === void 0 || ["same", "clearer", "changed", ""].includes(r.thoughtChange)) || typeof r.completed != "boolean" || r.completed && i3.state.phase !== "reading") return null;
        t.add(i3.id);
      }
      return t.has(e3.activeId) ? structuredClone(e3) : null;
    } catch {
      return null;
    }
  }
  function dt(e3, t) {
    let i3 = structuredClone(e3), r = ke(i3);
    if (r.ui.entryReading && !r.ui.entryReading.entered) return e3;
    let a2 = Z(r.record, t);
    return a2 === r.record ? e3 : (r.record = a2, t.type !== "write" && (r.ui.beat = 0), t.type === "read_original" && (r.ui.page = He(r.record)), i3);
  }
  function pt(e3, t = crypto.randomUUID()) {
    let i3 = se(ke(e3).record, t);
    return !i3 || e3.attempts.some((r) => r.record.id === t) ? null : { ...structuredClone(e3), activeId: t, attempts: [...structuredClone(e3.attempts), ce(i3)] };
  }
  function gt(e3, t = ve, i3) {
    let r = e3.getItem(t), a2 = r === null ? ct(void 0, i3) : lt(JSON.parse(r));
    if (!a2) throw Error("\uC800\uC7A5\uB41C \uCCB4\uD5D8\uC744 \uC77D\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC6D0\uBCF8 \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB450\uC5C8\uC2B5\uB2C8\uB2E4.");
    function o5(p) {
      let u2 = lt(p);
      if (!u2) return { ok: false, reason: "invalid" };
      u2.revision = a2.revision + 1;
      try {
        if (e3.getItem(t) !== r) return { ok: false, reason: "conflict" };
        let d2 = JSON.stringify(u2);
        return e3.setItem(t, d2), e3.getItem(t) !== d2 ? { ok: false, reason: "storage" } : (r = d2, a2 = u2, { ok: true });
      } catch {
        return { ok: false, reason: "storage" };
      }
    }
    function s() {
      try {
        return e3.getItem(t) !== r ? { ok: false, reason: "conflict" } : (e3.removeItem(t), e3.getItem(t) !== null ? { ok: false, reason: "storage" } : (r = null, a2 = ct(void 0, i3), { ok: true }));
      } catch {
        return { ok: false, reason: "storage" };
      }
    }
    return { snapshot: () => structuredClone(a2), save: o5, clear: s };
  }
  function ft(e3) {
    let t = F(e3.id, e3.parentId, e3.edition), i3 = null;
    for (let r of e3.events) if (t = Z(t, r), !i3 && t.state.phase === "n2_context" && (i3 = structuredClone(t.state)), t.state.history.some((a2) => a2.night === 2)) return { start: i3, result: t.state, turn: t.state.history.find((a2) => a2.night === 2) };
    return null;
  }
  function ht(e3, t) {
    if (!ee(e3) || !ee(t) || t.parentId !== e3.id || t.edition !== e3.edition) return null;
    let i3 = ft(e3), r = ft(t);
    return !i3?.start || !r?.start || JSON.stringify(i3.start) !== JSON.stringify(r.start) ? null : { start: i3.start, before: i3, after: r, sameAction: i3.turn.action === r.turn.action && i3.turn.target === r.turn.target };
  }
  var Ot = (e3) => e3 === "conflict" ? "conflict" : e3 === "invalid" ? "invalid" : "storage";
  function yt({ production: e3 = false, storageKey: t = ve, scene: i3 = "./scene.webp", storage: r = () => localStorage, load: a2, fresh: o5 = false, records: s = false, clearFresh: p = () => {
  } } = {}) {
    let u2 = { kind: "loading" }, d2 = null, m2 = false, h2 = false, I2 = null, A = /* @__PURE__ */ new Set(), j2 = new AbortController(), te = () => u2;
    function H(l4) {
      u2 = l4, A.forEach((c) => c());
    }
    let v = () => u2.kind === "ready" ? u2 : null;
    function P(l4) {
      let c = v();
      c && H({ ...c, ...l4 });
    }
    function L(l4, c = false) {
      let g2 = v();
      if (!g2 || !d2) return false;
      let f = d(d2.save(l4));
      return f.ok !== true ? (P({ pending: { bundle: l4, reason: Ot(f.reason) } }), false) : (P({ bundle: B(d2.snapshot()), pending: null, cleared: false, notice: "", focus: g2.focus + (c ? 1 : 0) }), true);
    }
    function y2(l4, c = true) {
      let g2 = v();
      if (!g2) return false;
      let f = structuredClone(g2.pending?.bundle ?? g2.bundle), x = C(f).ui, R = l4.page !== void 0 && l4.page !== x.page || l4.entryReading && l4.entryReading.page !== x.entryReading?.page;
      Object.assign(x, l4);
      let k2 = L(f, c);
      return k2 && R && b("page"), k2;
    }
    function J(l4, c, g2) {
      let f = v();
      if (!f || f.pending && l4 !== "write") return;
      let x = f.pending?.bundle ?? f.bundle, R = C(x).record, k2 = dt(x, { type: l4, revision: g2 ?? R.state.revision, ...c !== void 0 ? { value: c } : {} });
      if (k2 === x) return;
      let N = B(k2);
      if (f.pending) {
        P({ pending: { ...f.pending, bundle: N } });
        return;
      }
      L(N, l4 !== "write") && ["request", "ask_stay", "finish_request", "confirm", "withdraw", "say_goodbye", "ask_about_egypt", "ask_city_report", "ask_leave_for_egypt"].includes(l4) && b("confirm");
    }
    function bt(l4) {
      let c = v();
      if (!c) return;
      let g2 = c.modals.indexOf(l4);
      g2 >= 0 && P({ modals: c.modals.slice(0, g2), deleteError: "" });
    }
    function _t(l4) {
      let c = v();
      if (!c) return null;
      let g2 = ut(c.pending?.bundle ?? c.bundle, l4 ?? C(c.pending?.bundle ?? c.bundle));
      if (g2 === null) return null;
      let f = d(g2);
      return { version: l3(f.version), page: Number(f.page), note: l3(f.note), entered: f.entered === true };
    }
    function Ne(l4) {
      return l4.record.state.history.map((c) => {
        let g2 = c.target ? { seamstress: "\uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", writer: "\uCCAD\uB144", matchgirl: "\uC131\uB0E5\uD314\uC774 \uC544\uC774" }[c.target] : "";
        return `${c.night}\uBC88\uC9F8 \uBC24 \xB7 ${c.action === "F" ? "\uC624\uB298 \uBD80\uD0C1\uC744 \uB9C8\uCCE4\uB2E4" : c.action === "K" ? `${g2}\uC5D0\uAC8C \uC804\uD558\uB294 \uBD80\uD0C1\uC744 \uAC70\uB450\uC5C8\uB2E4` : `${g2}\uC5D0\uAC8C \uBCF4\uC11D\uC744 \uC804\uD588\uB2E4`}${c.authored?.trim() ? ` \u2014 \uB0B4\uAC00 \uC4F4 \uB9D0: ${c.authored} \xB7 \uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B: ${z(c)}` : ""}`;
      });
    }
    function vt(l4) {
      let c = v();
      if (!c) return;
      let g2 = c.pending?.bundle ?? c.bundle, x = ["\uD589\uBCF5\uD55C \uC655\uC790 \xB7 \uC138 \uBC24 \u2014 \uC774 \uAE30\uAE30\uC758 \uAC1C\uC778 \uAE30\uB85D", "\uC791\uD488\uC5D0\uC11C \uCD9C\uBC1C\uD55C \uAC00\uC0C1 \uCCB4\uD5D8\uC785\uB2C8\uB2E4. \uB0B4\uAC00 \uC4F4 \uB9D0\uACFC \uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B\uC744 \uAD6C\uBD84\uD574 \uC77D\uC5B4\uC694.", ...(l4 ? g2.attempts.filter((N) => N.record.id === l4) : g2.attempts).map((N, Y) => {
        let $2 = [`${Y + 1}\uBC88\uC9F8 \uCCB4\uD5D8`, Ne(N).join(`
`)], M = N.ui;
        M.entryReading && $2.push(`\uCCB4\uD5D8 \uC804 \uC6D0\uC791 \uB300\uBAA9: ${T.source} \xB7 \uD55C\uAD6D\uC5B4 \uC62E\uAE40`, `\uCCB4\uD5D8 \uC804 \uC0DD\uAC01: ${M.entryReading.note || "\uAE00\uB85C \uB0A8\uAE30\uC9C0 \uC54A\uC74C"}`), N.record.state.draft && $2.push("\uC4F0\uB358 \uB9D0: " + N.record.state.draft);
        let W = M.evidence !== null ? c.data.reading.pages[M.evidence] : null;
        W && $2.push(`\uADFC\uAC70\uB85C \uACE0\uB978 \uB300\uBAA9: ${W.title} (${W.kind.replace(/제작진\s*/g, "")})`, W.text);
        let ne = Q(M.evidenceMark);
        ne && $2.push(`${ne.label}\uC5D0\uC11C \uC9DA\uC740 \uB9D0: \u201C${ne.text}\u201D`);
        let Ce = Object.entries(I).find(([kt]) => kt === M.thoughtChange)?.[1];
        return Ce && $2.push("\uC77D\uACE0 \uB09C \uB0B4 \uC0DD\uAC01: " + Ce), $2.push("\uB0B4\uAC00 \uB0A8\uAE34 \uC0DD\uAC01: " + (M.reflection || "\uC544\uC9C1 \uB0A8\uAE30\uC9C0 \uC54A\uC558\uC5B4\uC694.")), $2.join(`

`);
      })].join(`

\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

`), R = URL.createObjectURL(new Blob(["\uFEFF", x], { type: "text/plain;charset=utf-8" })), k2 = document.createElement("a");
      k2.href = R, k2.download = "\uD589\uBCF5\uD55C-\uC655\uC790-\uB0B4-\uAE00.txt", document.body.append(k2), k2.click(), k2.remove(), setTimeout(() => URL.revokeObjectURL(R), 1e3);
    }
    async function Re() {
      return I2 || (I2 = (async () => {
        try {
          if (!a2) throw Error("\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
          let [l4, c] = await a2(j2.signal), g2 = ze(l4, c);
          if (g2.reading.pages.length !== 13) throw Error("\uC6D0\uC791 \uB300\uBAA9 \uC790\uB8CC\uB97C \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
          if (h2) return;
          let f = r().getItem(t) === null;
          d2 = gt(r(), t, { entryReading: e3 }), H({ kind: "ready", data: g2, bundle: B(d2.snapshot()), pending: null, cleared: false, notice: "", modals: [], deleteError: "", focus: 1 }), o5 && e3 && !f ? (Pe(), v()?.pending || p()) : f && s ? P({ cleared: true }) : f && L(B(d2.snapshot())) && o5 && p(), s && !v()?.pending && P({ modals: ["records"] });
        } catch (l4) {
          h2 || H({ kind: "error", message: l4 instanceof Error ? l4.message : "\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4." });
        }
      })(), I2);
    }
    function Pe() {
      let l4 = v();
      if (!l4 || !d2 || l4.pending) return;
      let c = B(d2.snapshot());
      if (l4.cleared) L(c, true) && P({ modals: [] });
      else {
        let g2 = F(), f = d(g2), x = ce(g2, { entryReading: e3 });
        c.activeId = l3(f.id);
        let R = B({ ...c, attempts: [...c.attempts, x] });
        L(R, true) && P({ modals: [] });
      }
    }
    let qe = (l4) => {
      v()?.pending && (l4.preventDefault(), l4.returnValue = "");
    };
    return { getSnapshot: te, subscribe(l4) {
      return A.add(l4), () => {
        A.delete(l4);
      };
    }, production: e3, scene: i3, storageKey: t, start() {
      return m2 || (m2 = true, window.addEventListener("beforeunload", qe)), Re();
    }, dispose() {
      h2 = true, j2.abort(), typeof window < "u" && window.removeEventListener("beforeunload", qe), A.clear();
    }, initialize: Re, changeUi: y2, command: J, initial: _t, trace: Ne, download: vt, startNew: Pe, open(l4) {
      let c = v();
      !c || c.modals.includes(l4) || c.pending && !["delete", "synopsis"].includes(l4) || P({ modals: [...c.modals, l4], deleteError: "" });
    }, close: bt, changeEntry(l4) {
      let c = v();
      if (!c) return;
      let g2 = C(c.pending?.bundle ?? c.bundle).ui.entryReading;
      g2 && y2({ entryReading: { ...g2, ...l4 } }, l4.page !== void 0 || l4.entered === true);
    }, retrySave() {
      let l4 = v();
      return l4?.pending && l4.pending.reason !== "conflict" ? L(l4.pending.bundle, true) : false;
    }, retryNight() {
      let l4 = v();
      if (!l4 || l4.pending) return;
      let c = pt(l4.bundle);
      c && L(B(c), true);
    }, selectRecord(l4) {
      let c = v();
      if (!c || c.pending) return;
      let g2 = structuredClone(c.bundle);
      g2.activeId = l4, L(g2, true) && P({ modals: [] });
    }, deleteRecords() {
      let l4 = v();
      if (!l4 || !d2) return;
      let c = d(d2.clear());
      if (c.ok !== true) {
        P({ deleteError: c.reason === "conflict" ? "\uB2E4\uB978 \uD0ED\uC5D0\uC11C \uAE30\uB85D\uC774 \uBC14\uB00C\uC5C8\uC5B4\uC694. \uCDE8\uC18C\uB97C \uB20C\uB7EC \uB3CC\uC544\uAC04 \uB4A4, \uAE00\uC744 \uB0B4\uB824\uBC1B\uACE0 \uC0C8\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694." : "\uC9C0\uC6B0\uC9C0 \uBABB\uD588\uC5B4\uC694. \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uC788\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694." });
        return;
      }
      P({ bundle: B(d2.snapshot()), pending: null, cleared: true, notice: "\uC138 \uBC24 \uAE30\uB85D\uC744 \uC774 \uAE30\uAE30\uC5D0\uC11C \uC9C0\uC6E0\uC5B4\uC694.", modals: [], focus: l4.focus + 1 });
    }, hasOldPrince() {
      try {
        let l4 = d(JSON.parse(r().getItem("iyagi-experience-records-v1") ?? "{}"));
        return Array.isArray(l4.records) && l4.records.some((c) => {
          let g2 = d(c);
          return g2.work === "happy-prince-v1" && g2.role === "prince-statue";
        });
      } catch {
        return false;
      }
    }, model() {
      let l4 = v();
      if (!l4) throw Error("\uCCB4\uD5D8\uC744 \uC900\uBE44\uD558\uB294 \uC911\uC785\uB2C8\uB2E4.");
      let c = C(l4.bundle), g2 = c.record.state, f = y(Oe(g2, V(l4.data.manuscript, g2), c.ui.firstRequestPresentation), G), x = Math.min(c.ui.beat, f.length - 1), R = f[x];
      if (!R) throw Error("\uC774 \uC7A5\uBA74\uC758 \uAE00\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
      let k2 = Me(g2, x, R, c.ui.firstRequestPresentation, c.ui.firstLook), N = k2 ? G(k2) : null, Y = g2.phase === "closure_response" && ["say_goodbye", "ask_about_egypt"].includes(g2.closureAction ?? "") && x === f.length - 1;
      return { entry: c, s: g2, beats: f, index: x, beat: R, view: N, departed: Y, art: Ge(Be(g2, x, Y && N ? { ...N, scene: "away" } : N)), actions: y(ye(c.record), Xe).filter(($2) => $2 !== "write") };
    }, readingModel() {
      let l4 = v();
      if (!l4) throw Error("\uCCB4\uD5D8\uC744 \uC900\uBE44\uD558\uB294 \uC911\uC785\uB2C8\uB2E4.");
      let c = C(l4.bundle), g2 = l4.data.reading.pages[c.ui.page];
      if (!g2) throw Error("\uC6D0\uC791 \uB300\uBAA9\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC5B4\uC694.");
      let f = l4.bundle.attempts.find((k2) => k2.record.id === c.record.parentId), x = f ? ht(f.record, c.record) : null, R = null;
      if (x) {
        let k2 = d(x), N = (Y) => {
          let $2 = d(Y), M = be($2.result), W = M.history.find((ne) => ne.night === 2);
          if (!W) throw Error("\uB450 \uBC88\uC9F8 \uBC24\uC758 \uC120\uD0DD\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
          return { result: M, turn: W };
        };
        R = { start: be(k2.start), before: N(k2.before), after: N(k2.after), sameAction: k2.sameAction === true };
      }
      return { entry: c, page: g2, parent: f, comparison: R, question: l3(Je(g2, c.record)), own: l3(We(g2, c.record, l4.data.manuscript)) };
    } };
  }
  var xe = o(RS(), 1);
  function Bt() {
    let e3 = document.body.dataset.production === "true";
    return { production: e3, ...document.body.dataset.storageKey ? { storageKey: document.body.dataset.storageKey } : {}, scene: document.body.dataset.scene ?? "./scene.webp", fresh: e3 && new URLSearchParams(location.search).has("new"), records: location.hash === "#records", clearFresh: () => history.replaceState(null, "", location.pathname + location.hash), load: async (t) => {
      let i3 = document.querySelector("#prince-content"), r = i3 ? JSON.parse(i3.textContent ?? "null") : await Promise.all(["./dialogue-draft.json", "./reading-pages.json"].map(async (o5) => {
        let s = await fetch(o5, { signal: t });
        if (!s.ok) throw Error("\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
        return s.json();
      })), a2 = y(r, (o5) => o5);
      if (a2.length !== 2) throw Error("\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
      return [a2[0], a2[1]];
    } };
  }
  function Ln(e3, t) {
    if (!(e3 instanceof HTMLElement)) throw Error("\uCCB4\uD5D8\uC744 \uD45C\uC2DC\uD560 \uC704\uCE58\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    let i3 = yt(t ?? Bt()), r = (0, wt.createRoot)(e3);
    return r.render((0, xe.jsx)(mt.StrictMode, { children: (0, xe.jsx)(st, { store: i3 }) })), { store: i3, start: i3.start, dispose() {
      i3.dispose(), r.unmount();
    } };
  }

  // web/experiments/prince-reading-settings.js
  async function mountPrinceReadingSettings() {
    if (document.body.dataset.production !== "true") return;
    document.body.dataset.bgmContext = "solo";
    document.body.dataset.bgmWork = "happy-prince-v1";
    const assetBase = new URL("../", location.href);
    const { mountReadingSettings } = await import("../react/reading-settings.js");
    return mountReadingSettings({ variant: "prince", assetBase });
  }

  // web/experiments/prince-preview.js
  var application = Ln(document.querySelector("#prince-root"));
  application.start();
  mountPrinceReadingSettings();
})();
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

scheduler/cjs/scheduler.production.js:
  (**
   * @license React
   * scheduler.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.js:
  (**
   * @license React
   * react-dom.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom-client.production.js:
  (**
   * @license React
   * react-dom-client.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
