"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a2, b) => (typeof require !== "undefined" ? require : a2)[b]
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

  // dist/react/shared-6BQSIVVD.js
  var g = Object.create;
  var f = Object.defineProperty;
  var h = Object.getOwnPropertyDescriptor;
  var i = Object.getOwnPropertyNames;
  var j = Object.getPrototypeOf;
  var k = Object.prototype.hasOwnProperty;
  var m = (b, a2) => () => {
    try {
      return a2 || b((a2 = { exports: {} }).exports, a2), a2.exports;
    } catch (c2) {
      throw a2 = 0, c2;
    }
  };
  var l = (b, a2, c2, e) => {
    if (a2 && typeof a2 == "object" || typeof a2 == "function") for (let d of i(a2)) !k.call(b, d) && d !== c2 && f(b, d, { get: () => a2[d], enumerable: !(e = h(a2, d)) || e.enumerable });
    return b;
  };
  var n = (b, a2, c2) => (c2 = b != null ? g(j(b)) : {}, l(a2 || !b || !b.__esModule ? f(c2, "default", { value: b, enumerable: true }) : c2, b));

  // dist/react/shared-6B7W2YSO.js
  var J0 = m((N) => {
    "use strict";
    var Rf = /* @__PURE__ */ Symbol.for("react.transitional.element"), ed = /* @__PURE__ */ Symbol.for("react.portal"), fd = /* @__PURE__ */ Symbol.for("react.fragment"), cd = /* @__PURE__ */ Symbol.for("react.strict_mode"), id = /* @__PURE__ */ Symbol.for("react.profiler"), vd = /* @__PURE__ */ Symbol.for("react.consumer"), yd = /* @__PURE__ */ Symbol.for("react.context"), od = /* @__PURE__ */ Symbol.for("react.forward_ref"), md = /* @__PURE__ */ Symbol.for("react.suspense"), dd = /* @__PURE__ */ Symbol.for("react.memo"), Q0 = /* @__PURE__ */ Symbol.for("react.lazy"), hd = /* @__PURE__ */ Symbol.for("react.activity"), gd = /* @__PURE__ */ Symbol.for("react.view_transition"), q0 = Symbol.iterator;
    function Sd(l2) {
      return l2 === null || typeof l2 != "object" ? null : (l2 = q0 && l2[q0] || l2["@@iterator"], typeof l2 == "function" ? l2 : null);
    }
    var j0 = { isMounted: function() {
      return false;
    }, enqueueForceUpdate: function() {
    }, enqueueReplaceState: function() {
    }, enqueueSetState: function() {
    } }, V0 = Object.assign, Z0 = {};
    function xu(l2, t, u2) {
      this.props = l2, this.context = t, this.refs = Z0, this.updater = u2 || j0;
    }
    xu.prototype.isReactComponent = {};
    xu.prototype.setState = function(l2, t) {
      if (typeof l2 != "object" && typeof l2 != "function" && l2 != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
      this.updater.enqueueSetState(this, l2, t, "setState");
    };
    xu.prototype.forceUpdate = function(l2) {
      this.updater.enqueueForceUpdate(this, l2, "forceUpdate");
    };
    function x0() {
    }
    x0.prototype = xu.prototype;
    function Yf(l2, t, u2) {
      this.props = l2, this.context = t, this.refs = Z0, this.updater = u2 || j0;
    }
    var qf = Yf.prototype = new x0();
    qf.constructor = Yf;
    V0(qf, xu.prototype);
    qf.isPureReactComponent = true;
    var B0 = Array.isArray;
    function Hf() {
    }
    var p = { H: null, A: null, T: null, S: null }, L0 = Object.prototype.hasOwnProperty;
    function Bf(l2, t, u2) {
      var a2 = u2.ref;
      return { $$typeof: Rf, type: l2, key: t, ref: a2 !== void 0 ? a2 : null, props: u2 };
    }
    function Td(l2, t) {
      return Bf(l2.type, t, l2.props);
    }
    function Gf(l2) {
      return typeof l2 == "object" && l2 !== null && l2.$$typeof === Rf;
    }
    function Ed(l2) {
      var t = { "=": "=0", ":": "=2" };
      return "$" + l2.replace(/[=:]/g, function(u2) {
        return t[u2];
      });
    }
    var G0 = /\/+/g;
    function Cf(l2, t) {
      return typeof l2 == "object" && l2 !== null && l2.key != null ? Ed("" + l2.key) : t.toString(36);
    }
    function sd(l2) {
      switch (l2.status) {
        case "fulfilled":
          return l2.value;
        case "rejected":
          throw l2.reason;
        default:
          switch (typeof l2.status == "string" ? l2.then(Hf, Hf) : (l2.status = "pending", l2.then(function(t) {
            l2.status === "pending" && (l2.status = "fulfilled", l2.value = t);
          }, function(t) {
            l2.status === "pending" && (l2.status = "rejected", l2.reason = t);
          })), l2.status) {
            case "fulfilled":
              return l2.value;
            case "rejected":
              throw l2.reason;
          }
      }
      throw l2;
    }
    function Zu(l2, t, u2, a2, n3) {
      var e = typeof l2;
      (e === "undefined" || e === "boolean") && (l2 = null);
      var f3 = false;
      if (l2 === null) f3 = true;
      else switch (e) {
        case "bigint":
        case "string":
        case "number":
          f3 = true;
          break;
        case "object":
          switch (l2.$$typeof) {
            case Rf:
            case ed:
              f3 = true;
              break;
            case Q0:
              return f3 = l2._init, Zu(f3(l2._payload), t, u2, a2, n3);
          }
      }
      if (f3) return n3 = n3(l2), f3 = a2 === "" ? "." + Cf(l2, 0) : a2, B0(n3) ? (u2 = "", f3 != null && (u2 = f3.replace(G0, "$&/") + "/"), Zu(n3, t, u2, "", function(y) {
        return y;
      })) : n3 != null && (Gf(n3) && (n3 = Td(n3, u2 + (n3.key == null || l2 && l2.key === n3.key ? "" : ("" + n3.key).replace(G0, "$&/") + "/") + f3)), t.push(n3)), 1;
      f3 = 0;
      var c2 = a2 === "" ? "." : a2 + ":";
      if (B0(l2)) for (var i3 = 0; i3 < l2.length; i3++) a2 = l2[i3], e = c2 + Cf(a2, i3), f3 += Zu(a2, t, u2, e, n3);
      else if (i3 = Sd(l2), typeof i3 == "function") for (l2 = i3.call(l2), i3 = 0; !(a2 = l2.next()).done; ) a2 = a2.value, e = c2 + Cf(a2, i3++), f3 += Zu(a2, t, u2, e, n3);
      else if (e === "object") {
        if (typeof l2.then == "function") return Zu(sd(l2), t, u2, a2, n3);
        throw t = String(l2), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(l2).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
      }
      return f3;
    }
    function xn(l2, t, u2) {
      if (l2 == null) return l2;
      var a2 = [], n3 = 0;
      return Zu(l2, a2, "", "", function(e) {
        return t.call(u2, e, n3++);
      }), a2;
    }
    function zd(l2) {
      if (l2._status === -1) {
        var t = l2._result, u2 = t();
        u2.then(function(a2) {
          (l2._status === 0 || l2._status === -1) && (l2._status = 1, l2._result = a2, u2.status === void 0 && (u2.status = "fulfilled", u2.value = a2));
        }, function(a2) {
          (l2._status === 0 || l2._status === -1) && (l2._status = 2, l2._result = a2, u2.status === void 0 && (u2.status = "rejected", u2.reason = a2));
        }), l2._status === -1 && (l2._status = 0, l2._result = u2);
      }
      if (l2._status === 1) return l2._result.default;
      throw l2._result;
    }
    var X0 = typeof reportError == "function" ? reportError : function(l2) {
      if (typeof window == "object" && typeof window.ErrorEvent == "function") {
        var t = new window.ErrorEvent("error", { bubbles: true, cancelable: true, message: typeof l2 == "object" && l2 !== null && typeof l2.message == "string" ? String(l2.message) : String(l2), error: l2 });
        if (!window.dispatchEvent(t)) return;
      } else if (typeof process == "object" && typeof process.emit == "function") {
        process.emit("uncaughtException", l2);
        return;
      }
      console.error(l2);
    };
    function p0(l2) {
      var t = p.T, u2 = {};
      u2.types = t !== null ? t.types : null, p.T = u2;
      try {
        var a2 = l2(), n3 = p.S;
        n3 !== null && n3(u2, a2), typeof a2 == "object" && a2 !== null && typeof a2.then == "function" && a2.then(Hf, X0);
      } catch (e) {
        X0(e);
      } finally {
        t !== null && u2.types !== null && (t.types = u2.types), p.T = t;
      }
    }
    function K0(l2) {
      var t = p.T;
      if (t !== null) {
        var u2 = t.types;
        u2 === null ? t.types = [l2] : u2.indexOf(l2) === -1 && u2.push(l2);
      } else p0(K0.bind(null, l2));
    }
    var bd = { map: xn, forEach: function(l2, t, u2) {
      xn(l2, function() {
        t.apply(this, arguments);
      }, u2);
    }, count: function(l2) {
      var t = 0;
      return xn(l2, function() {
        t++;
      }), t;
    }, toArray: function(l2) {
      return xn(l2, function(t) {
        return t;
      }) || [];
    }, only: function(l2) {
      if (!Gf(l2)) throw Error("React.Children.only expected to receive a single React element child.");
      return l2;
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
    N.__COMPILER_RUNTIME = { __proto__: null, c: function(l2) {
      return p.H.useMemoCache(l2);
    } };
    N.addTransitionType = K0;
    N.cache = function(l2) {
      return function() {
        return l2.apply(null, arguments);
      };
    };
    N.cacheSignal = function() {
      return null;
    };
    N.cloneElement = function(l2, t, u2) {
      if (l2 == null) throw Error("The argument must be a React element, but you passed " + l2 + ".");
      var a2 = V0({}, l2.props), n3 = l2.key;
      if (t != null) for (e in t.key !== void 0 && (n3 = "" + t.key), t) !L0.call(t, e) || e === "key" || e === "__self" || e === "__source" || e === "ref" && t.ref === void 0 || (a2[e] = t[e]);
      var e = arguments.length - 2;
      if (e === 1) a2.children = u2;
      else if (1 < e) {
        for (var f3 = Array(e), c2 = 0; c2 < e; c2++) f3[c2] = arguments[c2 + 2];
        a2.children = f3;
      }
      return Bf(l2.type, n3, a2);
    };
    N.createContext = function(l2) {
      return l2 = { $$typeof: yd, _currentValue: l2, _currentValue2: l2, _threadCount: 0, Provider: null, Consumer: null }, l2.Provider = l2, l2.Consumer = { $$typeof: vd, _context: l2 }, l2;
    };
    N.createElement = function(l2, t, u2) {
      var a2, n3 = {}, e = null;
      if (t != null) for (a2 in t.key !== void 0 && (e = "" + t.key), t) L0.call(t, a2) && a2 !== "key" && a2 !== "__self" && a2 !== "__source" && (n3[a2] = t[a2]);
      var f3 = arguments.length - 2;
      if (f3 === 1) n3.children = u2;
      else if (1 < f3) {
        for (var c2 = Array(f3), i3 = 0; i3 < f3; i3++) c2[i3] = arguments[i3 + 2];
        n3.children = c2;
      }
      if (l2 && l2.defaultProps) for (a2 in f3 = l2.defaultProps, f3) n3[a2] === void 0 && (n3[a2] = f3[a2]);
      return Bf(l2, e, n3);
    };
    N.createRef = function() {
      return { current: null };
    };
    N.forwardRef = function(l2) {
      return { $$typeof: od, render: l2 };
    };
    N.isValidElement = Gf;
    N.lazy = function(l2) {
      return { $$typeof: Q0, _payload: { _status: -1, _result: l2 }, _init: zd };
    };
    N.memo = function(l2, t) {
      return { $$typeof: dd, type: l2, compare: t === void 0 ? null : t };
    };
    N.startTransition = p0;
    N.unstable_useCacheRefresh = function() {
      return p.H.useCacheRefresh();
    };
    N.use = function(l2) {
      return p.H.use(l2);
    };
    N.useActionState = function(l2, t, u2) {
      return p.H.useActionState(l2, t, u2);
    };
    N.useCallback = function(l2, t) {
      return p.H.useCallback(l2, t);
    };
    N.useContext = function(l2) {
      return p.H.useContext(l2);
    };
    N.useDebugValue = function() {
    };
    N.useDeferredValue = function(l2, t) {
      return p.H.useDeferredValue(l2, t);
    };
    N.useEffect = function(l2, t) {
      return p.H.useEffect(l2, t);
    };
    N.useEffectEvent = function(l2) {
      return p.H.useEffectEvent(l2);
    };
    N.useId = function() {
      return p.H.useId();
    };
    N.useImperativeHandle = function(l2, t, u2) {
      return p.H.useImperativeHandle(l2, t, u2);
    };
    N.useInsertionEffect = function(l2, t) {
      return p.H.useInsertionEffect(l2, t);
    };
    N.useLayoutEffect = function(l2, t) {
      return p.H.useLayoutEffect(l2, t);
    };
    N.useMemo = function(l2, t) {
      return p.H.useMemo(l2, t);
    };
    N.useOptimistic = function(l2, t) {
      return p.H.useOptimistic(l2, t);
    };
    N.useReducer = function(l2, t, u2) {
      return p.H.useReducer(l2, t, u2);
    };
    N.useRef = function(l2) {
      return p.H.useRef(l2);
    };
    N.useState = function(l2) {
      return p.H.useState(l2);
    };
    N.useSyncExternalStore = function(l2, t, u2) {
      return p.H.useSyncExternalStore(l2, t, u2);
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
    function Zf(l2, t) {
      var u2 = l2.length;
      l2.push(t);
      l: for (; 0 < u2; ) {
        var a2 = u2 - 1 >>> 1, n3 = l2[a2];
        if (0 < Ln(n3, t)) l2[a2] = t, l2[u2] = n3, u2 = a2;
        else break l;
      }
    }
    function ct2(l2) {
      return l2.length === 0 ? null : l2[0];
    }
    function Kn(l2) {
      if (l2.length === 0) return null;
      var t = l2[0], u2 = l2.pop();
      if (u2 !== t) {
        l2[0] = u2;
        l: for (var a2 = 0, n3 = l2.length, e = n3 >>> 1; a2 < e; ) {
          var f3 = 2 * (a2 + 1) - 1, c2 = l2[f3], i3 = f3 + 1, y = l2[i3];
          if (0 > Ln(c2, u2)) i3 < n3 && 0 > Ln(y, c2) ? (l2[a2] = y, l2[i3] = u2, a2 = i3) : (l2[a2] = c2, l2[f3] = u2, a2 = f3);
          else if (i3 < n3 && 0 > Ln(y, u2)) l2[a2] = y, l2[i3] = u2, a2 = i3;
          else break l;
        }
      }
      return t;
    }
    function Ln(l2, t) {
      var u2 = l2.sortIndex - t.sortIndex;
      return u2 !== 0 ? u2 : l2.id - t.id;
    }
    W.unstable_now = void 0;
    typeof performance == "object" && typeof performance.now == "function" ? (W0 = performance, W.unstable_now = function() {
      return W0.now();
    }) : (Qf = Date, F0 = Qf.now(), W.unstable_now = function() {
      return Qf.now() - F0;
    });
    var W0, Qf, F0, Ot2 = [], jt2 = [], Od = 1, pl = null, El = 3, xf = false, ja = false, Va = false, Lf = false, k0 = typeof setTimeout == "function" ? setTimeout : null, P0 = typeof clearTimeout == "function" ? clearTimeout : null, $0 = typeof setImmediate < "u" ? setImmediate : null;
    function pn(l2) {
      for (var t = ct2(jt2); t !== null; ) {
        if (t.callback === null) Kn(jt2);
        else if (t.startTime <= l2) Kn(jt2), t.sortIndex = t.expirationTime, Zf(Ot2, t);
        else break;
        t = ct2(jt2);
      }
    }
    function pf(l2) {
      if (Va = false, pn(l2), !ja) if (ct2(Ot2) !== null) ja = true, pu || (pu = true, Lu());
      else {
        var t = ct2(jt2);
        t !== null && Kf(pf, t.startTime - l2);
      }
    }
    var pu = false, Za = -1, l1 = 5, t1 = -1;
    function u1() {
      return Lf ? true : !(W.unstable_now() - t1 < l1);
    }
    function jf() {
      if (Lf = false, pu) {
        var l2 = W.unstable_now();
        t1 = l2;
        var t = true;
        try {
          l: {
            ja = false, Va && (Va = false, P0(Za), Za = -1), xf = true;
            var u2 = El;
            try {
              t: {
                for (pn(l2), pl = ct2(Ot2); pl !== null && !(pl.expirationTime > l2 && u1()); ) {
                  var a2 = pl.callback;
                  if (typeof a2 == "function") {
                    pl.callback = null, El = pl.priorityLevel;
                    var n3 = a2(pl.expirationTime <= l2);
                    if (l2 = W.unstable_now(), typeof n3 == "function") {
                      pl.callback = n3, pn(l2), t = true;
                      break t;
                    }
                    pl === ct2(Ot2) && Kn(Ot2), pn(l2);
                  } else Kn(Ot2);
                  pl = ct2(Ot2);
                }
                if (pl !== null) t = true;
                else {
                  var e = ct2(jt2);
                  e !== null && Kf(pf, e.startTime - l2), t = false;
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
    function Kf(l2, t) {
      Za = k0(function() {
        l2(W.unstable_now());
      }, t);
    }
    W.unstable_IdlePriority = 5;
    W.unstable_ImmediatePriority = 1;
    W.unstable_LowPriority = 4;
    W.unstable_NormalPriority = 3;
    W.unstable_Profiling = null;
    W.unstable_UserBlockingPriority = 2;
    W.unstable_cancelCallback = function(l2) {
      l2.callback = null;
    };
    W.unstable_forceFrameRate = function(l2) {
      0 > l2 || 125 < l2 ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : l1 = 0 < l2 ? Math.floor(1e3 / l2) : 5;
    };
    W.unstable_getCurrentPriorityLevel = function() {
      return El;
    };
    W.unstable_next = function(l2) {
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
        return l2();
      } finally {
        El = u2;
      }
    };
    W.unstable_requestPaint = function() {
      Lf = true;
    };
    W.unstable_runWithPriority = function(l2, t) {
      switch (l2) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          l2 = 3;
      }
      var u2 = El;
      El = l2;
      try {
        return t();
      } finally {
        El = u2;
      }
    };
    W.unstable_scheduleCallback = function(l2, t, u2) {
      var a2 = W.unstable_now();
      switch (typeof u2 == "object" && u2 !== null ? (u2 = u2.delay, u2 = typeof u2 == "number" && 0 < u2 ? a2 + u2 : a2) : u2 = a2, l2) {
        case 1:
          var n3 = -1;
          break;
        case 2:
          n3 = 250;
          break;
        case 5:
          n3 = 1073741823;
          break;
        case 4:
          n3 = 1e4;
          break;
        default:
          n3 = 5e3;
      }
      return n3 = u2 + n3, l2 = { id: Od++, callback: t, priorityLevel: l2, startTime: u2, expirationTime: n3, sortIndex: -1 }, u2 > a2 ? (l2.sortIndex = u2, Zf(jt2, l2), ct2(Ot2) === null && l2 === ct2(jt2) && (Va ? (P0(Za), Za = -1) : Va = true, Kf(pf, u2 - a2))) : (l2.sortIndex = n3, Zf(Ot2, l2), ja || xf || (ja = true, pu || (pu = true, Lu()))), l2;
    };
    W.unstable_shouldYield = u1;
    W.unstable_wrapCallback = function(l2) {
      var t = El;
      return function() {
        var u2 = El;
        El = t;
        try {
          return l2.apply(this, arguments);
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
    function c1(l2) {
      var t = "https://react.dev/errors/" + l2;
      if (1 < arguments.length) {
        t += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var u2 = 2; u2 < arguments.length; u2++) t += "&args[]=" + encodeURIComponent(arguments[u2]);
      }
      return "Minified React error #" + l2 + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function Vt() {
    }
    var bl = { d: { f: Vt, r: function() {
      throw Error(c1(522));
    }, D: Vt, C: Vt, L: Vt, m: Vt, X: Vt, S: Vt, M: Vt }, p: 0, findDOMNode: null }, Ad = /* @__PURE__ */ Symbol.for("react.portal"), Nd = /* @__PURE__ */ Symbol.for("react.recoverable"), f1 = /* @__PURE__ */ Symbol.for("react.optimistic_key");
    function Dd(l2, t, u2) {
      var a2 = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
      return { $$typeof: Ad, key: a2 == null ? null : a2 === f1 ? f1 : "" + a2, children: l2, containerInfo: t, implementation: u2 };
    }
    var xa = _d.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function Jn(l2, t) {
      if (l2 === "font") return "";
      if (typeof t == "string") return t === "use-credentials" ? t : "";
    }
    sl.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = bl;
    sl.browser = function(l2) {
      return { $$typeof: Nd, _reason: l2 };
    };
    sl.createPortal = function(l2, t) {
      var u2 = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(c1(299));
      return Dd(l2, t, null, u2);
    };
    sl.flushSync = function(l2) {
      var t = xa.T, u2 = bl.p;
      try {
        if (xa.T = null, bl.p = 2, l2) return l2();
      } finally {
        xa.T = t, bl.p = u2, bl.d.f();
      }
    };
    sl.preconnect = function(l2, t) {
      typeof l2 == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, bl.d.C(l2, t));
    };
    sl.prefetchDNS = function(l2) {
      typeof l2 == "string" && bl.d.D(l2);
    };
    sl.preinit = function(l2, t) {
      if (typeof l2 == "string" && t && typeof t.as == "string") {
        var u2 = t.as, a2 = Jn(u2, t.crossOrigin), n3 = typeof t.integrity == "string" ? t.integrity : void 0, e = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
        u2 === "style" ? bl.d.S(l2, typeof t.precedence == "string" ? t.precedence : void 0, { crossOrigin: a2, integrity: n3, fetchPriority: e }) : u2 === "script" && bl.d.X(l2, { crossOrigin: a2, integrity: n3, fetchPriority: e, nonce: typeof t.nonce == "string" ? t.nonce : void 0 });
      }
    };
    sl.preinitModule = function(l2, t) {
      if (typeof l2 == "string") if (typeof t == "object" && t !== null) {
        if (t.as == null || t.as === "script") {
          var u2 = Jn(t.as, t.crossOrigin);
          bl.d.M(l2, { crossOrigin: u2, integrity: typeof t.integrity == "string" ? t.integrity : void 0, nonce: typeof t.nonce == "string" ? t.nonce : void 0, fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0 });
        }
      } else t == null && bl.d.M(l2);
    };
    sl.preload = function(l2, t) {
      if (typeof l2 == "string" && typeof t == "object" && t !== null && typeof t.as == "string") {
        var u2 = t.as, a2 = Jn(u2, t.crossOrigin);
        bl.d.L(l2, u2, { crossOrigin: a2, integrity: typeof t.integrity == "string" ? t.integrity : void 0, nonce: typeof t.nonce == "string" ? t.nonce : void 0, type: typeof t.type == "string" ? t.type : void 0, fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0, referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0, imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0, imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0, media: typeof t.media == "string" ? t.media : void 0 });
      }
    };
    sl.preloadModule = function(l2, t) {
      if (typeof l2 == "string") if (t) {
        var u2 = Jn(t.as, t.crossOrigin);
        bl.d.m(l2, { as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0, crossOrigin: u2, integrity: typeof t.integrity == "string" ? t.integrity : void 0, nonce: typeof t.nonce == "string" ? t.nonce : void 0, fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0 });
      } else bl.d.m(l2);
    };
    sl.requestFormReset = function(l2) {
      bl.d.r(l2);
    };
    sl.unstable_batchedUpdates = function(l2, t) {
      return l2(t);
    };
    sl.useFormState = function(l2, t, u2) {
      return xa.H.useFormState(l2, t, u2);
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
      } catch (l2) {
        console.error(l2);
      }
    }
    v1(), y1.exports = i1();
  });
  var km = m((Uf) => {
    "use strict";
    var fl = e1(), $v = Xf(), Md = o1();
    function E2(l2) {
      var t = "https://react.dev/errors/" + l2;
      if (1 < arguments.length) {
        t += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var u2 = 2; u2 < arguments.length; u2++) t += "&args[]=" + encodeURIComponent(arguments[u2]);
      }
      return "Minified React error #" + l2 + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function Iv(l2) {
      return !(!l2 || l2.nodeType !== 1 && l2.nodeType !== 9 && l2.nodeType !== 11);
    }
    function Cn(l2) {
      for (var t = l2, u2 = t; u2 && !u2.alternate; ) t = u2, (t.flags & 4098) !== 0 && (l2 = t.return), u2 = t.return;
      for (; t.return; ) t = t.return;
      return t.tag === 3 ? l2 : null;
    }
    function kv(l2) {
      if (l2.tag === 13) {
        var t = l2.memoizedState;
        if (t === null && (l2 = l2.alternate, l2 !== null && (t = l2.memoizedState)), t !== null) return t.dehydrated;
      }
      return null;
    }
    function Pv(l2) {
      if (l2.tag === 31) {
        var t = l2.memoizedState;
        if (t === null && (l2 = l2.alternate, l2 !== null && (t = l2.memoizedState)), t !== null) return t.dehydrated;
      }
      return null;
    }
    function m1(l2) {
      if (Cn(l2) !== l2) throw Error(E2(188));
    }
    function Ud(l2) {
      var t = l2.alternate;
      if (!t) {
        if (t = Cn(l2), t === null) throw Error(E2(188));
        return t !== l2 ? null : l2;
      }
      for (var u2 = l2, a2 = t; ; ) {
        var n3 = u2.return;
        if (n3 === null) break;
        var e = n3.alternate;
        if (e === null) {
          if (a2 = n3.return, a2 !== null) {
            u2 = a2;
            continue;
          }
          break;
        }
        if (n3.child === e.child) {
          for (e = n3.child; e; ) {
            if (e === u2) return m1(n3), l2;
            if (e === a2) return m1(n3), t;
            e = e.sibling;
          }
          throw Error(E2(188));
        }
        if (u2.return !== a2.return) u2 = n3, a2 = e;
        else {
          for (var f3 = false, c2 = n3.child; c2; ) {
            if (c2 === u2) {
              f3 = true, u2 = n3, a2 = e;
              break;
            }
            if (c2 === a2) {
              f3 = true, a2 = n3, u2 = e;
              break;
            }
            c2 = c2.sibling;
          }
          if (!f3) {
            for (c2 = e.child; c2; ) {
              if (c2 === u2) {
                f3 = true, u2 = e, a2 = n3;
                break;
              }
              if (c2 === a2) {
                f3 = true, a2 = e, u2 = n3;
                break;
              }
              c2 = c2.sibling;
            }
            if (!f3) throw Error(E2(189));
          }
        }
        if (u2.alternate !== a2) throw Error(E2(190));
      }
      if (u2.tag !== 3) throw Error(E2(188));
      return u2.stateNode.current === u2 ? l2 : t;
    }
    function ly(l2) {
      var t = l2.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return l2;
      for (l2 = l2.child; l2 !== null; ) {
        if (t = ly(l2), t !== null) return t;
        l2 = l2.sibling;
      }
      return null;
    }
    function Hl(l2, t, u2, a2, n3, e) {
      for (; l2 !== null; ) {
        if ((l2.tag === 5 || l2.tag === 27 || l2.tag === 6) && u2(l2, a2, n3, e) || (l2.tag !== 22 || l2.memoizedState === null) && (t || l2.tag !== 5 && l2.tag !== 27) && Hl(l2.child, t, u2, a2, n3, e)) return true;
        l2 = l2.sibling;
      }
      return false;
    }
    function Gu(l2) {
      for (l2 = l2.return; l2 !== null; ) {
        if (l2.tag === 3 || l2.tag === 5 || l2.tag === 27) return l2;
        l2 = l2.return;
      }
      return null;
    }
    function d1(l2) {
      var t = false;
      for (l2 = l2.return; l2 !== null && (l2.tag === 4 && (t = true), !(l2.tag === 3 || l2.tag === 5 || l2.tag === 27)); ) l2 = l2.return;
      return t;
    }
    function ty(l2) {
      var t = [null, null], u2 = Gu(l2);
      return u2 === null || uy(t, l2, u2.child, { foundSelf: false }), t;
    }
    function uy(l2, t, u2, a2) {
      for (; u2 !== null; ) {
        if (u2 === t) a2.foundSelf = true;
        else if (u2.tag === 5 || u2.tag === 27 || u2.tag === 6) {
          if (a2.foundSelf) return l2[1] = u2, true;
          l2[0] = u2;
        } else if ((u2.tag !== 22 || u2.memoizedState === null) && uy(l2, t, u2.child, a2)) return true;
        u2 = u2.sibling;
      }
      return false;
    }
    function el(l2) {
      switch (l2.tag) {
        case 5:
        case 27:
        case 6:
          return l2.stateNode;
        case 3:
          return l2.stateNode.containerInfo;
        default:
          throw Error(E2(559));
      }
    }
    var Iu = null, _c = null;
    function rd(l2, t, u2) {
      return l2 === u2 ? true : l2 === t ? (Iu = l2, true) : false;
    }
    function Cd(l2, t, u2) {
      return l2 === u2 ? (_c = l2, false) : l2 === t ? (_c !== null && (Iu = l2), true) : false;
    }
    function h1(l2) {
      if (l2 === null) return null;
      do
        l2 = l2 === null ? null : l2.return;
      while (l2 && l2.tag !== 5 && l2.tag !== 27 && l2.tag !== 3);
      return l2 || null;
    }
    function Ac(l2, t, u2) {
      for (var a2 = 0, n3 = l2; n3; n3 = u2(n3)) a2++;
      n3 = 0;
      for (var e = t; e; e = u2(e)) n3++;
      for (; 0 < a2 - n3; ) l2 = u2(l2), a2--;
      for (; 0 < n3 - a2; ) t = u2(t), n3--;
      for (; a2--; ) {
        if (l2 === t || t !== null && l2 === t.alternate) return l2;
        l2 = u2(l2), t = u2(t);
      }
      return null;
    }
    var L = Object.assign, Hd = /* @__PURE__ */ Symbol.for("react.element"), wn = /* @__PURE__ */ Symbol.for("react.transitional.element"), Fa = /* @__PURE__ */ Symbol.for("react.portal"), ku = /* @__PURE__ */ Symbol.for("react.fragment"), ay = /* @__PURE__ */ Symbol.for("react.strict_mode"), Nc = /* @__PURE__ */ Symbol.for("react.profiler"), ny = /* @__PURE__ */ Symbol.for("react.consumer"), dt2 = /* @__PURE__ */ Symbol.for("react.context"), qi = /* @__PURE__ */ Symbol.for("react.forward_ref"), Dc = /* @__PURE__ */ Symbol.for("react.suspense"), Mc = /* @__PURE__ */ Symbol.for("react.suspense_list"), Bi = /* @__PURE__ */ Symbol.for("react.memo"), pt = /* @__PURE__ */ Symbol.for("react.lazy"), Uc = /* @__PURE__ */ Symbol.for("react.activity"), Rd = /* @__PURE__ */ Symbol.for("react.legacy_hidden"), Yd = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), rc = /* @__PURE__ */ Symbol.for("react.view_transition"), qd = /* @__PURE__ */ Symbol.for("react.recoverable"), g1 = Symbol.iterator;
    function La(l2) {
      return l2 === null || typeof l2 != "object" ? null : (l2 = g1 && l2[g1] || l2["@@iterator"], typeof l2 == "function" ? l2 : null);
    }
    var Bd = /* @__PURE__ */ Symbol.for("react.client.reference");
    function Cc(l2) {
      if (l2 == null) return null;
      if (typeof l2 == "function") return l2.$$typeof === Bd ? null : l2.displayName || l2.name || null;
      if (typeof l2 == "string") return l2;
      switch (l2) {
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
      if (typeof l2 == "object") switch (l2.$$typeof) {
        case Fa:
          return "Portal";
        case dt2:
          return l2.displayName || "Context";
        case ny:
          return (l2._context.displayName || "Context") + ".Consumer";
        case qi:
          var t = l2.render;
          return l2 = l2.displayName, l2 || (l2 = t.displayName || t.name || "", l2 = l2 !== "" ? "ForwardRef(" + l2 + ")" : "ForwardRef"), l2;
        case Bi:
          return t = l2.displayName || null, t !== null ? t : Cc(l2.type) || "Memo";
        case pt:
          t = l2._payload, l2 = l2._init;
          try {
            return Cc(l2(t));
          } catch {
          }
      }
      return null;
    }
    var $a = Array.isArray, A2 = $v.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, G2 = Md.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, _u = { pending: false, data: null, method: null, action: null }, Hc = [], Pu = -1;
    function zt(l2) {
      return { current: l2 };
    }
    function hl(l2) {
      0 > Pu || (l2.current = Hc[Pu], Hc[Pu] = null, Pu--);
    }
    function w3(l2, t) {
      Pu++, Hc[Pu] = l2.current, l2.current = t;
    }
    var Tt2 = zt(null), hn = zt(null), Pt2 = zt(null), Ye2 = zt(null);
    function qe(l2, t) {
      switch (w3(Pt2, t), w3(hn, l2), w3(Tt2, null), t.nodeType) {
        case 9:
        case 11:
          l2 = (l2 = t.documentElement) && (l2 = l2.namespaceURI) ? rv(l2) : 0;
          break;
        default:
          if (l2 = t.tagName, t = t.namespaceURI) t = rv(t), l2 = Mm(t, l2);
          else switch (l2) {
            case "svg":
              l2 = 1;
              break;
            case "math":
              l2 = 2;
              break;
            default:
              l2 = 0;
          }
      }
      hl(Tt2), w3(Tt2, l2);
    }
    function sa() {
      hl(Tt2), hl(hn), hl(Pt2);
    }
    function Rc(l2) {
      var t = l2.memoizedState;
      t !== null && (ra._currentValue = t.memoizedState, w3(Ye2, l2)), t = Tt2.current;
      var u2 = Mm(t, l2.type);
      t !== u2 && (w3(hn, l2), w3(Tt2, u2));
    }
    function Be2(l2) {
      hn.current === l2 && (hl(Tt2), hl(hn)), Ye2.current === l2 && (hl(Ye2), ra._currentValue = _u);
    }
    var Jf, S1;
    function xt2(l2) {
      if (Jf === void 0) try {
        throw Error();
      } catch (u2) {
        var t = u2.stack.trim().match(/\n( *(at )?)/);
        Jf = t && t[1] || "", S1 = -1 < u2.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < u2.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
      return `
` + Jf + l2 + S1;
    }
    var wf = false;
    function Wf(l2, t) {
      if (!l2 || wf) return "";
      wf = true;
      var u2 = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var a2 = { DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var T = function() {
                throw Error();
              };
              if (Object.defineProperty(T.prototype, "props", { set: function() {
                throw Error();
              } }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(T, []);
                } catch (s) {
                  var o2 = s;
                }
                Reflect.construct(l2, [], T);
              } else {
                try {
                  T.call();
                } catch (s) {
                  o2 = s;
                }
                T = false;
                try {
                  var h2 = Object.getOwnPropertyDescriptor(l2.prototype, "props");
                  Object.defineProperty(l2.prototype, "props", { configurable: true, set: function() {
                    throw Error();
                  } }), T = true, new l2();
                } finally {
                  T && (h2 !== void 0 ? Object.defineProperty(l2.prototype, "props", h2) : delete l2.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (s) {
                o2 = s;
              }
              (T = l2()) && typeof T.catch == "function" && T.catch(function() {
              });
            }
          } catch (s) {
            if (s && o2 && typeof s.stack == "string") return [s.stack, o2.stack];
          }
          return [null, null];
        } };
        a2.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
        var n3 = Object.getOwnPropertyDescriptor(a2.DetermineComponentFrameRoot, "name");
        n3 && n3.configurable && Object.defineProperty(a2.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
        var e = a2.DetermineComponentFrameRoot(), f3 = e[0], c2 = e[1];
        if (f3 && c2) {
          var i3 = f3.split(`
`), y = c2.split(`
`);
          for (n3 = a2 = 0; a2 < i3.length && !i3[a2].includes("DetermineComponentFrameRoot"); ) a2++;
          for (; n3 < y.length && !y[n3].includes("DetermineComponentFrameRoot"); ) n3++;
          if (a2 === i3.length || n3 === y.length) for (a2 = i3.length - 1, n3 = y.length - 1; 1 <= a2 && 0 <= n3 && i3[a2] !== y[n3]; ) n3--;
          for (; 1 <= a2 && 0 <= n3; a2--, n3--) if (i3[a2] !== y[n3]) {
            if (a2 !== 1 || n3 !== 1) do
              if (a2--, n3--, 0 > n3 || i3[a2] !== y[n3]) {
                var g2 = `
` + i3[a2].replace(" at new ", " at ");
                return l2.displayName && g2.includes("<anonymous>") && (g2 = g2.replace("<anonymous>", l2.displayName)), g2;
              }
            while (1 <= a2 && 0 <= n3);
            break;
          }
        }
      } finally {
        wf = false, Error.prepareStackTrace = u2;
      }
      return (u2 = l2 ? l2.displayName || l2.name : "") ? xt2(u2) : "";
    }
    function Gd(l2, t) {
      switch (l2.tag) {
        case 26:
        case 27:
        case 5:
          return xt2(l2.type);
        case 16:
          return xt2("Lazy");
        case 13:
          return l2.child !== t && t !== null ? xt2("Suspense Fallback") : xt2("Suspense");
        case 19:
          return xt2("SuspenseList");
        case 0:
        case 15:
          return Wf(l2.type, false);
        case 11:
          return Wf(l2.type.render, false);
        case 1:
          return Wf(l2.type, true);
        case 31:
          return xt2("Activity");
        case 30:
          return xt2("ViewTransition");
        default:
          return "";
      }
    }
    function T1(l2) {
      try {
        var t = "", u2 = null;
        do
          t += Gd(l2, u2), u2 = l2, l2 = l2.return;
        while (l2);
        return t;
      } catch (a2) {
        return `
Error generating stack: ` + a2.message + `
` + a2.stack;
      }
    }
    var Yc = Object.prototype.hasOwnProperty, Gi = fl.unstable_scheduleCallback, Ff = fl.unstable_cancelCallback, Xd = fl.unstable_shouldYield, Qd = fl.unstable_requestPaint, Ql = fl.unstable_now, jd = fl.unstable_getCurrentPriorityLevel, ey = fl.unstable_ImmediatePriority, fy = fl.unstable_UserBlockingPriority, Ge2 = fl.unstable_NormalPriority, Vd = fl.unstable_LowPriority, cy = fl.unstable_IdlePriority, Zd = fl.log, xd = fl.unstable_setDisableYieldValue, Hn = null, jl = null;
    function wt(l2) {
      if (typeof Zd == "function" && xd(l2), jl && typeof jl.setStrictMode == "function") try {
        jl.setStrictMode(Hn, l2);
      } catch {
      }
    }
    var Vl = Math.clz32 ? Math.clz32 : Kd, Ld = Math.log, pd = Math.LN2;
    function Kd(l2) {
      return l2 >>>= 0, l2 === 0 ? 32 : 31 - (Ld(l2) / pd | 0) | 0;
    }
    var Wn = 256, Fn = 262144, $n = 4194304;
    function Eu(l2) {
      var t = l2 & 42;
      if (t !== 0) return t;
      switch (l2 & -l2) {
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
          return l2 & -l2;
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return l2 & 3932160;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return l2 & 62914560;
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
          return l2;
      }
    }
    function vf(l2, t, u2) {
      var a2 = l2.pendingLanes;
      if (a2 === 0) return 0;
      var n3 = 0, e = l2.suspendedLanes, f3 = l2.pingedLanes;
      l2 = l2.warmLanes;
      var c2 = a2 & 134217727;
      return c2 !== 0 ? (a2 = c2 & ~e, a2 !== 0 ? n3 = Eu(a2) : (f3 &= c2, f3 !== 0 ? n3 = Eu(f3) : u2 || (u2 = c2 & ~l2, u2 !== 0 && (n3 = Eu(u2))))) : (c2 = a2 & ~e, c2 !== 0 ? n3 = Eu(c2) : f3 !== 0 ? n3 = Eu(f3) : u2 || (u2 = a2 & ~l2, u2 !== 0 && (n3 = Eu(u2)))), n3 === 0 ? 0 : t !== 0 && t !== n3 && (t & e) === 0 && (e = n3 & -n3, u2 = t & -t, e >= u2 || e === 32 && (u2 & 4194048) !== 0) ? t : n3;
    }
    function Rn(l2, t) {
      return (l2.pendingLanes & ~(l2.suspendedLanes & ~l2.pingedLanes) & t) === 0;
    }
    function iy(l2, t) {
      (t & 8) !== 0 && (t |= t & 32);
      var u2 = l2.entangledLanes;
      if (u2 !== 0) for (l2 = l2.entanglements, u2 &= t; 0 < u2; ) {
        var a2 = 31 - Vl(u2), n3 = 1 << a2;
        t |= l2[a2], u2 &= ~n3;
      }
      return t;
    }
    function Jd(l2, t) {
      switch (l2) {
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
      var l2 = $n;
      return $n <<= 1, ($n & 62914560) === 0 && ($n = 4194304), l2;
    }
    function $f(l2) {
      for (var t = [], u2 = 0; 31 > u2; u2++) t.push(l2);
      return t;
    }
    function Yn(l2, t) {
      l2.pendingLanes |= t, t !== 268435456 && (l2.suspendedLanes = 0, l2.pingedLanes = 0, l2.warmLanes = 0);
    }
    function wd(l2, t, u2, a2, n3, e) {
      var f3 = l2.pendingLanes;
      l2.pendingLanes = u2, l2.suspendedLanes = 0, l2.pingedLanes = 0, l2.warmLanes = 0, l2.expiredLanes &= u2, l2.entangledLanes &= u2, l2.errorRecoveryDisabledLanes &= u2, l2.shellSuspendCounter = 0;
      var c2 = l2.entanglements, i3 = l2.expirationTimes, y = l2.hiddenUpdates;
      for (u2 = f3 & ~u2; 0 < u2; ) {
        var g2 = 31 - Vl(u2), T = 1 << g2;
        c2[g2] = 0, i3[g2] = -1;
        var o2 = y[g2];
        if (o2 !== null) for (y[g2] = null, g2 = 0; g2 < o2.length; g2++) {
          var h2 = o2[g2];
          h2 !== null && (h2.lane &= -536870913);
        }
        u2 &= ~T;
      }
      a2 !== 0 && yy(l2, a2, 0), e !== 0 && n3 === 0 && l2.tag !== 0 && (l2.suspendedLanes |= e & ~(f3 & ~t));
    }
    function yy(l2, t, u2) {
      l2.pendingLanes |= t, l2.suspendedLanes &= ~t;
      var a2 = 31 - Vl(t);
      l2.entangledLanes |= t, l2.entanglements[a2] = l2.entanglements[a2] | 1073741824 | u2 & 261930;
    }
    function oy(l2, t) {
      var u2 = l2.entangledLanes |= t;
      for (l2 = l2.entanglements; u2; ) {
        var a2 = 31 - Vl(u2), n3 = 1 << a2;
        n3 & t | l2[a2] & t && (l2[a2] |= t), u2 &= ~n3;
      }
    }
    function my(l2, t) {
      var u2 = t & -t;
      return u2 = (u2 & 42) !== 0 ? 1 : Xi(u2), (u2 & (l2.suspendedLanes | t)) !== 0 ? 0 : u2;
    }
    function Xi(l2) {
      switch (l2) {
        case 2:
          l2 = 1;
          break;
        case 8:
          l2 = 4;
          break;
        case 32:
          l2 = 16;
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
          l2 = 128;
          break;
        case 268435456:
          l2 = 134217728;
          break;
        default:
          l2 = 0;
      }
      return l2;
    }
    function Qi(l2) {
      return l2 &= -l2, 2 < l2 ? 8 < l2 ? (l2 & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
    }
    function dy() {
      var l2 = G2.p;
      return l2 !== 0 ? l2 : (l2 = window.event, l2 === void 0 ? 32 : Fm(l2.type));
    }
    function E1(l2, t) {
      var u2 = G2.p;
      try {
        return G2.p = l2, t();
      } finally {
        G2.p = u2;
      }
    }
    var Bt = Math.random().toString(36).slice(2), ml = "__reactFiber$" + Bt, Rl = "__reactProps$" + Bt, Ra = "__reactContainer$" + Bt, s1 = "__reactEvents$" + Bt, Wd = "__reactListeners$" + Bt, Fd = "__reactHandles$" + Bt, z1 = "__reactResources$" + Bt, qn = "__reactMarker$" + Bt, Xe2 = "__reactLoad$" + Bt;
    function yf(l2) {
      delete l2[ml], delete l2[Rl], delete l2[Wd], delete l2[Fd];
    }
    function bu(l2) {
      var t;
      if (t = l2[ml]) return t;
      for (var u2 = l2.parentNode; u2; ) {
        if (t = u2[Ra] || u2[ml]) {
          if (u2 = t.alternate, t.child !== null || u2 !== null && u2.child !== null) for (l2 = Xv(l2); l2 !== null; ) {
            if (u2 = l2[ml]) return u2;
            l2 = Xv(l2);
          }
          return t;
        }
        l2 = u2, u2 = l2.parentNode;
      }
      return null;
    }
    function Ya(l2) {
      if (l2 = l2[ml] || l2[Ra]) {
        var t = l2.tag;
        if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return l2;
      }
      return null;
    }
    function Ia(l2) {
      var t = l2.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return l2.stateNode;
      throw Error(E2(33));
    }
    function va(l2) {
      var t = l2[z1];
      return t || (t = l2[z1] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
    }
    function vl(l2) {
      l2[qn] = true;
    }
    function hy(l2) {
      l2[Xe2] = void 0;
    }
    var gy = /* @__PURE__ */ new Set(), Sy = {};
    function Xu(l2, t) {
      za(l2, t), za(l2 + "Capture", t);
    }
    function za(l2, t) {
      for (Sy[l2] = t, l2 = 0; l2 < t.length; l2++) gy.add(t[l2]);
    }
    var $d = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), b1 = {}, O1 = {};
    function Id(l2) {
      return Yc.call(O1, l2) ? true : Yc.call(b1, l2) ? false : $d.test(l2) ? O1[l2] = true : (b1[l2] = true, false);
    }
    var q = false;
    function _1() {
      var l2 = q;
      return q = false, l2;
    }
    function he2(l2, t, u2) {
      if (Id(t)) if (u2 === null) l2.removeAttribute(t);
      else {
        switch (typeof u2) {
          case "undefined":
          case "function":
          case "symbol":
            l2.removeAttribute(t);
            return;
          case "boolean":
            var a2 = t.toLowerCase().slice(0, 5);
            if (a2 !== "data-" && a2 !== "aria-") {
              l2.removeAttribute(t);
              return;
            }
        }
        l2.setAttribute(t, u2);
      }
    }
    function In(l2, t, u2) {
      if (u2 === null) l2.removeAttribute(t);
      else {
        switch (typeof u2) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            l2.removeAttribute(t);
            return;
        }
        l2.setAttribute(t, u2);
      }
    }
    function _t(l2, t, u2, a2) {
      if (a2 === null) l2.removeAttribute(u2);
      else {
        switch (typeof a2) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            l2.removeAttribute(u2);
            return;
        }
        l2.setAttributeNS(t, u2, a2);
      }
    }
    function ql(l2) {
      switch (typeof l2) {
        case "bigint":
        case "boolean":
        case "number":
        case "string":
        case "undefined":
          return l2;
        case "object":
          return l2;
        default:
          return "";
      }
    }
    function Ty(l2) {
      var t = l2.type;
      return (l2 = l2.nodeName) && l2.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
    }
    function kd(l2, t, u2) {
      var a2 = Object.getOwnPropertyDescriptor(l2.constructor.prototype, t);
      if (!l2.hasOwnProperty(t) && typeof a2 < "u" && typeof a2.get == "function" && typeof a2.set == "function") {
        var n3 = a2.get, e = a2.set;
        return Object.defineProperty(l2, t, { configurable: true, get: function() {
          return n3.call(this);
        }, set: function(f3) {
          u2 = "" + f3, e.call(this, f3);
        } }), Object.defineProperty(l2, t, { enumerable: a2.enumerable }), { getValue: function() {
          return u2;
        }, setValue: function(f3) {
          u2 = "" + f3;
        }, stopTracking: function() {
          l2._valueTracker = null, delete l2[t];
        } };
      }
    }
    function qc(l2) {
      if (!l2._valueTracker) {
        var t = Ty(l2) ? "checked" : "value";
        l2._valueTracker = kd(l2, t, "" + l2[t]);
      }
    }
    function Ey(l2) {
      if (!l2) return false;
      var t = l2._valueTracker;
      if (!t) return true;
      var u2 = t.getValue(), a2 = "";
      return l2 && (a2 = Ty(l2) ? l2.checked ? "true" : "false" : l2.value), l2 = a2, l2 !== u2 ? (t.setValue(l2), true) : false;
    }
    var Pd = /[\n"\\]/g;
    function Fl(l2) {
      return l2.replace(Pd, function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      });
    }
    function Bc(l2, t, u2, a2, n3, e, f3, c2) {
      l2.name = "", f3 != null && typeof f3 != "function" && typeof f3 != "symbol" && typeof f3 != "boolean" ? l2.type = f3 : l2.removeAttribute("type"), t != null ? f3 === "number" ? (t === 0 && l2.value === "" || l2.value != t) && (l2.value = "" + ql(t)) : l2.value !== "" + ql(t) && (l2.value = "" + ql(t)) : f3 !== "submit" && f3 !== "reset" || l2.removeAttribute("value"), t != null ? f3 === "number" && l2.value == t ? If(l2, ql(l2.value)) : If(l2, ql(t)) : u2 != null ? If(l2, ql(u2)) : a2 != null && l2.removeAttribute("value"), n3 == null && e != null && (l2.defaultChecked = !!e), n3 != null && (l2.checked = n3 && typeof n3 != "function" && typeof n3 != "symbol"), c2 != null && typeof c2 != "function" && typeof c2 != "symbol" && typeof c2 != "boolean" ? l2.name = "" + ql(c2) : l2.removeAttribute("name");
    }
    function sy(l2, t, u2, a2, n3, e, f3, c2) {
      if (e != null && typeof e != "function" && typeof e != "symbol" && typeof e != "boolean" && (l2.type = e), t != null || u2 != null) {
        if (!(e !== "submit" && e !== "reset" || t != null)) {
          qc(l2);
          return;
        }
        u2 = u2 != null ? "" + ql(u2) : "", t = t != null ? "" + ql(t) : u2, c2 || t === l2.value || (l2.value = t), l2.defaultValue = t;
      }
      a2 = a2 ?? n3, a2 = typeof a2 != "function" && typeof a2 != "symbol" && !!a2, l2.checked = c2 ? l2.checked : !!a2, l2.defaultChecked = !!a2, f3 != null && typeof f3 != "function" && typeof f3 != "symbol" && typeof f3 != "boolean" && (l2.name = f3), qc(l2);
    }
    function If(l2, t) {
      l2.defaultValue !== "" + t && (l2.defaultValue = "" + t);
    }
    function ya(l2, t, u2, a2) {
      if (l2 = l2.options, t) {
        t = {};
        for (var n3 = 0; n3 < u2.length; n3++) t["$" + u2[n3]] = true;
        for (u2 = 0; u2 < l2.length; u2++) n3 = t.hasOwnProperty("$" + l2[u2].value), l2[u2].selected !== n3 && (l2[u2].selected = n3), n3 && a2 && (l2[u2].defaultSelected = true);
      } else {
        for (u2 = "" + ql(u2), t = null, n3 = 0; n3 < l2.length; n3++) {
          if (l2[n3].value === u2) {
            l2[n3].selected = true, a2 && (l2[n3].defaultSelected = true);
            return;
          }
          t !== null || l2[n3].disabled || (t = l2[n3]);
        }
        t !== null && (t.selected = true);
      }
    }
    function zy(l2, t, u2) {
      if (t != null && (t = "" + ql(t), t !== l2.value && (l2.value = t), u2 == null)) {
        l2.defaultValue !== t && (l2.defaultValue = t);
        return;
      }
      l2.defaultValue = u2 != null ? "" + ql(u2) : "";
    }
    function by(l2, t, u2, a2) {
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
      u2 = ql(t), l2.defaultValue = u2, a2 = l2.textContent, a2 === u2 && a2 !== "" && a2 !== null && (l2.value = a2), qc(l2);
    }
    function ba(l2, t) {
      if (t) {
        var u2 = l2.firstChild;
        if (u2 && u2 === l2.lastChild && u2.nodeType === 3) {
          u2.nodeValue = t;
          return;
        }
      }
      l2.textContent = t;
    }
    var lh = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
    function A1(l2, t, u2) {
      var a2 = t.indexOf("--") === 0;
      u2 == null || typeof u2 == "boolean" || u2 === "" ? a2 ? l2.setProperty(t, "") : t === "float" ? l2.cssFloat = "" : l2[t] = "" : a2 ? l2.setProperty(t, u2) : typeof u2 != "number" || u2 === 0 || lh.has(t) ? t === "float" ? l2.cssFloat = u2 : l2[t] = ("" + u2).trim() : l2[t] = u2 + "px";
    }
    function Oy(l2, t, u2) {
      if (t != null && typeof t != "object") throw Error(E2(62));
      if (l2 = l2.style, u2 != null) {
        for (var a2 in u2) !u2.hasOwnProperty(a2) || t != null && t.hasOwnProperty(a2) || (a2.indexOf("--") === 0 ? l2.setProperty(a2, "") : a2 === "float" ? l2.cssFloat = "" : l2[a2] = "", q = true);
        for (var n3 in t) a2 = t[n3], t.hasOwnProperty(n3) && u2[n3] !== a2 && (A1(l2, n3, a2), q = true);
      } else for (var e in t) t.hasOwnProperty(e) && A1(l2, e, t[e]);
    }
    function ji(l2) {
      if (l2.indexOf("-") === -1) return false;
      switch (l2) {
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
    function ge2(l2) {
      return uh.test("" + l2) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : l2;
    }
    function ht2() {
    }
    var Gc = null;
    function Vi(l2) {
      return l2 = l2.target || l2.srcElement || window, l2.correspondingUseElement && (l2 = l2.correspondingUseElement), l2.nodeType === 3 ? l2.parentNode : l2;
    }
    var la = null, oa = null;
    function N1(l2) {
      var t = Ya(l2);
      if (t && (l2 = t.stateNode)) {
        var u2 = l2[Rl] || null;
        l: switch (l2 = t.stateNode, t.type) {
          case "input":
            if (Bc(l2, u2.value, u2.defaultValue, u2.defaultValue, u2.checked, u2.defaultChecked, u2.type, u2.name), t = u2.name, u2.type === "radio" && t != null) {
              for (u2 = l2; u2.parentNode; ) u2 = u2.parentNode;
              for (u2 = u2.querySelectorAll('input[name="' + Fl("" + t) + '"][type="radio"]'), t = 0; t < u2.length; t++) {
                var a2 = u2[t];
                if (a2 !== l2 && a2.form === l2.form) {
                  var n3 = a2[Rl] || null;
                  if (!n3) throw Error(E2(90));
                  Bc(a2, n3.value, n3.defaultValue, n3.defaultValue, n3.checked, n3.defaultChecked, n3.type, n3.name);
                }
              }
              for (t = 0; t < u2.length; t++) a2 = u2[t], a2.form === l2.form && Ey(a2);
            }
            break l;
          case "textarea":
            zy(l2, u2.value, u2.defaultValue);
            break l;
          case "select":
            t = u2.value, t != null && ya(l2, !!u2.multiple, t, false);
        }
      }
    }
    var kf = false;
    function _y(l2, t, u2) {
      if (kf) return l2(t, u2);
      kf = true;
      try {
        var a2 = l2(t);
        return a2;
      } finally {
        if (kf = false, (la !== null || oa !== null) && (Af(), la && (t = la, l2 = oa, oa = la = null, N1(t), l2))) for (t = 0; t < l2.length; t++) N1(l2[t]);
      }
    }
    function gn(l2, t) {
      var u2 = l2.stateNode;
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
          (a2 = !a2.disabled) || (l2 = l2.type, a2 = !(l2 === "button" || l2 === "input" || l2 === "select" || l2 === "textarea")), l2 = !a2;
          break l;
        default:
          l2 = false;
      }
      if (l2) return null;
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
    var Ku, Wt = null, Zi = null, Se2 = null;
    function Ay() {
      if (Se2) return Se2;
      var l2, t = Zi, u2 = t.length, a2, n3 = "value" in Wt ? Wt.value : Wt.textContent, e = n3.length;
      for (l2 = 0; l2 < u2 && t[l2] === n3[l2]; l2++) ;
      var f3 = u2 - l2;
      for (a2 = 1; a2 <= f3 && t[u2 - a2] === n3[e - a2]; a2++) ;
      return Se2 = n3.slice(l2, 1 < a2 ? 1 - a2 : void 0);
    }
    function Te2(l2) {
      var t = l2.keyCode;
      return "charCode" in l2 ? (l2 = l2.charCode, l2 === 0 && t === 13 && (l2 = 13)) : l2 = t, l2 === 10 && (l2 = 13), 32 <= l2 || l2 === 13 ? l2 : 0;
    }
    function kn() {
      return true;
    }
    function D1() {
      return false;
    }
    function Nl(l2) {
      function t(u2, a2, n3, e, f3) {
        this._reactName = u2, this._targetInst = n3, this.type = a2, this.nativeEvent = e, this.target = f3, this.currentTarget = null;
        for (var c2 in l2) l2.hasOwnProperty(c2) && (u2 = l2[c2], this[c2] = u2 ? u2(e) : e[c2]);
        return this.isDefaultPrevented = (e.defaultPrevented != null ? e.defaultPrevented : e.returnValue === false) ? kn : D1, this.isPropagationStopped = D1, this;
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
    var hu = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(l2) {
      return l2.timeStamp || Date.now();
    }, defaultPrevented: 0, isTrusted: 0 }, of = Nl(hu), Bn = L({}, hu, { view: 0, detail: 0 }), ah = Nl(Bn), Pf, lc, pa, mf = L({}, Bn, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: xi, button: 0, buttons: 0, relatedTarget: function(l2) {
      return l2.relatedTarget === void 0 ? l2.fromElement === l2.srcElement ? l2.toElement : l2.fromElement : l2.relatedTarget;
    }, movementX: function(l2) {
      return "movementX" in l2 ? l2.movementX : (l2 !== pa && (pa && l2.type === "mousemove" ? (Pf = l2.screenX - pa.screenX, lc = l2.screenY - pa.screenY) : lc = Pf = 0, pa = l2), Pf);
    }, movementY: function(l2) {
      return "movementY" in l2 ? l2.movementY : lc;
    } }), M1 = Nl(mf), nh = L({}, mf, { dataTransfer: 0 }), eh = Nl(nh), fh = L({}, Bn, { relatedTarget: 0 }), tc = Nl(fh), ch = L({}, hu, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), ih = Nl(ch), vh = L({}, hu, { clipboardData: function(l2) {
      return "clipboardData" in l2 ? l2.clipboardData : window.clipboardData;
    } }), yh = Nl(vh), oh = L({}, hu, { data: 0 }), U1 = Nl(oh), mh = { Esc: "Escape", Spacebar: " ", Left: "ArrowLeft", Up: "ArrowUp", Right: "ArrowRight", Down: "ArrowDown", Del: "Delete", Win: "OS", Menu: "ContextMenu", Apps: "ContextMenu", Scroll: "ScrollLock", MozPrintableKey: "Unidentified" }, dh = { 8: "Backspace", 9: "Tab", 12: "Clear", 13: "Enter", 16: "Shift", 17: "Control", 18: "Alt", 19: "Pause", 20: "CapsLock", 27: "Escape", 32: " ", 33: "PageUp", 34: "PageDown", 35: "End", 36: "Home", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 45: "Insert", 46: "Delete", 112: "F1", 113: "F2", 114: "F3", 115: "F4", 116: "F5", 117: "F6", 118: "F7", 119: "F8", 120: "F9", 121: "F10", 122: "F11", 123: "F12", 144: "NumLock", 145: "ScrollLock", 224: "Meta" }, hh = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
    function gh(l2) {
      var t = this.nativeEvent;
      return t.getModifierState ? t.getModifierState(l2) : (l2 = hh[l2]) ? !!t[l2] : false;
    }
    function xi() {
      return gh;
    }
    var Sh = L({}, Bn, { key: function(l2) {
      if (l2.key) {
        var t = mh[l2.key] || l2.key;
        if (t !== "Unidentified") return t;
      }
      return l2.type === "keypress" ? (l2 = Te2(l2), l2 === 13 ? "Enter" : String.fromCharCode(l2)) : l2.type === "keydown" || l2.type === "keyup" ? dh[l2.keyCode] || "Unidentified" : "";
    }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: xi, charCode: function(l2) {
      return l2.type === "keypress" ? Te2(l2) : 0;
    }, keyCode: function(l2) {
      return l2.type === "keydown" || l2.type === "keyup" ? l2.keyCode : 0;
    }, which: function(l2) {
      return l2.type === "keypress" ? Te2(l2) : l2.type === "keydown" || l2.type === "keyup" ? l2.keyCode : 0;
    } }), Th = Nl(Sh), Eh = L({}, mf, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), r1 = Nl(Eh), sh = L({}, hu, { submitter: 0 }), zh = Nl(sh), bh = L({}, Bn, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: xi }), Oh = Nl(bh), _h = L({}, hu, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Ah = Nl(_h), Nh = L({}, mf, { deltaX: function(l2) {
      return "deltaX" in l2 ? l2.deltaX : "wheelDeltaX" in l2 ? -l2.wheelDeltaX : 0;
    }, deltaY: function(l2) {
      return "deltaY" in l2 ? l2.deltaY : "wheelDeltaY" in l2 ? -l2.wheelDeltaY : "wheelDelta" in l2 ? -l2.wheelDelta : 0;
    }, deltaZ: 0, deltaMode: 0 }), Dh = Nl(Nh), Mh = L({}, hu, { newState: 0, oldState: 0, source: 0 }), Uh = Nl(Mh), rh = [9, 13, 27, 32], Li = rt2 && "CompositionEvent" in window, ln = null;
    rt2 && "documentMode" in document && (ln = document.documentMode);
    var Ch = rt2 && "TextEvent" in window && !ln, Ny = rt2 && (!Li || ln && 8 < ln && 11 >= ln), C1 = " ", H1 = false;
    function Dy(l2, t) {
      switch (l2) {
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
    function My(l2) {
      return l2 = l2.detail, typeof l2 == "object" && "data" in l2 ? l2.data : null;
    }
    var ta = false;
    function Hh(l2, t) {
      switch (l2) {
        case "compositionend":
          return My(t);
        case "keypress":
          return t.which !== 32 ? null : (H1 = true, C1);
        case "textInput":
          return l2 = t.data, l2 === C1 && H1 ? null : l2;
        default:
          return null;
      }
    }
    function Rh(l2, t) {
      if (ta) return l2 === "compositionend" || !Li && Dy(l2, t) ? (l2 = Ay(), Se2 = Zi = Wt = null, ta = false, l2) : null;
      switch (l2) {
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
    function R1(l2) {
      var t = l2 && l2.nodeName && l2.nodeName.toLowerCase();
      return t === "input" ? !!Yh[l2.type] : t === "textarea";
    }
    function Uy(l2, t, u2, a2) {
      la ? oa ? oa.push(a2) : oa = [a2] : la = a2, t = ef(t, "onChange"), 0 < t.length && (u2 = new of("onChange", "change", null, u2, a2), l2.push({ event: u2, listeners: t }));
    }
    var tn = null, Sn = null;
    function qh(l2) {
      Am(l2, 0);
    }
    function df(l2) {
      var t = Ia(l2);
      if (Ey(t)) return l2;
    }
    function Y1(l2, t) {
      if (l2 === "change") return t;
    }
    var ry = false;
    rt2 && (rt2 ? (le2 = "oninput" in document, le2 || (uc = document.createElement("div"), uc.setAttribute("oninput", "return;"), le2 = typeof uc.oninput == "function"), Pn = le2) : Pn = false, ry = Pn && (!document.documentMode || 9 < document.documentMode));
    var Pn, le2, uc;
    function q1() {
      tn && (tn.detachEvent("onpropertychange", Cy), Sn = tn = null);
    }
    function Cy(l2) {
      if (l2.propertyName === "value" && df(Sn)) {
        var t = [];
        Uy(t, Sn, l2, Vi(l2)), _y(qh, t);
      }
    }
    function Bh(l2, t, u2) {
      l2 === "focusin" ? (q1(), tn = t, Sn = u2, tn.attachEvent("onpropertychange", Cy)) : l2 === "focusout" && q1();
    }
    function Gh(l2) {
      if (l2 === "selectionchange" || l2 === "keyup" || l2 === "keydown") return df(Sn);
    }
    function Xh(l2, t) {
      if (l2 === "click") return df(t);
    }
    function Qh(l2, t) {
      if (l2 === "input" || l2 === "change") return df(t);
    }
    function jh(l2, t) {
      return l2 === t && (l2 !== 0 || 1 / l2 === 1 / t) || l2 !== l2 && t !== t;
    }
    var xl = typeof Object.is == "function" ? Object.is : jh;
    function Tn2(l2, t) {
      if (xl(l2, t)) return true;
      if (typeof l2 != "object" || l2 === null || typeof t != "object" || t === null) return false;
      var u2 = Object.keys(l2), a2 = Object.keys(t);
      if (u2.length !== a2.length) return false;
      for (a2 = 0; a2 < u2.length; a2++) {
        var n3 = u2[a2];
        if (!Yc.call(t, n3) || !xl(l2[n3], t[n3])) return false;
      }
      return true;
    }
    function Qc(l2) {
      if (l2 = l2 || (typeof document < "u" ? document : void 0), typeof l2 > "u") return null;
      try {
        return l2.activeElement || l2.body;
      } catch {
        return l2.body;
      }
    }
    function B1(l2) {
      for (; l2 && l2.firstChild; ) l2 = l2.firstChild;
      return l2;
    }
    function G1(l2, t) {
      var u2 = B1(l2);
      l2 = 0;
      for (var a2; u2; ) {
        if (u2.nodeType === 3) {
          if (a2 = l2 + u2.textContent.length, l2 <= t && a2 >= t) return { node: u2, offset: t - l2 };
          l2 = a2;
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
    function Hy(l2, t) {
      return l2 && t ? l2 === t ? true : l2 && l2.nodeType === 3 ? false : t && t.nodeType === 3 ? Hy(l2, t.parentNode) : "contains" in l2 ? l2.contains(t) : l2.compareDocumentPosition ? !!(l2.compareDocumentPosition(t) & 16) : false : false;
    }
    function Ry(l2) {
      l2 = l2 != null && l2.ownerDocument != null && l2.ownerDocument.defaultView != null ? l2.ownerDocument.defaultView : window;
      for (var t = Qc(l2.document); t instanceof l2.HTMLIFrameElement; ) {
        try {
          var u2 = typeof t.contentWindow.location.href == "string";
        } catch {
          u2 = false;
        }
        if (u2) l2 = t.contentWindow;
        else break;
        t = Qc(l2.document);
      }
      return t;
    }
    function pi(l2) {
      var t = l2 && l2.nodeName && l2.nodeName.toLowerCase();
      return t && (t === "input" && (l2.type === "text" || l2.type === "search" || l2.type === "tel" || l2.type === "url" || l2.type === "password") || t === "textarea" || l2.contentEditable === "true");
    }
    var Vh = rt2 && "documentMode" in document && 11 >= document.documentMode, ua = null, jc = null, un = null, Vc = false;
    function X1(l2, t, u2) {
      var a2 = u2.window === u2 ? u2.document : u2.nodeType === 9 ? u2 : u2.ownerDocument;
      Vc || ua == null || ua !== Qc(a2) || (a2 = ua, "selectionStart" in a2 && pi(a2) ? a2 = { start: a2.selectionStart, end: a2.selectionEnd } : (a2 = (a2.ownerDocument && a2.ownerDocument.defaultView || window).getSelection(), a2 = { anchorNode: a2.anchorNode, anchorOffset: a2.anchorOffset, focusNode: a2.focusNode, focusOffset: a2.focusOffset }), un && Tn2(un, a2) || (un = a2, a2 = ef(jc, "onSelect"), 0 < a2.length && (t = new of("onSelect", "select", null, t, u2), l2.push({ event: t, listeners: a2 }), t.target = ua)));
    }
    function Su(l2, t) {
      var u2 = {};
      return u2[l2.toLowerCase()] = t.toLowerCase(), u2["Webkit" + l2] = "webkit" + t, u2["Moz" + l2] = "moz" + t, u2;
    }
    var aa = { animationend: Su("Animation", "AnimationEnd"), animationiteration: Su("Animation", "AnimationIteration"), animationstart: Su("Animation", "AnimationStart"), transitionrun: Su("Transition", "TransitionRun"), transitionstart: Su("Transition", "TransitionStart"), transitioncancel: Su("Transition", "TransitionCancel"), transitionend: Su("Transition", "TransitionEnd") }, ac = {}, Yy = {};
    rt2 && (Yy = document.createElement("div").style, "AnimationEvent" in window || (delete aa.animationend.animation, delete aa.animationiteration.animation, delete aa.animationstart.animation), "TransitionEvent" in window || delete aa.transitionend.transition);
    function Qu(l2) {
      if (ac[l2]) return ac[l2];
      if (!aa[l2]) return l2;
      var t = aa[l2], u2;
      for (u2 in t) if (t.hasOwnProperty(u2) && u2 in Yy) return ac[l2] = t[u2];
      return l2;
    }
    var qy = Qu("animationend"), By = Qu("animationiteration"), Gy = Qu("animationstart"), Zh = Qu("transitionrun"), xh = Qu("transitionstart"), Lh = Qu("transitioncancel"), Xy = Qu("transitionend"), Qy = /* @__PURE__ */ new Map(), Zc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
    Zc.push("scrollEnd");
    function et2(l2, t) {
      Qy.set(l2, t), Xu(t, [l2]);
    }
    var ph = 0;
    function Ct2(l2, t) {
      if (l2.name != null && l2.name !== "auto") return l2.name;
      if (t.autoName !== null) return t.autoName;
      l2 = nt2.identifierPrefix;
      var u2 = ph++;
      return l2 = "_" + l2 + "t_" + u2.toString(32) + "_", t.autoName = l2;
    }
    function Q1(l2) {
      if (l2 == null || typeof l2 == "string") return l2;
      var t = null, u2 = Ea;
      if (u2 !== null) for (var a2 = 0; a2 < u2.length; a2++) {
        var n3 = l2[u2[a2]];
        if (n3 != null) {
          if (n3 === "none") return "none";
          t = t == null ? n3 : t + (" " + n3);
        }
      }
      return t ?? l2.default;
    }
    function Gt(l2, t) {
      return l2 = Q1(l2), t = Q1(t), t == null ? l2 === "auto" ? null : l2 : t === "auto" ? null : t;
    }
    var Qe2 = typeof reportError == "function" ? reportError : function(l2) {
      if (typeof window == "object" && typeof window.ErrorEvent == "function") {
        var t = new window.ErrorEvent("error", { bubbles: true, cancelable: true, message: typeof l2 == "object" && l2 !== null && typeof l2.message == "string" ? String(l2.message) : String(l2), error: l2 });
        if (!window.dispatchEvent(t)) return;
      } else if (typeof process == "object" && typeof process.emit == "function") {
        process.emit("uncaughtException", l2);
        return;
      }
      console.error(l2);
    }, Jl = [], na = 0, Ki = 0;
    function hf() {
      for (var l2 = na, t = Ki = na = 0; t < l2; ) {
        var u2 = Jl[t];
        Jl[t++] = null;
        var a2 = Jl[t];
        Jl[t++] = null;
        var n3 = Jl[t];
        Jl[t++] = null;
        var e = Jl[t];
        if (Jl[t++] = null, a2 !== null && n3 !== null) {
          var f3 = a2.pending;
          f3 === null ? n3.next = n3 : (n3.next = f3.next, f3.next = n3), a2.pending = n3;
        }
        e !== 0 && jy(u2, n3, e);
      }
    }
    function gf(l2, t, u2, a2) {
      Jl[na++] = l2, Jl[na++] = t, Jl[na++] = u2, Jl[na++] = a2, Ki |= a2, l2.lanes |= a2, l2 = l2.alternate, l2 !== null && (l2.lanes |= a2);
    }
    function Ji(l2, t, u2, a2) {
      return gf(l2, t, u2, a2), je2(l2);
    }
    function ju(l2, t) {
      return gf(l2, null, null, t), je2(l2);
    }
    function jy(l2, t, u2) {
      l2.lanes |= u2;
      var a2 = l2.alternate;
      a2 !== null && (a2.lanes |= u2);
      for (var n3 = false, e = l2.return; e !== null; ) e.childLanes |= u2, a2 = e.alternate, a2 !== null && (a2.childLanes |= u2), e.tag === 22 && (l2 = e.stateNode, l2 === null || l2._visibility & 1 || (n3 = true)), l2 = e, e = e.return;
      return l2.tag === 3 ? (e = l2.stateNode, n3 && t !== null && (n3 = 31 - Vl(u2), l2 = e.hiddenUpdates, a2 = l2[n3], a2 === null ? l2[n3] = [t] : a2.push(t), t.lane = u2 | 536870912), e) : null;
    }
    function je2(l2) {
      if (50 < dn) throw dn = 0, Me2 = null, Error(E2(185));
      for (var t = l2.return; t !== null; ) l2 = t, t = l2.return;
      return l2.tag === 3 ? l2.stateNode : null;
    }
    var ea = {};
    function Kh(l2, t, u2, a2) {
      this.tag = l2, this.key = u2, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a2, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
    }
    function rl(l2, t, u2, a2) {
      return new Kh(l2, t, u2, a2);
    }
    function wi(l2) {
      return l2 = l2.prototype, !(!l2 || !l2.isReactComponent);
    }
    function Mt2(l2, t) {
      var u2 = l2.alternate;
      return u2 === null ? (u2 = rl(l2.tag, t, l2.key, l2.mode), u2.elementType = l2.elementType, u2.type = l2.type, u2.stateNode = l2.stateNode, u2.alternate = l2, l2.alternate = u2) : (u2.pendingProps = t, u2.type = l2.type, u2.flags = 0, u2.subtreeFlags = 0, u2.deletions = null), u2.flags = l2.flags & 1206910976, u2.childLanes = l2.childLanes, u2.lanes = l2.lanes, u2.child = l2.child, u2.memoizedProps = l2.memoizedProps, u2.memoizedState = l2.memoizedState, u2.updateQueue = l2.updateQueue, t = l2.dependencies, u2.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, u2.sibling = l2.sibling, u2.index = l2.index, u2.ref = l2.ref, u2.refCleanup = l2.refCleanup, u2;
    }
    function Vy(l2, t) {
      l2.flags &= 1206910978;
      var u2 = l2.alternate;
      return u2 === null ? (l2.childLanes = 0, l2.lanes = t, l2.child = null, l2.subtreeFlags = 0, l2.memoizedProps = null, l2.memoizedState = null, l2.updateQueue = null, l2.dependencies = null, l2.stateNode = null) : (l2.childLanes = u2.childLanes, l2.lanes = u2.lanes, l2.child = u2.child, l2.subtreeFlags = 0, l2.deletions = null, l2.memoizedProps = u2.memoizedProps, l2.memoizedState = u2.memoizedState, l2.updateQueue = u2.updateQueue, l2.type = u2.type, t = u2.dependencies, l2.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }), l2;
    }
    function Ee2(l2, t, u2, a2, n3, e) {
      var f3 = 0;
      if (a2 = l2, typeof a2 == "function") wi(a2) && (f3 = 1);
      else if (typeof a2 == "string") f3 = TS(l2, u2, Tt2.current) ? 26 : l2 === "html" || l2 === "head" || l2 === "body" ? 27 : 5;
      else l: switch (a2) {
        case Uc:
          return l2 = rl(31, u2, t, n3), l2.elementType = Uc, l2.lanes = e, l2;
        case ku:
          return Au(u2.children, n3, e, t);
        case ay:
          f3 = 8, n3 |= 24;
          break;
        case Nc:
          return l2 = rl(12, u2, t, n3 | 2), l2.elementType = Nc, l2.lanes = e, l2;
        case Dc:
          return l2 = rl(13, u2, t, n3), l2.elementType = Dc, l2.lanes = e, l2;
        case Mc:
          return l2 = rl(19, u2, t, n3), l2.elementType = Mc, l2.lanes = e, l2;
        case Rd:
        case rc:
          return l2 = n3 | 32, l2 = rl(30, u2, t, l2), l2.elementType = rc, l2.lanes = e, l2.stateNode = { autoName: null, paired: null, clones: null, ref: null }, l2;
        default:
          if (typeof a2 == "object" && a2 !== null) switch (a2.$$typeof) {
            case dt2:
              f3 = 10;
              break l;
            case ny:
              f3 = 9;
              break l;
            case qi:
              f3 = 11;
              break l;
            case Bi:
              f3 = 14;
              break l;
            case pt:
              f3 = 16, a2 = null;
              break l;
          }
          f3 = 29, u2 = Error(E2(130, l2 === null ? "null" : typeof l2, "")), a2 = null;
      }
      return t = rl(f3, u2, t, n3), t.elementType = l2, t.type = a2, t.lanes = e, t;
    }
    function Au(l2, t, u2, a2) {
      return l2 = rl(7, l2, a2, t), l2.lanes = u2, l2;
    }
    function nc(l2, t, u2) {
      return l2 = rl(6, l2, null, t), l2.lanes = u2, l2;
    }
    function Zy(l2) {
      var t = rl(18, null, null, 0);
      return t.stateNode = l2, t;
    }
    function ec(l2, t, u2) {
      return t = rl(4, l2.children !== null ? l2.children : [], l2.key, t), t.lanes = u2, t.stateNode = { containerInfo: l2.containerInfo, pendingChildren: null, implementation: l2.implementation }, t;
    }
    var j1 = /* @__PURE__ */ new WeakMap();
    function $l(l2, t) {
      if (typeof l2 == "object" && l2 !== null) {
        var u2 = j1.get(l2);
        return u2 !== void 0 ? u2 : (t = { value: l2, source: t, stack: T1(t) }, j1.set(l2, t), t);
      }
      return { value: l2, source: t, stack: T1(t) };
    }
    var fa = [], ca = 0, Ve2 = null, En = 0, wl = [], Wl = 0, vu = null, gt2 = 1, St = "";
    function Nt2(l2, t) {
      fa[ca++] = En, fa[ca++] = Ve2, Ve2 = l2, En = t;
    }
    function xy(l2, t, u2) {
      wl[Wl++] = gt2, wl[Wl++] = St, wl[Wl++] = vu, vu = l2;
      var a2 = gt2;
      l2 = St;
      var n3 = 32 - Vl(a2) - 1;
      a2 &= ~(1 << n3), u2 += 1;
      var e = 32 - Vl(t) + n3;
      if (30 < e) {
        var f3 = n3 - n3 % 5;
        e = (a2 & (1 << f3) - 1).toString(32), a2 >>= f3, n3 -= f3, gt2 = 1 << 32 - Vl(t) + n3 | u2 << n3 | a2, St = e + l2;
      } else gt2 = 1 << e | u2 << n3 | a2, St = l2;
    }
    function Sf(l2) {
      l2.return !== null && (Nt2(l2, 1), xy(l2, 1, 0));
    }
    function Wi(l2) {
      for (; l2 === Ve2; ) Ve2 = fa[--ca], fa[ca] = null, En = fa[--ca], fa[ca] = null;
      for (; l2 === vu; ) vu = wl[--Wl], wl[Wl] = null, St = wl[--Wl], wl[Wl] = null, gt2 = wl[--Wl], wl[Wl] = null;
    }
    function Ly(l2, t) {
      wl[Wl++] = gt2, wl[Wl++] = St, wl[Wl++] = vu, gt2 = t.id, St = t.overflow, vu = l2;
    }
    var yl = null, J = null, U = false, lu = null, Il = false, xc = Error(E2(519));
    function yu(l2) {
      var t = Error(E2(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""));
      throw sn($l(t, l2)), xc;
    }
    function V1(l2) {
      var t = l2.stateNode, u2 = l2.type, a2 = l2.memoizedProps;
      switch (t[ml] = l2, t[Rl] = a2, u2) {
        case "dialog":
          r2("cancel", t), r2("close", t);
          break;
        case "iframe":
        case "object":
        case "embed":
          r2("load", t);
          break;
        case "video":
        case "audio":
          for (u2 = 0; u2 < _n.length; u2++) r2(_n[u2], t);
          break;
        case "source":
          r2("error", t);
          break;
        case "img":
        case "image":
        case "link":
          r2("error", t), r2("load", t);
          break;
        case "details":
          r2("toggle", t);
          break;
        case "input":
          r2("invalid", t), sy(t, a2.value, a2.defaultValue, a2.checked, a2.defaultChecked, a2.type, a2.name, true);
          break;
        case "select":
          r2("invalid", t);
          break;
        case "textarea":
          r2("invalid", t), by(t, a2.value, a2.defaultValue, a2.children);
      }
      u2 = a2.children, typeof u2 != "string" && typeof u2 != "number" && typeof u2 != "bigint" || t.textContent === "" + u2 || a2.suppressHydrationWarning === true || Dm(t.textContent, u2) ? (a2.popover != null && (r2("beforetoggle", t), r2("toggle", t)), a2.onScroll != null && r2("scroll", t), a2.onScrollEnd != null && r2("scrollend", t), a2.onClick != null && (t.onclick = ht2), t = true) : t = false, t || yu(l2, true);
    }
    function Ze2(l2) {
      for (yl = l2.return; yl; ) switch (yl.tag) {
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
    function Ju(l2) {
      if (l2 !== yl) return false;
      if (!U) return Ze2(l2), U = true, false;
      var t = l2.tag, u2;
      if ((u2 = t !== 3 && t !== 27) && ((u2 = t === 5) && (u2 = l2.type, u2 = !(u2 !== "form" && u2 !== "button") || Di(l2.type, l2.memoizedProps)), u2 = !u2), u2 && J && yu(l2), Ze2(l2), t === 13) {
        if (l2 = l2.memoizedState, l2 = l2 !== null ? l2.dehydrated : null, !l2) throw Error(E2(317));
        J = Gv(l2);
      } else if (t === 31) {
        if (l2 = l2.memoizedState, l2 = l2 !== null ? l2.dehydrated : null, !l2) throw Error(E2(317));
        J = Gv(l2);
      } else t === 27 ? (t = J, gu(l2.type) ? (l2 = Ci, Ci = null, J = l2) : J = t) : J = yl ? kl(l2.stateNode.nextSibling) : null;
      return true;
    }
    function Uu() {
      J = yl = null, U = false;
    }
    function fc() {
      var l2 = lu;
      return l2 !== null && (Ml === null ? Ml = l2 : Ml.push.apply(Ml, l2), lu = null), l2;
    }
    function sn(l2) {
      lu === null ? lu = [l2] : lu.push(l2);
    }
    var Lc = zt(null), Vu = null, Dt2 = null;
    function Ft2(l2, t, u2) {
      w3(Lc, t._currentValue), t._currentValue = u2;
    }
    function Ut2(l2) {
      l2._currentValue = Lc.current, hl(Lc);
    }
    function se2(l2, t, u2) {
      for (; l2 !== null; ) {
        var a2 = l2.alternate;
        if ((l2.childLanes & t) !== t ? (l2.childLanes |= t, a2 !== null && (a2.childLanes |= t)) : a2 !== null && (a2.childLanes & t) !== t && (a2.childLanes |= t), l2 === u2) break;
        l2 = l2.return;
      }
    }
    function pc(l2, t, u2, a2) {
      var n3 = l2.child;
      for (n3 !== null && (n3.return = l2); n3 !== null; ) {
        var e = n3.dependencies;
        if (e !== null) {
          var f3 = n3.child;
          e = e.firstContext;
          l: for (; e !== null; ) {
            var c2 = e;
            e = n3;
            for (var i3 = 0; i3 < t.length; i3++) if (c2.context === t[i3]) {
              e.lanes |= u2, c2 = e.alternate, c2 !== null && (c2.lanes |= u2), se2(e.return, u2, l2), a2 || (f3 = null);
              break l;
            }
            e = c2.next;
          }
        } else if (n3.tag === 18) {
          if (f3 = n3.return, f3 === null) throw Error(E2(341));
          f3.lanes |= u2, e = f3.alternate, e !== null && (e.lanes |= u2), se2(f3, u2, l2), f3 = null;
        } else n3.tag === 13 && n3.memoizedState !== null && n3.memoizedState.dehydrated === null ? (n3.lanes |= u2, f3 = n3.alternate, f3 !== null && (f3.lanes |= u2), se2(n3.return, u2, l2), f3 = n3.child, f3 = f3 !== null ? f3.sibling : null) : f3 = n3.child;
        if (f3 !== null) f3.return = n3;
        else for (f3 = n3; f3 !== null; ) {
          if (f3 === l2) {
            f3 = null;
            break;
          }
          if (n3 = f3.sibling, n3 !== null) {
            n3.return = f3.return, f3 = n3;
            break;
          }
          f3 = f3.return;
        }
        n3 = f3;
      }
    }
    function ru(l2, t, u2, a2) {
      l2 = null;
      for (var n3 = t, e = false; n3 !== null; ) {
        if (!e) {
          if ((n3.flags & 524288) !== 0) e = true;
          else if ((n3.flags & 262144) !== 0) break;
        }
        if (n3.tag === 10) {
          var f3 = n3.alternate;
          if (f3 === null) throw Error(E2(387));
          if (f3 = f3.memoizedProps, f3 !== null) {
            var c2 = n3.type;
            xl(n3.pendingProps.value, f3.value) || (l2 !== null ? l2.push(c2) : l2 = [c2]);
          }
        } else if (n3 === Ye2.current) {
          if (f3 = n3.alternate, f3 === null) throw Error(E2(387));
          f3.memoizedState.memoizedState !== n3.memoizedState.memoizedState && (l2 !== null ? l2.push(ra) : l2 = [ra]);
        }
        n3 = n3.return;
      }
      return l2 !== null && pc(t, l2, u2, a2), t.flags |= 262144, l2 !== null;
    }
    function xe(l2) {
      for (l2 = l2.firstContext; l2 !== null; ) {
        if (!xl(l2.context._currentValue, l2.memoizedValue)) return true;
        l2 = l2.next;
      }
      return false;
    }
    function Cu(l2) {
      Vu = l2, Dt2 = null, l2 = l2.dependencies, l2 !== null && (l2.firstContext = null);
    }
    function dl(l2) {
      return py(Vu, l2);
    }
    function te(l2, t) {
      return Vu === null && Cu(l2), py(l2, t);
    }
    function py(l2, t) {
      var u2 = t._currentValue;
      if (t = { context: t, memoizedValue: u2, next: null }, Dt2 === null) {
        if (l2 === null) throw Error(E2(308));
        Dt2 = t, l2.dependencies = { lanes: 0, firstContext: t }, l2.flags |= 524288;
      } else Dt2 = Dt2.next = t;
      return u2;
    }
    var Jh = typeof AbortController < "u" ? AbortController : function() {
      var l2 = [], t = this.signal = { aborted: false, addEventListener: function(u2, a2) {
        l2.push(a2);
      } };
      this.abort = function() {
        t.aborted = true, l2.forEach(function(u2) {
          return u2();
        });
      };
    }, wh = fl.unstable_scheduleCallback, Wh = fl.unstable_NormalPriority, ul = { $$typeof: dt2, Consumer: null, Provider: null, _currentValue: null, _currentValue2: null, _threadCount: 0 };
    function Fi() {
      return { controller: new Jh(), data: /* @__PURE__ */ new Map(), refCount: 0 };
    }
    function Gn(l2) {
      l2.refCount--, l2.refCount === 0 && wh(Wh, function() {
        l2.controller.abort();
      });
    }
    function Z1(l2, t) {
      if ((l2.pendingLanes & 4194048) !== 0) {
        var u2 = l2.transitionTypes;
        for (u2 === null && (u2 = l2.transitionTypes = []), l2 = 0; l2 < t.length; l2++) {
          var a2 = t[l2];
          u2.indexOf(a2) === -1 && u2.push(a2);
        }
      }
    }
    var ka = null;
    function Fh(l2) {
      var t = l2.transitionTypes;
      return l2.transitionTypes = null, t;
    }
    var an = null, Kc = 0, Hu = 0, ma = null;
    function $h(l2, t) {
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
        var l2 = an;
        an = null, Hu = 0, ma = null;
        for (var t = 0; t < l2.length; t++) (0, l2[t])();
      }
    }
    function Ih(l2, t) {
      var u2 = [], a2 = { status: "pending", value: null, reason: null, then: function(n3) {
        u2.push(n3);
      } };
      return l2.then(function() {
        a2.status = "fulfilled", a2.value = t;
        for (var n3 = 0; n3 < u2.length; n3++) (0, u2[n3])(t);
      }, function(n3) {
        for (a2.status = "rejected", a2.reason = n3, n3 = 0; n3 < u2.length; n3++) (0, u2[n3])(void 0);
      }), a2;
    }
    var L1 = A2.S;
    A2.S = function(l2, t) {
      if (vm = Ql(), typeof t == "object" && t !== null && typeof t.then == "function" && $h(l2, t), ka !== null) for (var u2 = Da; u2 !== null; ) Z1(u2, ka), u2 = u2.next;
      if (u2 = l2.types, u2 !== null) {
        for (var a2 = Da; a2 !== null; ) Z1(a2, u2), a2 = a2.next;
        if (Hu !== 0) {
          a2 = ka, a2 === null && (a2 = ka = []);
          for (var n3 = 0; n3 < u2.length; n3++) {
            var e = u2[n3];
            a2.indexOf(e) === -1 && a2.push(e);
          }
        }
      }
      L1 !== null && L1(l2, t);
    };
    var Nu = zt(null);
    function $i() {
      var l2 = Nu.current;
      return l2 !== null ? l2 : x.pooledCache;
    }
    function ze(l2, t) {
      t === null ? w3(Nu, Nu.current) : w3(Nu, t.pool);
    }
    function Ky() {
      var l2 = $i();
      return l2 === null ? null : { parent: ul._currentValue, pool: l2 };
    }
    var qa = Error(E2(460)), Ii = Error(E2(474)), Tf = Error(E2(542)), Le2 = { then: function() {
    } };
    function p1(l2) {
      return l2 = l2.status, l2 === "fulfilled" || l2 === "rejected";
    }
    function Jy(l2, t, u2) {
      switch (u2 = l2[u2], u2 === void 0 ? l2.push(t) : u2 !== t && (t.then(ht2, ht2), t = u2), t.status) {
        case "fulfilled":
          return t.value;
        case "rejected":
          throw l2 = t.reason, J1(l2), l2 === void 0 && !("reason" in t) ? Error(E2(600)) : l2;
        default:
          if (typeof t.status == "string") t.then(ht2, ht2);
          else {
            if (l2 = x, l2 !== null && 100 < l2.shellSuspendCounter) throw Error(E2(482));
            l2 = t, l2.status = "pending", l2.then(function(a2) {
              if (t.status === "pending") {
                var n3 = t;
                n3.status = "fulfilled", n3.value = a2;
              }
            }, function(a2) {
              if (t.status === "pending") {
                var n3 = t;
                n3.status = "rejected", n3.reason = a2;
              }
            });
          }
          switch (t.status) {
            case "fulfilled":
              return t.value;
            case "rejected":
              throw l2 = t.reason, J1(l2), l2;
          }
          throw Du = t, qa;
      }
    }
    function su(l2) {
      try {
        var t = l2._init;
        return t(l2._payload);
      } catch (u2) {
        throw u2 !== null && typeof u2 == "object" && typeof u2.then == "function" ? (Du = u2, qa) : u2;
      }
    }
    var Du = null;
    function K1() {
      if (Du === null) throw Error(E2(459));
      var l2 = Du;
      return Du = null, l2;
    }
    function J1(l2) {
      if (l2 === qa || l2 === Tf) throw Error(E2(483));
    }
    var da = null, zn = 0;
    function ue2(l2) {
      var t = zn;
      return zn += 1, da === null && (da = []), Jy(da, l2, t);
    }
    function Zt(l2, t) {
      t = t.props.ref, l2.ref = t !== void 0 ? t : null;
    }
    function ae2(l2, t) {
      throw t.$$typeof === Hd ? Error(E2(525)) : (l2 = Object.prototype.toString.call(t), Error(E2(31, l2 === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : l2)));
    }
    function wy(l2) {
      function t(m2, v) {
        if (l2) {
          var d = m2.deletions;
          d === null ? (m2.deletions = [v], m2.flags |= 16) : d.push(v);
        }
      }
      function u2(m2, v) {
        if (!l2) return null;
        for (; v !== null; ) t(m2, v), v = v.sibling;
        return null;
      }
      function a2(m2) {
        for (var v = /* @__PURE__ */ new Map(); m2 !== null; ) m2.key === null ? v.set(m2.index, m2) : v.set(m2.key, m2), m2 = m2.sibling;
        return v;
      }
      function n3(m2, v) {
        return m2 = Mt2(m2, v), m2.index = 0, m2.sibling = null, m2;
      }
      function e(m2, v, d) {
        return m2.index = d, l2 ? (d = m2.alternate, d !== null ? (d = d.index, d < v ? (m2.flags |= 2, v) : d) : (m2.flags |= 134217730, v)) : (m2.flags |= 1048576, v);
      }
      function f3(m2) {
        return l2 && m2.alternate === null && (m2.flags |= 134217730), m2;
      }
      function c2(m2, v, d, S) {
        return v === null || v.tag !== 6 ? (v = nc(d, m2.mode, S), v.return = m2, v) : (v = n3(v, d), v.return = m2, v);
      }
      function i3(m2, v, d, S) {
        var z2 = d.type;
        return z2 === ku ? (m2 = g2(m2, v, d.props.children, S, d.key), Zt(m2, d), m2) : v !== null && (v.elementType === z2 || typeof z2 == "object" && z2 !== null && z2.$$typeof === pt && su(z2) === v.type) ? (v = n3(v, d.props), Zt(v, d), v.return = m2, v) : (v = Ee2(d.type, d.key, d.props, null, m2.mode, S), Zt(v, d), v.return = m2, v);
      }
      function y(m2, v, d, S) {
        return v === null || v.tag !== 4 || v.stateNode.containerInfo !== d.containerInfo || v.stateNode.implementation !== d.implementation ? (v = ec(d, m2.mode, S), v.return = m2, v) : (v = n3(v, d.children || []), v.return = m2, v);
      }
      function g2(m2, v, d, S, z2) {
        return v === null || v.tag !== 7 ? (v = Au(d, m2.mode, S, z2), v.return = m2, v) : (v = n3(v, d), v.return = m2, v);
      }
      function T(m2, v, d) {
        if (typeof v == "string" && v !== "" || typeof v == "number" || typeof v == "bigint") return v = nc("" + v, m2.mode, d), v.return = m2, v;
        if (typeof v == "object" && v !== null) {
          switch (v.$$typeof) {
            case wn:
              return d = Ee2(v.type, v.key, v.props, null, m2.mode, d), Zt(d, v), d.return = m2, d;
            case Fa:
              return v = ec(v, m2.mode, d), v.return = m2, v;
            case pt:
              return v = su(v), T(m2, v, d);
          }
          if ($a(v) || La(v)) return v = Au(v, m2.mode, d, null), v.return = m2, v;
          if (typeof v.then == "function") return T(m2, ue2(v), d);
          if (v.$$typeof === dt2) return T(m2, te(m2, v), d);
          ae2(m2, v);
        }
        return null;
      }
      function o2(m2, v, d, S) {
        var z2 = v !== null ? v.key : null;
        if (typeof d == "string" && d !== "" || typeof d == "number" || typeof d == "bigint") return z2 !== null ? null : c2(m2, v, "" + d, S);
        if (typeof d == "object" && d !== null) {
          switch (d.$$typeof) {
            case wn:
              return d.key === z2 ? i3(m2, v, d, S) : null;
            case Fa:
              return d.key === z2 ? y(m2, v, d, S) : null;
            case pt:
              return d = su(d), o2(m2, v, d, S);
          }
          if ($a(d) || La(d)) return z2 !== null ? null : g2(m2, v, d, S, null);
          if (typeof d.then == "function") return o2(m2, v, ue2(d), S);
          if (d.$$typeof === dt2) return o2(m2, v, te(m2, d), S);
          ae2(m2, d);
        }
        return null;
      }
      function h2(m2, v, d, S, z2) {
        if (typeof S == "string" && S !== "" || typeof S == "number" || typeof S == "bigint") return m2 = m2.get(d) || null, c2(v, m2, "" + S, z2);
        if (typeof S == "object" && S !== null) {
          switch (S.$$typeof) {
            case wn:
              return m2 = m2.get(S.key === null ? d : S.key) || null, i3(v, m2, S, z2);
            case Fa:
              return m2 = m2.get(S.key === null ? d : S.key) || null, y(v, m2, S, z2);
            case pt:
              return S = su(S), h2(m2, v, d, S, z2);
          }
          if ($a(S) || La(S)) return m2 = m2.get(d) || null, g2(v, m2, S, z2, null);
          if (typeof S.then == "function") return h2(m2, v, d, ue2(S), z2);
          if (S.$$typeof === dt2) return h2(m2, v, d, te(v, S), z2);
          ae2(v, S);
        }
        return null;
      }
      function s(m2, v, d, S) {
        for (var z2 = null, H2 = null, O2 = v, _ = v = 0, ll = null; O2 !== null && _ < d.length; _++) {
          O2.index > _ ? (ll = O2, O2 = null) : ll = O2.sibling;
          var Y = o2(m2, O2, d[_], S);
          if (Y === null) {
            O2 === null && (O2 = ll);
            break;
          }
          l2 && O2 && Y.alternate === null && t(m2, O2), v = e(Y, v, _), H2 === null ? z2 = Y : H2.sibling = Y, H2 = Y, O2 = ll;
        }
        if (_ === d.length) return u2(m2, O2), U && Nt2(m2, _), z2;
        if (O2 === null) {
          for (; _ < d.length; _++) O2 = T(m2, d[_], S), O2 !== null && (v = e(O2, v, _), H2 === null ? z2 = O2 : H2.sibling = O2, H2 = O2);
          return U && Nt2(m2, _), z2;
        }
        for (O2 = a2(O2); _ < d.length; _++) ll = h2(O2, m2, _, d[_], S), ll !== null && (l2 && (Y = ll.alternate, Y !== null && O2.delete(Y.key === null ? _ : Y.key)), v = e(ll, v, _), H2 === null ? z2 = ll : H2.sibling = ll, H2 = ll);
        return l2 && O2.forEach(function(Qt) {
          return t(m2, Qt);
        }), U && Nt2(m2, _), z2;
      }
      function b(m2, v, d, S) {
        if (d == null) throw Error(E2(151));
        for (var z2 = null, H2 = null, O2 = v, _ = v = 0, ll = null, Y = d.next(); O2 !== null && !Y.done; _++, Y = d.next()) {
          O2.index > _ ? (ll = O2, O2 = null) : ll = O2.sibling;
          var Qt = o2(m2, O2, Y.value, S);
          if (Qt === null) {
            O2 === null && (O2 = ll);
            break;
          }
          l2 && O2 && Qt.alternate === null && t(m2, O2), v = e(Qt, v, _), H2 === null ? z2 = Qt : H2.sibling = Qt, H2 = Qt, O2 = ll;
        }
        if (Y.done) return u2(m2, O2), U && Nt2(m2, _), z2;
        if (O2 === null) {
          for (; !Y.done; _++, Y = d.next()) Y = T(m2, Y.value, S), Y !== null && (v = e(Y, v, _), H2 === null ? z2 = Y : H2.sibling = Y, H2 = Y);
          return U && Nt2(m2, _), z2;
        }
        for (O2 = a2(O2); !Y.done; _++, Y = d.next()) Y = h2(O2, m2, _, Y.value, S), Y !== null && (l2 && (ll = Y.alternate, ll !== null && O2.delete(ll.key === null ? _ : ll.key)), v = e(Y, v, _), H2 === null ? z2 = Y : H2.sibling = Y, H2 = Y);
        return l2 && O2.forEach(function(nd) {
          return t(m2, nd);
        }), U && Nt2(m2, _), z2;
      }
      function D2(m2, v, d, S) {
        if (typeof d == "object" && d !== null && d.type === ku && d.key === null && d.props.ref === void 0 && (d = d.props.children), typeof d == "object" && d !== null) {
          switch (d.$$typeof) {
            case wn:
              l: {
                for (var z2 = d.key; v !== null; ) {
                  if (v.key === z2) {
                    if (z2 = d.type, z2 === ku) {
                      if (v.tag === 7) {
                        u2(m2, v.sibling), S = n3(v, d.props.children), Zt(S, d), S.return = m2, m2 = S;
                        break l;
                      }
                    } else if (v.elementType === z2 || typeof z2 == "object" && z2 !== null && z2.$$typeof === pt && su(z2) === v.type) {
                      u2(m2, v.sibling), S = n3(v, d.props), Zt(S, d), S.return = m2, m2 = S;
                      break l;
                    }
                    u2(m2, v);
                    break;
                  } else t(m2, v);
                  v = v.sibling;
                }
                d.type === ku ? (S = Au(d.props.children, m2.mode, S, d.key), Zt(S, d), S.return = m2, m2 = S) : (S = Ee2(d.type, d.key, d.props, null, m2.mode, S), Zt(S, d), S.return = m2, m2 = S);
              }
              return f3(m2);
            case Fa:
              l: {
                for (z2 = d.key; v !== null; ) {
                  if (v.key === z2) if (v.tag === 4 && v.stateNode.containerInfo === d.containerInfo && v.stateNode.implementation === d.implementation) {
                    u2(m2, v.sibling), S = n3(v, d.children || []), S.return = m2, m2 = S;
                    break l;
                  } else {
                    u2(m2, v);
                    break;
                  }
                  else t(m2, v);
                  v = v.sibling;
                }
                S = ec(d, m2.mode, S), S.return = m2, m2 = S;
              }
              return f3(m2);
            case pt:
              return d = su(d), D2(m2, v, d, S);
          }
          if ($a(d)) return s(m2, v, d, S);
          if (La(d)) {
            if (z2 = La(d), typeof z2 != "function") throw Error(E2(150));
            return d = z2.call(d), b(m2, v, d, S);
          }
          if (typeof d.then == "function") return D2(m2, v, ue2(d), S);
          if (d.$$typeof === dt2) return D2(m2, v, te(m2, d), S);
          ae2(m2, d);
        }
        return typeof d == "string" && d !== "" || typeof d == "number" || typeof d == "bigint" ? (d = "" + d, v !== null && v.tag === 6 ? (u2(m2, v.sibling), S = n3(v, d), S.return = m2, m2 = S) : (u2(m2, v), S = nc(d, m2.mode, S), S.return = m2, m2 = S), f3(m2)) : u2(m2, v);
      }
      return function(m2, v, d, S) {
        try {
          zn = 0;
          var z2 = D2(m2, v, d, S);
          return da = null, z2;
        } catch (O2) {
          if (O2 === qa || O2 === Tf) throw O2;
          var H2 = rl(29, O2, null, m2.mode);
          return H2.lanes = S, H2.return = m2, H2;
        }
      };
    }
    var Ru = wy(true), Wy = wy(false), Kt = false;
    function ki(l2) {
      l2.updateQueue = { baseState: l2.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, lanes: 0, hiddenCallbacks: null }, callbacks: null };
    }
    function Jc(l2, t) {
      l2 = l2.updateQueue, t.updateQueue === l2 && (t.updateQueue = { baseState: l2.baseState, firstBaseUpdate: l2.firstBaseUpdate, lastBaseUpdate: l2.lastBaseUpdate, shared: l2.shared, callbacks: null });
    }
    function tu(l2) {
      return { lane: l2, tag: 0, payload: null, callback: null, next: null };
    }
    function uu(l2, t, u2) {
      var a2 = l2.updateQueue;
      if (a2 === null) return null;
      if (a2 = a2.shared, (B2 & 2) !== 0) {
        var n3 = a2.pending;
        return n3 === null ? t.next = t : (t.next = n3.next, n3.next = t), a2.pending = t, t = je2(l2), jy(l2, null, u2), t;
      }
      return gf(l2, a2, t, u2), je2(l2);
    }
    function nn(l2, t, u2) {
      if (t = t.updateQueue, t !== null && (t = t.shared, (u2 & 4194048) !== 0)) {
        var a2 = t.lanes;
        a2 &= l2.pendingLanes, u2 |= a2, t.lanes = u2, oy(l2, u2);
      }
    }
    function cc(l2, t) {
      var u2 = l2.updateQueue, a2 = l2.alternate;
      if (a2 !== null && (a2 = a2.updateQueue, u2 === a2)) {
        var n3 = null, e = null;
        if (u2 = u2.firstBaseUpdate, u2 !== null) {
          do {
            var f3 = { lane: u2.lane, tag: u2.tag, payload: u2.payload, callback: null, next: null };
            e === null ? n3 = e = f3 : e = e.next = f3, u2 = u2.next;
          } while (u2 !== null);
          e === null ? n3 = e = t : e = e.next = t;
        } else n3 = e = t;
        u2 = { baseState: a2.baseState, firstBaseUpdate: n3, lastBaseUpdate: e, shared: a2.shared, callbacks: a2.callbacks }, l2.updateQueue = u2;
        return;
      }
      l2 = u2.lastBaseUpdate, l2 === null ? u2.firstBaseUpdate = t : l2.next = t, u2.lastBaseUpdate = t;
    }
    var wc = false;
    function en() {
      if (wc) {
        var l2 = ma;
        if (l2 !== null) throw l2;
      }
    }
    function fn(l2, t, u2, a2) {
      wc = false;
      var n3 = l2.updateQueue;
      Kt = false;
      var e = n3.firstBaseUpdate, f3 = n3.lastBaseUpdate, c2 = n3.shared.pending;
      if (c2 !== null) {
        n3.shared.pending = null;
        var i3 = c2, y = i3.next;
        i3.next = null, f3 === null ? e = y : f3.next = y, f3 = i3;
        var g2 = l2.alternate;
        g2 !== null && (g2 = g2.updateQueue, c2 = g2.lastBaseUpdate, c2 !== f3 && (c2 === null ? g2.firstBaseUpdate = y : c2.next = y, g2.lastBaseUpdate = i3));
      }
      if (e !== null) {
        var T = n3.baseState;
        f3 = 0, g2 = y = i3 = null, c2 = e;
        do {
          var o2 = c2.lane & -536870913, h2 = o2 !== c2.lane;
          if (h2 ? (R & o2) === o2 : (a2 & o2) === o2) {
            o2 !== 0 && o2 === Hu && (wc = true), g2 !== null && (g2 = g2.next = { lane: 0, tag: c2.tag, payload: c2.payload, callback: null, next: null });
            l: {
              var s = l2, b = c2;
              o2 = t;
              var D2 = u2;
              switch (b.tag) {
                case 1:
                  if (s = b.payload, typeof s == "function") {
                    T = s.call(D2, T, o2);
                    break l;
                  }
                  T = s;
                  break l;
                case 3:
                  s.flags = s.flags & -65537 | 128;
                case 0:
                  if (s = b.payload, o2 = typeof s == "function" ? s.call(D2, T, o2) : s, o2 == null) break l;
                  T = L({}, T, o2);
                  break l;
                case 2:
                  Kt = true;
              }
            }
            o2 = c2.callback, o2 !== null && (l2.flags |= 64, h2 && (l2.flags |= 8192), h2 = n3.callbacks, h2 === null ? n3.callbacks = [o2] : h2.push(o2));
          } else h2 = { lane: o2, tag: c2.tag, payload: c2.payload, callback: c2.callback, next: null }, g2 === null ? (y = g2 = h2, i3 = T) : g2 = g2.next = h2, f3 |= o2;
          if (c2 = c2.next, c2 === null) {
            if (c2 = n3.shared.pending, c2 === null) break;
            h2 = c2, c2 = h2.next, h2.next = null, n3.lastBaseUpdate = h2, n3.shared.pending = null;
          }
        } while (true);
        g2 === null && (i3 = T), n3.baseState = i3, n3.firstBaseUpdate = y, n3.lastBaseUpdate = g2, e === null && (n3.shared.lanes = 0), du |= f3, l2.lanes = f3, l2.memoizedState = T;
      }
    }
    function Fy(l2, t) {
      if (typeof l2 != "function") throw Error(E2(191, l2));
      l2.call(t);
    }
    function $y(l2, t) {
      var u2 = l2.callbacks;
      if (u2 !== null) for (l2.callbacks = null, l2 = 0; l2 < u2.length; l2++) Fy(u2[l2], t);
    }
    var ou = zt(null), pe2 = zt(0);
    function w1(l2, t) {
      l2 = qt2, w3(pe2, l2), w3(ou, t), qt2 = l2 | t.baseLanes;
    }
    function Wc() {
      w3(pe2, qt2), w3(ou, ou.current);
    }
    function Pi() {
      qt2 = pe2.current, hl(ou), hl(pe2);
    }
    var Tl = zt(null), zl = null;
    function au(l2) {
      var t = l2.alternate;
      w3(gl, gl.current & 1), w3(Tl, l2), zl === null && (t === null || ou.current !== null || t.memoizedState !== null) && (zl = l2);
    }
    function Fc(l2) {
      w3(gl, gl.current), w3(Tl, l2), zl === null && (zl = l2);
    }
    function Iy(l2) {
      l2.tag === 22 ? (w3(gl, gl.current), w3(Tl, l2), zl === null && (zl = l2)) : nu();
    }
    function nu() {
      w3(gl, gl.current), w3(Tl, Tl.current);
    }
    function Bl(l2) {
      hl(Tl), zl === l2 && (zl = null), hl(gl);
    }
    var gl = zt(0);
    function bn(l2, t) {
      w3(Tl, Tl.current), w3(gl, t);
    }
    function l0(l2) {
      hl(gl), hl(Tl), zl === l2 && (zl = null);
    }
    function Ke2(l2) {
      for (var t = l2; t !== null; ) {
        if (t.tag === 13) {
          var u2 = t.memoizedState;
          if (u2 !== null && (u2 = u2.dehydrated, u2 === null || ri(u2) || M0(u2))) return t;
        } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
          if ((t.flags & 128) !== 0) return t;
        } else if (t.child !== null) {
          t.child.return = t, t = t.child;
          continue;
        }
        if (t === l2) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === l2) return null;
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
    function t0(l2, t) {
      if (t === null) return false;
      for (var u2 = 0; u2 < t.length && u2 < l2.length; u2++) if (!xl(l2[u2], t[u2])) return false;
      return true;
    }
    function u0(l2, t, u2, a2, n3, e) {
      return Ht = e, M = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, A2.H = l2 === null || l2.memoizedState === null ? ro : Co, Yu = false, e = u2(a2, n3), Yu = false, ha && (e = Py(t, u2, a2, n3)), ky(l2), e;
    }
    function ky(l2) {
      A2.H = We2;
      var t = Z2 !== null && Z2.next !== null;
      if (Ht = 0, tl = Z2 = M = null, Je2 = false, On = 0, ga = null, t) throw Error(E2(300));
      l2 === null || al || (l2 = l2.dependencies, l2 !== null && xe(l2) && (al = true));
    }
    function Py(l2, t, u2, a2) {
      M = l2;
      var n3 = 0;
      do {
        if (ha && (ga = null), On = 0, ha = false, 25 <= n3) throw Error(E2(301));
        if (n3 += 1, tl = Z2 = null, l2.updateQueue != null) {
          var e = l2.updateQueue;
          e.lastEffect = null, e.events = null, e.stores = null, e.memoCache != null && (e.memoCache.index = 0);
        }
        A2.H = fg, e = t(u2, a2);
      } while (ha);
      return e;
    }
    function Ph() {
      var l2 = A2.H, t = l2.useState()[0];
      return t = typeof t.then == "function" ? Xn(t) : t, l2 = l2.useState()[0], (Z2 !== null ? Z2.memoizedState : null) !== l2 && (M.flags |= 1024), t;
    }
    function a0() {
      var l2 = we2 !== 0;
      return we2 = 0, l2;
    }
    function n0(l2, t, u2) {
      t.updateQueue = l2.updateQueue, t.flags &= -2053, l2.lanes &= ~u2;
    }
    function e0(l2) {
      if (Je2) {
        for (l2 = l2.memoizedState; l2 !== null; ) {
          var t = l2.queue;
          t !== null && (t.pending = null), l2 = l2.next;
        }
        Je2 = false;
      }
      Ht = 0, tl = Z2 = M = null, ha = false, On = we2 = 0, ga = null;
    }
    function Al() {
      var l2 = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
      return tl === null ? M.memoizedState = tl = l2 : tl = tl.next = l2, tl;
    }
    function P2() {
      if (Z2 === null) {
        var l2 = M.alternate;
        l2 = l2 !== null ? l2.memoizedState : null;
      } else l2 = Z2.next;
      var t = tl === null ? M.memoizedState : tl.next;
      if (t !== null) tl = t, Z2 = l2;
      else {
        if (l2 === null) throw M.alternate === null ? Error(E2(467)) : Error(E2(310));
        Z2 = l2, l2 = { memoizedState: Z2.memoizedState, baseState: Z2.baseState, baseQueue: Z2.baseQueue, queue: Z2.queue, next: null }, tl === null ? M.memoizedState = tl = l2 : tl = tl.next = l2;
      }
      return tl;
    }
    function Ef() {
      return { lastEffect: null, events: null, stores: null, memoCache: null };
    }
    function Xn(l2) {
      var t = On;
      return On += 1, ga === null && (ga = []), l2 = Jy(ga, l2, t), t = M, (tl === null ? t.memoizedState : tl.next) === null && (t = t.alternate, A2.H = t === null || t.memoizedState === null ? ro : Co), l2;
    }
    function sf(l2) {
      if (l2 !== null && typeof l2 == "object") {
        if (typeof l2.then == "function") return Xn(l2);
        if (l2.$$typeof === qd) return;
        if (l2.$$typeof === dt2) return dl(l2);
      }
      throw Error(E2(438, String(l2)));
    }
    function f0(l2) {
      var t = null, u2 = M.updateQueue;
      if (u2 !== null && (t = u2.memoCache), t == null) {
        var a2 = M.alternate;
        a2 !== null && (a2 = a2.updateQueue, a2 !== null && (a2 = a2.memoCache, a2 != null && (t = { data: a2.data.map(function(n3) {
          return n3.slice();
        }), index: 0 })));
      }
      if (t == null && (t = { data: [], index: 0 }), u2 === null && (u2 = Ef(), M.updateQueue = u2), u2.memoCache = t, u2 = t.data[t.index], u2 === void 0) for (u2 = t.data[t.index] = Array(l2), a2 = 0; a2 < l2; a2++) u2[a2] = Yd;
      return t.index++, u2;
    }
    function Rt2(l2, t) {
      return typeof t == "function" ? t(l2) : t;
    }
    function be2(l2) {
      var t = P2();
      return c0(t, Z2, l2);
    }
    function c0(l2, t, u2) {
      var a2 = l2.queue;
      if (a2 === null) throw Error(E2(311));
      a2.lastRenderedReducer = u2;
      var n3 = l2.baseQueue, e = a2.pending;
      if (e !== null) {
        if (n3 !== null) {
          var f3 = n3.next;
          n3.next = e.next, e.next = f3;
        }
        t.baseQueue = n3 = e, a2.pending = null;
      }
      if (e = l2.baseState, n3 === null) l2.memoizedState = e;
      else {
        t = n3.next;
        var c2 = f3 = null, i3 = null, y = t, g2 = false;
        do {
          var T = y.lane & -536870913;
          if (T !== y.lane ? (R & T) === T : (Ht & T) === T) {
            var o2 = y.revertLane;
            if (o2 === 0) i3 !== null && (i3 = i3.next = { lane: 0, revertLane: 0, gesture: null, action: y.action, hasEagerState: y.hasEagerState, eagerState: y.eagerState, next: null }), T === Hu && (g2 = true);
            else if ((Ht & o2) === o2) {
              y = y.next, o2 === Hu && (g2 = true);
              continue;
            } else T = { lane: 0, revertLane: y.revertLane, gesture: null, action: y.action, hasEagerState: y.hasEagerState, eagerState: y.eagerState, next: null }, i3 === null ? (c2 = i3 = T, f3 = e) : i3 = i3.next = T, M.lanes |= o2, du |= o2;
            T = y.action, Yu && u2(e, T), e = y.hasEagerState ? y.eagerState : u2(e, T);
          } else o2 = { lane: T, revertLane: y.revertLane, gesture: y.gesture, action: y.action, hasEagerState: y.hasEagerState, eagerState: y.eagerState, next: null }, i3 === null ? (c2 = i3 = o2, f3 = e) : i3 = i3.next = o2, M.lanes |= T, du |= T;
          y = y.next;
        } while (y !== null && y !== t);
        if (i3 === null ? f3 = e : i3.next = c2, !xl(e, l2.memoizedState) && (al = true, g2 && (u2 = ma, u2 !== null))) throw u2;
        l2.memoizedState = e, l2.baseState = f3, l2.baseQueue = i3, a2.lastRenderedState = e;
      }
      return n3 === null && (a2.lanes = 0), [l2.memoizedState, a2.dispatch];
    }
    function ic(l2) {
      var t = P2(), u2 = t.queue;
      if (u2 === null) throw Error(E2(311));
      u2.lastRenderedReducer = l2;
      var a2 = u2.dispatch, n3 = u2.pending, e = t.memoizedState;
      if (n3 !== null) {
        u2.pending = null;
        var f3 = n3 = n3.next;
        do
          e = l2(e, f3.action), f3 = f3.next;
        while (f3 !== n3);
        xl(e, t.memoizedState) || (al = true), t.memoizedState = e, t.baseQueue === null && (t.baseState = e), u2.lastRenderedState = e;
      }
      return [e, a2];
    }
    function lo(l2, t, u2) {
      var a2 = M, n3 = P2(), e = U;
      if (e) {
        if (u2 === void 0) throw Error(E2(407));
        u2 = u2();
      } else u2 = t();
      var f3 = !xl((Z2 || n3).memoizedState, u2);
      if (f3 && (n3.memoizedState = u2, al = true), n3 = n3.queue, i0(ao.bind(null, a2, n3, l2), [l2]), l2 = n3.getSnapshot !== t || f3 || tl !== null && (tl.memoizedState.tag & 1) !== 0, Oa(l2 ? 9 : 8, { destroy: void 0 }, uo.bind(null, a2, n3, u2, t), null), l2) {
        if (a2.flags |= 2048, x === null) throw Error(E2(349));
        e || (Ht & 127) !== 0 || to(a2, t, u2);
      }
      return u2;
    }
    function to(l2, t, u2) {
      l2.flags |= 16384, l2 = { getSnapshot: t, value: u2 }, t = M.updateQueue, t === null ? (t = Ef(), M.updateQueue = t, t.stores = [l2]) : (u2 = t.stores, u2 === null ? t.stores = [l2] : u2.push(l2));
    }
    function uo(l2, t, u2, a2) {
      t.value = u2, t.getSnapshot = a2, no(t) && eo(l2);
    }
    function ao(l2, t, u2) {
      return u2(function() {
        no(t) && eo(l2);
      });
    }
    function no(l2) {
      var t = l2.getSnapshot;
      l2 = l2.value;
      try {
        var u2 = t();
        return !xl(l2, u2);
      } catch {
        return true;
      }
    }
    function eo(l2) {
      var t = ju(l2, 2);
      t !== null && Cl(t, l2, 2);
    }
    function $c(l2) {
      var t = Al();
      if (typeof l2 == "function") {
        var u2 = l2;
        if (l2 = u2(), Yu) {
          wt(true);
          try {
            u2();
          } finally {
            wt(false);
          }
        }
      }
      return t.memoizedState = t.baseState = l2, t.queue = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Rt2, lastRenderedState: l2 }, t;
    }
    function fo(l2, t, u2, a2) {
      return l2.baseState = u2, c0(l2, Z2, typeof a2 == "function" ? a2 : Rt2);
    }
    function lg(l2, t, u2, a2, n3) {
      if (bf(l2)) throw Error(E2(485));
      if (l2 = t.action, l2 !== null) {
        var e = { payload: n3, action: l2, next: null, isTransition: true, status: "pending", value: null, reason: null, listeners: [], then: function(f3) {
          e.listeners.push(f3);
        } };
        A2.T !== null ? u2(true) : e.isTransition = false, a2(e), u2 = t.pending, u2 === null ? (e.next = t.pending = e, co(t, e)) : (e.next = u2.next, t.pending = u2.next = e);
      }
    }
    function co(l2, t) {
      var u2 = t.action, a2 = t.payload, n3 = l2.state;
      if (t.isTransition) {
        var e = A2.T, f3 = {};
        f3.types = e !== null ? e.types : null, A2.T = f3;
        try {
          var c2 = u2(n3, a2), i3 = A2.S;
          i3 !== null && i3(f3, c2), W1(l2, t, c2);
        } catch (y) {
          Ic(l2, t, y);
        } finally {
          e !== null && f3.types !== null && (e.types = f3.types), A2.T = e;
        }
      } else try {
        e = u2(n3, a2), W1(l2, t, e);
      } catch (y) {
        Ic(l2, t, y);
      }
    }
    function W1(l2, t, u2) {
      u2 !== null && typeof u2 == "object" && typeof u2.then == "function" ? u2.then(function(a2) {
        F1(l2, t, a2);
      }, function(a2) {
        return Ic(l2, t, a2);
      }) : F1(l2, t, u2);
    }
    function F1(l2, t, u2) {
      t.status = "fulfilled", t.value = u2, io(t), l2.state = u2, t = l2.pending, t !== null && (u2 = t.next, u2 === t ? l2.pending = null : (u2 = u2.next, t.next = u2, co(l2, u2)));
    }
    function Ic(l2, t, u2) {
      var a2 = l2.pending;
      if (l2.pending = null, a2 !== null) {
        a2 = a2.next;
        do
          t.status = "rejected", t.reason = u2, io(t), t = t.next;
        while (t !== a2);
      }
      l2.action = null;
    }
    function io(l2) {
      l2 = l2.listeners;
      for (var t = 0; t < l2.length; t++) (0, l2[t])();
    }
    function vo(l2, t) {
      return t;
    }
    function $1(l2, t) {
      if (U) {
        var u2 = x.formState;
        if (u2 !== null) {
          l: {
            var a2 = M;
            if (U) {
              if (J) {
                t: {
                  for (var n3 = J, e = Il; n3.nodeType !== 8; ) {
                    if (!e) {
                      n3 = null;
                      break t;
                    }
                    if (n3 = kl(n3.nextSibling), n3 === null) {
                      n3 = null;
                      break t;
                    }
                  }
                  e = n3.data, n3 = e === "F!" || e === "F" ? n3 : null;
                }
                if (n3) {
                  J = kl(n3.nextSibling), a2 = n3.data === "F!";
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
      return u2 = Al(), u2.memoizedState = u2.baseState = t, a2 = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: vo, lastRenderedState: t }, u2.queue = a2, u2 = Do.bind(null, M, a2), a2.dispatch = u2, a2 = $c(false), e = m0.bind(null, M, false, a2.queue), a2 = Al(), n3 = { state: t, dispatch: null, action: l2, pending: null }, a2.queue = n3, u2 = lg.bind(null, M, n3, e, u2), n3.dispatch = u2, a2.memoizedState = l2, [t, u2, false];
    }
    function I1(l2) {
      var t = P2();
      return yo(t, Z2, l2);
    }
    function yo(l2, t, u2) {
      if (t = c0(l2, t, vo)[0], l2 = be2(Rt2)[0], typeof t == "object" && t !== null && typeof t.then == "function") try {
        var a2 = Xn(t);
      } catch (f3) {
        throw f3 === qa ? Tf : f3;
      }
      else a2 = t;
      t = P2();
      var n3 = t.queue, e = n3.dispatch;
      return u2 !== t.memoizedState && (M.flags |= 2048, Oa(9, { destroy: void 0 }, tg.bind(null, n3, u2), null)), [a2, e, l2];
    }
    function tg(l2, t) {
      l2.action = t;
    }
    function k1(l2) {
      var t = P2(), u2 = Z2;
      if (u2 !== null) return yo(t, u2, l2);
      P2(), t = t.memoizedState, u2 = P2();
      var a2 = u2.queue.dispatch;
      return u2.memoizedState = l2, [t, a2, false];
    }
    function Oa(l2, t, u2, a2) {
      return l2 = { tag: l2, create: u2, deps: a2, inst: t, next: null }, t = M.updateQueue, t === null && (t = Ef(), M.updateQueue = t), u2 = t.lastEffect, u2 === null ? t.lastEffect = l2.next = l2 : (a2 = u2.next, u2.next = l2, l2.next = a2, t.lastEffect = l2), l2;
    }
    function oo() {
      return P2().memoizedState;
    }
    function Oe2(l2, t, u2, a2) {
      var n3 = Al();
      M.flags |= l2, n3.memoizedState = Oa(1 | t, { destroy: void 0 }, u2, a2 === void 0 ? null : a2);
    }
    function zf(l2, t, u2, a2) {
      var n3 = P2();
      a2 = a2 === void 0 ? null : a2;
      var e = n3.memoizedState.inst;
      Z2 !== null && a2 !== null && t0(a2, Z2.memoizedState.deps) ? n3.memoizedState = Oa(t, e, u2, a2) : (M.flags |= l2, n3.memoizedState = Oa(1 | t, e, u2, a2));
    }
    function P1(l2, t) {
      Oe2(8390656, 8, l2, t);
    }
    function i0(l2, t) {
      zf(2048, 8, l2, t);
    }
    function ug(l2) {
      M.flags |= 4;
      var t = M.updateQueue;
      if (t === null) t = Ef(), M.updateQueue = t, t.events = [l2];
      else {
        var u2 = t.events;
        u2 === null ? t.events = [l2] : u2.push(l2);
      }
    }
    function mo(l2) {
      var t = P2().memoizedState;
      return ug({ ref: t, nextImpl: l2 }), function() {
        if ((B2 & 2) !== 0) throw Error(E2(440));
        return t.impl.apply(void 0, arguments);
      };
    }
    function ho(l2, t) {
      return zf(4, 2, l2, t);
    }
    function go(l2, t) {
      return zf(4, 4, l2, t);
    }
    function So(l2, t) {
      if (typeof t == "function") {
        l2 = l2();
        var u2 = t(l2);
        return function() {
          typeof u2 == "function" ? u2() : t(null);
        };
      }
      if (t != null) return l2 = l2(), t.current = l2, function() {
        t.current = null;
      };
    }
    function To(l2, t, u2) {
      u2 = u2 != null ? u2.concat([l2]) : null, zf(4, 4, So.bind(null, t, l2), u2);
    }
    function v0() {
    }
    function Eo(l2, t) {
      var u2 = P2();
      t = t === void 0 ? null : t;
      var a2 = u2.memoizedState;
      return t !== null && t0(t, a2[1]) ? a2[0] : (u2.memoizedState = [l2, t], l2);
    }
    function so(l2, t) {
      var u2 = P2();
      t = t === void 0 ? null : t;
      var a2 = u2.memoizedState;
      if (t !== null && t0(t, a2[1])) return a2[0];
      if (a2 = l2(), Yu) {
        wt(true);
        try {
          l2();
        } finally {
          wt(false);
        }
      }
      return u2.memoizedState = [a2, t], a2;
    }
    function y0(l2, t, u2) {
      return u2 === void 0 || (Ht & 1073741824) !== 0 && (R & 261930) === 0 ? l2.memoizedState = t : (l2.memoizedState = u2, l2 = om(), M.lanes |= l2, du |= l2, u2);
    }
    function zo(l2, t, u2, a2) {
      return xl(u2, t) ? u2 : ou.current !== null ? (l2 = y0(l2, u2, a2), xl(l2, t) || (al = true), l2) : (Ht & 106) === 0 || (Ht & 1073741824) !== 0 && (R & 261930) === 0 ? (al = true, l2.memoizedState = u2) : (l2 = om(), M.lanes |= l2, du |= l2, t);
    }
    function bo(l2, t, u2, a2, n3) {
      var e = G2.p;
      G2.p = e !== 0 && 8 > e ? e : 8;
      var f3 = A2.T, c2 = {};
      c2.types = f3 !== null ? f3.types : null, A2.T = c2, m0(l2, false, t, u2);
      try {
        var i3 = n3(), y = A2.S;
        if (y !== null && y(c2, i3), i3 !== null && typeof i3 == "object" && typeof i3.then == "function") {
          var g2 = Ih(i3, a2);
          cn(l2, t, g2, Zl(l2));
        } else cn(l2, t, a2, Zl(l2));
      } catch (T) {
        cn(l2, t, { then: function() {
        }, status: "rejected", reason: T }, Zl());
      } finally {
        G2.p = e, f3 !== null && c2.types !== null && (f3.types = c2.types), A2.T = f3;
      }
    }
    function ag() {
    }
    function kc(l2, t, u2, a2) {
      if (l2.tag !== 5) throw Error(E2(476));
      var n3 = Oo(l2).queue;
      bo(l2, n3, t, _u, u2 === null ? ag : function() {
        return _o(l2), u2(a2);
      });
    }
    function Oo(l2) {
      var t = l2.memoizedState;
      if (t !== null) return t;
      t = { memoizedState: _u, baseState: _u, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Rt2, lastRenderedState: _u }, next: null };
      var u2 = {};
      return t.next = { memoizedState: u2, baseState: u2, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Rt2, lastRenderedState: u2 }, next: null }, l2.memoizedState = t, l2 = l2.alternate, l2 !== null && (l2.memoizedState = t), t;
    }
    function _o(l2) {
      var t = Oo(l2);
      t.next === null && (t = l2.alternate.memoizedState), cn(l2, t.next.queue, {}, Zl());
    }
    function o0() {
      return dl(ra);
    }
    function Ao() {
      return P2().memoizedState;
    }
    function No() {
      return P2().memoizedState;
    }
    function ng(l2) {
      for (var t = l2.return; t !== null; ) {
        switch (t.tag) {
          case 24:
          case 3:
            var u2 = Zl();
            l2 = tu(u2);
            var a2 = uu(t, l2, u2);
            a2 !== null && (Cl(a2, t, u2), nn(a2, t, u2)), t = { cache: Fi() }, l2.payload = t;
            return;
        }
        t = t.return;
      }
    }
    function eg(l2, t, u2) {
      var a2 = Zl();
      u2 = { lane: a2, revertLane: 0, gesture: null, action: u2, hasEagerState: false, eagerState: null, next: null }, bf(l2) ? Mo(t, u2) : (u2 = Ji(l2, t, u2, a2), u2 !== null && (Cl(u2, l2, a2), Uo(u2, t, a2)));
    }
    function Do(l2, t, u2) {
      var a2 = Zl();
      cn(l2, t, u2, a2);
    }
    function cn(l2, t, u2, a2) {
      var n3 = { lane: a2, revertLane: 0, gesture: null, action: u2, hasEagerState: false, eagerState: null, next: null };
      if (bf(l2)) Mo(t, n3);
      else {
        var e = l2.alternate;
        if (l2.lanes === 0 && (e === null || e.lanes === 0) && (e = t.lastRenderedReducer, e !== null)) try {
          var f3 = t.lastRenderedState, c2 = e(f3, u2);
          if (n3.hasEagerState = true, n3.eagerState = c2, xl(c2, f3)) return gf(l2, t, n3, 0), x === null && hf(), false;
        } catch {
        }
        if (u2 = Ji(l2, t, n3, a2), u2 !== null) return Cl(u2, l2, a2), Uo(u2, t, a2), true;
      }
      return false;
    }
    function m0(l2, t, u2, a2) {
      if (a2 = { lane: 2, revertLane: _0(), gesture: null, action: a2, hasEagerState: false, eagerState: null, next: null }, bf(l2)) {
        if (t) throw Error(E2(479));
      } else t = Ji(l2, u2, a2, 2), t !== null && Cl(t, l2, 2);
    }
    function bf(l2) {
      var t = l2.alternate;
      return l2 === M || t !== null && t === M;
    }
    function Mo(l2, t) {
      ha = Je2 = true;
      var u2 = l2.pending;
      u2 === null ? t.next = t : (t.next = u2.next, u2.next = t), l2.pending = t;
    }
    function Uo(l2, t, u2) {
      if ((u2 & 4194048) !== 0) {
        var a2 = t.lanes;
        a2 &= l2.pendingLanes, u2 |= a2, t.lanes = u2, oy(l2, u2);
      }
    }
    var We2 = { readContext: dl, use: sf, useCallback: I2, useContext: I2, useEffect: I2, useImperativeHandle: I2, useLayoutEffect: I2, useInsertionEffect: I2, useMemo: I2, useReducer: I2, useRef: I2, useState: I2, useDebugValue: I2, useDeferredValue: I2, useTransition: I2, useSyncExternalStore: I2, useId: I2, useHostTransitionStatus: I2, useFormState: I2, useActionState: I2, useOptimistic: I2, useMemoCache: I2, useCacheRefresh: I2, useEffectEvent: I2 }, ro = { readContext: dl, use: sf, useCallback: function(l2, t) {
      return Al().memoizedState = [l2, t === void 0 ? null : t], l2;
    }, useContext: dl, useEffect: P1, useImperativeHandle: function(l2, t, u2) {
      u2 = u2 != null ? u2.concat([l2]) : null, Oe2(4194308, 4, So.bind(null, t, l2), u2);
    }, useLayoutEffect: function(l2, t) {
      return Oe2(4194308, 4, l2, t);
    }, useInsertionEffect: function(l2, t) {
      Oe2(4, 2, l2, t);
    }, useMemo: function(l2, t) {
      var u2 = Al();
      t = t === void 0 ? null : t;
      var a2 = l2();
      if (Yu) {
        wt(true);
        try {
          l2();
        } finally {
          wt(false);
        }
      }
      return u2.memoizedState = [a2, t], a2;
    }, useReducer: function(l2, t, u2) {
      var a2 = Al();
      if (u2 !== void 0) {
        var n3 = u2(t);
        if (Yu) {
          wt(true);
          try {
            u2(t);
          } finally {
            wt(false);
          }
        }
      } else n3 = t;
      return a2.memoizedState = a2.baseState = n3, l2 = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: l2, lastRenderedState: n3 }, a2.queue = l2, l2 = l2.dispatch = eg.bind(null, M, l2), [a2.memoizedState, l2];
    }, useRef: function(l2) {
      var t = Al();
      return l2 = { current: l2 }, t.memoizedState = l2;
    }, useState: function(l2) {
      l2 = $c(l2);
      var t = l2.queue, u2 = Do.bind(null, M, t);
      return t.dispatch = u2, [l2.memoizedState, u2];
    }, useDebugValue: v0, useDeferredValue: function(l2, t) {
      var u2 = Al();
      return y0(u2, l2, t);
    }, useTransition: function() {
      var l2 = $c(false);
      return l2 = bo.bind(null, M, l2.queue, true, false), Al().memoizedState = l2, [false, l2];
    }, useSyncExternalStore: function(l2, t, u2) {
      var a2 = M, n3 = Al();
      if (U) {
        if (u2 === void 0) throw Error(E2(407));
        u2 = u2();
      } else {
        if (u2 = t(), x === null) throw Error(E2(349));
        (R & 127) !== 0 || to(a2, t, u2);
      }
      n3.memoizedState = u2;
      var e = { value: u2, getSnapshot: t };
      return n3.queue = e, P1(ao.bind(null, a2, e, l2), [l2]), a2.flags |= 2048, Oa(9, { destroy: void 0 }, uo.bind(null, a2, e, u2, t), null), u2;
    }, useId: function() {
      var l2 = Al(), t = x.identifierPrefix;
      if (U) {
        var u2 = St, a2 = gt2;
        u2 = (a2 & ~(1 << 32 - Vl(a2) - 1)).toString(32) + u2, t = "_" + t + "R_" + u2, u2 = we2++, 0 < u2 && (t += "H" + u2.toString(32)), t += "_";
      } else u2 = kh++, t = "_" + t + "r_" + u2.toString(32) + "_";
      return l2.memoizedState = t;
    }, useHostTransitionStatus: o0, useFormState: $1, useActionState: $1, useOptimistic: function(l2) {
      var t = Al();
      t.memoizedState = t.baseState = l2;
      var u2 = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: null, lastRenderedState: null };
      return t.queue = u2, t = m0.bind(null, M, true, u2), u2.dispatch = t, [l2, t];
    }, useMemoCache: f0, useCacheRefresh: function() {
      return Al().memoizedState = ng.bind(null, M);
    }, useEffectEvent: function(l2) {
      var t = Al(), u2 = { impl: l2 };
      return t.memoizedState = u2, function() {
        if ((B2 & 2) !== 0) throw Error(E2(440));
        return u2.impl.apply(void 0, arguments);
      };
    } }, Co = { readContext: dl, use: sf, useCallback: Eo, useContext: dl, useEffect: i0, useImperativeHandle: To, useInsertionEffect: ho, useLayoutEffect: go, useMemo: so, useReducer: be2, useRef: oo, useState: function() {
      return be2(Rt2);
    }, useDebugValue: v0, useDeferredValue: function(l2, t) {
      var u2 = P2();
      return zo(u2, Z2.memoizedState, l2, t);
    }, useTransition: function() {
      var l2 = be2(Rt2)[0], t = P2().memoizedState;
      return [typeof l2 == "boolean" ? l2 : Xn(l2), t];
    }, useSyncExternalStore: lo, useId: Ao, useHostTransitionStatus: o0, useFormState: I1, useActionState: I1, useOptimistic: function(l2, t) {
      var u2 = P2();
      return fo(u2, Z2, l2, t);
    }, useMemoCache: f0, useCacheRefresh: No, useEffectEvent: mo }, fg = { readContext: dl, use: sf, useCallback: Eo, useContext: dl, useEffect: i0, useImperativeHandle: To, useInsertionEffect: ho, useLayoutEffect: go, useMemo: so, useReducer: ic, useRef: oo, useState: function() {
      return ic(Rt2);
    }, useDebugValue: v0, useDeferredValue: function(l2, t) {
      var u2 = P2();
      return Z2 === null ? y0(u2, l2, t) : zo(u2, Z2.memoizedState, l2, t);
    }, useTransition: function() {
      var l2 = ic(Rt2)[0], t = P2().memoizedState;
      return [typeof l2 == "boolean" ? l2 : Xn(l2), t];
    }, useSyncExternalStore: lo, useId: Ao, useHostTransitionStatus: o0, useFormState: k1, useActionState: k1, useOptimistic: function(l2, t) {
      var u2 = P2();
      return Z2 !== null ? fo(u2, Z2, l2, t) : (u2.baseState = l2, [l2, u2.queue.dispatch]);
    }, useMemoCache: f0, useCacheRefresh: No, useEffectEvent: mo };
    function vc(l2, t, u2, a2) {
      t = l2.memoizedState, u2 = u2(a2, t), u2 = u2 == null ? t : L({}, t, u2), l2.memoizedState = u2, l2.lanes === 0 && (l2.updateQueue.baseState = u2);
    }
    var Pc = { enqueueSetState: function(l2, t, u2) {
      l2 = l2._reactInternals;
      var a2 = Zl(), n3 = tu(a2);
      n3.payload = t, u2 != null && (n3.callback = u2), t = uu(l2, n3, a2), t !== null && (Cl(t, l2, a2), nn(t, l2, a2));
    }, enqueueReplaceState: function(l2, t, u2) {
      l2 = l2._reactInternals;
      var a2 = Zl(), n3 = tu(a2);
      n3.tag = 1, n3.payload = t, u2 != null && (n3.callback = u2), t = uu(l2, n3, a2), t !== null && (Cl(t, l2, a2), nn(t, l2, a2));
    }, enqueueForceUpdate: function(l2, t) {
      l2 = l2._reactInternals;
      var u2 = Zl(), a2 = tu(u2);
      a2.tag = 2, t != null && (a2.callback = t), t = uu(l2, a2, u2), t !== null && (Cl(t, l2, u2), nn(t, l2, u2));
    } };
    function lv(l2, t, u2, a2, n3, e, f3) {
      return l2 = l2.stateNode, typeof l2.shouldComponentUpdate == "function" ? l2.shouldComponentUpdate(a2, e, f3) : t.prototype && t.prototype.isPureReactComponent ? !Tn2(u2, a2) || !Tn2(n3, e) : true;
    }
    function tv(l2, t, u2, a2) {
      l2 = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(u2, a2), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(u2, a2), t.state !== l2 && Pc.enqueueReplaceState(t, t.state, null);
    }
    function qu(l2, t) {
      var u2 = t;
      if ("ref" in t) {
        u2 = {};
        for (var a2 in t) a2 !== "ref" && (u2[a2] = t[a2]);
      }
      if (l2 = l2.defaultProps) {
        u2 === t && (u2 = L({}, u2));
        for (var n3 in l2) u2[n3] === void 0 && (u2[n3] = l2[n3]);
      }
      return u2;
    }
    function Ho(l2) {
      Qe2(l2);
    }
    function Ro(l2) {
      console.error(l2);
    }
    function Yo(l2) {
      Qe2(l2);
    }
    function Fe2(l2, t) {
      try {
        var u2 = l2.onUncaughtError;
        u2(t.value, { componentStack: t.stack });
      } catch (a2) {
        setTimeout(function() {
          throw a2;
        });
      }
    }
    function uv(l2, t, u2) {
      try {
        var a2 = l2.onCaughtError;
        a2(u2.value, { componentStack: u2.stack, errorBoundary: t.tag === 1 ? t.stateNode : null });
      } catch (n3) {
        setTimeout(function() {
          throw n3;
        });
      }
    }
    function li(l2, t, u2) {
      return u2 = tu(u2), u2.tag = 3, u2.payload = { element: null }, u2.callback = function() {
        Fe2(l2, t);
      }, u2;
    }
    function qo(l2) {
      return l2 = tu(l2), l2.tag = 3, l2;
    }
    function Bo(l2, t, u2, a2) {
      var n3 = u2.type.getDerivedStateFromError;
      if (typeof n3 == "function") {
        var e = a2.value;
        l2.payload = function() {
          return n3(e);
        }, l2.callback = function() {
          uv(t, u2, a2);
        };
      }
      var f3 = u2.stateNode;
      f3 !== null && typeof f3.componentDidCatch == "function" && (l2.callback = function() {
        uv(t, u2, a2), typeof n3 != "function" && (eu === null ? eu = /* @__PURE__ */ new Set([this]) : eu.add(this));
        var c2 = a2.stack;
        this.componentDidCatch(a2.value, { componentStack: c2 !== null ? c2 : "" });
      });
    }
    function cg(l2, t, u2, a2, n3) {
      if (u2.flags |= 32768, a2 !== null && typeof a2 == "object" && typeof a2.then == "function") {
        if (t = u2.alternate, t !== null && ru(t, u2, n3, true), u2 = Tl.current, u2 !== null) {
          switch (u2.tag) {
            case 31:
            case 13:
            case 19:
              return zl === null ? af() : u2.alternate === null && k2 === 0 && (k2 = 3), u2.flags &= -257, u2.flags |= 65536, u2.lanes = n3, a2 === Le2 ? u2.flags |= 16384 : (t = u2.updateQueue, t === null ? u2.updateQueue = /* @__PURE__ */ new Set([a2]) : t.add(a2), Sc(l2, a2, n3)), false;
            case 22:
              return u2.flags |= 65536, a2 === Le2 ? u2.flags |= 16384 : (t = u2.updateQueue, t === null ? (t = { transitions: null, markerInstances: null, retryQueue: /* @__PURE__ */ new Set([a2]) }, u2.updateQueue = t) : (u2 = t.retryQueue, u2 === null ? t.retryQueue = /* @__PURE__ */ new Set([a2]) : u2.add(a2)), Sc(l2, a2, n3)), false;
          }
          throw Error(E2(435, u2.tag));
        }
        return Sc(l2, a2, n3), af(), false;
      }
      if (U) return t = Tl.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = n3, a2 !== xc && (l2 = Error(E2(422), { cause: a2 }), sn($l(l2, u2)))) : (a2 !== xc && (t = Error(E2(423), { cause: a2 }), sn($l(t, u2))), l2 = l2.current.alternate, l2.flags |= 65536, n3 &= -n3, l2.lanes |= n3, a2 = $l(a2, u2), n3 = li(l2.stateNode, a2, n3), cc(l2, n3), k2 !== 4 && (k2 = 2)), false;
      var e = Error(E2(520), { cause: a2 });
      if (e = $l(e, u2), mn === null ? mn = [e] : mn.push(e), k2 !== 4 && (k2 = 2), t === null) return true;
      a2 = $l(a2, u2), u2 = t;
      do {
        switch (u2.tag) {
          case 3:
            return u2.flags |= 65536, l2 = n3 & -n3, u2.lanes |= l2, l2 = li(u2.stateNode, a2, l2), cc(u2, l2), false;
          case 1:
            if (t = u2.type, e = u2.stateNode, (u2.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || e !== null && typeof e.componentDidCatch == "function" && (eu === null || !eu.has(e)))) return u2.flags |= 65536, n3 &= -n3, u2.lanes |= n3, n3 = qo(n3), Bo(n3, l2, u2, a2), cc(u2, n3), false;
            break;
          case 22:
            if (u2.memoizedState !== null) return u2.flags |= 65536, false;
        }
        u2 = u2.return;
      } while (u2 !== null);
      return false;
    }
    var d0 = Error(E2(461)), al = false;
    function nl(l2, t, u2, a2) {
      t.child = l2 === null ? Wy(t, null, u2, a2) : Ru(t, l2.child, u2, a2);
    }
    function av(l2, t, u2, a2, n3) {
      u2 = u2.render;
      var e = t.ref;
      if ("ref" in a2) {
        var f3 = {};
        for (var c2 in a2) c2 !== "ref" && (f3[c2] = a2[c2]);
      } else f3 = a2;
      return Cu(t), a2 = u0(l2, t, u2, f3, e, n3), c2 = a0(), l2 !== null && !al ? (n0(l2, t, n3), Yt(l2, t, n3)) : (U && c2 && Sf(t), t.flags |= 1, nl(l2, t, a2, n3), t.child);
    }
    function nv(l2, t, u2, a2, n3) {
      if (l2 === null) {
        var e = u2.type;
        return typeof e == "function" && !wi(e) && e.defaultProps === void 0 && u2.compare === null ? (t.tag = 15, t.type = e, Go(l2, t, e, a2, n3)) : (l2 = Ee2(u2.type, null, a2, t, t.mode, n3), l2.ref = t.ref, l2.return = t, t.child = l2);
      }
      if (e = l2.child, !g0(l2, n3)) {
        var f3 = e.memoizedProps;
        if (u2 = u2.compare, u2 = u2 !== null ? u2 : Tn2, u2(f3, a2) && l2.ref === t.ref) return Yt(l2, t, n3);
      }
      return t.flags |= 1, l2 = Mt2(e, a2), l2.ref = t.ref, l2.return = t, t.child = l2;
    }
    function Go(l2, t, u2, a2, n3) {
      if (l2 !== null) {
        var e = l2.memoizedProps;
        if (Tn2(e, a2) && l2.ref === t.ref) if (al = false, t.pendingProps = a2 = e, g0(l2, n3)) (l2.flags & 131072) !== 0 && (al = true);
        else return t.lanes = l2.lanes, Yt(l2, t, n3);
      }
      return ti(l2, t, u2, a2, n3);
    }
    function Xo(l2, t, u2, a2) {
      var n3 = a2.children, e = l2 !== null ? l2.memoizedState : null;
      if (l2 === null && t.stateNode === null && (t.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), a2.mode === "hidden") {
        if ((t.flags & 128) !== 0) {
          if (e = e !== null ? e.baseLanes | u2 : u2, l2 !== null) {
            for (a2 = t.child = l2.child, n3 = 0; a2 !== null; ) n3 = n3 | a2.lanes | a2.childLanes, a2 = a2.sibling;
            a2 = n3 & ~e;
          } else a2 = 0, t.child = null;
          return ev(l2, t, e, u2, a2);
        }
        if ((u2 & 536870912) !== 0) t.memoizedState = { baseLanes: 0, cachePool: null }, l2 !== null && ze(t, e !== null ? e.cachePool : null), e !== null ? w1(t, e) : Wc(), Iy(t);
        else return a2 = t.lanes = 536870912, ev(l2, t, e !== null ? e.baseLanes | u2 : u2, u2, a2);
      } else e !== null ? (ze(t, e.cachePool), w1(t, e), nu(), t.memoizedState = null) : (l2 !== null && ze(t, null), Wc(), nu());
      return nl(l2, t, n3, u2), t.child;
    }
    function vn(l2, t) {
      return l2 !== null && l2.tag === 22 || t.stateNode !== null || (t.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), t.sibling;
    }
    function ev(l2, t, u2, a2, n3) {
      var e = $i();
      return e = e === null ? null : { parent: ul._currentValue, pool: e }, t.memoizedState = { baseLanes: u2, cachePool: e }, l2 !== null && ze(t, null), Wc(), Iy(t), l2 !== null && ru(l2, t, a2, true), t.childLanes = n3, null;
    }
    function _e2(l2, t) {
      return t = Of({ mode: t.mode, children: t.children }, l2.mode), t.ref = l2.ref, l2.child = t, t.return = l2, t;
    }
    function fv(l2, t, u2) {
      return Ru(t, l2.child, null, u2), l2 = _e2(t, t.pendingProps), l2.flags |= 2, Bl(t), t.memoizedState = null, l2;
    }
    function ig(l2, t, u2) {
      var a2 = t.pendingProps, n3 = (t.flags & 128) !== 0;
      if (t.flags &= -129, l2 === null) {
        if (U) {
          if (a2.mode === "hidden") return l2 = _e2(t, a2), t.lanes = 536870912, l2.memoizedState = { baseLanes: 0, cachePool: null }, vn(null, l2);
          if (Fc(t), (l2 = J) ? (l2 = Xm(l2, Il), l2 = l2 !== null && l2.data === "&" ? l2 : null, l2 !== null && (t.memoizedState = { dehydrated: l2, treeContext: vu !== null ? { id: gt2, overflow: St } : null, retryLane: 536870912, hydrationErrors: null }, u2 = Zy(l2), u2.return = t, t.child = u2, yl = t, J = null)) : l2 = null, l2 === null) throw yu(t);
          return t.lanes = 536870912, null;
        }
        return _e2(t, a2);
      }
      var e = l2.memoizedState;
      if (e !== null) {
        var f3 = e.dehydrated;
        if (Fc(t), n3) if (t.flags & 256) t.flags &= -257, t = fv(l2, t, u2);
        else if (t.memoizedState !== null) t.child = l2.child, t.flags |= 128, t = null;
        else throw Error(E2(558));
        else if (al || ru(l2, t, u2, false), n3 = (u2 & l2.childLanes) !== 0, al || n3) {
          if (ou.current === null) {
            if (a2 = x, a2 !== null && (f3 = my(a2, u2), f3 !== 0 && f3 !== e.retryLane)) throw e.retryLane = f3, ju(l2, f3), Cl(a2, l2, f3), d0;
            af();
          }
          t = fv(l2, t, u2);
        } else l2 = e.treeContext, J = kl(f3.nextSibling), yl = t, U = true, lu = null, Il = false, l2 !== null && Ly(t, l2), t = _e2(t, a2), t.flags |= 134221824;
        return t;
      }
      return l2 = Mt2(l2.child, { mode: a2.mode, children: a2.children }), l2.ref = t.ref, t.child = l2, l2.return = t, l2;
    }
    function Wu(l2, t) {
      var u2 = t.ref;
      if (u2 === null) l2 !== null && l2.ref !== null && (t.flags |= 4194816);
      else {
        if (typeof u2 != "function" && typeof u2 != "object") throw Error(E2(284));
        (l2 === null || l2.ref !== u2) && (t.flags |= 4194816);
      }
    }
    function ti(l2, t, u2, a2, n3) {
      return Cu(t), u2 = u0(l2, t, u2, a2, void 0, n3), a2 = a0(), l2 !== null && !al ? (n0(l2, t, n3), Yt(l2, t, n3)) : (U && a2 && Sf(t), t.flags |= 1, nl(l2, t, u2, n3), t.child);
    }
    function cv(l2, t, u2, a2, n3, e) {
      return Cu(t), t.updateQueue = null, u2 = Py(t, a2, u2, n3), ky(l2), a2 = a0(), l2 !== null && !al ? (n0(l2, t, e), Yt(l2, t, e)) : (U && a2 && Sf(t), t.flags |= 1, nl(l2, t, u2, e), t.child);
    }
    function iv(l2, t, u2, a2, n3) {
      if (Cu(t), t.stateNode === null) {
        var e = ea, f3 = u2.contextType;
        typeof f3 == "object" && f3 !== null && (e = dl(f3)), e = new u2(a2, e), t.memoizedState = e.state !== null && e.state !== void 0 ? e.state : null, e.updater = Pc, t.stateNode = e, e._reactInternals = t, e = t.stateNode, e.props = a2, e.state = t.memoizedState, e.refs = {}, ki(t), f3 = u2.contextType, e.context = typeof f3 == "object" && f3 !== null ? dl(f3) : ea, e.state = t.memoizedState, f3 = u2.getDerivedStateFromProps, typeof f3 == "function" && (vc(t, u2, f3, a2), e.state = t.memoizedState), typeof u2.getDerivedStateFromProps == "function" || typeof e.getSnapshotBeforeUpdate == "function" || typeof e.UNSAFE_componentWillMount != "function" && typeof e.componentWillMount != "function" || (f3 = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), f3 !== e.state && Pc.enqueueReplaceState(e, e.state, null), fn(t, a2, e, n3), en(), e.state = t.memoizedState), typeof e.componentDidMount == "function" && (t.flags |= 4194308), a2 = true;
      } else if (l2 === null) {
        e = t.stateNode;
        var c2 = t.memoizedProps, i3 = qu(u2, c2);
        e.props = i3;
        var y = e.context, g2 = u2.contextType;
        f3 = ea, typeof g2 == "object" && g2 !== null && (f3 = dl(g2));
        var T = u2.getDerivedStateFromProps;
        g2 = typeof T == "function" || typeof e.getSnapshotBeforeUpdate == "function", c2 = t.pendingProps !== c2, g2 || typeof e.UNSAFE_componentWillReceiveProps != "function" && typeof e.componentWillReceiveProps != "function" || (c2 || y !== f3) && tv(t, e, a2, f3), Kt = false;
        var o2 = t.memoizedState;
        e.state = o2, fn(t, a2, e, n3), en(), y = t.memoizedState, c2 || o2 !== y || Kt ? (typeof T == "function" && (vc(t, u2, T, a2), y = t.memoizedState), (i3 = Kt || lv(t, u2, i3, a2, o2, y, f3)) ? (g2 || typeof e.UNSAFE_componentWillMount != "function" && typeof e.componentWillMount != "function" || (typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount()), typeof e.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof e.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a2, t.memoizedState = y), e.props = a2, e.state = y, e.context = f3, a2 = i3) : (typeof e.componentDidMount == "function" && (t.flags |= 4194308), a2 = false);
      } else {
        e = t.stateNode, Jc(l2, t), f3 = t.memoizedProps, g2 = qu(u2, f3), e.props = g2, T = t.pendingProps, o2 = e.context, y = u2.contextType, i3 = ea, typeof y == "object" && y !== null && (i3 = dl(y)), c2 = u2.getDerivedStateFromProps, (y = typeof c2 == "function" || typeof e.getSnapshotBeforeUpdate == "function") || typeof e.UNSAFE_componentWillReceiveProps != "function" && typeof e.componentWillReceiveProps != "function" || (f3 !== T || o2 !== i3) && tv(t, e, a2, i3), Kt = false, o2 = t.memoizedState, e.state = o2, fn(t, a2, e, n3), en();
        var h2 = t.memoizedState;
        f3 !== T || o2 !== h2 || Kt || l2 !== null && l2.dependencies !== null && xe(l2.dependencies) ? (typeof c2 == "function" && (vc(t, u2, c2, a2), h2 = t.memoizedState), (g2 = Kt || lv(t, u2, g2, a2, o2, h2, i3) || l2 !== null && l2.dependencies !== null && xe(l2.dependencies)) ? (y || typeof e.UNSAFE_componentWillUpdate != "function" && typeof e.componentWillUpdate != "function" || (typeof e.componentWillUpdate == "function" && e.componentWillUpdate(a2, h2, i3), typeof e.UNSAFE_componentWillUpdate == "function" && e.UNSAFE_componentWillUpdate(a2, h2, i3)), typeof e.componentDidUpdate == "function" && (t.flags |= 4), typeof e.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof e.componentDidUpdate != "function" || f3 === l2.memoizedProps && o2 === l2.memoizedState || (t.flags |= 4), typeof e.getSnapshotBeforeUpdate != "function" || f3 === l2.memoizedProps && o2 === l2.memoizedState || (t.flags |= 1024), t.memoizedProps = a2, t.memoizedState = h2), e.props = a2, e.state = h2, e.context = i3, a2 = g2) : (typeof e.componentDidUpdate != "function" || f3 === l2.memoizedProps && o2 === l2.memoizedState || (t.flags |= 4), typeof e.getSnapshotBeforeUpdate != "function" || f3 === l2.memoizedProps && o2 === l2.memoizedState || (t.flags |= 1024), a2 = false);
      }
      return e = a2, Wu(l2, t), a2 = (t.flags & 128) !== 0, e || a2 ? (e = t.stateNode, u2 = a2 && typeof u2.getDerivedStateFromError != "function" ? null : e.render(), t.flags |= 1, l2 !== null && a2 ? (t.child = Ru(t, l2.child, null, n3), t.child = Ru(t, null, u2, n3)) : nl(l2, t, u2, n3), t.memoizedState = e.state, l2 = t.child) : l2 = Yt(l2, t, n3), l2;
    }
    function vv(l2, t, u2, a2) {
      return Uu(), t.flags |= 256, nl(l2, t, u2, a2), t.child;
    }
    var ui = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
    function ai(l2) {
      return { baseLanes: l2, cachePool: Ky() };
    }
    function ni(l2, t, u2) {
      return l2 = l2 !== null ? l2.childLanes & ~u2 : 0, t && (l2 |= Xl), l2;
    }
    function Qo(l2, t, u2) {
      var a2 = t.pendingProps, n3 = false, e = (t.flags & 128) !== 0, f3;
      if ((f3 = e) || (f3 = l2 !== null && l2.memoizedState === null ? false : (gl.current & 2) !== 0), f3 && (n3 = true, t.flags &= -129), f3 = (t.flags & 32) !== 0, t.flags &= -33, l2 === null) {
        if (U) {
          if (n3 ? au(t) : nu(), (l2 = J) ? (l2 = Xm(l2, Il), l2 = l2 !== null && l2.data !== "&" ? l2 : null, l2 !== null && (t.memoizedState = { dehydrated: l2, treeContext: vu !== null ? { id: gt2, overflow: St } : null, retryLane: 536870912, hydrationErrors: null }, u2 = Zy(l2), u2.return = t, t.child = u2, yl = t, J = null)) : l2 = null, l2 === null) throw yu(t);
          return M0(l2) ? t.lanes = 32 : t.lanes = 536870912, null;
        }
        return e = a2.children, a2 = a2.fallback, n3 ? (nu(), n3 = t.mode, e = Of({ mode: "hidden", children: e }, n3), a2 = Au(a2, n3, u2, null), e.return = t, a2.return = t, e.sibling = a2, t.child = e, a2 = t.child, a2.memoizedState = ai(u2), a2.childLanes = ni(l2, f3, u2), t.memoizedState = ui, vn(null, a2)) : (au(t), h0(t, e));
      }
      var c2 = l2.memoizedState;
      if (c2 !== null) {
        var i3 = c2.dehydrated;
        if (i3 !== null) return vg(l2, t, e, f3, a2, i3, c2, u2);
      }
      return n3 ? (nu(), n3 = a2.fallback, e = t.mode, c2 = l2.child, i3 = c2.sibling, a2 = Mt2(c2, { mode: "hidden", children: a2.children }), a2.subtreeFlags = c2.subtreeFlags & 1206910976, i3 !== null ? n3 = Mt2(i3, n3) : (n3 = Au(n3, e, u2, null), n3.flags |= 2), n3.return = t, a2.return = t, a2.sibling = n3, t.child = a2, vn(null, a2), a2 = t.child, n3 = l2.child.memoizedState, n3 === null ? n3 = ai(u2) : (e = n3.cachePool, e !== null ? (c2 = ul._currentValue, e = e.parent !== c2 ? { parent: c2, pool: c2 } : e) : e = Ky(), n3 = { baseLanes: n3.baseLanes | u2, cachePool: e }), a2.memoizedState = n3, a2.childLanes = ni(l2, f3, u2), t.memoizedState = ui, vn(l2.child, a2)) : (au(t), u2 = l2.child, l2 = u2.sibling, u2 = Mt2(u2, { mode: "visible", children: a2.children }), u2.return = t, u2.sibling = null, l2 !== null && (f3 = t.deletions, f3 === null ? (t.deletions = [l2], t.flags |= 16) : f3.push(l2)), t.child = u2, t.memoizedState = null, u2);
    }
    function h0(l2, t) {
      return t = Of({ mode: "visible", children: t }, l2.mode), t.return = l2, l2.child = t;
    }
    function Of(l2, t) {
      return l2 = rl(22, l2, null, t), l2.lanes = 0, l2;
    }
    function ne(l2, t, u2) {
      return Ru(t, l2.child, null, u2), l2 = h0(t, t.pendingProps.children), l2.flags |= 2, t.memoizedState = null, l2;
    }
    function vg(l2, t, u2, a2, n3, e, f3, c2) {
      if (u2) return t.flags & 256 ? (au(t), t.flags &= -257, ne(l2, t, c2)) : t.memoizedState !== null ? (nu(), t.child = l2.child, t.flags |= 128, null) : (nu(), e = n3.fallback, f3 = t.mode, n3 = Of({ mode: "visible", children: n3.children }, f3), e = Au(e, f3, c2, null), e.flags |= 2, n3.return = t, e.return = t, n3.sibling = e, t.child = n3, Ru(t, l2.child, null, c2), n3 = t.child, n3.memoizedState = ai(c2), n3.childLanes = ni(l2, a2, c2), t.memoizedState = ui, vn(null, n3));
      if (au(t), M0(e)) {
        if (a2 = e.nextSibling && e.nextSibling.dataset, a2) var i3 = a2.dgst;
        return a2 = i3, a2 !== "" && (n3 = Error(E2(419)), n3.stack = "", n3.digest = a2, sn({ value: n3, source: null, stack: null })), ne(l2, t, c2);
      }
      if (al || ru(l2, t, c2, false), a2 = (c2 & l2.childLanes) !== 0, al || a2) {
        if (ou.current !== null) return ne(l2, t, c2);
        if (a2 = x, a2 !== null && (n3 = my(a2, c2), n3 !== 0 && n3 !== f3.retryLane)) throw f3.retryLane = n3, ju(l2, n3), Cl(a2, l2, n3), d0;
        return ri(e) || af(), ne(l2, t, c2);
      }
      return ri(e) ? (t.flags |= 192, t.child = l2.child, null) : (l2 = f3.treeContext, J = kl(e.nextSibling), yl = t, U = true, lu = null, Il = false, l2 !== null && Ly(t, l2), t = h0(t, n3.children), t.flags |= 134221824, t);
    }
    function yv(l2, t, u2) {
      l2.lanes |= t;
      var a2 = l2.alternate;
      a2 !== null && (a2.lanes |= t), se2(l2.return, t, u2);
    }
    function ov(l2) {
      for (var t = null; l2 !== null; ) {
        var u2 = l2.alternate;
        u2 !== null && Ke2(u2) === null && (t = l2), l2 = l2.sibling;
      }
      return t;
    }
    function ee2(l2, t, u2, a2, n3, e) {
      var f3 = l2.memoizedState;
      f3 === null ? l2.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: a2, tail: u2, tailMode: n3, treeForkCount: e } : (f3.isBackwards = t, f3.rendering = null, f3.renderingStartTime = 0, f3.last = a2, f3.tail = u2, f3.tailMode = n3, f3.treeForkCount = e);
    }
    function yc(l2) {
      var t = l2.child;
      for (l2.child = null; t !== null; ) {
        var u2 = t.sibling;
        t.sibling = l2.child, l2.child = t, t = u2;
      }
    }
    function ei(l2, t, u2) {
      var a2 = t.pendingProps, n3 = a2.revealOrder, e = a2.tail;
      a2 = a2.children;
      var f3 = gl.current;
      if (t.flags & 128) return bn(t, f3), null;
      var c2 = (f3 & 2) !== 0;
      if (c2 ? (f3 = f3 & 1 | 2, t.flags |= 128) : f3 &= 1, bn(t, f3), n3 === "backwards" && l2 !== null ? (yc(l2), nl(l2, t, a2, u2), yc(l2)) : nl(l2, t, a2, u2), a2 = U ? En : 0, !c2 && l2 !== null && (l2.flags & 128) !== 0) l: for (l2 = t.child; l2 !== null; ) {
        if (l2.tag === 13) l2.memoizedState !== null && yv(l2, u2, t);
        else if (l2.tag === 19) yv(l2, u2, t);
        else if (l2.child !== null) {
          l2.child.return = l2, l2 = l2.child;
          continue;
        }
        if (l2 === t) break l;
        for (; l2.sibling === null; ) {
          if (l2.return === null || l2.return === t) break l;
          l2 = l2.return;
        }
        l2.sibling.return = l2.return, l2 = l2.sibling;
      }
      switch (n3) {
        case "backwards":
          u2 = ov(t.child), u2 === null ? (n3 = t.child, t.child = null) : (n3 = u2.sibling, u2.sibling = null, yc(t)), ee2(t, true, n3, null, e, a2);
          break;
        case "unstable_legacy-backwards":
          for (u2 = null, n3 = t.child, t.child = null; n3 !== null; ) {
            if (l2 = n3.alternate, l2 !== null && Ke2(l2) === null) {
              t.child = n3;
              break;
            }
            l2 = n3.sibling, n3.sibling = u2, u2 = n3, n3 = l2;
          }
          ee2(t, true, u2, null, e, a2);
          break;
        case "together":
          ee2(t, false, null, null, void 0, a2);
          break;
        case "independent":
          t.memoizedState = null;
          break;
        default:
          u2 = ov(t.child), u2 === null ? (n3 = t.child, t.child = null) : (n3 = u2.sibling, u2.sibling = null), ee2(t, false, n3, u2, e, a2);
      }
      return t.child;
    }
    function mv(l2, t, u2) {
      var a2 = t.pendingProps;
      return Ft2(t, t.type, a2.value), nl(l2, t, a2.children, u2), t.child;
    }
    function Yt(l2, t, u2) {
      if (l2 !== null && (t.dependencies = l2.dependencies), du |= t.lanes, (u2 & t.childLanes) === 0) if (l2 !== null) {
        if (ru(l2, t, u2, false), (u2 & t.childLanes) === 0) return null;
      } else return null;
      if (l2 !== null && t.child !== l2.child) throw Error(E2(153));
      if (t.child !== null) {
        for (l2 = t.child, u2 = Mt2(l2, l2.pendingProps), t.child = u2, u2.return = t; l2.sibling !== null; ) l2 = l2.sibling, u2 = u2.sibling = Mt2(l2, l2.pendingProps), u2.return = t;
        u2.sibling = null;
      }
      return t.child;
    }
    function g0(l2, t) {
      return (l2.lanes & t) !== 0 ? true : (l2 = l2.dependencies, !!(l2 !== null && xe(l2)));
    }
    function yg(l2, t, u2) {
      switch (t.tag) {
        case 3:
          qe(t, t.stateNode.containerInfo), Ft2(t, ul, l2.memoizedState.cache), Uu();
          break;
        case 27:
        case 5:
          Rc(t);
          break;
        case 4:
          qe(t, t.stateNode.containerInfo);
          break;
        case 10:
          Ft2(t, t.type, t.memoizedProps.value);
          break;
        case 31:
          if (t.memoizedState !== null) return t.flags |= 128, Fc(t), null;
          break;
        case 13:
          var a2 = t.memoizedState;
          if (a2 !== null) {
            if (a2.dehydrated !== null) return au(t), t.flags |= 128, null;
            a2 = ru(l2, t, u2, false);
            var n3 = t.child.childLanes;
            return a2 || (u2 & n3) !== 0 ? Qo(l2, t, u2) : (au(t), l2 = Yt(l2, t, u2), l2 !== null ? l2.sibling : null);
          }
          au(t);
          break;
        case 19:
          if (t.flags & 128) return ei(l2, t, u2);
          if (n3 = (l2.flags & 128) !== 0, a2 = (u2 & t.childLanes) !== 0, a2 || (ru(l2, t, u2, false), a2 = (u2 & t.childLanes) !== 0), n3) {
            if (a2) return ei(l2, t, u2);
            t.flags |= 128;
          }
          if (n3 = t.memoizedState, n3 !== null && (n3.rendering = null, n3.tail = null, n3.lastEffect = null), bn(t, gl.current), a2) break;
          return null;
        case 22:
          return t.lanes = 0, Xo(l2, t, u2, t.pendingProps);
        case 24:
          Ft2(t, ul, l2.memoizedState.cache);
      }
      return Yt(l2, t, u2);
    }
    function jo(l2, t, u2) {
      if (l2 !== null) if (l2.memoizedProps !== t.pendingProps) al = true;
      else {
        if (!g0(l2, u2) && (t.flags & 128) === 0) return al = false, yg(l2, t, u2);
        al = (l2.flags & 131072) !== 0;
      }
      else al = false, U && (t.flags & 1048576) !== 0 && xy(t, En, t.index);
      switch (t.lanes = 0, t.tag) {
        case 16:
          l: {
            var a2 = t.pendingProps;
            if (l2 = su(t.elementType), t.type = l2, typeof l2 == "function") wi(l2) ? (a2 = qu(l2, a2), t.tag = 1, t = iv(null, t, l2, a2, u2)) : (t.tag = 0, t = ti(null, t, l2, a2, u2));
            else {
              if (l2 != null) {
                var n3 = l2.$$typeof;
                if (n3 === qi) {
                  t.tag = 11, t = av(null, t, l2, a2, u2);
                  break l;
                } else if (n3 === Bi) {
                  t.tag = 14, t = nv(null, t, l2, a2, u2);
                  break l;
                } else if (n3 === dt2) {
                  t.tag = 10, t.type = l2, t = mv(null, t, u2);
                  break l;
                }
              }
              throw t = Cc(l2) || l2, Error(E2(306, t, ""));
            }
          }
          return t;
        case 0:
          return ti(l2, t, t.type, t.pendingProps, u2);
        case 1:
          return a2 = t.type, n3 = qu(a2, t.pendingProps), iv(l2, t, a2, n3, u2);
        case 3:
          l: {
            if (qe(t, t.stateNode.containerInfo), l2 === null) throw Error(E2(387));
            a2 = t.pendingProps;
            var e = t.memoizedState;
            n3 = e.element, Jc(l2, t), fn(t, a2, null, u2);
            var f3 = t.memoizedState;
            if (a2 = f3.cache, Ft2(t, ul, a2), a2 !== e.cache && pc(t, [ul], u2, true), en(), a2 = f3.element, e.isDehydrated) if (e = { element: a2, isDehydrated: false, cache: f3.cache }, t.updateQueue.baseState = e, t.memoizedState = e, t.flags & 256) {
              t = vv(l2, t, a2, u2);
              break l;
            } else if (a2 !== n3) {
              n3 = $l(Error(E2(424)), t), sn(n3), t = vv(l2, t, a2, u2);
              break l;
            } else for (l2 = t.stateNode.containerInfo, l2.nodeType === 9 ? l2 = l2.body : l2 = l2.nodeName === "HTML" ? l2.ownerDocument.body : l2, J = kl(l2.firstChild), yl = t, U = true, lu = null, Il = true, u2 = Wy(t, null, a2, u2), t.child = u2; u2; ) u2.flags = u2.flags & -3 | 134221824, u2 = u2.sibling;
            else {
              if (Uu(), a2 === n3) {
                t = Yt(l2, t, u2);
                break l;
              }
              nl(l2, t, a2, u2);
            }
            t = t.child;
          }
          return t;
        case 26:
          return Wu(l2, t), l2 === null ? (u2 = jv(t.type, null, t.pendingProps, null)) ? t.memoizedState = u2 : U || (t.stateNode = Um(t.type, t.pendingProps, Pt2.current, t)) : t.memoizedState = jv(t.type, l2.memoizedProps, t.pendingProps, l2.memoizedState), null;
        case 27:
          return Rc(t), l2 === null && U && (a2 = t.stateNode = Qm(t.type, t.pendingProps, Pt2.current), yl = t, Il = true, n3 = J, gu(t.type) ? (Ci = n3, J = kl(a2.firstChild)) : J = n3), nl(l2, t, t.pendingProps.children, u2), Wu(l2, t), l2 === null && (t.flags |= 4194304), t.child;
        case 5:
          return l2 === null && U && ((n3 = a2 = J) && (a2 = uS(a2, t.type, t.pendingProps, Il), a2 !== null ? (t.stateNode = a2, yl = t, J = kl(a2.firstChild), Il = false, n3 = true) : n3 = false), n3 || yu(t)), Rc(t), n3 = t.type, e = t.pendingProps, f3 = l2 !== null ? l2.memoizedProps : null, a2 = e.children, Di(n3, e) ? a2 = null : f3 !== null && Di(n3, f3) && (t.flags |= 32), t.memoizedState !== null && (n3 = u0(l2, t, Ph, null, null, u2), ra._currentValue = n3), Wu(l2, t), nl(l2, t, a2, u2), t.child;
        case 6:
          return l2 === null && U && ((l2 = u2 = J) && (u2 = aS(u2, t.pendingProps, Il), u2 !== null ? (t.stateNode = u2, yl = t, J = null, l2 = true) : l2 = false), l2 || yu(t)), null;
        case 13:
          return Qo(l2, t, u2);
        case 4:
          return qe(t, t.stateNode.containerInfo), a2 = t.pendingProps, l2 === null ? t.child = Ru(t, null, a2, u2) : nl(l2, t, a2, u2), t.child;
        case 11:
          return av(l2, t, t.type, t.pendingProps, u2);
        case 7:
          return a2 = t.pendingProps, Wu(l2, t), nl(l2, t, a2, u2), t.child;
        case 8:
          return nl(l2, t, t.pendingProps.children, u2), t.child;
        case 12:
          return nl(l2, t, t.pendingProps.children, u2), t.child;
        case 10:
          return mv(l2, t, u2);
        case 9:
          return n3 = t.type._context, a2 = t.pendingProps.children, Cu(t), n3 = dl(n3), a2 = a2(n3), t.flags |= 1, nl(l2, t, a2, u2), t.child;
        case 14:
          return nv(l2, t, t.type, t.pendingProps, u2);
        case 15:
          return Go(l2, t, t.type, t.pendingProps, u2);
        case 19:
          return ei(l2, t, u2);
        case 31:
          return ig(l2, t, u2);
        case 22:
          return Xo(l2, t, u2, t.pendingProps);
        case 24:
          return Cu(t), a2 = dl(ul), l2 === null ? (n3 = $i(), n3 === null && (n3 = x, e = Fi(), n3.pooledCache = e, e.refCount++, e !== null && (n3.pooledCacheLanes |= u2), n3 = e), t.memoizedState = { parent: a2, cache: n3 }, ki(t), Ft2(t, ul, n3)) : ((l2.lanes & u2) !== 0 && (Jc(l2, t), fn(t, null, null, u2), en()), n3 = l2.memoizedState, e = t.memoizedState, n3.parent !== a2 ? (n3 = { parent: a2, cache: a2 }, t.memoizedState = n3, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = n3), Ft2(t, ul, a2)) : (a2 = e.cache, Ft2(t, ul, a2), a2 !== n3.cache && pc(t, [ul], u2, true))), nl(l2, t, t.pendingProps.children, u2), t.child;
        case 30:
          return t.stateNode === null && (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }), a2 = t.pendingProps, a2.name != null && a2.name !== "auto" ? t.flags |= l2 === null ? 18882560 : 18874368 : U && Sf(t), l2 !== null && l2.memoizedProps.name !== a2.name ? t.flags |= 4194816 : Wu(l2, t), nl(l2, t, a2.children, u2), t.child;
        case 29:
          throw t.pendingProps;
      }
      throw Error(E2(156, t.tag));
    }
    function At(l2) {
      l2.flags |= 4;
    }
    function oc(l2, t, u2, a2, n3) {
      var e;
      if ((e = (l2.mode & 32) !== 0) && (e = u2 === null ? xv(t, a2) : xv(t, a2) && (a2.src !== u2.src || a2.srcSet !== u2.srcSet)), e) {
        if (l2.flags |= 16777216, (n3 & 335544128) === n3) if (l2.stateNode.complete) l2.flags |= 8192;
        else if (hm()) l2.flags |= 8192;
        else throw Du = Le2, Ii;
      } else l2.flags &= -16777217;
    }
    function dv(l2, t) {
      if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0) l2.flags &= -16777217;
      else if (l2.flags |= 16777216, !xm(t)) if (hm()) l2.flags |= 8192;
      else throw Du = Le2, Ii;
    }
    function fe2(l2, t) {
      t !== null && (l2.flags |= 4), l2.flags & 16384 && (t = l2.tag !== 22 ? vy() : 536870912, l2.lanes |= t, _a |= t);
    }
    function Ka(l2, t) {
      if (!U) switch (l2.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var u2 = l2.tail, a2 = null; u2 !== null; ) u2.alternate !== null && (a2 = u2), u2 = u2.sibling;
          a2 === null ? t || l2.tail === null ? l2.tail = null : l2.tail.sibling = null : a2.sibling = null;
          break;
        default:
          for (t = l2.tail, u2 = null; t !== null; ) t.alternate !== null && (u2 = t), t = t.sibling;
          u2 === null ? l2.tail = null : u2.sibling = null;
      }
    }
    function K(l2) {
      var t = l2.alternate !== null && l2.alternate.child === l2.child, u2 = 0, a2 = 0;
      if (t) for (var n3 = l2.child; n3 !== null; ) u2 |= n3.lanes | n3.childLanes, a2 |= n3.subtreeFlags & 1206910976, a2 |= n3.flags & 1206910976, n3.return = l2, n3 = n3.sibling;
      else for (n3 = l2.child; n3 !== null; ) u2 |= n3.lanes | n3.childLanes, a2 |= n3.subtreeFlags, a2 |= n3.flags, n3.return = l2, n3 = n3.sibling;
      return l2.subtreeFlags |= a2, l2.childLanes = u2, t;
    }
    function og(l2, t, u2) {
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
          return K(t), null;
        case 1:
          return K(t), null;
        case 3:
          return u2 = t.stateNode, a2 = null, l2 !== null && (a2 = l2.memoizedState.cache), t.memoizedState.cache !== a2 && (t.flags |= 2048), Ut2(ul), sa(), u2.pendingContext && (u2.context = u2.pendingContext, u2.pendingContext = null), (l2 === null || l2.child === null) && (Ju(t) ? At(t) : l2 === null || l2.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, fc())), K(t), null;
        case 26:
          var n3 = t.type, e = t.memoizedState;
          return l2 === null ? (At(t), e !== null ? (K(t), dv(t, e)) : (K(t), oc(t, n3, null, a2, u2))) : e ? e !== l2.memoizedState ? (At(t), K(t), dv(t, e)) : (K(t), t.flags &= -16777217) : (l2 = l2.memoizedProps, l2 !== a2 && At(t), K(t), oc(t, n3, l2, a2, u2)), null;
        case 27:
          if (Be2(t), u2 = Pt2.current, n3 = t.type, l2 !== null && t.stateNode != null) l2.memoizedProps !== a2 && At(t);
          else {
            if (!a2) {
              if (t.stateNode === null) throw Error(E2(166));
              return K(t), t.subtreeFlags &= -33554433, null;
            }
            l2 = Tt2.current, Ju(t) ? V1(t, l2) : (l2 = Qm(n3, a2, u2), t.stateNode = l2, At(t));
          }
          return K(t), t.subtreeFlags &= -33554433, null;
        case 5:
          if (Be2(t), n3 = t.type, l2 !== null && t.stateNode != null) l2.memoizedProps !== a2 && At(t);
          else {
            if (!a2) {
              if (t.stateNode === null) throw Error(E2(166));
              return K(t), t.subtreeFlags &= -33554433, null;
            }
            if (e = Tt2.current, Ju(t)) V1(t, e);
            else {
              var f3 = Nn(Pt2.current);
              switch (e) {
                case 1:
                  e = f3.createElementNS("http://www.w3.org/2000/svg", n3);
                  break;
                case 2:
                  e = f3.createElementNS("http://www.w3.org/1998/Math/MathML", n3);
                  break;
                default:
                  switch (n3) {
                    case "svg":
                      e = f3.createElementNS("http://www.w3.org/2000/svg", n3);
                      break;
                    case "math":
                      e = f3.createElementNS("http://www.w3.org/1998/Math/MathML", n3);
                      break;
                    case "script":
                      e = f3.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild);
                      break;
                    case "select":
                      e = typeof a2.is == "string" ? f3.createElement("select", { is: a2.is }) : f3.createElement("select"), a2.multiple ? e.multiple = true : a2.size && (e.size = a2.size);
                      break;
                    default:
                      e = typeof a2.is == "string" ? f3.createElement(n3, { is: a2.is }) : f3.createElement(n3);
                  }
              }
              e[ml] = t, e[Rl] = a2;
              l: for (f3 = t.child; f3 !== null; ) {
                if (f3.tag === 5 || f3.tag === 6) e.appendChild(f3.stateNode);
                else if (f3.tag !== 4 && f3.tag !== 27 && f3.child !== null) {
                  f3.child.return = f3, f3 = f3.child;
                  continue;
                }
                if (f3 === t) break l;
                for (; f3.sibling === null; ) {
                  if (f3.return === null || f3.return === t) break l;
                  f3 = f3.return;
                }
                f3.sibling.return = f3.return, f3 = f3.sibling;
              }
              t.stateNode = e;
              l: switch (Sl(e, n3, a2), n3) {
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
              a2 && At(t);
            }
          }
          return K(t), t.subtreeFlags &= -33554433, oc(t, t.type, l2 === null ? null : l2.memoizedProps, t.pendingProps, u2), null;
        case 6:
          if (l2 && t.stateNode != null) l2.memoizedProps !== a2 && At(t);
          else {
            if (typeof a2 != "string" && t.stateNode === null) throw Error(E2(166));
            if (l2 = Pt2.current, Ju(t)) {
              if (l2 = t.stateNode, u2 = t.memoizedProps, a2 = null, n3 = yl, n3 !== null) switch (n3.tag) {
                case 27:
                case 5:
                  a2 = n3.memoizedProps;
              }
              l2[ml] = t, l2 = !!(l2.nodeValue === u2 || a2 !== null && a2.suppressHydrationWarning === true || Dm(l2.nodeValue, u2)), l2 || yu(t, true);
            } else l2 = Nn(l2).createTextNode(a2), l2[ml] = t, t.stateNode = l2;
          }
          return K(t), null;
        case 31:
          if (u2 = t.memoizedState, l2 === null || l2.memoizedState !== null) {
            if (a2 = Ju(t), u2 !== null) {
              if (l2 === null) {
                if (!a2) throw Error(E2(318));
                if (l2 = t.memoizedState, l2 = l2 !== null ? l2.dehydrated : null, !l2) throw Error(E2(557));
                l2[ml] = t;
              } else Uu(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
              K(t), l2 = false;
            } else u2 = fc(), l2 !== null && l2.memoizedState !== null && (l2.memoizedState.hydrationErrors = u2), l2 = true;
            if (!l2) return t.flags & 256 ? (Bl(t), t) : (Bl(t), null);
            if ((t.flags & 128) !== 0) throw Error(E2(558));
          }
          return K(t), null;
        case 13:
          if (a2 = t.memoizedState, l2 === null || l2.memoizedState !== null && l2.memoizedState.dehydrated !== null) {
            if (n3 = Ju(t), a2 !== null && a2.dehydrated !== null) {
              if (l2 === null) {
                if (!n3) throw Error(E2(318));
                if (n3 = t.memoizedState, n3 = n3 !== null ? n3.dehydrated : null, !n3) throw Error(E2(317));
                n3[ml] = t;
              } else Uu(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
              K(t), n3 = false;
            } else n3 = fc(), l2 !== null && l2.memoizedState !== null && (l2.memoizedState.hydrationErrors = n3), n3 = true;
            if (!n3) return t.flags & 256 ? (Bl(t), t) : (Bl(t), null);
          }
          return Bl(t), (t.flags & 128) !== 0 ? (t.lanes = u2, t) : (u2 = a2 !== null, l2 = l2 !== null && l2.memoizedState !== null, u2 && (a2 = t.child, n3 = null, a2.alternate !== null && a2.alternate.memoizedState !== null && a2.alternate.memoizedState.cachePool !== null && (n3 = a2.alternate.memoizedState.cachePool.pool), e = null, a2.memoizedState !== null && a2.memoizedState.cachePool !== null && (e = a2.memoizedState.cachePool.pool), e !== n3 && (a2.flags |= 2048)), u2 !== l2 && u2 && (t.child.flags |= 8192), fe2(t, t.updateQueue), K(t), null);
        case 4:
          return sa(), l2 === null && A0(t.stateNode.containerInfo), t.flags |= 67108864, K(t), null;
        case 10:
          return Ut2(t.type), K(t), null;
        case 19:
          if (l0(t), a2 = t.memoizedState, a2 === null) return K(t), null;
          if (n3 = (t.flags & 128) !== 0, e = a2.rendering, e === null) if (n3) Ka(a2, false);
          else {
            if (k2 !== 0 || l2 !== null && (l2.flags & 128) !== 0) for (l2 = t.child; l2 !== null; ) {
              if (e = Ke2(l2), e !== null) {
                for (t.flags |= 128, Ka(a2, false), l2 = e.updateQueue, t.updateQueue = l2, fe2(t, l2), t.subtreeFlags = 0, l2 = u2, u2 = t.child; u2 !== null; ) Vy(u2, l2), u2 = u2.sibling;
                return bn(t, gl.current & 1 | 2), U && Nt2(t, a2.treeForkCount), t.child;
              }
              l2 = l2.sibling;
            }
            a2.tail !== null && Ql() > tf && (t.flags |= 128, n3 = true, Ka(a2, false), t.lanes = 4194304);
          }
          else {
            if (!n3) if (l2 = Ke2(e), l2 !== null) {
              if (t.flags |= 128, n3 = true, l2 = l2.updateQueue, t.updateQueue = l2, fe2(t, l2), Ka(a2, true), a2.tail === null && a2.tailMode !== "collapsed" && a2.tailMode !== "visible" && !e.alternate && !U) return K(t), null;
            } else 2 * Ql() - a2.renderingStartTime > tf && u2 !== 536870912 && (t.flags |= 128, n3 = true, Ka(a2, false), t.lanes = 4194304);
            a2.isBackwards ? (e.sibling = t.child, t.child = e) : (l2 = a2.last, l2 !== null ? l2.sibling = e : t.child = e, a2.last = e);
          }
          if (a2.tail !== null) {
            l2 = a2.tail;
            l: {
              for (u2 = l2; u2 !== null; ) {
                if (u2.alternate !== null) {
                  u2 = false;
                  break l;
                }
                u2 = u2.sibling;
              }
              u2 = true;
            }
            return a2.rendering = l2, a2.tail = l2.sibling, a2.renderingStartTime = Ql(), l2.sibling = null, e = gl.current, e = n3 ? e & 1 | 2 : e & 1, a2.tailMode === "visible" || a2.tailMode === "collapsed" || !u2 || U ? bn(t, e) : (u2 = e, w3(Tl, t), w3(gl, u2), zl === null && (zl = t)), U && Nt2(t, a2.treeForkCount), l2;
          }
          return K(t), null;
        case 22:
        case 23:
          return Bl(t), Pi(), a2 = t.memoizedState !== null, l2 !== null ? l2.memoizedState !== null !== a2 && (t.flags |= 8192) : a2 && (t.flags |= 8192), a2 ? (u2 & 536870912) !== 0 && (t.flags & 128) === 0 && (K(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : K(t), u2 = t.updateQueue, u2 !== null && fe2(t, u2.retryQueue), u2 = null, l2 !== null && l2.memoizedState !== null && l2.memoizedState.cachePool !== null && (u2 = l2.memoizedState.cachePool.pool), a2 = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a2 = t.memoizedState.cachePool.pool), a2 !== u2 && (t.flags |= 2048), l2 !== null && hl(Nu), null;
        case 24:
          return u2 = null, l2 !== null && (u2 = l2.memoizedState.cache), t.memoizedState.cache !== u2 && (t.flags |= 2048), Ut2(ul), K(t), null;
        case 25:
          return null;
        case 30:
          return t.flags |= 33554432, K(t), null;
      }
      throw Error(E2(156, t.tag));
    }
    function mg(l2, t) {
      switch (Wi(t), t.tag) {
        case 1:
          return l2 = t.flags, l2 & 65536 ? (t.flags = l2 & -65537 | 128, t) : null;
        case 3:
          return Ut2(ul), sa(), l2 = t.flags, (l2 & 65536) !== 0 && (l2 & 128) === 0 ? (t.flags = l2 & -65537 | 128, t) : null;
        case 26:
        case 27:
        case 5:
          return Be2(t), null;
        case 31:
          if (t.memoizedState !== null) {
            if (Bl(t), t.alternate === null) throw Error(E2(340));
            Uu();
          }
          return l2 = t.flags, l2 & 65536 ? (t.flags = l2 & -65537 | 128, t) : null;
        case 13:
          if (Bl(t), l2 = t.memoizedState, l2 !== null && l2.dehydrated !== null) {
            if (t.alternate === null) throw Error(E2(340));
            Uu();
          }
          return l2 = t.flags, l2 & 65536 ? (t.flags = l2 & -65537 | 128, t) : null;
        case 19:
          return l0(t), l2 = t.flags, l2 & 65536 ? (t.flags = l2 & -65537 | 128, l2 = t.memoizedState, l2 !== null && (l2.rendering = null, l2.tail = null), t.flags |= 4, t) : null;
        case 4:
          return sa(), null;
        case 10:
          return Ut2(t.type), null;
        case 22:
        case 23:
          return Bl(t), Pi(), l2 !== null && hl(Nu), l2 = t.flags, l2 & 65536 ? (t.flags = l2 & -65537 | 128, t) : null;
        case 24:
          return Ut2(ul), null;
        case 25:
          return null;
        default:
          return null;
      }
    }
    function Vo(l2, t) {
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
          Bl(t), Pi(), l2 !== null && hl(Nu);
          break;
        case 24:
          Ut2(ul);
      }
    }
    function Qn(l2, t) {
      try {
        var u2 = t.updateQueue, a2 = u2 !== null ? u2.lastEffect : null;
        if (a2 !== null) {
          var n3 = a2.next;
          u2 = n3;
          do {
            if ((u2.tag & l2) === l2) {
              a2 = void 0;
              var e = u2.create, f3 = u2.inst;
              a2 = e(), f3.destroy = a2;
            }
            u2 = u2.next;
          } while (u2 !== n3);
        }
      } catch (c2) {
        V2(t, t.return, c2);
      }
    }
    function mu(l2, t, u2) {
      try {
        var a2 = t.updateQueue, n3 = a2 !== null ? a2.lastEffect : null;
        if (n3 !== null) {
          var e = n3.next;
          a2 = e;
          do {
            if ((a2.tag & l2) === l2) {
              var f3 = a2.inst, c2 = f3.destroy;
              if (c2 !== void 0) {
                f3.destroy = void 0, n3 = t;
                var i3 = u2, y = c2;
                try {
                  y();
                } catch (g2) {
                  V2(n3, i3, g2);
                }
              }
            }
            a2 = a2.next;
          } while (a2 !== e);
        }
      } catch (g2) {
        V2(t, t.return, g2);
      }
    }
    function Zo(l2) {
      var t = l2.updateQueue;
      if (t !== null) {
        var u2 = l2.stateNode;
        try {
          $y(t, u2);
        } catch (a2) {
          V2(l2, l2.return, a2);
        }
      }
    }
    function xo(l2, t, u2) {
      u2.props = qu(l2.type, l2.memoizedProps), u2.state = l2.memoizedState;
      try {
        u2.componentWillUnmount();
      } catch (a2) {
        V2(l2, t, a2);
      }
    }
    function ot2(l2, t) {
      try {
        var u2 = l2.ref;
        if (u2 !== null) {
          switch (l2.tag) {
            case 26:
            case 27:
            case 5:
              var a2 = l2.stateNode;
              break;
            case 30:
              var n3 = l2.stateNode, e = Ct2(l2.memoizedProps, n3);
              (n3.ref === null || n3.ref.name !== e) && (n3.ref = Rm(e)), a2 = n3.ref;
              break;
            case 7:
              if (l2.stateNode === null) {
                var f3 = new Ll(l2);
                Hl(l2.child, false, lS, f3, void 0, void 0), l2.stateNode = f3;
              }
              a2 = l2.stateNode;
              break;
            default:
              a2 = l2.stateNode;
          }
          typeof u2 == "function" ? l2.refCleanup = u2(a2) : u2.current = a2;
        }
      } catch (c2) {
        V2(l2, t, c2);
      }
    }
    function ol(l2, t) {
      var u2 = l2.ref, a2 = l2.refCleanup;
      if (u2 !== null) if (typeof a2 == "function") try {
        a2();
      } catch (n3) {
        V2(l2, t, n3);
      } finally {
        l2.refCleanup = null, l2 = l2.alternate, l2 != null && (l2.refCleanup = null);
      }
      else if (typeof u2 == "function") try {
        u2(null);
      } catch (n3) {
        V2(l2, t, n3);
      }
      else u2.current = null;
    }
    function $e2(l2, t) {
      if ((l2.tag === 5 || l2.tag === 27 || l2.tag === 6) && l2.alternate === null && t !== null) for (var u2 = 0; u2 < t.length; u2++) Gm(l2.stateNode, t[u2]);
    }
    function hv(l2) {
      for (var t = l2.return; t !== null && (T0(t) && Gm(l2.stateNode, t.stateNode), !S0(t)); ) t = t.return;
    }
    function yn(l2) {
      for (var t = l2.return; t !== null && (T0(t) && tS(l2.stateNode, t.stateNode), !S0(t)); ) t = t.return;
    }
    function S0(l2) {
      return l2.tag === 5 || l2.tag === 3 || l2.tag === 27;
    }
    function T0(l2) {
      return l2 && l2.tag === 7 && l2.stateNode !== null;
    }
    function fi(l2) {
      var t = l2.type, u2 = l2.memoizedProps, a2 = l2.stateNode;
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
      } catch (n3) {
        V2(l2, l2.return, n3);
      }
    }
    function mc(l2, t, u2) {
      try {
        var a2 = l2.stateNode;
        Gg(a2, l2.type, u2, t), a2[Rl] = t;
      } catch (n3) {
        V2(l2, l2.return, n3);
      }
    }
    function Lo(l2) {
      return l2.tag === 5 || l2.tag === 3 || l2.tag === 26 || l2.tag === 27 && gu(l2.type) || l2.tag === 4;
    }
    function dc(l2) {
      l: for (; ; ) {
        for (; l2.sibling === null; ) {
          if (l2.return === null || Lo(l2.return)) return null;
          l2 = l2.return;
        }
        for (l2.sibling.return = l2.return, l2 = l2.sibling; l2.tag !== 5 && l2.tag !== 6 && l2.tag !== 18; ) {
          if (l2.tag === 27 && gu(l2.type) || l2.flags & 2 || l2.child === null || l2.tag === 4) continue l;
          l2.child.return = l2, l2 = l2.child;
        }
        if (!(l2.flags & 2)) return l2.stateNode;
      }
    }
    function ci(l2, t, u2, a2) {
      var n3 = l2.tag;
      if (n3 === 5 || n3 === 6) n3 = l2.stateNode, t ? (u2.nodeType === 9 ? u2.body : u2.nodeName === "HTML" ? u2.ownerDocument.body : u2).insertBefore(n3, t) : (t = u2.nodeType === 9 ? u2.body : u2.nodeName === "HTML" ? u2.ownerDocument.body : u2, t.appendChild(n3), u2 = u2._reactRootContainer, u2 != null || t.onclick !== null || (t.onclick = ht2)), $e2(l2, a2), q = true;
      else if (n3 !== 4 && (n3 === 27 && ($e2(l2, a2), a2 = null, gu(l2.type) && (u2 = l2.stateNode, t = null)), l2 = l2.child, l2 !== null)) for (ci(l2, t, u2, a2), l2 = l2.sibling; l2 !== null; ) ci(l2, t, u2, a2), l2 = l2.sibling;
    }
    function Ie2(l2, t, u2, a2) {
      var n3 = l2.tag;
      if (n3 === 5 || n3 === 6) n3 = l2.stateNode, t ? u2.insertBefore(n3, t) : u2.appendChild(n3), $e2(l2, a2), q = true;
      else if (n3 !== 4 && (n3 === 27 && ($e2(l2, a2), a2 = null, gu(l2.type) && (u2 = l2.stateNode)), l2 = l2.child, l2 !== null)) for (Ie2(l2, t, u2, a2), l2 = l2.sibling; l2 !== null; ) Ie2(l2, t, u2, a2), l2 = l2.sibling;
    }
    function po(l2) {
      var t = l2.stateNode, u2 = l2.memoizedProps;
      try {
        for (var a2 = l2.type, n3 = t.attributes; n3.length; ) t.removeAttributeNode(n3[0]);
        Sl(t, a2, u2), t[ml] = l2, t[Rl] = u2;
      } catch (e) {
        V2(l2, l2.return, e);
      }
    }
    var ke = false, Gl = null;
    function gv(l2) {
      (l2.tag === 30 || (l2.subtreeFlags & 33554432) !== 0) && (ke = true);
    }
    var mt = null;
    function Sv() {
      var l2 = mt;
      return mt = null, l2;
    }
    var Ul = 0;
    function Ba(l2, t, u2, a2, n3) {
      return Ul = 0, Ko(l2.child, t, u2, a2, n3);
    }
    function Ko(l2, t, u2, a2, n3) {
      for (var e = false; l2 !== null; ) {
        if (l2.tag === 5) {
          var f3 = l2.stateNode;
          if (a2 !== null) {
            var c2 = Mi(f3);
            a2.push(c2), c2.view && (e = true);
          } else e || Mi(f3).view && (e = true);
          ke = true, rm(f3, Ul === 0 ? t : t + "_" + Ul, u2), Ul++;
        } else (l2.tag !== 22 || l2.memoizedState === null) && (l2.tag === 30 && n3 || Ko(l2.child, t, u2, a2, n3) && (e = true));
        l2 = l2.sibling;
      }
      return e;
    }
    function st2(l2, t) {
      for (; l2 !== null; ) l2.tag === 5 ? Cm(l2.stateNode, l2.memoizedProps) : (l2.tag !== 22 || l2.memoizedState === null) && (l2.tag === 30 && t || st2(l2.child, t)), l2 = l2.sibling;
    }
    function Ae2(l2) {
      if ((l2.subtreeFlags & 18874368) !== 0) for (l2 = l2.child; l2 !== null; ) {
        if ((l2.tag !== 22 || l2.memoizedState === null) && (Ae2(l2), l2.tag === 30 && (l2.flags & 18874368) !== 0 && l2.stateNode.paired)) {
          var t = l2.memoizedProps;
          if (t.name == null || t.name === "auto") throw Error(E2(544));
          var u2 = t.name;
          t = Gt(t.default, t.share), t !== "none" && (Ba(l2, u2, t, null, false) || st2(l2.child, false));
        }
        l2 = l2.sibling;
      }
    }
    function ii(l2, t) {
      if (l2.tag === 30) {
        var u2 = l2.stateNode, a2 = l2.memoizedProps, n3 = Ct2(a2, u2), e = Gt(a2.default, u2.paired ? a2.share : a2.enter);
        e !== "none" ? Ba(l2, n3, e, null, false) ? (Ae2(l2), u2.paired || t || Aa(l2, a2.onEnter)) : st2(l2.child, false) : Ae2(l2);
      } else if ((l2.subtreeFlags & 33554432) !== 0) for (l2 = l2.child; l2 !== null; ) ii(l2, t), l2 = l2.sibling;
      else Ae2(l2);
    }
    function vi(l2) {
      if (Gl !== null && Gl.size !== 0) {
        var t = Gl;
        if ((l2.subtreeFlags & 18874368) !== 0) for (l2 = l2.child; l2 !== null; ) {
          if (l2.tag !== 22 || l2.memoizedState === null) {
            if (l2.tag === 30 && (l2.flags & 18874368) !== 0) {
              var u2 = l2.memoizedProps, a2 = u2.name;
              if (a2 != null && a2 !== "auto") {
                var n3 = t.get(a2);
                if (n3 !== void 0) {
                  var e = Gt(u2.default, u2.share);
                  if (e !== "none" && (Ba(l2, a2, e, null, false) ? (e = l2.stateNode, n3.paired = e, e.paired = n3, Aa(l2, u2.onShare)) : st2(l2.child, false)), t.delete(a2), t.size === 0) break;
                }
              }
            }
            vi(l2);
          }
          l2 = l2.sibling;
        }
      }
    }
    function yi(l2) {
      if (l2.tag === 30) {
        var t = l2.memoizedProps, u2 = Ct2(t, l2.stateNode), a2 = Gl !== null ? Gl.get(u2) : void 0, n3 = Gt(t.default, a2 !== void 0 ? t.share : t.exit);
        n3 !== "none" && (Ba(l2, u2, n3, null, false) ? a2 !== void 0 ? (n3 = l2.stateNode, a2.paired = n3, n3.paired = a2, Gl.delete(u2), Aa(l2, t.onShare)) : Aa(l2, t.onExit) : st2(l2.child, false)), Gl !== null && vi(l2);
      } else if ((l2.subtreeFlags & 33554432) !== 0) for (l2 = l2.child; l2 !== null; ) yi(l2), l2 = l2.sibling;
      else Gl !== null && vi(l2);
    }
    function Jo(l2) {
      for (l2 = l2.child; l2 !== null; ) {
        if (l2.tag === 30) {
          var t = l2.memoizedProps, u2 = Ct2(t, l2.stateNode);
          t = Gt(t.default, t.update), l2.flags &= -5, t !== "none" && Ba(l2, u2, t, l2.memoizedState = [], false);
        } else (l2.subtreeFlags & 33554432) !== 0 && Jo(l2);
        l2 = l2.sibling;
      }
    }
    function oi(l2) {
      if ((l2.subtreeFlags & 18874368) !== 0) for (l2 = l2.child; l2 !== null; ) {
        if (l2.tag !== 22 || l2.memoizedState === null) {
          if (l2.tag === 30 && (l2.flags & 18874368) !== 0) {
            var t = l2.stateNode;
            t.paired !== null && (t.paired = null, st2(l2.child, false));
          }
          oi(l2);
        }
        l2 = l2.sibling;
      }
    }
    function Ne(l2) {
      if (l2.tag === 30) l2.stateNode.paired = null, st2(l2.child, false), oi(l2);
      else if ((l2.subtreeFlags & 33554432) !== 0) for (l2 = l2.child; l2 !== null; ) Ne(l2), l2 = l2.sibling;
      else oi(l2);
    }
    function wo(l2) {
      for (l2 = l2.child; l2 !== null; ) l2.tag === 30 ? st2(l2.child, false) : (l2.subtreeFlags & 33554432) !== 0 && wo(l2), l2 = l2.sibling;
    }
    function E0(l2, t, u2, a2, n3, e, f3) {
      for (var c2 = false; t !== null; ) {
        if (t.tag === 5) {
          var i3 = t.stateNode;
          if (e !== null && Ul < e.length) {
            var y = e[Ul], g2 = Mi(i3);
            (y.view || g2.view) && (c2 = true);
            var T;
            if (T = (l2.flags & 4) === 0) if (g2.clip) T = true;
            else {
              T = y.rect;
              var o2 = g2.rect;
              T = T.y !== o2.y || T.x !== o2.x || T.height !== o2.height || T.width !== o2.width;
            }
            T && (l2.flags |= 4), g2.abs ? g2 = !y.abs : (y = y.rect, g2 = g2.rect, g2 = y.height !== g2.height || y.width !== g2.width), g2 && (l2.flags |= 32);
          } else l2.flags |= 32;
          (l2.flags & 4) !== 0 && rm(i3, Ul === 0 ? u2 : u2 + "_" + Ul, n3), c2 && (l2.flags & 4) !== 0 || (mt === null && (mt = []), mt.push(i3, Ul === 0 ? a2 : a2 + "_" + Ul, t.memoizedProps)), Ul++;
        } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && f3 ? l2.flags |= t.flags & 32 : E0(l2, t.child, u2, a2, n3, e, f3) && (c2 = true));
        t = t.sibling;
      }
      return c2;
    }
    function Wo(l2, t) {
      for (l2 = l2.child; l2 !== null; ) {
        if (l2.tag === 30) {
          var u2 = l2.memoizedProps, a2 = l2.stateNode, n3 = Ct2(u2, a2), e = Gt(u2.default, u2.update);
          if (t) {
            a2 = a2.clones;
            var f3 = a2 === null ? null : a2.map(xg);
          } else f3 = l2.memoizedState, l2.memoizedState = null;
          a2 = l2;
          var c2 = l2.child;
          Ul = 0, n3 = E0(a2, c2, n3, n3, e, f3, false), (l2.flags & 4) !== 0 && n3 && (t || Aa(l2, u2.onUpdate));
        } else (l2.subtreeFlags & 33554432) !== 0 && Wo(l2, t);
        l2 = l2.sibling;
      }
    }
    var cl = false, X2 = false, it2 = false, hc = false, Tv = typeof WeakSet == "function" ? WeakSet : Set, il = null, vt = false, Pa = false, Pe = false, mi = false;
    function dg(l2, t, u2) {
      if (l2 = l2.containerInfo, Ai = Ca, l2 = Ry(l2), pi(l2)) {
        if ("selectionStart" in l2) var a2 = { start: l2.selectionStart, end: l2.selectionEnd };
        else l: {
          a2 = (a2 = l2.ownerDocument) && a2.defaultView || window;
          var n3 = a2.getSelection && a2.getSelection();
          if (n3 && n3.rangeCount !== 0) {
            a2 = n3.anchorNode;
            var e = n3.anchorOffset, f3 = n3.focusNode;
            n3 = n3.focusOffset;
            try {
              a2.nodeType, f3.nodeType;
            } catch {
              a2 = null;
              break l;
            }
            var c2 = 0, i3 = -1, y = -1, g2 = 0, T = 0, o2 = l2, h2 = null;
            t: for (; ; ) {
              for (var s; o2 !== a2 || e !== 0 && o2.nodeType !== 3 || (i3 = c2 + e), o2 !== f3 || n3 !== 0 && o2.nodeType !== 3 || (y = c2 + n3), o2.nodeType === 3 && (c2 += o2.nodeValue.length), (s = o2.firstChild) !== null; ) h2 = o2, o2 = s;
              for (; ; ) {
                if (o2 === l2) break t;
                if (h2 === a2 && ++g2 === e && (i3 = c2), h2 === f3 && ++T === n3 && (y = c2), (s = o2.nextSibling) !== null) break;
                o2 = h2, h2 = o2.parentNode;
              }
              o2 = s;
            }
            a2 = i3 === -1 || y === -1 ? null : { start: i3, end: y };
          } else a2 = null;
        }
        a2 = a2 || { start: 0, end: 0 };
      } else a2 = null;
      for (Ni = { focusedElem: l2, selectionRange: a2 }, Ca = false, u2 = (u2 & 335544064) === u2, il = t, t = u2 ? 9270 : 1024; il !== null; ) {
        if (l2 = il, u2 && (a2 = l2.deletions, a2 !== null)) for (e = 0; e < a2.length; e++) u2 && yi(a2[e]);
        if (l2.alternate === null && (l2.flags & 2) !== 0) u2 && gv(l2), ce(u2);
        else {
          if (l2.tag === 22) {
            if (a2 = l2.alternate, l2.memoizedState !== null) {
              a2 !== null && a2.memoizedState === null && u2 && yi(a2), ce(u2);
              continue;
            } else if (a2 !== null && a2.memoizedState !== null) {
              u2 && gv(l2), ce(u2);
              continue;
            }
          }
          a2 = l2.child, (l2.subtreeFlags & t) !== 0 && a2 !== null ? (a2.return = l2, il = a2) : (u2 && Jo(l2), ce(u2));
        }
      }
      Gl = null;
    }
    function ce(l2) {
      for (; il !== null; ) {
        var t = il, u2 = l2, a2 = t.alternate, n3 = t.flags;
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            break;
          case 1:
            if ((n3 & 1024) !== 0 && a2 !== null) {
              u2 = void 0, n3 = a2.memoizedProps, a2 = a2.memoizedState;
              var e = t.stateNode;
              try {
                var f3 = qu(t.type, n3);
                u2 = e.getSnapshotBeforeUpdate(f3, a2), e.__reactInternalSnapshotBeforeUpdate = u2;
              } catch (c2) {
                V2(t, t.return, c2);
              }
            }
            break;
          case 3:
            if ((n3 & 1024) !== 0) {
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
            u2 && a2 !== null && (u2 = Ct2(a2.memoizedProps, a2.stateNode), n3 = t.memoizedProps, n3 = Gt(n3.default, n3.update), n3 !== "none" && Ba(a2, u2, n3, a2.memoizedState = [], true));
            break;
          default:
            if ((n3 & 1024) !== 0) throw Error(E2(163));
        }
        if (a2 = t.sibling, a2 !== null) {
          a2.return = t.return, il = a2;
          break;
        }
        il = t.return;
      }
    }
    function Fo(l2, t, u2) {
      var a2 = u2.flags;
      switch (u2.tag) {
        case 0:
        case 11:
        case 15:
          yt(l2, u2), a2 & 4 && Qn(5, u2);
          break;
        case 1:
          if (yt(l2, u2), a2 & 4) if (l2 = u2.stateNode, t === null) try {
            l2.componentDidMount();
          } catch (f3) {
            V2(u2, u2.return, f3);
          }
          else {
            var n3 = qu(u2.type, t.memoizedProps);
            t = t.memoizedState;
            try {
              l2.componentDidUpdate(n3, t, l2.__reactInternalSnapshotBeforeUpdate);
            } catch (f3) {
              V2(u2, u2.return, f3);
            }
          }
          a2 & 64 && Zo(u2), a2 & 512 && ot2(u2, u2.return);
          break;
        case 3:
          if (yt(l2, u2), a2 & 64 && (l2 = u2.updateQueue, l2 !== null)) {
            if (t = null, u2.child !== null) switch (u2.child.tag) {
              case 27:
              case 5:
                t = u2.child.stateNode;
                break;
              case 1:
                t = u2.child.stateNode;
            }
            try {
              $y(l2, t);
            } catch (f3) {
              V2(u2, u2.return, f3);
            }
          }
          break;
        case 27:
          t === null && a2 & 4 && po(u2);
        case 26:
        case 5:
          yt(l2, u2), t === null && a2 & 4 && fi(u2), a2 & 512 && ot2(u2, u2.return);
          break;
        case 12:
          yt(l2, u2);
          break;
        case 31:
          yt(l2, u2), a2 & 4 && Po(l2, u2);
          break;
        case 13:
          yt(l2, u2), a2 & 4 && lm(l2, u2), a2 & 64 && (l2 = u2.memoizedState, l2 !== null && (l2 = l2.dehydrated, l2 !== null && (u2 = Ng.bind(null, u2), nS(l2, u2))));
          break;
        case 22:
          if (a2 = u2.memoizedState !== null || cl, !a2) {
            var e = t !== null && t.memoizedState !== null || X2;
            t = cl, n3 = X2, cl = a2, (X2 = e) && !n3 ? (a2 = 2, (u2.subtreeFlags & 8772) !== 0 && (a2 |= 1), tt2(l2, u2, a2)) : yt(l2, u2), cl = t, X2 = n3;
          }
          break;
        case 30:
          yt(l2, u2), a2 & 512 && ot2(u2, u2.return);
          break;
        case 7:
          a2 & 512 && ot2(u2, u2.return);
        default:
          yt(l2, u2);
      }
    }
    function di(l2, t) {
      for (l2 = l2.child; l2 !== null; ) $o(l2, t), l2 = l2.sibling;
    }
    function $o(l2, t) {
      switch (l2.tag) {
        case 5:
        case 26:
          try {
            var u2 = l2.stateNode;
            if (t) {
              var a2 = u2.style;
              typeof a2.setProperty == "function" ? a2.setProperty("display", "none", "important") : a2.display = "none";
            } else {
              var n3 = l2.stateNode, e = l2.memoizedProps.style, f3 = e != null && e.hasOwnProperty("display") ? e.display : null;
              n3.style.display = f3 == null || typeof f3 == "boolean" ? "" : ("" + f3).trim();
            }
          } catch (i3) {
            V2(l2, l2.return, i3);
          }
          hi(l2, t);
          break;
        case 6:
          try {
            l2.stateNode.nodeValue = t ? "" : l2.memoizedProps, q = true;
          } catch (i3) {
            V2(l2, l2.return, i3);
          }
          break;
        case 18:
          try {
            var c2 = l2.stateNode;
            t ? Yv(c2, true) : Yv(l2.stateNode, false);
          } catch (i3) {
            V2(l2, l2.return, i3);
          }
          break;
        case 22:
        case 23:
          l2.memoizedState === null && di(l2, t);
          break;
        default:
          di(l2, t);
      }
    }
    function hi(l2, t) {
      if (l2.subtreeFlags & 67108864) for (l2 = l2.child; l2 !== null; ) {
        l: {
          var u2 = l2, a2 = t;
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
        l2 = l2.sibling;
      }
    }
    function Io(l2) {
      var t = l2.alternate;
      t !== null && (l2.alternate = null, Io(t)), l2.child = null, l2.deletions = null, l2.sibling = null, l2.tag === 5 && (t = l2.stateNode, t !== null && yf(t)), l2.stateNode = null, l2.return = null, l2.dependencies = null, l2.memoizedProps = null, l2.memoizedState = null, l2.pendingProps = null, l2.stateNode = null, l2.updateQueue = null;
    }
    var F2 = null, Dl = false;
    function lt2(l2, t, u2) {
      for (u2 = u2.child; u2 !== null; ) ko(l2, t, u2), u2 = u2.sibling;
    }
    function ko(l2, t, u2) {
      if (jl && typeof jl.onCommitFiberUnmount == "function") try {
        jl.onCommitFiberUnmount(Hn, u2);
      } catch {
      }
      switch (u2.tag) {
        case 26:
          X2 || ol(u2, t), lt2(l2, t, u2), u2.memoizedState ? u2.memoizedState.count-- : u2.stateNode && !X2 && (u2 = u2.stateNode, u2.parentNode.removeChild(u2));
          break;
        case 27:
          X2 || ol(u2, t), yn(u2);
          var a2 = F2, n3 = Dl;
          gu(u2.type) && (F2 = u2.stateNode, Dl = false), lt2(l2, t, u2), jm(u2.stateNode, u2.type, u2.memoizedProps), F2 = a2, Dl = n3;
          break;
        case 5:
          X2 || ol(u2, t), yn(u2);
        case 6:
          if (u2.tag === 6 && yn(u2), a2 = F2, n3 = Dl, F2 = null, lt2(l2, t, u2), F2 = a2, Dl = n3, F2 !== null) if (Dl) try {
            (F2.nodeType === 9 ? F2.body : F2.nodeName === "HTML" ? F2.ownerDocument.body : F2).removeChild(u2.stateNode), q = true;
          } catch (e) {
            V2(u2, t, e);
          }
          else try {
            F2.removeChild(u2.stateNode), q = true;
          } catch (e) {
            V2(u2, t, e);
          }
          break;
        case 18:
          F2 !== null && (Dl ? (l2 = F2, Rv(l2.nodeType === 9 ? l2.body : l2.nodeName === "HTML" ? l2.ownerDocument.body : l2, u2.stateNode), Ha(l2)) : Rv(F2, u2.stateNode));
          break;
        case 4:
          a2 = F2, n3 = Dl, F2 = u2.stateNode.containerInfo, Dl = true, lt2(l2, t, u2), F2 = a2, Dl = n3;
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          mu(2, u2, t), X2 || mu(4, u2, t), lt2(l2, t, u2);
          break;
        case 1:
          X2 || (ol(u2, t), a2 = u2.stateNode, typeof a2.componentWillUnmount == "function" && xo(u2, t, a2)), lt2(l2, t, u2);
          break;
        case 21:
          lt2(l2, t, u2);
          break;
        case 22:
          X2 = (a2 = X2) || u2.memoizedState !== null, lt2(l2, t, u2), X2 = a2;
          break;
        case 30:
          ol(u2, t), lt2(l2, t, u2);
          break;
        case 7:
          X2 || ol(u2, t), lt2(l2, t, u2);
          break;
        default:
          lt2(l2, t, u2);
      }
    }
    function Po(l2, t) {
      if (t.memoizedState === null && (l2 = t.alternate, l2 !== null && (l2 = l2.memoizedState, l2 !== null))) {
        l2 = l2.dehydrated;
        try {
          Ha(l2);
        } catch (u2) {
          V2(t, t.return, u2);
        }
      }
    }
    function lm(l2, t) {
      if (t.memoizedState === null && (l2 = t.alternate, l2 !== null && (l2 = l2.memoizedState, l2 !== null && (l2 = l2.dehydrated, l2 !== null)))) try {
        Ha(l2);
      } catch (u2) {
        V2(t, t.return, u2);
      }
    }
    function hg(l2) {
      switch (l2.tag) {
        case 31:
        case 13:
        case 19:
          var t = l2.stateNode;
          return t === null && (t = l2.stateNode = new Tv()), t;
        case 22:
          return l2 = l2.stateNode, t = l2._retryCache, t === null && (t = l2._retryCache = new Tv()), t;
        default:
          throw Error(E2(435, l2.tag));
      }
    }
    function ie(l2, t) {
      var u2 = hg(l2);
      t.forEach(function(a2) {
        if (!u2.has(a2)) {
          u2.add(a2);
          var n3 = Dg.bind(null, l2, a2);
          a2.then(n3, n3);
        }
      });
    }
    function Ol(l2, t, u2) {
      var a2 = t.deletions;
      if (a2 !== null) for (var n3 = 0; n3 < a2.length; n3++) {
        var e = a2[n3], f3 = l2, c2 = t, i3 = c2;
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
        ko(f3, c2, e), F2 = null, Dl = false, f3 = e.alternate, f3 !== null && (f3.return = null), e.return = null;
      }
      if (t.subtreeFlags & 13886) for (t = t.child; t !== null; ) tm(t, l2, u2), t = t.sibling;
    }
    var ut2 = null;
    function tm(l2, t, u2) {
      var a2 = l2.alternate, n3 = l2.flags;
      switch (l2.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          if (n3 & 4 && (a2 = l2.updateQueue, a2 = a2 !== null ? a2.events : null, a2 !== null)) for (var e = 0; e < a2.length; e++) {
            var f3 = a2[e];
            f3.ref.impl = f3.nextImpl;
          }
          Ol(t, l2, u2), _l(l2), n3 & 4 && (mu(3, l2, l2.return), Qn(3, l2), mu(5, l2, l2.return));
          break;
        case 1:
          Ol(t, l2, u2), _l(l2), n3 & 512 && (X2 || a2 === null || ol(a2, a2.return)), n3 & 64 && cl && (l2 = l2.updateQueue, l2 !== null && (t = l2.callbacks, t !== null && (u2 = l2.shared.hiddenCallbacks, l2.shared.hiddenCallbacks = u2 === null ? t : u2.concat(t))));
          break;
        case 26:
          if (e = ut2, Ol(t, l2, u2), _l(l2), n3 & 512 && (X2 || a2 === null || ol(a2, a2.return)), n3 & 4) if (n3 = a2 !== null ? a2.memoizedState : null, u2 = l2.memoizedState, a2 === null) if (u2 === null) if (l2.stateNode === null) if (cl) l2.stateNode = Um(l2.type, l2.memoizedProps, t.containerInfo, l2);
          else {
            l: {
              t = l2.type, u2 = l2.memoizedProps, n3 = e.ownerDocument || e;
              t: switch (t) {
                case "title":
                  a2 = n3.getElementsByTagName("title")[0], (!a2 || a2[qn] || a2[ml] || a2.namespaceURI === "http://www.w3.org/2000/svg" || a2.hasAttribute("itemprop")) && (a2 = n3.createElement(t), n3.head.insertBefore(a2, n3.querySelector("head > title"))), Sl(a2, t, u2), a2[ml] = l2, vl(a2), t = a2;
                  break l;
                case "link":
                  if (e = Zv("link", "href", n3).get(t + (u2.href || ""))) {
                    for (f3 = 0; f3 < e.length; f3++) if (a2 = e[f3], a2.getAttribute("href") === (u2.href == null || u2.href === "" ? null : u2.href) && a2.getAttribute("rel") === (u2.rel == null ? null : u2.rel) && a2.getAttribute("title") === (u2.title == null ? null : u2.title) && a2.getAttribute("crossorigin") === (u2.crossOrigin == null ? null : u2.crossOrigin)) {
                      e.splice(f3, 1);
                      break t;
                    }
                  }
                  a2 = n3.createElement(t), Sl(a2, t, u2), n3.head.appendChild(a2);
                  break;
                case "meta":
                  if (e = Zv("meta", "content", n3).get(t + (u2.content || ""))) {
                    for (f3 = 0; f3 < e.length; f3++) if (a2 = e[f3], a2.getAttribute("content") === (u2.content == null ? null : "" + u2.content) && a2.getAttribute("name") === (u2.name == null ? null : u2.name) && a2.getAttribute("property") === (u2.property == null ? null : u2.property) && a2.getAttribute("http-equiv") === (u2.httpEquiv == null ? null : u2.httpEquiv) && a2.getAttribute("charset") === (u2.charSet == null ? null : u2.charSet)) {
                      e.splice(f3, 1);
                      break t;
                    }
                  }
                  a2 = n3.createElement(t), Sl(a2, t, u2), n3.head.appendChild(a2);
                  break;
                default:
                  throw Error(E2(468, t));
              }
              a2[ml] = l2, vl(a2), t = a2;
            }
            l2.stateNode = t;
          }
          else cl || Hi(e, l2.type, l2.stateNode);
          else l2.stateNode = Vv(e, u2, l2.memoizedProps);
          else n3 !== u2 ? (n3 === null ? (t = a2.stateNode, t === null || X2 || t.parentNode.removeChild(t)) : n3.count--, u2 === null ? cl || Hi(e, l2.type, l2.stateNode) : Vv(e, u2, l2.memoizedProps)) : u2 === null && l2.stateNode !== null && mc(l2, l2.memoizedProps, a2.memoizedProps);
          break;
        case 27:
          Ol(t, l2, u2), _l(l2), n3 & 512 && (X2 || a2 === null || ol(a2, a2.return)), a2 !== null && n3 & 4 && mc(l2, l2.memoizedProps, a2.memoizedProps);
          break;
        case 5:
          if (e = it2, it2 = false, Ol(t, l2, u2), it2 = e, _l(l2), n3 & 512 && (X2 || a2 === null || ol(a2, a2.return)), l2.flags & 32) {
            t = l2.stateNode;
            try {
              ba(t, ""), q = true;
            } catch (g2) {
              V2(l2, l2.return, g2);
            }
          }
          n3 & 4 && l2.stateNode != null && (t = l2.memoizedProps, mc(l2, t, a2 !== null ? a2.memoizedProps : t)), n3 & 1024 && (hc = true);
          break;
        case 6:
          if (Ol(t, l2, u2), _l(l2), n3 & 4) {
            if (l2.stateNode === null) throw Error(E2(162));
            t = l2.memoizedProps, u2 = l2.stateNode;
            try {
              u2.nodeValue = t, q = true;
            } catch (g2) {
              V2(l2, l2.return, g2);
            }
          }
          break;
        case 3:
          if (q = false, re = null, e = ut2, ut2 = Dn(t.containerInfo), Ol(t, l2, u2), ut2 = e, _l(l2), n3 & 4 && a2 !== null && a2.memoizedState.isDehydrated) try {
            Ha(t.containerInfo);
          } catch (g2) {
            V2(l2, l2.return, g2);
          }
          hc && (hc = false, um(l2)), q = false;
          break;
        case 4:
          n3 = it2, it2 = cl, a2 = _1(), e = ut2, ut2 = Dn(l2.stateNode.containerInfo), Ol(t, l2, u2), _l(l2), ut2 = e, q && Pa && (Pe = true), q = a2, it2 = n3;
          break;
        case 12:
          Ol(t, l2, u2), _l(l2);
          break;
        case 31:
          Ol(t, l2, u2), _l(l2), n3 & 4 && (t = l2.updateQueue, t !== null && (l2.updateQueue = null, ie(l2, t)));
          break;
        case 13:
          Ol(t, l2, u2), _l(l2), l2.child.flags & 8192 && l2.memoizedState !== null != (a2 !== null && a2.memoizedState !== null) && (_f = Ql()), n3 & 4 && (t = l2.updateQueue, t !== null && (l2.updateQueue = null, ie(l2, t)));
          break;
        case 22:
          e = l2.memoizedState !== null, f3 = a2 !== null && a2.memoizedState !== null;
          var c2 = cl, i3 = X2, y = it2;
          cl = c2 || e, it2 = y || e, X2 = i3 || f3, Ol(t, l2, u2), X2 = i3, it2 = y, cl = c2, _l(l2), n3 & 8192 && (t = l2.stateNode, t._visibility = e ? t._visibility & -2 : t._visibility | 1, !e || a2 === null || f3 || cl || X2 || (t = f3 || X2, u2 = cl, a2 = X2, cl = e || cl, X2 = t, Lt(l2, 2), cl = u2, X2 = a2), !e && it2 || di(l2, e)), n3 & 4 && (t = l2.updateQueue, t !== null && (u2 = t.retryQueue, u2 !== null && (t.retryQueue = null, ie(l2, u2))));
          break;
        case 19:
          Ol(t, l2, u2), _l(l2), n3 & 4 && (t = l2.updateQueue, t !== null && (l2.updateQueue = null, ie(l2, t)));
          break;
        case 30:
          n3 & 512 && (X2 || a2 === null || ol(a2, a2.return)), n3 = _1(), e = Pa, f3 = (u2 & 335544064) === u2, c2 = l2.memoizedProps, Pa = f3 && Gt(c2.default, c2.update) !== "none", Ol(t, l2, u2), _l(l2), f3 && a2 !== null && q && (l2.flags |= 4), Pa = e, q = n3;
          break;
        case 21:
          break;
        case 7:
          n3 & 512 && (X2 || a2 === null || ol(a2, a2.return)), a2 && a2.stateNode !== null && (a2.stateNode._fragmentFiber = l2);
        default:
          Ol(t, l2, u2), _l(l2);
      }
    }
    function _l(l2) {
      var t = l2.flags;
      if (t & 2) {
        try {
          for (var u2, a2 = l2.return; a2 !== null; ) {
            if (Lo(a2)) {
              u2 = a2;
              break;
            }
            a2 = a2.return;
          }
          a2 = null;
          for (var n3 = l2.return; n3 !== null; ) {
            if (T0(n3)) {
              var e = n3.stateNode;
              a2 === null ? a2 = [e] : a2.push(e);
            }
            if (S0(n3)) break;
            n3 = n3.return;
          }
          var f3 = a2;
          if (u2 == null) throw Error(E2(160));
          switch (u2.tag) {
            case 27:
              var c2 = u2.stateNode, i3 = dc(l2);
              Ie2(l2, i3, c2, f3);
              break;
            case 5:
              var y = u2.stateNode;
              u2.flags & 32 && (ba(y, ""), u2.flags &= -33);
              var g2 = dc(l2);
              Ie2(l2, g2, y, f3);
              break;
            case 3:
            case 4:
              var T = u2.stateNode.containerInfo, o2 = dc(l2);
              ci(l2, o2, T, f3);
              break;
            default:
              throw Error(E2(161));
          }
        } catch (h2) {
          V2(l2, l2.return, h2);
        }
        l2.flags &= -3;
      }
      t & 4096 && (l2.flags &= -4097);
    }
    function um(l2) {
      if (l2.subtreeFlags & 1024) for (l2 = l2.child; l2 !== null; ) {
        var t = l2;
        um(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Ca = true, t.reset(), Ca = false), l2 = l2.sibling;
      }
    }
    function wu(l2, t) {
      if (t.subtreeFlags & 9270) for (t = t.child; t !== null; ) am(t, l2), t = t.sibling;
      else Wo(t, false);
    }
    function am(l2, t) {
      var u2 = l2.alternate;
      if (u2 === null) ii(l2, false);
      else switch (l2.tag) {
        case 3:
          if (mi = vt = false, Sv(), wu(t, l2), !vt && !Pe) {
            if (l2 = mt, l2 !== null) for (var a2 = 0; a2 < l2.length; a2 += 3) {
              u2 = l2[a2];
              var n3 = l2[a2 + 1];
              Cm(u2, l2[a2 + 2]), u2 = u2.ownerDocument.documentElement, u2 !== null && u2.animate({ opacity: [0, 0], pointerEvents: ["none", "none"] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition-group(" + n3 + ")" });
            }
            l2 = t.containerInfo, l2 = l2.nodeType === 9 ? l2.documentElement : l2.ownerDocument.documentElement, l2 !== null && l2.style.viewTransitionName === "" && (l2.style.viewTransitionName = "none", l2.animate({ opacity: [0, 0], pointerEvents: ["none", "none"] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition-group(root)" }), l2.animate({ width: [0, 0], height: [0, 0] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition" })), mi = true;
          }
          mt = null;
          break;
        case 5:
          wu(t, l2);
          break;
        case 4:
          a2 = vt, vt = false, wu(t, l2), vt && (Pe = true), vt = a2;
          break;
        case 22:
          l2.memoizedState === null && (u2.memoizedState !== null ? ii(l2, false) : wu(t, l2));
          break;
        case 30:
          a2 = vt, n3 = Sv(), vt = false, wu(t, l2), vt && (l2.flags |= 4);
          var e = l2.memoizedProps, f3 = l2.stateNode;
          t = Ct2(e, f3), f3 = Ct2(u2.memoizedProps, f3);
          var c2 = Gt(e.default, e.update);
          c2 === "none" ? t = false : (e = u2.memoizedState, u2.memoizedState = null, u2 = l2.child, Ul = 0, t = E0(l2, u2, t, f3, c2, e, true), Ul !== (e === null ? 0 : e.length) && (l2.flags |= 32)), (l2.flags & 4) !== 0 && t ? (Aa(l2, l2.memoizedProps.onUpdate), mt = n3) : n3 !== null && (n3.push.apply(n3, mt), mt = n3), vt = (l2.flags & 32) !== 0 ? true : a2;
          break;
        default:
          wu(t, l2);
      }
    }
    function yt(l2, t) {
      if (t.subtreeFlags & 8772) for (t = t.child; t !== null; ) Fo(l2, t.alternate, t), t = t.sibling;
    }
    function Lt(l2, t) {
      for (l2 = l2.child; l2 !== null; ) {
        var u2 = l2, a2 = t;
        switch (u2.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            mu(4, u2, u2.return), Lt(u2, a2);
            break;
          case 1:
            ol(u2, u2.return);
            var n3 = u2.stateNode;
            typeof n3.componentWillUnmount == "function" && xo(u2, u2.return, n3), Lt(u2, a2);
            break;
          case 27:
            (a2 & 2) !== 0 && jm(u2.stateNode, u2.type, u2.memoizedProps);
          case 5:
            ol(u2, u2.return), u2.tag !== 5 && u2.tag !== 27 || yn(u2), Lt(u2, a2);
            break;
          case 6:
            yn(u2);
            break;
          case 26:
            ol(u2, u2.return), n3 = u2.stateNode, u2.memoizedState !== null || n3 === null || X2 || n3.parentNode.removeChild(n3), Lt(u2, a2);
            break;
          case 22:
            u2.memoizedState === null && Lt(u2, a2);
            break;
          case 30:
            ol(u2, u2.return), Lt(u2, a2);
            break;
          case 7:
            ol(u2, u2.return);
          default:
            Lt(u2, a2);
        }
        l2 = l2.sibling;
      }
    }
    function tt2(l2, t, u2) {
      for (u2 = (t.subtreeFlags & 8772) !== 0 ? u2 : u2 & -2, t = t.child; t !== null; ) {
        var a2 = t.alternate, n3 = l2, e = t, f3 = e.flags, c2 = (u2 & 1) !== 0;
        switch (e.tag) {
          case 0:
          case 11:
          case 15:
            tt2(n3, e, u2), Qn(4, e);
            break;
          case 1:
            if (tt2(n3, e, u2), a2 = e, n3 = a2.stateNode, typeof n3.componentDidMount == "function") try {
              n3.componentDidMount();
            } catch (g2) {
              V2(a2, a2.return, g2);
            }
            if (a2 = e, n3 = a2.updateQueue, n3 !== null) {
              var i3 = a2.stateNode;
              try {
                var y = n3.shared.hiddenCallbacks;
                if (y !== null) for (n3.shared.hiddenCallbacks = null, n3 = 0; n3 < y.length; n3++) Fy(y[n3], i3);
              } catch (g2) {
                V2(a2, a2.return, g2);
              }
            }
            c2 && f3 & 64 && Zo(e), ot2(e, e.return);
            break;
          case 27:
            (u2 & 2) !== 0 && po(e);
          case 5:
            e.tag !== 5 && e.tag !== 27 || hv(e), tt2(n3, e, u2), c2 && a2 === null && f3 & 4 && fi(e), ot2(e, e.return);
            break;
          case 6:
            hv(e);
            break;
          case 26:
            i3 = e.stateNode, e.memoizedState !== null || i3 === null || cl || Hi(Dn(i3.ownerDocument), e.type, i3), tt2(n3, e, u2), c2 && a2 === null && f3 & 4 && fi(e), ot2(e, e.return);
            break;
          case 12:
            tt2(n3, e, u2);
            break;
          case 31:
            tt2(n3, e, u2), c2 && f3 & 4 && Po(n3, e);
            break;
          case 13:
            tt2(n3, e, u2), c2 && f3 & 4 && lm(n3, e);
            break;
          case 22:
            e.memoizedState === null && tt2(n3, e, u2), ot2(e, e.return);
            break;
          case 30:
            tt2(n3, e, u2), ot2(e, e.return);
            break;
          case 7:
            ot2(e, e.return);
          default:
            tt2(n3, e, u2);
        }
        t = t.sibling;
      }
    }
    function s0(l2, t) {
      var u2 = null;
      l2 !== null && l2.memoizedState !== null && l2.memoizedState.cachePool !== null && (u2 = l2.memoizedState.cachePool.pool), l2 = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l2 = t.memoizedState.cachePool.pool), l2 !== u2 && (l2 != null && l2.refCount++, u2 != null && Gn(u2));
    }
    function z0(l2, t) {
      l2 = null, t.alternate !== null && (l2 = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== l2 && (t.refCount++, l2 != null && Gn(l2));
    }
    function Kl(l2, t, u2, a2) {
      var n3 = (u2 & 335544064) === u2;
      if (t.subtreeFlags & (n3 ? 10262 : 10256)) for (t = t.child; t !== null; ) nm(l2, t, u2, a2), t = t.sibling;
      else n3 && wo(t);
    }
    function nm(l2, t, u2, a2) {
      var n3 = (u2 & 335544064) === u2;
      n3 && t.alternate === null && t.return !== null && t.return.alternate !== null && Ne(t);
      var e = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          Kl(l2, t, u2, a2), e & 2048 && Qn(9, t);
          break;
        case 1:
          Kl(l2, t, u2, a2);
          break;
        case 3:
          Kl(l2, t, u2, a2), n3 && mi && (l2 = l2.containerInfo, l2 = l2.nodeType === 9 ? l2.body : l2.nodeName === "HTML" ? l2.ownerDocument.body : l2, l2.style.viewTransitionName === "root" && (l2.style.viewTransitionName = ""), l2 = l2.ownerDocument.documentElement, l2 !== null && l2.style.viewTransitionName === "none" && (l2.style.viewTransitionName = "")), e & 2048 && (e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Gn(e)));
          break;
        case 12:
          if (e & 2048) {
            Kl(l2, t, u2, a2), e = t.stateNode;
            try {
              var f3 = t.memoizedProps, c2 = f3.id, i3 = f3.onPostCommit;
              typeof i3 == "function" && i3(c2, t.alternate === null ? "mount" : "update", e.passiveEffectDuration, -0);
            } catch (y) {
              V2(t, t.return, y);
            }
          } else Kl(l2, t, u2, a2);
          break;
        case 31:
          Kl(l2, t, u2, a2);
          break;
        case 13:
          Kl(l2, t, u2, a2);
          break;
        case 23:
          break;
        case 22:
          f3 = t.stateNode, c2 = t.alternate, t.memoizedState !== null ? (n3 && c2 !== null && c2.memoizedState === null && Ne(c2), f3._visibility & 2 ? Kl(l2, t, u2, a2) : on(l2, t)) : (n3 && c2 !== null && c2.memoizedState !== null && Ne(t), f3._visibility & 2 ? Kl(l2, t, u2, a2) : (f3._visibility |= 2, Fu(l2, t, u2, a2, (t.subtreeFlags & 10256) !== 0 || false))), e & 2048 && s0(c2, t);
          break;
        case 24:
          Kl(l2, t, u2, a2), e & 2048 && z0(t.alternate, t);
          break;
        case 30:
          n3 && (e = t.alternate, e !== null && (st2(e.child, true), st2(t.child, true))), Kl(l2, t, u2, a2);
          break;
        default:
          Kl(l2, t, u2, a2);
      }
    }
    function Fu(l2, t, u2, a2, n3) {
      for (n3 = n3 && ((t.subtreeFlags & 10256) !== 0 || false), t = t.child; t !== null; ) {
        var e = l2, f3 = t, c2 = u2, i3 = a2, y = f3.flags;
        switch (f3.tag) {
          case 0:
          case 11:
          case 15:
            Fu(e, f3, c2, i3, n3), Qn(8, f3);
            break;
          case 23:
            break;
          case 22:
            var g2 = f3.stateNode;
            f3.memoizedState !== null ? g2._visibility & 2 ? Fu(e, f3, c2, i3, n3) : on(e, f3) : (g2._visibility |= 2, Fu(e, f3, c2, i3, n3)), n3 && y & 2048 && s0(f3.alternate, f3);
            break;
          case 24:
            Fu(e, f3, c2, i3, n3), n3 && y & 2048 && z0(f3.alternate, f3);
            break;
          default:
            Fu(e, f3, c2, i3, n3);
        }
        t = t.sibling;
      }
    }
    function on(l2, t) {
      if (t.subtreeFlags & 10256) for (t = t.child; t !== null; ) {
        var u2 = l2, a2 = t, n3 = a2.flags;
        switch (a2.tag) {
          case 22:
            on(u2, a2), n3 & 2048 && s0(a2.alternate, a2);
            break;
          case 24:
            on(u2, a2), n3 & 2048 && z0(a2.alternate, a2);
            break;
          default:
            on(u2, a2);
        }
        t = t.sibling;
      }
    }
    var zu = 8192;
    function Tu(l2, t, u2) {
      if (l2.subtreeFlags & zu) for (l2 = l2.child; l2 !== null; ) em(l2, t, u2), l2 = l2.sibling;
    }
    function em(l2, t, u2) {
      switch (l2.tag) {
        case 26:
          Tu(l2, t, u2), l2.flags & zu && (l2.memoizedState !== null ? ES(u2, ut2, l2.memoizedState, l2.memoizedProps) : (l2 = l2.stateNode, (t & 335544128) === t && Lv(u2, l2)));
          break;
        case 5:
          Tu(l2, t, u2), l2.flags & zu && (l2 = l2.stateNode, (t & 335544128) === t && Lv(u2, l2));
          break;
        case 3:
        case 4:
          var a2 = ut2;
          ut2 = Dn(l2.stateNode.containerInfo), Tu(l2, t, u2), ut2 = a2;
          break;
        case 22:
          l2.memoizedState === null && (a2 = l2.alternate, a2 !== null && a2.memoizedState !== null ? (a2 = zu, zu = 16777216, Tu(l2, t, u2), zu = a2) : Tu(l2, t, u2));
          break;
        case 30:
          if ((l2.flags & zu) !== 0 && (a2 = l2.memoizedProps.name, a2 != null && a2 !== "auto")) {
            var n3 = l2.stateNode;
            n3.paired = null, Gl === null && (Gl = /* @__PURE__ */ new Map()), Gl.set(a2, n3);
          }
          Tu(l2, t, u2);
          break;
        default:
          Tu(l2, t, u2);
      }
    }
    function fm(l2) {
      var t = l2.alternate;
      if (t !== null && (l2 = t.child, l2 !== null)) {
        t.child = null;
        do
          t = l2.sibling, l2.sibling = null, l2 = t;
        while (l2 !== null);
      }
    }
    function Ja(l2) {
      var t = l2.deletions;
      if ((l2.flags & 16) !== 0) {
        if (t !== null) for (var u2 = 0; u2 < t.length; u2++) {
          var a2 = t[u2];
          il = a2, im(a2, l2);
        }
        fm(l2);
      }
      if (l2.subtreeFlags & 10256) for (l2 = l2.child; l2 !== null; ) cm(l2), l2 = l2.sibling;
    }
    function cm(l2) {
      switch (l2.tag) {
        case 0:
        case 11:
        case 15:
          Ja(l2), l2.flags & 2048 && mu(9, l2, l2.return);
          break;
        case 3:
          Ja(l2);
          break;
        case 12:
          Ja(l2);
          break;
        case 22:
          var t = l2.stateNode;
          l2.memoizedState !== null && t._visibility & 2 && (l2.return === null || l2.return.tag !== 13) ? (t._visibility &= -3, De2(l2)) : Ja(l2);
          break;
        default:
          Ja(l2);
      }
    }
    function De2(l2) {
      var t = l2.deletions;
      if ((l2.flags & 16) !== 0) {
        if (t !== null) for (var u2 = 0; u2 < t.length; u2++) {
          var a2 = t[u2];
          il = a2, im(a2, l2);
        }
        fm(l2);
      }
      for (l2 = l2.child; l2 !== null; ) {
        switch (t = l2, t.tag) {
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
        l2 = l2.sibling;
      }
    }
    function im(l2, t) {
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
        else l: for (u2 = l2; il !== null; ) {
          a2 = il;
          var n3 = a2.sibling, e = a2.return;
          if (Io(a2), a2 === u2) {
            il = null;
            break l;
          }
          if (n3 !== null) {
            n3.return = e, il = n3;
            break l;
          }
          il = e;
        }
      }
    }
    var gg = { getCacheForType: function(l2) {
      var t = dl(ul), u2 = t.data.get(l2);
      return u2 === void 0 && (u2 = l2(), t.data.set(l2, u2)), u2;
    }, cacheSignal: function() {
      return dl(ul).controller.signal;
    } }, Sg = typeof WeakMap == "function" ? WeakMap : Map, B2 = 0, x = null, C = null, R = 0, Q2 = 0, Yl = null, $t2 = false, Ga = false, b0 = false, qt2 = 0, k2 = 0, du = 0, Mu = 0, lf = 0, Xl = 0, _a = 0, mn = null, Ml = null, gi = false, _f = 0, vm = 0, tf = 1 / 0, uf = null, eu = null, $ = 0, nt2 = null, Bu = null, Et2 = 0, Si = 0, Ti = null, ym = null, Sa = null, Ta = null, Ea = null, dn = 0, Me2 = null;
    function Zl() {
      return (B2 & 2) !== 0 && R !== 0 ? R & -R : A2.T !== null ? _0() : dy();
    }
    function om() {
      if (Xl === 0) if ((R & 536870912) === 0 || U) {
        var l2 = Fn;
        Fn <<= 1, (Fn & 3932160) === 0 && (Fn = 262144), Xl = l2;
      } else Xl = 536870912;
      return l2 = Tl.current, l2 !== null && (l2.flags |= 32), Xl;
    }
    function Aa(l2, t) {
      if (t != null) {
        var u2 = l2.stateNode, a2 = u2.ref;
        a2 === null && (a2 = u2.ref = Rm(Ct2(l2.memoizedProps, u2))), Ta === null && (Ta = []), Ta.push(t.bind(null, a2));
      }
    }
    function Cl(l2, t, u2) {
      (l2 === x && (Q2 === 2 || Q2 === 9) || l2.cancelPendingCommit !== null) && (Na(l2, 0), It(l2, R, Xl, false)), Yn(l2, u2), ((B2 & 2) === 0 || l2 !== x) && (l2 === x && ((B2 & 2) === 0 && (Mu |= u2), k2 === 4 && It(l2, R, Xl, false)), bt(l2));
    }
    function mm(l2, t, u2) {
      if ((B2 & 6) !== 0) throw Error(E2(327));
      var a2 = !u2 && (t & 127) === 0 && (t & l2.expiredLanes) === 0 || Rn(l2, t), n3 = a2 ? sg(l2, t) : gc(l2, t, true), e = a2;
      do {
        if (n3 === 0) {
          Ga && !a2 && It(l2, t, 0, false);
          break;
        } else {
          if (u2 = l2.current.alternate, e && !Tg(u2)) {
            n3 = gc(l2, t, false), e = false;
            continue;
          }
          if (n3 === 2) {
            if (e = t, l2.errorRecoveryDisabledLanes & e) var f3 = 0;
            else f3 = l2.pendingLanes & -536870913, f3 = f3 !== 0 ? f3 : f3 & 536870912 ? 536870912 : 0;
            if (f3 !== 0) {
              t = f3;
              l: {
                var c2 = l2;
                n3 = mn;
                var i3 = c2.current.memoizedState.isDehydrated;
                if (i3 && (Na(c2, f3).flags |= 256), f3 = gc(c2, f3, false), f3 !== 2 && f3 !== 6) {
                  if (b0 && !i3) {
                    c2.errorRecoveryDisabledLanes |= e, Mu |= e, n3 = 4;
                    break l;
                  }
                  e = Ml, Ml = n3, e !== null && (Ml === null ? Ml = e : Ml.push.apply(Ml, e));
                }
                n3 = f3;
              }
              if (e = false, n3 !== 2) continue;
            }
          }
          if (n3 === 1) {
            Na(l2, 0), It(l2, t, 0, true);
            break;
          }
          l: {
            switch (a2 = l2, e = n3, e) {
              case 0:
              case 1:
                throw Error(E2(345));
              case 4:
                if ((t & 4194048) !== t && (t & 62914560) !== t) break;
              case 6:
                It(a2, t, Xl, !$t2);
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
            if ((t & 62914560) === t && (n3 = _f + 300 - Ql(), 10 < n3)) {
              if (It(a2, t, Xl, !$t2), vf(a2, 0, true) !== 0) break l;
              Et2 = t, a2.timeoutHandle = N0(Ev.bind(null, a2, u2, Ml, uf, gi, t, Xl, Mu, _a, $t2, e, "Throttled", -0, 0), n3);
              break l;
            }
            Ev(a2, u2, Ml, uf, gi, t, Xl, Mu, _a, $t2, e, null, -0, 0);
          }
        }
        break;
      } while (true);
      bt(l2);
    }
    function Ev(l2, t, u2, a2, n3, e, f3, c2, i3, y, g2, T, o2, h2) {
      l2.timeoutHandle = -1;
      var s = t.subtreeFlags, b = (e & 335544064) === e;
      if (T = null, (b || s & 8192 || (s & 16785408) === 16785408) && (T = { stylesheets: null, count: 0, imgCount: 0, imgBytes: 0, suspenseyImages: [], waitingForImages: true, waitingForViewTransition: false, unsuspend: ht2 }, Gl = null, em(t, e, T), b && (s = T, b = l2.containerInfo, b = (b.nodeType === 9 ? b : b.ownerDocument).__reactViewTransition, b != null && (s.count++, s.waitingForViewTransition = true, s = Mn.bind(s), b.finished.then(s, s))), s = (e & 62914560) === e ? _f - Ql() : (e & 4194048) === e ? vm - Ql() : 0, s = sS(T, s), s !== null)) {
        Et2 = e, l2.cancelPendingCommit = s(zv.bind(null, l2, t, e, u2, a2, n3, f3, c2, i3, y, g2, T, null, o2, h2)), It(l2, e, f3, !y);
        return;
      }
      zv(l2, t, e, u2, a2, n3, f3, c2, i3, y, g2, T);
    }
    function Tg(l2) {
      for (var t = l2; ; ) {
        var u2 = t.tag;
        if ((u2 === 0 || u2 === 11 || u2 === 15) && t.flags & 16384 && (u2 = t.updateQueue, u2 !== null && (u2 = u2.stores, u2 !== null))) for (var a2 = 0; a2 < u2.length; a2++) {
          var n3 = u2[a2], e = n3.getSnapshot;
          n3 = n3.value;
          try {
            if (!xl(e(), n3)) return false;
          } catch {
            return false;
          }
        }
        if (u2 = t.child, t.subtreeFlags & 16384 && u2 !== null) u2.return = t, t = u2;
        else {
          if (t === l2) break;
          for (; t.sibling === null; ) {
            if (t.return === null || t.return === l2) return true;
            t = t.return;
          }
          t.sibling.return = t.return, t = t.sibling;
        }
      }
      return true;
    }
    function It(l2, t, u2, a2) {
      t = iy(l2, t), t &= ~lf, t &= ~Mu, l2.suspendedLanes |= t, l2.pingedLanes &= ~t, a2 && (l2.warmLanes |= t), a2 = l2.expirationTimes;
      for (var n3 = t; 0 < n3; ) {
        var e = 31 - Vl(n3), f3 = 1 << e;
        a2[e] = -1, n3 &= ~f3;
      }
      u2 !== 0 && yy(l2, u2, t);
    }
    function Af() {
      return (B2 & 6) === 0 ? (jn(0, false), false) : true;
    }
    function O0() {
      if (C !== null) {
        if (Q2 === 0) var l2 = C.return;
        else l2 = C, Dt2 = Vu = null, e0(l2), da = null, zn = 0, l2 = C;
        for (; l2 !== null; ) Vo(l2.alternate, l2), l2 = l2.return;
        C = null;
      }
    }
    function Na(l2, t) {
      var u2 = l2.timeoutHandle;
      return u2 !== -1 && (l2.timeoutHandle = -1, jg(u2)), u2 = l2.cancelPendingCommit, u2 !== null && (l2.cancelPendingCommit = null, u2()), Et2 = 0, O0(), x = l2, C = u2 = Mt2(l2.current, null), R = t, Q2 = 0, Yl = null, $t2 = false, Ga = Rn(l2, t), b0 = false, _a = Xl = lf = Mu = du = k2 = 0, Ml = mn = null, gi = false, qt2 = iy(l2, t), hf(), u2;
    }
    function dm(l2, t) {
      M = null, A2.H = We2, t === qa || t === Tf ? (t = K1(), Q2 = 3) : t === Ii ? (t = K1(), Q2 = 4) : Q2 = t === d0 ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Yl = t, C === null && (k2 = 1, Fe2(l2, $l(t, l2.current)));
    }
    function hm() {
      var l2 = Tl.current;
      return l2 === null ? true : (R & 4194048) === R ? zl === null : (R & 62914560) === R || (R & 536870912) !== 0 ? l2 === zl : false;
    }
    function gm() {
      var l2 = A2.H;
      return A2.H = We2, l2 === null ? We2 : l2;
    }
    function Sm() {
      var l2 = A2.A;
      return A2.A = gg, l2;
    }
    function af() {
      k2 = 4, $t2 || (R & 4194048) !== R && Tl.current !== null || (Ga = true), (du & 134217727) === 0 && (Mu & 134217727) === 0 || x === null || It(x, R, Xl, false);
    }
    function gc(l2, t, u2) {
      var a2 = B2;
      B2 |= 2;
      var n3 = gm(), e = Sm();
      (x !== l2 || R !== t) && (uf = null, Na(l2, t)), t = false;
      var f3 = k2;
      l: do
        try {
          if (Q2 !== 0 && C !== null) {
            var c2 = C, i3 = Yl;
            switch (Q2) {
              case 8:
                O0(), f3 = 6;
                break l;
              case 3:
              case 2:
              case 9:
              case 6:
                Tl.current === null && (t = true);
                var y = Q2;
                if (Q2 = 0, Yl = null, ia(l2, c2, i3, y), u2 && Ga) {
                  f3 = 0;
                  break l;
                }
                break;
              default:
                y = Q2, Q2 = 0, Yl = null, ia(l2, c2, i3, y);
            }
          }
          Eg(), f3 = k2;
          break;
        } catch (g2) {
          dm(l2, g2);
        }
      while (true);
      return t && l2.shellSuspendCounter++, Dt2 = Vu = null, B2 = a2, A2.H = n3, A2.A = e, C === null && (x = null, R = 0, hf()), f3;
    }
    function Eg() {
      for (; C !== null; ) Tm(C);
    }
    function sg(l2, t) {
      var u2 = B2;
      B2 |= 2;
      var a2 = gm(), n3 = Sm();
      x !== l2 || R !== t ? (uf = null, tf = Ql() + 500, Na(l2, t)) : Ga = Rn(l2, t);
      l: do
        try {
          if (Q2 !== 0 && C !== null) {
            t = C;
            var e = Yl;
            t: switch (Q2) {
              case 1:
                Q2 = 0, Yl = null, ia(l2, t, e, 1);
                break;
              case 2:
              case 9:
                if (p1(e)) {
                  Q2 = 0, Yl = null, sv(t);
                  break;
                }
                t = function() {
                  Q2 !== 2 && Q2 !== 9 || x !== l2 || (Q2 = 7), bt(l2);
                }, e.then(t, t);
                break l;
              case 3:
                Q2 = 7;
                break l;
              case 4:
                Q2 = 5;
                break l;
              case 7:
                p1(e) ? (Q2 = 0, Yl = null, sv(t)) : (Q2 = 0, Yl = null, ia(l2, t, e, 7));
                break;
              case 5:
                var f3 = null;
                switch (C.tag) {
                  case 26:
                    f3 = C.memoizedState;
                  case 5:
                  case 27:
                    var c2 = C;
                    if (f3 ? xm(f3) : c2.stateNode.complete) {
                      Q2 = 0, Yl = null;
                      var i3 = c2.sibling;
                      if (i3 !== null) C = i3;
                      else {
                        var y = c2.return;
                        y !== null ? (C = y, Nf(y)) : C = null;
                      }
                      break t;
                    }
                }
                Q2 = 0, Yl = null, ia(l2, t, e, 5);
                break;
              case 6:
                Q2 = 0, Yl = null, ia(l2, t, e, 6);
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
          dm(l2, g2);
        }
      while (true);
      return Dt2 = Vu = null, A2.H = a2, A2.A = n3, B2 = u2, C !== null ? 0 : (x = null, R = 0, hf(), k2);
    }
    function zg() {
      for (; C !== null && !Xd(); ) Tm(C);
    }
    function Tm(l2) {
      var t = jo(l2.alternate, l2, qt2);
      l2.memoizedProps = l2.pendingProps, t === null ? Nf(l2) : C = t;
    }
    function sv(l2) {
      var t = l2, u2 = t.alternate;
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
          Vo(u2, t), t = C = Vy(t, qt2), t = jo(u2, t, qt2);
      }
      l2.memoizedProps = l2.pendingProps, t === null ? Nf(l2) : C = t;
    }
    function ia(l2, t, u2, a2) {
      Dt2 = Vu = null, e0(t), da = null, zn = 0;
      var n3 = t.return;
      try {
        if (cg(l2, n3, t, u2, R)) {
          k2 = 1, Fe2(l2, $l(u2, l2.current)), C = null;
          return;
        }
      } catch (e) {
        if (n3 !== null) throw C = n3, e;
        k2 = 1, Fe2(l2, $l(u2, l2.current)), C = null;
        return;
      }
      t.flags & 32768 ? (U || a2 === 1 ? l2 = true : Ga || (R & 536870912) !== 0 ? l2 = false : ($t2 = l2 = true, (a2 === 2 || a2 === 9 || a2 === 3 || a2 === 6) && (a2 = Tl.current, a2 !== null && a2.tag === 13 && (a2.flags |= 16384))), Em(t, l2)) : Nf(t);
    }
    function Nf(l2) {
      var t = l2;
      do {
        if ((t.flags & 32768) !== 0) {
          Em(t, $t2);
          return;
        }
        l2 = t.return;
        var u2 = og(t.alternate, t, qt2);
        if (u2 !== null) {
          C = u2;
          return;
        }
        if (t = t.sibling, t !== null) {
          C = t;
          return;
        }
        C = t = l2;
      } while (t !== null);
      k2 === 0 && (k2 = 5);
    }
    function Em(l2, t) {
      do {
        var u2 = mg(l2.alternate, l2);
        if (u2 !== null) {
          u2.flags &= 32767, C = u2;
          return;
        }
        if (u2 = l2.return, u2 !== null && (u2.flags |= 32768, u2.subtreeFlags = 0, u2.deletions = null), !t && (l2 = l2.sibling, l2 !== null)) {
          C = l2;
          return;
        }
        C = l2 = u2;
      } while (l2 !== null);
      k2 = 6, C = null;
    }
    function zv(l2, t, u2, a2, n3, e, f3, c2, i3, y, g2, T) {
      l2.cancelPendingCommit = null;
      do
        Df();
      while ($ !== 0);
      if ((B2 & 6) !== 0) throw Error(E2(327));
      if (t !== null) {
        if (t === l2.current) throw Error(E2(177));
        l2 === x && (C = x = null, R = 0), Bu = t, nt2 = l2, Et2 = u2, Ti = n3, ym = a2, bg(l2, t, u2, f3, c2, i3, T);
      }
    }
    function bg(l2, t, u2, a2, n3, e, f3) {
      var c2 = t.lanes | t.childLanes;
      if (Si = c2, c2 |= Ki, wd(l2, u2, c2, a2, n3, e), Ta = null, (u2 & 335544064) === u2 ? (Ea = Fh(l2), a2 = 10262) : (Ea = null, a2 = 10256), (t.subtreeFlags & a2) !== 0 || (t.flags & a2) !== 0 ? (l2.callbackNode = null, l2.callbackPriority = 0, Mg(Ge2, function() {
        return bi(), null;
      })) : (l2.callbackNode = null, l2.callbackPriority = 0), ke = false, a2 = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a2) {
        a2 = A2.T, A2.T = null, n3 = G2.p, G2.p = 2, e = B2, B2 |= 4;
        try {
          dg(l2, t, u2);
        } finally {
          B2 = e, G2.p = n3, A2.T = a2;
        }
      }
      $ = 1, ke ? Sa = Kg(f3, l2.containerInfo, Ea, Ei, si, _g, zi, bi, Og, null, null) : (Ei(), si(), zi());
    }
    function Og(l2) {
      if ($ !== 0) {
        var t = nt2.onRecoverableError;
        t(l2, { componentStack: null });
      }
    }
    function _g() {
      $ === 3 && ($ = 0, am(Bu, nt2), $ = 4);
    }
    function Ei() {
      if ($ === 1) {
        $ = 0;
        var l2 = nt2, t = Bu, u2 = Et2, a2 = (t.flags & 13878) !== 0;
        if ((t.subtreeFlags & 13878) !== 0 || a2) {
          a2 = A2.T, A2.T = null;
          var n3 = G2.p;
          G2.p = 2;
          var e = B2;
          B2 |= 4;
          try {
            Pa = Pe = false, tm(t, l2, u2), u2 = Ni;
            var f3 = Ry(l2.containerInfo), c2 = u2.focusedElem, i3 = u2.selectionRange;
            if (f3 !== c2 && c2 && c2.ownerDocument && Hy(c2.ownerDocument.documentElement, c2)) {
              if (i3 !== null && pi(c2)) {
                var y = i3.start, g2 = i3.end;
                if (g2 === void 0 && (g2 = y), "selectionStart" in c2) c2.selectionStart = y, c2.selectionEnd = Math.min(g2, c2.value.length);
                else {
                  var T = c2.ownerDocument || document, o2 = T && T.defaultView || window;
                  if (o2.getSelection) {
                    var h2 = o2.getSelection(), s = c2.textContent.length, b = Math.min(i3.start, s), D2 = i3.end === void 0 ? b : Math.min(i3.end, s);
                    !h2.extend && b > D2 && (f3 = D2, D2 = b, b = f3);
                    var m2 = G1(c2, b), v = G1(c2, D2);
                    if (m2 && v && (h2.rangeCount !== 1 || h2.anchorNode !== m2.node || h2.anchorOffset !== m2.offset || h2.focusNode !== v.node || h2.focusOffset !== v.offset)) {
                      var d = T.createRange();
                      d.setStart(m2.node, m2.offset), h2.removeAllRanges(), b > D2 ? (h2.addRange(d), h2.extend(v.node, v.offset)) : (d.setEnd(v.node, v.offset), h2.addRange(d));
                    }
                  }
                }
              }
              for (T = [], h2 = c2; h2 = h2.parentNode; ) h2.nodeType === 1 && T.push({ element: h2, left: h2.scrollLeft, top: h2.scrollTop });
              for (typeof c2.focus == "function" && c2.focus(), c2 = 0; c2 < T.length; c2++) {
                var S = T[c2];
                S.element.scrollLeft = S.left, S.element.scrollTop = S.top;
              }
            }
            Ca = !!Ai, Ni = Ai = null;
          } finally {
            B2 = e, G2.p = n3, A2.T = a2;
          }
        }
        l2.current = t, $ = 2;
      }
    }
    function si() {
      if ($ === 2) {
        $ = 0;
        var l2 = nt2, t = Bu, u2 = (t.flags & 8772) !== 0;
        if ((t.subtreeFlags & 8772) !== 0 || u2) {
          u2 = A2.T, A2.T = null;
          var a2 = G2.p;
          G2.p = 2;
          var n3 = B2;
          B2 |= 4;
          try {
            Fo(l2, t.alternate, t);
          } finally {
            B2 = n3, G2.p = a2, A2.T = u2;
          }
        }
        $ = 3;
      }
    }
    function zi() {
      if ($ === 4 || $ === 3) {
        $ = 0;
        var l2 = Sa;
        Sa = null, Qd();
        var t = nt2, u2 = Bu, a2 = Et2, n3 = ym, e = (a2 & 335544064) === a2 ? 10262 : 10256;
        if ((u2.subtreeFlags & e) !== 0 || (u2.flags & e) !== 0 ? $ = 5 : ($ = 0, Bu = nt2 = null, sm(t, t.pendingLanes)), e = t.pendingLanes, e === 0 && (eu = null), Qi(a2), u2 = u2.stateNode, jl && typeof jl.onCommitFiberRoot == "function") try {
          jl.onCommitFiberRoot(Hn, u2, void 0, (u2.current.flags & 128) === 128);
        } catch {
        }
        if (n3 !== null) {
          u2 = A2.T, e = G2.p, G2.p = 2, A2.T = null;
          try {
            for (var f3 = t.onRecoverableError, c2 = 0; c2 < n3.length; c2++) {
              var i3 = n3[c2];
              f3(i3.value, { componentStack: i3.stack });
            }
          } finally {
            A2.T = u2, G2.p = e;
          }
        }
        if (n3 = Ta, f3 = Ea, Ea = null, n3 !== null && (Ta = null, f3 === null && (f3 = []), l2 !== null)) for (i3 = 0; i3 < n3.length; i3++) u2 = (0, n3[i3])(f3), u2 !== void 0 && l2.finished.finally(u2);
        (Et2 & 3) !== 0 && Df(), bt(t), e = t.pendingLanes, (a2 & 261930) !== 0 && (e & 42) !== 0 ? t === Me2 ? dn++ : (dn = 0, Me2 = t) : (dn = 0, Me2 = null), jn(0, false);
      }
    }
    function sm(l2, t) {
      (l2.pooledCacheLanes &= t) === 0 && (t = l2.pooledCache, t != null && (l2.pooledCache = null, Gn(t)));
    }
    function Df() {
      return Sa !== null && (Sa.skipTransition(), Sa = null), Ei(), si(), zi(), bi();
    }
    function bi() {
      if ($ !== 5) return false;
      var l2 = nt2, t = Si;
      Si = 0;
      var u2 = Qi(Et2), a2 = A2.T, n3 = G2.p;
      try {
        G2.p = 32 > u2 ? 32 : u2, A2.T = null, u2 = Ti, Ti = null;
        var e = nt2, f3 = Et2;
        if ($ = 0, Bu = nt2 = null, Et2 = 0, (B2 & 6) !== 0) throw Error(E2(331));
        var c2 = B2;
        if (B2 |= 4, cm(e.current), nm(e, e.current, f3, u2), B2 = c2, jn(0, false), jl && typeof jl.onPostCommitFiberRoot == "function") try {
          jl.onPostCommitFiberRoot(Hn, e);
        } catch {
        }
        return true;
      } finally {
        G2.p = n3, A2.T = a2, sm(l2, t);
      }
    }
    function bv(l2, t, u2) {
      t = $l(u2, t), t = li(l2.stateNode, t, 2), l2 = uu(l2, t, 2), l2 !== null && (Yn(l2, 2), bt(l2));
    }
    function V2(l2, t, u2) {
      if (l2.tag === 3) bv(l2, l2, u2);
      else for (; t !== null; ) {
        if (t.tag === 3) {
          bv(t, l2, u2);
          break;
        } else if (t.tag === 1) {
          var a2 = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a2.componentDidCatch == "function" && (eu === null || !eu.has(a2))) {
            l2 = $l(u2, l2), u2 = qo(2), a2 = uu(t, u2, 2), a2 !== null && (Bo(u2, a2, t, l2), Yn(a2, 2), bt(a2));
            break;
          }
        }
        t = t.return;
      }
    }
    function Sc(l2, t, u2) {
      var a2 = l2.pingCache;
      if (a2 === null) {
        a2 = l2.pingCache = new Sg();
        var n3 = /* @__PURE__ */ new Set();
        a2.set(t, n3);
      } else n3 = a2.get(t), n3 === void 0 && (n3 = /* @__PURE__ */ new Set(), a2.set(t, n3));
      n3.has(u2) || (b0 = true, n3.add(u2), l2 = Ag.bind(null, l2, t, u2), t.then(l2, l2));
    }
    function Ag(l2, t, u2) {
      var a2 = l2.pingCache;
      a2 !== null && a2.delete(t), l2.pingedLanes |= l2.suspendedLanes & u2, l2.warmLanes &= ~u2, x === l2 && (R & u2) === u2 && ((k2 === 4 || k2 === 3 && (R & 62914560) === R && 300 > Ql() - _f) && (B2 & 2) === 0 ? Na(l2, 0) : lf |= u2, _a === R && (_a = 0)), bt(l2);
    }
    function zm(l2, t) {
      t === 0 && (t = vy()), l2 = ju(l2, t), l2 !== null && (Yn(l2, t), bt(l2));
    }
    function Ng(l2) {
      var t = l2.memoizedState, u2 = 0;
      t !== null && (u2 = t.retryLane), zm(l2, u2);
    }
    function Dg(l2, t) {
      var u2 = 0;
      switch (l2.tag) {
        case 31:
        case 13:
          var a2 = l2.stateNode, n3 = l2.memoizedState;
          n3 !== null && (u2 = n3.retryLane);
          break;
        case 19:
          a2 = l2.stateNode;
          break;
        case 22:
          a2 = l2.stateNode._retryCache;
          break;
        default:
          throw Error(E2(314));
      }
      a2 !== null && a2.delete(t), zm(l2, u2);
    }
    function Mg(l2, t) {
      return Gi(l2, t);
    }
    var Da = null, $u = null, Oi = false, nf = false, Tc = false, kt = 0;
    function bt(l2) {
      l2 !== $u && l2.next === null && ($u === null ? Da = $u = l2 : $u = $u.next = l2), nf = true, Oi || (Oi = true, rg());
    }
    function jn(l2, t) {
      if (!Tc && nf) {
        Tc = true;
        do
          for (var u2 = false, a2 = Da; a2 !== null; ) {
            if (!t) if (l2 !== 0) {
              var n3 = a2.pendingLanes;
              if (n3 === 0) var e = 0;
              else {
                var f3 = a2.suspendedLanes, c2 = a2.pingedLanes;
                e = (1 << 31 - Vl(42 | l2) + 1) - 1, e &= n3 & ~(f3 & ~c2), e = e & 201326741 ? e & 201326741 | 1 : e ? e | 2 : 0;
              }
              e !== 0 && (u2 = true, Ov(a2, e));
            } else e = R, e = vf(a2, a2 === x ? e : 0, a2.cancelPendingCommit !== null || a2.timeoutHandle !== -1), (e & 3) === 0 || Rn(a2, e) || (u2 = true, Ov(a2, e));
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
      var l2 = 0;
      kt !== 0 && Qg() && (l2 = kt);
      for (var t = Ql(), u2 = null, a2 = Da; a2 !== null; ) {
        var n3 = a2.next, e = Om(a2, t);
        e === 0 ? (a2.next = null, u2 === null ? Da = n3 : u2.next = n3, n3 === null && ($u = u2)) : (u2 = a2, (l2 !== 0 || (e & 3) !== 0) && (nf = true)), a2 = n3;
      }
      $ !== 0 && $ !== 5 || jn(l2, false), kt !== 0 && (kt = 0);
    }
    function Om(l2, t) {
      for (var u2 = l2.suspendedLanes, a2 = l2.pingedLanes, n3 = l2.expirationTimes, e = l2.pendingLanes & -62914561; 0 < e; ) {
        var f3 = 31 - Vl(e), c2 = 1 << f3, i3 = n3[f3];
        i3 === -1 ? ((c2 & u2) === 0 || (c2 & a2) !== 0) && (n3[f3] = Jd(c2, t)) : i3 <= t && (l2.expiredLanes |= c2), e &= ~c2;
      }
      if (t = x, u2 = R, u2 = vf(l2, l2 === t ? u2 : 0, l2.cancelPendingCommit !== null || l2.timeoutHandle !== -1), a2 = l2.callbackNode, u2 === 0 || l2 === t && (Q2 === 2 || Q2 === 9) || l2.cancelPendingCommit !== null) return a2 !== null && a2 !== null && Ff(a2), l2.callbackNode = null, l2.callbackPriority = 0;
      if ((u2 & 3) === 0 || Rn(l2, u2)) {
        if (t = u2 & -u2, t === l2.callbackPriority) return t;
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
        return a2 = _m.bind(null, l2), u2 = Gi(u2, a2), l2.callbackPriority = t, l2.callbackNode = u2, t;
      }
      return a2 !== null && a2 !== null && Ff(a2), l2.callbackPriority = 2, l2.callbackNode = null, 2;
    }
    function _m(l2, t) {
      if ($ !== 0 && $ !== 5) return l2.callbackNode = null, l2.callbackPriority = 0, null;
      var u2 = l2.callbackNode;
      if (Df() && l2.callbackNode !== u2) return null;
      var a2 = R;
      return a2 = vf(l2, l2 === x ? a2 : 0, l2.cancelPendingCommit !== null || l2.timeoutHandle !== -1), a2 === 0 ? null : (mm(l2, a2, t), Om(l2, Ql()), l2.callbackNode != null && l2.callbackNode === u2 ? _m.bind(null, l2) : null);
    }
    function Ov(l2, t) {
      if (Df()) return null;
      mm(l2, t, true);
    }
    function rg() {
      Vg(function() {
        (B2 & 6) !== 0 ? Gi(ey, Ug) : bm();
      });
    }
    function _0() {
      if (kt === 0) {
        var l2 = Hu;
        l2 === 0 && (l2 = Wn, Wn <<= 1, (Wn & 261888) === 0 && (Wn = 256)), kt = l2;
      }
      return kt;
    }
    function _v(l2) {
      return l2 == null || typeof l2 == "symbol" || typeof l2 == "boolean" ? null : typeof l2 == "function" ? l2 : ge2(l2);
    }
    function Cg(l2, t, u2, a2, n3) {
      if (t === "submit" && u2 && u2.stateNode === n3) {
        var e = _v((n3[Rl] || null).action), f3 = a2.submitter;
        f3 && (t = (t = f3[Rl] || null) ? _v(t.formAction) : f3.getAttribute("formAction"), t !== null && (e = t, f3 = null));
        var c2 = new of("action", "action", null, a2, n3);
        l2.push({ event: c2, listeners: [{ instance: null, listener: function() {
          if (a2.defaultPrevented) {
            if (kt !== 0) {
              var i3 = new FormData(n3, f3);
              kc(u2, { pending: true, data: i3, method: n3.method, action: e }, null, i3);
            }
          } else typeof e == "function" && (c2.preventDefault(), i3 = new FormData(n3, f3), kc(u2, { pending: true, data: i3, method: n3.method, action: e }, e, i3));
        }, currentTarget: n3 }] });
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
    function Am(l2, t) {
      t = (t & 4) !== 0;
      for (var u2 = 0; u2 < l2.length; u2++) {
        var a2 = l2[u2], n3 = a2.event;
        a2 = a2.listeners;
        l: {
          var e = void 0;
          if (t) for (var f3 = a2.length - 1; 0 <= f3; f3--) {
            var c2 = a2[f3], i3 = c2.instance, y = c2.currentTarget;
            if (c2 = c2.listener, i3 !== e && n3.isPropagationStopped()) break l;
            e = c2, n3.currentTarget = y;
            try {
              e(n3);
            } catch (g2) {
              Qe2(g2);
            }
            n3.currentTarget = null, e = i3;
          }
          else for (f3 = 0; f3 < a2.length; f3++) {
            if (c2 = a2[f3], i3 = c2.instance, y = c2.currentTarget, c2 = c2.listener, i3 !== e && n3.isPropagationStopped()) break l;
            e = c2, n3.currentTarget = y;
            try {
              e(n3);
            } catch (g2) {
              Qe2(g2);
            }
            n3.currentTarget = null, e = i3;
          }
        }
      }
    }
    function r2(l2, t) {
      var u2 = t[s1];
      u2 === void 0 && (u2 = t[s1] = /* @__PURE__ */ new Set());
      var a2 = l2 + "__bubble";
      u2.has(a2) || (Nm(t, l2, 2, false), u2.add(a2));
    }
    function Ec(l2, t, u2) {
      var a2 = 0;
      t && (a2 |= 4), Nm(u2, l2, a2, t);
    }
    var oe2 = "_reactListening" + Math.random().toString(36).slice(2);
    function A0(l2) {
      if (!l2[oe2]) {
        l2[oe2] = true, gy.forEach(function(u2) {
          u2 !== "selectionchange" && (Hg.has(u2) || Ec(u2, false, l2), Ec(u2, true, l2));
        });
        var t = l2.nodeType === 9 ? l2 : l2.ownerDocument;
        t === null || t[oe2] || (t[oe2] = true, Ec("selectionchange", false, t));
      }
    }
    function Nm(l2, t, u2, a2) {
      switch (Fm(t)) {
        case 2:
          var n3 = _S;
          break;
        case 8:
          n3 = AS;
          break;
        default:
          n3 = H0;
      }
      u2 = n3.bind(null, t, u2, l2), n3 = void 0, !Xc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (n3 = true), a2 ? n3 !== void 0 ? l2.addEventListener(t, u2, { capture: true, passive: n3 }) : l2.addEventListener(t, u2, true) : n3 !== void 0 ? l2.addEventListener(t, u2, { passive: n3 }) : l2.addEventListener(t, u2, false);
    }
    function sc(l2, t, u2, a2, n3) {
      var e = a2;
      if ((t & 1) === 0 && (t & 2) === 0 && a2 !== null) l: for (; ; ) {
        if (a2 === null) return;
        var f3 = a2.tag;
        if (f3 === 3 || f3 === 4) {
          var c2 = a2.stateNode.containerInfo;
          if (c2 === n3) break;
          if (f3 === 4) for (f3 = a2.return; f3 !== null; ) {
            var i3 = f3.tag;
            if ((i3 === 3 || i3 === 4) && f3.stateNode.containerInfo === n3) return;
            f3 = f3.return;
          }
          for (; c2 !== null; ) {
            if (f3 = bu(c2), f3 === null) return;
            if (i3 = f3.tag, i3 === 5 || i3 === 6 || i3 === 26 || i3 === 27) {
              a2 = e = f3;
              continue l;
            }
            c2 = c2.parentNode;
          }
        }
        a2 = a2.return;
      }
      _y(function() {
        var y = e, g2 = Vi(u2), T = [];
        l: {
          var o2 = Qy.get(l2);
          if (o2 !== void 0) {
            var h2 = of, s = l2;
            switch (l2) {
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
            var b = (t & 4) !== 0, D2 = !b && (l2 === "scroll" || l2 === "scrollend"), m2 = b ? o2 !== null ? o2 + "Capture" : null : o2;
            b = [];
            for (var v = y, d; v !== null; ) {
              var S = v;
              if (d = S.stateNode, S = S.tag, S !== 5 && S !== 26 && S !== 27 || d === null || m2 === null || (S = gn(v, m2), S != null && b.push(An(v, S, d))), D2) break;
              v = v.return;
            }
            0 < b.length && (o2 = new h2(o2, s, null, u2, g2), T.push({ event: o2, listeners: b }));
          }
        }
        if ((t & 7) === 0) {
          l: {
            if (h2 = l2 === "mouseover" || l2 === "pointerover", o2 = l2 === "mouseout" || l2 === "pointerout", h2 && u2 !== Gc && (s = u2.relatedTarget || u2.fromElement) && (bu(s) || s[Ra])) break l;
            (o2 || h2) && (s = g2.window === g2 ? g2 : (h2 = g2.ownerDocument) ? h2.defaultView || h2.parentWindow : window, o2 ? (h2 = u2.relatedTarget || u2.toElement, o2 = y, h2 = h2 ? bu(h2) : null, h2 !== null && (D2 = Cn(h2), b = h2.tag, h2 !== D2 || b !== 5 && b !== 27 && b !== 6) && (h2 = null)) : (o2 = null, h2 = y), o2 !== h2 && (b = M1, S = "onMouseLeave", m2 = "onMouseEnter", v = "mouse", (l2 === "pointerout" || l2 === "pointerover") && (b = r1, S = "onPointerLeave", m2 = "onPointerEnter", v = "pointer"), D2 = o2 == null ? s : Ia(o2), d = h2 == null ? s : Ia(h2), s = new b(S, v + "leave", o2, u2, g2), s.target = D2, s.relatedTarget = d, S = null, bu(g2) === y && (b = new b(m2, v + "enter", h2, u2, g2), b.target = d, b.relatedTarget = D2, S = b), D2 = S, b = o2 && h2 ? Ac(o2, h2, Rg) : null, o2 !== null && Dv(T, s, o2, b, false), h2 !== null && D2 !== null && Dv(T, D2, h2, b, true)));
          }
          l: {
            if (o2 = y ? Ia(y) : window, h2 = o2.nodeName && o2.nodeName.toLowerCase(), h2 === "select" || h2 === "input" && o2.type === "file") var z2 = Y1;
            else if (R1(o2)) if (ry) z2 = Qh;
            else {
              z2 = Gh;
              var H2 = Bh;
            }
            else h2 = o2.nodeName, !h2 || h2.toLowerCase() !== "input" || o2.type !== "checkbox" && o2.type !== "radio" ? y && ji(y.elementType) && (z2 = Y1) : z2 = Xh;
            if (z2 && (z2 = z2(l2, y))) {
              Uy(T, z2, u2, g2);
              break l;
            }
            H2 && H2(l2, o2, y);
          }
          switch (H2 = y ? Ia(y) : window, l2) {
            case "focusin":
              (R1(H2) || H2.contentEditable === "true") && (ua = H2, jc = y, un = null);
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
              Vc = false, X1(T, u2, g2);
              break;
            case "selectionchange":
              if (Vh) break;
            case "keydown":
            case "keyup":
              X1(T, u2, g2);
          }
          var O2;
          if (Li) l: {
            switch (l2) {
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
          else ta ? Dy(l2, u2) && (_ = "onCompositionEnd") : l2 === "keydown" && u2.keyCode === 229 && (_ = "onCompositionStart");
          _ && (Ny && u2.locale !== "ko" && (ta || _ !== "onCompositionStart" ? _ === "onCompositionEnd" && ta && (O2 = Ay()) : (Wt = g2, Zi = "value" in Wt ? Wt.value : Wt.textContent, ta = true)), H2 = ef(y, _), 0 < H2.length && (_ = new U1(_, l2, null, u2, g2), T.push({ event: _, listeners: H2 }), O2 ? _.data = O2 : (O2 = My(u2), O2 !== null && (_.data = O2)))), (O2 = Ch ? Hh(l2, u2) : Rh(l2, u2)) && (_ = ef(y, "onBeforeInput"), 0 < _.length && (H2 = new U1("onBeforeInput", "beforeinput", null, u2, g2), T.push({ event: H2, listeners: _ }), H2.data = O2)), Cg(T, l2, y, u2, g2);
        }
        Am(T, t);
      });
    }
    function An(l2, t, u2) {
      return { instance: l2, listener: t, currentTarget: u2 };
    }
    function ef(l2, t) {
      for (var u2 = t + "Capture", a2 = []; l2 !== null; ) {
        var n3 = l2, e = n3.stateNode;
        if (n3 = n3.tag, n3 !== 5 && n3 !== 26 && n3 !== 27 || e === null || (n3 = gn(l2, u2), n3 != null && a2.unshift(An(l2, n3, e)), n3 = gn(l2, t), n3 != null && a2.push(An(l2, n3, e))), l2.tag === 3) return a2;
        l2 = l2.return;
      }
      return [];
    }
    function Rg(l2) {
      if (l2 === null) return null;
      do
        l2 = l2.return;
      while (l2 && l2.tag !== 5 && l2.tag !== 27);
      return l2 || null;
    }
    function Dv(l2, t, u2, a2, n3) {
      for (var e = t._reactName, f3 = []; u2 !== null && u2 !== a2; ) {
        var c2 = u2, i3 = c2.alternate, y = c2.stateNode;
        if (c2 = c2.tag, i3 !== null && i3 === a2) break;
        c2 !== 5 && c2 !== 26 && c2 !== 27 || y === null || (i3 = y, n3 ? (y = gn(u2, e), y != null && f3.unshift(An(u2, y, i3))) : n3 || (y = gn(u2, e), y != null && f3.push(An(u2, y, i3)))), u2 = u2.return;
      }
      f3.length !== 0 && l2.push({ event: t, listeners: f3 });
    }
    var Yg = /\r\n?/g, qg = /\u0000|\uFFFD/g;
    function Mv(l2) {
      return (typeof l2 == "string" ? l2 : "" + l2).replace(Yg, `
`).replace(qg, "");
    }
    function Dm(l2, t) {
      return t = Mv(t), Mv(l2) === t;
    }
    function j2(l2, t, u2, a2, n3, e) {
      switch (u2) {
        case "children":
          if (typeof a2 == "string") t === "body" || t === "textarea" && a2 === "" || ba(l2, a2);
          else if (typeof a2 == "number" || typeof a2 == "bigint") t !== "body" && ba(l2, "" + a2);
          else return;
          break;
        case "className":
          In(l2, "class", a2);
          break;
        case "tabIndex":
          In(l2, "tabindex", a2);
          break;
        case "dir":
        case "role":
        case "viewBox":
        case "width":
        case "height":
          In(l2, u2, a2);
          break;
        case "style":
          Oy(l2, a2, e);
          return;
        case "data":
          if (t !== "object") {
            In(l2, "data", a2);
            break;
          }
        case "src":
        case "href":
          if (a2 === "" && (t !== "a" || u2 !== "href")) {
            l2.removeAttribute(u2);
            break;
          }
          if (a2 == null || typeof a2 == "function" || typeof a2 == "symbol" || typeof a2 == "boolean") {
            l2.removeAttribute(u2);
            break;
          }
          a2 = ge2(a2), l2.setAttribute(u2, a2);
          break;
        case "action":
        case "formAction":
          if (typeof a2 == "function") {
            l2.setAttribute(u2, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
            break;
          } else typeof e == "function" && (u2 === "formAction" ? (t !== "input" && j2(l2, t, "name", n3.name, n3, null), j2(l2, t, "formEncType", n3.formEncType, n3, null), j2(l2, t, "formMethod", n3.formMethod, n3, null), j2(l2, t, "formTarget", n3.formTarget, n3, null)) : (j2(l2, t, "encType", n3.encType, n3, null), j2(l2, t, "method", n3.method, n3, null), j2(l2, t, "target", n3.target, n3, null)));
          if (a2 == null || typeof a2 == "symbol" || typeof a2 == "boolean") {
            l2.removeAttribute(u2);
            break;
          }
          a2 = ge2(a2), l2.setAttribute(u2, a2);
          break;
        case "onClick":
          a2 != null && (l2.onclick = ht2);
          return;
        case "onScroll":
          a2 != null && r2("scroll", l2);
          return;
        case "onScrollEnd":
          a2 != null && r2("scrollend", l2);
          return;
        case "dangerouslySetInnerHTML":
          if (a2 != null) {
            if (typeof a2 != "object" || !("__html" in a2)) throw Error(E2(61));
            if (u2 = a2.__html, u2 != null) {
              if (n3.children != null) throw Error(E2(60));
              e?.__html !== u2 && (l2.innerHTML = u2);
            }
          }
          break;
        case "multiple":
          l2.multiple = a2 && typeof a2 != "function" && typeof a2 != "symbol";
          break;
        case "muted":
          l2.muted = a2 && typeof a2 != "function" && typeof a2 != "symbol";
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
            l2.removeAttribute("xlink:href");
            break;
          }
          u2 = ge2(a2), l2.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", u2);
          break;
        case "contentEditable":
        case "spellCheck":
        case "draggable":
        case "value":
        case "autoReverse":
        case "externalResourcesRequired":
        case "focusable":
        case "preserveAlpha":
          a2 != null && typeof a2 != "function" && typeof a2 != "symbol" ? l2.setAttribute(u2, a2) : l2.removeAttribute(u2);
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
          a2 && typeof a2 != "function" && typeof a2 != "symbol" ? l2.setAttribute(u2, "") : l2.removeAttribute(u2);
          break;
        case "capture":
        case "download":
          a2 === true ? l2.setAttribute(u2, "") : a2 !== false && a2 != null && typeof a2 != "function" && typeof a2 != "symbol" ? l2.setAttribute(u2, a2) : l2.removeAttribute(u2);
          break;
        case "cols":
        case "rows":
        case "size":
        case "span":
          a2 != null && typeof a2 != "function" && typeof a2 != "symbol" && !isNaN(a2) && 1 <= a2 ? l2.setAttribute(u2, a2) : l2.removeAttribute(u2);
          break;
        case "rowSpan":
        case "start":
          a2 == null || typeof a2 == "function" || typeof a2 == "symbol" || isNaN(a2) ? l2.removeAttribute(u2) : l2.setAttribute(u2, a2);
          break;
        case "popover":
          r2("beforetoggle", l2), r2("toggle", l2), he2(l2, "popover", a2);
          break;
        case "xlinkActuate":
          _t(l2, "http://www.w3.org/1999/xlink", "xlink:actuate", a2);
          break;
        case "xlinkArcrole":
          _t(l2, "http://www.w3.org/1999/xlink", "xlink:arcrole", a2);
          break;
        case "xlinkRole":
          _t(l2, "http://www.w3.org/1999/xlink", "xlink:role", a2);
          break;
        case "xlinkShow":
          _t(l2, "http://www.w3.org/1999/xlink", "xlink:show", a2);
          break;
        case "xlinkTitle":
          _t(l2, "http://www.w3.org/1999/xlink", "xlink:title", a2);
          break;
        case "xlinkType":
          _t(l2, "http://www.w3.org/1999/xlink", "xlink:type", a2);
          break;
        case "xmlBase":
          _t(l2, "http://www.w3.org/XML/1998/namespace", "xml:base", a2);
          break;
        case "xmlLang":
          _t(l2, "http://www.w3.org/XML/1998/namespace", "xml:lang", a2);
          break;
        case "xmlSpace":
          _t(l2, "http://www.w3.org/XML/1998/namespace", "xml:space", a2);
          break;
        case "is":
          he2(l2, "is", a2);
          break;
        case "innerText":
        case "textContent":
          return;
        default:
          if (!(2 < u2.length) || u2[0] !== "o" && u2[0] !== "O" || u2[1] !== "n" && u2[1] !== "N") u2 = th.get(u2) || u2, he2(l2, u2, a2);
          else return;
      }
      q = true;
    }
    function _i(l2, t, u2, a2, n3, e) {
      switch (u2) {
        case "style":
          Oy(l2, a2, e);
          return;
        case "dangerouslySetInnerHTML":
          if (a2 != null) {
            if (typeof a2 != "object" || !("__html" in a2)) throw Error(E2(61));
            if (u2 = a2.__html, u2 != null) {
              if (n3.children != null) throw Error(E2(60));
              e?.__html !== u2 && (l2.innerHTML = u2);
            }
          }
          break;
        case "children":
          if (typeof a2 == "string") ba(l2, a2);
          else if (typeof a2 == "number" || typeof a2 == "bigint") ba(l2, "" + a2);
          else return;
          break;
        case "onScroll":
          a2 != null && r2("scroll", l2);
          return;
        case "onScrollEnd":
          a2 != null && r2("scrollend", l2);
          return;
        case "onClick":
          a2 != null && (l2.onclick = ht2);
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
            if (u2[0] === "o" && u2[1] === "n" && (n3 = u2.endsWith("Capture"), e = u2.slice(2, n3 ? u2.length - 7 : void 0), t = l2[Rl] || null, t = t != null ? t[u2] : null, typeof t == "function" && l2.removeEventListener(e, t, n3), typeof a2 == "function")) {
              typeof t != "function" && t !== null && (u2 in l2 ? l2[u2] = null : l2.hasAttribute(u2) && l2.removeAttribute(u2)), l2.addEventListener(e, a2, n3);
              break l;
            }
            q = true, u2 in l2 ? l2[u2] = a2 : a2 === true ? l2.setAttribute(u2, "") : he2(l2, u2, a2);
          }
          return;
      }
      q = true;
    }
    function Sl(l2, t, u2) {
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
          r2("error", l2), r2("load", l2);
          var a2 = false, n3 = false, e;
          for (e in u2) if (u2.hasOwnProperty(e)) {
            var f3 = u2[e];
            if (f3 != null) switch (e) {
              case "src":
                a2 = true;
                break;
              case "srcSet":
                n3 = true;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(E2(137, t));
              default:
                j2(l2, t, e, f3, u2, null);
            }
          }
          n3 && j2(l2, t, "srcSet", u2.srcSet, u2, null), a2 && j2(l2, t, "src", u2.src, u2, null);
          return;
        case "input":
          r2("invalid", l2);
          var c2 = e = f3 = n3 = null, i3 = null, y = null;
          for (a2 in u2) if (u2.hasOwnProperty(a2)) {
            var g2 = u2[a2];
            if (g2 != null) switch (a2) {
              case "name":
                n3 = g2;
                break;
              case "type":
                f3 = g2;
                break;
              case "checked":
                i3 = g2;
                break;
              case "defaultChecked":
                y = g2;
                break;
              case "value":
                e = g2;
                break;
              case "defaultValue":
                c2 = g2;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (g2 != null) throw Error(E2(137, t));
                break;
              default:
                j2(l2, t, a2, g2, u2, null);
            }
          }
          sy(l2, e, c2, i3, y, f3, n3, false);
          return;
        case "select":
          r2("invalid", l2), a2 = f3 = e = null;
          for (n3 in u2) if (u2.hasOwnProperty(n3) && (c2 = u2[n3], c2 != null)) switch (n3) {
            case "value":
              e = c2;
              break;
            case "defaultValue":
              f3 = c2;
              break;
            case "multiple":
              a2 = c2;
            default:
              j2(l2, t, n3, c2, u2, null);
          }
          t = e, u2 = f3, l2.multiple = !!a2, t != null ? ya(l2, !!a2, t, false) : u2 != null && ya(l2, !!a2, u2, true);
          return;
        case "textarea":
          r2("invalid", l2), e = n3 = a2 = null;
          for (f3 in u2) if (u2.hasOwnProperty(f3) && (c2 = u2[f3], c2 != null)) switch (f3) {
            case "value":
              a2 = c2;
              break;
            case "defaultValue":
              n3 = c2;
              break;
            case "children":
              e = c2;
              break;
            case "dangerouslySetInnerHTML":
              if (c2 != null) throw Error(E2(91));
              break;
            default:
              j2(l2, t, f3, c2, u2, null);
          }
          by(l2, a2, n3, e);
          return;
        case "option":
          for (i3 in u2) u2.hasOwnProperty(i3) && (a2 = u2[i3], a2 != null) && (i3 === "selected" ? l2.selected = a2 && typeof a2 != "function" && typeof a2 != "symbol" : j2(l2, t, i3, a2, u2, null));
          return;
        case "dialog":
          r2("beforetoggle", l2), r2("toggle", l2), r2("cancel", l2), r2("close", l2);
          break;
        case "iframe":
        case "object":
          r2("load", l2);
          break;
        case "video":
        case "audio":
          for (a2 = 0; a2 < _n.length; a2++) r2(_n[a2], l2);
          break;
        case "image":
          r2("error", l2), r2("load", l2);
          break;
        case "details":
          r2("toggle", l2);
          break;
        case "embed":
        case "source":
        case "link":
          r2("error", l2), r2("load", l2);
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
          for (y in u2) if (u2.hasOwnProperty(y) && (a2 = u2[y], a2 != null)) switch (y) {
            case "children":
            case "dangerouslySetInnerHTML":
              throw Error(E2(137, t));
            default:
              j2(l2, t, y, a2, u2, null);
          }
          return;
        default:
          if (ji(t)) {
            for (g2 in u2) u2.hasOwnProperty(g2) && (a2 = u2[g2], a2 !== void 0 && _i(l2, t, g2, a2, u2, void 0));
            return;
          }
      }
      for (c2 in u2) u2.hasOwnProperty(c2) && (a2 = u2[c2], a2 != null && j2(l2, t, c2, a2, u2, null));
    }
    var Bg = {};
    function Gg(l2, t, u2, a2) {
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
          var n3 = null, e = null, f3 = null, c2 = null, i3 = null, y = null, g2 = null;
          for (h2 in u2) {
            var T = u2[h2];
            if (u2.hasOwnProperty(h2) && T != null) switch (h2) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                i3 = T;
              default:
                a2.hasOwnProperty(h2) || j2(l2, t, h2, null, a2, T);
            }
          }
          for (var o2 in a2) {
            var h2 = a2[o2];
            if (T = u2[o2], a2.hasOwnProperty(o2) && (h2 != null || T != null)) switch (o2) {
              case "type":
                h2 !== T && (q = true), e = h2;
                break;
              case "name":
                h2 !== T && (q = true), n3 = h2;
                break;
              case "checked":
                h2 !== T && (q = true), y = h2;
                break;
              case "defaultChecked":
                h2 !== T && (q = true), g2 = h2;
                break;
              case "value":
                h2 !== T && (q = true), f3 = h2;
                break;
              case "defaultValue":
                h2 !== T && (q = true), c2 = h2;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (h2 != null) throw Error(E2(137, t));
                break;
              default:
                h2 !== T && j2(l2, t, o2, h2, a2, T);
            }
          }
          Bc(l2, f3, c2, i3, y, g2, e, n3);
          return;
        case "select":
          h2 = f3 = c2 = o2 = null;
          for (e in u2) if (i3 = u2[e], u2.hasOwnProperty(e) && i3 != null) switch (e) {
            case "value":
              break;
            case "multiple":
              h2 = i3;
            default:
              a2.hasOwnProperty(e) || j2(l2, t, e, null, a2, i3);
          }
          for (n3 in a2) if (e = a2[n3], i3 = u2[n3], a2.hasOwnProperty(n3) && (e != null || i3 != null)) switch (n3) {
            case "value":
              e !== i3 && (q = true), o2 = e;
              break;
            case "defaultValue":
              e !== i3 && (q = true), c2 = e;
              break;
            case "multiple":
              e !== i3 && (q = true), f3 = e;
            default:
              e !== i3 && j2(l2, t, n3, e, a2, i3);
          }
          t = c2, u2 = f3, a2 = h2, o2 != null ? ya(l2, !!u2, o2, false) : !!a2 != !!u2 && (t != null ? ya(l2, !!u2, t, true) : ya(l2, !!u2, u2 ? [] : "", false));
          return;
        case "textarea":
          h2 = o2 = null;
          for (c2 in u2) if (n3 = u2[c2], u2.hasOwnProperty(c2) && n3 != null && !a2.hasOwnProperty(c2)) switch (c2) {
            case "value":
              break;
            case "children":
              break;
            default:
              j2(l2, t, c2, null, a2, n3);
          }
          for (f3 in a2) if (n3 = a2[f3], e = u2[f3], a2.hasOwnProperty(f3) && (n3 != null || e != null)) switch (f3) {
            case "value":
              n3 !== e && (q = true), o2 = n3;
              break;
            case "defaultValue":
              n3 !== e && (q = true), h2 = n3;
              break;
            case "children":
              break;
            case "dangerouslySetInnerHTML":
              if (n3 != null) throw Error(E2(91));
              break;
            default:
              n3 !== e && j2(l2, t, f3, n3, a2, e);
          }
          zy(l2, o2, h2);
          return;
        case "option":
          for (var s in u2) o2 = u2[s], u2.hasOwnProperty(s) && o2 != null && !a2.hasOwnProperty(s) && (s === "selected" ? l2.selected = false : j2(l2, t, s, null, a2, o2));
          for (i3 in a2) o2 = a2[i3], h2 = u2[i3], a2.hasOwnProperty(i3) && o2 !== h2 && (o2 != null || h2 != null) && (i3 === "selected" ? (o2 !== h2 && (q = true), l2.selected = o2 && typeof o2 != "function" && typeof o2 != "symbol") : j2(l2, t, i3, o2, a2, h2));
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
          for (var b in u2) o2 = u2[b], u2.hasOwnProperty(b) && o2 != null && !a2.hasOwnProperty(b) && j2(l2, t, b, null, a2, o2);
          for (y in a2) if (o2 = a2[y], h2 = u2[y], a2.hasOwnProperty(y) && o2 !== h2 && (o2 != null || h2 != null)) switch (y) {
            case "children":
            case "dangerouslySetInnerHTML":
              if (o2 != null) throw Error(E2(137, t));
              break;
            default:
              j2(l2, t, y, o2, a2, h2);
          }
          return;
        default:
          if (ji(t)) {
            for (var D2 in u2) o2 = u2[D2], u2.hasOwnProperty(D2) && o2 !== void 0 && !a2.hasOwnProperty(D2) && _i(l2, t, D2, void 0, a2, o2);
            for (g2 in a2) o2 = a2[g2], h2 = u2[g2], !a2.hasOwnProperty(g2) || o2 === h2 || o2 === void 0 && h2 === void 0 || _i(l2, t, g2, o2, a2, h2);
            return;
          }
      }
      for (var m2 in u2) o2 = u2[m2], u2.hasOwnProperty(m2) && o2 != null && !a2.hasOwnProperty(m2) && j2(l2, t, m2, null, a2, o2);
      for (T in a2) o2 = a2[T], h2 = u2[T], !a2.hasOwnProperty(T) || o2 === h2 || o2 == null && h2 == null || j2(l2, t, T, o2, a2, h2);
    }
    function Uv(l2) {
      switch (l2) {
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
        for (var l2 = 0, t = 0, u2 = performance.getEntriesByType("resource"), a2 = 0; a2 < u2.length; a2++) {
          var n3 = u2[a2], e = n3.transferSize, f3 = n3.initiatorType, c2 = n3.duration;
          if (e && c2 && Uv(f3)) {
            for (f3 = 0, c2 = n3.responseEnd, a2 += 1; a2 < u2.length; a2++) {
              var i3 = u2[a2], y = i3.startTime;
              if (y > c2) break;
              var g2 = i3.transferSize, T = i3.initiatorType;
              g2 && Uv(T) && (i3 = i3.responseEnd, f3 += g2 * (i3 < c2 ? 1 : (c2 - y) / (i3 - y)));
            }
            if (--a2, t += 8 * (e + f3) / (n3.duration / 1e3), l2++, 10 < l2) break;
          }
        }
        if (0 < l2) return t / l2 / 1e6;
      }
      return navigator.connection && (l2 = navigator.connection.downlink, typeof l2 == "number") ? l2 : 5;
    }
    var Ai = null, Ni = null;
    function Nn(l2) {
      return l2.nodeType === 9 ? l2 : l2.ownerDocument;
    }
    function rv(l2) {
      switch (l2) {
        case "http://www.w3.org/2000/svg":
          return 1;
        case "http://www.w3.org/1998/Math/MathML":
          return 2;
        default:
          return 0;
      }
    }
    function Mm(l2, t) {
      if (l2 === 0) switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
      return l2 === 1 && t === "foreignObject" ? 0 : l2;
    }
    function Um(l2, t, u2, a2) {
      return u2 = Nn(u2).createElement(l2), u2[ml] = a2, u2[Rl] = t, Sl(u2, l2, t), vl(u2), u2;
    }
    function Di(l2, t) {
      return l2 === "textarea" || l2 === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
    }
    var zc = null;
    function Qg() {
      var l2 = window.event;
      return l2 && l2.type === "popstate" ? l2 === zc ? false : (zc = l2, true) : (zc = null, false);
    }
    var N0 = typeof setTimeout == "function" ? setTimeout : void 0, jg = typeof clearTimeout == "function" ? clearTimeout : void 0, Cv = typeof Promise == "function" ? Promise : void 0, Hv = typeof requestAnimationFrame == "function" ? requestAnimationFrame : N0, Vg = typeof queueMicrotask == "function" ? queueMicrotask : typeof Cv < "u" ? function(l2) {
      return Cv.resolve(null).then(l2).catch(Zg);
    } : N0;
    function Zg(l2) {
      setTimeout(function() {
        throw l2;
      });
    }
    function gu(l2) {
      return l2 === "head";
    }
    function Rv(l2, t) {
      var u2 = t, a2 = 0;
      do {
        var n3 = u2.nextSibling;
        if (l2.removeChild(u2), n3 && n3.nodeType === 8) if (u2 = n3.data, u2 === "/$" || u2 === "/&") {
          if (a2 === 0) {
            l2.removeChild(n3), Ha(t);
            return;
          }
          a2--;
        } else if (u2 === "$" || u2 === "$?" || u2 === "$~" || u2 === "$!" || u2 === "&") a2++;
        else if (u2 === "html") Oc(l2.ownerDocument.documentElement);
        else if (u2 === "head") {
          u2 = l2.ownerDocument.head, Oc(u2);
          for (var e = u2.firstChild; e; ) {
            var f3 = e.nextSibling, c2 = e.nodeName;
            e[qn] || c2 === "SCRIPT" || c2 === "STYLE" || c2 === "LINK" && e.rel.toLowerCase() === "stylesheet" || u2.removeChild(e), e = f3;
          }
        } else u2 === "body" && Oc(l2.ownerDocument.body);
        u2 = n3;
      } while (u2);
      Ha(t);
    }
    function Yv(l2, t) {
      var u2 = l2;
      l2 = 0;
      do {
        var a2 = u2.nextSibling;
        if (u2.nodeType === 1 ? t ? (u2._stashedDisplay = u2.style.display, u2.style.display = "none") : (u2.style.display = u2._stashedDisplay || "", u2.getAttribute("style") === "" && u2.removeAttribute("style")) : u2.nodeType === 3 && (t ? (u2._stashedText = u2.nodeValue, u2.nodeValue = "") : u2.nodeValue = u2._stashedText || ""), a2 && a2.nodeType === 8) if (u2 = a2.data, u2 === "/$") {
          if (l2 === 0) break;
          l2--;
        } else u2 !== "$" && u2 !== "$?" && u2 !== "$~" && u2 !== "$!" || l2++;
        u2 = a2;
      } while (u2);
    }
    function rm(l2, t, u2) {
      if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, l2.style.viewTransitionName = t, u2 != null && (l2.style.viewTransitionClass = u2), u2 = getComputedStyle(l2), u2.display === "inline") {
        if (t = l2.getClientRects(), t.length === 1) var a2 = 1;
        else for (var n3 = a2 = 0; n3 < t.length; n3++) {
          var e = t[n3];
          0 < e.width && 0 < e.height && a2++;
        }
        a2 === 1 && (l2 = l2.style, l2.display = t.length === 1 ? "inline-block" : "block", l2.marginTop = "-" + u2.paddingTop, l2.marginBottom = "-" + u2.paddingBottom);
      }
    }
    function Cm(l2, t) {
      l2 = l2.style, t = t.style;
      var u2 = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
      l2.viewTransitionName = u2 == null || typeof u2 == "boolean" ? "" : ("" + u2).trim(), u2 = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, l2.viewTransitionClass = u2 == null || typeof u2 == "boolean" ? "" : ("" + u2).trim(), l2.display === "inline-block" && (t == null ? l2.display = l2.margin = "" : (u2 = t.display, l2.display = u2 == null || typeof u2 == "boolean" ? "" : u2, u2 = t.margin, u2 != null ? l2.margin = u2 : (u2 = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], l2.marginTop = u2 == null || typeof u2 == "boolean" ? "" : u2, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], l2.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
    }
    function Hm(l2, t, u2) {
      return u2 = u2.ownerDocument.defaultView, { rect: l2, abs: t.position === "absolute" || t.position === "fixed", clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px", view: 0 <= l2.bottom && 0 <= l2.right && l2.top <= u2.innerHeight && l2.left <= u2.innerWidth };
    }
    function Mi(l2) {
      var t = l2.getBoundingClientRect(), u2 = getComputedStyle(l2);
      return Hm(t, u2, l2);
    }
    function xg(l2) {
      var t = l2.getBoundingClientRect();
      t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
      var u2 = getComputedStyle(l2);
      return Hm(t, u2, l2);
    }
    function Lg(l2) {
      return l2.documentElement.clientHeight;
    }
    function pg(l2) {
      this.addEventListener("load", l2), this.addEventListener("error", l2);
    }
    function Kg(l2, t, u2, a2, n3, e, f3, c2, i3) {
      var y = t.nodeType === 9 ? t : t.ownerDocument;
      try {
        var g2 = y.startViewTransition({ update: function() {
          var o2 = y.defaultView, h2 = o2.navigation && o2.navigation.transition, s = y.fonts.status;
          a2();
          var b = [];
          if (s === "loaded" && (Lg(y), y.fonts.status === "loading" && b.push(y.fonts.ready)), s = b.length, l2 !== null) for (var D2 = l2.suspenseyImages, m2 = 0, v = 0; v < D2.length; v++) {
            var d = D2[v];
            if (!d.complete) {
              var S = d.getBoundingClientRect();
              if (0 < S.bottom && 0 < S.right && S.top < o2.innerHeight && S.left < o2.innerWidth) {
                if (m2 += Lm(d), m2 > Ce2) {
                  b.length = s;
                  break;
                }
                d = new Promise(pg.bind(d)), b.push(d);
              }
            }
          }
          if (0 < b.length) return o2 = Promise.race([Promise.all(b), new Promise(function(z2) {
            return setTimeout(z2, 500);
          })]).then(n3, n3), (h2 ? Promise.allSettled([h2.finished, o2]) : o2).then(e, e);
          if (n3(), h2) return h2.finished.then(e, e);
          e();
        }, types: u2 });
        y.__reactViewTransition = g2;
        var T = [];
        return g2.ready.then(function() {
          for (var o2 = y.documentElement.getAnimations({ subtree: true }), h2 = 0; h2 < o2.length; h2++) {
            var s = o2[h2], b = s.effect, D2 = b.pseudoElement;
            if (D2 != null && D2.startsWith("::view-transition")) {
              T.push(s), s = b.getKeyframes();
              for (var m2 = D2 = void 0, v = true, d = 0; d < s.length; d++) {
                var S = s[d], z2 = S.width;
                if (D2 === void 0) D2 = z2;
                else if (D2 !== z2) {
                  v = false;
                  break;
                }
                if (z2 = S.height, m2 === void 0) m2 = z2;
                else if (m2 !== z2) {
                  v = false;
                  break;
                }
                delete S.width, delete S.height, S.transform === "none" && delete S.transform;
              }
              v && D2 !== void 0 && m2 !== void 0 && (b.setKeyframes(s), v = getComputedStyle(b.target, b.pseudoElement), v.width !== D2 || v.height !== m2) && (v = s[0], v.width = D2, v.height = m2, v = s[s.length - 1], v.width = D2, v.height = m2, b.setKeyframes(s));
            }
          }
          f3();
        }, function(o2) {
          y.__reactViewTransition === g2 && (y.__reactViewTransition = null);
          try {
            typeof o2 == "object" && o2 !== null && o2.name === "InvalidStateError" && (o2.message === "View transition was skipped because document visibility state is hidden." || o2.message === "Skipping view transition because document visibility state has become hidden." || o2.message === "Skipping view transition because viewport size changed." || o2.message === "Transition was aborted because of invalid state") && (o2 = null), o2 !== null && i3(o2);
          } finally {
            a2(), n3(), f3();
          }
        }), g2.finished.finally(function() {
          for (var o2 = 0; o2 < T.length; o2++) T[o2].cancel();
          y.__reactViewTransition === g2 && (y.__reactViewTransition = null), c2();
        }), g2;
      } catch {
        return a2(), n3(), f3(), null;
      }
    }
    function Ou(l2, t) {
      this._scope = document.documentElement, this._selector = "::view-transition-" + l2 + "(" + t + ")";
    }
    Ou.prototype.animate = function(l2, t) {
      return t = typeof t == "number" ? { duration: t } : L({}, t), t.pseudoElement = this._selector, this._scope.animate(l2, t);
    };
    Ou.prototype.getAnimations = function() {
      for (var l2 = this._scope, t = this._selector, u2 = l2.getAnimations({ subtree: true }), a2 = [], n3 = 0; n3 < u2.length; n3++) {
        var e = u2[n3].effect;
        e !== null && e.target === l2 && e.pseudoElement === t && a2.push(u2[n3]);
      }
      return a2;
    };
    Ou.prototype.getComputedStyle = function() {
      return getComputedStyle(this._scope, this._selector);
    };
    function Rm(l2) {
      return { name: l2, group: new Ou("group", l2), imagePair: new Ou("image-pair", l2), old: new Ou("old", l2), new: new Ou("new", l2) };
    }
    function Ll(l2) {
      this._fragmentFiber = l2, this._observers = this._eventListeners = null;
    }
    Ll.prototype.addEventListener = function(l2, t, u2) {
      var a2 = null, n3 = null;
      if (!(u2 != null && typeof u2 != "boolean" && (a2 = u2.signal || null, a2 !== null && a2.aborted))) {
        this._eventListeners === null && (this._eventListeners = []);
        var e = this._eventListeners;
        if (Ym(e, l2, t, u2) === -1) {
          var f3 = this, c2 = t;
          u2 != null && typeof u2 != "boolean" && u2.once === true && (c2 = function(i3) {
            f3.removeEventListener(l2, t, u2), typeof t == "function" ? t.call(this, i3) : t.handleEvent(i3);
          }), a2 !== null && (n3 = f3.removeEventListener.bind(f3, l2, t, u2), a2.addEventListener("abort", n3, { once: true }), n3 = a2.removeEventListener.bind(a2, "abort", n3)), a2 = Ma(u2), e.push({ type: l2, listener: t, optionsOrUseCapture: u2, attachedListener: c2, cleanup: n3 }), Hl(this._fragmentFiber.child, false, Jg, l2, c2, a2);
        }
        this._eventListeners = e;
      }
    };
    function Jg(l2, t, u2, a2) {
      return el(l2).addEventListener(t, u2, a2), false;
    }
    Ll.prototype.removeEventListener = function(l2, t, u2) {
      var a2 = this._eventListeners;
      if (a2 !== null && (t = Ym(a2, l2, t, u2), t !== -1)) {
        var n3 = a2[t];
        u2 = n3.attachedListener;
        var e = n3.cleanup;
        n3 = Ma(n3.optionsOrUseCapture), Hl(this._fragmentFiber.child, false, wg, l2, u2, n3), a2.splice(t, 1), e !== null && e();
      }
    };
    function wg(l2, t, u2, a2) {
      return el(l2).removeEventListener(t, u2, a2), false;
    }
    function Ma(l2) {
      return l2 != null && typeof l2 != "boolean" && (l2.once === true || l2.signal instanceof AbortSignal) ? { capture: l2.capture, passive: l2.passive } : l2;
    }
    function qv(l2) {
      return l2 == null ? "c=0" : typeof l2 == "boolean" ? "c=" + (l2 ? "1" : "0") : "c=" + (l2.capture ? "1" : "0");
    }
    function Ym(l2, t, u2, a2) {
      if (l2.length === 0) return -1;
      a2 = qv(a2);
      for (var n3 = 0; n3 < l2.length; n3++) {
        var e = l2[n3];
        if (e.type === t && e.listener === u2 && qv(e.optionsOrUseCapture) === a2) return n3;
      }
      return -1;
    }
    Ll.prototype.dispatchEvent = function(l2) {
      var t = Gu(this._fragmentFiber);
      if (t === null) return true;
      t = el(t);
      var u2 = this._eventListeners;
      if (u2 !== null && 0 < u2.length || !l2.bubbles) {
        var a2 = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
        if (u2) for (var n3 = 0; n3 < u2.length; n3++) {
          var e = u2[n3];
          a2.addEventListener(e.type, e.attachedListener, Ma(e.optionsOrUseCapture));
        }
        if (t.appendChild(a2), l2 = a2.dispatchEvent(l2), u2) for (n3 = 0; n3 < u2.length; n3++) e = u2[n3], a2.removeEventListener(e.type, e.attachedListener, Ma(e.optionsOrUseCapture));
        return t.removeChild(a2), l2;
      }
      return t.dispatchEvent(l2);
    };
    Ll.prototype.focus = function(l2) {
      Hl(this._fragmentFiber.child, true, qm, l2, void 0, void 0);
    };
    function qm(l2, t) {
      return l2.tag === 6 ? false : (l2 = el(l2), eS(l2, t));
    }
    Ll.prototype.focusLast = function(l2) {
      var t = [];
      Hl(this._fragmentFiber.child, true, D0, t, void 0, void 0);
      for (var u2 = t.length - 1; 0 <= u2 && !qm(t[u2], l2); u2--) ;
    };
    function D0(l2, t) {
      return t.push(l2), false;
    }
    Ll.prototype.blur = function() {
      var l2 = Gu(this._fragmentFiber);
      l2 !== null && (l2 = el(l2), l2 = Nn(l2).activeElement, l2 !== null && Hl(this._fragmentFiber.child, false, Wg, l2, void 0, void 0));
    };
    function Wg(l2, t) {
      return l2.tag === 6 ? false : (l2 = el(l2), l2 === t || l2.contains(t) ? (t.blur(), true) : false);
    }
    Ll.prototype.observeUsing = function(l2) {
      this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(l2), Hl(this._fragmentFiber.child, false, Fg, l2, void 0, void 0);
    };
    function Fg(l2, t) {
      return l2.tag === 6 || (l2 = el(l2), t.observe(l2)), false;
    }
    Ll.prototype.unobserveUsing = function(l2) {
      var t = this._observers;
      if (t !== null && t.has(l2)) {
        t.delete(l2), Hl(this._fragmentFiber.child, false, $g, l2, void 0, void 0);
        for (var u2 = t = 0; u2 < at2.length; u2++) {
          var a2 = at2[u2];
          a2.fragmentInstance === this && a2.observer === l2 ? l2.unobserve(a2.instance) : at2[t++] = a2;
        }
        at2.length = t;
      }
    };
    function $g(l2, t) {
      return l2.tag === 6 || (l2 = el(l2), t.unobserve(l2)), false;
    }
    var at2 = [], bc = false;
    function Ig(l2, t, u2) {
      at2.push({ fragmentInstance: l2, observer: t, instance: u2 }), bc || (bc = true, fS(function() {
        bc = false;
        var a2 = at2;
        at2 = [];
        for (var n3 = 0; n3 < a2.length; n3++) {
          var e = a2[n3];
          e.observer.unobserve(e.instance);
        }
      }));
    }
    Ll.prototype.getClientRects = function() {
      var l2 = [];
      return Hl(this._fragmentFiber.child, false, kg, l2, void 0, void 0), l2;
    };
    function kg(l2, t) {
      if (l2.tag === 6) {
        l2 = l2.stateNode;
        var u2 = l2.ownerDocument.createRange();
        u2.selectNodeContents(l2), t.push.apply(t, u2.getClientRects());
      } else l2 = el(l2), t.push.apply(t, l2.getClientRects());
      return false;
    }
    Ll.prototype.getRootNode = function(l2) {
      var t = Gu(this._fragmentFiber);
      return t === null ? this : el(t).getRootNode(l2);
    };
    Ll.prototype.compareDocumentPosition = function(l2) {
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
        var n3 = a2 = u2.compareDocumentPosition(l2);
        return u2 === l2 ? n3 = Node.DOCUMENT_POSITION_CONTAINS : a2 & Node.DOCUMENT_POSITION_CONTAINED_BY && (u2 = ty(t)[1], u2 === null ? n3 = Node.DOCUMENT_POSITION_PRECEDING : (l2 = el(u2).compareDocumentPosition(l2), n3 = l2 === 0 || l2 & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), n3 |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
      }
      t = el(u2[0]), n3 = el(u2[u2.length - 1]);
      var e = d1(this._fragmentFiber) ? t.parentElement : a2;
      if (e == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      a2 = e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, e = e.compareDocumentPosition(n3) & Node.DOCUMENT_POSITION_CONTAINED_BY;
      var f3 = t.compareDocumentPosition(l2), c2 = n3.compareDocumentPosition(l2), i3 = f3 & Node.DOCUMENT_POSITION_CONTAINED_BY || c2 & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return c2 = a2 && e && f3 & Node.DOCUMENT_POSITION_FOLLOWING && c2 & Node.DOCUMENT_POSITION_PRECEDING, t = a2 && t === l2 || e && n3 === l2 || i3 || c2 ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a2 && t === l2 || !e && n3 === l2 ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : f3, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Pg(t, this._fragmentFiber, u2[0], u2[u2.length - 1], l2) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    };
    function Pg(l2, t, u2, a2, n3) {
      var e = bu(n3);
      if (l2 & Node.DOCUMENT_POSITION_CONTAINED_BY) {
        if (u2 = !!e) l: {
          for (; e !== null; ) {
            if (e.tag === 7 && (e === t || e.alternate === t)) {
              u2 = true;
              break l;
            }
            e = e.return;
          }
          u2 = false;
        }
        return u2;
      }
      if (l2 & Node.DOCUMENT_POSITION_CONTAINS) {
        if (e === null) return e = n3.ownerDocument, n3 === e || n3 === e.documentElement || n3 === e.body;
        l: {
          for (e = t, t = Gu(t); e !== null; ) {
            if (!(e.tag !== 5 && e.tag !== 3 && e.tag !== 27 || e !== t && e.alternate !== t)) {
              e = true;
              break l;
            }
            e = e.return;
          }
          e = false;
        }
        return e;
      }
      return l2 & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!e) && !(t = e === u2) && (t = Ac(u2, e, h1), t === null ? t = false : (Hl(t, true, rd, e, u2), e = Iu, Iu = null, t = e !== null)), t) : l2 & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!e) && !(t = e === a2) && (t = Ac(a2, e, h1), t === null ? t = false : (Hl(t, true, Cd, e, a2), e = Iu, _c = Iu = null, t = e !== null)), t) : false;
    }
    function Bv(l2, t) {
      var u2 = l2.ownerDocument.createRange();
      u2.selectNodeContents(l2), l2 = u2.getBoundingClientRect(), window.scrollTo(window.scrollX + l2.left, t ? window.scrollY + l2.top : window.scrollY + l2.bottom - window.innerHeight);
    }
    Ll.prototype.scrollIntoView = function(l2) {
      if (typeof l2 == "object") throw Error(E2(566));
      var t = [];
      Hl(this._fragmentFiber.child, false, D0, t, void 0, void 0);
      var u2 = l2 !== false;
      if (t.length === 0) {
        var a2 = ty(this._fragmentFiber);
        if (a2 = u2 ? a2[1] || a2[0] || Gu(this._fragmentFiber) : a2[0] || a2[1], a2 === null) return;
        if (a2.tag === 6) {
          l2 = el(a2), Bv(l2, u2);
          return;
        }
        if (a2 = el(a2), a2.nodeType !== 9) {
          if (a2.nodeType === 11) {
            u2 = "host" in a2 ? a2.host : null, u2 !== null && u2.scrollIntoView(l2);
            return;
          }
          a2.scrollIntoView(l2);
        }
      }
      for (a2 = u2 ? t.length - 1 : 0; a2 !== (u2 ? -1 : t.length); ) {
        var n3 = t[a2];
        n3.tag === 6 ? (n3 = el(n3), Bv(n3, u2)) : el(n3).scrollIntoView(l2), a2 += u2 ? -1 : 1;
      }
    };
    function lS(l2, t) {
      return l2 = el(l2), Bm(l2, t), false;
    }
    function Bm(l2, t) {
      l2.reactFragments == null && (l2.reactFragments = /* @__PURE__ */ new Set()), l2.reactFragments.add(t);
    }
    function Gm(l2, t) {
      var u2 = t._eventListeners;
      if (u2 !== null) for (var a2 = 0; a2 < u2.length; a2++) {
        var n3 = u2[a2];
        l2.addEventListener(n3.type, n3.attachedListener, Ma(n3.optionsOrUseCapture));
      }
      l2.nodeType !== 3 && (u2 = t._observers, u2 !== null && u2.forEach(function(e) {
        for (var f3 = 0, c2 = 0; c2 < at2.length; c2++) {
          var i3 = at2[c2];
          (i3.fragmentInstance !== t || i3.observer !== e || i3.instance !== l2) && (at2[f3++] = i3);
        }
        at2.length = f3, e.observe(l2);
      }), Bm(l2, t));
    }
    function tS(l2, t) {
      var u2 = t._eventListeners;
      if (u2 !== null) for (var a2 = 0; a2 < u2.length; a2++) {
        var n3 = u2[a2];
        l2.removeEventListener(n3.type, n3.attachedListener, Ma(n3.optionsOrUseCapture));
      }
      l2.nodeType !== 3 && (u2 = t._observers, u2 !== null && u2.forEach(function(e) {
        typeof e.rootMargin == "string" ? Ig(t, e, l2) : e.unobserve(l2);
      }), l2.reactFragments != null && l2.reactFragments.delete(t));
    }
    function Ui(l2) {
      var t = l2.firstChild;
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
        l2.removeChild(u2);
      }
    }
    function uS(l2, t, u2, a2) {
      for (; l2.nodeType === 1; ) {
        var n3 = u2;
        if (l2.nodeName.toLowerCase() !== t.toLowerCase()) {
          if (!a2 && (l2.nodeName !== "INPUT" || l2.type !== "hidden")) break;
        } else if (a2) {
          if (!l2[qn]) switch (t) {
            case "meta":
              if (!l2.hasAttribute("itemprop")) break;
              return l2;
            case "link":
              if (e = l2.getAttribute("rel"), e === "stylesheet" && l2.hasAttribute("data-precedence")) break;
              if (e !== n3.rel || l2.getAttribute("href") !== (n3.href == null || n3.href === "" ? null : n3.href) || l2.getAttribute("crossorigin") !== (n3.crossOrigin == null ? null : n3.crossOrigin) || l2.getAttribute("title") !== (n3.title == null ? null : n3.title)) break;
              return l2;
            case "style":
              if (l2.hasAttribute("data-precedence")) break;
              return l2;
            case "script":
              if (e = l2.getAttribute("src"), (e !== (n3.src == null ? null : n3.src) || l2.getAttribute("type") !== (n3.type == null ? null : n3.type) || l2.getAttribute("crossorigin") !== (n3.crossOrigin == null ? null : n3.crossOrigin)) && e && l2.hasAttribute("async") && !l2.hasAttribute("itemprop")) break;
              return l2;
            default:
              return l2;
          }
        } else if (t === "input" && l2.type === "hidden") {
          var e = n3.name == null ? null : "" + n3.name;
          if (n3.type === "hidden" && l2.getAttribute("name") === e) return l2;
        } else return l2;
        if (l2 = kl(l2.nextSibling), l2 === null) break;
      }
      return null;
    }
    function aS(l2, t, u2) {
      if (t === "") return null;
      for (; l2.nodeType !== 3; ) if ((l2.nodeType !== 1 || l2.nodeName !== "INPUT" || l2.type !== "hidden") && !u2 || (l2 = kl(l2.nextSibling), l2 === null)) return null;
      return l2;
    }
    function Xm(l2, t) {
      for (; l2.nodeType !== 8; ) if ((l2.nodeType !== 1 || l2.nodeName !== "INPUT" || l2.type !== "hidden") && !t || (l2 = kl(l2.nextSibling), l2 === null)) return null;
      return l2;
    }
    function ri(l2) {
      return l2.data === "$?" || l2.data === "$~";
    }
    function M0(l2) {
      return l2.data === "$!" || l2.data === "$?" && l2.ownerDocument.readyState !== "loading";
    }
    function nS(l2, t) {
      var u2 = l2.ownerDocument;
      if (l2.data === "$~") l2._reactRetry = t;
      else if (l2.data !== "$?" || u2.readyState !== "loading") t();
      else {
        var a2 = function() {
          t(), u2.removeEventListener("DOMContentLoaded", a2);
        };
        u2.addEventListener("DOMContentLoaded", a2), l2._reactRetry = a2;
      }
    }
    function kl(l2) {
      for (; l2 != null; l2 = l2.nextSibling) {
        var t = l2.nodeType;
        if (t === 1 || t === 3) break;
        if (t === 8) {
          if (t = l2.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
          if (t === "/$" || t === "/&") return null;
        }
      }
      return l2;
    }
    var Ci = null;
    function Gv(l2) {
      l2 = l2.nextSibling;
      for (var t = 0; l2; ) {
        if (l2.nodeType === 8) {
          var u2 = l2.data;
          if (u2 === "/$" || u2 === "/&") {
            if (t === 0) return kl(l2.nextSibling);
            t--;
          } else u2 !== "$" && u2 !== "$!" && u2 !== "$?" && u2 !== "$~" && u2 !== "&" || t++;
        }
        l2 = l2.nextSibling;
      }
      return null;
    }
    function Xv(l2) {
      l2 = l2.previousSibling;
      for (var t = 0; l2; ) {
        if (l2.nodeType === 8) {
          var u2 = l2.data;
          if (u2 === "$" || u2 === "$!" || u2 === "$?" || u2 === "$~" || u2 === "&") {
            if (t === 0) return l2;
            t--;
          } else u2 !== "/$" && u2 !== "/&" || t++;
        }
        l2 = l2.previousSibling;
      }
      return null;
    }
    function eS(l2, t) {
      function u2() {
        a2 = true;
      }
      if (l2.ownerDocument.activeElement === l2) return true;
      var a2 = false;
      try {
        l2.ownerDocument.addEventListener("focus", u2, true), (l2.focus || HTMLElement.prototype.focus).call(l2, t);
      } finally {
        l2.ownerDocument.removeEventListener("focus", u2, true);
      }
      return a2;
    }
    function fS(l2) {
      Hv(function() {
        Hv(function(t) {
          return l2(t);
        });
      });
    }
    function Qm(l2, t, u2) {
      switch (t = Nn(u2), l2) {
        case "html":
          if (l2 = t.documentElement, !l2) throw Error(E2(452));
          return l2;
        case "head":
          if (l2 = t.head, !l2) throw Error(E2(453));
          return l2;
        case "body":
          if (l2 = t.body, !l2) throw Error(E2(454));
          return l2;
        default:
          throw Error(E2(451));
      }
    }
    function jm(l2, t, u2) {
      for (var a2 in u2) {
        var n3 = u2[a2];
        u2.hasOwnProperty(a2) && n3 != null && j2(l2, t, a2, null, Bg, n3);
      }
      u2.dangerouslySetInnerHTML != null && (l2.textContent = ""), l2.onclick === ht2 && (l2.onclick = null), yf(l2);
    }
    function Oc(l2) {
      for (var t = l2.attributes; t.length; ) l2.removeAttributeNode(t[0]);
      yf(l2);
    }
    var Pl = /* @__PURE__ */ new Map(), Qv = /* @__PURE__ */ new Set();
    function Dn(l2) {
      if (typeof l2.getRootNode == "function") {
        var t = l2.getRootNode();
        if (t.nodeType === 9 || t.nodeType === 11) return t;
      }
      return l2.nodeType === 9 ? l2 : l2.ownerDocument;
    }
    var Xt = G2.d;
    G2.d = { f: cS, r: iS, D: vS, C: yS, L: oS, m: mS, X: hS, S: dS, M: gS };
    function cS() {
      var l2 = Xt.f(), t = Af();
      return l2 || t;
    }
    function iS(l2) {
      var t = Ya(l2);
      t !== null && t.tag === 5 && t.type === "form" ? _o(t) : Xt.r(l2);
    }
    var Xa = typeof document > "u" ? null : document;
    function Vm(l2, t, u2) {
      var a2 = Xa;
      if (a2 && typeof t == "string" && t) {
        var n3 = Fl(t);
        n3 = 'link[rel="' + l2 + '"][href="' + n3 + '"]', typeof u2 == "string" && (n3 += '[crossorigin="' + u2 + '"]'), Qv.has(n3) || (Qv.add(n3), l2 = { rel: l2, crossOrigin: u2, href: t }, a2.querySelector(n3) === null && (t = a2.createElement("link"), Sl(t, "link", l2), vl(t), a2.head.appendChild(t)));
      }
    }
    function vS(l2) {
      Xt.D(l2), Vm("dns-prefetch", l2, null);
    }
    function yS(l2, t) {
      Xt.C(l2, t), Vm("preconnect", l2, t);
    }
    function oS(l2, t, u2) {
      Xt.L(l2, t, u2);
      var a2 = Xa;
      if (a2 && l2 && t) {
        var n3 = 'link[rel="preload"][as="' + Fl(t) + '"]';
        t === "image" && u2 && u2.imageSrcSet ? (n3 += '[imagesrcset="' + Fl(u2.imageSrcSet) + '"]', typeof u2.imageSizes == "string" && (n3 += '[imagesizes="' + Fl(u2.imageSizes) + '"]')) : n3 += '[href="' + Fl(l2) + '"]';
        var e = n3;
        switch (t) {
          case "style":
            e = Ua(l2);
            break;
          case "script":
            e = Qa(l2);
        }
        if (!(Pl.has(e) || (l2 = L({ rel: "preload", href: t === "image" && u2 && u2.imageSrcSet ? void 0 : l2, as: t }, u2), Pl.set(e, l2), a2.querySelector(n3) !== null || t === "style" && a2.querySelector(Vn(e)) || t === "script" && a2.querySelector(Zn(e))))) {
          var f3 = a2.createElement("link");
          Sl(f3, "link", l2), t === "style" && (f3[Xe2] = true, f3.onload = f3.onerror = function() {
            hy(f3);
          }), vl(f3), a2.head.appendChild(f3);
        }
      }
    }
    function mS(l2, t) {
      Xt.m(l2, t);
      var u2 = Xa;
      if (u2 && l2) {
        var a2 = t && typeof t.as == "string" ? t.as : "script", n3 = 'link[rel="modulepreload"][as="' + Fl(a2) + '"][href="' + Fl(l2) + '"]', e = n3;
        switch (a2) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            e = Qa(l2);
        }
        if (!Pl.has(e) && (l2 = L({ rel: "modulepreload", href: l2 }, t), Pl.set(e, l2), u2.querySelector(n3) === null)) {
          switch (a2) {
            case "audioworklet":
            case "paintworklet":
            case "serviceworker":
            case "sharedworker":
            case "worker":
            case "script":
              if (u2.querySelector(Zn(e))) return;
          }
          a2 = u2.createElement("link"), Sl(a2, "link", l2), vl(a2), u2.head.appendChild(a2);
        }
      }
    }
    function dS(l2, t, u2) {
      Xt.S(l2, t, u2);
      var a2 = Xa;
      if (a2 && l2) {
        var n3 = va(a2).hoistableStyles, e = Ua(l2);
        t = t || "default";
        var f3 = n3.get(e);
        if (!f3) {
          var c2 = { loading: 0, preload: null };
          if (f3 = a2.querySelector(Vn(e))) c2.loading = 5;
          else {
            l2 = L({ rel: "stylesheet", href: l2, "data-precedence": t }, u2), (u2 = Pl.get(e)) && U0(l2, u2);
            var i3 = f3 = a2.createElement("link");
            vl(i3), Sl(i3, "link", l2), i3._p = new Promise(function(y, g2) {
              i3.onload = y, i3.onerror = g2;
            }), i3.addEventListener("load", function() {
              c2.loading |= 1;
            }), i3.addEventListener("error", function() {
              c2.loading |= 2;
            }), c2.loading |= 4, Ue2(f3, t, a2);
          }
          f3 = { type: "stylesheet", instance: f3, count: 1, state: c2 }, n3.set(e, f3);
        }
      }
    }
    function hS(l2, t) {
      Xt.X(l2, t);
      var u2 = Xa;
      if (u2 && l2) {
        var a2 = va(u2).hoistableScripts, n3 = Qa(l2), e = a2.get(n3);
        e || (e = u2.querySelector(Zn(n3)), e || (l2 = L({ src: l2, async: true }, t), (t = Pl.get(n3)) && r0(l2, t), e = u2.createElement("script"), vl(e), Sl(e, "link", l2), u2.head.appendChild(e)), e = { type: "script", instance: e, count: 1, state: null }, a2.set(n3, e));
      }
    }
    function gS(l2, t) {
      Xt.M(l2, t);
      var u2 = Xa;
      if (u2 && l2) {
        var a2 = va(u2).hoistableScripts, n3 = Qa(l2), e = a2.get(n3);
        e || (e = u2.querySelector(Zn(n3)), e || (l2 = L({ src: l2, async: true, type: "module" }, t), (t = Pl.get(n3)) && r0(l2, t), e = u2.createElement("script"), vl(e), Sl(e, "link", l2), u2.head.appendChild(e)), e = { type: "script", instance: e, count: 1, state: null }, a2.set(n3, e));
      }
    }
    function jv(l2, t, u2, a2) {
      var n3 = (n3 = Pt2.current) ? Dn(n3) : null;
      if (!n3) throw Error(E2(446));
      switch (l2) {
        case "meta":
        case "title":
          return null;
        case "style":
          return typeof u2.precedence == "string" && typeof u2.href == "string" ? (u2 = Ua(u2.href), t = va(n3).hoistableStyles, a2 = t.get(u2), a2 || (a2 = { type: "style", instance: null, count: 0, state: null }, t.set(u2, a2)), a2) : { type: "void", instance: null, count: 0, state: null };
        case "link":
          if (u2.rel === "stylesheet" && typeof u2.href == "string" && typeof u2.precedence == "string") {
            l2 = Ua(u2.href);
            var e = va(n3).hoistableStyles, f3 = e.get(l2);
            if (f3 || (n3 = n3.ownerDocument || n3, f3 = { type: "stylesheet", instance: null, count: 0, state: { loading: 0, preload: null } }, e.set(l2, f3), (e = n3.querySelector(Vn(l2))) ? e._p || (f3.instance = e, f3.state.loading = 5) : (e = Pl.get(l2), e || (e = { rel: "preload", as: "style", href: u2.href, crossOrigin: u2.crossOrigin, integrity: u2.integrity, media: u2.media, hrefLang: u2.hrefLang, referrerPolicy: u2.referrerPolicy }, Pl.set(l2, e)), SS(n3, l2, e, f3.state))), t && a2 === null) throw Error(E2(528, ""));
            return f3;
          }
          if (t && a2 !== null) throw Error(E2(529, ""));
          return null;
        case "script":
          return t = u2.async, u2 = u2.src, typeof u2 == "string" && t && typeof t != "function" && typeof t != "symbol" ? (u2 = Qa(u2), t = va(n3).hoistableScripts, a2 = t.get(u2), a2 || (a2 = { type: "script", instance: null, count: 0, state: null }, t.set(u2, a2)), a2) : { type: "void", instance: null, count: 0, state: null };
        default:
          throw Error(E2(444, l2));
      }
    }
    function Ua(l2) {
      return 'href="' + Fl(l2) + '"';
    }
    function Vn(l2) {
      return 'link[rel="stylesheet"][' + l2 + "]";
    }
    function Zm(l2) {
      return L({}, l2, { "data-precedence": l2.precedence, precedence: null });
    }
    function SS(l2, t, u2, a2) {
      if (t = l2.querySelector('link[rel="preload"][as="style"][' + t + "]")) {
        if (t[Xe2] !== true) {
          a2.loading = 1;
          return;
        }
      } else t = l2.createElement("link"), t[Xe2] = true, t.onload = t.onerror = hy.bind(null, t), Sl(t, "link", u2), vl(t), l2.head.appendChild(t);
      a2.preload = t, t.addEventListener("load", function() {
        return a2.loading |= 1;
      }), t.addEventListener("error", function() {
        return a2.loading |= 2;
      });
    }
    function Qa(l2) {
      return '[src="' + Fl(l2) + '"]';
    }
    function Zn(l2) {
      return "script[async]" + l2;
    }
    function Vv(l2, t, u2) {
      if (t.count++, t.instance === null) switch (t.type) {
        case "style":
          var a2 = l2.querySelector('style[data-href~="' + Fl(u2.href) + '"]');
          if (a2) return t.instance = a2, vl(a2), a2;
          var n3 = L({}, u2, { "data-href": u2.href, "data-precedence": u2.precedence, href: null, precedence: null });
          return a2 = (l2.ownerDocument || l2).createElement("style"), vl(a2), Sl(a2, "style", n3), Ue2(a2, u2.precedence, l2), t.instance = a2;
        case "stylesheet":
          n3 = Ua(u2.href);
          var e = l2.querySelector(Vn(n3));
          if (e) return t.state.loading |= 4, t.instance = e, vl(e), e;
          a2 = Zm(u2), (n3 = Pl.get(n3)) && U0(a2, n3), e = (l2.ownerDocument || l2).createElement("link"), vl(e);
          var f3 = e;
          return f3._p = new Promise(function(c2, i3) {
            f3.onload = c2, f3.onerror = i3;
          }), Sl(e, "link", a2), t.state.loading |= 4, Ue2(e, u2.precedence, l2), t.instance = e;
        case "script":
          return e = Qa(u2.src), (n3 = l2.querySelector(Zn(e))) ? (t.instance = n3, vl(n3), n3) : (a2 = u2, (n3 = Pl.get(e)) && (a2 = L({}, u2), r0(a2, n3)), l2 = l2.ownerDocument || l2, n3 = l2.createElement("script"), vl(n3), Sl(n3, "link", a2), l2.head.appendChild(n3), t.instance = n3);
        case "void":
          return null;
        default:
          throw Error(E2(443, t.type));
      }
      else t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a2 = t.instance, t.state.loading |= 4, Ue2(a2, u2.precedence, l2));
      return t.instance;
    }
    function Ue2(l2, t, u2) {
      for (var a2 = u2.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'), n3 = a2.length ? a2[a2.length - 1] : null, e = n3, f3 = 0; f3 < a2.length; f3++) {
        var c2 = a2[f3];
        if (c2.dataset.precedence === t) e = c2;
        else if (e !== n3) break;
      }
      e ? e.parentNode.insertBefore(l2, e.nextSibling) : (t = u2.nodeType === 9 ? u2.head : u2, t.insertBefore(l2, t.firstChild));
    }
    function U0(l2, t) {
      l2.crossOrigin == null && (l2.crossOrigin = t.crossOrigin), l2.referrerPolicy == null && (l2.referrerPolicy = t.referrerPolicy), l2.title == null && (l2.title = t.title);
    }
    function r0(l2, t) {
      l2.crossOrigin == null && (l2.crossOrigin = t.crossOrigin), l2.referrerPolicy == null && (l2.referrerPolicy = t.referrerPolicy), l2.integrity == null && (l2.integrity = t.integrity);
    }
    var re = null;
    function Zv(l2, t, u2) {
      if (re === null) {
        var a2 = /* @__PURE__ */ new Map(), n3 = re = /* @__PURE__ */ new Map();
        n3.set(u2, a2);
      } else n3 = re, a2 = n3.get(u2), a2 || (a2 = /* @__PURE__ */ new Map(), n3.set(u2, a2));
      if (a2.has(l2)) return a2;
      for (a2.set(l2, null), u2 = u2.getElementsByTagName(l2), n3 = 0; n3 < u2.length; n3++) {
        var e = u2[n3];
        if (!(e[qn] || e[ml] || l2 === "link" && e.getAttribute("rel") === "stylesheet") && e.namespaceURI !== "http://www.w3.org/2000/svg") {
          var f3 = e.getAttribute(t) || "";
          f3 = l2 + f3;
          var c2 = a2.get(f3);
          c2 ? c2.push(e) : a2.set(f3, [e]);
        }
      }
      return a2;
    }
    function Hi(l2, t, u2) {
      l2 = l2.ownerDocument || l2, l2.head.insertBefore(u2, t === "title" ? l2.querySelector("head > title") : null);
    }
    function TS(l2, t, u2) {
      if (u2 === 1 || t.itemProp != null) return false;
      switch (l2) {
        case "meta":
        case "title":
          return true;
        case "style":
          if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
          return true;
        case "link":
          if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
          return t.rel === "stylesheet" ? (l2 = t.disabled, typeof t.precedence == "string" && l2 == null) : true;
        case "script":
          if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return true;
      }
      return false;
    }
    function xv(l2, t) {
      return l2 === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
    }
    function xm(l2) {
      return !(l2.type === "stylesheet" && (l2.state.loading & 3) === 0);
    }
    function Lm(l2) {
      return (l2.width || 100) * (l2.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
    }
    function Lv(l2, t) {
      typeof t.decode == "function" && (l2.imgCount++, t.complete || (l2.imgBytes += Lm(t), l2.suspenseyImages.push(t)), l2 = zS.bind(l2), t.decode().then(l2, l2));
    }
    function ES(l2, t, u2, a2) {
      if (u2.type === "stylesheet" && (typeof a2.media != "string" || matchMedia(a2.media).matches !== false) && (u2.state.loading & 4) === 0) {
        if (u2.instance === null) {
          var n3 = Ua(a2.href), e = t.querySelector(Vn(n3));
          if (e) {
            t = e._p, t !== null && typeof t == "object" && typeof t.then == "function" && (l2.count++, l2 = Mn.bind(l2), t.then(l2, l2)), u2.state.loading |= 4, u2.instance = e, vl(e);
            return;
          }
          e = t.ownerDocument || t, a2 = Zm(a2), (n3 = Pl.get(n3)) && U0(a2, n3), e = e.createElement("link"), vl(e);
          var f3 = e;
          f3._p = new Promise(function(c2, i3) {
            f3.onload = c2, f3.onerror = i3;
          }), Sl(e, "link", a2), u2.instance = e;
        }
        l2.stylesheets === null && (l2.stylesheets = /* @__PURE__ */ new Map()), l2.stylesheets.set(u2, t), (t = u2.state.preload) && (u2.state.loading & 3) === 0 && (l2.count++, u2 = Mn.bind(l2), t.addEventListener("load", u2), t.addEventListener("error", u2));
      }
    }
    var Ce2 = 0;
    function sS(l2, t) {
      return l2.stylesheets && l2.count === 0 && He2(l2, l2.stylesheets), 0 < l2.count || 0 < l2.imgCount ? function(u2) {
        var a2 = setTimeout(function() {
          if (l2.stylesheets && He2(l2, l2.stylesheets), l2.unsuspend) {
            var e = l2.unsuspend;
            l2.unsuspend = null, e();
          }
        }, 6e4 + t);
        0 < l2.imgBytes && Ce2 === 0 && (Ce2 = 62500 * Xg());
        var n3 = setTimeout(function() {
          if (l2.waitingForImages = false, l2.count === 0 && (l2.stylesheets && He2(l2, l2.stylesheets), l2.unsuspend)) {
            var e = l2.unsuspend;
            l2.unsuspend = null, e();
          }
        }, (l2.imgBytes > Ce2 ? 50 : 800) + t);
        return l2.unsuspend = u2, function() {
          l2.unsuspend = null, clearTimeout(a2), clearTimeout(n3);
        };
      } : null;
    }
    function pm(l2) {
      if (l2.count === 0 && (l2.imgCount === 0 || !l2.waitingForImages)) {
        if (l2.stylesheets) He2(l2, l2.stylesheets);
        else if (l2.unsuspend) {
          var t = l2.unsuspend;
          l2.unsuspend = null, t();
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
    function He2(l2, t) {
      l2.stylesheets = null, l2.unsuspend !== null && (l2.count++, ff = /* @__PURE__ */ new Map(), t.forEach(bS, l2), ff = null, Mn.call(l2));
    }
    function bS(l2, t) {
      if (!(t.state.loading & 4)) {
        var u2 = ff.get(l2);
        if (u2) var a2 = u2.get(null);
        else {
          u2 = /* @__PURE__ */ new Map(), ff.set(l2, u2);
          for (var n3 = l2.querySelectorAll("link[data-precedence],style[data-precedence]"), e = 0; e < n3.length; e++) {
            var f3 = n3[e];
            (f3.nodeName === "LINK" || f3.getAttribute("media") !== "not all") && (u2.set(f3.dataset.precedence, f3), a2 = f3);
          }
          a2 && u2.set(null, a2);
        }
        n3 = t.instance, f3 = n3.getAttribute("data-precedence"), e = u2.get(f3) || a2, e === a2 && u2.set(null, n3), u2.set(f3, n3), this.count++, a2 = Mn.bind(this), n3.addEventListener("load", a2), n3.addEventListener("error", a2), e ? e.parentNode.insertBefore(n3, e.nextSibling) : (l2 = l2.nodeType === 9 ? l2.head : l2, l2.insertBefore(n3, l2.firstChild)), t.state.loading |= 4;
      }
    }
    var ra = { $$typeof: dt2, Provider: null, Consumer: null, _currentValue: _u, _currentValue2: _u, _threadCount: 0 };
    function OS(l2, t, u2, a2, n3, e, f3, c2, i3) {
      this.tag = 1, this.containerInfo = l2, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = $f(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = $f(0), this.hiddenUpdates = $f(null), this.identifierPrefix = a2, this.onUncaughtError = n3, this.onCaughtError = e, this.onRecoverableError = f3, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = i3, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
    }
    function Km(l2, t, u2, a2, n3, e, f3, c2, i3, y, g2, T) {
      return l2 = new OS(l2, t, u2, f3, i3, y, g2, T, c2), t = 1, e === true && (t |= 24), e = rl(3, null, null, t), l2.current = e, e.stateNode = l2, t = Fi(), t.refCount++, l2.pooledCache = t, t.refCount++, e.memoizedState = { element: a2, isDehydrated: u2, cache: t }, ki(e), l2;
    }
    function Jm(l2) {
      return l2 ? (l2 = ea, l2) : ea;
    }
    function wm(l2, t, u2, a2, n3, e) {
      n3 = Jm(n3), a2.context === null ? a2.context = n3 : a2.pendingContext = n3, a2 = tu(t), a2.payload = { element: u2 }, e = e === void 0 ? null : e, e !== null && (a2.callback = e), u2 = uu(l2, a2, t), u2 !== null && (Cl(u2, l2, t), nn(u2, l2, t));
    }
    function pv(l2, t) {
      if (l2 = l2.memoizedState, l2 !== null && l2.dehydrated !== null) {
        var u2 = l2.retryLane;
        l2.retryLane = u2 !== 0 && u2 < t ? u2 : t;
      }
    }
    function C0(l2, t) {
      pv(l2, t), (l2 = l2.alternate) && pv(l2, t);
    }
    function Wm(l2) {
      if (l2.tag === 13 || l2.tag === 31) {
        var t = ju(l2, 67108864);
        t !== null && Cl(t, l2, 67108864), C0(l2, 67108864);
      }
    }
    function Kv(l2) {
      if (l2.tag === 13 || l2.tag === 31) {
        var t = Zl();
        t = Xi(t);
        var u2 = ju(l2, t);
        u2 !== null && Cl(u2, l2, t), C0(l2, t);
      }
    }
    var Ca = true;
    function _S(l2, t, u2, a2) {
      var n3 = A2.T;
      A2.T = null;
      var e = G2.p;
      try {
        G2.p = 2, H0(l2, t, u2, a2);
      } finally {
        G2.p = e, A2.T = n3;
      }
    }
    function AS(l2, t, u2, a2) {
      var n3 = A2.T;
      A2.T = null;
      var e = G2.p;
      try {
        G2.p = 8, H0(l2, t, u2, a2);
      } finally {
        G2.p = e, A2.T = n3;
      }
    }
    function H0(l2, t, u2, a2) {
      if (Ca) {
        var n3 = Ri(a2);
        if (n3 === null) sc(l2, t, a2, cf, u2), Jv(l2, a2);
        else if (DS(n3, l2, t, u2, a2)) a2.stopPropagation();
        else if (Jv(l2, a2), t & 4 && -1 < NS.indexOf(l2)) {
          for (; n3 !== null; ) {
            var e = Ya(n3);
            if (e !== null) switch (e.tag) {
              case 3:
                if (e = e.stateNode, e.current.memoizedState.isDehydrated) {
                  var f3 = Eu(e.pendingLanes);
                  if (f3 !== 0) {
                    var c2 = e;
                    for (c2.pendingLanes |= 2, c2.entangledLanes |= 2; f3; ) {
                      var i3 = 1 << 31 - Vl(f3);
                      c2.entanglements[1] |= i3, f3 &= ~i3;
                    }
                    bt(e), (B2 & 6) === 0 && (tf = Ql() + 500, jn(0, false));
                  }
                }
                break;
              case 31:
              case 13:
                c2 = ju(e, 2), c2 !== null && Cl(c2, e, 2), Af(), C0(e, 2);
            }
            if (e = Ri(a2), e === null && sc(l2, t, a2, cf, u2), e === n3) break;
            n3 = e;
          }
          n3 !== null && a2.stopPropagation();
        } else sc(l2, t, a2, null, u2);
      }
    }
    function Ri(l2) {
      return l2 = Vi(l2), R0(l2);
    }
    var cf = null;
    function R0(l2) {
      if (cf = null, l2 = bu(l2), l2 !== null) {
        var t = Cn(l2);
        if (t === null) l2 = null;
        else {
          var u2 = t.tag;
          if (u2 === 13) {
            if (l2 = kv(t), l2 !== null) return l2;
            l2 = null;
          } else if (u2 === 31) {
            if (l2 = Pv(t), l2 !== null) return l2;
            l2 = null;
          } else if (u2 === 3) {
            if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
            l2 = null;
          } else t !== l2 && (l2 = null);
        }
      }
      return cf = l2, null;
    }
    function Fm(l2) {
      switch (l2) {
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
    function Jv(l2, t) {
      switch (l2) {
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
    function wa(l2, t, u2, a2, n3, e) {
      return l2 === null || l2.nativeEvent !== e ? (l2 = { blockedOn: t, domEventName: u2, eventSystemFlags: a2, nativeEvent: e, targetContainers: [n3] }, t !== null && (t = Ya(t), t !== null && Wm(t)), l2) : (l2.eventSystemFlags |= a2, t = l2.targetContainers, n3 !== null && t.indexOf(n3) === -1 && t.push(n3), l2);
    }
    function DS(l2, t, u2, a2, n3) {
      switch (t) {
        case "focusin":
          return fu = wa(fu, l2, t, u2, a2, n3), true;
        case "dragenter":
          return cu = wa(cu, l2, t, u2, a2, n3), true;
        case "mouseover":
          return iu = wa(iu, l2, t, u2, a2, n3), true;
        case "pointerover":
          var e = n3.pointerId;
          return Un.set(e, wa(Un.get(e) || null, l2, t, u2, a2, n3)), true;
        case "gotpointercapture":
          return e = n3.pointerId, rn.set(e, wa(rn.get(e) || null, l2, t, u2, a2, n3)), true;
      }
      return false;
    }
    function $m(l2) {
      var t = bu(l2.target);
      if (t !== null) {
        var u2 = Cn(t);
        if (u2 !== null) {
          if (t = u2.tag, t === 13) {
            if (t = kv(u2), t !== null) {
              l2.blockedOn = t, E1(l2.priority, function() {
                Kv(u2);
              });
              return;
            }
          } else if (t === 31) {
            if (t = Pv(u2), t !== null) {
              l2.blockedOn = t, E1(l2.priority, function() {
                Kv(u2);
              });
              return;
            }
          } else if (t === 3 && u2.stateNode.current.memoizedState.isDehydrated) {
            l2.blockedOn = u2.tag === 3 ? u2.stateNode.containerInfo : null;
            return;
          }
        }
      }
      l2.blockedOn = null;
    }
    function Re(l2) {
      if (l2.blockedOn !== null) return false;
      for (var t = l2.targetContainers; 0 < t.length; ) {
        var u2 = Ri(l2.nativeEvent);
        if (u2 === null) {
          u2 = l2.nativeEvent;
          var a2 = new u2.constructor(u2.type, u2);
          Gc = a2, u2.target.dispatchEvent(a2), Gc = null;
        } else return t = Ya(u2), t !== null && Wm(t), l2.blockedOn = u2, false;
        t.shift();
      }
      return true;
    }
    function wv(l2, t, u2) {
      Re(l2) && u2.delete(t);
    }
    function MS() {
      Yi = false, fu !== null && Re(fu) && (fu = null), cu !== null && Re(cu) && (cu = null), iu !== null && Re(iu) && (iu = null), Un.forEach(wv), rn.forEach(wv);
    }
    function me2(l2, t) {
      l2.blockedOn === t && (l2.blockedOn = null, Yi || (Yi = true, fl.unstable_scheduleCallback(fl.unstable_NormalPriority, MS)));
    }
    var de2 = null;
    function Wv(l2) {
      de2 !== l2 && (de2 = l2, fl.unstable_scheduleCallback(fl.unstable_NormalPriority, function() {
        de2 === l2 && (de2 = null);
        for (var t = 0; t < l2.length; t += 3) {
          var u2 = l2[t], a2 = l2[t + 1], n3 = l2[t + 2];
          if (typeof a2 != "function") {
            if (R0(a2 || u2) === null) continue;
            break;
          }
          var e = Ya(u2);
          e !== null && (l2.splice(t, 3), t -= 3, kc(e, { pending: true, data: n3, method: u2.method, action: a2 }, a2, n3));
        }
      }));
    }
    function Ha(l2) {
      function t(i3) {
        return me2(i3, l2);
      }
      fu !== null && me2(fu, l2), cu !== null && me2(cu, l2), iu !== null && me2(iu, l2), Un.forEach(t), rn.forEach(t);
      for (var u2 = 0; u2 < Jt.length; u2++) {
        var a2 = Jt[u2];
        a2.blockedOn === l2 && (a2.blockedOn = null);
      }
      for (; 0 < Jt.length && (u2 = Jt[0], u2.blockedOn === null); ) $m(u2), u2.blockedOn === null && Jt.shift();
      if (u2 = (l2.ownerDocument || l2).$$reactFormReplay, u2 != null) for (a2 = 0; a2 < u2.length; a2 += 3) {
        var n3 = u2[a2], e = u2[a2 + 1], f3 = n3[Rl] || null;
        if (typeof e == "function") f3 || Wv(u2);
        else if (f3) {
          var c2 = null;
          if (e && e.hasAttribute("formAction")) {
            if (n3 = e, f3 = e[Rl] || null) c2 = f3.formAction;
            else if (R0(n3) !== null) continue;
          } else c2 = f3.action;
          typeof c2 == "function" ? u2[a2 + 1] = c2 : (u2.splice(a2, 3), a2 -= 3), Wv(u2);
        }
      }
    }
    function Im() {
      function l2(e) {
        e.canIntercept && e.info === "react-transition" && e.intercept({ handler: function() {
          return new Promise(function(f3) {
            return n3 = f3;
          });
        }, focusReset: "manual", scroll: "manual" });
      }
      function t() {
        n3 !== null && (n3(), n3 = null), a2 || setTimeout(u2, 20);
      }
      function u2() {
        if (!a2 && !navigation.transition) {
          var e = navigation.currentEntry;
          e && e.url != null && navigation.navigate(e.url, { state: e.getState(), info: "react-transition", history: "replace" });
        }
      }
      if (typeof navigation == "object") {
        var a2 = false, n3 = null;
        return navigation.addEventListener("navigate", l2), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(u2, 100), function() {
          a2 = true, navigation.removeEventListener("navigate", l2), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), n3 !== null && (n3(), n3 = null);
        };
      }
    }
    function Y0(l2) {
      this._internalRoot = l2;
    }
    Mf.prototype.render = Y0.prototype.render = function(l2) {
      var t = this._internalRoot;
      if (t === null) throw Error(E2(409));
      var u2 = t.current, a2 = Zl();
      wm(u2, a2, l2, t, null, null);
    };
    Mf.prototype.unmount = Y0.prototype.unmount = function() {
      var l2 = this._internalRoot;
      if (l2 !== null) {
        this._internalRoot = null;
        var t = l2.containerInfo;
        wm(l2.current, 2, null, l2, null, null), Af(), t[Ra] = null;
      }
    };
    function Mf(l2) {
      this._internalRoot = l2;
    }
    Mf.prototype.unstable_scheduleHydration = function(l2) {
      if (l2) {
        var t = dy();
        l2 = { blockedOn: null, target: l2, priority: t };
        for (var u2 = 0; u2 < Jt.length && t !== 0 && t < Jt[u2].priority; u2++) ;
        Jt.splice(u2, 0, l2), u2 === 0 && $m(l2);
      }
    };
    var Fv = $v.version;
    if (Fv !== "19.3.1") throw Error(E2(527, Fv, "19.3.1"));
    G2.findDOMNode = function(l2) {
      var t = l2._reactInternals;
      if (t === void 0) throw typeof l2.render == "function" ? Error(E2(188)) : (l2 = Object.keys(l2).join(","), Error(E2(268, l2)));
      return l2 = Ud(t), l2 = l2 !== null ? ly(l2) : null, l2 = l2 === null ? null : l2.stateNode, l2;
    };
    var US = { bundleType: 0, version: "19.3.1", rendererPackageName: "react-dom", currentDispatcherRef: A2, reconcilerVersion: "19.3.1" };
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && (Wa = __REACT_DEVTOOLS_GLOBAL_HOOK__, !Wa.isDisabled && Wa.supportsFiber)) try {
      Hn = Wa.inject(US), jl = Wa;
    } catch {
    }
    var Wa;
    Uf.createRoot = function(l2, t) {
      if (!Iv(l2)) throw Error(E2(299));
      var u2 = false, a2 = "", n3 = Ho, e = Ro, f3 = Yo;
      return t != null && (t.unstable_strictMode === true && (u2 = true), t.identifierPrefix !== void 0 && (a2 = t.identifierPrefix), t.onUncaughtError !== void 0 && (n3 = t.onUncaughtError), t.onCaughtError !== void 0 && (e = t.onCaughtError), t.onRecoverableError !== void 0 && (f3 = t.onRecoverableError)), t = Km(l2, 1, false, null, null, u2, a2, null, n3, e, f3, Im), l2[Ra] = t.current, A0(l2), new Y0(t);
    };
    Uf.hydrateRoot = function(l2, t, u2) {
      if (!Iv(l2)) throw Error(E2(299));
      var a2 = false, n3 = "", e = Ho, f3 = Ro, c2 = Yo, i3 = null;
      return u2 != null && (u2.unstable_strictMode === true && (a2 = true), u2.identifierPrefix !== void 0 && (n3 = u2.identifierPrefix), u2.onUncaughtError !== void 0 && (e = u2.onUncaughtError), u2.onCaughtError !== void 0 && (f3 = u2.onCaughtError), u2.onRecoverableError !== void 0 && (c2 = u2.onRecoverableError), u2.formState !== void 0 && (i3 = u2.formState)), t = Km(l2, 1, true, t, u2 ?? null, a2, n3, i3, e, f3, c2, Im), t.context = Jm(null), u2 = t.current, a2 = Zl(), a2 = Xi(a2), n3 = tu(a2), n3.callback = null, uu(u2, n3, a2), u2 = a2, t.current.lanes = u2, Yn(t, u2), bt(t), l2[Ra] = t.current, A0(l2), new Mf(t);
    };
    Uf.version = "19.3.1";
  });
  var rS = m((VS, ld) => {
    "use strict";
    function Pm() {
      if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function")) try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Pm);
      } catch (l2) {
        console.error(l2);
      }
    }
    Pm(), ld.exports = km();
  });
  var ud = m((rf) => {
    "use strict";
    var CS = /* @__PURE__ */ Symbol.for("react.transitional.element"), HS = /* @__PURE__ */ Symbol.for("react.fragment");
    function td(l2, t, u2) {
      var a2 = null;
      if (u2 !== void 0 && (a2 = "" + u2), t.key !== void 0 && (a2 = "" + t.key), "key" in t) {
        u2 = {};
        for (var n3 in t) n3 !== "key" && (u2[n3] = t[n3]);
      } else u2 = t;
      return t = u2.ref, { $$typeof: CS, type: l2, key: a2, ref: t !== void 0 ? t : null, props: u2 };
    }
    rf.Fragment = HS;
    rf.jsx = td;
    rf.jsxs = td;
  });
  var RS = m((xS, ad) => {
    "use strict";
    ad.exports = ud();
  });

  // dist/react/shared-JW2WUYAR.js
  var a = n(Xf(), 1);
  var o = n(RS(), 1);
  function u({ title: n3, label: i3 = n3, children: l2 }) {
    let t = (0, a.useId)(), e = (0, a.useRef)(null);
    return (0, o.jsxs)(o.Fragment, { children: [(0, o.jsxs)("button", { type: "button", className: "story-info-trigger", "aria-haspopup": "dialog", "aria-controls": t, onClick: (c2) => {
      c2.currentTarget.focus({ preventScroll: true }), e.current?.showModal();
    }, children: [(0, o.jsxs)("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [(0, o.jsx)("circle", { cx: "12", cy: "12", r: "9" }), (0, o.jsx)("path", { d: "M12 10v7m0-10v.1" })] }), (0, o.jsx)("span", { children: i3 }), (0, o.jsx)("span", { className: "story-info-view", children: "\uBCF4\uAE30" })] }), (0, o.jsxs)("dialog", { id: t, className: "story-info-dialog", ref: e, "aria-labelledby": `${t}-title`, children: [(0, o.jsxs)("header", { className: "story-info-header", children: [(0, o.jsx)("h2", { id: `${t}-title`, children: n3 }), (0, o.jsxs)("button", { type: "button", className: "story-info-close", autoFocus: true, "aria-label": "\uC548\uB0B4 \uB2EB\uAE30", onClick: () => e.current?.close(), children: ["\uB2EB\uAE30 ", (0, o.jsx)("span", { "aria-hidden": "true", children: "\xD7" })] })] }), (0, o.jsx)("div", { className: "story-info-body", children: l2 }), (0, o.jsx)("footer", { className: "story-info-footer", children: (0, o.jsx)("button", { type: "button", className: "story-button", onClick: () => e.current?.close(), children: "\uB2EB\uACE0 \uACC4\uC18D\uD558\uAE30" }) })] })] });
  }

  // dist/react/shared-GG6V3VDR.js
  var r = () => new Error("\uC774\uC57C\uAE30 \uC815\uBCF4\uC758 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC5F0\uACB0\uD574 \uC8FC\uC138\uC694.");
  function c(n3) {
    if (!n3 || typeof n3 != "object" || Array.isArray(n3)) throw r();
    return Object.fromEntries(Object.entries(n3));
  }
  function i2(n3) {
    if (typeof n3 != "string") throw r();
    return n3;
  }
  function f2(n3) {
    if (typeof n3 != "number" || !Number.isFinite(n3)) throw r();
    return n3;
  }
  function w(n3, o2) {
    if (!Array.isArray(n3)) throw r();
    return n3.map((t) => o2(t));
  }

  // dist/role-briefing-view.js
  var frames = {
    rabbit: {
      known: "\uC6A9\uC655\uC774 \uBCD1\uC744 \uACE0\uCE58\uB824\uACE0 \uB0B4 \uAC04\uC744 \uAD6C\uD55C\uB2E4. \uC790\uB77C\uC640 \uD568\uAED8 \uC218\uAD81\uC5D0 \uC640 \uC788\uB2E4.",
      purpose: "\uC0B4\uC544\uC11C \uC721\uC9C0\uB85C \uB3CC\uC544\uAC08 \uAE38\uC744 \uCC3E\uACE0 \uC2F6\uB2E4.",
      constraint: "\uBC14\uB2E4\uB97C \uAC74\uB108\uC654\uACE0, \uC9C0\uAE08\uC740 \uC6A9\uC655 \uC55E\uC5D0 \uC788\uB2E4.",
      unknown: "\uB0B4 \uB9D0\uC744 \uB4E3\uACE0 \uC6A9\uC655\uACFC \uC790\uB77C\uAC00 \uC5B4\uB5BB\uAC8C \uB2F5\uD560\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4."
    },
    turtle: {
      known: "\uB0B4\uAC00 \uB370\uB824\uC628 \uD1A0\uB07C\uAC00 \uAC04\uC744 \uBAB8 \uBC16\uC5D0 \uB450\uACE0 \uC654\uB2E4\uACE0 \uB9D0\uD55C\uB2E4.",
      purpose: "\uC6A9\uC655\uC758 \uBCD1\uC744 \uACE0\uCE60 \uC218 \uC788\uB3C4\uB85D \uB9E1\uC740 \uC77C\uC744 \uD574\uB0B4\uACE0 \uC2F6\uB2E4.",
      constraint: "\uB098\uB294 \uD1A0\uB07C\uAC00 \uB9D0\uD558\uB294 \uAC04\uC744 \uC9C1\uC811 \uBCF8 \uC801\uC774 \uC5C6\uB2E4.",
      unknown: "\uD1A0\uB07C\uC758 \uB9D0\uC774 \uCC38\uC778\uC9C0, \uAC70\uC9D3\uC778\uC9C0 \uC544\uC9C1 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uB2E4."
    },
    king: {
      known: "\uC790\uB77C\uAC00 \uB370\uB824\uC628 \uD1A0\uB07C\uB294 \uAC04\uC744 \uC0B0\uC5D0 \uB450\uACE0 \uC654\uB2E4\uACE0 \uD55C\uB2E4.",
      purpose: "\uBCD1\uC744 \uACE0\uCE60 \uBC29\uBC95\uC744 \uCC3E\uACE0 \uC2F6\uB2E4.",
      constraint: "\uBAB8\uC774 \uC544\uD504\uACE0, \uD1A0\uB07C\uC758 \uB9D0\uC744 \uBC14\uB85C \uD655\uC778\uD560 \uC218 \uC5C6\uB2E4.",
      unknown: "\uD1A0\uB07C\uAC00 \uB0B4\uAC8C \uD558\uB294 \uB9D0\uB9CC\uC73C\uB85C\uB294 \uAC04\uC774 \uC788\uB294 \uACF3\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uB2E4."
    },
    gildong: {
      known: "\uB098\uB294 \uC544\uBC84\uC9C0\uC640 \uD615\uC744 \uB2E4\uB978 \uC9D1 \uC790\uC2DD\uB4E4\uCC98\uB7FC \uBD80\uB974\uC9C0 \uBABB\uD55C\uB2E4.",
      purpose: "\uC0BC\uCF30\uB358 \uB9D0\uACFC \uC11C\uB7EC\uC6B4 \uB9C8\uC74C\uC744 \uC544\uBC84\uC9C0\uAED8 \uC804\uD558\uACE0 \uC2F6\uB2E4.",
      constraint: "\uC5B4\uBA38\uB2C8\uC758 \uC2E0\uBD84 \uB54C\uBB38\uC5D0 \uC9D1\uC548\uC5D0\uC11C \uD638\uCE6D\uC744 \uD5C8\uB77D\uD558\uC9C0 \uC54A\uB294\uB2E4.",
      unknown: "\uC544\uBC84\uC9C0\uAC00 \uC18D\uC73C\uB85C \uB098\uB97C \uC5B4\uB5BB\uAC8C \uC0DD\uAC01\uD558\uB294\uC9C0\uB294 \uC9C1\uC811 \uC54C \uC218 \uC5C6\uB2E4."
    },
    father: {
      known: "\uBC24\uB2A6\uC740 \uB9C8\uB2F9\uC5D0\uC11C \uAE38\uB3D9\uC774 \uB0B4 \uC55E\uC5D0 \uC11C \uC788\uB2E4.",
      purpose: "\uC544\uC774\uC5D0\uAC8C \uB2F5\uD558\uBA74\uC11C \uC9D1\uC548\uC758 \uBC95\uB3C4\uB3C4 \uC9C0\uD0A4\uACE0 \uC2F6\uB2E4.",
      constraint: "\uC544\uC774\uAC00 \uAC00\uC5FE\uC9C0\uB9CC, \uC704\uB85C\uD558\uBA74 \uBC95\uB3C4\uB97C \uB118\uC73C\uB824 \uD560\uAE4C \uAC71\uC815\uB41C\uB2E4.",
      unknown: "\uB0B4 \uB300\uB2F5\uC744 \uB4E4\uC740 \uB4A4 \uAE38\uB3D9\uC774 \uC5B4\uB5A4 \uB9D0\uC744 \uB354 \uD560\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4."
    },
    "prince-statue": {
      known: "\uC800 \uCC3D\uAC00\uC5D0 \uBC14\uB290\uC9C8\uD558\uB294 \uC5B4\uBA38\uB2C8\uC640 \uC544\uD508 \uC544\uC774\uAC00 \uBCF4\uC778\uB2E4. \uACC1\uC5D0 \uC81C\uBE44\uAC00 \uC788\uB2E4.",
      purpose: "\uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uBCF4\uB0B4 \uC800 \uC9D1\uC744 \uB3D5\uACE0 \uC2F6\uB2E4.",
      constraint: "\uBC1C\uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4 \uC9C1\uC811 \uAC08 \uC218 \uC5C6\uB2E4.",
      unknown: "\uC81C\uBE44\uAC00 \uB0B4 \uBD80\uD0C1\uC5D0 \uC5B4\uB5BB\uAC8C \uB2F5\uD560\uC9C0\uB294 \uC544\uC9C1 \uB4E3\uC9C0 \uBABB\uD588\uB2E4."
    },
    "prince-swallow": {
      known: "\uC5B4\uC82F\uBC24 \uB8E8\uBE44\uB97C \uC804\uD588\uB2E4. \uC624\uB298 \uBC24 \uC655\uC790\uC758 \uB450 \uB208\uC740 \uC544\uC9C1 \uD478\uB974\uAC8C \uBE5B\uB09C\uB2E4.",
      purpose: "\uC655\uC790\uC5D0\uAC8C \uC778\uC0AC\uD558\uACE0 \uC774\uC9D1\uD2B8\uB85C \uB5A0\uB098\uACE0 \uC2F6\uB2E4.",
      constraint: "\uBC24\uBC14\uB78C\uC774 \uCC28\uAC11\uACE0, \uC655\uC790\uAC00 \uB0B4 \uC55E\uC5D0 \uC788\uB2E4.",
      unknown: "\uC624\uB298 \uBC24 \uC655\uC790\uAC00 \uBB34\uC2A8 \uB9D0\uC744 \uD560\uC9C0\uB294 \uC544\uC9C1 \uB4E3\uC9C0 \uBABB\uD588\uB2E4."
    },
    "shirt-changnam": {
      known: "\uBD88\uC774 \uB09C \uB4A4 \uC5B4\uBA38\uB2C8\uAED8 \uC154\uCE20\uB97C \uB4DC\uB838\uB2E4. \uC9C0\uAE08 \uC6C3\uC637 \uC548\uC5D0\uB294 \uC154\uCE20\uAC00 \uC5C6\uB2E4.",
      purpose: "\uCCB4\uC870 \uC2DC\uAC04\uC5D0 \uB0B4 \uC0AC\uC815\uC744 \uC5B4\uB5BB\uAC8C \uB9D0\uD560\uC9C0 \uC815\uD558\uACE0 \uC2F6\uB2E4.",
      constraint: "\uC120\uC0DD\uB2D8\uACFC \uCE5C\uAD6C\uB4E4\uC774 \uC788\uB294 \uC6B4\uB3D9\uC7A5\uC5D0\uC11C \uB9D0\uC744 \uD574\uC57C \uD55C\uB2E4.",
      unknown: "\uCE5C\uAD6C\uB4E4\uC774 \uB0B4 \uC0AC\uC815\uC744 \uC54C\uACE0 \uC5B4\uB5A4 \uBC18\uC751\uC744 \uBCF4\uC77C\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4."
    },
    "shirt-teacher": {
      known: "\uCCB4\uC870 \uC2DC\uAC04\uC5D0 \uB2E4\uB978 \uD559\uC0DD\uB4E4\uC740 \uC6C3\uC637\uC744 \uBC97\uC5C8\uB294\uB370 \uCC3D\uB0A8\uC774\uB294 \uADF8\uB300\uB85C \uC788\uB2E4.",
      purpose: "\uCC3D\uB0A8\uC774\uC5D0\uAC8C \uB9D0\uC744 \uAC74\uB124\uACE0 \uC218\uC5C5\uC744 \uC774\uC5B4\uAC00\uB824 \uD55C\uB2E4.",
      constraint: "\uB2E4\uB978 \uD559\uC0DD\uB4E4\uC774 \uAE30\uB2E4\uB9AC\uACE0, \uCC3D\uB0A8\uC774\uAC00 \uBC97\uC9C0 \uC54A\uB294 \uAE4C\uB2ED\uC740 \uB4E3\uC9C0 \uBABB\uD588\uB2E4.",
      unknown: "\uCC3D\uB0A8\uC774\uC758 \uC637 \uC18D\uC774\uB098 \uC9D1\uC548 \uC0AC\uC815\uC740 \uC544\uC9C1 \uC54C\uC9C0 \uBABB\uD55C\uB2E4."
    },
    "emperor-minister": {
      known: "\uC0C8 \uC637\uC744 \uC0B4\uD53C\uB7EC \uC654\uC9C0\uB9CC \uB0B4 \uB208\uC5D0\uB294 \uC637\uAC10\uC774 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB2E4.",
      purpose: "\uC784\uAE08\uAED8 \uC0C8 \uC637\uC5D0 \uB300\uD574 \uBB34\uC5C7\uC744 \uC544\uB8B8\uC9C0 \uC815\uD558\uB824 \uD55C\uB2E4.",
      constraint: "\uC637\uC744 \uBABB \uBCF4\uBA74 \uC5B4\uB9AC\uC11D\uAC70\uB098 \uC9C1\uCC45\uC5D0 \uB9DE\uC9C0 \uC54A\uB294\uB2E4\uB294 \uB9D0\uC744 \uB4E4\uC5C8\uB2E4.",
      unknown: "\uB2E4\uB978 \uC0AC\uB78C \uB208\uC5D0\uB294 \uBB34\uC5C7\uC774 \uBCF4\uC774\uB294\uC9C0 \uC9C1\uC811 \uC54C \uC218 \uC5C6\uB2E4."
    },
    "emperor-king": {
      known: "\uC2E0\uD558\uB4E4\uC740 \uC637\uC774 \uC544\uB984\uB2F5\uB2E4\uACE0 \uD55C\uB2E4. \uB0B4 \uB208\uC5D0\uB294 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB2E4.",
      purpose: "\uD070 \uD589\uC9C4\uC5D0\uC11C \uBB34\uC5C7\uC744 \uC785\uC744\uC9C0 \uC815\uD558\uB824 \uD55C\uB2E4.",
      constraint: "\uB0B4\uAC00 \uC784\uAE08 \uB178\uB987\uC744 \uD560 \uC790\uACA9\uC774 \uC5C6\uC5B4\uC11C \uC548 \uBCF4\uC774\uB294 \uAC83\uC77C\uAE4C \uB450\uB835\uB2E4.",
      unknown: "\uC2E0\uD558\uB4E4\uB3C4 \uB098\uCC98\uB7FC \uC637\uC744 \uBCF4\uC9C0 \uBABB\uD558\uB294\uC9C0\uB294 \uC544\uC9C1 \uBAA8\uB978\uB2E4."
    }
  };
  function roleFrameFor(roleId) {
    return frames[roleId] ? { ...frames[roleId] } : null;
  }

  // dist/work-reading-route.js
  var workReadingRoutes = {
    "palace-draft-v4": {
      title: "\uD1A0\uB07C\uC804",
      book: "\uD1A0\uB07C\uC804 \uB610\uB294 \uBCC4\uC8FC\uBD80\uC804",
      sourceLabel: "\uD1A0\uC0DD\uC804 \uD544\uC0AC\uBCF8 \uC0AC\uC9C4",
      url: "https://commons.wikimedia.org/w/index.php?title=File:CNTS-00047982738_\u514E\u751F\u50B3.pdf&oldid=1081086617",
      sourceNote: "\uC61B\uAE00\uC744 \uC190\uC73C\uB85C \uBCA0\uAEF4 \uC4F4 \uCC45\uC774\uC5D0\uC694. \uC77D\uAE30 \uC5B4\uB824\uC6B4 \uACF3\uC740 \uC120\uC0DD\uB2D8\uACFC \uD568\uAED8 \uC0B4\uD3B4\uBCF4\uC138\uC694.",
      bookNote: "\uD1A0\uB07C\uC804\uC740 \uCC45\uB9C8\uB2E4 \uB05D \uC774\uC57C\uAE30\uAC00 \uB2EC\uB77C\uC694. \uC77D\uC740 \uCC45\uC758 \uC81C\uBAA9\uACFC \uB9C8\uC9C0\uB9C9 \uC7A5\uBA74\uC744 \uD655\uC778\uD574 \uBCF4\uC138\uC694.",
      next: "\uC790\uB77C\uAC00 \uD1A0\uB07C\uB97C \uCC3E\uC544\uC624\uB294 \uC55E\uBD80\uBD84\uACFC \uD1A0\uB07C\uAC00 \uC721\uC9C0\uB85C \uB3CC\uC544\uC628 \uB4A4\uC5D0 \uC624\uAC04 \uB9D0\uC744 \uC77D\uC5B4 \uBCF4\uC138\uC694.",
      lessons: [
        "\uC6A9\uC655\uC774 \uC65C \uAC04\uC744 \uAD6C\uD558\uB294\uC9C0\uBD80\uD130 \uD1A0\uB07C\uAC00 \uC721\uC9C0\uB85C \uB3CC\uC544\uC624\uAE30\uAE4C\uC9C0 \uC904\uAC70\uB9AC\uB97C \uC77D\uC2B5\uB2C8\uB2E4. \uC6D0\uC791 \uB300\uBAA9\uC5D0\uC11C \uD1A0\uB07C\uAC00 \uC7A5\uB2F4\uD55C \uB9D0\uACFC \uC6A9\uC655\uC774 \uB418\uBB3B\uB294 \uB9D0\uC744 \uCC3E\uC2B5\uB2C8\uB2E4.",
        "\uD1A0\uB07C\uB97C \uB9E1\uC544 \uD55C \uBC88 \uB05D\uAE4C\uC9C0 \uC9C4\uD589\uD569\uB2C8\uB2E4. \uC6A9\uAD81\uC758 \uAC19\uC740 \uAC08\uB9BC\uAE38\uC5D0\uC11C \uD1A0\uB07C\uC758 \uB9D0\uC744 \uD558\uB098 \uBC14\uAFB8\uC5B4 \uBD05\uB2C8\uB2E4. \uC790\uB77C\uAC00 \uC55E\uC11C \uB4E4\uC740 \uB9D0\uC744 \uAE30\uC5B5\uD558\uB294\uC9C0, \uC6A9\uC655\uC774 \uC5B4\uB5BB\uAC8C \uB2F5\uD558\uB294\uC9C0 \uB450 \uBC88\uC758 \uCCB4\uD5D8\uC744 \uACAC\uC8FC\uC5B4 \uBD05\uB2C8\uB2E4.",
        "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uC6A9\uAD81\uC758 \uD1A0\uB07C\uB97C \uB9E1\uC2B5\uB2C8\uB2E4. \uD1A0\uB07C\uB294 \uC0B4\uC544 \uB3CC\uC544\uAC00\uC57C \uD558\uACE0 \uC0C1\uB300\uB294 \uC99D\uAC70\uB97C \uC694\uAD6C\uD569\uB2C8\uB2E4. \uC774 \uC0C1\uD669\uC5D0\uC11C \uC65C \uADF8 \uB9D0\uC744 \uACE8\uB790\uB294\uC9C0 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4.",
        "\uD1A0\uB07C\uC758 \u201C\uBD84\uBA85\uD569\uB2C8\uB2E4\u201D\uC640 \uC6A9\uC655\uC774 \uC99D\uAC70\uB97C \uB418\uBB3B\uB294 \uB9D0\uC744 \uB2E4\uC2DC \uC77D\uC2B5\uB2C8\uB2E4. \uC721\uC9C0\uC5D0\uC11C \uC790\uB77C\uAC00 \uD1A0\uB07C\uC758 \uC6C3\uC74C\uC744 \uC5B4\uB5BB\uAC8C \uBC1B\uC544\uB4E4\uC600\uB294\uC9C0\uB3C4 \uC0B4\uD3B4\uBCF4\uACE0, \uD574\uB2F9 \uB300\uBAA9\uC744 \uC9DA\uC5B4 \uC790\uAE30 \uD574\uC11D\uC744 \uC124\uBA85\uD569\uB2C8\uB2E4."
      ],
      load: "\uD1A0\uB07C\uB85C \uD55C \uBC88 \uB05D\uAE4C\uC9C0 \uC9C4\uD589\uD55C \uB4A4 \uAC08\uB9BC\uAE38 \uD55C \uACF3\uC5D0\uC11C \uB450 \uC120\uD0DD\uC744 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC790\uB77C\uC640 \uC6A9\uC655 \uCCB4\uD5D8\uC740 \uC120\uD0DD \uD65C\uB3D9\uC73C\uB85C \uB461\uB2C8\uB2E4.",
      adjust: "\uC77D\uC744 \uC2DC\uAC04\uC774 \uB354 \uD544\uC694\uD558\uBA74 \uB2E4\uB978 \uC778\uBB3C\uB85C \uB2E4\uC2DC \uD574 \uBCF4\uB294 \uC2DC\uAC04\uC744 \uC6A9\uAD81\uACFC \uC721\uC9C0 \uB300\uBAA9\uC744 \uD568\uAED8 \uC77D\uB294 \uB370 \uC501\uB2C8\uB2E4. \uD310\uBCF8\uB9C8\uB2E4 \uACB0\uB9D0\uC774 \uC5B4\uB5BB\uAC8C \uB2E4\uB978\uC9C0\uB294 \uCC45\uC73C\uB85C \uC774\uC5B4 \uC77D\uC744 \uB54C \uBE44\uAD50\uD569\uB2C8\uB2E4."
    },
    "honggildong-v3": {
      title: "\uD64D\uAE38\uB3D9\uC804",
      book: "\uD64D\uAE38\uB3D9\uC804",
      sourceLabel: "\uD64D\uAE38\uB3D9\uC804 30\uC7A5 \uACBD\uD310\uBCF8\uC744 \uC61B \uD45C\uAE30 \uADF8\uB300\uB85C \uC62E\uAE34 \uAE00",
      url: "https://ko.wikisource.org/w/index.php?title=\uD64D\uAE38\uB3D9\uC804_(30\uC7A5_\uACBD\uD310\uBCF8)&oldid=460078",
      sourceNote: "\uC61B\uAE00\uC744 \uB2F9\uC2DC \uD45C\uAE30 \uADF8\uB300\uB85C \uC62E\uAE34 \uC790\uB8CC\uC608\uC694. \uC571\uC5D0\uC11C\uB294 \uAC19\uC740 \uB300\uBAA9\uC744 \uC26C\uC6B4 \uB9D0\uB85C \uC62E\uACBC\uC5B4\uC694.",
      bookNote: "\uCC45\uB9C8\uB2E4 \uC904\uC778 \uC7A5\uBA74\uACFC \uACB0\uB9D0\uC774 \uB2EC\uB77C\uC694. \uC77D\uC740 \uCC45\uC774 \uC5B4\uB290 \uD310\uBCF8\uC778\uC9C0, \uB204\uAC00 \uC5EE\uC5C8\uB294\uC9C0 \uD655\uC778\uD574 \uBCF4\uC138\uC694.",
      next: "\uB2EC\uBC24\uC5D0 \uC544\uBC84\uC9C0\uC640 \uC774\uC57C\uAE30\uD55C \uB4A4 \uAE38\uB3D9\uC774 \uC65C \uC9D1\uC744 \uB5A0\uB098\uB824 \uD588\uB294\uC9C0 \uC77D\uC5B4 \uBCF4\uC138\uC694. \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD88\uB7EC\uB3C4 \uB41C\uB2E4\uB294 \uD5C8\uB77D\uC744 \uBC1B\uC740 \uB4A4 \uB5A0\uB098\uB294 \uC7A5\uBA74\uB3C4 \uC774\uC5B4 \uC77D\uC5B4 \uBCF4\uC138\uC694.",
      lessons: [
        "\uC804\uCCB4 \uC904\uAC70\uB9AC\uC5D0\uC11C \uB2EC\uBC24\uC5D0 \uC544\uBC84\uC9C0\uC640 \uB098\uB208 \uB300\uD654\uC640 \uC9D1\uC744 \uB5A0\uB098\uB294 \uB54C\uB97C \uCC3E\uC2B5\uB2C8\uB2E4. \uAE38\uB3D9\uC774 \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD80\uB974\uC9C0 \uBABB\uD558\uB294 \uB300\uBAA9\uC744 \uC77D\uACE0 \uCC98\uC74C \uC0DD\uAC01\uC744 \uC801\uC2B5\uB2C8\uB2E4.",
        "\uAE38\uB3D9\uC774 \uB418\uC5B4 \uC544\uBC84\uC9C0\uC5D0\uAC8C \uD560 \uB9D0\uC744 \uACE0\uB985\uB2C8\uB2E4. \uAC19\uC740 \uC790\uB9AC\uC5D0\uC11C \uB2E4\uB978 \uB9D0\uC744 \uACE8\uB790\uC744 \uB54C\uC640 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC774\uC5B4\uC9C0\uB294 \uC9D1\uC548\uC758 \uC704\uD611\uACFC \uAE38\uB3D9\uC774 \uB5A0\uB098\uBA70 \uC778\uC0AC\uD558\uB294 \uC7A5\uBA74\uC740 \uC694\uC57D\uACFC \uC6D0\uC791\uC5D0\uC11C \uC62E\uAE34 \uB300\uBAA9\uC744 \uAD6C\uBCC4\uD558\uBA70 \uC77D\uC2B5\uB2C8\uB2E4.",
        "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uB2EC\uBC24\uC758 \uAE38\uB3D9\uC744 \uB9E1\uC2B5\uB2C8\uB2E4. \uC774\uB54C \uAE38\uB3D9\uC774 \uC544\uB294 \uC77C\uC744 \uBC14\uD0D5\uC73C\uB85C, \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD80\uB974\uACE0 \uC2F6\uC740 \uAE4C\uB2ED\uC744 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4. \uD638\uCE6D\uC744 \uD5C8\uB77D\uBC1B\uB294 \uC77C\uC740 \uC774 \uB300\uD654 \uB4A4\uC5D0 \uC77C\uC5B4\uB0A9\uB2C8\uB2E4.",
        "\uAE38\uB3D9\uC774 \uB418\uD480\uC774\uD55C \uB9D0\uACFC \uC544\uBC84\uC9C0\uAC00 \uC18D\uC73C\uB85C \uD55C \uC0DD\uAC01, \uAE38\uB3D9\uC744 \uAFB8\uC9D6\uC740 \uB9D0\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uC2DC\uAC04\uC774 \uB0A8\uC73C\uBA74 \uC791\uBCC4 \uC778\uC0AC\uC5D0 \uB098\uC624\uB294 \u201C\uC18C\uC778\u201D\uACFC \u201C\uC18C\uC790\u201D\uB97C \uBE44\uAD50\uD574 \uD574\uC11D\uC5D0 \uB367\uBD99\uC785\uB2C8\uB2E4."
      ],
      load: "\uC120\uD0DD \uD65C\uB3D9\uC740 \uAC00\uC871 \uC548\uC5D0\uC11C \uBD80\uB974\uB294 \uD638\uCE6D\uACFC \uC9D1\uC744 \uB5A0\uB098\uB294 \uC77C\uC5D0 \uC9D1\uC911\uD569\uB2C8\uB2E4. \uD65C\uBE48\uB2F9\uACFC \uC728\uB3C4\uAD6D \uC774\uC57C\uAE30\uB294 \uCC45\uC73C\uB85C \uC774\uC5B4 \uC77D\uC2B5\uB2C8\uB2E4.",
      adjust: "\uC774\uC5B4\uC9C0\uB294 \uC7A5\uBA74\uC744 \uCDA9\uBD84\uD788 \uC77D\uC5B4\uC57C \uD55C\uB2E4\uBA74 \uC544\uBC84\uC9C0\uB85C \uB2E4\uC2DC \uCCB4\uD5D8\uD558\uB294 \uC2DC\uAC04\uC744 \uC904\uC785\uB2C8\uB2E4. \uD65C\uBE48\uB2F9\uACFC \uC728\uB3C4\uAD6D\uC744 \uCC45\uC5D0\uC11C \uC77D\uC744 \uB54C\uB294 \uAC01 \uC7A5\uBA74\uC5D0\uC11C \uAE38\uB3D9\uC774 \uC5B4\uB5A4 \uCC98\uC9C0\uC5D0\uC11C \uD310\uB2E8\uD588\uB294\uC9C0 \uB2EC\uBC24\uACFC \uACAC\uC8FC\uC5B4 \uBD05\uB2C8\uB2E4."
    },
    "happy-prince-v1": {
      title: "\uD589\uBCF5\uD55C \uC655\uC790",
      book: "\uC624\uC2A4\uCE74 \uC640\uC77C\uB4DC\uC758 \uD589\uBCF5\uD55C \uC655\uC790",
      sourceLabel: "The Happy Prince \uC601\uC5B4 \uC6D0\uBB38",
      url: "https://www.gutenberg.org/cache/epub/902/pg902-images.html",
      sourceNote: "\uC601\uC5B4\uB85C \uB41C \uB3D9\uD654\uC9D1\uC774\uC5D0\uC694. \uBAA9\uCC28\uC5D0\uC11C The Happy Prince\uB97C \uACE0\uB974\uBA74 \uC601\uC5B4 \uC6D0\uBB38\uC774 \uB098\uC640\uC694.",
      bookNote: "\uC6B0\uB9AC\uB9D0\uB85C \uB05D\uAE4C\uC9C0 \uC77D\uACE0 \uC2F6\uB2E4\uBA74 \uB3C4\uC11C\uAD00\uC5D0\uC11C \uBC88\uC5ED\uBCF8\uC744 \uCC3E\uC544\uBCF4\uC138\uC694. \uAC19\uC740 \uC7A5\uBA74\uB3C4 \uC62E\uAE34\uC774\uB9C8\uB2E4 \uD45C\uD604\uC774 \uB2EC\uB77C\uC694.",
      next: "\uC81C\uBE44\uAC00 \uCC98\uC74C\uC5D0 \uC65C \uADF8\uACF3\uC5D0 \uBA38\uBB3C\uB800\uB294\uC9C0 \uC77D\uC5B4 \uBCF4\uC138\uC694. \uC774\uC57C\uAE30 \uB05D\uC5D0\uC11C \uC0AC\uB78C\uB4E4\uC774 \uB3D9\uC0C1\uC744 \uB450\uACE0 \uD55C \uB9D0\uB3C4 \uC0B4\uD3B4\uBCF4\uC138\uC694.",
      lessons: [
        "\uC804\uCCB4 \uC904\uAC70\uB9AC\uC640 \uC655\uC790\uAC00 \uB208\uBB3C\uC744 \uD758\uB9AC\uB294 \uB300\uBAA9\uC744 \uC77D\uACE0 \uCCAB \uBD80\uD0C1\uC774 \uB098\uC628 \uAE4C\uB2ED\uC744 \uC0B4\uD3B4\uBD05\uB2C8\uB2E4. \u201C\uCCAB\uB0A0 \uBC24\uC758 \uC655\uC790\uB294 \uBB34\uC5C7\uC744 \uC54C\uACE0 \uC788\uC5C8\uC744\uAE4C?\u201D\uB77C\uACE0 \uBB3C\uC5B4\uBCF4\uC138\uC694. \uACB0\uB9D0\uC744 \uBBF8\uB9AC \uC77D\uC740 \uD559\uC0DD\uC774 \uC544\uB294 \uC77C\uACFC \uB098\uB204\uC5B4 \uBD05\uB2C8\uB2E4.",
        "\uCCAB \uD654\uBA74\uC5D0\uC11C \u2018\uD63C\uC790 \uD558\uAE30\u2019\uB97C \uB20C\uB7EC \uCC45\uC7A5\uC744 \uC5FD\uB2C8\uB2E4. \uD589\uBCF5\uD55C \uC655\uC790\uB97C \uD3BC\uCE58\uACE0 \uC655\uC790\uB098 \uC81C\uBE44\uB97C \uACE8\uB77C \uD55C \uBC88 \uC9C4\uD589\uD569\uB2C8\uB2E4. \uC120\uD0DD \uB4A4\uC5D0 \uC0C1\uB300\uAC00 \uC5B4\uB5BB\uAC8C \uB2F5\uD588\uB294\uC9C0 \uC0B4\uD3B4\uBCF4\uC138\uC694. \uBA3C\uC800 \uB05D\uB09C \uD559\uC0DD\uC740 \uC6D0\uC791\uC5D0\uC11C \uB2E4\uC74C \uB300\uBAA9\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uBCC4\uB3C4 \u2018\uC138 \uBC24\u2019 \uC77D\uAE30\uC5D0\uC11C\uB294 \uC655\uC790\uC758 \uBD80\uD0C1\uC774 \uBC24\uB9C8\uB2E4 \uC5B4\uB5BB\uAC8C \uB2EC\uB77C\uC9C0\uB294\uC9C0 \uC0B4\uD3B4\uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC6D0\uC791 13\uCABD\uC744 \uD55C\uAEBC\uBC88\uC5D0 \uB2E4\uC2DC \uC77D\uB294 \uACFC\uC81C\uB85C \uB298\uB9AC\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
        "\uAD50\uC0AC \uACF5\uAC04\uC758 \u2018\uC218\uC5C5 \uAD00\uB9AC\u2019\uC5D0\uC11C \uB450 \uBC29\uC2DD \uC911 \uD558\uB098\uB97C \uACE0\uB985\uB2C8\uB2E4. \u2018\uAC19\uC740 \uC778\uBB3C \uB9E1\uAE30\u2019\uB85C \uC5F4 \uB54C\uB294 \u2018\uC218\uC5C5 \uC804\u2019\uC5D0\uC11C \uD589\uBCF5\uD55C \uC655\uC790\uB97C \uACE0\uB978 \uB4A4, \uCCAB \uBD80\uD0C1\uC744 \uD558\uB294 \uC655\uC790\uB098 \uD55C\uBC24 \uB354 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uB294 \uB9D0\uC744 \uB4E3\uB294 \uC81C\uBE44\uB97C \uBAA8\uB460\uC758 \uACF5\uD1B5 \uC778\uBB3C\uB85C \uC815\uD569\uB2C8\uB2E4. \uCCAB \uC120\uD0DD\uC758 \uAE4C\uB2ED\uC744 \uB098\uB208 \uB4A4 \uAC01\uC790 \uB2E4\uC2DC \uACE0\uB974\uACE0 \uACB0\uACFC\uB97C \uBE44\uAD50\uD569\uB2C8\uB2E4. \u2018\uC11C\uB85C \uB2E4\uB978 \uC778\uBB3C \uB9E1\uAE30\u2019\uB85C \uC5F4 \uB54C\uB294 \u2018\uC218\uC5C5 \uC804\u2019\uC5D0\uC11C \uD589\uBCF5\uD55C \uC655\uC790\uB97C \uACE0\uB985\uB2C8\uB2E4. \uB124 \uBA85\uC740 \uB450 \uC30D\uC73C\uB85C \uB098\uB258\uACE0 \uAC01 \uC30D\uC5D0\uC11C \uD55C \uBA85\uC740 \uC655\uC790, \uD55C \uBA85\uC740 \uC81C\uBE44\uB97C \uB9E1\uC2B5\uB2C8\uB2E4. \uC9DD\uACFC \uBD80\uD0C1\uC744 \uC8FC\uACE0\uBC1B\uC740 \uB2E4\uC74C \uB3CC\uC544\uC628 \uBC18\uC751\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uBA3C\uC800 \uB05D\uB09C \uD559\uC0DD\uC740 \uC790\uAE30 \uC774\uC57C\uAE30\uC640 \uC774\uC5B4\uC9C0\uB294 \uC6D0\uC791\uC744 \uC77D\uACE0 \uAC10\uC0C1\uC744 \uC4F8 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uCE5C\uAD6C\uB4E4\uC774 \uC544\uC9C1 \uC77D\uB294 \uC911\uC774\uC5B4\uB3C4 \uC790\uAE30 \uAC10\uC0C1\uC744 \uC81C\uCD9C\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uB124 \uBA85\uC774 \uC6D0\uC791\uC744 \uC77D\uC73C\uBA74 \uBAA8\uB460\uC5D0\uC11C \uC2E4\uC81C\uB85C \uACAA\uC740 \uC7A5\uBA74\uC5D0 \uB9DE\uB294 \uC9C8\uBB38\uC774 \uD558\uB098 \uC5F4\uB9BD\uB2C8\uB2E4. \uADF8 \uC9C8\uBB38\uC744 \uB450\uACE0 \uD568\uAED8 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4.",
        "\uB450 \uC218\uC5C5 \uBC29\uC2DD \uBAA8\uB450 \uCCB4\uD5D8\uC5D0\uC11C \uB4E4\uC740 \uB9D0\uC774\uB098 \uBCF8 \uD589\uB3D9 \uD558\uB098\uB97C \uC6D0\uC791\uC5D0\uC11C \uC9DA\uC740 \uD45C\uD604\uACFC \uBE44\uAD50\uD569\uB2C8\uB2E4. \uCCAB\uB0A0\uC5D0 \uB05D\uB0AC\uB2E4\uBA74 \uCC98\uC74C \uBD80\uD0C1\uACFC \uC81C\uBE44\uC758 \uB300\uB2F5\uC744 \uB2E4\uC2DC \uC77D\uC2B5\uB2C8\uB2E4. \uB9C8\uC9C0\uB9C9 \uC0AC\uD30C\uC774\uC5B4\uB098 \uAE08\uBC15\uC744 \uB098\uB204\uB294 \uB370\uAE4C\uC9C0 \uAC14\uB2E4\uBA74 \uADF8 \uBC24\uC758 \uB300\uBAA9\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \u201C\uC774 \uB9D0\uC744 \uB2E4\uC2DC \uC77D\uACE0 \uB098\uB2C8 \uADF8 \uC778\uBB3C\uC744 \uC5B4\uB5BB\uAC8C \uBCF4\uAC8C \uB410\uB2C8?\u201D\uB77C\uACE0 \uBB3C\uC5B4\uBCF4\uACE0, \uD559\uC0DD\uC774 \uC9DA\uC740 \uB300\uBAA9\uACFC \uAC10\uC0C1\uC744 \uC81C\uCD9C\uD560 \uC2DC\uAC04\uC744 \uC90D\uB2C8\uB2E4."
      ],
      lessonBudgets: {
        2: [["\uC218\uC5C5 \uCC38\uAC00", 5], ["\uC778\uBB3C \uC120\uD0DD\uACFC \uB300\uD654 \uC77D\uAE30", 20], ["\uACB0\uACFC\uC640 \uC6D0\uC791 \uC77D\uAE30", 10], ["\uD1A0\uC758\uC640 \uC815\uB9AC", 5]]
      },
      load: "3\uCC28\uC2DC\uC5D0\uB294 \uBAA8\uB460 \uC218\uC5C5 \uD55C \uBC29\uC2DD\uB9CC \uC9C4\uD589\uD569\uB2C8\uB2E4. \uC2DC\uAC04 \uBC30\uBD84\uC740 40\uBD84 \uC218\uC5C5\uC744 \uC704\uD55C \uC81C\uC548\uC785\uB2C8\uB2E4. \uAC19\uC740 \uC778\uBB3C \uC218\uC5C5\uC5D0\uC11C\uB294 20\uBD84 \uC911 7\uBD84\uC744 \uCCAB \uC120\uD0DD, 7\uBD84\uC744 \uD1A0\uC758, 6\uBD84\uC744 \uC7AC\uC120\uD0DD\uC5D0 \uC501\uB2C8\uB2E4. \uC2E4\uC81C \uC811\uC18D\uACFC \uC77D\uAE30\uC5D0 \uAC78\uB9B0 \uC2DC\uAC04\uC740 \uC218\uC5C5\uC5D0\uC11C \uB530\uB85C \uAE30\uB85D\uD569\uB2C8\uB2E4.",
      adjust: "\uD55C \uCC28\uC2DC\uC5D0 \uC0AC\uAC74\uC744 \uB2E4 \uC77D\uAE30 \uC5B4\uB835\uB2E4\uBA74 \uC77D\uB294 \uC911\uC778 \uC7A5\uBA74\uC744 \uC774\uC5B4\uC11C \uD560 \uC218 \uC788\uAC8C \uB450\uACE0, \uB2E4\uC74C \uCC28\uC2DC\uC5D0 \uC6D0\uC791 \uBE44\uAD50\uC640 \uAC10\uC0C1 \uC2DC\uAC04\uC744 \uD655\uBCF4\uD569\uB2C8\uB2E4. \uD63C\uC790 \uD558\uAE30\uC5D0\uC11C \u2018\uC6D0\uC791 \uCC3E\uC544\uBCF4\uAE30\u2019\uB97C \uC5F4\uACE0 \u2018\uC904\uAC70\uB9AC\uC640 \uB2E4\uB978 \uC778\uBB3C\uC758 \uB300\uBAA9\u2019\uC744 \uD3BC\uCE69\uB2C8\uB2E4. \uC5EC\uAE30\uC11C \uC7AC\uBD09\uC0AC\uB098 \uC2DC\uC7A5\uC774 \uB098\uC624\uB294 \uB300\uBAA9\uC744 \uACE8\uB77C \uC77D\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC6D0\uC791\uC5D0\uC11C \uC5B4\uBA38\uB2C8\uAC00 \uC5B4\uB5A4 \uC0C1\uD0DC\uC600\uB294\uC9C0, \uC2DC\uC7A5\uC774 \uB3D9\uC0C1\uC744 \uBCF4\uACE0 \uBB34\uC2A8 \uB9D0\uC744 \uD588\uB294\uC9C0 \uC0B4\uD3B4\uBD05\uB2C8\uB2E4. \uAE08\uBC15\uC744 \uB098\uB204\uB294 \uC77C\uACFC \uACA8\uC6B8\uC5D0 \uC77C\uC5B4\uB09C \uC77C\uB3C4 \uC774\uC5B4 \uC77D\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    },
    "everlasting-shirt-v1": {
      title: "\uB9CC\uB144 \uC0E4\uC4F0",
      book: "\uBC29\uC815\uD658\uC758 \uB9CC\uB144 \uC0E4\uC4F0 \uB610\uB294 \uB9CC\uB144 \uC154\uCE20",
      sourceLabel: "\uB9CC\uB144 \uC154\uCE20\uB97C \uC62E\uACA8 \uC801\uC740 \uD55C\uAD6D\uC5B4 \uC804\uBB38",
      url: "https://ko.wikisource.org/w/index.php?title=\uB9CC\uB144_\uC154\uCE20&oldid=263594",
      sourceNote: "\uC61B\uB9D0\uACFC \uD45C\uAE30\uAC00 \uB0A8\uC544 \uC788\uB294 \uD55C\uAD6D\uC5B4 \uAE00 \uC804\uCCB4\uB97C \uBCFC \uC218 \uC788\uC5B4\uC694. \uCC98\uC74C \uBC1C\uD45C\uD55C \uC778\uC1C4\uBCF8\uACFC\uB294 \uC544\uC9C1 \uB300\uC870\uB97C \uB9C8\uCE58\uC9C0 \uBABB\uD588\uC5B4\uC694.",
      bookNote: "\uB3C4\uC11C\uAD00\uC5D0\uC11C \u201C\uB9CC\uB144 \uC154\uCE20\u201D\uB77C\uB294 \uC81C\uBAA9\uC73C\uB85C\uB3C4 \uCC3E\uC544\uBCF4\uC138\uC694. \uC5B4\uB824\uC6B4 \uB0B1\uB9D0\uC774 \uB098\uC624\uBA74 \uC120\uC0DD\uB2D8\uACFC \uD568\uAED8 \uC77D\uC5B4 \uBCF4\uC138\uC694.",
      next: "\uD3C9\uC18C \uCC3D\uB0A8\uC774\uAC00 \uC5B4\uB5A4 \uC544\uC774\uC600\uB294\uC9C0 \uC77D\uC5B4 \uBCF4\uC138\uC694. \uB2E4\uC74C \uB0A0 \uCC3D\uB0A8\uC774\uAC00 \uBD88\uC774 \uB0AC\uB358 \uC77C\uACFC \uC5B4\uBA38\uB2C8 \uC774\uC57C\uAE30\uB97C \uB4E4\uB824\uC8FC\uB294 \uC7A5\uBA74\uAE4C\uC9C0 \uC774\uC5B4 \uC77D\uC5B4 \uBCF4\uC138\uC694.",
      lessons: [
        "\uC804\uCCB4 \uC904\uAC70\uB9AC\uC5D0\uC11C \uCCB4\uC870\uB97C \uD55C \uB0A0\uACFC \uCC3D\uB0A8\uC774\uAC00 \uC9C0\uB09C \uC77C\uC744 \uB4E4\uB824\uC900 \uB2E4\uC74C \uB0A0\uC744 \uAD6C\uBCC4\uD569\uB2C8\uB2E4. \uD3C9\uC18C\uC640 \uB2EC\uB9AC \uCC3D\uB0A8\uC774\uAC00 \uBA38\uBB47\uAC70\uB9AC\uB294 \uB300\uBAA9\uC744 \uCC3E\uC544 \uC77D\uC2B5\uB2C8\uB2E4.",
        "\uCC3D\uB0A8\uC774\uB97C \uB9E1\uC544 \uD55C \uACBD\uB85C\uB97C \uCCB4\uD5D8\uD569\uB2C8\uB2E4. \uC0AC\uC815\uC744 \uC804\uD558\uB294 \uB9D0\uC744 \uBC14\uAFB8\uBA74 \uC5B4\uB5A4 \uBC18\uC751\uC774 \uB3CC\uC544\uC624\uB294\uC9C0 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uB2E4\uB978 \uC778\uBB3C\uC774 \uC54C\uAC8C \uB41C \uC0AC\uC2E4\uACFC \uB0B4\uAC00 \uC9D0\uC791\uD55C \uADF8 \uC778\uBB3C\uC758 \uB9C8\uC74C\uC744 \uB098\uB204\uC5B4 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4.",
        "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uC6B4\uB3D9\uC7A5\uC758 \uCC3D\uB0A8\uC774\uB97C \uB9E1\uC544 \uC5B4\uB5A4 \uB9D0\uB85C \uC0AC\uC815\uC744 \uC804\uD560\uC9C0 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4. \uD559\uC0DD\uC740 \uC791\uD488 \uC18D \uCC3D\uB0A8\uC774\uC758 \uC0AC\uC815\uC744 \uB450\uACE0 \uB9D0\uD569\uB2C8\uB2E4. \uC790\uAE30 \uAC00\uC815 \uC774\uC57C\uAE30\uB294 \uC694\uAD6C\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
        "\uC6C3\uC74C \uB4A4\uC758 \uCE68\uBB35\uACFC \uC120\uC0DD\uB2D8\uC758 \uB9D0\uD22C\uAC00 \uB2EC\uB77C\uC9C4 \uB300\uBAA9\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uCC3D\uB0A8\uC774\uAC00 \uD55C \uBC8C\uC744 \uB450 \uBC8C\uC774\uB77C\uACE0 \uB9D0\uD55C \uC77C\uC744 \uB3CC\uC544\uBCF4\uB294 \uB300\uBAA9\uB3C4 \uC77D\uACE0 \uCC98\uC74C \uC0DD\uAC01\uACFC \uACAC\uC90D\uB2C8\uB2E4."
      ],
      load: "\uCCAB\uB0A0 \uC6B4\uB3D9\uC7A5\uC5D0\uC11C \uC788\uC5C8\uB358 \uC77C\uC744 \uB2E4\uC74C \uB0A0 \uCC3D\uB0A8\uC774\uC758 \uC774\uC57C\uAE30\uC640 \uC5F0\uACB0\uD574 \uC77D\uC2B5\uB2C8\uB2E4. \uCC3D\uB0A8\uC774\uC640 \uC120\uC0DD\uB2D8 \uC911 \uD55C \uC5ED\uD560\uB9CC \uCCB4\uD5D8\uD574\uB3C4 \uB429\uB2C8\uB2E4.",
      adjust: "\uAD50\uC0AC\uAC00 \uBA3C\uC800 \uC18C\uB9AC \uB0B4\uC5B4 \uC77D\uACE0 \uD559\uC0DD\uC774 \uB2E4\uC2DC \uC77D\uAC8C \uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uBA3C\uC800 \uC77D\uC740 \uD559\uC0DD\uC5D0\uAC8C\uB294 \uC55E\uBD80\uBD84\uC5D0\uC11C \uCC3D\uB0A8\uC774\uC758 \uC775\uC0B4\uC2A4\uB7EC\uC6B4 \uB9D0\uC774\uB098 \uD589\uB3D9\uC744 \uCC3E\uC544 \uCCB4\uC870 \uB0A0\uACFC \uACAC\uC8FC\uC5B4 \uBCF4\uAC8C \uD569\uB2C8\uB2E4. \uAC01\uC790 \uC790\uAE30 \uC18D\uB3C4\uB85C \uC77D\uC744 \uC2DC\uAC04\uC744 \uC90D\uB2C8\uB2E4."
    },
    "emperor-clothes-v1": {
      title: "\uBC8C\uAC70\uBC97\uC740 \uC784\uAE08\uB2D8",
      book: "\uC548\uB370\uB974\uC13C\uC758 \uBC8C\uAC70\uBC97\uC740 \uC784\uAE08\uB2D8 \uB610\uB294 \uD669\uC81C\uC758 \uC0C8 \uC637",
      sourceLabel: "Keiserens nye Kl\xE6der \uB374\uB9C8\uD06C\uC5B4 \uC6D0\uBB38",
      url: "https://da.wikisource.org/w/index.php?title=Keiserens_nye_Kl\xE6der&oldid=68277",
      sourceNote: "\uB374\uB9C8\uD06C\uC5B4\uB85C \uC4F4 \uC6D0\uBB38\uC774\uC5D0\uC694.",
      bookNote: "\uC6B0\uB9AC\uB9D0\uB85C \uB05D\uAE4C\uC9C0 \uC77D\uACE0 \uC2F6\uB2E4\uBA74 \uB3C4\uC11C\uAD00\uC5D0\uC11C \uBC88\uC5ED\uBCF8\uC744 \uCC3E\uC544\uBCF4\uC138\uC694. \uC62E\uAE34\uC774\uC5D0 \uB530\uB77C \uC81C\uBAA9\uACFC \uBB38\uC7A5\uC774 \uB2EC\uB77C\uC694.",
      next: "\uBE48 \uBCA0\uD2C0 \uC55E\uC5D0\uC11C \uC2E0\uD558\uC640 \uC784\uAE08\uC774 \uD55C \uB9D0, \uAC70\uB9AC\uC5D0\uC11C \uC544\uC774\uAC00 \uD55C \uB9D0\uC744 \uC774\uC5B4 \uC77D\uC5B4 \uBCF4\uC138\uC694.",
      lessons: [
        "\uC804\uCCB4 \uC904\uAC70\uB9AC\uC640 \uBE48 \uBCA0\uD2C0 \uC7A5\uBA74\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \u201C\uBCF4\uC9C0 \uBABB\uD558\uBA74 \uC5B4\uB9AC\uC11D\uB2E4\u201D\uB294 \uC9C1\uACF5\uC758 \uC8FC\uC7A5\uC785\uB2C8\uB2E4. \uBCA0\uD2C0 \uC55E\uC5D0\uC11C \uC2E4\uC81C\uB85C \uBB34\uC5C7\uC744 \uBCFC \uC218 \uC788\uC5C8\uB294\uC9C0 \uADF8 \uB9D0\uACFC \uAD6C\uBCC4\uD569\uB2C8\uB2E4.",
        "\uC2E0\uD558\uB97C \uB9E1\uC544 \uC9C1\uC811 \uBCF8 \uAC83\uC744 \uB5A0\uC62C\uB9AC\uACE0 \uC784\uAE08\uC5D0\uAC8C \uC804\uD560 \uB9D0\uC744 \uACE8\uB77C \uBC18\uC751\uC744 \uC77D\uC2B5\uB2C8\uB2E4. \uAC19\uC740 \uC790\uB9AC\uC5D0\uC11C \uB2E4\uB978 \uB9D0\uC744 \uD588\uC744 \uB54C\uC640 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC2E0\uD558\uAC00 \uADF8\uB54C \uC54C \uC218 \uC788\uB294 \uC77C\uC744 \uBA3C\uC800 \uC9DA\uC2B5\uB2C8\uB2E4. \uB2E4\uB978 \uC778\uBB3C\uC758 \uC18D\uC0DD\uAC01\uC740 \uC6D0\uC791\uC744 \uC77D\uC744 \uB54C \uD655\uC778\uD569\uB2C8\uB2E4.",
        "\uBAA8\uB460\uC5D0\uC11C \uBAA8\uB450 \uC784\uAE08\uC5D0\uAC8C \uBCF4\uACE0\uD558\uB294 \uC2E0\uD558\uB97C \uB9E1\uC2B5\uB2C8\uB2E4. \uC9C1\uC811 \uBCF8 \uAC83\uACFC \uB4E4\uC740 \uB9D0, \uC9D0\uC791\uD55C \uAC83\uC744 \uB098\uB204\uC5B4 \uCCAB \uC120\uD0DD\uC758 \uAE4C\uB2ED\uC744 \uC774\uC57C\uAE30\uD569\uB2C8\uB2E4. \uCE5C\uAD6C\uC758 \uB9D0\uC744 \uB4E3\uACE0 \uAC01\uC790 \uB2E4\uC2DC \uC120\uD0DD\uD569\uB2C8\uB2E4.",
        "\uC778\uBB3C\uC774 \uC18D\uC73C\uB85C \uD55C \uC0DD\uAC01\uACFC \uC785 \uBC16\uC73C\uB85C \uB0B8 \uCE6D\uCC2C\uC744 \uB098\uB780\uD788 \uC77D\uC2B5\uB2C8\uB2E4. \uC544\uC774\uAC00 \uB9D0\uD55C \uB4A4\uC5D0\uB3C4 \uC784\uAE08\uC774 \uD589\uC9C4\uC744 \uACC4\uC18D\uD558\uB294 \uB300\uBAA9\uC744 \uC0B4\uD3B4\uBCF4\uACE0, \uC791\uD488 \uC18D \uB9D0\uC744 \uB4E4\uC5B4 \uADF8 \uC778\uBB3C\uC744 \uC5B4\uB5BB\uAC8C \uBCF4\uC558\uB294\uC9C0 \uC124\uBA85\uD569\uB2C8\uB2E4."
      ],
      load: "\uC2E0\uD558\uAC00 \uD310\uB2E8\uD558\uB294 \uC7A5\uBA74\uC744 \uC911\uC2EC\uC73C\uB85C \uC77D\uC2B5\uB2C8\uB2E4. \uC6D0\uC791\uC5D0\uC11C \uC778\uBB3C\uC758 \uC18D\uC0DD\uAC01\uACFC \uC785 \uBC16\uC73C\uB85C \uD55C \uB9D0\uC774 \uB4DC\uB7EC\uB098\uB294 \uB300\uBAA9\uC744 \uD568\uAED8 \uBD05\uB2C8\uB2E4. \uB354 \uBE44\uAD50\uD574 \uBCF4\uACE0 \uC2F6\uC740 \uD559\uC0DD\uC740 \uC784\uAE08\uC758 \uAD00\uC810\uC73C\uB85C\uB3C4 \uCCB4\uD5D8\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      adjust: "\uC2DC\uAC04\uC774 \uBD80\uC871\uD558\uBA74 \uC784\uAE08 \uC5ED\uD560 \uCCB4\uD5D8\uC744 \uC904\uC774\uACE0 \uC784\uAE08\uC774 \uB098\uC624\uB294 \uC6D0\uC791 \uB300\uBAA9\uC744 \uD568\uAED8 \uC77D\uC2B5\uB2C8\uB2E4. \uC544\uC774\uC758 \uB9D0\uC774 \uAC70\uB9AC\uC5D0\uC11C \uC5B4\uB5BB\uAC8C \uD37C\uC9C0\uB294\uC9C0\uB294 \uC774\uC5B4 \uC77D\uAE30 \uC9C8\uBB38\uC73C\uB85C \uB0A8\uAE38 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    }
  };

  // dist/reading-support.js
  var thoughtChanges = { same: "\uC0DD\uAC01\uC774 \uADF8\uB300\uB85C\uC608\uC694", clearer: "\uC0DD\uAC01\uC740 \uAC19\uACE0, \uAE4C\uB2ED\uC774 \uB354 \uBD84\uBA85\uD574\uC84C\uC5B4\uC694", changed: "\uC0DD\uAC01\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694" };
  function reflectionWritingHint(hasFirstThought) {
    return hasFirstThought ? "\uCC98\uC74C \uC0DD\uAC01\uACFC \uACAC\uC8FC\uC5B4, \uC9C0\uAE08 \uC0DD\uAC01\uC758 \uAE4C\uB2ED\uC774 \uB418\uB294 \uB9D0\uC744 \uC368 \uBCF4\uC138\uC694. \uC0DD\uAC01\uC774 \uADF8\uB300\uB85C\uC5EC\uB3C4 \uAD1C\uCC2E\uC544\uC694." : "\uC791\uD488\uC5D0\uC11C \uC5B4\uB5A4 \uB9D0\uC774\uB098 \uD589\uB3D9\uC744 \uC77D\uACE0 \uADF8\uB807\uAC8C \uC0DD\uAC01\uD588\uB294\uC9C0 \uD568\uAED8 \uC368 \uBCF4\uC138\uC694.";
  }

  // dist/work-introduction-data.js
  var workIntroductions = {
    "honggildong-v3": {
      "title": "\uD64D\uAE38\uB3D9\uC804",
      "intro": [
        "\uD55C\uC9D1\uC5D0 \uC0B4\uC9C0\uB9CC, \uC544\uBC84\uC9C0\uB97C \uC544\uBC84\uC9C0\uB77C \uBD80\uB97C \uC218 \uC5C6\uB294 \uC544\uC774\uAC00 \uC788\uC5B4\uC694.",
        "\uAE38\uB3D9\uC740 \uB2EC\uBC24\uC5D0 \uC544\uBC84\uC9C0 \uC55E\uC5D0 \uC130\uC5B4\uC694."
      ],
      "art": "assets/scenes/S05.webp",
      "source": "\uD64D\uAE38\uB3D9\uC804 30\uC7A5 \uACBD\uD310\uBCF8 \xB7 \uAE30\uC874 \uC704\uD0A4\uBB38\uD5CC \uC804\uC0AC\uBCF8",
      "scope": "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.",
      "parts": [
        {
          "title": "\uAC00\uC871 \uC548\uC758 \uBCBD",
          "text": "\uAE38\uB3D9\uC740 \uC5B4\uBA38\uB2C8\uC758 \uC2E0\uBD84 \uB54C\uBB38\uC5D0 \uAC00\uC871\uC744 \uBD80\uB974\uB294 \uB9D0\uB3C4 \uB9C8\uC74C\uB300\uB85C \uD560 \uC218 \uC5C6\uC5C8\uC5B4\uC694. \uC544\uBC84\uC9C0 \uC55E\uC5D0\uC11C \uADF8 \uC11C\uB7EC\uC6C0\uC744 \uAEBC\uB0C8\uC9C0\uB9CC, \uAFB8\uC9C0\uB78C\uC744 \uB4E4\uC5C8\uC5B4\uC694.",
          "location": "003\u2013026"
        },
        {
          "title": "\uC9D1\uC744 \uB5A0\uB098\uB2E4",
          "text": "\uADF8 \uB4A4, \uC9D1\uC548\uC5D0\uC11C \uAE38\uB3D9\uC744 \uD574\uCE58\uB824\uB294 \uC77C\uC774 \uBC8C\uC5B4\uC84C\uC5B4\uC694. \uC704\uAE30\uB97C \uBC97\uC5B4\uB098 \uB5A0\uB098\uB824\uB294 \uAE38\uB3D9\uC5D0\uAC8C \uC544\uBC84\uC9C0\uB294 \uAC00\uC871\uC744 \uBD80\uB974\uB294 \uB9D0\uC744 \uD5C8\uB77D\uD588\uC5B4\uC694.",
          "location": "027\u2013088"
        },
        {
          "title": "\uD65C\uBE48\uB2F9",
          "text": "\uAE38\uB3D9\uC740 \uB3C4\uC801 \uBB34\uB9AC\uC758 \uC6B0\uB450\uBA38\uB9AC\uAC00 \uB418\uC5B4 \uD65C\uBE48\uB2F9\uC744 \uC774\uB04C\uC5C8\uC5B4\uC694. \uC791\uD488\uC740 \uD65C\uBE48\uB2F9\uC774 \uAD00\uB9AC\uC758 \uBD80\uB2F9\uD55C \uC7AC\uBB3C\uC744 \uBE7C\uC557\uACE0, \uAC00\uB09C\uD55C \uC0AC\uB78C\uC744 \uB3C4\uC654\uB2E4\uACE0 \uC804\uD574\uC694. \uD55C\uD3B8 \uAE38\uB3D9\uACFC \uBB34\uB9AC\uB294 \uC808\uACFC \uAD00\uCCAD\uC758 \uC7AC\uBB3C\uC744 \uBE7C\uC557\uACE0 \uBD88\uC744 \uC9C8\uB7EC \uC18C\uB780\uC744 \uC77C\uC73C\uCF30\uC5B4\uC694. \uAD00\uCCAD\uACFC \uB098\uB77C\uB294 \uAE38\uB3D9\uC744 \uC7A1\uC73C\uB824 \uD588\uC5B4\uC694.",
          "location": "092\u2013130"
        },
        {
          "title": "\uBCBC\uC2AC\uC744 \uBC1B\uC740 \uB4A4\uC5D0\uB3C4",
          "text": "\uC9D1\uC744 \uB5A0\uB09C \uC9C0 \uBA87 \uD574 \uB4A4, \uAE38\uB3D9\uC740 \uBCD1\uC870\uD310\uC11C\uB77C\uB294 \uB192\uC740 \uBCBC\uC2AC\uC744 \uBC1B\uC558\uC5B4\uC694. \uD558\uC9C0\uB9CC \uADF8\uACF3\uC5D0 \uBA38\uBB3C\uC9C0 \uC54A\uACE0 \uC870\uC815\uC744 \uB5A0\uB0AC\uC5B4\uC694.",
          "location": "176\u2013227"
        },
        {
          "title": "\uBC14\uB2E4 \uAC74\uB108\uC758 \uC0B6",
          "text": "\uAE38\uB3D9\uC740 \uBB34\uB9AC\uC640 \uD568\uAED8 \uBC14\uB2E4 \uAC74\uB108 \uC12C\uC73C\uB85C \uC62E\uACA8 \uAC14\uC5B4\uC694. \uC544\uBC84\uC9C0\uAC00 \uB3CC\uC544\uAC00\uC2DC\uC790 \uC12C\uC73C\uB85C \uBAA8\uC154 \uC7A5\uB840\uB97C \uCE58\uB800\uC5B4\uC694. \uC5B4\uBA38\uB2C8\uB3C4 \uC12C\uC5D0\uC11C \uD568\uAED8 \uC0B4\uC558\uC5B4\uC694.",
          "location": "230\u2013252; 280\u2013315"
        },
        {
          "title": "\uC774\uBBF8 \uC788\uB358 \uB098\uB77C\uB85C",
          "text": "\uADF8 \uB4A4 \uAE38\uB3D9\uC740 \uAD70\uC0AC\uB97C \uC774\uB04C\uACE0 \uC728\uB3C4\uAD6D\uC744 \uACF5\uACA9\uD588\uC5B4\uC694. \uAE38\uB3D9\uC740 \uADF8 \uB098\uB77C\uC758 \uC655\uC774 \uB418\uC5C8\uC5B4\uC694.",
          "location": "316\u2013330"
        },
        {
          "title": "\uC774 \uD310\uBCF8\uC758 \uB05D",
          "text": "\uC138\uC6D4\uC774 \uD750\uB978 \uB4A4, \uAE38\uB3D9\uACFC \uB450 \uBD80\uC778\uC740 \uC2E0\uBE44\uB86D\uAC8C \uC0AC\uB77C\uC84C\uC5B4\uC694. \uC774 \uD310\uBCF8\uC5D0\uC11C\uB294 \uAE38\uB3D9\uC758 \uC544\uB4E4\uC774 \uC655\uC704\uB97C \uC774\uC5B4\uBC1B\uC544\uC694.",
          "location": "331\u2013355"
        }
      ]
    },
    "happy-prince-v1": {
      "title": "\uD589\uBCF5\uD55C \uC655\uC790",
      "intro": [
        "\uB530\uB73B\uD55C \uB098\uB77C\uB85C \uAC00\uB358 \uC81C\uBE44\uAC00 \uB0AF\uC120 \uB3C4\uC2DC\uC5D0\uC11C \uC26C\uC5B4 \uAC00\uB824 \uD574\uC694.",
        "\uADF8\uB7F0\uB370 \uB192\uC740 \uACF3\uC5D0 \uC120 \uC655\uC790 \uB3D9\uC0C1\uC774 \uC6B8\uACE0 \uC788\uC5B4\uC694."
      ],
      "art": "assets/scenes/prince-request-v1.webp",
      "source": "Oscar Wilde, The Happy Prince \xB7 PG902\uC758 1910 \uD310\uBCF8",
      "scope": "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.",
      "parts": [
        {
          "title": "\uB3D9\uC0C1\uC758 \uB208\uBB3C",
          "text": "\uB3C4\uC2DC \uB192\uC740 \uACF3\uC758 \uC655\uC790 \uB3D9\uC0C1\uC740 \uC0AC\uB78C\uB4E4\uC758 \uC5B4\uB824\uC6C0\uC744 \uBCF4\uACE0 \uB208\uBB3C\uC744 \uD758\uB838\uC5B4\uC694. \uB530\uB73B\uD55C \uB098\uB77C\uB85C \uAC00\uB358 \uC81C\uBE44\uAC00 \uC655\uC790\uB97C \uB9CC\uB0AC\uC5B4\uC694.",
          "location": "001\u2013027"
        },
        {
          "title": "\uCCAB \uBD80\uD0C1",
          "text": "\uC655\uC790\uB294 \uCE7C\uC790\uB8E8\uC758 \uBD89\uC740 \uBCF4\uC11D\uC744 \uC544\uD508 \uC544\uC774\uC758 \uC5B4\uBA38\uB2C8\uC5D0\uAC8C \uC804\uD574 \uB2EC\uB77C\uACE0 \uD588\uC5B4\uC694. \uC81C\uBE44\uB294 \uBCF4\uC11D\uC744 \uC804\uD558\uACE0, \uC544\uC774 \uACC1\uC5D0\uC11C \uB0A0\uAC2F\uC9D3\uC73C\uB85C \uBC14\uB78C\uC744 \uBCF4\uB0B4 \uC8FC\uC5C8\uC5B4\uC694.",
          "location": "027\u2013038"
        },
        {
          "title": "\uCCAB \uBC88\uC9F8 \uB208\uC758 \uBCF4\uC11D",
          "text": "\uB2E4\uC74C\uC5D0\uB294 \uCD94\uC704\uC640 \uBC30\uACE0\uD514\uC5D0 \uC9C0\uCE5C \uCCAD\uB144\uC774 \uC788\uC5C8\uC5B4\uC694. \uC655\uC790\uB294 \uB208\uC758 \uD478\uB978 \uBCF4\uC11D \uD558\uB098\uB97C \uC81C\uBE44\uC5D0\uAC8C \uB0B4\uC5B4 \uC8FC\uC5C8\uC5B4\uC694.",
          "location": "044\u2013050"
        },
        {
          "title": "\uB0A8\uC740 \uB208\uC758 \uBCF4\uC11D",
          "text": "\uC131\uB0E5\uC744 \uBABB \uC4F0\uAC8C \uB41C \uC544\uC774\uC5D0\uAC8C\uB294 \uB0A8\uC740 \uB208\uC758 \uBCF4\uC11D\uC744 \uBCF4\uB0C8\uC5B4\uC694. \uC655\uC790\uAC00 \uC55E\uC744 \uBCFC \uC218 \uC5C6\uAC8C \uB418\uC790, \uC81C\uBE44\uB294 \uACC1\uC5D0 \uB0A8\uAE30\uB85C \uD588\uC5B4\uC694.",
          "location": "055\u2013060"
        },
        {
          "title": "\uAE08\uBE5B\uC774 \uC0AC\uB77C\uC9C0\uB2E4",
          "text": "\uC81C\uBE44\uB294 \uB3C4\uC2DC\uB97C \uB3CC\uC544\uBCF4\uACE0, \uC655\uC790\uB294 \uBAB8\uC758 \uAE08\uBC15\uB3C4 \uB098\uB204\uC5B4 \uC8FC\uC5C8\uC5B4\uC694. \uC0AC\uB78C\uB4E4\uC774 \uB3C4\uC6C0\uC744 \uBC1B\uB294 \uB3D9\uC548, \uB3D9\uC0C1\uC740 \uC810\uC810 \uD68C\uC0C9\uBE5B\uC774 \uB418\uC5C8\uC5B4\uC694.",
          "location": "061\u2013067"
        },
        {
          "title": "\uACA8\uC6B8\uBC24",
          "text": "\uACA8\uC6B8\uC774 \uAE4A\uC5B4\uC9C0\uC790 \uC81C\uBE44\uB294 \uD798\uC744 \uC783\uACE0 \uC655\uC790 \uACC1\uC5D0\uC11C \uC8FD\uC5C8\uC5B4\uC694. \uADF8\uB54C \uB3D9\uC0C1 \uC548\uC758 \uB0A9 \uC2EC\uC7A5\uB3C4 \uB450 \uC870\uAC01\uC73C\uB85C \uAC08\uB77C\uC84C\uC5B4\uC694.",
          "location": "068\u2013074"
        },
        {
          "title": "\uAD11\uC7A5\uC758 \uC0AC\uB78C\uB4E4",
          "text": "\uC2DC\uC7A5\uACFC \uC2DC\uC758\uC6D0\uB4E4\uC740 \uCD08\uB77C\uD574\uC9C4 \uB3D9\uC0C1\uC744 \uBCF4\uACE0 \uCE58\uC6B0\uAE30\uB85C \uD588\uC5B4\uC694. \uB3D9\uC0C1\uC744 \uB179\uC600\uC9C0\uB9CC \uB0A9 \uC2EC\uC7A5\uC740 \uB179\uC9C0 \uC54A\uC558\uACE0, \uC8FD\uC740 \uC81C\uBE44\uC640 \uD568\uAED8 \uBC84\uB824\uC84C\uC5B4\uC694.",
          "location": "075\u2013083"
        },
        {
          "title": "\uB9C8\uC9C0\uB9C9\uC758 \uB2E4\uB978 \uD3C9\uAC00",
          "text": "\uCC9C\uC0AC\uB294 \uB0A9 \uC2EC\uC7A5\uACFC \uC8FD\uC740 \uC81C\uBE44\uB97C \uAC00\uC7A5 \uADC0\uD55C \uB450 \uAC00\uC9C0\uB85C \uAC00\uC838\uC640\uC694. \uD558\uB290\uB2D8\uC740 \uC791\uC740 \uC0C8\uAC00 \uB099\uC6D0\uC758 \uC815\uC6D0\uC5D0\uC11C \uC601\uC6D0\uD788 \uB178\uB798\uD558\uACE0 \uC655\uC790\uAC00 \uD669\uAE08\uC758 \uB3C4\uC2DC\uC5D0\uC11C \uCC2C\uC591\uD560 \uAC83\uC774\uB77C\uACE0 \uB9D0\uD574\uC694.",
          "location": "084\u2013085"
        }
      ]
    },
    "everlasting-shirt-v1": {
      "title": "\uB9CC\uB144 \uC0E4\uC4F0",
      "intro": [
        "\uCC3D\uB0A8\uC774\uB294 \uD574\uC9C4 \uC637\uC744 \uC785\uACE0\uB3C4 \uCE5C\uAD6C\uB4E4\uC744 \uC6C3\uAC8C \uD558\uB358 \uC544\uC774\uC608\uC694.",
        "\uADF8\uB7F0 \uCC3D\uB0A8\uC774\uAC00 \uC6C3\uC637\uC744 \uBC97\uC73C\uB77C\uB294 \uB9D0\uC5D0 \uBA38\uBB47\uAC70\uB824\uC694."
      ],
      "art": "assets/scenes/shirt-class-v1.webp",
      "source": "\uBC29\uC815\uD658, \uB9CC\uB144 \uC154\uCE20 \xB7 \uAE30\uC874 \uC704\uD0A4\uBB38\uD5CC \uC804\uC0AC\uBCF8(1927 \uCD08\uCD9C \uC601\uC778 \uB300\uC870 \uBBF8\uC644\uB8CC)",
      "scope": "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.",
      "parts": [
        {
          "title": "\uD3C9\uC18C\uC758 \uCC3D\uB0A8",
          "text": "\uCC3D\uB0A8\uC774\uB294 \uBA3C \uAE38\uC744 \uAC78\uC5B4 \uD559\uAD50\uC5D0 \uB2E4\uB154\uC5B4\uC694. \uD574\uC9C4 \uC637\uC744 \uC785\uACE0\uB3C4 \uCF8C\uD65C\uD558\uACE0 \uC6B0\uC2A4\uC6B4 \uB9D0\uC744 \uC798\uD574 \uCE5C\uAD6C\uB4E4\uC5D0\uAC8C \uC778\uAE30\uAC00 \uC788\uC5C8\uC5B4\uC694.",
          "location": "003\u2013037"
        },
        {
          "title": "\uB2A6\uC740 \uC544\uCE68",
          "text": "\uCD94\uC6B4 \uB0A0, \uCC3D\uB0A8\uC774\uB294 \uC218\uC5C5\uC5D0 \uB2A6\uC5C8\uC5B4\uC694. \uB0A1\uC740 \uC2E0\uBC1C\uC744 \uC5EC\uB7EC \uBC88 \uACE0\uCE58\uB290\uB77C \uB2A6\uC5C8\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694.",
          "location": "039\u2013051"
        },
        {
          "title": "\uBC97\uC9C0 \uBABB\uD55C \uC6C3\uC637",
          "text": "\uCCB4\uC870 \uC2DC\uAC04, \uC120\uC0DD\uB2D8\uC774 \uC6C3\uC637\uC744 \uBC97\uC73C\uB77C\uACE0 \uD588\uC5B4\uC694. \uCC3D\uB0A8\uC774\uB294 \uD3C9\uC18C\uC640 \uB2EC\uB9AC \uBA38\uBB47\uAC70\uB838\uC5B4\uC694. \uC548\uC5D0 \uC785\uC744 \uC154\uCE20\uAC00 \uC5C6\uC5C8\uC5B4\uC694.",
          "location": "052\u2013066"
        },
        {
          "title": "\uB9CC\uB144 \uC0E4\uC4F0\uB77C\uB294 \uB9D0",
          "text": "\uCC3D\uB0A8\uC774\uB294 \uC790\uC2E0\uC758 \uBAB8\uC744 \uB450\uACE0 \uB9CC\uB144 \uC0E4\uC4F0\uB77C\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC544\uC774\uB4E4\uC740 \uC6C3\uC5C8\uC9C0\uB9CC, \uC544\uC9C1 \uADF8 \uC0AC\uC815\uC744 \uB2E4 \uC54C\uC9C0\uB294 \uBABB\uD588\uC5B4\uC694.",
          "location": "067\u2013082"
        },
        {
          "title": "\uB2E4\uC74C \uB0A0\uC758 \uC774\uC57C\uAE30",
          "text": "\uB2E4\uC74C \uB0A0, \uCC3D\uB0A8\uC774\uB294 \uB9C8\uC744\uC5D0 \uBD88\uC774 \uB0AC\uB358 \uC0AC\uC5F0\uC744 \uB4E4\uB824\uC92C\uC5B4\uC694. \uC9D1\uB3C4 \uC77C\uBD80 \uD0D4\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uC758 \uB73B\uC5D0 \uB530\uB77C \uC774\uC6C3\uC5D0\uAC8C \uC637\uC744 \uB098\uB204\uC5B4 \uC8FC\uC5C8\uC5B4\uC694.",
          "location": "083\u2013100"
        },
        {
          "title": "\uC5B4\uBA38\uB2C8\uAC00 \uBAB0\uB790\uB358 \uAC83",
          "text": "\uCCB4\uC870\uAC00 \uC788\uB358 \uB0A0 \uC544\uCE68, \uCC3D\uB0A8\uC774\uB294 \uC154\uCE20 \uD55C \uBC8C\uC744 \uB450 \uBC8C\uC774\uB77C \uC18D\uC5EC \uC5B4\uBA38\uB2C8\uAED8 \uB4DC\uB838\uC5B4\uC694. \uC55E\uC744 \uBABB \uBCF4\uB294 \uC5B4\uBA38\uB2C8\uB294 \uC544\uB4E4\uC5D0\uAC8C \uC154\uCE20\uAC00 \uB0A8\uC740 \uC904 \uC54C\uC558\uC5B4\uC694.",
          "location": "100\u2013108"
        },
        {
          "title": "\uC6C3\uC74C \uB4A4\uC758 \uCE68\uBB35",
          "text": "\uC0AC\uC5F0\uC744 \uB4E4\uC740 \uC120\uC0DD\uB2D8\uACFC \uCE5C\uAD6C\uB4E4\uC740 \uC870\uC6A9\uD574\uC84C\uC5B4\uC694. \uC120\uC0DD\uB2D8\uB3C4 \uB208\uBB3C\uC744 \uD758\uB838\uACE0, \uC5EC\uAE30\uC800\uAE30\uC11C \uC6B0\uB294 \uC18C\uB9AC\uAC00 \uB4E4\uB838\uC5B4\uC694.",
          "location": "109"
        }
      ]
    },
    "emperor-clothes-v1": {
      "title": "\uBC8C\uAC70\uBC97\uC740 \uC784\uAE08\uB2D8",
      "intro": [
        "\uC5B4\uB9AC\uC11D\uAC70\uB098 \uC790\uAE30 \uC77C\uC744 \uBABB\uD558\uBA74 \uBCFC \uC218 \uC5C6\uB2E4\uB294 \uC637\uAC10.",
        "\uC544\uBB34\uAC83\uB3C4 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB370, \uBAA8\uB450 \uC544\uB984\uB2F5\uB2E4\uACE0 \uB9D0\uD574\uC694."
      ],
      "art": "assets/scenes/emperor-check-v1.webp",
      "source": "H. C. Andersen, Keiserens nye Kl\xE6der \xB7 1837 \uB374\uB9C8\uD06C\uC5B4 \uAE30\uC874 \uC704\uD0A4\uBB38\uD5CC \uC804\uC0AC\uBCF8",
      "scope": "\uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.",
      "parts": [
        {
          "title": "\uC774\uC0C1\uD55C \uC57D\uC18D",
          "text": "\uC637\uC744 \uC88B\uC544\uD558\uB294 \uC784\uAE08\uC5D0\uAC8C \uB450 \uC0AC\uAE30\uAFBC\uC774 \uCC3E\uC544\uC654\uC5B4\uC694. \uC5B4\uB9AC\uC11D\uAC70\uB098 \uC790\uAE30 \uC77C\uC744 \uBABB\uD558\uB294 \uC0AC\uB78C\uC5D0\uAC8C\uB294 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uC637\uAC10\uC774\uB77C\uACE0 \uD588\uC5B4\uC694.",
          "location": "001\u2013005"
        },
        {
          "title": "\uC2E0\uD558\uC758 \uC18D\uB9D0",
          "text": "\uC2E0\uD558\uB294 \uC544\uBB34\uAC83\uB3C4 \uBCF4\uC9C0 \uBABB\uD574 \uB450\uB824\uC6CC\uC84C\uC5B4\uC694. \uC790\uC2E0\uC774 \uBB34\uB2A5\uD558\uB2E4\uACE0 \uC5EC\uACA8\uC9C8\uAE4C \uBD10, \uC637\uAC10\uC774 \uC544\uB984\uB2F5\uB2E4\uACE0 \uBCF4\uACE0\uD588\uC5B4\uC694.",
          "location": "006\u2013017"
        },
        {
          "title": "\uC784\uAE08\uB3C4 \uBCF4\uC9C0 \uBABB\uD588\uB2E4",
          "text": "\uC784\uAE08\uB3C4 \uC637\uAC10\uC744 \uBCFC \uC218 \uC5C6\uC5C8\uC5B4\uC694. \uD558\uC9C0\uB9CC \uC544\uBB34\uAC83\uB3C4 \uBCF4\uC774\uC9C0 \uC54A\uB294\uB2E4\uACE0 \uB9D0\uD558\uC9C0 \uBABB\uD558\uACE0 \uCE6D\uCC2C\uD588\uC5B4\uC694.",
          "location": "018\u2013019"
        },
        {
          "title": "\uC5C6\uB294 \uC637\uC758 \uC900\uBE44",
          "text": "\uC0AC\uAE30\uAFBC\uB4E4\uC740 \uC5C6\uB294 \uC637\uC744 \uC7AC\uB2E8\uD558\uACE0 \uC785\uD788\uB294 \uD749\uB0B4\uB97C \uB0C8\uC5B4\uC694. \uC2DC\uC885\uB4E4\uB3C4 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uC637\uC790\uB77D\uC744 \uB4DC\uB294 \uCC99\uD588\uC5B4\uC694.",
          "location": "020\u2013028"
        },
        {
          "title": "\uAC70\uB9AC\uC5D0 \uB098\uC628 \uD589\uB82C",
          "text": "\uC784\uAE08\uC774 \uD589\uB82C\uC5D0 \uB098\uC11C\uC790 \uC0AC\uB78C\uB4E4\uC740 \uC637\uC744 \uCE6D\uCC2C\uD588\uC5B4\uC694. \uC544\uBB34\uB3C4 \uC5B4\uB9AC\uC11D\uB2E4\uB294 \uB9D0\uC744 \uB4E3\uACE0 \uC2F6\uC9C0 \uC54A\uC558\uC5B4\uC694.",
          "location": "029"
        },
        {
          "title": "\uC544\uC774\uC758 \uD55C\uB9C8\uB514",
          "text": "\uD55C \uC544\uC774\uAC00 \uC784\uAE08\uC774 \uC544\uBB34\uAC83\uB3C4 \uC785\uC9C0 \uC54A\uC558\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC544\uBC84\uC9C0\uAC00 \uC544\uC774\uC758 \uB9D0\uC744 \uB4E4\uC5B4 \uBCF4\uB77C\uACE0 \uD558\uC790, \uC0AC\uB78C\uB4E4\uC774 \uC18D\uC0AD\uC5EC \uC804\uD558\uB2E4 \uBAA8\uB450\uAC00 \uC678\uCCE4\uC5B4\uC694.",
          "location": "030\u2013031"
        },
        {
          "title": "\uADF8\uB798\uB3C4 \uACC4\uC18D\uB418\uB294 \uD589\uB82C",
          "text": "\uC784\uAE08\uC740 \uC0AC\uB78C\uB4E4\uC774 \uC633\uC740 \uB9D0\uC744 \uD55C\uB2E4\uACE0 \uC0DD\uAC01\uD558\uBA74\uC11C\uB3C4 \uD589\uB82C\uC744 \uACC4\uC18D\uD588\uC5B4\uC694. \uC2DC\uC885\uB4E4\uB3C4 \uC5C6\uB294 \uC637\uC790\uB77D\uC744 \uACC4\uC18D \uB4E4\uACE0 \uAC14\uC5B4\uC694.",
          "location": "031"
        }
      ]
    },
    "palace-draft-v4": {
      "title": "\uD1A0\uB07C\uC804",
      "intro": [
        "\uBCD1\uB4E0 \uC6A9\uC655\uC740 \uD1A0\uB07C\uC758 \uAC04\uC744 \uAD6C\uD558\uB824 \uD574\uC694.",
        "\uC790\uB77C\uB97C \uB530\uB77C \uC218\uAD81\uC5D0 \uC628 \uD1A0\uB07C\uB294 \uB4A4\uB2A6\uAC8C \uADF8 \uC0AC\uC2E4\uC744 \uC54C\uAC8C \uB3FC\uC694."
      ],
      "art": "assets/reading/tokki-king-ill-v1.webp",
      "source": "\u300E\uD1A0\uC0DD\uC804\u300F \xB7 \uAD6D\uB9BD\uC911\uC559\uB3C4\uC11C\uAD00 \uC18C\uC7A5 \uD544\uC0AC\uBCF8 KOL000022582",
      "scope": "\uC774 \uD544\uC0AC\uBCF8\uC758 \uC2DC\uC791\uBD80\uD130 \uACB0\uB9D0\uAE4C\uC9C0 \uC8FC\uC694 \uC0AC\uAC74\uC744 \uAC04\uCD94\uB838\uC5B4\uC694. \uC6D0\uC791 \uC804\uBB38\uC774\uB098 \uBC1C\uCDCC\uBB38\uC740 \uC544\uB2C8\uC5D0\uC694.",
      "parts": [
        {
          "title": "\uBCD1\uB4E0 \uC6A9\uC655",
          "text": "\uC6A9\uC655\uC774 \uBCD1\uB4E4\uC790 \uC5EC\uB7EC \uC758\uC6D0\uC774 \uCE58\uB8CC\uD558\uB824 \uD588\uC5B4\uC694. \uD55C \uB3C4\uC0AC\uAC00 \uD1A0\uB07C\uC758 \uAC04\uC73C\uB85C \uC57D\uC744 \uB9CC\uB4E4\uBA74 \uB0AB\uB294\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uD1A0\uB07C\uB97C \uB370\uB824\uC624\uACA0\uB2E4\uBA70 \uC721\uC9C0\uB85C \uB098\uC130\uC5B4\uC694.",
          "location": "PDF 2\u20135\uCABD"
        },
        {
          "title": "\uC790\uB77C\uC758 \uAD8C\uC720",
          "text": "\uC721\uC9C0\uC5D0\uC11C \uD1A0\uB07C\uB97C \uB9CC\uB09C \uC790\uB77C\uB294 \uC218\uAD81\uC5D0 \uAC00\uBA74 \uBCBC\uC2AC\uC744 \uC5BB\uC744 \uC218 \uC788\uB2E4\uACE0 \uAD8C\uD588\uC5B4\uC694. \uD1A0\uB07C\uB294 \uB3CC\uC544\uC624\uAE30 \uC5B4\uB824\uC6B8\uAE4C \uAC71\uC815\uD588\uC9C0\uB9CC, \uC790\uB77C\uC758 \uB9D0\uC744 \uB4E3\uACE0 \uB4F1\uC5D0 \uC62C\uB77C \uBC14\uB2E4\uB97C \uAC74\uB11C\uC5B4\uC694.",
          "location": "PDF 6\u201317\uCABD"
        },
        {
          "title": "\uC218\uAD81\uC5D0\uC11C \uC54C\uAC8C \uB41C \uC0AC\uC2E4",
          "text": "\uC218\uAD81\uC5D0 \uB3C4\uCC29\uD55C \uD1A0\uB07C\uB294 \uC6A9\uC655\uC774 \uBCD1\uC744 \uACE0\uCE58\uB824\uACE0 \uC790\uAE30 \uAC04\uC744 \uAD6C\uD55C\uB2E4\uB294 \uAC83\uC744 \uC54C\uAC8C \uB418\uC5C8\uC5B4\uC694. \uD1A0\uB07C\uB294 \uC18D\uC558\uB2E4\uB294 \uAC83\uC744 \uAE68\uB2EB\uACE0 \uC0B4\uC544 \uB098\uAC08 \uBC29\uBC95\uC744 \uC0DD\uAC01\uD588\uC5B4\uC694.",
          "location": "PDF 18\u201321\uCABD"
        },
        {
          "title": "\uAC04\uC744 \uB450\uACE0 \uC654\uB2E4\uB294 \uB9D0",
          "text": "\uD1A0\uB07C\uB294 \uAC04\uC744 \uBAB8 \uBC16\uC5D0 \uB450\uC5C8\uB2E4\uACE0 \uB9D0\uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uBC18\uBC15\uD558\uACE0, \uC6A9\uC655\uB3C4 \uC758\uC2EC\uD588\uC5B4\uC694. \uC6A9\uC655\uC774 \uC99D\uAC70\uB97C \uBB3C\uC5C8\uC9C0\uB9CC \uD1A0\uB07C\uB294 \uAC04\uC744 \uB530\uB85C \uB450\uC5C8\uB2E4\uB294 \uC124\uBA85\uC744 \uACC4\uC18D\uD588\uC5B4\uC694.",
          "location": "PDF 21\u201327\uCABD"
        },
        {
          "title": "\uC721\uC9C0\uB85C \uB3CC\uC544\uAC00\uB294 \uAE38",
          "text": "\uC6A9\uC655\uC740 \uAC04\uC744 \uAC00\uC838\uC640 \uBCD1\uC744 \uB0AB\uAC8C \uD574 \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uD1A0\uB07C\uC640 \uD568\uAED8 \uC721\uC9C0\uB85C \uD5A5\uD588\uC5B4\uC694.",
          "location": "PDF 32\u201335\uCABD"
        },
        {
          "title": "\uC721\uC9C0\uC5D0\uC11C\uB3C4 \uC774\uC5B4\uC9C4 \uAC70\uC9D3\uB9D0",
          "text": "\uC721\uC9C0\uC5D0 \uB2FF\uC790 \uC790\uB77C\uB294 \uAC04\uC744 \uCC3E\uC544 \uB3CC\uC544\uAC00\uC790\uACE0 \uD588\uC5B4\uC694. \uD1A0\uB07C\uB294 \uAC10\uCDB0 \uB454 \uAC04\uC774 \uB354\uC704\uC5D0 \uC0C1\uD588\uC744\uC9C0\uB3C4 \uBAA8\uB978\uB2E4\uBA70 \uC790\uB77C\uC5D0\uAC8C \uBA3C\uC800 \uB3CC\uC544\uAC00\uB77C\uACE0 \uD588\uC5B4\uC694. \uC790\uB77C\uB294 \uBE48\uC190\uC73C\uB85C \uB3CC\uC544\uAC00\uBA74 \uBAA9\uC228\uC744 \uC783\uC744\uAE4C \uB450\uB824\uC6CC \uB0A8\uC740 \uAC83\uC774\uB77C\uB3C4 \uB2EC\uB77C\uACE0 \uC560\uC6D0\uD588\uC5B4\uC694.",
          "location": "PDF 35\u201338\uCABD"
        },
        {
          "title": "\uC0B0\uC73C\uB85C \uB5A0\uB098\uB294 \uD1A0\uB07C",
          "text": "\uD1A0\uB07C\uB294 \uBAB8\uC18D\uC758 \uAC04\uC744 \uC5B4\uB5BB\uAC8C \uB123\uC5C8\uB2E4 \uBE90\uB2E4 \uD560 \uC218 \uC788\uACA0\uB290\uB0D0\uBA70 \uC790\uB77C\uB97C \uAFB8\uC9D6\uC5C8\uC5B4\uC694. \uC790\uB77C\uAC00 \uB2E4\uC2DC \uB9D0\uC744 \uB4E4\uC5B4 \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD588\uC9C0\uB9CC, \uD1A0\uB07C\uB294 \uB2E4\uC2DC \uC18D\uC9C0 \uC54A\uACA0\uB2E4\uBA70 \uC0B0\uC73C\uB85C \uB5A0\uB0AC\uC5B4\uC694. \uC0B0\uC5D0\uC11C \uC544\uB0B4\uB97C \uB9CC\uB09C \uD1A0\uB07C\uB294 \uC218\uAD81\uC5D0\uC11C \uACAA\uC740 \uC77C\uC744 \uB4E4\uB824\uC92C\uC5B4\uC694.",
          "location": "PDF 38\u201339\uCABD, 44\u201354\uCABD"
        },
        {
          "title": "\uC790\uB77C\uC758 \uB9C8\uC9C0\uB9C9",
          "text": "\uD1A0\uB07C\uB97C \uB193\uCE5C \uC790\uB77C\uB294 \uBE48\uC190\uC73C\uB85C \uB3CC\uC544\uAC08 \uC77C\uC744 \uB450\uB824\uC6CC\uD558\uACE0 \uC6A9\uC655\uC744 \uC6D0\uB9DD\uD588\uC5B4\uC694. \uC774 \uD310\uBCF8\uC5D0\uC11C \uC790\uB77C\uB294 \uC218\uAD81\uC73C\uB85C \uB3CC\uC544\uAC00\uC9C0 \uBABB\uD558\uACE0 \uADF8\uACF3\uC5D0\uC11C \uC0DD\uC744 \uB9C8\uCCD0\uC694. \uAC70\uBD81\uC774 \uC790\uB77C\uB97C \uBC1C\uACAC\uD574 \uC218\uAD81\uC5D0 \uADF8 \uC18C\uC2DD\uC744 \uC54C\uB838\uC5B4\uC694.",
          "location": "PDF 55\u201358\uCABD"
        },
        {
          "title": "\uC6A9\uC655\uC758 \uB9C8\uC9C0\uB9C9",
          "text": "\uC218\uAD81\uC5D0\uC11C\uB294 \uD1A0\uB07C\uB97C \uC7A1\uC73C\uB7EC \uAD70\uC0AC\uB97C \uBCF4\uB0B4\uC790\uB294 \uB9D0\uAE4C\uC9C0 \uB098\uC654\uC5B4\uC694. \uC2E0\uD558\uB4E4 \uC0AC\uC774\uC5D0 \uB2E4\uD23C\uC774 \uC774\uC5B4\uC9C0\uACE0, \uC6A9\uC655\uC758 \uBCD1\uC740 \uB0AB\uC9C0 \uC54A\uC558\uC5B4\uC694. \uACB0\uAD6D \uC6A9\uC655\uC740 \uD0DC\uC790\uC5D0\uAC8C \uB2F9\uBD80\uB97C \uB0A8\uAE30\uACE0 \uC8FD\uC5C8\uC5B4\uC694.",
          "location": "PDF 59\u201363\uCABD"
        },
        {
          "title": "\uC0C8 \uC6A9\uC655\uC774 \uB2E4\uC2A4\uB9AC\uB294 \uB098\uB77C",
          "text": "\uD0DC\uC790\uAC00 \uC655\uC704\uB97C \uC774\uC5B4\uBC1B\uC558\uC5B4\uC694. \uD1A0\uB07C\uB294 \uC0C8 \uC6A9\uC655 \uC55E\uC5D0\uC11C \uBB34\uB364 \uC790\uB9AC\uC5D0 \uAD00\uD55C \uC758\uACAC\uC744 \uB0B4\uACE0, \uBCBC\uC2AC\uC744 \uBC1B\uC558\uC5B4\uC694. \uC774 \uD310\uBCF8\uC740 \uC0C8 \uC6A9\uC655\uC774 \uB098\uB77C\uB97C \uD3C9\uC548\uD558\uAC8C \uB2E4\uC2A4\uB9AC\uB294 \uBAA8\uC2B5\uC73C\uB85C \uB05D\uB098\uC694.",
          "location": "PDF 63\u201369\uCABD"
        }
      ]
    }
  };

  // dist/sound-effects.js
  function playEffect(name) {
    globalThis.document?.dispatchEvent(new CustomEvent("iyagi-sound", { detail: name }));
  }

  // dist/react/prince-workspace.js
  var ft = n(Xf(), 1);
  var ht = n(rS(), 1);
  var A = n(Xf(), 1);
  var Ve = n(o1(), 1);
  var E = { version: "prince-entry-reading-v1", source: "Oscar Wilde, The Happy Prince \xB7 Project Gutenberg #902", url: "https://www.gutenberg.org/files/902/902-h/902-h.htm", evidence: "evidence/literature/phase37/happy-prince.txt", label: "\uC6D0\uC791 \uB300\uBAA9 \xB7 \uD55C\uAD6D\uC5B4 \uC62E\uAE40", omissions: "\uC81C\uBE44\uAC00 \uB3C4\uC2DC\uC5D0 \uB3C4\uCC29\uD558\uAE30 \uC804 \uC774\uC57C\uAE30\uB294 \uC55E\uC5D0 \uB354 \uC788\uC5B4\uC694. \uB450 \uBC88\uC9F8\uC640 \uC138 \uBC88\uC9F8 \uB300\uBAA9 \uC0AC\uC774\uC5D0\uC11C\uB294 \uC81C\uBE44\uAC00 \uB3D9\uC0C1\uC758 \uC7AC\uB8CC\uB97C \uD63C\uC7A3\uB9D0\uB85C \uC0DD\uAC01\uD558\uB294 \uBD80\uBD84\uC744 \uC0DD\uB7B5\uD588\uC5B4\uC694. \uB300\uBAA9 \uC81C\uBAA9\uC740 \uC77D\uAE30 \uC27D\uAC8C \uBD99\uC600\uC5B4\uC694.", question: "\uC655\uC790\uB294 \uAD81\uC804\uC5D0 \uC788\uC744 \uB54C\uC640 \uC9C0\uAE08, \uBB34\uC5C7\uC744 \uB2E4\uB974\uAC8C \uBCF4\uACE0 \uC788\uB098\uC694? \uAE00\uC5D0\uC11C \uCC3E\uC740 \uB9D0\uC744 \uD568\uAED8 \uB0A8\uACA8\uB3C4 \uC88B\uC544\uC694.", pages: [{ title: "\uD589\uBCF5\uD55C \uC655\uC790\uC758 \uB208\uBB3C", lines: [565, 578], paragraphs: ["\uD589\uBCF5\uD55C \uC655\uC790\uC758 \uB208\uC5D0\uB294 \uB208\uBB3C\uC774 \uAC00\uB4DD\uD588\uACE0, \uB208\uBB3C\uC740 \uAE08\uBE5B \uBEA8\uC744 \uD0C0\uACE0 \uD758\uB800\uB2E4. \uB2EC\uBE5B\uC5D0 \uBE44\uCE5C \uC5BC\uAD74\uC774 \uB108\uBB34\uB098 \uC544\uB984\uB2E4\uC6CC \uC791\uC740 \uC81C\uBE44\uB294 \uAC00\uC5FE\uC740 \uB9C8\uC74C\uC774 \uB4E4\uC5C8\uB2E4.", `\u201C\uB204\uAD6C\uC138\uC694?\u201D \uC81C\uBE44\uAC00 \uBB3C\uC5C8\uB2E4.
\u201C\uB098\uB294 \uD589\uBCF5\uD55C \uC655\uC790\uC57C.\u201D
\u201C\uADF8\uB7F0\uB370 \uC65C \uC6B8\uACE0 \uACC4\uC138\uC694?\u201D \uC81C\uBE44\uAC00 \uBB3C\uC5C8\uB2E4. \u201C\uC800\uB97C \uD760\uBED1 \uC801\uC168\uC796\uC544\uC694.\u201D`] }, { title: "\uB2F4\uC7A5 \uC548\uACFC \uB192\uC740 \uBC1B\uCE68\uB300", lines: [581, 593], paragraphs: ["\u201C\uB0B4\uAC00 \uC0B4\uC544\uC11C \uC0AC\uB78C\uC758 \uC2EC\uC7A5\uC744 \uAC00\uC9C0\uACE0 \uC788\uC744 \uB54C\uB294 \uB208\uBB3C\uC774 \uBB34\uC5C7\uC778\uC9C0 \uBAB0\uB790\uC5B4. \uC2AC\uD514\uC774 \uB4E4\uC5B4\uC62C \uC218 \uC5C6\uB294 \uC0C1\uC218\uC2DC \uAD81\uC804\uC5D0\uC11C \uC0B4\uC558\uAC70\uB4E0. \uB0AE\uC5D0\uB294 \uC815\uC6D0\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uACFC \uB180\uACE0, \uC800\uB141\uC5D0\uB294 \uD070 \uD640\uC5D0\uC11C \uC55E\uC7A5\uC11C \uCDA4\uC744 \uCD94\uC5C8\uC9C0. \uC815\uC6D0 \uB458\uB808\uC5D0\uB294 \uC544\uC8FC \uB192\uC740 \uB2F4\uC7A5\uC774 \uC788\uC5C8\uC9C0\uB9CC, \uADF8 \uB108\uBA38\uC5D0 \uBB34\uC5C7\uC774 \uC788\uB294\uC9C0 \uBB3C\uC73C\uB824 \uD558\uC9C0 \uC54A\uC558\uC5B4. \uB0B4 \uC8FC\uC704\uB294 \uBAA8\uB450 \uC544\uB984\uB2E4\uC6E0\uC73C\uB2C8\uAE4C. \uC2E0\uD558\uB4E4\uC740 \uB098\uB97C \uD589\uBCF5\uD55C \uC655\uC790\uB77C \uBD88\uB800\uACE0, \uC990\uAC70\uC6C0\uC774 \uD589\uBCF5\uC774\uB77C\uBA74 \uB098\uB294 \uC815\uB9D0 \uD589\uBCF5\uD588\uC9C0.\u201D", "\u201C\uADF8\uB807\uAC8C \uC0B4\uB2E4\uAC00 \uC8FD\uC5C8\uC5B4. \uC774\uC81C \uC0AC\uB78C\uB4E4\uC740 \uC8FD\uC740 \uB098\uB97C \uC774 \uB192\uC740 \uACF3\uC5D0 \uC138\uC6CC \uB193\uC558\uC9C0. \uADF8\uB798\uC11C \uB098\uB294 \uC6B0\uB9AC \uB3C4\uC2DC\uC758 \uCD94\uD55C \uBAA8\uC2B5\uACFC \uC628\uAC16 \uBE44\uCC38\uD568\uC744 \uBCFC \uC218 \uC788\uC5B4. \uB0B4 \uC2EC\uC7A5\uC740 \uB0A9\uC73C\uB85C \uB418\uC5B4 \uC788\uC9C0\uB9CC, \uADF8\uB798\uB3C4 \uC6B8\uC9C0 \uC54A\uC744 \uC218 \uC5C6\uAD6C\uB098.\u201D"] }, { title: "\uCC3D\uBB38 \uB108\uBA38\uC758 \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", lines: [601, 614], paragraphs: ["\u201C\uBA40\uB9AC, \uC800 \uC791\uC740 \uAC70\uB9AC\uC5D0\uB294 \uAC00\uB09C\uD55C \uC9D1\uC774 \uC788\uC5B4.\u201D \uB3D9\uC0C1\uC774 \uB0AE\uACE0 \uC74C\uC545 \uAC19\uC740 \uBAA9\uC18C\uB9AC\uB85C \uB9D0\uC744 \uC774\uC5C8\uB2E4. \u201C\uCC3D\uBB38 \uD558\uB098\uAC00 \uC5F4\uB824 \uC788\uC5B4\uC11C, \uD0C1\uC790\uC5D0 \uC549\uC740 \uC5EC\uC790\uAC00 \uBCF4\uC5EC. \uC5BC\uAD74\uC740 \uC5EC\uC704\uACE0 \uC9C0\uCCE4\uACE0, \uAC70\uCE60\uACE0 \uBD89\uC740 \uC190\uC5D0\uB294 \uBC14\uB298\uC5D0 \uCC14\uB9B0 \uC790\uAD6D\uC774 \uAC00\uB4DD\uD574. \uBC14\uB290\uC9C8\uD558\uB294 \uC0AC\uB78C\uC774\uAC70\uB4E0. \uB2E4\uC74C \uAD81\uC911 \uBB34\uB3C4\uD68C\uC5D0\uC11C \uC655\uBE44\uC758 \uAC00\uC7A5 \uC544\uB984\uB2E4\uC6B4 \uC2DC\uB140\uAC00 \uC785\uC744 \uACF5\uB2E8 \uB4DC\uB808\uC2A4\uC5D0 \uC2DC\uACC4\uAF43\uC744 \uC218\uB193\uACE0 \uC788\uC5B4.\u201D", "\u201C\uBC29\uAD6C\uC11D \uCE68\uB300\uC5D0\uB294 \uC5B4\uB9B0 \uC544\uB4E4\uC774 \uC544\uD30C\uC11C \uB204\uC6CC \uC788\uC5B4. \uC5F4\uC774 \uB098\uC11C \uC624\uB80C\uC9C0\uB97C \uB2EC\uB77C\uACE0 \uD558\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uAC00 \uC904 \uAC83\uC774\uB77C\uACE0\uB294 \uAC15\uBB3C\uBFD0\uC774\uB77C \uC544\uC774\uAC00 \uC6B8\uACE0 \uC788\uAD6C\uB098. \uC81C\uBE44\uC57C, \uC81C\uBE44\uC57C, \uC791\uC740 \uC81C\uBE44\uC57C, \uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC800 \uC5EC\uC790\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uC9C0 \uC54A\uACA0\uB2C8? \uB0B4 \uBC1C\uC740 \uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4\uC11C \uC6C0\uC9C1\uC77C \uC218\uAC00 \uC5C6\uC5B4.\u201D"] }] };
  function Ce() {
    return { version: E.version, page: 0, note: "", entered: false };
  }
  function Ee(e) {
    return e && e.version === E.version && Number.isInteger(e.page) && e.page >= 0 && e.page <= E.pages.length && typeof e.note == "string" && e.note.length <= 2e3 && typeof e.entered == "boolean";
  }
  var le = { status: "\uC6D0\uC791 \uC77D\uAE30 \uCD08\uC548 \uBBF8\uAC80\uC218; \uC804\uCCB4 \uC791\uD488 \uB300\uCCB4 \uC544\uB2D8", source: "evidence/literature/phase37/happy-prince.txt", pages: [{ id: "first-request", title: "\uCCAB \uBD80\uD0C1", source_lines: [[598, 645]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC655\uC790\uB294 \uBC14\uB290\uC9C8\uD558\uB294 \uC5B4\uBA38\uB2C8\uC640 \uC544\uD508 \uC544\uC774\uB97C \uBCF4\uACE0 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uAC00\uC838\uB2E4\uB2EC\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uAC00 \uC774\uC9D1\uD2B8\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uC774 \uAE30\uB2E4\uB9B0\uB2E4\uACE0 \uD558\uC790 \uC655\uC790\uB294 \uAC70\uB4ED \uBD88\uB800\uB2E4. \u201C\uC81C\uBE44\uC57C, \uC81C\uBE44\uC57C, \uC791\uC740 \uC81C\uBE44\uC57C. \uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uB7EC \uB0B4 \uC2EC\uBD80\uB984\uC744 \uD574 \uC8FC\uC9C0 \uC54A\uACA0\uB2C8?\u201D \uC81C\uBE44\uB294 \uCDA5\uC9C0\uB9CC \u201C\uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uBA70 \uC2EC\uBD80\uB984\uC744 \uD574 \uC904\uAC8C\u201D\uB77C\uACE0 \uD588\uB2E4.", question: "\uAC70\uB4ED \uBD80\uB974\uB294 \uC655\uC790\uC758 \uB9D0\uACFC \u201C\uD558\uB8FB\uBC24\u201D\uC774\uB77C\uB294 \uC81C\uBE44\uC758 \uB300\uB2F5\uC740 \uC5B4\uB5BB\uAC8C \uB4E4\uB9AC\uB098\uC694?" }, { id: "warmth", title: "\uCD94\uC6B4 \uBC24\uC758 \uB9D0", source_lines: [[673, 691]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC81C\uBE44\uB294 \uC5B4\uBA38\uB2C8\uC758 \uACE8\uBB34 \uACC1\uC5D0 \uB8E8\uBE44\uB97C \uB193\uACE0, \uC544\uC774\uC758 \uC774\uB9C8\uC5D0 \uB0A0\uAC2F\uC9D3\uC73C\uB85C \uBC14\uB78C\uC744 \uBCF4\uB0B4 \uC8FC\uC5C8\uB2E4. \uB3CC\uC544\uC628 \uC81C\uBE44\uAC00 \uB9D0\uD588\uB2E4. \u201C\uC774\uB807\uAC8C \uCD94\uC6B4\uB370, \uC9C0\uAE08\uC740 \uC544\uC8FC \uB530\uB73B\uD574.\u201D \uC655\uC790\uB294 \u201C\uC88B\uC740 \uC77C\uC744 \uD588\uAE30 \uB54C\uBB38\uC774\uB780\uB2E4\u201D\uB77C\uACE0 \uB2F5\uD588\uB2E4.", question: "\uCD94\uC6B4 \uBC24\uC778\uB370 \u201C\uB530\uB73B\uD574\u201D\uB77C\uACE0 \uD558\uB294 \uC81C\uBE44\uC758 \uB9D0\uC740 \uC5B4\uB5A4 \uB290\uB08C\uC744 \uC8FC\uB098\uC694?" }, { id: "second-night", title: "\uB450 \uBC88\uC9F8 \uBC24", source_lines: [[732, 757]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC655\uC790\uB294 \uCD94\uC704\uC640 \uBC30\uACE0\uD514 \uB54C\uBB38\uC5D0 \uAE00\uC744 \uB05D\uB0B4\uC9C0 \uBABB\uD558\uB294 \uCCAD\uB144\uC744 \uBCF4\uC558\uB2E4. \uC81C\uBE44\uB294 \uD558\uB8FB\uBC24 \uB354 \uBA38\uBB3C\uBA70 \uB8E8\uBE44\uB97C \uD558\uB098 \uB354 \uAC00\uC838\uB2E4\uC904\uC9C0 \uBB3C\uC5C8\uB2E4. \uC655\uC790\uB294 \uB8E8\uBE44\uAC00 \uC5C6\uB2E4\uBA70 \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4\uB97C \uCCAD\uB144\uC5D0\uAC8C \uC804\uD558\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uB294 \u201C\uC655\uC790\uC57C, \uADF8\uAC74 \uBABB \uD558\uACA0\uC5B4\u201D\uB77C\uACE0 \uB9D0\uD558\uBA70 \uC6B8\uAE30 \uC2DC\uC791\uD588\uB2E4.", question: "\uB8E8\uBE44\uB97C \uB354 \uAC00\uC838\uB2E4\uC904\uC9C0 \uBB3B\uB358 \uC81C\uBE44\uC758 \uB9D0\uC740 \uB208\uC758 \uBCF4\uC11D\uC744 \uBD80\uD0C1\uBC1B\uC740 \uB4A4 \uC5B4\uB5BB\uAC8C \uB2EC\uB77C\uC9C0\uB098\uC694?" }, { id: "words-of-request", title: "\uBD80\uD0C1\uC5D0\uC11C \uBA85\uB839\uC73C\uB85C", source_lines: [[748, 775]], kind: "\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40+\uC694\uC57D", text: "\u201C\uB0B4 \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4 \uD558\uB098\uB97C \uBE7C\uC11C \uCCAD\uB144\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uB834.\u201D \uC81C\uBE44\uAC00 \uBABB \uD558\uACA0\uB2E4\uACE0 \uD558\uC790 \uC655\uC790\uB294 \uB9D0\uD588\uB2E4. \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834.\u201D \uC81C\uBE44\uB294 \uC0AC\uD30C\uC774\uC5B4\uB97C \uC2DC\uB4E0 \uC81C\uBE44\uAF43 \uC704\uC5D0 \uB193\uC558\uB2E4. \uCCAD\uB144\uC740 \uC790\uAE30 \uAE00\uC744 \uC88B\uC544\uD558\uB294 \uC0AC\uB78C\uC774 \uBCF4\uB0B4 \uC900 \uAC83\uC774\uB77C \uC0DD\uAC01\uD588\uB2E4.", question: "\u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uC740 \uC55E\uC120 \uBD80\uD0C1\uACFC \uC5B4\uB5BB\uAC8C \uB2E4\uB974\uAC8C \uB4E4\uB9AC\uB098\uC694?" }, { id: "third-night", title: "\uB9C8\uC9C0\uB9C9 \uB208", source_lines: [[786, 833]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC81C\uBE44\uB294 \uC791\uBCC4\uD558\uB7EC \uC654\uB2E4. \uC655\uC790\uB294 \uC131\uB0E5\uC744 \uB5A8\uC5B4\uB728\uB9B0 \uC544\uC774\uC5D0\uAC8C \uB0A8\uC740 \uB208\uC758 \uBCF4\uC11D\uC744 \uC804\uD558\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uB294 \u201C\uADF8\uB7EC\uBA74 \uC544\uBB34\uAC83\uB3C4 \uBCFC \uC218 \uC5C6\uC796\uC544\u201D\uB77C\uACE0 \uD588\uB2E4. \uC655\uC790\uB294 \uB2E4\uC2DC \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uC774\uB77C\uACE0 \uB9D0\uD588\uB2E4. \uC81C\uBE44\uB294 \uC544\uC774\uC758 \uC190\uC5D0 \uBCF4\uC11D\uC744 \uC804\uD588\uB2E4. \uC544\uC774\uB294 \uADF8\uAC83\uC744 \uC720\uB9AC \uC870\uAC01\uC774\uB77C \uBD80\uB974\uBA70 \uC6C3\uACE0 \uB3CC\uC544\uAC14\uB2E4.", question: "\u201C\uC544\uBB34\uAC83\uB3C4 \uBCFC \uC218 \uC5C6\uC796\uC544\u201D\uB77C\uB294 \uB9D0\uACFC \uC544\uC774\uC758 \uC6C3\uC74C\uC744 \uD568\uAED8 \uC77D\uC73C\uBA74 \uC5B4\uB5A4 \uC0DD\uAC01\uC774 \uB4DC\uB098\uC694?" }, { id: "stay-or-go", title: "\uAC00\uB77C\uB294 \uB9D0\uACFC \uB0A8\uACA0\uB2E4\uB294 \uB9D0", source_lines: [[831, 841]], kind: "\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\u201C\uC774\uC81C \uB124\uAC00 \uC55E\uC744 \uBCFC \uC218 \uC5C6\uC73C\uB2C8, \uC5B8\uC81C\uB098 \uB124 \uACC1\uC5D0 \uC788\uC744\uAC8C.\u201D \uC81C\uBE44\uAC00 \uB9D0\uD588\uB2E4. \uC655\uC790\uB294 \uB2F5\uD588\uB2E4. \u201C\uC544\uB2C8\uC57C, \uC81C\uBE44\uC57C. \uB108\uB294 \uC774\uC9D1\uD2B8\uB85C \uAC00\uC57C \uD574.\u201D \uC81C\uBE44\uB294 \u201C\uB09C \uC5B8\uC81C\uB098 \uB124 \uACC1\uC5D0 \uC788\uC744\uAC8C\u201D\uB77C\uACE0 \uB9D0\uD558\uACE0 \uC655\uC790\uC758 \uBC1C\uCE58\uC5D0\uC11C \uC7A0\uB4E4\uC5C8\uB2E4.", question: "\uAC00\uB77C\uB294 \uC655\uC790\uC640 \uB0A8\uACA0\uB2E4\uB294 \uC81C\uBE44\uC758 \uB9D0\uC5D0\uC11C \uC11C\uB85C\uB97C \uC5B4\uB5BB\uAC8C \uC0DD\uAC01\uD558\uB294 \uAC83 \uAC19\uB098\uC694?" }, { id: "looking-and-listening", title: "\uB204\uAC00 \uBB34\uC5C7\uC744 \uBCFC\uAE4C", source_lines: [[844, 876]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uB2E4\uC74C \uB0A0 \uC81C\uBE44\uB294 \uB0AF\uC120 \uB098\uB77C\uC5D0\uC11C \uBCF8 \uC774\uC57C\uAE30\uB97C \uB4E4\uB824\uC8FC\uC5C8\uB2E4. \uC655\uC790\uB294 \uADF8\uBCF4\uB2E4 \uB354 \uB180\uB77C\uC6B4 \uAC83\uC740 \uC0AC\uB78C\uB4E4\uC758 \uAD34\uB85C\uC6C0\uC774\uB77C\uACE0 \uD588\uB2E4. \u201C\uB3C4\uC2DC\uB97C \uB0A0\uC544\uB2E4\uB2C8\uBA70 \uBB34\uC5C7\uC774 \uBCF4\uC774\uB294\uC9C0 \uB4E4\uB824\uC8FC\uB834.\u201D \uC81C\uBE44\uB294 \uB2E4\uB140\uC640\uC11C \uC790\uC2E0\uC774 \uBCF8 \uAC83\uC744 \uC655\uC790\uC5D0\uAC8C \uC774\uC57C\uAE30\uD588\uB2E4.", question: "\uC655\uC790\uAC00 \uC9C1\uC811 \uBCF4\uB358 \uB3C4\uC2DC\uB97C \uC774\uC81C \uC81C\uBE44\uC5D0\uAC8C \uB4E3\uB294\uB2E4\uB294 \uAC83\uC740 \uC5B4\uB5A4 \uCC28\uC774\uAC00 \uC788\uC744\uAE4C\uC694?" }, { id: "gold", title: "\uADF8 \uB4A4\uC758 \uAE08\uBC15", source_lines: [[879, 890]], kind: "\uC694\uC57D", text: "\uC655\uC790\uB294 \uBAB8\uC744 \uB36E\uC740 \uAE08\uBC15\uC744 \uD55C \uC7A5\uC529 \uB5BC\uC5B4 \uAC00\uB09C\uD55C \uC0AC\uB78C\uB4E4\uC5D0\uAC8C \uC8FC\uB77C\uACE0 \uD588\uB2E4. \uAE08\uBC15\uC774 \uC0AC\uB77C\uC9C4 \uC655\uC790\uB294 \uBE5B\uC744 \uC783\uACE0 \uD68C\uC0C9\uC774 \uB418\uC5C8\uB2E4. \uC544\uC774\uB4E4\uC740 \uBA39\uC744 \uBE75\uC774 \uC0DD\uACBC\uB2E4\uACE0 \uC678\uCCE4\uB2E4.", question: "\uC655\uC790\uB294 \uD68C\uC0C9\uC774 \uB418\uACE0 \uC544\uC774\uB4E4\uC5D0\uAC8C\uB294 \uBE75\uC774 \uC0DD\uACA8\uC694. \uB450 \uBCC0\uD654\uB97C \uD568\uAED8 \uBCF4\uBA74 \uC5B4\uB5A4 \uB290\uB08C\uC778\uAC00\uC694?" }, { id: "winter", title: "\uACA8\uC6B8\uC774 \uC628 \uB4A4", source_lines: [[893, 901]], kind: "\uC694\uC57D", text: "\uB208\uC774 \uB0B4\uB9AC\uACE0 \uC11C\uB9AC\uAC00 \uB0B4\uB838\uB2E4. \uC81C\uBE44\uB294 \uC810\uC810 \uCD94\uC6CC\uC84C\uC9C0\uB9CC \uC655\uC790\uB97C \uB5A0\uB098\uB824 \uD558\uC9C0 \uC54A\uC558\uB2E4. \uC11C\uC220\uC790\uB294 \uC81C\uBE44\uAC00 \uC655\uC790\uB97C \uB108\uBB34 \uC0AC\uB791\uD588\uAE30 \uB54C\uBB38\uC774\uB77C\uACE0 \uB9D0\uD55C\uB2E4.", question: "\uC11C\uC220\uC790\uAC00 \uC54C\uB824 \uC900 \uC81C\uBE44\uC758 \uB9C8\uC74C\uC744 \uC54C\uACE0 \uB098\uB2C8, \uC655\uC790 \uACC1\uC5D0 \uB0A8\uC558\uB358 \uD589\uB3D9\uC774 \uC5B4\uB5BB\uAC8C \uBCF4\uC774\uB098\uC694?" }, { id: "last-goodbye", title: "\uB2E4\uB974\uAC8C \uC54C\uC544\uB4E4\uC740 \uC778\uC0AC", source_lines: [[906, 930]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC81C\uBE44\uAC00 \uC655\uC790\uC758 \uC5B4\uAE68\uB85C \uB0A0\uC544\uC640 \uB9D0\uD588\uB2E4. \u201C\uC798 \uC788\uC5B4, \uC0AC\uB791\uD558\uB294 \uC655\uC790\uC57C. \uB124 \uC190\uC5D0 \uC785\uC744 \uB9DE\uCD94\uC5B4\uB3C4 \uB420\uAE4C?\u201D \uC655\uC790\uB294 \uB9D0\uD588\uB2E4. \u201C\uB4DC\uB514\uC5B4 \uC774\uC9D1\uD2B8\uB85C \uAC04\uB2E4\uB2C8 \uAE30\uC058\uAD6C\uB098. \uD558\uC9C0\uB9CC \uB0B4 \uC785\uC220\uC5D0 \uC785\uC744 \uB9DE\uCD94\uB834. \uB098\uB294 \uB108\uB97C \uC0AC\uB791\uD558\uB2C8\uAE4C.\u201D \uC81C\uBE44\uB294 \u201C\uC774\uC9D1\uD2B8\uB85C \uAC00\uB294 \uAC8C \uC544\uB2C8\uC57C. \uC8FD\uC74C\uC758 \uC9D1\uC73C\uB85C \uAC00\uB294 \uAC70\uC57C\u201D\uB77C\uACE0 \uD588\uB2E4. \uC81C\uBE44\uAC00 \uC655\uC790\uC758 \uBC1C\uCE58\uC5D0\uC11C \uC8FD\uC790 \uB3D9\uC0C1 \uC548\uC758 \uB0A9 \uC2EC\uC7A5\uC774 \uB450 \uC870\uAC01\uC73C\uB85C \uAC08\uB77C\uC84C\uB2E4.", question: "\uAC19\uC740 \uC791\uBCC4 \uC778\uC0AC\uB97C \uB450 \uC778\uBB3C\uC774 \uB2E4\uB974\uAC8C \uC54C\uC544\uB4E4\uC740 \uC7A5\uBA74\uC740 \uC5B4\uB5A4 \uB290\uB08C\uC744 \uC8FC\uB098\uC694?" }, { id: "mayor", title: "\uC2DC\uC7A5\uC774 \uBCF8 \uC655\uC790", source_lines: [[933, 961]], kind: "\uC694\uC57D+\uB300\uC0AC \uD604\uB300\uC5B4 \uC62E\uAE40", text: "\uC2DC\uC7A5\uC740 \uB8E8\uBE44\uB3C4 \uB208\uB3C4 \uAE08\uBE5B\uB3C4 \uC5C6\uC5B4\uC9C4 \uC655\uC790\uB97C \uBCF4\uBA70 \uAC70\uC9C0\uC640 \uB2E4\uB97C \uBC14 \uC5C6\uB2E4\uACE0 \uD588\uB2E4. \uC2DC\uC758\uC6D0\uB4E4\uC740 \uC2DC\uC7A5\uC758 \uB9D0\uC744 \uADF8\uB300\uB85C \uB530\uB77C \uD588\uB2E4. \uB300\uD559\uC758 \uBBF8\uC220 \uAD50\uC218\uB294 \uB9D0\uD588\uB2E4. \u201C\uC774\uC81C \uC544\uB984\uB2F5\uC9C0 \uC54A\uC73C\uB2C8 \uC4F8\uBAA8\uB3C4 \uC5C6\uC5B4.\u201D \uC0AC\uB78C\uB4E4\uC740 \uB3D9\uC0C1\uC744 \uB04C\uC5B4\uB0B4\uB838\uB2E4.", question: "\uC655\uC790\uAC00 \uBCF4\uC11D\uACFC \uAE08\uBC15\uC744 \uB0B4\uC900 \uC55E \uC7A5\uBA74\uC744 \uC77D\uC740 \uB4A4, \u201C\uC544\uB984\uB2F5\uC9C0 \uC54A\uC73C\uB2C8 \uC4F8\uBAA8\uB3C4 \uC5C6\uC5B4\u201D\uB77C\uB294 \uB9D0\uC740 \uC5B4\uB5BB\uAC8C \uB4E4\uB9AC\uB098\uC694?" }, { id: "quarrel", title: "\uB2E4\uC74C \uB3D9\uC0C1\uC740 \uB204\uAD6C\uC77C\uAE4C", source_lines: [[965, 974]], kind: "\uC694\uC57D", text: "\uB3D9\uC0C1\uC744 \uB179\uC778 \uB4A4 \uC2DC\uC7A5\uC740 \uC790\uAE30 \uB3D9\uC0C1\uC744 \uC138\uC6B0\uC790\uACE0 \uD588\uB2E4. \uC2DC\uC758\uC6D0\uB4E4\uB3C4 \uC800\uB9C8\uB2E4 \uC790\uAE30 \uB3D9\uC0C1\uC774\uC5B4\uC57C \uD55C\uB2E4\uACE0 \uB2E4\uD25C\uB2E4. \uC11C\uC220\uC790\uB294 \uB9C8\uC9C0\uB9C9\uC73C\uB85C \uB4E4\uC5C8\uC744 \uB54C\uB3C4 \uADF8\uB4E4\uC774 \uC5EC\uC804\uD788 \uB2E4\uD22C\uACE0 \uC788\uC5C8\uB2E4\uACE0 \uB9D0\uD55C\uB2E4.", question: "\uC2DC\uC7A5\uC758 \uB9D0\uC744 \uB530\uB77C \uD558\uB358 \uC2DC\uC758\uC6D0\uB4E4\uC774 \uC790\uAE30 \uB3D9\uC0C1\uC744 \uC138\uC6B0\uC790\uBA70 \uB2E4\uD22C\uB294 \uBAA8\uC2B5\uC740 \uC5B4\uB5BB\uAC8C \uBCF4\uC774\uB098\uC694?" }, { id: "precious", title: "\uB2E4\uB978 \uAE30\uC900\uC758 \uADC0\uC911\uD568", source_lines: [[977, 992]], kind: "\uC694\uC57D", text: "\uB179\uC9C0 \uC54A\uC740 \uB0A9 \uC2EC\uC7A5\uC740 \uC8FD\uC740 \uC81C\uBE44\uAC00 \uC788\uB358 \uC4F0\uB808\uAE30 \uB354\uBBF8\uC5D0 \uBC84\uB824\uC84C\uB2E4. \uC2E0\uC774 \uB3C4\uC2DC\uC5D0\uC11C \uAC00\uC7A5 \uADC0\uC911\uD55C \uB450 \uAC00\uC9C0\uB97C \uAC00\uC838\uC624\uB77C\uACE0 \uD558\uC790, \uCC9C\uC0AC\uB294 \uB0A9 \uC2EC\uC7A5\uACFC \uC8FD\uC740 \uC0C8\uB97C \uAC00\uC838\uAC14\uB2E4. \uC2E0\uC740 \uC62C\uBC14\uB974\uAC8C \uACE8\uB790\uB2E4\uACE0 \uB9D0\uD588\uB2E4.", question: "\uBC84\uB824\uC9C4 \uB0A9 \uC2EC\uC7A5\uACFC \uC8FD\uC740 \uC0C8\uAC00 \u201C\uAC00\uC7A5 \uADC0\uC911\uD55C\u201D \uAC83\uC73C\uB85C \uBF51\uD78C \uAE4C\uB2ED\uC744 \uC5B4\uB290 \uC7A5\uBA74\uC5D0\uC11C \uCC3E\uC744 \uC218 \uC788\uB098\uC694?" }], omissions: "\uC774\uAD6D \uD48D\uACBD\uC758 \uAE34 \uB098\uC5F4\xB7\uC77C\uBD80 \uC8FC\uBCC0 \uB300\uD654 \uC0DD\uB7B5. \uC0AC\uAC74\uC758 \uC55E\uB4A4 \uC5F0\uACB0\uC740 \uC694\uC57D\uC774\uBA70 \uC5F0\uC18D \uC9C1\uC5ED \uBC1C\uCDCC\uB77C\uACE0 \uD45C\uC2DC\uD558\uC9C0 \uC54A\uC74C. \uAE30\uC900 \uC6D0\uC791\uC758 \uC885\uAD50\uC801 \uACB0\uB9D0\uB3C4 \uC694\uC57D\uD558\uB418 \uD574\uC11D\uC758 \uC815\uB2F5\uC73C\uB85C \uAC15\uC694\uD558\uC9C0 \uC54A\uC74C.", context_rule: "\uACAA\uC74C/\uB2E4\uB974\uAC8C \uD568/\uACAA\uC9C0 \uC54A\uC74C\uC744 \uC774\uB825\uC73C\uB85C \uAD6C\uBD84. \uC774\uC9D1\uD2B8 \uC9C8\uBB38 \uACBD\uB85C\uB294 looking-and-listening\uC5D0 \uC5F0\uACB0. \uBAA8\uB4E0 \uACBD\uB85C\uC5D0 \uBAA8\uB4E0 \uB300\uBAA9 \uC811\uADFC." };
  function ue(e) {
    let t = le.pages[e];
    return t?.kind.includes("\uC62E\uAE40") ? [...t.text.matchAll(/“([^”]+)”/g)].map((i3, r2) => ({ page: e, quote: r2, text: i3[1] })) : [];
  }
  function Q(e) {
    if (!Number.isInteger(e?.page) || !Number.isInteger(e?.quote)) return null;
    let t = ue(e.page)[e.quote];
    return t ? { ...t, label: "\uC6D0\uC791 \uB300\uC0AC \xB7 \uD55C\uAD6D\uC5B4 \uC62E\uAE40", title: le.pages[e.page].title } : null;
  }
  function Se(e, t, i3, r2, a2) {
    return r2 === 3 && e.phase === "n1_context" ? de[a2] || de.swallow : r2 === 2 || r2 === 3 ? i3 : e.phase !== "n1_context" ? null : t === 1 ? { scene: "window", speaker: "\uB0B4\uAC00 \uBC14\uB77C\uBCF4\uB294 \uACF3", text: "\uC800 \uCC3D\uBB38 \uC548\uC5D0 \uBC14\uB290\uC9C8\uD558\uB294 \uC5B4\uBA38\uB2C8\uC640 \uB204\uC6CC \uC788\uB294 \uC544\uC774\uAC00 \uBCF4\uC778\uB2E4.", next: "\uACC1\uC758 \uC81C\uBE44\uC5D0\uAC8C \uC2DC\uC120 \uB3CC\uB9AC\uAE30" } : { scene: "swallow", speaker: t === 0 ? "\uB098, \uC655\uC790" : i3.speaker, text: i3.text, next: "\uC800 \uCC3D\uBB38 \uBC14\uB77C\uBCF4\uAE30" };
  }
  function Ie(e) {
    return e.ruby === 1 ? { present: true, text: "\uB0B4 \uCE7C\uC790\uB8E8\uC5D0\uB294 \uC544\uC9C1 \uB8E8\uBE44\uAC00 \uC788\uB2E4." } : { present: false, text: "\uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uC5D0\uAC8C \uBCF4\uB0C8\uB2E4." };
  }
  function Ae(e) {
    return e.eyes > 0 && !["reading", "utterance_preview"].includes(e.phase);
  }
  var D = { context: [{ scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC65C \uC6B8\uACE0 \uC788\uC5B4? \uB124 \uB208\uBB3C\uC5D0 \uB0B4\uAC00 \uD760\uBED1 \uC816\uC5C8\uC796\uC544.", note: "\uB098\uB294 \uB192\uC740 \uBC1B\uCE68\uB300 \uC704\uC5D0 \uC11C \uC788\uB2E4. \uBC1C\uC774 \uBD99\uC5B4 \uC788\uC5B4 \uC6C0\uC9C1\uC77C \uC218 \uC5C6\uB2E4.", next: "\uC81C\uBE44\uC5D0\uAC8C \uC800 \uC9D1 \uC774\uC57C\uAE30\uD558\uAE30", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [565, 593, 611, 614] }, { scene: "window", speaker: "\uB0B4\uAC00 \uBC14\uB77C\uBCF4\uB294 \uACF3", text: "\uC800 \uC9D1\uC5D0\uC11C \uC5B4\uBA38\uB2C8\uAC00 \uBC14\uB290\uC9C8\uD558\uACE0 \uC788\uB2E4. \uC5F4\uC774 \uB098\uB294 \uC544\uC774\uAC00 \uC624\uB80C\uC9C0\uB97C \uB2EC\uB77C\uBA70 \uC6B8\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uC5D0\uAC8C\uB294 \uAC15\uBB3C\uBC16\uC5D0 \uC5C6\uB2E4.", next: "\uC81C\uBE44\uC5D0\uAC8C \uBD80\uD0C1\uD560 \uB9D0 \uC0DD\uAC01\uD558\uAE30", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [601, 614] }, { scene: "swallow", speaker: "\uC81C\uBE44\uC5D0\uAC8C \uC774\uB807\uAC8C \uB9D0\uD560\uAE4C?", text: "\uC800 \uC9D1\uC758 \uC544\uC774\uAC00 \uC544\uD508\uB370, \uC5B4\uBA38\uB2C8\uB294 \uC904 \uAC83\uC774 \uC5C6\uB300. \uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC5B4\uBA38\uB2C8\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uACA0\uB2C8? \uB098\uB294 \uC6C0\uC9C1\uC77C \uC218 \uC5C6\uC5B4.", kind: "\uC6D0\uC791 \uBD80\uD0C1\uC744 \uC9E7\uAC8C \uC62E\uAE34 \uB300\uC0AC", sourceLines: [601, 614] }], acceptance: [{ scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC774\uC9D1\uD2B8\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uC774 \uB098\uB97C \uAE30\uB2E4\uB9AC\uACE0 \uC788\uC5B4.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [617, 624] }, { scene: "swallow", speaker: "\uB0B4\uAC00 \uB2E4\uC2DC \uD55C \uBD80\uD0C1", text: "\uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uBA70 \uB0B4 \uC2EC\uBD80\uB984\uC744 \uD574 \uC8FC\uACA0\uB2C8? \uC544\uC774\uB294 \uBAB9\uC2DC \uBAA9\uC774 \uB9C8\uB974\uACE0, \uC5B4\uBA38\uB2C8\uB294 \uC2AC\uD37C\uD558\uACE0 \uC788\uC5B4.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [627, 630] }, { scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC5EC\uAE30\uB294 \uBAB9\uC2DC \uCDA5\uC9C0\uB9CC, \uD558\uB8FB\uBC24 \uBA38\uBB3C\uBA70 \uB124 \uC2EC\uBD80\uB984\uC744 \uD574 \uC904\uAC8C.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [642, 645] }] };
  function Le(e, t, i3) {
    if (i3 === 3 && e.night === 1) {
      if (e.phase === "n1_context") return [de.swallow];
      if (e.phase === "n1_reply") return [D.acceptance[0]];
      if (e.phase === "acceptance") return [D.acceptance[2]];
    }
    return ![2, 3].includes(i3) || e.night !== 1 ? t : e.phase === "n1_context" ? D.context : e.phase === "acceptance" ? D.acceptance : e.phase === "return_response" ? [{ scene: "away", speaker: "\uB0B4\uAC00 \uBCF4\uB294 \uAC83", text: "\uC81C\uBE44\uAC00 \uB8E8\uBE44\uB97C \uBB3C\uACE0 \uC9C0\uBD95 \uB108\uBA38\uB85C \uB0A0\uC544\uAC14\uB2E4. \uB098\uB294 \uC774 \uC790\uB9AC\uC5D0\uC11C \uB3CC\uC544\uC624\uAE30\uB97C \uAE30\uB2E4\uB9B0\uB2E4.", next: "\uC81C\uBE44\uAC00 \uB3CC\uC544\uC624\uAE30\uB97C \uAE30\uB2E4\uB9AC\uAE30", kind: "\uC6D0\uC791 \uD589\uB3D9\uACFC \uC81C\uC791\uC9C4 \uAD00\uCC30 \uC5F0\uACB0", sourceLines: [651, 653] }, { scene: "swallow", speaker: "\uB0B4 \uACC1\uC73C\uB85C \uB3CC\uC544\uC628 \uC81C\uBE44", text: "\uC81C\uBE44\uAC00 \uB3CC\uC544\uC640 \uB0B4 \uACC1\uC5D0 \uC549\uB294\uB2E4.", kind: "\uC6D0\uC791 \uD589\uB3D9\uC758 1\uC778\uCE6D \uC62E\uAE40", sourceLines: [683, 686] }, ...t.slice(1)] : t;
  }
  var de = { swallow: { scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC65C \uC6B8\uACE0 \uC788\uC5B4? \uB124 \uB208\uBB3C\uC5D0 \uB0B4\uAC00 \uD760\uBED1 \uC816\uC5C8\uC796\uC544.", note: "\uB098\uB294 \uB192\uC740 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC11C \uC788\uB2E4. \uC800 \uC9D1\uC758 \uC544\uC774\uC5D0\uAC8C \uB3C4\uC6C0\uC774 \uD544\uC694\uD558\uB2E4.", sourceLines: [565, 601, 614] }, window: { ...D.context[1], next: void 0 }, ruby: { scene: "swallow", speaker: "\uB0B4\uAC00 \uD560 \uC218 \uC788\uB294 \uC77C", text: "\uB0B4 \uCE7C\uC790\uB8E8\uC5D0\uB294 \uB8E8\uBE44\uAC00 \uC788\uB2E4. \uD558\uC9C0\uB9CC \uBC1C\uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4, \uB0B4\uAC00 \uC9C1\uC811 \uC800 \uC9D1\uC73C\uB85C \uAC08 \uC218\uB294 \uC5C6\uB2E4.", sourceLines: [611, 614] } };
  function xt(e) {
    switch (e.phase) {
      case "acceptance":
        return e.night === 1 ? "n1_accept" : e.night === 2 ? "n2_accept" : e.eyes === 1 ? "n3_accept_one_eye" : "n3_accept_two_eyes";
      case "n3_context":
        return e.eyes === 1 ? "n3_context_after_delivery" : "n3_context_after_withdrawal";
      case "n3_request":
        return "n3_selected_request";
      case "eye_refusal":
        return e.eyes === 1 ? "eye_refusal_one" : "eye_refusal_two";
      case "utterance_preview":
        return "maintain_request";
      case "return_response":
        return e.night === 1 ? "n1_return" : e.night === 2 ? "n2_return" : `n3_return_${e.currentTarget}`;
      case "withdraw_response":
        return e.night === 2 ? "withdraw_n2" : e.eyes === 1 ? "withdraw_n3_one" : "withdraw_n3_two";
      case "closure_sighted":
        return e.closureReason;
      case "closure_blind":
        return "blind_stays";
      case "closure_response":
        return { ask_about_egypt: "sighted_ask_egypt", say_goodbye: "sighted_say_goodbye", ask_city_report: "blind_report", ask_leave_for_egypt: "blind_departure_request" }[e.closureAction];
      default:
        return e.phase;
    }
  }
  function V(e, t) {
    if (t.phase === "n1_reply") return [D.acceptance[0]];
    let i3 = e.entries.find((a2) => a2.id === xt(t));
    if (!i3) throw Error(`Missing manuscript: ${t.phase}`);
    return (i3.variants.find((a2) => Object.entries(a2.when).every(([o2, s]) => t[o2] === s))?.beats || i3.beats).map((a2) => ({ ...a2, text: a2.text.replaceAll("{recipient}", e.placeholders.recipient[t.currentTarget] || "").replaceAll("{egypt_story}", e.placeholders.egypt_story[t.night]) }));
  }
  function $e(e, t, i3) {
    if (e.eyes === 0) return null;
    if (e.night === 1 && e.ruby === 1 && (e.phase === "n1_context" && i3?.scene === "swallow" || ["n1_reply", "acceptance", "delivery_pending"].includes(e.phase))) return { file: "prince-ruby-before-v5.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uB0B4 \uCE7C\uC790\uB8E8\uC5D0 \uB0A8\uC544 \uC788\uB294 \uB8E8\uBE44\uB97C \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uC655\uC790\uC758 \uB208\uC73C\uB85C \uB0B4\uB824\uB2E4\uBCF8 \uAE08\uBE5B \uBAB8\uACFC \uCE7C\uC790\uB8E8\uC758 \uBD89\uC740 \uB8E8\uBE44. \uBC1C \uC55E \uBC1B\uCE68\uB300\uC5D0 \uC791\uC740 \uC81C\uBE44\uAC00 \uC549\uC544 \uC788\uB2E4.", detail: [0.34, 0.24, 0.4, 0.4] };
    if (e.phase === "n1_context" && i3?.scene === "window") return { file: "prince-window-observation-v3.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uAC00 \uC788\uB294 \uCC3D\uBB38\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uB192\uC740 \uACF3\uC5D0\uC11C \uC9C0\uBD95\uB4E4 \uB108\uBA38\uB85C \uBC14\uB77C\uBCF8 \uCC3D\uBB38. \uC5B4\uBA38\uB2C8\uAC00 \uBC14\uB290\uC9C8\uD558\uACE0 \uC544\uC774\uB294 \uCE68\uB300\uC5D0 \uB204\uC6CC \uC788\uB2E4.", detail: [0.46, 0.28, 0.21, 0.29] };
    if (!e.deliveries.some((o2) => o2.recipient === "writer") && t === 1 && (e.phase === "n2_context" || e.phase === "n3_context" && e.eyes === 2)) return { file: "prince-writer-observation-v1.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uCCAD\uB144\uC774 \uC788\uB294 \uB2E4\uB77D\uBC29\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uC9C0\uBD95\uB4E4 \uB108\uBA38 \uB2E4\uB77D\uBC29. \uCCAD\uB144\uC740 \uCC45\uC0C1\uC5D0 \uC5CE\uB4DC\uB824 \uC788\uACE0 \uD39C\uC744 \uB193\uC558\uB2E4. \uAF43\uC740 \uC2DC\uB4E4\uC5C8\uACE0 \uB09C\uB85C\uC5D0\uB294 \uBD88\uC774 \uC5C6\uB2E4.", detail: [0.28, 0.43, 0.2, 0.27] };
    if (!e.deliveries.some((o2) => o2.recipient === "matchgirl") && e.phase === "n3_context" && t === (e.eyes === 1 ? 1 : 2)) return { file: "prince-matchgirl-observation-v5.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uB9E8\uBC1C\uC778 \uC544\uC774\uC640 \uBB3C\uAC00\uC5D0 \uB5A8\uC5B4\uC9C4 \uC131\uB0E5\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: "\uB192\uC740 \uACF3\uC5D0\uC11C \uB0B4\uB824\uB2E4\uBCF8 \uC816\uC740 \uAC70\uB9AC. \uB9E8\uBC1C\uC778 \uC544\uC774\uAC00 \uC5BC\uAD74\uC5D0 \uC190\uC744 \uB300\uACE0 \uC11C \uC788\uACE0, \uBC1C\uCE58 \uBB3C\uAC00\uC5D0 \uC131\uB0E5\uC774 \uB5A8\uC5B4\uC838 \uC788\uB2E4.", detail: [0.47, 0.27, 0.5, 0.58] };
    if (e.ruby === 0 && i3 && (e.night > 1 || e.phase === "return_response")) {
      let o2 = i3.scene === "away";
      return { file: o2 ? "prince-ruby-away-v5.webp" : "prince-ruby-returned-v5.webp", detailLabel: "\uAC19\uC740 \uADF8\uB9BC\uC5D0\uC11C \uB8E8\uBE44\uB97C \uBCF4\uB0B8 \uB4A4\uC758 \uBE48 \uCE7C\uC790\uB8E8 \uC7A5\uC2DD\uC744 \uD655\uB300\uD55C \uBAA8\uC2B5\uC774\uC5D0\uC694.", alt: o2 ? "\uC655\uC790\uC758 \uB208\uC73C\uB85C \uB0B4\uB824\uB2E4\uBCF8 \uBE48 \uBC1B\uCE68\uB300\uC640 \uCE7C\uC790\uB8E8. \uC81C\uBE44\uB294 \uB5A0\uB0AC\uACE0 \uB465\uADFC \uAE08 \uC7A5\uC2DD \uC548\uC758 \uB8E8\uBE44\uB294 \uC5C6\uB2E4." : "\uC655\uC790\uC758 \uB208\uC73C\uB85C \uB0B4\uB824\uB2E4\uBCF8 \uBC1C \uC55E\uC758 \uC81C\uBE44. \uC81C\uBE44\uC758 \uBD80\uB9AC\uB294 \uBE44\uC5B4 \uC788\uACE0 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB3C4 \uC5C6\uB2E4.", detail: [0.34, 0.24, 0.4, 0.4] };
    }
    return null;
  }
  var Nt = { request: "\uD558\uB8FB\uBC24 \uB354 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30", finish_request: "\uC624\uB298 \uBD80\uD0C1 \uB9C8\uCE58\uAE30", target_writer: "\uCCAD\uB144\uC5D0\uAC8C \uC804\uD574 \uB2EC\uB77C\uACE0 \uD558\uAE30", target_matchgirl: "\uC544\uC774\uC5D0\uAC8C \uC804\uD574 \uB2EC\uB77C\uACE0 \uD558\uAE30", change_target: "\uC804\uD560 \uACF3 \uB2E4\uC2DC \uACE0\uB974\uAE30", maintain: "\uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uB294 \uBD80\uD0C1 \uC720\uC9C0\uD558\uAE30", withdraw: "\uB208\uC758 \uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1 \uAC70\uB450\uAE30", confirm: "\uC774\uB807\uAC8C \uB9D0\uD558\uAE30", change_choice: "\uBD80\uD0C1\uC744 \uB2E4\uC2DC \uC0DD\uAC01\uD558\uAE30", ask_about_egypt: "\uC774\uC9D1\uD2B8 \uC774\uC57C\uAE30\uB97C \uB4E4\uB824 \uB2EC\uB77C\uACE0 \uD558\uAE30", say_goodbye: "\uC798 \uAC00\uB77C\uACE0 \uC778\uC0AC\uD558\uAE30", ask_city_report: "\uB3C4\uC2DC\uC5D0\uC11C \uBCF8 \uC77C\uC744 \uB4E4\uB824 \uB2EC\uB77C\uACE0 \uD558\uAE30", ask_leave_for_egypt: "\uC774\uC9D1\uD2B8\uB85C \uAC00\uB77C\uACE0 \uB9D0\uD558\uAE30", read_original: "\uC791\uD488\uC5D0\uC11C\uB294 \uC5B4\uB5BB\uAC8C \uD588\uC744\uAE4C?", continue: "\uC774\uC5B4\uC11C \uB4E3\uAE30" };
  function Te(e) {
    return e === "prince-three-nights-prototype-v2" ? "\uBD80\uD0C1\uC744 \uB2E4\uC2DC \uC0DD\uAC01\uD558\uAE30\uB97C \uB204\uB974\uBA74 \uC4F0\uB358 \uAE00\uC740 \uC9C0\uC6CC\uC838\uC694." : "\uC4F4 \uAE00\uC740 \uADF8\uB300\uB85C \uB0A8\uC544\uC694. \uACE0\uB97C \uB73B\uC740 \uC544\uB798\uC5D0\uC11C \uC120\uD0DD\uD574\uC694.";
  }
  function Me(e, t, i3 = "prince-three-nights-prototype-v3") {
    if (t.phase === "utterance_preview" && i3 !== "prince-three-nights-prototype-v2") {
      if (e === "confirm") return "\uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uB294 \uB73B\uC73C\uB85C \uB9D0\uD558\uAE30";
      if (e === "change_choice") return "\uBD80\uD0C1 \uAC70\uB450\uAE30";
    }
    return e === "ask_stay" ? "\uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD558\uAE30" : e === "finish_request" && t.phase === "n1_reply" ? "\uBD80\uD0C1\uC744 \uAC70\uB450\uAE30" : e === "request" ? t.phase === "n3_request" ? "\uC774\uACF3\uC5D0 \uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uACE0 \uD558\uAE30" : t.night === 1 ? "\uD558\uB8FB\uBC24 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30" : "\uD558\uB8FB\uBC24 \uB354 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30" : e === "continue" && ["return_response", "withdraw_response"].includes(t.phase) ? t.night < 3 ? "\uB2E4\uC74C \uB0A0 \uBC24" : "\uADF8 \uBC24\uC774 \uC9C0\uB09C \uB4A4" : e === "continue" && t.phase === "delivery_pending" ? "\uC81C\uBE44\uAC00 \uB3CC\uC544\uC624\uAE30\uB97C \uAE30\uB2E4\uB9AC\uAE30" : e === "continue" && t.phase === "n2_eye_offer" ? "\uC81C\uBE44\uC758 \uB300\uB2F5 \uB4E3\uAE30" : Nt[e];
  }
  function Ue(e, t) {
    let i3 = { "first-request": 1, warmth: 1, "second-night": 2, "words-of-request": 2, "third-night": 3 }[e.id];
    if (e.id === "stay-or-go" && t.state.closureAction === "ask_leave_for_egypt" || e.id === "looking-and-listening" && ["ask_city_report", "ask_about_egypt"].includes(t.state.closureAction)) return "\uB0B4\uAC00 \uD55C \uB9D0\uACFC \uACAC\uC8FC\uC5B4 \uC77D\uAE30";
    if (e.id === "stay-or-go" && t.state.eyes === 0 && t.state.closureAction === "ask_city_report") return "\uB0B4\uAC00 \uB4E4\uC740 \uC81C\uBE44\uC758 \uB9D0\uACFC \uACAC\uC8FC\uC5B4 \uC77D\uAE30";
    if (!i3) return "\uC6D0\uC791\uC5D0\uC11C \uC774\uC5B4\uC9C0\uB294 \uC774\uC57C\uAE30";
    let r2 = t.state.history.find((o2) => o2.night === i3);
    if (!r2) return "\uB0B4 \uCCB4\uD5D8\uC5D0\uC11C\uB294 \uC774\uC5B4 \uAC00\uC9C0 \uC54A\uC740 \uBC24";
    let a2 = ["seamstress", "writer", "matchgirl"][i3 - 1];
    return r2.action === "D" && r2.target === a2 ? "\uAC19\uC740 \uACF3\uC5D0 \uBCF4\uC11D\uC744 \uBCF4\uB0B8 \uBC24 \xB7 \uB9D0\uACFC \uC804\uAC1C\uB294 \uACAC\uC8FC\uC5B4 \uC77D\uAE30" : "\uB0B4 \uC120\uD0DD\uACFC \uB2E4\uB974\uAC8C \uC774\uC5B4\uC9C4 \uC6D0\uC791\uC758 \uBC24";
  }
  function De(e) {
    let t = ["seamstress", "writer", "matchgirl"], i3 = e.state.history.find((r2) => r2.action !== "D" || r2.target !== t[r2.night - 1]);
    return i3 ? [0, 2, 4][i3.night - 1] : e.edition === "prince-three-nights-prototype-v4" ? 0 : ["ask_city_report", "ask_about_egypt"].includes(e.state.closureAction) ? 6 : 5;
  }
  function z(e) {
    return e.action === "D" ? "\uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uB294 \uBD80\uD0C1" : e.action === "K" ? "\uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1 \uAC70\uB450\uAE30" : "\uC624\uB298 \uBD80\uD0C1 \uB9C8\uCE58\uAE30";
  }
  function Oe(e, t) {
    if (e.id === "first-request" && t.events.some((o2) => o2.type === "ask_stay" || o2.type === "request" && t.edition === "prince-three-nights-prototype-v4")) return t.events.some((o2) => o2.type === "ask_stay") ? "\uB098\uB294 \uB2E4\uC2DC \uBD80\uD0C1\uD588\uC5B4\uC694. \uAC70\uB4ED \uBD80\uB974\uB294 \u201C\uC81C\uBE44\uC57C\u201D\uC640 \uC81C\uBE44\uC758 \u201C\uD558\uB8FB\uBC24\u201D\uC744 \uD568\uAED8 \uC77D\uC73C\uBA74 \uB450 \uC778\uBB3C\uC740 \uC11C\uB85C\uB97C \uC5B4\uB5BB\uAC8C \uB300\uD558\uB294 \uAC83 \uAC19\uB098\uC694?" : "\uB098\uB294 \uBD80\uD0C1\uC744 \uAC70\uB450\uC5C8\uC5B4\uC694. \uAC70\uB4ED \uBD80\uB974\uB294 \u201C\uC81C\uBE44\uC57C\u201D\uC640 \uC81C\uBE44\uC758 \u201C\uD558\uB8FB\uBC24\u201D\uC744 \uD568\uAED8 \uC77D\uC73C\uBA74 \uB450 \uC778\uBB3C\uC740 \uC11C\uB85C\uB97C \uC5B4\uB5BB\uAC8C \uB300\uD558\uB294 \uAC83 \uAC19\uB098\uC694?";
    let i3 = { "first-request": 1, warmth: 1, "second-night": 2, "words-of-request": 2, "third-night": 3 }[e.id], r2 = t.state.history.find((o2) => o2.night === i3);
    if (!r2) return e.question;
    if (r2.authored?.trim()) return e.id === "words-of-request" ? "\uC6D0\uC791\uC758 \uC655\uC790\uB294 \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uC774\uB77C\uACE0 \uD588\uC5B4\uC694. \uB0B4\uAC00 \uC4F4 \uB9D0\uACFC \uACAC\uC8FC\uBA74 \uC5B4\uB5BB\uAC8C \uB2E4\uB974\uAC8C \uB4E4\uB9AC\uB098\uC694?" : e.question;
    let a2 = r2.action === "D" ? "\uB098\uB294 \uBCF4\uC11D\uC744 \uC804\uD574 \uB2EC\uB77C\uACE0 \uD588\uC5B4\uC694." : r2.action === "K" ? "\uB098\uB294 \uB208\uC758 \uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1\uC744 \uAC70\uB450\uC5C8\uC5B4\uC694." : "\uB098\uB294 \uADF8 \uBC24\uC758 \uBD80\uD0C1\uC744 \uB9C8\uCCE4\uC5B4\uC694.";
    return e.id === "words-of-request" ? `${a2} \uC6D0\uC791\uC758 \u201C\uB0B4\uAC00 \uC2DC\uD0A4\uB294 \uB300\uB85C \uD558\uB834\u201D\uACFC \uB0B4 \uB9D0\uC740 \uC5B4\uB5BB\uAC8C \uB2E4\uB974\uAC8C \uB4E4\uB9AC\uB098\uC694?` : `${a2} ${e.question}`;
  }
  function Be(e, t, i3) {
    if (e.id === "stay-or-go" && t.state.eyes === 0 && t.state.closureAction === "ask_city_report") return `\uB0B4\uAC00 \uB4E4\uC740 \uC81C\uBE44\uC758 \uB9D0: ${V(i3, { ...t.state, phase: "closure_blind" }).find((s) => s.speaker === "\uC81C\uBE44").text}`;
    if (["stay-or-go", "looking-and-listening"].includes(e.id) && t.state.closureAction) {
      let o2 = V(i3, { ...t.state, phase: "closure_response" }).find((s) => s.speaker === "\uB098\uC758 \uB9D0");
      return o2 ? `\uB0B4\uAC00 \uD55C \uB9D0: ${o2.text}` : "";
    }
    let r2 = { "first-request": 1, warmth: 1, "second-night": 2, "words-of-request": 2, "third-night": 3 }[e.id], a2 = t.state.history.find((o2) => o2.night === r2);
    return a2 ? a2.authored?.trim() ? `\uB0B4\uAC00 \uC4F4 \uB9D0: ${a2.authored}
\uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B: ${z(a2)}` : a2.action === "K" && i3 ? `\uB0B4\uAC00 \uD55C \uB9D0: ${V(i3, { ...t.state, night: r2, currentTarget: a2.target, phase: "withdraw_response", eyes: 2 - t.state.history.filter((s) => s.night <= r2 && s.night > 1 && s.action === "D").length }).find((s) => s.speaker === "\uB098\uC758 \uB9D0").text}
\uB0B4\uAC00 \uACE0\uB978 \uD589\uB3D9: ${z(a2)}` : a2.action === "D" && r2 > 1 ? "\uB0B4\uAC00 \uC804\uD55C \uB9D0: \uC81C\uBE44\uC57C, \uB0B4 \uBD80\uD0C1\uB300\uB85C \uD574 \uC8FC\uB834." : `\uB0B4\uAC00 \uACE0\uB978 \uD589\uB3D9: ${a2.action === "F" ? "\uC624\uB298 \uBD80\uD0C1 \uB9C8\uCE58\uAE30" : a2.action === "K" ? "\uB208\uC758 \uBCF4\uC11D\uC744 \uB0B4\uB2EC\uB77C\uB294 \uBD80\uD0C1 \uAC70\uB450\uAE30" : "\uD558\uB8FB\uBC24 \uBA38\uBB3C\uB7EC \uB2EC\uB77C\uACE0 \uD558\uAE30"}` : "";
  }
  var pe = "prince-three-nights-prototype-v4";
  var ge = "prince-three-nights-prototype-v2";
  var je = (e) => [pe, ge, "prince-three-nights-prototype-v3"].includes(e);
  function F(e = crypto.randomUUID(), t = null, i3 = pe) {
    return { edition: i3, id: e, parentId: t, events: [], state: { phase: "n1_context", night: 1, ruby: 1, eyes: 2, agreedNights: 0, currentTarget: "seamstress", history: [], deliveries: [], draft: "", closureAction: null, closureReason: null, revision: 0 } };
  }
  function fe(e) {
    if (!je(e?.edition)) return [];
    let t = e.state;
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
  function ae(e, t, i3) {
    let r2 = `night-${e.night}`;
    if (e.history.some((a2) => a2.turnId === r2)) throw Error("Night already committed");
    if (e.history.push({ turnId: r2, night: e.night, action: t, target: t === "F" ? null : e.currentTarget, ...(i3 === ge ? t === "D" && e.draft : e.draft.trim()) ? { authored: e.draft } : {} }), t === "D") {
      let a2 = e.ruby ? "ruby" : "eye";
      a2 === "ruby" ? e.ruby-- : e.eyes--, e.deliveries.push({ turnId: r2, night: e.night, gem: a2, recipient: e.currentTarget });
    }
    e.draft = "";
  }
  function Rt(e) {
    e.night === 3 ? (e.closureReason = e.eyes === 0 ? "blind_stays" : "swallow_initiated_departure", e.phase = e.eyes === 0 ? "closure_blind" : "closure_sighted") : (e.night++, e.phase = `n${e.night}_context`, e.currentTarget = e.night === 2 ? "writer" : e.history.at(-1).action === "K" ? null : "matchgirl");
  }
  function Z(e, t) {
    if (!t || t.revision !== e.state.revision || !fe(e).includes(t.type) || t.type === "write" && (typeof t.value != "string" || t.value.length > 2e3)) return e;
    let i3 = structuredClone(e), r2 = i3.state;
    switch (t.type) {
      case "request":
        i3.edition === pe && r2.phase === "n1_context" ? r2.phase = "n1_reply" : (r2.agreedNights++, r2.phase = "acceptance");
        break;
      case "ask_stay":
        r2.agreedNights++, r2.phase = "acceptance";
        break;
      case "finish_request":
        ae(r2, "F", i3.edition), r2.currentTarget = null, r2.closureReason = "student_stop_request", r2.phase = "closure_sighted";
        break;
      case "target_writer":
      case "target_matchgirl":
        r2.currentTarget = t.type.slice(7), r2.phase = "n3_request";
        break;
      case "change_target":
        r2.currentTarget = null, r2.phase = "target_choice";
        break;
      case "maintain":
        r2.phase = "utterance_preview";
        break;
      case "write":
        r2.draft = t.value;
        break;
      case "change_choice":
        i3.edition === ge ? (r2.draft = "", r2.phase = "eye_refusal") : (ae(r2, "K", i3.edition), r2.phase = "withdraw_response");
        break;
      case "withdraw":
        ae(r2, "K", i3.edition), r2.phase = "withdraw_response";
        break;
      case "confirm":
        r2.phase = "delivery_pending";
        break;
      case "continue":
        r2.phase === "acceptance" ? r2.phase = r2.night === 1 ? "delivery_pending" : r2.night === 2 ? "n2_eye_offer" : "eye_refusal" : r2.phase === "n2_eye_offer" ? r2.phase = "eye_refusal" : r2.phase === "n3_context" ? r2.phase = "target_choice" : r2.phase === "delivery_pending" ? (ae(r2, "D", i3.edition), r2.phase = "return_response") : Rt(r2);
        break;
      case "ask_about_egypt":
      case "say_goodbye":
      case "ask_city_report":
      case "ask_leave_for_egypt":
        r2.closureAction = t.type, r2.phase = "closure_response";
        break;
      case "read_original":
        r2.phase = "reading";
        break;
    }
    return r2.revision++, i3.events.push({ type: t.type, revision: t.revision, ...t.type === "write" ? { value: t.value } : {} }), i3;
  }
  function ee(e) {
    try {
      if (!je(e?.edition) || typeof e.id != "string" || !e.id || e.id.length > 100 || !(e.parentId === null || typeof e.parentId == "string" && e.parentId && e.parentId.length <= 100 && e.parentId !== e.id) || !Array.isArray(e.events)) return null;
      let t = F(e.id, e.parentId);
      t.edition = e.edition;
      for (let i3 of e.events) {
        let r2 = Z(t, i3);
        if (r2 === t) return null;
        t = r2;
      }
      return JSON.stringify(t) === JSON.stringify(e) ? t : null;
    } catch {
      return null;
    }
  }
  function oe(e, t = crypto.randomUUID()) {
    if (!ee(e) || t === e.id || typeof t != "string" || !t || t.length > 100) return null;
    let i3 = F(t, e.id, e.edition);
    for (let r2 of e.events) if (i3 = Z(i3, r2), i3.state.phase === "n2_context") return i3;
    return null;
  }
  var Pt = ["n1_context", "n1_reply", "n2_context", "n3_context", "target_choice", "n3_request", "eye_refusal", "utterance_preview", "acceptance", "n2_eye_offer", "delivery_pending", "return_response", "withdraw_response", "closure_sighted", "closure_blind", "closure_response", "reading"];
  var O = (e) => !!(e && typeof e == "object" && !Array.isArray(e));
  var I = (e) => typeof e == "number" && Number.isFinite(e);
  var he = (e) => e === "seamstress" || e === "writer" || e === "matchgirl";
  var ye = (e) => e === void 0 || typeof e == "string";
  function Fe(e) {
    return O(e) && typeof e.phase == "string" && Pt.some((t) => t === e.phase) && ["night", "ruby", "eyes", "agreedNights", "revision"].every((t) => I(e[t])) && typeof e.draft == "string" && (e.currentTarget === null || he(e.currentTarget)) && (e.closureAction === null || typeof e.closureAction == "string") && (e.closureReason === null || typeof e.closureReason == "string") && Array.isArray(e.history) && e.history.every((t) => O(t) && typeof t.turnId == "string" && I(t.night) && (t.action === "D" || t.action === "K" || t.action === "F") && (t.target === null || he(t.target)) && ye(t.authored)) && Array.isArray(e.deliveries) && e.deliveries.every((t) => O(t) && typeof t.turnId == "string" && I(t.night) && typeof t.gem == "string" && he(t.recipient));
  }
  function qt(e) {
    return O(e) && I(e.beat) && I(e.page) && typeof e.reflection == "string" && (e.evidence === null || I(e.evidence)) && typeof e.completed == "boolean" && ye(e.firstLook) && ye(e.thoughtChange) && (e.firstRequestPresentation === void 0 || I(e.firstRequestPresentation)) && (e.evidenceMark == null || O(e.evidenceMark) && I(e.evidenceMark.page) && I(e.evidenceMark.quote)) && (e.entryReading === void 0 || O(e.entryReading) && typeof e.entryReading.version == "string" && I(e.entryReading.page) && typeof e.entryReading.note == "string" && typeof e.entryReading.entered == "boolean");
  }
  function Ct(e) {
    return O(e) && I(e.version) && I(e.revision) && typeof e.activeId == "string" && Array.isArray(e.attempts) && e.attempts.every((t) => O(t) && O(t.record) && typeof t.record.edition == "string" && typeof t.record.id == "string" && (t.record.parentId === null || typeof t.record.parentId == "string") && Array.isArray(t.record.events) && Fe(t.record.state) && qt(t.ui));
  }
  function B(e) {
    if (!Ct(e)) throw Error("\uC800\uC7A5\uB41C \uCCB4\uD5D8\uC744 \uC77D\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC6D0\uBCF8 \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB450\uC5C8\uC2B5\uB2C8\uB2E4.");
    return e;
  }
  function P(e) {
    let t = e.attempts.find((i3) => i3.record.id === e.activeId);
    if (!t) throw Error("\uCCB4\uD5D8\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC5B4\uC694.");
    return t;
  }
  function G(e) {
    let t = c(e);
    return { speaker: i2(t.speaker), text: i2(t.text), ...typeof t.scene == "string" ? { scene: t.scene } : {}, ...typeof t.note == "string" ? { note: t.note } : {}, ...typeof t.next == "string" ? { next: t.next } : {} };
  }
  function He(e, t) {
    let i3 = c(e), r2 = c(t), a2 = c(i3.placeholders), o2 = (s) => Object.fromEntries(Object.entries(c(s)).map(([u2, d]) => [u2, i2(d)]));
    return { manuscript: { entries: w(i3.entries, (s) => {
      let u2 = c(s);
      return { id: i2(u2.id), ...u2.beats === void 0 ? {} : { beats: w(u2.beats, G) }, variants: w(u2.variants, (d) => {
        let p = c(d);
        return { when: c(p.when), beats: w(p.beats, G) };
      }) };
    }), placeholders: { recipient: o2(a2.recipient), egypt_story: o2(a2.egypt_story) } }, reading: { omissions: i2(r2.omissions), pages: w(r2.pages, (s) => {
      let u2 = c(s);
      return { id: i2(u2.id), title: i2(u2.title), kind: i2(u2.kind), text: i2(u2.text), question: i2(u2.question) };
    }) } };
  }
  function Ke(e) {
    if (e === null) return null;
    let t = c(e);
    return { file: i2(t.file), alt: i2(t.alt), detailLabel: i2(t.detailLabel), detail: w(t.detail, f2) };
  }
  function me(e) {
    if (!Fe(e)) throw Error("\uCCB4\uD5D8 \uC790\uB8CC\uB97C \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
    return e;
  }
  var Et = ["request", "ask_stay", "finish_request", "target_writer", "target_matchgirl", "change_target", "maintain", "withdraw", "write", "confirm", "change_choice", "continue", "ask_about_egypt", "say_goodbye", "ask_city_report", "ask_leave_for_egypt", "read_original"];
  function Je(e) {
    let t = Et.find((i3) => i3 === e);
    if (!t) throw Error("\uCCB4\uD5D8\uC758 \uD589\uB3D9\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
    return t;
  }
  var n2 = n(RS(), 1);
  var X = n(Xf(), 1);
  function w2({ state: e, store: t, action: i3, children: r2, onClick: a2, allow: o2 = false, disabled: s = false, hidden: u2 = false, type: d = "button", className: p, pressed: h2 }) {
    return (0, n2.jsx)("button", { type: d, hidden: u2, "data-action": i3, disabled: s || !!(e.pending && !o2), className: p, "aria-pressed": h2, onClick: a2, children: r2 });
  }
  function Ge({ state: e, store: t }) {
    let i3 = e.pending;
    return (0, n2.jsx)("p", { id: "save-status", role: "status", children: i3 ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)("span", { children: i3.reason === "conflict" ? "\uB2E4\uB978 \uD0ED\uC5D0\uC11C \uAE30\uB85D\uC774 \uBC14\uB00C\uC5C8\uC5B4\uC694. \uC774 \uCC3D\uC758 \uAE00\uC744 \uB0B4\uB824\uBC1B\uC740 \uB4A4 \uC0C8\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694." : "\uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC774 \uCC3D\uC744 \uB2EB\uAE30 \uC804\uC5D0 \uB2E4\uC2DC \uC800\uC7A5\uD574 \uC8FC\uC138\uC694." }), (0, n2.jsx)(w2, { state: e, store: t, allow: true, action: "download-unsaved", onClick: () => t.download(), children: "\uAE00 \uB0B4\uB824\uBC1B\uAE30" }), i3.reason !== "conflict" ? (0, n2.jsx)(w2, { state: e, store: t, allow: true, action: "retry-save", onClick: () => {
      t.retrySave();
    }, children: "\uB2E4\uC2DC \uC800\uC7A5" }) : null] }) : e.notice });
  }
  function Xe(e) {
    e && (e.autofocus = true);
  }
  function H({ kind: e, title: t, children: i3, destructive: r2 = false, ...a2 }) {
    let o2 = (0, A.useRef)(null), s = (0, A.useRef)(false);
    return (0, A.useLayoutEffect)(() => {
      s.current = true;
      let u2 = o2.current, d = () => a2.store.close(e);
      return e === "synopsis" && window.addEventListener("hashchange", d), u2 && !u2.open && u2.showModal(), () => {
        s.current = false, e === "synopsis" && window.removeEventListener("hashchange", d), u2?.open && u2.close();
      };
    }, []), (0, Ve.createPortal)((0, n2.jsxs)("dialog", { ref: o2, id: e === "records" ? "records-dialog" : e === "delete" ? "delete-prince-records" : e === "synopsis" ? "work-synopsis" : void 0, className: e === "scene-detail" ? "scene-detail-dialog" : e === "synopsis" ? "work-synopsis" : void 0, "aria-labelledby": e === "records" ? "records-title" : `prince-${e}-title`, onClose: (u2) => {
      s.current && !u2.currentTarget.open && a2.store.close(e);
    }, children: [(0, n2.jsxs)("header", { children: [(0, n2.jsx)("h2", { id: e === "records" ? "records-title" : `prince-${e}-title`, tabIndex: -1, ref: r2 ? null : Xe, children: t }), (0, n2.jsx)("form", { method: "dialog", children: (0, n2.jsx)("button", { type: "submit", children: "\uB2EB\uAE30" }) })] }), a2.state.modals.at(-1) === e ? (0, n2.jsx)(Ge, { ...a2 }) : null, i3] }), document.body);
  }
  function We({ entry: e, store: t }) {
    return (0, n2.jsx)("ol", { className: "trace", children: t.trace(e).map((i3, r2) => (0, n2.jsx)("li", { children: i3 }, r2)) });
  }
  function Ye({ s: e }) {
    return (0, n2.jsxs)("details", { className: "inventory", children: [(0, n2.jsxs)("summary", { children: ["\uB0B4\uAC8C \uB0A8\uC740 \uBCF4\uC11D \xB7 \uB8E8\uBE44 ", e.ruby, "\uAC1C, \uC0AC\uD30C\uC774\uC5B4 ", e.eyes, "\uAC1C"] }), (0, n2.jsx)("p", { children: e.eyes > 0 ? "\uB098\uB294 \uC544\uC9C1 \uB3C4\uC2DC\uB97C \uBCFC \uC218 \uC788\uB2E4." : "\uB098\uB294 \uB3C4\uC2DC\uB97C \uBCFC \uC218 \uC5C6\uB2E4. \uC81C\uBE44\uAC00 \uB4E4\uB824\uC8FC\uB294 \uB9D0\uC744 \uB4E3\uB294\uB2E4." }), (0, n2.jsx)("ul", { children: e.deliveries.map((t) => (0, n2.jsxs)("li", { children: [t.night, "\uBC88\uC9F8 \uBC24 \xB7 ", t.gem === "ruby" ? "\uB8E8\uBE44" : "\uC0AC\uD30C\uC774\uC5B4", " \u2192", " ", { seamstress: "\uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", writer: "\uCCAD\uB144", matchgirl: "\uC131\uB0E5\uD314\uC774 \uC544\uC774" }[t.recipient]] }, t.turnId)) })] });
  }
  function Ze({ page: e, children: t }) {
    return (0, n2.jsxs)("article", { className: "source", children: [(0, n2.jsxs)("small", { children: ["\uC791\uD488\uC5D0\uC11C \xB7 ", e.kind.replace(/제작진\s*/g, "")] }), (0, n2.jsx)("h2", { children: e.title }), (0, n2.jsx)("p", { children: e.text }), t] });
  }
  function et({ page: e }) {
    return (0, n2.jsxs)("article", { className: "source entry-passage", children: [(0, n2.jsx)("small", { children: E.label }), (0, n2.jsx)("h2", { children: e.title }), e.paragraphs.map((t, i3) => (0, n2.jsx)("p", { children: t }, i3))] });
  }
  function tt() {
    return (0, n2.jsxs)("details", { className: "provenance", children: [(0, n2.jsx)("summary", { children: "\uC6D0\uC791 \uCD9C\uCC98\uC640 \uC0DD\uB7B5\uD55C \uBD80\uBD84" }), (0, n2.jsx)("p", { children: E.source }), (0, n2.jsx)("p", { children: E.omissions }), (0, n2.jsx)("a", { href: E.url, target: "_blank", rel: "noopener", children: "\uC601\uBB38 \uC6D0\uC791 \uC804\uCCB4 \uC77D\uAE30" })] });
  }
  function $t() {
    let e = c(roleFrameFor("prince-statue"));
    return (0, n2.jsxs)("div", { className: "first-reading-role-boundary", children: [(0, n2.jsxs)(u, { title: "\uC778\uBB3C\uC774 \uB418\uC5B4 \uC2DC\uC791\uD560 \uB54C, \uB0B4\uAC00 \uC544\uB294 \uAC83\uC740?", label: "\uC778\uBB3C\uC758 \uCC98\uC9C0", children: [(0, n2.jsx)("dl", { className: "role-briefing-facts", "data-role-briefing": true, children: [["known", "\uB0B4\uAC00 \uC544\uB294 \uC77C"], ["purpose", "\uD574 \uBCF4\uACE0 \uC2F6\uC740 \uC77C"], ["constraint", "\uAC78\uB9AC\uB294 \uAC83"]].map(([t, i3]) => (0, n2.jsxs)("div", { children: [(0, n2.jsx)("dt", { children: i3 }), (0, n2.jsx)("dd", { children: t ? i2(e[t]) : "" })] }, t)) }), (0, n2.jsx)("p", { className: "writing-help", children: "\uC6D0\uC791\uC5D0\uC11C \uC77D\uC740 \uC81C\uBE44\uC758 \uC18D\uB9C8\uC74C\uC740, \uC655\uC790\uAC00 \uC9C1\uC811 \uB4E4\uC740 \uB9D0\uACFC \uB2EC\uB77C\uC694." })] }), (0, n2.jsxs)(u, { title: "\uC544\uC9C1 \uBAA8\uB974\uB294 \uAC83\uACFC \uC55E\uB4A4 \uC0C1\uD669", label: "\uC7A5\uBA74\uC758 \uC0C1\uD669", children: [(0, n2.jsx)("p", { "data-role-unknown": true, children: i2(e.unknown) }), (0, n2.jsx)("p", { className: "small-note", children: "\uCCB4\uD5D8\uC744 \uC2DC\uC791\uD558\uB294 \uCC98\uC9C0\uB97C \uC815\uB9AC\uD55C \uC548\uB0B4\uC608\uC694. \uB2E4\uB978 \uB9D0\uC774\uB098 \uD589\uB3D9\uC744 \uC120\uD0DD\uD574\uB3C4 \uAD1C\uCC2E\uC544\uC694." })] })] });
  }
  function Tt(e) {
    let { state: t, store: i3 } = e, r2 = P(t.bundle), a2 = r2.ui.entryReading, o2 = (0, A.useRef)(false);
    if (!a2) return null;
    let s = E.pages.length, u2 = E.pages[a2.page], d = a2.page > 0 ? (0, n2.jsx)(w2, { ...e, action: "entry-previous", onClick: () => i3.changeEntry({ page: a2.page - 1 }), children: "\u2190 \uC55E \uB300\uBAA9" }) : null;
    return (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)("h1", { tabIndex: -1, children: a2.page < s ? "\uC655\uC790\uB97C \uB9CC\uB098\uAE30 \uC804\uC5D0" : "\uC77D\uACE0 \uB5A0\uC624\uB978 \uC0DD\uAC01" }), (0, n2.jsx)("p", { className: "entry-progress", children: a2.page < s ? `\uC6D0\uC791 \uB300\uBAA9 ${a2.page + 1} / ${s}` : "\uC774\uC81C \uC655\uC790\uC758 \uC790\uB9AC\uC5D0\uC11C \uC774\uC57C\uAE30\uB97C \uC2DC\uC791\uD574\uC694." }), u2 ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)(et, { page: u2 }), (0, n2.jsxs)("nav", { className: "actions", "aria-label": "\uCCAB \uC77D\uAE30 \uC774\uB3D9", children: [d, (0, n2.jsx)(w2, { ...e, action: "entry-next", onClick: () => i3.changeEntry({ page: a2.page + 1 }), children: a2.page < s - 1 ? "\uB2E4\uC74C \uB300\uBAA9 \u2192" : "\uC0DD\uAC01\uD574 \uBCF4\uAE30 \u2192" })] })] }) : (0, n2.jsxs)("form", { "aria-label": "\uCCB4\uD5D8 \uC804 \uC0DD\uAC01", onSubmit: (p) => {
      p.preventDefault(), !o2.current && !t.pending && i3.changeEntry({ entered: true });
    }, onKeyDown: (p) => {
      p.key === "Enter" && (p.nativeEvent.isComposing || o2.current) && p.preventDefault();
    }, children: [(0, n2.jsx)("p", { id: "entry-question", children: E.question }), (0, n2.jsx)($t, {}), (0, n2.jsx)("label", { htmlFor: "entry-note", children: "\uC9C0\uAE08 \uB5A0\uC624\uB978 \uC0DD\uAC01 \xB7 \uC4F0\uC9C0 \uC54A\uC544\uB3C4 \uAD1C\uCC2E\uC544\uC694." }), (0, n2.jsx)("textarea", { id: "entry-note", name: "initial-thought", maxLength: 2e3, value: P(t.pending?.bundle ?? t.bundle).ui.entryReading?.note ?? a2.note, "aria-describedby": "entry-question entry-save-help", onChange: (p) => i3.changeEntry({ note: p.currentTarget.value }), onCompositionStart: () => {
      o2.current = true;
    }, onCompositionEnd: () => {
      o2.current = false;
    }, onBlur: () => {
      o2.current = false;
    } }), (0, n2.jsx)("p", { className: "writing-help", id: "entry-save-help", children: "\uC774 \uAE30\uAE30\uC5D0\uB9CC \uC800\uC7A5\uB3FC\uC694. \uCCB4\uD5D8 \uB4A4\uC5D0 \uB2E4\uC2DC \uBCFC \uC218 \uC788\uC5B4\uC694." }), (0, n2.jsxs)("nav", { className: "actions", "aria-label": "\uCCAB \uC77D\uAE30 \uC774\uB3D9", children: [d, (0, n2.jsx)(w2, { ...e, type: "submit", action: "entry-start", children: "\uC655\uC790\uAC00 \uB418\uC5B4 \uC2DC\uC791\uD558\uAE30" })] })] }), (0, n2.jsx)(tt, {})] });
  }
  function Mt(e) {
    let { state: t, store: i3 } = e, r2 = i3.model(), { entry: a2, s: o2, index: s, beats: u2, view: d, departed: p, art: h2 } = r2, f3 = (0, A.useRef)(false), S = Ie(o2), L = o2.phase === "delivery_pending" ? { action: "D", authored: o2.draft } : o2.phase === "withdraw_response" ? o2.history.at(-1) : null, j2 = (m2) => m2 === "finish_request" ? o2.phase === "n1_reply" ? "\uBD80\uD0C1\uC744 \uAC70\uB450\uAE30" : o2.phase === "n1_context" && a2.ui.firstRequestPresentation === 3 ? "\uC9C0\uAE08\uC740 \uBD80\uD0C1\uD558\uC9C0 \uC54A\uAE30" : "\uBD80\uD0C1\uC744 \uADF8\uB9CC\uD558\uACE0 \uC791\uBCC4\uD558\uAE30" : o2.phase === "n1_context" && m2 === "request" ? "\uB8E8\uBE44\uB97C \uC804\uD574 \uB2EC\uB77C\uACE0 \uBD80\uD0C1\uD558\uAE30" : o2.night === 1 && o2.phase === "delivery_pending" && m2 === "continue" ? "\uB8E8\uBE44\uB97C \uBCF4\uB0B4\uACE0 \uC81C\uBE44 \uAE30\uB2E4\uB9AC\uAE30" : i2(Me(m2, o2, a2.record.edition)), te = h2 ? `${i3.production ? "../" : "/"}assets/scenes/${h2.file}` : i3.scene, K = h2?.alt || (["window", "away"].includes(d?.scene ?? "") ? "\uC81C\uBE44\uAC00 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uB3C4\uC2DC \uC9C0\uBD95 \uBD80\uBD84\uC744 \uD655\uB300\uD55C \uC0BD\uD654" : "\uB192\uC740 \uBC1B\uCE68\uB300\uC5D0\uC11C \uBC14\uB77C\uBCF4\uB294 \uBC24\uC758 \uB3C4\uC2DC\uC640 \uACC1\uC758 \uC81C\uBE44"), v = P(t.pending?.bundle ?? t.bundle).record.state.draft, q = (0, n2.jsxs)("div", { className: "actions", children: [s > 0 ? (0, n2.jsx)(w2, { ...e, action: "previous-beat", onClick: () => i3.changeUi({ beat: s - 1 }), children: o2.phase === "n1_context" ? s === 1 ? "\uCC98\uC74C \uC7A5\uBA74\uC73C\uB85C" : "\uCC3D\uBB38 \uB2E4\uC2DC \uBCF4\uAE30" : "\uC55E\uC758 \uB9D0" }) : null, s < u2.length - 1 ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)(w2, { ...e, action: "next-beat", onClick: () => i3.changeUi({ beat: s + 1 }), children: d?.next || "\uC774\uC5B4\uC11C \uB4E3\uAE30" }), o2.phase === "n1_context" && s === 0 ? (0, n2.jsx)(w2, { ...e, action: "look-swallow", onClick: () => i3.changeUi({ beat: u2.length - 1 }), children: "\uACC1\uC758 \uC81C\uBE44\uC5D0\uAC8C \uB9D0 \uAC78\uAE30" }) : null] }) : r2.actions.map((m2) => (0, X.createElement)(w2, { ...e, key: m2, action: m2, type: o2.phase === "utterance_preview" && m2 === "confirm" ? "submit" : "button", ...o2.phase === "utterance_preview" && m2 === "confirm" ? {} : { onClick: () => i3.command(m2, void 0, o2.phase === "utterance_preview" ? void 0 : o2.revision) } }, j2(m2)))] }, `${o2.phase}:${s}`), $ = (0, n2.jsxs)(n2.Fragment, { children: [d?.note ? (0, n2.jsx)("p", { className: "scene-note", children: d.note }) : null, o2.night === 1 && o2.phase === "acceptance" && a2.ui.firstRequestPresentation === 2 && s === 0 ? (0, n2.jsxs)("p", { className: "my-request", children: ["\uB0B4\uAC00 \uD55C \uBD80\uD0C1: ", D.context[2]?.text] }) : null, o2.phase === "acceptance" && o2.night === 1 && a2.ui.firstRequestPresentation === 3 ? (0, n2.jsx)("p", { className: "my-request", children: "\uB0B4\uAC00 \uD55C \uBD80\uD0C1: \uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uBA70 \uB0B4 \uC2EC\uBD80\uB984\uC744 \uD574 \uC8FC\uACA0\uB2C8?" }) : null, o2.phase === "n1_reply" ? (0, n2.jsx)("p", { className: "my-request", children: "\uB0B4\uAC00 \uD55C \uBD80\uD0C1: \uB8E8\uBE44\uB97C \uC800 \uC9D1\uC5D0 \uAC00\uC838\uB2E4\uC8FC\uACA0\uB2C8?" }) : null, (0, n2.jsx)("p", { className: "speaker", children: d?.speaker || (["utterance_preview", "n3_request"].includes(o2.phase) ? "\uC774\uB807\uAC8C \uB9D0\uD560\uAE4C?" : { \uB098: "\uB0B4\uAC00 \uBCF4\uACE0 \uB290\uB080 \uAC83", "\uB098\uC758 \uB9D0": "\uB0B4\uAC00 \uD55C \uB9D0" }[r2.beat.speaker] || r2.beat.speaker) }), (0, n2.jsx)("p", { className: "utterance", children: d?.text || r2.beat.text }), o2.night === 1 && o2.phase === "acceptance" && a2.ui.firstRequestPresentation === void 0 ? (() => {
      let m2 = t.data.manuscript.entries.find((J) => J.id === "n1_context")?.beats?.find((J) => J.speaker === "\uB098\uC758 \uB9D0");
      return m2 ? (0, n2.jsxs)("details", { className: "my-request", children: [(0, n2.jsx)("summary", { children: "\uB0B4\uAC00 \uD55C \uBD80\uD0C1" }), (0, n2.jsx)("p", { children: m2.text })] }) : null;
    })() : null, L?.authored?.trim() ? (0, n2.jsx)("p", { className: "my-words", children: `\uB0B4\uAC00 \uC4F4 \uB9D0: ${L.authored}
\uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B: ${z(L)}` }) : null, a2.ui.firstRequestPresentation === 3 && o2.phase === "n1_context" ? (0, n2.jsx)("div", { className: "observations", role: "group", "aria-label": "\uB0B4\uAC00 \uC0B4\uD3B4\uBCFC \uACF3", children: [["window", "\uC800 \uCC3D\uBB38 \uC0B4\uD53C\uAE30"], ["ruby", "\uB0B4\uAC00 \uD560 \uC218 \uC788\uB294 \uC77C \uC0B4\uD53C\uAE30"]].map(([m2, J]) => (0, X.createElement)(w2, { ...e, key: m2, action: "look-" + m2, pressed: a2.ui.firstLook === m2, onClick: () => {
      m2 && i3.changeUi({ firstLook: a2.ui.firstLook === m2 ? "swallow" : m2 });
    } }, J)) }) : null, o2.phase === "utterance_preview" && s === u2.length - 1 ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)("label", { htmlFor: "utterance-draft", children: "\uB0B4\uAC00 \uC4F8 \uB9D0 \xB7 \uC4F0\uC9C0 \uC54A\uC544\uB3C4 \uAD1C\uCC2E\uC544\uC694." }), (0, n2.jsx)("p", { className: "writing-help", id: "utterance-help", children: Te(a2.record.edition) }), (0, n2.jsx)("textarea", { id: "utterance-draft", name: "utterance", maxLength: 2e3, value: v, "aria-describedby": "utterance-help", onChange: (m2) => i3.command("write", m2.currentTarget.value), onCompositionStart: () => {
      f3.current = true;
    }, onCompositionEnd: () => {
      f3.current = false;
    }, onBlur: () => {
      f3.current = false;
    } }), (0, n2.jsx)("p", { className: "chosen-meaning", children: "\uB0B4\uAC00 \uACE0\uB978 \uB73B: \uBCF4\uC11D\uC744 \uBD80\uD0C1\uD558\uAC70\uB098, \uBD80\uD0C1\uC744 \uAC70\uB458 \uC218 \uC788\uC5B4\uC694." })] }) : null, q] });
    return (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsxs)("div", { className: "scene-heading", children: [(0, n2.jsxs)("span", { children: [o2.night, "\uBC88\uC9F8 \uBC24 \xB7 \uB098, \uC655\uC790"] }), (0, n2.jsx)(Ye, { s: o2 })] }), (0, n2.jsxs)("figure", { className: `scene${o2.eyes === 0 || p && !h2 ? " listening" : ""}${h2 ? " observation" : ""}`, "data-view": d?.scene || "swallow", children: [p && !h2 ? (0, n2.jsx)("p", { children: "\uC81C\uBE44\uAC00 \uC2DC\uC57C\uC5D0\uC11C \uBA40\uC5B4\uC9C4\uB2E4." }) : o2.eyes > 0 ? h2 ? (0, n2.jsx)("div", { className: "observation-frame", children: (0, n2.jsx)("img", { src: te, alt: K }) }) : ["window", "away"].includes(d?.scene ?? "") ? (0, n2.jsxs)("div", { className: "city-crop", children: [(0, n2.jsx)("img", { src: te, alt: K }), d?.scene === "window" ? (0, n2.jsx)("span", { className: "window-anchor", children: (0, n2.jsx)("span", { className: "window-cue", children: "\uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uAC00 \uC788\uB294 \uC9D1" }) }) : null] }) : (0, n2.jsx)("img", { src: te, alt: K }) : (0, n2.jsx)("p", { children: `\uC774\uC81C \uB3C4\uC2DC\uB97C \uBCFC \uC218 \uC5C6\uB2E4.
\uACC1\uC5D0 \uC788\uB294 \uC81C\uBE44\uC758 \uB9D0\uC744 \uB4E3\uB294\uB2E4.` }), o2.eyes > 0 && (!p || h2) ? (0, n2.jsxs)("figcaption", { className: "ruby-trace", "data-ruby": S.present ? "present" : "sent", children: [(0, n2.jsx)("span", { className: "ruby-mark", "aria-hidden": "true" }), (0, n2.jsx)("span", { children: S.text }), h2 ? (0, n2.jsx)(w2, { ...e, action: "scene-detail", className: "scene-detail", onClick: () => i3.open("scene-detail"), children: "\uADF8\uB9BC \uC790\uC138\uD788 \uBCF4\uAE30" }) : null] }) : null] }), (0, n2.jsx)("section", { className: "speech", "aria-label": "\uC9C0\uAE08 \uC624\uAC00\uB294 \uB9D0", tabIndex: -1, children: o2.phase === "utterance_preview" ? (0, n2.jsx)("form", { "aria-label": "\uB0B4\uAC00 \uC4F8 \uB9D0\uACFC \uD589\uB3D9", onSubmit: (m2) => {
      m2.preventDefault(), f3.current || i3.command("confirm");
    }, onKeyDown: (m2) => {
      m2.key === "Enter" && (m2.nativeEvent.isComposing || f3.current) && m2.preventDefault();
    }, children: $ }) : $ }), (0, n2.jsxs)("div", { className: "provenance", children: [(0, n2.jsx)("small", { children: "\uC791\uD488\uC5D0\uC11C \uCD9C\uBC1C\uD55C \uAC00\uC0C1 \uCCB4\uD5D8 \xB7 \uC6D0\uC791\uC758 \uB2E4\uC74C \uB300\uBAA9\uC740 \uCCB4\uD5D8 \uB4A4\uC5D0 \uD568\uAED8 \uC77D\uC5B4\uC694." }), i3.initial() ? (0, n2.jsx)(w2, { ...e, action: "entry-passages", onClick: () => i3.open("entry-passages"), children: "\uCC98\uC74C \uC77D\uC740 \uB300\uBAA9" }) : null] })] });
  }
  function nt({ entry: e, ...t }) {
    return (0, n2.jsxs)("section", { className: "record-tools", "data-record-tools": true, children: [(0, n2.jsx)("p", { children: "\uC774 \uAE30\uAE30\uC5D0 \uC800\uC7A5\uB3FC\uC694. \uAC19\uC740 \uAE30\uAE30\uB97C \uC4F0\uB294 \uB2E4\uB978 \uC0AC\uB78C\uB3C4 \uC774 \uAE30\uB85D\uC744 \uC5F4 \uC218 \uC788\uC5B4\uC694." }), (0, n2.jsxs)("div", { className: "actions", children: [(0, n2.jsx)(w2, { ...t, allow: true, action: "download-records", onClick: () => t.store.download(e?.record.id), children: e ? "\uC774 \uCCB4\uD5D8 \uAE00 \uB0B4\uB824\uBC1B\uAE30" : "\uBAA8\uB4E0 \uCCB4\uD5D8 \uAE00 \uB0B4\uB824\uBC1B\uAE30" }), (0, n2.jsx)(w2, { ...t, allow: true, action: "delete-records", onClick: () => t.store.open("delete"), children: "\uC138 \uBC24 \uAE30\uB85D \uBAA8\uB450 \uC9C0\uC6B0\uAE30" })] })] });
  }
  function Ut(e) {
    let { store: t, state: i3 } = e, r2 = t.readingModel(), { entry: a2, page: o2, parent: s, comparison: u2 } = r2, d = t.initial(a2), p = Q(a2.ui.evidenceMark), h2 = Object.entries(thoughtChanges).find(([f3]) => f3 === a2.ui.thoughtChange)?.[1];
    return (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsxs)("div", { className: "scene-heading", tabIndex: -1, children: [(0, n2.jsx)("h1", { children: "\uB0B4 \uB9D0 \uB4A4\uC5D0 \uB2E4\uC2DC \uC77D\uB294 \uC791\uD488" }), (0, n2.jsx)(w2, { ...e, action: "contents", onClick: () => t.open("contents"), children: "\uB2E4\uB978 \uB300\uBAA9" })] }), (0, n2.jsx)("p", { className: "reading-question", children: r2.question }), u2 ? (0, n2.jsx)(w2, { ...e, action: "compare-replay", onClick: () => t.open("compare"), children: "\uB450 \uBC88\uC9F8 \uBC24\uC758 \uB450 \uC120\uD0DD \uBE44\uAD50\uD558\uAE30" }) : null, d?.entered ? (0, n2.jsxs)("details", { className: "initial-thought", children: [(0, n2.jsx)("summary", { children: "\uCCB4\uD5D8 \uC804\uC5D0 \uB0A8\uAE34 \uC0DD\uAC01" }), (0, n2.jsx)("p", { className: "my-words", children: d.note || "\uAE00\uB85C \uB0A8\uAE34 \uC0DD\uAC01\uC740 \uC5C6\uC5B4\uC694." })] }) : null, a2.ui.completed ? null : (0, n2.jsx)("div", { className: "actions reading-action", children: (0, n2.jsx)(w2, { ...e, action: "reflection", onClick: () => t.open("writing"), children: a2.ui.reflection ? "\uC4F0\uB358 \uC0DD\uAC01 \uC774\uC5B4 \uC4F0\uAE30" : "\uC791\uD488\uC744 \uBCF4\uBA70 \uB0B4 \uC0DD\uAC01 \uC4F0\uAE30" }) }), (0, n2.jsxs)("div", { className: "reading-layout", children: [(0, n2.jsxs)("article", { className: "source", children: [(0, n2.jsx)("p", { className: "relation", children: Ue(o2, a2.record) }), (0, n2.jsxs)("small", { children: ["\uC791\uD488\uC5D0\uC11C \xB7 ", o2.kind.replace(/제작진\s*/g, "")] }), (0, n2.jsx)("h2", { children: o2.title }), (0, n2.jsx)("p", { children: o2.text }), (0, n2.jsxs)("nav", { className: "actions", children: [a2.ui.page > 0 ? (0, n2.jsxs)(w2, { ...e, action: "previous-page", onClick: () => t.changeUi({ page: a2.ui.page - 1 }), children: ["\u2190 ", i3.data.reading.pages[a2.ui.page - 1]?.title] }) : null, a2.ui.page < i3.data.reading.pages.length - 1 ? (0, n2.jsxs)(w2, { ...e, action: "next-page", onClick: () => t.changeUi({ page: a2.ui.page + 1 }), children: [i3.data.reading.pages[a2.ui.page + 1]?.title, " \u2192"] }) : null] })] }), (0, n2.jsxs)("aside", { className: "own", children: [(0, n2.jsx)("h2", { children: "\uB0B4 \uCCB4\uD5D8" }), (0, n2.jsx)("p", { className: "my-words", children: r2.own }), (0, n2.jsx)(We, { entry: a2, store: t }), (0, n2.jsx)(Ye, { s: a2.record.state })] })] }), a2.ui.completed ? (0, n2.jsxs)("section", { className: "result", children: [(0, n2.jsx)("h2", { children: "\uB0B4\uAC00 \uB0A8\uAE34 \uC0DD\uAC01" }), (0, n2.jsx)("p", { children: a2.ui.reflection || "\uAE00 \uB300\uC2E0 \uB9D0\uB85C \uC0DD\uAC01\uC744 \uB098\uB204\uC5C8\uC5B4\uC694." }), a2.ui.evidence !== null ? (0, n2.jsxs)("p", { children: ["\uD568\uAED8 \uC77D\uC740 \uB300\uBAA9:", " ", i3.data.reading.pages[a2.ui.evidence]?.title] }) : null, p ? (0, n2.jsxs)("p", { children: [p.label, "\uC5D0\uC11C \uC9DA\uC740 \uB9D0: \u201C", p.text, "\u201D"] }) : null, h2 ? (0, n2.jsxs)("p", { children: ["\uC77D\uACE0 \uB09C \uB0B4 \uC0DD\uAC01: ", h2] }) : null, oe(a2.record) ? (0, n2.jsx)(w2, { ...e, action: "retry-night", onClick: t.retryNight, children: "\uB450 \uBC88\uC9F8 \uBC24\uC5D0\uC11C \uB2E4\uB974\uAC8C \uB9D0\uD574 \uBCF4\uAE30" }) : null, s ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)("h2", { children: "\uB2E4\uC2DC \uB9D0\uD558\uAE30 \uC804\uC758 \uB0B4 \uCCB4\uD5D8" }), (0, n2.jsx)(We, { entry: s, store: t }), (0, n2.jsx)("p", { children: s.ui.reflection })] }) : null, t.production ? (0, n2.jsx)("a", { href: "../index.html#character-experience:happy-prince-v1/prince-swallow", children: "\uC81C\uBE44\uC758 \uC790\uB9AC\uC5D0\uC11C \uCCB4\uD5D8\uD558\uAE30" }) : null, (0, n2.jsx)(nt, { ...e, entry: a2 })] }) : null, (0, n2.jsxs)("details", { className: "provenance", children: [(0, n2.jsx)("summary", { children: "\uC6D0\uC791\uACFC \uCD9C\uCC98" }), (0, n2.jsx)("p", { children: i3.data.reading.omissions }), (0, n2.jsx)("p", { children: "Oscar Wilde, The Happy Prince. Project Gutenberg #902. \uCCB4\uD5D8\uC740 \uC6D0\uC791\uC5D0 \uC5C6\uB294 \uC120\uD0DD\xB7\uBC18\uC751\uC744 \uD3EC\uD568\uD558\uBA70 \uCC38\uACE0 \uBB38\uD5CC\uC774 \uC0AC\uAC74 \uC790\uCCB4\uB97C \uC785\uC99D\uD558\uC9C0\uB294 \uC54A\uC2B5\uB2C8\uB2E4." }), (0, n2.jsxs)("details", { children: [(0, n2.jsx)("summary", { children: "\uC81C\uC791\xB7\uC774\uBBF8\uC9C0 \uCC38\uACE0(\uAD50\uC0AC\uC6A9)" }), (0, n2.jsx)("p", { children: "\uC7A5\uBA74\uC740 \uAE30\uC874 AI \uC0DD\uC131 \uC801\uC6A9\uBCF8\uC744 \uC7AC\uC0AC\uC6A9\uD588\uC2B5\uB2C8\uB2E4. \uCC3D\uBB38\uC758 \uD45C\uC9C0\uB294 \uC704\uCE58\uB97C \uC9DA\uB294 \uC5F0\uCD9C\uC774\uBA70 \uBC29 \uC548\uC744 \uADF8\uB9B0 \uC0C8 \uC0BD\uD654\uB294 \uC544\uB2D9\uB2C8\uB2E4." }), (0, n2.jsx)("p", { children: "\uCCAB \uBD80\uD0C1\uC740 \uC6D0\uC791\uC758 \uBAA8\uC790 \uC124\uBA85\xB7\uB8E8\uBE44 \uBD80\uD0C1\xB7\uC774\uC9D1\uD2B8 \uB2F5\uBCC0\xB7\uC7AC\uBD80\uD0C1\xB7\uC218\uB77D\uC744 \uAC04\uCD94\uB838\uC2B5\uB2C8\uB2E4. \uC81C\uBE44\uAC00 \uACE8\uBB34 \uC606\uC5D0 \uB8E8\uBE44\uB97C \uB193\uACE0 \uBD80\uCC44\uC9C8\uD55C \uC77C\uC744 \uC655\uC790\uC5D0\uAC8C \uBCF4\uACE0\uD558\uB294 \uAD6C\uCCB4 \uB300\uC0AC\uB294 \uC6D0\uC791 \uD589\uB3D9\uC744 \uB300\uC0AC\uB85C \uAC01\uC0C9\uD55C \uAC83\uC785\uB2C8\uB2E4. \uC6D0\uC791\uC5D0 \uADF8\uB300\uB85C \uC2E4\uB9B0 \uB300\uC0AC\uAC00 \uC544\uB2D9\uB2C8\uB2E4." })] }), (0, n2.jsx)("a", { href: "https://www.gutenberg.org/files/902/902-h/902-h.htm", target: "_blank", rel: "noopener", children: "\uC0C8 \uD0ED\uC5D0\uC11C \uC601\uC5B4 \uC6D0\uC791 \uC804\uCCB4 \uBCF4\uAE30" })] })] });
  }
  function Dt(e) {
    let { store: t, state: i3 } = e, r2 = t.readingModel(), a2 = P(i3.pending?.bundle ?? i3.bundle).ui, { page: o2, entry: s } = r2, u2 = t.initial(), d = Q(a2.evidenceMark), p = ue(s.ui.page), h2 = (0, A.useRef)(false);
    return (0, n2.jsx)(H, { ...e, kind: "writing", title: "\uC791\uD488\uC744 \uBCF4\uBA70 \uB0B4 \uC0DD\uAC01 \uC4F0\uAE30", children: (0, n2.jsxs)("div", { className: "reading-layout", children: [(0, n2.jsxs)(Ze, { page: o2, children: [p.length ? (0, n2.jsxs)("details", { className: "evidence-quotes", children: [(0, n2.jsx)("summary", { children: "\uB300\uC0AC\uC5D0\uC11C \uADFC\uAC70 \uC9DA\uAE30" }), (0, n2.jsx)("p", { children: "\uB2E4\uB978 \uB9D0\uC744 \uC9DA\uC73C\uBA74 \uC55E\uC11C \uC9DA\uC740 \uB9D0\uC774 \uBC14\uB00C\uC5B4\uC694." }), p.map((f3) => (0, X.createElement)(w2, { ...e, key: f3.quote, action: "mark-evidence", pressed: d?.page === s.ui.page && d?.quote === f3.quote, onClick: () => t.changeUi({ evidence: s.ui.page, evidenceMark: { page: s.ui.page, quote: f3.quote } }, false) }, "\u201C", f3.text, "\u201D \uC9DA\uAE30"))] }) : null, (0, n2.jsx)("nav", { className: "actions", "aria-label": "\uAE00\uC744 \uC4F0\uBA70 \uC6D0\uC791 \uCABD \uB118\uAE30\uAE30", children: [[-1, "\u2190 \uC55E\uCABD", "writing-previous"], [1, "\uB4A4\uCABD \u2192", "writing-next"]].map(([f3, S, L]) => {
      let j2 = s.ui.page + Number(f3);
      return (0, X.createElement)(w2, { ...e, key: String(L), action: String(L), disabled: j2 < 0 || j2 >= i3.data.reading.pages.length, onClick: () => t.changeUi({ page: j2 }, false) }, S);
    }) })] }), (0, n2.jsxs)("section", { children: [(0, n2.jsx)("p", { className: "writing-question", id: "reflection-writing-focus", children: r2.question }), (0, n2.jsx)("p", { className: "draft-note", id: "reflection-writing-hint", children: reflectionWritingHint(!!u2?.entered) }), u2?.entered ? (0, n2.jsxs)("details", { className: "initial-thought", children: [(0, n2.jsx)("summary", { children: "\uCCB4\uD5D8 \uC804\uC5D0 \uB0A8\uAE34 \uB0B4 \uC0DD\uAC01" }), (0, n2.jsx)("p", { children: u2.note || "\uCC98\uC74C \uC0DD\uAC01\uC740 \uAE00\uB85C \uB0A8\uAE30\uC9C0 \uC54A\uC558\uC5B4\uC694." })] }) : null, r2.own ? (0, n2.jsx)("p", { className: "my-words", children: r2.own }) : null, (0, n2.jsxs)("label", { className: "evidence", children: [(0, n2.jsx)("input", { type: "checkbox", checked: a2.evidence === s.ui.page, onChange: (f3) => t.changeUi({ evidence: f3.currentTarget.checked ? s.ui.page : null, evidenceMark: null }, false) }), "\uC774 \uB300\uBAA9\uC744 \uADFC\uAC70\uB85C \uB0A8\uAE30\uAE30"] }), (0, n2.jsx)("p", { className: "my-words", "data-selected-evidence": true, role: "status", children: d ? `${d.label} \xB7 ${d.title} \xB7 \u201C${d.text}\u201D` : a2.evidence !== null ? `\uADFC\uAC70\uB85C \uACE0\uB978 \uB300\uBAA9: ${i3.data.reading.pages[a2.evidence]?.title} \xB7 ${i3.data.reading.pages[a2.evidence]?.kind}` : "\uC544\uC9C1 \uC9DA\uC740 \uB9D0\uC774 \uC5C6\uC5B4\uC694. \uD45C\uC2DC\uD558\uC9C0 \uC54A\uACE0 \uB9D0\uB85C \uC774\uC57C\uAE30\uD574\uB3C4 \uC88B\uC544\uC694." }), (0, n2.jsx)(w2, { ...e, action: "clear-evidence-mark", hidden: !d, onClick: () => t.changeUi({ evidenceMark: null }, false), children: "\uC9DA\uC740 \uB9D0 \uC9C0\uC6B0\uAE30" }), (0, n2.jsx)("label", { htmlFor: "reflection-draft", children: "\uB0B4 \uB290\uB08C\uACFC \uADF8 \uAE4C\uB2ED \xB7 \uB9D0\uB85C \uB098\uB204\uC5B4\uB3C4 \uC88B\uC544\uC694." }), (0, n2.jsx)("textarea", { id: "reflection-draft", name: "reflection", maxLength: 2e3, value: a2.reflection, "aria-describedby": "reflection-writing-focus reflection-writing-hint", onChange: (f3) => t.changeUi({ reflection: f3.currentTarget.value }, false), onCompositionStart: () => {
      h2.current = true;
    }, onCompositionEnd: () => {
      h2.current = false;
    }, onBlur: () => {
      h2.current = false;
    } }), (0, n2.jsxs)("fieldset", { "data-thought-change": true, children: [(0, n2.jsx)("legend", { children: "\uC6D0\uC791\uC744 \uC77D\uACE0 \uB09C \uB0B4 \uC0DD\uAC01 \xB7 \uC120\uD0DD" }), Object.entries(thoughtChanges).map(([f3, S]) => (0, n2.jsxs)("label", { className: "evidence", children: [(0, n2.jsx)("input", { type: "radio", name: "prince-thought-change", value: f3, checked: a2.thoughtChange === f3, onChange: () => t.changeUi({ thoughtChange: f3 }, false) }), S] }, f3)), (0, n2.jsx)(w2, { ...e, action: "clear-thought-change", onClick: () => t.changeUi({ thoughtChange: "" }, false), children: "\uC120\uD0DD \uC9C0\uC6B0\uAE30" })] }), (0, n2.jsx)(w2, { ...e, action: "finish", onClick: () => {
      !h2.current && t.changeUi({ completed: true }) && t.close("writing");
    }, children: "\uC0DD\uAC01 \uB0A8\uAE30\uACE0 \uB9C8\uCE58\uAE30" })] })] }) });
  }
  function Qe() {
    let e = workReadingRoutes["happy-prince-v1"];
    return (0, n2.jsxs)("details", { className: "work-reading-route", children: [(0, n2.jsx)("summary", { children: "\uCC45\uC73C\uB85C \uB354 \uC77D\uACE0 \uC2F6\uB2E4\uBA74" }), (0, n2.jsx)("p", { children: "\uC774 \uC571\uC5D0\uC11C\uB294 \uC804\uCCB4 \uC904\uAC70\uB9AC\uC640 \uACE0\uB978 \uB300\uBAA9\uC744 \uC77D\uC5B4\uC694. \uC791\uD488 \uC804\uBB38\uC744 \uBAA8\uB450 \uC2E3\uC9C0\uB294 \uC54A\uC558\uC5B4\uC694." }), (0, n2.jsx)("p", { children: e.next }), (0, n2.jsxs)("p", { children: ["\uD559\uAD50\uB098 \uB3C4\uC11C\uAD00\uC5D0\uC11C ", (0, n2.jsx)("strong", { children: e.book }), "\uC744 \uCC3E\uC544\uBCF4\uC138\uC694. ", e.bookNote] }), (0, n2.jsxs)("details", { children: [(0, n2.jsx)("summary", { children: "\uC571\uC774 \uCC38\uACE0\uD55C \uC6D0\uBB38 \uC790\uB8CC" }), (0, n2.jsx)("p", { children: e.sourceNote }), (0, n2.jsxs)("a", { href: e.url, target: "_blank", rel: "noopener noreferrer", children: ["\uC0C8 \uD0ED\uC5D0\uC11C ", e.sourceLabel, " \uBCF4\uAE30"] }), (0, n2.jsx)("p", { children: "\uC778\uD130\uB137 \uC5F0\uACB0\uC774 \uD544\uC694\uD574\uC694. \uC790\uB8CC\uB97C \uC5F4\uC5C8\uB2E4\uACE0 \uB3C5\uC11C\uB97C \uB9C8\uCE5C \uAC83\uC73C\uB85C \uAE30\uB85D\uD558\uC9C0 \uC54A\uC544\uC694." })] })] });
  }
  function Ot({ kind: e, ...t }) {
    let { store: i3, state: r2 } = t, a2 = P(r2.bundle);
    if (e === "writing") return (0, n2.jsx)(Dt, { ...t });
    if (e === "records") return (0, n2.jsx)(H, { ...t, kind: e, title: "\uB0B4 \uCCB4\uD5D8", children: (0, n2.jsxs)("div", { id: "records-list", children: [r2.cleared ? (0, n2.jsx)("p", { children: "\uB0A8\uC544 \uC788\uB294 \uC138 \uBC24 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694." }) : (0, n2.jsxs)(n2.Fragment, { children: [r2.bundle.attempts.map((s, u2) => (0, X.createElement)(w2, { ...t, key: s.record.id, action: "record-" + u2, onClick: () => i3.selectRecord(s.record.id) }, u2 + 1, "\uBC88\uC9F8 \uCCB4\uD5D8 \xB7", " ", s.ui.entryReading && !s.ui.entryReading.entered ? "\uCCB4\uD5D8 \uC804 \uC6D0\uC791 \uC77D\uB294 \uC911" : s.ui.completed ? "\uC0DD\uAC01 \uB0A8\uAE40" : s.record.state.phase === "reading" ? "\uC791\uD488 \uC77D\uB294 \uC911" : `${s.record.state.night}\uBC88\uC9F8 \uBC24`)), (0, n2.jsx)(nt, { ...t })] }), (0, n2.jsx)(w2, { ...t, action: "new", onClick: i3.startNew, children: "\uCC98\uC74C\uBD80\uD130 \uC0C8 \uCCB4\uD5D8" })] }) });
    if (e === "delete") return (0, n2.jsxs)(H, { ...t, kind: e, title: "\uC138 \uBC24 \uAE30\uB85D\uC744 \uC774 \uAE30\uAE30\uC5D0\uC11C \uBAA8\uB450 \uC9C0\uC6B8\uAE4C\uC694?", destructive: true, children: [(0, n2.jsxs)("p", { children: ["\uC774 \uAE30\uAE30\uC5D0 \uB0A8\uAE34 \uC655\uC790\uC758 \uC138 \uBC24 \uB300\uC0AC\uC640 \uC0DD\uAC01\uC744 \uBAA8\uB450 \uC9C0\uC6CC\uC694. \uC9C0\uC6B0\uBA74 \uB418\uB3CC\uB9B4 \uC218 \uC5C6\uC5B4\uC694. \uB2E4\uB978 \uC778\uBB3C\uC758 \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB0A8\uC544\uC694.", i3.hasOldPrince() ? " \uC608\uC804\uC5D0 \uD55C \uC655\uC790 \uCCB4\uD5D8\uC740 \uC804\uCCB4 \uAE30\uB85D\uC5D0\uC11C \uB530\uB85C \uC9C0\uC6B8 \uC218 \uC788\uC5B4\uC694." : ""] }), (0, n2.jsx)("p", { role: "status", children: r2.deleteError }), (0, n2.jsxs)("div", { className: "actions", children: [(0, n2.jsx)("button", { type: "button", ref: Xe, "data-action": "cancel-delete", onClick: () => i3.close("delete"), children: "\uCDE8\uC18C" }), (0, n2.jsx)(w2, { ...t, allow: true, action: "confirm-delete", onClick: i3.deleteRecords, children: "\uBAA8\uB4E0 \uC138 \uBC24 \uAE30\uB85D \uC9C0\uC6B0\uAE30" })] })] });
    if (e === "entry-passages") {
      let s = i3.initial();
      return (0, n2.jsxs)(H, { ...t, kind: e, title: "\uCC98\uC74C \uC77D\uC740 \uB300\uBAA9", children: [E.pages.map((u2, d) => (0, n2.jsx)(et, { page: u2 }, d)), s?.note ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)("h3", { children: "\uCCB4\uD5D8 \uC804\uC5D0 \uB0A8\uAE34 \uC0DD\uAC01" }), (0, n2.jsx)("p", { className: "my-words", children: s.note })] }) : null, (0, n2.jsx)(tt, {})] });
    }
    if (e === "contents") return (0, n2.jsxs)(H, { ...t, kind: e, title: "\uC791\uD488 \uB300\uBAA9 \uACE0\uB974\uAE30", children: [(0, n2.jsx)("nav", { className: "contents", children: r2.data.reading.pages.map((s, u2) => (0, X.createElement)(w2, { ...t, key: s.id, action: "page-" + u2, onClick: () => {
      i3.changeUi({ page: u2 }) && i3.close(e);
    } }, s.title)) }), (0, n2.jsx)(Qe, {})] });
    if (e === "compare") {
      let s = i3.readingModel(), u2 = s.comparison;
      if (!u2) return null;
      let d = r2.data.reading.pages.find((p) => p.id === "second-night");
      return (0, n2.jsxs)(H, { ...t, kind: e, title: "\uB450 \uBC88\uC9F8 \uBC24\uC758 \uB450 \uC120\uD0DD", children: [(0, n2.jsxs)("p", { children: ["\uAC19\uC740 \uCD9C\uBC1C \uC0C1\uD669 \xB7 \uB8E8\uBE44 ", u2.start.ruby, "\uAC1C, \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4 ", u2.start.eyes, "\uAC1C. \uCCAB\uB0A0\uC758 \uB8E8\uBE44\uB294 \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774\uC5D0\uAC8C \uBCF4\uB0C8\uACE0, \uB0B4 \uBC1C\uC740 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4\uC694."] }), (0, n2.jsx)("div", { className: "reading-layout", children: [{ label: "\uC55E\uC120 \uCCB4\uD5D8", path: u2.before }, { label: "\uB2E4\uC2DC \uD55C \uCCB4\uD5D8", path: u2.after }].map(({ label: p, path: h2 }) => (0, n2.jsxs)("section", { className: "own", children: [(0, n2.jsx)("h3", { children: p }), (0, n2.jsxs)("p", { children: ["\uB0B4\uAC00 \uACE0\uB978 \uB73B: ", z(h2.turn)] }), h2.turn.authored ? (0, n2.jsxs)("p", { className: "my-words", children: ["\uB0B4\uAC00 \uC4F4 \uB9D0: ", h2.turn.authored] }) : null, (0, n2.jsxs)("p", { children: ["\uADF8 \uC120\uD0DD \uB4A4 \xB7 \uB8E8\uBE44 ", h2.result.ruby, "\uAC1C, \uB208\uC758 \uC0AC\uD30C\uC774\uC5B4", " ", h2.result.eyes, "\uAC1C"] }), (0, n2.jsx)("p", { children: h2.result.deliveries.find((f3) => f3.night === 2) ? "\uCCAD\uB144\uC5D0\uAC8C \uC0AC\uD30C\uC774\uC5B4\uB97C \uBCF4\uB0C8\uC5B4\uC694." : "\uC774\uBC88 \uC120\uD0DD\uC5D0\uC11C\uB294 \uCCAD\uB144\uC5D0\uAC8C \uBCF4\uC11D\uC744 \uBCF4\uB0B4\uC9C0 \uC54A\uC558\uC5B4\uC694." }), (0, n2.jsxs)("details", { children: [(0, n2.jsx)("summary", { children: "\uC774 \uC120\uD0DD\uC5D0 \uC774\uC5B4\uC9C4 \uBC18\uC751" }), w(V(r2.data.manuscript, h2.result), G).map((f3, S) => (0, n2.jsxs)("p", { children: [f3.speaker, ": ", f3.text] }, S))] })] }, p)) }), (0, n2.jsx)("p", { className: "replay-unchanged", children: "\uB450 \uC120\uD0DD \uB4A4\uC5D0\uB3C4 \uB098\uB294 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4 \uC9C1\uC811 \uAC08 \uC218 \uC5C6\uC5B4\uC694." }), (0, n2.jsx)("p", { children: u2.sameAction ? "\uAC19\uC740 \uB73B\uC744 \uACE8\uB790\uC5B4\uC694. \uC9C1\uC811 \uC4F4 \uB9D0\uC774\uB098 \uADF8 \uAE4C\uB2ED\uC740 \uB2EC\uB790\uB098\uC694?" : "\uBD80\uD0C1\uC744 \uBC14\uAFB8\uB2C8 \uBB34\uC5C7\uC774 \uB2EC\uB77C\uC9C0\uACE0, \uBB34\uC5C7\uC740 \uADF8\uB300\uB85C \uB0A8\uC558\uB098\uC694?" }), d ? (0, n2.jsx)(Ze, { page: d }) : null, (0, n2.jsx)("p", { className: "provenance", children: "\uB450 \uBC88\uC9F8 \uBC24\uC758 \uC120\uD0DD \uC9C1\uD6C4\uB97C \uBE44\uAD50\uD574\uC694. \uADF8 \uB4A4\uC5D0 \uD55C \uC120\uD0DD\uAE4C\uC9C0 \uD55C \uBC88\uC5D0 \uBC14\uAFBC \uD6A8\uACFC\uB85C \uBCF4\uC9C0\uB294 \uC54A\uC544\uC694." })] });
    }
    if (e === "scene-detail") {
      let s = i3.model(), u2 = s.art;
      if (!u2) return null;
      let [d = 0, p = 0, h2 = 1, f3 = 1] = u2.detail;
      return (0, n2.jsxs)(H, { ...t, kind: e, title: "\uADF8\uB9BC \uC790\uC138\uD788 \uBCF4\uAE30", children: [(0, n2.jsx)("p", { children: u2.detailLabel }), (0, n2.jsx)("figure", { className: "observation-closeup", style: { aspectRatio: String(1672 * h2 / (941 * f3)) }, children: (0, n2.jsx)("img", { src: `${i3.production ? "../" : "/"}assets/scenes/${u2.file}`, alt: u2.alt, style: { width: `${100 / h2}%`, height: `${100 / f3}%`, left: `${-100 * d / h2}%`, top: `${-100 * p / f3}%` } }) })] });
    }
    if (e === "synopsis") {
      let s = workIntroductions["happy-prince-v1"];
      return (0, n2.jsx)(H, { ...t, kind: e, title: s.title + " \xB7 \uC904\uAC70\uB9AC", children: (0, n2.jsxs)("article", { children: [(0, n2.jsx)("p", { children: "\uC904\uAC70\uB9AC\uB294 \uCCB4\uD5D8\uC744 \uB9C8\uCE5C \uB4A4 \uC77D\uC5B4\uB3C4 \uC88B\uC544\uC694." }), (0, n2.jsx)("p", { className: "synopsis-scope", children: s.scope }), s.parts.map((u2, d) => (0, n2.jsxs)("section", { children: [(0, n2.jsx)("h3", { children: u2.title }), (0, n2.jsx)("p", { children: u2.text })] }, d)), (0, n2.jsxs)("footer", { children: [(0, n2.jsx)("p", { children: "\uC6D0\uC791 \uC694\uC57D" }), (0, n2.jsx)("p", { children: s.source }), (0, n2.jsx)(Qe, {})] })] }) });
    }
    return e;
  }
  function we({ store: e, disabled: t }) {
    return (0, n2.jsxs)("header", { className: "top", children: [(0, n2.jsx)("span", { children: "\uD589\uBCF5\uD55C \uC655\uC790 \xB7 \uC138 \uBC24" }), e.production ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)("a", { href: "../index.html#solo", children: "\uCC45\uC7A5\uC73C\uB85C" }), (0, n2.jsx)("a", { href: "../index.html#records", children: "\uC804\uCCB4 \uAE30\uB85D" })] }) : (0, n2.jsx)("small", { children: "\uB0B4\uBD80 \uAC80\uD1A0\uC6A9 \xB7 \uBCF8\uD3B8 \uBBF8\uC801\uC6A9" }), (0, n2.jsxs)("div", { className: "reference-tools", children: [(0, n2.jsx)("button", { id: "synopsis", type: "button", disabled: e.getSnapshot().kind !== "ready", "aria-haspopup": "dialog", onClick: () => e.open("synopsis"), children: "\uC904\uAC70\uB9AC \uC77D\uAE30" }), (0, n2.jsx)("button", { id: "records", type: "button", disabled: t, onClick: () => e.open("records"), children: "\uB0B4 \uCCB4\uD5D8" })] })] });
  }
  function rt({ store: e }) {
    let t = (0, A.useSyncExternalStore)(e.subscribe, e.getSnapshot), i3 = (0, A.useRef)(null), r2 = t.kind === "ready" ? t.focus : 0;
    if ((0, A.useLayoutEffect)(() => {
      if (t.kind !== "ready" || t.modals.length) return;
      let d = P(t.bundle), p = t.cleared ? "[data-action=new]" : d.ui.entryReading && !d.ui.entryReading.entered ? "h1" : d.record.state.phase === "reading" ? ".scene-heading" : ".speech";
      i3.current?.querySelector(p)?.focus({ preventScroll: true });
      let f3 = i3.current?.closest(".prince-page");
      f3 ? f3.scrollTo(0, 0) : window.scrollTo(0, 0);
    }, [r2, e]), t.kind === "loading") return (0, n2.jsxs)("div", { className: e.production ? "prince-page" : void 0, children: [(0, n2.jsx)(we, { store: e, disabled: true }), (0, n2.jsx)("main", { id: "stage", children: (0, n2.jsx)("h1", { children: "\uC774\uC57C\uAE30\uB97C \uC900\uBE44\uD558\uACE0 \uC788\uC5B4\uC694" }) })] });
    if (t.kind === "error") return (0, n2.jsxs)("div", { className: e.production ? "prince-page" : void 0, children: [(0, n2.jsx)(we, { store: e, disabled: true }), (0, n2.jsx)("main", { id: "stage", children: (0, n2.jsx)("p", { id: "save-status", role: "status", children: t.message }) })] });
    let a2 = P(t.bundle), o2 = a2.ui.entryReading && !a2.ui.entryReading.entered, s = a2.record.state.phase === "reading", u2 = !o2 && !s && !t.cleared && Ae(a2.record.state);
    return (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsxs)("div", { className: e.production ? "prince-page" : void 0, children: [(0, n2.jsx)(we, { store: e, disabled: !!t.pending }), t.modals.length ? null : (0, n2.jsx)(Ge, { state: t, store: e }), (0, n2.jsx)("main", { ref: i3, id: "stage", "data-phase": t.cleared ? void 0 : o2 ? "entry_reading" : a2.record.state.phase, className: `${u2 ? "scene-stage " : ""}${!o2 && !s && !t.cleared && e.model().art ? "observation-stage" : ""}`, children: t.cleared ? (0, n2.jsxs)(n2.Fragment, { children: [(0, n2.jsx)("h1", { children: "\uC774 \uAE30\uAE30\uC5D0 \uB0A8\uC740 \uC138 \uBC24 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694." }), (0, n2.jsx)(w2, { state: t, store: e, action: "new", onClick: e.startNew, children: "\uCC98\uC74C\uBD80\uD130 \uC0C8 \uCCB4\uD5D8" })] }) : o2 ? (0, n2.jsx)(Tt, { state: t, store: e }) : s ? (0, n2.jsx)(Ut, { state: t, store: e }) : (0, n2.jsx)(Mt, { state: t, store: e }) })] }), t.modals.map((d) => (0, n2.jsx)(Ot, { kind: d, state: t, store: e }, d))] });
  }
  var be = "iyagi-internal-prince-preview-v1";
  function se(e, { entryReading: t = false } = {}) {
    return { record: e, ui: { firstRequestPresentation: e.edition === "prince-three-nights-prototype-v4" ? 3 : 2, firstLook: "swallow", beat: 0, page: 0, reflection: "", evidence: null, completed: false, ...t && !e.parentId ? { entryReading: Ce() } : {} } };
  }
  function it(e = crypto.randomUUID(), t) {
    return { version: 1, revision: 0, activeId: e, attempts: [se(F(e), t)] };
  }
  function _e(e) {
    return e.attempts.find((t) => t.record.id === e.activeId);
  }
  function ot(e, t = _e(e)) {
    let i3 = /* @__PURE__ */ new Set();
    for (; t && !i3.has(t.record.id); ) {
      if (t.ui.entryReading) return t.ui.entryReading;
      i3.add(t.record.id), t = e.attempts.find((r2) => r2.record.id === t.record.parentId);
    }
    return null;
  }
  function at(e) {
    try {
      if (!e || e.version !== 1 || !Number.isSafeInteger(e.revision) || e.revision < 0 || !Array.isArray(e.attempts) || !e.attempts.length) return null;
      let t = /* @__PURE__ */ new Set();
      for (let { record: i3, ui: r2 } of e.attempts) {
        if (!ee(i3) || t.has(i3.id) || !r2 || !(r2.entryReading === void 0 || Ee(r2.entryReading) && (r2.entryReading.entered || i3.state.phase === "n1_context" && i3.state.history.length === 0)) || !(r2.firstRequestPresentation === void 0 || r2.firstRequestPresentation === 2 || r2.firstRequestPresentation === 3) || !(r2.firstLook === void 0 || ["swallow", "window", "ruby"].includes(r2.firstLook)) || !Number.isInteger(r2.beat) || r2.beat < 0 || r2.beat > 30 || !Number.isInteger(r2.page) || r2.page < 0 || r2.page >= 13 || typeof r2.reflection != "string" || r2.reflection.length > 2e3 || !(r2.evidence === null || Number.isInteger(r2.evidence) && r2.evidence >= 0 && r2.evidence < 13) || !(r2.evidenceMark == null || Q(r2.evidenceMark) && r2.evidenceMark.page === r2.evidence) || !(r2.thoughtChange === void 0 || ["same", "clearer", "changed", ""].includes(r2.thoughtChange)) || typeof r2.completed != "boolean" || r2.completed && i3.state.phase !== "reading") return null;
        t.add(i3.id);
      }
      return t.has(e.activeId) ? structuredClone(e) : null;
    } catch {
      return null;
    }
  }
  function st(e, t) {
    let i3 = structuredClone(e), r2 = _e(i3);
    if (r2.ui.entryReading && !r2.ui.entryReading.entered) return e;
    let a2 = Z(r2.record, t);
    return a2 === r2.record ? e : (r2.record = a2, t.type !== "write" && (r2.ui.beat = 0), t.type === "read_original" && (r2.ui.page = De(r2.record)), i3);
  }
  function ct(e, t = crypto.randomUUID()) {
    let i3 = oe(_e(e).record, t);
    return !i3 || e.attempts.some((r2) => r2.record.id === t) ? null : { ...structuredClone(e), activeId: t, attempts: [...structuredClone(e.attempts), se(i3)] };
  }
  function lt(e, t = be, i3) {
    let r2 = e.getItem(t), a2 = r2 === null ? it(void 0, i3) : at(JSON.parse(r2));
    if (!a2) throw Error("\uC800\uC7A5\uB41C \uCCB4\uD5D8\uC744 \uC77D\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC6D0\uBCF8 \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB450\uC5C8\uC2B5\uB2C8\uB2E4.");
    function o2(u2) {
      let d = at(u2);
      if (!d) return { ok: false, reason: "invalid" };
      d.revision = a2.revision + 1;
      try {
        if (e.getItem(t) !== r2) return { ok: false, reason: "conflict" };
        let p = JSON.stringify(d);
        return e.setItem(t, p), e.getItem(t) !== p ? { ok: false, reason: "storage" } : (r2 = p, a2 = d, { ok: true });
      } catch {
        return { ok: false, reason: "storage" };
      }
    }
    function s() {
      try {
        return e.getItem(t) !== r2 ? { ok: false, reason: "conflict" } : (e.removeItem(t), e.getItem(t) !== null ? { ok: false, reason: "storage" } : (r2 = null, a2 = it(void 0, i3), { ok: true }));
      } catch {
        return { ok: false, reason: "storage" };
      }
    }
    return { snapshot: () => structuredClone(a2), save: o2, clear: s };
  }
  function ut(e) {
    let t = F(e.id, e.parentId, e.edition), i3 = null;
    for (let r2 of e.events) if (t = Z(t, r2), !i3 && t.state.phase === "n2_context" && (i3 = structuredClone(t.state)), t.state.history.some((a2) => a2.night === 2)) return { start: i3, result: t.state, turn: t.state.history.find((a2) => a2.night === 2) };
    return null;
  }
  function dt(e, t) {
    if (!ee(e) || !ee(t) || t.parentId !== e.id || t.edition !== e.edition) return null;
    let i3 = ut(e), r2 = ut(t);
    return !i3?.start || !r2?.start || JSON.stringify(i3.start) !== JSON.stringify(r2.start) ? null : { start: i3.start, before: i3, after: r2, sameAction: i3.turn.action === r2.turn.action && i3.turn.target === r2.turn.target };
  }
  var jt = (e) => e === "conflict" ? "conflict" : e === "invalid" ? "invalid" : "storage";
  function gt({ production: e = false, storageKey: t = be, scene: i3 = "./scene.webp", storage: r2 = () => localStorage, load: a2, fresh: o2 = false, records: s = false, clearFresh: u2 = () => {
  } } = {}) {
    let d = { kind: "loading" }, p = null, h2 = false, f3 = false, S = null, L = /* @__PURE__ */ new Set(), j2 = new AbortController(), te = () => d;
    function K(l2) {
      d = l2, L.forEach((c2) => c2());
    }
    let v = () => d.kind === "ready" ? d : null;
    function q(l2) {
      let c2 = v();
      c2 && K({ ...c2, ...l2 });
    }
    function $(l2, c2 = false) {
      let g2 = v();
      if (!g2 || !p) return false;
      let y = c(p.save(l2));
      return y.ok !== true ? (q({ pending: { bundle: l2, reason: jt(y.reason) } }), false) : (q({ bundle: B(p.snapshot()), pending: null, cleared: false, notice: "", focus: g2.focus + (c2 ? 1 : 0) }), true);
    }
    function m2(l2, c2 = true) {
      let g2 = v();
      if (!g2) return false;
      let y = structuredClone(g2.pending?.bundle ?? g2.bundle), x = P(y).ui, R = l2.page !== void 0 && l2.page !== x.page || l2.entryReading && l2.entryReading.page !== x.entryReading?.page;
      Object.assign(x, l2);
      let k2 = $(y, c2);
      return k2 && R && playEffect("page"), k2;
    }
    function J(l2, c2, g2) {
      let y = v();
      if (!y || y.pending && l2 !== "write") return;
      let x = y.pending?.bundle ?? y.bundle, R = P(x).record, k2 = st(x, { type: l2, revision: g2 ?? R.state.revision, ...c2 !== void 0 ? { value: c2 } : {} });
      if (k2 === x) return;
      let N = B(k2);
      if (y.pending) {
        q({ pending: { ...y.pending, bundle: N } });
        return;
      }
      $(N, l2 !== "write") && ["request", "ask_stay", "finish_request", "confirm", "withdraw", "say_goodbye", "ask_about_egypt", "ask_city_report", "ask_leave_for_egypt"].includes(l2) && playEffect("confirm");
    }
    function yt(l2) {
      let c2 = v();
      if (!c2) return;
      let g2 = c2.modals.indexOf(l2);
      g2 >= 0 && q({ modals: c2.modals.slice(0, g2), deleteError: "" });
    }
    function mt(l2) {
      let c2 = v();
      if (!c2) return null;
      let g2 = ot(c2.pending?.bundle ?? c2.bundle, l2 ?? P(c2.pending?.bundle ?? c2.bundle));
      if (g2 === null) return null;
      let y = c(g2);
      return { version: i2(y.version), page: Number(y.page), note: i2(y.note), entered: y.entered === true };
    }
    function ke(l2) {
      return l2.record.state.history.map((c2) => {
        let g2 = c2.target ? { seamstress: "\uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", writer: "\uCCAD\uB144", matchgirl: "\uC131\uB0E5\uD314\uC774 \uC544\uC774" }[c2.target] : "";
        return `${c2.night}\uBC88\uC9F8 \uBC24 \xB7 ${c2.action === "F" ? "\uC624\uB298 \uBD80\uD0C1\uC744 \uB9C8\uCCE4\uB2E4" : c2.action === "K" ? `${g2}\uC5D0\uAC8C \uC804\uD558\uB294 \uBD80\uD0C1\uC744 \uAC70\uB450\uC5C8\uB2E4` : `${g2}\uC5D0\uAC8C \uBCF4\uC11D\uC744 \uC804\uD588\uB2E4`}${c2.authored?.trim() ? ` \u2014 \uB0B4\uAC00 \uC4F4 \uB9D0: ${c2.authored} \xB7 \uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B: ${z(c2)}` : ""}`;
      });
    }
    function wt(l2) {
      let c2 = v();
      if (!c2) return;
      let g2 = c2.pending?.bundle ?? c2.bundle, x = ["\uD589\uBCF5\uD55C \uC655\uC790 \xB7 \uC138 \uBC24 \u2014 \uC774 \uAE30\uAE30\uC758 \uAC1C\uC778 \uAE30\uB85D", "\uC791\uD488\uC5D0\uC11C \uCD9C\uBC1C\uD55C \uAC00\uC0C1 \uCCB4\uD5D8\uC785\uB2C8\uB2E4. \uB0B4\uAC00 \uC4F4 \uB9D0\uACFC \uC774\uC57C\uAE30\uC5D0 \uC804\uD55C \uB73B\uC744 \uAD6C\uBD84\uD574 \uC77D\uC5B4\uC694.", ...(l2 ? g2.attempts.filter((N) => N.record.id === l2) : g2.attempts).map((N, Y) => {
        let T = [`${Y + 1}\uBC88\uC9F8 \uCCB4\uD5D8`, ke(N).join(`
`)], M = N.ui;
        M.entryReading && T.push(`\uCCB4\uD5D8 \uC804 \uC6D0\uC791 \uB300\uBAA9: ${E.source} \xB7 \uD55C\uAD6D\uC5B4 \uC62E\uAE40`, `\uCCB4\uD5D8 \uC804 \uC0DD\uAC01: ${M.entryReading.note || "\uAE00\uB85C \uB0A8\uAE30\uC9C0 \uC54A\uC74C"}`), N.record.state.draft && T.push("\uC4F0\uB358 \uB9D0: " + N.record.state.draft);
        let W = M.evidence !== null ? c2.data.reading.pages[M.evidence] : null;
        W && T.push(`\uADFC\uAC70\uB85C \uACE0\uB978 \uB300\uBAA9: ${W.title} (${W.kind.replace(/제작진\s*/g, "")})`, W.text);
        let ne = Q(M.evidenceMark);
        ne && T.push(`${ne.label}\uC5D0\uC11C \uC9DA\uC740 \uB9D0: \u201C${ne.text}\u201D`);
        let Pe = Object.entries(thoughtChanges).find(([bt]) => bt === M.thoughtChange)?.[1];
        return Pe && T.push("\uC77D\uACE0 \uB09C \uB0B4 \uC0DD\uAC01: " + Pe), T.push("\uB0B4\uAC00 \uB0A8\uAE34 \uC0DD\uAC01: " + (M.reflection || "\uC544\uC9C1 \uB0A8\uAE30\uC9C0 \uC54A\uC558\uC5B4\uC694.")), T.join(`

`);
      })].join(`

\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

`), R = URL.createObjectURL(new Blob(["\uFEFF", x], { type: "text/plain;charset=utf-8" })), k2 = document.createElement("a");
      k2.href = R, k2.download = "\uD589\uBCF5\uD55C-\uC655\uC790-\uB0B4-\uAE00.txt", document.body.append(k2), k2.click(), k2.remove(), setTimeout(() => URL.revokeObjectURL(R), 1e3);
    }
    async function xe() {
      return S || (S = (async () => {
        try {
          if (!a2) throw Error("\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
          let [l2, c2] = await a2(j2.signal), g2 = He(l2, c2);
          if (g2.reading.pages.length !== 13) throw Error("\uC6D0\uC791 \uB300\uBAA9 \uC790\uB8CC\uB97C \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
          if (f3) return;
          let y = r2().getItem(t) === null;
          p = lt(r2(), t, { entryReading: e }), K({ kind: "ready", data: g2, bundle: B(p.snapshot()), pending: null, cleared: false, notice: "", modals: [], deleteError: "", focus: 1 }), o2 && e && !y ? (Ne(), v()?.pending || u2()) : y && s ? q({ cleared: true }) : y && $(B(p.snapshot())) && o2 && u2(), s && !v()?.pending && q({ modals: ["records"] });
        } catch (l2) {
          f3 || K({ kind: "error", message: l2 instanceof Error ? l2.message : "\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4." });
        }
      })(), S);
    }
    function Ne() {
      let l2 = v();
      if (!l2 || !p || l2.pending) return;
      let c2 = B(p.snapshot());
      if (l2.cleared) $(c2, true) && q({ modals: [] });
      else {
        let g2 = F(), y = c(g2), x = se(g2, { entryReading: e });
        c2.activeId = i2(y.id);
        let R = B({ ...c2, attempts: [...c2.attempts, x] });
        $(R, true) && q({ modals: [] });
      }
    }
    let Re = (l2) => {
      v()?.pending && (l2.preventDefault(), l2.returnValue = "");
    };
    return { getSnapshot: te, subscribe(l2) {
      return L.add(l2), () => {
        L.delete(l2);
      };
    }, production: e, scene: i3, storageKey: t, start() {
      return h2 || (h2 = true, window.addEventListener("beforeunload", Re)), xe();
    }, dispose() {
      f3 = true, j2.abort(), typeof window < "u" && window.removeEventListener("beforeunload", Re), L.clear();
    }, initialize: xe, changeUi: m2, command: J, initial: mt, trace: ke, download: wt, startNew: Ne, open(l2) {
      let c2 = v();
      !c2 || c2.modals.includes(l2) || c2.pending && !["delete", "synopsis"].includes(l2) || q({ modals: [...c2.modals, l2], deleteError: "" });
    }, close: yt, changeEntry(l2) {
      let c2 = v();
      if (!c2) return;
      let g2 = P(c2.pending?.bundle ?? c2.bundle).ui.entryReading;
      g2 && m2({ entryReading: { ...g2, ...l2 } }, l2.page !== void 0 || l2.entered === true);
    }, retrySave() {
      let l2 = v();
      return l2?.pending && l2.pending.reason !== "conflict" ? $(l2.pending.bundle, true) : false;
    }, retryNight() {
      let l2 = v();
      if (!l2 || l2.pending) return;
      let c2 = ct(l2.bundle);
      c2 && $(B(c2), true);
    }, selectRecord(l2) {
      let c2 = v();
      if (!c2 || c2.pending) return;
      let g2 = structuredClone(c2.bundle);
      g2.activeId = l2, $(g2, true) && q({ modals: [] });
    }, deleteRecords() {
      let l2 = v();
      if (!l2 || !p) return;
      let c2 = c(p.clear());
      if (c2.ok !== true) {
        q({ deleteError: c2.reason === "conflict" ? "\uB2E4\uB978 \uD0ED\uC5D0\uC11C \uAE30\uB85D\uC774 \uBC14\uB00C\uC5C8\uC5B4\uC694. \uCDE8\uC18C\uB97C \uB20C\uB7EC \uB3CC\uC544\uAC04 \uB4A4, \uAE00\uC744 \uB0B4\uB824\uBC1B\uACE0 \uC0C8\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694." : "\uC9C0\uC6B0\uC9C0 \uBABB\uD588\uC5B4\uC694. \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uC788\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694." });
        return;
      }
      q({ bundle: B(p.snapshot()), pending: null, cleared: true, notice: "\uC138 \uBC24 \uAE30\uB85D\uC744 \uC774 \uAE30\uAE30\uC5D0\uC11C \uC9C0\uC6E0\uC5B4\uC694.", modals: [], focus: l2.focus + 1 });
    }, hasOldPrince() {
      try {
        let l2 = c(JSON.parse(r2().getItem("iyagi-experience-records-v1") ?? "{}"));
        return Array.isArray(l2.records) && l2.records.some((c2) => {
          let g2 = c(c2);
          return g2.work === "happy-prince-v1" && g2.role === "prince-statue";
        });
      } catch {
        return false;
      }
    }, model() {
      let l2 = v();
      if (!l2) throw Error("\uCCB4\uD5D8\uC744 \uC900\uBE44\uD558\uB294 \uC911\uC785\uB2C8\uB2E4.");
      let c2 = P(l2.bundle), g2 = c2.record.state, y = w(Le(g2, V(l2.data.manuscript, g2), c2.ui.firstRequestPresentation), G), x = Math.min(c2.ui.beat, y.length - 1), R = y[x];
      if (!R) throw Error("\uC774 \uC7A5\uBA74\uC758 \uAE00\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
      let k2 = Se(g2, x, R, c2.ui.firstRequestPresentation, c2.ui.firstLook), N = k2 ? G(k2) : null, Y = g2.phase === "closure_response" && ["say_goodbye", "ask_about_egypt"].includes(g2.closureAction ?? "") && x === y.length - 1;
      return { entry: c2, s: g2, beats: y, index: x, beat: R, view: N, departed: Y, art: Ke($e(g2, x, Y && N ? { ...N, scene: "away" } : N)), actions: w(fe(c2.record), Je).filter((T) => T !== "write") };
    }, readingModel() {
      let l2 = v();
      if (!l2) throw Error("\uCCB4\uD5D8\uC744 \uC900\uBE44\uD558\uB294 \uC911\uC785\uB2C8\uB2E4.");
      let c2 = P(l2.bundle), g2 = l2.data.reading.pages[c2.ui.page];
      if (!g2) throw Error("\uC6D0\uC791 \uB300\uBAA9\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC5B4\uC694.");
      let y = l2.bundle.attempts.find((k2) => k2.record.id === c2.record.parentId), x = y ? dt(y.record, c2.record) : null, R = null;
      if (x) {
        let k2 = c(x), N = (Y) => {
          let T = c(Y), M = me(T.result), W = M.history.find((ne) => ne.night === 2);
          if (!W) throw Error("\uB450 \uBC88\uC9F8 \uBC24\uC758 \uC120\uD0DD\uC744 \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
          return { result: M, turn: W };
        };
        R = { start: me(k2.start), before: N(k2.before), after: N(k2.after), sameAction: k2.sameAction === true };
      }
      return { entry: c2, page: g2, parent: y, comparison: R, question: i2(Oe(g2, c2.record)), own: i2(Be(g2, c2.record, l2.data.manuscript)) };
    } };
  }
  var ve = n(RS(), 1);
  function Ft() {
    let e = document.body.dataset.production === "true";
    return { production: e, ...document.body.dataset.storageKey ? { storageKey: document.body.dataset.storageKey } : {}, scene: document.body.dataset.scene ?? "./scene.webp", fresh: e && new URLSearchParams(location.search).has("new"), records: location.hash === "#records", clearFresh: () => history.replaceState(null, "", location.pathname + location.hash), load: async (t) => {
      let i3 = document.querySelector("#prince-content"), r2 = i3 ? JSON.parse(i3.textContent ?? "null") : await Promise.all(["./dialogue-draft.json", "./reading-pages.json"].map(async (o2) => {
        let s = await fetch(o2, { signal: t });
        if (!s.ok) throw Error("\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
        return s.json();
      })), a2 = w(r2, (o2) => o2);
      if (a2.length !== 2) throw Error("\uC6D0\uACE0 \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
      return [a2[0], a2[1]];
    } };
  }
  function Tn(e, t) {
    if (!(e instanceof HTMLElement)) throw Error("\uCCB4\uD5D8\uC744 \uD45C\uC2DC\uD560 \uC704\uCE58\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    let i3 = gt(t ?? Ft()), r2 = (0, ht.createRoot)(e);
    return r2.render((0, ve.jsx)(ft.StrictMode, { children: (0, ve.jsx)(rt, { store: i3 }) })), { store: i3, start: i3.start, dispose() {
      i3.dispose(), r2.unmount();
    } };
  }

  // experiments/prince-reading-settings.js
  async function mountPrinceReadingSettings() {
    if (document.body.dataset.production !== "true") return;
    document.body.dataset.bgmContext = "solo";
    document.body.dataset.bgmWork = "happy-prince-v1";
    const assetBase = new URL("../", location.href);
    const { mountReadingSettings } = await import("../react/reading-settings.js");
    return mountReadingSettings({ variant: "prince", assetBase });
  }

  // experiments/prince-preview.js
  var application = Tn(document.querySelector("#prince-root"));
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
