var P0 = Object.defineProperty;
var Nh = (t) => {
  throw TypeError(t);
};
var O0 = (t, e, r) => e in t ? P0(t, e, { enumerable: !0, configurable: !0, writable: !0, value: r }) : t[e] = r;
var le = (t, e, r) => O0(t, typeof e != "symbol" ? e + "" : e, r), Dc = (t, e, r) => e.has(t) || Nh("Cannot " + r);
var ge = (t, e, r) => (Dc(t, e, "read from private field"), r ? r.call(t) : e.get(t)), dr = (t, e, r) => e.has(t) ? Nh("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), Nt = (t, e, r, n) => (Dc(t, e, "write to private field"), n ? n.call(t, r) : e.set(t, r), r), br = (t, e, r) => (Dc(t, e, "access private method"), r);
import Gu, { app as ms, ipcMain as Ie, dialog as Fa, BrowserWindow as by, Menu as Ch } from "electron";
import { fileURLToPath as k0 } from "node:url";
import Ee from "node:path";
import gt from "path";
import I0 from "child_process";
import Zi from "os";
import Xe from "fs";
import A0 from "util";
import Ey from "events";
import T0 from "http";
import N0 from "https";
import { randomBytes as C0 } from "crypto";
import * as j0 from "@lancedb/lancedb";
import M0 from "fs/promises";
import { env as Sy, pipeline as D0 } from "@xenova/transformers";
import Me from "node:process";
import { promisify as ut, isDeepStrictEqual as jh } from "node:util";
import ye from "node:fs";
import dn from "node:crypto";
import Mh from "node:assert";
import Ry from "node:os";
import "node:events";
import "node:stream";
function Wu(t) {
  return t && t.__esModule && Object.prototype.hasOwnProperty.call(t, "default") ? t.default : t;
}
var Yo = { exports: {} }, xc = { exports: {} }, Dh;
function Py() {
  return Dh || (Dh = 1, function(t) {
    let e = {};
    try {
      e = require("electron");
    } catch {
    }
    e.ipcRenderer && r(e), t.exports = r;
    function r({ contextBridge: n, ipcRenderer: s }) {
      if (!s)
        return;
      s.on("__ELECTRON_LOG_IPC__", (o, i) => {
        window.postMessage({ cmd: "message", ...i });
      }), s.invoke("__ELECTRON_LOG__", { cmd: "getOptions" }).catch((o) => console.error(new Error(
        `electron-log isn't initialized in the main process. Please call log.initialize() before. ${o.message}`
      )));
      const a = {
        sendToMain(o) {
          try {
            s.send("__ELECTRON_LOG__", o);
          } catch (i) {
            console.error("electronLog.sendToMain ", i, "data:", o), s.send("__ELECTRON_LOG__", {
              cmd: "errorHandler",
              error: { message: i == null ? void 0 : i.message, stack: i == null ? void 0 : i.stack },
              errorName: "sendToMain"
            });
          }
        },
        log(...o) {
          a.sendToMain({ data: o, level: "info" });
        }
      };
      for (const o of ["error", "warn", "info", "verbose", "debug", "silly"])
        a[o] = (...i) => a.sendToMain({
          data: i,
          level: o
        });
      if (n && process.contextIsolated)
        try {
          n.exposeInMainWorld("__electronLog", a);
        } catch {
        }
      typeof window == "object" ? window.__electronLog = a : __electronLog = a;
    }
  }(xc)), xc.exports;
}
var Lc = { exports: {} }, Fc, xh;
function x0() {
  if (xh) return Fc;
  xh = 1, Fc = t;
  function t(e) {
    return Object.defineProperties(r, {
      defaultLabel: { value: "", writable: !0 },
      labelPadding: { value: !0, writable: !0 },
      maxLabelLength: { value: 0, writable: !0 },
      labelLength: {
        get() {
          switch (typeof r.labelPadding) {
            case "boolean":
              return r.labelPadding ? r.maxLabelLength : 0;
            case "number":
              return r.labelPadding;
            default:
              return 0;
          }
        }
      }
    });
    function r(n) {
      r.maxLabelLength = Math.max(r.maxLabelLength, n.length);
      const s = {};
      for (const a of e.levels)
        s[a] = (...o) => e.logData(o, { level: a, scope: n });
      return s.log = s.info, s;
    }
  }
  return Fc;
}
var zc, Lh;
function L0() {
  if (Lh) return zc;
  Lh = 1;
  class t {
    constructor({ processMessage: r }) {
      this.processMessage = r, this.buffer = [], this.enabled = !1, this.begin = this.begin.bind(this), this.commit = this.commit.bind(this), this.reject = this.reject.bind(this);
    }
    addMessage(r) {
      this.buffer.push(r);
    }
    begin() {
      this.enabled = [];
    }
    commit() {
      this.enabled = !1, this.buffer.forEach((r) => this.processMessage(r)), this.buffer = [];
    }
    reject() {
      this.enabled = !1, this.buffer = [];
    }
  }
  return zc = t, zc;
}
var Uc, Fh;
function Oy() {
  if (Fh) return Uc;
  Fh = 1;
  const t = x0(), e = L0(), n = class n {
    constructor({
      allowUnknownLevel: a = !1,
      dependencies: o = {},
      errorHandler: i,
      eventLogger: c,
      initializeFn: l,
      isDev: u = !1,
      levels: d = ["error", "warn", "info", "verbose", "debug", "silly"],
      logId: p,
      transportFactories: h = {},
      variables: _
    } = {}) {
      le(this, "dependencies", {});
      le(this, "errorHandler", null);
      le(this, "eventLogger", null);
      le(this, "functions", {});
      le(this, "hooks", []);
      le(this, "isDev", !1);
      le(this, "levels", null);
      le(this, "logId", null);
      le(this, "scope", null);
      le(this, "transports", {});
      le(this, "variables", {});
      this.addLevel = this.addLevel.bind(this), this.create = this.create.bind(this), this.initialize = this.initialize.bind(this), this.logData = this.logData.bind(this), this.processMessage = this.processMessage.bind(this), this.allowUnknownLevel = a, this.buffering = new e(this), this.dependencies = o, this.initializeFn = l, this.isDev = u, this.levels = d, this.logId = p, this.scope = t(this), this.transportFactories = h, this.variables = _ || {};
      for (const y of this.levels)
        this.addLevel(y, !1);
      this.log = this.info, this.functions.log = this.log, this.errorHandler = i, i == null || i.setOptions({ ...o, logFn: this.error }), this.eventLogger = c, c == null || c.setOptions({ ...o, logger: this });
      for (const [y, $] of Object.entries(h))
        this.transports[y] = $(this, o);
      n.instances[p] = this;
    }
    static getInstance({ logId: a }) {
      return this.instances[a] || this.instances.default;
    }
    addLevel(a, o = this.levels.length) {
      o !== !1 && this.levels.splice(o, 0, a), this[a] = (...i) => this.logData(i, { level: a }), this.functions[a] = this[a];
    }
    catchErrors(a) {
      return this.processMessage(
        {
          data: ["log.catchErrors is deprecated. Use log.errorHandler instead"],
          level: "warn"
        },
        { transports: ["console"] }
      ), this.errorHandler.startCatching(a);
    }
    create(a) {
      return typeof a == "string" && (a = { logId: a }), new n({
        dependencies: this.dependencies,
        errorHandler: this.errorHandler,
        initializeFn: this.initializeFn,
        isDev: this.isDev,
        transportFactories: this.transportFactories,
        variables: { ...this.variables },
        ...a
      });
    }
    compareLevels(a, o, i = this.levels) {
      const c = i.indexOf(a), l = i.indexOf(o);
      return l === -1 || c === -1 ? !0 : l <= c;
    }
    initialize(a = {}) {
      this.initializeFn({ logger: this, ...this.dependencies, ...a });
    }
    logData(a, o = {}) {
      this.buffering.enabled ? this.buffering.addMessage({ data: a, date: /* @__PURE__ */ new Date(), ...o }) : this.processMessage({ data: a, ...o });
    }
    processMessage(a, { transports: o = this.transports } = {}) {
      if (a.cmd === "errorHandler") {
        this.errorHandler.handle(a.error, {
          errorName: a.errorName,
          processType: "renderer",
          showDialog: !!a.showDialog
        });
        return;
      }
      let i = a.level;
      this.allowUnknownLevel || (i = this.levels.includes(a.level) ? a.level : "info");
      const c = {
        date: /* @__PURE__ */ new Date(),
        logId: this.logId,
        ...a,
        level: i,
        variables: {
          ...this.variables,
          ...a.variables
        }
      };
      for (const [l, u] of this.transportEntries(o))
        if (!(typeof u != "function" || u.level === !1) && this.compareLevels(u.level, a.level))
          try {
            const d = this.hooks.reduce((p, h) => p && h(p, u, l), c);
            d && u({ ...d, data: [...d.data] });
          } catch (d) {
            this.processInternalErrorFn(d);
          }
    }
    processInternalErrorFn(a) {
    }
    transportEntries(a = this.transports) {
      return (Array.isArray(a) ? a : Object.entries(a)).map((i) => {
        switch (typeof i) {
          case "string":
            return this.transports[i] ? [i, this.transports[i]] : null;
          case "function":
            return [i.name, i];
          default:
            return Array.isArray(i) ? i : null;
        }
      }).filter(Boolean);
    }
  };
  le(n, "instances", {});
  let r = n;
  return Uc = r, Uc;
}
var Vc, zh;
function F0() {
  if (zh) return Vc;
  zh = 1;
  const t = console.error;
  class e {
    constructor({ logFn: n = null } = {}) {
      le(this, "logFn", null);
      le(this, "onError", null);
      le(this, "showDialog", !1);
      le(this, "preventDefault", !0);
      this.handleError = this.handleError.bind(this), this.handleRejection = this.handleRejection.bind(this), this.startCatching = this.startCatching.bind(this), this.logFn = n;
    }
    handle(n, {
      logFn: s = this.logFn,
      errorName: a = "",
      onError: o = this.onError,
      showDialog: i = this.showDialog
    } = {}) {
      try {
        (o == null ? void 0 : o({ error: n, errorName: a, processType: "renderer" })) !== !1 && s({ error: n, errorName: a, showDialog: i });
      } catch {
        t(n);
      }
    }
    setOptions({ logFn: n, onError: s, preventDefault: a, showDialog: o }) {
      typeof n == "function" && (this.logFn = n), typeof s == "function" && (this.onError = s), typeof a == "boolean" && (this.preventDefault = a), typeof o == "boolean" && (this.showDialog = o);
    }
    startCatching({ onError: n, showDialog: s } = {}) {
      this.isActive || (this.isActive = !0, this.setOptions({ onError: n, showDialog: s }), window.addEventListener("error", (a) => {
        var o;
        this.preventDefault && ((o = a.preventDefault) == null || o.call(a)), this.handleError(a.error || a);
      }), window.addEventListener("unhandledrejection", (a) => {
        var o;
        this.preventDefault && ((o = a.preventDefault) == null || o.call(a)), this.handleRejection(a.reason || a);
      }));
    }
    handleError(n) {
      this.handle(n, { errorName: "Unhandled" });
    }
    handleRejection(n) {
      const s = n instanceof Error ? n : new Error(JSON.stringify(n));
      this.handle(s, { errorName: "Unhandled rejection" });
    }
  }
  return Vc = e, Vc;
}
var qc, Uh;
function xn() {
  if (Uh) return qc;
  Uh = 1, qc = { transform: t };
  function t({
    logger: e,
    message: r,
    transport: n,
    initialData: s = (r == null ? void 0 : r.data) || [],
    transforms: a = n == null ? void 0 : n.transforms
  }) {
    return a.reduce((o, i) => typeof i == "function" ? i({ data: o, logger: e, message: r, transport: n }) : o, s);
  }
  return qc;
}
var Bc, Vh;
function z0() {
  if (Vh) return Bc;
  Vh = 1;
  const { transform: t } = xn();
  Bc = r;
  const e = {
    error: console.error,
    warn: console.warn,
    info: console.info,
    verbose: console.info,
    debug: console.debug,
    silly: console.debug,
    log: console.log
  };
  function r(s) {
    return Object.assign(a, {
      format: "{h}:{i}:{s}.{ms}{scope} › {text}",
      transforms: [n],
      writeFn({ message: { level: o, data: i } }) {
        const c = e[o] || e.info;
        setTimeout(() => c(...i));
      }
    });
    function a(o) {
      a.writeFn({
        message: { ...o, data: t({ logger: s, message: o, transport: a }) }
      });
    }
  }
  function n({
    data: s = [],
    logger: a = {},
    message: o = {},
    transport: i = {}
  }) {
    if (typeof i.format == "function")
      return i.format({
        data: s,
        level: (o == null ? void 0 : o.level) || "info",
        logger: a,
        message: o,
        transport: i
      });
    if (typeof i.format != "string")
      return s;
    s.unshift(i.format), typeof s[1] == "string" && s[1].match(/%[1cdfiOos]/) && (s = [`${s[0]}${s[1]}`, ...s.slice(2)]);
    const c = o.date || /* @__PURE__ */ new Date();
    return s[0] = s[0].replace(/\{(\w+)}/g, (l, u) => {
      var d, p;
      switch (u) {
        case "level":
          return o.level;
        case "logId":
          return o.logId;
        case "scope": {
          const h = o.scope || ((d = a.scope) == null ? void 0 : d.defaultLabel);
          return h ? ` (${h})` : "";
        }
        case "text":
          return "";
        case "y":
          return c.getFullYear().toString(10);
        case "m":
          return (c.getMonth() + 1).toString(10).padStart(2, "0");
        case "d":
          return c.getDate().toString(10).padStart(2, "0");
        case "h":
          return c.getHours().toString(10).padStart(2, "0");
        case "i":
          return c.getMinutes().toString(10).padStart(2, "0");
        case "s":
          return c.getSeconds().toString(10).padStart(2, "0");
        case "ms":
          return c.getMilliseconds().toString(10).padStart(3, "0");
        case "iso":
          return c.toISOString();
        default:
          return ((p = o.variables) == null ? void 0 : p[u]) || l;
      }
    }).trim(), s;
  }
  return Bc;
}
var Kc, qh;
function U0() {
  if (qh) return Kc;
  qh = 1;
  const { transform: t } = xn();
  Kc = r;
  const e = /* @__PURE__ */ new Set([Promise, WeakMap, WeakSet]);
  function r(a) {
    return Object.assign(o, {
      depth: 5,
      transforms: [s]
    });
    function o(i) {
      if (!window.__electronLog) {
        a.processMessage(
          {
            data: ["electron-log: logger isn't initialized in the main process"],
            level: "error"
          },
          { transports: ["console"] }
        );
        return;
      }
      try {
        const c = t({
          initialData: i,
          logger: a,
          message: i,
          transport: o
        });
        __electronLog.sendToMain(c);
      } catch (c) {
        a.transports.console({
          data: ["electronLog.transports.ipc", c, "data:", i.data],
          level: "error"
        });
      }
    }
  }
  function n(a) {
    return Object(a) !== a;
  }
  function s({
    data: a,
    depth: o,
    seen: i = /* @__PURE__ */ new WeakSet(),
    transport: c = {}
  } = {}) {
    const l = o || c.depth || 5;
    return i.has(a) ? "[Circular]" : l < 1 ? n(a) ? a : Array.isArray(a) ? "[Array]" : `[${typeof a}]` : ["function", "symbol"].includes(typeof a) ? a.toString() : n(a) ? a : e.has(a.constructor) ? `[${a.constructor.name}]` : Array.isArray(a) ? a.map((u) => s({
      data: u,
      depth: l - 1,
      seen: i
    })) : a instanceof Date ? a.toISOString() : a instanceof Error ? a.stack : a instanceof Map ? new Map(
      Array.from(a).map(([u, d]) => [
        s({ data: u, depth: l - 1, seen: i }),
        s({ data: d, depth: l - 1, seen: i })
      ])
    ) : a instanceof Set ? new Set(
      Array.from(a).map(
        (u) => s({ data: u, depth: l - 1, seen: i })
      )
    ) : (i.add(a), Object.fromEntries(
      Object.entries(a).map(
        ([u, d]) => [
          u,
          s({ data: d, depth: l - 1, seen: i })
        ]
      )
    ));
  }
  return Kc;
}
var Bh;
function V0() {
  return Bh || (Bh = 1, function(t) {
    const e = Oy(), r = F0(), n = z0(), s = U0();
    typeof process == "object" && process.type === "browser" && console.warn(
      "electron-log/renderer is loaded in the main process. It could cause unexpected behaviour."
    ), t.exports = a(), t.exports.Logger = e, t.exports.default = t.exports;
    function a() {
      const o = new e({
        allowUnknownLevel: !0,
        errorHandler: new r(),
        initializeFn: () => {
        },
        logId: "default",
        transportFactories: {
          console: n,
          ipc: s
        },
        variables: {
          processType: "renderer"
        }
      });
      return o.errorHandler.setOptions({
        logFn({ error: i, errorName: c, showDialog: l }) {
          o.transports.console({
            data: [c, i].filter(Boolean),
            level: "error"
          }), o.transports.ipc({
            cmd: "errorHandler",
            error: {
              cause: i == null ? void 0 : i.cause,
              code: i == null ? void 0 : i.code,
              name: i == null ? void 0 : i.name,
              message: i == null ? void 0 : i.message,
              stack: i == null ? void 0 : i.stack
            },
            errorName: c,
            logId: o.logId,
            showDialog: l
          });
        }
      }), typeof window == "object" && window.addEventListener("message", (i) => {
        const { cmd: c, logId: l, ...u } = i.data || {}, d = e.getInstance({ logId: l });
        c === "message" && d.processMessage(u, { transports: ["console"] });
      }), new Proxy(o, {
        get(i, c) {
          return typeof i[c] < "u" ? i[c] : (...l) => o.logData(l, { level: c });
        }
      });
    }
  }(Lc)), Lc.exports;
}
var Gc, Kh;
function q0() {
  if (Kh) return Gc;
  Kh = 1;
  const t = Xe, e = gt;
  Gc = {
    findAndReadPackageJson: r,
    tryReadJsonAt: n
  };
  function r() {
    return n(o()) || n(a()) || n(process.resourcesPath, "app.asar") || n(process.resourcesPath, "app") || n(process.cwd()) || { name: void 0, version: void 0 };
  }
  function n(...i) {
    if (i[0])
      try {
        const c = e.join(...i), l = s("package.json", c);
        if (!l)
          return;
        const u = JSON.parse(t.readFileSync(l, "utf8")), d = (u == null ? void 0 : u.productName) || (u == null ? void 0 : u.name);
        return !d || d.toLowerCase() === "electron" ? void 0 : d ? { name: d, version: u == null ? void 0 : u.version } : void 0;
      } catch {
        return;
      }
  }
  function s(i, c) {
    let l = c;
    for (; ; ) {
      const u = e.parse(l), d = u.root, p = u.dir;
      if (t.existsSync(e.join(l, i)))
        return e.resolve(e.join(l, i));
      if (l === d)
        return null;
      l = p;
    }
  }
  function a() {
    const i = process.argv.filter((l) => l.indexOf("--user-data-dir=") === 0);
    return i.length === 0 || typeof i[0] != "string" ? null : i[0].replace("--user-data-dir=", "");
  }
  function o() {
    var i;
    try {
      return (i = require.main) == null ? void 0 : i.filename;
    } catch {
      return;
    }
  }
  return Gc;
}
var Wc, Gh;
function ky() {
  if (Gh) return Wc;
  Gh = 1;
  const t = I0, e = Zi, r = gt, n = q0();
  class s {
    constructor() {
      le(this, "appName");
      le(this, "appPackageJson");
      le(this, "platform", process.platform);
    }
    getAppLogPath(o = this.getAppName()) {
      return this.platform === "darwin" ? r.join(this.getSystemPathHome(), "Library/Logs", o) : r.join(this.getAppUserDataPath(o), "logs");
    }
    getAppName() {
      var i;
      const o = this.appName || ((i = this.getAppPackageJson()) == null ? void 0 : i.name);
      if (!o)
        throw new Error(
          "electron-log can't determine the app name. It tried these methods:\n1. Use `electron.app.name`\n2. Use productName or name from the nearest package.json`\nYou can also set it through log.transports.file.setAppName()"
        );
      return o;
    }
    /**
     * @private
     * @returns {undefined}
     */
    getAppPackageJson() {
      return typeof this.appPackageJson != "object" && (this.appPackageJson = n.findAndReadPackageJson()), this.appPackageJson;
    }
    getAppUserDataPath(o = this.getAppName()) {
      return o ? r.join(this.getSystemPathAppData(), o) : void 0;
    }
    getAppVersion() {
      var o;
      return (o = this.getAppPackageJson()) == null ? void 0 : o.version;
    }
    getElectronLogPath() {
      return this.getAppLogPath();
    }
    getMacOsVersion() {
      const o = Number(e.release().split(".")[0]);
      return o <= 19 ? `10.${o - 4}` : o - 9;
    }
    /**
     * @protected
     * @returns {string}
     */
    getOsVersion() {
      let o = e.type().replace("_", " "), i = e.release();
      return o === "Darwin" && (o = "macOS", i = this.getMacOsVersion()), `${o} ${i}`;
    }
    /**
     * @return {PathVariables}
     */
    getPathVariables() {
      const o = this.getAppName(), i = this.getAppVersion(), c = this;
      return {
        appData: this.getSystemPathAppData(),
        appName: o,
        appVersion: i,
        get electronDefaultDir() {
          return c.getElectronLogPath();
        },
        home: this.getSystemPathHome(),
        libraryDefaultDir: this.getAppLogPath(o),
        libraryTemplate: this.getAppLogPath("{appName}"),
        temp: this.getSystemPathTemp(),
        userData: this.getAppUserDataPath(o)
      };
    }
    getSystemPathAppData() {
      const o = this.getSystemPathHome();
      switch (this.platform) {
        case "darwin":
          return r.join(o, "Library/Application Support");
        case "win32":
          return process.env.APPDATA || r.join(o, "AppData/Roaming");
        default:
          return process.env.XDG_CONFIG_HOME || r.join(o, ".config");
      }
    }
    getSystemPathHome() {
      var o;
      return ((o = e.homedir) == null ? void 0 : o.call(e)) || process.env.HOME;
    }
    getSystemPathTemp() {
      return e.tmpdir();
    }
    getVersions() {
      return {
        app: `${this.getAppName()} ${this.getAppVersion()}`,
        electron: void 0,
        os: this.getOsVersion()
      };
    }
    isDev() {
      return process.env.NODE_ENV === "development" || process.env.ELECTRON_IS_DEV === "1";
    }
    isElectron() {
      return !!process.versions.electron;
    }
    onAppEvent(o, i) {
    }
    onAppReady(o) {
      o();
    }
    onEveryWebContentsEvent(o, i) {
    }
    /**
     * Listen to async messages sent from opposite process
     * @param {string} channel
     * @param {function} listener
     */
    onIpc(o, i) {
    }
    onIpcInvoke(o, i) {
    }
    /**
     * @param {string} url
     * @param {Function} [logFunction]
     */
    openUrl(o, i = console.error) {
      const l = { darwin: "open", win32: "start", linux: "xdg-open" }[process.platform] || "xdg-open";
      t.exec(`${l} ${o}`, {}, (u) => {
        u && i(u);
      });
    }
    setAppName(o) {
      this.appName = o;
    }
    setPlatform(o) {
      this.platform = o;
    }
    setPreloadFileForSessions({
      filePath: o,
      // eslint-disable-line no-unused-vars
      includeFutureSession: i = !0,
      // eslint-disable-line no-unused-vars
      getSessions: c = () => []
      // eslint-disable-line no-unused-vars
    }) {
    }
    /**
     * Sent a message to opposite process
     * @param {string} channel
     * @param {any} message
     */
    sendIpc(o, i) {
    }
    showErrorBox(o, i) {
    }
  }
  return Wc = s, Wc;
}
var Hc, Wh;
function B0() {
  if (Wh) return Hc;
  Wh = 1;
  const t = gt, e = ky();
  class r extends e {
    /**
     * @param {object} options
     * @param {typeof Electron} [options.electron]
     */
    constructor({ electron: a } = {}) {
      super();
      /**
       * @type {typeof Electron}
       */
      le(this, "electron");
      this.electron = a;
    }
    getAppName() {
      var o, i;
      let a;
      try {
        a = this.appName || ((o = this.electron.app) == null ? void 0 : o.name) || ((i = this.electron.app) == null ? void 0 : i.getName());
      } catch {
      }
      return a || super.getAppName();
    }
    getAppUserDataPath(a) {
      return this.getPath("userData") || super.getAppUserDataPath(a);
    }
    getAppVersion() {
      var o;
      let a;
      try {
        a = (o = this.electron.app) == null ? void 0 : o.getVersion();
      } catch {
      }
      return a || super.getAppVersion();
    }
    getElectronLogPath() {
      return this.getPath("logs") || super.getElectronLogPath();
    }
    /**
     * @private
     * @param {any} name
     * @returns {string|undefined}
     */
    getPath(a) {
      var o;
      try {
        return (o = this.electron.app) == null ? void 0 : o.getPath(a);
      } catch {
        return;
      }
    }
    getVersions() {
      return {
        app: `${this.getAppName()} ${this.getAppVersion()}`,
        electron: `Electron ${process.versions.electron}`,
        os: this.getOsVersion()
      };
    }
    getSystemPathAppData() {
      return this.getPath("appData") || super.getSystemPathAppData();
    }
    isDev() {
      var a;
      return ((a = this.electron.app) == null ? void 0 : a.isPackaged) !== void 0 ? !this.electron.app.isPackaged : typeof process.execPath == "string" ? t.basename(process.execPath).toLowerCase().startsWith("electron") : super.isDev();
    }
    onAppEvent(a, o) {
      var i;
      return (i = this.electron.app) == null || i.on(a, o), () => {
        var c;
        (c = this.electron.app) == null || c.off(a, o);
      };
    }
    onAppReady(a) {
      var o, i, c;
      (o = this.electron.app) != null && o.isReady() ? a() : (i = this.electron.app) != null && i.once ? (c = this.electron.app) == null || c.once("ready", a) : a();
    }
    onEveryWebContentsEvent(a, o) {
      var c, l, u;
      return (l = (c = this.electron.webContents) == null ? void 0 : c.getAllWebContents()) == null || l.forEach((d) => {
        d.on(a, o);
      }), (u = this.electron.app) == null || u.on("web-contents-created", i), () => {
        var d, p;
        (d = this.electron.webContents) == null || d.getAllWebContents().forEach((h) => {
          h.off(a, o);
        }), (p = this.electron.app) == null || p.off("web-contents-created", i);
      };
      function i(d, p) {
        p.on(a, o);
      }
    }
    /**
     * Listen to async messages sent from opposite process
     * @param {string} channel
     * @param {function} listener
     */
    onIpc(a, o) {
      var i;
      (i = this.electron.ipcMain) == null || i.on(a, o);
    }
    onIpcInvoke(a, o) {
      var i, c;
      (c = (i = this.electron.ipcMain) == null ? void 0 : i.handle) == null || c.call(i, a, o);
    }
    /**
     * @param {string} url
     * @param {Function} [logFunction]
     */
    openUrl(a, o = console.error) {
      var i;
      (i = this.electron.shell) == null || i.openExternal(a).catch(o);
    }
    setPreloadFileForSessions({
      filePath: a,
      includeFutureSession: o = !0,
      getSessions: i = () => {
        var c;
        return [(c = this.electron.session) == null ? void 0 : c.defaultSession];
      }
    }) {
      for (const l of i().filter(Boolean))
        c(l);
      o && this.onAppEvent("session-created", (l) => {
        c(l);
      });
      function c(l) {
        typeof l.registerPreloadScript == "function" ? l.registerPreloadScript({
          filePath: a,
          id: "electron-log-preload",
          type: "frame"
        }) : l.setPreloads([...l.getPreloads(), a]);
      }
    }
    /**
     * Sent a message to opposite process
     * @param {string} channel
     * @param {any} message
     */
    sendIpc(a, o) {
      var i, c;
      (c = (i = this.electron.BrowserWindow) == null ? void 0 : i.getAllWindows()) == null || c.forEach((l) => {
        var u, d;
        ((u = l.webContents) == null ? void 0 : u.isDestroyed()) === !1 && ((d = l.webContents) == null ? void 0 : d.isCrashed()) === !1 && l.webContents.send(a, o);
      });
    }
    showErrorBox(a, o) {
      var i;
      (i = this.electron.dialog) == null || i.showErrorBox(a, o);
    }
  }
  return Hc = r, Hc;
}
var Zc, Hh;
function K0() {
  if (Hh) return Zc;
  Hh = 1;
  const t = Xe, e = Zi, r = gt, n = Py();
  let s = !1, a = !1;
  Zc = {
    initialize({
      externalApi: c,
      getSessions: l,
      includeFutureSession: u,
      logger: d,
      preload: p = !0,
      spyRendererConsole: h = !1
    }) {
      c.onAppReady(() => {
        try {
          p && o({
            externalApi: c,
            getSessions: l,
            includeFutureSession: u,
            logger: d,
            preloadOption: p
          }), h && i({ externalApi: c, logger: d });
        } catch (_) {
          d.warn(_);
        }
      });
    }
  };
  function o({
    externalApi: c,
    getSessions: l,
    includeFutureSession: u,
    logger: d,
    preloadOption: p
  }) {
    let h = typeof p == "string" ? p : void 0;
    if (s) {
      d.warn(new Error("log.initialize({ preload }) already called").stack);
      return;
    }
    s = !0;
    try {
      h = r.resolve(
        __dirname,
        "../renderer/electron-log-preload.js"
      );
    } catch {
    }
    if (!h || !t.existsSync(h)) {
      h = r.join(
        c.getAppUserDataPath() || e.tmpdir(),
        "electron-log-preload.js"
      );
      const _ = `
      try {
        (${n.toString()})(require('electron'));
      } catch(e) {
        console.error(e);
      }
    `;
      t.writeFileSync(h, _, "utf8");
    }
    c.setPreloadFileForSessions({
      filePath: h,
      includeFutureSession: u,
      getSessions: l
    });
  }
  function i({ externalApi: c, logger: l }) {
    if (a) {
      l.warn(
        new Error("log.initialize({ spyRendererConsole }) already called").stack
      );
      return;
    }
    a = !0;
    const u = ["debug", "info", "warn", "error"];
    c.onEveryWebContentsEvent(
      "console-message",
      (d, p, h) => {
        l.processMessage({
          data: [h],
          level: u[p],
          variables: { processType: "renderer" }
        });
      }
    );
  }
  return Zc;
}
var Jc, Zh;
function G0() {
  if (Zh) return Jc;
  Zh = 1;
  class t {
    constructor({
      externalApi: n,
      logFn: s = void 0,
      onError: a = void 0,
      showDialog: o = void 0
    } = {}) {
      le(this, "externalApi");
      le(this, "isActive", !1);
      le(this, "logFn");
      le(this, "onError");
      le(this, "showDialog", !0);
      this.createIssue = this.createIssue.bind(this), this.handleError = this.handleError.bind(this), this.handleRejection = this.handleRejection.bind(this), this.setOptions({ externalApi: n, logFn: s, onError: a, showDialog: o }), this.startCatching = this.startCatching.bind(this), this.stopCatching = this.stopCatching.bind(this);
    }
    handle(n, {
      logFn: s = this.logFn,
      onError: a = this.onError,
      processType: o = "browser",
      showDialog: i = this.showDialog,
      errorName: c = ""
    } = {}) {
      var l;
      n = e(n);
      try {
        if (typeof a == "function") {
          const u = ((l = this.externalApi) == null ? void 0 : l.getVersions()) || {}, d = this.createIssue;
          if (a({
            createIssue: d,
            error: n,
            errorName: c,
            processType: o,
            versions: u
          }) === !1)
            return;
        }
        c ? s(c, n) : s(n), i && !c.includes("rejection") && this.externalApi && this.externalApi.showErrorBox(
          `A JavaScript error occurred in the ${o} process`,
          n.stack
        );
      } catch {
        console.error(n);
      }
    }
    setOptions({ externalApi: n, logFn: s, onError: a, showDialog: o }) {
      typeof n == "object" && (this.externalApi = n), typeof s == "function" && (this.logFn = s), typeof a == "function" && (this.onError = a), typeof o == "boolean" && (this.showDialog = o);
    }
    startCatching({ onError: n, showDialog: s } = {}) {
      this.isActive || (this.isActive = !0, this.setOptions({ onError: n, showDialog: s }), process.on("uncaughtException", this.handleError), process.on("unhandledRejection", this.handleRejection));
    }
    stopCatching() {
      this.isActive = !1, process.removeListener("uncaughtException", this.handleError), process.removeListener("unhandledRejection", this.handleRejection);
    }
    createIssue(n, s) {
      var a;
      (a = this.externalApi) == null || a.openUrl(
        `${n}?${new URLSearchParams(s).toString()}`
      );
    }
    handleError(n) {
      this.handle(n, { errorName: "Unhandled" });
    }
    handleRejection(n) {
      const s = n instanceof Error ? n : new Error(JSON.stringify(n));
      this.handle(s, { errorName: "Unhandled rejection" });
    }
  }
  function e(r) {
    if (r instanceof Error)
      return r;
    if (r && typeof r == "object") {
      if (r.message)
        return Object.assign(new Error(r.message), r);
      try {
        return new Error(JSON.stringify(r));
      } catch (n) {
        return new Error(`Couldn't normalize error ${String(r)}: ${n}`);
      }
    }
    return new Error(`Can't normalize error ${String(r)}`);
  }
  return Jc = t, Jc;
}
var Xc, Jh;
function W0() {
  if (Jh) return Xc;
  Jh = 1;
  class t {
    constructor(r = {}) {
      le(this, "disposers", []);
      le(this, "format", "{eventSource}#{eventName}:");
      le(this, "formatters", {
        app: {
          "certificate-error": ({ args: r }) => this.arrayToObject(r.slice(1, 4), [
            "url",
            "error",
            "certificate"
          ]),
          "child-process-gone": ({ args: r }) => r.length === 1 ? r[0] : r,
          "render-process-gone": ({ args: [r, n] }) => n && typeof n == "object" ? { ...n, ...this.getWebContentsDetails(r) } : []
        },
        webContents: {
          "console-message": ({ args: [r, n, s, a] }) => {
            if (!(r < 3))
              return { message: n, source: `${a}:${s}` };
          },
          "did-fail-load": ({ args: r }) => this.arrayToObject(r, [
            "errorCode",
            "errorDescription",
            "validatedURL",
            "isMainFrame",
            "frameProcessId",
            "frameRoutingId"
          ]),
          "did-fail-provisional-load": ({ args: r }) => this.arrayToObject(r, [
            "errorCode",
            "errorDescription",
            "validatedURL",
            "isMainFrame",
            "frameProcessId",
            "frameRoutingId"
          ]),
          "plugin-crashed": ({ args: r }) => this.arrayToObject(r, ["name", "version"]),
          "preload-error": ({ args: r }) => this.arrayToObject(r, ["preloadPath", "error"])
        }
      });
      le(this, "events", {
        app: {
          "certificate-error": !0,
          "child-process-gone": !0,
          "render-process-gone": !0
        },
        webContents: {
          // 'console-message': true,
          "did-fail-load": !0,
          "did-fail-provisional-load": !0,
          "plugin-crashed": !0,
          "preload-error": !0,
          unresponsive: !0
        }
      });
      le(this, "externalApi");
      le(this, "level", "error");
      le(this, "scope", "");
      this.setOptions(r);
    }
    setOptions({
      events: r,
      externalApi: n,
      level: s,
      logger: a,
      format: o,
      formatters: i,
      scope: c
    }) {
      typeof r == "object" && (this.events = r), typeof n == "object" && (this.externalApi = n), typeof s == "string" && (this.level = s), typeof a == "object" && (this.logger = a), (typeof o == "string" || typeof o == "function") && (this.format = o), typeof i == "object" && (this.formatters = i), typeof c == "string" && (this.scope = c);
    }
    startLogging(r = {}) {
      this.setOptions(r), this.disposeListeners();
      for (const n of this.getEventNames(this.events.app))
        this.disposers.push(
          this.externalApi.onAppEvent(n, (...s) => {
            this.handleEvent({ eventSource: "app", eventName: n, handlerArgs: s });
          })
        );
      for (const n of this.getEventNames(this.events.webContents))
        this.disposers.push(
          this.externalApi.onEveryWebContentsEvent(
            n,
            (...s) => {
              this.handleEvent(
                { eventSource: "webContents", eventName: n, handlerArgs: s }
              );
            }
          )
        );
    }
    stopLogging() {
      this.disposeListeners();
    }
    arrayToObject(r, n) {
      const s = {};
      return n.forEach((a, o) => {
        s[a] = r[o];
      }), r.length > n.length && (s.unknownArgs = r.slice(n.length)), s;
    }
    disposeListeners() {
      this.disposers.forEach((r) => r()), this.disposers = [];
    }
    formatEventLog({ eventName: r, eventSource: n, handlerArgs: s }) {
      var d;
      const [a, ...o] = s;
      if (typeof this.format == "function")
        return this.format({ args: o, event: a, eventName: r, eventSource: n });
      const i = (d = this.formatters[n]) == null ? void 0 : d[r];
      let c = o;
      if (typeof i == "function" && (c = i({ args: o, event: a, eventName: r, eventSource: n })), !c)
        return;
      const l = {};
      return Array.isArray(c) ? l.args = c : typeof c == "object" && Object.assign(l, c), n === "webContents" && Object.assign(l, this.getWebContentsDetails(a == null ? void 0 : a.sender)), [this.format.replace("{eventSource}", n === "app" ? "App" : "WebContents").replace("{eventName}", r), l];
    }
    getEventNames(r) {
      return !r || typeof r != "object" ? [] : Object.entries(r).filter(([n, s]) => s).map(([n]) => n);
    }
    getWebContentsDetails(r) {
      if (!(r != null && r.loadURL))
        return {};
      try {
        return {
          webContents: {
            id: r.id,
            url: r.getURL()
          }
        };
      } catch {
        return {};
      }
    }
    handleEvent({ eventName: r, eventSource: n, handlerArgs: s }) {
      var o;
      const a = this.formatEventLog({ eventName: r, eventSource: n, handlerArgs: s });
      if (a) {
        const i = this.scope ? this.logger.scope(this.scope) : this.logger;
        (o = i == null ? void 0 : i[this.level]) == null || o.call(i, ...a);
      }
    }
  }
  return Xc = t, Xc;
}
var Yc, Xh;
function Iy() {
  if (Xh) return Yc;
  Xh = 1;
  const { transform: t } = xn();
  Yc = {
    concatFirstStringElements: e,
    formatScope: n,
    formatText: a,
    formatVariables: s,
    timeZoneFromOffset: r,
    format({ message: o, logger: i, transport: c, data: l = o == null ? void 0 : o.data }) {
      switch (typeof c.format) {
        case "string":
          return t({
            message: o,
            logger: i,
            transforms: [s, n, a],
            transport: c,
            initialData: [c.format, ...l]
          });
        case "function":
          return c.format({
            data: l,
            level: (o == null ? void 0 : o.level) || "info",
            logger: i,
            message: o,
            transport: c
          });
        default:
          return l;
      }
    }
  };
  function e({ data: o }) {
    return typeof o[0] != "string" || typeof o[1] != "string" || o[0].match(/%[1cdfiOos]/) ? o : [`${o[0]} ${o[1]}`, ...o.slice(2)];
  }
  function r(o) {
    const i = Math.abs(o), c = o > 0 ? "-" : "+", l = Math.floor(i / 60).toString().padStart(2, "0"), u = (i % 60).toString().padStart(2, "0");
    return `${c}${l}:${u}`;
  }
  function n({ data: o, logger: i, message: c }) {
    const { defaultLabel: l, labelLength: u } = (i == null ? void 0 : i.scope) || {}, d = o[0];
    let p = c.scope;
    p || (p = l);
    let h;
    return p === "" ? h = u > 0 ? "".padEnd(u + 3) : "" : typeof p == "string" ? h = ` (${p})`.padEnd(u + 3) : h = "", o[0] = d.replace("{scope}", h), o;
  }
  function s({ data: o, message: i }) {
    let c = o[0];
    if (typeof c != "string")
      return o;
    c = c.replace("{level}]", `${i.level}]`.padEnd(6, " "));
    const l = i.date || /* @__PURE__ */ new Date();
    return o[0] = c.replace(/\{(\w+)}/g, (u, d) => {
      var p;
      switch (d) {
        case "level":
          return i.level || "info";
        case "logId":
          return i.logId;
        case "y":
          return l.getFullYear().toString(10);
        case "m":
          return (l.getMonth() + 1).toString(10).padStart(2, "0");
        case "d":
          return l.getDate().toString(10).padStart(2, "0");
        case "h":
          return l.getHours().toString(10).padStart(2, "0");
        case "i":
          return l.getMinutes().toString(10).padStart(2, "0");
        case "s":
          return l.getSeconds().toString(10).padStart(2, "0");
        case "ms":
          return l.getMilliseconds().toString(10).padStart(3, "0");
        case "z":
          return r(l.getTimezoneOffset());
        case "iso":
          return l.toISOString();
        default:
          return ((p = i.variables) == null ? void 0 : p[d]) || u;
      }
    }).trim(), o;
  }
  function a({ data: o }) {
    const i = o[0];
    if (typeof i != "string")
      return o;
    if (i.lastIndexOf("{text}") === i.length - 6)
      return o[0] = i.replace(/\s?{text}/, ""), o[0] === "" && o.shift(), o;
    const l = i.split("{text}");
    let u = [];
    return l[0] !== "" && u.push(l[0]), u = u.concat(o.slice(1)), l[1] !== "" && u.push(l[1]), u;
  }
  return Yc;
}
var Qc = { exports: {} }, Yh;
function Ji() {
  return Yh || (Yh = 1, function(t) {
    const e = A0;
    t.exports = {
      serialize: n,
      maxDepth({ data: s, transport: a, depth: o = (a == null ? void 0 : a.depth) ?? 6 }) {
        if (!s)
          return s;
        if (o < 1)
          return Array.isArray(s) ? "[array]" : typeof s == "object" && s ? "[object]" : s;
        if (Array.isArray(s))
          return s.map((c) => t.exports.maxDepth({
            data: c,
            depth: o - 1
          }));
        if (typeof s != "object" || s && typeof s.toISOString == "function")
          return s;
        if (s === null)
          return null;
        if (s instanceof Error)
          return s;
        const i = {};
        for (const c in s)
          Object.prototype.hasOwnProperty.call(s, c) && (i[c] = t.exports.maxDepth({
            data: s[c],
            depth: o - 1
          }));
        return i;
      },
      toJSON({ data: s }) {
        return JSON.parse(JSON.stringify(s, r()));
      },
      toString({ data: s, transport: a }) {
        const o = (a == null ? void 0 : a.inspectOptions) || {}, i = s.map((c) => {
          if (c !== void 0)
            try {
              const l = JSON.stringify(c, r(), "  ");
              return l === void 0 ? void 0 : JSON.parse(l);
            } catch {
              return c;
            }
        });
        return e.formatWithOptions(o, ...i);
      }
    };
    function r(s = {}) {
      const a = /* @__PURE__ */ new WeakSet();
      return function(o, i) {
        if (typeof i == "object" && i !== null) {
          if (a.has(i))
            return;
          a.add(i);
        }
        return n(o, i, s);
      };
    }
    function n(s, a, o = {}) {
      const i = (o == null ? void 0 : o.serializeMapAndSet) !== !1;
      return a instanceof Error ? a.stack : a && (typeof a == "function" ? `[function] ${a.toString()}` : a instanceof Date ? a.toISOString() : i && a instanceof Map && Object.fromEntries ? Object.fromEntries(a) : i && a instanceof Set && Array.from ? Array.from(a) : a);
    }
  }(Qc)), Qc.exports;
}
var el, Qh;
function Hu() {
  if (Qh) return el;
  Qh = 1, el = {
    transformStyles: n,
    applyAnsiStyles({ data: s }) {
      return n(s, e, r);
    },
    removeStyles({ data: s }) {
      return n(s, () => "");
    }
  };
  const t = {
    unset: "\x1B[0m",
    black: "\x1B[30m",
    red: "\x1B[31m",
    green: "\x1B[32m",
    yellow: "\x1B[33m",
    blue: "\x1B[34m",
    magenta: "\x1B[35m",
    cyan: "\x1B[36m",
    white: "\x1B[37m",
    gray: "\x1B[90m"
  };
  function e(s) {
    const a = s.replace(/color:\s*(\w+).*/, "$1").toLowerCase();
    return t[a] || "";
  }
  function r(s) {
    return s + t.unset;
  }
  function n(s, a, o) {
    const i = {};
    return s.reduce((c, l, u, d) => {
      if (i[u])
        return c;
      if (typeof l == "string") {
        let p = u, h = !1;
        l = l.replace(/%[1cdfiOos]/g, (_) => {
          if (p += 1, _ !== "%c")
            return _;
          const y = d[p];
          return typeof y == "string" ? (i[p] = !0, h = !0, a(y, l)) : _;
        }), h && o && (l = o(l));
      }
      return c.push(l), c;
    }, []);
  }
  return el;
}
var tl, ep;
function H0() {
  if (ep) return tl;
  ep = 1;
  const {
    concatFirstStringElements: t,
    format: e
  } = Iy(), { maxDepth: r, toJSON: n } = Ji(), {
    applyAnsiStyles: s,
    removeStyles: a
  } = Hu(), { transform: o } = xn(), i = {
    error: console.error,
    warn: console.warn,
    info: console.info,
    verbose: console.info,
    debug: console.debug,
    silly: console.debug,
    log: console.log
  };
  tl = u;
  const l = `%c{h}:{i}:{s}.{ms}{scope}%c ${process.platform === "win32" ? ">" : "›"} {text}`;
  Object.assign(u, {
    DEFAULT_FORMAT: l
  });
  function u(y) {
    return Object.assign($, {
      colorMap: {
        error: "red",
        warn: "yellow",
        info: "cyan",
        verbose: "unset",
        debug: "gray",
        silly: "gray",
        default: "unset"
      },
      format: l,
      level: "silly",
      transforms: [
        d,
        e,
        h,
        t,
        r,
        n
      ],
      useStyles: process.env.FORCE_STYLES,
      writeFn({ message: g }) {
        (i[g.level] || i.info)(...g.data);
      }
    });
    function $(g) {
      const w = o({ logger: y, message: g, transport: $ });
      $.writeFn({
        message: { ...g, data: w }
      });
    }
  }
  function d({ data: y, message: $, transport: g }) {
    return typeof g.format != "string" || !g.format.includes("%c") ? y : [
      `color:${_($.level, g)}`,
      "color:unset",
      ...y
    ];
  }
  function p(y, $) {
    if (typeof y == "boolean")
      return y;
    const w = $ === "error" || $ === "warn" ? process.stderr : process.stdout;
    return w && w.isTTY;
  }
  function h(y) {
    const { message: $, transport: g } = y;
    return (p(g.useStyles, $.level) ? s : a)(y);
  }
  function _(y, $) {
    return $.colorMap[y] || $.colorMap.default;
  }
  return tl;
}
var rl, tp;
function Ay() {
  if (tp) return rl;
  tp = 1;
  const t = Ey, e = Xe, r = Zi;
  class n extends t {
    constructor({
      path: i,
      writeOptions: c = { encoding: "utf8", flag: "a", mode: 438 },
      writeAsync: l = !1
    }) {
      super();
      le(this, "asyncWriteQueue", []);
      le(this, "bytesWritten", 0);
      le(this, "hasActiveAsyncWriting", !1);
      le(this, "path", null);
      le(this, "initialSize");
      le(this, "writeOptions", null);
      le(this, "writeAsync", !1);
      this.path = i, this.writeOptions = c, this.writeAsync = l;
    }
    get size() {
      return this.getSize();
    }
    clear() {
      try {
        return e.writeFileSync(this.path, "", {
          mode: this.writeOptions.mode,
          flag: "w"
        }), this.reset(), !0;
      } catch (i) {
        return i.code === "ENOENT" ? !0 : (this.emit("error", i, this), !1);
      }
    }
    crop(i) {
      try {
        const c = s(this.path, i || 4096);
        this.clear(), this.writeLine(`[log cropped]${r.EOL}${c}`);
      } catch (c) {
        this.emit(
          "error",
          new Error(`Couldn't crop file ${this.path}. ${c.message}`),
          this
        );
      }
    }
    getSize() {
      if (this.initialSize === void 0)
        try {
          const i = e.statSync(this.path);
          this.initialSize = i.size;
        } catch {
          this.initialSize = 0;
        }
      return this.initialSize + this.bytesWritten;
    }
    increaseBytesWrittenCounter(i) {
      this.bytesWritten += Buffer.byteLength(i, this.writeOptions.encoding);
    }
    isNull() {
      return !1;
    }
    nextAsyncWrite() {
      const i = this;
      if (this.hasActiveAsyncWriting || this.asyncWriteQueue.length === 0)
        return;
      const c = this.asyncWriteQueue.join("");
      this.asyncWriteQueue = [], this.hasActiveAsyncWriting = !0, e.writeFile(this.path, c, this.writeOptions, (l) => {
        i.hasActiveAsyncWriting = !1, l ? i.emit(
          "error",
          new Error(`Couldn't write to ${i.path}. ${l.message}`),
          this
        ) : i.increaseBytesWrittenCounter(c), i.nextAsyncWrite();
      });
    }
    reset() {
      this.initialSize = void 0, this.bytesWritten = 0;
    }
    toString() {
      return this.path;
    }
    writeLine(i) {
      if (i += r.EOL, this.writeAsync) {
        this.asyncWriteQueue.push(i), this.nextAsyncWrite();
        return;
      }
      try {
        e.writeFileSync(this.path, i, this.writeOptions), this.increaseBytesWrittenCounter(i);
      } catch (c) {
        this.emit(
          "error",
          new Error(`Couldn't write to ${this.path}. ${c.message}`),
          this
        );
      }
    }
  }
  rl = n;
  function s(a, o) {
    const i = Buffer.alloc(o), c = e.statSync(a), l = Math.min(c.size, o), u = Math.max(0, c.size - o), d = e.openSync(a, "r"), p = e.readSync(d, i, 0, l, u);
    return e.closeSync(d), i.toString("utf8", 0, p);
  }
  return rl;
}
var nl, rp;
function Z0() {
  if (rp) return nl;
  rp = 1;
  const t = Ay();
  class e extends t {
    clear() {
    }
    crop() {
    }
    getSize() {
      return 0;
    }
    isNull() {
      return !0;
    }
    writeLine() {
    }
  }
  return nl = e, nl;
}
var sl, np;
function J0() {
  if (np) return sl;
  np = 1;
  const t = Ey, e = Xe, r = gt, n = Ay(), s = Z0();
  class a extends t {
    constructor() {
      super();
      le(this, "store", {});
      this.emitError = this.emitError.bind(this);
    }
    /**
     * Provide a File object corresponding to the filePath
     * @param {string} filePath
     * @param {WriteOptions} [writeOptions]
     * @param {boolean} [writeAsync]
     * @return {File}
     */
    provide({ filePath: c, writeOptions: l = {}, writeAsync: u = !1 }) {
      let d;
      try {
        if (c = r.resolve(c), this.store[c])
          return this.store[c];
        d = this.createFile({ filePath: c, writeOptions: l, writeAsync: u });
      } catch (p) {
        d = new s({ path: c }), this.emitError(p, d);
      }
      return d.on("error", this.emitError), this.store[c] = d, d;
    }
    /**
     * @param {string} filePath
     * @param {WriteOptions} writeOptions
     * @param {boolean} async
     * @return {File}
     * @private
     */
    createFile({ filePath: c, writeOptions: l, writeAsync: u }) {
      return this.testFileWriting({ filePath: c, writeOptions: l }), new n({ path: c, writeOptions: l, writeAsync: u });
    }
    /**
     * @param {Error} error
     * @param {File} file
     * @private
     */
    emitError(c, l) {
      this.emit("error", c, l);
    }
    /**
     * @param {string} filePath
     * @param {WriteOptions} writeOptions
     * @private
     */
    testFileWriting({ filePath: c, writeOptions: l }) {
      e.mkdirSync(r.dirname(c), { recursive: !0 }), e.writeFileSync(c, "", { flag: "a", mode: l.mode });
    }
  }
  return sl = a, sl;
}
var al, sp;
function X0() {
  if (sp) return al;
  sp = 1;
  const t = Xe, e = Zi, r = gt, n = J0(), { transform: s } = xn(), { removeStyles: a } = Hu(), {
    format: o,
    concatFirstStringElements: i
  } = Iy(), { toString: c } = Ji();
  al = u;
  const l = new n();
  function u(p, { registry: h = l, externalApi: _ } = {}) {
    let y;
    return h.listenerCount("error") < 1 && h.on("error", (I, D) => {
      w(`Can't write to ${D}`, I);
    }), Object.assign($, {
      fileName: d(p.variables.processType),
      format: "[{y}-{m}-{d} {h}:{i}:{s}.{ms}] [{level}]{scope} {text}",
      getFile: E,
      inspectOptions: { depth: 5 },
      level: "silly",
      maxSize: 1024 ** 2,
      readAllLogs: P,
      sync: !0,
      transforms: [a, o, i, c],
      writeOptions: { flag: "a", mode: 438, encoding: "utf8" },
      archiveLogFn(I) {
        const D = I.toString(), z = r.parse(D);
        try {
          t.renameSync(D, r.join(z.dir, `${z.name}.old${z.ext}`));
        } catch (ue) {
          w("Could not rotate log", ue);
          const ne = Math.round($.maxSize / 4);
          I.crop(Math.min(ne, 256 * 1024));
        }
      },
      resolvePathFn(I) {
        return r.join(I.libraryDefaultDir, I.fileName);
      },
      setAppName(I) {
        p.dependencies.externalApi.setAppName(I);
      }
    });
    function $(I) {
      const D = E(I);
      $.maxSize > 0 && D.size > $.maxSize && ($.archiveLogFn(D), D.reset());
      const ue = s({ logger: p, message: I, transport: $ });
      D.writeLine(ue);
    }
    function g() {
      y || (y = Object.create(
        Object.prototype,
        {
          ...Object.getOwnPropertyDescriptors(
            _.getPathVariables()
          ),
          fileName: {
            get() {
              return $.fileName;
            },
            enumerable: !0
          }
        }
      ), typeof $.archiveLog == "function" && ($.archiveLogFn = $.archiveLog, w("archiveLog is deprecated. Use archiveLogFn instead")), typeof $.resolvePath == "function" && ($.resolvePathFn = $.resolvePath, w("resolvePath is deprecated. Use resolvePathFn instead")));
    }
    function w(I, D = null, z = "error") {
      const ue = [`electron-log.transports.file: ${I}`];
      D && ue.push(D), p.transports.console({ data: ue, date: /* @__PURE__ */ new Date(), level: z });
    }
    function E(I) {
      g();
      const D = $.resolvePathFn(y, I);
      return h.provide({
        filePath: D,
        writeAsync: !$.sync,
        writeOptions: $.writeOptions
      });
    }
    function P({ fileFilter: I = (D) => D.endsWith(".log") } = {}) {
      g();
      const D = r.dirname($.resolvePathFn(y));
      return t.existsSync(D) ? t.readdirSync(D).map((z) => r.join(D, z)).filter(I).map((z) => {
        try {
          return {
            path: z,
            lines: t.readFileSync(z, "utf8").split(e.EOL)
          };
        } catch {
          return null;
        }
      }).filter(Boolean) : [];
    }
  }
  function d(p = process.type) {
    switch (p) {
      case "renderer":
        return "renderer.log";
      case "worker":
        return "worker.log";
      default:
        return "main.log";
    }
  }
  return al;
}
var ol, ap;
function Y0() {
  if (ap) return ol;
  ap = 1;
  const { maxDepth: t, toJSON: e } = Ji(), { transform: r } = xn();
  ol = n;
  function n(s, { externalApi: a }) {
    return Object.assign(o, {
      depth: 3,
      eventId: "__ELECTRON_LOG_IPC__",
      level: s.isDev ? "silly" : !1,
      transforms: [e, t]
    }), a != null && a.isElectron() ? o : void 0;
    function o(i) {
      var c;
      ((c = i == null ? void 0 : i.variables) == null ? void 0 : c.processType) !== "renderer" && (a == null || a.sendIpc(o.eventId, {
        ...i,
        data: r({ logger: s, message: i, transport: o })
      }));
    }
  }
  return ol;
}
var il, op;
function Q0() {
  if (op) return il;
  op = 1;
  const t = T0, e = N0, { transform: r } = xn(), { removeStyles: n } = Hu(), { toJSON: s, maxDepth: a } = Ji();
  il = o;
  function o(i) {
    return Object.assign(c, {
      client: { name: "electron-application" },
      depth: 6,
      level: !1,
      requestOptions: {},
      transforms: [n, s, a],
      makeBodyFn({ message: l }) {
        return JSON.stringify({
          client: c.client,
          data: l.data,
          date: l.date.getTime(),
          level: l.level,
          scope: l.scope,
          variables: l.variables
        });
      },
      processErrorFn({ error: l }) {
        i.processMessage(
          {
            data: [`electron-log: can't POST ${c.url}`, l],
            level: "warn"
          },
          { transports: ["console", "file"] }
        );
      },
      sendRequestFn({ serverUrl: l, requestOptions: u, body: d }) {
        const h = (l.startsWith("https:") ? e : t).request(l, {
          method: "POST",
          ...u,
          headers: {
            "Content-Type": "application/json",
            "Content-Length": d.length,
            ...u.headers
          }
        });
        return h.write(d), h.end(), h;
      }
    });
    function c(l) {
      if (!c.url)
        return;
      const u = c.makeBodyFn({
        logger: i,
        message: { ...l, data: r({ logger: i, message: l, transport: c }) },
        transport: c
      }), d = c.sendRequestFn({
        serverUrl: c.url,
        requestOptions: c.requestOptions,
        body: Buffer.from(u, "utf8")
      });
      d.on("error", (p) => c.processErrorFn({
        error: p,
        logger: i,
        message: l,
        request: d,
        transport: c
      }));
    }
  }
  return il;
}
var cl, ip;
function Ty() {
  if (ip) return cl;
  ip = 1;
  const t = Oy(), e = G0(), r = W0(), n = H0(), s = X0(), a = Y0(), o = Q0();
  cl = i;
  function i({ dependencies: c, initializeFn: l }) {
    var d;
    const u = new t({
      dependencies: c,
      errorHandler: new e(),
      eventLogger: new r(),
      initializeFn: l,
      isDev: (d = c.externalApi) == null ? void 0 : d.isDev(),
      logId: "default",
      transportFactories: {
        console: n,
        file: s,
        ipc: a,
        remote: o
      },
      variables: {
        processType: "main"
      }
    });
    return u.default = u, u.Logger = t, u.processInternalErrorFn = (p) => {
      u.transports.console.writeFn({
        message: {
          data: ["Unhandled electron-log error", p],
          level: "error"
        }
      });
    }, u;
  }
  return cl;
}
var ll, cp;
function eb() {
  if (cp) return ll;
  cp = 1;
  const t = Gu, e = B0(), { initialize: r } = K0(), n = Ty(), s = new e({ electron: t }), a = n({
    dependencies: { externalApi: s },
    initializeFn: r
  });
  ll = a, s.onIpc("__ELECTRON_LOG__", (i, c) => {
    c.scope && a.Logger.getInstance(c).scope(c.scope);
    const l = new Date(c.date);
    o({
      ...c,
      date: l.getTime() ? l : /* @__PURE__ */ new Date()
    });
  }), s.onIpcInvoke("__ELECTRON_LOG__", (i, { cmd: c = "", logId: l }) => {
    switch (c) {
      case "getOptions":
        return {
          levels: a.Logger.getInstance({ logId: l }).levels,
          logId: l
        };
      default:
        return o({ data: [`Unknown cmd '${c}'`], level: "error" }), {};
    }
  });
  function o(i) {
    var c;
    (c = a.Logger.getInstance(i)) == null || c.processMessage(i);
  }
  return ll;
}
var ul, lp;
function tb() {
  if (lp) return ul;
  lp = 1;
  const t = ky(), e = Ty(), r = new t();
  return ul = e({
    dependencies: { externalApi: r }
  }), ul;
}
const rb = typeof process > "u" || process.type === "renderer" || process.type === "worker", nb = typeof process == "object" && process.type === "browser";
rb ? (Py(), Yo.exports = V0()) : nb ? Yo.exports = eb() : Yo.exports = tb();
var sb = Yo.exports;
const ke = /* @__PURE__ */ Wu(sb);
function j(t, e, r) {
  function n(i, c) {
    if (i._zod || Object.defineProperty(i, "_zod", {
      value: {
        def: c,
        constr: o,
        traits: /* @__PURE__ */ new Set()
      },
      enumerable: !1
    }), i._zod.traits.has(t))
      return;
    i._zod.traits.add(t), e(i, c);
    const l = o.prototype, u = Object.keys(l);
    for (let d = 0; d < u.length; d++) {
      const p = u[d];
      p in i || (i[p] = l[p].bind(i));
    }
  }
  const s = (r == null ? void 0 : r.Parent) ?? Object;
  class a extends s {
  }
  Object.defineProperty(a, "name", { value: t });
  function o(i) {
    var c;
    const l = r != null && r.Parent ? new a() : this;
    n(l, i), (c = l._zod).deferred ?? (c.deferred = []);
    for (const u of l._zod.deferred)
      u();
    return l;
  }
  return Object.defineProperty(o, "init", { value: n }), Object.defineProperty(o, Symbol.hasInstance, {
    value: (i) => {
      var c, l;
      return r != null && r.Parent && i instanceof r.Parent ? !0 : (l = (c = i == null ? void 0 : i._zod) == null ? void 0 : c.traits) == null ? void 0 : l.has(t);
    }
  }), Object.defineProperty(o, "name", { value: t }), o;
}
class cs extends Error {
  constructor() {
    super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
  }
}
class Ny extends Error {
  constructor(e) {
    super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
  }
}
const Cy = {};
function sn(t) {
  return Cy;
}
function ab(t) {
  const e = Object.values(t).filter((n) => typeof n == "number");
  return Object.entries(t).filter(([n, s]) => e.indexOf(+n) === -1).map(([n, s]) => s);
}
function eu(t, e) {
  return typeof e == "bigint" ? e.toString() : e;
}
function Zu(t) {
  return {
    get value() {
      {
        const e = t();
        return Object.defineProperty(this, "value", { value: e }), e;
      }
    }
  };
}
function Ju(t) {
  return t == null;
}
function Xu(t) {
  const e = t.startsWith("^") ? 1 : 0, r = t.endsWith("$") ? t.length - 1 : t.length;
  return t.slice(e, r);
}
function ob(t, e) {
  const r = (t.toString().split(".")[1] || "").length, n = e.toString();
  let s = (n.split(".")[1] || "").length;
  if (s === 0 && /\d?e-\d?/.test(n)) {
    const c = n.match(/\d?e-(\d?)/);
    c != null && c[1] && (s = Number.parseInt(c[1]));
  }
  const a = r > s ? r : s, o = Number.parseInt(t.toFixed(a).replace(".", "")), i = Number.parseInt(e.toFixed(a).replace(".", ""));
  return o % i / 10 ** a;
}
const up = Symbol("evaluating");
function Oe(t, e, r) {
  let n;
  Object.defineProperty(t, e, {
    get() {
      if (n !== up)
        return n === void 0 && (n = up, n = r()), n;
    },
    set(s) {
      Object.defineProperty(t, e, {
        value: s
        // configurable: true,
      });
    },
    configurable: !0
  });
}
function Ln(t, e, r) {
  Object.defineProperty(t, e, {
    value: r,
    writable: !0,
    enumerable: !0,
    configurable: !0
  });
}
function Fn(...t) {
  const e = {};
  for (const r of t) {
    const n = Object.getOwnPropertyDescriptors(r);
    Object.assign(e, n);
  }
  return Object.defineProperties({}, e);
}
function dp(t) {
  return JSON.stringify(t);
}
function ib(t) {
  return t.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
const jy = "captureStackTrace" in Error ? Error.captureStackTrace : (...t) => {
};
function vi(t) {
  return typeof t == "object" && t !== null && !Array.isArray(t);
}
const cb = Zu(() => {
  var t;
  if (typeof navigator < "u" && ((t = navigator == null ? void 0 : navigator.userAgent) != null && t.includes("Cloudflare")))
    return !1;
  try {
    const e = Function;
    return new e(""), !0;
  } catch {
    return !1;
  }
});
function gs(t) {
  if (vi(t) === !1)
    return !1;
  const e = t.constructor;
  if (e === void 0 || typeof e != "function")
    return !0;
  const r = e.prototype;
  return !(vi(r) === !1 || Object.prototype.hasOwnProperty.call(r, "isPrototypeOf") === !1);
}
function My(t) {
  return gs(t) ? { ...t } : Array.isArray(t) ? [...t] : t;
}
const lb = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function ys(t) {
  return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function on(t, e, r) {
  const n = new t._zod.constr(e ?? t._zod.def);
  return (!e || r != null && r.parent) && (n._zod.parent = t), n;
}
function oe(t) {
  const e = t;
  if (!e)
    return {};
  if (typeof e == "string")
    return { error: () => e };
  if ((e == null ? void 0 : e.message) !== void 0) {
    if ((e == null ? void 0 : e.error) !== void 0)
      throw new Error("Cannot specify both `message` and `error` params");
    e.error = e.message;
  }
  return delete e.message, typeof e.error == "string" ? { ...e, error: () => e.error } : e;
}
function ub(t) {
  return Object.keys(t).filter((e) => t[e]._zod.optin === "optional" && t[e]._zod.optout === "optional");
}
const db = {
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-34028234663852886e22, 34028234663852886e22],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
};
function fb(t, e) {
  const r = t._zod.def, n = Fn(t._zod.def, {
    get shape() {
      const s = {};
      for (const a in e) {
        if (!(a in r.shape))
          throw new Error(`Unrecognized key: "${a}"`);
        e[a] && (s[a] = r.shape[a]);
      }
      return Ln(this, "shape", s), s;
    },
    checks: []
  });
  return on(t, n);
}
function hb(t, e) {
  const r = t._zod.def, n = Fn(t._zod.def, {
    get shape() {
      const s = { ...t._zod.def.shape };
      for (const a in e) {
        if (!(a in r.shape))
          throw new Error(`Unrecognized key: "${a}"`);
        e[a] && delete s[a];
      }
      return Ln(this, "shape", s), s;
    },
    checks: []
  });
  return on(t, n);
}
function pb(t, e) {
  if (!gs(e))
    throw new Error("Invalid input to extend: expected a plain object");
  const r = t._zod.def.checks;
  if (r && r.length > 0)
    throw new Error("Object schemas containing refinements cannot be extended. Use `.safeExtend()` instead.");
  const s = Fn(t._zod.def, {
    get shape() {
      const a = { ...t._zod.def.shape, ...e };
      return Ln(this, "shape", a), a;
    },
    checks: []
  });
  return on(t, s);
}
function mb(t, e) {
  if (!gs(e))
    throw new Error("Invalid input to safeExtend: expected a plain object");
  const r = {
    ...t._zod.def,
    get shape() {
      const n = { ...t._zod.def.shape, ...e };
      return Ln(this, "shape", n), n;
    },
    checks: t._zod.def.checks
  };
  return on(t, r);
}
function gb(t, e) {
  const r = Fn(t._zod.def, {
    get shape() {
      const n = { ...t._zod.def.shape, ...e._zod.def.shape };
      return Ln(this, "shape", n), n;
    },
    get catchall() {
      return e._zod.def.catchall;
    },
    checks: []
    // delete existing checks
  });
  return on(t, r);
}
function yb(t, e, r) {
  const n = Fn(e._zod.def, {
    get shape() {
      const s = e._zod.def.shape, a = { ...s };
      if (r)
        for (const o in r) {
          if (!(o in s))
            throw new Error(`Unrecognized key: "${o}"`);
          r[o] && (a[o] = t ? new t({
            type: "optional",
            innerType: s[o]
          }) : s[o]);
        }
      else
        for (const o in s)
          a[o] = t ? new t({
            type: "optional",
            innerType: s[o]
          }) : s[o];
      return Ln(this, "shape", a), a;
    },
    checks: []
  });
  return on(e, n);
}
function _b(t, e, r) {
  const n = Fn(e._zod.def, {
    get shape() {
      const s = e._zod.def.shape, a = { ...s };
      if (r)
        for (const o in r) {
          if (!(o in a))
            throw new Error(`Unrecognized key: "${o}"`);
          r[o] && (a[o] = new t({
            type: "nonoptional",
            innerType: s[o]
          }));
        }
      else
        for (const o in s)
          a[o] = new t({
            type: "nonoptional",
            innerType: s[o]
          });
      return Ln(this, "shape", a), a;
    },
    checks: []
  });
  return on(e, n);
}
function ns(t, e = 0) {
  var r;
  if (t.aborted === !0)
    return !0;
  for (let n = e; n < t.issues.length; n++)
    if (((r = t.issues[n]) == null ? void 0 : r.continue) !== !0)
      return !0;
  return !1;
}
function ss(t, e) {
  return e.map((r) => {
    var n;
    return (n = r).path ?? (n.path = []), r.path.unshift(t), r;
  });
}
function to(t) {
  return typeof t == "string" ? t : t == null ? void 0 : t.message;
}
function an(t, e, r) {
  var s, a, o, i, c, l;
  const n = { ...t, path: t.path ?? [] };
  if (!t.message) {
    const u = to((o = (a = (s = t.inst) == null ? void 0 : s._zod.def) == null ? void 0 : a.error) == null ? void 0 : o.call(a, t)) ?? to((i = e == null ? void 0 : e.error) == null ? void 0 : i.call(e, t)) ?? to((c = r.customError) == null ? void 0 : c.call(r, t)) ?? to((l = r.localeError) == null ? void 0 : l.call(r, t)) ?? "Invalid input";
    n.message = u;
  }
  return delete n.inst, delete n.continue, e != null && e.reportInput || delete n.input, n;
}
function Yu(t) {
  return Array.isArray(t) ? "array" : typeof t == "string" ? "string" : "unknown";
}
function Aa(...t) {
  const [e, r, n] = t;
  return typeof e == "string" ? {
    message: e,
    code: "custom",
    input: r,
    inst: n
  } : { ...e };
}
const Dy = (t, e) => {
  t.name = "$ZodError", Object.defineProperty(t, "_zod", {
    value: t._zod,
    enumerable: !1
  }), Object.defineProperty(t, "issues", {
    value: e,
    enumerable: !1
  }), t.message = JSON.stringify(e, eu, 2), Object.defineProperty(t, "toString", {
    value: () => t.message,
    enumerable: !1
  });
}, xy = j("$ZodError", Dy), Ly = j("$ZodError", Dy, { Parent: Error });
function $b(t, e = (r) => r.message) {
  const r = {}, n = [];
  for (const s of t.issues)
    s.path.length > 0 ? (r[s.path[0]] = r[s.path[0]] || [], r[s.path[0]].push(e(s))) : n.push(e(s));
  return { formErrors: n, fieldErrors: r };
}
function wb(t, e = (r) => r.message) {
  const r = { _errors: [] }, n = (s) => {
    for (const a of s.issues)
      if (a.code === "invalid_union" && a.errors.length)
        a.errors.map((o) => n({ issues: o }));
      else if (a.code === "invalid_key")
        n({ issues: a.issues });
      else if (a.code === "invalid_element")
        n({ issues: a.issues });
      else if (a.path.length === 0)
        r._errors.push(e(a));
      else {
        let o = r, i = 0;
        for (; i < a.path.length; ) {
          const c = a.path[i];
          i === a.path.length - 1 ? (o[c] = o[c] || { _errors: [] }, o[c]._errors.push(e(a))) : o[c] = o[c] || { _errors: [] }, o = o[c], i++;
        }
      }
  };
  return n(t), r;
}
const Qu = (t) => (e, r, n, s) => {
  const a = n ? Object.assign(n, { async: !1 }) : { async: !1 }, o = e._zod.run({ value: r, issues: [] }, a);
  if (o instanceof Promise)
    throw new cs();
  if (o.issues.length) {
    const i = new ((s == null ? void 0 : s.Err) ?? t)(o.issues.map((c) => an(c, a, sn())));
    throw jy(i, s == null ? void 0 : s.callee), i;
  }
  return o.value;
}, ed = (t) => async (e, r, n, s) => {
  const a = n ? Object.assign(n, { async: !0 }) : { async: !0 };
  let o = e._zod.run({ value: r, issues: [] }, a);
  if (o instanceof Promise && (o = await o), o.issues.length) {
    const i = new ((s == null ? void 0 : s.Err) ?? t)(o.issues.map((c) => an(c, a, sn())));
    throw jy(i, s == null ? void 0 : s.callee), i;
  }
  return o.value;
}, Xi = (t) => (e, r, n) => {
  const s = n ? { ...n, async: !1 } : { async: !1 }, a = e._zod.run({ value: r, issues: [] }, s);
  if (a instanceof Promise)
    throw new cs();
  return a.issues.length ? {
    success: !1,
    error: new (t ?? xy)(a.issues.map((o) => an(o, s, sn())))
  } : { success: !0, data: a.value };
}, vb = /* @__PURE__ */ Xi(Ly), Yi = (t) => async (e, r, n) => {
  const s = n ? Object.assign(n, { async: !0 }) : { async: !0 };
  let a = e._zod.run({ value: r, issues: [] }, s);
  return a instanceof Promise && (a = await a), a.issues.length ? {
    success: !1,
    error: new t(a.issues.map((o) => an(o, s, sn())))
  } : { success: !0, data: a.value };
}, bb = /* @__PURE__ */ Yi(Ly), Eb = (t) => (e, r, n) => {
  const s = n ? Object.assign(n, { direction: "backward" }) : { direction: "backward" };
  return Qu(t)(e, r, s);
}, Sb = (t) => (e, r, n) => Qu(t)(e, r, n), Rb = (t) => async (e, r, n) => {
  const s = n ? Object.assign(n, { direction: "backward" }) : { direction: "backward" };
  return ed(t)(e, r, s);
}, Pb = (t) => async (e, r, n) => ed(t)(e, r, n), Ob = (t) => (e, r, n) => {
  const s = n ? Object.assign(n, { direction: "backward" }) : { direction: "backward" };
  return Xi(t)(e, r, s);
}, kb = (t) => (e, r, n) => Xi(t)(e, r, n), Ib = (t) => async (e, r, n) => {
  const s = n ? Object.assign(n, { direction: "backward" }) : { direction: "backward" };
  return Yi(t)(e, r, s);
}, Ab = (t) => async (e, r, n) => Yi(t)(e, r, n), Tb = /^[cC][^\s-]{8,}$/, Nb = /^[0-9a-z]+$/, Cb = /^[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{26}$/, jb = /^[0-9a-vA-V]{20}$/, Mb = /^[A-Za-z0-9]{27}$/, Db = /^[a-zA-Z0-9_-]{21}$/, xb = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, Lb = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, fp = (t) => t ? new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${t}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Fb = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, zb = "^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$";
function Ub() {
  return new RegExp(zb, "u");
}
const Vb = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, qb = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, Bb = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, Kb = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::|([0-9a-fA-F]{1,4})?::([0-9a-fA-F]{1,4}:?){0,6})\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, Gb = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, Fy = /^[A-Za-z0-9_-]*$/, Wb = /^\+(?:[0-9]){6,14}[0-9]$/, zy = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))", Hb = /* @__PURE__ */ new RegExp(`^${zy}$`);
function Uy(t) {
  const e = "(?:[01]\\d|2[0-3]):[0-5]\\d";
  return typeof t.precision == "number" ? t.precision === -1 ? `${e}` : t.precision === 0 ? `${e}:[0-5]\\d` : `${e}:[0-5]\\d\\.\\d{${t.precision}}` : `${e}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function Zb(t) {
  return new RegExp(`^${Uy(t)}$`);
}
function Jb(t) {
  const e = Uy({ precision: t.precision }), r = ["Z"];
  t.local && r.push(""), t.offset && r.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
  const n = `${e}(?:${r.join("|")})`;
  return new RegExp(`^${zy}T(?:${n})$`);
}
const Xb = (t) => {
  const e = t ? `[\\s\\S]{${(t == null ? void 0 : t.minimum) ?? 0},${(t == null ? void 0 : t.maximum) ?? ""}}` : "[\\s\\S]*";
  return new RegExp(`^${e}$`);
}, Yb = /^-?\d+$/, Qb = /^-?\d+(?:\.\d+)?/, eE = /^(?:true|false)$/i, tE = /^[^A-Z]*$/, rE = /^[^a-z]*$/, Tt = /* @__PURE__ */ j("$ZodCheck", (t, e) => {
  var r;
  t._zod ?? (t._zod = {}), t._zod.def = e, (r = t._zod).onattach ?? (r.onattach = []);
}), Vy = {
  number: "number",
  bigint: "bigint",
  object: "date"
}, qy = /* @__PURE__ */ j("$ZodCheckLessThan", (t, e) => {
  Tt.init(t, e);
  const r = Vy[typeof e.value];
  t._zod.onattach.push((n) => {
    const s = n._zod.bag, a = (e.inclusive ? s.maximum : s.exclusiveMaximum) ?? Number.POSITIVE_INFINITY;
    e.value < a && (e.inclusive ? s.maximum = e.value : s.exclusiveMaximum = e.value);
  }), t._zod.check = (n) => {
    (e.inclusive ? n.value <= e.value : n.value < e.value) || n.issues.push({
      origin: r,
      code: "too_big",
      maximum: e.value,
      input: n.value,
      inclusive: e.inclusive,
      inst: t,
      continue: !e.abort
    });
  };
}), By = /* @__PURE__ */ j("$ZodCheckGreaterThan", (t, e) => {
  Tt.init(t, e);
  const r = Vy[typeof e.value];
  t._zod.onattach.push((n) => {
    const s = n._zod.bag, a = (e.inclusive ? s.minimum : s.exclusiveMinimum) ?? Number.NEGATIVE_INFINITY;
    e.value > a && (e.inclusive ? s.minimum = e.value : s.exclusiveMinimum = e.value);
  }), t._zod.check = (n) => {
    (e.inclusive ? n.value >= e.value : n.value > e.value) || n.issues.push({
      origin: r,
      code: "too_small",
      minimum: e.value,
      input: n.value,
      inclusive: e.inclusive,
      inst: t,
      continue: !e.abort
    });
  };
}), nE = /* @__PURE__ */ j("$ZodCheckMultipleOf", (t, e) => {
  Tt.init(t, e), t._zod.onattach.push((r) => {
    var n;
    (n = r._zod.bag).multipleOf ?? (n.multipleOf = e.value);
  }), t._zod.check = (r) => {
    if (typeof r.value != typeof e.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    (typeof r.value == "bigint" ? r.value % e.value === BigInt(0) : ob(r.value, e.value) === 0) || r.issues.push({
      origin: typeof r.value,
      code: "not_multiple_of",
      divisor: e.value,
      input: r.value,
      inst: t,
      continue: !e.abort
    });
  };
}), sE = /* @__PURE__ */ j("$ZodCheckNumberFormat", (t, e) => {
  var o;
  Tt.init(t, e), e.format = e.format || "float64";
  const r = (o = e.format) == null ? void 0 : o.includes("int"), n = r ? "int" : "number", [s, a] = db[e.format];
  t._zod.onattach.push((i) => {
    const c = i._zod.bag;
    c.format = e.format, c.minimum = s, c.maximum = a, r && (c.pattern = Yb);
  }), t._zod.check = (i) => {
    const c = i.value;
    if (r) {
      if (!Number.isInteger(c)) {
        i.issues.push({
          expected: n,
          format: e.format,
          code: "invalid_type",
          continue: !1,
          input: c,
          inst: t
        });
        return;
      }
      if (!Number.isSafeInteger(c)) {
        c > 0 ? i.issues.push({
          input: c,
          code: "too_big",
          maximum: Number.MAX_SAFE_INTEGER,
          note: "Integers must be within the safe integer range.",
          inst: t,
          origin: n,
          continue: !e.abort
        }) : i.issues.push({
          input: c,
          code: "too_small",
          minimum: Number.MIN_SAFE_INTEGER,
          note: "Integers must be within the safe integer range.",
          inst: t,
          origin: n,
          continue: !e.abort
        });
        return;
      }
    }
    c < s && i.issues.push({
      origin: "number",
      input: c,
      code: "too_small",
      minimum: s,
      inclusive: !0,
      inst: t,
      continue: !e.abort
    }), c > a && i.issues.push({
      origin: "number",
      input: c,
      code: "too_big",
      maximum: a,
      inst: t
    });
  };
}), aE = /* @__PURE__ */ j("$ZodCheckMaxLength", (t, e) => {
  var r;
  Tt.init(t, e), (r = t._zod.def).when ?? (r.when = (n) => {
    const s = n.value;
    return !Ju(s) && s.length !== void 0;
  }), t._zod.onattach.push((n) => {
    const s = n._zod.bag.maximum ?? Number.POSITIVE_INFINITY;
    e.maximum < s && (n._zod.bag.maximum = e.maximum);
  }), t._zod.check = (n) => {
    const s = n.value;
    if (s.length <= e.maximum)
      return;
    const o = Yu(s);
    n.issues.push({
      origin: o,
      code: "too_big",
      maximum: e.maximum,
      inclusive: !0,
      input: s,
      inst: t,
      continue: !e.abort
    });
  };
}), oE = /* @__PURE__ */ j("$ZodCheckMinLength", (t, e) => {
  var r;
  Tt.init(t, e), (r = t._zod.def).when ?? (r.when = (n) => {
    const s = n.value;
    return !Ju(s) && s.length !== void 0;
  }), t._zod.onattach.push((n) => {
    const s = n._zod.bag.minimum ?? Number.NEGATIVE_INFINITY;
    e.minimum > s && (n._zod.bag.minimum = e.minimum);
  }), t._zod.check = (n) => {
    const s = n.value;
    if (s.length >= e.minimum)
      return;
    const o = Yu(s);
    n.issues.push({
      origin: o,
      code: "too_small",
      minimum: e.minimum,
      inclusive: !0,
      input: s,
      inst: t,
      continue: !e.abort
    });
  };
}), iE = /* @__PURE__ */ j("$ZodCheckLengthEquals", (t, e) => {
  var r;
  Tt.init(t, e), (r = t._zod.def).when ?? (r.when = (n) => {
    const s = n.value;
    return !Ju(s) && s.length !== void 0;
  }), t._zod.onattach.push((n) => {
    const s = n._zod.bag;
    s.minimum = e.length, s.maximum = e.length, s.length = e.length;
  }), t._zod.check = (n) => {
    const s = n.value, a = s.length;
    if (a === e.length)
      return;
    const o = Yu(s), i = a > e.length;
    n.issues.push({
      origin: o,
      ...i ? { code: "too_big", maximum: e.length } : { code: "too_small", minimum: e.length },
      inclusive: !0,
      exact: !0,
      input: n.value,
      inst: t,
      continue: !e.abort
    });
  };
}), Qi = /* @__PURE__ */ j("$ZodCheckStringFormat", (t, e) => {
  var r, n;
  Tt.init(t, e), t._zod.onattach.push((s) => {
    const a = s._zod.bag;
    a.format = e.format, e.pattern && (a.patterns ?? (a.patterns = /* @__PURE__ */ new Set()), a.patterns.add(e.pattern));
  }), e.pattern ? (r = t._zod).check ?? (r.check = (s) => {
    e.pattern.lastIndex = 0, !e.pattern.test(s.value) && s.issues.push({
      origin: "string",
      code: "invalid_format",
      format: e.format,
      input: s.value,
      ...e.pattern ? { pattern: e.pattern.toString() } : {},
      inst: t,
      continue: !e.abort
    });
  }) : (n = t._zod).check ?? (n.check = () => {
  });
}), cE = /* @__PURE__ */ j("$ZodCheckRegex", (t, e) => {
  Qi.init(t, e), t._zod.check = (r) => {
    e.pattern.lastIndex = 0, !e.pattern.test(r.value) && r.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: r.value,
      pattern: e.pattern.toString(),
      inst: t,
      continue: !e.abort
    });
  };
}), lE = /* @__PURE__ */ j("$ZodCheckLowerCase", (t, e) => {
  e.pattern ?? (e.pattern = tE), Qi.init(t, e);
}), uE = /* @__PURE__ */ j("$ZodCheckUpperCase", (t, e) => {
  e.pattern ?? (e.pattern = rE), Qi.init(t, e);
}), dE = /* @__PURE__ */ j("$ZodCheckIncludes", (t, e) => {
  Tt.init(t, e);
  const r = ys(e.includes), n = new RegExp(typeof e.position == "number" ? `^.{${e.position}}${r}` : r);
  e.pattern = n, t._zod.onattach.push((s) => {
    const a = s._zod.bag;
    a.patterns ?? (a.patterns = /* @__PURE__ */ new Set()), a.patterns.add(n);
  }), t._zod.check = (s) => {
    s.value.includes(e.includes, e.position) || s.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: e.includes,
      input: s.value,
      inst: t,
      continue: !e.abort
    });
  };
}), fE = /* @__PURE__ */ j("$ZodCheckStartsWith", (t, e) => {
  Tt.init(t, e);
  const r = new RegExp(`^${ys(e.prefix)}.*`);
  e.pattern ?? (e.pattern = r), t._zod.onattach.push((n) => {
    const s = n._zod.bag;
    s.patterns ?? (s.patterns = /* @__PURE__ */ new Set()), s.patterns.add(r);
  }), t._zod.check = (n) => {
    n.value.startsWith(e.prefix) || n.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: e.prefix,
      input: n.value,
      inst: t,
      continue: !e.abort
    });
  };
}), hE = /* @__PURE__ */ j("$ZodCheckEndsWith", (t, e) => {
  Tt.init(t, e);
  const r = new RegExp(`.*${ys(e.suffix)}$`);
  e.pattern ?? (e.pattern = r), t._zod.onattach.push((n) => {
    const s = n._zod.bag;
    s.patterns ?? (s.patterns = /* @__PURE__ */ new Set()), s.patterns.add(r);
  }), t._zod.check = (n) => {
    n.value.endsWith(e.suffix) || n.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: e.suffix,
      input: n.value,
      inst: t,
      continue: !e.abort
    });
  };
}), pE = /* @__PURE__ */ j("$ZodCheckOverwrite", (t, e) => {
  Tt.init(t, e), t._zod.check = (r) => {
    r.value = e.tx(r.value);
  };
});
class mE {
  constructor(e = []) {
    this.content = [], this.indent = 0, this && (this.args = e);
  }
  indented(e) {
    this.indent += 1, e(this), this.indent -= 1;
  }
  write(e) {
    if (typeof e == "function") {
      e(this, { execution: "sync" }), e(this, { execution: "async" });
      return;
    }
    const n = e.split(`
`).filter((o) => o), s = Math.min(...n.map((o) => o.length - o.trimStart().length)), a = n.map((o) => o.slice(s)).map((o) => " ".repeat(this.indent * 2) + o);
    for (const o of a)
      this.content.push(o);
  }
  compile() {
    const e = Function, r = this == null ? void 0 : this.args, s = [...((this == null ? void 0 : this.content) ?? [""]).map((a) => `  ${a}`)];
    return new e(...r, s.join(`
`));
  }
}
const gE = {
  major: 4,
  minor: 1,
  patch: 13
}, je = /* @__PURE__ */ j("$ZodType", (t, e) => {
  var s;
  var r;
  t ?? (t = {}), t._zod.def = e, t._zod.bag = t._zod.bag || {}, t._zod.version = gE;
  const n = [...t._zod.def.checks ?? []];
  t._zod.traits.has("$ZodCheck") && n.unshift(t);
  for (const a of n)
    for (const o of a._zod.onattach)
      o(t);
  if (n.length === 0)
    (r = t._zod).deferred ?? (r.deferred = []), (s = t._zod.deferred) == null || s.push(() => {
      t._zod.run = t._zod.parse;
    });
  else {
    const a = (i, c, l) => {
      let u = ns(i), d;
      for (const p of c) {
        if (p._zod.def.when) {
          if (!p._zod.def.when(i))
            continue;
        } else if (u)
          continue;
        const h = i.issues.length, _ = p._zod.check(i);
        if (_ instanceof Promise && (l == null ? void 0 : l.async) === !1)
          throw new cs();
        if (d || _ instanceof Promise)
          d = (d ?? Promise.resolve()).then(async () => {
            await _, i.issues.length !== h && (u || (u = ns(i, h)));
          });
        else {
          if (i.issues.length === h)
            continue;
          u || (u = ns(i, h));
        }
      }
      return d ? d.then(() => i) : i;
    }, o = (i, c, l) => {
      if (ns(i))
        return i.aborted = !0, i;
      const u = a(c, n, l);
      if (u instanceof Promise) {
        if (l.async === !1)
          throw new cs();
        return u.then((d) => t._zod.parse(d, l));
      }
      return t._zod.parse(u, l);
    };
    t._zod.run = (i, c) => {
      if (c.skipChecks)
        return t._zod.parse(i, c);
      if (c.direction === "backward") {
        const u = t._zod.parse({ value: i.value, issues: [] }, { ...c, skipChecks: !0 });
        return u instanceof Promise ? u.then((d) => o(d, i, c)) : o(u, i, c);
      }
      const l = t._zod.parse(i, c);
      if (l instanceof Promise) {
        if (c.async === !1)
          throw new cs();
        return l.then((u) => a(u, n, c));
      }
      return a(l, n, c);
    };
  }
  t["~standard"] = {
    validate: (a) => {
      var o;
      try {
        const i = vb(t, a);
        return i.success ? { value: i.data } : { issues: (o = i.error) == null ? void 0 : o.issues };
      } catch {
        return bb(t, a).then((c) => {
          var l;
          return c.success ? { value: c.data } : { issues: (l = c.error) == null ? void 0 : l.issues };
        });
      }
    },
    vendor: "zod",
    version: 1
  };
}), td = /* @__PURE__ */ j("$ZodString", (t, e) => {
  var r;
  je.init(t, e), t._zod.pattern = [...((r = t == null ? void 0 : t._zod.bag) == null ? void 0 : r.patterns) ?? []].pop() ?? Xb(t._zod.bag), t._zod.parse = (n, s) => {
    if (e.coerce)
      try {
        n.value = String(n.value);
      } catch {
      }
    return typeof n.value == "string" || n.issues.push({
      expected: "string",
      code: "invalid_type",
      input: n.value,
      inst: t
    }), n;
  };
}), De = /* @__PURE__ */ j("$ZodStringFormat", (t, e) => {
  Qi.init(t, e), td.init(t, e);
}), yE = /* @__PURE__ */ j("$ZodGUID", (t, e) => {
  e.pattern ?? (e.pattern = Lb), De.init(t, e);
}), _E = /* @__PURE__ */ j("$ZodUUID", (t, e) => {
  if (e.version) {
    const n = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    }[e.version];
    if (n === void 0)
      throw new Error(`Invalid UUID version: "${e.version}"`);
    e.pattern ?? (e.pattern = fp(n));
  } else
    e.pattern ?? (e.pattern = fp());
  De.init(t, e);
}), $E = /* @__PURE__ */ j("$ZodEmail", (t, e) => {
  e.pattern ?? (e.pattern = Fb), De.init(t, e);
}), wE = /* @__PURE__ */ j("$ZodURL", (t, e) => {
  De.init(t, e), t._zod.check = (r) => {
    try {
      const n = r.value.trim(), s = new URL(n);
      e.hostname && (e.hostname.lastIndex = 0, e.hostname.test(s.hostname) || r.issues.push({
        code: "invalid_format",
        format: "url",
        note: "Invalid hostname",
        pattern: e.hostname.source,
        input: r.value,
        inst: t,
        continue: !e.abort
      })), e.protocol && (e.protocol.lastIndex = 0, e.protocol.test(s.protocol.endsWith(":") ? s.protocol.slice(0, -1) : s.protocol) || r.issues.push({
        code: "invalid_format",
        format: "url",
        note: "Invalid protocol",
        pattern: e.protocol.source,
        input: r.value,
        inst: t,
        continue: !e.abort
      })), e.normalize ? r.value = s.href : r.value = n;
      return;
    } catch {
      r.issues.push({
        code: "invalid_format",
        format: "url",
        input: r.value,
        inst: t,
        continue: !e.abort
      });
    }
  };
}), vE = /* @__PURE__ */ j("$ZodEmoji", (t, e) => {
  e.pattern ?? (e.pattern = Ub()), De.init(t, e);
}), bE = /* @__PURE__ */ j("$ZodNanoID", (t, e) => {
  e.pattern ?? (e.pattern = Db), De.init(t, e);
}), EE = /* @__PURE__ */ j("$ZodCUID", (t, e) => {
  e.pattern ?? (e.pattern = Tb), De.init(t, e);
}), SE = /* @__PURE__ */ j("$ZodCUID2", (t, e) => {
  e.pattern ?? (e.pattern = Nb), De.init(t, e);
}), RE = /* @__PURE__ */ j("$ZodULID", (t, e) => {
  e.pattern ?? (e.pattern = Cb), De.init(t, e);
}), PE = /* @__PURE__ */ j("$ZodXID", (t, e) => {
  e.pattern ?? (e.pattern = jb), De.init(t, e);
}), OE = /* @__PURE__ */ j("$ZodKSUID", (t, e) => {
  e.pattern ?? (e.pattern = Mb), De.init(t, e);
}), kE = /* @__PURE__ */ j("$ZodISODateTime", (t, e) => {
  e.pattern ?? (e.pattern = Jb(e)), De.init(t, e);
}), IE = /* @__PURE__ */ j("$ZodISODate", (t, e) => {
  e.pattern ?? (e.pattern = Hb), De.init(t, e);
}), AE = /* @__PURE__ */ j("$ZodISOTime", (t, e) => {
  e.pattern ?? (e.pattern = Zb(e)), De.init(t, e);
}), TE = /* @__PURE__ */ j("$ZodISODuration", (t, e) => {
  e.pattern ?? (e.pattern = xb), De.init(t, e);
}), NE = /* @__PURE__ */ j("$ZodIPv4", (t, e) => {
  e.pattern ?? (e.pattern = Vb), De.init(t, e), t._zod.bag.format = "ipv4";
}), CE = /* @__PURE__ */ j("$ZodIPv6", (t, e) => {
  e.pattern ?? (e.pattern = qb), De.init(t, e), t._zod.bag.format = "ipv6", t._zod.check = (r) => {
    try {
      new URL(`http://[${r.value}]`);
    } catch {
      r.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: r.value,
        inst: t,
        continue: !e.abort
      });
    }
  };
}), jE = /* @__PURE__ */ j("$ZodCIDRv4", (t, e) => {
  e.pattern ?? (e.pattern = Bb), De.init(t, e);
}), ME = /* @__PURE__ */ j("$ZodCIDRv6", (t, e) => {
  e.pattern ?? (e.pattern = Kb), De.init(t, e), t._zod.check = (r) => {
    const n = r.value.split("/");
    try {
      if (n.length !== 2)
        throw new Error();
      const [s, a] = n;
      if (!a)
        throw new Error();
      const o = Number(a);
      if (`${o}` !== a)
        throw new Error();
      if (o < 0 || o > 128)
        throw new Error();
      new URL(`http://[${s}]`);
    } catch {
      r.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: r.value,
        inst: t,
        continue: !e.abort
      });
    }
  };
});
function Ky(t) {
  if (t === "")
    return !0;
  if (t.length % 4 !== 0)
    return !1;
  try {
    return atob(t), !0;
  } catch {
    return !1;
  }
}
const DE = /* @__PURE__ */ j("$ZodBase64", (t, e) => {
  e.pattern ?? (e.pattern = Gb), De.init(t, e), t._zod.bag.contentEncoding = "base64", t._zod.check = (r) => {
    Ky(r.value) || r.issues.push({
      code: "invalid_format",
      format: "base64",
      input: r.value,
      inst: t,
      continue: !e.abort
    });
  };
});
function xE(t) {
  if (!Fy.test(t))
    return !1;
  const e = t.replace(/[-_]/g, (n) => n === "-" ? "+" : "/"), r = e.padEnd(Math.ceil(e.length / 4) * 4, "=");
  return Ky(r);
}
const LE = /* @__PURE__ */ j("$ZodBase64URL", (t, e) => {
  e.pattern ?? (e.pattern = Fy), De.init(t, e), t._zod.bag.contentEncoding = "base64url", t._zod.check = (r) => {
    xE(r.value) || r.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: r.value,
      inst: t,
      continue: !e.abort
    });
  };
}), FE = /* @__PURE__ */ j("$ZodE164", (t, e) => {
  e.pattern ?? (e.pattern = Wb), De.init(t, e);
});
function zE(t, e = null) {
  try {
    const r = t.split(".");
    if (r.length !== 3)
      return !1;
    const [n] = r;
    if (!n)
      return !1;
    const s = JSON.parse(atob(n));
    return !("typ" in s && (s == null ? void 0 : s.typ) !== "JWT" || !s.alg || e && (!("alg" in s) || s.alg !== e));
  } catch {
    return !1;
  }
}
const UE = /* @__PURE__ */ j("$ZodJWT", (t, e) => {
  De.init(t, e), t._zod.check = (r) => {
    zE(r.value, e.alg) || r.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: r.value,
      inst: t,
      continue: !e.abort
    });
  };
}), Gy = /* @__PURE__ */ j("$ZodNumber", (t, e) => {
  je.init(t, e), t._zod.pattern = t._zod.bag.pattern ?? Qb, t._zod.parse = (r, n) => {
    if (e.coerce)
      try {
        r.value = Number(r.value);
      } catch {
      }
    const s = r.value;
    if (typeof s == "number" && !Number.isNaN(s) && Number.isFinite(s))
      return r;
    const a = typeof s == "number" ? Number.isNaN(s) ? "NaN" : Number.isFinite(s) ? void 0 : "Infinity" : void 0;
    return r.issues.push({
      expected: "number",
      code: "invalid_type",
      input: s,
      inst: t,
      ...a ? { received: a } : {}
    }), r;
  };
}), VE = /* @__PURE__ */ j("$ZodNumberFormat", (t, e) => {
  sE.init(t, e), Gy.init(t, e);
}), qE = /* @__PURE__ */ j("$ZodBoolean", (t, e) => {
  je.init(t, e), t._zod.pattern = eE, t._zod.parse = (r, n) => {
    if (e.coerce)
      try {
        r.value = !!r.value;
      } catch {
      }
    const s = r.value;
    return typeof s == "boolean" || r.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input: s,
      inst: t
    }), r;
  };
}), BE = /* @__PURE__ */ j("$ZodAny", (t, e) => {
  je.init(t, e), t._zod.parse = (r) => r;
}), KE = /* @__PURE__ */ j("$ZodUnknown", (t, e) => {
  je.init(t, e), t._zod.parse = (r) => r;
}), GE = /* @__PURE__ */ j("$ZodNever", (t, e) => {
  je.init(t, e), t._zod.parse = (r, n) => (r.issues.push({
    expected: "never",
    code: "invalid_type",
    input: r.value,
    inst: t
  }), r);
});
function hp(t, e, r) {
  t.issues.length && e.issues.push(...ss(r, t.issues)), e.value[r] = t.value;
}
const WE = /* @__PURE__ */ j("$ZodArray", (t, e) => {
  je.init(t, e), t._zod.parse = (r, n) => {
    const s = r.value;
    if (!Array.isArray(s))
      return r.issues.push({
        expected: "array",
        code: "invalid_type",
        input: s,
        inst: t
      }), r;
    r.value = Array(s.length);
    const a = [];
    for (let o = 0; o < s.length; o++) {
      const i = s[o], c = e.element._zod.run({
        value: i,
        issues: []
      }, n);
      c instanceof Promise ? a.push(c.then((l) => hp(l, r, o))) : hp(c, r, o);
    }
    return a.length ? Promise.all(a).then(() => r) : r;
  };
});
function bi(t, e, r, n) {
  t.issues.length && e.issues.push(...ss(r, t.issues)), t.value === void 0 ? r in n && (e.value[r] = void 0) : e.value[r] = t.value;
}
function Wy(t) {
  var n, s, a, o;
  const e = Object.keys(t.shape);
  for (const i of e)
    if (!((o = (a = (s = (n = t.shape) == null ? void 0 : n[i]) == null ? void 0 : s._zod) == null ? void 0 : a.traits) != null && o.has("$ZodType")))
      throw new Error(`Invalid element at key "${i}": expected a Zod schema`);
  const r = ub(t.shape);
  return {
    ...t,
    keys: e,
    keySet: new Set(e),
    numKeys: e.length,
    optionalKeys: new Set(r)
  };
}
function Hy(t, e, r, n, s, a) {
  const o = [], i = s.keySet, c = s.catchall._zod, l = c.def.type;
  for (const u in e) {
    if (i.has(u))
      continue;
    if (l === "never") {
      o.push(u);
      continue;
    }
    const d = c.run({ value: e[u], issues: [] }, n);
    d instanceof Promise ? t.push(d.then((p) => bi(p, r, u, e))) : bi(d, r, u, e);
  }
  return o.length && r.issues.push({
    code: "unrecognized_keys",
    keys: o,
    input: e,
    inst: a
  }), t.length ? Promise.all(t).then(() => r) : r;
}
const HE = /* @__PURE__ */ j("$ZodObject", (t, e) => {
  je.init(t, e);
  const r = Object.getOwnPropertyDescriptor(e, "shape");
  if (!(r != null && r.get)) {
    const i = e.shape;
    Object.defineProperty(e, "shape", {
      get: () => {
        const c = { ...i };
        return Object.defineProperty(e, "shape", {
          value: c
        }), c;
      }
    });
  }
  const n = Zu(() => Wy(e));
  Oe(t._zod, "propValues", () => {
    const i = e.shape, c = {};
    for (const l in i) {
      const u = i[l]._zod;
      if (u.values) {
        c[l] ?? (c[l] = /* @__PURE__ */ new Set());
        for (const d of u.values)
          c[l].add(d);
      }
    }
    return c;
  });
  const s = vi, a = e.catchall;
  let o;
  t._zod.parse = (i, c) => {
    o ?? (o = n.value);
    const l = i.value;
    if (!s(l))
      return i.issues.push({
        expected: "object",
        code: "invalid_type",
        input: l,
        inst: t
      }), i;
    i.value = {};
    const u = [], d = o.shape;
    for (const p of o.keys) {
      const _ = d[p]._zod.run({ value: l[p], issues: [] }, c);
      _ instanceof Promise ? u.push(_.then((y) => bi(y, i, p, l))) : bi(_, i, p, l);
    }
    return a ? Hy(u, l, i, c, n.value, t) : u.length ? Promise.all(u).then(() => i) : i;
  };
}), ZE = /* @__PURE__ */ j("$ZodObjectJIT", (t, e) => {
  HE.init(t, e);
  const r = t._zod.parse, n = Zu(() => Wy(e)), s = (p) => {
    const h = new mE(["shape", "payload", "ctx"]), _ = n.value, y = (E) => {
      const P = dp(E);
      return `shape[${P}]._zod.run({ value: input[${P}], issues: [] }, ctx)`;
    };
    h.write("const input = payload.value;");
    const $ = /* @__PURE__ */ Object.create(null);
    let g = 0;
    for (const E of _.keys)
      $[E] = `key_${g++}`;
    h.write("const newResult = {};");
    for (const E of _.keys) {
      const P = $[E], I = dp(E);
      h.write(`const ${P} = ${y(E)};`), h.write(`
        if (${P}.issues.length) {
          payload.issues = payload.issues.concat(${P}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${I}, ...iss.path] : [${I}]
          })));
        }
        
        
        if (${P}.value === undefined) {
          if (${I} in input) {
            newResult[${I}] = undefined;
          }
        } else {
          newResult[${I}] = ${P}.value;
        }
        
      `);
    }
    h.write("payload.value = newResult;"), h.write("return payload;");
    const w = h.compile();
    return (E, P) => w(p, E, P);
  };
  let a;
  const o = vi, i = !Cy.jitless, l = i && cb.value, u = e.catchall;
  let d;
  t._zod.parse = (p, h) => {
    d ?? (d = n.value);
    const _ = p.value;
    return o(_) ? i && l && (h == null ? void 0 : h.async) === !1 && h.jitless !== !0 ? (a || (a = s(e.shape)), p = a(p, h), u ? Hy([], _, p, h, d, t) : p) : r(p, h) : (p.issues.push({
      expected: "object",
      code: "invalid_type",
      input: _,
      inst: t
    }), p);
  };
});
function pp(t, e, r, n) {
  for (const a of t)
    if (a.issues.length === 0)
      return e.value = a.value, e;
  const s = t.filter((a) => !ns(a));
  return s.length === 1 ? (e.value = s[0].value, s[0]) : (e.issues.push({
    code: "invalid_union",
    input: e.value,
    inst: r,
    errors: t.map((a) => a.issues.map((o) => an(o, n, sn())))
  }), e);
}
const JE = /* @__PURE__ */ j("$ZodUnion", (t, e) => {
  je.init(t, e), Oe(t._zod, "optin", () => e.options.some((s) => s._zod.optin === "optional") ? "optional" : void 0), Oe(t._zod, "optout", () => e.options.some((s) => s._zod.optout === "optional") ? "optional" : void 0), Oe(t._zod, "values", () => {
    if (e.options.every((s) => s._zod.values))
      return new Set(e.options.flatMap((s) => Array.from(s._zod.values)));
  }), Oe(t._zod, "pattern", () => {
    if (e.options.every((s) => s._zod.pattern)) {
      const s = e.options.map((a) => a._zod.pattern);
      return new RegExp(`^(${s.map((a) => Xu(a.source)).join("|")})$`);
    }
  });
  const r = e.options.length === 1, n = e.options[0]._zod.run;
  t._zod.parse = (s, a) => {
    if (r)
      return n(s, a);
    let o = !1;
    const i = [];
    for (const c of e.options) {
      const l = c._zod.run({
        value: s.value,
        issues: []
      }, a);
      if (l instanceof Promise)
        i.push(l), o = !0;
      else {
        if (l.issues.length === 0)
          return l;
        i.push(l);
      }
    }
    return o ? Promise.all(i).then((c) => pp(c, s, t, a)) : pp(i, s, t, a);
  };
}), XE = /* @__PURE__ */ j("$ZodIntersection", (t, e) => {
  je.init(t, e), t._zod.parse = (r, n) => {
    const s = r.value, a = e.left._zod.run({ value: s, issues: [] }, n), o = e.right._zod.run({ value: s, issues: [] }, n);
    return a instanceof Promise || o instanceof Promise ? Promise.all([a, o]).then(([c, l]) => mp(r, c, l)) : mp(r, a, o);
  };
});
function tu(t, e) {
  if (t === e)
    return { valid: !0, data: t };
  if (t instanceof Date && e instanceof Date && +t == +e)
    return { valid: !0, data: t };
  if (gs(t) && gs(e)) {
    const r = Object.keys(e), n = Object.keys(t).filter((a) => r.indexOf(a) !== -1), s = { ...t, ...e };
    for (const a of n) {
      const o = tu(t[a], e[a]);
      if (!o.valid)
        return {
          valid: !1,
          mergeErrorPath: [a, ...o.mergeErrorPath]
        };
      s[a] = o.data;
    }
    return { valid: !0, data: s };
  }
  if (Array.isArray(t) && Array.isArray(e)) {
    if (t.length !== e.length)
      return { valid: !1, mergeErrorPath: [] };
    const r = [];
    for (let n = 0; n < t.length; n++) {
      const s = t[n], a = e[n], o = tu(s, a);
      if (!o.valid)
        return {
          valid: !1,
          mergeErrorPath: [n, ...o.mergeErrorPath]
        };
      r.push(o.data);
    }
    return { valid: !0, data: r };
  }
  return { valid: !1, mergeErrorPath: [] };
}
function mp(t, e, r) {
  if (e.issues.length && t.issues.push(...e.issues), r.issues.length && t.issues.push(...r.issues), ns(t))
    return t;
  const n = tu(e.value, r.value);
  if (!n.valid)
    throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(n.mergeErrorPath)}`);
  return t.value = n.data, t;
}
const YE = /* @__PURE__ */ j("$ZodRecord", (t, e) => {
  je.init(t, e), t._zod.parse = (r, n) => {
    const s = r.value;
    if (!gs(s))
      return r.issues.push({
        expected: "record",
        code: "invalid_type",
        input: s,
        inst: t
      }), r;
    const a = [], o = e.keyType._zod.values;
    if (o) {
      r.value = {};
      const i = /* @__PURE__ */ new Set();
      for (const l of o)
        if (typeof l == "string" || typeof l == "number" || typeof l == "symbol") {
          i.add(typeof l == "number" ? l.toString() : l);
          const u = e.valueType._zod.run({ value: s[l], issues: [] }, n);
          u instanceof Promise ? a.push(u.then((d) => {
            d.issues.length && r.issues.push(...ss(l, d.issues)), r.value[l] = d.value;
          })) : (u.issues.length && r.issues.push(...ss(l, u.issues)), r.value[l] = u.value);
        }
      let c;
      for (const l in s)
        i.has(l) || (c = c ?? [], c.push(l));
      c && c.length > 0 && r.issues.push({
        code: "unrecognized_keys",
        input: s,
        inst: t,
        keys: c
      });
    } else {
      r.value = {};
      for (const i of Reflect.ownKeys(s)) {
        if (i === "__proto__")
          continue;
        const c = e.keyType._zod.run({ value: i, issues: [] }, n);
        if (c instanceof Promise)
          throw new Error("Async schemas not supported in object keys currently");
        if (c.issues.length) {
          r.issues.push({
            code: "invalid_key",
            origin: "record",
            issues: c.issues.map((u) => an(u, n, sn())),
            input: i,
            path: [i],
            inst: t
          }), r.value[c.value] = c.value;
          continue;
        }
        const l = e.valueType._zod.run({ value: s[i], issues: [] }, n);
        l instanceof Promise ? a.push(l.then((u) => {
          u.issues.length && r.issues.push(...ss(i, u.issues)), r.value[c.value] = u.value;
        })) : (l.issues.length && r.issues.push(...ss(i, l.issues)), r.value[c.value] = l.value);
      }
    }
    return a.length ? Promise.all(a).then(() => r) : r;
  };
}), QE = /* @__PURE__ */ j("$ZodEnum", (t, e) => {
  je.init(t, e);
  const r = ab(e.entries), n = new Set(r);
  t._zod.values = n, t._zod.pattern = new RegExp(`^(${r.filter((s) => lb.has(typeof s)).map((s) => typeof s == "string" ? ys(s) : s.toString()).join("|")})$`), t._zod.parse = (s, a) => {
    const o = s.value;
    return n.has(o) || s.issues.push({
      code: "invalid_value",
      values: r,
      input: o,
      inst: t
    }), s;
  };
}), eS = /* @__PURE__ */ j("$ZodLiteral", (t, e) => {
  if (je.init(t, e), e.values.length === 0)
    throw new Error("Cannot create literal schema with no valid values");
  const r = new Set(e.values);
  t._zod.values = r, t._zod.pattern = new RegExp(`^(${e.values.map((n) => typeof n == "string" ? ys(n) : n ? ys(n.toString()) : String(n)).join("|")})$`), t._zod.parse = (n, s) => {
    const a = n.value;
    return r.has(a) || n.issues.push({
      code: "invalid_value",
      values: e.values,
      input: a,
      inst: t
    }), n;
  };
}), tS = /* @__PURE__ */ j("$ZodTransform", (t, e) => {
  je.init(t, e), t._zod.parse = (r, n) => {
    if (n.direction === "backward")
      throw new Ny(t.constructor.name);
    const s = e.transform(r.value, r);
    if (n.async)
      return (s instanceof Promise ? s : Promise.resolve(s)).then((o) => (r.value = o, r));
    if (s instanceof Promise)
      throw new cs();
    return r.value = s, r;
  };
});
function gp(t, e) {
  return t.issues.length && e === void 0 ? { issues: [], value: void 0 } : t;
}
const rS = /* @__PURE__ */ j("$ZodOptional", (t, e) => {
  je.init(t, e), t._zod.optin = "optional", t._zod.optout = "optional", Oe(t._zod, "values", () => e.innerType._zod.values ? /* @__PURE__ */ new Set([...e.innerType._zod.values, void 0]) : void 0), Oe(t._zod, "pattern", () => {
    const r = e.innerType._zod.pattern;
    return r ? new RegExp(`^(${Xu(r.source)})?$`) : void 0;
  }), t._zod.parse = (r, n) => {
    if (e.innerType._zod.optin === "optional") {
      const s = e.innerType._zod.run(r, n);
      return s instanceof Promise ? s.then((a) => gp(a, r.value)) : gp(s, r.value);
    }
    return r.value === void 0 ? r : e.innerType._zod.run(r, n);
  };
}), nS = /* @__PURE__ */ j("$ZodNullable", (t, e) => {
  je.init(t, e), Oe(t._zod, "optin", () => e.innerType._zod.optin), Oe(t._zod, "optout", () => e.innerType._zod.optout), Oe(t._zod, "pattern", () => {
    const r = e.innerType._zod.pattern;
    return r ? new RegExp(`^(${Xu(r.source)}|null)$`) : void 0;
  }), Oe(t._zod, "values", () => e.innerType._zod.values ? /* @__PURE__ */ new Set([...e.innerType._zod.values, null]) : void 0), t._zod.parse = (r, n) => r.value === null ? r : e.innerType._zod.run(r, n);
}), sS = /* @__PURE__ */ j("$ZodDefault", (t, e) => {
  je.init(t, e), t._zod.optin = "optional", Oe(t._zod, "values", () => e.innerType._zod.values), t._zod.parse = (r, n) => {
    if (n.direction === "backward")
      return e.innerType._zod.run(r, n);
    if (r.value === void 0)
      return r.value = e.defaultValue, r;
    const s = e.innerType._zod.run(r, n);
    return s instanceof Promise ? s.then((a) => yp(a, e)) : yp(s, e);
  };
});
function yp(t, e) {
  return t.value === void 0 && (t.value = e.defaultValue), t;
}
const aS = /* @__PURE__ */ j("$ZodPrefault", (t, e) => {
  je.init(t, e), t._zod.optin = "optional", Oe(t._zod, "values", () => e.innerType._zod.values), t._zod.parse = (r, n) => (n.direction === "backward" || r.value === void 0 && (r.value = e.defaultValue), e.innerType._zod.run(r, n));
}), oS = /* @__PURE__ */ j("$ZodNonOptional", (t, e) => {
  je.init(t, e), Oe(t._zod, "values", () => {
    const r = e.innerType._zod.values;
    return r ? new Set([...r].filter((n) => n !== void 0)) : void 0;
  }), t._zod.parse = (r, n) => {
    const s = e.innerType._zod.run(r, n);
    return s instanceof Promise ? s.then((a) => _p(a, t)) : _p(s, t);
  };
});
function _p(t, e) {
  return !t.issues.length && t.value === void 0 && t.issues.push({
    code: "invalid_type",
    expected: "nonoptional",
    input: t.value,
    inst: e
  }), t;
}
const iS = /* @__PURE__ */ j("$ZodCatch", (t, e) => {
  je.init(t, e), Oe(t._zod, "optin", () => e.innerType._zod.optin), Oe(t._zod, "optout", () => e.innerType._zod.optout), Oe(t._zod, "values", () => e.innerType._zod.values), t._zod.parse = (r, n) => {
    if (n.direction === "backward")
      return e.innerType._zod.run(r, n);
    const s = e.innerType._zod.run(r, n);
    return s instanceof Promise ? s.then((a) => (r.value = a.value, a.issues.length && (r.value = e.catchValue({
      ...r,
      error: {
        issues: a.issues.map((o) => an(o, n, sn()))
      },
      input: r.value
    }), r.issues = []), r)) : (r.value = s.value, s.issues.length && (r.value = e.catchValue({
      ...r,
      error: {
        issues: s.issues.map((a) => an(a, n, sn()))
      },
      input: r.value
    }), r.issues = []), r);
  };
}), cS = /* @__PURE__ */ j("$ZodPipe", (t, e) => {
  je.init(t, e), Oe(t._zod, "values", () => e.in._zod.values), Oe(t._zod, "optin", () => e.in._zod.optin), Oe(t._zod, "optout", () => e.out._zod.optout), Oe(t._zod, "propValues", () => e.in._zod.propValues), t._zod.parse = (r, n) => {
    if (n.direction === "backward") {
      const a = e.out._zod.run(r, n);
      return a instanceof Promise ? a.then((o) => ro(o, e.in, n)) : ro(a, e.in, n);
    }
    const s = e.in._zod.run(r, n);
    return s instanceof Promise ? s.then((a) => ro(a, e.out, n)) : ro(s, e.out, n);
  };
});
function ro(t, e, r) {
  return t.issues.length ? (t.aborted = !0, t) : e._zod.run({ value: t.value, issues: t.issues }, r);
}
const lS = /* @__PURE__ */ j("$ZodReadonly", (t, e) => {
  je.init(t, e), Oe(t._zod, "propValues", () => e.innerType._zod.propValues), Oe(t._zod, "values", () => e.innerType._zod.values), Oe(t._zod, "optin", () => {
    var r, n;
    return (n = (r = e.innerType) == null ? void 0 : r._zod) == null ? void 0 : n.optin;
  }), Oe(t._zod, "optout", () => {
    var r, n;
    return (n = (r = e.innerType) == null ? void 0 : r._zod) == null ? void 0 : n.optout;
  }), t._zod.parse = (r, n) => {
    if (n.direction === "backward")
      return e.innerType._zod.run(r, n);
    const s = e.innerType._zod.run(r, n);
    return s instanceof Promise ? s.then($p) : $p(s);
  };
});
function $p(t) {
  return t.value = Object.freeze(t.value), t;
}
const uS = /* @__PURE__ */ j("$ZodLazy", (t, e) => {
  je.init(t, e), Oe(t._zod, "innerType", () => e.getter()), Oe(t._zod, "pattern", () => {
    var r, n;
    return (n = (r = t._zod.innerType) == null ? void 0 : r._zod) == null ? void 0 : n.pattern;
  }), Oe(t._zod, "propValues", () => {
    var r, n;
    return (n = (r = t._zod.innerType) == null ? void 0 : r._zod) == null ? void 0 : n.propValues;
  }), Oe(t._zod, "optin", () => {
    var r, n;
    return ((n = (r = t._zod.innerType) == null ? void 0 : r._zod) == null ? void 0 : n.optin) ?? void 0;
  }), Oe(t._zod, "optout", () => {
    var r, n;
    return ((n = (r = t._zod.innerType) == null ? void 0 : r._zod) == null ? void 0 : n.optout) ?? void 0;
  }), t._zod.parse = (r, n) => t._zod.innerType._zod.run(r, n);
}), dS = /* @__PURE__ */ j("$ZodCustom", (t, e) => {
  Tt.init(t, e), je.init(t, e), t._zod.parse = (r, n) => r, t._zod.check = (r) => {
    const n = r.value, s = e.fn(n);
    if (s instanceof Promise)
      return s.then((a) => wp(a, r, n, t));
    wp(s, r, n, t);
  };
});
function wp(t, e, r, n) {
  if (!t) {
    const s = {
      code: "custom",
      input: r,
      inst: n,
      // incorporates params.error into issue reporting
      path: [...n._zod.def.path ?? []],
      // incorporates params.error into issue reporting
      continue: !n._zod.def.abort
      // params: inst._zod.def.params,
    };
    n._zod.def.params && (s.params = n._zod.def.params), e.issues.push(Aa(s));
  }
}
var vp;
class fS {
  constructor() {
    this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map();
  }
  add(e, ...r) {
    const n = r[0];
    if (this._map.set(e, n), n && typeof n == "object" && "id" in n) {
      if (this._idmap.has(n.id))
        throw new Error(`ID ${n.id} already exists in the registry`);
      this._idmap.set(n.id, e);
    }
    return this;
  }
  clear() {
    return this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map(), this;
  }
  remove(e) {
    const r = this._map.get(e);
    return r && typeof r == "object" && "id" in r && this._idmap.delete(r.id), this._map.delete(e), this;
  }
  get(e) {
    const r = e._zod.parent;
    if (r) {
      const n = { ...this.get(r) ?? {} };
      delete n.id;
      const s = { ...n, ...this._map.get(e) };
      return Object.keys(s).length ? s : void 0;
    }
    return this._map.get(e);
  }
  has(e) {
    return this._map.has(e);
  }
}
function hS() {
  return new fS();
}
(vp = globalThis).__zod_globalRegistry ?? (vp.__zod_globalRegistry = hS());
const no = globalThis.__zod_globalRegistry;
function pS(t, e) {
  return new t({
    type: "string",
    ...oe(e)
  });
}
function mS(t, e) {
  return new t({
    type: "string",
    format: "email",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function bp(t, e) {
  return new t({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function gS(t, e) {
  return new t({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function yS(t, e) {
  return new t({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v4",
    ...oe(e)
  });
}
function _S(t, e) {
  return new t({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v6",
    ...oe(e)
  });
}
function $S(t, e) {
  return new t({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v7",
    ...oe(e)
  });
}
function wS(t, e) {
  return new t({
    type: "string",
    format: "url",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function vS(t, e) {
  return new t({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function bS(t, e) {
  return new t({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function ES(t, e) {
  return new t({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function SS(t, e) {
  return new t({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function RS(t, e) {
  return new t({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function PS(t, e) {
  return new t({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function OS(t, e) {
  return new t({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function kS(t, e) {
  return new t({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function IS(t, e) {
  return new t({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function AS(t, e) {
  return new t({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function TS(t, e) {
  return new t({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function NS(t, e) {
  return new t({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function CS(t, e) {
  return new t({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function jS(t, e) {
  return new t({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function MS(t, e) {
  return new t({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: !1,
    ...oe(e)
  });
}
function DS(t, e) {
  return new t({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: !1,
    local: !1,
    precision: null,
    ...oe(e)
  });
}
function xS(t, e) {
  return new t({
    type: "string",
    format: "date",
    check: "string_format",
    ...oe(e)
  });
}
function LS(t, e) {
  return new t({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...oe(e)
  });
}
function FS(t, e) {
  return new t({
    type: "string",
    format: "duration",
    check: "string_format",
    ...oe(e)
  });
}
function zS(t, e) {
  return new t({
    type: "number",
    checks: [],
    ...oe(e)
  });
}
function US(t, e) {
  return new t({
    type: "number",
    check: "number_format",
    abort: !1,
    format: "safeint",
    ...oe(e)
  });
}
function VS(t, e) {
  return new t({
    type: "boolean",
    ...oe(e)
  });
}
function qS(t) {
  return new t({
    type: "any"
  });
}
function BS(t) {
  return new t({
    type: "unknown"
  });
}
function KS(t, e) {
  return new t({
    type: "never",
    ...oe(e)
  });
}
function Ep(t, e) {
  return new qy({
    check: "less_than",
    ...oe(e),
    value: t,
    inclusive: !1
  });
}
function dl(t, e) {
  return new qy({
    check: "less_than",
    ...oe(e),
    value: t,
    inclusive: !0
  });
}
function Sp(t, e) {
  return new By({
    check: "greater_than",
    ...oe(e),
    value: t,
    inclusive: !1
  });
}
function fl(t, e) {
  return new By({
    check: "greater_than",
    ...oe(e),
    value: t,
    inclusive: !0
  });
}
function Rp(t, e) {
  return new nE({
    check: "multiple_of",
    ...oe(e),
    value: t
  });
}
function Zy(t, e) {
  return new aE({
    check: "max_length",
    ...oe(e),
    maximum: t
  });
}
function Ei(t, e) {
  return new oE({
    check: "min_length",
    ...oe(e),
    minimum: t
  });
}
function Jy(t, e) {
  return new iE({
    check: "length_equals",
    ...oe(e),
    length: t
  });
}
function GS(t, e) {
  return new cE({
    check: "string_format",
    format: "regex",
    ...oe(e),
    pattern: t
  });
}
function WS(t) {
  return new lE({
    check: "string_format",
    format: "lowercase",
    ...oe(t)
  });
}
function HS(t) {
  return new uE({
    check: "string_format",
    format: "uppercase",
    ...oe(t)
  });
}
function ZS(t, e) {
  return new dE({
    check: "string_format",
    format: "includes",
    ...oe(e),
    includes: t
  });
}
function JS(t, e) {
  return new fE({
    check: "string_format",
    format: "starts_with",
    ...oe(e),
    prefix: t
  });
}
function XS(t, e) {
  return new hE({
    check: "string_format",
    format: "ends_with",
    ...oe(e),
    suffix: t
  });
}
function vs(t) {
  return new pE({
    check: "overwrite",
    tx: t
  });
}
function YS(t) {
  return vs((e) => e.normalize(t));
}
function QS() {
  return vs((t) => t.trim());
}
function eR() {
  return vs((t) => t.toLowerCase());
}
function tR() {
  return vs((t) => t.toUpperCase());
}
function rR() {
  return vs((t) => ib(t));
}
function nR(t, e, r) {
  return new t({
    type: "array",
    element: e,
    // get element() {
    //   return element;
    // },
    ...oe(r)
  });
}
function sR(t, e, r) {
  return new t({
    type: "custom",
    check: "custom",
    fn: e,
    ...oe(r)
  });
}
function aR(t) {
  const e = oR((r) => (r.addIssue = (n) => {
    if (typeof n == "string")
      r.issues.push(Aa(n, r.value, e._zod.def));
    else {
      const s = n;
      s.fatal && (s.continue = !1), s.code ?? (s.code = "custom"), s.input ?? (s.input = r.value), s.inst ?? (s.inst = e), s.continue ?? (s.continue = !e._zod.def.abort), r.issues.push(Aa(s));
    }
  }, t(r.value, r)));
  return e;
}
function oR(t, e) {
  const r = new Tt({
    check: "custom",
    ...oe(e)
  });
  return r._zod.check = t, r;
}
const iR = /* @__PURE__ */ j("ZodISODateTime", (t, e) => {
  kE.init(t, e), Le.init(t, e);
});
function cR(t) {
  return DS(iR, t);
}
const lR = /* @__PURE__ */ j("ZodISODate", (t, e) => {
  IE.init(t, e), Le.init(t, e);
});
function uR(t) {
  return xS(lR, t);
}
const dR = /* @__PURE__ */ j("ZodISOTime", (t, e) => {
  AE.init(t, e), Le.init(t, e);
});
function fR(t) {
  return LS(dR, t);
}
const hR = /* @__PURE__ */ j("ZodISODuration", (t, e) => {
  TE.init(t, e), Le.init(t, e);
});
function pR(t) {
  return FS(hR, t);
}
const mR = (t, e) => {
  xy.init(t, e), t.name = "ZodError", Object.defineProperties(t, {
    format: {
      value: (r) => wb(t, r)
      // enumerable: false,
    },
    flatten: {
      value: (r) => $b(t, r)
      // enumerable: false,
    },
    addIssue: {
      value: (r) => {
        t.issues.push(r), t.message = JSON.stringify(t.issues, eu, 2);
      }
      // enumerable: false,
    },
    addIssues: {
      value: (r) => {
        t.issues.push(...r), t.message = JSON.stringify(t.issues, eu, 2);
      }
      // enumerable: false,
    },
    isEmpty: {
      get() {
        return t.issues.length === 0;
      }
      // enumerable: false,
    }
  });
}, Ht = j("ZodError", mR, {
  Parent: Error
}), gR = /* @__PURE__ */ Qu(Ht), yR = /* @__PURE__ */ ed(Ht), _R = /* @__PURE__ */ Xi(Ht), $R = /* @__PURE__ */ Yi(Ht), wR = /* @__PURE__ */ Eb(Ht), vR = /* @__PURE__ */ Sb(Ht), bR = /* @__PURE__ */ Rb(Ht), ER = /* @__PURE__ */ Pb(Ht), SR = /* @__PURE__ */ Ob(Ht), RR = /* @__PURE__ */ kb(Ht), PR = /* @__PURE__ */ Ib(Ht), OR = /* @__PURE__ */ Ab(Ht), xe = /* @__PURE__ */ j("ZodType", (t, e) => (je.init(t, e), t.def = e, t.type = e.type, Object.defineProperty(t, "_def", { value: e }), t.check = (...r) => t.clone(Fn(e, {
  checks: [
    ...e.checks ?? [],
    ...r.map((n) => typeof n == "function" ? { _zod: { check: n, def: { check: "custom" }, onattach: [] } } : n)
  ]
})), t.clone = (r, n) => on(t, r, n), t.brand = () => t, t.register = (r, n) => (r.add(t, n), t), t.parse = (r, n) => gR(t, r, n, { callee: t.parse }), t.safeParse = (r, n) => _R(t, r, n), t.parseAsync = async (r, n) => yR(t, r, n, { callee: t.parseAsync }), t.safeParseAsync = async (r, n) => $R(t, r, n), t.spa = t.safeParseAsync, t.encode = (r, n) => wR(t, r, n), t.decode = (r, n) => vR(t, r, n), t.encodeAsync = async (r, n) => bR(t, r, n), t.decodeAsync = async (r, n) => ER(t, r, n), t.safeEncode = (r, n) => SR(t, r, n), t.safeDecode = (r, n) => RR(t, r, n), t.safeEncodeAsync = async (r, n) => PR(t, r, n), t.safeDecodeAsync = async (r, n) => OR(t, r, n), t.refine = (r, n) => t.check(SP(r, n)), t.superRefine = (r) => t.check(RP(r)), t.overwrite = (r) => t.check(vs(r)), t.optional = () => Ap(t), t.nullable = () => Tp(t), t.nullish = () => Ap(Tp(t)), t.nonoptional = (r) => mP(t, r), t.array = () => Ta(t), t.or = (r) => rP([t, r]), t.and = (r) => sP(t, r), t.transform = (r) => Np(t, lP(r)), t.default = (r) => fP(t, r), t.prefault = (r) => pP(t, r), t.catch = (r) => yP(t, r), t.pipe = (r) => Np(t, r), t.readonly = () => wP(t), t.describe = (r) => {
  const n = t.clone();
  return no.add(n, { description: r }), n;
}, Object.defineProperty(t, "description", {
  get() {
    var r;
    return (r = no.get(t)) == null ? void 0 : r.description;
  },
  configurable: !0
}), t.meta = (...r) => {
  if (r.length === 0)
    return no.get(t);
  const n = t.clone();
  return no.add(n, r[0]), n;
}, t.isOptional = () => t.safeParse(void 0).success, t.isNullable = () => t.safeParse(null).success, t)), Xy = /* @__PURE__ */ j("_ZodString", (t, e) => {
  td.init(t, e), xe.init(t, e);
  const r = t._zod.bag;
  t.format = r.format ?? null, t.minLength = r.minimum ?? null, t.maxLength = r.maximum ?? null, t.regex = (...n) => t.check(GS(...n)), t.includes = (...n) => t.check(ZS(...n)), t.startsWith = (...n) => t.check(JS(...n)), t.endsWith = (...n) => t.check(XS(...n)), t.min = (...n) => t.check(Ei(...n)), t.max = (...n) => t.check(Zy(...n)), t.length = (...n) => t.check(Jy(...n)), t.nonempty = (...n) => t.check(Ei(1, ...n)), t.lowercase = (n) => t.check(WS(n)), t.uppercase = (n) => t.check(HS(n)), t.trim = () => t.check(QS()), t.normalize = (...n) => t.check(YS(...n)), t.toLowerCase = () => t.check(eR()), t.toUpperCase = () => t.check(tR()), t.slugify = () => t.check(rR());
}), kR = /* @__PURE__ */ j("ZodString", (t, e) => {
  td.init(t, e), Xy.init(t, e), t.email = (r) => t.check(mS(IR, r)), t.url = (r) => t.check(wS(AR, r)), t.jwt = (r) => t.check(MS(KR, r)), t.emoji = (r) => t.check(vS(TR, r)), t.guid = (r) => t.check(bp(Pp, r)), t.uuid = (r) => t.check(gS(so, r)), t.uuidv4 = (r) => t.check(yS(so, r)), t.uuidv6 = (r) => t.check(_S(so, r)), t.uuidv7 = (r) => t.check($S(so, r)), t.nanoid = (r) => t.check(bS(NR, r)), t.guid = (r) => t.check(bp(Pp, r)), t.cuid = (r) => t.check(ES(CR, r)), t.cuid2 = (r) => t.check(SS(jR, r)), t.ulid = (r) => t.check(RS(MR, r)), t.base64 = (r) => t.check(NS(VR, r)), t.base64url = (r) => t.check(CS(qR, r)), t.xid = (r) => t.check(PS(DR, r)), t.ksuid = (r) => t.check(OS(xR, r)), t.ipv4 = (r) => t.check(kS(LR, r)), t.ipv6 = (r) => t.check(IS(FR, r)), t.cidrv4 = (r) => t.check(AS(zR, r)), t.cidrv6 = (r) => t.check(TS(UR, r)), t.e164 = (r) => t.check(jS(BR, r)), t.datetime = (r) => t.check(cR(r)), t.date = (r) => t.check(uR(r)), t.time = (r) => t.check(fR(r)), t.duration = (r) => t.check(pR(r));
});
function Fe(t) {
  return pS(kR, t);
}
const Le = /* @__PURE__ */ j("ZodStringFormat", (t, e) => {
  De.init(t, e), Xy.init(t, e);
}), IR = /* @__PURE__ */ j("ZodEmail", (t, e) => {
  $E.init(t, e), Le.init(t, e);
}), Pp = /* @__PURE__ */ j("ZodGUID", (t, e) => {
  yE.init(t, e), Le.init(t, e);
}), so = /* @__PURE__ */ j("ZodUUID", (t, e) => {
  _E.init(t, e), Le.init(t, e);
}), AR = /* @__PURE__ */ j("ZodURL", (t, e) => {
  wE.init(t, e), Le.init(t, e);
}), TR = /* @__PURE__ */ j("ZodEmoji", (t, e) => {
  vE.init(t, e), Le.init(t, e);
}), NR = /* @__PURE__ */ j("ZodNanoID", (t, e) => {
  bE.init(t, e), Le.init(t, e);
}), CR = /* @__PURE__ */ j("ZodCUID", (t, e) => {
  EE.init(t, e), Le.init(t, e);
}), jR = /* @__PURE__ */ j("ZodCUID2", (t, e) => {
  SE.init(t, e), Le.init(t, e);
}), MR = /* @__PURE__ */ j("ZodULID", (t, e) => {
  RE.init(t, e), Le.init(t, e);
}), DR = /* @__PURE__ */ j("ZodXID", (t, e) => {
  PE.init(t, e), Le.init(t, e);
}), xR = /* @__PURE__ */ j("ZodKSUID", (t, e) => {
  OE.init(t, e), Le.init(t, e);
}), LR = /* @__PURE__ */ j("ZodIPv4", (t, e) => {
  NE.init(t, e), Le.init(t, e);
}), FR = /* @__PURE__ */ j("ZodIPv6", (t, e) => {
  CE.init(t, e), Le.init(t, e);
}), zR = /* @__PURE__ */ j("ZodCIDRv4", (t, e) => {
  jE.init(t, e), Le.init(t, e);
}), UR = /* @__PURE__ */ j("ZodCIDRv6", (t, e) => {
  ME.init(t, e), Le.init(t, e);
}), VR = /* @__PURE__ */ j("ZodBase64", (t, e) => {
  DE.init(t, e), Le.init(t, e);
}), qR = /* @__PURE__ */ j("ZodBase64URL", (t, e) => {
  LE.init(t, e), Le.init(t, e);
}), BR = /* @__PURE__ */ j("ZodE164", (t, e) => {
  FE.init(t, e), Le.init(t, e);
}), KR = /* @__PURE__ */ j("ZodJWT", (t, e) => {
  UE.init(t, e), Le.init(t, e);
}), Yy = /* @__PURE__ */ j("ZodNumber", (t, e) => {
  Gy.init(t, e), xe.init(t, e), t.gt = (n, s) => t.check(Sp(n, s)), t.gte = (n, s) => t.check(fl(n, s)), t.min = (n, s) => t.check(fl(n, s)), t.lt = (n, s) => t.check(Ep(n, s)), t.lte = (n, s) => t.check(dl(n, s)), t.max = (n, s) => t.check(dl(n, s)), t.int = (n) => t.check(Op(n)), t.safe = (n) => t.check(Op(n)), t.positive = (n) => t.check(Sp(0, n)), t.nonnegative = (n) => t.check(fl(0, n)), t.negative = (n) => t.check(Ep(0, n)), t.nonpositive = (n) => t.check(dl(0, n)), t.multipleOf = (n, s) => t.check(Rp(n, s)), t.step = (n, s) => t.check(Rp(n, s)), t.finite = () => t;
  const r = t._zod.bag;
  t.minValue = Math.max(r.minimum ?? Number.NEGATIVE_INFINITY, r.exclusiveMinimum ?? Number.NEGATIVE_INFINITY) ?? null, t.maxValue = Math.min(r.maximum ?? Number.POSITIVE_INFINITY, r.exclusiveMaximum ?? Number.POSITIVE_INFINITY) ?? null, t.isInt = (r.format ?? "").includes("int") || Number.isSafeInteger(r.multipleOf ?? 0.5), t.isFinite = !0, t.format = r.format ?? null;
});
function ru(t) {
  return zS(Yy, t);
}
const GR = /* @__PURE__ */ j("ZodNumberFormat", (t, e) => {
  VE.init(t, e), Yy.init(t, e);
});
function Op(t) {
  return US(GR, t);
}
const WR = /* @__PURE__ */ j("ZodBoolean", (t, e) => {
  qE.init(t, e), xe.init(t, e);
});
function kp(t) {
  return VS(WR, t);
}
const HR = /* @__PURE__ */ j("ZodAny", (t, e) => {
  BE.init(t, e), xe.init(t, e);
});
function ZR() {
  return qS(HR);
}
const JR = /* @__PURE__ */ j("ZodUnknown", (t, e) => {
  KE.init(t, e), xe.init(t, e);
});
function Ip() {
  return BS(JR);
}
const XR = /* @__PURE__ */ j("ZodNever", (t, e) => {
  GE.init(t, e), xe.init(t, e);
});
function YR(t) {
  return KS(XR, t);
}
const QR = /* @__PURE__ */ j("ZodArray", (t, e) => {
  WE.init(t, e), xe.init(t, e), t.element = e.element, t.min = (r, n) => t.check(Ei(r, n)), t.nonempty = (r) => t.check(Ei(1, r)), t.max = (r, n) => t.check(Zy(r, n)), t.length = (r, n) => t.check(Jy(r, n)), t.unwrap = () => t.element;
});
function Ta(t, e) {
  return nR(QR, t, e);
}
const eP = /* @__PURE__ */ j("ZodObject", (t, e) => {
  ZE.init(t, e), xe.init(t, e), Oe(t, "shape", () => e.shape), t.keyof = () => rd(Object.keys(t._zod.def.shape)), t.catchall = (r) => t.clone({ ...t._zod.def, catchall: r }), t.passthrough = () => t.clone({ ...t._zod.def, catchall: Ip() }), t.loose = () => t.clone({ ...t._zod.def, catchall: Ip() }), t.strict = () => t.clone({ ...t._zod.def, catchall: YR() }), t.strip = () => t.clone({ ...t._zod.def, catchall: void 0 }), t.extend = (r) => pb(t, r), t.safeExtend = (r) => mb(t, r), t.merge = (r) => gb(t, r), t.pick = (r) => fb(t, r), t.omit = (r) => hb(t, r), t.partial = (...r) => yb(Qy, t, r[0]), t.required = (...r) => _b(e_, t, r[0]);
});
function ec(t, e) {
  const r = {
    type: "object",
    shape: t ?? {},
    ...oe(e)
  };
  return new eP(r);
}
const tP = /* @__PURE__ */ j("ZodUnion", (t, e) => {
  JE.init(t, e), xe.init(t, e), t.options = e.options;
});
function rP(t, e) {
  return new tP({
    type: "union",
    options: t,
    ...oe(e)
  });
}
const nP = /* @__PURE__ */ j("ZodIntersection", (t, e) => {
  XE.init(t, e), xe.init(t, e);
});
function sP(t, e) {
  return new nP({
    type: "intersection",
    left: t,
    right: e
  });
}
const aP = /* @__PURE__ */ j("ZodRecord", (t, e) => {
  YE.init(t, e), xe.init(t, e), t.keyType = e.keyType, t.valueType = e.valueType;
});
function Si(t, e, r) {
  return new aP({
    type: "record",
    keyType: t,
    valueType: e,
    ...oe(r)
  });
}
const nu = /* @__PURE__ */ j("ZodEnum", (t, e) => {
  QE.init(t, e), xe.init(t, e), t.enum = e.entries, t.options = Object.values(e.entries);
  const r = new Set(Object.keys(e.entries));
  t.extract = (n, s) => {
    const a = {};
    for (const o of n)
      if (r.has(o))
        a[o] = e.entries[o];
      else
        throw new Error(`Key ${o} not found in enum`);
    return new nu({
      ...e,
      checks: [],
      ...oe(s),
      entries: a
    });
  }, t.exclude = (n, s) => {
    const a = { ...e.entries };
    for (const o of n)
      if (r.has(o))
        delete a[o];
      else
        throw new Error(`Key ${o} not found in enum`);
    return new nu({
      ...e,
      checks: [],
      ...oe(s),
      entries: a
    });
  };
});
function rd(t, e) {
  const r = Array.isArray(t) ? Object.fromEntries(t.map((n) => [n, n])) : t;
  return new nu({
    type: "enum",
    entries: r,
    ...oe(e)
  });
}
const oP = /* @__PURE__ */ j("ZodLiteral", (t, e) => {
  eS.init(t, e), xe.init(t, e), t.values = new Set(e.values), Object.defineProperty(t, "value", {
    get() {
      if (e.values.length > 1)
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      return e.values[0];
    }
  });
});
function iP(t, e) {
  return new oP({
    type: "literal",
    values: Array.isArray(t) ? t : [t],
    ...oe(e)
  });
}
const cP = /* @__PURE__ */ j("ZodTransform", (t, e) => {
  tS.init(t, e), xe.init(t, e), t._zod.parse = (r, n) => {
    if (n.direction === "backward")
      throw new Ny(t.constructor.name);
    r.addIssue = (a) => {
      if (typeof a == "string")
        r.issues.push(Aa(a, r.value, e));
      else {
        const o = a;
        o.fatal && (o.continue = !1), o.code ?? (o.code = "custom"), o.input ?? (o.input = r.value), o.inst ?? (o.inst = t), r.issues.push(Aa(o));
      }
    };
    const s = e.transform(r.value, r);
    return s instanceof Promise ? s.then((a) => (r.value = a, r)) : (r.value = s, r);
  };
});
function lP(t) {
  return new cP({
    type: "transform",
    transform: t
  });
}
const Qy = /* @__PURE__ */ j("ZodOptional", (t, e) => {
  rS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.innerType;
});
function Ap(t) {
  return new Qy({
    type: "optional",
    innerType: t
  });
}
const uP = /* @__PURE__ */ j("ZodNullable", (t, e) => {
  nS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.innerType;
});
function Tp(t) {
  return new uP({
    type: "nullable",
    innerType: t
  });
}
const dP = /* @__PURE__ */ j("ZodDefault", (t, e) => {
  sS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.innerType, t.removeDefault = t.unwrap;
});
function fP(t, e) {
  return new dP({
    type: "default",
    innerType: t,
    get defaultValue() {
      return typeof e == "function" ? e() : My(e);
    }
  });
}
const hP = /* @__PURE__ */ j("ZodPrefault", (t, e) => {
  aS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.innerType;
});
function pP(t, e) {
  return new hP({
    type: "prefault",
    innerType: t,
    get defaultValue() {
      return typeof e == "function" ? e() : My(e);
    }
  });
}
const e_ = /* @__PURE__ */ j("ZodNonOptional", (t, e) => {
  oS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.innerType;
});
function mP(t, e) {
  return new e_({
    type: "nonoptional",
    innerType: t,
    ...oe(e)
  });
}
const gP = /* @__PURE__ */ j("ZodCatch", (t, e) => {
  iS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.innerType, t.removeCatch = t.unwrap;
});
function yP(t, e) {
  return new gP({
    type: "catch",
    innerType: t,
    catchValue: typeof e == "function" ? e : () => e
  });
}
const _P = /* @__PURE__ */ j("ZodPipe", (t, e) => {
  cS.init(t, e), xe.init(t, e), t.in = e.in, t.out = e.out;
});
function Np(t, e) {
  return new _P({
    type: "pipe",
    in: t,
    out: e
    // ...util.normalizeParams(params),
  });
}
const $P = /* @__PURE__ */ j("ZodReadonly", (t, e) => {
  lS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.innerType;
});
function wP(t) {
  return new $P({
    type: "readonly",
    innerType: t
  });
}
const vP = /* @__PURE__ */ j("ZodLazy", (t, e) => {
  uS.init(t, e), xe.init(t, e), t.unwrap = () => t._zod.def.getter();
});
function bP(t) {
  return new vP({
    type: "lazy",
    getter: t
  });
}
const EP = /* @__PURE__ */ j("ZodCustom", (t, e) => {
  dS.init(t, e), xe.init(t, e);
});
function SP(t, e = {}) {
  return sR(EP, t, e);
}
function RP(t) {
  return aR(t);
}
const PP = rd(["character", "location", "item", "lore"]), OP = rd(["book", "act", "chapter", "scene"]), t_ = Si(Fe(), ZR()), kP = ec({
  id: Fe().uuid(),
  type: PP,
  name: Fe().min(1, "Name cannot be empty"),
  description: Fe(),
  // Used for vector embedding
  aliases: Ta(Fe()).default([]),
  defaultState: t_.default({}),
  imagePath: Fe().optional(),
  // Relative path to /assets folder
  createdAt: Fe().datetime(),
  updatedAt: Fe().datetime()
}), IP = Si(Fe().uuid(), kP), AP = Si(
  Fe().uuid(),
  // Scene ID
  Si(Fe().uuid(), t_)
  // Entity ID -> State overrides
), r_ = bP(
  () => ec({
    id: Fe().uuid(),
    type: OP,
    title: Fe().min(1, "Title cannot be empty"),
    // Scene-specific fields
    beat: Fe().optional(),
    // Story beat/summary for this scene
    prose: Fe().optional(),
    // Actual prose content (HTML or Markdown)
    contextRefs: Ta(Fe().uuid()).default([]),
    // Auto-detected entity IDs
    wordCount: ru().int().nonnegative().default(0),
    // Hierarchical structure
    children: Ta(r_).default([]),
    // Metadata
    createdAt: Fe().datetime(),
    updatedAt: Fe().datetime(),
    // Editor state (not persisted, runtime only)
    isExpanded: kp().optional(),
    isActive: kp().optional()
  })
), TP = ec({
  version: iP("1.0.0"),
  title: Fe().min(1, "Project title required"),
  author: Fe().min(1, "Author name required"),
  createdAt: Fe().datetime(),
  lastSavedAt: Fe().datetime(),
  wordCount: ru().int().nonnegative().default(0),
  // Total project word count
  sceneCount: ru().int().nonnegative().default(0)
}), n_ = ec({
  manifest: TP,
  codex: IP,
  timeline: AP,
  manuscript: Ta(r_)
});
function s_(t) {
  return n_.parse(t);
}
function NP(t) {
  const e = n_.safeParse(t);
  return e.success ? { success: !0, data: e.data } : {
    success: !1,
    errors: e.error.issues.map((r) => `${r.path.join(".")}: ${r.message}`)
  };
}
function CP(t, e) {
  const r = (/* @__PURE__ */ new Date()).toISOString();
  return {
    manifest: {
      version: "1.0.0",
      title: t,
      author: e,
      createdAt: r,
      lastSavedAt: r,
      wordCount: 0,
      sceneCount: 0
    },
    codex: {},
    timeline: {},
    manuscript: []
  };
}
const jP = async (t, e) => {
  if (!t || t.trim().length === 0)
    throw new Error("Title must be a non-empty string");
  if (!e || e.trim().length === 0)
    throw new Error("Author must be a non-empty string");
  return CP(t, e);
}, MP = async (t) => {
  if (!t || !t.endsWith(".ghost"))
    throw new Error("File path must point to a .ghost file");
  try {
    const e = await Xe.promises.readFile(t, "utf-8"), r = JSON.parse(e);
    return s_(r);
  } catch (e) {
    throw e instanceof SyntaxError ? new Error(`Invalid JSON in file: ${e.message}`) : e;
  }
}, DP = async (t, e) => {
  if (!t || !t.endsWith(".ghost"))
    throw new Error("File path must point to a .ghost file");
  const r = s_(e);
  r.manifest.lastSavedAt = (/* @__PURE__ */ new Date()).toISOString();
  const n = gt.dirname(t);
  await Xe.promises.mkdir(n, { recursive: !0 });
  const s = JSON.stringify(r, null, 2), a = `${t}.tmp-${C0(6).toString("hex")}`;
  try {
    await Xe.promises.writeFile(a, s, { encoding: "utf-8" }), await Xe.promises.rename(a, t);
  } catch (o) {
    try {
      await Xe.promises.unlink(a);
    } catch {
    }
    throw o;
  }
}, xP = (t) => {
  const e = NP(t);
  return e.success ? { valid: !0 } : { valid: !1, errors: e.errors };
}, LP = async (t, e) => {
  await Xe.promises.access(t);
  const r = gt.dirname(e), n = gt.basename(e, ".ghost"), s = gt.join(r, `${n}_assets`);
  await Xe.promises.mkdir(s, { recursive: !0 });
  const a = Date.now(), o = gt.extname(t), c = `${gt.basename(t, o)}_${a}${o}`, l = gt.join(s, c);
  return await Xe.promises.copyFile(t, l), {
    relativePath: gt.join(`${n}_assets`, c),
    absolutePath: l
  };
}, FP = async (t) => (await Xe.promises.mkdir(t, { recursive: !0 }), t), zP = async (t, e = "") => {
  const r = gt.dirname(t);
  return await Xe.promises.mkdir(r, { recursive: !0 }), await Xe.promises.writeFile(t, e, "utf-8"), t;
}, UP = async (t, e) => (await Xe.promises.writeFile(t, e, "utf-8"), t), VP = async (t) => await Xe.promises.readFile(t, "utf-8"), qP = async (t) => (await Xe.promises.unlink(t), t);
Sy.allowRemoteModels = !1;
Sy.allowLocalModels = !0;
let Ri = null;
const BP = "Xenova/all-MiniLM-L6-v2";
async function a_() {
  if (!Ri) {
    console.log("[Embeddings] Initializing embedding model...");
    try {
      Ri = await D0("feature-extraction", BP, {
        quantized: !0
        // Use quantized model for faster inference
      }), console.log("[Embeddings] Model loaded successfully");
    } catch (t) {
      throw console.error("[Embeddings] Failed to load model:", t), new Error("Failed to initialize embedding model");
    }
  }
}
async function o_(t) {
  if (Ri || await a_(), !t || t.trim().length === 0)
    throw new Error("Cannot generate embedding for empty text");
  try {
    const e = await Ri(t, {
      pooling: "mean",
      normalize: !0
    });
    return Array.from(e.data);
  } catch (e) {
    throw console.error("[Embeddings] Failed to generate embedding:", e), new Error("Failed to generate embedding");
  }
}
function hl() {
  return 384;
}
let zt = null, Pi = null;
function KP(t) {
  const e = ms.getPath("userData");
  return gt.join(e, "vectors", t);
}
async function za(t) {
  if (zt && Pi === t)
    return;
  await a_();
  const e = KP(t);
  await M0.mkdir(e, { recursive: !0 }), console.log("[VectorDB] Initializing database at:", e);
  try {
    zt = await j0.connect(e), Pi = t, console.log("[VectorDB] Database initialized successfully");
  } catch (r) {
    throw console.error("[VectorDB] Failed to initialize database:", r), new Error("Failed to initialize vector database");
  }
}
async function tc() {
  if (!zt)
    throw new Error("Vector database not initialized");
  try {
    if ((await zt.tableNames()).includes("codex"))
      return await zt.openTable("codex");
    const e = [];
    return await zt.createTable("codex", e);
  } catch (t) {
    throw console.error("[VectorDB] Failed to get/create table:", t), new Error("Failed to access codex table");
  }
}
async function i_(t) {
  if (!zt)
    throw new Error("Vector database not initialized");
  if (t.length !== 0) {
    console.log(`[VectorDB] Indexing ${t.length} entries...`);
    try {
      const e = await tc(), r = [];
      for (const s of t)
        try {
          const a = await o_(s.description);
          r.push({
            id: `vec_${s.id}`,
            entityId: s.id,
            name: s.name,
            type: s.type,
            description: s.description,
            vector: a,
            aliases: s.aliases || [],
            createdAt: s.createdAt
          });
        } catch (a) {
          console.error(`[VectorDB] Failed to generate embedding for ${s.name}:`, a);
        }
      if (r.length === 0) {
        console.warn("[VectorDB] No valid records to index");
        return;
      }
      const n = r.map((s) => `'${s.entityId}'`).join(", ");
      await e.delete(`entityId IN (${n})`), await e.add(r), console.log(`[VectorDB] Successfully indexed ${r.length} entries`);
    } catch (e) {
      throw console.error("[VectorDB] Failed to index entries:", e), new Error("Failed to index entries");
    }
  }
}
async function GP(t) {
  if (!zt)
    throw new Error("Vector database not initialized");
  console.log("[VectorDB] Rebuilding entire index...");
  try {
    (await zt.tableNames()).includes("codex") && await zt.dropTable("codex"), await i_(t), console.log("[VectorDB] Index rebuild complete");
  } catch (e) {
    throw console.error("[VectorDB] Failed to rebuild index:", e), new Error("Failed to rebuild index");
  }
}
async function WP(t, e = 5, r) {
  if (!zt)
    throw new Error("Vector database not initialized");
  if (!t || t.trim().length === 0)
    return [];
  try {
    const n = await tc(), s = await o_(t);
    let a = n.search(s).limit(e);
    r && (a = a.where(`type = '${r}'`));
    const i = (await a.toArray()).map((c) => ({
      entityId: c.entityId,
      name: c.name,
      type: c.type,
      description: c.description,
      score: c._distance || 0,
      // Lower distance = higher similarity
      aliases: c.aliases || []
    }));
    return console.log(`[VectorDB] Found ${i.length} results for query: "${t}"`), i;
  } catch (n) {
    throw console.error("[VectorDB] Search failed:", n), new Error("Search failed");
  }
}
async function HP(t) {
  if (!zt)
    throw new Error("Vector database not initialized");
  try {
    await (await tc()).delete(`entityId = '${t}'`), console.log(`[VectorDB] Deleted entry: ${t}`);
  } catch (e) {
    console.error("[VectorDB] Failed to delete entry:", e);
  }
}
async function ZP() {
  if (!zt)
    return {
      totalEntries: 0,
      dimension: hl(),
      projectId: null
    };
  try {
    return {
      totalEntries: await (await tc()).countRows(),
      dimension: hl(),
      projectId: Pi
    };
  } catch (t) {
    return console.error("[VectorDB] Failed to get stats:", t), {
      totalEntries: 0,
      dimension: hl(),
      projectId: Pi
    };
  }
}
const Tn = (t) => {
  const e = typeof t;
  return t !== null && (e === "object" || e === "function");
}, c_ = /* @__PURE__ */ new Set([
  "__proto__",
  "prototype",
  "constructor"
]), l_ = 1e6, JP = (t) => t >= "0" && t <= "9";
function u_(t) {
  if (t === "0")
    return !0;
  if (/^[1-9]\d*$/.test(t)) {
    const e = Number.parseInt(t, 10);
    return e <= Number.MAX_SAFE_INTEGER && e <= l_;
  }
  return !1;
}
function pl(t, e) {
  return c_.has(t) ? !1 : (t && u_(t) ? e.push(Number.parseInt(t, 10)) : e.push(t), !0);
}
function XP(t) {
  if (typeof t != "string")
    throw new TypeError(`Expected a string, got ${typeof t}`);
  const e = [];
  let r = "", n = "start", s = !1, a = 0;
  for (const o of t) {
    if (a++, s) {
      r += o, s = !1;
      continue;
    }
    if (o === "\\") {
      if (n === "index")
        throw new Error(`Invalid character '${o}' in an index at position ${a}`);
      if (n === "indexEnd")
        throw new Error(`Invalid character '${o}' after an index at position ${a}`);
      s = !0, n = n === "start" ? "property" : n;
      continue;
    }
    switch (o) {
      case ".": {
        if (n === "index")
          throw new Error(`Invalid character '${o}' in an index at position ${a}`);
        if (n === "indexEnd") {
          n = "property";
          break;
        }
        if (!pl(r, e))
          return [];
        r = "", n = "property";
        break;
      }
      case "[": {
        if (n === "index")
          throw new Error(`Invalid character '${o}' in an index at position ${a}`);
        if (n === "indexEnd") {
          n = "index";
          break;
        }
        if (n === "property" || n === "start") {
          if ((r || n === "property") && !pl(r, e))
            return [];
          r = "";
        }
        n = "index";
        break;
      }
      case "]": {
        if (n === "index") {
          if (r === "")
            r = (e.pop() || "") + "[]", n = "property";
          else {
            const i = Number.parseInt(r, 10);
            !Number.isNaN(i) && Number.isFinite(i) && i >= 0 && i <= Number.MAX_SAFE_INTEGER && i <= l_ && r === String(i) ? e.push(i) : e.push(r), r = "", n = "indexEnd";
          }
          break;
        }
        if (n === "indexEnd")
          throw new Error(`Invalid character '${o}' after an index at position ${a}`);
        r += o;
        break;
      }
      default: {
        if (n === "index" && !JP(o))
          throw new Error(`Invalid character '${o}' in an index at position ${a}`);
        if (n === "indexEnd")
          throw new Error(`Invalid character '${o}' after an index at position ${a}`);
        n === "start" && (n = "property"), r += o;
      }
    }
  }
  switch (s && (r += "\\"), n) {
    case "property": {
      if (!pl(r, e))
        return [];
      break;
    }
    case "index":
      throw new Error("Index was not closed");
    case "start": {
      e.push("");
      break;
    }
  }
  return e;
}
function rc(t) {
  if (typeof t == "string")
    return XP(t);
  if (Array.isArray(t)) {
    const e = [];
    for (const [r, n] of t.entries()) {
      if (typeof n != "string" && typeof n != "number")
        throw new TypeError(`Expected a string or number for path segment at index ${r}, got ${typeof n}`);
      if (typeof n == "number" && !Number.isFinite(n))
        throw new TypeError(`Path segment at index ${r} must be a finite number, got ${n}`);
      if (c_.has(n))
        return [];
      typeof n == "string" && u_(n) ? e.push(Number.parseInt(n, 10)) : e.push(n);
    }
    return e;
  }
  return [];
}
function Cp(t, e, r) {
  if (!Tn(t) || typeof e != "string" && !Array.isArray(e))
    return r === void 0 ? t : r;
  const n = rc(e);
  if (n.length === 0)
    return r;
  for (let s = 0; s < n.length; s++) {
    const a = n[s];
    if (t = t[a], t == null) {
      if (s !== n.length - 1)
        return r;
      break;
    }
  }
  return t === void 0 ? r : t;
}
function ao(t, e, r) {
  if (!Tn(t) || typeof e != "string" && !Array.isArray(e))
    return t;
  const n = t, s = rc(e);
  if (s.length === 0)
    return t;
  for (let a = 0; a < s.length; a++) {
    const o = s[a];
    if (a === s.length - 1)
      t[o] = r;
    else if (!Tn(t[o])) {
      const c = typeof s[a + 1] == "number";
      t[o] = c ? [] : {};
    }
    t = t[o];
  }
  return n;
}
function YP(t, e) {
  if (!Tn(t) || typeof e != "string" && !Array.isArray(e))
    return !1;
  const r = rc(e);
  if (r.length === 0)
    return !1;
  for (let n = 0; n < r.length; n++) {
    const s = r[n];
    if (n === r.length - 1)
      return Object.hasOwn(t, s) ? (delete t[s], !0) : !1;
    if (t = t[s], !Tn(t))
      return !1;
  }
}
function ml(t, e) {
  if (!Tn(t) || typeof e != "string" && !Array.isArray(e))
    return !1;
  const r = rc(e);
  if (r.length === 0)
    return !1;
  for (const n of r) {
    if (!Tn(t) || !(n in t))
      return !1;
    t = t[n];
  }
  return !0;
}
const Yr = Ry.homedir(), nd = Ry.tmpdir(), { env: as } = Me, QP = (t) => {
  const e = Ee.join(Yr, "Library");
  return {
    data: Ee.join(e, "Application Support", t),
    config: Ee.join(e, "Preferences", t),
    cache: Ee.join(e, "Caches", t),
    log: Ee.join(e, "Logs", t),
    temp: Ee.join(nd, t)
  };
}, eO = (t) => {
  const e = as.APPDATA || Ee.join(Yr, "AppData", "Roaming"), r = as.LOCALAPPDATA || Ee.join(Yr, "AppData", "Local");
  return {
    // Data/config/cache/log are invented by me as Windows isn't opinionated about this
    data: Ee.join(r, t, "Data"),
    config: Ee.join(e, t, "Config"),
    cache: Ee.join(r, t, "Cache"),
    log: Ee.join(r, t, "Log"),
    temp: Ee.join(nd, t)
  };
}, tO = (t) => {
  const e = Ee.basename(Yr);
  return {
    data: Ee.join(as.XDG_DATA_HOME || Ee.join(Yr, ".local", "share"), t),
    config: Ee.join(as.XDG_CONFIG_HOME || Ee.join(Yr, ".config"), t),
    cache: Ee.join(as.XDG_CACHE_HOME || Ee.join(Yr, ".cache"), t),
    // https://wiki.debian.org/XDGBaseDirectorySpecification#state
    log: Ee.join(as.XDG_STATE_HOME || Ee.join(Yr, ".local", "state"), t),
    temp: Ee.join(nd, e, t)
  };
};
function rO(t, { suffix: e = "nodejs" } = {}) {
  if (typeof t != "string")
    throw new TypeError(`Expected a string, got ${typeof t}`);
  return e && (t += `-${e}`), Me.platform === "darwin" ? QP(t) : Me.platform === "win32" ? eO(t) : tO(t);
}
const Dr = (t, e) => {
  const { onError: r } = e;
  return function(...s) {
    return t.apply(void 0, s).catch(r);
  };
}, Er = (t, e) => {
  const { onError: r } = e;
  return function(...s) {
    try {
      return t.apply(void 0, s);
    } catch (a) {
      return r(a);
    }
  };
}, nO = 250, xr = (t, e) => {
  const { isRetriable: r } = e;
  return function(s) {
    const { timeout: a } = s, o = s.interval ?? nO, i = Date.now() + a;
    return function c(...l) {
      return t.apply(void 0, l).catch((u) => {
        if (!r(u) || Date.now() >= i)
          throw u;
        const d = Math.round(o * Math.random());
        return d > 0 ? new Promise((h) => setTimeout(h, d)).then(() => c.apply(void 0, l)) : c.apply(void 0, l);
      });
    };
  };
}, Lr = (t, e) => {
  const { isRetriable: r } = e;
  return function(s) {
    const { timeout: a } = s, o = Date.now() + a;
    return function(...c) {
      for (; ; )
        try {
          return t.apply(void 0, c);
        } catch (l) {
          if (!r(l) || Date.now() >= o)
            throw l;
          continue;
        }
    };
  };
}, os = {
  /* API */
  isChangeErrorOk: (t) => {
    if (!os.isNodeError(t))
      return !1;
    const { code: e } = t;
    return e === "ENOSYS" || !sO && (e === "EINVAL" || e === "EPERM");
  },
  isNodeError: (t) => t instanceof Error,
  isRetriableError: (t) => {
    if (!os.isNodeError(t))
      return !1;
    const { code: e } = t;
    return e === "EMFILE" || e === "ENFILE" || e === "EAGAIN" || e === "EBUSY" || e === "EACCESS" || e === "EACCES" || e === "EACCS" || e === "EPERM";
  },
  onChangeError: (t) => {
    if (!os.isNodeError(t))
      throw t;
    if (!os.isChangeErrorOk(t))
      throw t;
  }
}, oo = {
  onError: os.onChangeError
}, Ct = {
  onError: () => {
  }
}, sO = Me.getuid ? !Me.getuid() : !1, dt = {
  isRetriable: os.isRetriableError
}, pt = {
  attempt: {
    /* ASYNC */
    chmod: Dr(ut(ye.chmod), oo),
    chown: Dr(ut(ye.chown), oo),
    close: Dr(ut(ye.close), Ct),
    fsync: Dr(ut(ye.fsync), Ct),
    mkdir: Dr(ut(ye.mkdir), Ct),
    realpath: Dr(ut(ye.realpath), Ct),
    stat: Dr(ut(ye.stat), Ct),
    unlink: Dr(ut(ye.unlink), Ct),
    /* SYNC */
    chmodSync: Er(ye.chmodSync, oo),
    chownSync: Er(ye.chownSync, oo),
    closeSync: Er(ye.closeSync, Ct),
    existsSync: Er(ye.existsSync, Ct),
    fsyncSync: Er(ye.fsync, Ct),
    mkdirSync: Er(ye.mkdirSync, Ct),
    realpathSync: Er(ye.realpathSync, Ct),
    statSync: Er(ye.statSync, Ct),
    unlinkSync: Er(ye.unlinkSync, Ct)
  },
  retry: {
    /* ASYNC */
    close: xr(ut(ye.close), dt),
    fsync: xr(ut(ye.fsync), dt),
    open: xr(ut(ye.open), dt),
    readFile: xr(ut(ye.readFile), dt),
    rename: xr(ut(ye.rename), dt),
    stat: xr(ut(ye.stat), dt),
    write: xr(ut(ye.write), dt),
    writeFile: xr(ut(ye.writeFile), dt),
    /* SYNC */
    closeSync: Lr(ye.closeSync, dt),
    fsyncSync: Lr(ye.fsyncSync, dt),
    openSync: Lr(ye.openSync, dt),
    readFileSync: Lr(ye.readFileSync, dt),
    renameSync: Lr(ye.renameSync, dt),
    statSync: Lr(ye.statSync, dt),
    writeSync: Lr(ye.writeSync, dt),
    writeFileSync: Lr(ye.writeFileSync, dt)
  }
}, aO = "utf8", jp = 438, oO = 511, iO = {}, cO = Me.geteuid ? Me.geteuid() : -1, lO = Me.getegid ? Me.getegid() : -1, uO = 1e3, dO = !!Me.getuid;
Me.getuid && Me.getuid();
const Mp = 128, fO = (t) => t instanceof Error && "code" in t, Dp = (t) => typeof t == "string", gl = (t) => t === void 0, hO = Me.platform === "linux", d_ = Me.platform === "win32", sd = ["SIGHUP", "SIGINT", "SIGTERM"];
d_ || sd.push("SIGALRM", "SIGABRT", "SIGVTALRM", "SIGXCPU", "SIGXFSZ", "SIGUSR2", "SIGTRAP", "SIGSYS", "SIGQUIT", "SIGIOT");
hO && sd.push("SIGIO", "SIGPOLL", "SIGPWR", "SIGSTKFLT");
class pO {
  /* CONSTRUCTOR */
  constructor() {
    this.callbacks = /* @__PURE__ */ new Set(), this.exited = !1, this.exit = (e) => {
      if (!this.exited) {
        this.exited = !0;
        for (const r of this.callbacks)
          r();
        e && (d_ && e !== "SIGINT" && e !== "SIGTERM" && e !== "SIGKILL" ? Me.kill(Me.pid, "SIGTERM") : Me.kill(Me.pid, e));
      }
    }, this.hook = () => {
      Me.once("exit", () => this.exit());
      for (const e of sd)
        try {
          Me.once(e, () => this.exit(e));
        } catch {
        }
    }, this.register = (e) => (this.callbacks.add(e), () => {
      this.callbacks.delete(e);
    }), this.hook();
  }
}
const mO = new pO(), gO = mO.register, mt = {
  /* VARIABLES */
  store: {},
  // filePath => purge
  /* API */
  create: (t) => {
    const e = `000000${Math.floor(Math.random() * 16777215).toString(16)}`.slice(-6), s = `.tmp-${Date.now().toString().slice(-10)}${e}`;
    return `${t}${s}`;
  },
  get: (t, e, r = !0) => {
    const n = mt.truncate(e(t));
    return n in mt.store ? mt.get(t, e, r) : (mt.store[n] = r, [n, () => delete mt.store[n]]);
  },
  purge: (t) => {
    mt.store[t] && (delete mt.store[t], pt.attempt.unlink(t));
  },
  purgeSync: (t) => {
    mt.store[t] && (delete mt.store[t], pt.attempt.unlinkSync(t));
  },
  purgeSyncAll: () => {
    for (const t in mt.store)
      mt.purgeSync(t);
  },
  truncate: (t) => {
    const e = Ee.basename(t);
    if (e.length <= Mp)
      return t;
    const r = /^(\.?)(.*?)((?:\.[^.]+)?(?:\.tmp-\d{10}[a-f0-9]{6})?)$/.exec(e);
    if (!r)
      return t;
    const n = e.length - Mp;
    return `${t.slice(0, -e.length)}${r[1]}${r[2].slice(0, -n)}${r[3]}`;
  }
};
gO(mt.purgeSyncAll);
function f_(t, e, r = iO) {
  if (Dp(r))
    return f_(t, e, { encoding: r });
  const s = { timeout: r.timeout ?? uO };
  let a = null, o = null, i = null;
  try {
    const c = pt.attempt.realpathSync(t), l = !!c;
    t = c || t, [o, a] = mt.get(t, r.tmpCreate || mt.create, r.tmpPurge !== !1);
    const u = dO && gl(r.chown), d = gl(r.mode);
    if (l && (u || d)) {
      const p = pt.attempt.statSync(t);
      p && (r = { ...r }, u && (r.chown = { uid: p.uid, gid: p.gid }), d && (r.mode = p.mode));
    }
    if (!l) {
      const p = Ee.dirname(t);
      pt.attempt.mkdirSync(p, {
        mode: oO,
        recursive: !0
      });
    }
    i = pt.retry.openSync(s)(o, "w", r.mode || jp), r.tmpCreated && r.tmpCreated(o), Dp(e) ? pt.retry.writeSync(s)(i, e, 0, r.encoding || aO) : gl(e) || pt.retry.writeSync(s)(i, e, 0, e.length, 0), r.fsync !== !1 && (r.fsyncWait !== !1 ? pt.retry.fsyncSync(s)(i) : pt.attempt.fsync(i)), pt.retry.closeSync(s)(i), i = null, r.chown && (r.chown.uid !== cO || r.chown.gid !== lO) && pt.attempt.chownSync(o, r.chown.uid, r.chown.gid), r.mode && r.mode !== jp && pt.attempt.chmodSync(o, r.mode);
    try {
      pt.retry.renameSync(s)(o, t);
    } catch (p) {
      if (!fO(p) || p.code !== "ENAMETOOLONG")
        throw p;
      pt.retry.renameSync(s)(o, mt.truncate(t));
    }
    a(), o = null;
  } finally {
    i && pt.attempt.closeSync(i), o && mt.purge(o);
  }
}
var su = { exports: {} }, h_ = {}, or = {}, _s = {}, Ua = {}, _e = {}, Na = {};
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.regexpCode = t.getEsmExportName = t.getProperty = t.safeStringify = t.stringify = t.strConcat = t.addCodeArg = t.str = t._ = t.nil = t._Code = t.Name = t.IDENTIFIER = t._CodeOrName = void 0;
  class e {
  }
  t._CodeOrName = e, t.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
  class r extends e {
    constructor(w) {
      if (super(), !t.IDENTIFIER.test(w))
        throw new Error("CodeGen: name must be a valid identifier");
      this.str = w;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      return !1;
    }
    get names() {
      return { [this.str]: 1 };
    }
  }
  t.Name = r;
  class n extends e {
    constructor(w) {
      super(), this._items = typeof w == "string" ? [w] : w;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      if (this._items.length > 1)
        return !1;
      const w = this._items[0];
      return w === "" || w === '""';
    }
    get str() {
      var w;
      return (w = this._str) !== null && w !== void 0 ? w : this._str = this._items.reduce((E, P) => `${E}${P}`, "");
    }
    get names() {
      var w;
      return (w = this._names) !== null && w !== void 0 ? w : this._names = this._items.reduce((E, P) => (P instanceof r && (E[P.str] = (E[P.str] || 0) + 1), E), {});
    }
  }
  t._Code = n, t.nil = new n("");
  function s(g, ...w) {
    const E = [g[0]];
    let P = 0;
    for (; P < w.length; )
      i(E, w[P]), E.push(g[++P]);
    return new n(E);
  }
  t._ = s;
  const a = new n("+");
  function o(g, ...w) {
    const E = [h(g[0])];
    let P = 0;
    for (; P < w.length; )
      E.push(a), i(E, w[P]), E.push(a, h(g[++P]));
    return c(E), new n(E);
  }
  t.str = o;
  function i(g, w) {
    w instanceof n ? g.push(...w._items) : w instanceof r ? g.push(w) : g.push(d(w));
  }
  t.addCodeArg = i;
  function c(g) {
    let w = 1;
    for (; w < g.length - 1; ) {
      if (g[w] === a) {
        const E = l(g[w - 1], g[w + 1]);
        if (E !== void 0) {
          g.splice(w - 1, 3, E);
          continue;
        }
        g[w++] = "+";
      }
      w++;
    }
  }
  function l(g, w) {
    if (w === '""')
      return g;
    if (g === '""')
      return w;
    if (typeof g == "string")
      return w instanceof r || g[g.length - 1] !== '"' ? void 0 : typeof w != "string" ? `${g.slice(0, -1)}${w}"` : w[0] === '"' ? g.slice(0, -1) + w.slice(1) : void 0;
    if (typeof w == "string" && w[0] === '"' && !(g instanceof r))
      return `"${g}${w.slice(1)}`;
  }
  function u(g, w) {
    return w.emptyStr() ? g : g.emptyStr() ? w : o`${g}${w}`;
  }
  t.strConcat = u;
  function d(g) {
    return typeof g == "number" || typeof g == "boolean" || g === null ? g : h(Array.isArray(g) ? g.join(",") : g);
  }
  function p(g) {
    return new n(h(g));
  }
  t.stringify = p;
  function h(g) {
    return JSON.stringify(g).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  t.safeStringify = h;
  function _(g) {
    return typeof g == "string" && t.IDENTIFIER.test(g) ? new n(`.${g}`) : s`[${g}]`;
  }
  t.getProperty = _;
  function y(g) {
    if (typeof g == "string" && t.IDENTIFIER.test(g))
      return new n(`${g}`);
    throw new Error(`CodeGen: invalid export name: ${g}, use explicit $id name mapping`);
  }
  t.getEsmExportName = y;
  function $(g) {
    return new n(g.toString());
  }
  t.regexpCode = $;
})(Na);
var au = {};
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.ValueScope = t.ValueScopeName = t.Scope = t.varKinds = t.UsedValueState = void 0;
  const e = Na;
  class r extends Error {
    constructor(l) {
      super(`CodeGen: "code" for ${l} not defined`), this.value = l.value;
    }
  }
  var n;
  (function(c) {
    c[c.Started = 0] = "Started", c[c.Completed = 1] = "Completed";
  })(n || (t.UsedValueState = n = {})), t.varKinds = {
    const: new e.Name("const"),
    let: new e.Name("let"),
    var: new e.Name("var")
  };
  class s {
    constructor({ prefixes: l, parent: u } = {}) {
      this._names = {}, this._prefixes = l, this._parent = u;
    }
    toName(l) {
      return l instanceof e.Name ? l : this.name(l);
    }
    name(l) {
      return new e.Name(this._newName(l));
    }
    _newName(l) {
      const u = this._names[l] || this._nameGroup(l);
      return `${l}${u.index++}`;
    }
    _nameGroup(l) {
      var u, d;
      if (!((d = (u = this._parent) === null || u === void 0 ? void 0 : u._prefixes) === null || d === void 0) && d.has(l) || this._prefixes && !this._prefixes.has(l))
        throw new Error(`CodeGen: prefix "${l}" is not allowed in this scope`);
      return this._names[l] = { prefix: l, index: 0 };
    }
  }
  t.Scope = s;
  class a extends e.Name {
    constructor(l, u) {
      super(u), this.prefix = l;
    }
    setValue(l, { property: u, itemIndex: d }) {
      this.value = l, this.scopePath = (0, e._)`.${new e.Name(u)}[${d}]`;
    }
  }
  t.ValueScopeName = a;
  const o = (0, e._)`\n`;
  class i extends s {
    constructor(l) {
      super(l), this._values = {}, this._scope = l.scope, this.opts = { ...l, _n: l.lines ? o : e.nil };
    }
    get() {
      return this._scope;
    }
    name(l) {
      return new a(l, this._newName(l));
    }
    value(l, u) {
      var d;
      if (u.ref === void 0)
        throw new Error("CodeGen: ref must be passed in value");
      const p = this.toName(l), { prefix: h } = p, _ = (d = u.key) !== null && d !== void 0 ? d : u.ref;
      let y = this._values[h];
      if (y) {
        const w = y.get(_);
        if (w)
          return w;
      } else
        y = this._values[h] = /* @__PURE__ */ new Map();
      y.set(_, p);
      const $ = this._scope[h] || (this._scope[h] = []), g = $.length;
      return $[g] = u.ref, p.setValue(u, { property: h, itemIndex: g }), p;
    }
    getValue(l, u) {
      const d = this._values[l];
      if (d)
        return d.get(u);
    }
    scopeRefs(l, u = this._values) {
      return this._reduceValues(u, (d) => {
        if (d.scopePath === void 0)
          throw new Error(`CodeGen: name "${d}" has no value`);
        return (0, e._)`${l}${d.scopePath}`;
      });
    }
    scopeCode(l = this._values, u, d) {
      return this._reduceValues(l, (p) => {
        if (p.value === void 0)
          throw new Error(`CodeGen: name "${p}" has no value`);
        return p.value.code;
      }, u, d);
    }
    _reduceValues(l, u, d = {}, p) {
      let h = e.nil;
      for (const _ in l) {
        const y = l[_];
        if (!y)
          continue;
        const $ = d[_] = d[_] || /* @__PURE__ */ new Map();
        y.forEach((g) => {
          if ($.has(g))
            return;
          $.set(g, n.Started);
          let w = u(g);
          if (w) {
            const E = this.opts.es5 ? t.varKinds.var : t.varKinds.const;
            h = (0, e._)`${h}${E} ${g} = ${w};${this.opts._n}`;
          } else if (w = p == null ? void 0 : p(g))
            h = (0, e._)`${h}${w}${this.opts._n}`;
          else
            throw new r(g);
          $.set(g, n.Completed);
        });
      }
      return h;
    }
  }
  t.ValueScope = i;
})(au);
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.or = t.and = t.not = t.CodeGen = t.operators = t.varKinds = t.ValueScopeName = t.ValueScope = t.Scope = t.Name = t.regexpCode = t.stringify = t.getProperty = t.nil = t.strConcat = t.str = t._ = void 0;
  const e = Na, r = au;
  var n = Na;
  Object.defineProperty(t, "_", { enumerable: !0, get: function() {
    return n._;
  } }), Object.defineProperty(t, "str", { enumerable: !0, get: function() {
    return n.str;
  } }), Object.defineProperty(t, "strConcat", { enumerable: !0, get: function() {
    return n.strConcat;
  } }), Object.defineProperty(t, "nil", { enumerable: !0, get: function() {
    return n.nil;
  } }), Object.defineProperty(t, "getProperty", { enumerable: !0, get: function() {
    return n.getProperty;
  } }), Object.defineProperty(t, "stringify", { enumerable: !0, get: function() {
    return n.stringify;
  } }), Object.defineProperty(t, "regexpCode", { enumerable: !0, get: function() {
    return n.regexpCode;
  } }), Object.defineProperty(t, "Name", { enumerable: !0, get: function() {
    return n.Name;
  } });
  var s = au;
  Object.defineProperty(t, "Scope", { enumerable: !0, get: function() {
    return s.Scope;
  } }), Object.defineProperty(t, "ValueScope", { enumerable: !0, get: function() {
    return s.ValueScope;
  } }), Object.defineProperty(t, "ValueScopeName", { enumerable: !0, get: function() {
    return s.ValueScopeName;
  } }), Object.defineProperty(t, "varKinds", { enumerable: !0, get: function() {
    return s.varKinds;
  } }), t.operators = {
    GT: new e._Code(">"),
    GTE: new e._Code(">="),
    LT: new e._Code("<"),
    LTE: new e._Code("<="),
    EQ: new e._Code("==="),
    NEQ: new e._Code("!=="),
    NOT: new e._Code("!"),
    OR: new e._Code("||"),
    AND: new e._Code("&&"),
    ADD: new e._Code("+")
  };
  class a {
    optimizeNodes() {
      return this;
    }
    optimizeNames(f, m) {
      return this;
    }
  }
  class o extends a {
    constructor(f, m, S) {
      super(), this.varKind = f, this.name = m, this.rhs = S;
    }
    render({ es5: f, _n: m }) {
      const S = f ? r.varKinds.var : this.varKind, M = this.rhs === void 0 ? "" : ` = ${this.rhs}`;
      return `${S} ${this.name}${M};` + m;
    }
    optimizeNames(f, m) {
      if (f[this.name.str])
        return this.rhs && (this.rhs = C(this.rhs, f, m)), this;
    }
    get names() {
      return this.rhs instanceof e._CodeOrName ? this.rhs.names : {};
    }
  }
  class i extends a {
    constructor(f, m, S) {
      super(), this.lhs = f, this.rhs = m, this.sideEffects = S;
    }
    render({ _n: f }) {
      return `${this.lhs} = ${this.rhs};` + f;
    }
    optimizeNames(f, m) {
      if (!(this.lhs instanceof e.Name && !f[this.lhs.str] && !this.sideEffects))
        return this.rhs = C(this.rhs, f, m), this;
    }
    get names() {
      const f = this.lhs instanceof e.Name ? {} : { ...this.lhs.names };
      return ce(f, this.rhs);
    }
  }
  class c extends i {
    constructor(f, m, S, M) {
      super(f, S, M), this.op = m;
    }
    render({ _n: f }) {
      return `${this.lhs} ${this.op}= ${this.rhs};` + f;
    }
  }
  class l extends a {
    constructor(f) {
      super(), this.label = f, this.names = {};
    }
    render({ _n: f }) {
      return `${this.label}:` + f;
    }
  }
  class u extends a {
    constructor(f) {
      super(), this.label = f, this.names = {};
    }
    render({ _n: f }) {
      return `break${this.label ? ` ${this.label}` : ""};` + f;
    }
  }
  class d extends a {
    constructor(f) {
      super(), this.error = f;
    }
    render({ _n: f }) {
      return `throw ${this.error};` + f;
    }
    get names() {
      return this.error.names;
    }
  }
  class p extends a {
    constructor(f) {
      super(), this.code = f;
    }
    render({ _n: f }) {
      return `${this.code};` + f;
    }
    optimizeNodes() {
      return `${this.code}` ? this : void 0;
    }
    optimizeNames(f, m) {
      return this.code = C(this.code, f, m), this;
    }
    get names() {
      return this.code instanceof e._CodeOrName ? this.code.names : {};
    }
  }
  class h extends a {
    constructor(f = []) {
      super(), this.nodes = f;
    }
    render(f) {
      return this.nodes.reduce((m, S) => m + S.render(f), "");
    }
    optimizeNodes() {
      const { nodes: f } = this;
      let m = f.length;
      for (; m--; ) {
        const S = f[m].optimizeNodes();
        Array.isArray(S) ? f.splice(m, 1, ...S) : S ? f[m] = S : f.splice(m, 1);
      }
      return f.length > 0 ? this : void 0;
    }
    optimizeNames(f, m) {
      const { nodes: S } = this;
      let M = S.length;
      for (; M--; ) {
        const x = S[M];
        x.optimizeNames(f, m) || (F(f, x.names), S.splice(M, 1));
      }
      return S.length > 0 ? this : void 0;
    }
    get names() {
      return this.nodes.reduce((f, m) => Q(f, m.names), {});
    }
  }
  class _ extends h {
    render(f) {
      return "{" + f._n + super.render(f) + "}" + f._n;
    }
  }
  class y extends h {
  }
  class $ extends _ {
  }
  $.kind = "else";
  class g extends _ {
    constructor(f, m) {
      super(m), this.condition = f;
    }
    render(f) {
      let m = `if(${this.condition})` + super.render(f);
      return this.else && (m += "else " + this.else.render(f)), m;
    }
    optimizeNodes() {
      super.optimizeNodes();
      const f = this.condition;
      if (f === !0)
        return this.nodes;
      let m = this.else;
      if (m) {
        const S = m.optimizeNodes();
        m = this.else = Array.isArray(S) ? new $(S) : S;
      }
      if (m)
        return f === !1 ? m instanceof g ? m : m.nodes : this.nodes.length ? this : new g(Z(f), m instanceof g ? [m] : m.nodes);
      if (!(f === !1 || !this.nodes.length))
        return this;
    }
    optimizeNames(f, m) {
      var S;
      if (this.else = (S = this.else) === null || S === void 0 ? void 0 : S.optimizeNames(f, m), !!(super.optimizeNames(f, m) || this.else))
        return this.condition = C(this.condition, f, m), this;
    }
    get names() {
      const f = super.names;
      return ce(f, this.condition), this.else && Q(f, this.else.names), f;
    }
  }
  g.kind = "if";
  class w extends _ {
  }
  w.kind = "for";
  class E extends w {
    constructor(f) {
      super(), this.iteration = f;
    }
    render(f) {
      return `for(${this.iteration})` + super.render(f);
    }
    optimizeNames(f, m) {
      if (super.optimizeNames(f, m))
        return this.iteration = C(this.iteration, f, m), this;
    }
    get names() {
      return Q(super.names, this.iteration.names);
    }
  }
  class P extends w {
    constructor(f, m, S, M) {
      super(), this.varKind = f, this.name = m, this.from = S, this.to = M;
    }
    render(f) {
      const m = f.es5 ? r.varKinds.var : this.varKind, { name: S, from: M, to: x } = this;
      return `for(${m} ${S}=${M}; ${S}<${x}; ${S}++)` + super.render(f);
    }
    get names() {
      const f = ce(super.names, this.from);
      return ce(f, this.to);
    }
  }
  class I extends w {
    constructor(f, m, S, M) {
      super(), this.loop = f, this.varKind = m, this.name = S, this.iterable = M;
    }
    render(f) {
      return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(f);
    }
    optimizeNames(f, m) {
      if (super.optimizeNames(f, m))
        return this.iterable = C(this.iterable, f, m), this;
    }
    get names() {
      return Q(super.names, this.iterable.names);
    }
  }
  class D extends _ {
    constructor(f, m, S) {
      super(), this.name = f, this.args = m, this.async = S;
    }
    render(f) {
      return `${this.async ? "async " : ""}function ${this.name}(${this.args})` + super.render(f);
    }
  }
  D.kind = "func";
  class z extends h {
    render(f) {
      return "return " + super.render(f);
    }
  }
  z.kind = "return";
  class ue extends _ {
    render(f) {
      let m = "try" + super.render(f);
      return this.catch && (m += this.catch.render(f)), this.finally && (m += this.finally.render(f)), m;
    }
    optimizeNodes() {
      var f, m;
      return super.optimizeNodes(), (f = this.catch) === null || f === void 0 || f.optimizeNodes(), (m = this.finally) === null || m === void 0 || m.optimizeNodes(), this;
    }
    optimizeNames(f, m) {
      var S, M;
      return super.optimizeNames(f, m), (S = this.catch) === null || S === void 0 || S.optimizeNames(f, m), (M = this.finally) === null || M === void 0 || M.optimizeNames(f, m), this;
    }
    get names() {
      const f = super.names;
      return this.catch && Q(f, this.catch.names), this.finally && Q(f, this.finally.names), f;
    }
  }
  class ne extends _ {
    constructor(f) {
      super(), this.error = f;
    }
    render(f) {
      return `catch(${this.error})` + super.render(f);
    }
  }
  ne.kind = "catch";
  class fe extends _ {
    render(f) {
      return "finally" + super.render(f);
    }
  }
  fe.kind = "finally";
  class V {
    constructor(f, m = {}) {
      this._values = {}, this._blockStarts = [], this._constants = {}, this.opts = { ...m, _n: m.lines ? `
` : "" }, this._extScope = f, this._scope = new r.Scope({ parent: f }), this._nodes = [new y()];
    }
    toString() {
      return this._root.render(this.opts);
    }
    // returns unique name in the internal scope
    name(f) {
      return this._scope.name(f);
    }
    // reserves unique name in the external scope
    scopeName(f) {
      return this._extScope.name(f);
    }
    // reserves unique name in the external scope and assigns value to it
    scopeValue(f, m) {
      const S = this._extScope.value(f, m);
      return (this._values[S.prefix] || (this._values[S.prefix] = /* @__PURE__ */ new Set())).add(S), S;
    }
    getScopeValue(f, m) {
      return this._extScope.getValue(f, m);
    }
    // return code that assigns values in the external scope to the names that are used internally
    // (same names that were returned by gen.scopeName or gen.scopeValue)
    scopeRefs(f) {
      return this._extScope.scopeRefs(f, this._values);
    }
    scopeCode() {
      return this._extScope.scopeCode(this._values);
    }
    _def(f, m, S, M) {
      const x = this._scope.toName(m);
      return S !== void 0 && M && (this._constants[x.str] = S), this._leafNode(new o(f, x, S)), x;
    }
    // `const` declaration (`var` in es5 mode)
    const(f, m, S) {
      return this._def(r.varKinds.const, f, m, S);
    }
    // `let` declaration with optional assignment (`var` in es5 mode)
    let(f, m, S) {
      return this._def(r.varKinds.let, f, m, S);
    }
    // `var` declaration with optional assignment
    var(f, m, S) {
      return this._def(r.varKinds.var, f, m, S);
    }
    // assignment code
    assign(f, m, S) {
      return this._leafNode(new i(f, m, S));
    }
    // `+=` code
    add(f, m) {
      return this._leafNode(new c(f, t.operators.ADD, m));
    }
    // appends passed SafeExpr to code or executes Block
    code(f) {
      return typeof f == "function" ? f() : f !== e.nil && this._leafNode(new p(f)), this;
    }
    // returns code for object literal for the passed argument list of key-value pairs
    object(...f) {
      const m = ["{"];
      for (const [S, M] of f)
        m.length > 1 && m.push(","), m.push(S), (S !== M || this.opts.es5) && (m.push(":"), (0, e.addCodeArg)(m, M));
      return m.push("}"), new e._Code(m);
    }
    // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
    if(f, m, S) {
      if (this._blockNode(new g(f)), m && S)
        this.code(m).else().code(S).endIf();
      else if (m)
        this.code(m).endIf();
      else if (S)
        throw new Error('CodeGen: "else" body without "then" body');
      return this;
    }
    // `else if` clause - invalid without `if` or after `else` clauses
    elseIf(f) {
      return this._elseNode(new g(f));
    }
    // `else` clause - only valid after `if` or `else if` clauses
    else() {
      return this._elseNode(new $());
    }
    // end `if` statement (needed if gen.if was used only with condition)
    endIf() {
      return this._endBlockNode(g, $);
    }
    _for(f, m) {
      return this._blockNode(f), m && this.code(m).endFor(), this;
    }
    // a generic `for` clause (or statement if `forBody` is passed)
    for(f, m) {
      return this._for(new E(f), m);
    }
    // `for` statement for a range of values
    forRange(f, m, S, M, x = this.opts.es5 ? r.varKinds.var : r.varKinds.let) {
      const ee = this._scope.toName(f);
      return this._for(new P(x, ee, m, S), () => M(ee));
    }
    // `for-of` statement (in es5 mode replace with a normal for loop)
    forOf(f, m, S, M = r.varKinds.const) {
      const x = this._scope.toName(f);
      if (this.opts.es5) {
        const ee = m instanceof e.Name ? m : this.var("_arr", m);
        return this.forRange("_i", 0, (0, e._)`${ee}.length`, (J) => {
          this.var(x, (0, e._)`${ee}[${J}]`), S(x);
        });
      }
      return this._for(new I("of", M, x, m), () => S(x));
    }
    // `for-in` statement.
    // With option `ownProperties` replaced with a `for-of` loop for object keys
    forIn(f, m, S, M = this.opts.es5 ? r.varKinds.var : r.varKinds.const) {
      if (this.opts.ownProperties)
        return this.forOf(f, (0, e._)`Object.keys(${m})`, S);
      const x = this._scope.toName(f);
      return this._for(new I("in", M, x, m), () => S(x));
    }
    // end `for` loop
    endFor() {
      return this._endBlockNode(w);
    }
    // `label` statement
    label(f) {
      return this._leafNode(new l(f));
    }
    // `break` statement
    break(f) {
      return this._leafNode(new u(f));
    }
    // `return` statement
    return(f) {
      const m = new z();
      if (this._blockNode(m), this.code(f), m.nodes.length !== 1)
        throw new Error('CodeGen: "return" should have one node');
      return this._endBlockNode(z);
    }
    // `try` statement
    try(f, m, S) {
      if (!m && !S)
        throw new Error('CodeGen: "try" without "catch" and "finally"');
      const M = new ue();
      if (this._blockNode(M), this.code(f), m) {
        const x = this.name("e");
        this._currNode = M.catch = new ne(x), m(x);
      }
      return S && (this._currNode = M.finally = new fe(), this.code(S)), this._endBlockNode(ne, fe);
    }
    // `throw` statement
    throw(f) {
      return this._leafNode(new d(f));
    }
    // start self-balancing block
    block(f, m) {
      return this._blockStarts.push(this._nodes.length), f && this.code(f).endBlock(m), this;
    }
    // end the current self-balancing block
    endBlock(f) {
      const m = this._blockStarts.pop();
      if (m === void 0)
        throw new Error("CodeGen: not in self-balancing block");
      const S = this._nodes.length - m;
      if (S < 0 || f !== void 0 && S !== f)
        throw new Error(`CodeGen: wrong number of nodes: ${S} vs ${f} expected`);
      return this._nodes.length = m, this;
    }
    // `function` heading (or definition if funcBody is passed)
    func(f, m = e.nil, S, M) {
      return this._blockNode(new D(f, m, S)), M && this.code(M).endFunc(), this;
    }
    // end function definition
    endFunc() {
      return this._endBlockNode(D);
    }
    optimize(f = 1) {
      for (; f-- > 0; )
        this._root.optimizeNodes(), this._root.optimizeNames(this._root.names, this._constants);
    }
    _leafNode(f) {
      return this._currNode.nodes.push(f), this;
    }
    _blockNode(f) {
      this._currNode.nodes.push(f), this._nodes.push(f);
    }
    _endBlockNode(f, m) {
      const S = this._currNode;
      if (S instanceof f || m && S instanceof m)
        return this._nodes.pop(), this;
      throw new Error(`CodeGen: not in block "${m ? `${f.kind}/${m.kind}` : f.kind}"`);
    }
    _elseNode(f) {
      const m = this._currNode;
      if (!(m instanceof g))
        throw new Error('CodeGen: "else" without "if"');
      return this._currNode = m.else = f, this;
    }
    get _root() {
      return this._nodes[0];
    }
    get _currNode() {
      const f = this._nodes;
      return f[f.length - 1];
    }
    set _currNode(f) {
      const m = this._nodes;
      m[m.length - 1] = f;
    }
  }
  t.CodeGen = V;
  function Q(b, f) {
    for (const m in f)
      b[m] = (b[m] || 0) + (f[m] || 0);
    return b;
  }
  function ce(b, f) {
    return f instanceof e._CodeOrName ? Q(b, f.names) : b;
  }
  function C(b, f, m) {
    if (b instanceof e.Name)
      return S(b);
    if (!M(b))
      return b;
    return new e._Code(b._items.reduce((x, ee) => (ee instanceof e.Name && (ee = S(ee)), ee instanceof e._Code ? x.push(...ee._items) : x.push(ee), x), []));
    function S(x) {
      const ee = m[x.str];
      return ee === void 0 || f[x.str] !== 1 ? x : (delete f[x.str], ee);
    }
    function M(x) {
      return x instanceof e._Code && x._items.some((ee) => ee instanceof e.Name && f[ee.str] === 1 && m[ee.str] !== void 0);
    }
  }
  function F(b, f) {
    for (const m in f)
      b[m] = (b[m] || 0) - (f[m] || 0);
  }
  function Z(b) {
    return typeof b == "boolean" || typeof b == "number" || b === null ? !b : (0, e._)`!${R(b)}`;
  }
  t.not = Z;
  const K = v(t.operators.AND);
  function re(...b) {
    return b.reduce(K);
  }
  t.and = re;
  const W = v(t.operators.OR);
  function O(...b) {
    return b.reduce(W);
  }
  t.or = O;
  function v(b) {
    return (f, m) => f === e.nil ? m : m === e.nil ? f : (0, e._)`${R(f)} ${b} ${R(m)}`;
  }
  function R(b) {
    return b instanceof e.Name ? b : (0, e._)`(${b})`;
  }
})(_e);
var B = {};
Object.defineProperty(B, "__esModule", { value: !0 });
B.checkStrictMode = B.getErrorPath = B.Type = B.useFunc = B.setEvaluated = B.evaluatedPropsToName = B.mergeEvaluated = B.eachItem = B.unescapeJsonPointer = B.escapeJsonPointer = B.escapeFragment = B.unescapeFragment = B.schemaRefOrVal = B.schemaHasRulesButRef = B.schemaHasRules = B.checkUnknownRules = B.alwaysValidSchema = B.toHash = void 0;
const Ae = _e, yO = Na;
function _O(t) {
  const e = {};
  for (const r of t)
    e[r] = !0;
  return e;
}
B.toHash = _O;
function $O(t, e) {
  return typeof e == "boolean" ? e : Object.keys(e).length === 0 ? !0 : (p_(t, e), !m_(e, t.self.RULES.all));
}
B.alwaysValidSchema = $O;
function p_(t, e = t.schema) {
  const { opts: r, self: n } = t;
  if (!r.strictSchema || typeof e == "boolean")
    return;
  const s = n.RULES.keywords;
  for (const a in e)
    s[a] || __(t, `unknown keyword: "${a}"`);
}
B.checkUnknownRules = p_;
function m_(t, e) {
  if (typeof t == "boolean")
    return !t;
  for (const r in t)
    if (e[r])
      return !0;
  return !1;
}
B.schemaHasRules = m_;
function wO(t, e) {
  if (typeof t == "boolean")
    return !t;
  for (const r in t)
    if (r !== "$ref" && e.all[r])
      return !0;
  return !1;
}
B.schemaHasRulesButRef = wO;
function vO({ topSchemaRef: t, schemaPath: e }, r, n, s) {
  if (!s) {
    if (typeof r == "number" || typeof r == "boolean")
      return r;
    if (typeof r == "string")
      return (0, Ae._)`${r}`;
  }
  return (0, Ae._)`${t}${e}${(0, Ae.getProperty)(n)}`;
}
B.schemaRefOrVal = vO;
function bO(t) {
  return g_(decodeURIComponent(t));
}
B.unescapeFragment = bO;
function EO(t) {
  return encodeURIComponent(ad(t));
}
B.escapeFragment = EO;
function ad(t) {
  return typeof t == "number" ? `${t}` : t.replace(/~/g, "~0").replace(/\//g, "~1");
}
B.escapeJsonPointer = ad;
function g_(t) {
  return t.replace(/~1/g, "/").replace(/~0/g, "~");
}
B.unescapeJsonPointer = g_;
function SO(t, e) {
  if (Array.isArray(t))
    for (const r of t)
      e(r);
  else
    e(t);
}
B.eachItem = SO;
function xp({ mergeNames: t, mergeToName: e, mergeValues: r, resultToName: n }) {
  return (s, a, o, i) => {
    const c = o === void 0 ? a : o instanceof Ae.Name ? (a instanceof Ae.Name ? t(s, a, o) : e(s, a, o), o) : a instanceof Ae.Name ? (e(s, o, a), a) : r(a, o);
    return i === Ae.Name && !(c instanceof Ae.Name) ? n(s, c) : c;
  };
}
B.mergeEvaluated = {
  props: xp({
    mergeNames: (t, e, r) => t.if((0, Ae._)`${r} !== true && ${e} !== undefined`, () => {
      t.if((0, Ae._)`${e} === true`, () => t.assign(r, !0), () => t.assign(r, (0, Ae._)`${r} || {}`).code((0, Ae._)`Object.assign(${r}, ${e})`));
    }),
    mergeToName: (t, e, r) => t.if((0, Ae._)`${r} !== true`, () => {
      e === !0 ? t.assign(r, !0) : (t.assign(r, (0, Ae._)`${r} || {}`), od(t, r, e));
    }),
    mergeValues: (t, e) => t === !0 ? !0 : { ...t, ...e },
    resultToName: y_
  }),
  items: xp({
    mergeNames: (t, e, r) => t.if((0, Ae._)`${r} !== true && ${e} !== undefined`, () => t.assign(r, (0, Ae._)`${e} === true ? true : ${r} > ${e} ? ${r} : ${e}`)),
    mergeToName: (t, e, r) => t.if((0, Ae._)`${r} !== true`, () => t.assign(r, e === !0 ? !0 : (0, Ae._)`${r} > ${e} ? ${r} : ${e}`)),
    mergeValues: (t, e) => t === !0 ? !0 : Math.max(t, e),
    resultToName: (t, e) => t.var("items", e)
  })
};
function y_(t, e) {
  if (e === !0)
    return t.var("props", !0);
  const r = t.var("props", (0, Ae._)`{}`);
  return e !== void 0 && od(t, r, e), r;
}
B.evaluatedPropsToName = y_;
function od(t, e, r) {
  Object.keys(r).forEach((n) => t.assign((0, Ae._)`${e}${(0, Ae.getProperty)(n)}`, !0));
}
B.setEvaluated = od;
const Lp = {};
function RO(t, e) {
  return t.scopeValue("func", {
    ref: e,
    code: Lp[e.code] || (Lp[e.code] = new yO._Code(e.code))
  });
}
B.useFunc = RO;
var ou;
(function(t) {
  t[t.Num = 0] = "Num", t[t.Str = 1] = "Str";
})(ou || (B.Type = ou = {}));
function PO(t, e, r) {
  if (t instanceof Ae.Name) {
    const n = e === ou.Num;
    return r ? n ? (0, Ae._)`"[" + ${t} + "]"` : (0, Ae._)`"['" + ${t} + "']"` : n ? (0, Ae._)`"/" + ${t}` : (0, Ae._)`"/" + ${t}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
  }
  return r ? (0, Ae.getProperty)(t).toString() : "/" + ad(t);
}
B.getErrorPath = PO;
function __(t, e, r = t.opts.strictSchema) {
  if (r) {
    if (e = `strict mode: ${e}`, r === !0)
      throw new Error(e);
    t.self.logger.warn(e);
  }
}
B.checkStrictMode = __;
var Ut = {};
Object.defineProperty(Ut, "__esModule", { value: !0 });
const ft = _e, OO = {
  // validation function arguments
  data: new ft.Name("data"),
  // data passed to validation function
  // args passed from referencing schema
  valCxt: new ft.Name("valCxt"),
  // validation/data context - should not be used directly, it is destructured to the names below
  instancePath: new ft.Name("instancePath"),
  parentData: new ft.Name("parentData"),
  parentDataProperty: new ft.Name("parentDataProperty"),
  rootData: new ft.Name("rootData"),
  // root data - same as the data passed to the first/top validation function
  dynamicAnchors: new ft.Name("dynamicAnchors"),
  // used to support recursiveRef and dynamicRef
  // function scoped variables
  vErrors: new ft.Name("vErrors"),
  // null or array of validation errors
  errors: new ft.Name("errors"),
  // counter of validation errors
  this: new ft.Name("this"),
  // "globals"
  self: new ft.Name("self"),
  scope: new ft.Name("scope"),
  // JTD serialize/parse name for JSON string and position
  json: new ft.Name("json"),
  jsonPos: new ft.Name("jsonPos"),
  jsonLen: new ft.Name("jsonLen"),
  jsonPart: new ft.Name("jsonPart")
};
Ut.default = OO;
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.extendErrors = t.resetErrorsCount = t.reportExtraError = t.reportError = t.keyword$DataError = t.keywordError = void 0;
  const e = _e, r = B, n = Ut;
  t.keywordError = {
    message: ({ keyword: $ }) => (0, e.str)`must pass "${$}" keyword validation`
  }, t.keyword$DataError = {
    message: ({ keyword: $, schemaType: g }) => g ? (0, e.str)`"${$}" keyword must be ${g} ($data)` : (0, e.str)`"${$}" keyword is invalid ($data)`
  };
  function s($, g = t.keywordError, w, E) {
    const { it: P } = $, { gen: I, compositeRule: D, allErrors: z } = P, ue = d($, g, w);
    E ?? (D || z) ? c(I, ue) : l(P, (0, e._)`[${ue}]`);
  }
  t.reportError = s;
  function a($, g = t.keywordError, w) {
    const { it: E } = $, { gen: P, compositeRule: I, allErrors: D } = E, z = d($, g, w);
    c(P, z), I || D || l(E, n.default.vErrors);
  }
  t.reportExtraError = a;
  function o($, g) {
    $.assign(n.default.errors, g), $.if((0, e._)`${n.default.vErrors} !== null`, () => $.if(g, () => $.assign((0, e._)`${n.default.vErrors}.length`, g), () => $.assign(n.default.vErrors, null)));
  }
  t.resetErrorsCount = o;
  function i({ gen: $, keyword: g, schemaValue: w, data: E, errsCount: P, it: I }) {
    if (P === void 0)
      throw new Error("ajv implementation error");
    const D = $.name("err");
    $.forRange("i", P, n.default.errors, (z) => {
      $.const(D, (0, e._)`${n.default.vErrors}[${z}]`), $.if((0, e._)`${D}.instancePath === undefined`, () => $.assign((0, e._)`${D}.instancePath`, (0, e.strConcat)(n.default.instancePath, I.errorPath))), $.assign((0, e._)`${D}.schemaPath`, (0, e.str)`${I.errSchemaPath}/${g}`), I.opts.verbose && ($.assign((0, e._)`${D}.schema`, w), $.assign((0, e._)`${D}.data`, E));
    });
  }
  t.extendErrors = i;
  function c($, g) {
    const w = $.const("err", g);
    $.if((0, e._)`${n.default.vErrors} === null`, () => $.assign(n.default.vErrors, (0, e._)`[${w}]`), (0, e._)`${n.default.vErrors}.push(${w})`), $.code((0, e._)`${n.default.errors}++`);
  }
  function l($, g) {
    const { gen: w, validateName: E, schemaEnv: P } = $;
    P.$async ? w.throw((0, e._)`new ${$.ValidationError}(${g})`) : (w.assign((0, e._)`${E}.errors`, g), w.return(!1));
  }
  const u = {
    keyword: new e.Name("keyword"),
    schemaPath: new e.Name("schemaPath"),
    // also used in JTD errors
    params: new e.Name("params"),
    propertyName: new e.Name("propertyName"),
    message: new e.Name("message"),
    schema: new e.Name("schema"),
    parentSchema: new e.Name("parentSchema")
  };
  function d($, g, w) {
    const { createErrors: E } = $.it;
    return E === !1 ? (0, e._)`{}` : p($, g, w);
  }
  function p($, g, w = {}) {
    const { gen: E, it: P } = $, I = [
      h(P, w),
      _($, w)
    ];
    return y($, g, I), E.object(...I);
  }
  function h({ errorPath: $ }, { instancePath: g }) {
    const w = g ? (0, e.str)`${$}${(0, r.getErrorPath)(g, r.Type.Str)}` : $;
    return [n.default.instancePath, (0, e.strConcat)(n.default.instancePath, w)];
  }
  function _({ keyword: $, it: { errSchemaPath: g } }, { schemaPath: w, parentSchema: E }) {
    let P = E ? g : (0, e.str)`${g}/${$}`;
    return w && (P = (0, e.str)`${P}${(0, r.getErrorPath)(w, r.Type.Str)}`), [u.schemaPath, P];
  }
  function y($, { params: g, message: w }, E) {
    const { keyword: P, data: I, schemaValue: D, it: z } = $, { opts: ue, propertyName: ne, topSchemaRef: fe, schemaPath: V } = z;
    E.push([u.keyword, P], [u.params, typeof g == "function" ? g($) : g || (0, e._)`{}`]), ue.messages && E.push([u.message, typeof w == "function" ? w($) : w]), ue.verbose && E.push([u.schema, D], [u.parentSchema, (0, e._)`${fe}${V}`], [n.default.data, I]), ne && E.push([u.propertyName, ne]);
  }
})(Ua);
Object.defineProperty(_s, "__esModule", { value: !0 });
_s.boolOrEmptySchema = _s.topBoolOrEmptySchema = void 0;
const kO = Ua, IO = _e, AO = Ut, TO = {
  message: "boolean schema is false"
};
function NO(t) {
  const { gen: e, schema: r, validateName: n } = t;
  r === !1 ? $_(t, !1) : typeof r == "object" && r.$async === !0 ? e.return(AO.default.data) : (e.assign((0, IO._)`${n}.errors`, null), e.return(!0));
}
_s.topBoolOrEmptySchema = NO;
function CO(t, e) {
  const { gen: r, schema: n } = t;
  n === !1 ? (r.var(e, !1), $_(t)) : r.var(e, !0);
}
_s.boolOrEmptySchema = CO;
function $_(t, e) {
  const { gen: r, data: n } = t, s = {
    gen: r,
    keyword: "false schema",
    data: n,
    schema: !1,
    schemaCode: !1,
    schemaValue: !1,
    params: {},
    it: t
  };
  (0, kO.reportError)(s, TO, void 0, e);
}
var Ze = {}, Nn = {};
Object.defineProperty(Nn, "__esModule", { value: !0 });
Nn.getRules = Nn.isJSONType = void 0;
const jO = ["string", "number", "integer", "boolean", "null", "object", "array"], MO = new Set(jO);
function DO(t) {
  return typeof t == "string" && MO.has(t);
}
Nn.isJSONType = DO;
function xO() {
  const t = {
    number: { type: "number", rules: [] },
    string: { type: "string", rules: [] },
    array: { type: "array", rules: [] },
    object: { type: "object", rules: [] }
  };
  return {
    types: { ...t, integer: !0, boolean: !0, null: !0 },
    rules: [{ rules: [] }, t.number, t.string, t.array, t.object],
    post: { rules: [] },
    all: {},
    keywords: {}
  };
}
Nn.getRules = xO;
var Tr = {};
Object.defineProperty(Tr, "__esModule", { value: !0 });
Tr.shouldUseRule = Tr.shouldUseGroup = Tr.schemaHasRulesForType = void 0;
function LO({ schema: t, self: e }, r) {
  const n = e.RULES.types[r];
  return n && n !== !0 && w_(t, n);
}
Tr.schemaHasRulesForType = LO;
function w_(t, e) {
  return e.rules.some((r) => v_(t, r));
}
Tr.shouldUseGroup = w_;
function v_(t, e) {
  var r;
  return t[e.keyword] !== void 0 || ((r = e.definition.implements) === null || r === void 0 ? void 0 : r.some((n) => t[n] !== void 0));
}
Tr.shouldUseRule = v_;
Object.defineProperty(Ze, "__esModule", { value: !0 });
Ze.reportTypeError = Ze.checkDataTypes = Ze.checkDataType = Ze.coerceAndCheckDataType = Ze.getJSONTypes = Ze.getSchemaTypes = Ze.DataType = void 0;
const FO = Nn, zO = Tr, UO = Ua, $e = _e, b_ = B;
var ls;
(function(t) {
  t[t.Correct = 0] = "Correct", t[t.Wrong = 1] = "Wrong";
})(ls || (Ze.DataType = ls = {}));
function VO(t) {
  const e = E_(t.type);
  if (e.includes("null")) {
    if (t.nullable === !1)
      throw new Error("type: null contradicts nullable: false");
  } else {
    if (!e.length && t.nullable !== void 0)
      throw new Error('"nullable" cannot be used without "type"');
    t.nullable === !0 && e.push("null");
  }
  return e;
}
Ze.getSchemaTypes = VO;
function E_(t) {
  const e = Array.isArray(t) ? t : t ? [t] : [];
  if (e.every(FO.isJSONType))
    return e;
  throw new Error("type must be JSONType or JSONType[]: " + e.join(","));
}
Ze.getJSONTypes = E_;
function qO(t, e) {
  const { gen: r, data: n, opts: s } = t, a = BO(e, s.coerceTypes), o = e.length > 0 && !(a.length === 0 && e.length === 1 && (0, zO.schemaHasRulesForType)(t, e[0]));
  if (o) {
    const i = id(e, n, s.strictNumbers, ls.Wrong);
    r.if(i, () => {
      a.length ? KO(t, e, a) : cd(t);
    });
  }
  return o;
}
Ze.coerceAndCheckDataType = qO;
const S_ = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
function BO(t, e) {
  return e ? t.filter((r) => S_.has(r) || e === "array" && r === "array") : [];
}
function KO(t, e, r) {
  const { gen: n, data: s, opts: a } = t, o = n.let("dataType", (0, $e._)`typeof ${s}`), i = n.let("coerced", (0, $e._)`undefined`);
  a.coerceTypes === "array" && n.if((0, $e._)`${o} == 'object' && Array.isArray(${s}) && ${s}.length == 1`, () => n.assign(s, (0, $e._)`${s}[0]`).assign(o, (0, $e._)`typeof ${s}`).if(id(e, s, a.strictNumbers), () => n.assign(i, s))), n.if((0, $e._)`${i} !== undefined`);
  for (const l of r)
    (S_.has(l) || l === "array" && a.coerceTypes === "array") && c(l);
  n.else(), cd(t), n.endIf(), n.if((0, $e._)`${i} !== undefined`, () => {
    n.assign(s, i), GO(t, i);
  });
  function c(l) {
    switch (l) {
      case "string":
        n.elseIf((0, $e._)`${o} == "number" || ${o} == "boolean"`).assign(i, (0, $e._)`"" + ${s}`).elseIf((0, $e._)`${s} === null`).assign(i, (0, $e._)`""`);
        return;
      case "number":
        n.elseIf((0, $e._)`${o} == "boolean" || ${s} === null
              || (${o} == "string" && ${s} && ${s} == +${s})`).assign(i, (0, $e._)`+${s}`);
        return;
      case "integer":
        n.elseIf((0, $e._)`${o} === "boolean" || ${s} === null
              || (${o} === "string" && ${s} && ${s} == +${s} && !(${s} % 1))`).assign(i, (0, $e._)`+${s}`);
        return;
      case "boolean":
        n.elseIf((0, $e._)`${s} === "false" || ${s} === 0 || ${s} === null`).assign(i, !1).elseIf((0, $e._)`${s} === "true" || ${s} === 1`).assign(i, !0);
        return;
      case "null":
        n.elseIf((0, $e._)`${s} === "" || ${s} === 0 || ${s} === false`), n.assign(i, null);
        return;
      case "array":
        n.elseIf((0, $e._)`${o} === "string" || ${o} === "number"
              || ${o} === "boolean" || ${s} === null`).assign(i, (0, $e._)`[${s}]`);
    }
  }
}
function GO({ gen: t, parentData: e, parentDataProperty: r }, n) {
  t.if((0, $e._)`${e} !== undefined`, () => t.assign((0, $e._)`${e}[${r}]`, n));
}
function iu(t, e, r, n = ls.Correct) {
  const s = n === ls.Correct ? $e.operators.EQ : $e.operators.NEQ;
  let a;
  switch (t) {
    case "null":
      return (0, $e._)`${e} ${s} null`;
    case "array":
      a = (0, $e._)`Array.isArray(${e})`;
      break;
    case "object":
      a = (0, $e._)`${e} && typeof ${e} == "object" && !Array.isArray(${e})`;
      break;
    case "integer":
      a = o((0, $e._)`!(${e} % 1) && !isNaN(${e})`);
      break;
    case "number":
      a = o();
      break;
    default:
      return (0, $e._)`typeof ${e} ${s} ${t}`;
  }
  return n === ls.Correct ? a : (0, $e.not)(a);
  function o(i = $e.nil) {
    return (0, $e.and)((0, $e._)`typeof ${e} == "number"`, i, r ? (0, $e._)`isFinite(${e})` : $e.nil);
  }
}
Ze.checkDataType = iu;
function id(t, e, r, n) {
  if (t.length === 1)
    return iu(t[0], e, r, n);
  let s;
  const a = (0, b_.toHash)(t);
  if (a.array && a.object) {
    const o = (0, $e._)`typeof ${e} != "object"`;
    s = a.null ? o : (0, $e._)`!${e} || ${o}`, delete a.null, delete a.array, delete a.object;
  } else
    s = $e.nil;
  a.number && delete a.integer;
  for (const o in a)
    s = (0, $e.and)(s, iu(o, e, r, n));
  return s;
}
Ze.checkDataTypes = id;
const WO = {
  message: ({ schema: t }) => `must be ${t}`,
  params: ({ schema: t, schemaValue: e }) => typeof t == "string" ? (0, $e._)`{type: ${t}}` : (0, $e._)`{type: ${e}}`
};
function cd(t) {
  const e = HO(t);
  (0, UO.reportError)(e, WO);
}
Ze.reportTypeError = cd;
function HO(t) {
  const { gen: e, data: r, schema: n } = t, s = (0, b_.schemaRefOrVal)(t, n, "type");
  return {
    gen: e,
    keyword: "type",
    data: r,
    schema: n.type,
    schemaCode: s,
    schemaValue: s,
    parentSchema: n,
    params: {},
    it: t
  };
}
var nc = {};
Object.defineProperty(nc, "__esModule", { value: !0 });
nc.assignDefaults = void 0;
const zn = _e, ZO = B;
function JO(t, e) {
  const { properties: r, items: n } = t.schema;
  if (e === "object" && r)
    for (const s in r)
      Fp(t, s, r[s].default);
  else e === "array" && Array.isArray(n) && n.forEach((s, a) => Fp(t, a, s.default));
}
nc.assignDefaults = JO;
function Fp(t, e, r) {
  const { gen: n, compositeRule: s, data: a, opts: o } = t;
  if (r === void 0)
    return;
  const i = (0, zn._)`${a}${(0, zn.getProperty)(e)}`;
  if (s) {
    (0, ZO.checkStrictMode)(t, `default is ignored for: ${i}`);
    return;
  }
  let c = (0, zn._)`${i} === undefined`;
  o.useDefaults === "empty" && (c = (0, zn._)`${c} || ${i} === null || ${i} === ""`), n.if(c, (0, zn._)`${i} = ${(0, zn.stringify)(r)}`);
}
var yr = {}, Se = {};
Object.defineProperty(Se, "__esModule", { value: !0 });
Se.validateUnion = Se.validateArray = Se.usePattern = Se.callValidateCode = Se.schemaProperties = Se.allSchemaProperties = Se.noPropertyInData = Se.propertyInData = Se.isOwnProperty = Se.hasPropFunc = Se.reportMissingProp = Se.checkMissingProp = Se.checkReportMissingProp = void 0;
const Ne = _e, ld = B, Fr = Ut, XO = B;
function YO(t, e) {
  const { gen: r, data: n, it: s } = t;
  r.if(dd(r, n, e, s.opts.ownProperties), () => {
    t.setParams({ missingProperty: (0, Ne._)`${e}` }, !0), t.error();
  });
}
Se.checkReportMissingProp = YO;
function QO({ gen: t, data: e, it: { opts: r } }, n, s) {
  return (0, Ne.or)(...n.map((a) => (0, Ne.and)(dd(t, e, a, r.ownProperties), (0, Ne._)`${s} = ${a}`)));
}
Se.checkMissingProp = QO;
function ek(t, e) {
  t.setParams({ missingProperty: e }, !0), t.error();
}
Se.reportMissingProp = ek;
function R_(t) {
  return t.scopeValue("func", {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    ref: Object.prototype.hasOwnProperty,
    code: (0, Ne._)`Object.prototype.hasOwnProperty`
  });
}
Se.hasPropFunc = R_;
function ud(t, e, r) {
  return (0, Ne._)`${R_(t)}.call(${e}, ${r})`;
}
Se.isOwnProperty = ud;
function tk(t, e, r, n) {
  const s = (0, Ne._)`${e}${(0, Ne.getProperty)(r)} !== undefined`;
  return n ? (0, Ne._)`${s} && ${ud(t, e, r)}` : s;
}
Se.propertyInData = tk;
function dd(t, e, r, n) {
  const s = (0, Ne._)`${e}${(0, Ne.getProperty)(r)} === undefined`;
  return n ? (0, Ne.or)(s, (0, Ne.not)(ud(t, e, r))) : s;
}
Se.noPropertyInData = dd;
function P_(t) {
  return t ? Object.keys(t).filter((e) => e !== "__proto__") : [];
}
Se.allSchemaProperties = P_;
function rk(t, e) {
  return P_(e).filter((r) => !(0, ld.alwaysValidSchema)(t, e[r]));
}
Se.schemaProperties = rk;
function nk({ schemaCode: t, data: e, it: { gen: r, topSchemaRef: n, schemaPath: s, errorPath: a }, it: o }, i, c, l) {
  const u = l ? (0, Ne._)`${t}, ${e}, ${n}${s}` : e, d = [
    [Fr.default.instancePath, (0, Ne.strConcat)(Fr.default.instancePath, a)],
    [Fr.default.parentData, o.parentData],
    [Fr.default.parentDataProperty, o.parentDataProperty],
    [Fr.default.rootData, Fr.default.rootData]
  ];
  o.opts.dynamicRef && d.push([Fr.default.dynamicAnchors, Fr.default.dynamicAnchors]);
  const p = (0, Ne._)`${u}, ${r.object(...d)}`;
  return c !== Ne.nil ? (0, Ne._)`${i}.call(${c}, ${p})` : (0, Ne._)`${i}(${p})`;
}
Se.callValidateCode = nk;
const sk = (0, Ne._)`new RegExp`;
function ak({ gen: t, it: { opts: e } }, r) {
  const n = e.unicodeRegExp ? "u" : "", { regExp: s } = e.code, a = s(r, n);
  return t.scopeValue("pattern", {
    key: a.toString(),
    ref: a,
    code: (0, Ne._)`${s.code === "new RegExp" ? sk : (0, XO.useFunc)(t, s)}(${r}, ${n})`
  });
}
Se.usePattern = ak;
function ok(t) {
  const { gen: e, data: r, keyword: n, it: s } = t, a = e.name("valid");
  if (s.allErrors) {
    const i = e.let("valid", !0);
    return o(() => e.assign(i, !1)), i;
  }
  return e.var(a, !0), o(() => e.break()), a;
  function o(i) {
    const c = e.const("len", (0, Ne._)`${r}.length`);
    e.forRange("i", 0, c, (l) => {
      t.subschema({
        keyword: n,
        dataProp: l,
        dataPropType: ld.Type.Num
      }, a), e.if((0, Ne.not)(a), i);
    });
  }
}
Se.validateArray = ok;
function ik(t) {
  const { gen: e, schema: r, keyword: n, it: s } = t;
  if (!Array.isArray(r))
    throw new Error("ajv implementation error");
  if (r.some((c) => (0, ld.alwaysValidSchema)(s, c)) && !s.opts.unevaluated)
    return;
  const o = e.let("valid", !1), i = e.name("_valid");
  e.block(() => r.forEach((c, l) => {
    const u = t.subschema({
      keyword: n,
      schemaProp: l,
      compositeRule: !0
    }, i);
    e.assign(o, (0, Ne._)`${o} || ${i}`), t.mergeValidEvaluated(u, i) || e.if((0, Ne.not)(o));
  })), t.result(o, () => t.reset(), () => t.error(!0));
}
Se.validateUnion = ik;
Object.defineProperty(yr, "__esModule", { value: !0 });
yr.validateKeywordUsage = yr.validSchemaType = yr.funcKeywordCode = yr.macroKeywordCode = void 0;
const bt = _e, wn = Ut, ck = Se, lk = Ua;
function uk(t, e) {
  const { gen: r, keyword: n, schema: s, parentSchema: a, it: o } = t, i = e.macro.call(o.self, s, a, o), c = O_(r, n, i);
  o.opts.validateSchema !== !1 && o.self.validateSchema(i, !0);
  const l = r.name("valid");
  t.subschema({
    schema: i,
    schemaPath: bt.nil,
    errSchemaPath: `${o.errSchemaPath}/${n}`,
    topSchemaRef: c,
    compositeRule: !0
  }, l), t.pass(l, () => t.error(!0));
}
yr.macroKeywordCode = uk;
function dk(t, e) {
  var r;
  const { gen: n, keyword: s, schema: a, parentSchema: o, $data: i, it: c } = t;
  hk(c, e);
  const l = !i && e.compile ? e.compile.call(c.self, a, o, c) : e.validate, u = O_(n, s, l), d = n.let("valid");
  t.block$data(d, p), t.ok((r = e.valid) !== null && r !== void 0 ? r : d);
  function p() {
    if (e.errors === !1)
      y(), e.modifying && zp(t), $(() => t.error());
    else {
      const g = e.async ? h() : _();
      e.modifying && zp(t), $(() => fk(t, g));
    }
  }
  function h() {
    const g = n.let("ruleErrs", null);
    return n.try(() => y((0, bt._)`await `), (w) => n.assign(d, !1).if((0, bt._)`${w} instanceof ${c.ValidationError}`, () => n.assign(g, (0, bt._)`${w}.errors`), () => n.throw(w))), g;
  }
  function _() {
    const g = (0, bt._)`${u}.errors`;
    return n.assign(g, null), y(bt.nil), g;
  }
  function y(g = e.async ? (0, bt._)`await ` : bt.nil) {
    const w = c.opts.passContext ? wn.default.this : wn.default.self, E = !("compile" in e && !i || e.schema === !1);
    n.assign(d, (0, bt._)`${g}${(0, ck.callValidateCode)(t, u, w, E)}`, e.modifying);
  }
  function $(g) {
    var w;
    n.if((0, bt.not)((w = e.valid) !== null && w !== void 0 ? w : d), g);
  }
}
yr.funcKeywordCode = dk;
function zp(t) {
  const { gen: e, data: r, it: n } = t;
  e.if(n.parentData, () => e.assign(r, (0, bt._)`${n.parentData}[${n.parentDataProperty}]`));
}
function fk(t, e) {
  const { gen: r } = t;
  r.if((0, bt._)`Array.isArray(${e})`, () => {
    r.assign(wn.default.vErrors, (0, bt._)`${wn.default.vErrors} === null ? ${e} : ${wn.default.vErrors}.concat(${e})`).assign(wn.default.errors, (0, bt._)`${wn.default.vErrors}.length`), (0, lk.extendErrors)(t);
  }, () => t.error());
}
function hk({ schemaEnv: t }, e) {
  if (e.async && !t.$async)
    throw new Error("async keyword in sync schema");
}
function O_(t, e, r) {
  if (r === void 0)
    throw new Error(`keyword "${e}" failed to compile`);
  return t.scopeValue("keyword", typeof r == "function" ? { ref: r } : { ref: r, code: (0, bt.stringify)(r) });
}
function pk(t, e, r = !1) {
  return !e.length || e.some((n) => n === "array" ? Array.isArray(t) : n === "object" ? t && typeof t == "object" && !Array.isArray(t) : typeof t == n || r && typeof t > "u");
}
yr.validSchemaType = pk;
function mk({ schema: t, opts: e, self: r, errSchemaPath: n }, s, a) {
  if (Array.isArray(s.keyword) ? !s.keyword.includes(a) : s.keyword !== a)
    throw new Error("ajv implementation error");
  const o = s.dependencies;
  if (o != null && o.some((i) => !Object.prototype.hasOwnProperty.call(t, i)))
    throw new Error(`parent schema must have dependencies of ${a}: ${o.join(",")}`);
  if (s.validateSchema && !s.validateSchema(t[a])) {
    const c = `keyword "${a}" value is invalid at path "${n}": ` + r.errorsText(s.validateSchema.errors);
    if (e.validateSchema === "log")
      r.logger.error(c);
    else
      throw new Error(c);
  }
}
yr.validateKeywordUsage = mk;
var rn = {};
Object.defineProperty(rn, "__esModule", { value: !0 });
rn.extendSubschemaMode = rn.extendSubschemaData = rn.getSubschema = void 0;
const gr = _e, k_ = B;
function gk(t, { keyword: e, schemaProp: r, schema: n, schemaPath: s, errSchemaPath: a, topSchemaRef: o }) {
  if (e !== void 0 && n !== void 0)
    throw new Error('both "keyword" and "schema" passed, only one allowed');
  if (e !== void 0) {
    const i = t.schema[e];
    return r === void 0 ? {
      schema: i,
      schemaPath: (0, gr._)`${t.schemaPath}${(0, gr.getProperty)(e)}`,
      errSchemaPath: `${t.errSchemaPath}/${e}`
    } : {
      schema: i[r],
      schemaPath: (0, gr._)`${t.schemaPath}${(0, gr.getProperty)(e)}${(0, gr.getProperty)(r)}`,
      errSchemaPath: `${t.errSchemaPath}/${e}/${(0, k_.escapeFragment)(r)}`
    };
  }
  if (n !== void 0) {
    if (s === void 0 || a === void 0 || o === void 0)
      throw new Error('"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"');
    return {
      schema: n,
      schemaPath: s,
      topSchemaRef: o,
      errSchemaPath: a
    };
  }
  throw new Error('either "keyword" or "schema" must be passed');
}
rn.getSubschema = gk;
function yk(t, e, { dataProp: r, dataPropType: n, data: s, dataTypes: a, propertyName: o }) {
  if (s !== void 0 && r !== void 0)
    throw new Error('both "data" and "dataProp" passed, only one allowed');
  const { gen: i } = e;
  if (r !== void 0) {
    const { errorPath: l, dataPathArr: u, opts: d } = e, p = i.let("data", (0, gr._)`${e.data}${(0, gr.getProperty)(r)}`, !0);
    c(p), t.errorPath = (0, gr.str)`${l}${(0, k_.getErrorPath)(r, n, d.jsPropertySyntax)}`, t.parentDataProperty = (0, gr._)`${r}`, t.dataPathArr = [...u, t.parentDataProperty];
  }
  if (s !== void 0) {
    const l = s instanceof gr.Name ? s : i.let("data", s, !0);
    c(l), o !== void 0 && (t.propertyName = o);
  }
  a && (t.dataTypes = a);
  function c(l) {
    t.data = l, t.dataLevel = e.dataLevel + 1, t.dataTypes = [], e.definedProperties = /* @__PURE__ */ new Set(), t.parentData = e.data, t.dataNames = [...e.dataNames, l];
  }
}
rn.extendSubschemaData = yk;
function _k(t, { jtdDiscriminator: e, jtdMetadata: r, compositeRule: n, createErrors: s, allErrors: a }) {
  n !== void 0 && (t.compositeRule = n), s !== void 0 && (t.createErrors = s), a !== void 0 && (t.allErrors = a), t.jtdDiscriminator = e, t.jtdMetadata = r;
}
rn.extendSubschemaMode = _k;
var ot = {}, sc = function t(e, r) {
  if (e === r) return !0;
  if (e && r && typeof e == "object" && typeof r == "object") {
    if (e.constructor !== r.constructor) return !1;
    var n, s, a;
    if (Array.isArray(e)) {
      if (n = e.length, n != r.length) return !1;
      for (s = n; s-- !== 0; )
        if (!t(e[s], r[s])) return !1;
      return !0;
    }
    if (e.constructor === RegExp) return e.source === r.source && e.flags === r.flags;
    if (e.valueOf !== Object.prototype.valueOf) return e.valueOf() === r.valueOf();
    if (e.toString !== Object.prototype.toString) return e.toString() === r.toString();
    if (a = Object.keys(e), n = a.length, n !== Object.keys(r).length) return !1;
    for (s = n; s-- !== 0; )
      if (!Object.prototype.hasOwnProperty.call(r, a[s])) return !1;
    for (s = n; s-- !== 0; ) {
      var o = a[s];
      if (!t(e[o], r[o])) return !1;
    }
    return !0;
  }
  return e !== e && r !== r;
}, I_ = { exports: {} }, en = I_.exports = function(t, e, r) {
  typeof e == "function" && (r = e, e = {}), r = e.cb || r;
  var n = typeof r == "function" ? r : r.pre || function() {
  }, s = r.post || function() {
  };
  Qo(e, n, s, t, "", t);
};
en.keywords = {
  additionalItems: !0,
  items: !0,
  contains: !0,
  additionalProperties: !0,
  propertyNames: !0,
  not: !0,
  if: !0,
  then: !0,
  else: !0
};
en.arrayKeywords = {
  items: !0,
  allOf: !0,
  anyOf: !0,
  oneOf: !0
};
en.propsKeywords = {
  $defs: !0,
  definitions: !0,
  properties: !0,
  patternProperties: !0,
  dependencies: !0
};
en.skipKeywords = {
  default: !0,
  enum: !0,
  const: !0,
  required: !0,
  maximum: !0,
  minimum: !0,
  exclusiveMaximum: !0,
  exclusiveMinimum: !0,
  multipleOf: !0,
  maxLength: !0,
  minLength: !0,
  pattern: !0,
  format: !0,
  maxItems: !0,
  minItems: !0,
  uniqueItems: !0,
  maxProperties: !0,
  minProperties: !0
};
function Qo(t, e, r, n, s, a, o, i, c, l) {
  if (n && typeof n == "object" && !Array.isArray(n)) {
    e(n, s, a, o, i, c, l);
    for (var u in n) {
      var d = n[u];
      if (Array.isArray(d)) {
        if (u in en.arrayKeywords)
          for (var p = 0; p < d.length; p++)
            Qo(t, e, r, d[p], s + "/" + u + "/" + p, a, s, u, n, p);
      } else if (u in en.propsKeywords) {
        if (d && typeof d == "object")
          for (var h in d)
            Qo(t, e, r, d[h], s + "/" + u + "/" + $k(h), a, s, u, n, h);
      } else (u in en.keywords || t.allKeys && !(u in en.skipKeywords)) && Qo(t, e, r, d, s + "/" + u, a, s, u, n);
    }
    r(n, s, a, o, i, c, l);
  }
}
function $k(t) {
  return t.replace(/~/g, "~0").replace(/\//g, "~1");
}
var wk = I_.exports;
Object.defineProperty(ot, "__esModule", { value: !0 });
ot.getSchemaRefs = ot.resolveUrl = ot.normalizeId = ot._getFullPath = ot.getFullPath = ot.inlineRef = void 0;
const vk = B, bk = sc, Ek = wk, Sk = /* @__PURE__ */ new Set([
  "type",
  "format",
  "pattern",
  "maxLength",
  "minLength",
  "maxProperties",
  "minProperties",
  "maxItems",
  "minItems",
  "maximum",
  "minimum",
  "uniqueItems",
  "multipleOf",
  "required",
  "enum",
  "const"
]);
function Rk(t, e = !0) {
  return typeof t == "boolean" ? !0 : e === !0 ? !cu(t) : e ? A_(t) <= e : !1;
}
ot.inlineRef = Rk;
const Pk = /* @__PURE__ */ new Set([
  "$ref",
  "$recursiveRef",
  "$recursiveAnchor",
  "$dynamicRef",
  "$dynamicAnchor"
]);
function cu(t) {
  for (const e in t) {
    if (Pk.has(e))
      return !0;
    const r = t[e];
    if (Array.isArray(r) && r.some(cu) || typeof r == "object" && cu(r))
      return !0;
  }
  return !1;
}
function A_(t) {
  let e = 0;
  for (const r in t) {
    if (r === "$ref")
      return 1 / 0;
    if (e++, !Sk.has(r) && (typeof t[r] == "object" && (0, vk.eachItem)(t[r], (n) => e += A_(n)), e === 1 / 0))
      return 1 / 0;
  }
  return e;
}
function T_(t, e = "", r) {
  r !== !1 && (e = us(e));
  const n = t.parse(e);
  return N_(t, n);
}
ot.getFullPath = T_;
function N_(t, e) {
  return t.serialize(e).split("#")[0] + "#";
}
ot._getFullPath = N_;
const Ok = /#\/?$/;
function us(t) {
  return t ? t.replace(Ok, "") : "";
}
ot.normalizeId = us;
function kk(t, e, r) {
  return r = us(r), t.resolve(e, r);
}
ot.resolveUrl = kk;
const Ik = /^[a-z_][-a-z0-9._]*$/i;
function Ak(t, e) {
  if (typeof t == "boolean")
    return {};
  const { schemaId: r, uriResolver: n } = this.opts, s = us(t[r] || e), a = { "": s }, o = T_(n, s, !1), i = {}, c = /* @__PURE__ */ new Set();
  return Ek(t, { allKeys: !0 }, (d, p, h, _) => {
    if (_ === void 0)
      return;
    const y = o + p;
    let $ = a[_];
    typeof d[r] == "string" && ($ = g.call(this, d[r])), w.call(this, d.$anchor), w.call(this, d.$dynamicAnchor), a[p] = $;
    function g(E) {
      const P = this.opts.uriResolver.resolve;
      if (E = us($ ? P($, E) : E), c.has(E))
        throw u(E);
      c.add(E);
      let I = this.refs[E];
      return typeof I == "string" && (I = this.refs[I]), typeof I == "object" ? l(d, I.schema, E) : E !== us(y) && (E[0] === "#" ? (l(d, i[E], E), i[E] = d) : this.refs[E] = y), E;
    }
    function w(E) {
      if (typeof E == "string") {
        if (!Ik.test(E))
          throw new Error(`invalid anchor "${E}"`);
        g.call(this, `#${E}`);
      }
    }
  }), i;
  function l(d, p, h) {
    if (p !== void 0 && !bk(d, p))
      throw u(h);
  }
  function u(d) {
    return new Error(`reference "${d}" resolves to more than one schema`);
  }
}
ot.getSchemaRefs = Ak;
Object.defineProperty(or, "__esModule", { value: !0 });
or.getData = or.KeywordCxt = or.validateFunctionCode = void 0;
const C_ = _s, Up = Ze, fd = Tr, Oi = Ze, Tk = nc, ya = yr, yl = rn, se = _e, he = Ut, Nk = ot, Nr = B, Ms = Ua;
function Ck(t) {
  if (D_(t) && (x_(t), M_(t))) {
    Dk(t);
    return;
  }
  j_(t, () => (0, C_.topBoolOrEmptySchema)(t));
}
or.validateFunctionCode = Ck;
function j_({ gen: t, validateName: e, schema: r, schemaEnv: n, opts: s }, a) {
  s.code.es5 ? t.func(e, (0, se._)`${he.default.data}, ${he.default.valCxt}`, n.$async, () => {
    t.code((0, se._)`"use strict"; ${Vp(r, s)}`), Mk(t, s), t.code(a);
  }) : t.func(e, (0, se._)`${he.default.data}, ${jk(s)}`, n.$async, () => t.code(Vp(r, s)).code(a));
}
function jk(t) {
  return (0, se._)`{${he.default.instancePath}="", ${he.default.parentData}, ${he.default.parentDataProperty}, ${he.default.rootData}=${he.default.data}${t.dynamicRef ? (0, se._)`, ${he.default.dynamicAnchors}={}` : se.nil}}={}`;
}
function Mk(t, e) {
  t.if(he.default.valCxt, () => {
    t.var(he.default.instancePath, (0, se._)`${he.default.valCxt}.${he.default.instancePath}`), t.var(he.default.parentData, (0, se._)`${he.default.valCxt}.${he.default.parentData}`), t.var(he.default.parentDataProperty, (0, se._)`${he.default.valCxt}.${he.default.parentDataProperty}`), t.var(he.default.rootData, (0, se._)`${he.default.valCxt}.${he.default.rootData}`), e.dynamicRef && t.var(he.default.dynamicAnchors, (0, se._)`${he.default.valCxt}.${he.default.dynamicAnchors}`);
  }, () => {
    t.var(he.default.instancePath, (0, se._)`""`), t.var(he.default.parentData, (0, se._)`undefined`), t.var(he.default.parentDataProperty, (0, se._)`undefined`), t.var(he.default.rootData, he.default.data), e.dynamicRef && t.var(he.default.dynamicAnchors, (0, se._)`{}`);
  });
}
function Dk(t) {
  const { schema: e, opts: r, gen: n } = t;
  j_(t, () => {
    r.$comment && e.$comment && F_(t), Uk(t), n.let(he.default.vErrors, null), n.let(he.default.errors, 0), r.unevaluated && xk(t), L_(t), Bk(t);
  });
}
function xk(t) {
  const { gen: e, validateName: r } = t;
  t.evaluated = e.const("evaluated", (0, se._)`${r}.evaluated`), e.if((0, se._)`${t.evaluated}.dynamicProps`, () => e.assign((0, se._)`${t.evaluated}.props`, (0, se._)`undefined`)), e.if((0, se._)`${t.evaluated}.dynamicItems`, () => e.assign((0, se._)`${t.evaluated}.items`, (0, se._)`undefined`));
}
function Vp(t, e) {
  const r = typeof t == "object" && t[e.schemaId];
  return r && (e.code.source || e.code.process) ? (0, se._)`/*# sourceURL=${r} */` : se.nil;
}
function Lk(t, e) {
  if (D_(t) && (x_(t), M_(t))) {
    Fk(t, e);
    return;
  }
  (0, C_.boolOrEmptySchema)(t, e);
}
function M_({ schema: t, self: e }) {
  if (typeof t == "boolean")
    return !t;
  for (const r in t)
    if (e.RULES.all[r])
      return !0;
  return !1;
}
function D_(t) {
  return typeof t.schema != "boolean";
}
function Fk(t, e) {
  const { schema: r, gen: n, opts: s } = t;
  s.$comment && r.$comment && F_(t), Vk(t), qk(t);
  const a = n.const("_errs", he.default.errors);
  L_(t, a), n.var(e, (0, se._)`${a} === ${he.default.errors}`);
}
function x_(t) {
  (0, Nr.checkUnknownRules)(t), zk(t);
}
function L_(t, e) {
  if (t.opts.jtd)
    return qp(t, [], !1, e);
  const r = (0, Up.getSchemaTypes)(t.schema), n = (0, Up.coerceAndCheckDataType)(t, r);
  qp(t, r, !n, e);
}
function zk(t) {
  const { schema: e, errSchemaPath: r, opts: n, self: s } = t;
  e.$ref && n.ignoreKeywordsWithRef && (0, Nr.schemaHasRulesButRef)(e, s.RULES) && s.logger.warn(`$ref: keywords ignored in schema at path "${r}"`);
}
function Uk(t) {
  const { schema: e, opts: r } = t;
  e.default !== void 0 && r.useDefaults && r.strictSchema && (0, Nr.checkStrictMode)(t, "default is ignored in the schema root");
}
function Vk(t) {
  const e = t.schema[t.opts.schemaId];
  e && (t.baseId = (0, Nk.resolveUrl)(t.opts.uriResolver, t.baseId, e));
}
function qk(t) {
  if (t.schema.$async && !t.schemaEnv.$async)
    throw new Error("async schema in sync schema");
}
function F_({ gen: t, schemaEnv: e, schema: r, errSchemaPath: n, opts: s }) {
  const a = r.$comment;
  if (s.$comment === !0)
    t.code((0, se._)`${he.default.self}.logger.log(${a})`);
  else if (typeof s.$comment == "function") {
    const o = (0, se.str)`${n}/$comment`, i = t.scopeValue("root", { ref: e.root });
    t.code((0, se._)`${he.default.self}.opts.$comment(${a}, ${o}, ${i}.schema)`);
  }
}
function Bk(t) {
  const { gen: e, schemaEnv: r, validateName: n, ValidationError: s, opts: a } = t;
  r.$async ? e.if((0, se._)`${he.default.errors} === 0`, () => e.return(he.default.data), () => e.throw((0, se._)`new ${s}(${he.default.vErrors})`)) : (e.assign((0, se._)`${n}.errors`, he.default.vErrors), a.unevaluated && Kk(t), e.return((0, se._)`${he.default.errors} === 0`));
}
function Kk({ gen: t, evaluated: e, props: r, items: n }) {
  r instanceof se.Name && t.assign((0, se._)`${e}.props`, r), n instanceof se.Name && t.assign((0, se._)`${e}.items`, n);
}
function qp(t, e, r, n) {
  const { gen: s, schema: a, data: o, allErrors: i, opts: c, self: l } = t, { RULES: u } = l;
  if (a.$ref && (c.ignoreKeywordsWithRef || !(0, Nr.schemaHasRulesButRef)(a, u))) {
    s.block(() => V_(t, "$ref", u.all.$ref.definition));
    return;
  }
  c.jtd || Gk(t, e), s.block(() => {
    for (const p of u.rules)
      d(p);
    d(u.post);
  });
  function d(p) {
    (0, fd.shouldUseGroup)(a, p) && (p.type ? (s.if((0, Oi.checkDataType)(p.type, o, c.strictNumbers)), Bp(t, p), e.length === 1 && e[0] === p.type && r && (s.else(), (0, Oi.reportTypeError)(t)), s.endIf()) : Bp(t, p), i || s.if((0, se._)`${he.default.errors} === ${n || 0}`));
  }
}
function Bp(t, e) {
  const { gen: r, schema: n, opts: { useDefaults: s } } = t;
  s && (0, Tk.assignDefaults)(t, e.type), r.block(() => {
    for (const a of e.rules)
      (0, fd.shouldUseRule)(n, a) && V_(t, a.keyword, a.definition, e.type);
  });
}
function Gk(t, e) {
  t.schemaEnv.meta || !t.opts.strictTypes || (Wk(t, e), t.opts.allowUnionTypes || Hk(t, e), Zk(t, t.dataTypes));
}
function Wk(t, e) {
  if (e.length) {
    if (!t.dataTypes.length) {
      t.dataTypes = e;
      return;
    }
    e.forEach((r) => {
      z_(t.dataTypes, r) || hd(t, `type "${r}" not allowed by context "${t.dataTypes.join(",")}"`);
    }), Xk(t, e);
  }
}
function Hk(t, e) {
  e.length > 1 && !(e.length === 2 && e.includes("null")) && hd(t, "use allowUnionTypes to allow union type keyword");
}
function Zk(t, e) {
  const r = t.self.RULES.all;
  for (const n in r) {
    const s = r[n];
    if (typeof s == "object" && (0, fd.shouldUseRule)(t.schema, s)) {
      const { type: a } = s.definition;
      a.length && !a.some((o) => Jk(e, o)) && hd(t, `missing type "${a.join(",")}" for keyword "${n}"`);
    }
  }
}
function Jk(t, e) {
  return t.includes(e) || e === "number" && t.includes("integer");
}
function z_(t, e) {
  return t.includes(e) || e === "integer" && t.includes("number");
}
function Xk(t, e) {
  const r = [];
  for (const n of t.dataTypes)
    z_(e, n) ? r.push(n) : e.includes("integer") && n === "number" && r.push("integer");
  t.dataTypes = r;
}
function hd(t, e) {
  const r = t.schemaEnv.baseId + t.errSchemaPath;
  e += ` at "${r}" (strictTypes)`, (0, Nr.checkStrictMode)(t, e, t.opts.strictTypes);
}
class U_ {
  constructor(e, r, n) {
    if ((0, ya.validateKeywordUsage)(e, r, n), this.gen = e.gen, this.allErrors = e.allErrors, this.keyword = n, this.data = e.data, this.schema = e.schema[n], this.$data = r.$data && e.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, Nr.schemaRefOrVal)(e, this.schema, n, this.$data), this.schemaType = r.schemaType, this.parentSchema = e.schema, this.params = {}, this.it = e, this.def = r, this.$data)
      this.schemaCode = e.gen.const("vSchema", q_(this.$data, e));
    else if (this.schemaCode = this.schemaValue, !(0, ya.validSchemaType)(this.schema, r.schemaType, r.allowUndefined))
      throw new Error(`${n} value must be ${JSON.stringify(r.schemaType)}`);
    ("code" in r ? r.trackErrors : r.errors !== !1) && (this.errsCount = e.gen.const("_errs", he.default.errors));
  }
  result(e, r, n) {
    this.failResult((0, se.not)(e), r, n);
  }
  failResult(e, r, n) {
    this.gen.if(e), n ? n() : this.error(), r ? (this.gen.else(), r(), this.allErrors && this.gen.endIf()) : this.allErrors ? this.gen.endIf() : this.gen.else();
  }
  pass(e, r) {
    this.failResult((0, se.not)(e), void 0, r);
  }
  fail(e) {
    if (e === void 0) {
      this.error(), this.allErrors || this.gen.if(!1);
      return;
    }
    this.gen.if(e), this.error(), this.allErrors ? this.gen.endIf() : this.gen.else();
  }
  fail$data(e) {
    if (!this.$data)
      return this.fail(e);
    const { schemaCode: r } = this;
    this.fail((0, se._)`${r} !== undefined && (${(0, se.or)(this.invalid$data(), e)})`);
  }
  error(e, r, n) {
    if (r) {
      this.setParams(r), this._error(e, n), this.setParams({});
      return;
    }
    this._error(e, n);
  }
  _error(e, r) {
    (e ? Ms.reportExtraError : Ms.reportError)(this, this.def.error, r);
  }
  $dataError() {
    (0, Ms.reportError)(this, this.def.$dataError || Ms.keyword$DataError);
  }
  reset() {
    if (this.errsCount === void 0)
      throw new Error('add "trackErrors" to keyword definition');
    (0, Ms.resetErrorsCount)(this.gen, this.errsCount);
  }
  ok(e) {
    this.allErrors || this.gen.if(e);
  }
  setParams(e, r) {
    r ? Object.assign(this.params, e) : this.params = e;
  }
  block$data(e, r, n = se.nil) {
    this.gen.block(() => {
      this.check$data(e, n), r();
    });
  }
  check$data(e = se.nil, r = se.nil) {
    if (!this.$data)
      return;
    const { gen: n, schemaCode: s, schemaType: a, def: o } = this;
    n.if((0, se.or)((0, se._)`${s} === undefined`, r)), e !== se.nil && n.assign(e, !0), (a.length || o.validateSchema) && (n.elseIf(this.invalid$data()), this.$dataError(), e !== se.nil && n.assign(e, !1)), n.else();
  }
  invalid$data() {
    const { gen: e, schemaCode: r, schemaType: n, def: s, it: a } = this;
    return (0, se.or)(o(), i());
    function o() {
      if (n.length) {
        if (!(r instanceof se.Name))
          throw new Error("ajv implementation error");
        const c = Array.isArray(n) ? n : [n];
        return (0, se._)`${(0, Oi.checkDataTypes)(c, r, a.opts.strictNumbers, Oi.DataType.Wrong)}`;
      }
      return se.nil;
    }
    function i() {
      if (s.validateSchema) {
        const c = e.scopeValue("validate$data", { ref: s.validateSchema });
        return (0, se._)`!${c}(${r})`;
      }
      return se.nil;
    }
  }
  subschema(e, r) {
    const n = (0, yl.getSubschema)(this.it, e);
    (0, yl.extendSubschemaData)(n, this.it, e), (0, yl.extendSubschemaMode)(n, e);
    const s = { ...this.it, ...n, items: void 0, props: void 0 };
    return Lk(s, r), s;
  }
  mergeEvaluated(e, r) {
    const { it: n, gen: s } = this;
    n.opts.unevaluated && (n.props !== !0 && e.props !== void 0 && (n.props = Nr.mergeEvaluated.props(s, e.props, n.props, r)), n.items !== !0 && e.items !== void 0 && (n.items = Nr.mergeEvaluated.items(s, e.items, n.items, r)));
  }
  mergeValidEvaluated(e, r) {
    const { it: n, gen: s } = this;
    if (n.opts.unevaluated && (n.props !== !0 || n.items !== !0))
      return s.if(r, () => this.mergeEvaluated(e, se.Name)), !0;
  }
}
or.KeywordCxt = U_;
function V_(t, e, r, n) {
  const s = new U_(t, r, e);
  "code" in r ? r.code(s, n) : s.$data && r.validate ? (0, ya.funcKeywordCode)(s, r) : "macro" in r ? (0, ya.macroKeywordCode)(s, r) : (r.compile || r.validate) && (0, ya.funcKeywordCode)(s, r);
}
const Yk = /^\/(?:[^~]|~0|~1)*$/, Qk = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
function q_(t, { dataLevel: e, dataNames: r, dataPathArr: n }) {
  let s, a;
  if (t === "")
    return he.default.rootData;
  if (t[0] === "/") {
    if (!Yk.test(t))
      throw new Error(`Invalid JSON-pointer: ${t}`);
    s = t, a = he.default.rootData;
  } else {
    const l = Qk.exec(t);
    if (!l)
      throw new Error(`Invalid JSON-pointer: ${t}`);
    const u = +l[1];
    if (s = l[2], s === "#") {
      if (u >= e)
        throw new Error(c("property/index", u));
      return n[e - u];
    }
    if (u > e)
      throw new Error(c("data", u));
    if (a = r[e - u], !s)
      return a;
  }
  let o = a;
  const i = s.split("/");
  for (const l of i)
    l && (a = (0, se._)`${a}${(0, se.getProperty)((0, Nr.unescapeJsonPointer)(l))}`, o = (0, se._)`${o} && ${a}`);
  return o;
  function c(l, u) {
    return `Cannot access ${l} ${u} levels up, current level is ${e}`;
  }
}
or.getData = q_;
var Va = {};
Object.defineProperty(Va, "__esModule", { value: !0 });
let eI = class extends Error {
  constructor(e) {
    super("validation failed"), this.errors = e, this.ajv = this.validation = !0;
  }
};
Va.default = eI;
var bs = {};
Object.defineProperty(bs, "__esModule", { value: !0 });
const _l = ot;
class tI extends Error {
  constructor(e, r, n, s) {
    super(s || `can't resolve reference ${n} from id ${r}`), this.missingRef = (0, _l.resolveUrl)(e, r, n), this.missingSchema = (0, _l.normalizeId)((0, _l.getFullPath)(e, this.missingRef));
  }
}
bs.default = tI;
var Et = {};
Object.defineProperty(Et, "__esModule", { value: !0 });
Et.resolveSchema = Et.getCompilingSchema = Et.resolveRef = Et.compileSchema = Et.SchemaEnv = void 0;
const Jt = _e, rI = Va, fn = Ut, nr = ot, Kp = B, nI = or;
let ac = class {
  constructor(e) {
    var r;
    this.refs = {}, this.dynamicAnchors = {};
    let n;
    typeof e.schema == "object" && (n = e.schema), this.schema = e.schema, this.schemaId = e.schemaId, this.root = e.root || this, this.baseId = (r = e.baseId) !== null && r !== void 0 ? r : (0, nr.normalizeId)(n == null ? void 0 : n[e.schemaId || "$id"]), this.schemaPath = e.schemaPath, this.localRefs = e.localRefs, this.meta = e.meta, this.$async = n == null ? void 0 : n.$async, this.refs = {};
  }
};
Et.SchemaEnv = ac;
function pd(t) {
  const e = B_.call(this, t);
  if (e)
    return e;
  const r = (0, nr.getFullPath)(this.opts.uriResolver, t.root.baseId), { es5: n, lines: s } = this.opts.code, { ownProperties: a } = this.opts, o = new Jt.CodeGen(this.scope, { es5: n, lines: s, ownProperties: a });
  let i;
  t.$async && (i = o.scopeValue("Error", {
    ref: rI.default,
    code: (0, Jt._)`require("ajv/dist/runtime/validation_error").default`
  }));
  const c = o.scopeName("validate");
  t.validateName = c;
  const l = {
    gen: o,
    allErrors: this.opts.allErrors,
    data: fn.default.data,
    parentData: fn.default.parentData,
    parentDataProperty: fn.default.parentDataProperty,
    dataNames: [fn.default.data],
    dataPathArr: [Jt.nil],
    // TODO can its length be used as dataLevel if nil is removed?
    dataLevel: 0,
    dataTypes: [],
    definedProperties: /* @__PURE__ */ new Set(),
    topSchemaRef: o.scopeValue("schema", this.opts.code.source === !0 ? { ref: t.schema, code: (0, Jt.stringify)(t.schema) } : { ref: t.schema }),
    validateName: c,
    ValidationError: i,
    schema: t.schema,
    schemaEnv: t,
    rootId: r,
    baseId: t.baseId || r,
    schemaPath: Jt.nil,
    errSchemaPath: t.schemaPath || (this.opts.jtd ? "" : "#"),
    errorPath: (0, Jt._)`""`,
    opts: this.opts,
    self: this
  };
  let u;
  try {
    this._compilations.add(t), (0, nI.validateFunctionCode)(l), o.optimize(this.opts.code.optimize);
    const d = o.toString();
    u = `${o.scopeRefs(fn.default.scope)}return ${d}`, this.opts.code.process && (u = this.opts.code.process(u, t));
    const h = new Function(`${fn.default.self}`, `${fn.default.scope}`, u)(this, this.scope.get());
    if (this.scope.value(c, { ref: h }), h.errors = null, h.schema = t.schema, h.schemaEnv = t, t.$async && (h.$async = !0), this.opts.code.source === !0 && (h.source = { validateName: c, validateCode: d, scopeValues: o._values }), this.opts.unevaluated) {
      const { props: _, items: y } = l;
      h.evaluated = {
        props: _ instanceof Jt.Name ? void 0 : _,
        items: y instanceof Jt.Name ? void 0 : y,
        dynamicProps: _ instanceof Jt.Name,
        dynamicItems: y instanceof Jt.Name
      }, h.source && (h.source.evaluated = (0, Jt.stringify)(h.evaluated));
    }
    return t.validate = h, t;
  } catch (d) {
    throw delete t.validate, delete t.validateName, u && this.logger.error("Error compiling schema, function code:", u), d;
  } finally {
    this._compilations.delete(t);
  }
}
Et.compileSchema = pd;
function sI(t, e, r) {
  var n;
  r = (0, nr.resolveUrl)(this.opts.uriResolver, e, r);
  const s = t.refs[r];
  if (s)
    return s;
  let a = iI.call(this, t, r);
  if (a === void 0) {
    const o = (n = t.localRefs) === null || n === void 0 ? void 0 : n[r], { schemaId: i } = this.opts;
    o && (a = new ac({ schema: o, schemaId: i, root: t, baseId: e }));
  }
  if (a !== void 0)
    return t.refs[r] = aI.call(this, a);
}
Et.resolveRef = sI;
function aI(t) {
  return (0, nr.inlineRef)(t.schema, this.opts.inlineRefs) ? t.schema : t.validate ? t : pd.call(this, t);
}
function B_(t) {
  for (const e of this._compilations)
    if (oI(e, t))
      return e;
}
Et.getCompilingSchema = B_;
function oI(t, e) {
  return t.schema === e.schema && t.root === e.root && t.baseId === e.baseId;
}
function iI(t, e) {
  let r;
  for (; typeof (r = this.refs[e]) == "string"; )
    e = r;
  return r || this.schemas[e] || oc.call(this, t, e);
}
function oc(t, e) {
  const r = this.opts.uriResolver.parse(e), n = (0, nr._getFullPath)(this.opts.uriResolver, r);
  let s = (0, nr.getFullPath)(this.opts.uriResolver, t.baseId, void 0);
  if (Object.keys(t.schema).length > 0 && n === s)
    return $l.call(this, r, t);
  const a = (0, nr.normalizeId)(n), o = this.refs[a] || this.schemas[a];
  if (typeof o == "string") {
    const i = oc.call(this, t, o);
    return typeof (i == null ? void 0 : i.schema) != "object" ? void 0 : $l.call(this, r, i);
  }
  if (typeof (o == null ? void 0 : o.schema) == "object") {
    if (o.validate || pd.call(this, o), a === (0, nr.normalizeId)(e)) {
      const { schema: i } = o, { schemaId: c } = this.opts, l = i[c];
      return l && (s = (0, nr.resolveUrl)(this.opts.uriResolver, s, l)), new ac({ schema: i, schemaId: c, root: t, baseId: s });
    }
    return $l.call(this, r, o);
  }
}
Et.resolveSchema = oc;
const cI = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "enum",
  "dependencies",
  "definitions"
]);
function $l(t, { baseId: e, schema: r, root: n }) {
  var s;
  if (((s = t.fragment) === null || s === void 0 ? void 0 : s[0]) !== "/")
    return;
  for (const i of t.fragment.slice(1).split("/")) {
    if (typeof r == "boolean")
      return;
    const c = r[(0, Kp.unescapeFragment)(i)];
    if (c === void 0)
      return;
    r = c;
    const l = typeof r == "object" && r[this.opts.schemaId];
    !cI.has(i) && l && (e = (0, nr.resolveUrl)(this.opts.uriResolver, e, l));
  }
  let a;
  if (typeof r != "boolean" && r.$ref && !(0, Kp.schemaHasRulesButRef)(r, this.RULES)) {
    const i = (0, nr.resolveUrl)(this.opts.uriResolver, e, r.$ref);
    a = oc.call(this, n, i);
  }
  const { schemaId: o } = this.opts;
  if (a = a || new ac({ schema: r, schemaId: o, root: n, baseId: e }), a.schema !== a.root.schema)
    return a;
}
const lI = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#", uI = "Meta-schema for $data reference (JSON AnySchema extension proposal)", dI = "object", fI = [
  "$data"
], hI = {
  $data: {
    type: "string",
    anyOf: [
      {
        format: "relative-json-pointer"
      },
      {
        format: "json-pointer"
      }
    ]
  }
}, pI = !1, mI = {
  $id: lI,
  description: uI,
  type: dI,
  required: fI,
  properties: hI,
  additionalProperties: pI
};
var md = {}, ic = { exports: {} };
const gI = RegExp.prototype.test.bind(/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu), K_ = RegExp.prototype.test.bind(/^(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/u);
function G_(t) {
  let e = "", r = 0, n = 0;
  for (n = 0; n < t.length; n++)
    if (r = t[n].charCodeAt(0), r !== 48) {
      if (!(r >= 48 && r <= 57 || r >= 65 && r <= 70 || r >= 97 && r <= 102))
        return "";
      e += t[n];
      break;
    }
  for (n += 1; n < t.length; n++) {
    if (r = t[n].charCodeAt(0), !(r >= 48 && r <= 57 || r >= 65 && r <= 70 || r >= 97 && r <= 102))
      return "";
    e += t[n];
  }
  return e;
}
const yI = RegExp.prototype.test.bind(/[^!"$&'()*+,\-.;=_`a-z{}~]/u);
function Gp(t) {
  return t.length = 0, !0;
}
function _I(t, e, r) {
  if (t.length) {
    const n = G_(t);
    if (n !== "")
      e.push(n);
    else
      return r.error = !0, !1;
    t.length = 0;
  }
  return !0;
}
function $I(t) {
  let e = 0;
  const r = { error: !1, address: "", zone: "" }, n = [], s = [];
  let a = !1, o = !1, i = _I;
  for (let c = 0; c < t.length; c++) {
    const l = t[c];
    if (!(l === "[" || l === "]"))
      if (l === ":") {
        if (a === !0 && (o = !0), !i(s, n, r))
          break;
        if (++e > 7) {
          r.error = !0;
          break;
        }
        c > 0 && t[c - 1] === ":" && (a = !0), n.push(":");
        continue;
      } else if (l === "%") {
        if (!i(s, n, r))
          break;
        i = Gp;
      } else {
        s.push(l);
        continue;
      }
  }
  return s.length && (i === Gp ? r.zone = s.join("") : o ? n.push(s.join("")) : n.push(G_(s))), r.address = n.join(""), r;
}
function W_(t) {
  if (wI(t, ":") < 2)
    return { host: t, isIPV6: !1 };
  const e = $I(t);
  if (e.error)
    return { host: t, isIPV6: !1 };
  {
    let r = e.address, n = e.address;
    return e.zone && (r += "%" + e.zone, n += "%25" + e.zone), { host: r, isIPV6: !0, escapedHost: n };
  }
}
function wI(t, e) {
  let r = 0;
  for (let n = 0; n < t.length; n++)
    t[n] === e && r++;
  return r;
}
function vI(t) {
  let e = t;
  const r = [];
  let n = -1, s = 0;
  for (; s = e.length; ) {
    if (s === 1) {
      if (e === ".")
        break;
      if (e === "/") {
        r.push("/");
        break;
      } else {
        r.push(e);
        break;
      }
    } else if (s === 2) {
      if (e[0] === ".") {
        if (e[1] === ".")
          break;
        if (e[1] === "/") {
          e = e.slice(2);
          continue;
        }
      } else if (e[0] === "/" && (e[1] === "." || e[1] === "/")) {
        r.push("/");
        break;
      }
    } else if (s === 3 && e === "/..") {
      r.length !== 0 && r.pop(), r.push("/");
      break;
    }
    if (e[0] === ".") {
      if (e[1] === ".") {
        if (e[2] === "/") {
          e = e.slice(3);
          continue;
        }
      } else if (e[1] === "/") {
        e = e.slice(2);
        continue;
      }
    } else if (e[0] === "/" && e[1] === ".") {
      if (e[2] === "/") {
        e = e.slice(2);
        continue;
      } else if (e[2] === "." && e[3] === "/") {
        e = e.slice(3), r.length !== 0 && r.pop();
        continue;
      }
    }
    if ((n = e.indexOf("/", 1)) === -1) {
      r.push(e);
      break;
    } else
      r.push(e.slice(0, n)), e = e.slice(n);
  }
  return r.join("");
}
function bI(t, e) {
  const r = e !== !0 ? escape : unescape;
  return t.scheme !== void 0 && (t.scheme = r(t.scheme)), t.userinfo !== void 0 && (t.userinfo = r(t.userinfo)), t.host !== void 0 && (t.host = r(t.host)), t.path !== void 0 && (t.path = r(t.path)), t.query !== void 0 && (t.query = r(t.query)), t.fragment !== void 0 && (t.fragment = r(t.fragment)), t;
}
function EI(t) {
  const e = [];
  if (t.userinfo !== void 0 && (e.push(t.userinfo), e.push("@")), t.host !== void 0) {
    let r = unescape(t.host);
    if (!K_(r)) {
      const n = W_(r);
      n.isIPV6 === !0 ? r = `[${n.escapedHost}]` : r = t.host;
    }
    e.push(r);
  }
  return (typeof t.port == "number" || typeof t.port == "string") && (e.push(":"), e.push(String(t.port))), e.length ? e.join("") : void 0;
}
var H_ = {
  nonSimpleDomain: yI,
  recomposeAuthority: EI,
  normalizeComponentEncoding: bI,
  removeDotSegments: vI,
  isIPv4: K_,
  isUUID: gI,
  normalizeIPv6: W_
};
const { isUUID: SI } = H_, RI = /([\da-z][\d\-a-z]{0,31}):((?:[\w!$'()*+,\-.:;=@]|%[\da-f]{2})+)/iu;
function Z_(t) {
  return t.secure === !0 ? !0 : t.secure === !1 ? !1 : t.scheme ? t.scheme.length === 3 && (t.scheme[0] === "w" || t.scheme[0] === "W") && (t.scheme[1] === "s" || t.scheme[1] === "S") && (t.scheme[2] === "s" || t.scheme[2] === "S") : !1;
}
function J_(t) {
  return t.host || (t.error = t.error || "HTTP URIs must have a host."), t;
}
function X_(t) {
  const e = String(t.scheme).toLowerCase() === "https";
  return (t.port === (e ? 443 : 80) || t.port === "") && (t.port = void 0), t.path || (t.path = "/"), t;
}
function PI(t) {
  return t.secure = Z_(t), t.resourceName = (t.path || "/") + (t.query ? "?" + t.query : ""), t.path = void 0, t.query = void 0, t;
}
function OI(t) {
  if ((t.port === (Z_(t) ? 443 : 80) || t.port === "") && (t.port = void 0), typeof t.secure == "boolean" && (t.scheme = t.secure ? "wss" : "ws", t.secure = void 0), t.resourceName) {
    const [e, r] = t.resourceName.split("?");
    t.path = e && e !== "/" ? e : void 0, t.query = r, t.resourceName = void 0;
  }
  return t.fragment = void 0, t;
}
function kI(t, e) {
  if (!t.path)
    return t.error = "URN can not be parsed", t;
  const r = t.path.match(RI);
  if (r) {
    const n = e.scheme || t.scheme || "urn";
    t.nid = r[1].toLowerCase(), t.nss = r[2];
    const s = `${n}:${e.nid || t.nid}`, a = gd(s);
    t.path = void 0, a && (t = a.parse(t, e));
  } else
    t.error = t.error || "URN can not be parsed.";
  return t;
}
function II(t, e) {
  if (t.nid === void 0)
    throw new Error("URN without nid cannot be serialized");
  const r = e.scheme || t.scheme || "urn", n = t.nid.toLowerCase(), s = `${r}:${e.nid || n}`, a = gd(s);
  a && (t = a.serialize(t, e));
  const o = t, i = t.nss;
  return o.path = `${n || e.nid}:${i}`, e.skipEscape = !0, o;
}
function AI(t, e) {
  const r = t;
  return r.uuid = r.nss, r.nss = void 0, !e.tolerant && (!r.uuid || !SI(r.uuid)) && (r.error = r.error || "UUID is not valid."), r;
}
function TI(t) {
  const e = t;
  return e.nss = (t.uuid || "").toLowerCase(), e;
}
const Y_ = (
  /** @type {SchemeHandler} */
  {
    scheme: "http",
    domainHost: !0,
    parse: J_,
    serialize: X_
  }
), NI = (
  /** @type {SchemeHandler} */
  {
    scheme: "https",
    domainHost: Y_.domainHost,
    parse: J_,
    serialize: X_
  }
), ei = (
  /** @type {SchemeHandler} */
  {
    scheme: "ws",
    domainHost: !0,
    parse: PI,
    serialize: OI
  }
), CI = (
  /** @type {SchemeHandler} */
  {
    scheme: "wss",
    domainHost: ei.domainHost,
    parse: ei.parse,
    serialize: ei.serialize
  }
), jI = (
  /** @type {SchemeHandler} */
  {
    scheme: "urn",
    parse: kI,
    serialize: II,
    skipNormalize: !0
  }
), MI = (
  /** @type {SchemeHandler} */
  {
    scheme: "urn:uuid",
    parse: AI,
    serialize: TI,
    skipNormalize: !0
  }
), ki = (
  /** @type {Record<SchemeName, SchemeHandler>} */
  {
    http: Y_,
    https: NI,
    ws: ei,
    wss: CI,
    urn: jI,
    "urn:uuid": MI
  }
);
Object.setPrototypeOf(ki, null);
function gd(t) {
  return t && (ki[
    /** @type {SchemeName} */
    t
  ] || ki[
    /** @type {SchemeName} */
    t.toLowerCase()
  ]) || void 0;
}
var DI = {
  SCHEMES: ki,
  getSchemeHandler: gd
};
const { normalizeIPv6: xI, removeDotSegments: ra, recomposeAuthority: LI, normalizeComponentEncoding: io, isIPv4: FI, nonSimpleDomain: zI } = H_, { SCHEMES: UI, getSchemeHandler: Q_ } = DI;
function VI(t, e) {
  return typeof t == "string" ? t = /** @type {T} */
  _r(jr(t, e), e) : typeof t == "object" && (t = /** @type {T} */
  jr(_r(t, e), e)), t;
}
function qI(t, e, r) {
  const n = r ? Object.assign({ scheme: "null" }, r) : { scheme: "null" }, s = e$(jr(t, n), jr(e, n), n, !0);
  return n.skipEscape = !0, _r(s, n);
}
function e$(t, e, r, n) {
  const s = {};
  return n || (t = jr(_r(t, r), r), e = jr(_r(e, r), r)), r = r || {}, !r.tolerant && e.scheme ? (s.scheme = e.scheme, s.userinfo = e.userinfo, s.host = e.host, s.port = e.port, s.path = ra(e.path || ""), s.query = e.query) : (e.userinfo !== void 0 || e.host !== void 0 || e.port !== void 0 ? (s.userinfo = e.userinfo, s.host = e.host, s.port = e.port, s.path = ra(e.path || ""), s.query = e.query) : (e.path ? (e.path[0] === "/" ? s.path = ra(e.path) : ((t.userinfo !== void 0 || t.host !== void 0 || t.port !== void 0) && !t.path ? s.path = "/" + e.path : t.path ? s.path = t.path.slice(0, t.path.lastIndexOf("/") + 1) + e.path : s.path = e.path, s.path = ra(s.path)), s.query = e.query) : (s.path = t.path, e.query !== void 0 ? s.query = e.query : s.query = t.query), s.userinfo = t.userinfo, s.host = t.host, s.port = t.port), s.scheme = t.scheme), s.fragment = e.fragment, s;
}
function BI(t, e, r) {
  return typeof t == "string" ? (t = unescape(t), t = _r(io(jr(t, r), !0), { ...r, skipEscape: !0 })) : typeof t == "object" && (t = _r(io(t, !0), { ...r, skipEscape: !0 })), typeof e == "string" ? (e = unescape(e), e = _r(io(jr(e, r), !0), { ...r, skipEscape: !0 })) : typeof e == "object" && (e = _r(io(e, !0), { ...r, skipEscape: !0 })), t.toLowerCase() === e.toLowerCase();
}
function _r(t, e) {
  const r = {
    host: t.host,
    scheme: t.scheme,
    userinfo: t.userinfo,
    port: t.port,
    path: t.path,
    query: t.query,
    nid: t.nid,
    nss: t.nss,
    uuid: t.uuid,
    fragment: t.fragment,
    reference: t.reference,
    resourceName: t.resourceName,
    secure: t.secure,
    error: ""
  }, n = Object.assign({}, e), s = [], a = Q_(n.scheme || r.scheme);
  a && a.serialize && a.serialize(r, n), r.path !== void 0 && (n.skipEscape ? r.path = unescape(r.path) : (r.path = escape(r.path), r.scheme !== void 0 && (r.path = r.path.split("%3A").join(":")))), n.reference !== "suffix" && r.scheme && s.push(r.scheme, ":");
  const o = LI(r);
  if (o !== void 0 && (n.reference !== "suffix" && s.push("//"), s.push(o), r.path && r.path[0] !== "/" && s.push("/")), r.path !== void 0) {
    let i = r.path;
    !n.absolutePath && (!a || !a.absolutePath) && (i = ra(i)), o === void 0 && i[0] === "/" && i[1] === "/" && (i = "/%2F" + i.slice(2)), s.push(i);
  }
  return r.query !== void 0 && s.push("?", r.query), r.fragment !== void 0 && s.push("#", r.fragment), s.join("");
}
const KI = /^(?:([^#/:?]+):)?(?:\/\/((?:([^#/?@]*)@)?(\[[^#/?\]]+\]|[^#/:?]*)(?::(\d*))?))?([^#?]*)(?:\?([^#]*))?(?:#((?:.|[\n\r])*))?/u;
function jr(t, e) {
  const r = Object.assign({}, e), n = {
    scheme: void 0,
    userinfo: void 0,
    host: "",
    port: void 0,
    path: "",
    query: void 0,
    fragment: void 0
  };
  let s = !1;
  r.reference === "suffix" && (r.scheme ? t = r.scheme + ":" + t : t = "//" + t);
  const a = t.match(KI);
  if (a) {
    if (n.scheme = a[1], n.userinfo = a[3], n.host = a[4], n.port = parseInt(a[5], 10), n.path = a[6] || "", n.query = a[7], n.fragment = a[8], isNaN(n.port) && (n.port = a[5]), n.host)
      if (FI(n.host) === !1) {
        const c = xI(n.host);
        n.host = c.host.toLowerCase(), s = c.isIPV6;
      } else
        s = !0;
    n.scheme === void 0 && n.userinfo === void 0 && n.host === void 0 && n.port === void 0 && n.query === void 0 && !n.path ? n.reference = "same-document" : n.scheme === void 0 ? n.reference = "relative" : n.fragment === void 0 ? n.reference = "absolute" : n.reference = "uri", r.reference && r.reference !== "suffix" && r.reference !== n.reference && (n.error = n.error || "URI is not a " + r.reference + " reference.");
    const o = Q_(r.scheme || n.scheme);
    if (!r.unicodeSupport && (!o || !o.unicodeSupport) && n.host && (r.domainHost || o && o.domainHost) && s === !1 && zI(n.host))
      try {
        n.host = URL.domainToASCII(n.host.toLowerCase());
      } catch (i) {
        n.error = n.error || "Host's domain name can not be converted to ASCII: " + i;
      }
    (!o || o && !o.skipNormalize) && (t.indexOf("%") !== -1 && (n.scheme !== void 0 && (n.scheme = unescape(n.scheme)), n.host !== void 0 && (n.host = unescape(n.host))), n.path && (n.path = escape(unescape(n.path))), n.fragment && (n.fragment = encodeURI(decodeURIComponent(n.fragment)))), o && o.parse && o.parse(n, r);
  } else
    n.error = n.error || "URI can not be parsed.";
  return n;
}
const yd = {
  SCHEMES: UI,
  normalize: VI,
  resolve: qI,
  resolveComponent: e$,
  equal: BI,
  serialize: _r,
  parse: jr
};
ic.exports = yd;
ic.exports.default = yd;
ic.exports.fastUri = yd;
var t$ = ic.exports;
Object.defineProperty(md, "__esModule", { value: !0 });
const r$ = t$;
r$.code = 'require("ajv/dist/runtime/uri").default';
md.default = r$;
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.CodeGen = t.Name = t.nil = t.stringify = t.str = t._ = t.KeywordCxt = void 0;
  var e = or;
  Object.defineProperty(t, "KeywordCxt", { enumerable: !0, get: function() {
    return e.KeywordCxt;
  } });
  var r = _e;
  Object.defineProperty(t, "_", { enumerable: !0, get: function() {
    return r._;
  } }), Object.defineProperty(t, "str", { enumerable: !0, get: function() {
    return r.str;
  } }), Object.defineProperty(t, "stringify", { enumerable: !0, get: function() {
    return r.stringify;
  } }), Object.defineProperty(t, "nil", { enumerable: !0, get: function() {
    return r.nil;
  } }), Object.defineProperty(t, "Name", { enumerable: !0, get: function() {
    return r.Name;
  } }), Object.defineProperty(t, "CodeGen", { enumerable: !0, get: function() {
    return r.CodeGen;
  } });
  const n = Va, s = bs, a = Nn, o = Et, i = _e, c = ot, l = Ze, u = B, d = mI, p = md, h = (O, v) => new RegExp(O, v);
  h.code = "new RegExp";
  const _ = ["removeAdditional", "useDefaults", "coerceTypes"], y = /* @__PURE__ */ new Set([
    "validate",
    "serialize",
    "parse",
    "wrapper",
    "root",
    "schema",
    "keyword",
    "pattern",
    "formats",
    "validate$data",
    "func",
    "obj",
    "Error"
  ]), $ = {
    errorDataPath: "",
    format: "`validateFormats: false` can be used instead.",
    nullable: '"nullable" keyword is supported by default.',
    jsonPointers: "Deprecated jsPropertySyntax can be used instead.",
    extendRefs: "Deprecated ignoreKeywordsWithRef can be used instead.",
    missingRefs: "Pass empty schema with $id that should be ignored to ajv.addSchema.",
    processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
    sourceCode: "Use option `code: {source: true}`",
    strictDefaults: "It is default now, see option `strict`.",
    strictKeywords: "It is default now, see option `strict`.",
    uniqueItems: '"uniqueItems" keyword is always validated.',
    unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
    cache: "Map is used as cache, schema object as key.",
    serialize: "Map is used as cache, schema object as key.",
    ajvErrors: "It is default now."
  }, g = {
    ignoreKeywordsWithRef: "",
    jsPropertySyntax: "",
    unicode: '"minLength"/"maxLength" account for unicode characters by default.'
  }, w = 200;
  function E(O) {
    var v, R, b, f, m, S, M, x, ee, J, k, A, L, q, te, me, ze, $t, Ye, Qe, Ue, ur, lt, cn, ln;
    const Zt = O.strict, un = (v = O.code) === null || v === void 0 ? void 0 : v.optimize, Cs = un === !0 || un === void 0 ? 1 : un || 0, js = (b = (R = O.code) === null || R === void 0 ? void 0 : R.regExp) !== null && b !== void 0 ? b : h, Mc = (f = O.uriResolver) !== null && f !== void 0 ? f : p.default;
    return {
      strictSchema: (S = (m = O.strictSchema) !== null && m !== void 0 ? m : Zt) !== null && S !== void 0 ? S : !0,
      strictNumbers: (x = (M = O.strictNumbers) !== null && M !== void 0 ? M : Zt) !== null && x !== void 0 ? x : !0,
      strictTypes: (J = (ee = O.strictTypes) !== null && ee !== void 0 ? ee : Zt) !== null && J !== void 0 ? J : "log",
      strictTuples: (A = (k = O.strictTuples) !== null && k !== void 0 ? k : Zt) !== null && A !== void 0 ? A : "log",
      strictRequired: (q = (L = O.strictRequired) !== null && L !== void 0 ? L : Zt) !== null && q !== void 0 ? q : !1,
      code: O.code ? { ...O.code, optimize: Cs, regExp: js } : { optimize: Cs, regExp: js },
      loopRequired: (te = O.loopRequired) !== null && te !== void 0 ? te : w,
      loopEnum: (me = O.loopEnum) !== null && me !== void 0 ? me : w,
      meta: (ze = O.meta) !== null && ze !== void 0 ? ze : !0,
      messages: ($t = O.messages) !== null && $t !== void 0 ? $t : !0,
      inlineRefs: (Ye = O.inlineRefs) !== null && Ye !== void 0 ? Ye : !0,
      schemaId: (Qe = O.schemaId) !== null && Qe !== void 0 ? Qe : "$id",
      addUsedSchema: (Ue = O.addUsedSchema) !== null && Ue !== void 0 ? Ue : !0,
      validateSchema: (ur = O.validateSchema) !== null && ur !== void 0 ? ur : !0,
      validateFormats: (lt = O.validateFormats) !== null && lt !== void 0 ? lt : !0,
      unicodeRegExp: (cn = O.unicodeRegExp) !== null && cn !== void 0 ? cn : !0,
      int32range: (ln = O.int32range) !== null && ln !== void 0 ? ln : !0,
      uriResolver: Mc
    };
  }
  class P {
    constructor(v = {}) {
      this.schemas = {}, this.refs = {}, this.formats = {}, this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), v = this.opts = { ...v, ...E(v) };
      const { es5: R, lines: b } = this.opts.code;
      this.scope = new i.ValueScope({ scope: {}, prefixes: y, es5: R, lines: b }), this.logger = Q(v.logger);
      const f = v.validateFormats;
      v.validateFormats = !1, this.RULES = (0, a.getRules)(), I.call(this, $, v, "NOT SUPPORTED"), I.call(this, g, v, "DEPRECATED", "warn"), this._metaOpts = fe.call(this), v.formats && ue.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), v.keywords && ne.call(this, v.keywords), typeof v.meta == "object" && this.addMetaSchema(v.meta), z.call(this), v.validateFormats = f;
    }
    _addVocabularies() {
      this.addKeyword("$async");
    }
    _addDefaultMetaSchema() {
      const { $data: v, meta: R, schemaId: b } = this.opts;
      let f = d;
      b === "id" && (f = { ...d }, f.id = f.$id, delete f.$id), R && v && this.addMetaSchema(f, f[b], !1);
    }
    defaultMeta() {
      const { meta: v, schemaId: R } = this.opts;
      return this.opts.defaultMeta = typeof v == "object" ? v[R] || v : void 0;
    }
    validate(v, R) {
      let b;
      if (typeof v == "string") {
        if (b = this.getSchema(v), !b)
          throw new Error(`no schema with key or ref "${v}"`);
      } else
        b = this.compile(v);
      const f = b(R);
      return "$async" in b || (this.errors = b.errors), f;
    }
    compile(v, R) {
      const b = this._addSchema(v, R);
      return b.validate || this._compileSchemaEnv(b);
    }
    compileAsync(v, R) {
      if (typeof this.opts.loadSchema != "function")
        throw new Error("options.loadSchema should be a function");
      const { loadSchema: b } = this.opts;
      return f.call(this, v, R);
      async function f(J, k) {
        await m.call(this, J.$schema);
        const A = this._addSchema(J, k);
        return A.validate || S.call(this, A);
      }
      async function m(J) {
        J && !this.getSchema(J) && await f.call(this, { $ref: J }, !0);
      }
      async function S(J) {
        try {
          return this._compileSchemaEnv(J);
        } catch (k) {
          if (!(k instanceof s.default))
            throw k;
          return M.call(this, k), await x.call(this, k.missingSchema), S.call(this, J);
        }
      }
      function M({ missingSchema: J, missingRef: k }) {
        if (this.refs[J])
          throw new Error(`AnySchema ${J} is loaded but ${k} cannot be resolved`);
      }
      async function x(J) {
        const k = await ee.call(this, J);
        this.refs[J] || await m.call(this, k.$schema), this.refs[J] || this.addSchema(k, J, R);
      }
      async function ee(J) {
        const k = this._loading[J];
        if (k)
          return k;
        try {
          return await (this._loading[J] = b(J));
        } finally {
          delete this._loading[J];
        }
      }
    }
    // Adds schema to the instance
    addSchema(v, R, b, f = this.opts.validateSchema) {
      if (Array.isArray(v)) {
        for (const S of v)
          this.addSchema(S, void 0, b, f);
        return this;
      }
      let m;
      if (typeof v == "object") {
        const { schemaId: S } = this.opts;
        if (m = v[S], m !== void 0 && typeof m != "string")
          throw new Error(`schema ${S} must be string`);
      }
      return R = (0, c.normalizeId)(R || m), this._checkUnique(R), this.schemas[R] = this._addSchema(v, b, R, f, !0), this;
    }
    // Add schema that will be used to validate other schemas
    // options in META_IGNORE_OPTIONS are alway set to false
    addMetaSchema(v, R, b = this.opts.validateSchema) {
      return this.addSchema(v, R, !0, b), this;
    }
    //  Validate schema against its meta-schema
    validateSchema(v, R) {
      if (typeof v == "boolean")
        return !0;
      let b;
      if (b = v.$schema, b !== void 0 && typeof b != "string")
        throw new Error("$schema must be a string");
      if (b = b || this.opts.defaultMeta || this.defaultMeta(), !b)
        return this.logger.warn("meta-schema not available"), this.errors = null, !0;
      const f = this.validate(b, v);
      if (!f && R) {
        const m = "schema is invalid: " + this.errorsText();
        if (this.opts.validateSchema === "log")
          this.logger.error(m);
        else
          throw new Error(m);
      }
      return f;
    }
    // Get compiled schema by `key` or `ref`.
    // (`key` that was passed to `addSchema` or full schema reference - `schema.$id` or resolved id)
    getSchema(v) {
      let R;
      for (; typeof (R = D.call(this, v)) == "string"; )
        v = R;
      if (R === void 0) {
        const { schemaId: b } = this.opts, f = new o.SchemaEnv({ schema: {}, schemaId: b });
        if (R = o.resolveSchema.call(this, f, v), !R)
          return;
        this.refs[v] = R;
      }
      return R.validate || this._compileSchemaEnv(R);
    }
    // Remove cached schema(s).
    // If no parameter is passed all schemas but meta-schemas are removed.
    // If RegExp is passed all schemas with key/id matching pattern but meta-schemas are removed.
    // Even if schema is referenced by other schemas it still can be removed as other schemas have local references.
    removeSchema(v) {
      if (v instanceof RegExp)
        return this._removeAllSchemas(this.schemas, v), this._removeAllSchemas(this.refs, v), this;
      switch (typeof v) {
        case "undefined":
          return this._removeAllSchemas(this.schemas), this._removeAllSchemas(this.refs), this._cache.clear(), this;
        case "string": {
          const R = D.call(this, v);
          return typeof R == "object" && this._cache.delete(R.schema), delete this.schemas[v], delete this.refs[v], this;
        }
        case "object": {
          const R = v;
          this._cache.delete(R);
          let b = v[this.opts.schemaId];
          return b && (b = (0, c.normalizeId)(b), delete this.schemas[b], delete this.refs[b]), this;
        }
        default:
          throw new Error("ajv.removeSchema: invalid parameter");
      }
    }
    // add "vocabulary" - a collection of keywords
    addVocabulary(v) {
      for (const R of v)
        this.addKeyword(R);
      return this;
    }
    addKeyword(v, R) {
      let b;
      if (typeof v == "string")
        b = v, typeof R == "object" && (this.logger.warn("these parameters are deprecated, see docs for addKeyword"), R.keyword = b);
      else if (typeof v == "object" && R === void 0) {
        if (R = v, b = R.keyword, Array.isArray(b) && !b.length)
          throw new Error("addKeywords: keyword must be string or non-empty array");
      } else
        throw new Error("invalid addKeywords parameters");
      if (C.call(this, b, R), !R)
        return (0, u.eachItem)(b, (m) => F.call(this, m)), this;
      K.call(this, R);
      const f = {
        ...R,
        type: (0, l.getJSONTypes)(R.type),
        schemaType: (0, l.getJSONTypes)(R.schemaType)
      };
      return (0, u.eachItem)(b, f.type.length === 0 ? (m) => F.call(this, m, f) : (m) => f.type.forEach((S) => F.call(this, m, f, S))), this;
    }
    getKeyword(v) {
      const R = this.RULES.all[v];
      return typeof R == "object" ? R.definition : !!R;
    }
    // Remove keyword
    removeKeyword(v) {
      const { RULES: R } = this;
      delete R.keywords[v], delete R.all[v];
      for (const b of R.rules) {
        const f = b.rules.findIndex((m) => m.keyword === v);
        f >= 0 && b.rules.splice(f, 1);
      }
      return this;
    }
    // Add format
    addFormat(v, R) {
      return typeof R == "string" && (R = new RegExp(R)), this.formats[v] = R, this;
    }
    errorsText(v = this.errors, { separator: R = ", ", dataVar: b = "data" } = {}) {
      return !v || v.length === 0 ? "No errors" : v.map((f) => `${b}${f.instancePath} ${f.message}`).reduce((f, m) => f + R + m);
    }
    $dataMetaSchema(v, R) {
      const b = this.RULES.all;
      v = JSON.parse(JSON.stringify(v));
      for (const f of R) {
        const m = f.split("/").slice(1);
        let S = v;
        for (const M of m)
          S = S[M];
        for (const M in b) {
          const x = b[M];
          if (typeof x != "object")
            continue;
          const { $data: ee } = x.definition, J = S[M];
          ee && J && (S[M] = W(J));
        }
      }
      return v;
    }
    _removeAllSchemas(v, R) {
      for (const b in v) {
        const f = v[b];
        (!R || R.test(b)) && (typeof f == "string" ? delete v[b] : f && !f.meta && (this._cache.delete(f.schema), delete v[b]));
      }
    }
    _addSchema(v, R, b, f = this.opts.validateSchema, m = this.opts.addUsedSchema) {
      let S;
      const { schemaId: M } = this.opts;
      if (typeof v == "object")
        S = v[M];
      else {
        if (this.opts.jtd)
          throw new Error("schema must be object");
        if (typeof v != "boolean")
          throw new Error("schema must be object or boolean");
      }
      let x = this._cache.get(v);
      if (x !== void 0)
        return x;
      b = (0, c.normalizeId)(S || b);
      const ee = c.getSchemaRefs.call(this, v, b);
      return x = new o.SchemaEnv({ schema: v, schemaId: M, meta: R, baseId: b, localRefs: ee }), this._cache.set(x.schema, x), m && !b.startsWith("#") && (b && this._checkUnique(b), this.refs[b] = x), f && this.validateSchema(v, !0), x;
    }
    _checkUnique(v) {
      if (this.schemas[v] || this.refs[v])
        throw new Error(`schema with key or id "${v}" already exists`);
    }
    _compileSchemaEnv(v) {
      if (v.meta ? this._compileMetaSchema(v) : o.compileSchema.call(this, v), !v.validate)
        throw new Error("ajv implementation error");
      return v.validate;
    }
    _compileMetaSchema(v) {
      const R = this.opts;
      this.opts = this._metaOpts;
      try {
        o.compileSchema.call(this, v);
      } finally {
        this.opts = R;
      }
    }
  }
  P.ValidationError = n.default, P.MissingRefError = s.default, t.default = P;
  function I(O, v, R, b = "error") {
    for (const f in O) {
      const m = f;
      m in v && this.logger[b](`${R}: option ${f}. ${O[m]}`);
    }
  }
  function D(O) {
    return O = (0, c.normalizeId)(O), this.schemas[O] || this.refs[O];
  }
  function z() {
    const O = this.opts.schemas;
    if (O)
      if (Array.isArray(O))
        this.addSchema(O);
      else
        for (const v in O)
          this.addSchema(O[v], v);
  }
  function ue() {
    for (const O in this.opts.formats) {
      const v = this.opts.formats[O];
      v && this.addFormat(O, v);
    }
  }
  function ne(O) {
    if (Array.isArray(O)) {
      this.addVocabulary(O);
      return;
    }
    this.logger.warn("keywords option as map is deprecated, pass array");
    for (const v in O) {
      const R = O[v];
      R.keyword || (R.keyword = v), this.addKeyword(R);
    }
  }
  function fe() {
    const O = { ...this.opts };
    for (const v of _)
      delete O[v];
    return O;
  }
  const V = { log() {
  }, warn() {
  }, error() {
  } };
  function Q(O) {
    if (O === !1)
      return V;
    if (O === void 0)
      return console;
    if (O.log && O.warn && O.error)
      return O;
    throw new Error("logger must implement log, warn and error methods");
  }
  const ce = /^[a-z_$][a-z0-9_$:-]*$/i;
  function C(O, v) {
    const { RULES: R } = this;
    if ((0, u.eachItem)(O, (b) => {
      if (R.keywords[b])
        throw new Error(`Keyword ${b} is already defined`);
      if (!ce.test(b))
        throw new Error(`Keyword ${b} has invalid name`);
    }), !!v && v.$data && !("code" in v || "validate" in v))
      throw new Error('$data keyword must have "code" or "validate" function');
  }
  function F(O, v, R) {
    var b;
    const f = v == null ? void 0 : v.post;
    if (R && f)
      throw new Error('keyword with "post" flag cannot have "type"');
    const { RULES: m } = this;
    let S = f ? m.post : m.rules.find(({ type: x }) => x === R);
    if (S || (S = { type: R, rules: [] }, m.rules.push(S)), m.keywords[O] = !0, !v)
      return;
    const M = {
      keyword: O,
      definition: {
        ...v,
        type: (0, l.getJSONTypes)(v.type),
        schemaType: (0, l.getJSONTypes)(v.schemaType)
      }
    };
    v.before ? Z.call(this, S, M, v.before) : S.rules.push(M), m.all[O] = M, (b = v.implements) === null || b === void 0 || b.forEach((x) => this.addKeyword(x));
  }
  function Z(O, v, R) {
    const b = O.rules.findIndex((f) => f.keyword === R);
    b >= 0 ? O.rules.splice(b, 0, v) : (O.rules.push(v), this.logger.warn(`rule ${R} is not defined`));
  }
  function K(O) {
    let { metaSchema: v } = O;
    v !== void 0 && (O.$data && this.opts.$data && (v = W(v)), O.validateSchema = this.compile(v, !0));
  }
  const re = {
    $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
  };
  function W(O) {
    return { anyOf: [O, re] };
  }
})(h_);
var _d = {}, $d = {}, wd = {};
Object.defineProperty(wd, "__esModule", { value: !0 });
const GI = {
  keyword: "id",
  code() {
    throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
  }
};
wd.default = GI;
var Mr = {};
Object.defineProperty(Mr, "__esModule", { value: !0 });
Mr.callRef = Mr.getValidate = void 0;
const WI = bs, Wp = Se, Pt = _e, Un = Ut, Hp = Et, co = B, HI = {
  keyword: "$ref",
  schemaType: "string",
  code(t) {
    const { gen: e, schema: r, it: n } = t, { baseId: s, schemaEnv: a, validateName: o, opts: i, self: c } = n, { root: l } = a;
    if ((r === "#" || r === "#/") && s === l.baseId)
      return d();
    const u = Hp.resolveRef.call(c, l, s, r);
    if (u === void 0)
      throw new WI.default(n.opts.uriResolver, s, r);
    if (u instanceof Hp.SchemaEnv)
      return p(u);
    return h(u);
    function d() {
      if (a === l)
        return ti(t, o, a, a.$async);
      const _ = e.scopeValue("root", { ref: l });
      return ti(t, (0, Pt._)`${_}.validate`, l, l.$async);
    }
    function p(_) {
      const y = n$(t, _);
      ti(t, y, _, _.$async);
    }
    function h(_) {
      const y = e.scopeValue("schema", i.code.source === !0 ? { ref: _, code: (0, Pt.stringify)(_) } : { ref: _ }), $ = e.name("valid"), g = t.subschema({
        schema: _,
        dataTypes: [],
        schemaPath: Pt.nil,
        topSchemaRef: y,
        errSchemaPath: r
      }, $);
      t.mergeEvaluated(g), t.ok($);
    }
  }
};
function n$(t, e) {
  const { gen: r } = t;
  return e.validate ? r.scopeValue("validate", { ref: e.validate }) : (0, Pt._)`${r.scopeValue("wrapper", { ref: e })}.validate`;
}
Mr.getValidate = n$;
function ti(t, e, r, n) {
  const { gen: s, it: a } = t, { allErrors: o, schemaEnv: i, opts: c } = a, l = c.passContext ? Un.default.this : Pt.nil;
  n ? u() : d();
  function u() {
    if (!i.$async)
      throw new Error("async schema referenced by sync schema");
    const _ = s.let("valid");
    s.try(() => {
      s.code((0, Pt._)`await ${(0, Wp.callValidateCode)(t, e, l)}`), h(e), o || s.assign(_, !0);
    }, (y) => {
      s.if((0, Pt._)`!(${y} instanceof ${a.ValidationError})`, () => s.throw(y)), p(y), o || s.assign(_, !1);
    }), t.ok(_);
  }
  function d() {
    t.result((0, Wp.callValidateCode)(t, e, l), () => h(e), () => p(e));
  }
  function p(_) {
    const y = (0, Pt._)`${_}.errors`;
    s.assign(Un.default.vErrors, (0, Pt._)`${Un.default.vErrors} === null ? ${y} : ${Un.default.vErrors}.concat(${y})`), s.assign(Un.default.errors, (0, Pt._)`${Un.default.vErrors}.length`);
  }
  function h(_) {
    var y;
    if (!a.opts.unevaluated)
      return;
    const $ = (y = r == null ? void 0 : r.validate) === null || y === void 0 ? void 0 : y.evaluated;
    if (a.props !== !0)
      if ($ && !$.dynamicProps)
        $.props !== void 0 && (a.props = co.mergeEvaluated.props(s, $.props, a.props));
      else {
        const g = s.var("props", (0, Pt._)`${_}.evaluated.props`);
        a.props = co.mergeEvaluated.props(s, g, a.props, Pt.Name);
      }
    if (a.items !== !0)
      if ($ && !$.dynamicItems)
        $.items !== void 0 && (a.items = co.mergeEvaluated.items(s, $.items, a.items));
      else {
        const g = s.var("items", (0, Pt._)`${_}.evaluated.items`);
        a.items = co.mergeEvaluated.items(s, g, a.items, Pt.Name);
      }
  }
}
Mr.callRef = ti;
Mr.default = HI;
Object.defineProperty($d, "__esModule", { value: !0 });
const ZI = wd, JI = Mr, XI = [
  "$schema",
  "$id",
  "$defs",
  "$vocabulary",
  { keyword: "$comment" },
  "definitions",
  ZI.default,
  JI.default
];
$d.default = XI;
var vd = {}, bd = {};
Object.defineProperty(bd, "__esModule", { value: !0 });
const Ii = _e, zr = Ii.operators, Ai = {
  maximum: { okStr: "<=", ok: zr.LTE, fail: zr.GT },
  minimum: { okStr: ">=", ok: zr.GTE, fail: zr.LT },
  exclusiveMaximum: { okStr: "<", ok: zr.LT, fail: zr.GTE },
  exclusiveMinimum: { okStr: ">", ok: zr.GT, fail: zr.LTE }
}, YI = {
  message: ({ keyword: t, schemaCode: e }) => (0, Ii.str)`must be ${Ai[t].okStr} ${e}`,
  params: ({ keyword: t, schemaCode: e }) => (0, Ii._)`{comparison: ${Ai[t].okStr}, limit: ${e}}`
}, QI = {
  keyword: Object.keys(Ai),
  type: "number",
  schemaType: "number",
  $data: !0,
  error: YI,
  code(t) {
    const { keyword: e, data: r, schemaCode: n } = t;
    t.fail$data((0, Ii._)`${r} ${Ai[e].fail} ${n} || isNaN(${r})`);
  }
};
bd.default = QI;
var Ed = {};
Object.defineProperty(Ed, "__esModule", { value: !0 });
const _a = _e, e1 = {
  message: ({ schemaCode: t }) => (0, _a.str)`must be multiple of ${t}`,
  params: ({ schemaCode: t }) => (0, _a._)`{multipleOf: ${t}}`
}, t1 = {
  keyword: "multipleOf",
  type: "number",
  schemaType: "number",
  $data: !0,
  error: e1,
  code(t) {
    const { gen: e, data: r, schemaCode: n, it: s } = t, a = s.opts.multipleOfPrecision, o = e.let("res"), i = a ? (0, _a._)`Math.abs(Math.round(${o}) - ${o}) > 1e-${a}` : (0, _a._)`${o} !== parseInt(${o})`;
    t.fail$data((0, _a._)`(${n} === 0 || (${o} = ${r}/${n}, ${i}))`);
  }
};
Ed.default = t1;
var Sd = {}, Rd = {};
Object.defineProperty(Rd, "__esModule", { value: !0 });
function s$(t) {
  const e = t.length;
  let r = 0, n = 0, s;
  for (; n < e; )
    r++, s = t.charCodeAt(n++), s >= 55296 && s <= 56319 && n < e && (s = t.charCodeAt(n), (s & 64512) === 56320 && n++);
  return r;
}
Rd.default = s$;
s$.code = 'require("ajv/dist/runtime/ucs2length").default';
Object.defineProperty(Sd, "__esModule", { value: !0 });
const vn = _e, r1 = B, n1 = Rd, s1 = {
  message({ keyword: t, schemaCode: e }) {
    const r = t === "maxLength" ? "more" : "fewer";
    return (0, vn.str)`must NOT have ${r} than ${e} characters`;
  },
  params: ({ schemaCode: t }) => (0, vn._)`{limit: ${t}}`
}, a1 = {
  keyword: ["maxLength", "minLength"],
  type: "string",
  schemaType: "number",
  $data: !0,
  error: s1,
  code(t) {
    const { keyword: e, data: r, schemaCode: n, it: s } = t, a = e === "maxLength" ? vn.operators.GT : vn.operators.LT, o = s.opts.unicode === !1 ? (0, vn._)`${r}.length` : (0, vn._)`${(0, r1.useFunc)(t.gen, n1.default)}(${r})`;
    t.fail$data((0, vn._)`${o} ${a} ${n}`);
  }
};
Sd.default = a1;
var Pd = {};
Object.defineProperty(Pd, "__esModule", { value: !0 });
const o1 = Se, Ti = _e, i1 = {
  message: ({ schemaCode: t }) => (0, Ti.str)`must match pattern "${t}"`,
  params: ({ schemaCode: t }) => (0, Ti._)`{pattern: ${t}}`
}, c1 = {
  keyword: "pattern",
  type: "string",
  schemaType: "string",
  $data: !0,
  error: i1,
  code(t) {
    const { data: e, $data: r, schema: n, schemaCode: s, it: a } = t, o = a.opts.unicodeRegExp ? "u" : "", i = r ? (0, Ti._)`(new RegExp(${s}, ${o}))` : (0, o1.usePattern)(t, n);
    t.fail$data((0, Ti._)`!${i}.test(${e})`);
  }
};
Pd.default = c1;
var Od = {};
Object.defineProperty(Od, "__esModule", { value: !0 });
const $a = _e, l1 = {
  message({ keyword: t, schemaCode: e }) {
    const r = t === "maxProperties" ? "more" : "fewer";
    return (0, $a.str)`must NOT have ${r} than ${e} properties`;
  },
  params: ({ schemaCode: t }) => (0, $a._)`{limit: ${t}}`
}, u1 = {
  keyword: ["maxProperties", "minProperties"],
  type: "object",
  schemaType: "number",
  $data: !0,
  error: l1,
  code(t) {
    const { keyword: e, data: r, schemaCode: n } = t, s = e === "maxProperties" ? $a.operators.GT : $a.operators.LT;
    t.fail$data((0, $a._)`Object.keys(${r}).length ${s} ${n}`);
  }
};
Od.default = u1;
var kd = {};
Object.defineProperty(kd, "__esModule", { value: !0 });
const Ds = Se, wa = _e, d1 = B, f1 = {
  message: ({ params: { missingProperty: t } }) => (0, wa.str)`must have required property '${t}'`,
  params: ({ params: { missingProperty: t } }) => (0, wa._)`{missingProperty: ${t}}`
}, h1 = {
  keyword: "required",
  type: "object",
  schemaType: "array",
  $data: !0,
  error: f1,
  code(t) {
    const { gen: e, schema: r, schemaCode: n, data: s, $data: a, it: o } = t, { opts: i } = o;
    if (!a && r.length === 0)
      return;
    const c = r.length >= i.loopRequired;
    if (o.allErrors ? l() : u(), i.strictRequired) {
      const h = t.parentSchema.properties, { definedProperties: _ } = t.it;
      for (const y of r)
        if ((h == null ? void 0 : h[y]) === void 0 && !_.has(y)) {
          const $ = o.schemaEnv.baseId + o.errSchemaPath, g = `required property "${y}" is not defined at "${$}" (strictRequired)`;
          (0, d1.checkStrictMode)(o, g, o.opts.strictRequired);
        }
    }
    function l() {
      if (c || a)
        t.block$data(wa.nil, d);
      else
        for (const h of r)
          (0, Ds.checkReportMissingProp)(t, h);
    }
    function u() {
      const h = e.let("missing");
      if (c || a) {
        const _ = e.let("valid", !0);
        t.block$data(_, () => p(h, _)), t.ok(_);
      } else
        e.if((0, Ds.checkMissingProp)(t, r, h)), (0, Ds.reportMissingProp)(t, h), e.else();
    }
    function d() {
      e.forOf("prop", n, (h) => {
        t.setParams({ missingProperty: h }), e.if((0, Ds.noPropertyInData)(e, s, h, i.ownProperties), () => t.error());
      });
    }
    function p(h, _) {
      t.setParams({ missingProperty: h }), e.forOf(h, n, () => {
        e.assign(_, (0, Ds.propertyInData)(e, s, h, i.ownProperties)), e.if((0, wa.not)(_), () => {
          t.error(), e.break();
        });
      }, wa.nil);
    }
  }
};
kd.default = h1;
var Id = {};
Object.defineProperty(Id, "__esModule", { value: !0 });
const va = _e, p1 = {
  message({ keyword: t, schemaCode: e }) {
    const r = t === "maxItems" ? "more" : "fewer";
    return (0, va.str)`must NOT have ${r} than ${e} items`;
  },
  params: ({ schemaCode: t }) => (0, va._)`{limit: ${t}}`
}, m1 = {
  keyword: ["maxItems", "minItems"],
  type: "array",
  schemaType: "number",
  $data: !0,
  error: p1,
  code(t) {
    const { keyword: e, data: r, schemaCode: n } = t, s = e === "maxItems" ? va.operators.GT : va.operators.LT;
    t.fail$data((0, va._)`${r}.length ${s} ${n}`);
  }
};
Id.default = m1;
var Ad = {}, qa = {};
Object.defineProperty(qa, "__esModule", { value: !0 });
const a$ = sc;
a$.code = 'require("ajv/dist/runtime/equal").default';
qa.default = a$;
Object.defineProperty(Ad, "__esModule", { value: !0 });
const wl = Ze, rt = _e, g1 = B, y1 = qa, _1 = {
  message: ({ params: { i: t, j: e } }) => (0, rt.str)`must NOT have duplicate items (items ## ${e} and ${t} are identical)`,
  params: ({ params: { i: t, j: e } }) => (0, rt._)`{i: ${t}, j: ${e}}`
}, $1 = {
  keyword: "uniqueItems",
  type: "array",
  schemaType: "boolean",
  $data: !0,
  error: _1,
  code(t) {
    const { gen: e, data: r, $data: n, schema: s, parentSchema: a, schemaCode: o, it: i } = t;
    if (!n && !s)
      return;
    const c = e.let("valid"), l = a.items ? (0, wl.getSchemaTypes)(a.items) : [];
    t.block$data(c, u, (0, rt._)`${o} === false`), t.ok(c);
    function u() {
      const _ = e.let("i", (0, rt._)`${r}.length`), y = e.let("j");
      t.setParams({ i: _, j: y }), e.assign(c, !0), e.if((0, rt._)`${_} > 1`, () => (d() ? p : h)(_, y));
    }
    function d() {
      return l.length > 0 && !l.some((_) => _ === "object" || _ === "array");
    }
    function p(_, y) {
      const $ = e.name("item"), g = (0, wl.checkDataTypes)(l, $, i.opts.strictNumbers, wl.DataType.Wrong), w = e.const("indices", (0, rt._)`{}`);
      e.for((0, rt._)`;${_}--;`, () => {
        e.let($, (0, rt._)`${r}[${_}]`), e.if(g, (0, rt._)`continue`), l.length > 1 && e.if((0, rt._)`typeof ${$} == "string"`, (0, rt._)`${$} += "_"`), e.if((0, rt._)`typeof ${w}[${$}] == "number"`, () => {
          e.assign(y, (0, rt._)`${w}[${$}]`), t.error(), e.assign(c, !1).break();
        }).code((0, rt._)`${w}[${$}] = ${_}`);
      });
    }
    function h(_, y) {
      const $ = (0, g1.useFunc)(e, y1.default), g = e.name("outer");
      e.label(g).for((0, rt._)`;${_}--;`, () => e.for((0, rt._)`${y} = ${_}; ${y}--;`, () => e.if((0, rt._)`${$}(${r}[${_}], ${r}[${y}])`, () => {
        t.error(), e.assign(c, !1).break(g);
      })));
    }
  }
};
Ad.default = $1;
var Td = {};
Object.defineProperty(Td, "__esModule", { value: !0 });
const lu = _e, w1 = B, v1 = qa, b1 = {
  message: "must be equal to constant",
  params: ({ schemaCode: t }) => (0, lu._)`{allowedValue: ${t}}`
}, E1 = {
  keyword: "const",
  $data: !0,
  error: b1,
  code(t) {
    const { gen: e, data: r, $data: n, schemaCode: s, schema: a } = t;
    n || a && typeof a == "object" ? t.fail$data((0, lu._)`!${(0, w1.useFunc)(e, v1.default)}(${r}, ${s})`) : t.fail((0, lu._)`${a} !== ${r}`);
  }
};
Td.default = E1;
var Nd = {};
Object.defineProperty(Nd, "__esModule", { value: !0 });
const na = _e, S1 = B, R1 = qa, P1 = {
  message: "must be equal to one of the allowed values",
  params: ({ schemaCode: t }) => (0, na._)`{allowedValues: ${t}}`
}, O1 = {
  keyword: "enum",
  schemaType: "array",
  $data: !0,
  error: P1,
  code(t) {
    const { gen: e, data: r, $data: n, schema: s, schemaCode: a, it: o } = t;
    if (!n && s.length === 0)
      throw new Error("enum must have non-empty array");
    const i = s.length >= o.opts.loopEnum;
    let c;
    const l = () => c ?? (c = (0, S1.useFunc)(e, R1.default));
    let u;
    if (i || n)
      u = e.let("valid"), t.block$data(u, d);
    else {
      if (!Array.isArray(s))
        throw new Error("ajv implementation error");
      const h = e.const("vSchema", a);
      u = (0, na.or)(...s.map((_, y) => p(h, y)));
    }
    t.pass(u);
    function d() {
      e.assign(u, !1), e.forOf("v", a, (h) => e.if((0, na._)`${l()}(${r}, ${h})`, () => e.assign(u, !0).break()));
    }
    function p(h, _) {
      const y = s[_];
      return typeof y == "object" && y !== null ? (0, na._)`${l()}(${r}, ${h}[${_}])` : (0, na._)`${r} === ${y}`;
    }
  }
};
Nd.default = O1;
Object.defineProperty(vd, "__esModule", { value: !0 });
const k1 = bd, I1 = Ed, A1 = Sd, T1 = Pd, N1 = Od, C1 = kd, j1 = Id, M1 = Ad, D1 = Td, x1 = Nd, L1 = [
  // number
  k1.default,
  I1.default,
  // string
  A1.default,
  T1.default,
  // object
  N1.default,
  C1.default,
  // array
  j1.default,
  M1.default,
  // any
  { keyword: "type", schemaType: ["string", "array"] },
  { keyword: "nullable", schemaType: "boolean" },
  D1.default,
  x1.default
];
vd.default = L1;
var Cd = {}, Es = {};
Object.defineProperty(Es, "__esModule", { value: !0 });
Es.validateAdditionalItems = void 0;
const bn = _e, uu = B, F1 = {
  message: ({ params: { len: t } }) => (0, bn.str)`must NOT have more than ${t} items`,
  params: ({ params: { len: t } }) => (0, bn._)`{limit: ${t}}`
}, z1 = {
  keyword: "additionalItems",
  type: "array",
  schemaType: ["boolean", "object"],
  before: "uniqueItems",
  error: F1,
  code(t) {
    const { parentSchema: e, it: r } = t, { items: n } = e;
    if (!Array.isArray(n)) {
      (0, uu.checkStrictMode)(r, '"additionalItems" is ignored when "items" is not an array of schemas');
      return;
    }
    o$(t, n);
  }
};
function o$(t, e) {
  const { gen: r, schema: n, data: s, keyword: a, it: o } = t;
  o.items = !0;
  const i = r.const("len", (0, bn._)`${s}.length`);
  if (n === !1)
    t.setParams({ len: e.length }), t.pass((0, bn._)`${i} <= ${e.length}`);
  else if (typeof n == "object" && !(0, uu.alwaysValidSchema)(o, n)) {
    const l = r.var("valid", (0, bn._)`${i} <= ${e.length}`);
    r.if((0, bn.not)(l), () => c(l)), t.ok(l);
  }
  function c(l) {
    r.forRange("i", e.length, i, (u) => {
      t.subschema({ keyword: a, dataProp: u, dataPropType: uu.Type.Num }, l), o.allErrors || r.if((0, bn.not)(l), () => r.break());
    });
  }
}
Es.validateAdditionalItems = o$;
Es.default = z1;
var jd = {}, Ss = {};
Object.defineProperty(Ss, "__esModule", { value: !0 });
Ss.validateTuple = void 0;
const Zp = _e, ri = B, U1 = Se, V1 = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "array", "boolean"],
  before: "uniqueItems",
  code(t) {
    const { schema: e, it: r } = t;
    if (Array.isArray(e))
      return i$(t, "additionalItems", e);
    r.items = !0, !(0, ri.alwaysValidSchema)(r, e) && t.ok((0, U1.validateArray)(t));
  }
};
function i$(t, e, r = t.schema) {
  const { gen: n, parentSchema: s, data: a, keyword: o, it: i } = t;
  u(s), i.opts.unevaluated && r.length && i.items !== !0 && (i.items = ri.mergeEvaluated.items(n, r.length, i.items));
  const c = n.name("valid"), l = n.const("len", (0, Zp._)`${a}.length`);
  r.forEach((d, p) => {
    (0, ri.alwaysValidSchema)(i, d) || (n.if((0, Zp._)`${l} > ${p}`, () => t.subschema({
      keyword: o,
      schemaProp: p,
      dataProp: p
    }, c)), t.ok(c));
  });
  function u(d) {
    const { opts: p, errSchemaPath: h } = i, _ = r.length, y = _ === d.minItems && (_ === d.maxItems || d[e] === !1);
    if (p.strictTuples && !y) {
      const $ = `"${o}" is ${_}-tuple, but minItems or maxItems/${e} are not specified or different at path "${h}"`;
      (0, ri.checkStrictMode)(i, $, p.strictTuples);
    }
  }
}
Ss.validateTuple = i$;
Ss.default = V1;
Object.defineProperty(jd, "__esModule", { value: !0 });
const q1 = Ss, B1 = {
  keyword: "prefixItems",
  type: "array",
  schemaType: ["array"],
  before: "uniqueItems",
  code: (t) => (0, q1.validateTuple)(t, "items")
};
jd.default = B1;
var Md = {};
Object.defineProperty(Md, "__esModule", { value: !0 });
const Jp = _e, K1 = B, G1 = Se, W1 = Es, H1 = {
  message: ({ params: { len: t } }) => (0, Jp.str)`must NOT have more than ${t} items`,
  params: ({ params: { len: t } }) => (0, Jp._)`{limit: ${t}}`
}, Z1 = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  error: H1,
  code(t) {
    const { schema: e, parentSchema: r, it: n } = t, { prefixItems: s } = r;
    n.items = !0, !(0, K1.alwaysValidSchema)(n, e) && (s ? (0, W1.validateAdditionalItems)(t, s) : t.ok((0, G1.validateArray)(t)));
  }
};
Md.default = Z1;
var Dd = {};
Object.defineProperty(Dd, "__esModule", { value: !0 });
const Kt = _e, lo = B, J1 = {
  message: ({ params: { min: t, max: e } }) => e === void 0 ? (0, Kt.str)`must contain at least ${t} valid item(s)` : (0, Kt.str)`must contain at least ${t} and no more than ${e} valid item(s)`,
  params: ({ params: { min: t, max: e } }) => e === void 0 ? (0, Kt._)`{minContains: ${t}}` : (0, Kt._)`{minContains: ${t}, maxContains: ${e}}`
}, X1 = {
  keyword: "contains",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  trackErrors: !0,
  error: J1,
  code(t) {
    const { gen: e, schema: r, parentSchema: n, data: s, it: a } = t;
    let o, i;
    const { minContains: c, maxContains: l } = n;
    a.opts.next ? (o = c === void 0 ? 1 : c, i = l) : o = 1;
    const u = e.const("len", (0, Kt._)`${s}.length`);
    if (t.setParams({ min: o, max: i }), i === void 0 && o === 0) {
      (0, lo.checkStrictMode)(a, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
      return;
    }
    if (i !== void 0 && o > i) {
      (0, lo.checkStrictMode)(a, '"minContains" > "maxContains" is always invalid'), t.fail();
      return;
    }
    if ((0, lo.alwaysValidSchema)(a, r)) {
      let y = (0, Kt._)`${u} >= ${o}`;
      i !== void 0 && (y = (0, Kt._)`${y} && ${u} <= ${i}`), t.pass(y);
      return;
    }
    a.items = !0;
    const d = e.name("valid");
    i === void 0 && o === 1 ? h(d, () => e.if(d, () => e.break())) : o === 0 ? (e.let(d, !0), i !== void 0 && e.if((0, Kt._)`${s}.length > 0`, p)) : (e.let(d, !1), p()), t.result(d, () => t.reset());
    function p() {
      const y = e.name("_valid"), $ = e.let("count", 0);
      h(y, () => e.if(y, () => _($)));
    }
    function h(y, $) {
      e.forRange("i", 0, u, (g) => {
        t.subschema({
          keyword: "contains",
          dataProp: g,
          dataPropType: lo.Type.Num,
          compositeRule: !0
        }, y), $();
      });
    }
    function _(y) {
      e.code((0, Kt._)`${y}++`), i === void 0 ? e.if((0, Kt._)`${y} >= ${o}`, () => e.assign(d, !0).break()) : (e.if((0, Kt._)`${y} > ${i}`, () => e.assign(d, !1).break()), o === 1 ? e.assign(d, !0) : e.if((0, Kt._)`${y} >= ${o}`, () => e.assign(d, !0)));
    }
  }
};
Dd.default = X1;
var cc = {};
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.validateSchemaDeps = t.validatePropertyDeps = t.error = void 0;
  const e = _e, r = B, n = Se;
  t.error = {
    message: ({ params: { property: c, depsCount: l, deps: u } }) => {
      const d = l === 1 ? "property" : "properties";
      return (0, e.str)`must have ${d} ${u} when property ${c} is present`;
    },
    params: ({ params: { property: c, depsCount: l, deps: u, missingProperty: d } }) => (0, e._)`{property: ${c},
    missingProperty: ${d},
    depsCount: ${l},
    deps: ${u}}`
    // TODO change to reference
  };
  const s = {
    keyword: "dependencies",
    type: "object",
    schemaType: "object",
    error: t.error,
    code(c) {
      const [l, u] = a(c);
      o(c, l), i(c, u);
    }
  };
  function a({ schema: c }) {
    const l = {}, u = {};
    for (const d in c) {
      if (d === "__proto__")
        continue;
      const p = Array.isArray(c[d]) ? l : u;
      p[d] = c[d];
    }
    return [l, u];
  }
  function o(c, l = c.schema) {
    const { gen: u, data: d, it: p } = c;
    if (Object.keys(l).length === 0)
      return;
    const h = u.let("missing");
    for (const _ in l) {
      const y = l[_];
      if (y.length === 0)
        continue;
      const $ = (0, n.propertyInData)(u, d, _, p.opts.ownProperties);
      c.setParams({
        property: _,
        depsCount: y.length,
        deps: y.join(", ")
      }), p.allErrors ? u.if($, () => {
        for (const g of y)
          (0, n.checkReportMissingProp)(c, g);
      }) : (u.if((0, e._)`${$} && (${(0, n.checkMissingProp)(c, y, h)})`), (0, n.reportMissingProp)(c, h), u.else());
    }
  }
  t.validatePropertyDeps = o;
  function i(c, l = c.schema) {
    const { gen: u, data: d, keyword: p, it: h } = c, _ = u.name("valid");
    for (const y in l)
      (0, r.alwaysValidSchema)(h, l[y]) || (u.if(
        (0, n.propertyInData)(u, d, y, h.opts.ownProperties),
        () => {
          const $ = c.subschema({ keyword: p, schemaProp: y }, _);
          c.mergeValidEvaluated($, _);
        },
        () => u.var(_, !0)
        // TODO var
      ), c.ok(_));
  }
  t.validateSchemaDeps = i, t.default = s;
})(cc);
var xd = {};
Object.defineProperty(xd, "__esModule", { value: !0 });
const c$ = _e, Y1 = B, Q1 = {
  message: "property name must be valid",
  params: ({ params: t }) => (0, c$._)`{propertyName: ${t.propertyName}}`
}, eA = {
  keyword: "propertyNames",
  type: "object",
  schemaType: ["object", "boolean"],
  error: Q1,
  code(t) {
    const { gen: e, schema: r, data: n, it: s } = t;
    if ((0, Y1.alwaysValidSchema)(s, r))
      return;
    const a = e.name("valid");
    e.forIn("key", n, (o) => {
      t.setParams({ propertyName: o }), t.subschema({
        keyword: "propertyNames",
        data: o,
        dataTypes: ["string"],
        propertyName: o,
        compositeRule: !0
      }, a), e.if((0, c$.not)(a), () => {
        t.error(!0), s.allErrors || e.break();
      });
    }), t.ok(a);
  }
};
xd.default = eA;
var lc = {};
Object.defineProperty(lc, "__esModule", { value: !0 });
const uo = Se, Qt = _e, tA = Ut, fo = B, rA = {
  message: "must NOT have additional properties",
  params: ({ params: t }) => (0, Qt._)`{additionalProperty: ${t.additionalProperty}}`
}, nA = {
  keyword: "additionalProperties",
  type: ["object"],
  schemaType: ["boolean", "object"],
  allowUndefined: !0,
  trackErrors: !0,
  error: rA,
  code(t) {
    const { gen: e, schema: r, parentSchema: n, data: s, errsCount: a, it: o } = t;
    if (!a)
      throw new Error("ajv implementation error");
    const { allErrors: i, opts: c } = o;
    if (o.props = !0, c.removeAdditional !== "all" && (0, fo.alwaysValidSchema)(o, r))
      return;
    const l = (0, uo.allSchemaProperties)(n.properties), u = (0, uo.allSchemaProperties)(n.patternProperties);
    d(), t.ok((0, Qt._)`${a} === ${tA.default.errors}`);
    function d() {
      e.forIn("key", s, ($) => {
        !l.length && !u.length ? _($) : e.if(p($), () => _($));
      });
    }
    function p($) {
      let g;
      if (l.length > 8) {
        const w = (0, fo.schemaRefOrVal)(o, n.properties, "properties");
        g = (0, uo.isOwnProperty)(e, w, $);
      } else l.length ? g = (0, Qt.or)(...l.map((w) => (0, Qt._)`${$} === ${w}`)) : g = Qt.nil;
      return u.length && (g = (0, Qt.or)(g, ...u.map((w) => (0, Qt._)`${(0, uo.usePattern)(t, w)}.test(${$})`))), (0, Qt.not)(g);
    }
    function h($) {
      e.code((0, Qt._)`delete ${s}[${$}]`);
    }
    function _($) {
      if (c.removeAdditional === "all" || c.removeAdditional && r === !1) {
        h($);
        return;
      }
      if (r === !1) {
        t.setParams({ additionalProperty: $ }), t.error(), i || e.break();
        return;
      }
      if (typeof r == "object" && !(0, fo.alwaysValidSchema)(o, r)) {
        const g = e.name("valid");
        c.removeAdditional === "failing" ? (y($, g, !1), e.if((0, Qt.not)(g), () => {
          t.reset(), h($);
        })) : (y($, g), i || e.if((0, Qt.not)(g), () => e.break()));
      }
    }
    function y($, g, w) {
      const E = {
        keyword: "additionalProperties",
        dataProp: $,
        dataPropType: fo.Type.Str
      };
      w === !1 && Object.assign(E, {
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }), t.subschema(E, g);
    }
  }
};
lc.default = nA;
var Ld = {};
Object.defineProperty(Ld, "__esModule", { value: !0 });
const sA = or, Xp = Se, vl = B, Yp = lc, aA = {
  keyword: "properties",
  type: "object",
  schemaType: "object",
  code(t) {
    const { gen: e, schema: r, parentSchema: n, data: s, it: a } = t;
    a.opts.removeAdditional === "all" && n.additionalProperties === void 0 && Yp.default.code(new sA.KeywordCxt(a, Yp.default, "additionalProperties"));
    const o = (0, Xp.allSchemaProperties)(r);
    for (const d of o)
      a.definedProperties.add(d);
    a.opts.unevaluated && o.length && a.props !== !0 && (a.props = vl.mergeEvaluated.props(e, (0, vl.toHash)(o), a.props));
    const i = o.filter((d) => !(0, vl.alwaysValidSchema)(a, r[d]));
    if (i.length === 0)
      return;
    const c = e.name("valid");
    for (const d of i)
      l(d) ? u(d) : (e.if((0, Xp.propertyInData)(e, s, d, a.opts.ownProperties)), u(d), a.allErrors || e.else().var(c, !0), e.endIf()), t.it.definedProperties.add(d), t.ok(c);
    function l(d) {
      return a.opts.useDefaults && !a.compositeRule && r[d].default !== void 0;
    }
    function u(d) {
      t.subschema({
        keyword: "properties",
        schemaProp: d,
        dataProp: d
      }, c);
    }
  }
};
Ld.default = aA;
var Fd = {};
Object.defineProperty(Fd, "__esModule", { value: !0 });
const Qp = Se, ho = _e, em = B, tm = B, oA = {
  keyword: "patternProperties",
  type: "object",
  schemaType: "object",
  code(t) {
    const { gen: e, schema: r, data: n, parentSchema: s, it: a } = t, { opts: o } = a, i = (0, Qp.allSchemaProperties)(r), c = i.filter((y) => (0, em.alwaysValidSchema)(a, r[y]));
    if (i.length === 0 || c.length === i.length && (!a.opts.unevaluated || a.props === !0))
      return;
    const l = o.strictSchema && !o.allowMatchingProperties && s.properties, u = e.name("valid");
    a.props !== !0 && !(a.props instanceof ho.Name) && (a.props = (0, tm.evaluatedPropsToName)(e, a.props));
    const { props: d } = a;
    p();
    function p() {
      for (const y of i)
        l && h(y), a.allErrors ? _(y) : (e.var(u, !0), _(y), e.if(u));
    }
    function h(y) {
      for (const $ in l)
        new RegExp(y).test($) && (0, em.checkStrictMode)(a, `property ${$} matches pattern ${y} (use allowMatchingProperties)`);
    }
    function _(y) {
      e.forIn("key", n, ($) => {
        e.if((0, ho._)`${(0, Qp.usePattern)(t, y)}.test(${$})`, () => {
          const g = c.includes(y);
          g || t.subschema({
            keyword: "patternProperties",
            schemaProp: y,
            dataProp: $,
            dataPropType: tm.Type.Str
          }, u), a.opts.unevaluated && d !== !0 ? e.assign((0, ho._)`${d}[${$}]`, !0) : !g && !a.allErrors && e.if((0, ho.not)(u), () => e.break());
        });
      });
    }
  }
};
Fd.default = oA;
var zd = {};
Object.defineProperty(zd, "__esModule", { value: !0 });
const iA = B, cA = {
  keyword: "not",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  code(t) {
    const { gen: e, schema: r, it: n } = t;
    if ((0, iA.alwaysValidSchema)(n, r)) {
      t.fail();
      return;
    }
    const s = e.name("valid");
    t.subschema({
      keyword: "not",
      compositeRule: !0,
      createErrors: !1,
      allErrors: !1
    }, s), t.failResult(s, () => t.reset(), () => t.error());
  },
  error: { message: "must NOT be valid" }
};
zd.default = cA;
var Ud = {};
Object.defineProperty(Ud, "__esModule", { value: !0 });
const lA = Se, uA = {
  keyword: "anyOf",
  schemaType: "array",
  trackErrors: !0,
  code: lA.validateUnion,
  error: { message: "must match a schema in anyOf" }
};
Ud.default = uA;
var Vd = {};
Object.defineProperty(Vd, "__esModule", { value: !0 });
const ni = _e, dA = B, fA = {
  message: "must match exactly one schema in oneOf",
  params: ({ params: t }) => (0, ni._)`{passingSchemas: ${t.passing}}`
}, hA = {
  keyword: "oneOf",
  schemaType: "array",
  trackErrors: !0,
  error: fA,
  code(t) {
    const { gen: e, schema: r, parentSchema: n, it: s } = t;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    if (s.opts.discriminator && n.discriminator)
      return;
    const a = r, o = e.let("valid", !1), i = e.let("passing", null), c = e.name("_valid");
    t.setParams({ passing: i }), e.block(l), t.result(o, () => t.reset(), () => t.error(!0));
    function l() {
      a.forEach((u, d) => {
        let p;
        (0, dA.alwaysValidSchema)(s, u) ? e.var(c, !0) : p = t.subschema({
          keyword: "oneOf",
          schemaProp: d,
          compositeRule: !0
        }, c), d > 0 && e.if((0, ni._)`${c} && ${o}`).assign(o, !1).assign(i, (0, ni._)`[${i}, ${d}]`).else(), e.if(c, () => {
          e.assign(o, !0), e.assign(i, d), p && t.mergeEvaluated(p, ni.Name);
        });
      });
    }
  }
};
Vd.default = hA;
var qd = {};
Object.defineProperty(qd, "__esModule", { value: !0 });
const pA = B, mA = {
  keyword: "allOf",
  schemaType: "array",
  code(t) {
    const { gen: e, schema: r, it: n } = t;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    const s = e.name("valid");
    r.forEach((a, o) => {
      if ((0, pA.alwaysValidSchema)(n, a))
        return;
      const i = t.subschema({ keyword: "allOf", schemaProp: o }, s);
      t.ok(s), t.mergeEvaluated(i);
    });
  }
};
qd.default = mA;
var Bd = {};
Object.defineProperty(Bd, "__esModule", { value: !0 });
const Ni = _e, l$ = B, gA = {
  message: ({ params: t }) => (0, Ni.str)`must match "${t.ifClause}" schema`,
  params: ({ params: t }) => (0, Ni._)`{failingKeyword: ${t.ifClause}}`
}, yA = {
  keyword: "if",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  error: gA,
  code(t) {
    const { gen: e, parentSchema: r, it: n } = t;
    r.then === void 0 && r.else === void 0 && (0, l$.checkStrictMode)(n, '"if" without "then" and "else" is ignored');
    const s = rm(n, "then"), a = rm(n, "else");
    if (!s && !a)
      return;
    const o = e.let("valid", !0), i = e.name("_valid");
    if (c(), t.reset(), s && a) {
      const u = e.let("ifClause");
      t.setParams({ ifClause: u }), e.if(i, l("then", u), l("else", u));
    } else s ? e.if(i, l("then")) : e.if((0, Ni.not)(i), l("else"));
    t.pass(o, () => t.error(!0));
    function c() {
      const u = t.subschema({
        keyword: "if",
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }, i);
      t.mergeEvaluated(u);
    }
    function l(u, d) {
      return () => {
        const p = t.subschema({ keyword: u }, i);
        e.assign(o, i), t.mergeValidEvaluated(p, o), d ? e.assign(d, (0, Ni._)`${u}`) : t.setParams({ ifClause: u });
      };
    }
  }
};
function rm(t, e) {
  const r = t.schema[e];
  return r !== void 0 && !(0, l$.alwaysValidSchema)(t, r);
}
Bd.default = yA;
var Kd = {};
Object.defineProperty(Kd, "__esModule", { value: !0 });
const _A = B, $A = {
  keyword: ["then", "else"],
  schemaType: ["object", "boolean"],
  code({ keyword: t, parentSchema: e, it: r }) {
    e.if === void 0 && (0, _A.checkStrictMode)(r, `"${t}" without "if" is ignored`);
  }
};
Kd.default = $A;
Object.defineProperty(Cd, "__esModule", { value: !0 });
const wA = Es, vA = jd, bA = Ss, EA = Md, SA = Dd, RA = cc, PA = xd, OA = lc, kA = Ld, IA = Fd, AA = zd, TA = Ud, NA = Vd, CA = qd, jA = Bd, MA = Kd;
function DA(t = !1) {
  const e = [
    // any
    AA.default,
    TA.default,
    NA.default,
    CA.default,
    jA.default,
    MA.default,
    // object
    PA.default,
    OA.default,
    RA.default,
    kA.default,
    IA.default
  ];
  return t ? e.push(vA.default, EA.default) : e.push(wA.default, bA.default), e.push(SA.default), e;
}
Cd.default = DA;
var Gd = {}, Rs = {};
Object.defineProperty(Rs, "__esModule", { value: !0 });
Rs.dynamicAnchor = void 0;
const bl = _e, xA = Ut, nm = Et, LA = Mr, FA = {
  keyword: "$dynamicAnchor",
  schemaType: "string",
  code: (t) => u$(t, t.schema)
};
function u$(t, e) {
  const { gen: r, it: n } = t;
  n.schemaEnv.root.dynamicAnchors[e] = !0;
  const s = (0, bl._)`${xA.default.dynamicAnchors}${(0, bl.getProperty)(e)}`, a = n.errSchemaPath === "#" ? n.validateName : zA(t);
  r.if((0, bl._)`!${s}`, () => r.assign(s, a));
}
Rs.dynamicAnchor = u$;
function zA(t) {
  const { schemaEnv: e, schema: r, self: n } = t.it, { root: s, baseId: a, localRefs: o, meta: i } = e.root, { schemaId: c } = n.opts, l = new nm.SchemaEnv({ schema: r, schemaId: c, root: s, baseId: a, localRefs: o, meta: i });
  return nm.compileSchema.call(n, l), (0, LA.getValidate)(t, l);
}
Rs.default = FA;
var Ps = {};
Object.defineProperty(Ps, "__esModule", { value: !0 });
Ps.dynamicRef = void 0;
const sm = _e, UA = Ut, am = Mr, VA = {
  keyword: "$dynamicRef",
  schemaType: "string",
  code: (t) => d$(t, t.schema)
};
function d$(t, e) {
  const { gen: r, keyword: n, it: s } = t;
  if (e[0] !== "#")
    throw new Error(`"${n}" only supports hash fragment reference`);
  const a = e.slice(1);
  if (s.allErrors)
    o();
  else {
    const c = r.let("valid", !1);
    o(c), t.ok(c);
  }
  function o(c) {
    if (s.schemaEnv.root.dynamicAnchors[a]) {
      const l = r.let("_v", (0, sm._)`${UA.default.dynamicAnchors}${(0, sm.getProperty)(a)}`);
      r.if(l, i(l, c), i(s.validateName, c));
    } else
      i(s.validateName, c)();
  }
  function i(c, l) {
    return l ? () => r.block(() => {
      (0, am.callRef)(t, c), r.let(l, !0);
    }) : () => (0, am.callRef)(t, c);
  }
}
Ps.dynamicRef = d$;
Ps.default = VA;
var Wd = {};
Object.defineProperty(Wd, "__esModule", { value: !0 });
const qA = Rs, BA = B, KA = {
  keyword: "$recursiveAnchor",
  schemaType: "boolean",
  code(t) {
    t.schema ? (0, qA.dynamicAnchor)(t, "") : (0, BA.checkStrictMode)(t.it, "$recursiveAnchor: false is ignored");
  }
};
Wd.default = KA;
var Hd = {};
Object.defineProperty(Hd, "__esModule", { value: !0 });
const GA = Ps, WA = {
  keyword: "$recursiveRef",
  schemaType: "string",
  code: (t) => (0, GA.dynamicRef)(t, t.schema)
};
Hd.default = WA;
Object.defineProperty(Gd, "__esModule", { value: !0 });
const HA = Rs, ZA = Ps, JA = Wd, XA = Hd, YA = [HA.default, ZA.default, JA.default, XA.default];
Gd.default = YA;
var Zd = {}, Jd = {};
Object.defineProperty(Jd, "__esModule", { value: !0 });
const om = cc, QA = {
  keyword: "dependentRequired",
  type: "object",
  schemaType: "object",
  error: om.error,
  code: (t) => (0, om.validatePropertyDeps)(t)
};
Jd.default = QA;
var Xd = {};
Object.defineProperty(Xd, "__esModule", { value: !0 });
const eT = cc, tT = {
  keyword: "dependentSchemas",
  type: "object",
  schemaType: "object",
  code: (t) => (0, eT.validateSchemaDeps)(t)
};
Xd.default = tT;
var Yd = {};
Object.defineProperty(Yd, "__esModule", { value: !0 });
const rT = B, nT = {
  keyword: ["maxContains", "minContains"],
  type: "array",
  schemaType: "number",
  code({ keyword: t, parentSchema: e, it: r }) {
    e.contains === void 0 && (0, rT.checkStrictMode)(r, `"${t}" without "contains" is ignored`);
  }
};
Yd.default = nT;
Object.defineProperty(Zd, "__esModule", { value: !0 });
const sT = Jd, aT = Xd, oT = Yd, iT = [sT.default, aT.default, oT.default];
Zd.default = iT;
var Qd = {}, ef = {};
Object.defineProperty(ef, "__esModule", { value: !0 });
const Zr = _e, im = B, cT = Ut, lT = {
  message: "must NOT have unevaluated properties",
  params: ({ params: t }) => (0, Zr._)`{unevaluatedProperty: ${t.unevaluatedProperty}}`
}, uT = {
  keyword: "unevaluatedProperties",
  type: "object",
  schemaType: ["boolean", "object"],
  trackErrors: !0,
  error: lT,
  code(t) {
    const { gen: e, schema: r, data: n, errsCount: s, it: a } = t;
    if (!s)
      throw new Error("ajv implementation error");
    const { allErrors: o, props: i } = a;
    i instanceof Zr.Name ? e.if((0, Zr._)`${i} !== true`, () => e.forIn("key", n, (d) => e.if(l(i, d), () => c(d)))) : i !== !0 && e.forIn("key", n, (d) => i === void 0 ? c(d) : e.if(u(i, d), () => c(d))), a.props = !0, t.ok((0, Zr._)`${s} === ${cT.default.errors}`);
    function c(d) {
      if (r === !1) {
        t.setParams({ unevaluatedProperty: d }), t.error(), o || e.break();
        return;
      }
      if (!(0, im.alwaysValidSchema)(a, r)) {
        const p = e.name("valid");
        t.subschema({
          keyword: "unevaluatedProperties",
          dataProp: d,
          dataPropType: im.Type.Str
        }, p), o || e.if((0, Zr.not)(p), () => e.break());
      }
    }
    function l(d, p) {
      return (0, Zr._)`!${d} || !${d}[${p}]`;
    }
    function u(d, p) {
      const h = [];
      for (const _ in d)
        d[_] === !0 && h.push((0, Zr._)`${p} !== ${_}`);
      return (0, Zr.and)(...h);
    }
  }
};
ef.default = uT;
var tf = {};
Object.defineProperty(tf, "__esModule", { value: !0 });
const En = _e, cm = B, dT = {
  message: ({ params: { len: t } }) => (0, En.str)`must NOT have more than ${t} items`,
  params: ({ params: { len: t } }) => (0, En._)`{limit: ${t}}`
}, fT = {
  keyword: "unevaluatedItems",
  type: "array",
  schemaType: ["boolean", "object"],
  error: dT,
  code(t) {
    const { gen: e, schema: r, data: n, it: s } = t, a = s.items || 0;
    if (a === !0)
      return;
    const o = e.const("len", (0, En._)`${n}.length`);
    if (r === !1)
      t.setParams({ len: a }), t.fail((0, En._)`${o} > ${a}`);
    else if (typeof r == "object" && !(0, cm.alwaysValidSchema)(s, r)) {
      const c = e.var("valid", (0, En._)`${o} <= ${a}`);
      e.if((0, En.not)(c), () => i(c, a)), t.ok(c);
    }
    s.items = !0;
    function i(c, l) {
      e.forRange("i", l, o, (u) => {
        t.subschema({ keyword: "unevaluatedItems", dataProp: u, dataPropType: cm.Type.Num }, c), s.allErrors || e.if((0, En.not)(c), () => e.break());
      });
    }
  }
};
tf.default = fT;
Object.defineProperty(Qd, "__esModule", { value: !0 });
const hT = ef, pT = tf, mT = [hT.default, pT.default];
Qd.default = mT;
var rf = {}, nf = {};
Object.defineProperty(nf, "__esModule", { value: !0 });
const Ve = _e, gT = {
  message: ({ schemaCode: t }) => (0, Ve.str)`must match format "${t}"`,
  params: ({ schemaCode: t }) => (0, Ve._)`{format: ${t}}`
}, yT = {
  keyword: "format",
  type: ["number", "string"],
  schemaType: "string",
  $data: !0,
  error: gT,
  code(t, e) {
    const { gen: r, data: n, $data: s, schema: a, schemaCode: o, it: i } = t, { opts: c, errSchemaPath: l, schemaEnv: u, self: d } = i;
    if (!c.validateFormats)
      return;
    s ? p() : h();
    function p() {
      const _ = r.scopeValue("formats", {
        ref: d.formats,
        code: c.code.formats
      }), y = r.const("fDef", (0, Ve._)`${_}[${o}]`), $ = r.let("fType"), g = r.let("format");
      r.if((0, Ve._)`typeof ${y} == "object" && !(${y} instanceof RegExp)`, () => r.assign($, (0, Ve._)`${y}.type || "string"`).assign(g, (0, Ve._)`${y}.validate`), () => r.assign($, (0, Ve._)`"string"`).assign(g, y)), t.fail$data((0, Ve.or)(w(), E()));
      function w() {
        return c.strictSchema === !1 ? Ve.nil : (0, Ve._)`${o} && !${g}`;
      }
      function E() {
        const P = u.$async ? (0, Ve._)`(${y}.async ? await ${g}(${n}) : ${g}(${n}))` : (0, Ve._)`${g}(${n})`, I = (0, Ve._)`(typeof ${g} == "function" ? ${P} : ${g}.test(${n}))`;
        return (0, Ve._)`${g} && ${g} !== true && ${$} === ${e} && !${I}`;
      }
    }
    function h() {
      const _ = d.formats[a];
      if (!_) {
        w();
        return;
      }
      if (_ === !0)
        return;
      const [y, $, g] = E(_);
      y === e && t.pass(P());
      function w() {
        if (c.strictSchema === !1) {
          d.logger.warn(I());
          return;
        }
        throw new Error(I());
        function I() {
          return `unknown format "${a}" ignored in schema at path "${l}"`;
        }
      }
      function E(I) {
        const D = I instanceof RegExp ? (0, Ve.regexpCode)(I) : c.code.formats ? (0, Ve._)`${c.code.formats}${(0, Ve.getProperty)(a)}` : void 0, z = r.scopeValue("formats", { key: a, ref: I, code: D });
        return typeof I == "object" && !(I instanceof RegExp) ? [I.type || "string", I.validate, (0, Ve._)`${z}.validate`] : ["string", I, z];
      }
      function P() {
        if (typeof _ == "object" && !(_ instanceof RegExp) && _.async) {
          if (!u.$async)
            throw new Error("async format in sync schema");
          return (0, Ve._)`await ${g}(${n})`;
        }
        return typeof $ == "function" ? (0, Ve._)`${g}(${n})` : (0, Ve._)`${g}.test(${n})`;
      }
    }
  }
};
nf.default = yT;
Object.defineProperty(rf, "__esModule", { value: !0 });
const _T = nf, $T = [_T.default];
rf.default = $T;
var $s = {};
Object.defineProperty($s, "__esModule", { value: !0 });
$s.contentVocabulary = $s.metadataVocabulary = void 0;
$s.metadataVocabulary = [
  "title",
  "description",
  "default",
  "deprecated",
  "readOnly",
  "writeOnly",
  "examples"
];
$s.contentVocabulary = [
  "contentMediaType",
  "contentEncoding",
  "contentSchema"
];
Object.defineProperty(_d, "__esModule", { value: !0 });
const wT = $d, vT = vd, bT = Cd, ET = Gd, ST = Zd, RT = Qd, PT = rf, lm = $s, OT = [
  ET.default,
  wT.default,
  vT.default,
  (0, bT.default)(!0),
  PT.default,
  lm.metadataVocabulary,
  lm.contentVocabulary,
  ST.default,
  RT.default
];
_d.default = OT;
var sf = {}, uc = {};
Object.defineProperty(uc, "__esModule", { value: !0 });
uc.DiscrError = void 0;
var um;
(function(t) {
  t.Tag = "tag", t.Mapping = "mapping";
})(um || (uc.DiscrError = um = {}));
Object.defineProperty(sf, "__esModule", { value: !0 });
const Jn = _e, du = uc, dm = Et, kT = bs, IT = B, AT = {
  message: ({ params: { discrError: t, tagName: e } }) => t === du.DiscrError.Tag ? `tag "${e}" must be string` : `value of tag "${e}" must be in oneOf`,
  params: ({ params: { discrError: t, tag: e, tagName: r } }) => (0, Jn._)`{error: ${t}, tag: ${r}, tagValue: ${e}}`
}, TT = {
  keyword: "discriminator",
  type: "object",
  schemaType: "object",
  error: AT,
  code(t) {
    const { gen: e, data: r, schema: n, parentSchema: s, it: a } = t, { oneOf: o } = s;
    if (!a.opts.discriminator)
      throw new Error("discriminator: requires discriminator option");
    const i = n.propertyName;
    if (typeof i != "string")
      throw new Error("discriminator: requires propertyName");
    if (n.mapping)
      throw new Error("discriminator: mapping is not supported");
    if (!o)
      throw new Error("discriminator: requires oneOf keyword");
    const c = e.let("valid", !1), l = e.const("tag", (0, Jn._)`${r}${(0, Jn.getProperty)(i)}`);
    e.if((0, Jn._)`typeof ${l} == "string"`, () => u(), () => t.error(!1, { discrError: du.DiscrError.Tag, tag: l, tagName: i })), t.ok(c);
    function u() {
      const h = p();
      e.if(!1);
      for (const _ in h)
        e.elseIf((0, Jn._)`${l} === ${_}`), e.assign(c, d(h[_]));
      e.else(), t.error(!1, { discrError: du.DiscrError.Mapping, tag: l, tagName: i }), e.endIf();
    }
    function d(h) {
      const _ = e.name("valid"), y = t.subschema({ keyword: "oneOf", schemaProp: h }, _);
      return t.mergeEvaluated(y, Jn.Name), _;
    }
    function p() {
      var h;
      const _ = {}, y = g(s);
      let $ = !0;
      for (let P = 0; P < o.length; P++) {
        let I = o[P];
        if (I != null && I.$ref && !(0, IT.schemaHasRulesButRef)(I, a.self.RULES)) {
          const z = I.$ref;
          if (I = dm.resolveRef.call(a.self, a.schemaEnv.root, a.baseId, z), I instanceof dm.SchemaEnv && (I = I.schema), I === void 0)
            throw new kT.default(a.opts.uriResolver, a.baseId, z);
        }
        const D = (h = I == null ? void 0 : I.properties) === null || h === void 0 ? void 0 : h[i];
        if (typeof D != "object")
          throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${i}"`);
        $ = $ && (y || g(I)), w(D, P);
      }
      if (!$)
        throw new Error(`discriminator: "${i}" must be required`);
      return _;
      function g({ required: P }) {
        return Array.isArray(P) && P.includes(i);
      }
      function w(P, I) {
        if (P.const)
          E(P.const, I);
        else if (P.enum)
          for (const D of P.enum)
            E(D, I);
        else
          throw new Error(`discriminator: "properties/${i}" must have "const" or "enum"`);
      }
      function E(P, I) {
        if (typeof P != "string" || P in _)
          throw new Error(`discriminator: "${i}" values must be unique strings`);
        _[P] = I;
      }
    }
  }
};
sf.default = TT;
var af = {};
const NT = "https://json-schema.org/draft/2020-12/schema", CT = "https://json-schema.org/draft/2020-12/schema", jT = {
  "https://json-schema.org/draft/2020-12/vocab/core": !0,
  "https://json-schema.org/draft/2020-12/vocab/applicator": !0,
  "https://json-schema.org/draft/2020-12/vocab/unevaluated": !0,
  "https://json-schema.org/draft/2020-12/vocab/validation": !0,
  "https://json-schema.org/draft/2020-12/vocab/meta-data": !0,
  "https://json-schema.org/draft/2020-12/vocab/format-annotation": !0,
  "https://json-schema.org/draft/2020-12/vocab/content": !0
}, MT = "meta", DT = "Core and Validation specifications meta-schema", xT = [
  {
    $ref: "meta/core"
  },
  {
    $ref: "meta/applicator"
  },
  {
    $ref: "meta/unevaluated"
  },
  {
    $ref: "meta/validation"
  },
  {
    $ref: "meta/meta-data"
  },
  {
    $ref: "meta/format-annotation"
  },
  {
    $ref: "meta/content"
  }
], LT = [
  "object",
  "boolean"
], FT = "This meta-schema also defines keywords that have appeared in previous drafts in order to prevent incompatible extensions as they remain in common use.", zT = {
  definitions: {
    $comment: '"definitions" has been replaced by "$defs".',
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    deprecated: !0,
    default: {}
  },
  dependencies: {
    $comment: '"dependencies" has been split and replaced by "dependentSchemas" and "dependentRequired" in order to serve their differing semantics.',
    type: "object",
    additionalProperties: {
      anyOf: [
        {
          $dynamicRef: "#meta"
        },
        {
          $ref: "meta/validation#/$defs/stringArray"
        }
      ]
    },
    deprecated: !0,
    default: {}
  },
  $recursiveAnchor: {
    $comment: '"$recursiveAnchor" has been replaced by "$dynamicAnchor".',
    $ref: "meta/core#/$defs/anchorString",
    deprecated: !0
  },
  $recursiveRef: {
    $comment: '"$recursiveRef" has been replaced by "$dynamicRef".',
    $ref: "meta/core#/$defs/uriReferenceString",
    deprecated: !0
  }
}, UT = {
  $schema: NT,
  $id: CT,
  $vocabulary: jT,
  $dynamicAnchor: MT,
  title: DT,
  allOf: xT,
  type: LT,
  $comment: FT,
  properties: zT
}, VT = "https://json-schema.org/draft/2020-12/schema", qT = "https://json-schema.org/draft/2020-12/meta/applicator", BT = {
  "https://json-schema.org/draft/2020-12/vocab/applicator": !0
}, KT = "meta", GT = "Applicator vocabulary meta-schema", WT = [
  "object",
  "boolean"
], HT = {
  prefixItems: {
    $ref: "#/$defs/schemaArray"
  },
  items: {
    $dynamicRef: "#meta"
  },
  contains: {
    $dynamicRef: "#meta"
  },
  additionalProperties: {
    $dynamicRef: "#meta"
  },
  properties: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    default: {}
  },
  patternProperties: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    propertyNames: {
      format: "regex"
    },
    default: {}
  },
  dependentSchemas: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    default: {}
  },
  propertyNames: {
    $dynamicRef: "#meta"
  },
  if: {
    $dynamicRef: "#meta"
  },
  then: {
    $dynamicRef: "#meta"
  },
  else: {
    $dynamicRef: "#meta"
  },
  allOf: {
    $ref: "#/$defs/schemaArray"
  },
  anyOf: {
    $ref: "#/$defs/schemaArray"
  },
  oneOf: {
    $ref: "#/$defs/schemaArray"
  },
  not: {
    $dynamicRef: "#meta"
  }
}, ZT = {
  schemaArray: {
    type: "array",
    minItems: 1,
    items: {
      $dynamicRef: "#meta"
    }
  }
}, JT = {
  $schema: VT,
  $id: qT,
  $vocabulary: BT,
  $dynamicAnchor: KT,
  title: GT,
  type: WT,
  properties: HT,
  $defs: ZT
}, XT = "https://json-schema.org/draft/2020-12/schema", YT = "https://json-schema.org/draft/2020-12/meta/unevaluated", QT = {
  "https://json-schema.org/draft/2020-12/vocab/unevaluated": !0
}, eN = "meta", tN = "Unevaluated applicator vocabulary meta-schema", rN = [
  "object",
  "boolean"
], nN = {
  unevaluatedItems: {
    $dynamicRef: "#meta"
  },
  unevaluatedProperties: {
    $dynamicRef: "#meta"
  }
}, sN = {
  $schema: XT,
  $id: YT,
  $vocabulary: QT,
  $dynamicAnchor: eN,
  title: tN,
  type: rN,
  properties: nN
}, aN = "https://json-schema.org/draft/2020-12/schema", oN = "https://json-schema.org/draft/2020-12/meta/content", iN = {
  "https://json-schema.org/draft/2020-12/vocab/content": !0
}, cN = "meta", lN = "Content vocabulary meta-schema", uN = [
  "object",
  "boolean"
], dN = {
  contentEncoding: {
    type: "string"
  },
  contentMediaType: {
    type: "string"
  },
  contentSchema: {
    $dynamicRef: "#meta"
  }
}, fN = {
  $schema: aN,
  $id: oN,
  $vocabulary: iN,
  $dynamicAnchor: cN,
  title: lN,
  type: uN,
  properties: dN
}, hN = "https://json-schema.org/draft/2020-12/schema", pN = "https://json-schema.org/draft/2020-12/meta/core", mN = {
  "https://json-schema.org/draft/2020-12/vocab/core": !0
}, gN = "meta", yN = "Core vocabulary meta-schema", _N = [
  "object",
  "boolean"
], $N = {
  $id: {
    $ref: "#/$defs/uriReferenceString",
    $comment: "Non-empty fragments not allowed.",
    pattern: "^[^#]*#?$"
  },
  $schema: {
    $ref: "#/$defs/uriString"
  },
  $ref: {
    $ref: "#/$defs/uriReferenceString"
  },
  $anchor: {
    $ref: "#/$defs/anchorString"
  },
  $dynamicRef: {
    $ref: "#/$defs/uriReferenceString"
  },
  $dynamicAnchor: {
    $ref: "#/$defs/anchorString"
  },
  $vocabulary: {
    type: "object",
    propertyNames: {
      $ref: "#/$defs/uriString"
    },
    additionalProperties: {
      type: "boolean"
    }
  },
  $comment: {
    type: "string"
  },
  $defs: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    }
  }
}, wN = {
  anchorString: {
    type: "string",
    pattern: "^[A-Za-z_][-A-Za-z0-9._]*$"
  },
  uriString: {
    type: "string",
    format: "uri"
  },
  uriReferenceString: {
    type: "string",
    format: "uri-reference"
  }
}, vN = {
  $schema: hN,
  $id: pN,
  $vocabulary: mN,
  $dynamicAnchor: gN,
  title: yN,
  type: _N,
  properties: $N,
  $defs: wN
}, bN = "https://json-schema.org/draft/2020-12/schema", EN = "https://json-schema.org/draft/2020-12/meta/format-annotation", SN = {
  "https://json-schema.org/draft/2020-12/vocab/format-annotation": !0
}, RN = "meta", PN = "Format vocabulary meta-schema for annotation results", ON = [
  "object",
  "boolean"
], kN = {
  format: {
    type: "string"
  }
}, IN = {
  $schema: bN,
  $id: EN,
  $vocabulary: SN,
  $dynamicAnchor: RN,
  title: PN,
  type: ON,
  properties: kN
}, AN = "https://json-schema.org/draft/2020-12/schema", TN = "https://json-schema.org/draft/2020-12/meta/meta-data", NN = {
  "https://json-schema.org/draft/2020-12/vocab/meta-data": !0
}, CN = "meta", jN = "Meta-data vocabulary meta-schema", MN = [
  "object",
  "boolean"
], DN = {
  title: {
    type: "string"
  },
  description: {
    type: "string"
  },
  default: !0,
  deprecated: {
    type: "boolean",
    default: !1
  },
  readOnly: {
    type: "boolean",
    default: !1
  },
  writeOnly: {
    type: "boolean",
    default: !1
  },
  examples: {
    type: "array",
    items: !0
  }
}, xN = {
  $schema: AN,
  $id: TN,
  $vocabulary: NN,
  $dynamicAnchor: CN,
  title: jN,
  type: MN,
  properties: DN
}, LN = "https://json-schema.org/draft/2020-12/schema", FN = "https://json-schema.org/draft/2020-12/meta/validation", zN = {
  "https://json-schema.org/draft/2020-12/vocab/validation": !0
}, UN = "meta", VN = "Validation vocabulary meta-schema", qN = [
  "object",
  "boolean"
], BN = {
  type: {
    anyOf: [
      {
        $ref: "#/$defs/simpleTypes"
      },
      {
        type: "array",
        items: {
          $ref: "#/$defs/simpleTypes"
        },
        minItems: 1,
        uniqueItems: !0
      }
    ]
  },
  const: !0,
  enum: {
    type: "array",
    items: !0
  },
  multipleOf: {
    type: "number",
    exclusiveMinimum: 0
  },
  maximum: {
    type: "number"
  },
  exclusiveMaximum: {
    type: "number"
  },
  minimum: {
    type: "number"
  },
  exclusiveMinimum: {
    type: "number"
  },
  maxLength: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minLength: {
    $ref: "#/$defs/nonNegativeIntegerDefault0"
  },
  pattern: {
    type: "string",
    format: "regex"
  },
  maxItems: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minItems: {
    $ref: "#/$defs/nonNegativeIntegerDefault0"
  },
  uniqueItems: {
    type: "boolean",
    default: !1
  },
  maxContains: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minContains: {
    $ref: "#/$defs/nonNegativeInteger",
    default: 1
  },
  maxProperties: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minProperties: {
    $ref: "#/$defs/nonNegativeIntegerDefault0"
  },
  required: {
    $ref: "#/$defs/stringArray"
  },
  dependentRequired: {
    type: "object",
    additionalProperties: {
      $ref: "#/$defs/stringArray"
    }
  }
}, KN = {
  nonNegativeInteger: {
    type: "integer",
    minimum: 0
  },
  nonNegativeIntegerDefault0: {
    $ref: "#/$defs/nonNegativeInteger",
    default: 0
  },
  simpleTypes: {
    enum: [
      "array",
      "boolean",
      "integer",
      "null",
      "number",
      "object",
      "string"
    ]
  },
  stringArray: {
    type: "array",
    items: {
      type: "string"
    },
    uniqueItems: !0,
    default: []
  }
}, GN = {
  $schema: LN,
  $id: FN,
  $vocabulary: zN,
  $dynamicAnchor: UN,
  title: VN,
  type: qN,
  properties: BN,
  $defs: KN
};
Object.defineProperty(af, "__esModule", { value: !0 });
const WN = UT, HN = JT, ZN = sN, JN = fN, XN = vN, YN = IN, QN = xN, eC = GN, tC = ["/properties"];
function rC(t) {
  return [
    WN,
    HN,
    ZN,
    JN,
    XN,
    e(this, YN),
    QN,
    e(this, eC)
  ].forEach((r) => this.addMetaSchema(r, void 0, !1)), this;
  function e(r, n) {
    return t ? r.$dataMetaSchema(n, tC) : n;
  }
}
af.default = rC;
(function(t, e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.MissingRefError = e.ValidationError = e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = e.Ajv2020 = void 0;
  const r = h_, n = _d, s = sf, a = af, o = "https://json-schema.org/draft/2020-12/schema";
  class i extends r.default {
    constructor(h = {}) {
      super({
        ...h,
        dynamicRef: !0,
        next: !0,
        unevaluated: !0
      });
    }
    _addVocabularies() {
      super._addVocabularies(), n.default.forEach((h) => this.addVocabulary(h)), this.opts.discriminator && this.addKeyword(s.default);
    }
    _addDefaultMetaSchema() {
      super._addDefaultMetaSchema();
      const { $data: h, meta: _ } = this.opts;
      _ && (a.default.call(this, h), this.refs["http://json-schema.org/schema"] = o);
    }
    defaultMeta() {
      return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(o) ? o : void 0);
    }
  }
  e.Ajv2020 = i, t.exports = e = i, t.exports.Ajv2020 = i, Object.defineProperty(e, "__esModule", { value: !0 }), e.default = i;
  var c = or;
  Object.defineProperty(e, "KeywordCxt", { enumerable: !0, get: function() {
    return c.KeywordCxt;
  } });
  var l = _e;
  Object.defineProperty(e, "_", { enumerable: !0, get: function() {
    return l._;
  } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
    return l.str;
  } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
    return l.stringify;
  } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
    return l.nil;
  } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
    return l.Name;
  } }), Object.defineProperty(e, "CodeGen", { enumerable: !0, get: function() {
    return l.CodeGen;
  } });
  var u = Va;
  Object.defineProperty(e, "ValidationError", { enumerable: !0, get: function() {
    return u.default;
  } });
  var d = bs;
  Object.defineProperty(e, "MissingRefError", { enumerable: !0, get: function() {
    return d.default;
  } });
})(su, su.exports);
var nC = su.exports, fu = { exports: {} }, f$ = {};
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.formatNames = t.fastFormats = t.fullFormats = void 0;
  function e(V, Q) {
    return { validate: V, compare: Q };
  }
  t.fullFormats = {
    // date: http://tools.ietf.org/html/rfc3339#section-5.6
    date: e(a, o),
    // date-time: http://tools.ietf.org/html/rfc3339#section-5.6
    time: e(c(!0), l),
    "date-time": e(p(!0), h),
    "iso-time": e(c(), u),
    "iso-date-time": e(p(), _),
    // duration: https://tools.ietf.org/html/rfc3339#appendix-A
    duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
    uri: g,
    "uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
    // uri-template: https://tools.ietf.org/html/rfc6570
    "uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
    // For the source: https://gist.github.com/dperini/729294
    // For test cases: https://mathiasbynens.be/demo/url-regex
    url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
    email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
    hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
    // optimized https://www.safaribooksonline.com/library/view/regular-expressions-cookbook/9780596802837/ch07s16.html
    ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
    ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
    regex: fe,
    // uuid: http://tools.ietf.org/html/rfc4122
    uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
    // JSON-pointer: https://tools.ietf.org/html/rfc6901
    // uri fragment: https://tools.ietf.org/html/rfc3986#appendix-A
    "json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
    "json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
    // relative JSON-pointer: http://tools.ietf.org/html/draft-luff-relative-json-pointer-00
    "relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
    // the following formats are used by the openapi specification: https://spec.openapis.org/oas/v3.0.0#data-types
    // byte: https://github.com/miguelmota/is-base64
    byte: E,
    // signed 32 bit integer
    int32: { type: "number", validate: D },
    // signed 64 bit integer
    int64: { type: "number", validate: z },
    // C-type float
    float: { type: "number", validate: ue },
    // C-type double
    double: { type: "number", validate: ue },
    // hint to the UI to hide input strings
    password: !0,
    // unchecked string payload
    binary: !0
  }, t.fastFormats = {
    ...t.fullFormats,
    date: e(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, o),
    time: e(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, l),
    "date-time": e(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, h),
    "iso-time": e(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, u),
    "iso-date-time": e(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, _),
    // uri: https://github.com/mafintosh/is-my-json-valid/blob/master/formats.js
    uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
    "uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
    // email (sources from jsen validator):
    // http://stackoverflow.com/questions/201323/using-a-regular-expression-to-validate-an-email-address#answer-8829363
    // http://www.w3.org/TR/html5/forms.html#valid-e-mail-address (search for 'wilful violation')
    email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
  }, t.formatNames = Object.keys(t.fullFormats);
  function r(V) {
    return V % 4 === 0 && (V % 100 !== 0 || V % 400 === 0);
  }
  const n = /^(\d\d\d\d)-(\d\d)-(\d\d)$/, s = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function a(V) {
    const Q = n.exec(V);
    if (!Q)
      return !1;
    const ce = +Q[1], C = +Q[2], F = +Q[3];
    return C >= 1 && C <= 12 && F >= 1 && F <= (C === 2 && r(ce) ? 29 : s[C]);
  }
  function o(V, Q) {
    if (V && Q)
      return V > Q ? 1 : V < Q ? -1 : 0;
  }
  const i = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
  function c(V) {
    return function(ce) {
      const C = i.exec(ce);
      if (!C)
        return !1;
      const F = +C[1], Z = +C[2], K = +C[3], re = C[4], W = C[5] === "-" ? -1 : 1, O = +(C[6] || 0), v = +(C[7] || 0);
      if (O > 23 || v > 59 || V && !re)
        return !1;
      if (F <= 23 && Z <= 59 && K < 60)
        return !0;
      const R = Z - v * W, b = F - O * W - (R < 0 ? 1 : 0);
      return (b === 23 || b === -1) && (R === 59 || R === -1) && K < 61;
    };
  }
  function l(V, Q) {
    if (!(V && Q))
      return;
    const ce = (/* @__PURE__ */ new Date("2020-01-01T" + V)).valueOf(), C = (/* @__PURE__ */ new Date("2020-01-01T" + Q)).valueOf();
    if (ce && C)
      return ce - C;
  }
  function u(V, Q) {
    if (!(V && Q))
      return;
    const ce = i.exec(V), C = i.exec(Q);
    if (ce && C)
      return V = ce[1] + ce[2] + ce[3], Q = C[1] + C[2] + C[3], V > Q ? 1 : V < Q ? -1 : 0;
  }
  const d = /t|\s/i;
  function p(V) {
    const Q = c(V);
    return function(C) {
      const F = C.split(d);
      return F.length === 2 && a(F[0]) && Q(F[1]);
    };
  }
  function h(V, Q) {
    if (!(V && Q))
      return;
    const ce = new Date(V).valueOf(), C = new Date(Q).valueOf();
    if (ce && C)
      return ce - C;
  }
  function _(V, Q) {
    if (!(V && Q))
      return;
    const [ce, C] = V.split(d), [F, Z] = Q.split(d), K = o(ce, F);
    if (K !== void 0)
      return K || l(C, Z);
  }
  const y = /\/|:/, $ = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;
  function g(V) {
    return y.test(V) && $.test(V);
  }
  const w = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm;
  function E(V) {
    return w.lastIndex = 0, w.test(V);
  }
  const P = -2147483648, I = 2 ** 31 - 1;
  function D(V) {
    return Number.isInteger(V) && V <= I && V >= P;
  }
  function z(V) {
    return Number.isInteger(V);
  }
  function ue() {
    return !0;
  }
  const ne = /[^\\]\\Z/;
  function fe(V) {
    if (ne.test(V))
      return !1;
    try {
      return new RegExp(V), !0;
    } catch {
      return !1;
    }
  }
})(f$);
var h$ = {}, hu = { exports: {} }, p$ = {}, Sr = {}, hn = {}, Ba = {}, ve = {}, Ca = {};
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.regexpCode = t.getEsmExportName = t.getProperty = t.safeStringify = t.stringify = t.strConcat = t.addCodeArg = t.str = t._ = t.nil = t._Code = t.Name = t.IDENTIFIER = t._CodeOrName = void 0;
  class e {
  }
  t._CodeOrName = e, t.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
  class r extends e {
    constructor(w) {
      if (super(), !t.IDENTIFIER.test(w))
        throw new Error("CodeGen: name must be a valid identifier");
      this.str = w;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      return !1;
    }
    get names() {
      return { [this.str]: 1 };
    }
  }
  t.Name = r;
  class n extends e {
    constructor(w) {
      super(), this._items = typeof w == "string" ? [w] : w;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      if (this._items.length > 1)
        return !1;
      const w = this._items[0];
      return w === "" || w === '""';
    }
    get str() {
      var w;
      return (w = this._str) !== null && w !== void 0 ? w : this._str = this._items.reduce((E, P) => `${E}${P}`, "");
    }
    get names() {
      var w;
      return (w = this._names) !== null && w !== void 0 ? w : this._names = this._items.reduce((E, P) => (P instanceof r && (E[P.str] = (E[P.str] || 0) + 1), E), {});
    }
  }
  t._Code = n, t.nil = new n("");
  function s(g, ...w) {
    const E = [g[0]];
    let P = 0;
    for (; P < w.length; )
      i(E, w[P]), E.push(g[++P]);
    return new n(E);
  }
  t._ = s;
  const a = new n("+");
  function o(g, ...w) {
    const E = [h(g[0])];
    let P = 0;
    for (; P < w.length; )
      E.push(a), i(E, w[P]), E.push(a, h(g[++P]));
    return c(E), new n(E);
  }
  t.str = o;
  function i(g, w) {
    w instanceof n ? g.push(...w._items) : w instanceof r ? g.push(w) : g.push(d(w));
  }
  t.addCodeArg = i;
  function c(g) {
    let w = 1;
    for (; w < g.length - 1; ) {
      if (g[w] === a) {
        const E = l(g[w - 1], g[w + 1]);
        if (E !== void 0) {
          g.splice(w - 1, 3, E);
          continue;
        }
        g[w++] = "+";
      }
      w++;
    }
  }
  function l(g, w) {
    if (w === '""')
      return g;
    if (g === '""')
      return w;
    if (typeof g == "string")
      return w instanceof r || g[g.length - 1] !== '"' ? void 0 : typeof w != "string" ? `${g.slice(0, -1)}${w}"` : w[0] === '"' ? g.slice(0, -1) + w.slice(1) : void 0;
    if (typeof w == "string" && w[0] === '"' && !(g instanceof r))
      return `"${g}${w.slice(1)}`;
  }
  function u(g, w) {
    return w.emptyStr() ? g : g.emptyStr() ? w : o`${g}${w}`;
  }
  t.strConcat = u;
  function d(g) {
    return typeof g == "number" || typeof g == "boolean" || g === null ? g : h(Array.isArray(g) ? g.join(",") : g);
  }
  function p(g) {
    return new n(h(g));
  }
  t.stringify = p;
  function h(g) {
    return JSON.stringify(g).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  t.safeStringify = h;
  function _(g) {
    return typeof g == "string" && t.IDENTIFIER.test(g) ? new n(`.${g}`) : s`[${g}]`;
  }
  t.getProperty = _;
  function y(g) {
    if (typeof g == "string" && t.IDENTIFIER.test(g))
      return new n(`${g}`);
    throw new Error(`CodeGen: invalid export name: ${g}, use explicit $id name mapping`);
  }
  t.getEsmExportName = y;
  function $(g) {
    return new n(g.toString());
  }
  t.regexpCode = $;
})(Ca);
var pu = {};
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.ValueScope = t.ValueScopeName = t.Scope = t.varKinds = t.UsedValueState = void 0;
  const e = Ca;
  class r extends Error {
    constructor(l) {
      super(`CodeGen: "code" for ${l} not defined`), this.value = l.value;
    }
  }
  var n;
  (function(c) {
    c[c.Started = 0] = "Started", c[c.Completed = 1] = "Completed";
  })(n || (t.UsedValueState = n = {})), t.varKinds = {
    const: new e.Name("const"),
    let: new e.Name("let"),
    var: new e.Name("var")
  };
  class s {
    constructor({ prefixes: l, parent: u } = {}) {
      this._names = {}, this._prefixes = l, this._parent = u;
    }
    toName(l) {
      return l instanceof e.Name ? l : this.name(l);
    }
    name(l) {
      return new e.Name(this._newName(l));
    }
    _newName(l) {
      const u = this._names[l] || this._nameGroup(l);
      return `${l}${u.index++}`;
    }
    _nameGroup(l) {
      var u, d;
      if (!((d = (u = this._parent) === null || u === void 0 ? void 0 : u._prefixes) === null || d === void 0) && d.has(l) || this._prefixes && !this._prefixes.has(l))
        throw new Error(`CodeGen: prefix "${l}" is not allowed in this scope`);
      return this._names[l] = { prefix: l, index: 0 };
    }
  }
  t.Scope = s;
  class a extends e.Name {
    constructor(l, u) {
      super(u), this.prefix = l;
    }
    setValue(l, { property: u, itemIndex: d }) {
      this.value = l, this.scopePath = (0, e._)`.${new e.Name(u)}[${d}]`;
    }
  }
  t.ValueScopeName = a;
  const o = (0, e._)`\n`;
  class i extends s {
    constructor(l) {
      super(l), this._values = {}, this._scope = l.scope, this.opts = { ...l, _n: l.lines ? o : e.nil };
    }
    get() {
      return this._scope;
    }
    name(l) {
      return new a(l, this._newName(l));
    }
    value(l, u) {
      var d;
      if (u.ref === void 0)
        throw new Error("CodeGen: ref must be passed in value");
      const p = this.toName(l), { prefix: h } = p, _ = (d = u.key) !== null && d !== void 0 ? d : u.ref;
      let y = this._values[h];
      if (y) {
        const w = y.get(_);
        if (w)
          return w;
      } else
        y = this._values[h] = /* @__PURE__ */ new Map();
      y.set(_, p);
      const $ = this._scope[h] || (this._scope[h] = []), g = $.length;
      return $[g] = u.ref, p.setValue(u, { property: h, itemIndex: g }), p;
    }
    getValue(l, u) {
      const d = this._values[l];
      if (d)
        return d.get(u);
    }
    scopeRefs(l, u = this._values) {
      return this._reduceValues(u, (d) => {
        if (d.scopePath === void 0)
          throw new Error(`CodeGen: name "${d}" has no value`);
        return (0, e._)`${l}${d.scopePath}`;
      });
    }
    scopeCode(l = this._values, u, d) {
      return this._reduceValues(l, (p) => {
        if (p.value === void 0)
          throw new Error(`CodeGen: name "${p}" has no value`);
        return p.value.code;
      }, u, d);
    }
    _reduceValues(l, u, d = {}, p) {
      let h = e.nil;
      for (const _ in l) {
        const y = l[_];
        if (!y)
          continue;
        const $ = d[_] = d[_] || /* @__PURE__ */ new Map();
        y.forEach((g) => {
          if ($.has(g))
            return;
          $.set(g, n.Started);
          let w = u(g);
          if (w) {
            const E = this.opts.es5 ? t.varKinds.var : t.varKinds.const;
            h = (0, e._)`${h}${E} ${g} = ${w};${this.opts._n}`;
          } else if (w = p == null ? void 0 : p(g))
            h = (0, e._)`${h}${w}${this.opts._n}`;
          else
            throw new r(g);
          $.set(g, n.Completed);
        });
      }
      return h;
    }
  }
  t.ValueScope = i;
})(pu);
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.or = t.and = t.not = t.CodeGen = t.operators = t.varKinds = t.ValueScopeName = t.ValueScope = t.Scope = t.Name = t.regexpCode = t.stringify = t.getProperty = t.nil = t.strConcat = t.str = t._ = void 0;
  const e = Ca, r = pu;
  var n = Ca;
  Object.defineProperty(t, "_", { enumerable: !0, get: function() {
    return n._;
  } }), Object.defineProperty(t, "str", { enumerable: !0, get: function() {
    return n.str;
  } }), Object.defineProperty(t, "strConcat", { enumerable: !0, get: function() {
    return n.strConcat;
  } }), Object.defineProperty(t, "nil", { enumerable: !0, get: function() {
    return n.nil;
  } }), Object.defineProperty(t, "getProperty", { enumerable: !0, get: function() {
    return n.getProperty;
  } }), Object.defineProperty(t, "stringify", { enumerable: !0, get: function() {
    return n.stringify;
  } }), Object.defineProperty(t, "regexpCode", { enumerable: !0, get: function() {
    return n.regexpCode;
  } }), Object.defineProperty(t, "Name", { enumerable: !0, get: function() {
    return n.Name;
  } });
  var s = pu;
  Object.defineProperty(t, "Scope", { enumerable: !0, get: function() {
    return s.Scope;
  } }), Object.defineProperty(t, "ValueScope", { enumerable: !0, get: function() {
    return s.ValueScope;
  } }), Object.defineProperty(t, "ValueScopeName", { enumerable: !0, get: function() {
    return s.ValueScopeName;
  } }), Object.defineProperty(t, "varKinds", { enumerable: !0, get: function() {
    return s.varKinds;
  } }), t.operators = {
    GT: new e._Code(">"),
    GTE: new e._Code(">="),
    LT: new e._Code("<"),
    LTE: new e._Code("<="),
    EQ: new e._Code("==="),
    NEQ: new e._Code("!=="),
    NOT: new e._Code("!"),
    OR: new e._Code("||"),
    AND: new e._Code("&&"),
    ADD: new e._Code("+")
  };
  class a {
    optimizeNodes() {
      return this;
    }
    optimizeNames(f, m) {
      return this;
    }
  }
  class o extends a {
    constructor(f, m, S) {
      super(), this.varKind = f, this.name = m, this.rhs = S;
    }
    render({ es5: f, _n: m }) {
      const S = f ? r.varKinds.var : this.varKind, M = this.rhs === void 0 ? "" : ` = ${this.rhs}`;
      return `${S} ${this.name}${M};` + m;
    }
    optimizeNames(f, m) {
      if (f[this.name.str])
        return this.rhs && (this.rhs = C(this.rhs, f, m)), this;
    }
    get names() {
      return this.rhs instanceof e._CodeOrName ? this.rhs.names : {};
    }
  }
  class i extends a {
    constructor(f, m, S) {
      super(), this.lhs = f, this.rhs = m, this.sideEffects = S;
    }
    render({ _n: f }) {
      return `${this.lhs} = ${this.rhs};` + f;
    }
    optimizeNames(f, m) {
      if (!(this.lhs instanceof e.Name && !f[this.lhs.str] && !this.sideEffects))
        return this.rhs = C(this.rhs, f, m), this;
    }
    get names() {
      const f = this.lhs instanceof e.Name ? {} : { ...this.lhs.names };
      return ce(f, this.rhs);
    }
  }
  class c extends i {
    constructor(f, m, S, M) {
      super(f, S, M), this.op = m;
    }
    render({ _n: f }) {
      return `${this.lhs} ${this.op}= ${this.rhs};` + f;
    }
  }
  class l extends a {
    constructor(f) {
      super(), this.label = f, this.names = {};
    }
    render({ _n: f }) {
      return `${this.label}:` + f;
    }
  }
  class u extends a {
    constructor(f) {
      super(), this.label = f, this.names = {};
    }
    render({ _n: f }) {
      return `break${this.label ? ` ${this.label}` : ""};` + f;
    }
  }
  class d extends a {
    constructor(f) {
      super(), this.error = f;
    }
    render({ _n: f }) {
      return `throw ${this.error};` + f;
    }
    get names() {
      return this.error.names;
    }
  }
  class p extends a {
    constructor(f) {
      super(), this.code = f;
    }
    render({ _n: f }) {
      return `${this.code};` + f;
    }
    optimizeNodes() {
      return `${this.code}` ? this : void 0;
    }
    optimizeNames(f, m) {
      return this.code = C(this.code, f, m), this;
    }
    get names() {
      return this.code instanceof e._CodeOrName ? this.code.names : {};
    }
  }
  class h extends a {
    constructor(f = []) {
      super(), this.nodes = f;
    }
    render(f) {
      return this.nodes.reduce((m, S) => m + S.render(f), "");
    }
    optimizeNodes() {
      const { nodes: f } = this;
      let m = f.length;
      for (; m--; ) {
        const S = f[m].optimizeNodes();
        Array.isArray(S) ? f.splice(m, 1, ...S) : S ? f[m] = S : f.splice(m, 1);
      }
      return f.length > 0 ? this : void 0;
    }
    optimizeNames(f, m) {
      const { nodes: S } = this;
      let M = S.length;
      for (; M--; ) {
        const x = S[M];
        x.optimizeNames(f, m) || (F(f, x.names), S.splice(M, 1));
      }
      return S.length > 0 ? this : void 0;
    }
    get names() {
      return this.nodes.reduce((f, m) => Q(f, m.names), {});
    }
  }
  class _ extends h {
    render(f) {
      return "{" + f._n + super.render(f) + "}" + f._n;
    }
  }
  class y extends h {
  }
  class $ extends _ {
  }
  $.kind = "else";
  class g extends _ {
    constructor(f, m) {
      super(m), this.condition = f;
    }
    render(f) {
      let m = `if(${this.condition})` + super.render(f);
      return this.else && (m += "else " + this.else.render(f)), m;
    }
    optimizeNodes() {
      super.optimizeNodes();
      const f = this.condition;
      if (f === !0)
        return this.nodes;
      let m = this.else;
      if (m) {
        const S = m.optimizeNodes();
        m = this.else = Array.isArray(S) ? new $(S) : S;
      }
      if (m)
        return f === !1 ? m instanceof g ? m : m.nodes : this.nodes.length ? this : new g(Z(f), m instanceof g ? [m] : m.nodes);
      if (!(f === !1 || !this.nodes.length))
        return this;
    }
    optimizeNames(f, m) {
      var S;
      if (this.else = (S = this.else) === null || S === void 0 ? void 0 : S.optimizeNames(f, m), !!(super.optimizeNames(f, m) || this.else))
        return this.condition = C(this.condition, f, m), this;
    }
    get names() {
      const f = super.names;
      return ce(f, this.condition), this.else && Q(f, this.else.names), f;
    }
  }
  g.kind = "if";
  class w extends _ {
  }
  w.kind = "for";
  class E extends w {
    constructor(f) {
      super(), this.iteration = f;
    }
    render(f) {
      return `for(${this.iteration})` + super.render(f);
    }
    optimizeNames(f, m) {
      if (super.optimizeNames(f, m))
        return this.iteration = C(this.iteration, f, m), this;
    }
    get names() {
      return Q(super.names, this.iteration.names);
    }
  }
  class P extends w {
    constructor(f, m, S, M) {
      super(), this.varKind = f, this.name = m, this.from = S, this.to = M;
    }
    render(f) {
      const m = f.es5 ? r.varKinds.var : this.varKind, { name: S, from: M, to: x } = this;
      return `for(${m} ${S}=${M}; ${S}<${x}; ${S}++)` + super.render(f);
    }
    get names() {
      const f = ce(super.names, this.from);
      return ce(f, this.to);
    }
  }
  class I extends w {
    constructor(f, m, S, M) {
      super(), this.loop = f, this.varKind = m, this.name = S, this.iterable = M;
    }
    render(f) {
      return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(f);
    }
    optimizeNames(f, m) {
      if (super.optimizeNames(f, m))
        return this.iterable = C(this.iterable, f, m), this;
    }
    get names() {
      return Q(super.names, this.iterable.names);
    }
  }
  class D extends _ {
    constructor(f, m, S) {
      super(), this.name = f, this.args = m, this.async = S;
    }
    render(f) {
      return `${this.async ? "async " : ""}function ${this.name}(${this.args})` + super.render(f);
    }
  }
  D.kind = "func";
  class z extends h {
    render(f) {
      return "return " + super.render(f);
    }
  }
  z.kind = "return";
  class ue extends _ {
    render(f) {
      let m = "try" + super.render(f);
      return this.catch && (m += this.catch.render(f)), this.finally && (m += this.finally.render(f)), m;
    }
    optimizeNodes() {
      var f, m;
      return super.optimizeNodes(), (f = this.catch) === null || f === void 0 || f.optimizeNodes(), (m = this.finally) === null || m === void 0 || m.optimizeNodes(), this;
    }
    optimizeNames(f, m) {
      var S, M;
      return super.optimizeNames(f, m), (S = this.catch) === null || S === void 0 || S.optimizeNames(f, m), (M = this.finally) === null || M === void 0 || M.optimizeNames(f, m), this;
    }
    get names() {
      const f = super.names;
      return this.catch && Q(f, this.catch.names), this.finally && Q(f, this.finally.names), f;
    }
  }
  class ne extends _ {
    constructor(f) {
      super(), this.error = f;
    }
    render(f) {
      return `catch(${this.error})` + super.render(f);
    }
  }
  ne.kind = "catch";
  class fe extends _ {
    render(f) {
      return "finally" + super.render(f);
    }
  }
  fe.kind = "finally";
  class V {
    constructor(f, m = {}) {
      this._values = {}, this._blockStarts = [], this._constants = {}, this.opts = { ...m, _n: m.lines ? `
` : "" }, this._extScope = f, this._scope = new r.Scope({ parent: f }), this._nodes = [new y()];
    }
    toString() {
      return this._root.render(this.opts);
    }
    // returns unique name in the internal scope
    name(f) {
      return this._scope.name(f);
    }
    // reserves unique name in the external scope
    scopeName(f) {
      return this._extScope.name(f);
    }
    // reserves unique name in the external scope and assigns value to it
    scopeValue(f, m) {
      const S = this._extScope.value(f, m);
      return (this._values[S.prefix] || (this._values[S.prefix] = /* @__PURE__ */ new Set())).add(S), S;
    }
    getScopeValue(f, m) {
      return this._extScope.getValue(f, m);
    }
    // return code that assigns values in the external scope to the names that are used internally
    // (same names that were returned by gen.scopeName or gen.scopeValue)
    scopeRefs(f) {
      return this._extScope.scopeRefs(f, this._values);
    }
    scopeCode() {
      return this._extScope.scopeCode(this._values);
    }
    _def(f, m, S, M) {
      const x = this._scope.toName(m);
      return S !== void 0 && M && (this._constants[x.str] = S), this._leafNode(new o(f, x, S)), x;
    }
    // `const` declaration (`var` in es5 mode)
    const(f, m, S) {
      return this._def(r.varKinds.const, f, m, S);
    }
    // `let` declaration with optional assignment (`var` in es5 mode)
    let(f, m, S) {
      return this._def(r.varKinds.let, f, m, S);
    }
    // `var` declaration with optional assignment
    var(f, m, S) {
      return this._def(r.varKinds.var, f, m, S);
    }
    // assignment code
    assign(f, m, S) {
      return this._leafNode(new i(f, m, S));
    }
    // `+=` code
    add(f, m) {
      return this._leafNode(new c(f, t.operators.ADD, m));
    }
    // appends passed SafeExpr to code or executes Block
    code(f) {
      return typeof f == "function" ? f() : f !== e.nil && this._leafNode(new p(f)), this;
    }
    // returns code for object literal for the passed argument list of key-value pairs
    object(...f) {
      const m = ["{"];
      for (const [S, M] of f)
        m.length > 1 && m.push(","), m.push(S), (S !== M || this.opts.es5) && (m.push(":"), (0, e.addCodeArg)(m, M));
      return m.push("}"), new e._Code(m);
    }
    // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
    if(f, m, S) {
      if (this._blockNode(new g(f)), m && S)
        this.code(m).else().code(S).endIf();
      else if (m)
        this.code(m).endIf();
      else if (S)
        throw new Error('CodeGen: "else" body without "then" body');
      return this;
    }
    // `else if` clause - invalid without `if` or after `else` clauses
    elseIf(f) {
      return this._elseNode(new g(f));
    }
    // `else` clause - only valid after `if` or `else if` clauses
    else() {
      return this._elseNode(new $());
    }
    // end `if` statement (needed if gen.if was used only with condition)
    endIf() {
      return this._endBlockNode(g, $);
    }
    _for(f, m) {
      return this._blockNode(f), m && this.code(m).endFor(), this;
    }
    // a generic `for` clause (or statement if `forBody` is passed)
    for(f, m) {
      return this._for(new E(f), m);
    }
    // `for` statement for a range of values
    forRange(f, m, S, M, x = this.opts.es5 ? r.varKinds.var : r.varKinds.let) {
      const ee = this._scope.toName(f);
      return this._for(new P(x, ee, m, S), () => M(ee));
    }
    // `for-of` statement (in es5 mode replace with a normal for loop)
    forOf(f, m, S, M = r.varKinds.const) {
      const x = this._scope.toName(f);
      if (this.opts.es5) {
        const ee = m instanceof e.Name ? m : this.var("_arr", m);
        return this.forRange("_i", 0, (0, e._)`${ee}.length`, (J) => {
          this.var(x, (0, e._)`${ee}[${J}]`), S(x);
        });
      }
      return this._for(new I("of", M, x, m), () => S(x));
    }
    // `for-in` statement.
    // With option `ownProperties` replaced with a `for-of` loop for object keys
    forIn(f, m, S, M = this.opts.es5 ? r.varKinds.var : r.varKinds.const) {
      if (this.opts.ownProperties)
        return this.forOf(f, (0, e._)`Object.keys(${m})`, S);
      const x = this._scope.toName(f);
      return this._for(new I("in", M, x, m), () => S(x));
    }
    // end `for` loop
    endFor() {
      return this._endBlockNode(w);
    }
    // `label` statement
    label(f) {
      return this._leafNode(new l(f));
    }
    // `break` statement
    break(f) {
      return this._leafNode(new u(f));
    }
    // `return` statement
    return(f) {
      const m = new z();
      if (this._blockNode(m), this.code(f), m.nodes.length !== 1)
        throw new Error('CodeGen: "return" should have one node');
      return this._endBlockNode(z);
    }
    // `try` statement
    try(f, m, S) {
      if (!m && !S)
        throw new Error('CodeGen: "try" without "catch" and "finally"');
      const M = new ue();
      if (this._blockNode(M), this.code(f), m) {
        const x = this.name("e");
        this._currNode = M.catch = new ne(x), m(x);
      }
      return S && (this._currNode = M.finally = new fe(), this.code(S)), this._endBlockNode(ne, fe);
    }
    // `throw` statement
    throw(f) {
      return this._leafNode(new d(f));
    }
    // start self-balancing block
    block(f, m) {
      return this._blockStarts.push(this._nodes.length), f && this.code(f).endBlock(m), this;
    }
    // end the current self-balancing block
    endBlock(f) {
      const m = this._blockStarts.pop();
      if (m === void 0)
        throw new Error("CodeGen: not in self-balancing block");
      const S = this._nodes.length - m;
      if (S < 0 || f !== void 0 && S !== f)
        throw new Error(`CodeGen: wrong number of nodes: ${S} vs ${f} expected`);
      return this._nodes.length = m, this;
    }
    // `function` heading (or definition if funcBody is passed)
    func(f, m = e.nil, S, M) {
      return this._blockNode(new D(f, m, S)), M && this.code(M).endFunc(), this;
    }
    // end function definition
    endFunc() {
      return this._endBlockNode(D);
    }
    optimize(f = 1) {
      for (; f-- > 0; )
        this._root.optimizeNodes(), this._root.optimizeNames(this._root.names, this._constants);
    }
    _leafNode(f) {
      return this._currNode.nodes.push(f), this;
    }
    _blockNode(f) {
      this._currNode.nodes.push(f), this._nodes.push(f);
    }
    _endBlockNode(f, m) {
      const S = this._currNode;
      if (S instanceof f || m && S instanceof m)
        return this._nodes.pop(), this;
      throw new Error(`CodeGen: not in block "${m ? `${f.kind}/${m.kind}` : f.kind}"`);
    }
    _elseNode(f) {
      const m = this._currNode;
      if (!(m instanceof g))
        throw new Error('CodeGen: "else" without "if"');
      return this._currNode = m.else = f, this;
    }
    get _root() {
      return this._nodes[0];
    }
    get _currNode() {
      const f = this._nodes;
      return f[f.length - 1];
    }
    set _currNode(f) {
      const m = this._nodes;
      m[m.length - 1] = f;
    }
  }
  t.CodeGen = V;
  function Q(b, f) {
    for (const m in f)
      b[m] = (b[m] || 0) + (f[m] || 0);
    return b;
  }
  function ce(b, f) {
    return f instanceof e._CodeOrName ? Q(b, f.names) : b;
  }
  function C(b, f, m) {
    if (b instanceof e.Name)
      return S(b);
    if (!M(b))
      return b;
    return new e._Code(b._items.reduce((x, ee) => (ee instanceof e.Name && (ee = S(ee)), ee instanceof e._Code ? x.push(...ee._items) : x.push(ee), x), []));
    function S(x) {
      const ee = m[x.str];
      return ee === void 0 || f[x.str] !== 1 ? x : (delete f[x.str], ee);
    }
    function M(x) {
      return x instanceof e._Code && x._items.some((ee) => ee instanceof e.Name && f[ee.str] === 1 && m[ee.str] !== void 0);
    }
  }
  function F(b, f) {
    for (const m in f)
      b[m] = (b[m] || 0) - (f[m] || 0);
  }
  function Z(b) {
    return typeof b == "boolean" || typeof b == "number" || b === null ? !b : (0, e._)`!${R(b)}`;
  }
  t.not = Z;
  const K = v(t.operators.AND);
  function re(...b) {
    return b.reduce(K);
  }
  t.and = re;
  const W = v(t.operators.OR);
  function O(...b) {
    return b.reduce(W);
  }
  t.or = O;
  function v(b) {
    return (f, m) => f === e.nil ? m : m === e.nil ? f : (0, e._)`${R(f)} ${b} ${R(m)}`;
  }
  function R(b) {
    return b instanceof e.Name ? b : (0, e._)`(${b})`;
  }
})(ve);
var G = {};
Object.defineProperty(G, "__esModule", { value: !0 });
G.checkStrictMode = G.getErrorPath = G.Type = G.useFunc = G.setEvaluated = G.evaluatedPropsToName = G.mergeEvaluated = G.eachItem = G.unescapeJsonPointer = G.escapeJsonPointer = G.escapeFragment = G.unescapeFragment = G.schemaRefOrVal = G.schemaHasRulesButRef = G.schemaHasRules = G.checkUnknownRules = G.alwaysValidSchema = G.toHash = void 0;
const Te = ve, sC = Ca;
function aC(t) {
  const e = {};
  for (const r of t)
    e[r] = !0;
  return e;
}
G.toHash = aC;
function oC(t, e) {
  return typeof e == "boolean" ? e : Object.keys(e).length === 0 ? !0 : (m$(t, e), !g$(e, t.self.RULES.all));
}
G.alwaysValidSchema = oC;
function m$(t, e = t.schema) {
  const { opts: r, self: n } = t;
  if (!r.strictSchema || typeof e == "boolean")
    return;
  const s = n.RULES.keywords;
  for (const a in e)
    s[a] || $$(t, `unknown keyword: "${a}"`);
}
G.checkUnknownRules = m$;
function g$(t, e) {
  if (typeof t == "boolean")
    return !t;
  for (const r in t)
    if (e[r])
      return !0;
  return !1;
}
G.schemaHasRules = g$;
function iC(t, e) {
  if (typeof t == "boolean")
    return !t;
  for (const r in t)
    if (r !== "$ref" && e.all[r])
      return !0;
  return !1;
}
G.schemaHasRulesButRef = iC;
function cC({ topSchemaRef: t, schemaPath: e }, r, n, s) {
  if (!s) {
    if (typeof r == "number" || typeof r == "boolean")
      return r;
    if (typeof r == "string")
      return (0, Te._)`${r}`;
  }
  return (0, Te._)`${t}${e}${(0, Te.getProperty)(n)}`;
}
G.schemaRefOrVal = cC;
function lC(t) {
  return y$(decodeURIComponent(t));
}
G.unescapeFragment = lC;
function uC(t) {
  return encodeURIComponent(of(t));
}
G.escapeFragment = uC;
function of(t) {
  return typeof t == "number" ? `${t}` : t.replace(/~/g, "~0").replace(/\//g, "~1");
}
G.escapeJsonPointer = of;
function y$(t) {
  return t.replace(/~1/g, "/").replace(/~0/g, "~");
}
G.unescapeJsonPointer = y$;
function dC(t, e) {
  if (Array.isArray(t))
    for (const r of t)
      e(r);
  else
    e(t);
}
G.eachItem = dC;
function fm({ mergeNames: t, mergeToName: e, mergeValues: r, resultToName: n }) {
  return (s, a, o, i) => {
    const c = o === void 0 ? a : o instanceof Te.Name ? (a instanceof Te.Name ? t(s, a, o) : e(s, a, o), o) : a instanceof Te.Name ? (e(s, o, a), a) : r(a, o);
    return i === Te.Name && !(c instanceof Te.Name) ? n(s, c) : c;
  };
}
G.mergeEvaluated = {
  props: fm({
    mergeNames: (t, e, r) => t.if((0, Te._)`${r} !== true && ${e} !== undefined`, () => {
      t.if((0, Te._)`${e} === true`, () => t.assign(r, !0), () => t.assign(r, (0, Te._)`${r} || {}`).code((0, Te._)`Object.assign(${r}, ${e})`));
    }),
    mergeToName: (t, e, r) => t.if((0, Te._)`${r} !== true`, () => {
      e === !0 ? t.assign(r, !0) : (t.assign(r, (0, Te._)`${r} || {}`), cf(t, r, e));
    }),
    mergeValues: (t, e) => t === !0 ? !0 : { ...t, ...e },
    resultToName: _$
  }),
  items: fm({
    mergeNames: (t, e, r) => t.if((0, Te._)`${r} !== true && ${e} !== undefined`, () => t.assign(r, (0, Te._)`${e} === true ? true : ${r} > ${e} ? ${r} : ${e}`)),
    mergeToName: (t, e, r) => t.if((0, Te._)`${r} !== true`, () => t.assign(r, e === !0 ? !0 : (0, Te._)`${r} > ${e} ? ${r} : ${e}`)),
    mergeValues: (t, e) => t === !0 ? !0 : Math.max(t, e),
    resultToName: (t, e) => t.var("items", e)
  })
};
function _$(t, e) {
  if (e === !0)
    return t.var("props", !0);
  const r = t.var("props", (0, Te._)`{}`);
  return e !== void 0 && cf(t, r, e), r;
}
G.evaluatedPropsToName = _$;
function cf(t, e, r) {
  Object.keys(r).forEach((n) => t.assign((0, Te._)`${e}${(0, Te.getProperty)(n)}`, !0));
}
G.setEvaluated = cf;
const hm = {};
function fC(t, e) {
  return t.scopeValue("func", {
    ref: e,
    code: hm[e.code] || (hm[e.code] = new sC._Code(e.code))
  });
}
G.useFunc = fC;
var mu;
(function(t) {
  t[t.Num = 0] = "Num", t[t.Str = 1] = "Str";
})(mu || (G.Type = mu = {}));
function hC(t, e, r) {
  if (t instanceof Te.Name) {
    const n = e === mu.Num;
    return r ? n ? (0, Te._)`"[" + ${t} + "]"` : (0, Te._)`"['" + ${t} + "']"` : n ? (0, Te._)`"/" + ${t}` : (0, Te._)`"/" + ${t}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
  }
  return r ? (0, Te.getProperty)(t).toString() : "/" + of(t);
}
G.getErrorPath = hC;
function $$(t, e, r = t.opts.strictSchema) {
  if (r) {
    if (e = `strict mode: ${e}`, r === !0)
      throw new Error(e);
    t.self.logger.warn(e);
  }
}
G.checkStrictMode = $$;
var vr = {};
Object.defineProperty(vr, "__esModule", { value: !0 });
const ht = ve, pC = {
  // validation function arguments
  data: new ht.Name("data"),
  // data passed to validation function
  // args passed from referencing schema
  valCxt: new ht.Name("valCxt"),
  // validation/data context - should not be used directly, it is destructured to the names below
  instancePath: new ht.Name("instancePath"),
  parentData: new ht.Name("parentData"),
  parentDataProperty: new ht.Name("parentDataProperty"),
  rootData: new ht.Name("rootData"),
  // root data - same as the data passed to the first/top validation function
  dynamicAnchors: new ht.Name("dynamicAnchors"),
  // used to support recursiveRef and dynamicRef
  // function scoped variables
  vErrors: new ht.Name("vErrors"),
  // null or array of validation errors
  errors: new ht.Name("errors"),
  // counter of validation errors
  this: new ht.Name("this"),
  // "globals"
  self: new ht.Name("self"),
  scope: new ht.Name("scope"),
  // JTD serialize/parse name for JSON string and position
  json: new ht.Name("json"),
  jsonPos: new ht.Name("jsonPos"),
  jsonLen: new ht.Name("jsonLen"),
  jsonPart: new ht.Name("jsonPart")
};
vr.default = pC;
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.extendErrors = t.resetErrorsCount = t.reportExtraError = t.reportError = t.keyword$DataError = t.keywordError = void 0;
  const e = ve, r = G, n = vr;
  t.keywordError = {
    message: ({ keyword: $ }) => (0, e.str)`must pass "${$}" keyword validation`
  }, t.keyword$DataError = {
    message: ({ keyword: $, schemaType: g }) => g ? (0, e.str)`"${$}" keyword must be ${g} ($data)` : (0, e.str)`"${$}" keyword is invalid ($data)`
  };
  function s($, g = t.keywordError, w, E) {
    const { it: P } = $, { gen: I, compositeRule: D, allErrors: z } = P, ue = d($, g, w);
    E ?? (D || z) ? c(I, ue) : l(P, (0, e._)`[${ue}]`);
  }
  t.reportError = s;
  function a($, g = t.keywordError, w) {
    const { it: E } = $, { gen: P, compositeRule: I, allErrors: D } = E, z = d($, g, w);
    c(P, z), I || D || l(E, n.default.vErrors);
  }
  t.reportExtraError = a;
  function o($, g) {
    $.assign(n.default.errors, g), $.if((0, e._)`${n.default.vErrors} !== null`, () => $.if(g, () => $.assign((0, e._)`${n.default.vErrors}.length`, g), () => $.assign(n.default.vErrors, null)));
  }
  t.resetErrorsCount = o;
  function i({ gen: $, keyword: g, schemaValue: w, data: E, errsCount: P, it: I }) {
    if (P === void 0)
      throw new Error("ajv implementation error");
    const D = $.name("err");
    $.forRange("i", P, n.default.errors, (z) => {
      $.const(D, (0, e._)`${n.default.vErrors}[${z}]`), $.if((0, e._)`${D}.instancePath === undefined`, () => $.assign((0, e._)`${D}.instancePath`, (0, e.strConcat)(n.default.instancePath, I.errorPath))), $.assign((0, e._)`${D}.schemaPath`, (0, e.str)`${I.errSchemaPath}/${g}`), I.opts.verbose && ($.assign((0, e._)`${D}.schema`, w), $.assign((0, e._)`${D}.data`, E));
    });
  }
  t.extendErrors = i;
  function c($, g) {
    const w = $.const("err", g);
    $.if((0, e._)`${n.default.vErrors} === null`, () => $.assign(n.default.vErrors, (0, e._)`[${w}]`), (0, e._)`${n.default.vErrors}.push(${w})`), $.code((0, e._)`${n.default.errors}++`);
  }
  function l($, g) {
    const { gen: w, validateName: E, schemaEnv: P } = $;
    P.$async ? w.throw((0, e._)`new ${$.ValidationError}(${g})`) : (w.assign((0, e._)`${E}.errors`, g), w.return(!1));
  }
  const u = {
    keyword: new e.Name("keyword"),
    schemaPath: new e.Name("schemaPath"),
    // also used in JTD errors
    params: new e.Name("params"),
    propertyName: new e.Name("propertyName"),
    message: new e.Name("message"),
    schema: new e.Name("schema"),
    parentSchema: new e.Name("parentSchema")
  };
  function d($, g, w) {
    const { createErrors: E } = $.it;
    return E === !1 ? (0, e._)`{}` : p($, g, w);
  }
  function p($, g, w = {}) {
    const { gen: E, it: P } = $, I = [
      h(P, w),
      _($, w)
    ];
    return y($, g, I), E.object(...I);
  }
  function h({ errorPath: $ }, { instancePath: g }) {
    const w = g ? (0, e.str)`${$}${(0, r.getErrorPath)(g, r.Type.Str)}` : $;
    return [n.default.instancePath, (0, e.strConcat)(n.default.instancePath, w)];
  }
  function _({ keyword: $, it: { errSchemaPath: g } }, { schemaPath: w, parentSchema: E }) {
    let P = E ? g : (0, e.str)`${g}/${$}`;
    return w && (P = (0, e.str)`${P}${(0, r.getErrorPath)(w, r.Type.Str)}`), [u.schemaPath, P];
  }
  function y($, { params: g, message: w }, E) {
    const { keyword: P, data: I, schemaValue: D, it: z } = $, { opts: ue, propertyName: ne, topSchemaRef: fe, schemaPath: V } = z;
    E.push([u.keyword, P], [u.params, typeof g == "function" ? g($) : g || (0, e._)`{}`]), ue.messages && E.push([u.message, typeof w == "function" ? w($) : w]), ue.verbose && E.push([u.schema, D], [u.parentSchema, (0, e._)`${fe}${V}`], [n.default.data, I]), ne && E.push([u.propertyName, ne]);
  }
})(Ba);
var pm;
function mC() {
  if (pm) return hn;
  pm = 1, Object.defineProperty(hn, "__esModule", { value: !0 }), hn.boolOrEmptySchema = hn.topBoolOrEmptySchema = void 0;
  const t = Ba, e = ve, r = vr, n = {
    message: "boolean schema is false"
  };
  function s(i) {
    const { gen: c, schema: l, validateName: u } = i;
    l === !1 ? o(i, !1) : typeof l == "object" && l.$async === !0 ? c.return(r.default.data) : (c.assign((0, e._)`${u}.errors`, null), c.return(!0));
  }
  hn.topBoolOrEmptySchema = s;
  function a(i, c) {
    const { gen: l, schema: u } = i;
    u === !1 ? (l.var(c, !1), o(i)) : l.var(c, !0);
  }
  hn.boolOrEmptySchema = a;
  function o(i, c) {
    const { gen: l, data: u } = i, d = {
      gen: l,
      keyword: "false schema",
      data: u,
      schema: !1,
      schemaCode: !1,
      schemaValue: !1,
      params: {},
      it: i
    };
    (0, t.reportError)(d, n, void 0, c);
  }
  return hn;
}
var Je = {}, Cn = {};
Object.defineProperty(Cn, "__esModule", { value: !0 });
Cn.getRules = Cn.isJSONType = void 0;
const gC = ["string", "number", "integer", "boolean", "null", "object", "array"], yC = new Set(gC);
function _C(t) {
  return typeof t == "string" && yC.has(t);
}
Cn.isJSONType = _C;
function $C() {
  const t = {
    number: { type: "number", rules: [] },
    string: { type: "string", rules: [] },
    array: { type: "array", rules: [] },
    object: { type: "object", rules: [] }
  };
  return {
    types: { ...t, integer: !0, boolean: !0, null: !0 },
    rules: [{ rules: [] }, t.number, t.string, t.array, t.object],
    post: { rules: [] },
    all: {},
    keywords: {}
  };
}
Cn.getRules = $C;
var Cr = {};
Object.defineProperty(Cr, "__esModule", { value: !0 });
Cr.shouldUseRule = Cr.shouldUseGroup = Cr.schemaHasRulesForType = void 0;
function wC({ schema: t, self: e }, r) {
  const n = e.RULES.types[r];
  return n && n !== !0 && w$(t, n);
}
Cr.schemaHasRulesForType = wC;
function w$(t, e) {
  return e.rules.some((r) => v$(t, r));
}
Cr.shouldUseGroup = w$;
function v$(t, e) {
  var r;
  return t[e.keyword] !== void 0 || ((r = e.definition.implements) === null || r === void 0 ? void 0 : r.some((n) => t[n] !== void 0));
}
Cr.shouldUseRule = v$;
Object.defineProperty(Je, "__esModule", { value: !0 });
Je.reportTypeError = Je.checkDataTypes = Je.checkDataType = Je.coerceAndCheckDataType = Je.getJSONTypes = Je.getSchemaTypes = Je.DataType = void 0;
const vC = Cn, bC = Cr, EC = Ba, we = ve, b$ = G;
var ds;
(function(t) {
  t[t.Correct = 0] = "Correct", t[t.Wrong = 1] = "Wrong";
})(ds || (Je.DataType = ds = {}));
function SC(t) {
  const e = E$(t.type);
  if (e.includes("null")) {
    if (t.nullable === !1)
      throw new Error("type: null contradicts nullable: false");
  } else {
    if (!e.length && t.nullable !== void 0)
      throw new Error('"nullable" cannot be used without "type"');
    t.nullable === !0 && e.push("null");
  }
  return e;
}
Je.getSchemaTypes = SC;
function E$(t) {
  const e = Array.isArray(t) ? t : t ? [t] : [];
  if (e.every(vC.isJSONType))
    return e;
  throw new Error("type must be JSONType or JSONType[]: " + e.join(","));
}
Je.getJSONTypes = E$;
function RC(t, e) {
  const { gen: r, data: n, opts: s } = t, a = PC(e, s.coerceTypes), o = e.length > 0 && !(a.length === 0 && e.length === 1 && (0, bC.schemaHasRulesForType)(t, e[0]));
  if (o) {
    const i = lf(e, n, s.strictNumbers, ds.Wrong);
    r.if(i, () => {
      a.length ? OC(t, e, a) : uf(t);
    });
  }
  return o;
}
Je.coerceAndCheckDataType = RC;
const S$ = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
function PC(t, e) {
  return e ? t.filter((r) => S$.has(r) || e === "array" && r === "array") : [];
}
function OC(t, e, r) {
  const { gen: n, data: s, opts: a } = t, o = n.let("dataType", (0, we._)`typeof ${s}`), i = n.let("coerced", (0, we._)`undefined`);
  a.coerceTypes === "array" && n.if((0, we._)`${o} == 'object' && Array.isArray(${s}) && ${s}.length == 1`, () => n.assign(s, (0, we._)`${s}[0]`).assign(o, (0, we._)`typeof ${s}`).if(lf(e, s, a.strictNumbers), () => n.assign(i, s))), n.if((0, we._)`${i} !== undefined`);
  for (const l of r)
    (S$.has(l) || l === "array" && a.coerceTypes === "array") && c(l);
  n.else(), uf(t), n.endIf(), n.if((0, we._)`${i} !== undefined`, () => {
    n.assign(s, i), kC(t, i);
  });
  function c(l) {
    switch (l) {
      case "string":
        n.elseIf((0, we._)`${o} == "number" || ${o} == "boolean"`).assign(i, (0, we._)`"" + ${s}`).elseIf((0, we._)`${s} === null`).assign(i, (0, we._)`""`);
        return;
      case "number":
        n.elseIf((0, we._)`${o} == "boolean" || ${s} === null
              || (${o} == "string" && ${s} && ${s} == +${s})`).assign(i, (0, we._)`+${s}`);
        return;
      case "integer":
        n.elseIf((0, we._)`${o} === "boolean" || ${s} === null
              || (${o} === "string" && ${s} && ${s} == +${s} && !(${s} % 1))`).assign(i, (0, we._)`+${s}`);
        return;
      case "boolean":
        n.elseIf((0, we._)`${s} === "false" || ${s} === 0 || ${s} === null`).assign(i, !1).elseIf((0, we._)`${s} === "true" || ${s} === 1`).assign(i, !0);
        return;
      case "null":
        n.elseIf((0, we._)`${s} === "" || ${s} === 0 || ${s} === false`), n.assign(i, null);
        return;
      case "array":
        n.elseIf((0, we._)`${o} === "string" || ${o} === "number"
              || ${o} === "boolean" || ${s} === null`).assign(i, (0, we._)`[${s}]`);
    }
  }
}
function kC({ gen: t, parentData: e, parentDataProperty: r }, n) {
  t.if((0, we._)`${e} !== undefined`, () => t.assign((0, we._)`${e}[${r}]`, n));
}
function gu(t, e, r, n = ds.Correct) {
  const s = n === ds.Correct ? we.operators.EQ : we.operators.NEQ;
  let a;
  switch (t) {
    case "null":
      return (0, we._)`${e} ${s} null`;
    case "array":
      a = (0, we._)`Array.isArray(${e})`;
      break;
    case "object":
      a = (0, we._)`${e} && typeof ${e} == "object" && !Array.isArray(${e})`;
      break;
    case "integer":
      a = o((0, we._)`!(${e} % 1) && !isNaN(${e})`);
      break;
    case "number":
      a = o();
      break;
    default:
      return (0, we._)`typeof ${e} ${s} ${t}`;
  }
  return n === ds.Correct ? a : (0, we.not)(a);
  function o(i = we.nil) {
    return (0, we.and)((0, we._)`typeof ${e} == "number"`, i, r ? (0, we._)`isFinite(${e})` : we.nil);
  }
}
Je.checkDataType = gu;
function lf(t, e, r, n) {
  if (t.length === 1)
    return gu(t[0], e, r, n);
  let s;
  const a = (0, b$.toHash)(t);
  if (a.array && a.object) {
    const o = (0, we._)`typeof ${e} != "object"`;
    s = a.null ? o : (0, we._)`!${e} || ${o}`, delete a.null, delete a.array, delete a.object;
  } else
    s = we.nil;
  a.number && delete a.integer;
  for (const o in a)
    s = (0, we.and)(s, gu(o, e, r, n));
  return s;
}
Je.checkDataTypes = lf;
const IC = {
  message: ({ schema: t }) => `must be ${t}`,
  params: ({ schema: t, schemaValue: e }) => typeof t == "string" ? (0, we._)`{type: ${t}}` : (0, we._)`{type: ${e}}`
};
function uf(t) {
  const e = AC(t);
  (0, EC.reportError)(e, IC);
}
Je.reportTypeError = uf;
function AC(t) {
  const { gen: e, data: r, schema: n } = t, s = (0, b$.schemaRefOrVal)(t, n, "type");
  return {
    gen: e,
    keyword: "type",
    data: r,
    schema: n.type,
    schemaCode: s,
    schemaValue: s,
    parentSchema: n,
    params: {},
    it: t
  };
}
var xs = {}, mm;
function TC() {
  if (mm) return xs;
  mm = 1, Object.defineProperty(xs, "__esModule", { value: !0 }), xs.assignDefaults = void 0;
  const t = ve, e = G;
  function r(s, a) {
    const { properties: o, items: i } = s.schema;
    if (a === "object" && o)
      for (const c in o)
        n(s, c, o[c].default);
    else a === "array" && Array.isArray(i) && i.forEach((c, l) => n(s, l, c.default));
  }
  xs.assignDefaults = r;
  function n(s, a, o) {
    const { gen: i, compositeRule: c, data: l, opts: u } = s;
    if (o === void 0)
      return;
    const d = (0, t._)`${l}${(0, t.getProperty)(a)}`;
    if (c) {
      (0, e.checkStrictMode)(s, `default is ignored for: ${d}`);
      return;
    }
    let p = (0, t._)`${d} === undefined`;
    u.useDefaults === "empty" && (p = (0, t._)`${p} || ${d} === null || ${d} === ""`), i.if(p, (0, t._)`${d} = ${(0, t.stringify)(o)}`);
  }
  return xs;
}
var Xt = {}, Re = {};
Object.defineProperty(Re, "__esModule", { value: !0 });
Re.validateUnion = Re.validateArray = Re.usePattern = Re.callValidateCode = Re.schemaProperties = Re.allSchemaProperties = Re.noPropertyInData = Re.propertyInData = Re.isOwnProperty = Re.hasPropFunc = Re.reportMissingProp = Re.checkMissingProp = Re.checkReportMissingProp = void 0;
const Ce = ve, df = G, Ur = vr, NC = G;
function CC(t, e) {
  const { gen: r, data: n, it: s } = t;
  r.if(hf(r, n, e, s.opts.ownProperties), () => {
    t.setParams({ missingProperty: (0, Ce._)`${e}` }, !0), t.error();
  });
}
Re.checkReportMissingProp = CC;
function jC({ gen: t, data: e, it: { opts: r } }, n, s) {
  return (0, Ce.or)(...n.map((a) => (0, Ce.and)(hf(t, e, a, r.ownProperties), (0, Ce._)`${s} = ${a}`)));
}
Re.checkMissingProp = jC;
function MC(t, e) {
  t.setParams({ missingProperty: e }, !0), t.error();
}
Re.reportMissingProp = MC;
function R$(t) {
  return t.scopeValue("func", {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    ref: Object.prototype.hasOwnProperty,
    code: (0, Ce._)`Object.prototype.hasOwnProperty`
  });
}
Re.hasPropFunc = R$;
function ff(t, e, r) {
  return (0, Ce._)`${R$(t)}.call(${e}, ${r})`;
}
Re.isOwnProperty = ff;
function DC(t, e, r, n) {
  const s = (0, Ce._)`${e}${(0, Ce.getProperty)(r)} !== undefined`;
  return n ? (0, Ce._)`${s} && ${ff(t, e, r)}` : s;
}
Re.propertyInData = DC;
function hf(t, e, r, n) {
  const s = (0, Ce._)`${e}${(0, Ce.getProperty)(r)} === undefined`;
  return n ? (0, Ce.or)(s, (0, Ce.not)(ff(t, e, r))) : s;
}
Re.noPropertyInData = hf;
function P$(t) {
  return t ? Object.keys(t).filter((e) => e !== "__proto__") : [];
}
Re.allSchemaProperties = P$;
function xC(t, e) {
  return P$(e).filter((r) => !(0, df.alwaysValidSchema)(t, e[r]));
}
Re.schemaProperties = xC;
function LC({ schemaCode: t, data: e, it: { gen: r, topSchemaRef: n, schemaPath: s, errorPath: a }, it: o }, i, c, l) {
  const u = l ? (0, Ce._)`${t}, ${e}, ${n}${s}` : e, d = [
    [Ur.default.instancePath, (0, Ce.strConcat)(Ur.default.instancePath, a)],
    [Ur.default.parentData, o.parentData],
    [Ur.default.parentDataProperty, o.parentDataProperty],
    [Ur.default.rootData, Ur.default.rootData]
  ];
  o.opts.dynamicRef && d.push([Ur.default.dynamicAnchors, Ur.default.dynamicAnchors]);
  const p = (0, Ce._)`${u}, ${r.object(...d)}`;
  return c !== Ce.nil ? (0, Ce._)`${i}.call(${c}, ${p})` : (0, Ce._)`${i}(${p})`;
}
Re.callValidateCode = LC;
const FC = (0, Ce._)`new RegExp`;
function zC({ gen: t, it: { opts: e } }, r) {
  const n = e.unicodeRegExp ? "u" : "", { regExp: s } = e.code, a = s(r, n);
  return t.scopeValue("pattern", {
    key: a.toString(),
    ref: a,
    code: (0, Ce._)`${s.code === "new RegExp" ? FC : (0, NC.useFunc)(t, s)}(${r}, ${n})`
  });
}
Re.usePattern = zC;
function UC(t) {
  const { gen: e, data: r, keyword: n, it: s } = t, a = e.name("valid");
  if (s.allErrors) {
    const i = e.let("valid", !0);
    return o(() => e.assign(i, !1)), i;
  }
  return e.var(a, !0), o(() => e.break()), a;
  function o(i) {
    const c = e.const("len", (0, Ce._)`${r}.length`);
    e.forRange("i", 0, c, (l) => {
      t.subschema({
        keyword: n,
        dataProp: l,
        dataPropType: df.Type.Num
      }, a), e.if((0, Ce.not)(a), i);
    });
  }
}
Re.validateArray = UC;
function VC(t) {
  const { gen: e, schema: r, keyword: n, it: s } = t;
  if (!Array.isArray(r))
    throw new Error("ajv implementation error");
  if (r.some((c) => (0, df.alwaysValidSchema)(s, c)) && !s.opts.unevaluated)
    return;
  const o = e.let("valid", !1), i = e.name("_valid");
  e.block(() => r.forEach((c, l) => {
    const u = t.subschema({
      keyword: n,
      schemaProp: l,
      compositeRule: !0
    }, i);
    e.assign(o, (0, Ce._)`${o} || ${i}`), t.mergeValidEvaluated(u, i) || e.if((0, Ce.not)(o));
  })), t.result(o, () => t.reset(), () => t.error(!0));
}
Re.validateUnion = VC;
var gm;
function qC() {
  if (gm) return Xt;
  gm = 1, Object.defineProperty(Xt, "__esModule", { value: !0 }), Xt.validateKeywordUsage = Xt.validSchemaType = Xt.funcKeywordCode = Xt.macroKeywordCode = void 0;
  const t = ve, e = vr, r = Re, n = Ba;
  function s(p, h) {
    const { gen: _, keyword: y, schema: $, parentSchema: g, it: w } = p, E = h.macro.call(w.self, $, g, w), P = l(_, y, E);
    w.opts.validateSchema !== !1 && w.self.validateSchema(E, !0);
    const I = _.name("valid");
    p.subschema({
      schema: E,
      schemaPath: t.nil,
      errSchemaPath: `${w.errSchemaPath}/${y}`,
      topSchemaRef: P,
      compositeRule: !0
    }, I), p.pass(I, () => p.error(!0));
  }
  Xt.macroKeywordCode = s;
  function a(p, h) {
    var _;
    const { gen: y, keyword: $, schema: g, parentSchema: w, $data: E, it: P } = p;
    c(P, h);
    const I = !E && h.compile ? h.compile.call(P.self, g, w, P) : h.validate, D = l(y, $, I), z = y.let("valid");
    p.block$data(z, ue), p.ok((_ = h.valid) !== null && _ !== void 0 ? _ : z);
    function ue() {
      if (h.errors === !1)
        V(), h.modifying && o(p), Q(() => p.error());
      else {
        const ce = h.async ? ne() : fe();
        h.modifying && o(p), Q(() => i(p, ce));
      }
    }
    function ne() {
      const ce = y.let("ruleErrs", null);
      return y.try(() => V((0, t._)`await `), (C) => y.assign(z, !1).if((0, t._)`${C} instanceof ${P.ValidationError}`, () => y.assign(ce, (0, t._)`${C}.errors`), () => y.throw(C))), ce;
    }
    function fe() {
      const ce = (0, t._)`${D}.errors`;
      return y.assign(ce, null), V(t.nil), ce;
    }
    function V(ce = h.async ? (0, t._)`await ` : t.nil) {
      const C = P.opts.passContext ? e.default.this : e.default.self, F = !("compile" in h && !E || h.schema === !1);
      y.assign(z, (0, t._)`${ce}${(0, r.callValidateCode)(p, D, C, F)}`, h.modifying);
    }
    function Q(ce) {
      var C;
      y.if((0, t.not)((C = h.valid) !== null && C !== void 0 ? C : z), ce);
    }
  }
  Xt.funcKeywordCode = a;
  function o(p) {
    const { gen: h, data: _, it: y } = p;
    h.if(y.parentData, () => h.assign(_, (0, t._)`${y.parentData}[${y.parentDataProperty}]`));
  }
  function i(p, h) {
    const { gen: _ } = p;
    _.if((0, t._)`Array.isArray(${h})`, () => {
      _.assign(e.default.vErrors, (0, t._)`${e.default.vErrors} === null ? ${h} : ${e.default.vErrors}.concat(${h})`).assign(e.default.errors, (0, t._)`${e.default.vErrors}.length`), (0, n.extendErrors)(p);
    }, () => p.error());
  }
  function c({ schemaEnv: p }, h) {
    if (h.async && !p.$async)
      throw new Error("async keyword in sync schema");
  }
  function l(p, h, _) {
    if (_ === void 0)
      throw new Error(`keyword "${h}" failed to compile`);
    return p.scopeValue("keyword", typeof _ == "function" ? { ref: _ } : { ref: _, code: (0, t.stringify)(_) });
  }
  function u(p, h, _ = !1) {
    return !h.length || h.some((y) => y === "array" ? Array.isArray(p) : y === "object" ? p && typeof p == "object" && !Array.isArray(p) : typeof p == y || _ && typeof p > "u");
  }
  Xt.validSchemaType = u;
  function d({ schema: p, opts: h, self: _, errSchemaPath: y }, $, g) {
    if (Array.isArray($.keyword) ? !$.keyword.includes(g) : $.keyword !== g)
      throw new Error("ajv implementation error");
    const w = $.dependencies;
    if (w != null && w.some((E) => !Object.prototype.hasOwnProperty.call(p, E)))
      throw new Error(`parent schema must have dependencies of ${g}: ${w.join(",")}`);
    if ($.validateSchema && !$.validateSchema(p[g])) {
      const P = `keyword "${g}" value is invalid at path "${y}": ` + _.errorsText($.validateSchema.errors);
      if (h.validateSchema === "log")
        _.logger.error(P);
      else
        throw new Error(P);
    }
  }
  return Xt.validateKeywordUsage = d, Xt;
}
var Rr = {}, ym;
function BC() {
  if (ym) return Rr;
  ym = 1, Object.defineProperty(Rr, "__esModule", { value: !0 }), Rr.extendSubschemaMode = Rr.extendSubschemaData = Rr.getSubschema = void 0;
  const t = ve, e = G;
  function r(a, { keyword: o, schemaProp: i, schema: c, schemaPath: l, errSchemaPath: u, topSchemaRef: d }) {
    if (o !== void 0 && c !== void 0)
      throw new Error('both "keyword" and "schema" passed, only one allowed');
    if (o !== void 0) {
      const p = a.schema[o];
      return i === void 0 ? {
        schema: p,
        schemaPath: (0, t._)`${a.schemaPath}${(0, t.getProperty)(o)}`,
        errSchemaPath: `${a.errSchemaPath}/${o}`
      } : {
        schema: p[i],
        schemaPath: (0, t._)`${a.schemaPath}${(0, t.getProperty)(o)}${(0, t.getProperty)(i)}`,
        errSchemaPath: `${a.errSchemaPath}/${o}/${(0, e.escapeFragment)(i)}`
      };
    }
    if (c !== void 0) {
      if (l === void 0 || u === void 0 || d === void 0)
        throw new Error('"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"');
      return {
        schema: c,
        schemaPath: l,
        topSchemaRef: d,
        errSchemaPath: u
      };
    }
    throw new Error('either "keyword" or "schema" must be passed');
  }
  Rr.getSubschema = r;
  function n(a, o, { dataProp: i, dataPropType: c, data: l, dataTypes: u, propertyName: d }) {
    if (l !== void 0 && i !== void 0)
      throw new Error('both "data" and "dataProp" passed, only one allowed');
    const { gen: p } = o;
    if (i !== void 0) {
      const { errorPath: _, dataPathArr: y, opts: $ } = o, g = p.let("data", (0, t._)`${o.data}${(0, t.getProperty)(i)}`, !0);
      h(g), a.errorPath = (0, t.str)`${_}${(0, e.getErrorPath)(i, c, $.jsPropertySyntax)}`, a.parentDataProperty = (0, t._)`${i}`, a.dataPathArr = [...y, a.parentDataProperty];
    }
    if (l !== void 0) {
      const _ = l instanceof t.Name ? l : p.let("data", l, !0);
      h(_), d !== void 0 && (a.propertyName = d);
    }
    u && (a.dataTypes = u);
    function h(_) {
      a.data = _, a.dataLevel = o.dataLevel + 1, a.dataTypes = [], o.definedProperties = /* @__PURE__ */ new Set(), a.parentData = o.data, a.dataNames = [...o.dataNames, _];
    }
  }
  Rr.extendSubschemaData = n;
  function s(a, { jtdDiscriminator: o, jtdMetadata: i, compositeRule: c, createErrors: l, allErrors: u }) {
    c !== void 0 && (a.compositeRule = c), l !== void 0 && (a.createErrors = l), u !== void 0 && (a.allErrors = u), a.jtdDiscriminator = o, a.jtdMetadata = i;
  }
  return Rr.extendSubschemaMode = s, Rr;
}
var it = {}, O$ = { exports: {} }, tn = O$.exports = function(t, e, r) {
  typeof e == "function" && (r = e, e = {}), r = e.cb || r;
  var n = typeof r == "function" ? r : r.pre || function() {
  }, s = r.post || function() {
  };
  si(e, n, s, t, "", t);
};
tn.keywords = {
  additionalItems: !0,
  items: !0,
  contains: !0,
  additionalProperties: !0,
  propertyNames: !0,
  not: !0,
  if: !0,
  then: !0,
  else: !0
};
tn.arrayKeywords = {
  items: !0,
  allOf: !0,
  anyOf: !0,
  oneOf: !0
};
tn.propsKeywords = {
  $defs: !0,
  definitions: !0,
  properties: !0,
  patternProperties: !0,
  dependencies: !0
};
tn.skipKeywords = {
  default: !0,
  enum: !0,
  const: !0,
  required: !0,
  maximum: !0,
  minimum: !0,
  exclusiveMaximum: !0,
  exclusiveMinimum: !0,
  multipleOf: !0,
  maxLength: !0,
  minLength: !0,
  pattern: !0,
  format: !0,
  maxItems: !0,
  minItems: !0,
  uniqueItems: !0,
  maxProperties: !0,
  minProperties: !0
};
function si(t, e, r, n, s, a, o, i, c, l) {
  if (n && typeof n == "object" && !Array.isArray(n)) {
    e(n, s, a, o, i, c, l);
    for (var u in n) {
      var d = n[u];
      if (Array.isArray(d)) {
        if (u in tn.arrayKeywords)
          for (var p = 0; p < d.length; p++)
            si(t, e, r, d[p], s + "/" + u + "/" + p, a, s, u, n, p);
      } else if (u in tn.propsKeywords) {
        if (d && typeof d == "object")
          for (var h in d)
            si(t, e, r, d[h], s + "/" + u + "/" + KC(h), a, s, u, n, h);
      } else (u in tn.keywords || t.allKeys && !(u in tn.skipKeywords)) && si(t, e, r, d, s + "/" + u, a, s, u, n);
    }
    r(n, s, a, o, i, c, l);
  }
}
function KC(t) {
  return t.replace(/~/g, "~0").replace(/\//g, "~1");
}
var GC = O$.exports;
Object.defineProperty(it, "__esModule", { value: !0 });
it.getSchemaRefs = it.resolveUrl = it.normalizeId = it._getFullPath = it.getFullPath = it.inlineRef = void 0;
const WC = G, HC = sc, ZC = GC, JC = /* @__PURE__ */ new Set([
  "type",
  "format",
  "pattern",
  "maxLength",
  "minLength",
  "maxProperties",
  "minProperties",
  "maxItems",
  "minItems",
  "maximum",
  "minimum",
  "uniqueItems",
  "multipleOf",
  "required",
  "enum",
  "const"
]);
function XC(t, e = !0) {
  return typeof t == "boolean" ? !0 : e === !0 ? !yu(t) : e ? k$(t) <= e : !1;
}
it.inlineRef = XC;
const YC = /* @__PURE__ */ new Set([
  "$ref",
  "$recursiveRef",
  "$recursiveAnchor",
  "$dynamicRef",
  "$dynamicAnchor"
]);
function yu(t) {
  for (const e in t) {
    if (YC.has(e))
      return !0;
    const r = t[e];
    if (Array.isArray(r) && r.some(yu) || typeof r == "object" && yu(r))
      return !0;
  }
  return !1;
}
function k$(t) {
  let e = 0;
  for (const r in t) {
    if (r === "$ref")
      return 1 / 0;
    if (e++, !JC.has(r) && (typeof t[r] == "object" && (0, WC.eachItem)(t[r], (n) => e += k$(n)), e === 1 / 0))
      return 1 / 0;
  }
  return e;
}
function I$(t, e = "", r) {
  r !== !1 && (e = fs(e));
  const n = t.parse(e);
  return A$(t, n);
}
it.getFullPath = I$;
function A$(t, e) {
  return t.serialize(e).split("#")[0] + "#";
}
it._getFullPath = A$;
const QC = /#\/?$/;
function fs(t) {
  return t ? t.replace(QC, "") : "";
}
it.normalizeId = fs;
function ej(t, e, r) {
  return r = fs(r), t.resolve(e, r);
}
it.resolveUrl = ej;
const tj = /^[a-z_][-a-z0-9._]*$/i;
function rj(t, e) {
  if (typeof t == "boolean")
    return {};
  const { schemaId: r, uriResolver: n } = this.opts, s = fs(t[r] || e), a = { "": s }, o = I$(n, s, !1), i = {}, c = /* @__PURE__ */ new Set();
  return ZC(t, { allKeys: !0 }, (d, p, h, _) => {
    if (_ === void 0)
      return;
    const y = o + p;
    let $ = a[_];
    typeof d[r] == "string" && ($ = g.call(this, d[r])), w.call(this, d.$anchor), w.call(this, d.$dynamicAnchor), a[p] = $;
    function g(E) {
      const P = this.opts.uriResolver.resolve;
      if (E = fs($ ? P($, E) : E), c.has(E))
        throw u(E);
      c.add(E);
      let I = this.refs[E];
      return typeof I == "string" && (I = this.refs[I]), typeof I == "object" ? l(d, I.schema, E) : E !== fs(y) && (E[0] === "#" ? (l(d, i[E], E), i[E] = d) : this.refs[E] = y), E;
    }
    function w(E) {
      if (typeof E == "string") {
        if (!tj.test(E))
          throw new Error(`invalid anchor "${E}"`);
        g.call(this, `#${E}`);
      }
    }
  }), i;
  function l(d, p, h) {
    if (p !== void 0 && !HC(d, p))
      throw u(h);
  }
  function u(d) {
    return new Error(`reference "${d}" resolves to more than one schema`);
  }
}
it.getSchemaRefs = rj;
var _m;
function dc() {
  if (_m) return Sr;
  _m = 1, Object.defineProperty(Sr, "__esModule", { value: !0 }), Sr.getData = Sr.KeywordCxt = Sr.validateFunctionCode = void 0;
  const t = mC(), e = Je, r = Cr, n = Je, s = TC(), a = qC(), o = BC(), i = ve, c = vr, l = it, u = G, d = Ba;
  function p(k) {
    if (I(k) && (z(k), P(k))) {
      $(k);
      return;
    }
    h(k, () => (0, t.topBoolOrEmptySchema)(k));
  }
  Sr.validateFunctionCode = p;
  function h({ gen: k, validateName: A, schema: L, schemaEnv: q, opts: te }, me) {
    te.code.es5 ? k.func(A, (0, i._)`${c.default.data}, ${c.default.valCxt}`, q.$async, () => {
      k.code((0, i._)`"use strict"; ${w(L, te)}`), y(k, te), k.code(me);
    }) : k.func(A, (0, i._)`${c.default.data}, ${_(te)}`, q.$async, () => k.code(w(L, te)).code(me));
  }
  function _(k) {
    return (0, i._)`{${c.default.instancePath}="", ${c.default.parentData}, ${c.default.parentDataProperty}, ${c.default.rootData}=${c.default.data}${k.dynamicRef ? (0, i._)`, ${c.default.dynamicAnchors}={}` : i.nil}}={}`;
  }
  function y(k, A) {
    k.if(c.default.valCxt, () => {
      k.var(c.default.instancePath, (0, i._)`${c.default.valCxt}.${c.default.instancePath}`), k.var(c.default.parentData, (0, i._)`${c.default.valCxt}.${c.default.parentData}`), k.var(c.default.parentDataProperty, (0, i._)`${c.default.valCxt}.${c.default.parentDataProperty}`), k.var(c.default.rootData, (0, i._)`${c.default.valCxt}.${c.default.rootData}`), A.dynamicRef && k.var(c.default.dynamicAnchors, (0, i._)`${c.default.valCxt}.${c.default.dynamicAnchors}`);
    }, () => {
      k.var(c.default.instancePath, (0, i._)`""`), k.var(c.default.parentData, (0, i._)`undefined`), k.var(c.default.parentDataProperty, (0, i._)`undefined`), k.var(c.default.rootData, c.default.data), A.dynamicRef && k.var(c.default.dynamicAnchors, (0, i._)`{}`);
    });
  }
  function $(k) {
    const { schema: A, opts: L, gen: q } = k;
    h(k, () => {
      L.$comment && A.$comment && ce(k), fe(k), q.let(c.default.vErrors, null), q.let(c.default.errors, 0), L.unevaluated && g(k), ue(k), C(k);
    });
  }
  function g(k) {
    const { gen: A, validateName: L } = k;
    k.evaluated = A.const("evaluated", (0, i._)`${L}.evaluated`), A.if((0, i._)`${k.evaluated}.dynamicProps`, () => A.assign((0, i._)`${k.evaluated}.props`, (0, i._)`undefined`)), A.if((0, i._)`${k.evaluated}.dynamicItems`, () => A.assign((0, i._)`${k.evaluated}.items`, (0, i._)`undefined`));
  }
  function w(k, A) {
    const L = typeof k == "object" && k[A.schemaId];
    return L && (A.code.source || A.code.process) ? (0, i._)`/*# sourceURL=${L} */` : i.nil;
  }
  function E(k, A) {
    if (I(k) && (z(k), P(k))) {
      D(k, A);
      return;
    }
    (0, t.boolOrEmptySchema)(k, A);
  }
  function P({ schema: k, self: A }) {
    if (typeof k == "boolean")
      return !k;
    for (const L in k)
      if (A.RULES.all[L])
        return !0;
    return !1;
  }
  function I(k) {
    return typeof k.schema != "boolean";
  }
  function D(k, A) {
    const { schema: L, gen: q, opts: te } = k;
    te.$comment && L.$comment && ce(k), V(k), Q(k);
    const me = q.const("_errs", c.default.errors);
    ue(k, me), q.var(A, (0, i._)`${me} === ${c.default.errors}`);
  }
  function z(k) {
    (0, u.checkUnknownRules)(k), ne(k);
  }
  function ue(k, A) {
    if (k.opts.jtd)
      return Z(k, [], !1, A);
    const L = (0, e.getSchemaTypes)(k.schema), q = (0, e.coerceAndCheckDataType)(k, L);
    Z(k, L, !q, A);
  }
  function ne(k) {
    const { schema: A, errSchemaPath: L, opts: q, self: te } = k;
    A.$ref && q.ignoreKeywordsWithRef && (0, u.schemaHasRulesButRef)(A, te.RULES) && te.logger.warn(`$ref: keywords ignored in schema at path "${L}"`);
  }
  function fe(k) {
    const { schema: A, opts: L } = k;
    A.default !== void 0 && L.useDefaults && L.strictSchema && (0, u.checkStrictMode)(k, "default is ignored in the schema root");
  }
  function V(k) {
    const A = k.schema[k.opts.schemaId];
    A && (k.baseId = (0, l.resolveUrl)(k.opts.uriResolver, k.baseId, A));
  }
  function Q(k) {
    if (k.schema.$async && !k.schemaEnv.$async)
      throw new Error("async schema in sync schema");
  }
  function ce({ gen: k, schemaEnv: A, schema: L, errSchemaPath: q, opts: te }) {
    const me = L.$comment;
    if (te.$comment === !0)
      k.code((0, i._)`${c.default.self}.logger.log(${me})`);
    else if (typeof te.$comment == "function") {
      const ze = (0, i.str)`${q}/$comment`, $t = k.scopeValue("root", { ref: A.root });
      k.code((0, i._)`${c.default.self}.opts.$comment(${me}, ${ze}, ${$t}.schema)`);
    }
  }
  function C(k) {
    const { gen: A, schemaEnv: L, validateName: q, ValidationError: te, opts: me } = k;
    L.$async ? A.if((0, i._)`${c.default.errors} === 0`, () => A.return(c.default.data), () => A.throw((0, i._)`new ${te}(${c.default.vErrors})`)) : (A.assign((0, i._)`${q}.errors`, c.default.vErrors), me.unevaluated && F(k), A.return((0, i._)`${c.default.errors} === 0`));
  }
  function F({ gen: k, evaluated: A, props: L, items: q }) {
    L instanceof i.Name && k.assign((0, i._)`${A}.props`, L), q instanceof i.Name && k.assign((0, i._)`${A}.items`, q);
  }
  function Z(k, A, L, q) {
    const { gen: te, schema: me, data: ze, allErrors: $t, opts: Ye, self: Qe } = k, { RULES: Ue } = Qe;
    if (me.$ref && (Ye.ignoreKeywordsWithRef || !(0, u.schemaHasRulesButRef)(me, Ue))) {
      te.block(() => M(k, "$ref", Ue.all.$ref.definition));
      return;
    }
    Ye.jtd || re(k, A), te.block(() => {
      for (const lt of Ue.rules)
        ur(lt);
      ur(Ue.post);
    });
    function ur(lt) {
      (0, r.shouldUseGroup)(me, lt) && (lt.type ? (te.if((0, n.checkDataType)(lt.type, ze, Ye.strictNumbers)), K(k, lt), A.length === 1 && A[0] === lt.type && L && (te.else(), (0, n.reportTypeError)(k)), te.endIf()) : K(k, lt), $t || te.if((0, i._)`${c.default.errors} === ${q || 0}`));
    }
  }
  function K(k, A) {
    const { gen: L, schema: q, opts: { useDefaults: te } } = k;
    te && (0, s.assignDefaults)(k, A.type), L.block(() => {
      for (const me of A.rules)
        (0, r.shouldUseRule)(q, me) && M(k, me.keyword, me.definition, A.type);
    });
  }
  function re(k, A) {
    k.schemaEnv.meta || !k.opts.strictTypes || (W(k, A), k.opts.allowUnionTypes || O(k, A), v(k, k.dataTypes));
  }
  function W(k, A) {
    if (A.length) {
      if (!k.dataTypes.length) {
        k.dataTypes = A;
        return;
      }
      A.forEach((L) => {
        b(k.dataTypes, L) || m(k, `type "${L}" not allowed by context "${k.dataTypes.join(",")}"`);
      }), f(k, A);
    }
  }
  function O(k, A) {
    A.length > 1 && !(A.length === 2 && A.includes("null")) && m(k, "use allowUnionTypes to allow union type keyword");
  }
  function v(k, A) {
    const L = k.self.RULES.all;
    for (const q in L) {
      const te = L[q];
      if (typeof te == "object" && (0, r.shouldUseRule)(k.schema, te)) {
        const { type: me } = te.definition;
        me.length && !me.some((ze) => R(A, ze)) && m(k, `missing type "${me.join(",")}" for keyword "${q}"`);
      }
    }
  }
  function R(k, A) {
    return k.includes(A) || A === "number" && k.includes("integer");
  }
  function b(k, A) {
    return k.includes(A) || A === "integer" && k.includes("number");
  }
  function f(k, A) {
    const L = [];
    for (const q of k.dataTypes)
      b(A, q) ? L.push(q) : A.includes("integer") && q === "number" && L.push("integer");
    k.dataTypes = L;
  }
  function m(k, A) {
    const L = k.schemaEnv.baseId + k.errSchemaPath;
    A += ` at "${L}" (strictTypes)`, (0, u.checkStrictMode)(k, A, k.opts.strictTypes);
  }
  class S {
    constructor(A, L, q) {
      if ((0, a.validateKeywordUsage)(A, L, q), this.gen = A.gen, this.allErrors = A.allErrors, this.keyword = q, this.data = A.data, this.schema = A.schema[q], this.$data = L.$data && A.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, u.schemaRefOrVal)(A, this.schema, q, this.$data), this.schemaType = L.schemaType, this.parentSchema = A.schema, this.params = {}, this.it = A, this.def = L, this.$data)
        this.schemaCode = A.gen.const("vSchema", J(this.$data, A));
      else if (this.schemaCode = this.schemaValue, !(0, a.validSchemaType)(this.schema, L.schemaType, L.allowUndefined))
        throw new Error(`${q} value must be ${JSON.stringify(L.schemaType)}`);
      ("code" in L ? L.trackErrors : L.errors !== !1) && (this.errsCount = A.gen.const("_errs", c.default.errors));
    }
    result(A, L, q) {
      this.failResult((0, i.not)(A), L, q);
    }
    failResult(A, L, q) {
      this.gen.if(A), q ? q() : this.error(), L ? (this.gen.else(), L(), this.allErrors && this.gen.endIf()) : this.allErrors ? this.gen.endIf() : this.gen.else();
    }
    pass(A, L) {
      this.failResult((0, i.not)(A), void 0, L);
    }
    fail(A) {
      if (A === void 0) {
        this.error(), this.allErrors || this.gen.if(!1);
        return;
      }
      this.gen.if(A), this.error(), this.allErrors ? this.gen.endIf() : this.gen.else();
    }
    fail$data(A) {
      if (!this.$data)
        return this.fail(A);
      const { schemaCode: L } = this;
      this.fail((0, i._)`${L} !== undefined && (${(0, i.or)(this.invalid$data(), A)})`);
    }
    error(A, L, q) {
      if (L) {
        this.setParams(L), this._error(A, q), this.setParams({});
        return;
      }
      this._error(A, q);
    }
    _error(A, L) {
      (A ? d.reportExtraError : d.reportError)(this, this.def.error, L);
    }
    $dataError() {
      (0, d.reportError)(this, this.def.$dataError || d.keyword$DataError);
    }
    reset() {
      if (this.errsCount === void 0)
        throw new Error('add "trackErrors" to keyword definition');
      (0, d.resetErrorsCount)(this.gen, this.errsCount);
    }
    ok(A) {
      this.allErrors || this.gen.if(A);
    }
    setParams(A, L) {
      L ? Object.assign(this.params, A) : this.params = A;
    }
    block$data(A, L, q = i.nil) {
      this.gen.block(() => {
        this.check$data(A, q), L();
      });
    }
    check$data(A = i.nil, L = i.nil) {
      if (!this.$data)
        return;
      const { gen: q, schemaCode: te, schemaType: me, def: ze } = this;
      q.if((0, i.or)((0, i._)`${te} === undefined`, L)), A !== i.nil && q.assign(A, !0), (me.length || ze.validateSchema) && (q.elseIf(this.invalid$data()), this.$dataError(), A !== i.nil && q.assign(A, !1)), q.else();
    }
    invalid$data() {
      const { gen: A, schemaCode: L, schemaType: q, def: te, it: me } = this;
      return (0, i.or)(ze(), $t());
      function ze() {
        if (q.length) {
          if (!(L instanceof i.Name))
            throw new Error("ajv implementation error");
          const Ye = Array.isArray(q) ? q : [q];
          return (0, i._)`${(0, n.checkDataTypes)(Ye, L, me.opts.strictNumbers, n.DataType.Wrong)}`;
        }
        return i.nil;
      }
      function $t() {
        if (te.validateSchema) {
          const Ye = A.scopeValue("validate$data", { ref: te.validateSchema });
          return (0, i._)`!${Ye}(${L})`;
        }
        return i.nil;
      }
    }
    subschema(A, L) {
      const q = (0, o.getSubschema)(this.it, A);
      (0, o.extendSubschemaData)(q, this.it, A), (0, o.extendSubschemaMode)(q, A);
      const te = { ...this.it, ...q, items: void 0, props: void 0 };
      return E(te, L), te;
    }
    mergeEvaluated(A, L) {
      const { it: q, gen: te } = this;
      q.opts.unevaluated && (q.props !== !0 && A.props !== void 0 && (q.props = u.mergeEvaluated.props(te, A.props, q.props, L)), q.items !== !0 && A.items !== void 0 && (q.items = u.mergeEvaluated.items(te, A.items, q.items, L)));
    }
    mergeValidEvaluated(A, L) {
      const { it: q, gen: te } = this;
      if (q.opts.unevaluated && (q.props !== !0 || q.items !== !0))
        return te.if(L, () => this.mergeEvaluated(A, i.Name)), !0;
    }
  }
  Sr.KeywordCxt = S;
  function M(k, A, L, q) {
    const te = new S(k, L, A);
    "code" in L ? L.code(te, q) : te.$data && L.validate ? (0, a.funcKeywordCode)(te, L) : "macro" in L ? (0, a.macroKeywordCode)(te, L) : (L.compile || L.validate) && (0, a.funcKeywordCode)(te, L);
  }
  const x = /^\/(?:[^~]|~0|~1)*$/, ee = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
  function J(k, { dataLevel: A, dataNames: L, dataPathArr: q }) {
    let te, me;
    if (k === "")
      return c.default.rootData;
    if (k[0] === "/") {
      if (!x.test(k))
        throw new Error(`Invalid JSON-pointer: ${k}`);
      te = k, me = c.default.rootData;
    } else {
      const Qe = ee.exec(k);
      if (!Qe)
        throw new Error(`Invalid JSON-pointer: ${k}`);
      const Ue = +Qe[1];
      if (te = Qe[2], te === "#") {
        if (Ue >= A)
          throw new Error(Ye("property/index", Ue));
        return q[A - Ue];
      }
      if (Ue > A)
        throw new Error(Ye("data", Ue));
      if (me = L[A - Ue], !te)
        return me;
    }
    let ze = me;
    const $t = te.split("/");
    for (const Qe of $t)
      Qe && (me = (0, i._)`${me}${(0, i.getProperty)((0, u.unescapeJsonPointer)(Qe))}`, ze = (0, i._)`${ze} && ${me}`);
    return ze;
    function Ye(Qe, Ue) {
      return `Cannot access ${Qe} ${Ue} levels up, current level is ${A}`;
    }
  }
  return Sr.getData = J, Sr;
}
var Ka = {};
Object.defineProperty(Ka, "__esModule", { value: !0 });
class nj extends Error {
  constructor(e) {
    super("validation failed"), this.errors = e, this.ajv = this.validation = !0;
  }
}
Ka.default = nj;
var po = {}, $m;
function fc() {
  if ($m) return po;
  $m = 1, Object.defineProperty(po, "__esModule", { value: !0 });
  const t = it;
  class e extends Error {
    constructor(n, s, a, o) {
      super(o || `can't resolve reference ${a} from id ${s}`), this.missingRef = (0, t.resolveUrl)(n, s, a), this.missingSchema = (0, t.normalizeId)((0, t.getFullPath)(n, this.missingRef));
    }
  }
  return po.default = e, po;
}
var It = {};
Object.defineProperty(It, "__esModule", { value: !0 });
It.resolveSchema = It.getCompilingSchema = It.resolveRef = It.compileSchema = It.SchemaEnv = void 0;
const Yt = ve, sj = Ka, pn = vr, sr = it, wm = G, aj = dc();
class hc {
  constructor(e) {
    var r;
    this.refs = {}, this.dynamicAnchors = {};
    let n;
    typeof e.schema == "object" && (n = e.schema), this.schema = e.schema, this.schemaId = e.schemaId, this.root = e.root || this, this.baseId = (r = e.baseId) !== null && r !== void 0 ? r : (0, sr.normalizeId)(n == null ? void 0 : n[e.schemaId || "$id"]), this.schemaPath = e.schemaPath, this.localRefs = e.localRefs, this.meta = e.meta, this.$async = n == null ? void 0 : n.$async, this.refs = {};
  }
}
It.SchemaEnv = hc;
function pf(t) {
  const e = T$.call(this, t);
  if (e)
    return e;
  const r = (0, sr.getFullPath)(this.opts.uriResolver, t.root.baseId), { es5: n, lines: s } = this.opts.code, { ownProperties: a } = this.opts, o = new Yt.CodeGen(this.scope, { es5: n, lines: s, ownProperties: a });
  let i;
  t.$async && (i = o.scopeValue("Error", {
    ref: sj.default,
    code: (0, Yt._)`require("ajv/dist/runtime/validation_error").default`
  }));
  const c = o.scopeName("validate");
  t.validateName = c;
  const l = {
    gen: o,
    allErrors: this.opts.allErrors,
    data: pn.default.data,
    parentData: pn.default.parentData,
    parentDataProperty: pn.default.parentDataProperty,
    dataNames: [pn.default.data],
    dataPathArr: [Yt.nil],
    // TODO can its length be used as dataLevel if nil is removed?
    dataLevel: 0,
    dataTypes: [],
    definedProperties: /* @__PURE__ */ new Set(),
    topSchemaRef: o.scopeValue("schema", this.opts.code.source === !0 ? { ref: t.schema, code: (0, Yt.stringify)(t.schema) } : { ref: t.schema }),
    validateName: c,
    ValidationError: i,
    schema: t.schema,
    schemaEnv: t,
    rootId: r,
    baseId: t.baseId || r,
    schemaPath: Yt.nil,
    errSchemaPath: t.schemaPath || (this.opts.jtd ? "" : "#"),
    errorPath: (0, Yt._)`""`,
    opts: this.opts,
    self: this
  };
  let u;
  try {
    this._compilations.add(t), (0, aj.validateFunctionCode)(l), o.optimize(this.opts.code.optimize);
    const d = o.toString();
    u = `${o.scopeRefs(pn.default.scope)}return ${d}`, this.opts.code.process && (u = this.opts.code.process(u, t));
    const h = new Function(`${pn.default.self}`, `${pn.default.scope}`, u)(this, this.scope.get());
    if (this.scope.value(c, { ref: h }), h.errors = null, h.schema = t.schema, h.schemaEnv = t, t.$async && (h.$async = !0), this.opts.code.source === !0 && (h.source = { validateName: c, validateCode: d, scopeValues: o._values }), this.opts.unevaluated) {
      const { props: _, items: y } = l;
      h.evaluated = {
        props: _ instanceof Yt.Name ? void 0 : _,
        items: y instanceof Yt.Name ? void 0 : y,
        dynamicProps: _ instanceof Yt.Name,
        dynamicItems: y instanceof Yt.Name
      }, h.source && (h.source.evaluated = (0, Yt.stringify)(h.evaluated));
    }
    return t.validate = h, t;
  } catch (d) {
    throw delete t.validate, delete t.validateName, u && this.logger.error("Error compiling schema, function code:", u), d;
  } finally {
    this._compilations.delete(t);
  }
}
It.compileSchema = pf;
function oj(t, e, r) {
  var n;
  r = (0, sr.resolveUrl)(this.opts.uriResolver, e, r);
  const s = t.refs[r];
  if (s)
    return s;
  let a = lj.call(this, t, r);
  if (a === void 0) {
    const o = (n = t.localRefs) === null || n === void 0 ? void 0 : n[r], { schemaId: i } = this.opts;
    o && (a = new hc({ schema: o, schemaId: i, root: t, baseId: e }));
  }
  if (a !== void 0)
    return t.refs[r] = ij.call(this, a);
}
It.resolveRef = oj;
function ij(t) {
  return (0, sr.inlineRef)(t.schema, this.opts.inlineRefs) ? t.schema : t.validate ? t : pf.call(this, t);
}
function T$(t) {
  for (const e of this._compilations)
    if (cj(e, t))
      return e;
}
It.getCompilingSchema = T$;
function cj(t, e) {
  return t.schema === e.schema && t.root === e.root && t.baseId === e.baseId;
}
function lj(t, e) {
  let r;
  for (; typeof (r = this.refs[e]) == "string"; )
    e = r;
  return r || this.schemas[e] || pc.call(this, t, e);
}
function pc(t, e) {
  const r = this.opts.uriResolver.parse(e), n = (0, sr._getFullPath)(this.opts.uriResolver, r);
  let s = (0, sr.getFullPath)(this.opts.uriResolver, t.baseId, void 0);
  if (Object.keys(t.schema).length > 0 && n === s)
    return El.call(this, r, t);
  const a = (0, sr.normalizeId)(n), o = this.refs[a] || this.schemas[a];
  if (typeof o == "string") {
    const i = pc.call(this, t, o);
    return typeof (i == null ? void 0 : i.schema) != "object" ? void 0 : El.call(this, r, i);
  }
  if (typeof (o == null ? void 0 : o.schema) == "object") {
    if (o.validate || pf.call(this, o), a === (0, sr.normalizeId)(e)) {
      const { schema: i } = o, { schemaId: c } = this.opts, l = i[c];
      return l && (s = (0, sr.resolveUrl)(this.opts.uriResolver, s, l)), new hc({ schema: i, schemaId: c, root: t, baseId: s });
    }
    return El.call(this, r, o);
  }
}
It.resolveSchema = pc;
const uj = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "enum",
  "dependencies",
  "definitions"
]);
function El(t, { baseId: e, schema: r, root: n }) {
  var s;
  if (((s = t.fragment) === null || s === void 0 ? void 0 : s[0]) !== "/")
    return;
  for (const i of t.fragment.slice(1).split("/")) {
    if (typeof r == "boolean")
      return;
    const c = r[(0, wm.unescapeFragment)(i)];
    if (c === void 0)
      return;
    r = c;
    const l = typeof r == "object" && r[this.opts.schemaId];
    !uj.has(i) && l && (e = (0, sr.resolveUrl)(this.opts.uriResolver, e, l));
  }
  let a;
  if (typeof r != "boolean" && r.$ref && !(0, wm.schemaHasRulesButRef)(r, this.RULES)) {
    const i = (0, sr.resolveUrl)(this.opts.uriResolver, e, r.$ref);
    a = pc.call(this, n, i);
  }
  const { schemaId: o } = this.opts;
  if (a = a || new hc({ schema: r, schemaId: o, root: n, baseId: e }), a.schema !== a.root.schema)
    return a;
}
const dj = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#", fj = "Meta-schema for $data reference (JSON AnySchema extension proposal)", hj = "object", pj = [
  "$data"
], mj = {
  $data: {
    type: "string",
    anyOf: [
      {
        format: "relative-json-pointer"
      },
      {
        format: "json-pointer"
      }
    ]
  }
}, gj = !1, yj = {
  $id: dj,
  description: fj,
  type: hj,
  required: pj,
  properties: mj,
  additionalProperties: gj
};
var mf = {};
Object.defineProperty(mf, "__esModule", { value: !0 });
const N$ = t$;
N$.code = 'require("ajv/dist/runtime/uri").default';
mf.default = N$;
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.CodeGen = t.Name = t.nil = t.stringify = t.str = t._ = t.KeywordCxt = void 0;
  var e = dc();
  Object.defineProperty(t, "KeywordCxt", { enumerable: !0, get: function() {
    return e.KeywordCxt;
  } });
  var r = ve;
  Object.defineProperty(t, "_", { enumerable: !0, get: function() {
    return r._;
  } }), Object.defineProperty(t, "str", { enumerable: !0, get: function() {
    return r.str;
  } }), Object.defineProperty(t, "stringify", { enumerable: !0, get: function() {
    return r.stringify;
  } }), Object.defineProperty(t, "nil", { enumerable: !0, get: function() {
    return r.nil;
  } }), Object.defineProperty(t, "Name", { enumerable: !0, get: function() {
    return r.Name;
  } }), Object.defineProperty(t, "CodeGen", { enumerable: !0, get: function() {
    return r.CodeGen;
  } });
  const n = Ka, s = fc(), a = Cn, o = It, i = ve, c = it, l = Je, u = G, d = yj, p = mf, h = (O, v) => new RegExp(O, v);
  h.code = "new RegExp";
  const _ = ["removeAdditional", "useDefaults", "coerceTypes"], y = /* @__PURE__ */ new Set([
    "validate",
    "serialize",
    "parse",
    "wrapper",
    "root",
    "schema",
    "keyword",
    "pattern",
    "formats",
    "validate$data",
    "func",
    "obj",
    "Error"
  ]), $ = {
    errorDataPath: "",
    format: "`validateFormats: false` can be used instead.",
    nullable: '"nullable" keyword is supported by default.',
    jsonPointers: "Deprecated jsPropertySyntax can be used instead.",
    extendRefs: "Deprecated ignoreKeywordsWithRef can be used instead.",
    missingRefs: "Pass empty schema with $id that should be ignored to ajv.addSchema.",
    processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
    sourceCode: "Use option `code: {source: true}`",
    strictDefaults: "It is default now, see option `strict`.",
    strictKeywords: "It is default now, see option `strict`.",
    uniqueItems: '"uniqueItems" keyword is always validated.',
    unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
    cache: "Map is used as cache, schema object as key.",
    serialize: "Map is used as cache, schema object as key.",
    ajvErrors: "It is default now."
  }, g = {
    ignoreKeywordsWithRef: "",
    jsPropertySyntax: "",
    unicode: '"minLength"/"maxLength" account for unicode characters by default.'
  }, w = 200;
  function E(O) {
    var v, R, b, f, m, S, M, x, ee, J, k, A, L, q, te, me, ze, $t, Ye, Qe, Ue, ur, lt, cn, ln;
    const Zt = O.strict, un = (v = O.code) === null || v === void 0 ? void 0 : v.optimize, Cs = un === !0 || un === void 0 ? 1 : un || 0, js = (b = (R = O.code) === null || R === void 0 ? void 0 : R.regExp) !== null && b !== void 0 ? b : h, Mc = (f = O.uriResolver) !== null && f !== void 0 ? f : p.default;
    return {
      strictSchema: (S = (m = O.strictSchema) !== null && m !== void 0 ? m : Zt) !== null && S !== void 0 ? S : !0,
      strictNumbers: (x = (M = O.strictNumbers) !== null && M !== void 0 ? M : Zt) !== null && x !== void 0 ? x : !0,
      strictTypes: (J = (ee = O.strictTypes) !== null && ee !== void 0 ? ee : Zt) !== null && J !== void 0 ? J : "log",
      strictTuples: (A = (k = O.strictTuples) !== null && k !== void 0 ? k : Zt) !== null && A !== void 0 ? A : "log",
      strictRequired: (q = (L = O.strictRequired) !== null && L !== void 0 ? L : Zt) !== null && q !== void 0 ? q : !1,
      code: O.code ? { ...O.code, optimize: Cs, regExp: js } : { optimize: Cs, regExp: js },
      loopRequired: (te = O.loopRequired) !== null && te !== void 0 ? te : w,
      loopEnum: (me = O.loopEnum) !== null && me !== void 0 ? me : w,
      meta: (ze = O.meta) !== null && ze !== void 0 ? ze : !0,
      messages: ($t = O.messages) !== null && $t !== void 0 ? $t : !0,
      inlineRefs: (Ye = O.inlineRefs) !== null && Ye !== void 0 ? Ye : !0,
      schemaId: (Qe = O.schemaId) !== null && Qe !== void 0 ? Qe : "$id",
      addUsedSchema: (Ue = O.addUsedSchema) !== null && Ue !== void 0 ? Ue : !0,
      validateSchema: (ur = O.validateSchema) !== null && ur !== void 0 ? ur : !0,
      validateFormats: (lt = O.validateFormats) !== null && lt !== void 0 ? lt : !0,
      unicodeRegExp: (cn = O.unicodeRegExp) !== null && cn !== void 0 ? cn : !0,
      int32range: (ln = O.int32range) !== null && ln !== void 0 ? ln : !0,
      uriResolver: Mc
    };
  }
  class P {
    constructor(v = {}) {
      this.schemas = {}, this.refs = {}, this.formats = {}, this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), v = this.opts = { ...v, ...E(v) };
      const { es5: R, lines: b } = this.opts.code;
      this.scope = new i.ValueScope({ scope: {}, prefixes: y, es5: R, lines: b }), this.logger = Q(v.logger);
      const f = v.validateFormats;
      v.validateFormats = !1, this.RULES = (0, a.getRules)(), I.call(this, $, v, "NOT SUPPORTED"), I.call(this, g, v, "DEPRECATED", "warn"), this._metaOpts = fe.call(this), v.formats && ue.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), v.keywords && ne.call(this, v.keywords), typeof v.meta == "object" && this.addMetaSchema(v.meta), z.call(this), v.validateFormats = f;
    }
    _addVocabularies() {
      this.addKeyword("$async");
    }
    _addDefaultMetaSchema() {
      const { $data: v, meta: R, schemaId: b } = this.opts;
      let f = d;
      b === "id" && (f = { ...d }, f.id = f.$id, delete f.$id), R && v && this.addMetaSchema(f, f[b], !1);
    }
    defaultMeta() {
      const { meta: v, schemaId: R } = this.opts;
      return this.opts.defaultMeta = typeof v == "object" ? v[R] || v : void 0;
    }
    validate(v, R) {
      let b;
      if (typeof v == "string") {
        if (b = this.getSchema(v), !b)
          throw new Error(`no schema with key or ref "${v}"`);
      } else
        b = this.compile(v);
      const f = b(R);
      return "$async" in b || (this.errors = b.errors), f;
    }
    compile(v, R) {
      const b = this._addSchema(v, R);
      return b.validate || this._compileSchemaEnv(b);
    }
    compileAsync(v, R) {
      if (typeof this.opts.loadSchema != "function")
        throw new Error("options.loadSchema should be a function");
      const { loadSchema: b } = this.opts;
      return f.call(this, v, R);
      async function f(J, k) {
        await m.call(this, J.$schema);
        const A = this._addSchema(J, k);
        return A.validate || S.call(this, A);
      }
      async function m(J) {
        J && !this.getSchema(J) && await f.call(this, { $ref: J }, !0);
      }
      async function S(J) {
        try {
          return this._compileSchemaEnv(J);
        } catch (k) {
          if (!(k instanceof s.default))
            throw k;
          return M.call(this, k), await x.call(this, k.missingSchema), S.call(this, J);
        }
      }
      function M({ missingSchema: J, missingRef: k }) {
        if (this.refs[J])
          throw new Error(`AnySchema ${J} is loaded but ${k} cannot be resolved`);
      }
      async function x(J) {
        const k = await ee.call(this, J);
        this.refs[J] || await m.call(this, k.$schema), this.refs[J] || this.addSchema(k, J, R);
      }
      async function ee(J) {
        const k = this._loading[J];
        if (k)
          return k;
        try {
          return await (this._loading[J] = b(J));
        } finally {
          delete this._loading[J];
        }
      }
    }
    // Adds schema to the instance
    addSchema(v, R, b, f = this.opts.validateSchema) {
      if (Array.isArray(v)) {
        for (const S of v)
          this.addSchema(S, void 0, b, f);
        return this;
      }
      let m;
      if (typeof v == "object") {
        const { schemaId: S } = this.opts;
        if (m = v[S], m !== void 0 && typeof m != "string")
          throw new Error(`schema ${S} must be string`);
      }
      return R = (0, c.normalizeId)(R || m), this._checkUnique(R), this.schemas[R] = this._addSchema(v, b, R, f, !0), this;
    }
    // Add schema that will be used to validate other schemas
    // options in META_IGNORE_OPTIONS are alway set to false
    addMetaSchema(v, R, b = this.opts.validateSchema) {
      return this.addSchema(v, R, !0, b), this;
    }
    //  Validate schema against its meta-schema
    validateSchema(v, R) {
      if (typeof v == "boolean")
        return !0;
      let b;
      if (b = v.$schema, b !== void 0 && typeof b != "string")
        throw new Error("$schema must be a string");
      if (b = b || this.opts.defaultMeta || this.defaultMeta(), !b)
        return this.logger.warn("meta-schema not available"), this.errors = null, !0;
      const f = this.validate(b, v);
      if (!f && R) {
        const m = "schema is invalid: " + this.errorsText();
        if (this.opts.validateSchema === "log")
          this.logger.error(m);
        else
          throw new Error(m);
      }
      return f;
    }
    // Get compiled schema by `key` or `ref`.
    // (`key` that was passed to `addSchema` or full schema reference - `schema.$id` or resolved id)
    getSchema(v) {
      let R;
      for (; typeof (R = D.call(this, v)) == "string"; )
        v = R;
      if (R === void 0) {
        const { schemaId: b } = this.opts, f = new o.SchemaEnv({ schema: {}, schemaId: b });
        if (R = o.resolveSchema.call(this, f, v), !R)
          return;
        this.refs[v] = R;
      }
      return R.validate || this._compileSchemaEnv(R);
    }
    // Remove cached schema(s).
    // If no parameter is passed all schemas but meta-schemas are removed.
    // If RegExp is passed all schemas with key/id matching pattern but meta-schemas are removed.
    // Even if schema is referenced by other schemas it still can be removed as other schemas have local references.
    removeSchema(v) {
      if (v instanceof RegExp)
        return this._removeAllSchemas(this.schemas, v), this._removeAllSchemas(this.refs, v), this;
      switch (typeof v) {
        case "undefined":
          return this._removeAllSchemas(this.schemas), this._removeAllSchemas(this.refs), this._cache.clear(), this;
        case "string": {
          const R = D.call(this, v);
          return typeof R == "object" && this._cache.delete(R.schema), delete this.schemas[v], delete this.refs[v], this;
        }
        case "object": {
          const R = v;
          this._cache.delete(R);
          let b = v[this.opts.schemaId];
          return b && (b = (0, c.normalizeId)(b), delete this.schemas[b], delete this.refs[b]), this;
        }
        default:
          throw new Error("ajv.removeSchema: invalid parameter");
      }
    }
    // add "vocabulary" - a collection of keywords
    addVocabulary(v) {
      for (const R of v)
        this.addKeyword(R);
      return this;
    }
    addKeyword(v, R) {
      let b;
      if (typeof v == "string")
        b = v, typeof R == "object" && (this.logger.warn("these parameters are deprecated, see docs for addKeyword"), R.keyword = b);
      else if (typeof v == "object" && R === void 0) {
        if (R = v, b = R.keyword, Array.isArray(b) && !b.length)
          throw new Error("addKeywords: keyword must be string or non-empty array");
      } else
        throw new Error("invalid addKeywords parameters");
      if (C.call(this, b, R), !R)
        return (0, u.eachItem)(b, (m) => F.call(this, m)), this;
      K.call(this, R);
      const f = {
        ...R,
        type: (0, l.getJSONTypes)(R.type),
        schemaType: (0, l.getJSONTypes)(R.schemaType)
      };
      return (0, u.eachItem)(b, f.type.length === 0 ? (m) => F.call(this, m, f) : (m) => f.type.forEach((S) => F.call(this, m, f, S))), this;
    }
    getKeyword(v) {
      const R = this.RULES.all[v];
      return typeof R == "object" ? R.definition : !!R;
    }
    // Remove keyword
    removeKeyword(v) {
      const { RULES: R } = this;
      delete R.keywords[v], delete R.all[v];
      for (const b of R.rules) {
        const f = b.rules.findIndex((m) => m.keyword === v);
        f >= 0 && b.rules.splice(f, 1);
      }
      return this;
    }
    // Add format
    addFormat(v, R) {
      return typeof R == "string" && (R = new RegExp(R)), this.formats[v] = R, this;
    }
    errorsText(v = this.errors, { separator: R = ", ", dataVar: b = "data" } = {}) {
      return !v || v.length === 0 ? "No errors" : v.map((f) => `${b}${f.instancePath} ${f.message}`).reduce((f, m) => f + R + m);
    }
    $dataMetaSchema(v, R) {
      const b = this.RULES.all;
      v = JSON.parse(JSON.stringify(v));
      for (const f of R) {
        const m = f.split("/").slice(1);
        let S = v;
        for (const M of m)
          S = S[M];
        for (const M in b) {
          const x = b[M];
          if (typeof x != "object")
            continue;
          const { $data: ee } = x.definition, J = S[M];
          ee && J && (S[M] = W(J));
        }
      }
      return v;
    }
    _removeAllSchemas(v, R) {
      for (const b in v) {
        const f = v[b];
        (!R || R.test(b)) && (typeof f == "string" ? delete v[b] : f && !f.meta && (this._cache.delete(f.schema), delete v[b]));
      }
    }
    _addSchema(v, R, b, f = this.opts.validateSchema, m = this.opts.addUsedSchema) {
      let S;
      const { schemaId: M } = this.opts;
      if (typeof v == "object")
        S = v[M];
      else {
        if (this.opts.jtd)
          throw new Error("schema must be object");
        if (typeof v != "boolean")
          throw new Error("schema must be object or boolean");
      }
      let x = this._cache.get(v);
      if (x !== void 0)
        return x;
      b = (0, c.normalizeId)(S || b);
      const ee = c.getSchemaRefs.call(this, v, b);
      return x = new o.SchemaEnv({ schema: v, schemaId: M, meta: R, baseId: b, localRefs: ee }), this._cache.set(x.schema, x), m && !b.startsWith("#") && (b && this._checkUnique(b), this.refs[b] = x), f && this.validateSchema(v, !0), x;
    }
    _checkUnique(v) {
      if (this.schemas[v] || this.refs[v])
        throw new Error(`schema with key or id "${v}" already exists`);
    }
    _compileSchemaEnv(v) {
      if (v.meta ? this._compileMetaSchema(v) : o.compileSchema.call(this, v), !v.validate)
        throw new Error("ajv implementation error");
      return v.validate;
    }
    _compileMetaSchema(v) {
      const R = this.opts;
      this.opts = this._metaOpts;
      try {
        o.compileSchema.call(this, v);
      } finally {
        this.opts = R;
      }
    }
  }
  P.ValidationError = n.default, P.MissingRefError = s.default, t.default = P;
  function I(O, v, R, b = "error") {
    for (const f in O) {
      const m = f;
      m in v && this.logger[b](`${R}: option ${f}. ${O[m]}`);
    }
  }
  function D(O) {
    return O = (0, c.normalizeId)(O), this.schemas[O] || this.refs[O];
  }
  function z() {
    const O = this.opts.schemas;
    if (O)
      if (Array.isArray(O))
        this.addSchema(O);
      else
        for (const v in O)
          this.addSchema(O[v], v);
  }
  function ue() {
    for (const O in this.opts.formats) {
      const v = this.opts.formats[O];
      v && this.addFormat(O, v);
    }
  }
  function ne(O) {
    if (Array.isArray(O)) {
      this.addVocabulary(O);
      return;
    }
    this.logger.warn("keywords option as map is deprecated, pass array");
    for (const v in O) {
      const R = O[v];
      R.keyword || (R.keyword = v), this.addKeyword(R);
    }
  }
  function fe() {
    const O = { ...this.opts };
    for (const v of _)
      delete O[v];
    return O;
  }
  const V = { log() {
  }, warn() {
  }, error() {
  } };
  function Q(O) {
    if (O === !1)
      return V;
    if (O === void 0)
      return console;
    if (O.log && O.warn && O.error)
      return O;
    throw new Error("logger must implement log, warn and error methods");
  }
  const ce = /^[a-z_$][a-z0-9_$:-]*$/i;
  function C(O, v) {
    const { RULES: R } = this;
    if ((0, u.eachItem)(O, (b) => {
      if (R.keywords[b])
        throw new Error(`Keyword ${b} is already defined`);
      if (!ce.test(b))
        throw new Error(`Keyword ${b} has invalid name`);
    }), !!v && v.$data && !("code" in v || "validate" in v))
      throw new Error('$data keyword must have "code" or "validate" function');
  }
  function F(O, v, R) {
    var b;
    const f = v == null ? void 0 : v.post;
    if (R && f)
      throw new Error('keyword with "post" flag cannot have "type"');
    const { RULES: m } = this;
    let S = f ? m.post : m.rules.find(({ type: x }) => x === R);
    if (S || (S = { type: R, rules: [] }, m.rules.push(S)), m.keywords[O] = !0, !v)
      return;
    const M = {
      keyword: O,
      definition: {
        ...v,
        type: (0, l.getJSONTypes)(v.type),
        schemaType: (0, l.getJSONTypes)(v.schemaType)
      }
    };
    v.before ? Z.call(this, S, M, v.before) : S.rules.push(M), m.all[O] = M, (b = v.implements) === null || b === void 0 || b.forEach((x) => this.addKeyword(x));
  }
  function Z(O, v, R) {
    const b = O.rules.findIndex((f) => f.keyword === R);
    b >= 0 ? O.rules.splice(b, 0, v) : (O.rules.push(v), this.logger.warn(`rule ${R} is not defined`));
  }
  function K(O) {
    let { metaSchema: v } = O;
    v !== void 0 && (O.$data && this.opts.$data && (v = W(v)), O.validateSchema = this.compile(v, !0));
  }
  const re = {
    $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
  };
  function W(O) {
    return { anyOf: [O, re] };
  }
})(p$);
var gf = {}, yf = {}, _f = {};
Object.defineProperty(_f, "__esModule", { value: !0 });
const _j = {
  keyword: "id",
  code() {
    throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
  }
};
_f.default = _j;
var jn = {};
Object.defineProperty(jn, "__esModule", { value: !0 });
jn.callRef = jn.getValidate = void 0;
const $j = fc(), vm = Re, Ot = ve, Vn = vr, bm = It, mo = G, wj = {
  keyword: "$ref",
  schemaType: "string",
  code(t) {
    const { gen: e, schema: r, it: n } = t, { baseId: s, schemaEnv: a, validateName: o, opts: i, self: c } = n, { root: l } = a;
    if ((r === "#" || r === "#/") && s === l.baseId)
      return d();
    const u = bm.resolveRef.call(c, l, s, r);
    if (u === void 0)
      throw new $j.default(n.opts.uriResolver, s, r);
    if (u instanceof bm.SchemaEnv)
      return p(u);
    return h(u);
    function d() {
      if (a === l)
        return ai(t, o, a, a.$async);
      const _ = e.scopeValue("root", { ref: l });
      return ai(t, (0, Ot._)`${_}.validate`, l, l.$async);
    }
    function p(_) {
      const y = C$(t, _);
      ai(t, y, _, _.$async);
    }
    function h(_) {
      const y = e.scopeValue("schema", i.code.source === !0 ? { ref: _, code: (0, Ot.stringify)(_) } : { ref: _ }), $ = e.name("valid"), g = t.subschema({
        schema: _,
        dataTypes: [],
        schemaPath: Ot.nil,
        topSchemaRef: y,
        errSchemaPath: r
      }, $);
      t.mergeEvaluated(g), t.ok($);
    }
  }
};
function C$(t, e) {
  const { gen: r } = t;
  return e.validate ? r.scopeValue("validate", { ref: e.validate }) : (0, Ot._)`${r.scopeValue("wrapper", { ref: e })}.validate`;
}
jn.getValidate = C$;
function ai(t, e, r, n) {
  const { gen: s, it: a } = t, { allErrors: o, schemaEnv: i, opts: c } = a, l = c.passContext ? Vn.default.this : Ot.nil;
  n ? u() : d();
  function u() {
    if (!i.$async)
      throw new Error("async schema referenced by sync schema");
    const _ = s.let("valid");
    s.try(() => {
      s.code((0, Ot._)`await ${(0, vm.callValidateCode)(t, e, l)}`), h(e), o || s.assign(_, !0);
    }, (y) => {
      s.if((0, Ot._)`!(${y} instanceof ${a.ValidationError})`, () => s.throw(y)), p(y), o || s.assign(_, !1);
    }), t.ok(_);
  }
  function d() {
    t.result((0, vm.callValidateCode)(t, e, l), () => h(e), () => p(e));
  }
  function p(_) {
    const y = (0, Ot._)`${_}.errors`;
    s.assign(Vn.default.vErrors, (0, Ot._)`${Vn.default.vErrors} === null ? ${y} : ${Vn.default.vErrors}.concat(${y})`), s.assign(Vn.default.errors, (0, Ot._)`${Vn.default.vErrors}.length`);
  }
  function h(_) {
    var y;
    if (!a.opts.unevaluated)
      return;
    const $ = (y = r == null ? void 0 : r.validate) === null || y === void 0 ? void 0 : y.evaluated;
    if (a.props !== !0)
      if ($ && !$.dynamicProps)
        $.props !== void 0 && (a.props = mo.mergeEvaluated.props(s, $.props, a.props));
      else {
        const g = s.var("props", (0, Ot._)`${_}.evaluated.props`);
        a.props = mo.mergeEvaluated.props(s, g, a.props, Ot.Name);
      }
    if (a.items !== !0)
      if ($ && !$.dynamicItems)
        $.items !== void 0 && (a.items = mo.mergeEvaluated.items(s, $.items, a.items));
      else {
        const g = s.var("items", (0, Ot._)`${_}.evaluated.items`);
        a.items = mo.mergeEvaluated.items(s, g, a.items, Ot.Name);
      }
  }
}
jn.callRef = ai;
jn.default = wj;
Object.defineProperty(yf, "__esModule", { value: !0 });
const vj = _f, bj = jn, Ej = [
  "$schema",
  "$id",
  "$defs",
  "$vocabulary",
  { keyword: "$comment" },
  "definitions",
  vj.default,
  bj.default
];
yf.default = Ej;
var $f = {}, wf = {};
Object.defineProperty(wf, "__esModule", { value: !0 });
const Ci = ve, Vr = Ci.operators, ji = {
  maximum: { okStr: "<=", ok: Vr.LTE, fail: Vr.GT },
  minimum: { okStr: ">=", ok: Vr.GTE, fail: Vr.LT },
  exclusiveMaximum: { okStr: "<", ok: Vr.LT, fail: Vr.GTE },
  exclusiveMinimum: { okStr: ">", ok: Vr.GT, fail: Vr.LTE }
}, Sj = {
  message: ({ keyword: t, schemaCode: e }) => (0, Ci.str)`must be ${ji[t].okStr} ${e}`,
  params: ({ keyword: t, schemaCode: e }) => (0, Ci._)`{comparison: ${ji[t].okStr}, limit: ${e}}`
}, Rj = {
  keyword: Object.keys(ji),
  type: "number",
  schemaType: "number",
  $data: !0,
  error: Sj,
  code(t) {
    const { keyword: e, data: r, schemaCode: n } = t;
    t.fail$data((0, Ci._)`${r} ${ji[e].fail} ${n} || isNaN(${r})`);
  }
};
wf.default = Rj;
var vf = {};
Object.defineProperty(vf, "__esModule", { value: !0 });
const ba = ve, Pj = {
  message: ({ schemaCode: t }) => (0, ba.str)`must be multiple of ${t}`,
  params: ({ schemaCode: t }) => (0, ba._)`{multipleOf: ${t}}`
}, Oj = {
  keyword: "multipleOf",
  type: "number",
  schemaType: "number",
  $data: !0,
  error: Pj,
  code(t) {
    const { gen: e, data: r, schemaCode: n, it: s } = t, a = s.opts.multipleOfPrecision, o = e.let("res"), i = a ? (0, ba._)`Math.abs(Math.round(${o}) - ${o}) > 1e-${a}` : (0, ba._)`${o} !== parseInt(${o})`;
    t.fail$data((0, ba._)`(${n} === 0 || (${o} = ${r}/${n}, ${i}))`);
  }
};
vf.default = Oj;
var bf = {}, Ef = {};
Object.defineProperty(Ef, "__esModule", { value: !0 });
function j$(t) {
  const e = t.length;
  let r = 0, n = 0, s;
  for (; n < e; )
    r++, s = t.charCodeAt(n++), s >= 55296 && s <= 56319 && n < e && (s = t.charCodeAt(n), (s & 64512) === 56320 && n++);
  return r;
}
Ef.default = j$;
j$.code = 'require("ajv/dist/runtime/ucs2length").default';
Object.defineProperty(bf, "__esModule", { value: !0 });
const Sn = ve, kj = G, Ij = Ef, Aj = {
  message({ keyword: t, schemaCode: e }) {
    const r = t === "maxLength" ? "more" : "fewer";
    return (0, Sn.str)`must NOT have ${r} than ${e} characters`;
  },
  params: ({ schemaCode: t }) => (0, Sn._)`{limit: ${t}}`
}, Tj = {
  keyword: ["maxLength", "minLength"],
  type: "string",
  schemaType: "number",
  $data: !0,
  error: Aj,
  code(t) {
    const { keyword: e, data: r, schemaCode: n, it: s } = t, a = e === "maxLength" ? Sn.operators.GT : Sn.operators.LT, o = s.opts.unicode === !1 ? (0, Sn._)`${r}.length` : (0, Sn._)`${(0, kj.useFunc)(t.gen, Ij.default)}(${r})`;
    t.fail$data((0, Sn._)`${o} ${a} ${n}`);
  }
};
bf.default = Tj;
var Sf = {};
Object.defineProperty(Sf, "__esModule", { value: !0 });
const Nj = Re, Mi = ve, Cj = {
  message: ({ schemaCode: t }) => (0, Mi.str)`must match pattern "${t}"`,
  params: ({ schemaCode: t }) => (0, Mi._)`{pattern: ${t}}`
}, jj = {
  keyword: "pattern",
  type: "string",
  schemaType: "string",
  $data: !0,
  error: Cj,
  code(t) {
    const { data: e, $data: r, schema: n, schemaCode: s, it: a } = t, o = a.opts.unicodeRegExp ? "u" : "", i = r ? (0, Mi._)`(new RegExp(${s}, ${o}))` : (0, Nj.usePattern)(t, n);
    t.fail$data((0, Mi._)`!${i}.test(${e})`);
  }
};
Sf.default = jj;
var Rf = {};
Object.defineProperty(Rf, "__esModule", { value: !0 });
const Ea = ve, Mj = {
  message({ keyword: t, schemaCode: e }) {
    const r = t === "maxProperties" ? "more" : "fewer";
    return (0, Ea.str)`must NOT have ${r} than ${e} properties`;
  },
  params: ({ schemaCode: t }) => (0, Ea._)`{limit: ${t}}`
}, Dj = {
  keyword: ["maxProperties", "minProperties"],
  type: "object",
  schemaType: "number",
  $data: !0,
  error: Mj,
  code(t) {
    const { keyword: e, data: r, schemaCode: n } = t, s = e === "maxProperties" ? Ea.operators.GT : Ea.operators.LT;
    t.fail$data((0, Ea._)`Object.keys(${r}).length ${s} ${n}`);
  }
};
Rf.default = Dj;
var Pf = {};
Object.defineProperty(Pf, "__esModule", { value: !0 });
const Ls = Re, Sa = ve, xj = G, Lj = {
  message: ({ params: { missingProperty: t } }) => (0, Sa.str)`must have required property '${t}'`,
  params: ({ params: { missingProperty: t } }) => (0, Sa._)`{missingProperty: ${t}}`
}, Fj = {
  keyword: "required",
  type: "object",
  schemaType: "array",
  $data: !0,
  error: Lj,
  code(t) {
    const { gen: e, schema: r, schemaCode: n, data: s, $data: a, it: o } = t, { opts: i } = o;
    if (!a && r.length === 0)
      return;
    const c = r.length >= i.loopRequired;
    if (o.allErrors ? l() : u(), i.strictRequired) {
      const h = t.parentSchema.properties, { definedProperties: _ } = t.it;
      for (const y of r)
        if ((h == null ? void 0 : h[y]) === void 0 && !_.has(y)) {
          const $ = o.schemaEnv.baseId + o.errSchemaPath, g = `required property "${y}" is not defined at "${$}" (strictRequired)`;
          (0, xj.checkStrictMode)(o, g, o.opts.strictRequired);
        }
    }
    function l() {
      if (c || a)
        t.block$data(Sa.nil, d);
      else
        for (const h of r)
          (0, Ls.checkReportMissingProp)(t, h);
    }
    function u() {
      const h = e.let("missing");
      if (c || a) {
        const _ = e.let("valid", !0);
        t.block$data(_, () => p(h, _)), t.ok(_);
      } else
        e.if((0, Ls.checkMissingProp)(t, r, h)), (0, Ls.reportMissingProp)(t, h), e.else();
    }
    function d() {
      e.forOf("prop", n, (h) => {
        t.setParams({ missingProperty: h }), e.if((0, Ls.noPropertyInData)(e, s, h, i.ownProperties), () => t.error());
      });
    }
    function p(h, _) {
      t.setParams({ missingProperty: h }), e.forOf(h, n, () => {
        e.assign(_, (0, Ls.propertyInData)(e, s, h, i.ownProperties)), e.if((0, Sa.not)(_), () => {
          t.error(), e.break();
        });
      }, Sa.nil);
    }
  }
};
Pf.default = Fj;
var Of = {};
Object.defineProperty(Of, "__esModule", { value: !0 });
const Ra = ve, zj = {
  message({ keyword: t, schemaCode: e }) {
    const r = t === "maxItems" ? "more" : "fewer";
    return (0, Ra.str)`must NOT have ${r} than ${e} items`;
  },
  params: ({ schemaCode: t }) => (0, Ra._)`{limit: ${t}}`
}, Uj = {
  keyword: ["maxItems", "minItems"],
  type: "array",
  schemaType: "number",
  $data: !0,
  error: zj,
  code(t) {
    const { keyword: e, data: r, schemaCode: n } = t, s = e === "maxItems" ? Ra.operators.GT : Ra.operators.LT;
    t.fail$data((0, Ra._)`${r}.length ${s} ${n}`);
  }
};
Of.default = Uj;
var kf = {}, Ga = {};
Object.defineProperty(Ga, "__esModule", { value: !0 });
const M$ = sc;
M$.code = 'require("ajv/dist/runtime/equal").default';
Ga.default = M$;
Object.defineProperty(kf, "__esModule", { value: !0 });
const Sl = Je, nt = ve, Vj = G, qj = Ga, Bj = {
  message: ({ params: { i: t, j: e } }) => (0, nt.str)`must NOT have duplicate items (items ## ${e} and ${t} are identical)`,
  params: ({ params: { i: t, j: e } }) => (0, nt._)`{i: ${t}, j: ${e}}`
}, Kj = {
  keyword: "uniqueItems",
  type: "array",
  schemaType: "boolean",
  $data: !0,
  error: Bj,
  code(t) {
    const { gen: e, data: r, $data: n, schema: s, parentSchema: a, schemaCode: o, it: i } = t;
    if (!n && !s)
      return;
    const c = e.let("valid"), l = a.items ? (0, Sl.getSchemaTypes)(a.items) : [];
    t.block$data(c, u, (0, nt._)`${o} === false`), t.ok(c);
    function u() {
      const _ = e.let("i", (0, nt._)`${r}.length`), y = e.let("j");
      t.setParams({ i: _, j: y }), e.assign(c, !0), e.if((0, nt._)`${_} > 1`, () => (d() ? p : h)(_, y));
    }
    function d() {
      return l.length > 0 && !l.some((_) => _ === "object" || _ === "array");
    }
    function p(_, y) {
      const $ = e.name("item"), g = (0, Sl.checkDataTypes)(l, $, i.opts.strictNumbers, Sl.DataType.Wrong), w = e.const("indices", (0, nt._)`{}`);
      e.for((0, nt._)`;${_}--;`, () => {
        e.let($, (0, nt._)`${r}[${_}]`), e.if(g, (0, nt._)`continue`), l.length > 1 && e.if((0, nt._)`typeof ${$} == "string"`, (0, nt._)`${$} += "_"`), e.if((0, nt._)`typeof ${w}[${$}] == "number"`, () => {
          e.assign(y, (0, nt._)`${w}[${$}]`), t.error(), e.assign(c, !1).break();
        }).code((0, nt._)`${w}[${$}] = ${_}`);
      });
    }
    function h(_, y) {
      const $ = (0, Vj.useFunc)(e, qj.default), g = e.name("outer");
      e.label(g).for((0, nt._)`;${_}--;`, () => e.for((0, nt._)`${y} = ${_}; ${y}--;`, () => e.if((0, nt._)`${$}(${r}[${_}], ${r}[${y}])`, () => {
        t.error(), e.assign(c, !1).break(g);
      })));
    }
  }
};
kf.default = Kj;
var If = {};
Object.defineProperty(If, "__esModule", { value: !0 });
const _u = ve, Gj = G, Wj = Ga, Hj = {
  message: "must be equal to constant",
  params: ({ schemaCode: t }) => (0, _u._)`{allowedValue: ${t}}`
}, Zj = {
  keyword: "const",
  $data: !0,
  error: Hj,
  code(t) {
    const { gen: e, data: r, $data: n, schemaCode: s, schema: a } = t;
    n || a && typeof a == "object" ? t.fail$data((0, _u._)`!${(0, Gj.useFunc)(e, Wj.default)}(${r}, ${s})`) : t.fail((0, _u._)`${a} !== ${r}`);
  }
};
If.default = Zj;
var Af = {};
Object.defineProperty(Af, "__esModule", { value: !0 });
const sa = ve, Jj = G, Xj = Ga, Yj = {
  message: "must be equal to one of the allowed values",
  params: ({ schemaCode: t }) => (0, sa._)`{allowedValues: ${t}}`
}, Qj = {
  keyword: "enum",
  schemaType: "array",
  $data: !0,
  error: Yj,
  code(t) {
    const { gen: e, data: r, $data: n, schema: s, schemaCode: a, it: o } = t;
    if (!n && s.length === 0)
      throw new Error("enum must have non-empty array");
    const i = s.length >= o.opts.loopEnum;
    let c;
    const l = () => c ?? (c = (0, Jj.useFunc)(e, Xj.default));
    let u;
    if (i || n)
      u = e.let("valid"), t.block$data(u, d);
    else {
      if (!Array.isArray(s))
        throw new Error("ajv implementation error");
      const h = e.const("vSchema", a);
      u = (0, sa.or)(...s.map((_, y) => p(h, y)));
    }
    t.pass(u);
    function d() {
      e.assign(u, !1), e.forOf("v", a, (h) => e.if((0, sa._)`${l()}(${r}, ${h})`, () => e.assign(u, !0).break()));
    }
    function p(h, _) {
      const y = s[_];
      return typeof y == "object" && y !== null ? (0, sa._)`${l()}(${r}, ${h}[${_}])` : (0, sa._)`${r} === ${y}`;
    }
  }
};
Af.default = Qj;
Object.defineProperty($f, "__esModule", { value: !0 });
const eM = wf, tM = vf, rM = bf, nM = Sf, sM = Rf, aM = Pf, oM = Of, iM = kf, cM = If, lM = Af, uM = [
  // number
  eM.default,
  tM.default,
  // string
  rM.default,
  nM.default,
  // object
  sM.default,
  aM.default,
  // array
  oM.default,
  iM.default,
  // any
  { keyword: "type", schemaType: ["string", "array"] },
  { keyword: "nullable", schemaType: "boolean" },
  cM.default,
  lM.default
];
$f.default = uM;
var Tf = {}, Os = {};
Object.defineProperty(Os, "__esModule", { value: !0 });
Os.validateAdditionalItems = void 0;
const Rn = ve, $u = G, dM = {
  message: ({ params: { len: t } }) => (0, Rn.str)`must NOT have more than ${t} items`,
  params: ({ params: { len: t } }) => (0, Rn._)`{limit: ${t}}`
}, fM = {
  keyword: "additionalItems",
  type: "array",
  schemaType: ["boolean", "object"],
  before: "uniqueItems",
  error: dM,
  code(t) {
    const { parentSchema: e, it: r } = t, { items: n } = e;
    if (!Array.isArray(n)) {
      (0, $u.checkStrictMode)(r, '"additionalItems" is ignored when "items" is not an array of schemas');
      return;
    }
    D$(t, n);
  }
};
function D$(t, e) {
  const { gen: r, schema: n, data: s, keyword: a, it: o } = t;
  o.items = !0;
  const i = r.const("len", (0, Rn._)`${s}.length`);
  if (n === !1)
    t.setParams({ len: e.length }), t.pass((0, Rn._)`${i} <= ${e.length}`);
  else if (typeof n == "object" && !(0, $u.alwaysValidSchema)(o, n)) {
    const l = r.var("valid", (0, Rn._)`${i} <= ${e.length}`);
    r.if((0, Rn.not)(l), () => c(l)), t.ok(l);
  }
  function c(l) {
    r.forRange("i", e.length, i, (u) => {
      t.subschema({ keyword: a, dataProp: u, dataPropType: $u.Type.Num }, l), o.allErrors || r.if((0, Rn.not)(l), () => r.break());
    });
  }
}
Os.validateAdditionalItems = D$;
Os.default = fM;
var Nf = {}, ks = {};
Object.defineProperty(ks, "__esModule", { value: !0 });
ks.validateTuple = void 0;
const Em = ve, oi = G, hM = Re, pM = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "array", "boolean"],
  before: "uniqueItems",
  code(t) {
    const { schema: e, it: r } = t;
    if (Array.isArray(e))
      return x$(t, "additionalItems", e);
    r.items = !0, !(0, oi.alwaysValidSchema)(r, e) && t.ok((0, hM.validateArray)(t));
  }
};
function x$(t, e, r = t.schema) {
  const { gen: n, parentSchema: s, data: a, keyword: o, it: i } = t;
  u(s), i.opts.unevaluated && r.length && i.items !== !0 && (i.items = oi.mergeEvaluated.items(n, r.length, i.items));
  const c = n.name("valid"), l = n.const("len", (0, Em._)`${a}.length`);
  r.forEach((d, p) => {
    (0, oi.alwaysValidSchema)(i, d) || (n.if((0, Em._)`${l} > ${p}`, () => t.subschema({
      keyword: o,
      schemaProp: p,
      dataProp: p
    }, c)), t.ok(c));
  });
  function u(d) {
    const { opts: p, errSchemaPath: h } = i, _ = r.length, y = _ === d.minItems && (_ === d.maxItems || d[e] === !1);
    if (p.strictTuples && !y) {
      const $ = `"${o}" is ${_}-tuple, but minItems or maxItems/${e} are not specified or different at path "${h}"`;
      (0, oi.checkStrictMode)(i, $, p.strictTuples);
    }
  }
}
ks.validateTuple = x$;
ks.default = pM;
Object.defineProperty(Nf, "__esModule", { value: !0 });
const mM = ks, gM = {
  keyword: "prefixItems",
  type: "array",
  schemaType: ["array"],
  before: "uniqueItems",
  code: (t) => (0, mM.validateTuple)(t, "items")
};
Nf.default = gM;
var Cf = {};
Object.defineProperty(Cf, "__esModule", { value: !0 });
const Sm = ve, yM = G, _M = Re, $M = Os, wM = {
  message: ({ params: { len: t } }) => (0, Sm.str)`must NOT have more than ${t} items`,
  params: ({ params: { len: t } }) => (0, Sm._)`{limit: ${t}}`
}, vM = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  error: wM,
  code(t) {
    const { schema: e, parentSchema: r, it: n } = t, { prefixItems: s } = r;
    n.items = !0, !(0, yM.alwaysValidSchema)(n, e) && (s ? (0, $M.validateAdditionalItems)(t, s) : t.ok((0, _M.validateArray)(t)));
  }
};
Cf.default = vM;
var jf = {};
Object.defineProperty(jf, "__esModule", { value: !0 });
const Gt = ve, go = G, bM = {
  message: ({ params: { min: t, max: e } }) => e === void 0 ? (0, Gt.str)`must contain at least ${t} valid item(s)` : (0, Gt.str)`must contain at least ${t} and no more than ${e} valid item(s)`,
  params: ({ params: { min: t, max: e } }) => e === void 0 ? (0, Gt._)`{minContains: ${t}}` : (0, Gt._)`{minContains: ${t}, maxContains: ${e}}`
}, EM = {
  keyword: "contains",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  trackErrors: !0,
  error: bM,
  code(t) {
    const { gen: e, schema: r, parentSchema: n, data: s, it: a } = t;
    let o, i;
    const { minContains: c, maxContains: l } = n;
    a.opts.next ? (o = c === void 0 ? 1 : c, i = l) : o = 1;
    const u = e.const("len", (0, Gt._)`${s}.length`);
    if (t.setParams({ min: o, max: i }), i === void 0 && o === 0) {
      (0, go.checkStrictMode)(a, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
      return;
    }
    if (i !== void 0 && o > i) {
      (0, go.checkStrictMode)(a, '"minContains" > "maxContains" is always invalid'), t.fail();
      return;
    }
    if ((0, go.alwaysValidSchema)(a, r)) {
      let y = (0, Gt._)`${u} >= ${o}`;
      i !== void 0 && (y = (0, Gt._)`${y} && ${u} <= ${i}`), t.pass(y);
      return;
    }
    a.items = !0;
    const d = e.name("valid");
    i === void 0 && o === 1 ? h(d, () => e.if(d, () => e.break())) : o === 0 ? (e.let(d, !0), i !== void 0 && e.if((0, Gt._)`${s}.length > 0`, p)) : (e.let(d, !1), p()), t.result(d, () => t.reset());
    function p() {
      const y = e.name("_valid"), $ = e.let("count", 0);
      h(y, () => e.if(y, () => _($)));
    }
    function h(y, $) {
      e.forRange("i", 0, u, (g) => {
        t.subschema({
          keyword: "contains",
          dataProp: g,
          dataPropType: go.Type.Num,
          compositeRule: !0
        }, y), $();
      });
    }
    function _(y) {
      e.code((0, Gt._)`${y}++`), i === void 0 ? e.if((0, Gt._)`${y} >= ${o}`, () => e.assign(d, !0).break()) : (e.if((0, Gt._)`${y} > ${i}`, () => e.assign(d, !1).break()), o === 1 ? e.assign(d, !0) : e.if((0, Gt._)`${y} >= ${o}`, () => e.assign(d, !0)));
    }
  }
};
jf.default = EM;
var L$ = {};
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.validateSchemaDeps = t.validatePropertyDeps = t.error = void 0;
  const e = ve, r = G, n = Re;
  t.error = {
    message: ({ params: { property: c, depsCount: l, deps: u } }) => {
      const d = l === 1 ? "property" : "properties";
      return (0, e.str)`must have ${d} ${u} when property ${c} is present`;
    },
    params: ({ params: { property: c, depsCount: l, deps: u, missingProperty: d } }) => (0, e._)`{property: ${c},
    missingProperty: ${d},
    depsCount: ${l},
    deps: ${u}}`
    // TODO change to reference
  };
  const s = {
    keyword: "dependencies",
    type: "object",
    schemaType: "object",
    error: t.error,
    code(c) {
      const [l, u] = a(c);
      o(c, l), i(c, u);
    }
  };
  function a({ schema: c }) {
    const l = {}, u = {};
    for (const d in c) {
      if (d === "__proto__")
        continue;
      const p = Array.isArray(c[d]) ? l : u;
      p[d] = c[d];
    }
    return [l, u];
  }
  function o(c, l = c.schema) {
    const { gen: u, data: d, it: p } = c;
    if (Object.keys(l).length === 0)
      return;
    const h = u.let("missing");
    for (const _ in l) {
      const y = l[_];
      if (y.length === 0)
        continue;
      const $ = (0, n.propertyInData)(u, d, _, p.opts.ownProperties);
      c.setParams({
        property: _,
        depsCount: y.length,
        deps: y.join(", ")
      }), p.allErrors ? u.if($, () => {
        for (const g of y)
          (0, n.checkReportMissingProp)(c, g);
      }) : (u.if((0, e._)`${$} && (${(0, n.checkMissingProp)(c, y, h)})`), (0, n.reportMissingProp)(c, h), u.else());
    }
  }
  t.validatePropertyDeps = o;
  function i(c, l = c.schema) {
    const { gen: u, data: d, keyword: p, it: h } = c, _ = u.name("valid");
    for (const y in l)
      (0, r.alwaysValidSchema)(h, l[y]) || (u.if(
        (0, n.propertyInData)(u, d, y, h.opts.ownProperties),
        () => {
          const $ = c.subschema({ keyword: p, schemaProp: y }, _);
          c.mergeValidEvaluated($, _);
        },
        () => u.var(_, !0)
        // TODO var
      ), c.ok(_));
  }
  t.validateSchemaDeps = i, t.default = s;
})(L$);
var Mf = {};
Object.defineProperty(Mf, "__esModule", { value: !0 });
const F$ = ve, SM = G, RM = {
  message: "property name must be valid",
  params: ({ params: t }) => (0, F$._)`{propertyName: ${t.propertyName}}`
}, PM = {
  keyword: "propertyNames",
  type: "object",
  schemaType: ["object", "boolean"],
  error: RM,
  code(t) {
    const { gen: e, schema: r, data: n, it: s } = t;
    if ((0, SM.alwaysValidSchema)(s, r))
      return;
    const a = e.name("valid");
    e.forIn("key", n, (o) => {
      t.setParams({ propertyName: o }), t.subschema({
        keyword: "propertyNames",
        data: o,
        dataTypes: ["string"],
        propertyName: o,
        compositeRule: !0
      }, a), e.if((0, F$.not)(a), () => {
        t.error(!0), s.allErrors || e.break();
      });
    }), t.ok(a);
  }
};
Mf.default = PM;
var mc = {};
Object.defineProperty(mc, "__esModule", { value: !0 });
const yo = Re, er = ve, OM = vr, _o = G, kM = {
  message: "must NOT have additional properties",
  params: ({ params: t }) => (0, er._)`{additionalProperty: ${t.additionalProperty}}`
}, IM = {
  keyword: "additionalProperties",
  type: ["object"],
  schemaType: ["boolean", "object"],
  allowUndefined: !0,
  trackErrors: !0,
  error: kM,
  code(t) {
    const { gen: e, schema: r, parentSchema: n, data: s, errsCount: a, it: o } = t;
    if (!a)
      throw new Error("ajv implementation error");
    const { allErrors: i, opts: c } = o;
    if (o.props = !0, c.removeAdditional !== "all" && (0, _o.alwaysValidSchema)(o, r))
      return;
    const l = (0, yo.allSchemaProperties)(n.properties), u = (0, yo.allSchemaProperties)(n.patternProperties);
    d(), t.ok((0, er._)`${a} === ${OM.default.errors}`);
    function d() {
      e.forIn("key", s, ($) => {
        !l.length && !u.length ? _($) : e.if(p($), () => _($));
      });
    }
    function p($) {
      let g;
      if (l.length > 8) {
        const w = (0, _o.schemaRefOrVal)(o, n.properties, "properties");
        g = (0, yo.isOwnProperty)(e, w, $);
      } else l.length ? g = (0, er.or)(...l.map((w) => (0, er._)`${$} === ${w}`)) : g = er.nil;
      return u.length && (g = (0, er.or)(g, ...u.map((w) => (0, er._)`${(0, yo.usePattern)(t, w)}.test(${$})`))), (0, er.not)(g);
    }
    function h($) {
      e.code((0, er._)`delete ${s}[${$}]`);
    }
    function _($) {
      if (c.removeAdditional === "all" || c.removeAdditional && r === !1) {
        h($);
        return;
      }
      if (r === !1) {
        t.setParams({ additionalProperty: $ }), t.error(), i || e.break();
        return;
      }
      if (typeof r == "object" && !(0, _o.alwaysValidSchema)(o, r)) {
        const g = e.name("valid");
        c.removeAdditional === "failing" ? (y($, g, !1), e.if((0, er.not)(g), () => {
          t.reset(), h($);
        })) : (y($, g), i || e.if((0, er.not)(g), () => e.break()));
      }
    }
    function y($, g, w) {
      const E = {
        keyword: "additionalProperties",
        dataProp: $,
        dataPropType: _o.Type.Str
      };
      w === !1 && Object.assign(E, {
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }), t.subschema(E, g);
    }
  }
};
mc.default = IM;
var Df = {};
Object.defineProperty(Df, "__esModule", { value: !0 });
const AM = dc(), Rm = Re, Rl = G, Pm = mc, TM = {
  keyword: "properties",
  type: "object",
  schemaType: "object",
  code(t) {
    const { gen: e, schema: r, parentSchema: n, data: s, it: a } = t;
    a.opts.removeAdditional === "all" && n.additionalProperties === void 0 && Pm.default.code(new AM.KeywordCxt(a, Pm.default, "additionalProperties"));
    const o = (0, Rm.allSchemaProperties)(r);
    for (const d of o)
      a.definedProperties.add(d);
    a.opts.unevaluated && o.length && a.props !== !0 && (a.props = Rl.mergeEvaluated.props(e, (0, Rl.toHash)(o), a.props));
    const i = o.filter((d) => !(0, Rl.alwaysValidSchema)(a, r[d]));
    if (i.length === 0)
      return;
    const c = e.name("valid");
    for (const d of i)
      l(d) ? u(d) : (e.if((0, Rm.propertyInData)(e, s, d, a.opts.ownProperties)), u(d), a.allErrors || e.else().var(c, !0), e.endIf()), t.it.definedProperties.add(d), t.ok(c);
    function l(d) {
      return a.opts.useDefaults && !a.compositeRule && r[d].default !== void 0;
    }
    function u(d) {
      t.subschema({
        keyword: "properties",
        schemaProp: d,
        dataProp: d
      }, c);
    }
  }
};
Df.default = TM;
var xf = {};
Object.defineProperty(xf, "__esModule", { value: !0 });
const Om = Re, $o = ve, km = G, Im = G, NM = {
  keyword: "patternProperties",
  type: "object",
  schemaType: "object",
  code(t) {
    const { gen: e, schema: r, data: n, parentSchema: s, it: a } = t, { opts: o } = a, i = (0, Om.allSchemaProperties)(r), c = i.filter((y) => (0, km.alwaysValidSchema)(a, r[y]));
    if (i.length === 0 || c.length === i.length && (!a.opts.unevaluated || a.props === !0))
      return;
    const l = o.strictSchema && !o.allowMatchingProperties && s.properties, u = e.name("valid");
    a.props !== !0 && !(a.props instanceof $o.Name) && (a.props = (0, Im.evaluatedPropsToName)(e, a.props));
    const { props: d } = a;
    p();
    function p() {
      for (const y of i)
        l && h(y), a.allErrors ? _(y) : (e.var(u, !0), _(y), e.if(u));
    }
    function h(y) {
      for (const $ in l)
        new RegExp(y).test($) && (0, km.checkStrictMode)(a, `property ${$} matches pattern ${y} (use allowMatchingProperties)`);
    }
    function _(y) {
      e.forIn("key", n, ($) => {
        e.if((0, $o._)`${(0, Om.usePattern)(t, y)}.test(${$})`, () => {
          const g = c.includes(y);
          g || t.subschema({
            keyword: "patternProperties",
            schemaProp: y,
            dataProp: $,
            dataPropType: Im.Type.Str
          }, u), a.opts.unevaluated && d !== !0 ? e.assign((0, $o._)`${d}[${$}]`, !0) : !g && !a.allErrors && e.if((0, $o.not)(u), () => e.break());
        });
      });
    }
  }
};
xf.default = NM;
var Lf = {};
Object.defineProperty(Lf, "__esModule", { value: !0 });
const CM = G, jM = {
  keyword: "not",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  code(t) {
    const { gen: e, schema: r, it: n } = t;
    if ((0, CM.alwaysValidSchema)(n, r)) {
      t.fail();
      return;
    }
    const s = e.name("valid");
    t.subschema({
      keyword: "not",
      compositeRule: !0,
      createErrors: !1,
      allErrors: !1
    }, s), t.failResult(s, () => t.reset(), () => t.error());
  },
  error: { message: "must NOT be valid" }
};
Lf.default = jM;
var Ff = {};
Object.defineProperty(Ff, "__esModule", { value: !0 });
const MM = Re, DM = {
  keyword: "anyOf",
  schemaType: "array",
  trackErrors: !0,
  code: MM.validateUnion,
  error: { message: "must match a schema in anyOf" }
};
Ff.default = DM;
var zf = {};
Object.defineProperty(zf, "__esModule", { value: !0 });
const ii = ve, xM = G, LM = {
  message: "must match exactly one schema in oneOf",
  params: ({ params: t }) => (0, ii._)`{passingSchemas: ${t.passing}}`
}, FM = {
  keyword: "oneOf",
  schemaType: "array",
  trackErrors: !0,
  error: LM,
  code(t) {
    const { gen: e, schema: r, parentSchema: n, it: s } = t;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    if (s.opts.discriminator && n.discriminator)
      return;
    const a = r, o = e.let("valid", !1), i = e.let("passing", null), c = e.name("_valid");
    t.setParams({ passing: i }), e.block(l), t.result(o, () => t.reset(), () => t.error(!0));
    function l() {
      a.forEach((u, d) => {
        let p;
        (0, xM.alwaysValidSchema)(s, u) ? e.var(c, !0) : p = t.subschema({
          keyword: "oneOf",
          schemaProp: d,
          compositeRule: !0
        }, c), d > 0 && e.if((0, ii._)`${c} && ${o}`).assign(o, !1).assign(i, (0, ii._)`[${i}, ${d}]`).else(), e.if(c, () => {
          e.assign(o, !0), e.assign(i, d), p && t.mergeEvaluated(p, ii.Name);
        });
      });
    }
  }
};
zf.default = FM;
var Uf = {};
Object.defineProperty(Uf, "__esModule", { value: !0 });
const zM = G, UM = {
  keyword: "allOf",
  schemaType: "array",
  code(t) {
    const { gen: e, schema: r, it: n } = t;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    const s = e.name("valid");
    r.forEach((a, o) => {
      if ((0, zM.alwaysValidSchema)(n, a))
        return;
      const i = t.subschema({ keyword: "allOf", schemaProp: o }, s);
      t.ok(s), t.mergeEvaluated(i);
    });
  }
};
Uf.default = UM;
var Vf = {};
Object.defineProperty(Vf, "__esModule", { value: !0 });
const Di = ve, z$ = G, VM = {
  message: ({ params: t }) => (0, Di.str)`must match "${t.ifClause}" schema`,
  params: ({ params: t }) => (0, Di._)`{failingKeyword: ${t.ifClause}}`
}, qM = {
  keyword: "if",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  error: VM,
  code(t) {
    const { gen: e, parentSchema: r, it: n } = t;
    r.then === void 0 && r.else === void 0 && (0, z$.checkStrictMode)(n, '"if" without "then" and "else" is ignored');
    const s = Am(n, "then"), a = Am(n, "else");
    if (!s && !a)
      return;
    const o = e.let("valid", !0), i = e.name("_valid");
    if (c(), t.reset(), s && a) {
      const u = e.let("ifClause");
      t.setParams({ ifClause: u }), e.if(i, l("then", u), l("else", u));
    } else s ? e.if(i, l("then")) : e.if((0, Di.not)(i), l("else"));
    t.pass(o, () => t.error(!0));
    function c() {
      const u = t.subschema({
        keyword: "if",
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }, i);
      t.mergeEvaluated(u);
    }
    function l(u, d) {
      return () => {
        const p = t.subschema({ keyword: u }, i);
        e.assign(o, i), t.mergeValidEvaluated(p, o), d ? e.assign(d, (0, Di._)`${u}`) : t.setParams({ ifClause: u });
      };
    }
  }
};
function Am(t, e) {
  const r = t.schema[e];
  return r !== void 0 && !(0, z$.alwaysValidSchema)(t, r);
}
Vf.default = qM;
var qf = {};
Object.defineProperty(qf, "__esModule", { value: !0 });
const BM = G, KM = {
  keyword: ["then", "else"],
  schemaType: ["object", "boolean"],
  code({ keyword: t, parentSchema: e, it: r }) {
    e.if === void 0 && (0, BM.checkStrictMode)(r, `"${t}" without "if" is ignored`);
  }
};
qf.default = KM;
Object.defineProperty(Tf, "__esModule", { value: !0 });
const GM = Os, WM = Nf, HM = ks, ZM = Cf, JM = jf, XM = L$, YM = Mf, QM = mc, eD = Df, tD = xf, rD = Lf, nD = Ff, sD = zf, aD = Uf, oD = Vf, iD = qf;
function cD(t = !1) {
  const e = [
    // any
    rD.default,
    nD.default,
    sD.default,
    aD.default,
    oD.default,
    iD.default,
    // object
    YM.default,
    QM.default,
    XM.default,
    eD.default,
    tD.default
  ];
  return t ? e.push(WM.default, ZM.default) : e.push(GM.default, HM.default), e.push(JM.default), e;
}
Tf.default = cD;
var Bf = {}, Kf = {};
Object.defineProperty(Kf, "__esModule", { value: !0 });
const qe = ve, lD = {
  message: ({ schemaCode: t }) => (0, qe.str)`must match format "${t}"`,
  params: ({ schemaCode: t }) => (0, qe._)`{format: ${t}}`
}, uD = {
  keyword: "format",
  type: ["number", "string"],
  schemaType: "string",
  $data: !0,
  error: lD,
  code(t, e) {
    const { gen: r, data: n, $data: s, schema: a, schemaCode: o, it: i } = t, { opts: c, errSchemaPath: l, schemaEnv: u, self: d } = i;
    if (!c.validateFormats)
      return;
    s ? p() : h();
    function p() {
      const _ = r.scopeValue("formats", {
        ref: d.formats,
        code: c.code.formats
      }), y = r.const("fDef", (0, qe._)`${_}[${o}]`), $ = r.let("fType"), g = r.let("format");
      r.if((0, qe._)`typeof ${y} == "object" && !(${y} instanceof RegExp)`, () => r.assign($, (0, qe._)`${y}.type || "string"`).assign(g, (0, qe._)`${y}.validate`), () => r.assign($, (0, qe._)`"string"`).assign(g, y)), t.fail$data((0, qe.or)(w(), E()));
      function w() {
        return c.strictSchema === !1 ? qe.nil : (0, qe._)`${o} && !${g}`;
      }
      function E() {
        const P = u.$async ? (0, qe._)`(${y}.async ? await ${g}(${n}) : ${g}(${n}))` : (0, qe._)`${g}(${n})`, I = (0, qe._)`(typeof ${g} == "function" ? ${P} : ${g}.test(${n}))`;
        return (0, qe._)`${g} && ${g} !== true && ${$} === ${e} && !${I}`;
      }
    }
    function h() {
      const _ = d.formats[a];
      if (!_) {
        w();
        return;
      }
      if (_ === !0)
        return;
      const [y, $, g] = E(_);
      y === e && t.pass(P());
      function w() {
        if (c.strictSchema === !1) {
          d.logger.warn(I());
          return;
        }
        throw new Error(I());
        function I() {
          return `unknown format "${a}" ignored in schema at path "${l}"`;
        }
      }
      function E(I) {
        const D = I instanceof RegExp ? (0, qe.regexpCode)(I) : c.code.formats ? (0, qe._)`${c.code.formats}${(0, qe.getProperty)(a)}` : void 0, z = r.scopeValue("formats", { key: a, ref: I, code: D });
        return typeof I == "object" && !(I instanceof RegExp) ? [I.type || "string", I.validate, (0, qe._)`${z}.validate`] : ["string", I, z];
      }
      function P() {
        if (typeof _ == "object" && !(_ instanceof RegExp) && _.async) {
          if (!u.$async)
            throw new Error("async format in sync schema");
          return (0, qe._)`await ${g}(${n})`;
        }
        return typeof $ == "function" ? (0, qe._)`${g}(${n})` : (0, qe._)`${g}.test(${n})`;
      }
    }
  }
};
Kf.default = uD;
Object.defineProperty(Bf, "__esModule", { value: !0 });
const dD = Kf, fD = [dD.default];
Bf.default = fD;
var ws = {};
Object.defineProperty(ws, "__esModule", { value: !0 });
ws.contentVocabulary = ws.metadataVocabulary = void 0;
ws.metadataVocabulary = [
  "title",
  "description",
  "default",
  "deprecated",
  "readOnly",
  "writeOnly",
  "examples"
];
ws.contentVocabulary = [
  "contentMediaType",
  "contentEncoding",
  "contentSchema"
];
Object.defineProperty(gf, "__esModule", { value: !0 });
const hD = yf, pD = $f, mD = Tf, gD = Bf, Tm = ws, yD = [
  hD.default,
  pD.default,
  (0, mD.default)(),
  gD.default,
  Tm.metadataVocabulary,
  Tm.contentVocabulary
];
gf.default = yD;
var Gf = {}, gc = {};
Object.defineProperty(gc, "__esModule", { value: !0 });
gc.DiscrError = void 0;
var Nm;
(function(t) {
  t.Tag = "tag", t.Mapping = "mapping";
})(Nm || (gc.DiscrError = Nm = {}));
Object.defineProperty(Gf, "__esModule", { value: !0 });
const Xn = ve, wu = gc, Cm = It, _D = fc(), $D = G, wD = {
  message: ({ params: { discrError: t, tagName: e } }) => t === wu.DiscrError.Tag ? `tag "${e}" must be string` : `value of tag "${e}" must be in oneOf`,
  params: ({ params: { discrError: t, tag: e, tagName: r } }) => (0, Xn._)`{error: ${t}, tag: ${r}, tagValue: ${e}}`
}, vD = {
  keyword: "discriminator",
  type: "object",
  schemaType: "object",
  error: wD,
  code(t) {
    const { gen: e, data: r, schema: n, parentSchema: s, it: a } = t, { oneOf: o } = s;
    if (!a.opts.discriminator)
      throw new Error("discriminator: requires discriminator option");
    const i = n.propertyName;
    if (typeof i != "string")
      throw new Error("discriminator: requires propertyName");
    if (n.mapping)
      throw new Error("discriminator: mapping is not supported");
    if (!o)
      throw new Error("discriminator: requires oneOf keyword");
    const c = e.let("valid", !1), l = e.const("tag", (0, Xn._)`${r}${(0, Xn.getProperty)(i)}`);
    e.if((0, Xn._)`typeof ${l} == "string"`, () => u(), () => t.error(!1, { discrError: wu.DiscrError.Tag, tag: l, tagName: i })), t.ok(c);
    function u() {
      const h = p();
      e.if(!1);
      for (const _ in h)
        e.elseIf((0, Xn._)`${l} === ${_}`), e.assign(c, d(h[_]));
      e.else(), t.error(!1, { discrError: wu.DiscrError.Mapping, tag: l, tagName: i }), e.endIf();
    }
    function d(h) {
      const _ = e.name("valid"), y = t.subschema({ keyword: "oneOf", schemaProp: h }, _);
      return t.mergeEvaluated(y, Xn.Name), _;
    }
    function p() {
      var h;
      const _ = {}, y = g(s);
      let $ = !0;
      for (let P = 0; P < o.length; P++) {
        let I = o[P];
        if (I != null && I.$ref && !(0, $D.schemaHasRulesButRef)(I, a.self.RULES)) {
          const z = I.$ref;
          if (I = Cm.resolveRef.call(a.self, a.schemaEnv.root, a.baseId, z), I instanceof Cm.SchemaEnv && (I = I.schema), I === void 0)
            throw new _D.default(a.opts.uriResolver, a.baseId, z);
        }
        const D = (h = I == null ? void 0 : I.properties) === null || h === void 0 ? void 0 : h[i];
        if (typeof D != "object")
          throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${i}"`);
        $ = $ && (y || g(I)), w(D, P);
      }
      if (!$)
        throw new Error(`discriminator: "${i}" must be required`);
      return _;
      function g({ required: P }) {
        return Array.isArray(P) && P.includes(i);
      }
      function w(P, I) {
        if (P.const)
          E(P.const, I);
        else if (P.enum)
          for (const D of P.enum)
            E(D, I);
        else
          throw new Error(`discriminator: "properties/${i}" must have "const" or "enum"`);
      }
      function E(P, I) {
        if (typeof P != "string" || P in _)
          throw new Error(`discriminator: "${i}" values must be unique strings`);
        _[P] = I;
      }
    }
  }
};
Gf.default = vD;
const bD = "http://json-schema.org/draft-07/schema#", ED = "http://json-schema.org/draft-07/schema#", SD = "Core schema meta-schema", RD = {
  schemaArray: {
    type: "array",
    minItems: 1,
    items: {
      $ref: "#"
    }
  },
  nonNegativeInteger: {
    type: "integer",
    minimum: 0
  },
  nonNegativeIntegerDefault0: {
    allOf: [
      {
        $ref: "#/definitions/nonNegativeInteger"
      },
      {
        default: 0
      }
    ]
  },
  simpleTypes: {
    enum: [
      "array",
      "boolean",
      "integer",
      "null",
      "number",
      "object",
      "string"
    ]
  },
  stringArray: {
    type: "array",
    items: {
      type: "string"
    },
    uniqueItems: !0,
    default: []
  }
}, PD = [
  "object",
  "boolean"
], OD = {
  $id: {
    type: "string",
    format: "uri-reference"
  },
  $schema: {
    type: "string",
    format: "uri"
  },
  $ref: {
    type: "string",
    format: "uri-reference"
  },
  $comment: {
    type: "string"
  },
  title: {
    type: "string"
  },
  description: {
    type: "string"
  },
  default: !0,
  readOnly: {
    type: "boolean",
    default: !1
  },
  examples: {
    type: "array",
    items: !0
  },
  multipleOf: {
    type: "number",
    exclusiveMinimum: 0
  },
  maximum: {
    type: "number"
  },
  exclusiveMaximum: {
    type: "number"
  },
  minimum: {
    type: "number"
  },
  exclusiveMinimum: {
    type: "number"
  },
  maxLength: {
    $ref: "#/definitions/nonNegativeInteger"
  },
  minLength: {
    $ref: "#/definitions/nonNegativeIntegerDefault0"
  },
  pattern: {
    type: "string",
    format: "regex"
  },
  additionalItems: {
    $ref: "#"
  },
  items: {
    anyOf: [
      {
        $ref: "#"
      },
      {
        $ref: "#/definitions/schemaArray"
      }
    ],
    default: !0
  },
  maxItems: {
    $ref: "#/definitions/nonNegativeInteger"
  },
  minItems: {
    $ref: "#/definitions/nonNegativeIntegerDefault0"
  },
  uniqueItems: {
    type: "boolean",
    default: !1
  },
  contains: {
    $ref: "#"
  },
  maxProperties: {
    $ref: "#/definitions/nonNegativeInteger"
  },
  minProperties: {
    $ref: "#/definitions/nonNegativeIntegerDefault0"
  },
  required: {
    $ref: "#/definitions/stringArray"
  },
  additionalProperties: {
    $ref: "#"
  },
  definitions: {
    type: "object",
    additionalProperties: {
      $ref: "#"
    },
    default: {}
  },
  properties: {
    type: "object",
    additionalProperties: {
      $ref: "#"
    },
    default: {}
  },
  patternProperties: {
    type: "object",
    additionalProperties: {
      $ref: "#"
    },
    propertyNames: {
      format: "regex"
    },
    default: {}
  },
  dependencies: {
    type: "object",
    additionalProperties: {
      anyOf: [
        {
          $ref: "#"
        },
        {
          $ref: "#/definitions/stringArray"
        }
      ]
    }
  },
  propertyNames: {
    $ref: "#"
  },
  const: !0,
  enum: {
    type: "array",
    items: !0,
    minItems: 1,
    uniqueItems: !0
  },
  type: {
    anyOf: [
      {
        $ref: "#/definitions/simpleTypes"
      },
      {
        type: "array",
        items: {
          $ref: "#/definitions/simpleTypes"
        },
        minItems: 1,
        uniqueItems: !0
      }
    ]
  },
  format: {
    type: "string"
  },
  contentMediaType: {
    type: "string"
  },
  contentEncoding: {
    type: "string"
  },
  if: {
    $ref: "#"
  },
  then: {
    $ref: "#"
  },
  else: {
    $ref: "#"
  },
  allOf: {
    $ref: "#/definitions/schemaArray"
  },
  anyOf: {
    $ref: "#/definitions/schemaArray"
  },
  oneOf: {
    $ref: "#/definitions/schemaArray"
  },
  not: {
    $ref: "#"
  }
}, kD = {
  $schema: bD,
  $id: ED,
  title: SD,
  definitions: RD,
  type: PD,
  properties: OD,
  default: !0
};
(function(t, e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.MissingRefError = e.ValidationError = e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = e.Ajv = void 0;
  const r = p$, n = gf, s = Gf, a = kD, o = ["/properties"], i = "http://json-schema.org/draft-07/schema";
  class c extends r.default {
    _addVocabularies() {
      super._addVocabularies(), n.default.forEach((_) => this.addVocabulary(_)), this.opts.discriminator && this.addKeyword(s.default);
    }
    _addDefaultMetaSchema() {
      if (super._addDefaultMetaSchema(), !this.opts.meta)
        return;
      const _ = this.opts.$data ? this.$dataMetaSchema(a, o) : a;
      this.addMetaSchema(_, i, !1), this.refs["http://json-schema.org/schema"] = i;
    }
    defaultMeta() {
      return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(i) ? i : void 0);
    }
  }
  e.Ajv = c, t.exports = e = c, t.exports.Ajv = c, Object.defineProperty(e, "__esModule", { value: !0 }), e.default = c;
  var l = dc();
  Object.defineProperty(e, "KeywordCxt", { enumerable: !0, get: function() {
    return l.KeywordCxt;
  } });
  var u = ve;
  Object.defineProperty(e, "_", { enumerable: !0, get: function() {
    return u._;
  } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
    return u.str;
  } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
    return u.stringify;
  } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
    return u.nil;
  } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
    return u.Name;
  } }), Object.defineProperty(e, "CodeGen", { enumerable: !0, get: function() {
    return u.CodeGen;
  } });
  var d = Ka;
  Object.defineProperty(e, "ValidationError", { enumerable: !0, get: function() {
    return d.default;
  } });
  var p = fc();
  Object.defineProperty(e, "MissingRefError", { enumerable: !0, get: function() {
    return p.default;
  } });
})(hu, hu.exports);
var ID = hu.exports;
(function(t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.formatLimitDefinition = void 0;
  const e = ID, r = ve, n = r.operators, s = {
    formatMaximum: { okStr: "<=", ok: n.LTE, fail: n.GT },
    formatMinimum: { okStr: ">=", ok: n.GTE, fail: n.LT },
    formatExclusiveMaximum: { okStr: "<", ok: n.LT, fail: n.GTE },
    formatExclusiveMinimum: { okStr: ">", ok: n.GT, fail: n.LTE }
  }, a = {
    message: ({ keyword: i, schemaCode: c }) => (0, r.str)`should be ${s[i].okStr} ${c}`,
    params: ({ keyword: i, schemaCode: c }) => (0, r._)`{comparison: ${s[i].okStr}, limit: ${c}}`
  };
  t.formatLimitDefinition = {
    keyword: Object.keys(s),
    type: "string",
    schemaType: "string",
    $data: !0,
    error: a,
    code(i) {
      const { gen: c, data: l, schemaCode: u, keyword: d, it: p } = i, { opts: h, self: _ } = p;
      if (!h.validateFormats)
        return;
      const y = new e.KeywordCxt(p, _.RULES.all.format.definition, "format");
      y.$data ? $() : g();
      function $() {
        const E = c.scopeValue("formats", {
          ref: _.formats,
          code: h.code.formats
        }), P = c.const("fmt", (0, r._)`${E}[${y.schemaCode}]`);
        i.fail$data((0, r.or)((0, r._)`typeof ${P} != "object"`, (0, r._)`${P} instanceof RegExp`, (0, r._)`typeof ${P}.compare != "function"`, w(P)));
      }
      function g() {
        const E = y.schema, P = _.formats[E];
        if (!P || P === !0)
          return;
        if (typeof P != "object" || P instanceof RegExp || typeof P.compare != "function")
          throw new Error(`"${d}": format "${E}" does not define "compare" function`);
        const I = c.scopeValue("formats", {
          key: E,
          ref: P,
          code: h.code.formats ? (0, r._)`${h.code.formats}${(0, r.getProperty)(E)}` : void 0
        });
        i.fail$data(w(I));
      }
      function w(E) {
        return (0, r._)`${E}.compare(${l}, ${u}) ${s[d].fail} 0`;
      }
    },
    dependencies: ["format"]
  };
  const o = (i) => (i.addKeyword(t.formatLimitDefinition), i);
  t.default = o;
})(h$);
(function(t, e) {
  Object.defineProperty(e, "__esModule", { value: !0 });
  const r = f$, n = h$, s = ve, a = new s.Name("fullFormats"), o = new s.Name("fastFormats"), i = (l, u = { keywords: !0 }) => {
    if (Array.isArray(u))
      return c(l, u, r.fullFormats, a), l;
    const [d, p] = u.mode === "fast" ? [r.fastFormats, o] : [r.fullFormats, a], h = u.formats || r.formatNames;
    return c(l, h, d, p), u.keywords && (0, n.default)(l), l;
  };
  i.get = (l, u = "full") => {
    const p = (u === "fast" ? r.fastFormats : r.fullFormats)[l];
    if (!p)
      throw new Error(`Unknown format "${l}"`);
    return p;
  };
  function c(l, u, d, p) {
    var h, _;
    (h = (_ = l.opts.code).formats) !== null && h !== void 0 || (_.formats = (0, s._)`require("ajv-formats/dist/formats").${p}`);
    for (const y of u)
      l.addFormat(y, d[y]);
  }
  t.exports = e = i, Object.defineProperty(e, "__esModule", { value: !0 }), e.default = i;
})(fu, fu.exports);
var AD = fu.exports;
const TD = /* @__PURE__ */ Wu(AD), ND = (t, e, r, n) => {
  if (r === "length" || r === "prototype" || r === "arguments" || r === "caller")
    return;
  const s = Object.getOwnPropertyDescriptor(t, r), a = Object.getOwnPropertyDescriptor(e, r);
  !CD(s, a) && n || Object.defineProperty(t, r, a);
}, CD = function(t, e) {
  return t === void 0 || t.configurable || t.writable === e.writable && t.enumerable === e.enumerable && t.configurable === e.configurable && (t.writable || t.value === e.value);
}, jD = (t, e) => {
  const r = Object.getPrototypeOf(e);
  r !== Object.getPrototypeOf(t) && Object.setPrototypeOf(t, r);
}, MD = (t, e) => `/* Wrapped ${t}*/
${e}`, DD = Object.getOwnPropertyDescriptor(Function.prototype, "toString"), xD = Object.getOwnPropertyDescriptor(Function.prototype.toString, "name"), LD = (t, e, r) => {
  const n = r === "" ? "" : `with ${r.trim()}() `, s = MD.bind(null, n, e.toString());
  Object.defineProperty(s, "name", xD);
  const { writable: a, enumerable: o, configurable: i } = DD;
  Object.defineProperty(t, "toString", { value: s, writable: a, enumerable: o, configurable: i });
};
function FD(t, e, { ignoreNonConfigurable: r = !1 } = {}) {
  const { name: n } = t;
  for (const s of Reflect.ownKeys(e))
    ND(t, e, s, r);
  return jD(t, e), LD(t, e, n), t;
}
const jm = (t, e = {}) => {
  if (typeof t != "function")
    throw new TypeError(`Expected the first argument to be a function, got \`${typeof t}\``);
  const {
    wait: r = 0,
    maxWait: n = Number.POSITIVE_INFINITY,
    before: s = !1,
    after: a = !0
  } = e;
  if (r < 0 || n < 0)
    throw new RangeError("`wait` and `maxWait` must not be negative.");
  if (!s && !a)
    throw new Error("Both `before` and `after` are false, function wouldn't be called.");
  let o, i, c;
  const l = function(...u) {
    const d = this, p = () => {
      o = void 0, i && (clearTimeout(i), i = void 0), a && (c = t.apply(d, u));
    }, h = () => {
      i = void 0, o && (clearTimeout(o), o = void 0), a && (c = t.apply(d, u));
    }, _ = s && !o;
    return clearTimeout(o), o = setTimeout(p, r), n > 0 && n !== Number.POSITIVE_INFINITY && !i && (i = setTimeout(h, n)), _ && (c = t.apply(d, u)), c;
  };
  return FD(l, t), l.cancel = () => {
    o && (clearTimeout(o), o = void 0), i && (clearTimeout(i), i = void 0);
  }, l;
};
var vu = { exports: {} };
const zD = "2.0.0", U$ = 256, UD = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
9007199254740991, VD = 16, qD = U$ - 6, BD = [
  "major",
  "premajor",
  "minor",
  "preminor",
  "patch",
  "prepatch",
  "prerelease"
];
var yc = {
  MAX_LENGTH: U$,
  MAX_SAFE_COMPONENT_LENGTH: VD,
  MAX_SAFE_BUILD_LENGTH: qD,
  MAX_SAFE_INTEGER: UD,
  RELEASE_TYPES: BD,
  SEMVER_SPEC_VERSION: zD,
  FLAG_INCLUDE_PRERELEASE: 1,
  FLAG_LOOSE: 2
};
const KD = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...t) => console.error("SEMVER", ...t) : () => {
};
var _c = KD;
(function(t, e) {
  const {
    MAX_SAFE_COMPONENT_LENGTH: r,
    MAX_SAFE_BUILD_LENGTH: n,
    MAX_LENGTH: s
  } = yc, a = _c;
  e = t.exports = {};
  const o = e.re = [], i = e.safeRe = [], c = e.src = [], l = e.safeSrc = [], u = e.t = {};
  let d = 0;
  const p = "[a-zA-Z0-9-]", h = [
    ["\\s", 1],
    ["\\d", s],
    [p, n]
  ], _ = ($) => {
    for (const [g, w] of h)
      $ = $.split(`${g}*`).join(`${g}{0,${w}}`).split(`${g}+`).join(`${g}{1,${w}}`);
    return $;
  }, y = ($, g, w) => {
    const E = _(g), P = d++;
    a($, P, g), u[$] = P, c[P] = g, l[P] = E, o[P] = new RegExp(g, w ? "g" : void 0), i[P] = new RegExp(E, w ? "g" : void 0);
  };
  y("NUMERICIDENTIFIER", "0|[1-9]\\d*"), y("NUMERICIDENTIFIERLOOSE", "\\d+"), y("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${p}*`), y("MAINVERSION", `(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})`), y("MAINVERSIONLOOSE", `(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})`), y("PRERELEASEIDENTIFIER", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIER]})`), y("PRERELEASEIDENTIFIERLOOSE", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIERLOOSE]})`), y("PRERELEASE", `(?:-(${c[u.PRERELEASEIDENTIFIER]}(?:\\.${c[u.PRERELEASEIDENTIFIER]})*))`), y("PRERELEASELOOSE", `(?:-?(${c[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[u.PRERELEASEIDENTIFIERLOOSE]})*))`), y("BUILDIDENTIFIER", `${p}+`), y("BUILD", `(?:\\+(${c[u.BUILDIDENTIFIER]}(?:\\.${c[u.BUILDIDENTIFIER]})*))`), y("FULLPLAIN", `v?${c[u.MAINVERSION]}${c[u.PRERELEASE]}?${c[u.BUILD]}?`), y("FULL", `^${c[u.FULLPLAIN]}$`), y("LOOSEPLAIN", `[v=\\s]*${c[u.MAINVERSIONLOOSE]}${c[u.PRERELEASELOOSE]}?${c[u.BUILD]}?`), y("LOOSE", `^${c[u.LOOSEPLAIN]}$`), y("GTLT", "((?:<|>)?=?)"), y("XRANGEIDENTIFIERLOOSE", `${c[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), y("XRANGEIDENTIFIER", `${c[u.NUMERICIDENTIFIER]}|x|X|\\*`), y("XRANGEPLAIN", `[v=\\s]*(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:${c[u.PRERELEASE]})?${c[u.BUILD]}?)?)?`), y("XRANGEPLAINLOOSE", `[v=\\s]*(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:${c[u.PRERELEASELOOSE]})?${c[u.BUILD]}?)?)?`), y("XRANGE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAIN]}$`), y("XRANGELOOSE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAINLOOSE]}$`), y("COERCEPLAIN", `(^|[^\\d])(\\d{1,${r}})(?:\\.(\\d{1,${r}}))?(?:\\.(\\d{1,${r}}))?`), y("COERCE", `${c[u.COERCEPLAIN]}(?:$|[^\\d])`), y("COERCEFULL", c[u.COERCEPLAIN] + `(?:${c[u.PRERELEASE]})?(?:${c[u.BUILD]})?(?:$|[^\\d])`), y("COERCERTL", c[u.COERCE], !0), y("COERCERTLFULL", c[u.COERCEFULL], !0), y("LONETILDE", "(?:~>?)"), y("TILDETRIM", `(\\s*)${c[u.LONETILDE]}\\s+`, !0), e.tildeTrimReplace = "$1~", y("TILDE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAIN]}$`), y("TILDELOOSE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAINLOOSE]}$`), y("LONECARET", "(?:\\^)"), y("CARETTRIM", `(\\s*)${c[u.LONECARET]}\\s+`, !0), e.caretTrimReplace = "$1^", y("CARET", `^${c[u.LONECARET]}${c[u.XRANGEPLAIN]}$`), y("CARETLOOSE", `^${c[u.LONECARET]}${c[u.XRANGEPLAINLOOSE]}$`), y("COMPARATORLOOSE", `^${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]})$|^$`), y("COMPARATOR", `^${c[u.GTLT]}\\s*(${c[u.FULLPLAIN]})$|^$`), y("COMPARATORTRIM", `(\\s*)${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]}|${c[u.XRANGEPLAIN]})`, !0), e.comparatorTrimReplace = "$1$2$3", y("HYPHENRANGE", `^\\s*(${c[u.XRANGEPLAIN]})\\s+-\\s+(${c[u.XRANGEPLAIN]})\\s*$`), y("HYPHENRANGELOOSE", `^\\s*(${c[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[u.XRANGEPLAINLOOSE]})\\s*$`), y("STAR", "(<|>)?=?\\s*\\*"), y("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), y("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
})(vu, vu.exports);
var Wa = vu.exports;
const GD = Object.freeze({ loose: !0 }), WD = Object.freeze({}), HD = (t) => t ? typeof t != "object" ? GD : t : WD;
var Wf = HD;
const Mm = /^[0-9]+$/, V$ = (t, e) => {
  if (typeof t == "number" && typeof e == "number")
    return t === e ? 0 : t < e ? -1 : 1;
  const r = Mm.test(t), n = Mm.test(e);
  return r && n && (t = +t, e = +e), t === e ? 0 : r && !n ? -1 : n && !r ? 1 : t < e ? -1 : 1;
}, ZD = (t, e) => V$(e, t);
var q$ = {
  compareIdentifiers: V$,
  rcompareIdentifiers: ZD
};
const wo = _c, { MAX_LENGTH: Dm, MAX_SAFE_INTEGER: vo } = yc, { safeRe: bo, t: Eo } = Wa, JD = Wf, { compareIdentifiers: Pl } = q$;
let XD = class hr {
  constructor(e, r) {
    if (r = JD(r), e instanceof hr) {
      if (e.loose === !!r.loose && e.includePrerelease === !!r.includePrerelease)
        return e;
      e = e.version;
    } else if (typeof e != "string")
      throw new TypeError(`Invalid version. Must be a string. Got type "${typeof e}".`);
    if (e.length > Dm)
      throw new TypeError(
        `version is longer than ${Dm} characters`
      );
    wo("SemVer", e, r), this.options = r, this.loose = !!r.loose, this.includePrerelease = !!r.includePrerelease;
    const n = e.trim().match(r.loose ? bo[Eo.LOOSE] : bo[Eo.FULL]);
    if (!n)
      throw new TypeError(`Invalid Version: ${e}`);
    if (this.raw = e, this.major = +n[1], this.minor = +n[2], this.patch = +n[3], this.major > vo || this.major < 0)
      throw new TypeError("Invalid major version");
    if (this.minor > vo || this.minor < 0)
      throw new TypeError("Invalid minor version");
    if (this.patch > vo || this.patch < 0)
      throw new TypeError("Invalid patch version");
    n[4] ? this.prerelease = n[4].split(".").map((s) => {
      if (/^[0-9]+$/.test(s)) {
        const a = +s;
        if (a >= 0 && a < vo)
          return a;
      }
      return s;
    }) : this.prerelease = [], this.build = n[5] ? n[5].split(".") : [], this.format();
  }
  format() {
    return this.version = `${this.major}.${this.minor}.${this.patch}`, this.prerelease.length && (this.version += `-${this.prerelease.join(".")}`), this.version;
  }
  toString() {
    return this.version;
  }
  compare(e) {
    if (wo("SemVer.compare", this.version, this.options, e), !(e instanceof hr)) {
      if (typeof e == "string" && e === this.version)
        return 0;
      e = new hr(e, this.options);
    }
    return e.version === this.version ? 0 : this.compareMain(e) || this.comparePre(e);
  }
  compareMain(e) {
    return e instanceof hr || (e = new hr(e, this.options)), this.major < e.major ? -1 : this.major > e.major ? 1 : this.minor < e.minor ? -1 : this.minor > e.minor ? 1 : this.patch < e.patch ? -1 : this.patch > e.patch ? 1 : 0;
  }
  comparePre(e) {
    if (e instanceof hr || (e = new hr(e, this.options)), this.prerelease.length && !e.prerelease.length)
      return -1;
    if (!this.prerelease.length && e.prerelease.length)
      return 1;
    if (!this.prerelease.length && !e.prerelease.length)
      return 0;
    let r = 0;
    do {
      const n = this.prerelease[r], s = e.prerelease[r];
      if (wo("prerelease compare", r, n, s), n === void 0 && s === void 0)
        return 0;
      if (s === void 0)
        return 1;
      if (n === void 0)
        return -1;
      if (n === s)
        continue;
      return Pl(n, s);
    } while (++r);
  }
  compareBuild(e) {
    e instanceof hr || (e = new hr(e, this.options));
    let r = 0;
    do {
      const n = this.build[r], s = e.build[r];
      if (wo("build compare", r, n, s), n === void 0 && s === void 0)
        return 0;
      if (s === void 0)
        return 1;
      if (n === void 0)
        return -1;
      if (n === s)
        continue;
      return Pl(n, s);
    } while (++r);
  }
  // preminor will bump the version up to the next minor release, and immediately
  // down to pre-release. premajor and prepatch work the same way.
  inc(e, r, n) {
    if (e.startsWith("pre")) {
      if (!r && n === !1)
        throw new Error("invalid increment argument: identifier is empty");
      if (r) {
        const s = `-${r}`.match(this.options.loose ? bo[Eo.PRERELEASELOOSE] : bo[Eo.PRERELEASE]);
        if (!s || s[1] !== r)
          throw new Error(`invalid identifier: ${r}`);
      }
    }
    switch (e) {
      case "premajor":
        this.prerelease.length = 0, this.patch = 0, this.minor = 0, this.major++, this.inc("pre", r, n);
        break;
      case "preminor":
        this.prerelease.length = 0, this.patch = 0, this.minor++, this.inc("pre", r, n);
        break;
      case "prepatch":
        this.prerelease.length = 0, this.inc("patch", r, n), this.inc("pre", r, n);
        break;
      case "prerelease":
        this.prerelease.length === 0 && this.inc("patch", r, n), this.inc("pre", r, n);
        break;
      case "release":
        if (this.prerelease.length === 0)
          throw new Error(`version ${this.raw} is not a prerelease`);
        this.prerelease.length = 0;
        break;
      case "major":
        (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) && this.major++, this.minor = 0, this.patch = 0, this.prerelease = [];
        break;
      case "minor":
        (this.patch !== 0 || this.prerelease.length === 0) && this.minor++, this.patch = 0, this.prerelease = [];
        break;
      case "patch":
        this.prerelease.length === 0 && this.patch++, this.prerelease = [];
        break;
      case "pre": {
        const s = Number(n) ? 1 : 0;
        if (this.prerelease.length === 0)
          this.prerelease = [s];
        else {
          let a = this.prerelease.length;
          for (; --a >= 0; )
            typeof this.prerelease[a] == "number" && (this.prerelease[a]++, a = -2);
          if (a === -1) {
            if (r === this.prerelease.join(".") && n === !1)
              throw new Error("invalid increment argument: identifier already exists");
            this.prerelease.push(s);
          }
        }
        if (r) {
          let a = [r, s];
          n === !1 && (a = [r]), Pl(this.prerelease[0], r) === 0 ? isNaN(this.prerelease[1]) && (this.prerelease = a) : this.prerelease = a;
        }
        break;
      }
      default:
        throw new Error(`invalid increment argument: ${e}`);
    }
    return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
  }
};
var St = XD;
const xm = St, YD = (t, e, r = !1) => {
  if (t instanceof xm)
    return t;
  try {
    return new xm(t, e);
  } catch (n) {
    if (!r)
      return null;
    throw n;
  }
};
var Is = YD;
const QD = Is, ex = (t, e) => {
  const r = QD(t, e);
  return r ? r.version : null;
};
var tx = ex;
const rx = Is, nx = (t, e) => {
  const r = rx(t.trim().replace(/^[=v]+/, ""), e);
  return r ? r.version : null;
};
var sx = nx;
const Lm = St, ax = (t, e, r, n, s) => {
  typeof r == "string" && (s = n, n = r, r = void 0);
  try {
    return new Lm(
      t instanceof Lm ? t.version : t,
      r
    ).inc(e, n, s).version;
  } catch {
    return null;
  }
};
var ox = ax;
const Fm = Is, ix = (t, e) => {
  const r = Fm(t, null, !0), n = Fm(e, null, !0), s = r.compare(n);
  if (s === 0)
    return null;
  const a = s > 0, o = a ? r : n, i = a ? n : r, c = !!o.prerelease.length;
  if (!!i.prerelease.length && !c) {
    if (!i.patch && !i.minor)
      return "major";
    if (i.compareMain(o) === 0)
      return i.minor && !i.patch ? "minor" : "patch";
  }
  const u = c ? "pre" : "";
  return r.major !== n.major ? u + "major" : r.minor !== n.minor ? u + "minor" : r.patch !== n.patch ? u + "patch" : "prerelease";
};
var cx = ix;
const lx = St, ux = (t, e) => new lx(t, e).major;
var dx = ux;
const fx = St, hx = (t, e) => new fx(t, e).minor;
var px = hx;
const mx = St, gx = (t, e) => new mx(t, e).patch;
var yx = gx;
const _x = Is, $x = (t, e) => {
  const r = _x(t, e);
  return r && r.prerelease.length ? r.prerelease : null;
};
var wx = $x;
const zm = St, vx = (t, e, r) => new zm(t, r).compare(new zm(e, r));
var ir = vx;
const bx = ir, Ex = (t, e, r) => bx(e, t, r);
var Sx = Ex;
const Rx = ir, Px = (t, e) => Rx(t, e, !0);
var Ox = Px;
const Um = St, kx = (t, e, r) => {
  const n = new Um(t, r), s = new Um(e, r);
  return n.compare(s) || n.compareBuild(s);
};
var Hf = kx;
const Ix = Hf, Ax = (t, e) => t.sort((r, n) => Ix(r, n, e));
var Tx = Ax;
const Nx = Hf, Cx = (t, e) => t.sort((r, n) => Nx(n, r, e));
var jx = Cx;
const Mx = ir, Dx = (t, e, r) => Mx(t, e, r) > 0;
var $c = Dx;
const xx = ir, Lx = (t, e, r) => xx(t, e, r) < 0;
var Zf = Lx;
const Fx = ir, zx = (t, e, r) => Fx(t, e, r) === 0;
var B$ = zx;
const Ux = ir, Vx = (t, e, r) => Ux(t, e, r) !== 0;
var K$ = Vx;
const qx = ir, Bx = (t, e, r) => qx(t, e, r) >= 0;
var Jf = Bx;
const Kx = ir, Gx = (t, e, r) => Kx(t, e, r) <= 0;
var Xf = Gx;
const Wx = B$, Hx = K$, Zx = $c, Jx = Jf, Xx = Zf, Yx = Xf, Qx = (t, e, r, n) => {
  switch (e) {
    case "===":
      return typeof t == "object" && (t = t.version), typeof r == "object" && (r = r.version), t === r;
    case "!==":
      return typeof t == "object" && (t = t.version), typeof r == "object" && (r = r.version), t !== r;
    case "":
    case "=":
    case "==":
      return Wx(t, r, n);
    case "!=":
      return Hx(t, r, n);
    case ">":
      return Zx(t, r, n);
    case ">=":
      return Jx(t, r, n);
    case "<":
      return Xx(t, r, n);
    case "<=":
      return Yx(t, r, n);
    default:
      throw new TypeError(`Invalid operator: ${e}`);
  }
};
var G$ = Qx;
const eL = St, tL = Is, { safeRe: So, t: Ro } = Wa, rL = (t, e) => {
  if (t instanceof eL)
    return t;
  if (typeof t == "number" && (t = String(t)), typeof t != "string")
    return null;
  e = e || {};
  let r = null;
  if (!e.rtl)
    r = t.match(e.includePrerelease ? So[Ro.COERCEFULL] : So[Ro.COERCE]);
  else {
    const c = e.includePrerelease ? So[Ro.COERCERTLFULL] : So[Ro.COERCERTL];
    let l;
    for (; (l = c.exec(t)) && (!r || r.index + r[0].length !== t.length); )
      (!r || l.index + l[0].length !== r.index + r[0].length) && (r = l), c.lastIndex = l.index + l[1].length + l[2].length;
    c.lastIndex = -1;
  }
  if (r === null)
    return null;
  const n = r[2], s = r[3] || "0", a = r[4] || "0", o = e.includePrerelease && r[5] ? `-${r[5]}` : "", i = e.includePrerelease && r[6] ? `+${r[6]}` : "";
  return tL(`${n}.${s}.${a}${o}${i}`, e);
};
var nL = rL;
class sL {
  constructor() {
    this.max = 1e3, this.map = /* @__PURE__ */ new Map();
  }
  get(e) {
    const r = this.map.get(e);
    if (r !== void 0)
      return this.map.delete(e), this.map.set(e, r), r;
  }
  delete(e) {
    return this.map.delete(e);
  }
  set(e, r) {
    if (!this.delete(e) && r !== void 0) {
      if (this.map.size >= this.max) {
        const s = this.map.keys().next().value;
        this.delete(s);
      }
      this.map.set(e, r);
    }
    return this;
  }
}
var aL = sL, Ol, Vm;
function cr() {
  if (Vm) return Ol;
  Vm = 1;
  const t = /\s+/g;
  class e {
    constructor(F, Z) {
      if (Z = s(Z), F instanceof e)
        return F.loose === !!Z.loose && F.includePrerelease === !!Z.includePrerelease ? F : new e(F.raw, Z);
      if (F instanceof a)
        return this.raw = F.value, this.set = [[F]], this.formatted = void 0, this;
      if (this.options = Z, this.loose = !!Z.loose, this.includePrerelease = !!Z.includePrerelease, this.raw = F.trim().replace(t, " "), this.set = this.raw.split("||").map((K) => this.parseRange(K.trim())).filter((K) => K.length), !this.set.length)
        throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
      if (this.set.length > 1) {
        const K = this.set[0];
        if (this.set = this.set.filter((re) => !y(re[0])), this.set.length === 0)
          this.set = [K];
        else if (this.set.length > 1) {
          for (const re of this.set)
            if (re.length === 1 && $(re[0])) {
              this.set = [re];
              break;
            }
        }
      }
      this.formatted = void 0;
    }
    get range() {
      if (this.formatted === void 0) {
        this.formatted = "";
        for (let F = 0; F < this.set.length; F++) {
          F > 0 && (this.formatted += "||");
          const Z = this.set[F];
          for (let K = 0; K < Z.length; K++)
            K > 0 && (this.formatted += " "), this.formatted += Z[K].toString().trim();
        }
      }
      return this.formatted;
    }
    format() {
      return this.range;
    }
    toString() {
      return this.range;
    }
    parseRange(F) {
      const K = ((this.options.includePrerelease && h) | (this.options.loose && _)) + ":" + F, re = n.get(K);
      if (re)
        return re;
      const W = this.options.loose, O = W ? c[l.HYPHENRANGELOOSE] : c[l.HYPHENRANGE];
      F = F.replace(O, Q(this.options.includePrerelease)), o("hyphen replace", F), F = F.replace(c[l.COMPARATORTRIM], u), o("comparator trim", F), F = F.replace(c[l.TILDETRIM], d), o("tilde trim", F), F = F.replace(c[l.CARETTRIM], p), o("caret trim", F);
      let v = F.split(" ").map((m) => w(m, this.options)).join(" ").split(/\s+/).map((m) => V(m, this.options));
      W && (v = v.filter((m) => (o("loose invalid filter", m, this.options), !!m.match(c[l.COMPARATORLOOSE])))), o("range list", v);
      const R = /* @__PURE__ */ new Map(), b = v.map((m) => new a(m, this.options));
      for (const m of b) {
        if (y(m))
          return [m];
        R.set(m.value, m);
      }
      R.size > 1 && R.has("") && R.delete("");
      const f = [...R.values()];
      return n.set(K, f), f;
    }
    intersects(F, Z) {
      if (!(F instanceof e))
        throw new TypeError("a Range is required");
      return this.set.some((K) => g(K, Z) && F.set.some((re) => g(re, Z) && K.every((W) => re.every((O) => W.intersects(O, Z)))));
    }
    // if ANY of the sets match ALL of its comparators, then pass
    test(F) {
      if (!F)
        return !1;
      if (typeof F == "string")
        try {
          F = new i(F, this.options);
        } catch {
          return !1;
        }
      for (let Z = 0; Z < this.set.length; Z++)
        if (ce(this.set[Z], F, this.options))
          return !0;
      return !1;
    }
  }
  Ol = e;
  const r = aL, n = new r(), s = Wf, a = wc(), o = _c, i = St, {
    safeRe: c,
    t: l,
    comparatorTrimReplace: u,
    tildeTrimReplace: d,
    caretTrimReplace: p
  } = Wa, { FLAG_INCLUDE_PRERELEASE: h, FLAG_LOOSE: _ } = yc, y = (C) => C.value === "<0.0.0-0", $ = (C) => C.value === "", g = (C, F) => {
    let Z = !0;
    const K = C.slice();
    let re = K.pop();
    for (; Z && K.length; )
      Z = K.every((W) => re.intersects(W, F)), re = K.pop();
    return Z;
  }, w = (C, F) => (C = C.replace(c[l.BUILD], ""), o("comp", C, F), C = D(C, F), o("caret", C), C = P(C, F), o("tildes", C), C = ue(C, F), o("xrange", C), C = fe(C, F), o("stars", C), C), E = (C) => !C || C.toLowerCase() === "x" || C === "*", P = (C, F) => C.trim().split(/\s+/).map((Z) => I(Z, F)).join(" "), I = (C, F) => {
    const Z = F.loose ? c[l.TILDELOOSE] : c[l.TILDE];
    return C.replace(Z, (K, re, W, O, v) => {
      o("tilde", C, K, re, W, O, v);
      let R;
      return E(re) ? R = "" : E(W) ? R = `>=${re}.0.0 <${+re + 1}.0.0-0` : E(O) ? R = `>=${re}.${W}.0 <${re}.${+W + 1}.0-0` : v ? (o("replaceTilde pr", v), R = `>=${re}.${W}.${O}-${v} <${re}.${+W + 1}.0-0`) : R = `>=${re}.${W}.${O} <${re}.${+W + 1}.0-0`, o("tilde return", R), R;
    });
  }, D = (C, F) => C.trim().split(/\s+/).map((Z) => z(Z, F)).join(" "), z = (C, F) => {
    o("caret", C, F);
    const Z = F.loose ? c[l.CARETLOOSE] : c[l.CARET], K = F.includePrerelease ? "-0" : "";
    return C.replace(Z, (re, W, O, v, R) => {
      o("caret", C, re, W, O, v, R);
      let b;
      return E(W) ? b = "" : E(O) ? b = `>=${W}.0.0${K} <${+W + 1}.0.0-0` : E(v) ? W === "0" ? b = `>=${W}.${O}.0${K} <${W}.${+O + 1}.0-0` : b = `>=${W}.${O}.0${K} <${+W + 1}.0.0-0` : R ? (o("replaceCaret pr", R), W === "0" ? O === "0" ? b = `>=${W}.${O}.${v}-${R} <${W}.${O}.${+v + 1}-0` : b = `>=${W}.${O}.${v}-${R} <${W}.${+O + 1}.0-0` : b = `>=${W}.${O}.${v}-${R} <${+W + 1}.0.0-0`) : (o("no pr"), W === "0" ? O === "0" ? b = `>=${W}.${O}.${v}${K} <${W}.${O}.${+v + 1}-0` : b = `>=${W}.${O}.${v}${K} <${W}.${+O + 1}.0-0` : b = `>=${W}.${O}.${v} <${+W + 1}.0.0-0`), o("caret return", b), b;
    });
  }, ue = (C, F) => (o("replaceXRanges", C, F), C.split(/\s+/).map((Z) => ne(Z, F)).join(" ")), ne = (C, F) => {
    C = C.trim();
    const Z = F.loose ? c[l.XRANGELOOSE] : c[l.XRANGE];
    return C.replace(Z, (K, re, W, O, v, R) => {
      o("xRange", C, K, re, W, O, v, R);
      const b = E(W), f = b || E(O), m = f || E(v), S = m;
      return re === "=" && S && (re = ""), R = F.includePrerelease ? "-0" : "", b ? re === ">" || re === "<" ? K = "<0.0.0-0" : K = "*" : re && S ? (f && (O = 0), v = 0, re === ">" ? (re = ">=", f ? (W = +W + 1, O = 0, v = 0) : (O = +O + 1, v = 0)) : re === "<=" && (re = "<", f ? W = +W + 1 : O = +O + 1), re === "<" && (R = "-0"), K = `${re + W}.${O}.${v}${R}`) : f ? K = `>=${W}.0.0${R} <${+W + 1}.0.0-0` : m && (K = `>=${W}.${O}.0${R} <${W}.${+O + 1}.0-0`), o("xRange return", K), K;
    });
  }, fe = (C, F) => (o("replaceStars", C, F), C.trim().replace(c[l.STAR], "")), V = (C, F) => (o("replaceGTE0", C, F), C.trim().replace(c[F.includePrerelease ? l.GTE0PRE : l.GTE0], "")), Q = (C) => (F, Z, K, re, W, O, v, R, b, f, m, S) => (E(K) ? Z = "" : E(re) ? Z = `>=${K}.0.0${C ? "-0" : ""}` : E(W) ? Z = `>=${K}.${re}.0${C ? "-0" : ""}` : O ? Z = `>=${Z}` : Z = `>=${Z}${C ? "-0" : ""}`, E(b) ? R = "" : E(f) ? R = `<${+b + 1}.0.0-0` : E(m) ? R = `<${b}.${+f + 1}.0-0` : S ? R = `<=${b}.${f}.${m}-${S}` : C ? R = `<${b}.${f}.${+m + 1}-0` : R = `<=${R}`, `${Z} ${R}`.trim()), ce = (C, F, Z) => {
    for (let K = 0; K < C.length; K++)
      if (!C[K].test(F))
        return !1;
    if (F.prerelease.length && !Z.includePrerelease) {
      for (let K = 0; K < C.length; K++)
        if (o(C[K].semver), C[K].semver !== a.ANY && C[K].semver.prerelease.length > 0) {
          const re = C[K].semver;
          if (re.major === F.major && re.minor === F.minor && re.patch === F.patch)
            return !0;
        }
      return !1;
    }
    return !0;
  };
  return Ol;
}
var kl, qm;
function wc() {
  if (qm) return kl;
  qm = 1;
  const t = Symbol("SemVer ANY");
  class e {
    static get ANY() {
      return t;
    }
    constructor(u, d) {
      if (d = r(d), u instanceof e) {
        if (u.loose === !!d.loose)
          return u;
        u = u.value;
      }
      u = u.trim().split(/\s+/).join(" "), o("comparator", u, d), this.options = d, this.loose = !!d.loose, this.parse(u), this.semver === t ? this.value = "" : this.value = this.operator + this.semver.version, o("comp", this);
    }
    parse(u) {
      const d = this.options.loose ? n[s.COMPARATORLOOSE] : n[s.COMPARATOR], p = u.match(d);
      if (!p)
        throw new TypeError(`Invalid comparator: ${u}`);
      this.operator = p[1] !== void 0 ? p[1] : "", this.operator === "=" && (this.operator = ""), p[2] ? this.semver = new i(p[2], this.options.loose) : this.semver = t;
    }
    toString() {
      return this.value;
    }
    test(u) {
      if (o("Comparator.test", u, this.options.loose), this.semver === t || u === t)
        return !0;
      if (typeof u == "string")
        try {
          u = new i(u, this.options);
        } catch {
          return !1;
        }
      return a(u, this.operator, this.semver, this.options);
    }
    intersects(u, d) {
      if (!(u instanceof e))
        throw new TypeError("a Comparator is required");
      return this.operator === "" ? this.value === "" ? !0 : new c(u.value, d).test(this.value) : u.operator === "" ? u.value === "" ? !0 : new c(this.value, d).test(u.semver) : (d = r(d), d.includePrerelease && (this.value === "<0.0.0-0" || u.value === "<0.0.0-0") || !d.includePrerelease && (this.value.startsWith("<0.0.0") || u.value.startsWith("<0.0.0")) ? !1 : !!(this.operator.startsWith(">") && u.operator.startsWith(">") || this.operator.startsWith("<") && u.operator.startsWith("<") || this.semver.version === u.semver.version && this.operator.includes("=") && u.operator.includes("=") || a(this.semver, "<", u.semver, d) && this.operator.startsWith(">") && u.operator.startsWith("<") || a(this.semver, ">", u.semver, d) && this.operator.startsWith("<") && u.operator.startsWith(">")));
    }
  }
  kl = e;
  const r = Wf, { safeRe: n, t: s } = Wa, a = G$, o = _c, i = St, c = cr();
  return kl;
}
const oL = cr(), iL = (t, e, r) => {
  try {
    e = new oL(e, r);
  } catch {
    return !1;
  }
  return e.test(t);
};
var vc = iL;
const cL = cr(), lL = (t, e) => new cL(t, e).set.map((r) => r.map((n) => n.value).join(" ").trim().split(" "));
var uL = lL;
const dL = St, fL = cr(), hL = (t, e, r) => {
  let n = null, s = null, a = null;
  try {
    a = new fL(e, r);
  } catch {
    return null;
  }
  return t.forEach((o) => {
    a.test(o) && (!n || s.compare(o) === -1) && (n = o, s = new dL(n, r));
  }), n;
};
var pL = hL;
const mL = St, gL = cr(), yL = (t, e, r) => {
  let n = null, s = null, a = null;
  try {
    a = new gL(e, r);
  } catch {
    return null;
  }
  return t.forEach((o) => {
    a.test(o) && (!n || s.compare(o) === 1) && (n = o, s = new mL(n, r));
  }), n;
};
var _L = yL;
const Il = St, $L = cr(), Bm = $c, wL = (t, e) => {
  t = new $L(t, e);
  let r = new Il("0.0.0");
  if (t.test(r) || (r = new Il("0.0.0-0"), t.test(r)))
    return r;
  r = null;
  for (let n = 0; n < t.set.length; ++n) {
    const s = t.set[n];
    let a = null;
    s.forEach((o) => {
      const i = new Il(o.semver.version);
      switch (o.operator) {
        case ">":
          i.prerelease.length === 0 ? i.patch++ : i.prerelease.push(0), i.raw = i.format();
        case "":
        case ">=":
          (!a || Bm(i, a)) && (a = i);
          break;
        case "<":
        case "<=":
          break;
        default:
          throw new Error(`Unexpected operation: ${o.operator}`);
      }
    }), a && (!r || Bm(r, a)) && (r = a);
  }
  return r && t.test(r) ? r : null;
};
var vL = wL;
const bL = cr(), EL = (t, e) => {
  try {
    return new bL(t, e).range || "*";
  } catch {
    return null;
  }
};
var SL = EL;
const RL = St, W$ = wc(), { ANY: PL } = W$, OL = cr(), kL = vc, Km = $c, Gm = Zf, IL = Xf, AL = Jf, TL = (t, e, r, n) => {
  t = new RL(t, n), e = new OL(e, n);
  let s, a, o, i, c;
  switch (r) {
    case ">":
      s = Km, a = IL, o = Gm, i = ">", c = ">=";
      break;
    case "<":
      s = Gm, a = AL, o = Km, i = "<", c = "<=";
      break;
    default:
      throw new TypeError('Must provide a hilo val of "<" or ">"');
  }
  if (kL(t, e, n))
    return !1;
  for (let l = 0; l < e.set.length; ++l) {
    const u = e.set[l];
    let d = null, p = null;
    if (u.forEach((h) => {
      h.semver === PL && (h = new W$(">=0.0.0")), d = d || h, p = p || h, s(h.semver, d.semver, n) ? d = h : o(h.semver, p.semver, n) && (p = h);
    }), d.operator === i || d.operator === c || (!p.operator || p.operator === i) && a(t, p.semver))
      return !1;
    if (p.operator === c && o(t, p.semver))
      return !1;
  }
  return !0;
};
var Yf = TL;
const NL = Yf, CL = (t, e, r) => NL(t, e, ">", r);
var jL = CL;
const ML = Yf, DL = (t, e, r) => ML(t, e, "<", r);
var xL = DL;
const Wm = cr(), LL = (t, e, r) => (t = new Wm(t, r), e = new Wm(e, r), t.intersects(e, r));
var FL = LL;
const zL = vc, UL = ir;
var VL = (t, e, r) => {
  const n = [];
  let s = null, a = null;
  const o = t.sort((u, d) => UL(u, d, r));
  for (const u of o)
    zL(u, e, r) ? (a = u, s || (s = u)) : (a && n.push([s, a]), a = null, s = null);
  s && n.push([s, null]);
  const i = [];
  for (const [u, d] of n)
    u === d ? i.push(u) : !d && u === o[0] ? i.push("*") : d ? u === o[0] ? i.push(`<=${d}`) : i.push(`${u} - ${d}`) : i.push(`>=${u}`);
  const c = i.join(" || "), l = typeof e.raw == "string" ? e.raw : String(e);
  return c.length < l.length ? c : e;
};
const Hm = cr(), Qf = wc(), { ANY: Al } = Qf, Fs = vc, eh = ir, qL = (t, e, r = {}) => {
  if (t === e)
    return !0;
  t = new Hm(t, r), e = new Hm(e, r);
  let n = !1;
  e: for (const s of t.set) {
    for (const a of e.set) {
      const o = KL(s, a, r);
      if (n = n || o !== null, o)
        continue e;
    }
    if (n)
      return !1;
  }
  return !0;
}, BL = [new Qf(">=0.0.0-0")], Zm = [new Qf(">=0.0.0")], KL = (t, e, r) => {
  if (t === e)
    return !0;
  if (t.length === 1 && t[0].semver === Al) {
    if (e.length === 1 && e[0].semver === Al)
      return !0;
    r.includePrerelease ? t = BL : t = Zm;
  }
  if (e.length === 1 && e[0].semver === Al) {
    if (r.includePrerelease)
      return !0;
    e = Zm;
  }
  const n = /* @__PURE__ */ new Set();
  let s, a;
  for (const h of t)
    h.operator === ">" || h.operator === ">=" ? s = Jm(s, h, r) : h.operator === "<" || h.operator === "<=" ? a = Xm(a, h, r) : n.add(h.semver);
  if (n.size > 1)
    return null;
  let o;
  if (s && a) {
    if (o = eh(s.semver, a.semver, r), o > 0)
      return null;
    if (o === 0 && (s.operator !== ">=" || a.operator !== "<="))
      return null;
  }
  for (const h of n) {
    if (s && !Fs(h, String(s), r) || a && !Fs(h, String(a), r))
      return null;
    for (const _ of e)
      if (!Fs(h, String(_), r))
        return !1;
    return !0;
  }
  let i, c, l, u, d = a && !r.includePrerelease && a.semver.prerelease.length ? a.semver : !1, p = s && !r.includePrerelease && s.semver.prerelease.length ? s.semver : !1;
  d && d.prerelease.length === 1 && a.operator === "<" && d.prerelease[0] === 0 && (d = !1);
  for (const h of e) {
    if (u = u || h.operator === ">" || h.operator === ">=", l = l || h.operator === "<" || h.operator === "<=", s) {
      if (p && h.semver.prerelease && h.semver.prerelease.length && h.semver.major === p.major && h.semver.minor === p.minor && h.semver.patch === p.patch && (p = !1), h.operator === ">" || h.operator === ">=") {
        if (i = Jm(s, h, r), i === h && i !== s)
          return !1;
      } else if (s.operator === ">=" && !Fs(s.semver, String(h), r))
        return !1;
    }
    if (a) {
      if (d && h.semver.prerelease && h.semver.prerelease.length && h.semver.major === d.major && h.semver.minor === d.minor && h.semver.patch === d.patch && (d = !1), h.operator === "<" || h.operator === "<=") {
        if (c = Xm(a, h, r), c === h && c !== a)
          return !1;
      } else if (a.operator === "<=" && !Fs(a.semver, String(h), r))
        return !1;
    }
    if (!h.operator && (a || s) && o !== 0)
      return !1;
  }
  return !(s && l && !a && o !== 0 || a && u && !s && o !== 0 || p || d);
}, Jm = (t, e, r) => {
  if (!t)
    return e;
  const n = eh(t.semver, e.semver, r);
  return n > 0 ? t : n < 0 || e.operator === ">" && t.operator === ">=" ? e : t;
}, Xm = (t, e, r) => {
  if (!t)
    return e;
  const n = eh(t.semver, e.semver, r);
  return n < 0 ? t : n > 0 || e.operator === "<" && t.operator === "<=" ? e : t;
};
var GL = qL;
const Tl = Wa, Ym = yc, WL = St, Qm = q$, HL = Is, ZL = tx, JL = sx, XL = ox, YL = cx, QL = dx, e2 = px, t2 = yx, r2 = wx, n2 = ir, s2 = Sx, a2 = Ox, o2 = Hf, i2 = Tx, c2 = jx, l2 = $c, u2 = Zf, d2 = B$, f2 = K$, h2 = Jf, p2 = Xf, m2 = G$, g2 = nL, y2 = wc(), _2 = cr(), $2 = vc, w2 = uL, v2 = pL, b2 = _L, E2 = vL, S2 = SL, R2 = Yf, P2 = jL, O2 = xL, k2 = FL, I2 = VL, A2 = GL;
var T2 = {
  parse: HL,
  valid: ZL,
  clean: JL,
  inc: XL,
  diff: YL,
  major: QL,
  minor: e2,
  patch: t2,
  prerelease: r2,
  compare: n2,
  rcompare: s2,
  compareLoose: a2,
  compareBuild: o2,
  sort: i2,
  rsort: c2,
  gt: l2,
  lt: u2,
  eq: d2,
  neq: f2,
  gte: h2,
  lte: p2,
  cmp: m2,
  coerce: g2,
  Comparator: y2,
  Range: _2,
  satisfies: $2,
  toComparators: w2,
  maxSatisfying: v2,
  minSatisfying: b2,
  minVersion: E2,
  validRange: S2,
  outside: R2,
  gtr: P2,
  ltr: O2,
  intersects: k2,
  simplifyRange: I2,
  subset: A2,
  SemVer: WL,
  re: Tl.re,
  src: Tl.src,
  tokens: Tl.t,
  SEMVER_SPEC_VERSION: Ym.SEMVER_SPEC_VERSION,
  RELEASE_TYPES: Ym.RELEASE_TYPES,
  compareIdentifiers: Qm.compareIdentifiers,
  rcompareIdentifiers: Qm.rcompareIdentifiers
};
const qn = /* @__PURE__ */ Wu(T2), N2 = Object.prototype.toString, C2 = "[object Uint8Array]", j2 = "[object ArrayBuffer]";
function H$(t, e, r) {
  return t ? t.constructor === e ? !0 : N2.call(t) === r : !1;
}
function Z$(t) {
  return H$(t, Uint8Array, C2);
}
function M2(t) {
  return H$(t, ArrayBuffer, j2);
}
function D2(t) {
  return Z$(t) || M2(t);
}
function x2(t) {
  if (!Z$(t))
    throw new TypeError(`Expected \`Uint8Array\`, got \`${typeof t}\``);
}
function L2(t) {
  if (!D2(t))
    throw new TypeError(`Expected \`Uint8Array\` or \`ArrayBuffer\`, got \`${typeof t}\``);
}
function Nl(t, e) {
  if (t.length === 0)
    return new Uint8Array(0);
  e ?? (e = t.reduce((s, a) => s + a.length, 0));
  const r = new Uint8Array(e);
  let n = 0;
  for (const s of t)
    x2(s), r.set(s, n), n += s.length;
  return r;
}
const Po = {
  utf8: new globalThis.TextDecoder("utf8")
};
function Oo(t, e = "utf8") {
  return L2(t), Po[e] ?? (Po[e] = new globalThis.TextDecoder(e)), Po[e].decode(t);
}
function F2(t) {
  if (typeof t != "string")
    throw new TypeError(`Expected \`string\`, got \`${typeof t}\``);
}
const z2 = new globalThis.TextEncoder();
function ko(t) {
  return F2(t), z2.encode(t);
}
Array.from({ length: 256 }, (t, e) => e.toString(16).padStart(2, "0"));
const Cl = "aes-256-cbc", qr = () => /* @__PURE__ */ Object.create(null), eg = (t) => t !== void 0, jl = (t, e) => {
  const r = /* @__PURE__ */ new Set([
    "undefined",
    "symbol",
    "function"
  ]), n = typeof e;
  if (r.has(n))
    throw new TypeError(`Setting a value of type \`${n}\` for key \`${t}\` is not allowed as it's not supported by JSON`);
}, Jr = "__internal__", Ml = `${Jr}.migrations.version`;
var Qr, rr, Rt, Bt, In, An, ps, mr, tt, J$, X$, Y$, Q$, ew, tw, rw, nw;
class U2 {
  constructor(e = {}) {
    dr(this, tt);
    le(this, "path");
    le(this, "events");
    dr(this, Qr);
    dr(this, rr);
    dr(this, Rt);
    dr(this, Bt, {});
    dr(this, In, !1);
    dr(this, An);
    dr(this, ps);
    dr(this, mr);
    le(this, "_deserialize", (e) => JSON.parse(e));
    le(this, "_serialize", (e) => JSON.stringify(e, void 0, "	"));
    const r = br(this, tt, J$).call(this, e);
    Nt(this, Rt, r), br(this, tt, X$).call(this, r), br(this, tt, Q$).call(this, r), br(this, tt, ew).call(this, r), this.events = new EventTarget(), Nt(this, rr, r.encryptionKey), this.path = br(this, tt, tw).call(this, r), br(this, tt, rw).call(this, r), r.watch && this._watch();
  }
  get(e, r) {
    if (ge(this, Rt).accessPropertiesByDotNotation)
      return this._get(e, r);
    const { store: n } = this;
    return e in n ? n[e] : r;
  }
  set(e, r) {
    if (typeof e != "string" && typeof e != "object")
      throw new TypeError(`Expected \`key\` to be of type \`string\` or \`object\`, got ${typeof e}`);
    if (typeof e != "object" && r === void 0)
      throw new TypeError("Use `delete()` to clear values");
    if (this._containsReservedKey(e))
      throw new TypeError(`Please don't use the ${Jr} key, as it's used to manage this module internal operations.`);
    const { store: n } = this, s = (a, o) => {
      if (jl(a, o), ge(this, Rt).accessPropertiesByDotNotation)
        ao(n, a, o);
      else {
        if (a === "__proto__" || a === "constructor" || a === "prototype")
          return;
        n[a] = o;
      }
    };
    if (typeof e == "object") {
      const a = e;
      for (const [o, i] of Object.entries(a))
        s(o, i);
    } else
      s(e, r);
    this.store = n;
  }
  has(e) {
    return ge(this, Rt).accessPropertiesByDotNotation ? ml(this.store, e) : e in this.store;
  }
  appendToArray(e, r) {
    jl(e, r);
    const n = ge(this, Rt).accessPropertiesByDotNotation ? this._get(e, []) : e in this.store ? this.store[e] : [];
    if (!Array.isArray(n))
      throw new TypeError(`The key \`${e}\` is already set to a non-array value`);
    this.set(e, [...n, r]);
  }
  /**
      Reset items to their default values, as defined by the `defaults` or `schema` option.
  
      @see `clear()` to reset all items.
  
      @param keys - The keys of the items to reset.
      */
  reset(...e) {
    for (const r of e)
      eg(ge(this, Bt)[r]) && this.set(r, ge(this, Bt)[r]);
  }
  delete(e) {
    const { store: r } = this;
    ge(this, Rt).accessPropertiesByDotNotation ? YP(r, e) : delete r[e], this.store = r;
  }
  /**
      Delete all items.
  
      This resets known items to their default values, if defined by the `defaults` or `schema` option.
      */
  clear() {
    const e = qr();
    for (const r of Object.keys(ge(this, Bt)))
      eg(ge(this, Bt)[r]) && (jl(r, ge(this, Bt)[r]), ge(this, Rt).accessPropertiesByDotNotation ? ao(e, r, ge(this, Bt)[r]) : e[r] = ge(this, Bt)[r]);
    this.store = e;
  }
  onDidChange(e, r) {
    if (typeof e != "string")
      throw new TypeError(`Expected \`key\` to be of type \`string\`, got ${typeof e}`);
    if (typeof r != "function")
      throw new TypeError(`Expected \`callback\` to be of type \`function\`, got ${typeof r}`);
    return this._handleValueChange(() => this.get(e), r);
  }
  /**
      Watches the whole config object, calling `callback` on any changes.
  
      @param callback - A callback function that is called on any changes. When a `key` is first set `oldValue` will be `undefined`, and when a key is deleted `newValue` will be `undefined`.
      @returns A function, that when called, will unsubscribe.
      */
  onDidAnyChange(e) {
    if (typeof e != "function")
      throw new TypeError(`Expected \`callback\` to be of type \`function\`, got ${typeof e}`);
    return this._handleStoreChange(e);
  }
  get size() {
    return Object.keys(this.store).filter((r) => !this._isReservedKeyPath(r)).length;
  }
  /**
      Get all the config as an object or replace the current config with an object.
  
      @example
      ```
      console.log(config.store);
      //=> {name: 'John', age: 30}
      ```
  
      @example
      ```
      config.store = {
          hello: 'world'
      };
      ```
      */
  get store() {
    var e;
    try {
      const r = ye.readFileSync(this.path, ge(this, rr) ? null : "utf8"), n = this._decryptData(r), s = this._deserialize(n);
      return ge(this, In) || this._validate(s), Object.assign(qr(), s);
    } catch (r) {
      if ((r == null ? void 0 : r.code) === "ENOENT")
        return this._ensureDirectory(), qr();
      if (ge(this, Rt).clearInvalidConfig) {
        const n = r;
        if (n.name === "SyntaxError" || (e = n.message) != null && e.startsWith("Config schema violation:"))
          return qr();
      }
      throw r;
    }
  }
  set store(e) {
    if (this._ensureDirectory(), !ml(e, Jr))
      try {
        const r = ye.readFileSync(this.path, ge(this, rr) ? null : "utf8"), n = this._decryptData(r), s = this._deserialize(n);
        ml(s, Jr) && ao(e, Jr, Cp(s, Jr));
      } catch {
      }
    ge(this, In) || this._validate(e), this._write(e), this.events.dispatchEvent(new Event("change"));
  }
  *[Symbol.iterator]() {
    for (const [e, r] of Object.entries(this.store))
      this._isReservedKeyPath(e) || (yield [e, r]);
  }
  /**
  Close the file watcher if one exists. This is useful in tests to prevent the process from hanging.
  */
  _closeWatcher() {
    ge(this, An) && (ge(this, An).close(), Nt(this, An, void 0)), ge(this, ps) && (ye.unwatchFile(this.path), Nt(this, ps, !1)), Nt(this, mr, void 0);
  }
  _decryptData(e) {
    if (!ge(this, rr))
      return typeof e == "string" ? e : Oo(e);
    try {
      const r = e.slice(0, 16), n = dn.pbkdf2Sync(ge(this, rr), r, 1e4, 32, "sha512"), s = dn.createDecipheriv(Cl, n, r), a = e.slice(17), o = typeof a == "string" ? ko(a) : a;
      return Oo(Nl([s.update(o), s.final()]));
    } catch {
      try {
        const r = e.slice(0, 16), n = dn.pbkdf2Sync(ge(this, rr), r.toString(), 1e4, 32, "sha512"), s = dn.createDecipheriv(Cl, n, r), a = e.slice(17), o = typeof a == "string" ? ko(a) : a;
        return Oo(Nl([s.update(o), s.final()]));
      } catch {
      }
    }
    return typeof e == "string" ? e : Oo(e);
  }
  _handleStoreChange(e) {
    let r = this.store;
    const n = () => {
      const s = r, a = this.store;
      jh(a, s) || (r = a, e.call(this, a, s));
    };
    return this.events.addEventListener("change", n), () => {
      this.events.removeEventListener("change", n);
    };
  }
  _handleValueChange(e, r) {
    let n = e();
    const s = () => {
      const a = n, o = e();
      jh(o, a) || (n = o, r.call(this, o, a));
    };
    return this.events.addEventListener("change", s), () => {
      this.events.removeEventListener("change", s);
    };
  }
  _validate(e) {
    if (!ge(this, Qr) || ge(this, Qr).call(this, e) || !ge(this, Qr).errors)
      return;
    const n = ge(this, Qr).errors.map(({ instancePath: s, message: a = "" }) => `\`${s.slice(1)}\` ${a}`);
    throw new Error("Config schema violation: " + n.join("; "));
  }
  _ensureDirectory() {
    ye.mkdirSync(Ee.dirname(this.path), { recursive: !0 });
  }
  _write(e) {
    let r = this._serialize(e);
    if (ge(this, rr)) {
      const n = dn.randomBytes(16), s = dn.pbkdf2Sync(ge(this, rr), n, 1e4, 32, "sha512"), a = dn.createCipheriv(Cl, s, n);
      r = Nl([n, ko(":"), a.update(ko(r)), a.final()]);
    }
    if (Me.env.SNAP)
      ye.writeFileSync(this.path, r, { mode: ge(this, Rt).configFileMode });
    else
      try {
        f_(this.path, r, { mode: ge(this, Rt).configFileMode });
      } catch (n) {
        if ((n == null ? void 0 : n.code) === "EXDEV") {
          ye.writeFileSync(this.path, r, { mode: ge(this, Rt).configFileMode });
          return;
        }
        throw n;
      }
  }
  _watch() {
    if (this._ensureDirectory(), ye.existsSync(this.path) || this._write(qr()), Me.platform === "win32" || Me.platform === "darwin") {
      ge(this, mr) ?? Nt(this, mr, jm(() => {
        this.events.dispatchEvent(new Event("change"));
      }, { wait: 100 }));
      const e = Ee.dirname(this.path), r = Ee.basename(this.path);
      Nt(this, An, ye.watch(e, { persistent: !1, encoding: "utf8" }, (n, s) => {
        s && s !== r || typeof ge(this, mr) == "function" && ge(this, mr).call(this);
      }));
    } else
      ge(this, mr) ?? Nt(this, mr, jm(() => {
        this.events.dispatchEvent(new Event("change"));
      }, { wait: 1e3 })), ye.watchFile(this.path, { persistent: !1 }, (e, r) => {
        typeof ge(this, mr) == "function" && ge(this, mr).call(this);
      }), Nt(this, ps, !0);
  }
  _migrate(e, r, n) {
    let s = this._get(Ml, "0.0.0");
    const a = Object.keys(e).filter((i) => this._shouldPerformMigration(i, s, r));
    let o = structuredClone(this.store);
    for (const i of a)
      try {
        n && n(this, {
          fromVersion: s,
          toVersion: i,
          finalVersion: r,
          versions: a
        });
        const c = e[i];
        c == null || c(this), this._set(Ml, i), s = i, o = structuredClone(this.store);
      } catch (c) {
        this.store = o;
        try {
          this._write(o);
        } catch {
        }
        const l = c instanceof Error ? c.message : String(c);
        throw new Error(`Something went wrong during the migration! Changes applied to the store until this failed migration will be restored. ${l}`);
      }
    (this._isVersionInRangeFormat(s) || !qn.eq(s, r)) && this._set(Ml, r);
  }
  _containsReservedKey(e) {
    return typeof e == "string" ? this._isReservedKeyPath(e) : !e || typeof e != "object" ? !1 : this._objectContainsReservedKey(e);
  }
  _objectContainsReservedKey(e) {
    if (!e || typeof e != "object")
      return !1;
    for (const [r, n] of Object.entries(e))
      if (this._isReservedKeyPath(r) || this._objectContainsReservedKey(n))
        return !0;
    return !1;
  }
  _isReservedKeyPath(e) {
    return e === Jr || e.startsWith(`${Jr}.`);
  }
  _isVersionInRangeFormat(e) {
    return qn.clean(e) === null;
  }
  _shouldPerformMigration(e, r, n) {
    return this._isVersionInRangeFormat(e) ? r !== "0.0.0" && qn.satisfies(r, e) ? !1 : qn.satisfies(n, e) : !(qn.lte(e, r) || qn.gt(e, n));
  }
  _get(e, r) {
    return Cp(this.store, e, r);
  }
  _set(e, r) {
    const { store: n } = this;
    ao(n, e, r), this.store = n;
  }
}
Qr = new WeakMap(), rr = new WeakMap(), Rt = new WeakMap(), Bt = new WeakMap(), In = new WeakMap(), An = new WeakMap(), ps = new WeakMap(), mr = new WeakMap(), tt = new WeakSet(), J$ = function(e) {
  const r = {
    configName: "config",
    fileExtension: "json",
    projectSuffix: "nodejs",
    clearInvalidConfig: !1,
    accessPropertiesByDotNotation: !0,
    configFileMode: 438,
    ...e
  };
  if (!r.cwd) {
    if (!r.projectName)
      throw new Error("Please specify the `projectName` option.");
    r.cwd = rO(r.projectName, { suffix: r.projectSuffix }).config;
  }
  return typeof r.fileExtension == "string" && (r.fileExtension = r.fileExtension.replace(/^\.+/, "")), r;
}, X$ = function(e) {
  if (!(e.schema ?? e.ajvOptions ?? e.rootSchema))
    return;
  if (e.schema && typeof e.schema != "object")
    throw new TypeError("The `schema` option must be an object.");
  const r = TD.default, n = new nC.Ajv2020({
    allErrors: !0,
    useDefaults: !0,
    ...e.ajvOptions
  });
  r(n);
  const s = {
    ...e.rootSchema,
    type: "object",
    properties: e.schema
  };
  Nt(this, Qr, n.compile(s)), br(this, tt, Y$).call(this, e.schema);
}, Y$ = function(e) {
  const r = Object.entries(e ?? {});
  for (const [n, s] of r) {
    if (!s || typeof s != "object" || !Object.hasOwn(s, "default"))
      continue;
    const { default: a } = s;
    a !== void 0 && (ge(this, Bt)[n] = a);
  }
}, Q$ = function(e) {
  e.defaults && Object.assign(ge(this, Bt), e.defaults);
}, ew = function(e) {
  e.serialize && (this._serialize = e.serialize), e.deserialize && (this._deserialize = e.deserialize);
}, tw = function(e) {
  const r = typeof e.fileExtension == "string" ? e.fileExtension : void 0, n = r ? `.${r}` : "";
  return Ee.resolve(e.cwd, `${e.configName ?? "config"}${n}`);
}, rw = function(e) {
  if (e.migrations) {
    br(this, tt, nw).call(this, e), this._validate(this.store);
    return;
  }
  const r = this.store, n = Object.assign(qr(), e.defaults ?? {}, r);
  this._validate(n);
  try {
    Mh.deepEqual(r, n);
  } catch {
    this.store = n;
  }
}, nw = function(e) {
  const { migrations: r, projectVersion: n } = e;
  if (r) {
    if (!n)
      throw new Error("Please specify the `projectVersion` option.");
    Nt(this, In, !0);
    try {
      const s = this.store, a = Object.assign(qr(), e.defaults ?? {}, s);
      try {
        Mh.deepEqual(s, a);
      } catch {
        this._write(a);
      }
      this._migrate(r, n, e.beforeEachMigration);
    } finally {
      Nt(this, In, !1);
    }
  }
};
const { app: ci, ipcMain: bu, shell: V2 } = Gu;
let tg = !1;
const rg = () => {
  if (!bu || !ci)
    throw new Error("Electron Store: You need to call `.initRenderer()` from the main process.");
  const t = {
    defaultCwd: ci.getPath("userData"),
    appVersion: ci.getVersion()
  };
  return tg || (bu.on("electron-store-get-data", (e) => {
    e.returnValue = t;
  }), tg = !0), t;
};
class q2 extends U2 {
  constructor(e) {
    let r, n;
    if (Me.type === "renderer") {
      const s = Gu.ipcRenderer.sendSync("electron-store-get-data");
      if (!s)
        throw new Error("Electron Store: You need to call `.initRenderer()` from the main process.");
      ({ defaultCwd: r, appVersion: n } = s);
    } else bu && ci && ({ defaultCwd: r, appVersion: n } = rg());
    e = {
      name: "config",
      ...e
    }, e.projectVersion || (e.projectVersion = n), e.cwd ? e.cwd = Ee.isAbsolute(e.cwd) ? e.cwd : Ee.join(r, e.cwd) : e.cwd = r, e.configName = e.name, delete e.name, super(e);
  }
  static initRenderer() {
    rg();
  }
  async openInEditor() {
    const e = await V2.openPath(this.path);
    if (e)
      throw new Error(e);
  }
}
function de(t, e, r, n, s) {
  if (typeof e == "function" ? t !== e || !0 : !e.has(t))
    throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return e.set(t, r), r;
}
function T(t, e, r, n) {
  if (r === "a" && !n)
    throw new TypeError("Private accessor was defined without a getter");
  if (typeof e == "function" ? t !== e || !n : !e.has(t))
    throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return r === "m" ? n : r === "a" ? n.call(t) : n ? n.value : e.get(t);
}
let sw = function() {
  const { crypto: t } = globalThis;
  if (t != null && t.randomUUID)
    return sw = t.randomUUID.bind(t), t.randomUUID();
  const e = new Uint8Array(1), r = t ? () => t.getRandomValues(e)[0] : () => Math.random() * 255 & 255;
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (n) => (+n ^ r() & 15 >> +n / 4).toString(16));
};
function Eu(t) {
  return typeof t == "object" && t !== null && // Spec-compliant fetch implementations
  ("name" in t && t.name === "AbortError" || // Expo fetch
  "message" in t && String(t.message).includes("FetchRequestCanceledException"));
}
const Su = (t) => {
  if (t instanceof Error)
    return t;
  if (typeof t == "object" && t !== null) {
    try {
      if (Object.prototype.toString.call(t) === "[object Error]") {
        const e = new Error(t.message, t.cause ? { cause: t.cause } : {});
        return t.stack && (e.stack = t.stack), t.cause && !e.cause && (e.cause = t.cause), t.name && (e.name = t.name), e;
      }
    } catch {
    }
    try {
      return new Error(JSON.stringify(t));
    } catch {
    }
  }
  return new Error(t);
};
class ie extends Error {
}
let At = class Ru extends ie {
  constructor(e, r, n, s) {
    super(`${Ru.makeMessage(e, r, n)}`), this.status = e, this.headers = s, this.requestID = s == null ? void 0 : s.get("x-request-id"), this.error = r;
    const a = r;
    this.code = a == null ? void 0 : a.code, this.param = a == null ? void 0 : a.param, this.type = a == null ? void 0 : a.type;
  }
  static makeMessage(e, r, n) {
    const s = r != null && r.message ? typeof r.message == "string" ? r.message : JSON.stringify(r.message) : r ? JSON.stringify(r) : n;
    return e && s ? `${e} ${s}` : e ? `${e} status code (no body)` : s || "(no status code or body)";
  }
  static generate(e, r, n, s) {
    if (!e || !s)
      return new bc({ message: n, cause: Su(r) });
    const a = r == null ? void 0 : r.error;
    return e === 400 ? new aw(e, a, n, s) : e === 401 ? new ow(e, a, n, s) : e === 403 ? new iw(e, a, n, s) : e === 404 ? new cw(e, a, n, s) : e === 409 ? new lw(e, a, n, s) : e === 422 ? new uw(e, a, n, s) : e === 429 ? new dw(e, a, n, s) : e >= 500 ? new fw(e, a, n, s) : new Ru(e, a, n, s);
  }
}, Wt = class extends At {
  constructor({ message: e } = {}) {
    super(void 0, void 0, e || "Request was aborted.", void 0);
  }
}, bc = class extends At {
  constructor({ message: e, cause: r }) {
    super(void 0, void 0, e || "Connection error.", void 0), r && (this.cause = r);
  }
}, th = class extends bc {
  constructor({ message: e } = {}) {
    super({ message: e ?? "Request timed out." });
  }
}, aw = class extends At {
}, ow = class extends At {
}, iw = class extends At {
}, cw = class extends At {
}, lw = class extends At {
}, uw = class extends At {
}, dw = class extends At {
}, fw = class extends At {
};
class hw extends ie {
  constructor() {
    super("Could not parse response content as the length limit was reached");
  }
}
class pw extends ie {
  constructor() {
    super("Could not parse response content as the request was rejected by the content filter");
  }
}
class aa extends Error {
  constructor(e) {
    super(e);
  }
}
const B2 = /^[a-z][a-z0-9+.-]*:/i, K2 = (t) => B2.test(t);
let kt = (t) => (kt = Array.isArray, kt(t)), ng = kt;
function mw(t) {
  return typeof t != "object" ? {} : t ?? {};
}
function G2(t) {
  if (!t)
    return !0;
  for (const e in t)
    return !1;
  return !0;
}
function W2(t, e) {
  return Object.prototype.hasOwnProperty.call(t, e);
}
function Dl(t) {
  return t != null && typeof t == "object" && !Array.isArray(t);
}
const H2 = (t, e) => {
  if (typeof e != "number" || !Number.isInteger(e))
    throw new ie(`${t} must be an integer`);
  if (e < 0)
    throw new ie(`${t} must be a positive integer`);
  return e;
}, Z2 = (t) => {
  try {
    return JSON.parse(t);
  } catch {
    return;
  }
}, Ha = (t) => new Promise((e) => setTimeout(e, t)), Yn = "6.10.0", J2 = () => (
  // @ts-ignore
  typeof window < "u" && // @ts-ignore
  typeof window.document < "u" && // @ts-ignore
  typeof navigator < "u"
);
function X2() {
  return typeof Deno < "u" && Deno.build != null ? "deno" : typeof EdgeRuntime < "u" ? "edge" : Object.prototype.toString.call(typeof globalThis.process < "u" ? globalThis.process : 0) === "[object process]" ? "node" : "unknown";
}
const Y2 = () => {
  var r;
  const t = X2();
  if (t === "deno")
    return {
      "X-Stainless-Lang": "js",
      "X-Stainless-Package-Version": Yn,
      "X-Stainless-OS": ag(Deno.build.os),
      "X-Stainless-Arch": sg(Deno.build.arch),
      "X-Stainless-Runtime": "deno",
      "X-Stainless-Runtime-Version": typeof Deno.version == "string" ? Deno.version : ((r = Deno.version) == null ? void 0 : r.deno) ?? "unknown"
    };
  if (typeof EdgeRuntime < "u")
    return {
      "X-Stainless-Lang": "js",
      "X-Stainless-Package-Version": Yn,
      "X-Stainless-OS": "Unknown",
      "X-Stainless-Arch": `other:${EdgeRuntime}`,
      "X-Stainless-Runtime": "edge",
      "X-Stainless-Runtime-Version": globalThis.process.version
    };
  if (t === "node")
    return {
      "X-Stainless-Lang": "js",
      "X-Stainless-Package-Version": Yn,
      "X-Stainless-OS": ag(globalThis.process.platform ?? "unknown"),
      "X-Stainless-Arch": sg(globalThis.process.arch ?? "unknown"),
      "X-Stainless-Runtime": "node",
      "X-Stainless-Runtime-Version": globalThis.process.version ?? "unknown"
    };
  const e = Q2();
  return e ? {
    "X-Stainless-Lang": "js",
    "X-Stainless-Package-Version": Yn,
    "X-Stainless-OS": "Unknown",
    "X-Stainless-Arch": "unknown",
    "X-Stainless-Runtime": `browser:${e.browser}`,
    "X-Stainless-Runtime-Version": e.version
  } : {
    "X-Stainless-Lang": "js",
    "X-Stainless-Package-Version": Yn,
    "X-Stainless-OS": "Unknown",
    "X-Stainless-Arch": "unknown",
    "X-Stainless-Runtime": "unknown",
    "X-Stainless-Runtime-Version": "unknown"
  };
};
function Q2() {
  if (typeof navigator > "u" || !navigator)
    return null;
  const t = [
    { key: "edge", pattern: /Edge(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "ie", pattern: /MSIE(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "ie", pattern: /Trident(?:.*rv\:(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "chrome", pattern: /Chrome(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "firefox", pattern: /Firefox(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "safari", pattern: /(?:Version\W+(\d+)\.(\d+)(?:\.(\d+))?)?(?:\W+Mobile\S*)?\W+Safari/ }
  ];
  for (const { key: e, pattern: r } of t) {
    const n = r.exec(navigator.userAgent);
    if (n) {
      const s = n[1] || 0, a = n[2] || 0, o = n[3] || 0;
      return { browser: e, version: `${s}.${a}.${o}` };
    }
  }
  return null;
}
const sg = (t) => t === "x32" ? "x32" : t === "x86_64" || t === "x64" ? "x64" : t === "arm" ? "arm" : t === "aarch64" || t === "arm64" ? "arm64" : t ? `other:${t}` : "unknown", ag = (t) => (t = t.toLowerCase(), t.includes("ios") ? "iOS" : t === "android" ? "Android" : t === "darwin" ? "MacOS" : t === "win32" ? "Windows" : t === "freebsd" ? "FreeBSD" : t === "openbsd" ? "OpenBSD" : t === "linux" ? "Linux" : t ? `Other:${t}` : "Unknown");
let og;
const eF = () => og ?? (og = Y2());
function tF() {
  if (typeof fetch < "u")
    return fetch;
  throw new Error("`fetch` is not defined as a global; Either pass `fetch` to the client, `new OpenAI({ fetch })` or polyfill the global, `globalThis.fetch = fetch`");
}
function gw(...t) {
  const e = globalThis.ReadableStream;
  if (typeof e > "u")
    throw new Error("`ReadableStream` is not defined as a global; You will need to polyfill it, `globalThis.ReadableStream = ReadableStream`");
  return new e(...t);
}
function yw(t) {
  let e = Symbol.asyncIterator in t ? t[Symbol.asyncIterator]() : t[Symbol.iterator]();
  return gw({
    start() {
    },
    async pull(r) {
      const { done: n, value: s } = await e.next();
      n ? r.close() : r.enqueue(s);
    },
    async cancel() {
      var r;
      await ((r = e.return) == null ? void 0 : r.call(e));
    }
  });
}
function _w(t) {
  if (t[Symbol.asyncIterator])
    return t;
  const e = t.getReader();
  return {
    async next() {
      try {
        const r = await e.read();
        return r != null && r.done && e.releaseLock(), r;
      } catch (r) {
        throw e.releaseLock(), r;
      }
    },
    async return() {
      const r = e.cancel();
      return e.releaseLock(), await r, { done: !0, value: void 0 };
    },
    [Symbol.asyncIterator]() {
      return this;
    }
  };
}
async function rF(t) {
  var n, s;
  if (t === null || typeof t != "object")
    return;
  if (t[Symbol.asyncIterator]) {
    await ((s = (n = t[Symbol.asyncIterator]()).return) == null ? void 0 : s.call(n));
    return;
  }
  const e = t.getReader(), r = e.cancel();
  e.releaseLock(), await r;
}
const nF = ({ headers: t, body: e }) => ({
  bodyHeaders: {
    "content-type": "application/json"
  },
  body: JSON.stringify(e)
}), $w = "RFC3986", ww = (t) => String(t), ig = {
  RFC1738: (t) => String(t).replace(/%20/g, "+"),
  RFC3986: ww
}, sF = "RFC1738";
let Pu = (t, e) => (Pu = Object.hasOwn ?? Function.prototype.call.bind(Object.prototype.hasOwnProperty), Pu(t, e));
const fr = /* @__PURE__ */ (() => {
  const t = [];
  for (let e = 0; e < 256; ++e)
    t.push("%" + ((e < 16 ? "0" : "") + e.toString(16)).toUpperCase());
  return t;
})(), xl = 1024, aF = (t, e, r, n, s) => {
  if (t.length === 0)
    return t;
  let a = t;
  if (typeof t == "symbol" ? a = Symbol.prototype.toString.call(t) : typeof t != "string" && (a = String(t)), r === "iso-8859-1")
    return escape(a).replace(/%u[0-9a-f]{4}/gi, function(i) {
      return "%26%23" + parseInt(i.slice(2), 16) + "%3B";
    });
  let o = "";
  for (let i = 0; i < a.length; i += xl) {
    const c = a.length >= xl ? a.slice(i, i + xl) : a, l = [];
    for (let u = 0; u < c.length; ++u) {
      let d = c.charCodeAt(u);
      if (d === 45 || // -
      d === 46 || // .
      d === 95 || // _
      d === 126 || // ~
      d >= 48 && d <= 57 || // 0-9
      d >= 65 && d <= 90 || // a-z
      d >= 97 && d <= 122 || // A-Z
      s === sF && (d === 40 || d === 41)) {
        l[l.length] = c.charAt(u);
        continue;
      }
      if (d < 128) {
        l[l.length] = fr[d];
        continue;
      }
      if (d < 2048) {
        l[l.length] = fr[192 | d >> 6] + fr[128 | d & 63];
        continue;
      }
      if (d < 55296 || d >= 57344) {
        l[l.length] = fr[224 | d >> 12] + fr[128 | d >> 6 & 63] + fr[128 | d & 63];
        continue;
      }
      u += 1, d = 65536 + ((d & 1023) << 10 | c.charCodeAt(u) & 1023), l[l.length] = fr[240 | d >> 18] + fr[128 | d >> 12 & 63] + fr[128 | d >> 6 & 63] + fr[128 | d & 63];
    }
    o += l.join("");
  }
  return o;
};
function oF(t) {
  return !t || typeof t != "object" ? !1 : !!(t.constructor && t.constructor.isBuffer && t.constructor.isBuffer(t));
}
function cg(t, e) {
  if (kt(t)) {
    const r = [];
    for (let n = 0; n < t.length; n += 1)
      r.push(e(t[n]));
    return r;
  }
  return e(t);
}
const vw = {
  brackets(t) {
    return String(t) + "[]";
  },
  comma: "comma",
  indices(t, e) {
    return String(t) + "[" + e + "]";
  },
  repeat(t) {
    return String(t);
  }
}, bw = function(t, e) {
  Array.prototype.push.apply(t, kt(e) ? e : [e]);
};
let lg;
const He = {
  addQueryPrefix: !1,
  allowDots: !1,
  allowEmptyArrays: !1,
  arrayFormat: "indices",
  charset: "utf-8",
  charsetSentinel: !1,
  delimiter: "&",
  encode: !0,
  encodeDotInKeys: !1,
  encoder: aF,
  encodeValuesOnly: !1,
  format: $w,
  formatter: ww,
  /** @deprecated */
  indices: !1,
  serializeDate(t) {
    return (lg ?? (lg = Function.prototype.call.bind(Date.prototype.toISOString)))(t);
  },
  skipNulls: !1,
  strictNullHandling: !1
};
function iF(t) {
  return typeof t == "string" || typeof t == "number" || typeof t == "boolean" || typeof t == "symbol" || typeof t == "bigint";
}
const Ll = {};
function Ew(t, e, r, n, s, a, o, i, c, l, u, d, p, h, _, y, $, g) {
  let w = t, E = g, P = 0, I = !1;
  for (; (E = E.get(Ll)) !== void 0 && !I; ) {
    const fe = E.get(t);
    if (P += 1, typeof fe < "u") {
      if (fe === P)
        throw new RangeError("Cyclic object value");
      I = !0;
    }
    typeof E.get(Ll) > "u" && (P = 0);
  }
  if (typeof l == "function" ? w = l(e, w) : w instanceof Date ? w = p == null ? void 0 : p(w) : r === "comma" && kt(w) && (w = cg(w, function(fe) {
    return fe instanceof Date ? p == null ? void 0 : p(fe) : fe;
  })), w === null) {
    if (a)
      return c && !y ? (
        // @ts-expect-error
        c(e, He.encoder, $, "key", h)
      ) : e;
    w = "";
  }
  if (iF(w) || oF(w)) {
    if (c) {
      const fe = y ? e : c(e, He.encoder, $, "key", h);
      return [
        (_ == null ? void 0 : _(fe)) + "=" + // @ts-expect-error
        (_ == null ? void 0 : _(c(w, He.encoder, $, "value", h)))
      ];
    }
    return [(_ == null ? void 0 : _(e)) + "=" + (_ == null ? void 0 : _(String(w)))];
  }
  const D = [];
  if (typeof w > "u")
    return D;
  let z;
  if (r === "comma" && kt(w))
    y && c && (w = cg(w, c)), z = [{ value: w.length > 0 ? w.join(",") || null : void 0 }];
  else if (kt(l))
    z = l;
  else {
    const fe = Object.keys(w);
    z = u ? fe.sort(u) : fe;
  }
  const ue = i ? String(e).replace(/\./g, "%2E") : String(e), ne = n && kt(w) && w.length === 1 ? ue + "[]" : ue;
  if (s && kt(w) && w.length === 0)
    return ne + "[]";
  for (let fe = 0; fe < z.length; ++fe) {
    const V = z[fe], Q = (
      // @ts-ignore
      typeof V == "object" && typeof V.value < "u" ? V.value : w[V]
    );
    if (o && Q === null)
      continue;
    const ce = d && i ? V.replace(/\./g, "%2E") : V, C = kt(w) ? typeof r == "function" ? r(ne, ce) : ne : ne + (d ? "." + ce : "[" + ce + "]");
    g.set(t, P);
    const F = /* @__PURE__ */ new WeakMap();
    F.set(Ll, g), bw(D, Ew(
      Q,
      C,
      r,
      n,
      s,
      a,
      o,
      i,
      // @ts-ignore
      r === "comma" && y && kt(w) ? null : c,
      l,
      u,
      d,
      p,
      h,
      _,
      y,
      $,
      F
    ));
  }
  return D;
}
function cF(t = He) {
  if (typeof t.allowEmptyArrays < "u" && typeof t.allowEmptyArrays != "boolean")
    throw new TypeError("`allowEmptyArrays` option can only be `true` or `false`, when provided");
  if (typeof t.encodeDotInKeys < "u" && typeof t.encodeDotInKeys != "boolean")
    throw new TypeError("`encodeDotInKeys` option can only be `true` or `false`, when provided");
  if (t.encoder !== null && typeof t.encoder < "u" && typeof t.encoder != "function")
    throw new TypeError("Encoder has to be a function.");
  const e = t.charset || He.charset;
  if (typeof t.charset < "u" && t.charset !== "utf-8" && t.charset !== "iso-8859-1")
    throw new TypeError("The charset option must be either utf-8, iso-8859-1, or undefined");
  let r = $w;
  if (typeof t.format < "u") {
    if (!Pu(ig, t.format))
      throw new TypeError("Unknown format option provided.");
    r = t.format;
  }
  const n = ig[r];
  let s = He.filter;
  (typeof t.filter == "function" || kt(t.filter)) && (s = t.filter);
  let a;
  if (t.arrayFormat && t.arrayFormat in vw ? a = t.arrayFormat : "indices" in t ? a = t.indices ? "indices" : "repeat" : a = He.arrayFormat, "commaRoundTrip" in t && typeof t.commaRoundTrip != "boolean")
    throw new TypeError("`commaRoundTrip` must be a boolean, or absent");
  const o = typeof t.allowDots > "u" ? t.encodeDotInKeys ? !0 : He.allowDots : !!t.allowDots;
  return {
    addQueryPrefix: typeof t.addQueryPrefix == "boolean" ? t.addQueryPrefix : He.addQueryPrefix,
    // @ts-ignore
    allowDots: o,
    allowEmptyArrays: typeof t.allowEmptyArrays == "boolean" ? !!t.allowEmptyArrays : He.allowEmptyArrays,
    arrayFormat: a,
    charset: e,
    charsetSentinel: typeof t.charsetSentinel == "boolean" ? t.charsetSentinel : He.charsetSentinel,
    commaRoundTrip: !!t.commaRoundTrip,
    delimiter: typeof t.delimiter > "u" ? He.delimiter : t.delimiter,
    encode: typeof t.encode == "boolean" ? t.encode : He.encode,
    encodeDotInKeys: typeof t.encodeDotInKeys == "boolean" ? t.encodeDotInKeys : He.encodeDotInKeys,
    encoder: typeof t.encoder == "function" ? t.encoder : He.encoder,
    encodeValuesOnly: typeof t.encodeValuesOnly == "boolean" ? t.encodeValuesOnly : He.encodeValuesOnly,
    filter: s,
    format: r,
    formatter: n,
    serializeDate: typeof t.serializeDate == "function" ? t.serializeDate : He.serializeDate,
    skipNulls: typeof t.skipNulls == "boolean" ? t.skipNulls : He.skipNulls,
    // @ts-ignore
    sort: typeof t.sort == "function" ? t.sort : null,
    strictNullHandling: typeof t.strictNullHandling == "boolean" ? t.strictNullHandling : He.strictNullHandling
  };
}
function lF(t, e = {}) {
  let r = t;
  const n = cF(e);
  let s, a;
  typeof n.filter == "function" ? (a = n.filter, r = a("", r)) : kt(n.filter) && (a = n.filter, s = a);
  const o = [];
  if (typeof r != "object" || r === null)
    return "";
  const i = vw[n.arrayFormat], c = i === "comma" && n.commaRoundTrip;
  s || (s = Object.keys(r)), n.sort && s.sort(n.sort);
  const l = /* @__PURE__ */ new WeakMap();
  for (let p = 0; p < s.length; ++p) {
    const h = s[p];
    n.skipNulls && r[h] === null || bw(o, Ew(
      r[h],
      h,
      // @ts-expect-error
      i,
      c,
      n.allowEmptyArrays,
      n.strictNullHandling,
      n.skipNulls,
      n.encodeDotInKeys,
      n.encode ? n.encoder : null,
      n.filter,
      n.sort,
      n.allowDots,
      n.serializeDate,
      n.format,
      n.formatter,
      n.encodeValuesOnly,
      n.charset,
      l
    ));
  }
  const u = o.join(n.delimiter);
  let d = n.addQueryPrefix === !0 ? "?" : "";
  return n.charsetSentinel && (n.charset === "iso-8859-1" ? d += "utf8=%26%2310003%3B&" : d += "utf8=%E2%9C%93&"), u.length > 0 ? d + u : "";
}
function uF(t) {
  let e = 0;
  for (const s of t)
    e += s.length;
  const r = new Uint8Array(e);
  let n = 0;
  for (const s of t)
    r.set(s, n), n += s.length;
  return r;
}
let ug;
function rh(t) {
  let e;
  return (ug ?? (e = new globalThis.TextEncoder(), ug = e.encode.bind(e)))(t);
}
let dg;
function fg(t) {
  let e;
  return (dg ?? (e = new globalThis.TextDecoder(), dg = e.decode.bind(e)))(t);
}
var Mt, Dt;
let Ec = class {
  constructor() {
    Mt.set(this, void 0), Dt.set(this, void 0), de(this, Mt, new Uint8Array()), de(this, Dt, null);
  }
  decode(e) {
    if (e == null)
      return [];
    const r = e instanceof ArrayBuffer ? new Uint8Array(e) : typeof e == "string" ? rh(e) : e;
    de(this, Mt, uF([T(this, Mt, "f"), r]));
    const n = [];
    let s;
    for (; (s = dF(T(this, Mt, "f"), T(this, Dt, "f"))) != null; ) {
      if (s.carriage && T(this, Dt, "f") == null) {
        de(this, Dt, s.index);
        continue;
      }
      if (T(this, Dt, "f") != null && (s.index !== T(this, Dt, "f") + 1 || s.carriage)) {
        n.push(fg(T(this, Mt, "f").subarray(0, T(this, Dt, "f") - 1))), de(this, Mt, T(this, Mt, "f").subarray(T(this, Dt, "f"))), de(this, Dt, null);
        continue;
      }
      const a = T(this, Dt, "f") !== null ? s.preceding - 1 : s.preceding, o = fg(T(this, Mt, "f").subarray(0, a));
      n.push(o), de(this, Mt, T(this, Mt, "f").subarray(s.index)), de(this, Dt, null);
    }
    return n;
  }
  flush() {
    return T(this, Mt, "f").length ? this.decode(`
`) : [];
  }
};
Mt = /* @__PURE__ */ new WeakMap(), Dt = /* @__PURE__ */ new WeakMap();
Ec.NEWLINE_CHARS = /* @__PURE__ */ new Set([`
`, "\r"]);
Ec.NEWLINE_REGEXP = /\r\n|[\n\r]/g;
function dF(t, e) {
  for (let s = e ?? 0; s < t.length; s++) {
    if (t[s] === 10)
      return { preceding: s, index: s + 1, carriage: !1 };
    if (t[s] === 13)
      return { preceding: s, index: s + 1, carriage: !0 };
  }
  return null;
}
function fF(t) {
  for (let n = 0; n < t.length - 1; n++) {
    if (t[n] === 10 && t[n + 1] === 10 || t[n] === 13 && t[n + 1] === 13)
      return n + 2;
    if (t[n] === 13 && t[n + 1] === 10 && n + 3 < t.length && t[n + 2] === 13 && t[n + 3] === 10)
      return n + 4;
  }
  return -1;
}
const xi = {
  off: 0,
  error: 200,
  warn: 300,
  info: 400,
  debug: 500
}, hg = (t, e, r) => {
  if (t) {
    if (W2(xi, t))
      return t;
    st(r).warn(`${e} was set to ${JSON.stringify(t)}, expected one of ${JSON.stringify(Object.keys(xi))}`);
  }
};
function oa() {
}
function Io(t, e, r) {
  return !e || xi[t] > xi[r] ? oa : e[t].bind(e);
}
const hF = {
  error: oa,
  warn: oa,
  info: oa,
  debug: oa
};
let pg = /* @__PURE__ */ new WeakMap();
function st(t) {
  const e = t.logger, r = t.logLevel ?? "off";
  if (!e)
    return hF;
  const n = pg.get(e);
  if (n && n[0] === r)
    return n[1];
  const s = {
    error: Io("error", e, r),
    warn: Io("warn", e, r),
    info: Io("info", e, r),
    debug: Io("debug", e, r)
  };
  return pg.set(e, [r, s]), s;
}
const _n = (t) => (t.options && (t.options = { ...t.options }, delete t.options.headers), t.headers && (t.headers = Object.fromEntries((t.headers instanceof Headers ? [...t.headers] : Object.entries(t.headers)).map(([e, r]) => [
  e,
  e.toLowerCase() === "authorization" || e.toLowerCase() === "cookie" || e.toLowerCase() === "set-cookie" ? "***" : r
]))), "retryOfRequestLogID" in t && (t.retryOfRequestLogID && (t.retryOf = t.retryOfRequestLogID), delete t.retryOfRequestLogID), t);
var zs;
let ja = class ia {
  constructor(e, r, n) {
    this.iterator = e, zs.set(this, void 0), this.controller = r, de(this, zs, n);
  }
  static fromSSEResponse(e, r, n) {
    let s = !1;
    const a = n ? st(n) : console;
    async function* o() {
      if (s)
        throw new ie("Cannot iterate over a consumed stream, use `.tee()` to split the stream.");
      s = !0;
      let i = !1;
      try {
        for await (const c of pF(e, r))
          if (!i) {
            if (c.data.startsWith("[DONE]")) {
              i = !0;
              continue;
            }
            if (c.event === null || !c.event.startsWith("thread.")) {
              let l;
              try {
                l = JSON.parse(c.data);
              } catch (u) {
                throw a.error("Could not parse message into JSON:", c.data), a.error("From chunk:", c.raw), u;
              }
              if (l && l.error)
                throw new At(void 0, l.error, void 0, e.headers);
              yield l;
            } else {
              let l;
              try {
                l = JSON.parse(c.data);
              } catch (u) {
                throw console.error("Could not parse message into JSON:", c.data), console.error("From chunk:", c.raw), u;
              }
              if (c.event == "error")
                throw new At(void 0, l.error, l.message, void 0);
              yield { event: c.event, data: l };
            }
          }
        i = !0;
      } catch (c) {
        if (Eu(c))
          return;
        throw c;
      } finally {
        i || r.abort();
      }
    }
    return new ia(o, r, n);
  }
  /**
   * Generates a Stream from a newline-separated ReadableStream
   * where each item is a JSON value.
   */
  static fromReadableStream(e, r, n) {
    let s = !1;
    async function* a() {
      const i = new Ec(), c = _w(e);
      for await (const l of c)
        for (const u of i.decode(l))
          yield u;
      for (const l of i.flush())
        yield l;
    }
    async function* o() {
      if (s)
        throw new ie("Cannot iterate over a consumed stream, use `.tee()` to split the stream.");
      s = !0;
      let i = !1;
      try {
        for await (const c of a())
          i || c && (yield JSON.parse(c));
        i = !0;
      } catch (c) {
        if (Eu(c))
          return;
        throw c;
      } finally {
        i || r.abort();
      }
    }
    return new ia(o, r, n);
  }
  [(zs = /* @__PURE__ */ new WeakMap(), Symbol.asyncIterator)]() {
    return this.iterator();
  }
  /**
   * Splits the stream into two streams which can be
   * independently read from at different speeds.
   */
  tee() {
    const e = [], r = [], n = this.iterator(), s = (a) => ({
      next: () => {
        if (a.length === 0) {
          const o = n.next();
          e.push(o), r.push(o);
        }
        return a.shift();
      }
    });
    return [
      new ia(() => s(e), this.controller, T(this, zs, "f")),
      new ia(() => s(r), this.controller, T(this, zs, "f"))
    ];
  }
  /**
   * Converts this stream to a newline-separated ReadableStream of
   * JSON stringified values in the stream
   * which can be turned back into a Stream with `Stream.fromReadableStream()`.
   */
  toReadableStream() {
    const e = this;
    let r;
    return gw({
      async start() {
        r = e[Symbol.asyncIterator]();
      },
      async pull(n) {
        try {
          const { value: s, done: a } = await r.next();
          if (a)
            return n.close();
          const o = rh(JSON.stringify(s) + `
`);
          n.enqueue(o);
        } catch (s) {
          n.error(s);
        }
      },
      async cancel() {
        var n;
        await ((n = r.return) == null ? void 0 : n.call(r));
      }
    });
  }
};
async function* pF(t, e) {
  if (!t.body)
    throw e.abort(), typeof globalThis.navigator < "u" && globalThis.navigator.product === "ReactNative" ? new ie("The default react-native fetch implementation does not support streaming. Please use expo/fetch: https://docs.expo.dev/versions/latest/sdk/expo/#expofetch-api") : new ie("Attempted to iterate over a response with no body");
  const r = new gF(), n = new Ec(), s = _w(t.body);
  for await (const a of mF(s))
    for (const o of n.decode(a)) {
      const i = r.decode(o);
      i && (yield i);
    }
  for (const a of n.flush()) {
    const o = r.decode(a);
    o && (yield o);
  }
}
async function* mF(t) {
  let e = new Uint8Array();
  for await (const r of t) {
    if (r == null)
      continue;
    const n = r instanceof ArrayBuffer ? new Uint8Array(r) : typeof r == "string" ? rh(r) : r;
    let s = new Uint8Array(e.length + n.length);
    s.set(e), s.set(n, e.length), e = s;
    let a;
    for (; (a = fF(e)) !== -1; )
      yield e.slice(0, a), e = e.slice(a);
  }
  e.length > 0 && (yield e);
}
let gF = class {
  constructor() {
    this.event = null, this.data = [], this.chunks = [];
  }
  decode(e) {
    if (e.endsWith("\r") && (e = e.substring(0, e.length - 1)), !e) {
      if (!this.event && !this.data.length)
        return null;
      const a = {
        event: this.event,
        data: this.data.join(`
`),
        raw: this.chunks
      };
      return this.event = null, this.data = [], this.chunks = [], a;
    }
    if (this.chunks.push(e), e.startsWith(":"))
      return null;
    let [r, n, s] = yF(e, ":");
    return s.startsWith(" ") && (s = s.substring(1)), r === "event" ? this.event = s : r === "data" && this.data.push(s), null;
  }
};
function yF(t, e) {
  const r = t.indexOf(e);
  return r !== -1 ? [t.substring(0, r), e, t.substring(r + e.length)] : [t, "", ""];
}
async function Sw(t, e) {
  const { response: r, requestLogID: n, retryOfRequestLogID: s, startTime: a } = e, o = await (async () => {
    var d;
    if (e.options.stream)
      return st(t).debug("response", r.status, r.url, r.headers, r.body), e.options.__streamClass ? e.options.__streamClass.fromSSEResponse(r, e.controller, t) : ja.fromSSEResponse(r, e.controller, t);
    if (r.status === 204)
      return null;
    if (e.options.__binaryResponse)
      return r;
    const i = r.headers.get("content-type"), c = (d = i == null ? void 0 : i.split(";")[0]) == null ? void 0 : d.trim();
    if ((c == null ? void 0 : c.includes("application/json")) || (c == null ? void 0 : c.endsWith("+json"))) {
      const p = await r.json();
      return Rw(p, r);
    }
    return await r.text();
  })();
  return st(t).debug(`[${n}] response parsed`, _n({
    retryOfRequestLogID: s,
    url: r.url,
    status: r.status,
    body: o,
    durationMs: Date.now() - a
  })), o;
}
function Rw(t, e) {
  return !t || typeof t != "object" || Array.isArray(t) ? t : Object.defineProperty(t, "_request_id", {
    value: e.headers.get("x-request-id"),
    enumerable: !1
  });
}
var ca;
let Pw = class Ow extends Promise {
  constructor(e, r, n = Sw) {
    super((s) => {
      s(null);
    }), this.responsePromise = r, this.parseResponse = n, ca.set(this, void 0), de(this, ca, e);
  }
  _thenUnwrap(e) {
    return new Ow(T(this, ca, "f"), this.responsePromise, async (r, n) => Rw(e(await this.parseResponse(r, n), n), n.response));
  }
  /**
   * Gets the raw `Response` instance instead of parsing the response
   * data.
   *
   * If you want to parse the response body but still get the `Response`
   * instance, you can use {@link withResponse()}.
   *
   * 👋 Getting the wrong TypeScript type for `Response`?
   * Try setting `"moduleResolution": "NodeNext"` or add `"lib": ["DOM"]`
   * to your `tsconfig.json`.
   */
  asResponse() {
    return this.responsePromise.then((e) => e.response);
  }
  /**
   * Gets the parsed response data, the raw `Response` instance and the ID of the request,
   * returned via the X-Request-ID header which is useful for debugging requests and reporting
   * issues to OpenAI.
   *
   * If you just want to get the raw `Response` instance without parsing it,
   * you can use {@link asResponse()}.
   *
   * 👋 Getting the wrong TypeScript type for `Response`?
   * Try setting `"moduleResolution": "NodeNext"` or add `"lib": ["DOM"]`
   * to your `tsconfig.json`.
   */
  async withResponse() {
    const [e, r] = await Promise.all([this.parse(), this.asResponse()]);
    return { data: e, response: r, request_id: r.headers.get("x-request-id") };
  }
  parse() {
    return this.parsedPromise || (this.parsedPromise = this.responsePromise.then((e) => this.parseResponse(T(this, ca, "f"), e))), this.parsedPromise;
  }
  then(e, r) {
    return this.parse().then(e, r);
  }
  catch(e) {
    return this.parse().catch(e);
  }
  finally(e) {
    return this.parse().finally(e);
  }
};
ca = /* @__PURE__ */ new WeakMap();
var Ao;
let nh = class {
  constructor(e, r, n, s) {
    Ao.set(this, void 0), de(this, Ao, e), this.options = s, this.response = r, this.body = n;
  }
  hasNextPage() {
    return this.getPaginatedItems().length ? this.nextPageRequestOptions() != null : !1;
  }
  async getNextPage() {
    const e = this.nextPageRequestOptions();
    if (!e)
      throw new ie("No next page expected; please check `.hasNextPage()` before calling `.getNextPage()`.");
    return await T(this, Ao, "f").requestAPIList(this.constructor, e);
  }
  async *iterPages() {
    let e = this;
    for (yield e; e.hasNextPage(); )
      e = await e.getNextPage(), yield e;
  }
  async *[(Ao = /* @__PURE__ */ new WeakMap(), Symbol.asyncIterator)]() {
    for await (const e of this.iterPages())
      for (const r of e.getPaginatedItems())
        yield r;
  }
}, _F = class extends Pw {
  constructor(e, r, n) {
    super(e, r, async (s, a) => new n(s, a.response, await Sw(s, a), a.options));
  }
  /**
   * Allow auto-paginating iteration on an unawaited list call, eg:
   *
   *    for await (const item of client.items.list()) {
   *      console.log(item)
   *    }
   */
  async *[Symbol.asyncIterator]() {
    const e = await this;
    for await (const r of e)
      yield r;
  }
}, Sc = class extends nh {
  constructor(e, r, n, s) {
    super(e, r, n, s), this.data = n.data || [], this.object = n.object;
  }
  getPaginatedItems() {
    return this.data ?? [];
  }
  nextPageRequestOptions() {
    return null;
  }
};
class Be extends nh {
  constructor(e, r, n, s) {
    super(e, r, n, s), this.data = n.data || [], this.has_more = n.has_more || !1;
  }
  getPaginatedItems() {
    return this.data ?? [];
  }
  hasNextPage() {
    return this.has_more === !1 ? !1 : super.hasNextPage();
  }
  nextPageRequestOptions() {
    var n;
    const e = this.getPaginatedItems(), r = (n = e[e.length - 1]) == null ? void 0 : n.id;
    return r ? {
      ...this.options,
      query: {
        ...mw(this.options.query),
        after: r
      }
    } : null;
  }
}
class Li extends nh {
  constructor(e, r, n, s) {
    super(e, r, n, s), this.data = n.data || [], this.has_more = n.has_more || !1, this.last_id = n.last_id || "";
  }
  getPaginatedItems() {
    return this.data ?? [];
  }
  hasNextPage() {
    return this.has_more === !1 ? !1 : super.hasNextPage();
  }
  nextPageRequestOptions() {
    const e = this.last_id;
    return e ? {
      ...this.options,
      query: {
        ...mw(this.options.query),
        after: e
      }
    } : null;
  }
}
const kw = () => {
  var t;
  if (typeof File > "u") {
    const { process: e } = globalThis, r = typeof ((t = e == null ? void 0 : e.versions) == null ? void 0 : t.node) == "string" && parseInt(e.versions.node.split(".")) < 20;
    throw new Error("`File` is not defined as a global, which is required for file uploads." + (r ? " Update to Node 20 LTS or newer, or set `globalThis.File` to `import('node:buffer').File`." : ""));
  }
};
function Pa(t, e, r) {
  return kw(), new File(t, e ?? "unknown_file", r);
}
function li(t) {
  return (typeof t == "object" && t !== null && ("name" in t && t.name && String(t.name) || "url" in t && t.url && String(t.url) || "filename" in t && t.filename && String(t.filename) || "path" in t && t.path && String(t.path)) || "").split(/[\\/]/).pop() || void 0;
}
const sh = (t) => t != null && typeof t == "object" && typeof t[Symbol.asyncIterator] == "function", mg = async (t, e) => Ou(t.body) ? { ...t, body: await Iw(t.body, e) } : t, Mn = async (t, e) => ({ ...t, body: await Iw(t.body, e) }), gg = /* @__PURE__ */ new WeakMap();
function $F(t) {
  const e = typeof t == "function" ? t : t.fetch, r = gg.get(e);
  if (r)
    return r;
  const n = (async () => {
    try {
      const s = "Response" in e ? e.Response : (await e("data:,")).constructor, a = new FormData();
      return a.toString() !== await new s(a).text();
    } catch {
      return !0;
    }
  })();
  return gg.set(e, n), n;
}
const Iw = async (t, e) => {
  if (!await $F(e))
    throw new TypeError("The provided fetch function does not support file uploads with the current global FormData class.");
  const r = new FormData();
  return await Promise.all(Object.entries(t || {}).map(([n, s]) => ku(r, n, s))), r;
}, Aw = (t) => t instanceof Blob && "name" in t, wF = (t) => typeof t == "object" && t !== null && (t instanceof Response || sh(t) || Aw(t)), Ou = (t) => {
  if (wF(t))
    return !0;
  if (Array.isArray(t))
    return t.some(Ou);
  if (t && typeof t == "object") {
    for (const e in t)
      if (Ou(t[e]))
        return !0;
  }
  return !1;
}, ku = async (t, e, r) => {
  if (r !== void 0) {
    if (r == null)
      throw new TypeError(`Received null for "${e}"; to pass null in FormData, you must use the string 'null'`);
    if (typeof r == "string" || typeof r == "number" || typeof r == "boolean")
      t.append(e, String(r));
    else if (r instanceof Response)
      t.append(e, Pa([await r.blob()], li(r)));
    else if (sh(r))
      t.append(e, Pa([await new Response(yw(r)).blob()], li(r)));
    else if (Aw(r))
      t.append(e, r, li(r));
    else if (Array.isArray(r))
      await Promise.all(r.map((n) => ku(t, e + "[]", n)));
    else if (typeof r == "object")
      await Promise.all(Object.entries(r).map(([n, s]) => ku(t, `${e}[${n}]`, s)));
    else
      throw new TypeError(`Invalid value given to form, expected a string, number, boolean, object, Array, File or Blob but got ${r} instead`);
  }
}, Tw = (t) => t != null && typeof t == "object" && typeof t.size == "number" && typeof t.type == "string" && typeof t.text == "function" && typeof t.slice == "function" && typeof t.arrayBuffer == "function", vF = (t) => t != null && typeof t == "object" && typeof t.name == "string" && typeof t.lastModified == "number" && Tw(t), bF = (t) => t != null && typeof t == "object" && typeof t.url == "string" && typeof t.blob == "function";
async function EF(t, e, r) {
  if (kw(), t = await t, vF(t))
    return t instanceof File ? t : Pa([await t.arrayBuffer()], t.name);
  if (bF(t)) {
    const s = await t.blob();
    return e || (e = new URL(t.url).pathname.split(/[\\/]/).pop()), Pa(await Iu(s), e, r);
  }
  const n = await Iu(t);
  if (e || (e = li(t)), !(r != null && r.type)) {
    const s = n.find((a) => typeof a == "object" && "type" in a && a.type);
    typeof s == "string" && (r = { ...r, type: s });
  }
  return Pa(n, e, r);
}
async function Iu(t) {
  var r;
  let e = [];
  if (typeof t == "string" || ArrayBuffer.isView(t) || // includes Uint8Array, Buffer, etc.
  t instanceof ArrayBuffer)
    e.push(t);
  else if (Tw(t))
    e.push(t instanceof Blob ? t : await t.arrayBuffer());
  else if (sh(t))
    for await (const n of t)
      e.push(...await Iu(n));
  else {
    const n = (r = t == null ? void 0 : t.constructor) == null ? void 0 : r.name;
    throw new Error(`Unexpected data type: ${typeof t}${n ? `; constructor: ${n}` : ""}${SF(t)}`);
  }
  return e;
}
function SF(t) {
  return typeof t != "object" || t === null ? "" : `; props: [${Object.getOwnPropertyNames(t).map((r) => `"${r}"`).join(", ")}]`;
}
let ae = class {
  constructor(e) {
    this._client = e;
  }
};
function Nw(t) {
  return t.replace(/[^A-Za-z0-9\-._~!$&'()*+,;=:@]+/g, encodeURIComponent);
}
const yg = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.create(null)), RF = (t = Nw) => function(r, ...n) {
  if (r.length === 1)
    return r[0];
  let s = !1;
  const a = [], o = r.reduce((u, d, p) => {
    var y;
    /[?#]/.test(d) && (s = !0);
    const h = n[p];
    let _ = (s ? encodeURIComponent : t)("" + h);
    return p !== n.length && (h == null || typeof h == "object" && // handle values from other realms
    h.toString === ((y = Object.getPrototypeOf(Object.getPrototypeOf(h.hasOwnProperty ?? yg) ?? yg)) == null ? void 0 : y.toString)) && (_ = h + "", a.push({
      start: u.length + d.length,
      length: _.length,
      error: `Value of type ${Object.prototype.toString.call(h).slice(8, -1)} is not a valid path parameter`
    })), u + d + (p === n.length ? "" : _);
  }, ""), i = o.split(/[?#]/, 1)[0], c = new RegExp("(?<=^|\\/)(?:\\.|%2e){1,2}(?=\\/|$)", "gi");
  let l;
  for (; (l = c.exec(i)) !== null; )
    a.push({
      start: l.index,
      length: l[0].length,
      error: `Value "${l[0]}" can't be safely passed as a path parameter`
    });
  if (a.sort((u, d) => u.start - d.start), a.length > 0) {
    let u = 0;
    const d = a.reduce((p, h) => {
      const _ = " ".repeat(h.start - u), y = "^".repeat(h.length);
      return u = h.start + h.length, p + _ + y;
    }, "");
    throw new ie(`Path parameters result in path with invalid segments:
${a.map((p) => p.error).join(`
`)}
${o}
${d}`);
  }
  return o;
}, U = /* @__PURE__ */ RF(Nw);
let Cw = class extends ae {
  /**
   * Get the messages in a stored chat completion. Only Chat Completions that have
   * been created with the `store` parameter set to `true` will be returned.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const chatCompletionStoreMessage of client.chat.completions.messages.list(
   *   'completion_id',
   * )) {
   *   // ...
   * }
   * ```
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/chat/completions/${e}/messages`, Be, { query: r, ...n });
  }
};
function Fi(t) {
  return t !== void 0 && "function" in t && t.function !== void 0;
}
function ah(t) {
  return (t == null ? void 0 : t.$brand) === "auto-parseable-response-format";
}
function Za(t) {
  return (t == null ? void 0 : t.$brand) === "auto-parseable-tool";
}
function PF(t, e) {
  return !e || !jw(e) ? {
    ...t,
    choices: t.choices.map((r) => (Mw(r.message.tool_calls), {
      ...r,
      message: {
        ...r.message,
        parsed: null,
        ...r.message.tool_calls ? {
          tool_calls: r.message.tool_calls
        } : void 0
      }
    }))
  } : oh(t, e);
}
function oh(t, e) {
  const r = t.choices.map((n) => {
    var s;
    if (n.finish_reason === "length")
      throw new hw();
    if (n.finish_reason === "content_filter")
      throw new pw();
    return Mw(n.message.tool_calls), {
      ...n,
      message: {
        ...n.message,
        ...n.message.tool_calls ? {
          tool_calls: ((s = n.message.tool_calls) == null ? void 0 : s.map((a) => kF(e, a))) ?? void 0
        } : void 0,
        parsed: n.message.content && !n.message.refusal ? OF(e, n.message.content) : null
      }
    };
  });
  return { ...t, choices: r };
}
function OF(t, e) {
  var r, n;
  return ((r = t.response_format) == null ? void 0 : r.type) !== "json_schema" ? null : ((n = t.response_format) == null ? void 0 : n.type) === "json_schema" ? "$parseRaw" in t.response_format ? t.response_format.$parseRaw(e) : JSON.parse(e) : null;
}
function kF(t, e) {
  var n;
  const r = (n = t.tools) == null ? void 0 : n.find((s) => {
    var a;
    return Fi(s) && ((a = s.function) == null ? void 0 : a.name) === e.function.name;
  });
  return {
    ...e,
    function: {
      ...e.function,
      parsed_arguments: Za(r) ? r.$parseRaw(e.function.arguments) : r != null && r.function.strict ? JSON.parse(e.function.arguments) : null
    }
  };
}
function IF(t, e) {
  var n;
  if (!t || !("tools" in t) || !t.tools)
    return !1;
  const r = (n = t.tools) == null ? void 0 : n.find((s) => {
    var a;
    return Fi(s) && ((a = s.function) == null ? void 0 : a.name) === e.function.name;
  });
  return Fi(r) && (Za(r) || (r == null ? void 0 : r.function.strict) || !1);
}
function jw(t) {
  var e;
  return ah(t.response_format) ? !0 : ((e = t.tools) == null ? void 0 : e.some((r) => Za(r) || r.type === "function" && r.function.strict === !0)) ?? !1;
}
function Mw(t) {
  for (const e of t || [])
    if (e.type !== "function")
      throw new ie(`Currently only \`function\` tool calls are supported; Received \`${e.type}\``);
}
function AF(t) {
  for (const e of t ?? []) {
    if (e.type !== "function")
      throw new ie(`Currently only \`function\` tool types support auto-parsing; Received \`${e.type}\``);
    if (e.function.strict !== !0)
      throw new ie(`The \`${e.function.name}\` tool is not marked with \`strict: true\`. Only strict function tools can be auto-parsed`);
  }
}
const zi = (t) => (t == null ? void 0 : t.role) === "assistant", Dw = (t) => (t == null ? void 0 : t.role) === "tool";
var Au, ui, di, la, ua, fi, da, Ir, fa, Ui, Vi, Qn, xw;
class ih {
  constructor() {
    Au.add(this), this.controller = new AbortController(), ui.set(this, void 0), di.set(this, () => {
    }), la.set(this, () => {
    }), ua.set(this, void 0), fi.set(this, () => {
    }), da.set(this, () => {
    }), Ir.set(this, {}), fa.set(this, !1), Ui.set(this, !1), Vi.set(this, !1), Qn.set(this, !1), de(this, ui, new Promise((e, r) => {
      de(this, di, e, "f"), de(this, la, r, "f");
    })), de(this, ua, new Promise((e, r) => {
      de(this, fi, e, "f"), de(this, da, r, "f");
    })), T(this, ui, "f").catch(() => {
    }), T(this, ua, "f").catch(() => {
    });
  }
  _run(e) {
    setTimeout(() => {
      e().then(() => {
        this._emitFinal(), this._emit("end");
      }, T(this, Au, "m", xw).bind(this));
    }, 0);
  }
  _connected() {
    this.ended || (T(this, di, "f").call(this), this._emit("connect"));
  }
  get ended() {
    return T(this, fa, "f");
  }
  get errored() {
    return T(this, Ui, "f");
  }
  get aborted() {
    return T(this, Vi, "f");
  }
  abort() {
    this.controller.abort();
  }
  /**
   * Adds the listener function to the end of the listeners array for the event.
   * No checks are made to see if the listener has already been added. Multiple calls passing
   * the same combination of event and listener will result in the listener being added, and
   * called, multiple times.
   * @returns this ChatCompletionStream, so that calls can be chained
   */
  on(e, r) {
    return (T(this, Ir, "f")[e] || (T(this, Ir, "f")[e] = [])).push({ listener: r }), this;
  }
  /**
   * Removes the specified listener from the listener array for the event.
   * off() will remove, at most, one instance of a listener from the listener array. If any single
   * listener has been added multiple times to the listener array for the specified event, then
   * off() must be called multiple times to remove each instance.
   * @returns this ChatCompletionStream, so that calls can be chained
   */
  off(e, r) {
    const n = T(this, Ir, "f")[e];
    if (!n)
      return this;
    const s = n.findIndex((a) => a.listener === r);
    return s >= 0 && n.splice(s, 1), this;
  }
  /**
   * Adds a one-time listener function for the event. The next time the event is triggered,
   * this listener is removed and then invoked.
   * @returns this ChatCompletionStream, so that calls can be chained
   */
  once(e, r) {
    return (T(this, Ir, "f")[e] || (T(this, Ir, "f")[e] = [])).push({ listener: r, once: !0 }), this;
  }
  /**
   * This is similar to `.once()`, but returns a Promise that resolves the next time
   * the event is triggered, instead of calling a listener callback.
   * @returns a Promise that resolves the next time given event is triggered,
   * or rejects if an error is emitted.  (If you request the 'error' event,
   * returns a promise that resolves with the error).
   *
   * Example:
   *
   *   const message = await stream.emitted('message') // rejects if the stream errors
   */
  emitted(e) {
    return new Promise((r, n) => {
      de(this, Qn, !0), e !== "error" && this.once("error", n), this.once(e, r);
    });
  }
  async done() {
    de(this, Qn, !0), await T(this, ua, "f");
  }
  _emit(e, ...r) {
    if (T(this, fa, "f"))
      return;
    e === "end" && (de(this, fa, !0), T(this, fi, "f").call(this));
    const n = T(this, Ir, "f")[e];
    if (n && (T(this, Ir, "f")[e] = n.filter((s) => !s.once), n.forEach(({ listener: s }) => s(...r))), e === "abort") {
      const s = r[0];
      !T(this, Qn, "f") && !(n != null && n.length) && Promise.reject(s), T(this, la, "f").call(this, s), T(this, da, "f").call(this, s), this._emit("end");
      return;
    }
    if (e === "error") {
      const s = r[0];
      !T(this, Qn, "f") && !(n != null && n.length) && Promise.reject(s), T(this, la, "f").call(this, s), T(this, da, "f").call(this, s), this._emit("end");
    }
  }
  _emitFinal() {
  }
}
ui = /* @__PURE__ */ new WeakMap(), di = /* @__PURE__ */ new WeakMap(), la = /* @__PURE__ */ new WeakMap(), ua = /* @__PURE__ */ new WeakMap(), fi = /* @__PURE__ */ new WeakMap(), da = /* @__PURE__ */ new WeakMap(), Ir = /* @__PURE__ */ new WeakMap(), fa = /* @__PURE__ */ new WeakMap(), Ui = /* @__PURE__ */ new WeakMap(), Vi = /* @__PURE__ */ new WeakMap(), Qn = /* @__PURE__ */ new WeakMap(), Au = /* @__PURE__ */ new WeakSet(), xw = function(e) {
  if (de(this, Ui, !0), e instanceof Error && e.name === "AbortError" && (e = new Wt()), e instanceof Wt)
    return de(this, Vi, !0), this._emit("abort", e);
  if (e instanceof ie)
    return this._emit("error", e);
  if (e instanceof Error) {
    const r = new ie(e.message);
    return r.cause = e, this._emit("error", r);
  }
  return this._emit("error", new ie(String(e)));
};
function TF(t) {
  return typeof t.parse == "function";
}
var wt, Tu, qi, Nu, Cu, ju, Lw, Fw;
const NF = 10;
class zw extends ih {
  constructor() {
    super(...arguments), wt.add(this), this._chatCompletions = [], this.messages = [];
  }
  _addChatCompletion(e) {
    var n;
    this._chatCompletions.push(e), this._emit("chatCompletion", e);
    const r = (n = e.choices[0]) == null ? void 0 : n.message;
    return r && this._addMessage(r), e;
  }
  _addMessage(e, r = !0) {
    if ("content" in e || (e.content = null), this.messages.push(e), r) {
      if (this._emit("message", e), Dw(e) && e.content)
        this._emit("functionToolCallResult", e.content);
      else if (zi(e) && e.tool_calls)
        for (const n of e.tool_calls)
          n.type === "function" && this._emit("functionToolCall", n.function);
    }
  }
  /**
   * @returns a promise that resolves with the final ChatCompletion, or rejects
   * if an error occurred or the stream ended prematurely without producing a ChatCompletion.
   */
  async finalChatCompletion() {
    await this.done();
    const e = this._chatCompletions[this._chatCompletions.length - 1];
    if (!e)
      throw new ie("stream ended without producing a ChatCompletion");
    return e;
  }
  /**
   * @returns a promise that resolves with the content of the final ChatCompletionMessage, or rejects
   * if an error occurred or the stream ended prematurely without producing a ChatCompletionMessage.
   */
  async finalContent() {
    return await this.done(), T(this, wt, "m", Tu).call(this);
  }
  /**
   * @returns a promise that resolves with the the final assistant ChatCompletionMessage response,
   * or rejects if an error occurred or the stream ended prematurely without producing a ChatCompletionMessage.
   */
  async finalMessage() {
    return await this.done(), T(this, wt, "m", qi).call(this);
  }
  /**
   * @returns a promise that resolves with the content of the final FunctionCall, or rejects
   * if an error occurred or the stream ended prematurely without producing a ChatCompletionMessage.
   */
  async finalFunctionToolCall() {
    return await this.done(), T(this, wt, "m", Nu).call(this);
  }
  async finalFunctionToolCallResult() {
    return await this.done(), T(this, wt, "m", Cu).call(this);
  }
  async totalUsage() {
    return await this.done(), T(this, wt, "m", ju).call(this);
  }
  allChatCompletions() {
    return [...this._chatCompletions];
  }
  _emitFinal() {
    const e = this._chatCompletions[this._chatCompletions.length - 1];
    e && this._emit("finalChatCompletion", e);
    const r = T(this, wt, "m", qi).call(this);
    r && this._emit("finalMessage", r);
    const n = T(this, wt, "m", Tu).call(this);
    n && this._emit("finalContent", n);
    const s = T(this, wt, "m", Nu).call(this);
    s && this._emit("finalFunctionToolCall", s);
    const a = T(this, wt, "m", Cu).call(this);
    a != null && this._emit("finalFunctionToolCallResult", a), this._chatCompletions.some((o) => o.usage) && this._emit("totalUsage", T(this, wt, "m", ju).call(this));
  }
  async _createChatCompletion(e, r, n) {
    const s = n == null ? void 0 : n.signal;
    s && (s.aborted && this.controller.abort(), s.addEventListener("abort", () => this.controller.abort())), T(this, wt, "m", Lw).call(this, r);
    const a = await e.chat.completions.create({ ...r, stream: !1 }, { ...n, signal: this.controller.signal });
    return this._connected(), this._addChatCompletion(oh(a, r));
  }
  async _runChatCompletion(e, r, n) {
    for (const s of r.messages)
      this._addMessage(s, !1);
    return await this._createChatCompletion(e, r, n);
  }
  async _runTools(e, r, n) {
    var h, _, y;
    const s = "tool", { tool_choice: a = "auto", stream: o, ...i } = r, c = typeof a != "string" && a.type === "function" && ((h = a == null ? void 0 : a.function) == null ? void 0 : h.name), { maxChatCompletions: l = NF } = n || {}, u = r.tools.map(($) => {
      if (Za($)) {
        if (!$.$callback)
          throw new ie("Tool given to `.runTools()` that does not have an associated function");
        return {
          type: "function",
          function: {
            function: $.$callback,
            name: $.function.name,
            description: $.function.description || "",
            parameters: $.function.parameters,
            parse: $.$parseRaw,
            strict: !0
          }
        };
      }
      return $;
    }), d = {};
    for (const $ of u)
      $.type === "function" && (d[$.function.name || $.function.function.name] = $.function);
    const p = "tools" in r ? u.map(($) => $.type === "function" ? {
      type: "function",
      function: {
        name: $.function.name || $.function.function.name,
        parameters: $.function.parameters,
        description: $.function.description,
        strict: $.function.strict
      }
    } : $) : void 0;
    for (const $ of r.messages)
      this._addMessage($, !1);
    for (let $ = 0; $ < l; ++$) {
      const w = (_ = (await this._createChatCompletion(e, {
        ...i,
        tool_choice: a,
        tools: p,
        messages: [...this.messages]
      }, n)).choices[0]) == null ? void 0 : _.message;
      if (!w)
        throw new ie("missing message in ChatCompletion response");
      if (!((y = w.tool_calls) != null && y.length))
        return;
      for (const E of w.tool_calls) {
        if (E.type !== "function")
          continue;
        const P = E.id, { name: I, arguments: D } = E.function, z = d[I];
        if (z) {
          if (c && c !== I) {
            const V = `Invalid tool_call: ${JSON.stringify(I)}. ${JSON.stringify(c)} requested. Please try again`;
            this._addMessage({ role: s, tool_call_id: P, content: V });
            continue;
          }
        } else {
          const V = `Invalid tool_call: ${JSON.stringify(I)}. Available options are: ${Object.keys(d).map((Q) => JSON.stringify(Q)).join(", ")}. Please try again`;
          this._addMessage({ role: s, tool_call_id: P, content: V });
          continue;
        }
        let ue;
        try {
          ue = TF(z) ? await z.parse(D) : D;
        } catch (V) {
          const Q = V instanceof Error ? V.message : String(V);
          this._addMessage({ role: s, tool_call_id: P, content: Q });
          continue;
        }
        const ne = await z.function(ue, this), fe = T(this, wt, "m", Fw).call(this, ne);
        if (this._addMessage({ role: s, tool_call_id: P, content: fe }), c)
          return;
      }
    }
  }
}
wt = /* @__PURE__ */ new WeakSet(), Tu = function() {
  return T(this, wt, "m", qi).call(this).content ?? null;
}, qi = function() {
  let e = this.messages.length;
  for (; e-- > 0; ) {
    const r = this.messages[e];
    if (zi(r))
      return {
        ...r,
        content: r.content ?? null,
        refusal: r.refusal ?? null
      };
  }
  throw new ie("stream ended without producing a ChatCompletionMessage with role=assistant");
}, Nu = function() {
  var e, r;
  for (let n = this.messages.length - 1; n >= 0; n--) {
    const s = this.messages[n];
    if (zi(s) && ((e = s == null ? void 0 : s.tool_calls) != null && e.length))
      return (r = s.tool_calls.filter((a) => a.type === "function").at(-1)) == null ? void 0 : r.function;
  }
}, Cu = function() {
  for (let e = this.messages.length - 1; e >= 0; e--) {
    const r = this.messages[e];
    if (Dw(r) && r.content != null && typeof r.content == "string" && this.messages.some((n) => {
      var s;
      return n.role === "assistant" && ((s = n.tool_calls) == null ? void 0 : s.some((a) => a.type === "function" && a.id === r.tool_call_id));
    }))
      return r.content;
  }
}, ju = function() {
  const e = {
    completion_tokens: 0,
    prompt_tokens: 0,
    total_tokens: 0
  };
  for (const { usage: r } of this._chatCompletions)
    r && (e.completion_tokens += r.completion_tokens, e.prompt_tokens += r.prompt_tokens, e.total_tokens += r.total_tokens);
  return e;
}, Lw = function(e) {
  if (e.n != null && e.n > 1)
    throw new ie("ChatCompletion convenience helpers only support n=1 at this time. To use n>1, please use chat.completions.create() directly.");
}, Fw = function(e) {
  return typeof e == "string" ? e : e === void 0 ? "undefined" : JSON.stringify(e);
};
class ch extends zw {
  static runTools(e, r, n) {
    const s = new ch(), a = {
      ...n,
      headers: { ...n == null ? void 0 : n.headers, "X-Stainless-Helper-Method": "runTools" }
    };
    return s._run(() => s._runTools(e, r, a)), s;
  }
  _addMessage(e, r = !0) {
    super._addMessage(e, r), zi(e) && e.content && this._emit("content", e.content);
  }
}
const Uw = 1, Vw = 2, qw = 4, Bw = 8, Kw = 16, Gw = 32, Ww = 64, Hw = 128, Zw = 256, Jw = Hw | Zw, Xw = Kw | Gw | Jw | Ww, Yw = Uw | Vw | Xw, Qw = qw | Bw, CF = Yw | Qw, et = {
  STR: Uw,
  NUM: Vw,
  ARR: qw,
  OBJ: Bw,
  NULL: Kw,
  BOOL: Gw,
  NAN: Ww,
  INFINITY: Hw,
  MINUS_INFINITY: Zw,
  INF: Jw,
  SPECIAL: Xw,
  ATOM: Yw,
  COLLECTION: Qw,
  ALL: CF
};
class jF extends Error {
}
class MF extends Error {
}
function DF(t, e = et.ALL) {
  if (typeof t != "string")
    throw new TypeError(`expecting str, got ${typeof t}`);
  if (!t.trim())
    throw new Error(`${t} is empty`);
  return xF(t.trim(), e);
}
const xF = (t, e) => {
  const r = t.length;
  let n = 0;
  const s = (p) => {
    throw new jF(`${p} at position ${n}`);
  }, a = (p) => {
    throw new MF(`${p} at position ${n}`);
  }, o = () => (d(), n >= r && s("Unexpected end of input"), t[n] === '"' ? i() : t[n] === "{" ? c() : t[n] === "[" ? l() : t.substring(n, n + 4) === "null" || et.NULL & e && r - n < 4 && "null".startsWith(t.substring(n)) ? (n += 4, null) : t.substring(n, n + 4) === "true" || et.BOOL & e && r - n < 4 && "true".startsWith(t.substring(n)) ? (n += 4, !0) : t.substring(n, n + 5) === "false" || et.BOOL & e && r - n < 5 && "false".startsWith(t.substring(n)) ? (n += 5, !1) : t.substring(n, n + 8) === "Infinity" || et.INFINITY & e && r - n < 8 && "Infinity".startsWith(t.substring(n)) ? (n += 8, 1 / 0) : t.substring(n, n + 9) === "-Infinity" || et.MINUS_INFINITY & e && 1 < r - n && r - n < 9 && "-Infinity".startsWith(t.substring(n)) ? (n += 9, -1 / 0) : t.substring(n, n + 3) === "NaN" || et.NAN & e && r - n < 3 && "NaN".startsWith(t.substring(n)) ? (n += 3, NaN) : u()), i = () => {
    const p = n;
    let h = !1;
    for (n++; n < r && (t[n] !== '"' || h && t[n - 1] === "\\"); )
      h = t[n] === "\\" ? !h : !1, n++;
    if (t.charAt(n) == '"')
      try {
        return JSON.parse(t.substring(p, ++n - Number(h)));
      } catch (_) {
        a(String(_));
      }
    else if (et.STR & e)
      try {
        return JSON.parse(t.substring(p, n - Number(h)) + '"');
      } catch {
        return JSON.parse(t.substring(p, t.lastIndexOf("\\")) + '"');
      }
    s("Unterminated string literal");
  }, c = () => {
    n++, d();
    const p = {};
    try {
      for (; t[n] !== "}"; ) {
        if (d(), n >= r && et.OBJ & e)
          return p;
        const h = i();
        d(), n++;
        try {
          const _ = o();
          Object.defineProperty(p, h, { value: _, writable: !0, enumerable: !0, configurable: !0 });
        } catch (_) {
          if (et.OBJ & e)
            return p;
          throw _;
        }
        d(), t[n] === "," && n++;
      }
    } catch {
      if (et.OBJ & e)
        return p;
      s("Expected '}' at end of object");
    }
    return n++, p;
  }, l = () => {
    n++;
    const p = [];
    try {
      for (; t[n] !== "]"; )
        p.push(o()), d(), t[n] === "," && n++;
    } catch {
      if (et.ARR & e)
        return p;
      s("Expected ']' at end of array");
    }
    return n++, p;
  }, u = () => {
    if (n === 0) {
      t === "-" && et.NUM & e && s("Not sure what '-' is");
      try {
        return JSON.parse(t);
      } catch (h) {
        if (et.NUM & e)
          try {
            return t[t.length - 1] === "." ? JSON.parse(t.substring(0, t.lastIndexOf("."))) : JSON.parse(t.substring(0, t.lastIndexOf("e")));
          } catch {
          }
        a(String(h));
      }
    }
    const p = n;
    for (t[n] === "-" && n++; t[n] && !",]}".includes(t[n]); )
      n++;
    n == r && !(et.NUM & e) && s("Unterminated number literal");
    try {
      return JSON.parse(t.substring(p, n));
    } catch {
      t.substring(p, n) === "-" && et.NUM & e && s("Not sure what '-' is");
      try {
        return JSON.parse(t.substring(p, t.lastIndexOf("e")));
      } catch (_) {
        a(String(_));
      }
    }
  }, d = () => {
    for (; n < r && ` 
\r	`.includes(t[n]); )
      n++;
  };
  return o();
}, _g = (t) => DF(t, et.ALL ^ et.NUM);
var Ge, Pr, Bn, Br, Fl, To, zl, Ul, Vl, No, ql, $g;
class Ma extends zw {
  constructor(e) {
    super(), Ge.add(this), Pr.set(this, void 0), Bn.set(this, void 0), Br.set(this, void 0), de(this, Pr, e), de(this, Bn, []);
  }
  get currentChatCompletionSnapshot() {
    return T(this, Br, "f");
  }
  /**
   * Intended for use on the frontend, consuming a stream produced with
   * `.toReadableStream()` on the backend.
   *
   * Note that messages sent to the model do not appear in `.on('message')`
   * in this context.
   */
  static fromReadableStream(e) {
    const r = new Ma(null);
    return r._run(() => r._fromReadableStream(e)), r;
  }
  static createChatCompletion(e, r, n) {
    const s = new Ma(r);
    return s._run(() => s._runChatCompletion(e, { ...r, stream: !0 }, { ...n, headers: { ...n == null ? void 0 : n.headers, "X-Stainless-Helper-Method": "stream" } })), s;
  }
  async _createChatCompletion(e, r, n) {
    var o;
    super._createChatCompletion;
    const s = n == null ? void 0 : n.signal;
    s && (s.aborted && this.controller.abort(), s.addEventListener("abort", () => this.controller.abort())), T(this, Ge, "m", Fl).call(this);
    const a = await e.chat.completions.create({ ...r, stream: !0 }, { ...n, signal: this.controller.signal });
    this._connected();
    for await (const i of a)
      T(this, Ge, "m", zl).call(this, i);
    if ((o = a.controller.signal) != null && o.aborted)
      throw new Wt();
    return this._addChatCompletion(T(this, Ge, "m", No).call(this));
  }
  async _fromReadableStream(e, r) {
    var o;
    const n = r == null ? void 0 : r.signal;
    n && (n.aborted && this.controller.abort(), n.addEventListener("abort", () => this.controller.abort())), T(this, Ge, "m", Fl).call(this), this._connected();
    const s = ja.fromReadableStream(e, this.controller);
    let a;
    for await (const i of s)
      a && a !== i.id && this._addChatCompletion(T(this, Ge, "m", No).call(this)), T(this, Ge, "m", zl).call(this, i), a = i.id;
    if ((o = s.controller.signal) != null && o.aborted)
      throw new Wt();
    return this._addChatCompletion(T(this, Ge, "m", No).call(this));
  }
  [(Pr = /* @__PURE__ */ new WeakMap(), Bn = /* @__PURE__ */ new WeakMap(), Br = /* @__PURE__ */ new WeakMap(), Ge = /* @__PURE__ */ new WeakSet(), Fl = function() {
    this.ended || de(this, Br, void 0);
  }, To = function(r) {
    let n = T(this, Bn, "f")[r.index];
    return n || (n = {
      content_done: !1,
      refusal_done: !1,
      logprobs_content_done: !1,
      logprobs_refusal_done: !1,
      done_tool_calls: /* @__PURE__ */ new Set(),
      current_tool_call_index: null
    }, T(this, Bn, "f")[r.index] = n, n);
  }, zl = function(r) {
    var s, a, o, i, c, l, u, d, p, h, _, y, $, g, w;
    if (this.ended)
      return;
    const n = T(this, Ge, "m", $g).call(this, r);
    this._emit("chunk", r, n);
    for (const E of r.choices) {
      const P = n.choices[E.index];
      E.delta.content != null && ((s = P.message) == null ? void 0 : s.role) === "assistant" && ((a = P.message) != null && a.content) && (this._emit("content", E.delta.content, P.message.content), this._emit("content.delta", {
        delta: E.delta.content,
        snapshot: P.message.content,
        parsed: P.message.parsed
      })), E.delta.refusal != null && ((o = P.message) == null ? void 0 : o.role) === "assistant" && ((i = P.message) != null && i.refusal) && this._emit("refusal.delta", {
        delta: E.delta.refusal,
        snapshot: P.message.refusal
      }), ((c = E.logprobs) == null ? void 0 : c.content) != null && ((l = P.message) == null ? void 0 : l.role) === "assistant" && this._emit("logprobs.content.delta", {
        content: (u = E.logprobs) == null ? void 0 : u.content,
        snapshot: ((d = P.logprobs) == null ? void 0 : d.content) ?? []
      }), ((p = E.logprobs) == null ? void 0 : p.refusal) != null && ((h = P.message) == null ? void 0 : h.role) === "assistant" && this._emit("logprobs.refusal.delta", {
        refusal: (_ = E.logprobs) == null ? void 0 : _.refusal,
        snapshot: ((y = P.logprobs) == null ? void 0 : y.refusal) ?? []
      });
      const I = T(this, Ge, "m", To).call(this, P);
      P.finish_reason && (T(this, Ge, "m", Vl).call(this, P), I.current_tool_call_index != null && T(this, Ge, "m", Ul).call(this, P, I.current_tool_call_index));
      for (const D of E.delta.tool_calls ?? [])
        I.current_tool_call_index !== D.index && (T(this, Ge, "m", Vl).call(this, P), I.current_tool_call_index != null && T(this, Ge, "m", Ul).call(this, P, I.current_tool_call_index)), I.current_tool_call_index = D.index;
      for (const D of E.delta.tool_calls ?? []) {
        const z = ($ = P.message.tool_calls) == null ? void 0 : $[D.index];
        z != null && z.type && ((z == null ? void 0 : z.type) === "function" ? this._emit("tool_calls.function.arguments.delta", {
          name: (g = z.function) == null ? void 0 : g.name,
          index: D.index,
          arguments: z.function.arguments,
          parsed_arguments: z.function.parsed_arguments,
          arguments_delta: ((w = D.function) == null ? void 0 : w.arguments) ?? ""
        }) : (z == null || z.type, void 0));
      }
    }
  }, Ul = function(r, n) {
    var o, i, c;
    if (T(this, Ge, "m", To).call(this, r).done_tool_calls.has(n))
      return;
    const a = (o = r.message.tool_calls) == null ? void 0 : o[n];
    if (!a)
      throw new Error("no tool call snapshot");
    if (!a.type)
      throw new Error("tool call snapshot missing `type`");
    if (a.type === "function") {
      const l = (c = (i = T(this, Pr, "f")) == null ? void 0 : i.tools) == null ? void 0 : c.find((u) => Fi(u) && u.function.name === a.function.name);
      this._emit("tool_calls.function.arguments.done", {
        name: a.function.name,
        index: n,
        arguments: a.function.arguments,
        parsed_arguments: Za(l) ? l.$parseRaw(a.function.arguments) : l != null && l.function.strict ? JSON.parse(a.function.arguments) : null
      });
    } else
      a.type;
  }, Vl = function(r) {
    var s, a;
    const n = T(this, Ge, "m", To).call(this, r);
    if (r.message.content && !n.content_done) {
      n.content_done = !0;
      const o = T(this, Ge, "m", ql).call(this);
      this._emit("content.done", {
        content: r.message.content,
        parsed: o ? o.$parseRaw(r.message.content) : null
      });
    }
    r.message.refusal && !n.refusal_done && (n.refusal_done = !0, this._emit("refusal.done", { refusal: r.message.refusal })), (s = r.logprobs) != null && s.content && !n.logprobs_content_done && (n.logprobs_content_done = !0, this._emit("logprobs.content.done", { content: r.logprobs.content })), (a = r.logprobs) != null && a.refusal && !n.logprobs_refusal_done && (n.logprobs_refusal_done = !0, this._emit("logprobs.refusal.done", { refusal: r.logprobs.refusal }));
  }, No = function() {
    if (this.ended)
      throw new ie("stream has ended, this shouldn't happen");
    const r = T(this, Br, "f");
    if (!r)
      throw new ie("request ended without sending any chunks");
    return de(this, Br, void 0), de(this, Bn, []), LF(r, T(this, Pr, "f"));
  }, ql = function() {
    var n;
    const r = (n = T(this, Pr, "f")) == null ? void 0 : n.response_format;
    return ah(r) ? r : null;
  }, $g = function(r) {
    var n, s, a, o;
    let i = T(this, Br, "f");
    const { choices: c, ...l } = r;
    i ? Object.assign(i, l) : i = de(this, Br, {
      ...l,
      choices: []
    });
    for (const { delta: u, finish_reason: d, index: p, logprobs: h = null, ..._ } of r.choices) {
      let y = i.choices[p];
      if (y || (y = i.choices[p] = { finish_reason: d, index: p, message: {}, logprobs: h, ..._ }), h)
        if (!y.logprobs)
          y.logprobs = Object.assign({}, h);
        else {
          const { content: D, refusal: z, ...ue } = h;
          Object.assign(y.logprobs, ue), D && ((n = y.logprobs).content ?? (n.content = []), y.logprobs.content.push(...D)), z && ((s = y.logprobs).refusal ?? (s.refusal = []), y.logprobs.refusal.push(...z));
        }
      if (d && (y.finish_reason = d, T(this, Pr, "f") && jw(T(this, Pr, "f")))) {
        if (d === "length")
          throw new hw();
        if (d === "content_filter")
          throw new pw();
      }
      if (Object.assign(y, _), !u)
        continue;
      const { content: $, refusal: g, function_call: w, role: E, tool_calls: P, ...I } = u;
      if (Object.assign(y.message, I), g && (y.message.refusal = (y.message.refusal || "") + g), E && (y.message.role = E), w && (y.message.function_call ? (w.name && (y.message.function_call.name = w.name), w.arguments && ((a = y.message.function_call).arguments ?? (a.arguments = ""), y.message.function_call.arguments += w.arguments)) : y.message.function_call = w), $ && (y.message.content = (y.message.content || "") + $, !y.message.refusal && T(this, Ge, "m", ql).call(this) && (y.message.parsed = _g(y.message.content))), P) {
        y.message.tool_calls || (y.message.tool_calls = []);
        for (const { index: D, id: z, type: ue, function: ne, ...fe } of P) {
          const V = (o = y.message.tool_calls)[D] ?? (o[D] = {});
          Object.assign(V, fe), z && (V.id = z), ue && (V.type = ue), ne && (V.function ?? (V.function = { name: ne.name ?? "", arguments: "" })), ne != null && ne.name && (V.function.name = ne.name), ne != null && ne.arguments && (V.function.arguments += ne.arguments, IF(T(this, Pr, "f"), V) && (V.function.parsed_arguments = _g(V.function.arguments)));
        }
      }
    }
    return i;
  }, Symbol.asyncIterator)]() {
    const e = [], r = [];
    let n = !1;
    return this.on("chunk", (s) => {
      const a = r.shift();
      a ? a.resolve(s) : e.push(s);
    }), this.on("end", () => {
      n = !0;
      for (const s of r)
        s.resolve(void 0);
      r.length = 0;
    }), this.on("abort", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), this.on("error", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), {
      next: async () => e.length ? { value: e.shift(), done: !1 } : n ? { value: void 0, done: !0 } : new Promise((a, o) => r.push({ resolve: a, reject: o })).then((a) => a ? { value: a, done: !1 } : { value: void 0, done: !0 }),
      return: async () => (this.abort(), { value: void 0, done: !0 })
    };
  }
  toReadableStream() {
    return new ja(this[Symbol.asyncIterator].bind(this), this.controller).toReadableStream();
  }
}
function LF(t, e) {
  const { id: r, choices: n, created: s, model: a, system_fingerprint: o, ...i } = t, c = {
    ...i,
    id: r,
    choices: n.map(({ message: l, finish_reason: u, index: d, logprobs: p, ...h }) => {
      if (!u)
        throw new ie(`missing finish_reason for choice ${d}`);
      const { content: _ = null, function_call: y, tool_calls: $, ...g } = l, w = l.role;
      if (!w)
        throw new ie(`missing role for choice ${d}`);
      if (y) {
        const { arguments: E, name: P } = y;
        if (E == null)
          throw new ie(`missing function_call.arguments for choice ${d}`);
        if (!P)
          throw new ie(`missing function_call.name for choice ${d}`);
        return {
          ...h,
          message: {
            content: _,
            function_call: { arguments: E, name: P },
            role: w,
            refusal: l.refusal ?? null
          },
          finish_reason: u,
          index: d,
          logprobs: p
        };
      }
      return $ ? {
        ...h,
        index: d,
        finish_reason: u,
        logprobs: p,
        message: {
          ...g,
          role: w,
          content: _,
          refusal: l.refusal ?? null,
          tool_calls: $.map((E, P) => {
            const { function: I, type: D, id: z, ...ue } = E, { arguments: ne, name: fe, ...V } = I || {};
            if (z == null)
              throw new ie(`missing choices[${d}].tool_calls[${P}].id
${Co(t)}`);
            if (D == null)
              throw new ie(`missing choices[${d}].tool_calls[${P}].type
${Co(t)}`);
            if (fe == null)
              throw new ie(`missing choices[${d}].tool_calls[${P}].function.name
${Co(t)}`);
            if (ne == null)
              throw new ie(`missing choices[${d}].tool_calls[${P}].function.arguments
${Co(t)}`);
            return { ...ue, id: z, type: D, function: { ...V, name: fe, arguments: ne } };
          })
        }
      } : {
        ...h,
        message: { ...g, content: _, role: w, refusal: l.refusal ?? null },
        finish_reason: u,
        index: d,
        logprobs: p
      };
    }),
    created: s,
    model: a,
    object: "chat.completion",
    ...o ? { system_fingerprint: o } : {}
  };
  return PF(c, e);
}
function Co(t) {
  return JSON.stringify(t);
}
class Bi extends Ma {
  static fromReadableStream(e) {
    const r = new Bi(null);
    return r._run(() => r._fromReadableStream(e)), r;
  }
  static runTools(e, r, n) {
    const s = new Bi(
      // @ts-expect-error TODO these types are incompatible
      r
    ), a = {
      ...n,
      headers: { ...n == null ? void 0 : n.headers, "X-Stainless-Helper-Method": "runTools" }
    };
    return s._run(() => s._runTools(e, r, a)), s;
  }
}
let lh = class extends ae {
  constructor() {
    super(...arguments), this.messages = new Cw(this._client);
  }
  create(e, r) {
    return this._client.post("/chat/completions", { body: e, ...r, stream: e.stream ?? !1 });
  }
  /**
   * Get a stored chat completion. Only Chat Completions that have been created with
   * the `store` parameter set to `true` will be returned.
   *
   * @example
   * ```ts
   * const chatCompletion =
   *   await client.chat.completions.retrieve('completion_id');
   * ```
   */
  retrieve(e, r) {
    return this._client.get(U`/chat/completions/${e}`, r);
  }
  /**
   * Modify a stored chat completion. Only Chat Completions that have been created
   * with the `store` parameter set to `true` can be modified. Currently, the only
   * supported modification is to update the `metadata` field.
   *
   * @example
   * ```ts
   * const chatCompletion = await client.chat.completions.update(
   *   'completion_id',
   *   { metadata: { foo: 'string' } },
   * );
   * ```
   */
  update(e, r, n) {
    return this._client.post(U`/chat/completions/${e}`, { body: r, ...n });
  }
  /**
   * List stored Chat Completions. Only Chat Completions that have been stored with
   * the `store` parameter set to `true` will be returned.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const chatCompletion of client.chat.completions.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    return this._client.getAPIList("/chat/completions", Be, { query: e, ...r });
  }
  /**
   * Delete a stored chat completion. Only Chat Completions that have been created
   * with the `store` parameter set to `true` can be deleted.
   *
   * @example
   * ```ts
   * const chatCompletionDeleted =
   *   await client.chat.completions.delete('completion_id');
   * ```
   */
  delete(e, r) {
    return this._client.delete(U`/chat/completions/${e}`, r);
  }
  parse(e, r) {
    return AF(e.tools), this._client.chat.completions.create(e, {
      ...r,
      headers: {
        ...r == null ? void 0 : r.headers,
        "X-Stainless-Helper-Method": "chat.completions.parse"
      }
    })._thenUnwrap((n) => oh(n, e));
  }
  runTools(e, r) {
    return e.stream ? Bi.runTools(this._client, e, r) : ch.runTools(this._client, e, r);
  }
  /**
   * Creates a chat completion stream
   */
  stream(e, r) {
    return Ma.createChatCompletion(this._client, e, r);
  }
};
lh.Messages = Cw;
class uh extends ae {
  constructor() {
    super(...arguments), this.completions = new lh(this._client);
  }
}
uh.Completions = lh;
const ev = /* @__PURE__ */ Symbol("brand.privateNullableHeaders");
function* FF(t) {
  if (!t)
    return;
  if (ev in t) {
    const { values: n, nulls: s } = t;
    yield* n.entries();
    for (const a of s)
      yield [a, null];
    return;
  }
  let e = !1, r;
  t instanceof Headers ? r = t.entries() : ng(t) ? r = t : (e = !0, r = Object.entries(t ?? {}));
  for (let n of r) {
    const s = n[0];
    if (typeof s != "string")
      throw new TypeError("expected header name to be a string");
    const a = ng(n[1]) ? n[1] : [n[1]];
    let o = !1;
    for (const i of a)
      i !== void 0 && (e && !o && (o = !0, yield [s, null]), yield [s, i]);
  }
}
const Y = (t) => {
  const e = new Headers(), r = /* @__PURE__ */ new Set();
  for (const n of t) {
    const s = /* @__PURE__ */ new Set();
    for (const [a, o] of FF(n)) {
      const i = a.toLowerCase();
      s.has(i) || (e.delete(a), s.add(i)), o === null ? (e.delete(a), r.add(i)) : (e.append(a, o), r.delete(i));
    }
  }
  return { [ev]: !0, values: e, nulls: r };
};
class tv extends ae {
  /**
   * Generates audio from the input text.
   *
   * @example
   * ```ts
   * const speech = await client.audio.speech.create({
   *   input: 'input',
   *   model: 'string',
   *   voice: 'ash',
   * });
   *
   * const content = await speech.blob();
   * console.log(content);
   * ```
   */
  create(e, r) {
    return this._client.post("/audio/speech", {
      body: e,
      ...r,
      headers: Y([{ Accept: "application/octet-stream" }, r == null ? void 0 : r.headers]),
      __binaryResponse: !0
    });
  }
}
class rv extends ae {
  create(e, r) {
    return this._client.post("/audio/transcriptions", Mn({
      body: e,
      ...r,
      stream: e.stream ?? !1,
      __metadata: { model: e.model }
    }, this._client));
  }
}
class nv extends ae {
  create(e, r) {
    return this._client.post("/audio/translations", Mn({ body: e, ...r, __metadata: { model: e.model } }, this._client));
  }
}
class Ja extends ae {
  constructor() {
    super(...arguments), this.transcriptions = new rv(this._client), this.translations = new nv(this._client), this.speech = new tv(this._client);
  }
}
Ja.Transcriptions = rv;
Ja.Translations = nv;
Ja.Speech = tv;
let sv = class extends ae {
  /**
   * Creates and executes a batch from an uploaded file of requests
   */
  create(e, r) {
    return this._client.post("/batches", { body: e, ...r });
  }
  /**
   * Retrieves a batch.
   */
  retrieve(e, r) {
    return this._client.get(U`/batches/${e}`, r);
  }
  /**
   * List your organization's batches.
   */
  list(e = {}, r) {
    return this._client.getAPIList("/batches", Be, { query: e, ...r });
  }
  /**
   * Cancels an in-progress batch. The batch will be in status `cancelling` for up to
   * 10 minutes, before changing to `cancelled`, where it will have partial results
   * (if any) available in the output file.
   */
  cancel(e, r) {
    return this._client.post(U`/batches/${e}/cancel`, r);
  }
};
class av extends ae {
  /**
   * Create an assistant with a model and instructions.
   *
   * @example
   * ```ts
   * const assistant = await client.beta.assistants.create({
   *   model: 'gpt-4o',
   * });
   * ```
   */
  create(e, r) {
    return this._client.post("/assistants", {
      body: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Retrieves an assistant.
   *
   * @example
   * ```ts
   * const assistant = await client.beta.assistants.retrieve(
   *   'assistant_id',
   * );
   * ```
   */
  retrieve(e, r) {
    return this._client.get(U`/assistants/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Modifies an assistant.
   *
   * @example
   * ```ts
   * const assistant = await client.beta.assistants.update(
   *   'assistant_id',
   * );
   * ```
   */
  update(e, r, n) {
    return this._client.post(U`/assistants/${e}`, {
      body: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Returns a list of assistants.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const assistant of client.beta.assistants.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    return this._client.getAPIList("/assistants", Be, {
      query: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Delete an assistant.
   *
   * @example
   * ```ts
   * const assistantDeleted =
   *   await client.beta.assistants.delete('assistant_id');
   * ```
   */
  delete(e, r) {
    return this._client.delete(U`/assistants/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
}
let ov = class extends ae {
  /**
   * Create an ephemeral API token for use in client-side applications with the
   * Realtime API. Can be configured with the same session parameters as the
   * `session.update` client event.
   *
   * It responds with a session object, plus a `client_secret` key which contains a
   * usable ephemeral API token that can be used to authenticate browser clients for
   * the Realtime API.
   *
   * @example
   * ```ts
   * const session =
   *   await client.beta.realtime.sessions.create();
   * ```
   */
  create(e, r) {
    return this._client.post("/realtime/sessions", {
      body: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
};
class iv extends ae {
  /**
   * Create an ephemeral API token for use in client-side applications with the
   * Realtime API specifically for realtime transcriptions. Can be configured with
   * the same session parameters as the `transcription_session.update` client event.
   *
   * It responds with a session object, plus a `client_secret` key which contains a
   * usable ephemeral API token that can be used to authenticate browser clients for
   * the Realtime API.
   *
   * @example
   * ```ts
   * const transcriptionSession =
   *   await client.beta.realtime.transcriptionSessions.create();
   * ```
   */
  create(e, r) {
    return this._client.post("/realtime/transcription_sessions", {
      body: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
}
let Rc = class extends ae {
  constructor() {
    super(...arguments), this.sessions = new ov(this._client), this.transcriptionSessions = new iv(this._client);
  }
};
Rc.Sessions = ov;
Rc.TranscriptionSessions = iv;
class cv extends ae {
  /**
   * Create a ChatKit session
   *
   * @example
   * ```ts
   * const chatSession =
   *   await client.beta.chatkit.sessions.create({
   *     user: 'x',
   *     workflow: { id: 'id' },
   *   });
   * ```
   */
  create(e, r) {
    return this._client.post("/chatkit/sessions", {
      body: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "chatkit_beta=v1" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Cancel a ChatKit session
   *
   * @example
   * ```ts
   * const chatSession =
   *   await client.beta.chatkit.sessions.cancel('cksess_123');
   * ```
   */
  cancel(e, r) {
    return this._client.post(U`/chatkit/sessions/${e}/cancel`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "chatkit_beta=v1" }, r == null ? void 0 : r.headers])
    });
  }
}
let lv = class extends ae {
  /**
   * Retrieve a ChatKit thread
   *
   * @example
   * ```ts
   * const chatkitThread =
   *   await client.beta.chatkit.threads.retrieve('cthr_123');
   * ```
   */
  retrieve(e, r) {
    return this._client.get(U`/chatkit/threads/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "chatkit_beta=v1" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * List ChatKit threads
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const chatkitThread of client.beta.chatkit.threads.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    return this._client.getAPIList("/chatkit/threads", Li, {
      query: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "chatkit_beta=v1" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Delete a ChatKit thread
   *
   * @example
   * ```ts
   * const thread = await client.beta.chatkit.threads.delete(
   *   'cthr_123',
   * );
   * ```
   */
  delete(e, r) {
    return this._client.delete(U`/chatkit/threads/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "chatkit_beta=v1" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * List ChatKit thread items
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const thread of client.beta.chatkit.threads.listItems(
   *   'cthr_123',
   * )) {
   *   // ...
   * }
   * ```
   */
  listItems(e, r = {}, n) {
    return this._client.getAPIList(U`/chatkit/threads/${e}/items`, Li, { query: r, ...n, headers: Y([{ "OpenAI-Beta": "chatkit_beta=v1" }, n == null ? void 0 : n.headers]) });
  }
};
class Pc extends ae {
  constructor() {
    super(...arguments), this.sessions = new cv(this._client), this.threads = new lv(this._client);
  }
}
Pc.Sessions = cv;
Pc.Threads = lv;
let uv = class extends ae {
  /**
   * Create a message.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  create(e, r, n) {
    return this._client.post(U`/threads/${e}/messages`, {
      body: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Retrieve a message.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  retrieve(e, r, n) {
    const { thread_id: s } = r;
    return this._client.get(U`/threads/${s}/messages/${e}`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Modifies a message.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  update(e, r, n) {
    const { thread_id: s, ...a } = r;
    return this._client.post(U`/threads/${s}/messages/${e}`, {
      body: a,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Returns a list of messages for a given thread.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/threads/${e}/messages`, Be, {
      query: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Deletes a message.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  delete(e, r, n) {
    const { thread_id: s } = r;
    return this._client.delete(U`/threads/${s}/messages/${e}`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
};
class dv extends ae {
  /**
   * Retrieves a run step.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  retrieve(e, r, n) {
    const { thread_id: s, run_id: a, ...o } = r;
    return this._client.get(U`/threads/${s}/runs/${a}/steps/${e}`, {
      query: o,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Returns a list of run steps belonging to a run.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  list(e, r, n) {
    const { thread_id: s, ...a } = r;
    return this._client.getAPIList(U`/threads/${s}/runs/${e}/steps`, Be, {
      query: a,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
}
const zF = (t) => {
  if (typeof Buffer < "u") {
    const e = Buffer.from(t, "base64");
    return Array.from(new Float32Array(e.buffer, e.byteOffset, e.length / Float32Array.BYTES_PER_ELEMENT));
  } else {
    const e = atob(t), r = e.length, n = new Uint8Array(r);
    for (let s = 0; s < r; s++)
      n[s] = e.charCodeAt(s);
    return Array.from(new Float32Array(n.buffer));
  }
}, Kn = (t) => {
  var e, r, n, s, a;
  if (typeof globalThis.process < "u")
    return ((r = (e = globalThis.process.env) == null ? void 0 : e[t]) == null ? void 0 : r.trim()) ?? void 0;
  if (typeof globalThis.Deno < "u")
    return (a = (s = (n = globalThis.Deno.env) == null ? void 0 : n.get) == null ? void 0 : s.call(n, t)) == null ? void 0 : a.trim();
};
var at, On, Mu, pr, hi, tr, kn, is, Pn, Ki, Ft, pi, mi, Oa, ha, pa, wg, vg, bg, Eg, Sg, Rg, Pg;
class ka extends ih {
  constructor() {
    super(...arguments), at.add(this), Mu.set(this, []), pr.set(this, {}), hi.set(this, {}), tr.set(this, void 0), kn.set(this, void 0), is.set(this, void 0), Pn.set(this, void 0), Ki.set(this, void 0), Ft.set(this, void 0), pi.set(this, void 0), mi.set(this, void 0), Oa.set(this, void 0);
  }
  [(Mu = /* @__PURE__ */ new WeakMap(), pr = /* @__PURE__ */ new WeakMap(), hi = /* @__PURE__ */ new WeakMap(), tr = /* @__PURE__ */ new WeakMap(), kn = /* @__PURE__ */ new WeakMap(), is = /* @__PURE__ */ new WeakMap(), Pn = /* @__PURE__ */ new WeakMap(), Ki = /* @__PURE__ */ new WeakMap(), Ft = /* @__PURE__ */ new WeakMap(), pi = /* @__PURE__ */ new WeakMap(), mi = /* @__PURE__ */ new WeakMap(), Oa = /* @__PURE__ */ new WeakMap(), at = /* @__PURE__ */ new WeakSet(), Symbol.asyncIterator)]() {
    const e = [], r = [];
    let n = !1;
    return this.on("event", (s) => {
      const a = r.shift();
      a ? a.resolve(s) : e.push(s);
    }), this.on("end", () => {
      n = !0;
      for (const s of r)
        s.resolve(void 0);
      r.length = 0;
    }), this.on("abort", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), this.on("error", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), {
      next: async () => e.length ? { value: e.shift(), done: !1 } : n ? { value: void 0, done: !0 } : new Promise((a, o) => r.push({ resolve: a, reject: o })).then((a) => a ? { value: a, done: !1 } : { value: void 0, done: !0 }),
      return: async () => (this.abort(), { value: void 0, done: !0 })
    };
  }
  static fromReadableStream(e) {
    const r = new On();
    return r._run(() => r._fromReadableStream(e)), r;
  }
  async _fromReadableStream(e, r) {
    var a;
    const n = r == null ? void 0 : r.signal;
    n && (n.aborted && this.controller.abort(), n.addEventListener("abort", () => this.controller.abort())), this._connected();
    const s = ja.fromReadableStream(e, this.controller);
    for await (const o of s)
      T(this, at, "m", ha).call(this, o);
    if ((a = s.controller.signal) != null && a.aborted)
      throw new Wt();
    return this._addRun(T(this, at, "m", pa).call(this));
  }
  toReadableStream() {
    return new ja(this[Symbol.asyncIterator].bind(this), this.controller).toReadableStream();
  }
  static createToolAssistantStream(e, r, n, s) {
    const a = new On();
    return a._run(() => a._runToolAssistantStream(e, r, n, {
      ...s,
      headers: { ...s == null ? void 0 : s.headers, "X-Stainless-Helper-Method": "stream" }
    })), a;
  }
  async _createToolAssistantStream(e, r, n, s) {
    var c;
    const a = s == null ? void 0 : s.signal;
    a && (a.aborted && this.controller.abort(), a.addEventListener("abort", () => this.controller.abort()));
    const o = { ...n, stream: !0 }, i = await e.submitToolOutputs(r, o, {
      ...s,
      signal: this.controller.signal
    });
    this._connected();
    for await (const l of i)
      T(this, at, "m", ha).call(this, l);
    if ((c = i.controller.signal) != null && c.aborted)
      throw new Wt();
    return this._addRun(T(this, at, "m", pa).call(this));
  }
  static createThreadAssistantStream(e, r, n) {
    const s = new On();
    return s._run(() => s._threadAssistantStream(e, r, {
      ...n,
      headers: { ...n == null ? void 0 : n.headers, "X-Stainless-Helper-Method": "stream" }
    })), s;
  }
  static createAssistantStream(e, r, n, s) {
    const a = new On();
    return a._run(() => a._runAssistantStream(e, r, n, {
      ...s,
      headers: { ...s == null ? void 0 : s.headers, "X-Stainless-Helper-Method": "stream" }
    })), a;
  }
  currentEvent() {
    return T(this, pi, "f");
  }
  currentRun() {
    return T(this, mi, "f");
  }
  currentMessageSnapshot() {
    return T(this, tr, "f");
  }
  currentRunStepSnapshot() {
    return T(this, Oa, "f");
  }
  async finalRunSteps() {
    return await this.done(), Object.values(T(this, pr, "f"));
  }
  async finalMessages() {
    return await this.done(), Object.values(T(this, hi, "f"));
  }
  async finalRun() {
    if (await this.done(), !T(this, kn, "f"))
      throw Error("Final run was not received.");
    return T(this, kn, "f");
  }
  async _createThreadAssistantStream(e, r, n) {
    var i;
    const s = n == null ? void 0 : n.signal;
    s && (s.aborted && this.controller.abort(), s.addEventListener("abort", () => this.controller.abort()));
    const a = { ...r, stream: !0 }, o = await e.createAndRun(a, { ...n, signal: this.controller.signal });
    this._connected();
    for await (const c of o)
      T(this, at, "m", ha).call(this, c);
    if ((i = o.controller.signal) != null && i.aborted)
      throw new Wt();
    return this._addRun(T(this, at, "m", pa).call(this));
  }
  async _createAssistantStream(e, r, n, s) {
    var c;
    const a = s == null ? void 0 : s.signal;
    a && (a.aborted && this.controller.abort(), a.addEventListener("abort", () => this.controller.abort()));
    const o = { ...n, stream: !0 }, i = await e.create(r, o, { ...s, signal: this.controller.signal });
    this._connected();
    for await (const l of i)
      T(this, at, "m", ha).call(this, l);
    if ((c = i.controller.signal) != null && c.aborted)
      throw new Wt();
    return this._addRun(T(this, at, "m", pa).call(this));
  }
  static accumulateDelta(e, r) {
    for (const [n, s] of Object.entries(r)) {
      if (!e.hasOwnProperty(n)) {
        e[n] = s;
        continue;
      }
      let a = e[n];
      if (a == null) {
        e[n] = s;
        continue;
      }
      if (n === "index" || n === "type") {
        e[n] = s;
        continue;
      }
      if (typeof a == "string" && typeof s == "string")
        a += s;
      else if (typeof a == "number" && typeof s == "number")
        a += s;
      else if (Dl(a) && Dl(s))
        a = this.accumulateDelta(a, s);
      else if (Array.isArray(a) && Array.isArray(s)) {
        if (a.every((o) => typeof o == "string" || typeof o == "number")) {
          a.push(...s);
          continue;
        }
        for (const o of s) {
          if (!Dl(o))
            throw new Error(`Expected array delta entry to be an object but got: ${o}`);
          const i = o.index;
          if (i == null)
            throw console.error(o), new Error("Expected array delta entry to have an `index` property");
          if (typeof i != "number")
            throw new Error(`Expected array delta entry \`index\` property to be a number but got ${i}`);
          const c = a[i];
          c == null ? a.push(o) : a[i] = this.accumulateDelta(c, o);
        }
        continue;
      } else
        throw Error(`Unhandled record type: ${n}, deltaValue: ${s}, accValue: ${a}`);
      e[n] = a;
    }
    return e;
  }
  _addRun(e) {
    return e;
  }
  async _threadAssistantStream(e, r, n) {
    return await this._createThreadAssistantStream(r, e, n);
  }
  async _runAssistantStream(e, r, n, s) {
    return await this._createAssistantStream(r, e, n, s);
  }
  async _runToolAssistantStream(e, r, n, s) {
    return await this._createToolAssistantStream(r, e, n, s);
  }
}
On = ka, ha = function(e) {
  if (!this.ended)
    switch (de(this, pi, e), T(this, at, "m", bg).call(this, e), e.event) {
      case "thread.created":
        break;
      case "thread.run.created":
      case "thread.run.queued":
      case "thread.run.in_progress":
      case "thread.run.requires_action":
      case "thread.run.completed":
      case "thread.run.incomplete":
      case "thread.run.failed":
      case "thread.run.cancelling":
      case "thread.run.cancelled":
      case "thread.run.expired":
        T(this, at, "m", Pg).call(this, e);
        break;
      case "thread.run.step.created":
      case "thread.run.step.in_progress":
      case "thread.run.step.delta":
      case "thread.run.step.completed":
      case "thread.run.step.failed":
      case "thread.run.step.cancelled":
      case "thread.run.step.expired":
        T(this, at, "m", vg).call(this, e);
        break;
      case "thread.message.created":
      case "thread.message.in_progress":
      case "thread.message.delta":
      case "thread.message.completed":
      case "thread.message.incomplete":
        T(this, at, "m", wg).call(this, e);
        break;
      case "error":
        throw new Error("Encountered an error event in event processing - errors should be processed earlier");
    }
}, pa = function() {
  if (this.ended)
    throw new ie("stream has ended, this shouldn't happen");
  if (!T(this, kn, "f"))
    throw Error("Final run has not been received");
  return T(this, kn, "f");
}, wg = function(e) {
  const [r, n] = T(this, at, "m", Sg).call(this, e, T(this, tr, "f"));
  de(this, tr, r), T(this, hi, "f")[r.id] = r;
  for (const s of n) {
    const a = r.content[s.index];
    (a == null ? void 0 : a.type) == "text" && this._emit("textCreated", a.text);
  }
  switch (e.event) {
    case "thread.message.created":
      this._emit("messageCreated", e.data);
      break;
    case "thread.message.in_progress":
      break;
    case "thread.message.delta":
      if (this._emit("messageDelta", e.data.delta, r), e.data.delta.content)
        for (const s of e.data.delta.content) {
          if (s.type == "text" && s.text) {
            let a = s.text, o = r.content[s.index];
            if (o && o.type == "text")
              this._emit("textDelta", a, o.text);
            else
              throw Error("The snapshot associated with this text delta is not text or missing");
          }
          if (s.index != T(this, is, "f")) {
            if (T(this, Pn, "f"))
              switch (T(this, Pn, "f").type) {
                case "text":
                  this._emit("textDone", T(this, Pn, "f").text, T(this, tr, "f"));
                  break;
                case "image_file":
                  this._emit("imageFileDone", T(this, Pn, "f").image_file, T(this, tr, "f"));
                  break;
              }
            de(this, is, s.index);
          }
          de(this, Pn, r.content[s.index]);
        }
      break;
    case "thread.message.completed":
    case "thread.message.incomplete":
      if (T(this, is, "f") !== void 0) {
        const s = e.data.content[T(this, is, "f")];
        if (s)
          switch (s.type) {
            case "image_file":
              this._emit("imageFileDone", s.image_file, T(this, tr, "f"));
              break;
            case "text":
              this._emit("textDone", s.text, T(this, tr, "f"));
              break;
          }
      }
      T(this, tr, "f") && this._emit("messageDone", e.data), de(this, tr, void 0);
  }
}, vg = function(e) {
  const r = T(this, at, "m", Eg).call(this, e);
  switch (de(this, Oa, r), e.event) {
    case "thread.run.step.created":
      this._emit("runStepCreated", e.data);
      break;
    case "thread.run.step.delta":
      const n = e.data.delta;
      if (n.step_details && n.step_details.type == "tool_calls" && n.step_details.tool_calls && r.step_details.type == "tool_calls")
        for (const a of n.step_details.tool_calls)
          a.index == T(this, Ki, "f") ? this._emit("toolCallDelta", a, r.step_details.tool_calls[a.index]) : (T(this, Ft, "f") && this._emit("toolCallDone", T(this, Ft, "f")), de(this, Ki, a.index), de(this, Ft, r.step_details.tool_calls[a.index]), T(this, Ft, "f") && this._emit("toolCallCreated", T(this, Ft, "f")));
      this._emit("runStepDelta", e.data.delta, r);
      break;
    case "thread.run.step.completed":
    case "thread.run.step.failed":
    case "thread.run.step.cancelled":
    case "thread.run.step.expired":
      de(this, Oa, void 0), e.data.step_details.type == "tool_calls" && T(this, Ft, "f") && (this._emit("toolCallDone", T(this, Ft, "f")), de(this, Ft, void 0)), this._emit("runStepDone", e.data, r);
      break;
  }
}, bg = function(e) {
  T(this, Mu, "f").push(e), this._emit("event", e);
}, Eg = function(e) {
  switch (e.event) {
    case "thread.run.step.created":
      return T(this, pr, "f")[e.data.id] = e.data, e.data;
    case "thread.run.step.delta":
      let r = T(this, pr, "f")[e.data.id];
      if (!r)
        throw Error("Received a RunStepDelta before creation of a snapshot");
      let n = e.data;
      if (n.delta) {
        const s = On.accumulateDelta(r, n.delta);
        T(this, pr, "f")[e.data.id] = s;
      }
      return T(this, pr, "f")[e.data.id];
    case "thread.run.step.completed":
    case "thread.run.step.failed":
    case "thread.run.step.cancelled":
    case "thread.run.step.expired":
    case "thread.run.step.in_progress":
      T(this, pr, "f")[e.data.id] = e.data;
      break;
  }
  if (T(this, pr, "f")[e.data.id])
    return T(this, pr, "f")[e.data.id];
  throw new Error("No snapshot available");
}, Sg = function(e, r) {
  let n = [];
  switch (e.event) {
    case "thread.message.created":
      return [e.data, n];
    case "thread.message.delta":
      if (!r)
        throw Error("Received a delta with no existing snapshot (there should be one from message creation)");
      let s = e.data;
      if (s.delta.content)
        for (const a of s.delta.content)
          if (a.index in r.content) {
            let o = r.content[a.index];
            r.content[a.index] = T(this, at, "m", Rg).call(this, a, o);
          } else
            r.content[a.index] = a, n.push(a);
      return [r, n];
    case "thread.message.in_progress":
    case "thread.message.completed":
    case "thread.message.incomplete":
      if (r)
        return [r, n];
      throw Error("Received thread message event with no existing snapshot");
  }
  throw Error("Tried to accumulate a non-message event");
}, Rg = function(e, r) {
  return On.accumulateDelta(r, e);
}, Pg = function(e) {
  switch (de(this, mi, e.data), e.event) {
    case "thread.run.created":
      break;
    case "thread.run.queued":
      break;
    case "thread.run.in_progress":
      break;
    case "thread.run.requires_action":
    case "thread.run.cancelled":
    case "thread.run.failed":
    case "thread.run.completed":
    case "thread.run.expired":
    case "thread.run.incomplete":
      de(this, kn, e.data), T(this, Ft, "f") && (this._emit("toolCallDone", T(this, Ft, "f")), de(this, Ft, void 0));
      break;
  }
};
let dh = class extends ae {
  constructor() {
    super(...arguments), this.steps = new dv(this._client);
  }
  create(e, r, n) {
    const { include: s, ...a } = r;
    return this._client.post(U`/threads/${e}/runs`, {
      query: { include: s },
      body: a,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers]),
      stream: r.stream ?? !1
    });
  }
  /**
   * Retrieves a run.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  retrieve(e, r, n) {
    const { thread_id: s } = r;
    return this._client.get(U`/threads/${s}/runs/${e}`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Modifies a run.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  update(e, r, n) {
    const { thread_id: s, ...a } = r;
    return this._client.post(U`/threads/${s}/runs/${e}`, {
      body: a,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Returns a list of runs belonging to a thread.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/threads/${e}/runs`, Be, {
      query: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Cancels a run that is `in_progress`.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  cancel(e, r, n) {
    const { thread_id: s } = r;
    return this._client.post(U`/threads/${s}/runs/${e}/cancel`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * A helper to create a run an poll for a terminal state. More information on Run
   * lifecycles can be found here:
   * https://platform.openai.com/docs/assistants/how-it-works/runs-and-run-steps
   */
  async createAndPoll(e, r, n) {
    const s = await this.create(e, r, n);
    return await this.poll(s.id, { thread_id: e }, n);
  }
  /**
   * Create a Run stream
   *
   * @deprecated use `stream` instead
   */
  createAndStream(e, r, n) {
    return ka.createAssistantStream(e, this._client.beta.threads.runs, r, n);
  }
  /**
   * A helper to poll a run status until it reaches a terminal state. More
   * information on Run lifecycles can be found here:
   * https://platform.openai.com/docs/assistants/how-it-works/runs-and-run-steps
   */
  async poll(e, r, n) {
    var a;
    const s = Y([
      n == null ? void 0 : n.headers,
      {
        "X-Stainless-Poll-Helper": "true",
        "X-Stainless-Custom-Poll-Interval": ((a = n == null ? void 0 : n.pollIntervalMs) == null ? void 0 : a.toString()) ?? void 0
      }
    ]);
    for (; ; ) {
      const { data: o, response: i } = await this.retrieve(e, r, {
        ...n,
        headers: { ...n == null ? void 0 : n.headers, ...s }
      }).withResponse();
      switch (o.status) {
        case "queued":
        case "in_progress":
        case "cancelling":
          let c = 5e3;
          if (n != null && n.pollIntervalMs)
            c = n.pollIntervalMs;
          else {
            const l = i.headers.get("openai-poll-after-ms");
            if (l) {
              const u = parseInt(l);
              isNaN(u) || (c = u);
            }
          }
          await Ha(c);
          break;
        case "requires_action":
        case "incomplete":
        case "cancelled":
        case "completed":
        case "failed":
        case "expired":
          return o;
      }
    }
  }
  /**
   * Create a Run stream
   */
  stream(e, r, n) {
    return ka.createAssistantStream(e, this._client.beta.threads.runs, r, n);
  }
  submitToolOutputs(e, r, n) {
    const { thread_id: s, ...a } = r;
    return this._client.post(U`/threads/${s}/runs/${e}/submit_tool_outputs`, {
      body: a,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers]),
      stream: r.stream ?? !1
    });
  }
  /**
   * A helper to submit a tool output to a run and poll for a terminal run state.
   * More information on Run lifecycles can be found here:
   * https://platform.openai.com/docs/assistants/how-it-works/runs-and-run-steps
   */
  async submitToolOutputsAndPoll(e, r, n) {
    const s = await this.submitToolOutputs(e, r, n);
    return await this.poll(s.id, r, n);
  }
  /**
   * Submit the tool outputs from a previous run and stream the run to a terminal
   * state. More information on Run lifecycles can be found here:
   * https://platform.openai.com/docs/assistants/how-it-works/runs-and-run-steps
   */
  submitToolOutputsStream(e, r, n) {
    return ka.createToolAssistantStream(e, this._client.beta.threads.runs, r, n);
  }
};
dh.Steps = dv;
class Oc extends ae {
  constructor() {
    super(...arguments), this.runs = new dh(this._client), this.messages = new uv(this._client);
  }
  /**
   * Create a thread.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  create(e = {}, r) {
    return this._client.post("/threads", {
      body: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Retrieves a thread.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  retrieve(e, r) {
    return this._client.get(U`/threads/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Modifies a thread.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  update(e, r, n) {
    return this._client.post(U`/threads/${e}`, {
      body: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Delete a thread.
   *
   * @deprecated The Assistants API is deprecated in favor of the Responses API
   */
  delete(e, r) {
    return this._client.delete(U`/threads/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  createAndRun(e, r) {
    return this._client.post("/threads/runs", {
      body: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers]),
      stream: e.stream ?? !1
    });
  }
  /**
   * A helper to create a thread, start a run and then poll for a terminal state.
   * More information on Run lifecycles can be found here:
   * https://platform.openai.com/docs/assistants/how-it-works/runs-and-run-steps
   */
  async createAndRunPoll(e, r) {
    const n = await this.createAndRun(e, r);
    return await this.runs.poll(n.id, { thread_id: n.thread_id }, r);
  }
  /**
   * Create a thread and stream the run back
   */
  createAndRunStream(e, r) {
    return ka.createThreadAssistantStream(e, this._client.beta.threads, r);
  }
}
Oc.Runs = dh;
Oc.Messages = uv;
let As = class extends ae {
  constructor() {
    super(...arguments), this.realtime = new Rc(this._client), this.chatkit = new Pc(this._client), this.assistants = new av(this._client), this.threads = new Oc(this._client);
  }
};
As.Realtime = Rc;
As.ChatKit = Pc;
As.Assistants = av;
As.Threads = Oc;
let fv = class extends ae {
  create(e, r) {
    return this._client.post("/completions", { body: e, ...r, stream: e.stream ?? !1 });
  }
};
class hv extends ae {
  /**
   * Retrieve Container File Content
   */
  retrieve(e, r, n) {
    const { container_id: s } = r;
    return this._client.get(U`/containers/${s}/files/${e}/content`, {
      ...n,
      headers: Y([{ Accept: "application/binary" }, n == null ? void 0 : n.headers]),
      __binaryResponse: !0
    });
  }
}
let fh = class extends ae {
  constructor() {
    super(...arguments), this.content = new hv(this._client);
  }
  /**
   * Create a Container File
   *
   * You can send either a multipart/form-data request with the raw file content, or
   * a JSON request with a file ID.
   */
  create(e, r, n) {
    return this._client.post(U`/containers/${e}/files`, Mn({ body: r, ...n }, this._client));
  }
  /**
   * Retrieve Container File
   */
  retrieve(e, r, n) {
    const { container_id: s } = r;
    return this._client.get(U`/containers/${s}/files/${e}`, n);
  }
  /**
   * List Container files
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/containers/${e}/files`, Be, {
      query: r,
      ...n
    });
  }
  /**
   * Delete Container File
   */
  delete(e, r, n) {
    const { container_id: s } = r;
    return this._client.delete(U`/containers/${s}/files/${e}`, {
      ...n,
      headers: Y([{ Accept: "*/*" }, n == null ? void 0 : n.headers])
    });
  }
};
fh.Content = hv;
class hh extends ae {
  constructor() {
    super(...arguments), this.files = new fh(this._client);
  }
  /**
   * Create Container
   */
  create(e, r) {
    return this._client.post("/containers", { body: e, ...r });
  }
  /**
   * Retrieve Container
   */
  retrieve(e, r) {
    return this._client.get(U`/containers/${e}`, r);
  }
  /**
   * List Containers
   */
  list(e = {}, r) {
    return this._client.getAPIList("/containers", Be, { query: e, ...r });
  }
  /**
   * Delete Container
   */
  delete(e, r) {
    return this._client.delete(U`/containers/${e}`, {
      ...r,
      headers: Y([{ Accept: "*/*" }, r == null ? void 0 : r.headers])
    });
  }
}
hh.Files = fh;
class pv extends ae {
  /**
   * Create items in a conversation with the given ID.
   */
  create(e, r, n) {
    const { include: s, ...a } = r;
    return this._client.post(U`/conversations/${e}/items`, {
      query: { include: s },
      body: a,
      ...n
    });
  }
  /**
   * Get a single item from a conversation with the given IDs.
   */
  retrieve(e, r, n) {
    const { conversation_id: s, ...a } = r;
    return this._client.get(U`/conversations/${s}/items/${e}`, { query: a, ...n });
  }
  /**
   * List all items for a conversation with the given ID.
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/conversations/${e}/items`, Li, { query: r, ...n });
  }
  /**
   * Delete an item from a conversation with the given IDs.
   */
  delete(e, r, n) {
    const { conversation_id: s } = r;
    return this._client.delete(U`/conversations/${s}/items/${e}`, n);
  }
}
class ph extends ae {
  constructor() {
    super(...arguments), this.items = new pv(this._client);
  }
  /**
   * Create a conversation.
   */
  create(e = {}, r) {
    return this._client.post("/conversations", { body: e, ...r });
  }
  /**
   * Get a conversation
   */
  retrieve(e, r) {
    return this._client.get(U`/conversations/${e}`, r);
  }
  /**
   * Update a conversation
   */
  update(e, r, n) {
    return this._client.post(U`/conversations/${e}`, { body: r, ...n });
  }
  /**
   * Delete a conversation. Items in the conversation will not be deleted.
   */
  delete(e, r) {
    return this._client.delete(U`/conversations/${e}`, r);
  }
}
ph.Items = pv;
class mv extends ae {
  /**
   * Creates an embedding vector representing the input text.
   *
   * @example
   * ```ts
   * const createEmbeddingResponse =
   *   await client.embeddings.create({
   *     input: 'The quick brown fox jumped over the lazy dog',
   *     model: 'text-embedding-3-small',
   *   });
   * ```
   */
  create(e, r) {
    const n = !!e.encoding_format;
    let s = n ? e.encoding_format : "base64";
    n && st(this._client).debug("embeddings/user defined encoding_format:", e.encoding_format);
    const a = this._client.post("/embeddings", {
      body: {
        ...e,
        encoding_format: s
      },
      ...r
    });
    return n ? a : (st(this._client).debug("embeddings/decoding base64 embeddings from base64"), a._thenUnwrap((o) => (o && o.data && o.data.forEach((i) => {
      const c = i.embedding;
      i.embedding = zF(c);
    }), o)));
  }
}
class gv extends ae {
  /**
   * Get an evaluation run output item by ID.
   */
  retrieve(e, r, n) {
    const { eval_id: s, run_id: a } = r;
    return this._client.get(U`/evals/${s}/runs/${a}/output_items/${e}`, n);
  }
  /**
   * Get a list of output items for an evaluation run.
   */
  list(e, r, n) {
    const { eval_id: s, ...a } = r;
    return this._client.getAPIList(U`/evals/${s}/runs/${e}/output_items`, Be, { query: a, ...n });
  }
}
class mh extends ae {
  constructor() {
    super(...arguments), this.outputItems = new gv(this._client);
  }
  /**
   * Kicks off a new run for a given evaluation, specifying the data source, and what
   * model configuration to use to test. The datasource will be validated against the
   * schema specified in the config of the evaluation.
   */
  create(e, r, n) {
    return this._client.post(U`/evals/${e}/runs`, { body: r, ...n });
  }
  /**
   * Get an evaluation run by ID.
   */
  retrieve(e, r, n) {
    const { eval_id: s } = r;
    return this._client.get(U`/evals/${s}/runs/${e}`, n);
  }
  /**
   * Get a list of runs for an evaluation.
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/evals/${e}/runs`, Be, {
      query: r,
      ...n
    });
  }
  /**
   * Delete an eval run.
   */
  delete(e, r, n) {
    const { eval_id: s } = r;
    return this._client.delete(U`/evals/${s}/runs/${e}`, n);
  }
  /**
   * Cancel an ongoing evaluation run.
   */
  cancel(e, r, n) {
    const { eval_id: s } = r;
    return this._client.post(U`/evals/${s}/runs/${e}`, n);
  }
}
mh.OutputItems = gv;
class gh extends ae {
  constructor() {
    super(...arguments), this.runs = new mh(this._client);
  }
  /**
   * Create the structure of an evaluation that can be used to test a model's
   * performance. An evaluation is a set of testing criteria and the config for a
   * data source, which dictates the schema of the data used in the evaluation. After
   * creating an evaluation, you can run it on different models and model parameters.
   * We support several types of graders and datasources. For more information, see
   * the [Evals guide](https://platform.openai.com/docs/guides/evals).
   */
  create(e, r) {
    return this._client.post("/evals", { body: e, ...r });
  }
  /**
   * Get an evaluation by ID.
   */
  retrieve(e, r) {
    return this._client.get(U`/evals/${e}`, r);
  }
  /**
   * Update certain properties of an evaluation.
   */
  update(e, r, n) {
    return this._client.post(U`/evals/${e}`, { body: r, ...n });
  }
  /**
   * List evaluations for a project.
   */
  list(e = {}, r) {
    return this._client.getAPIList("/evals", Be, { query: e, ...r });
  }
  /**
   * Delete an evaluation.
   */
  delete(e, r) {
    return this._client.delete(U`/evals/${e}`, r);
  }
}
gh.Runs = mh;
let yv = class extends ae {
  /**
   * Upload a file that can be used across various endpoints. Individual files can be
   * up to 512 MB, and the size of all files uploaded by one organization can be up
   * to 1 TB.
   *
   * - The Assistants API supports files up to 2 million tokens and of specific file
   *   types. See the
   *   [Assistants Tools guide](https://platform.openai.com/docs/assistants/tools)
   *   for details.
   * - The Fine-tuning API only supports `.jsonl` files. The input also has certain
   *   required formats for fine-tuning
   *   [chat](https://platform.openai.com/docs/api-reference/fine-tuning/chat-input)
   *   or
   *   [completions](https://platform.openai.com/docs/api-reference/fine-tuning/completions-input)
   *   models.
   * - The Batch API only supports `.jsonl` files up to 200 MB in size. The input
   *   also has a specific required
   *   [format](https://platform.openai.com/docs/api-reference/batch/request-input).
   *
   * Please [contact us](https://help.openai.com/) if you need to increase these
   * storage limits.
   */
  create(e, r) {
    return this._client.post("/files", Mn({ body: e, ...r }, this._client));
  }
  /**
   * Returns information about a specific file.
   */
  retrieve(e, r) {
    return this._client.get(U`/files/${e}`, r);
  }
  /**
   * Returns a list of files.
   */
  list(e = {}, r) {
    return this._client.getAPIList("/files", Be, { query: e, ...r });
  }
  /**
   * Delete a file and remove it from all vector stores.
   */
  delete(e, r) {
    return this._client.delete(U`/files/${e}`, r);
  }
  /**
   * Returns the contents of the specified file.
   */
  content(e, r) {
    return this._client.get(U`/files/${e}/content`, {
      ...r,
      headers: Y([{ Accept: "application/binary" }, r == null ? void 0 : r.headers]),
      __binaryResponse: !0
    });
  }
  /**
   * Waits for the given file to be processed, default timeout is 30 mins.
   */
  async waitForProcessing(e, { pollInterval: r = 5e3, maxWait: n = 30 * 60 * 1e3 } = {}) {
    const s = /* @__PURE__ */ new Set(["processed", "error", "deleted"]), a = Date.now();
    let o = await this.retrieve(e);
    for (; !o.status || !s.has(o.status); )
      if (await Ha(r), o = await this.retrieve(e), Date.now() - a > n)
        throw new th({
          message: `Giving up on waiting for file ${e} to finish processing after ${n} milliseconds.`
        });
    return o;
  }
};
class _v extends ae {
}
let $v = class extends ae {
  /**
   * Run a grader.
   *
   * @example
   * ```ts
   * const response = await client.fineTuning.alpha.graders.run({
   *   grader: {
   *     input: 'input',
   *     name: 'name',
   *     operation: 'eq',
   *     reference: 'reference',
   *     type: 'string_check',
   *   },
   *   model_sample: 'model_sample',
   * });
   * ```
   */
  run(e, r) {
    return this._client.post("/fine_tuning/alpha/graders/run", { body: e, ...r });
  }
  /**
   * Validate a grader.
   *
   * @example
   * ```ts
   * const response =
   *   await client.fineTuning.alpha.graders.validate({
   *     grader: {
   *       input: 'input',
   *       name: 'name',
   *       operation: 'eq',
   *       reference: 'reference',
   *       type: 'string_check',
   *     },
   *   });
   * ```
   */
  validate(e, r) {
    return this._client.post("/fine_tuning/alpha/graders/validate", { body: e, ...r });
  }
};
class yh extends ae {
  constructor() {
    super(...arguments), this.graders = new $v(this._client);
  }
}
yh.Graders = $v;
class wv extends ae {
  /**
   * **NOTE:** Calling this endpoint requires an [admin API key](../admin-api-keys).
   *
   * This enables organization owners to share fine-tuned models with other projects
   * in their organization.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const permissionCreateResponse of client.fineTuning.checkpoints.permissions.create(
   *   'ft:gpt-4o-mini-2024-07-18:org:weather:B7R9VjQd',
   *   { project_ids: ['string'] },
   * )) {
   *   // ...
   * }
   * ```
   */
  create(e, r, n) {
    return this._client.getAPIList(U`/fine_tuning/checkpoints/${e}/permissions`, Sc, { body: r, method: "post", ...n });
  }
  /**
   * **NOTE:** This endpoint requires an [admin API key](../admin-api-keys).
   *
   * Organization owners can use this endpoint to view all permissions for a
   * fine-tuned model checkpoint.
   *
   * @example
   * ```ts
   * const permission =
   *   await client.fineTuning.checkpoints.permissions.retrieve(
   *     'ft-AF1WoRqd3aJAHsqc9NY7iL8F',
   *   );
   * ```
   */
  retrieve(e, r = {}, n) {
    return this._client.get(U`/fine_tuning/checkpoints/${e}/permissions`, {
      query: r,
      ...n
    });
  }
  /**
   * **NOTE:** This endpoint requires an [admin API key](../admin-api-keys).
   *
   * Organization owners can use this endpoint to delete a permission for a
   * fine-tuned model checkpoint.
   *
   * @example
   * ```ts
   * const permission =
   *   await client.fineTuning.checkpoints.permissions.delete(
   *     'cp_zc4Q7MP6XxulcVzj4MZdwsAB',
   *     {
   *       fine_tuned_model_checkpoint:
   *         'ft:gpt-4o-mini-2024-07-18:org:weather:B7R9VjQd',
   *     },
   *   );
   * ```
   */
  delete(e, r, n) {
    const { fine_tuned_model_checkpoint: s } = r;
    return this._client.delete(U`/fine_tuning/checkpoints/${s}/permissions/${e}`, n);
  }
}
let _h = class extends ae {
  constructor() {
    super(...arguments), this.permissions = new wv(this._client);
  }
};
_h.Permissions = wv;
class vv extends ae {
  /**
   * List checkpoints for a fine-tuning job.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const fineTuningJobCheckpoint of client.fineTuning.jobs.checkpoints.list(
   *   'ft-AF1WoRqd3aJAHsqc9NY7iL8F',
   * )) {
   *   // ...
   * }
   * ```
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/fine_tuning/jobs/${e}/checkpoints`, Be, { query: r, ...n });
  }
}
class $h extends ae {
  constructor() {
    super(...arguments), this.checkpoints = new vv(this._client);
  }
  /**
   * Creates a fine-tuning job which begins the process of creating a new model from
   * a given dataset.
   *
   * Response includes details of the enqueued job including job status and the name
   * of the fine-tuned models once complete.
   *
   * [Learn more about fine-tuning](https://platform.openai.com/docs/guides/model-optimization)
   *
   * @example
   * ```ts
   * const fineTuningJob = await client.fineTuning.jobs.create({
   *   model: 'gpt-4o-mini',
   *   training_file: 'file-abc123',
   * });
   * ```
   */
  create(e, r) {
    return this._client.post("/fine_tuning/jobs", { body: e, ...r });
  }
  /**
   * Get info about a fine-tuning job.
   *
   * [Learn more about fine-tuning](https://platform.openai.com/docs/guides/model-optimization)
   *
   * @example
   * ```ts
   * const fineTuningJob = await client.fineTuning.jobs.retrieve(
   *   'ft-AF1WoRqd3aJAHsqc9NY7iL8F',
   * );
   * ```
   */
  retrieve(e, r) {
    return this._client.get(U`/fine_tuning/jobs/${e}`, r);
  }
  /**
   * List your organization's fine-tuning jobs
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const fineTuningJob of client.fineTuning.jobs.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    return this._client.getAPIList("/fine_tuning/jobs", Be, { query: e, ...r });
  }
  /**
   * Immediately cancel a fine-tune job.
   *
   * @example
   * ```ts
   * const fineTuningJob = await client.fineTuning.jobs.cancel(
   *   'ft-AF1WoRqd3aJAHsqc9NY7iL8F',
   * );
   * ```
   */
  cancel(e, r) {
    return this._client.post(U`/fine_tuning/jobs/${e}/cancel`, r);
  }
  /**
   * Get status updates for a fine-tuning job.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const fineTuningJobEvent of client.fineTuning.jobs.listEvents(
   *   'ft-AF1WoRqd3aJAHsqc9NY7iL8F',
   * )) {
   *   // ...
   * }
   * ```
   */
  listEvents(e, r = {}, n) {
    return this._client.getAPIList(U`/fine_tuning/jobs/${e}/events`, Be, { query: r, ...n });
  }
  /**
   * Pause a fine-tune job.
   *
   * @example
   * ```ts
   * const fineTuningJob = await client.fineTuning.jobs.pause(
   *   'ft-AF1WoRqd3aJAHsqc9NY7iL8F',
   * );
   * ```
   */
  pause(e, r) {
    return this._client.post(U`/fine_tuning/jobs/${e}/pause`, r);
  }
  /**
   * Resume a fine-tune job.
   *
   * @example
   * ```ts
   * const fineTuningJob = await client.fineTuning.jobs.resume(
   *   'ft-AF1WoRqd3aJAHsqc9NY7iL8F',
   * );
   * ```
   */
  resume(e, r) {
    return this._client.post(U`/fine_tuning/jobs/${e}/resume`, r);
  }
}
$h.Checkpoints = vv;
class Ts extends ae {
  constructor() {
    super(...arguments), this.methods = new _v(this._client), this.jobs = new $h(this._client), this.checkpoints = new _h(this._client), this.alpha = new yh(this._client);
  }
}
Ts.Methods = _v;
Ts.Jobs = $h;
Ts.Checkpoints = _h;
Ts.Alpha = yh;
class bv extends ae {
}
class wh extends ae {
  constructor() {
    super(...arguments), this.graderModels = new bv(this._client);
  }
}
wh.GraderModels = bv;
class Ev extends ae {
  /**
   * Creates a variation of a given image. This endpoint only supports `dall-e-2`.
   *
   * @example
   * ```ts
   * const imagesResponse = await client.images.createVariation({
   *   image: fs.createReadStream('otter.png'),
   * });
   * ```
   */
  createVariation(e, r) {
    return this._client.post("/images/variations", Mn({ body: e, ...r }, this._client));
  }
  edit(e, r) {
    return this._client.post("/images/edits", Mn({ body: e, ...r, stream: e.stream ?? !1 }, this._client));
  }
  generate(e, r) {
    return this._client.post("/images/generations", { body: e, ...r, stream: e.stream ?? !1 });
  }
}
let Sv = class extends ae {
  /**
   * Retrieves a model instance, providing basic information about the model such as
   * the owner and permissioning.
   */
  retrieve(e, r) {
    return this._client.get(U`/models/${e}`, r);
  }
  /**
   * Lists the currently available models, and provides basic information about each
   * one such as the owner and availability.
   */
  list(e) {
    return this._client.getAPIList("/models", Sc, e);
  }
  /**
   * Delete a fine-tuned model. You must have the Owner role in your organization to
   * delete a model.
   */
  delete(e, r) {
    return this._client.delete(U`/models/${e}`, r);
  }
};
class Rv extends ae {
  /**
   * Classifies if text and/or image inputs are potentially harmful. Learn more in
   * the [moderation guide](https://platform.openai.com/docs/guides/moderation).
   */
  create(e, r) {
    return this._client.post("/moderations", { body: e, ...r });
  }
}
class Pv extends ae {
  /**
   * Accept an incoming SIP call and configure the realtime session that will handle
   * it.
   *
   * @example
   * ```ts
   * await client.realtime.calls.accept('call_id', {
   *   type: 'realtime',
   * });
   * ```
   */
  accept(e, r, n) {
    return this._client.post(U`/realtime/calls/${e}/accept`, {
      body: r,
      ...n,
      headers: Y([{ Accept: "*/*" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * End an active Realtime API call, whether it was initiated over SIP or WebRTC.
   *
   * @example
   * ```ts
   * await client.realtime.calls.hangup('call_id');
   * ```
   */
  hangup(e, r) {
    return this._client.post(U`/realtime/calls/${e}/hangup`, {
      ...r,
      headers: Y([{ Accept: "*/*" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Transfer an active SIP call to a new destination using the SIP REFER verb.
   *
   * @example
   * ```ts
   * await client.realtime.calls.refer('call_id', {
   *   target_uri: 'tel:+14155550123',
   * });
   * ```
   */
  refer(e, r, n) {
    return this._client.post(U`/realtime/calls/${e}/refer`, {
      body: r,
      ...n,
      headers: Y([{ Accept: "*/*" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Decline an incoming SIP call by returning a SIP status code to the caller.
   *
   * @example
   * ```ts
   * await client.realtime.calls.reject('call_id');
   * ```
   */
  reject(e, r = {}, n) {
    return this._client.post(U`/realtime/calls/${e}/reject`, {
      body: r,
      ...n,
      headers: Y([{ Accept: "*/*" }, n == null ? void 0 : n.headers])
    });
  }
}
class Ov extends ae {
  /**
   * Create a Realtime client secret with an associated session configuration.
   *
   * @example
   * ```ts
   * const clientSecret =
   *   await client.realtime.clientSecrets.create();
   * ```
   */
  create(e, r) {
    return this._client.post("/realtime/client_secrets", { body: e, ...r });
  }
}
class kc extends ae {
  constructor() {
    super(...arguments), this.clientSecrets = new Ov(this._client), this.calls = new Pv(this._client);
  }
}
kc.ClientSecrets = Ov;
kc.Calls = Pv;
function UF(t, e) {
  return !e || !qF(e) ? {
    ...t,
    output_parsed: null,
    output: t.output.map((r) => r.type === "function_call" ? {
      ...r,
      parsed_arguments: null
    } : r.type === "message" ? {
      ...r,
      content: r.content.map((n) => ({
        ...n,
        parsed: null
      }))
    } : r)
  } : kv(t, e);
}
function kv(t, e) {
  const r = t.output.map((s) => {
    if (s.type === "function_call")
      return {
        ...s,
        parsed_arguments: GF(e, s)
      };
    if (s.type === "message") {
      const a = s.content.map((o) => o.type === "output_text" ? {
        ...o,
        parsed: VF(e, o.text)
      } : o);
      return {
        ...s,
        content: a
      };
    }
    return s;
  }), n = Object.assign({}, t, { output: r });
  return Object.getOwnPropertyDescriptor(t, "output_text") || Du(n), Object.defineProperty(n, "output_parsed", {
    enumerable: !0,
    get() {
      for (const s of n.output)
        if (s.type === "message") {
          for (const a of s.content)
            if (a.type === "output_text" && a.parsed !== null)
              return a.parsed;
        }
      return null;
    }
  }), n;
}
function VF(t, e) {
  var r, n, s, a;
  return ((n = (r = t.text) == null ? void 0 : r.format) == null ? void 0 : n.type) !== "json_schema" ? null : "$parseRaw" in ((s = t.text) == null ? void 0 : s.format) ? ((a = t.text) == null ? void 0 : a.format).$parseRaw(e) : JSON.parse(e);
}
function qF(t) {
  var e;
  return !!ah((e = t.text) == null ? void 0 : e.format);
}
function BF(t) {
  return (t == null ? void 0 : t.$brand) === "auto-parseable-tool";
}
function KF(t, e) {
  return t.find((r) => r.type === "function" && r.name === e);
}
function GF(t, e) {
  const r = KF(t.tools ?? [], e.name);
  return {
    ...e,
    ...e,
    parsed_arguments: BF(r) ? r.$parseRaw(e.arguments) : r != null && r.strict ? JSON.parse(e.arguments) : null
  };
}
function Du(t) {
  const e = [];
  for (const r of t.output)
    if (r.type === "message")
      for (const n of r.content)
        n.type === "output_text" && e.push(n.text);
  t.output_text = e.join("");
}
var Gn, jo, Kr, Mo, Og, kg, Ig, Ag;
class vh extends ih {
  constructor(e) {
    super(), Gn.add(this), jo.set(this, void 0), Kr.set(this, void 0), Mo.set(this, void 0), de(this, jo, e);
  }
  static createResponse(e, r, n) {
    const s = new vh(r);
    return s._run(() => s._createOrRetrieveResponse(e, r, {
      ...n,
      headers: { ...n == null ? void 0 : n.headers, "X-Stainless-Helper-Method": "stream" }
    })), s;
  }
  async _createOrRetrieveResponse(e, r, n) {
    var i;
    const s = n == null ? void 0 : n.signal;
    s && (s.aborted && this.controller.abort(), s.addEventListener("abort", () => this.controller.abort())), T(this, Gn, "m", Og).call(this);
    let a, o = null;
    "response_id" in r ? (a = await e.responses.retrieve(r.response_id, { stream: !0 }, { ...n, signal: this.controller.signal, stream: !0 }), o = r.starting_after ?? null) : a = await e.responses.create({ ...r, stream: !0 }, { ...n, signal: this.controller.signal }), this._connected();
    for await (const c of a)
      T(this, Gn, "m", kg).call(this, c, o);
    if ((i = a.controller.signal) != null && i.aborted)
      throw new Wt();
    return T(this, Gn, "m", Ig).call(this);
  }
  [(jo = /* @__PURE__ */ new WeakMap(), Kr = /* @__PURE__ */ new WeakMap(), Mo = /* @__PURE__ */ new WeakMap(), Gn = /* @__PURE__ */ new WeakSet(), Og = function() {
    this.ended || de(this, Kr, void 0);
  }, kg = function(r, n) {
    if (this.ended)
      return;
    const s = (o, i) => {
      (n == null || i.sequence_number > n) && this._emit(o, i);
    }, a = T(this, Gn, "m", Ag).call(this, r);
    switch (s("event", r), r.type) {
      case "response.output_text.delta": {
        const o = a.output[r.output_index];
        if (!o)
          throw new ie(`missing output at index ${r.output_index}`);
        if (o.type === "message") {
          const i = o.content[r.content_index];
          if (!i)
            throw new ie(`missing content at index ${r.content_index}`);
          if (i.type !== "output_text")
            throw new ie(`expected content to be 'output_text', got ${i.type}`);
          s("response.output_text.delta", {
            ...r,
            snapshot: i.text
          });
        }
        break;
      }
      case "response.function_call_arguments.delta": {
        const o = a.output[r.output_index];
        if (!o)
          throw new ie(`missing output at index ${r.output_index}`);
        o.type === "function_call" && s("response.function_call_arguments.delta", {
          ...r,
          snapshot: o.arguments
        });
        break;
      }
      default:
        s(r.type, r);
        break;
    }
  }, Ig = function() {
    if (this.ended)
      throw new ie("stream has ended, this shouldn't happen");
    const r = T(this, Kr, "f");
    if (!r)
      throw new ie("request ended without sending any events");
    de(this, Kr, void 0);
    const n = WF(r, T(this, jo, "f"));
    return de(this, Mo, n), n;
  }, Ag = function(r) {
    var s;
    let n = T(this, Kr, "f");
    if (!n) {
      if (r.type !== "response.created")
        throw new ie(`When snapshot hasn't been set yet, expected 'response.created' event, got ${r.type}`);
      return n = de(this, Kr, r.response), n;
    }
    switch (r.type) {
      case "response.output_item.added": {
        n.output.push(r.item);
        break;
      }
      case "response.content_part.added": {
        const a = n.output[r.output_index];
        if (!a)
          throw new ie(`missing output at index ${r.output_index}`);
        const o = a.type, i = r.part;
        o === "message" && i.type !== "reasoning_text" ? a.content.push(i) : o === "reasoning" && i.type === "reasoning_text" && (a.content || (a.content = []), a.content.push(i));
        break;
      }
      case "response.output_text.delta": {
        const a = n.output[r.output_index];
        if (!a)
          throw new ie(`missing output at index ${r.output_index}`);
        if (a.type === "message") {
          const o = a.content[r.content_index];
          if (!o)
            throw new ie(`missing content at index ${r.content_index}`);
          if (o.type !== "output_text")
            throw new ie(`expected content to be 'output_text', got ${o.type}`);
          o.text += r.delta;
        }
        break;
      }
      case "response.function_call_arguments.delta": {
        const a = n.output[r.output_index];
        if (!a)
          throw new ie(`missing output at index ${r.output_index}`);
        a.type === "function_call" && (a.arguments += r.delta);
        break;
      }
      case "response.reasoning_text.delta": {
        const a = n.output[r.output_index];
        if (!a)
          throw new ie(`missing output at index ${r.output_index}`);
        if (a.type === "reasoning") {
          const o = (s = a.content) == null ? void 0 : s[r.content_index];
          if (!o)
            throw new ie(`missing content at index ${r.content_index}`);
          if (o.type !== "reasoning_text")
            throw new ie(`expected content to be 'reasoning_text', got ${o.type}`);
          o.text += r.delta;
        }
        break;
      }
      case "response.completed": {
        de(this, Kr, r.response);
        break;
      }
    }
    return n;
  }, Symbol.asyncIterator)]() {
    const e = [], r = [];
    let n = !1;
    return this.on("event", (s) => {
      const a = r.shift();
      a ? a.resolve(s) : e.push(s);
    }), this.on("end", () => {
      n = !0;
      for (const s of r)
        s.resolve(void 0);
      r.length = 0;
    }), this.on("abort", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), this.on("error", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), {
      next: async () => e.length ? { value: e.shift(), done: !1 } : n ? { value: void 0, done: !0 } : new Promise((a, o) => r.push({ resolve: a, reject: o })).then((a) => a ? { value: a, done: !1 } : { value: void 0, done: !0 }),
      return: async () => (this.abort(), { value: void 0, done: !0 })
    };
  }
  /**
   * @returns a promise that resolves with the final Response, or rejects
   * if an error occurred or the stream ended prematurely without producing a REsponse.
   */
  async finalResponse() {
    await this.done();
    const e = T(this, Mo, "f");
    if (!e)
      throw new ie("stream ended without producing a ChatCompletion");
    return e;
  }
}
function WF(t, e) {
  return UF(t, e);
}
class Iv extends ae {
  /**
   * Returns a list of input items for a given response.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const responseItem of client.responses.inputItems.list(
   *   'response_id',
   * )) {
   *   // ...
   * }
   * ```
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/responses/${e}/input_items`, Be, { query: r, ...n });
  }
}
class Av extends ae {
  /**
   * Get input token counts
   *
   * @example
   * ```ts
   * const response = await client.responses.inputTokens.count();
   * ```
   */
  count(e = {}, r) {
    return this._client.post("/responses/input_tokens", { body: e, ...r });
  }
}
class Ic extends ae {
  constructor() {
    super(...arguments), this.inputItems = new Iv(this._client), this.inputTokens = new Av(this._client);
  }
  create(e, r) {
    return this._client.post("/responses", { body: e, ...r, stream: e.stream ?? !1 })._thenUnwrap((n) => ("object" in n && n.object === "response" && Du(n), n));
  }
  retrieve(e, r = {}, n) {
    return this._client.get(U`/responses/${e}`, {
      query: r,
      ...n,
      stream: (r == null ? void 0 : r.stream) ?? !1
    })._thenUnwrap((s) => ("object" in s && s.object === "response" && Du(s), s));
  }
  /**
   * Deletes a model response with the given ID.
   *
   * @example
   * ```ts
   * await client.responses.delete(
   *   'resp_677efb5139a88190b512bc3fef8e535d',
   * );
   * ```
   */
  delete(e, r) {
    return this._client.delete(U`/responses/${e}`, {
      ...r,
      headers: Y([{ Accept: "*/*" }, r == null ? void 0 : r.headers])
    });
  }
  parse(e, r) {
    return this._client.responses.create(e, r)._thenUnwrap((n) => kv(n, e));
  }
  /**
   * Creates a model response stream
   */
  stream(e, r) {
    return vh.createResponse(this._client, e, r);
  }
  /**
   * Cancels a model response with the given ID. Only responses created with the
   * `background` parameter set to `true` can be cancelled.
   * [Learn more](https://platform.openai.com/docs/guides/background).
   *
   * @example
   * ```ts
   * const response = await client.responses.cancel(
   *   'resp_677efb5139a88190b512bc3fef8e535d',
   * );
   * ```
   */
  cancel(e, r) {
    return this._client.post(U`/responses/${e}/cancel`, r);
  }
  /**
   * Compact conversation
   *
   * @example
   * ```ts
   * const compactedResponse = await client.responses.compact();
   * ```
   */
  compact(e = {}, r) {
    return this._client.post("/responses/compact", { body: e, ...r });
  }
}
Ic.InputItems = Iv;
Ic.InputTokens = Av;
class Tv extends ae {
  /**
   * Adds a
   * [Part](https://platform.openai.com/docs/api-reference/uploads/part-object) to an
   * [Upload](https://platform.openai.com/docs/api-reference/uploads/object) object.
   * A Part represents a chunk of bytes from the file you are trying to upload.
   *
   * Each Part can be at most 64 MB, and you can add Parts until you hit the Upload
   * maximum of 8 GB.
   *
   * It is possible to add multiple Parts in parallel. You can decide the intended
   * order of the Parts when you
   * [complete the Upload](https://platform.openai.com/docs/api-reference/uploads/complete).
   */
  create(e, r, n) {
    return this._client.post(U`/uploads/${e}/parts`, Mn({ body: r, ...n }, this._client));
  }
}
class bh extends ae {
  constructor() {
    super(...arguments), this.parts = new Tv(this._client);
  }
  /**
   * Creates an intermediate
   * [Upload](https://platform.openai.com/docs/api-reference/uploads/object) object
   * that you can add
   * [Parts](https://platform.openai.com/docs/api-reference/uploads/part-object) to.
   * Currently, an Upload can accept at most 8 GB in total and expires after an hour
   * after you create it.
   *
   * Once you complete the Upload, we will create a
   * [File](https://platform.openai.com/docs/api-reference/files/object) object that
   * contains all the parts you uploaded. This File is usable in the rest of our
   * platform as a regular File object.
   *
   * For certain `purpose` values, the correct `mime_type` must be specified. Please
   * refer to documentation for the
   * [supported MIME types for your use case](https://platform.openai.com/docs/assistants/tools/file-search#supported-files).
   *
   * For guidance on the proper filename extensions for each purpose, please follow
   * the documentation on
   * [creating a File](https://platform.openai.com/docs/api-reference/files/create).
   */
  create(e, r) {
    return this._client.post("/uploads", { body: e, ...r });
  }
  /**
   * Cancels the Upload. No Parts may be added after an Upload is cancelled.
   */
  cancel(e, r) {
    return this._client.post(U`/uploads/${e}/cancel`, r);
  }
  /**
   * Completes the
   * [Upload](https://platform.openai.com/docs/api-reference/uploads/object).
   *
   * Within the returned Upload object, there is a nested
   * [File](https://platform.openai.com/docs/api-reference/files/object) object that
   * is ready to use in the rest of the platform.
   *
   * You can specify the order of the Parts by passing in an ordered list of the Part
   * IDs.
   *
   * The number of bytes uploaded upon completion must match the number of bytes
   * initially specified when creating the Upload object. No Parts may be added after
   * an Upload is completed.
   */
  complete(e, r, n) {
    return this._client.post(U`/uploads/${e}/complete`, { body: r, ...n });
  }
}
bh.Parts = Tv;
const HF = async (t) => {
  const e = await Promise.allSettled(t), r = e.filter((s) => s.status === "rejected");
  if (r.length) {
    for (const s of r)
      console.error(s.reason);
    throw new Error(`${r.length} promise(s) failed - see the above errors`);
  }
  const n = [];
  for (const s of e)
    s.status === "fulfilled" && n.push(s.value);
  return n;
};
class Nv extends ae {
  /**
   * Create a vector store file batch.
   */
  create(e, r, n) {
    return this._client.post(U`/vector_stores/${e}/file_batches`, {
      body: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Retrieves a vector store file batch.
   */
  retrieve(e, r, n) {
    const { vector_store_id: s } = r;
    return this._client.get(U`/vector_stores/${s}/file_batches/${e}`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Cancel a vector store file batch. This attempts to cancel the processing of
   * files in this batch as soon as possible.
   */
  cancel(e, r, n) {
    const { vector_store_id: s } = r;
    return this._client.post(U`/vector_stores/${s}/file_batches/${e}/cancel`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Create a vector store batch and poll until all files have been processed.
   */
  async createAndPoll(e, r, n) {
    const s = await this.create(e, r);
    return await this.poll(e, s.id, n);
  }
  /**
   * Returns a list of vector store files in a batch.
   */
  listFiles(e, r, n) {
    const { vector_store_id: s, ...a } = r;
    return this._client.getAPIList(U`/vector_stores/${s}/file_batches/${e}/files`, Be, { query: a, ...n, headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers]) });
  }
  /**
   * Wait for the given file batch to be processed.
   *
   * Note: this will return even if one of the files failed to process, you need to
   * check batch.file_counts.failed_count to handle this case.
   */
  async poll(e, r, n) {
    var a;
    const s = Y([
      n == null ? void 0 : n.headers,
      {
        "X-Stainless-Poll-Helper": "true",
        "X-Stainless-Custom-Poll-Interval": ((a = n == null ? void 0 : n.pollIntervalMs) == null ? void 0 : a.toString()) ?? void 0
      }
    ]);
    for (; ; ) {
      const { data: o, response: i } = await this.retrieve(r, { vector_store_id: e }, {
        ...n,
        headers: s
      }).withResponse();
      switch (o.status) {
        case "in_progress":
          let c = 5e3;
          if (n != null && n.pollIntervalMs)
            c = n.pollIntervalMs;
          else {
            const l = i.headers.get("openai-poll-after-ms");
            if (l) {
              const u = parseInt(l);
              isNaN(u) || (c = u);
            }
          }
          await Ha(c);
          break;
        case "failed":
        case "cancelled":
        case "completed":
          return o;
      }
    }
  }
  /**
   * Uploads the given files concurrently and then creates a vector store file batch.
   *
   * The concurrency limit is configurable using the `maxConcurrency` parameter.
   */
  async uploadAndPoll(e, { files: r, fileIds: n = [] }, s) {
    if (r == null || r.length == 0)
      throw new Error("No `files` provided to process. If you've already uploaded files you should use `.createAndPoll()` instead");
    const a = (s == null ? void 0 : s.maxConcurrency) ?? 5, o = Math.min(a, r.length), i = this._client, c = r.values(), l = [...n];
    async function u(p) {
      for (let h of p) {
        const _ = await i.files.create({ file: h, purpose: "assistants" }, s);
        l.push(_.id);
      }
    }
    const d = Array(o).fill(c).map(u);
    return await HF(d), await this.createAndPoll(e, {
      file_ids: l
    });
  }
}
let Cv = class extends ae {
  /**
   * Create a vector store file by attaching a
   * [File](https://platform.openai.com/docs/api-reference/files) to a
   * [vector store](https://platform.openai.com/docs/api-reference/vector-stores/object).
   */
  create(e, r, n) {
    return this._client.post(U`/vector_stores/${e}/files`, {
      body: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Retrieves a vector store file.
   */
  retrieve(e, r, n) {
    const { vector_store_id: s } = r;
    return this._client.get(U`/vector_stores/${s}/files/${e}`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Update attributes on a vector store file.
   */
  update(e, r, n) {
    const { vector_store_id: s, ...a } = r;
    return this._client.post(U`/vector_stores/${s}/files/${e}`, {
      body: a,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Returns a list of vector store files.
   */
  list(e, r = {}, n) {
    return this._client.getAPIList(U`/vector_stores/${e}/files`, Be, {
      query: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Delete a vector store file. This will remove the file from the vector store but
   * the file itself will not be deleted. To delete the file, use the
   * [delete file](https://platform.openai.com/docs/api-reference/files/delete)
   * endpoint.
   */
  delete(e, r, n) {
    const { vector_store_id: s } = r;
    return this._client.delete(U`/vector_stores/${s}/files/${e}`, {
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Attach a file to the given vector store and wait for it to be processed.
   */
  async createAndPoll(e, r, n) {
    const s = await this.create(e, r, n);
    return await this.poll(e, s.id, n);
  }
  /**
   * Wait for the vector store file to finish processing.
   *
   * Note: this will return even if the file failed to process, you need to check
   * file.last_error and file.status to handle these cases
   */
  async poll(e, r, n) {
    var a;
    const s = Y([
      n == null ? void 0 : n.headers,
      {
        "X-Stainless-Poll-Helper": "true",
        "X-Stainless-Custom-Poll-Interval": ((a = n == null ? void 0 : n.pollIntervalMs) == null ? void 0 : a.toString()) ?? void 0
      }
    ]);
    for (; ; ) {
      const o = await this.retrieve(r, {
        vector_store_id: e
      }, { ...n, headers: s }).withResponse(), i = o.data;
      switch (i.status) {
        case "in_progress":
          let c = 5e3;
          if (n != null && n.pollIntervalMs)
            c = n.pollIntervalMs;
          else {
            const l = o.response.headers.get("openai-poll-after-ms");
            if (l) {
              const u = parseInt(l);
              isNaN(u) || (c = u);
            }
          }
          await Ha(c);
          break;
        case "failed":
        case "completed":
          return i;
      }
    }
  }
  /**
   * Upload a file to the `files` API and then attach it to the given vector store.
   *
   * Note the file will be asynchronously processed (you can use the alternative
   * polling helper method to wait for processing to complete).
   */
  async upload(e, r, n) {
    const s = await this._client.files.create({ file: r, purpose: "assistants" }, n);
    return this.create(e, { file_id: s.id }, n);
  }
  /**
   * Add a file to a vector store and poll until processing is complete.
   */
  async uploadAndPoll(e, r, n) {
    const s = await this.upload(e, r, n);
    return await this.poll(e, s.id, n);
  }
  /**
   * Retrieve the parsed contents of a vector store file.
   */
  content(e, r, n) {
    const { vector_store_id: s } = r;
    return this._client.getAPIList(U`/vector_stores/${s}/files/${e}/content`, Sc, { ...n, headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers]) });
  }
};
class Ac extends ae {
  constructor() {
    super(...arguments), this.files = new Cv(this._client), this.fileBatches = new Nv(this._client);
  }
  /**
   * Create a vector store.
   */
  create(e, r) {
    return this._client.post("/vector_stores", {
      body: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Retrieves a vector store.
   */
  retrieve(e, r) {
    return this._client.get(U`/vector_stores/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Modifies a vector store.
   */
  update(e, r, n) {
    return this._client.post(U`/vector_stores/${e}`, {
      body: r,
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
  /**
   * Returns a list of vector stores.
   */
  list(e = {}, r) {
    return this._client.getAPIList("/vector_stores", Be, {
      query: e,
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Delete a vector store.
   */
  delete(e, r) {
    return this._client.delete(U`/vector_stores/${e}`, {
      ...r,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, r == null ? void 0 : r.headers])
    });
  }
  /**
   * Search a vector store for relevant chunks based on a query and file attributes
   * filter.
   */
  search(e, r, n) {
    return this._client.getAPIList(U`/vector_stores/${e}/search`, Sc, {
      body: r,
      method: "post",
      ...n,
      headers: Y([{ "OpenAI-Beta": "assistants=v2" }, n == null ? void 0 : n.headers])
    });
  }
}
Ac.Files = Cv;
Ac.FileBatches = Nv;
class jv extends ae {
  /**
   * Create a video
   */
  create(e, r) {
    return this._client.post("/videos", mg({ body: e, ...r }, this._client));
  }
  /**
   * Retrieve a video
   */
  retrieve(e, r) {
    return this._client.get(U`/videos/${e}`, r);
  }
  /**
   * List videos
   */
  list(e = {}, r) {
    return this._client.getAPIList("/videos", Li, { query: e, ...r });
  }
  /**
   * Delete a video
   */
  delete(e, r) {
    return this._client.delete(U`/videos/${e}`, r);
  }
  /**
   * Download video content
   */
  downloadContent(e, r = {}, n) {
    return this._client.get(U`/videos/${e}/content`, {
      query: r,
      ...n,
      headers: Y([{ Accept: "application/binary" }, n == null ? void 0 : n.headers]),
      __binaryResponse: !0
    });
  }
  /**
   * Create a video remix
   */
  remix(e, r, n) {
    return this._client.post(U`/videos/${e}/remix`, mg({ body: r, ...n }, this._client));
  }
}
var es, Mv, gi;
class Dv extends ae {
  constructor() {
    super(...arguments), es.add(this);
  }
  /**
   * Validates that the given payload was sent by OpenAI and parses the payload.
   */
  async unwrap(e, r, n = this._client.webhookSecret, s = 300) {
    return await this.verifySignature(e, r, n, s), JSON.parse(e);
  }
  /**
   * Validates whether or not the webhook payload was sent by OpenAI.
   *
   * An error will be raised if the webhook payload was not sent by OpenAI.
   *
   * @param payload - The webhook payload
   * @param headers - The webhook headers
   * @param secret - The webhook secret (optional, will use client secret if not provided)
   * @param tolerance - Maximum age of the webhook in seconds (default: 300 = 5 minutes)
   */
  async verifySignature(e, r, n = this._client.webhookSecret, s = 300) {
    if (typeof crypto > "u" || typeof crypto.subtle.importKey != "function" || typeof crypto.subtle.verify != "function")
      throw new Error("Webhook signature verification is only supported when the `crypto` global is defined");
    T(this, es, "m", Mv).call(this, n);
    const a = Y([r]).values, o = T(this, es, "m", gi).call(this, a, "webhook-signature"), i = T(this, es, "m", gi).call(this, a, "webhook-timestamp"), c = T(this, es, "m", gi).call(this, a, "webhook-id"), l = parseInt(i, 10);
    if (isNaN(l))
      throw new aa("Invalid webhook timestamp format");
    const u = Math.floor(Date.now() / 1e3);
    if (u - l > s)
      throw new aa("Webhook timestamp is too old");
    if (l > u + s)
      throw new aa("Webhook timestamp is too new");
    const d = o.split(" ").map((y) => y.startsWith("v1,") ? y.substring(3) : y), p = n.startsWith("whsec_") ? Buffer.from(n.replace("whsec_", ""), "base64") : Buffer.from(n, "utf-8"), h = c ? `${c}.${i}.${e}` : `${i}.${e}`, _ = await crypto.subtle.importKey("raw", p, { name: "HMAC", hash: "SHA-256" }, !1, ["verify"]);
    for (const y of d)
      try {
        const $ = Buffer.from(y, "base64");
        if (await crypto.subtle.verify("HMAC", _, $, new TextEncoder().encode(h)))
          return;
      } catch {
        continue;
      }
    throw new aa("The given webhook signature does not match the expected signature");
  }
}
es = /* @__PURE__ */ new WeakSet(), Mv = function(e) {
  if (typeof e != "string" || e.length === 0)
    throw new Error("The webhook secret must either be set using the env var, OPENAI_WEBHOOK_SECRET, on the client class, OpenAI({ webhookSecret: '123' }), or passed to this function");
}, gi = function(e, r) {
  if (!e)
    throw new Error("Headers are required");
  const n = e.get(r);
  if (n == null)
    throw new Error(`Missing required header: ${r}`);
  return n;
};
var xu, Eh, yi, xv;
class be {
  /**
   * API Client for interfacing with the OpenAI API.
   *
   * @param {string | undefined} [opts.apiKey=process.env['OPENAI_API_KEY'] ?? undefined]
   * @param {string | null | undefined} [opts.organization=process.env['OPENAI_ORG_ID'] ?? null]
   * @param {string | null | undefined} [opts.project=process.env['OPENAI_PROJECT_ID'] ?? null]
   * @param {string | null | undefined} [opts.webhookSecret=process.env['OPENAI_WEBHOOK_SECRET'] ?? null]
   * @param {string} [opts.baseURL=process.env['OPENAI_BASE_URL'] ?? https://api.openai.com/v1] - Override the default base URL for the API.
   * @param {number} [opts.timeout=10 minutes] - The maximum amount of time (in milliseconds) the client will wait for a response before timing out.
   * @param {MergedRequestInit} [opts.fetchOptions] - Additional `RequestInit` options to be passed to `fetch` calls.
   * @param {Fetch} [opts.fetch] - Specify a custom `fetch` function implementation.
   * @param {number} [opts.maxRetries=2] - The maximum number of times the client will retry a request.
   * @param {HeadersLike} opts.defaultHeaders - Default headers to include with every request to the API.
   * @param {Record<string, string | undefined>} opts.defaultQuery - Default query parameters to include with every request to the API.
   * @param {boolean} [opts.dangerouslyAllowBrowser=false] - By default, client-side use of this library is not allowed, as it risks exposing your secret API credentials to attackers.
   */
  constructor({ baseURL: e = Kn("OPENAI_BASE_URL"), apiKey: r = Kn("OPENAI_API_KEY"), organization: n = Kn("OPENAI_ORG_ID") ?? null, project: s = Kn("OPENAI_PROJECT_ID") ?? null, webhookSecret: a = Kn("OPENAI_WEBHOOK_SECRET") ?? null, ...o } = {}) {
    if (xu.add(this), yi.set(this, void 0), this.completions = new fv(this), this.chat = new uh(this), this.embeddings = new mv(this), this.files = new yv(this), this.images = new Ev(this), this.audio = new Ja(this), this.moderations = new Rv(this), this.models = new Sv(this), this.fineTuning = new Ts(this), this.graders = new wh(this), this.vectorStores = new Ac(this), this.webhooks = new Dv(this), this.beta = new As(this), this.batches = new sv(this), this.uploads = new bh(this), this.responses = new Ic(this), this.realtime = new kc(this), this.conversations = new ph(this), this.evals = new gh(this), this.containers = new hh(this), this.videos = new jv(this), r === void 0)
      throw new ie("Missing credentials. Please pass an `apiKey`, or set the `OPENAI_API_KEY` environment variable.");
    const i = {
      apiKey: r,
      organization: n,
      project: s,
      webhookSecret: a,
      ...o,
      baseURL: e || "https://api.openai.com/v1"
    };
    if (!i.dangerouslyAllowBrowser && J2())
      throw new ie(`It looks like you're running in a browser-like environment.

This is disabled by default, as it risks exposing your secret API credentials to attackers.
If you understand the risks and have appropriate mitigations in place,
you can set the \`dangerouslyAllowBrowser\` option to \`true\`, e.g.,

new OpenAI({ apiKey, dangerouslyAllowBrowser: true });

https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety
`);
    this.baseURL = i.baseURL, this.timeout = i.timeout ?? Eh.DEFAULT_TIMEOUT, this.logger = i.logger ?? console;
    const c = "warn";
    this.logLevel = c, this.logLevel = hg(i.logLevel, "ClientOptions.logLevel", this) ?? hg(Kn("OPENAI_LOG"), "process.env['OPENAI_LOG']", this) ?? c, this.fetchOptions = i.fetchOptions, this.maxRetries = i.maxRetries ?? 2, this.fetch = i.fetch ?? tF(), de(this, yi, nF), this._options = i, this.apiKey = typeof r == "string" ? r : "Missing Key", this.organization = n, this.project = s, this.webhookSecret = a;
  }
  /**
   * Create a new client instance re-using the same options given to the current client with optional overriding.
   */
  withOptions(e) {
    return new this.constructor({
      ...this._options,
      baseURL: this.baseURL,
      maxRetries: this.maxRetries,
      timeout: this.timeout,
      logger: this.logger,
      logLevel: this.logLevel,
      fetch: this.fetch,
      fetchOptions: this.fetchOptions,
      apiKey: this.apiKey,
      organization: this.organization,
      project: this.project,
      webhookSecret: this.webhookSecret,
      ...e
    });
  }
  defaultQuery() {
    return this._options.defaultQuery;
  }
  validateHeaders({ values: e, nulls: r }) {
  }
  async authHeaders(e) {
    return Y([{ Authorization: `Bearer ${this.apiKey}` }]);
  }
  stringifyQuery(e) {
    return lF(e, { arrayFormat: "brackets" });
  }
  getUserAgent() {
    return `${this.constructor.name}/JS ${Yn}`;
  }
  defaultIdempotencyKey() {
    return `stainless-node-retry-${sw()}`;
  }
  makeStatusError(e, r, n, s) {
    return At.generate(e, r, n, s);
  }
  async _callApiKey() {
    const e = this._options.apiKey;
    if (typeof e != "function")
      return !1;
    let r;
    try {
      r = await e();
    } catch (n) {
      throw n instanceof ie ? n : new ie(
        `Failed to get token from 'apiKey' function: ${n.message}`,
        // @ts-ignore
        { cause: n }
      );
    }
    if (typeof r != "string" || !r)
      throw new ie(`Expected 'apiKey' function argument to return a string but it returned ${r}`);
    return this.apiKey = r, !0;
  }
  buildURL(e, r, n) {
    const s = !T(this, xu, "m", xv).call(this) && n || this.baseURL, a = K2(e) ? new URL(e) : new URL(s + (s.endsWith("/") && e.startsWith("/") ? e.slice(1) : e)), o = this.defaultQuery();
    return G2(o) || (r = { ...o, ...r }), typeof r == "object" && r && !Array.isArray(r) && (a.search = this.stringifyQuery(r)), a.toString();
  }
  /**
   * Used as a callback for mutating the given `FinalRequestOptions` object.
   */
  async prepareOptions(e) {
    await this._callApiKey();
  }
  /**
   * Used as a callback for mutating the given `RequestInit` object.
   *
   * This is useful for cases where you want to add certain headers based off of
   * the request properties, e.g. `method` or `url`.
   */
  async prepareRequest(e, { url: r, options: n }) {
  }
  get(e, r) {
    return this.methodRequest("get", e, r);
  }
  post(e, r) {
    return this.methodRequest("post", e, r);
  }
  patch(e, r) {
    return this.methodRequest("patch", e, r);
  }
  put(e, r) {
    return this.methodRequest("put", e, r);
  }
  delete(e, r) {
    return this.methodRequest("delete", e, r);
  }
  methodRequest(e, r, n) {
    return this.request(Promise.resolve(n).then((s) => ({ method: e, path: r, ...s })));
  }
  request(e, r = null) {
    return new Pw(this, this.makeRequest(e, r, void 0));
  }
  async makeRequest(e, r, n) {
    var g, w;
    const s = await e, a = s.maxRetries ?? this.maxRetries;
    r == null && (r = a), await this.prepareOptions(s);
    const { req: o, url: i, timeout: c } = await this.buildRequest(s, {
      retryCount: a - r
    });
    await this.prepareRequest(o, { url: i, options: s });
    const l = "log_" + (Math.random() * (1 << 24) | 0).toString(16).padStart(6, "0"), u = n === void 0 ? "" : `, retryOf: ${n}`, d = Date.now();
    if (st(this).debug(`[${l}] sending request`, _n({
      retryOfRequestLogID: n,
      method: s.method,
      url: i,
      options: s,
      headers: o.headers
    })), (g = s.signal) != null && g.aborted)
      throw new Wt();
    const p = new AbortController(), h = await this.fetchWithTimeout(i, o, c, p).catch(Su), _ = Date.now();
    if (h instanceof globalThis.Error) {
      const E = `retrying, ${r} attempts remaining`;
      if ((w = s.signal) != null && w.aborted)
        throw new Wt();
      const P = Eu(h) || /timed? ?out/i.test(String(h) + ("cause" in h ? String(h.cause) : ""));
      if (r)
        return st(this).info(`[${l}] connection ${P ? "timed out" : "failed"} - ${E}`), st(this).debug(`[${l}] connection ${P ? "timed out" : "failed"} (${E})`, _n({
          retryOfRequestLogID: n,
          url: i,
          durationMs: _ - d,
          message: h.message
        })), this.retryRequest(s, r, n ?? l);
      throw st(this).info(`[${l}] connection ${P ? "timed out" : "failed"} - error; no more retries left`), st(this).debug(`[${l}] connection ${P ? "timed out" : "failed"} (error; no more retries left)`, _n({
        retryOfRequestLogID: n,
        url: i,
        durationMs: _ - d,
        message: h.message
      })), P ? new th() : new bc({ cause: h });
    }
    const y = [...h.headers.entries()].filter(([E]) => E === "x-request-id").map(([E, P]) => ", " + E + ": " + JSON.stringify(P)).join(""), $ = `[${l}${u}${y}] ${o.method} ${i} ${h.ok ? "succeeded" : "failed"} with status ${h.status} in ${_ - d}ms`;
    if (!h.ok) {
      const E = await this.shouldRetry(h);
      if (r && E) {
        const ne = `retrying, ${r} attempts remaining`;
        return await rF(h.body), st(this).info(`${$} - ${ne}`), st(this).debug(`[${l}] response error (${ne})`, _n({
          retryOfRequestLogID: n,
          url: h.url,
          status: h.status,
          headers: h.headers,
          durationMs: _ - d
        })), this.retryRequest(s, r, n ?? l, h.headers);
      }
      const P = E ? "error; no more retries left" : "error; not retryable";
      st(this).info(`${$} - ${P}`);
      const I = await h.text().catch((ne) => Su(ne).message), D = Z2(I), z = D ? void 0 : I;
      throw st(this).debug(`[${l}] response error (${P})`, _n({
        retryOfRequestLogID: n,
        url: h.url,
        status: h.status,
        headers: h.headers,
        message: z,
        durationMs: Date.now() - d
      })), this.makeStatusError(h.status, D, z, h.headers);
    }
    return st(this).info($), st(this).debug(`[${l}] response start`, _n({
      retryOfRequestLogID: n,
      url: h.url,
      status: h.status,
      headers: h.headers,
      durationMs: _ - d
    })), { response: h, options: s, controller: p, requestLogID: l, retryOfRequestLogID: n, startTime: d };
  }
  getAPIList(e, r, n) {
    return this.requestAPIList(r, { method: "get", path: e, ...n });
  }
  requestAPIList(e, r) {
    const n = this.makeRequest(r, null, void 0);
    return new _F(this, n, e);
  }
  async fetchWithTimeout(e, r, n, s) {
    const { signal: a, method: o, ...i } = r || {};
    a && a.addEventListener("abort", () => s.abort());
    const c = setTimeout(() => s.abort(), n), l = globalThis.ReadableStream && i.body instanceof globalThis.ReadableStream || typeof i.body == "object" && i.body !== null && Symbol.asyncIterator in i.body, u = {
      signal: s.signal,
      ...l ? { duplex: "half" } : {},
      method: "GET",
      ...i
    };
    o && (u.method = o.toUpperCase());
    try {
      return await this.fetch.call(void 0, e, u);
    } finally {
      clearTimeout(c);
    }
  }
  async shouldRetry(e) {
    const r = e.headers.get("x-should-retry");
    return r === "true" ? !0 : r === "false" ? !1 : e.status === 408 || e.status === 409 || e.status === 429 || e.status >= 500;
  }
  async retryRequest(e, r, n, s) {
    let a;
    const o = s == null ? void 0 : s.get("retry-after-ms");
    if (o) {
      const c = parseFloat(o);
      Number.isNaN(c) || (a = c);
    }
    const i = s == null ? void 0 : s.get("retry-after");
    if (i && !a) {
      const c = parseFloat(i);
      Number.isNaN(c) ? a = Date.parse(i) - Date.now() : a = c * 1e3;
    }
    if (!(a && 0 <= a && a < 60 * 1e3)) {
      const c = e.maxRetries ?? this.maxRetries;
      a = this.calculateDefaultRetryTimeoutMillis(r, c);
    }
    return await Ha(a), this.makeRequest(e, r - 1, n);
  }
  calculateDefaultRetryTimeoutMillis(e, r) {
    const a = r - e, o = Math.min(0.5 * Math.pow(2, a), 8), i = 1 - Math.random() * 0.25;
    return o * i * 1e3;
  }
  async buildRequest(e, { retryCount: r = 0 } = {}) {
    const n = { ...e }, { method: s, path: a, query: o, defaultBaseURL: i } = n, c = this.buildURL(a, o, i);
    "timeout" in n && H2("timeout", n.timeout), n.timeout = n.timeout ?? this.timeout;
    const { bodyHeaders: l, body: u } = this.buildBody({ options: n }), d = await this.buildHeaders({ options: e, method: s, bodyHeaders: l, retryCount: r });
    return { req: {
      method: s,
      headers: d,
      ...n.signal && { signal: n.signal },
      ...globalThis.ReadableStream && u instanceof globalThis.ReadableStream && { duplex: "half" },
      ...u && { body: u },
      ...this.fetchOptions ?? {},
      ...n.fetchOptions ?? {}
    }, url: c, timeout: n.timeout };
  }
  async buildHeaders({ options: e, method: r, bodyHeaders: n, retryCount: s }) {
    let a = {};
    this.idempotencyHeader && r !== "get" && (e.idempotencyKey || (e.idempotencyKey = this.defaultIdempotencyKey()), a[this.idempotencyHeader] = e.idempotencyKey);
    const o = Y([
      a,
      {
        Accept: "application/json",
        "User-Agent": this.getUserAgent(),
        "X-Stainless-Retry-Count": String(s),
        ...e.timeout ? { "X-Stainless-Timeout": String(Math.trunc(e.timeout / 1e3)) } : {},
        ...eF(),
        "OpenAI-Organization": this.organization,
        "OpenAI-Project": this.project
      },
      await this.authHeaders(e),
      this._options.defaultHeaders,
      n,
      e.headers
    ]);
    return this.validateHeaders(o), o.values;
  }
  buildBody({ options: { body: e, headers: r } }) {
    if (!e)
      return { bodyHeaders: void 0, body: void 0 };
    const n = Y([r]);
    return (
      // Pass raw type verbatim
      ArrayBuffer.isView(e) || e instanceof ArrayBuffer || e instanceof DataView || typeof e == "string" && // Preserve legacy string encoding behavior for now
      n.values.has("content-type") || // `Blob` is superset of `File`
      globalThis.Blob && e instanceof globalThis.Blob || // `FormData` -> `multipart/form-data`
      e instanceof FormData || // `URLSearchParams` -> `application/x-www-form-urlencoded`
      e instanceof URLSearchParams || // Send chunked stream (each chunk has own `length`)
      globalThis.ReadableStream && e instanceof globalThis.ReadableStream ? { bodyHeaders: void 0, body: e } : typeof e == "object" && (Symbol.asyncIterator in e || Symbol.iterator in e && "next" in e && typeof e.next == "function") ? { bodyHeaders: void 0, body: yw(e) } : T(this, yi, "f").call(this, { body: e, headers: n })
    );
  }
}
Eh = be, yi = /* @__PURE__ */ new WeakMap(), xu = /* @__PURE__ */ new WeakSet(), xv = function() {
  return this.baseURL !== "https://api.openai.com/v1";
};
be.OpenAI = Eh;
be.DEFAULT_TIMEOUT = 6e5;
be.OpenAIError = ie;
be.APIError = At;
be.APIConnectionError = bc;
be.APIConnectionTimeoutError = th;
be.APIUserAbortError = Wt;
be.NotFoundError = cw;
be.ConflictError = lw;
be.RateLimitError = dw;
be.BadRequestError = aw;
be.AuthenticationError = ow;
be.InternalServerError = fw;
be.PermissionDeniedError = iw;
be.UnprocessableEntityError = uw;
be.InvalidWebhookSignatureError = aa;
be.toFile = EF;
be.Completions = fv;
be.Chat = uh;
be.Embeddings = mv;
be.Files = yv;
be.Images = Ev;
be.Audio = Ja;
be.Moderations = Rv;
be.Models = Sv;
be.FineTuning = Ts;
be.Graders = wh;
be.VectorStores = Ac;
be.Webhooks = Dv;
be.Beta = As;
be.Batches = sv;
be.Uploads = bh;
be.Responses = Ic;
be.Realtime = kc;
be.Conversations = ph;
be.Evals = gh;
be.Containers = hh;
be.Videos = jv;
class Sh {
  constructor(e, r) {
    le(this, "config");
    le(this, "name");
    this.config = e, this.name = r;
  }
  /**
   * Count tokens in a string (approximate)
   */
  countTokens(e) {
    return Math.ceil(e.length / 4);
  }
  /**
   * Get provider name
   */
  getName() {
    return this.name;
  }
}
class Tg extends Sh {
  constructor(r) {
    super(r, "OpenAI");
    le(this, "client");
    this.client = new be({
      apiKey: r.apiKey,
      organization: r.organization,
      baseURL: r.baseURL
    });
  }
  async complete(r) {
    const n = await this.client.chat.completions.create({
      model: r.model || this.config.model,
      messages: r.messages,
      temperature: r.temperature ?? 0.7,
      max_tokens: r.maxTokens ?? 2e3,
      top_p: r.topP ?? 1
    }), s = n.choices[0], a = n.usage;
    return {
      content: s.message.content || "",
      usage: {
        promptTokens: a.prompt_tokens,
        completionTokens: a.completion_tokens,
        totalTokens: a.total_tokens,
        estimatedCost: this.estimateCost(a.prompt_tokens, a.completion_tokens)
      },
      model: n.model,
      finishReason: s.finish_reason || "stop"
    };
  }
  async stream(r, n) {
    var a, o;
    const s = await this.client.chat.completions.create({
      model: r.model || this.config.model,
      messages: r.messages,
      temperature: r.temperature ?? 0.7,
      max_tokens: r.maxTokens ?? 2e3,
      top_p: r.topP ?? 1,
      stream: !0
    });
    for await (const i of s) {
      const c = (a = i.choices[0]) == null ? void 0 : a.delta, l = (o = i.choices[0]) == null ? void 0 : o.finish_reason;
      c != null && c.content && n({
        content: c.content,
        done: !1,
        finishReason: null
      }), l && n({
        content: "",
        done: !0,
        finishReason: l
      });
    }
  }
  async testConnection() {
    try {
      return await this.client.models.list(), { success: !0 };
    } catch (r) {
      return {
        success: !1,
        error: r.message || "Failed to connect to OpenAI"
      };
    }
  }
  async getAvailableModels() {
    try {
      return (await this.client.models.list()).data.filter((n) => n.id.includes("gpt")).map((n) => n.id).sort();
    } catch {
      return ["gpt-4-turbo", "gpt-4", "gpt-3.5-turbo"];
    }
  }
  estimateCost(r, n) {
    const s = this.config.model;
    let a = 0, o = 0;
    return s.includes("gpt-4-turbo") ? (a = 10 / 1e6, o = 30 / 1e6) : s.includes("gpt-4") ? (a = 30 / 1e6, o = 60 / 1e6) : s.includes("gpt-3.5-turbo") && (a = 0.5 / 1e6, o = 1.5 / 1e6), r * a + n * o;
  }
}
function X(t, e, r, n, s) {
  if (typeof e == "function" ? t !== e || !0 : !e.has(t))
    throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return e.set(t, r), r;
}
function N(t, e, r, n) {
  if (r === "a" && !n)
    throw new TypeError("Private accessor was defined without a getter");
  if (typeof e == "function" ? t !== e || !n : !e.has(t))
    throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return r === "m" ? n : r === "a" ? n.call(t) : n ? n.value : e.get(t);
}
let Lv = function() {
  const { crypto: t } = globalThis;
  if (t != null && t.randomUUID)
    return Lv = t.randomUUID.bind(t), t.randomUUID();
  const e = new Uint8Array(1), r = t ? () => t.getRandomValues(e)[0] : () => Math.random() * 255 & 255;
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (n) => (+n ^ r() & 15 >> +n / 4).toString(16));
};
function Da(t) {
  return typeof t == "object" && t !== null && // Spec-compliant fetch implementations
  ("name" in t && t.name === "AbortError" || // Expo fetch
  "message" in t && String(t.message).includes("FetchRequestCanceledException"));
}
const Lu = (t) => {
  if (t instanceof Error)
    return t;
  if (typeof t == "object" && t !== null) {
    try {
      if (Object.prototype.toString.call(t) === "[object Error]") {
        const e = new Error(t.message, t.cause ? { cause: t.cause } : {});
        return t.stack && (e.stack = t.stack), t.cause && !e.cause && (e.cause = t.cause), t.name && (e.name = t.name), e;
      }
    } catch {
    }
    try {
      return new Error(JSON.stringify(t));
    } catch {
    }
  }
  return new Error(t);
};
class pe extends Error {
}
class _t extends pe {
  constructor(e, r, n, s) {
    super(`${_t.makeMessage(e, r, n)}`), this.status = e, this.headers = s, this.requestID = s == null ? void 0 : s.get("request-id"), this.error = r;
  }
  static makeMessage(e, r, n) {
    const s = r != null && r.message ? typeof r.message == "string" ? r.message : JSON.stringify(r.message) : r ? JSON.stringify(r) : n;
    return e && s ? `${e} ${s}` : e ? `${e} status code (no body)` : s || "(no status code or body)";
  }
  static generate(e, r, n, s) {
    if (!e || !s)
      return new Tc({ message: n, cause: Lu(r) });
    const a = r;
    return e === 400 ? new zv(e, a, n, s) : e === 401 ? new Uv(e, a, n, s) : e === 403 ? new Vv(e, a, n, s) : e === 404 ? new qv(e, a, n, s) : e === 409 ? new Bv(e, a, n, s) : e === 422 ? new Kv(e, a, n, s) : e === 429 ? new Gv(e, a, n, s) : e >= 500 ? new Wv(e, a, n, s) : new _t(e, a, n, s);
  }
}
class ar extends _t {
  constructor({ message: e } = {}) {
    super(void 0, void 0, e || "Request was aborted.", void 0);
  }
}
class Tc extends _t {
  constructor({ message: e, cause: r }) {
    super(void 0, void 0, e || "Connection error.", void 0), r && (this.cause = r);
  }
}
class Fv extends Tc {
  constructor({ message: e } = {}) {
    super({ message: e ?? "Request timed out." });
  }
}
class zv extends _t {
}
class Uv extends _t {
}
class Vv extends _t {
}
class qv extends _t {
}
class Bv extends _t {
}
class Kv extends _t {
}
class Gv extends _t {
}
class Wv extends _t {
}
const ZF = /^[a-z][a-z0-9+.-]*:/i, JF = (t) => ZF.test(t);
let Fu = (t) => (Fu = Array.isArray, Fu(t)), Ng = Fu;
function zu(t) {
  return typeof t != "object" ? {} : t ?? {};
}
function XF(t) {
  if (!t)
    return !0;
  for (const e in t)
    return !1;
  return !0;
}
function YF(t, e) {
  return Object.prototype.hasOwnProperty.call(t, e);
}
const QF = (t, e) => {
  if (typeof e != "number" || !Number.isInteger(e))
    throw new pe(`${t} must be an integer`);
  if (e < 0)
    throw new pe(`${t} must be a positive integer`);
  return e;
}, Hv = (t) => {
  try {
    return JSON.parse(t);
  } catch {
    return;
  }
}, ez = (t) => new Promise((e) => setTimeout(e, t)), ts = "0.71.2", tz = () => (
  // @ts-ignore
  typeof window < "u" && // @ts-ignore
  typeof window.document < "u" && // @ts-ignore
  typeof navigator < "u"
);
function rz() {
  return typeof Deno < "u" && Deno.build != null ? "deno" : typeof EdgeRuntime < "u" ? "edge" : Object.prototype.toString.call(typeof globalThis.process < "u" ? globalThis.process : 0) === "[object process]" ? "node" : "unknown";
}
const nz = () => {
  var r;
  const t = rz();
  if (t === "deno")
    return {
      "X-Stainless-Lang": "js",
      "X-Stainless-Package-Version": ts,
      "X-Stainless-OS": jg(Deno.build.os),
      "X-Stainless-Arch": Cg(Deno.build.arch),
      "X-Stainless-Runtime": "deno",
      "X-Stainless-Runtime-Version": typeof Deno.version == "string" ? Deno.version : ((r = Deno.version) == null ? void 0 : r.deno) ?? "unknown"
    };
  if (typeof EdgeRuntime < "u")
    return {
      "X-Stainless-Lang": "js",
      "X-Stainless-Package-Version": ts,
      "X-Stainless-OS": "Unknown",
      "X-Stainless-Arch": `other:${EdgeRuntime}`,
      "X-Stainless-Runtime": "edge",
      "X-Stainless-Runtime-Version": globalThis.process.version
    };
  if (t === "node")
    return {
      "X-Stainless-Lang": "js",
      "X-Stainless-Package-Version": ts,
      "X-Stainless-OS": jg(globalThis.process.platform ?? "unknown"),
      "X-Stainless-Arch": Cg(globalThis.process.arch ?? "unknown"),
      "X-Stainless-Runtime": "node",
      "X-Stainless-Runtime-Version": globalThis.process.version ?? "unknown"
    };
  const e = sz();
  return e ? {
    "X-Stainless-Lang": "js",
    "X-Stainless-Package-Version": ts,
    "X-Stainless-OS": "Unknown",
    "X-Stainless-Arch": "unknown",
    "X-Stainless-Runtime": `browser:${e.browser}`,
    "X-Stainless-Runtime-Version": e.version
  } : {
    "X-Stainless-Lang": "js",
    "X-Stainless-Package-Version": ts,
    "X-Stainless-OS": "Unknown",
    "X-Stainless-Arch": "unknown",
    "X-Stainless-Runtime": "unknown",
    "X-Stainless-Runtime-Version": "unknown"
  };
};
function sz() {
  if (typeof navigator > "u" || !navigator)
    return null;
  const t = [
    { key: "edge", pattern: /Edge(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "ie", pattern: /MSIE(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "ie", pattern: /Trident(?:.*rv\:(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "chrome", pattern: /Chrome(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "firefox", pattern: /Firefox(?:\W+(\d+)\.(\d+)(?:\.(\d+))?)?/ },
    { key: "safari", pattern: /(?:Version\W+(\d+)\.(\d+)(?:\.(\d+))?)?(?:\W+Mobile\S*)?\W+Safari/ }
  ];
  for (const { key: e, pattern: r } of t) {
    const n = r.exec(navigator.userAgent);
    if (n) {
      const s = n[1] || 0, a = n[2] || 0, o = n[3] || 0;
      return { browser: e, version: `${s}.${a}.${o}` };
    }
  }
  return null;
}
const Cg = (t) => t === "x32" ? "x32" : t === "x86_64" || t === "x64" ? "x64" : t === "arm" ? "arm" : t === "aarch64" || t === "arm64" ? "arm64" : t ? `other:${t}` : "unknown", jg = (t) => (t = t.toLowerCase(), t.includes("ios") ? "iOS" : t === "android" ? "Android" : t === "darwin" ? "MacOS" : t === "win32" ? "Windows" : t === "freebsd" ? "FreeBSD" : t === "openbsd" ? "OpenBSD" : t === "linux" ? "Linux" : t ? `Other:${t}` : "Unknown");
let Mg;
const az = () => Mg ?? (Mg = nz());
function oz() {
  if (typeof fetch < "u")
    return fetch;
  throw new Error("`fetch` is not defined as a global; Either pass `fetch` to the client, `new Anthropic({ fetch })` or polyfill the global, `globalThis.fetch = fetch`");
}
function Zv(...t) {
  const e = globalThis.ReadableStream;
  if (typeof e > "u")
    throw new Error("`ReadableStream` is not defined as a global; You will need to polyfill it, `globalThis.ReadableStream = ReadableStream`");
  return new e(...t);
}
function Jv(t) {
  let e = Symbol.asyncIterator in t ? t[Symbol.asyncIterator]() : t[Symbol.iterator]();
  return Zv({
    start() {
    },
    async pull(r) {
      const { done: n, value: s } = await e.next();
      n ? r.close() : r.enqueue(s);
    },
    async cancel() {
      var r;
      await ((r = e.return) == null ? void 0 : r.call(e));
    }
  });
}
function Rh(t) {
  if (t[Symbol.asyncIterator])
    return t;
  const e = t.getReader();
  return {
    async next() {
      try {
        const r = await e.read();
        return r != null && r.done && e.releaseLock(), r;
      } catch (r) {
        throw e.releaseLock(), r;
      }
    },
    async return() {
      const r = e.cancel();
      return e.releaseLock(), await r, { done: !0, value: void 0 };
    },
    [Symbol.asyncIterator]() {
      return this;
    }
  };
}
async function iz(t) {
  var n, s;
  if (t === null || typeof t != "object")
    return;
  if (t[Symbol.asyncIterator]) {
    await ((s = (n = t[Symbol.asyncIterator]()).return) == null ? void 0 : s.call(n));
    return;
  }
  const e = t.getReader(), r = e.cancel();
  e.releaseLock(), await r;
}
const cz = ({ headers: t, body: e }) => ({
  bodyHeaders: {
    "content-type": "application/json"
  },
  body: JSON.stringify(e)
});
function lz(t) {
  let e = 0;
  for (const s of t)
    e += s.length;
  const r = new Uint8Array(e);
  let n = 0;
  for (const s of t)
    r.set(s, n), n += s.length;
  return r;
}
let Dg;
function Ph(t) {
  let e;
  return (Dg ?? (e = new globalThis.TextEncoder(), Dg = e.encode.bind(e)))(t);
}
let xg;
function Lg(t) {
  let e;
  return (xg ?? (e = new globalThis.TextDecoder(), xg = e.decode.bind(e)))(t);
}
var xt, Lt;
class Xa {
  constructor() {
    xt.set(this, void 0), Lt.set(this, void 0), X(this, xt, new Uint8Array()), X(this, Lt, null);
  }
  decode(e) {
    if (e == null)
      return [];
    const r = e instanceof ArrayBuffer ? new Uint8Array(e) : typeof e == "string" ? Ph(e) : e;
    X(this, xt, lz([N(this, xt, "f"), r]));
    const n = [];
    let s;
    for (; (s = uz(N(this, xt, "f"), N(this, Lt, "f"))) != null; ) {
      if (s.carriage && N(this, Lt, "f") == null) {
        X(this, Lt, s.index);
        continue;
      }
      if (N(this, Lt, "f") != null && (s.index !== N(this, Lt, "f") + 1 || s.carriage)) {
        n.push(Lg(N(this, xt, "f").subarray(0, N(this, Lt, "f") - 1))), X(this, xt, N(this, xt, "f").subarray(N(this, Lt, "f"))), X(this, Lt, null);
        continue;
      }
      const a = N(this, Lt, "f") !== null ? s.preceding - 1 : s.preceding, o = Lg(N(this, xt, "f").subarray(0, a));
      n.push(o), X(this, xt, N(this, xt, "f").subarray(s.index)), X(this, Lt, null);
    }
    return n;
  }
  flush() {
    return N(this, xt, "f").length ? this.decode(`
`) : [];
  }
}
xt = /* @__PURE__ */ new WeakMap(), Lt = /* @__PURE__ */ new WeakMap();
Xa.NEWLINE_CHARS = /* @__PURE__ */ new Set([`
`, "\r"]);
Xa.NEWLINE_REGEXP = /\r\n|[\n\r]/g;
function uz(t, e) {
  for (let s = e ?? 0; s < t.length; s++) {
    if (t[s] === 10)
      return { preceding: s, index: s + 1, carriage: !1 };
    if (t[s] === 13)
      return { preceding: s, index: s + 1, carriage: !0 };
  }
  return null;
}
function dz(t) {
  for (let n = 0; n < t.length - 1; n++) {
    if (t[n] === 10 && t[n + 1] === 10 || t[n] === 13 && t[n + 1] === 13)
      return n + 2;
    if (t[n] === 13 && t[n + 1] === 10 && n + 3 < t.length && t[n + 2] === 13 && t[n + 3] === 10)
      return n + 4;
  }
  return -1;
}
const Gi = {
  off: 0,
  error: 200,
  warn: 300,
  info: 400,
  debug: 500
}, Fg = (t, e, r) => {
  if (t) {
    if (YF(Gi, t))
      return t;
    vt(r).warn(`${e} was set to ${JSON.stringify(t)}, expected one of ${JSON.stringify(Object.keys(Gi))}`);
  }
};
function ma() {
}
function Do(t, e, r) {
  return !e || Gi[t] > Gi[r] ? ma : e[t].bind(e);
}
const fz = {
  error: ma,
  warn: ma,
  info: ma,
  debug: ma
};
let zg = /* @__PURE__ */ new WeakMap();
function vt(t) {
  const e = t.logger, r = t.logLevel ?? "off";
  if (!e)
    return fz;
  const n = zg.get(e);
  if (n && n[0] === r)
    return n[1];
  const s = {
    error: Do("error", e, r),
    warn: Do("warn", e, r),
    info: Do("info", e, r),
    debug: Do("debug", e, r)
  };
  return zg.set(e, [r, s]), s;
}
const $n = (t) => (t.options && (t.options = { ...t.options }, delete t.options.headers), t.headers && (t.headers = Object.fromEntries((t.headers instanceof Headers ? [...t.headers] : Object.entries(t.headers)).map(([e, r]) => [
  e,
  e.toLowerCase() === "x-api-key" || e.toLowerCase() === "authorization" || e.toLowerCase() === "cookie" || e.toLowerCase() === "set-cookie" ? "***" : r
]))), "retryOfRequestLogID" in t && (t.retryOfRequestLogID && (t.retryOf = t.retryOfRequestLogID), delete t.retryOfRequestLogID), t);
var Us;
class $r {
  constructor(e, r, n) {
    this.iterator = e, Us.set(this, void 0), this.controller = r, X(this, Us, n);
  }
  static fromSSEResponse(e, r, n) {
    let s = !1;
    const a = n ? vt(n) : console;
    async function* o() {
      if (s)
        throw new pe("Cannot iterate over a consumed stream, use `.tee()` to split the stream.");
      s = !0;
      let i = !1;
      try {
        for await (const c of hz(e, r)) {
          if (c.event === "completion")
            try {
              yield JSON.parse(c.data);
            } catch (l) {
              throw a.error("Could not parse message into JSON:", c.data), a.error("From chunk:", c.raw), l;
            }
          if (c.event === "message_start" || c.event === "message_delta" || c.event === "message_stop" || c.event === "content_block_start" || c.event === "content_block_delta" || c.event === "content_block_stop")
            try {
              yield JSON.parse(c.data);
            } catch (l) {
              throw a.error("Could not parse message into JSON:", c.data), a.error("From chunk:", c.raw), l;
            }
          if (c.event !== "ping" && c.event === "error")
            throw new _t(void 0, Hv(c.data) ?? c.data, void 0, e.headers);
        }
        i = !0;
      } catch (c) {
        if (Da(c))
          return;
        throw c;
      } finally {
        i || r.abort();
      }
    }
    return new $r(o, r, n);
  }
  /**
   * Generates a Stream from a newline-separated ReadableStream
   * where each item is a JSON value.
   */
  static fromReadableStream(e, r, n) {
    let s = !1;
    async function* a() {
      const i = new Xa(), c = Rh(e);
      for await (const l of c)
        for (const u of i.decode(l))
          yield u;
      for (const l of i.flush())
        yield l;
    }
    async function* o() {
      if (s)
        throw new pe("Cannot iterate over a consumed stream, use `.tee()` to split the stream.");
      s = !0;
      let i = !1;
      try {
        for await (const c of a())
          i || c && (yield JSON.parse(c));
        i = !0;
      } catch (c) {
        if (Da(c))
          return;
        throw c;
      } finally {
        i || r.abort();
      }
    }
    return new $r(o, r, n);
  }
  [(Us = /* @__PURE__ */ new WeakMap(), Symbol.asyncIterator)]() {
    return this.iterator();
  }
  /**
   * Splits the stream into two streams which can be
   * independently read from at different speeds.
   */
  tee() {
    const e = [], r = [], n = this.iterator(), s = (a) => ({
      next: () => {
        if (a.length === 0) {
          const o = n.next();
          e.push(o), r.push(o);
        }
        return a.shift();
      }
    });
    return [
      new $r(() => s(e), this.controller, N(this, Us, "f")),
      new $r(() => s(r), this.controller, N(this, Us, "f"))
    ];
  }
  /**
   * Converts this stream to a newline-separated ReadableStream of
   * JSON stringified values in the stream
   * which can be turned back into a Stream with `Stream.fromReadableStream()`.
   */
  toReadableStream() {
    const e = this;
    let r;
    return Zv({
      async start() {
        r = e[Symbol.asyncIterator]();
      },
      async pull(n) {
        try {
          const { value: s, done: a } = await r.next();
          if (a)
            return n.close();
          const o = Ph(JSON.stringify(s) + `
`);
          n.enqueue(o);
        } catch (s) {
          n.error(s);
        }
      },
      async cancel() {
        var n;
        await ((n = r.return) == null ? void 0 : n.call(r));
      }
    });
  }
}
async function* hz(t, e) {
  if (!t.body)
    throw e.abort(), typeof globalThis.navigator < "u" && globalThis.navigator.product === "ReactNative" ? new pe("The default react-native fetch implementation does not support streaming. Please use expo/fetch: https://docs.expo.dev/versions/latest/sdk/expo/#expofetch-api") : new pe("Attempted to iterate over a response with no body");
  const r = new mz(), n = new Xa(), s = Rh(t.body);
  for await (const a of pz(s))
    for (const o of n.decode(a)) {
      const i = r.decode(o);
      i && (yield i);
    }
  for (const a of n.flush()) {
    const o = r.decode(a);
    o && (yield o);
  }
}
async function* pz(t) {
  let e = new Uint8Array();
  for await (const r of t) {
    if (r == null)
      continue;
    const n = r instanceof ArrayBuffer ? new Uint8Array(r) : typeof r == "string" ? Ph(r) : r;
    let s = new Uint8Array(e.length + n.length);
    s.set(e), s.set(n, e.length), e = s;
    let a;
    for (; (a = dz(e)) !== -1; )
      yield e.slice(0, a), e = e.slice(a);
  }
  e.length > 0 && (yield e);
}
class mz {
  constructor() {
    this.event = null, this.data = [], this.chunks = [];
  }
  decode(e) {
    if (e.endsWith("\r") && (e = e.substring(0, e.length - 1)), !e) {
      if (!this.event && !this.data.length)
        return null;
      const a = {
        event: this.event,
        data: this.data.join(`
`),
        raw: this.chunks
      };
      return this.event = null, this.data = [], this.chunks = [], a;
    }
    if (this.chunks.push(e), e.startsWith(":"))
      return null;
    let [r, n, s] = gz(e, ":");
    return s.startsWith(" ") && (s = s.substring(1)), r === "event" ? this.event = s : r === "data" && this.data.push(s), null;
  }
}
function gz(t, e) {
  const r = t.indexOf(e);
  return r !== -1 ? [t.substring(0, r), e, t.substring(r + e.length)] : [t, "", ""];
}
async function Xv(t, e) {
  const { response: r, requestLogID: n, retryOfRequestLogID: s, startTime: a } = e, o = await (async () => {
    var d;
    if (e.options.stream)
      return vt(t).debug("response", r.status, r.url, r.headers, r.body), e.options.__streamClass ? e.options.__streamClass.fromSSEResponse(r, e.controller) : $r.fromSSEResponse(r, e.controller);
    if (r.status === 204)
      return null;
    if (e.options.__binaryResponse)
      return r;
    const i = r.headers.get("content-type"), c = (d = i == null ? void 0 : i.split(";")[0]) == null ? void 0 : d.trim();
    if ((c == null ? void 0 : c.includes("application/json")) || (c == null ? void 0 : c.endsWith("+json"))) {
      const p = await r.json();
      return Yv(p, r);
    }
    return await r.text();
  })();
  return vt(t).debug(`[${n}] response parsed`, $n({
    retryOfRequestLogID: s,
    url: r.url,
    status: r.status,
    body: o,
    durationMs: Date.now() - a
  })), o;
}
function Yv(t, e) {
  return !t || typeof t != "object" || Array.isArray(t) ? t : Object.defineProperty(t, "_request_id", {
    value: e.headers.get("request-id"),
    enumerable: !1
  });
}
var ga;
class Nc extends Promise {
  constructor(e, r, n = Xv) {
    super((s) => {
      s(null);
    }), this.responsePromise = r, this.parseResponse = n, ga.set(this, void 0), X(this, ga, e);
  }
  _thenUnwrap(e) {
    return new Nc(N(this, ga, "f"), this.responsePromise, async (r, n) => Yv(e(await this.parseResponse(r, n), n), n.response));
  }
  /**
   * Gets the raw `Response` instance instead of parsing the response
   * data.
   *
   * If you want to parse the response body but still get the `Response`
   * instance, you can use {@link withResponse()}.
   *
   * 👋 Getting the wrong TypeScript type for `Response`?
   * Try setting `"moduleResolution": "NodeNext"` or add `"lib": ["DOM"]`
   * to your `tsconfig.json`.
   */
  asResponse() {
    return this.responsePromise.then((e) => e.response);
  }
  /**
   * Gets the parsed response data, the raw `Response` instance and the ID of the request,
   * returned via the `request-id` header which is useful for debugging requests and resporting
   * issues to Anthropic.
   *
   * If you just want to get the raw `Response` instance without parsing it,
   * you can use {@link asResponse()}.
   *
   * 👋 Getting the wrong TypeScript type for `Response`?
   * Try setting `"moduleResolution": "NodeNext"` or add `"lib": ["DOM"]`
   * to your `tsconfig.json`.
   */
  async withResponse() {
    const [e, r] = await Promise.all([this.parse(), this.asResponse()]);
    return { data: e, response: r, request_id: r.headers.get("request-id") };
  }
  parse() {
    return this.parsedPromise || (this.parsedPromise = this.responsePromise.then((e) => this.parseResponse(N(this, ga, "f"), e))), this.parsedPromise;
  }
  then(e, r) {
    return this.parse().then(e, r);
  }
  catch(e) {
    return this.parse().catch(e);
  }
  finally(e) {
    return this.parse().finally(e);
  }
}
ga = /* @__PURE__ */ new WeakMap();
var xo;
class Qv {
  constructor(e, r, n, s) {
    xo.set(this, void 0), X(this, xo, e), this.options = s, this.response = r, this.body = n;
  }
  hasNextPage() {
    return this.getPaginatedItems().length ? this.nextPageRequestOptions() != null : !1;
  }
  async getNextPage() {
    const e = this.nextPageRequestOptions();
    if (!e)
      throw new pe("No next page expected; please check `.hasNextPage()` before calling `.getNextPage()`.");
    return await N(this, xo, "f").requestAPIList(this.constructor, e);
  }
  async *iterPages() {
    let e = this;
    for (yield e; e.hasNextPage(); )
      e = await e.getNextPage(), yield e;
  }
  async *[(xo = /* @__PURE__ */ new WeakMap(), Symbol.asyncIterator)]() {
    for await (const e of this.iterPages())
      for (const r of e.getPaginatedItems())
        yield r;
  }
}
class yz extends Nc {
  constructor(e, r, n) {
    super(e, r, async (s, a) => new n(s, a.response, await Xv(s, a), a.options));
  }
  /**
   * Allow auto-paginating iteration on an unawaited list call, eg:
   *
   *    for await (const item of client.items.list()) {
   *      console.log(item)
   *    }
   */
  async *[Symbol.asyncIterator]() {
    const e = await this;
    for await (const r of e)
      yield r;
  }
}
class Ya extends Qv {
  constructor(e, r, n, s) {
    super(e, r, n, s), this.data = n.data || [], this.has_more = n.has_more || !1, this.first_id = n.first_id || null, this.last_id = n.last_id || null;
  }
  getPaginatedItems() {
    return this.data ?? [];
  }
  hasNextPage() {
    return this.has_more === !1 ? !1 : super.hasNextPage();
  }
  nextPageRequestOptions() {
    var r;
    if ((r = this.options.query) != null && r.before_id) {
      const n = this.first_id;
      return n ? {
        ...this.options,
        query: {
          ...zu(this.options.query),
          before_id: n
        }
      } : null;
    }
    const e = this.last_id;
    return e ? {
      ...this.options,
      query: {
        ...zu(this.options.query),
        after_id: e
      }
    } : null;
  }
}
class e0 extends Qv {
  constructor(e, r, n, s) {
    super(e, r, n, s), this.data = n.data || [], this.has_more = n.has_more || !1, this.next_page = n.next_page || null;
  }
  getPaginatedItems() {
    return this.data ?? [];
  }
  hasNextPage() {
    return this.has_more === !1 ? !1 : super.hasNextPage();
  }
  nextPageRequestOptions() {
    const e = this.next_page;
    return e ? {
      ...this.options,
      query: {
        ...zu(this.options.query),
        page: e
      }
    } : null;
  }
}
const t0 = () => {
  var t;
  if (typeof File > "u") {
    const { process: e } = globalThis, r = typeof ((t = e == null ? void 0 : e.versions) == null ? void 0 : t.node) == "string" && parseInt(e.versions.node.split(".")) < 20;
    throw new Error("`File` is not defined as a global, which is required for file uploads." + (r ? " Update to Node 20 LTS or newer, or set `globalThis.File` to `import('node:buffer').File`." : ""));
  }
};
function hs(t, e, r) {
  return t0(), new File(t, e ?? "unknown_file", r);
}
function _i(t) {
  return (typeof t == "object" && t !== null && ("name" in t && t.name && String(t.name) || "url" in t && t.url && String(t.url) || "filename" in t && t.filename && String(t.filename) || "path" in t && t.path && String(t.path)) || "").split(/[\\/]/).pop() || void 0;
}
const r0 = (t) => t != null && typeof t == "object" && typeof t[Symbol.asyncIterator] == "function", Oh = async (t, e) => ({ ...t, body: await $z(t.body, e) }), Ug = /* @__PURE__ */ new WeakMap();
function _z(t) {
  const e = typeof t == "function" ? t : t.fetch, r = Ug.get(e);
  if (r)
    return r;
  const n = (async () => {
    try {
      const s = "Response" in e ? e.Response : (await e("data:,")).constructor, a = new FormData();
      return a.toString() !== await new s(a).text();
    } catch {
      return !0;
    }
  })();
  return Ug.set(e, n), n;
}
const $z = async (t, e) => {
  if (!await _z(e))
    throw new TypeError("The provided fetch function does not support file uploads with the current global FormData class.");
  const r = new FormData();
  return await Promise.all(Object.entries(t || {}).map(([n, s]) => Uu(r, n, s))), r;
}, wz = (t) => t instanceof Blob && "name" in t, Uu = async (t, e, r) => {
  if (r !== void 0) {
    if (r == null)
      throw new TypeError(`Received null for "${e}"; to pass null in FormData, you must use the string 'null'`);
    if (typeof r == "string" || typeof r == "number" || typeof r == "boolean")
      t.append(e, String(r));
    else if (r instanceof Response) {
      let n = {};
      const s = r.headers.get("Content-Type");
      s && (n = { type: s }), t.append(e, hs([await r.blob()], _i(r), n));
    } else if (r0(r))
      t.append(e, hs([await new Response(Jv(r)).blob()], _i(r)));
    else if (wz(r))
      t.append(e, hs([r], _i(r), { type: r.type }));
    else if (Array.isArray(r))
      await Promise.all(r.map((n) => Uu(t, e + "[]", n)));
    else if (typeof r == "object")
      await Promise.all(Object.entries(r).map(([n, s]) => Uu(t, `${e}[${n}]`, s)));
    else
      throw new TypeError(`Invalid value given to form, expected a string, number, boolean, object, Array, File or Blob but got ${r} instead`);
  }
}, n0 = (t) => t != null && typeof t == "object" && typeof t.size == "number" && typeof t.type == "string" && typeof t.text == "function" && typeof t.slice == "function" && typeof t.arrayBuffer == "function", vz = (t) => t != null && typeof t == "object" && typeof t.name == "string" && typeof t.lastModified == "number" && n0(t), bz = (t) => t != null && typeof t == "object" && typeof t.url == "string" && typeof t.blob == "function";
async function Ez(t, e, r) {
  if (t0(), t = await t, e || (e = _i(t)), vz(t))
    return t instanceof File && e == null && r == null ? t : hs([await t.arrayBuffer()], e ?? t.name, {
      type: t.type,
      lastModified: t.lastModified,
      ...r
    });
  if (bz(t)) {
    const s = await t.blob();
    return e || (e = new URL(t.url).pathname.split(/[\\/]/).pop()), hs(await Vu(s), e, r);
  }
  const n = await Vu(t);
  if (!(r != null && r.type)) {
    const s = n.find((a) => typeof a == "object" && "type" in a && a.type);
    typeof s == "string" && (r = { ...r, type: s });
  }
  return hs(n, e, r);
}
async function Vu(t) {
  var r;
  let e = [];
  if (typeof t == "string" || ArrayBuffer.isView(t) || // includes Uint8Array, Buffer, etc.
  t instanceof ArrayBuffer)
    e.push(t);
  else if (n0(t))
    e.push(t instanceof Blob ? t : await t.arrayBuffer());
  else if (r0(t))
    for await (const n of t)
      e.push(...await Vu(n));
  else {
    const n = (r = t == null ? void 0 : t.constructor) == null ? void 0 : r.name;
    throw new Error(`Unexpected data type: ${typeof t}${n ? `; constructor: ${n}` : ""}${Sz(t)}`);
  }
  return e;
}
function Sz(t) {
  return typeof t != "object" || t === null ? "" : `; props: [${Object.getOwnPropertyNames(t).map((r) => `"${r}"`).join(", ")}]`;
}
class lr {
  constructor(e) {
    this._client = e;
  }
}
const s0 = Symbol.for("brand.privateNullableHeaders");
function* Rz(t) {
  if (!t)
    return;
  if (s0 in t) {
    const { values: n, nulls: s } = t;
    yield* n.entries();
    for (const a of s)
      yield [a, null];
    return;
  }
  let e = !1, r;
  t instanceof Headers ? r = t.entries() : Ng(t) ? r = t : (e = !0, r = Object.entries(t ?? {}));
  for (let n of r) {
    const s = n[0];
    if (typeof s != "string")
      throw new TypeError("expected header name to be a string");
    const a = Ng(n[1]) ? n[1] : [n[1]];
    let o = !1;
    for (const i of a)
      i !== void 0 && (e && !o && (o = !0, yield [s, null]), yield [s, i]);
  }
}
const Pe = (t) => {
  const e = new Headers(), r = /* @__PURE__ */ new Set();
  for (const n of t) {
    const s = /* @__PURE__ */ new Set();
    for (const [a, o] of Rz(n)) {
      const i = a.toLowerCase();
      s.has(i) || (e.delete(a), s.add(i)), o === null ? (e.delete(a), r.add(i)) : (e.append(a, o), r.delete(i));
    }
  }
  return { [s0]: !0, values: e, nulls: r };
};
function a0(t) {
  return t.replace(/[^A-Za-z0-9\-._~!$&'()*+,;=:@]+/g, encodeURIComponent);
}
const Vg = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.create(null)), Pz = (t = a0) => function(r, ...n) {
  if (r.length === 1)
    return r[0];
  let s = !1;
  const a = [], o = r.reduce((u, d, p) => {
    var y;
    /[?#]/.test(d) && (s = !0);
    const h = n[p];
    let _ = (s ? encodeURIComponent : t)("" + h);
    return p !== n.length && (h == null || typeof h == "object" && // handle values from other realms
    h.toString === ((y = Object.getPrototypeOf(Object.getPrototypeOf(h.hasOwnProperty ?? Vg) ?? Vg)) == null ? void 0 : y.toString)) && (_ = h + "", a.push({
      start: u.length + d.length,
      length: _.length,
      error: `Value of type ${Object.prototype.toString.call(h).slice(8, -1)} is not a valid path parameter`
    })), u + d + (p === n.length ? "" : _);
  }, ""), i = o.split(/[?#]/, 1)[0], c = new RegExp("(?<=^|\\/)(?:\\.|%2e){1,2}(?=\\/|$)", "gi");
  let l;
  for (; (l = c.exec(i)) !== null; )
    a.push({
      start: l.index,
      length: l[0].length,
      error: `Value "${l[0]}" can't be safely passed as a path parameter`
    });
  if (a.sort((u, d) => u.start - d.start), a.length > 0) {
    let u = 0;
    const d = a.reduce((p, h) => {
      const _ = " ".repeat(h.start - u), y = "^".repeat(h.length);
      return u = h.start + h.length, p + _ + y;
    }, "");
    throw new pe(`Path parameters result in path with invalid segments:
${a.map((p) => p.error).join(`
`)}
${o}
${d}`);
  }
  return o;
}, ct = /* @__PURE__ */ Pz(a0);
class o0 extends lr {
  /**
   * List Files
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const fileMetadata of client.beta.files.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    const { betas: n, ...s } = e ?? {};
    return this._client.getAPIList("/v1/files", Ya, {
      query: s,
      ...r,
      headers: Pe([
        { "anthropic-beta": [...n ?? [], "files-api-2025-04-14"].toString() },
        r == null ? void 0 : r.headers
      ])
    });
  }
  /**
   * Delete File
   *
   * @example
   * ```ts
   * const deletedFile = await client.beta.files.delete(
   *   'file_id',
   * );
   * ```
   */
  delete(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.delete(ct`/v1/files/${e}`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "files-api-2025-04-14"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * Download File
   *
   * @example
   * ```ts
   * const response = await client.beta.files.download(
   *   'file_id',
   * );
   *
   * const content = await response.blob();
   * console.log(content);
   * ```
   */
  download(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.get(ct`/v1/files/${e}/content`, {
      ...n,
      headers: Pe([
        {
          "anthropic-beta": [...s ?? [], "files-api-2025-04-14"].toString(),
          Accept: "application/binary"
        },
        n == null ? void 0 : n.headers
      ]),
      __binaryResponse: !0
    });
  }
  /**
   * Get File Metadata
   *
   * @example
   * ```ts
   * const fileMetadata =
   *   await client.beta.files.retrieveMetadata('file_id');
   * ```
   */
  retrieveMetadata(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.get(ct`/v1/files/${e}`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "files-api-2025-04-14"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * Upload File
   *
   * @example
   * ```ts
   * const fileMetadata = await client.beta.files.upload({
   *   file: fs.createReadStream('path/to/file'),
   * });
   * ```
   */
  upload(e, r) {
    const { betas: n, ...s } = e;
    return this._client.post("/v1/files", Oh({
      body: s,
      ...r,
      headers: Pe([
        { "anthropic-beta": [...n ?? [], "files-api-2025-04-14"].toString() },
        r == null ? void 0 : r.headers
      ])
    }, this._client));
  }
}
let i0 = class extends lr {
  /**
   * Get a specific model.
   *
   * The Models API response can be used to determine information about a specific
   * model or resolve a model alias to a model ID.
   *
   * @example
   * ```ts
   * const betaModelInfo = await client.beta.models.retrieve(
   *   'model_id',
   * );
   * ```
   */
  retrieve(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.get(ct`/v1/models/${e}?beta=true`, {
      ...n,
      headers: Pe([
        { ...(s == null ? void 0 : s.toString()) != null ? { "anthropic-beta": s == null ? void 0 : s.toString() } : void 0 },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * List available models.
   *
   * The Models API response can be used to determine which models are available for
   * use in the API. More recently released models are listed first.
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const betaModelInfo of client.beta.models.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    const { betas: n, ...s } = e ?? {};
    return this._client.getAPIList("/v1/models?beta=true", Ya, {
      query: s,
      ...r,
      headers: Pe([
        { ...(n == null ? void 0 : n.toString()) != null ? { "anthropic-beta": n == null ? void 0 : n.toString() } : void 0 },
        r == null ? void 0 : r.headers
      ])
    });
  }
};
const c0 = {
  "claude-opus-4-20250514": 8192,
  "claude-opus-4-0": 8192,
  "claude-4-opus-20250514": 8192,
  "anthropic.claude-opus-4-20250514-v1:0": 8192,
  "claude-opus-4@20250514": 8192,
  "claude-opus-4-1-20250805": 8192,
  "anthropic.claude-opus-4-1-20250805-v1:0": 8192,
  "claude-opus-4-1@20250805": 8192
};
function qg(t, e, r) {
  return !e || !("parse" in (e.output_format ?? {})) ? {
    ...t,
    content: t.content.map((n) => {
      if (n.type === "text") {
        const s = Object.defineProperty({ ...n }, "parsed_output", {
          value: null,
          enumerable: !1
        });
        return Object.defineProperty(s, "parsed", {
          get() {
            return r.logger.warn("The `parsed` property on `text` blocks is deprecated, please use `parsed_output` instead."), null;
          },
          enumerable: !1
        });
      }
      return n;
    }),
    parsed_output: null
  } : l0(t, e, r);
}
function l0(t, e, r) {
  let n = null;
  const s = t.content.map((a) => {
    if (a.type === "text") {
      const o = Oz(e, a.text);
      n === null && (n = o);
      const i = Object.defineProperty({ ...a }, "parsed_output", {
        value: o,
        enumerable: !1
      });
      return Object.defineProperty(i, "parsed", {
        get() {
          return r.logger.warn("The `parsed` property on `text` blocks is deprecated, please use `parsed_output` instead."), o;
        },
        enumerable: !1
      });
    }
    return a;
  });
  return {
    ...t,
    content: s,
    parsed_output: n
  };
}
function Oz(t, e) {
  var r;
  if (((r = t.output_format) == null ? void 0 : r.type) !== "json_schema")
    return null;
  try {
    return "parse" in t.output_format ? t.output_format.parse(e) : JSON.parse(e);
  } catch (n) {
    throw new pe(`Failed to parse structured output: ${n}`);
  }
}
const kz = (t) => {
  let e = 0, r = [];
  for (; e < t.length; ) {
    let n = t[e];
    if (n === "\\") {
      e++;
      continue;
    }
    if (n === "{") {
      r.push({
        type: "brace",
        value: "{"
      }), e++;
      continue;
    }
    if (n === "}") {
      r.push({
        type: "brace",
        value: "}"
      }), e++;
      continue;
    }
    if (n === "[") {
      r.push({
        type: "paren",
        value: "["
      }), e++;
      continue;
    }
    if (n === "]") {
      r.push({
        type: "paren",
        value: "]"
      }), e++;
      continue;
    }
    if (n === ":") {
      r.push({
        type: "separator",
        value: ":"
      }), e++;
      continue;
    }
    if (n === ",") {
      r.push({
        type: "delimiter",
        value: ","
      }), e++;
      continue;
    }
    if (n === '"') {
      let i = "", c = !1;
      for (n = t[++e]; n !== '"'; ) {
        if (e === t.length) {
          c = !0;
          break;
        }
        if (n === "\\") {
          if (e++, e === t.length) {
            c = !0;
            break;
          }
          i += n + t[e], n = t[++e];
        } else
          i += n, n = t[++e];
      }
      n = t[++e], c || r.push({
        type: "string",
        value: i
      });
      continue;
    }
    if (n && /\s/.test(n)) {
      e++;
      continue;
    }
    let a = /[0-9]/;
    if (n && a.test(n) || n === "-" || n === ".") {
      let i = "";
      for (n === "-" && (i += n, n = t[++e]); n && a.test(n) || n === "."; )
        i += n, n = t[++e];
      r.push({
        type: "number",
        value: i
      });
      continue;
    }
    let o = /[a-z]/i;
    if (n && o.test(n)) {
      let i = "";
      for (; n && o.test(n) && e !== t.length; )
        i += n, n = t[++e];
      if (i == "true" || i == "false" || i === "null")
        r.push({
          type: "name",
          value: i
        });
      else {
        e++;
        continue;
      }
      continue;
    }
    e++;
  }
  return r;
}, rs = (t) => {
  if (t.length === 0)
    return t;
  let e = t[t.length - 1];
  switch (e.type) {
    case "separator":
      return t = t.slice(0, t.length - 1), rs(t);
    case "number":
      let r = e.value[e.value.length - 1];
      if (r === "." || r === "-")
        return t = t.slice(0, t.length - 1), rs(t);
    case "string":
      let n = t[t.length - 2];
      if ((n == null ? void 0 : n.type) === "delimiter")
        return t = t.slice(0, t.length - 1), rs(t);
      if ((n == null ? void 0 : n.type) === "brace" && n.value === "{")
        return t = t.slice(0, t.length - 1), rs(t);
      break;
    case "delimiter":
      return t = t.slice(0, t.length - 1), rs(t);
  }
  return t;
}, Iz = (t) => {
  let e = [];
  return t.map((r) => {
    r.type === "brace" && (r.value === "{" ? e.push("}") : e.splice(e.lastIndexOf("}"), 1)), r.type === "paren" && (r.value === "[" ? e.push("]") : e.splice(e.lastIndexOf("]"), 1));
  }), e.length > 0 && e.reverse().map((r) => {
    r === "}" ? t.push({
      type: "brace",
      value: "}"
    }) : r === "]" && t.push({
      type: "paren",
      value: "]"
    });
  }), t;
}, Az = (t) => {
  let e = "";
  return t.map((r) => {
    switch (r.type) {
      case "string":
        e += '"' + r.value + '"';
        break;
      default:
        e += r.value;
        break;
    }
  }), e;
}, u0 = (t) => JSON.parse(Az(Iz(rs(kz(t)))));
var Vt, Gr, Wn, Vs, Lo, qs, Bs, Fo, Ks, Or, Gs, zo, Uo, mn, Vo, qo, Ws, Bl, Bg, Bo, Kl, Gl, Wl, Kg;
const Gg = "__json_buf";
function Wg(t) {
  return t.type === "tool_use" || t.type === "server_tool_use" || t.type === "mcp_tool_use";
}
class Wi {
  constructor(e, r) {
    Vt.add(this), this.messages = [], this.receivedMessages = [], Gr.set(this, void 0), Wn.set(this, null), this.controller = new AbortController(), Vs.set(this, void 0), Lo.set(this, () => {
    }), qs.set(this, () => {
    }), Bs.set(this, void 0), Fo.set(this, () => {
    }), Ks.set(this, () => {
    }), Or.set(this, {}), Gs.set(this, !1), zo.set(this, !1), Uo.set(this, !1), mn.set(this, !1), Vo.set(this, void 0), qo.set(this, void 0), Ws.set(this, void 0), Bo.set(this, (n) => {
      if (X(this, zo, !0), Da(n) && (n = new ar()), n instanceof ar)
        return X(this, Uo, !0), this._emit("abort", n);
      if (n instanceof pe)
        return this._emit("error", n);
      if (n instanceof Error) {
        const s = new pe(n.message);
        return s.cause = n, this._emit("error", s);
      }
      return this._emit("error", new pe(String(n)));
    }), X(this, Vs, new Promise((n, s) => {
      X(this, Lo, n, "f"), X(this, qs, s, "f");
    })), X(this, Bs, new Promise((n, s) => {
      X(this, Fo, n, "f"), X(this, Ks, s, "f");
    })), N(this, Vs, "f").catch(() => {
    }), N(this, Bs, "f").catch(() => {
    }), X(this, Wn, e), X(this, Ws, (r == null ? void 0 : r.logger) ?? console);
  }
  get response() {
    return N(this, Vo, "f");
  }
  get request_id() {
    return N(this, qo, "f");
  }
  /**
   * Returns the `MessageStream` data, the raw `Response` instance and the ID of the request,
   * returned vie the `request-id` header which is useful for debugging requests and resporting
   * issues to Anthropic.
   *
   * This is the same as the `APIPromise.withResponse()` method.
   *
   * This method will raise an error if you created the stream using `MessageStream.fromReadableStream`
   * as no `Response` is available.
   */
  async withResponse() {
    X(this, mn, !0);
    const e = await N(this, Vs, "f");
    if (!e)
      throw new Error("Could not resolve a `Response` object");
    return {
      data: this,
      response: e,
      request_id: e.headers.get("request-id")
    };
  }
  /**
   * Intended for use on the frontend, consuming a stream produced with
   * `.toReadableStream()` on the backend.
   *
   * Note that messages sent to the model do not appear in `.on('message')`
   * in this context.
   */
  static fromReadableStream(e) {
    const r = new Wi(null);
    return r._run(() => r._fromReadableStream(e)), r;
  }
  static createMessage(e, r, n, { logger: s } = {}) {
    const a = new Wi(r, { logger: s });
    for (const o of r.messages)
      a._addMessageParam(o);
    return X(a, Wn, { ...r, stream: !0 }), a._run(() => a._createMessage(e, { ...r, stream: !0 }, { ...n, headers: { ...n == null ? void 0 : n.headers, "X-Stainless-Helper-Method": "stream" } })), a;
  }
  _run(e) {
    e().then(() => {
      this._emitFinal(), this._emit("end");
    }, N(this, Bo, "f"));
  }
  _addMessageParam(e) {
    this.messages.push(e);
  }
  _addMessage(e, r = !0) {
    this.receivedMessages.push(e), r && this._emit("message", e);
  }
  async _createMessage(e, r, n) {
    var o;
    const s = n == null ? void 0 : n.signal;
    let a;
    s && (s.aborted && this.controller.abort(), a = this.controller.abort.bind(this.controller), s.addEventListener("abort", a));
    try {
      N(this, Vt, "m", Kl).call(this);
      const { response: i, data: c } = await e.create({ ...r, stream: !0 }, { ...n, signal: this.controller.signal }).withResponse();
      this._connected(i);
      for await (const l of c)
        N(this, Vt, "m", Gl).call(this, l);
      if ((o = c.controller.signal) != null && o.aborted)
        throw new ar();
      N(this, Vt, "m", Wl).call(this);
    } finally {
      s && a && s.removeEventListener("abort", a);
    }
  }
  _connected(e) {
    this.ended || (X(this, Vo, e), X(this, qo, e == null ? void 0 : e.headers.get("request-id")), N(this, Lo, "f").call(this, e), this._emit("connect"));
  }
  get ended() {
    return N(this, Gs, "f");
  }
  get errored() {
    return N(this, zo, "f");
  }
  get aborted() {
    return N(this, Uo, "f");
  }
  abort() {
    this.controller.abort();
  }
  /**
   * Adds the listener function to the end of the listeners array for the event.
   * No checks are made to see if the listener has already been added. Multiple calls passing
   * the same combination of event and listener will result in the listener being added, and
   * called, multiple times.
   * @returns this MessageStream, so that calls can be chained
   */
  on(e, r) {
    return (N(this, Or, "f")[e] || (N(this, Or, "f")[e] = [])).push({ listener: r }), this;
  }
  /**
   * Removes the specified listener from the listener array for the event.
   * off() will remove, at most, one instance of a listener from the listener array. If any single
   * listener has been added multiple times to the listener array for the specified event, then
   * off() must be called multiple times to remove each instance.
   * @returns this MessageStream, so that calls can be chained
   */
  off(e, r) {
    const n = N(this, Or, "f")[e];
    if (!n)
      return this;
    const s = n.findIndex((a) => a.listener === r);
    return s >= 0 && n.splice(s, 1), this;
  }
  /**
   * Adds a one-time listener function for the event. The next time the event is triggered,
   * this listener is removed and then invoked.
   * @returns this MessageStream, so that calls can be chained
   */
  once(e, r) {
    return (N(this, Or, "f")[e] || (N(this, Or, "f")[e] = [])).push({ listener: r, once: !0 }), this;
  }
  /**
   * This is similar to `.once()`, but returns a Promise that resolves the next time
   * the event is triggered, instead of calling a listener callback.
   * @returns a Promise that resolves the next time given event is triggered,
   * or rejects if an error is emitted.  (If you request the 'error' event,
   * returns a promise that resolves with the error).
   *
   * Example:
   *
   *   const message = await stream.emitted('message') // rejects if the stream errors
   */
  emitted(e) {
    return new Promise((r, n) => {
      X(this, mn, !0), e !== "error" && this.once("error", n), this.once(e, r);
    });
  }
  async done() {
    X(this, mn, !0), await N(this, Bs, "f");
  }
  get currentMessage() {
    return N(this, Gr, "f");
  }
  /**
   * @returns a promise that resolves with the the final assistant Message response,
   * or rejects if an error occurred or the stream ended prematurely without producing a Message.
   * If structured outputs were used, this will be a ParsedMessage with a `parsed` field.
   */
  async finalMessage() {
    return await this.done(), N(this, Vt, "m", Bl).call(this);
  }
  /**
   * @returns a promise that resolves with the the final assistant Message's text response, concatenated
   * together if there are more than one text blocks.
   * Rejects if an error occurred or the stream ended prematurely without producing a Message.
   */
  async finalText() {
    return await this.done(), N(this, Vt, "m", Bg).call(this);
  }
  _emit(e, ...r) {
    if (N(this, Gs, "f"))
      return;
    e === "end" && (X(this, Gs, !0), N(this, Fo, "f").call(this));
    const n = N(this, Or, "f")[e];
    if (n && (N(this, Or, "f")[e] = n.filter((s) => !s.once), n.forEach(({ listener: s }) => s(...r))), e === "abort") {
      const s = r[0];
      !N(this, mn, "f") && !(n != null && n.length) && Promise.reject(s), N(this, qs, "f").call(this, s), N(this, Ks, "f").call(this, s), this._emit("end");
      return;
    }
    if (e === "error") {
      const s = r[0];
      !N(this, mn, "f") && !(n != null && n.length) && Promise.reject(s), N(this, qs, "f").call(this, s), N(this, Ks, "f").call(this, s), this._emit("end");
    }
  }
  _emitFinal() {
    this.receivedMessages.at(-1) && this._emit("finalMessage", N(this, Vt, "m", Bl).call(this));
  }
  async _fromReadableStream(e, r) {
    var a;
    const n = r == null ? void 0 : r.signal;
    let s;
    n && (n.aborted && this.controller.abort(), s = this.controller.abort.bind(this.controller), n.addEventListener("abort", s));
    try {
      N(this, Vt, "m", Kl).call(this), this._connected(null);
      const o = $r.fromReadableStream(e, this.controller);
      for await (const i of o)
        N(this, Vt, "m", Gl).call(this, i);
      if ((a = o.controller.signal) != null && a.aborted)
        throw new ar();
      N(this, Vt, "m", Wl).call(this);
    } finally {
      n && s && n.removeEventListener("abort", s);
    }
  }
  [(Gr = /* @__PURE__ */ new WeakMap(), Wn = /* @__PURE__ */ new WeakMap(), Vs = /* @__PURE__ */ new WeakMap(), Lo = /* @__PURE__ */ new WeakMap(), qs = /* @__PURE__ */ new WeakMap(), Bs = /* @__PURE__ */ new WeakMap(), Fo = /* @__PURE__ */ new WeakMap(), Ks = /* @__PURE__ */ new WeakMap(), Or = /* @__PURE__ */ new WeakMap(), Gs = /* @__PURE__ */ new WeakMap(), zo = /* @__PURE__ */ new WeakMap(), Uo = /* @__PURE__ */ new WeakMap(), mn = /* @__PURE__ */ new WeakMap(), Vo = /* @__PURE__ */ new WeakMap(), qo = /* @__PURE__ */ new WeakMap(), Ws = /* @__PURE__ */ new WeakMap(), Bo = /* @__PURE__ */ new WeakMap(), Vt = /* @__PURE__ */ new WeakSet(), Bl = function() {
    if (this.receivedMessages.length === 0)
      throw new pe("stream ended without producing a Message with role=assistant");
    return this.receivedMessages.at(-1);
  }, Bg = function() {
    if (this.receivedMessages.length === 0)
      throw new pe("stream ended without producing a Message with role=assistant");
    const r = this.receivedMessages.at(-1).content.filter((n) => n.type === "text").map((n) => n.text);
    if (r.length === 0)
      throw new pe("stream ended without producing a content block with type=text");
    return r.join(" ");
  }, Kl = function() {
    this.ended || X(this, Gr, void 0);
  }, Gl = function(r) {
    if (this.ended)
      return;
    const n = N(this, Vt, "m", Kg).call(this, r);
    switch (this._emit("streamEvent", r, n), r.type) {
      case "content_block_delta": {
        const s = n.content.at(-1);
        switch (r.delta.type) {
          case "text_delta": {
            s.type === "text" && this._emit("text", r.delta.text, s.text || "");
            break;
          }
          case "citations_delta": {
            s.type === "text" && this._emit("citation", r.delta.citation, s.citations ?? []);
            break;
          }
          case "input_json_delta": {
            Wg(s) && s.input && this._emit("inputJson", r.delta.partial_json, s.input);
            break;
          }
          case "thinking_delta": {
            s.type === "thinking" && this._emit("thinking", r.delta.thinking, s.thinking);
            break;
          }
          case "signature_delta": {
            s.type === "thinking" && this._emit("signature", s.signature);
            break;
          }
          default:
            r.delta;
        }
        break;
      }
      case "message_stop": {
        this._addMessageParam(n), this._addMessage(qg(n, N(this, Wn, "f"), { logger: N(this, Ws, "f") }), !0);
        break;
      }
      case "content_block_stop": {
        this._emit("contentBlock", n.content.at(-1));
        break;
      }
      case "message_start": {
        X(this, Gr, n);
        break;
      }
    }
  }, Wl = function() {
    if (this.ended)
      throw new pe("stream has ended, this shouldn't happen");
    const r = N(this, Gr, "f");
    if (!r)
      throw new pe("request ended without sending any chunks");
    return X(this, Gr, void 0), qg(r, N(this, Wn, "f"), { logger: N(this, Ws, "f") });
  }, Kg = function(r) {
    let n = N(this, Gr, "f");
    if (r.type === "message_start") {
      if (n)
        throw new pe(`Unexpected event order, got ${r.type} before receiving "message_stop"`);
      return r.message;
    }
    if (!n)
      throw new pe(`Unexpected event order, got ${r.type} before "message_start"`);
    switch (r.type) {
      case "message_stop":
        return n;
      case "message_delta":
        return n.container = r.delta.container, n.stop_reason = r.delta.stop_reason, n.stop_sequence = r.delta.stop_sequence, n.usage.output_tokens = r.usage.output_tokens, n.context_management = r.context_management, r.usage.input_tokens != null && (n.usage.input_tokens = r.usage.input_tokens), r.usage.cache_creation_input_tokens != null && (n.usage.cache_creation_input_tokens = r.usage.cache_creation_input_tokens), r.usage.cache_read_input_tokens != null && (n.usage.cache_read_input_tokens = r.usage.cache_read_input_tokens), r.usage.server_tool_use != null && (n.usage.server_tool_use = r.usage.server_tool_use), n;
      case "content_block_start":
        return n.content.push(r.content_block), n;
      case "content_block_delta": {
        const s = n.content.at(r.index);
        switch (r.delta.type) {
          case "text_delta": {
            (s == null ? void 0 : s.type) === "text" && (n.content[r.index] = {
              ...s,
              text: (s.text || "") + r.delta.text
            });
            break;
          }
          case "citations_delta": {
            (s == null ? void 0 : s.type) === "text" && (n.content[r.index] = {
              ...s,
              citations: [...s.citations ?? [], r.delta.citation]
            });
            break;
          }
          case "input_json_delta": {
            if (s && Wg(s)) {
              let a = s[Gg] || "";
              a += r.delta.partial_json;
              const o = { ...s };
              if (Object.defineProperty(o, Gg, {
                value: a,
                enumerable: !1,
                writable: !0
              }), a)
                try {
                  o.input = u0(a);
                } catch (i) {
                  const c = new pe(`Unable to parse tool parameter JSON from model. Please retry your request or adjust your prompt. Error: ${i}. JSON: ${a}`);
                  N(this, Bo, "f").call(this, c);
                }
              n.content[r.index] = o;
            }
            break;
          }
          case "thinking_delta": {
            (s == null ? void 0 : s.type) === "thinking" && (n.content[r.index] = {
              ...s,
              thinking: s.thinking + r.delta.thinking
            });
            break;
          }
          case "signature_delta": {
            (s == null ? void 0 : s.type) === "thinking" && (n.content[r.index] = {
              ...s,
              signature: r.delta.signature
            });
            break;
          }
          default:
            r.delta;
        }
        return n;
      }
      case "content_block_stop":
        return n;
    }
  }, Symbol.asyncIterator)]() {
    const e = [], r = [];
    let n = !1;
    return this.on("streamEvent", (s) => {
      const a = r.shift();
      a ? a.resolve(s) : e.push(s);
    }), this.on("end", () => {
      n = !0;
      for (const s of r)
        s.resolve(void 0);
      r.length = 0;
    }), this.on("abort", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), this.on("error", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), {
      next: async () => e.length ? { value: e.shift(), done: !1 } : n ? { value: void 0, done: !0 } : new Promise((a, o) => r.push({ resolve: a, reject: o })).then((a) => a ? { value: a, done: !1 } : { value: void 0, done: !0 }),
      return: async () => (this.abort(), { value: void 0, done: !0 })
    };
  }
  toReadableStream() {
    return new $r(this[Symbol.asyncIterator].bind(this), this.controller).toReadableStream();
  }
}
const Tz = 1e5, Nz = `You have been working on the task described above but have not yet completed it. Write a continuation summary that will allow you (or another instance of yourself) to resume work efficiently in a future context window where the conversation history will be replaced with this summary. Your summary should be structured, concise, and actionable. Include:
1. Task Overview
The user's core request and success criteria
Any clarifications or constraints they specified
2. Current State
What has been completed so far
Files created, modified, or analyzed (with paths if relevant)
Key outputs or artifacts produced
3. Important Discoveries
Technical constraints or requirements uncovered
Decisions made and their rationale
Errors encountered and how they were resolved
What approaches were tried that didn't work (and why)
4. Next Steps
Specific actions needed to complete the task
Any blockers or open questions to resolve
Priority order if multiple steps remain
5. Context to Preserve
User preferences or style requirements
Domain-specific details that aren't obvious
Any promises made to the user
Be concise but complete—err on the side of including information that would prevent duplicate work or repeated mistakes. Write in a way that enables immediate resumption of the task.
Wrap your summary in <summary></summary> tags.`;
var Hs, Hn, gn, We, Zs, jt, Ar, Wr, Js, Hg, qu;
function Zg() {
  let t, e;
  return { promise: new Promise((n, s) => {
    t = n, e = s;
  }), resolve: t, reject: e };
}
class d0 {
  constructor(e, r, n) {
    Hs.add(this), this.client = e, Hn.set(this, !1), gn.set(this, !1), We.set(this, void 0), Zs.set(this, void 0), jt.set(this, void 0), Ar.set(this, void 0), Wr.set(this, void 0), Js.set(this, 0), X(this, We, {
      params: {
        // You can't clone the entire params since there are functions as handlers.
        // You also don't really need to clone params.messages, but it probably will prevent a foot gun
        // somewhere.
        ...r,
        messages: structuredClone(r.messages)
      }
    }), X(this, Zs, {
      ...n,
      headers: Pe([{ "x-stainless-helper": "BetaToolRunner" }, n == null ? void 0 : n.headers])
    }), X(this, Wr, Zg());
  }
  async *[(Hn = /* @__PURE__ */ new WeakMap(), gn = /* @__PURE__ */ new WeakMap(), We = /* @__PURE__ */ new WeakMap(), Zs = /* @__PURE__ */ new WeakMap(), jt = /* @__PURE__ */ new WeakMap(), Ar = /* @__PURE__ */ new WeakMap(), Wr = /* @__PURE__ */ new WeakMap(), Js = /* @__PURE__ */ new WeakMap(), Hs = /* @__PURE__ */ new WeakSet(), Hg = async function() {
    var l;
    const r = N(this, We, "f").params.compactionControl;
    if (!r || !r.enabled)
      return !1;
    let n = 0;
    if (N(this, jt, "f") !== void 0)
      try {
        const u = await N(this, jt, "f");
        n = u.usage.input_tokens + (u.usage.cache_creation_input_tokens ?? 0) + (u.usage.cache_read_input_tokens ?? 0) + u.usage.output_tokens;
      } catch {
        return !1;
      }
    const s = r.contextTokenThreshold ?? Tz;
    if (n < s)
      return !1;
    const a = r.model ?? N(this, We, "f").params.model, o = r.summaryPrompt ?? Nz, i = N(this, We, "f").params.messages;
    if (i[i.length - 1].role === "assistant") {
      const u = i[i.length - 1];
      if (Array.isArray(u.content)) {
        const d = u.content.filter((p) => p.type !== "tool_use");
        d.length === 0 ? i.pop() : u.content = d;
      }
    }
    const c = await this.client.beta.messages.create({
      model: a,
      messages: [
        ...i,
        {
          role: "user",
          content: [
            {
              type: "text",
              text: o
            }
          ]
        }
      ],
      max_tokens: N(this, We, "f").params.max_tokens
    }, {
      headers: { "x-stainless-helper": "compaction" }
    });
    if (((l = c.content[0]) == null ? void 0 : l.type) !== "text")
      throw new pe("Expected text response for compaction");
    return N(this, We, "f").params.messages = [
      {
        role: "user",
        content: c.content
      }
    ], !0;
  }, Symbol.asyncIterator)]() {
    var e;
    if (N(this, Hn, "f"))
      throw new pe("Cannot iterate over a consumed stream");
    X(this, Hn, !0), X(this, gn, !0), X(this, Ar, void 0);
    try {
      for (; ; ) {
        let r;
        try {
          if (N(this, We, "f").params.max_iterations && N(this, Js, "f") >= N(this, We, "f").params.max_iterations)
            break;
          X(this, gn, !1, "f"), X(this, Ar, void 0, "f"), X(this, Js, (e = N(this, Js, "f"), e++, e), "f"), X(this, jt, void 0, "f");
          const { max_iterations: n, compactionControl: s, ...a } = N(this, We, "f").params;
          if (a.stream ? (r = this.client.beta.messages.stream({ ...a }, N(this, Zs, "f")), X(this, jt, r.finalMessage(), "f"), N(this, jt, "f").catch(() => {
          }), yield r) : (X(this, jt, this.client.beta.messages.create({ ...a, stream: !1 }, N(this, Zs, "f")), "f"), yield N(this, jt, "f")), !await N(this, Hs, "m", Hg).call(this)) {
            if (!N(this, gn, "f")) {
              const { role: c, content: l } = await N(this, jt, "f");
              N(this, We, "f").params.messages.push({ role: c, content: l });
            }
            const i = await N(this, Hs, "m", qu).call(this, N(this, We, "f").params.messages.at(-1));
            if (i)
              N(this, We, "f").params.messages.push(i);
            else if (!N(this, gn, "f"))
              break;
          }
        } finally {
          r && r.abort();
        }
      }
      if (!N(this, jt, "f"))
        throw new pe("ToolRunner concluded without a message from the server");
      N(this, Wr, "f").resolve(await N(this, jt, "f"));
    } catch (r) {
      throw X(this, Hn, !1), N(this, Wr, "f").promise.catch(() => {
      }), N(this, Wr, "f").reject(r), X(this, Wr, Zg()), r;
    }
  }
  setMessagesParams(e) {
    typeof e == "function" ? N(this, We, "f").params = e(N(this, We, "f").params) : N(this, We, "f").params = e, X(this, gn, !0), X(this, Ar, void 0);
  }
  /**
   * Get the tool response for the last message from the assistant.
   * Avoids redundant tool executions by caching results.
   *
   * @returns A promise that resolves to a BetaMessageParam containing tool results, or null if no tools need to be executed
   *
   * @example
   * const toolResponse = await runner.generateToolResponse();
   * if (toolResponse) {
   *   console.log('Tool results:', toolResponse.content);
   * }
   */
  async generateToolResponse() {
    const e = await N(this, jt, "f") ?? this.params.messages.at(-1);
    return e ? N(this, Hs, "m", qu).call(this, e) : null;
  }
  /**
   * Wait for the async iterator to complete. This works even if the async iterator hasn't yet started, and
   * will wait for an instance to start and go to completion.
   *
   * @returns A promise that resolves to the final BetaMessage when the iterator completes
   *
   * @example
   * // Start consuming the iterator
   * for await (const message of runner) {
   *   console.log('Message:', message.content);
   * }
   *
   * // Meanwhile, wait for completion from another part of the code
   * const finalMessage = await runner.done();
   * console.log('Final response:', finalMessage.content);
   */
  done() {
    return N(this, Wr, "f").promise;
  }
  /**
   * Returns a promise indicating that the stream is done. Unlike .done(), this will eagerly read the stream:
   * * If the iterator has not been consumed, consume the entire iterator and return the final message from the
   * assistant.
   * * If the iterator has been consumed, waits for it to complete and returns the final message.
   *
   * @returns A promise that resolves to the final BetaMessage from the conversation
   * @throws {AnthropicError} If no messages were processed during the conversation
   *
   * @example
   * const finalMessage = await runner.runUntilDone();
   * console.log('Final response:', finalMessage.content);
   */
  async runUntilDone() {
    if (!N(this, Hn, "f"))
      for await (const e of this)
        ;
    return this.done();
  }
  /**
   * Get the current parameters being used by the ToolRunner.
   *
   * @returns A readonly view of the current ToolRunnerParams
   *
   * @example
   * const currentParams = runner.params;
   * console.log('Current model:', currentParams.model);
   * console.log('Message count:', currentParams.messages.length);
   */
  get params() {
    return N(this, We, "f").params;
  }
  /**
   * Add one or more messages to the conversation history.
   *
   * @param messages - One or more BetaMessageParam objects to add to the conversation
   *
   * @example
   * runner.pushMessages(
   *   { role: 'user', content: 'Also, what about the weather in NYC?' }
   * );
   *
   * @example
   * // Adding multiple messages
   * runner.pushMessages(
   *   { role: 'user', content: 'What about NYC?' },
   *   { role: 'user', content: 'And Boston?' }
   * );
   */
  pushMessages(...e) {
    this.setMessagesParams((r) => ({
      ...r,
      messages: [...r.messages, ...e]
    }));
  }
  /**
   * Makes the ToolRunner directly awaitable, equivalent to calling .runUntilDone()
   * This allows using `await runner` instead of `await runner.runUntilDone()`
   */
  then(e, r) {
    return this.runUntilDone().then(e, r);
  }
}
qu = async function(e) {
  return N(this, Ar, "f") !== void 0 ? N(this, Ar, "f") : (X(this, Ar, Cz(N(this, We, "f").params, e)), N(this, Ar, "f"));
};
async function Cz(t, e = t.messages.at(-1)) {
  if (!e || e.role !== "assistant" || !e.content || typeof e.content == "string")
    return null;
  const r = e.content.filter((s) => s.type === "tool_use");
  return r.length === 0 ? null : {
    role: "user",
    content: await Promise.all(r.map(async (s) => {
      const a = t.tools.find((o) => ("name" in o ? o.name : o.mcp_server_name) === s.name);
      if (!a || !("run" in a))
        return {
          type: "tool_result",
          tool_use_id: s.id,
          content: `Error: Tool '${s.name}' not found`,
          is_error: !0
        };
      try {
        let o = s.input;
        "parse" in a && a.parse && (o = a.parse(o));
        const i = await a.run(o);
        return {
          type: "tool_result",
          tool_use_id: s.id,
          content: i
        };
      } catch (o) {
        return {
          type: "tool_result",
          tool_use_id: s.id,
          content: `Error: ${o instanceof Error ? o.message : String(o)}`,
          is_error: !0
        };
      }
    }))
  };
}
class Cc {
  constructor(e, r) {
    this.iterator = e, this.controller = r;
  }
  async *decoder() {
    const e = new Xa();
    for await (const r of this.iterator)
      for (const n of e.decode(r))
        yield JSON.parse(n);
    for (const r of e.flush())
      yield JSON.parse(r);
  }
  [Symbol.asyncIterator]() {
    return this.decoder();
  }
  static fromResponse(e, r) {
    if (!e.body)
      throw r.abort(), typeof globalThis.navigator < "u" && globalThis.navigator.product === "ReactNative" ? new pe("The default react-native fetch implementation does not support streaming. Please use expo/fetch: https://docs.expo.dev/versions/latest/sdk/expo/#expofetch-api") : new pe("Attempted to iterate over a response with no body");
    return new Cc(Rh(e.body), r);
  }
}
let f0 = class extends lr {
  /**
   * Send a batch of Message creation requests.
   *
   * The Message Batches API can be used to process multiple Messages API requests at
   * once. Once a Message Batch is created, it begins processing immediately. Batches
   * can take up to 24 hours to complete.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const betaMessageBatch =
   *   await client.beta.messages.batches.create({
   *     requests: [
   *       {
   *         custom_id: 'my-custom-id-1',
   *         params: {
   *           max_tokens: 1024,
   *           messages: [
   *             { content: 'Hello, world', role: 'user' },
   *           ],
   *           model: 'claude-sonnet-4-5-20250929',
   *         },
   *       },
   *     ],
   *   });
   * ```
   */
  create(e, r) {
    const { betas: n, ...s } = e;
    return this._client.post("/v1/messages/batches?beta=true", {
      body: s,
      ...r,
      headers: Pe([
        { "anthropic-beta": [...n ?? [], "message-batches-2024-09-24"].toString() },
        r == null ? void 0 : r.headers
      ])
    });
  }
  /**
   * This endpoint is idempotent and can be used to poll for Message Batch
   * completion. To access the results of a Message Batch, make a request to the
   * `results_url` field in the response.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const betaMessageBatch =
   *   await client.beta.messages.batches.retrieve(
   *     'message_batch_id',
   *   );
   * ```
   */
  retrieve(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.get(ct`/v1/messages/batches/${e}?beta=true`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "message-batches-2024-09-24"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * List all Message Batches within a Workspace. Most recently created batches are
   * returned first.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const betaMessageBatch of client.beta.messages.batches.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    const { betas: n, ...s } = e ?? {};
    return this._client.getAPIList("/v1/messages/batches?beta=true", Ya, {
      query: s,
      ...r,
      headers: Pe([
        { "anthropic-beta": [...n ?? [], "message-batches-2024-09-24"].toString() },
        r == null ? void 0 : r.headers
      ])
    });
  }
  /**
   * Delete a Message Batch.
   *
   * Message Batches can only be deleted once they've finished processing. If you'd
   * like to delete an in-progress batch, you must first cancel it.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const betaDeletedMessageBatch =
   *   await client.beta.messages.batches.delete(
   *     'message_batch_id',
   *   );
   * ```
   */
  delete(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.delete(ct`/v1/messages/batches/${e}?beta=true`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "message-batches-2024-09-24"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * Batches may be canceled any time before processing ends. Once cancellation is
   * initiated, the batch enters a `canceling` state, at which time the system may
   * complete any in-progress, non-interruptible requests before finalizing
   * cancellation.
   *
   * The number of canceled requests is specified in `request_counts`. To determine
   * which requests were canceled, check the individual results within the batch.
   * Note that cancellation may not result in any canceled requests if they were
   * non-interruptible.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const betaMessageBatch =
   *   await client.beta.messages.batches.cancel(
   *     'message_batch_id',
   *   );
   * ```
   */
  cancel(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.post(ct`/v1/messages/batches/${e}/cancel?beta=true`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "message-batches-2024-09-24"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * Streams the results of a Message Batch as a `.jsonl` file.
   *
   * Each line in the file is a JSON object containing the result of a single request
   * in the Message Batch. Results are not guaranteed to be in the same order as
   * requests. Use the `custom_id` field to match results to requests.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const betaMessageBatchIndividualResponse =
   *   await client.beta.messages.batches.results(
   *     'message_batch_id',
   *   );
   * ```
   */
  async results(e, r = {}, n) {
    const s = await this.retrieve(e);
    if (!s.results_url)
      throw new pe(`No batch \`results_url\`; Has it finished processing? ${s.processing_status} - ${s.id}`);
    const { betas: a } = r ?? {};
    return this._client.get(s.results_url, {
      ...n,
      headers: Pe([
        {
          "anthropic-beta": [...a ?? [], "message-batches-2024-09-24"].toString(),
          Accept: "application/binary"
        },
        n == null ? void 0 : n.headers
      ]),
      stream: !0,
      __binaryResponse: !0
    })._thenUnwrap((o, i) => Cc.fromResponse(i.response, i.controller));
  }
};
const Jg = {
  "claude-1.3": "November 6th, 2024",
  "claude-1.3-100k": "November 6th, 2024",
  "claude-instant-1.1": "November 6th, 2024",
  "claude-instant-1.1-100k": "November 6th, 2024",
  "claude-instant-1.2": "November 6th, 2024",
  "claude-3-sonnet-20240229": "July 21st, 2025",
  "claude-3-opus-20240229": "January 5th, 2026",
  "claude-2.1": "July 21st, 2025",
  "claude-2.0": "July 21st, 2025",
  "claude-3-7-sonnet-latest": "February 19th, 2026",
  "claude-3-7-sonnet-20250219": "February 19th, 2026"
};
let jc = class extends lr {
  constructor() {
    super(...arguments), this.batches = new f0(this._client);
  }
  create(e, r) {
    const { betas: n, ...s } = e;
    s.model in Jg && console.warn(`The model '${s.model}' is deprecated and will reach end-of-life on ${Jg[s.model]}
Please migrate to a newer model. Visit https://docs.anthropic.com/en/docs/resources/model-deprecations for more information.`);
    let a = this._client._options.timeout;
    if (!s.stream && a == null) {
      const o = c0[s.model] ?? void 0;
      a = this._client.calculateNonstreamingTimeout(s.max_tokens, o);
    }
    return this._client.post("/v1/messages?beta=true", {
      body: s,
      timeout: a ?? 6e5,
      ...r,
      headers: Pe([
        { ...(n == null ? void 0 : n.toString()) != null ? { "anthropic-beta": n == null ? void 0 : n.toString() } : void 0 },
        r == null ? void 0 : r.headers
      ]),
      stream: e.stream ?? !1
    });
  }
  /**
   * Send a structured list of input messages with text and/or image content, along with an expected `output_format` and
   * the response will be automatically parsed and available in the `parsed_output` property of the message.
   *
   * @example
   * ```ts
   * const message = await client.beta.messages.parse({
   *   model: 'claude-3-5-sonnet-20241022',
   *   max_tokens: 1024,
   *   messages: [{ role: 'user', content: 'What is 2+2?' }],
   *   output_format: zodOutputFormat(z.object({ answer: z.number() }), 'math'),
   * });
   *
   * console.log(message.parsed_output?.answer); // 4
   * ```
   */
  parse(e, r) {
    return r = {
      ...r,
      headers: Pe([
        { "anthropic-beta": [...e.betas ?? [], "structured-outputs-2025-11-13"].toString() },
        r == null ? void 0 : r.headers
      ])
    }, this.create(e, r).then((n) => l0(n, e, { logger: this._client.logger ?? console }));
  }
  /**
   * Create a Message stream
   */
  stream(e, r) {
    return Wi.createMessage(this, e, r);
  }
  /**
   * Count the number of tokens in a Message.
   *
   * The Token Count API can be used to count the number of tokens in a Message,
   * including tools, images, and documents, without creating it.
   *
   * Learn more about token counting in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/token-counting)
   *
   * @example
   * ```ts
   * const betaMessageTokensCount =
   *   await client.beta.messages.countTokens({
   *     messages: [{ content: 'string', role: 'user' }],
   *     model: 'claude-opus-4-5-20251101',
   *   });
   * ```
   */
  countTokens(e, r) {
    const { betas: n, ...s } = e;
    return this._client.post("/v1/messages/count_tokens?beta=true", {
      body: s,
      ...r,
      headers: Pe([
        { "anthropic-beta": [...n ?? [], "token-counting-2024-11-01"].toString() },
        r == null ? void 0 : r.headers
      ])
    });
  }
  toolRunner(e, r) {
    return new d0(this._client, e, r);
  }
};
jc.Batches = f0;
jc.BetaToolRunner = d0;
class h0 extends lr {
  /**
   * Create Skill Version
   *
   * @example
   * ```ts
   * const version = await client.beta.skills.versions.create(
   *   'skill_id',
   * );
   * ```
   */
  create(e, r = {}, n) {
    const { betas: s, ...a } = r ?? {};
    return this._client.post(ct`/v1/skills/${e}/versions?beta=true`, Oh({
      body: a,
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "skills-2025-10-02"].toString() },
        n == null ? void 0 : n.headers
      ])
    }, this._client));
  }
  /**
   * Get Skill Version
   *
   * @example
   * ```ts
   * const version = await client.beta.skills.versions.retrieve(
   *   'version',
   *   { skill_id: 'skill_id' },
   * );
   * ```
   */
  retrieve(e, r, n) {
    const { skill_id: s, betas: a } = r;
    return this._client.get(ct`/v1/skills/${s}/versions/${e}?beta=true`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...a ?? [], "skills-2025-10-02"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * List Skill Versions
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const versionListResponse of client.beta.skills.versions.list(
   *   'skill_id',
   * )) {
   *   // ...
   * }
   * ```
   */
  list(e, r = {}, n) {
    const { betas: s, ...a } = r ?? {};
    return this._client.getAPIList(ct`/v1/skills/${e}/versions?beta=true`, e0, {
      query: a,
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "skills-2025-10-02"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * Delete Skill Version
   *
   * @example
   * ```ts
   * const version = await client.beta.skills.versions.delete(
   *   'version',
   *   { skill_id: 'skill_id' },
   * );
   * ```
   */
  delete(e, r, n) {
    const { skill_id: s, betas: a } = r;
    return this._client.delete(ct`/v1/skills/${s}/versions/${e}?beta=true`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...a ?? [], "skills-2025-10-02"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
}
class kh extends lr {
  constructor() {
    super(...arguments), this.versions = new h0(this._client);
  }
  /**
   * Create Skill
   *
   * @example
   * ```ts
   * const skill = await client.beta.skills.create();
   * ```
   */
  create(e = {}, r) {
    const { betas: n, ...s } = e ?? {};
    return this._client.post("/v1/skills?beta=true", Oh({
      body: s,
      ...r,
      headers: Pe([
        { "anthropic-beta": [...n ?? [], "skills-2025-10-02"].toString() },
        r == null ? void 0 : r.headers
      ])
    }, this._client));
  }
  /**
   * Get Skill
   *
   * @example
   * ```ts
   * const skill = await client.beta.skills.retrieve('skill_id');
   * ```
   */
  retrieve(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.get(ct`/v1/skills/${e}?beta=true`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "skills-2025-10-02"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * List Skills
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const skillListResponse of client.beta.skills.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    const { betas: n, ...s } = e ?? {};
    return this._client.getAPIList("/v1/skills?beta=true", e0, {
      query: s,
      ...r,
      headers: Pe([
        { "anthropic-beta": [...n ?? [], "skills-2025-10-02"].toString() },
        r == null ? void 0 : r.headers
      ])
    });
  }
  /**
   * Delete Skill
   *
   * @example
   * ```ts
   * const skill = await client.beta.skills.delete('skill_id');
   * ```
   */
  delete(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.delete(ct`/v1/skills/${e}?beta=true`, {
      ...n,
      headers: Pe([
        { "anthropic-beta": [...s ?? [], "skills-2025-10-02"].toString() },
        n == null ? void 0 : n.headers
      ])
    });
  }
}
kh.Versions = h0;
class Ns extends lr {
  constructor() {
    super(...arguments), this.models = new i0(this._client), this.messages = new jc(this._client), this.files = new o0(this._client), this.skills = new kh(this._client);
  }
}
Ns.Models = i0;
Ns.Messages = jc;
Ns.Files = o0;
Ns.Skills = kh;
class p0 extends lr {
  create(e, r) {
    const { betas: n, ...s } = e;
    return this._client.post("/v1/complete", {
      body: s,
      timeout: this._client._options.timeout ?? 6e5,
      ...r,
      headers: Pe([
        { ...(n == null ? void 0 : n.toString()) != null ? { "anthropic-beta": n == null ? void 0 : n.toString() } : void 0 },
        r == null ? void 0 : r.headers
      ]),
      stream: e.stream ?? !1
    });
  }
}
var qt, Hr, Xs, Ko, Ys, Qs, Go, ea, kr, ta, Wo, Ho, yn, Zo, Jo, Hl, Xg, Zl, Jl, Xl, Yl, Yg;
const Qg = "__json_buf";
function ey(t) {
  return t.type === "tool_use" || t.type === "server_tool_use";
}
class Hi {
  constructor() {
    qt.add(this), this.messages = [], this.receivedMessages = [], Hr.set(this, void 0), this.controller = new AbortController(), Xs.set(this, void 0), Ko.set(this, () => {
    }), Ys.set(this, () => {
    }), Qs.set(this, void 0), Go.set(this, () => {
    }), ea.set(this, () => {
    }), kr.set(this, {}), ta.set(this, !1), Wo.set(this, !1), Ho.set(this, !1), yn.set(this, !1), Zo.set(this, void 0), Jo.set(this, void 0), Zl.set(this, (e) => {
      if (X(this, Wo, !0), Da(e) && (e = new ar()), e instanceof ar)
        return X(this, Ho, !0), this._emit("abort", e);
      if (e instanceof pe)
        return this._emit("error", e);
      if (e instanceof Error) {
        const r = new pe(e.message);
        return r.cause = e, this._emit("error", r);
      }
      return this._emit("error", new pe(String(e)));
    }), X(this, Xs, new Promise((e, r) => {
      X(this, Ko, e, "f"), X(this, Ys, r, "f");
    })), X(this, Qs, new Promise((e, r) => {
      X(this, Go, e, "f"), X(this, ea, r, "f");
    })), N(this, Xs, "f").catch(() => {
    }), N(this, Qs, "f").catch(() => {
    });
  }
  get response() {
    return N(this, Zo, "f");
  }
  get request_id() {
    return N(this, Jo, "f");
  }
  /**
   * Returns the `MessageStream` data, the raw `Response` instance and the ID of the request,
   * returned vie the `request-id` header which is useful for debugging requests and resporting
   * issues to Anthropic.
   *
   * This is the same as the `APIPromise.withResponse()` method.
   *
   * This method will raise an error if you created the stream using `MessageStream.fromReadableStream`
   * as no `Response` is available.
   */
  async withResponse() {
    X(this, yn, !0);
    const e = await N(this, Xs, "f");
    if (!e)
      throw new Error("Could not resolve a `Response` object");
    return {
      data: this,
      response: e,
      request_id: e.headers.get("request-id")
    };
  }
  /**
   * Intended for use on the frontend, consuming a stream produced with
   * `.toReadableStream()` on the backend.
   *
   * Note that messages sent to the model do not appear in `.on('message')`
   * in this context.
   */
  static fromReadableStream(e) {
    const r = new Hi();
    return r._run(() => r._fromReadableStream(e)), r;
  }
  static createMessage(e, r, n) {
    const s = new Hi();
    for (const a of r.messages)
      s._addMessageParam(a);
    return s._run(() => s._createMessage(e, { ...r, stream: !0 }, { ...n, headers: { ...n == null ? void 0 : n.headers, "X-Stainless-Helper-Method": "stream" } })), s;
  }
  _run(e) {
    e().then(() => {
      this._emitFinal(), this._emit("end");
    }, N(this, Zl, "f"));
  }
  _addMessageParam(e) {
    this.messages.push(e);
  }
  _addMessage(e, r = !0) {
    this.receivedMessages.push(e), r && this._emit("message", e);
  }
  async _createMessage(e, r, n) {
    var o;
    const s = n == null ? void 0 : n.signal;
    let a;
    s && (s.aborted && this.controller.abort(), a = this.controller.abort.bind(this.controller), s.addEventListener("abort", a));
    try {
      N(this, qt, "m", Jl).call(this);
      const { response: i, data: c } = await e.create({ ...r, stream: !0 }, { ...n, signal: this.controller.signal }).withResponse();
      this._connected(i);
      for await (const l of c)
        N(this, qt, "m", Xl).call(this, l);
      if ((o = c.controller.signal) != null && o.aborted)
        throw new ar();
      N(this, qt, "m", Yl).call(this);
    } finally {
      s && a && s.removeEventListener("abort", a);
    }
  }
  _connected(e) {
    this.ended || (X(this, Zo, e), X(this, Jo, e == null ? void 0 : e.headers.get("request-id")), N(this, Ko, "f").call(this, e), this._emit("connect"));
  }
  get ended() {
    return N(this, ta, "f");
  }
  get errored() {
    return N(this, Wo, "f");
  }
  get aborted() {
    return N(this, Ho, "f");
  }
  abort() {
    this.controller.abort();
  }
  /**
   * Adds the listener function to the end of the listeners array for the event.
   * No checks are made to see if the listener has already been added. Multiple calls passing
   * the same combination of event and listener will result in the listener being added, and
   * called, multiple times.
   * @returns this MessageStream, so that calls can be chained
   */
  on(e, r) {
    return (N(this, kr, "f")[e] || (N(this, kr, "f")[e] = [])).push({ listener: r }), this;
  }
  /**
   * Removes the specified listener from the listener array for the event.
   * off() will remove, at most, one instance of a listener from the listener array. If any single
   * listener has been added multiple times to the listener array for the specified event, then
   * off() must be called multiple times to remove each instance.
   * @returns this MessageStream, so that calls can be chained
   */
  off(e, r) {
    const n = N(this, kr, "f")[e];
    if (!n)
      return this;
    const s = n.findIndex((a) => a.listener === r);
    return s >= 0 && n.splice(s, 1), this;
  }
  /**
   * Adds a one-time listener function for the event. The next time the event is triggered,
   * this listener is removed and then invoked.
   * @returns this MessageStream, so that calls can be chained
   */
  once(e, r) {
    return (N(this, kr, "f")[e] || (N(this, kr, "f")[e] = [])).push({ listener: r, once: !0 }), this;
  }
  /**
   * This is similar to `.once()`, but returns a Promise that resolves the next time
   * the event is triggered, instead of calling a listener callback.
   * @returns a Promise that resolves the next time given event is triggered,
   * or rejects if an error is emitted.  (If you request the 'error' event,
   * returns a promise that resolves with the error).
   *
   * Example:
   *
   *   const message = await stream.emitted('message') // rejects if the stream errors
   */
  emitted(e) {
    return new Promise((r, n) => {
      X(this, yn, !0), e !== "error" && this.once("error", n), this.once(e, r);
    });
  }
  async done() {
    X(this, yn, !0), await N(this, Qs, "f");
  }
  get currentMessage() {
    return N(this, Hr, "f");
  }
  /**
   * @returns a promise that resolves with the the final assistant Message response,
   * or rejects if an error occurred or the stream ended prematurely without producing a Message.
   */
  async finalMessage() {
    return await this.done(), N(this, qt, "m", Hl).call(this);
  }
  /**
   * @returns a promise that resolves with the the final assistant Message's text response, concatenated
   * together if there are more than one text blocks.
   * Rejects if an error occurred or the stream ended prematurely without producing a Message.
   */
  async finalText() {
    return await this.done(), N(this, qt, "m", Xg).call(this);
  }
  _emit(e, ...r) {
    if (N(this, ta, "f"))
      return;
    e === "end" && (X(this, ta, !0), N(this, Go, "f").call(this));
    const n = N(this, kr, "f")[e];
    if (n && (N(this, kr, "f")[e] = n.filter((s) => !s.once), n.forEach(({ listener: s }) => s(...r))), e === "abort") {
      const s = r[0];
      !N(this, yn, "f") && !(n != null && n.length) && Promise.reject(s), N(this, Ys, "f").call(this, s), N(this, ea, "f").call(this, s), this._emit("end");
      return;
    }
    if (e === "error") {
      const s = r[0];
      !N(this, yn, "f") && !(n != null && n.length) && Promise.reject(s), N(this, Ys, "f").call(this, s), N(this, ea, "f").call(this, s), this._emit("end");
    }
  }
  _emitFinal() {
    this.receivedMessages.at(-1) && this._emit("finalMessage", N(this, qt, "m", Hl).call(this));
  }
  async _fromReadableStream(e, r) {
    var a;
    const n = r == null ? void 0 : r.signal;
    let s;
    n && (n.aborted && this.controller.abort(), s = this.controller.abort.bind(this.controller), n.addEventListener("abort", s));
    try {
      N(this, qt, "m", Jl).call(this), this._connected(null);
      const o = $r.fromReadableStream(e, this.controller);
      for await (const i of o)
        N(this, qt, "m", Xl).call(this, i);
      if ((a = o.controller.signal) != null && a.aborted)
        throw new ar();
      N(this, qt, "m", Yl).call(this);
    } finally {
      n && s && n.removeEventListener("abort", s);
    }
  }
  [(Hr = /* @__PURE__ */ new WeakMap(), Xs = /* @__PURE__ */ new WeakMap(), Ko = /* @__PURE__ */ new WeakMap(), Ys = /* @__PURE__ */ new WeakMap(), Qs = /* @__PURE__ */ new WeakMap(), Go = /* @__PURE__ */ new WeakMap(), ea = /* @__PURE__ */ new WeakMap(), kr = /* @__PURE__ */ new WeakMap(), ta = /* @__PURE__ */ new WeakMap(), Wo = /* @__PURE__ */ new WeakMap(), Ho = /* @__PURE__ */ new WeakMap(), yn = /* @__PURE__ */ new WeakMap(), Zo = /* @__PURE__ */ new WeakMap(), Jo = /* @__PURE__ */ new WeakMap(), Zl = /* @__PURE__ */ new WeakMap(), qt = /* @__PURE__ */ new WeakSet(), Hl = function() {
    if (this.receivedMessages.length === 0)
      throw new pe("stream ended without producing a Message with role=assistant");
    return this.receivedMessages.at(-1);
  }, Xg = function() {
    if (this.receivedMessages.length === 0)
      throw new pe("stream ended without producing a Message with role=assistant");
    const r = this.receivedMessages.at(-1).content.filter((n) => n.type === "text").map((n) => n.text);
    if (r.length === 0)
      throw new pe("stream ended without producing a content block with type=text");
    return r.join(" ");
  }, Jl = function() {
    this.ended || X(this, Hr, void 0);
  }, Xl = function(r) {
    if (this.ended)
      return;
    const n = N(this, qt, "m", Yg).call(this, r);
    switch (this._emit("streamEvent", r, n), r.type) {
      case "content_block_delta": {
        const s = n.content.at(-1);
        switch (r.delta.type) {
          case "text_delta": {
            s.type === "text" && this._emit("text", r.delta.text, s.text || "");
            break;
          }
          case "citations_delta": {
            s.type === "text" && this._emit("citation", r.delta.citation, s.citations ?? []);
            break;
          }
          case "input_json_delta": {
            ey(s) && s.input && this._emit("inputJson", r.delta.partial_json, s.input);
            break;
          }
          case "thinking_delta": {
            s.type === "thinking" && this._emit("thinking", r.delta.thinking, s.thinking);
            break;
          }
          case "signature_delta": {
            s.type === "thinking" && this._emit("signature", s.signature);
            break;
          }
          default:
            r.delta;
        }
        break;
      }
      case "message_stop": {
        this._addMessageParam(n), this._addMessage(n, !0);
        break;
      }
      case "content_block_stop": {
        this._emit("contentBlock", n.content.at(-1));
        break;
      }
      case "message_start": {
        X(this, Hr, n);
        break;
      }
    }
  }, Yl = function() {
    if (this.ended)
      throw new pe("stream has ended, this shouldn't happen");
    const r = N(this, Hr, "f");
    if (!r)
      throw new pe("request ended without sending any chunks");
    return X(this, Hr, void 0), r;
  }, Yg = function(r) {
    let n = N(this, Hr, "f");
    if (r.type === "message_start") {
      if (n)
        throw new pe(`Unexpected event order, got ${r.type} before receiving "message_stop"`);
      return r.message;
    }
    if (!n)
      throw new pe(`Unexpected event order, got ${r.type} before "message_start"`);
    switch (r.type) {
      case "message_stop":
        return n;
      case "message_delta":
        return n.stop_reason = r.delta.stop_reason, n.stop_sequence = r.delta.stop_sequence, n.usage.output_tokens = r.usage.output_tokens, r.usage.input_tokens != null && (n.usage.input_tokens = r.usage.input_tokens), r.usage.cache_creation_input_tokens != null && (n.usage.cache_creation_input_tokens = r.usage.cache_creation_input_tokens), r.usage.cache_read_input_tokens != null && (n.usage.cache_read_input_tokens = r.usage.cache_read_input_tokens), r.usage.server_tool_use != null && (n.usage.server_tool_use = r.usage.server_tool_use), n;
      case "content_block_start":
        return n.content.push({ ...r.content_block }), n;
      case "content_block_delta": {
        const s = n.content.at(r.index);
        switch (r.delta.type) {
          case "text_delta": {
            (s == null ? void 0 : s.type) === "text" && (n.content[r.index] = {
              ...s,
              text: (s.text || "") + r.delta.text
            });
            break;
          }
          case "citations_delta": {
            (s == null ? void 0 : s.type) === "text" && (n.content[r.index] = {
              ...s,
              citations: [...s.citations ?? [], r.delta.citation]
            });
            break;
          }
          case "input_json_delta": {
            if (s && ey(s)) {
              let a = s[Qg] || "";
              a += r.delta.partial_json;
              const o = { ...s };
              Object.defineProperty(o, Qg, {
                value: a,
                enumerable: !1,
                writable: !0
              }), a && (o.input = u0(a)), n.content[r.index] = o;
            }
            break;
          }
          case "thinking_delta": {
            (s == null ? void 0 : s.type) === "thinking" && (n.content[r.index] = {
              ...s,
              thinking: s.thinking + r.delta.thinking
            });
            break;
          }
          case "signature_delta": {
            (s == null ? void 0 : s.type) === "thinking" && (n.content[r.index] = {
              ...s,
              signature: r.delta.signature
            });
            break;
          }
          default:
            r.delta;
        }
        return n;
      }
      case "content_block_stop":
        return n;
    }
  }, Symbol.asyncIterator)]() {
    const e = [], r = [];
    let n = !1;
    return this.on("streamEvent", (s) => {
      const a = r.shift();
      a ? a.resolve(s) : e.push(s);
    }), this.on("end", () => {
      n = !0;
      for (const s of r)
        s.resolve(void 0);
      r.length = 0;
    }), this.on("abort", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), this.on("error", (s) => {
      n = !0;
      for (const a of r)
        a.reject(s);
      r.length = 0;
    }), {
      next: async () => e.length ? { value: e.shift(), done: !1 } : n ? { value: void 0, done: !0 } : new Promise((a, o) => r.push({ resolve: a, reject: o })).then((a) => a ? { value: a, done: !1 } : { value: void 0, done: !0 }),
      return: async () => (this.abort(), { value: void 0, done: !0 })
    };
  }
  toReadableStream() {
    return new $r(this[Symbol.asyncIterator].bind(this), this.controller).toReadableStream();
  }
}
class m0 extends lr {
  /**
   * Send a batch of Message creation requests.
   *
   * The Message Batches API can be used to process multiple Messages API requests at
   * once. Once a Message Batch is created, it begins processing immediately. Batches
   * can take up to 24 hours to complete.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const messageBatch = await client.messages.batches.create({
   *   requests: [
   *     {
   *       custom_id: 'my-custom-id-1',
   *       params: {
   *         max_tokens: 1024,
   *         messages: [
   *           { content: 'Hello, world', role: 'user' },
   *         ],
   *         model: 'claude-sonnet-4-5-20250929',
   *       },
   *     },
   *   ],
   * });
   * ```
   */
  create(e, r) {
    return this._client.post("/v1/messages/batches", { body: e, ...r });
  }
  /**
   * This endpoint is idempotent and can be used to poll for Message Batch
   * completion. To access the results of a Message Batch, make a request to the
   * `results_url` field in the response.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const messageBatch = await client.messages.batches.retrieve(
   *   'message_batch_id',
   * );
   * ```
   */
  retrieve(e, r) {
    return this._client.get(ct`/v1/messages/batches/${e}`, r);
  }
  /**
   * List all Message Batches within a Workspace. Most recently created batches are
   * returned first.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const messageBatch of client.messages.batches.list()) {
   *   // ...
   * }
   * ```
   */
  list(e = {}, r) {
    return this._client.getAPIList("/v1/messages/batches", Ya, { query: e, ...r });
  }
  /**
   * Delete a Message Batch.
   *
   * Message Batches can only be deleted once they've finished processing. If you'd
   * like to delete an in-progress batch, you must first cancel it.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const deletedMessageBatch =
   *   await client.messages.batches.delete('message_batch_id');
   * ```
   */
  delete(e, r) {
    return this._client.delete(ct`/v1/messages/batches/${e}`, r);
  }
  /**
   * Batches may be canceled any time before processing ends. Once cancellation is
   * initiated, the batch enters a `canceling` state, at which time the system may
   * complete any in-progress, non-interruptible requests before finalizing
   * cancellation.
   *
   * The number of canceled requests is specified in `request_counts`. To determine
   * which requests were canceled, check the individual results within the batch.
   * Note that cancellation may not result in any canceled requests if they were
   * non-interruptible.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const messageBatch = await client.messages.batches.cancel(
   *   'message_batch_id',
   * );
   * ```
   */
  cancel(e, r) {
    return this._client.post(ct`/v1/messages/batches/${e}/cancel`, r);
  }
  /**
   * Streams the results of a Message Batch as a `.jsonl` file.
   *
   * Each line in the file is a JSON object containing the result of a single request
   * in the Message Batch. Results are not guaranteed to be in the same order as
   * requests. Use the `custom_id` field to match results to requests.
   *
   * Learn more about the Message Batches API in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/batch-processing)
   *
   * @example
   * ```ts
   * const messageBatchIndividualResponse =
   *   await client.messages.batches.results('message_batch_id');
   * ```
   */
  async results(e, r) {
    const n = await this.retrieve(e);
    if (!n.results_url)
      throw new pe(`No batch \`results_url\`; Has it finished processing? ${n.processing_status} - ${n.id}`);
    return this._client.get(n.results_url, {
      ...r,
      headers: Pe([{ Accept: "application/binary" }, r == null ? void 0 : r.headers]),
      stream: !0,
      __binaryResponse: !0
    })._thenUnwrap((s, a) => Cc.fromResponse(a.response, a.controller));
  }
}
class Ih extends lr {
  constructor() {
    super(...arguments), this.batches = new m0(this._client);
  }
  create(e, r) {
    e.model in ty && console.warn(`The model '${e.model}' is deprecated and will reach end-of-life on ${ty[e.model]}
Please migrate to a newer model. Visit https://docs.anthropic.com/en/docs/resources/model-deprecations for more information.`);
    let n = this._client._options.timeout;
    if (!e.stream && n == null) {
      const s = c0[e.model] ?? void 0;
      n = this._client.calculateNonstreamingTimeout(e.max_tokens, s);
    }
    return this._client.post("/v1/messages", {
      body: e,
      timeout: n ?? 6e5,
      ...r,
      stream: e.stream ?? !1
    });
  }
  /**
   * Create a Message stream
   */
  stream(e, r) {
    return Hi.createMessage(this, e, r);
  }
  /**
   * Count the number of tokens in a Message.
   *
   * The Token Count API can be used to count the number of tokens in a Message,
   * including tools, images, and documents, without creating it.
   *
   * Learn more about token counting in our
   * [user guide](https://docs.claude.com/en/docs/build-with-claude/token-counting)
   *
   * @example
   * ```ts
   * const messageTokensCount =
   *   await client.messages.countTokens({
   *     messages: [{ content: 'string', role: 'user' }],
   *     model: 'claude-opus-4-5-20251101',
   *   });
   * ```
   */
  countTokens(e, r) {
    return this._client.post("/v1/messages/count_tokens", { body: e, ...r });
  }
}
const ty = {
  "claude-1.3": "November 6th, 2024",
  "claude-1.3-100k": "November 6th, 2024",
  "claude-instant-1.1": "November 6th, 2024",
  "claude-instant-1.1-100k": "November 6th, 2024",
  "claude-instant-1.2": "November 6th, 2024",
  "claude-3-sonnet-20240229": "July 21st, 2025",
  "claude-3-opus-20240229": "January 5th, 2026",
  "claude-2.1": "July 21st, 2025",
  "claude-2.0": "July 21st, 2025",
  "claude-3-7-sonnet-latest": "February 19th, 2026",
  "claude-3-7-sonnet-20250219": "February 19th, 2026"
};
Ih.Batches = m0;
class g0 extends lr {
  /**
   * Get a specific model.
   *
   * The Models API response can be used to determine information about a specific
   * model or resolve a model alias to a model ID.
   */
  retrieve(e, r = {}, n) {
    const { betas: s } = r ?? {};
    return this._client.get(ct`/v1/models/${e}`, {
      ...n,
      headers: Pe([
        { ...(s == null ? void 0 : s.toString()) != null ? { "anthropic-beta": s == null ? void 0 : s.toString() } : void 0 },
        n == null ? void 0 : n.headers
      ])
    });
  }
  /**
   * List available models.
   *
   * The Models API response can be used to determine which models are available for
   * use in the API. More recently released models are listed first.
   */
  list(e = {}, r) {
    const { betas: n, ...s } = e ?? {};
    return this._client.getAPIList("/v1/models", Ya, {
      query: s,
      ...r,
      headers: Pe([
        { ...(n == null ? void 0 : n.toString()) != null ? { "anthropic-beta": n == null ? void 0 : n.toString() } : void 0 },
        r == null ? void 0 : r.headers
      ])
    });
  }
}
const Xo = (t) => {
  var e, r, n, s, a;
  if (typeof globalThis.process < "u")
    return ((r = (e = globalThis.process.env) == null ? void 0 : e[t]) == null ? void 0 : r.trim()) ?? void 0;
  if (typeof globalThis.Deno < "u")
    return (a = (s = (n = globalThis.Deno.env) == null ? void 0 : n.get) == null ? void 0 : s.call(n, t)) == null ? void 0 : a.trim();
};
var Bu, Ah, $i, y0;
const jz = "\\n\\nHuman:", Mz = "\\n\\nAssistant:";
class Ke {
  /**
   * API Client for interfacing with the Anthropic API.
   *
   * @param {string | null | undefined} [opts.apiKey=process.env['ANTHROPIC_API_KEY'] ?? null]
   * @param {string | null | undefined} [opts.authToken=process.env['ANTHROPIC_AUTH_TOKEN'] ?? null]
   * @param {string} [opts.baseURL=process.env['ANTHROPIC_BASE_URL'] ?? https://api.anthropic.com] - Override the default base URL for the API.
   * @param {number} [opts.timeout=10 minutes] - The maximum amount of time (in milliseconds) the client will wait for a response before timing out.
   * @param {MergedRequestInit} [opts.fetchOptions] - Additional `RequestInit` options to be passed to `fetch` calls.
   * @param {Fetch} [opts.fetch] - Specify a custom `fetch` function implementation.
   * @param {number} [opts.maxRetries=2] - The maximum number of times the client will retry a request.
   * @param {HeadersLike} opts.defaultHeaders - Default headers to include with every request to the API.
   * @param {Record<string, string | undefined>} opts.defaultQuery - Default query parameters to include with every request to the API.
   * @param {boolean} [opts.dangerouslyAllowBrowser=false] - By default, client-side use of this library is not allowed, as it risks exposing your secret API credentials to attackers.
   */
  constructor({ baseURL: e = Xo("ANTHROPIC_BASE_URL"), apiKey: r = Xo("ANTHROPIC_API_KEY") ?? null, authToken: n = Xo("ANTHROPIC_AUTH_TOKEN") ?? null, ...s } = {}) {
    Bu.add(this), $i.set(this, void 0);
    const a = {
      apiKey: r,
      authToken: n,
      ...s,
      baseURL: e || "https://api.anthropic.com"
    };
    if (!a.dangerouslyAllowBrowser && tz())
      throw new pe(`It looks like you're running in a browser-like environment.

This is disabled by default, as it risks exposing your secret API credentials to attackers.
If you understand the risks and have appropriate mitigations in place,
you can set the \`dangerouslyAllowBrowser\` option to \`true\`, e.g.,

new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
`);
    this.baseURL = a.baseURL, this.timeout = a.timeout ?? Ah.DEFAULT_TIMEOUT, this.logger = a.logger ?? console;
    const o = "warn";
    this.logLevel = o, this.logLevel = Fg(a.logLevel, "ClientOptions.logLevel", this) ?? Fg(Xo("ANTHROPIC_LOG"), "process.env['ANTHROPIC_LOG']", this) ?? o, this.fetchOptions = a.fetchOptions, this.maxRetries = a.maxRetries ?? 2, this.fetch = a.fetch ?? oz(), X(this, $i, cz), this._options = a, this.apiKey = typeof r == "string" ? r : null, this.authToken = n;
  }
  /**
   * Create a new client instance re-using the same options given to the current client with optional overriding.
   */
  withOptions(e) {
    return new this.constructor({
      ...this._options,
      baseURL: this.baseURL,
      maxRetries: this.maxRetries,
      timeout: this.timeout,
      logger: this.logger,
      logLevel: this.logLevel,
      fetch: this.fetch,
      fetchOptions: this.fetchOptions,
      apiKey: this.apiKey,
      authToken: this.authToken,
      ...e
    });
  }
  defaultQuery() {
    return this._options.defaultQuery;
  }
  validateHeaders({ values: e, nulls: r }) {
    if (!(e.get("x-api-key") || e.get("authorization")) && !(this.apiKey && e.get("x-api-key")) && !r.has("x-api-key") && !(this.authToken && e.get("authorization")) && !r.has("authorization"))
      throw new Error('Could not resolve authentication method. Expected either apiKey or authToken to be set. Or for one of the "X-Api-Key" or "Authorization" headers to be explicitly omitted');
  }
  async authHeaders(e) {
    return Pe([await this.apiKeyAuth(e), await this.bearerAuth(e)]);
  }
  async apiKeyAuth(e) {
    if (this.apiKey != null)
      return Pe([{ "X-Api-Key": this.apiKey }]);
  }
  async bearerAuth(e) {
    if (this.authToken != null)
      return Pe([{ Authorization: `Bearer ${this.authToken}` }]);
  }
  /**
   * Basic re-implementation of `qs.stringify` for primitive types.
   */
  stringifyQuery(e) {
    return Object.entries(e).filter(([r, n]) => typeof n < "u").map(([r, n]) => {
      if (typeof n == "string" || typeof n == "number" || typeof n == "boolean")
        return `${encodeURIComponent(r)}=${encodeURIComponent(n)}`;
      if (n === null)
        return `${encodeURIComponent(r)}=`;
      throw new pe(`Cannot stringify type ${typeof n}; Expected string, number, boolean, or null. If you need to pass nested query parameters, you can manually encode them, e.g. { query: { 'foo[key1]': value1, 'foo[key2]': value2 } }, and please open a GitHub issue requesting better support for your use case.`);
    }).join("&");
  }
  getUserAgent() {
    return `${this.constructor.name}/JS ${ts}`;
  }
  defaultIdempotencyKey() {
    return `stainless-node-retry-${Lv()}`;
  }
  makeStatusError(e, r, n, s) {
    return _t.generate(e, r, n, s);
  }
  buildURL(e, r, n) {
    const s = !N(this, Bu, "m", y0).call(this) && n || this.baseURL, a = JF(e) ? new URL(e) : new URL(s + (s.endsWith("/") && e.startsWith("/") ? e.slice(1) : e)), o = this.defaultQuery();
    return XF(o) || (r = { ...o, ...r }), typeof r == "object" && r && !Array.isArray(r) && (a.search = this.stringifyQuery(r)), a.toString();
  }
  _calculateNonstreamingTimeout(e) {
    if (3600 * e / 128e3 > 600)
      throw new pe("Streaming is required for operations that may take longer than 10 minutes. See https://github.com/anthropics/anthropic-sdk-typescript#streaming-responses for more details");
    return 600 * 1e3;
  }
  /**
   * Used as a callback for mutating the given `FinalRequestOptions` object.
   */
  async prepareOptions(e) {
  }
  /**
   * Used as a callback for mutating the given `RequestInit` object.
   *
   * This is useful for cases where you want to add certain headers based off of
   * the request properties, e.g. `method` or `url`.
   */
  async prepareRequest(e, { url: r, options: n }) {
  }
  get(e, r) {
    return this.methodRequest("get", e, r);
  }
  post(e, r) {
    return this.methodRequest("post", e, r);
  }
  patch(e, r) {
    return this.methodRequest("patch", e, r);
  }
  put(e, r) {
    return this.methodRequest("put", e, r);
  }
  delete(e, r) {
    return this.methodRequest("delete", e, r);
  }
  methodRequest(e, r, n) {
    return this.request(Promise.resolve(n).then((s) => ({ method: e, path: r, ...s })));
  }
  request(e, r = null) {
    return new Nc(this, this.makeRequest(e, r, void 0));
  }
  async makeRequest(e, r, n) {
    var g, w;
    const s = await e, a = s.maxRetries ?? this.maxRetries;
    r == null && (r = a), await this.prepareOptions(s);
    const { req: o, url: i, timeout: c } = await this.buildRequest(s, {
      retryCount: a - r
    });
    await this.prepareRequest(o, { url: i, options: s });
    const l = "log_" + (Math.random() * (1 << 24) | 0).toString(16).padStart(6, "0"), u = n === void 0 ? "" : `, retryOf: ${n}`, d = Date.now();
    if (vt(this).debug(`[${l}] sending request`, $n({
      retryOfRequestLogID: n,
      method: s.method,
      url: i,
      options: s,
      headers: o.headers
    })), (g = s.signal) != null && g.aborted)
      throw new ar();
    const p = new AbortController(), h = await this.fetchWithTimeout(i, o, c, p).catch(Lu), _ = Date.now();
    if (h instanceof globalThis.Error) {
      const E = `retrying, ${r} attempts remaining`;
      if ((w = s.signal) != null && w.aborted)
        throw new ar();
      const P = Da(h) || /timed? ?out/i.test(String(h) + ("cause" in h ? String(h.cause) : ""));
      if (r)
        return vt(this).info(`[${l}] connection ${P ? "timed out" : "failed"} - ${E}`), vt(this).debug(`[${l}] connection ${P ? "timed out" : "failed"} (${E})`, $n({
          retryOfRequestLogID: n,
          url: i,
          durationMs: _ - d,
          message: h.message
        })), this.retryRequest(s, r, n ?? l);
      throw vt(this).info(`[${l}] connection ${P ? "timed out" : "failed"} - error; no more retries left`), vt(this).debug(`[${l}] connection ${P ? "timed out" : "failed"} (error; no more retries left)`, $n({
        retryOfRequestLogID: n,
        url: i,
        durationMs: _ - d,
        message: h.message
      })), P ? new Fv() : new Tc({ cause: h });
    }
    const y = [...h.headers.entries()].filter(([E]) => E === "request-id").map(([E, P]) => ", " + E + ": " + JSON.stringify(P)).join(""), $ = `[${l}${u}${y}] ${o.method} ${i} ${h.ok ? "succeeded" : "failed"} with status ${h.status} in ${_ - d}ms`;
    if (!h.ok) {
      const E = await this.shouldRetry(h);
      if (r && E) {
        const ne = `retrying, ${r} attempts remaining`;
        return await iz(h.body), vt(this).info(`${$} - ${ne}`), vt(this).debug(`[${l}] response error (${ne})`, $n({
          retryOfRequestLogID: n,
          url: h.url,
          status: h.status,
          headers: h.headers,
          durationMs: _ - d
        })), this.retryRequest(s, r, n ?? l, h.headers);
      }
      const P = E ? "error; no more retries left" : "error; not retryable";
      vt(this).info(`${$} - ${P}`);
      const I = await h.text().catch((ne) => Lu(ne).message), D = Hv(I), z = D ? void 0 : I;
      throw vt(this).debug(`[${l}] response error (${P})`, $n({
        retryOfRequestLogID: n,
        url: h.url,
        status: h.status,
        headers: h.headers,
        message: z,
        durationMs: Date.now() - d
      })), this.makeStatusError(h.status, D, z, h.headers);
    }
    return vt(this).info($), vt(this).debug(`[${l}] response start`, $n({
      retryOfRequestLogID: n,
      url: h.url,
      status: h.status,
      headers: h.headers,
      durationMs: _ - d
    })), { response: h, options: s, controller: p, requestLogID: l, retryOfRequestLogID: n, startTime: d };
  }
  getAPIList(e, r, n) {
    return this.requestAPIList(r, { method: "get", path: e, ...n });
  }
  requestAPIList(e, r) {
    const n = this.makeRequest(r, null, void 0);
    return new yz(this, n, e);
  }
  async fetchWithTimeout(e, r, n, s) {
    const { signal: a, method: o, ...i } = r || {};
    a && a.addEventListener("abort", () => s.abort());
    const c = setTimeout(() => s.abort(), n), l = globalThis.ReadableStream && i.body instanceof globalThis.ReadableStream || typeof i.body == "object" && i.body !== null && Symbol.asyncIterator in i.body, u = {
      signal: s.signal,
      ...l ? { duplex: "half" } : {},
      method: "GET",
      ...i
    };
    o && (u.method = o.toUpperCase());
    try {
      return await this.fetch.call(void 0, e, u);
    } finally {
      clearTimeout(c);
    }
  }
  async shouldRetry(e) {
    const r = e.headers.get("x-should-retry");
    return r === "true" ? !0 : r === "false" ? !1 : e.status === 408 || e.status === 409 || e.status === 429 || e.status >= 500;
  }
  async retryRequest(e, r, n, s) {
    let a;
    const o = s == null ? void 0 : s.get("retry-after-ms");
    if (o) {
      const c = parseFloat(o);
      Number.isNaN(c) || (a = c);
    }
    const i = s == null ? void 0 : s.get("retry-after");
    if (i && !a) {
      const c = parseFloat(i);
      Number.isNaN(c) ? a = Date.parse(i) - Date.now() : a = c * 1e3;
    }
    if (!(a && 0 <= a && a < 60 * 1e3)) {
      const c = e.maxRetries ?? this.maxRetries;
      a = this.calculateDefaultRetryTimeoutMillis(r, c);
    }
    return await ez(a), this.makeRequest(e, r - 1, n);
  }
  calculateDefaultRetryTimeoutMillis(e, r) {
    const a = r - e, o = Math.min(0.5 * Math.pow(2, a), 8), i = 1 - Math.random() * 0.25;
    return o * i * 1e3;
  }
  calculateNonstreamingTimeout(e, r) {
    if (36e5 * e / 128e3 > 6e5 || r != null && e > r)
      throw new pe("Streaming is required for operations that may take longer than 10 minutes. See https://github.com/anthropics/anthropic-sdk-typescript#long-requests for more details");
    return 6e5;
  }
  async buildRequest(e, { retryCount: r = 0 } = {}) {
    const n = { ...e }, { method: s, path: a, query: o, defaultBaseURL: i } = n, c = this.buildURL(a, o, i);
    "timeout" in n && QF("timeout", n.timeout), n.timeout = n.timeout ?? this.timeout;
    const { bodyHeaders: l, body: u } = this.buildBody({ options: n }), d = await this.buildHeaders({ options: e, method: s, bodyHeaders: l, retryCount: r });
    return { req: {
      method: s,
      headers: d,
      ...n.signal && { signal: n.signal },
      ...globalThis.ReadableStream && u instanceof globalThis.ReadableStream && { duplex: "half" },
      ...u && { body: u },
      ...this.fetchOptions ?? {},
      ...n.fetchOptions ?? {}
    }, url: c, timeout: n.timeout };
  }
  async buildHeaders({ options: e, method: r, bodyHeaders: n, retryCount: s }) {
    let a = {};
    this.idempotencyHeader && r !== "get" && (e.idempotencyKey || (e.idempotencyKey = this.defaultIdempotencyKey()), a[this.idempotencyHeader] = e.idempotencyKey);
    const o = Pe([
      a,
      {
        Accept: "application/json",
        "User-Agent": this.getUserAgent(),
        "X-Stainless-Retry-Count": String(s),
        ...e.timeout ? { "X-Stainless-Timeout": String(Math.trunc(e.timeout / 1e3)) } : {},
        ...az(),
        ...this._options.dangerouslyAllowBrowser ? { "anthropic-dangerous-direct-browser-access": "true" } : void 0,
        "anthropic-version": "2023-06-01"
      },
      await this.authHeaders(e),
      this._options.defaultHeaders,
      n,
      e.headers
    ]);
    return this.validateHeaders(o), o.values;
  }
  buildBody({ options: { body: e, headers: r } }) {
    if (!e)
      return { bodyHeaders: void 0, body: void 0 };
    const n = Pe([r]);
    return (
      // Pass raw type verbatim
      ArrayBuffer.isView(e) || e instanceof ArrayBuffer || e instanceof DataView || typeof e == "string" && // Preserve legacy string encoding behavior for now
      n.values.has("content-type") || // `Blob` is superset of `File`
      globalThis.Blob && e instanceof globalThis.Blob || // `FormData` -> `multipart/form-data`
      e instanceof FormData || // `URLSearchParams` -> `application/x-www-form-urlencoded`
      e instanceof URLSearchParams || // Send chunked stream (each chunk has own `length`)
      globalThis.ReadableStream && e instanceof globalThis.ReadableStream ? { bodyHeaders: void 0, body: e } : typeof e == "object" && (Symbol.asyncIterator in e || Symbol.iterator in e && "next" in e && typeof e.next == "function") ? { bodyHeaders: void 0, body: Jv(e) } : N(this, $i, "f").call(this, { body: e, headers: n })
    );
  }
}
Ah = Ke, $i = /* @__PURE__ */ new WeakMap(), Bu = /* @__PURE__ */ new WeakSet(), y0 = function() {
  return this.baseURL !== "https://api.anthropic.com";
};
Ke.Anthropic = Ah;
Ke.HUMAN_PROMPT = jz;
Ke.AI_PROMPT = Mz;
Ke.DEFAULT_TIMEOUT = 6e5;
Ke.AnthropicError = pe;
Ke.APIError = _t;
Ke.APIConnectionError = Tc;
Ke.APIConnectionTimeoutError = Fv;
Ke.APIUserAbortError = ar;
Ke.NotFoundError = qv;
Ke.ConflictError = Bv;
Ke.RateLimitError = Gv;
Ke.BadRequestError = zv;
Ke.AuthenticationError = Uv;
Ke.InternalServerError = Wv;
Ke.PermissionDeniedError = Vv;
Ke.UnprocessableEntityError = Kv;
Ke.toFile = Ez;
class Qa extends Ke {
  constructor() {
    super(...arguments), this.completions = new p0(this), this.messages = new Ih(this), this.models = new g0(this), this.beta = new Ns(this);
  }
}
Qa.Completions = p0;
Qa.Messages = Ih;
Qa.Models = g0;
Qa.Beta = Ns;
class ry extends Sh {
  constructor(r) {
    super(r, "Anthropic");
    le(this, "client");
    this.client = new Qa({
      apiKey: r.apiKey
    });
  }
  convertMessages(r) {
    const n = r.find((a) => a.role === "system"), s = r.filter((a) => a.role !== "system");
    return {
      system: n == null ? void 0 : n.content,
      messages: s.map((a) => ({
        role: a.role,
        content: a.content
      }))
    };
  }
  async complete(r) {
    const { system: n, messages: s } = this.convertMessages(r.messages), a = await this.client.messages.create({
      model: r.model || this.config.model,
      max_tokens: r.maxTokens ?? 2e3,
      temperature: r.temperature ?? 0.7,
      system: n,
      messages: s
    }), o = a.content[0];
    return {
      content: o.type === "text" ? o.text : "",
      usage: {
        promptTokens: a.usage.input_tokens,
        completionTokens: a.usage.output_tokens,
        totalTokens: a.usage.input_tokens + a.usage.output_tokens,
        estimatedCost: this.estimateCost(
          a.usage.input_tokens,
          a.usage.output_tokens
        )
      },
      model: a.model,
      finishReason: a.stop_reason === "end_turn" ? "stop" : a.stop_reason
    };
  }
  async stream(r, n) {
    const { system: s, messages: a } = this.convertMessages(r.messages), o = await this.client.messages.stream({
      model: r.model || this.config.model,
      max_tokens: r.maxTokens ?? 2e3,
      temperature: r.temperature ?? 0.7,
      system: s,
      messages: a
    });
    for await (const i of o)
      i.type === "content_block_delta" && i.delta.type === "text_delta" && n({
        content: i.delta.text,
        done: !1,
        finishReason: null
      }), i.type === "message_stop" && n({
        content: "",
        done: !0,
        finishReason: "stop"
      });
  }
  async testConnection() {
    try {
      return await this.client.messages.create({
        model: this.config.model,
        max_tokens: 10,
        messages: [{ role: "user", content: "Hi" }]
      }), { success: !0 };
    } catch (r) {
      return {
        success: !1,
        error: r.message || "Failed to connect to Anthropic"
      };
    }
  }
  async getAvailableModels() {
    return [
      "claude-3-5-sonnet-20241022",
      "claude-3-5-haiku-20241022",
      "claude-3-opus-20240229",
      "claude-3-sonnet-20240229",
      "claude-3-haiku-20240307"
    ];
  }
  estimateCost(r, n) {
    const s = this.config.model;
    let a = 0, o = 0;
    return s.includes("claude-3-5-sonnet") ? (a = 3 / 1e6, o = 15 / 1e6) : s.includes("claude-3-5-haiku") ? (a = 0.8 / 1e6, o = 4 / 1e6) : s.includes("claude-3-opus") ? (a = 15 / 1e6, o = 75 / 1e6) : s.includes("claude-3-sonnet") ? (a = 3 / 1e6, o = 15 / 1e6) : s.includes("claude-3-haiku") && (a = 0.25 / 1e6, o = 1.25 / 1e6), r * a + n * o;
  }
}
var ny;
(function(t) {
  t.STRING = "string", t.NUMBER = "number", t.INTEGER = "integer", t.BOOLEAN = "boolean", t.ARRAY = "array", t.OBJECT = "object";
})(ny || (ny = {}));
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
var sy;
(function(t) {
  t.LANGUAGE_UNSPECIFIED = "language_unspecified", t.PYTHON = "python";
})(sy || (sy = {}));
var ay;
(function(t) {
  t.OUTCOME_UNSPECIFIED = "outcome_unspecified", t.OUTCOME_OK = "outcome_ok", t.OUTCOME_FAILED = "outcome_failed", t.OUTCOME_DEADLINE_EXCEEDED = "outcome_deadline_exceeded";
})(ay || (ay = {}));
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
const oy = ["user", "model", "function", "system"];
var iy;
(function(t) {
  t.HARM_CATEGORY_UNSPECIFIED = "HARM_CATEGORY_UNSPECIFIED", t.HARM_CATEGORY_HATE_SPEECH = "HARM_CATEGORY_HATE_SPEECH", t.HARM_CATEGORY_SEXUALLY_EXPLICIT = "HARM_CATEGORY_SEXUALLY_EXPLICIT", t.HARM_CATEGORY_HARASSMENT = "HARM_CATEGORY_HARASSMENT", t.HARM_CATEGORY_DANGEROUS_CONTENT = "HARM_CATEGORY_DANGEROUS_CONTENT", t.HARM_CATEGORY_CIVIC_INTEGRITY = "HARM_CATEGORY_CIVIC_INTEGRITY";
})(iy || (iy = {}));
var cy;
(function(t) {
  t.HARM_BLOCK_THRESHOLD_UNSPECIFIED = "HARM_BLOCK_THRESHOLD_UNSPECIFIED", t.BLOCK_LOW_AND_ABOVE = "BLOCK_LOW_AND_ABOVE", t.BLOCK_MEDIUM_AND_ABOVE = "BLOCK_MEDIUM_AND_ABOVE", t.BLOCK_ONLY_HIGH = "BLOCK_ONLY_HIGH", t.BLOCK_NONE = "BLOCK_NONE";
})(cy || (cy = {}));
var ly;
(function(t) {
  t.HARM_PROBABILITY_UNSPECIFIED = "HARM_PROBABILITY_UNSPECIFIED", t.NEGLIGIBLE = "NEGLIGIBLE", t.LOW = "LOW", t.MEDIUM = "MEDIUM", t.HIGH = "HIGH";
})(ly || (ly = {}));
var uy;
(function(t) {
  t.BLOCKED_REASON_UNSPECIFIED = "BLOCKED_REASON_UNSPECIFIED", t.SAFETY = "SAFETY", t.OTHER = "OTHER";
})(uy || (uy = {}));
var Ia;
(function(t) {
  t.FINISH_REASON_UNSPECIFIED = "FINISH_REASON_UNSPECIFIED", t.STOP = "STOP", t.MAX_TOKENS = "MAX_TOKENS", t.SAFETY = "SAFETY", t.RECITATION = "RECITATION", t.LANGUAGE = "LANGUAGE", t.BLOCKLIST = "BLOCKLIST", t.PROHIBITED_CONTENT = "PROHIBITED_CONTENT", t.SPII = "SPII", t.MALFORMED_FUNCTION_CALL = "MALFORMED_FUNCTION_CALL", t.OTHER = "OTHER";
})(Ia || (Ia = {}));
var dy;
(function(t) {
  t.TASK_TYPE_UNSPECIFIED = "TASK_TYPE_UNSPECIFIED", t.RETRIEVAL_QUERY = "RETRIEVAL_QUERY", t.RETRIEVAL_DOCUMENT = "RETRIEVAL_DOCUMENT", t.SEMANTIC_SIMILARITY = "SEMANTIC_SIMILARITY", t.CLASSIFICATION = "CLASSIFICATION", t.CLUSTERING = "CLUSTERING";
})(dy || (dy = {}));
var fy;
(function(t) {
  t.MODE_UNSPECIFIED = "MODE_UNSPECIFIED", t.AUTO = "AUTO", t.ANY = "ANY", t.NONE = "NONE";
})(fy || (fy = {}));
var hy;
(function(t) {
  t.MODE_UNSPECIFIED = "MODE_UNSPECIFIED", t.MODE_DYNAMIC = "MODE_DYNAMIC";
})(hy || (hy = {}));
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
class yt extends Error {
  constructor(e) {
    super(`[GoogleGenerativeAI Error]: ${e}`);
  }
}
class Zn extends yt {
  constructor(e, r) {
    super(e), this.response = r;
  }
}
class _0 extends yt {
  constructor(e, r, n, s) {
    super(e), this.status = r, this.statusText = n, this.errorDetails = s;
  }
}
class nn extends yt {
}
class $0 extends yt {
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
const Dz = "https://generativelanguage.googleapis.com", xz = "v1beta", Lz = "0.24.1", Fz = "genai-js";
var Dn;
(function(t) {
  t.GENERATE_CONTENT = "generateContent", t.STREAM_GENERATE_CONTENT = "streamGenerateContent", t.COUNT_TOKENS = "countTokens", t.EMBED_CONTENT = "embedContent", t.BATCH_EMBED_CONTENTS = "batchEmbedContents";
})(Dn || (Dn = {}));
class zz {
  constructor(e, r, n, s, a) {
    this.model = e, this.task = r, this.apiKey = n, this.stream = s, this.requestOptions = a;
  }
  toString() {
    var e, r;
    const n = ((e = this.requestOptions) === null || e === void 0 ? void 0 : e.apiVersion) || xz;
    let a = `${((r = this.requestOptions) === null || r === void 0 ? void 0 : r.baseUrl) || Dz}/${n}/${this.model}:${this.task}`;
    return this.stream && (a += "?alt=sse"), a;
  }
}
function Uz(t) {
  const e = [];
  return t != null && t.apiClient && e.push(t.apiClient), e.push(`${Fz}/${Lz}`), e.join(" ");
}
async function Vz(t) {
  var e;
  const r = new Headers();
  r.append("Content-Type", "application/json"), r.append("x-goog-api-client", Uz(t.requestOptions)), r.append("x-goog-api-key", t.apiKey);
  let n = (e = t.requestOptions) === null || e === void 0 ? void 0 : e.customHeaders;
  if (n) {
    if (!(n instanceof Headers))
      try {
        n = new Headers(n);
      } catch (s) {
        throw new nn(`unable to convert customHeaders value ${JSON.stringify(n)} to Headers: ${s.message}`);
      }
    for (const [s, a] of n.entries()) {
      if (s === "x-goog-api-key")
        throw new nn(`Cannot set reserved header name ${s}`);
      if (s === "x-goog-api-client")
        throw new nn(`Header name ${s} can only be set using the apiClient field`);
      r.append(s, a);
    }
  }
  return r;
}
async function qz(t, e, r, n, s, a) {
  const o = new zz(t, e, r, n, a);
  return {
    url: o.toString(),
    fetchOptions: Object.assign(Object.assign({}, Wz(a)), { method: "POST", headers: await Vz(o), body: s })
  };
}
async function eo(t, e, r, n, s, a = {}, o = fetch) {
  const { url: i, fetchOptions: c } = await qz(t, e, r, n, s, a);
  return Bz(i, c, o);
}
async function Bz(t, e, r = fetch) {
  let n;
  try {
    n = await r(t, e);
  } catch (s) {
    Kz(s, t);
  }
  return n.ok || await Gz(n, t), n;
}
function Kz(t, e) {
  let r = t;
  throw r.name === "AbortError" ? (r = new $0(`Request aborted when fetching ${e.toString()}: ${t.message}`), r.stack = t.stack) : t instanceof _0 || t instanceof nn || (r = new yt(`Error fetching from ${e.toString()}: ${t.message}`), r.stack = t.stack), r;
}
async function Gz(t, e) {
  let r = "", n;
  try {
    const s = await t.json();
    r = s.error.message, s.error.details && (r += ` ${JSON.stringify(s.error.details)}`, n = s.error.details);
  } catch {
  }
  throw new _0(`Error fetching from ${e.toString()}: [${t.status} ${t.statusText}] ${r}`, t.status, t.statusText, n);
}
function Wz(t) {
  const e = {};
  if ((t == null ? void 0 : t.signal) !== void 0 || (t == null ? void 0 : t.timeout) >= 0) {
    const r = new AbortController();
    (t == null ? void 0 : t.timeout) >= 0 && setTimeout(() => r.abort(), t.timeout), t != null && t.signal && t.signal.addEventListener("abort", () => {
      r.abort();
    }), e.signal = r.signal;
  }
  return e;
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
function Th(t) {
  return t.text = () => {
    if (t.candidates && t.candidates.length > 0) {
      if (t.candidates.length > 1 && console.warn(`This response had ${t.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`), wi(t.candidates[0]))
        throw new Zn(`${Xr(t)}`, t);
      return Hz(t);
    } else if (t.promptFeedback)
      throw new Zn(`Text not available. ${Xr(t)}`, t);
    return "";
  }, t.functionCall = () => {
    if (t.candidates && t.candidates.length > 0) {
      if (t.candidates.length > 1 && console.warn(`This response had ${t.candidates.length} candidates. Returning function calls from the first candidate only. Access response.candidates directly to use the other candidates.`), wi(t.candidates[0]))
        throw new Zn(`${Xr(t)}`, t);
      return console.warn("response.functionCall() is deprecated. Use response.functionCalls() instead."), py(t)[0];
    } else if (t.promptFeedback)
      throw new Zn(`Function call not available. ${Xr(t)}`, t);
  }, t.functionCalls = () => {
    if (t.candidates && t.candidates.length > 0) {
      if (t.candidates.length > 1 && console.warn(`This response had ${t.candidates.length} candidates. Returning function calls from the first candidate only. Access response.candidates directly to use the other candidates.`), wi(t.candidates[0]))
        throw new Zn(`${Xr(t)}`, t);
      return py(t);
    } else if (t.promptFeedback)
      throw new Zn(`Function call not available. ${Xr(t)}`, t);
  }, t;
}
function Hz(t) {
  var e, r, n, s;
  const a = [];
  if (!((r = (e = t.candidates) === null || e === void 0 ? void 0 : e[0].content) === null || r === void 0) && r.parts)
    for (const o of (s = (n = t.candidates) === null || n === void 0 ? void 0 : n[0].content) === null || s === void 0 ? void 0 : s.parts)
      o.text && a.push(o.text), o.executableCode && a.push("\n```" + o.executableCode.language + `
` + o.executableCode.code + "\n```\n"), o.codeExecutionResult && a.push("\n```\n" + o.codeExecutionResult.output + "\n```\n");
  return a.length > 0 ? a.join("") : "";
}
function py(t) {
  var e, r, n, s;
  const a = [];
  if (!((r = (e = t.candidates) === null || e === void 0 ? void 0 : e[0].content) === null || r === void 0) && r.parts)
    for (const o of (s = (n = t.candidates) === null || n === void 0 ? void 0 : n[0].content) === null || s === void 0 ? void 0 : s.parts)
      o.functionCall && a.push(o.functionCall);
  if (a.length > 0)
    return a;
}
const Zz = [
  Ia.RECITATION,
  Ia.SAFETY,
  Ia.LANGUAGE
];
function wi(t) {
  return !!t.finishReason && Zz.includes(t.finishReason);
}
function Xr(t) {
  var e, r, n;
  let s = "";
  if ((!t.candidates || t.candidates.length === 0) && t.promptFeedback)
    s += "Response was blocked", !((e = t.promptFeedback) === null || e === void 0) && e.blockReason && (s += ` due to ${t.promptFeedback.blockReason}`), !((r = t.promptFeedback) === null || r === void 0) && r.blockReasonMessage && (s += `: ${t.promptFeedback.blockReasonMessage}`);
  else if (!((n = t.candidates) === null || n === void 0) && n[0]) {
    const a = t.candidates[0];
    wi(a) && (s += `Candidate was blocked due to ${a.finishReason}`, a.finishMessage && (s += `: ${a.finishMessage}`));
  }
  return s;
}
function xa(t) {
  return this instanceof xa ? (this.v = t, this) : new xa(t);
}
function Jz(t, e, r) {
  if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
  var n = r.apply(t, e || []), s, a = [];
  return s = {}, o("next"), o("throw"), o("return"), s[Symbol.asyncIterator] = function() {
    return this;
  }, s;
  function o(p) {
    n[p] && (s[p] = function(h) {
      return new Promise(function(_, y) {
        a.push([p, h, _, y]) > 1 || i(p, h);
      });
    });
  }
  function i(p, h) {
    try {
      c(n[p](h));
    } catch (_) {
      d(a[0][3], _);
    }
  }
  function c(p) {
    p.value instanceof xa ? Promise.resolve(p.value.v).then(l, u) : d(a[0][2], p);
  }
  function l(p) {
    i("next", p);
  }
  function u(p) {
    i("throw", p);
  }
  function d(p, h) {
    p(h), a.shift(), a.length && i(a[0][0], a[0][1]);
  }
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
const my = /^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;
function Xz(t) {
  const e = t.body.pipeThrough(new TextDecoderStream("utf8", { fatal: !0 })), r = eU(e), [n, s] = r.tee();
  return {
    stream: Qz(n),
    response: Yz(s)
  };
}
async function Yz(t) {
  const e = [], r = t.getReader();
  for (; ; ) {
    const { done: n, value: s } = await r.read();
    if (n)
      return Th(tU(e));
    e.push(s);
  }
}
function Qz(t) {
  return Jz(this, arguments, function* () {
    const r = t.getReader();
    for (; ; ) {
      const { value: n, done: s } = yield xa(r.read());
      if (s)
        break;
      yield yield xa(Th(n));
    }
  });
}
function eU(t) {
  const e = t.getReader();
  return new ReadableStream({
    start(n) {
      let s = "";
      return a();
      function a() {
        return e.read().then(({ value: o, done: i }) => {
          if (i) {
            if (s.trim()) {
              n.error(new yt("Failed to parse stream"));
              return;
            }
            n.close();
            return;
          }
          s += o;
          let c = s.match(my), l;
          for (; c; ) {
            try {
              l = JSON.parse(c[1]);
            } catch {
              n.error(new yt(`Error parsing JSON response: "${c[1]}"`));
              return;
            }
            n.enqueue(l), s = s.substring(c[0].length), c = s.match(my);
          }
          return a();
        }).catch((o) => {
          let i = o;
          throw i.stack = o.stack, i.name === "AbortError" ? i = new $0("Request aborted when reading from the stream") : i = new yt("Error reading from the stream"), i;
        });
      }
    }
  });
}
function tU(t) {
  const e = t[t.length - 1], r = {
    promptFeedback: e == null ? void 0 : e.promptFeedback
  };
  for (const n of t) {
    if (n.candidates) {
      let s = 0;
      for (const a of n.candidates)
        if (r.candidates || (r.candidates = []), r.candidates[s] || (r.candidates[s] = {
          index: s
        }), r.candidates[s].citationMetadata = a.citationMetadata, r.candidates[s].groundingMetadata = a.groundingMetadata, r.candidates[s].finishReason = a.finishReason, r.candidates[s].finishMessage = a.finishMessage, r.candidates[s].safetyRatings = a.safetyRatings, a.content && a.content.parts) {
          r.candidates[s].content || (r.candidates[s].content = {
            role: a.content.role || "user",
            parts: []
          });
          const o = {};
          for (const i of a.content.parts)
            i.text && (o.text = i.text), i.functionCall && (o.functionCall = i.functionCall), i.executableCode && (o.executableCode = i.executableCode), i.codeExecutionResult && (o.codeExecutionResult = i.codeExecutionResult), Object.keys(o).length === 0 && (o.text = ""), r.candidates[s].content.parts.push(o);
        }
      s++;
    }
    n.usageMetadata && (r.usageMetadata = n.usageMetadata);
  }
  return r;
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
async function w0(t, e, r, n) {
  const s = await eo(
    e,
    Dn.STREAM_GENERATE_CONTENT,
    t,
    /* stream */
    !0,
    JSON.stringify(r),
    n
  );
  return Xz(s);
}
async function v0(t, e, r, n) {
  const a = await (await eo(
    e,
    Dn.GENERATE_CONTENT,
    t,
    /* stream */
    !1,
    JSON.stringify(r),
    n
  )).json();
  return {
    response: Th(a)
  };
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
function b0(t) {
  if (t != null) {
    if (typeof t == "string")
      return { role: "system", parts: [{ text: t }] };
    if (t.text)
      return { role: "system", parts: [t] };
    if (t.parts)
      return t.role ? t : { role: "system", parts: t.parts };
  }
}
function La(t) {
  let e = [];
  if (typeof t == "string")
    e = [{ text: t }];
  else
    for (const r of t)
      typeof r == "string" ? e.push({ text: r }) : e.push(r);
  return rU(e);
}
function rU(t) {
  const e = { role: "user", parts: [] }, r = { role: "function", parts: [] };
  let n = !1, s = !1;
  for (const a of t)
    "functionResponse" in a ? (r.parts.push(a), s = !0) : (e.parts.push(a), n = !0);
  if (n && s)
    throw new yt("Within a single message, FunctionResponse cannot be mixed with other type of part in the request for sending chat message.");
  if (!n && !s)
    throw new yt("No content is provided for sending chat message.");
  return n ? e : r;
}
function nU(t, e) {
  var r;
  let n = {
    model: e == null ? void 0 : e.model,
    generationConfig: e == null ? void 0 : e.generationConfig,
    safetySettings: e == null ? void 0 : e.safetySettings,
    tools: e == null ? void 0 : e.tools,
    toolConfig: e == null ? void 0 : e.toolConfig,
    systemInstruction: e == null ? void 0 : e.systemInstruction,
    cachedContent: (r = e == null ? void 0 : e.cachedContent) === null || r === void 0 ? void 0 : r.name,
    contents: []
  };
  const s = t.generateContentRequest != null;
  if (t.contents) {
    if (s)
      throw new nn("CountTokensRequest must have one of contents or generateContentRequest, not both.");
    n.contents = t.contents;
  } else if (s)
    n = Object.assign(Object.assign({}, n), t.generateContentRequest);
  else {
    const a = La(t);
    n.contents = [a];
  }
  return { generateContentRequest: n };
}
function gy(t) {
  let e;
  return t.contents ? e = t : e = { contents: [La(t)] }, t.systemInstruction && (e.systemInstruction = b0(t.systemInstruction)), e;
}
function sU(t) {
  return typeof t == "string" || Array.isArray(t) ? { content: La(t) } : t;
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
const yy = [
  "text",
  "inlineData",
  "functionCall",
  "functionResponse",
  "executableCode",
  "codeExecutionResult"
], aU = {
  user: ["text", "inlineData"],
  function: ["functionResponse"],
  model: ["text", "functionCall", "executableCode", "codeExecutionResult"],
  // System instructions shouldn't be in history anyway.
  system: ["text"]
};
function oU(t) {
  let e = !1;
  for (const r of t) {
    const { role: n, parts: s } = r;
    if (!e && n !== "user")
      throw new yt(`First content should be with role 'user', got ${n}`);
    if (!oy.includes(n))
      throw new yt(`Each item should include role field. Got ${n} but valid roles are: ${JSON.stringify(oy)}`);
    if (!Array.isArray(s))
      throw new yt("Content should have 'parts' property with an array of Parts");
    if (s.length === 0)
      throw new yt("Each Content should have at least one part");
    const a = {
      text: 0,
      inlineData: 0,
      functionCall: 0,
      functionResponse: 0,
      fileData: 0,
      executableCode: 0,
      codeExecutionResult: 0
    };
    for (const i of s)
      for (const c of yy)
        c in i && (a[c] += 1);
    const o = aU[n];
    for (const i of yy)
      if (!o.includes(i) && a[i] > 0)
        throw new yt(`Content with role '${n}' can't contain '${i}' part`);
    e = !0;
  }
}
function _y(t) {
  var e;
  if (t.candidates === void 0 || t.candidates.length === 0)
    return !1;
  const r = (e = t.candidates[0]) === null || e === void 0 ? void 0 : e.content;
  if (r === void 0 || r.parts === void 0 || r.parts.length === 0)
    return !1;
  for (const n of r.parts)
    if (n === void 0 || Object.keys(n).length === 0 || n.text !== void 0 && n.text === "")
      return !1;
  return !0;
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
const $y = "SILENT_ERROR";
class iU {
  constructor(e, r, n, s = {}) {
    this.model = r, this.params = n, this._requestOptions = s, this._history = [], this._sendPromise = Promise.resolve(), this._apiKey = e, n != null && n.history && (oU(n.history), this._history = n.history);
  }
  /**
   * Gets the chat history so far. Blocked prompts are not added to history.
   * Blocked candidates are not added to history, nor are the prompts that
   * generated them.
   */
  async getHistory() {
    return await this._sendPromise, this._history;
  }
  /**
   * Sends a chat message and receives a non-streaming
   * {@link GenerateContentResult}.
   *
   * Fields set in the optional {@link SingleRequestOptions} parameter will
   * take precedence over the {@link RequestOptions} values provided to
   * {@link GoogleGenerativeAI.getGenerativeModel }.
   */
  async sendMessage(e, r = {}) {
    var n, s, a, o, i, c;
    await this._sendPromise;
    const l = La(e), u = {
      safetySettings: (n = this.params) === null || n === void 0 ? void 0 : n.safetySettings,
      generationConfig: (s = this.params) === null || s === void 0 ? void 0 : s.generationConfig,
      tools: (a = this.params) === null || a === void 0 ? void 0 : a.tools,
      toolConfig: (o = this.params) === null || o === void 0 ? void 0 : o.toolConfig,
      systemInstruction: (i = this.params) === null || i === void 0 ? void 0 : i.systemInstruction,
      cachedContent: (c = this.params) === null || c === void 0 ? void 0 : c.cachedContent,
      contents: [...this._history, l]
    }, d = Object.assign(Object.assign({}, this._requestOptions), r);
    let p;
    return this._sendPromise = this._sendPromise.then(() => v0(this._apiKey, this.model, u, d)).then((h) => {
      var _;
      if (_y(h.response)) {
        this._history.push(l);
        const y = Object.assign({
          parts: [],
          // Response seems to come back without a role set.
          role: "model"
        }, (_ = h.response.candidates) === null || _ === void 0 ? void 0 : _[0].content);
        this._history.push(y);
      } else {
        const y = Xr(h.response);
        y && console.warn(`sendMessage() was unsuccessful. ${y}. Inspect response object for details.`);
      }
      p = h;
    }).catch((h) => {
      throw this._sendPromise = Promise.resolve(), h;
    }), await this._sendPromise, p;
  }
  /**
   * Sends a chat message and receives the response as a
   * {@link GenerateContentStreamResult} containing an iterable stream
   * and a response promise.
   *
   * Fields set in the optional {@link SingleRequestOptions} parameter will
   * take precedence over the {@link RequestOptions} values provided to
   * {@link GoogleGenerativeAI.getGenerativeModel }.
   */
  async sendMessageStream(e, r = {}) {
    var n, s, a, o, i, c;
    await this._sendPromise;
    const l = La(e), u = {
      safetySettings: (n = this.params) === null || n === void 0 ? void 0 : n.safetySettings,
      generationConfig: (s = this.params) === null || s === void 0 ? void 0 : s.generationConfig,
      tools: (a = this.params) === null || a === void 0 ? void 0 : a.tools,
      toolConfig: (o = this.params) === null || o === void 0 ? void 0 : o.toolConfig,
      systemInstruction: (i = this.params) === null || i === void 0 ? void 0 : i.systemInstruction,
      cachedContent: (c = this.params) === null || c === void 0 ? void 0 : c.cachedContent,
      contents: [...this._history, l]
    }, d = Object.assign(Object.assign({}, this._requestOptions), r), p = w0(this._apiKey, this.model, u, d);
    return this._sendPromise = this._sendPromise.then(() => p).catch((h) => {
      throw new Error($y);
    }).then((h) => h.response).then((h) => {
      if (_y(h)) {
        this._history.push(l);
        const _ = Object.assign({}, h.candidates[0].content);
        _.role || (_.role = "model"), this._history.push(_);
      } else {
        const _ = Xr(h);
        _ && console.warn(`sendMessageStream() was unsuccessful. ${_}. Inspect response object for details.`);
      }
    }).catch((h) => {
      h.message !== $y && console.error(h);
    }), p;
  }
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
async function cU(t, e, r, n) {
  return (await eo(e, Dn.COUNT_TOKENS, t, !1, JSON.stringify(r), n)).json();
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
async function lU(t, e, r, n) {
  return (await eo(e, Dn.EMBED_CONTENT, t, !1, JSON.stringify(r), n)).json();
}
async function uU(t, e, r, n) {
  const s = r.requests.map((o) => Object.assign(Object.assign({}, o), { model: e }));
  return (await eo(e, Dn.BATCH_EMBED_CONTENTS, t, !1, JSON.stringify({ requests: s }), n)).json();
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
class wy {
  constructor(e, r, n = {}) {
    this.apiKey = e, this._requestOptions = n, r.model.includes("/") ? this.model = r.model : this.model = `models/${r.model}`, this.generationConfig = r.generationConfig || {}, this.safetySettings = r.safetySettings || [], this.tools = r.tools, this.toolConfig = r.toolConfig, this.systemInstruction = b0(r.systemInstruction), this.cachedContent = r.cachedContent;
  }
  /**
   * Makes a single non-streaming call to the model
   * and returns an object containing a single {@link GenerateContentResponse}.
   *
   * Fields set in the optional {@link SingleRequestOptions} parameter will
   * take precedence over the {@link RequestOptions} values provided to
   * {@link GoogleGenerativeAI.getGenerativeModel }.
   */
  async generateContent(e, r = {}) {
    var n;
    const s = gy(e), a = Object.assign(Object.assign({}, this._requestOptions), r);
    return v0(this.apiKey, this.model, Object.assign({ generationConfig: this.generationConfig, safetySettings: this.safetySettings, tools: this.tools, toolConfig: this.toolConfig, systemInstruction: this.systemInstruction, cachedContent: (n = this.cachedContent) === null || n === void 0 ? void 0 : n.name }, s), a);
  }
  /**
   * Makes a single streaming call to the model and returns an object
   * containing an iterable stream that iterates over all chunks in the
   * streaming response as well as a promise that returns the final
   * aggregated response.
   *
   * Fields set in the optional {@link SingleRequestOptions} parameter will
   * take precedence over the {@link RequestOptions} values provided to
   * {@link GoogleGenerativeAI.getGenerativeModel }.
   */
  async generateContentStream(e, r = {}) {
    var n;
    const s = gy(e), a = Object.assign(Object.assign({}, this._requestOptions), r);
    return w0(this.apiKey, this.model, Object.assign({ generationConfig: this.generationConfig, safetySettings: this.safetySettings, tools: this.tools, toolConfig: this.toolConfig, systemInstruction: this.systemInstruction, cachedContent: (n = this.cachedContent) === null || n === void 0 ? void 0 : n.name }, s), a);
  }
  /**
   * Gets a new {@link ChatSession} instance which can be used for
   * multi-turn chats.
   */
  startChat(e) {
    var r;
    return new iU(this.apiKey, this.model, Object.assign({ generationConfig: this.generationConfig, safetySettings: this.safetySettings, tools: this.tools, toolConfig: this.toolConfig, systemInstruction: this.systemInstruction, cachedContent: (r = this.cachedContent) === null || r === void 0 ? void 0 : r.name }, e), this._requestOptions);
  }
  /**
   * Counts the tokens in the provided request.
   *
   * Fields set in the optional {@link SingleRequestOptions} parameter will
   * take precedence over the {@link RequestOptions} values provided to
   * {@link GoogleGenerativeAI.getGenerativeModel }.
   */
  async countTokens(e, r = {}) {
    const n = nU(e, {
      model: this.model,
      generationConfig: this.generationConfig,
      safetySettings: this.safetySettings,
      tools: this.tools,
      toolConfig: this.toolConfig,
      systemInstruction: this.systemInstruction,
      cachedContent: this.cachedContent
    }), s = Object.assign(Object.assign({}, this._requestOptions), r);
    return cU(this.apiKey, this.model, n, s);
  }
  /**
   * Embeds the provided content.
   *
   * Fields set in the optional {@link SingleRequestOptions} parameter will
   * take precedence over the {@link RequestOptions} values provided to
   * {@link GoogleGenerativeAI.getGenerativeModel }.
   */
  async embedContent(e, r = {}) {
    const n = sU(e), s = Object.assign(Object.assign({}, this._requestOptions), r);
    return lU(this.apiKey, this.model, n, s);
  }
  /**
   * Embeds an array of {@link EmbedContentRequest}s.
   *
   * Fields set in the optional {@link SingleRequestOptions} parameter will
   * take precedence over the {@link RequestOptions} values provided to
   * {@link GoogleGenerativeAI.getGenerativeModel }.
   */
  async batchEmbedContents(e, r = {}) {
    const n = Object.assign(Object.assign({}, this._requestOptions), r);
    return uU(this.apiKey, this.model, e, n);
  }
}
/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
class dU {
  constructor(e) {
    this.apiKey = e;
  }
  /**
   * Gets a {@link GenerativeModel} instance for the provided model name.
   */
  getGenerativeModel(e, r) {
    if (!e.model)
      throw new yt("Must provide a model name. Example: genai.getGenerativeModel({ model: 'my-model-name' })");
    return new wy(this.apiKey, e, r);
  }
  /**
   * Creates a {@link GenerativeModel} instance from provided content cache.
   */
  getGenerativeModelFromCachedContent(e, r, n) {
    if (!e.name)
      throw new nn("Cached content must contain a `name` field.");
    if (!e.model)
      throw new nn("Cached content must contain a `model` field.");
    const s = ["model", "systemInstruction"];
    for (const o of s)
      if (r != null && r[o] && e[o] && (r == null ? void 0 : r[o]) !== e[o]) {
        if (o === "model") {
          const i = r.model.startsWith("models/") ? r.model.replace("models/", "") : r.model, c = e.model.startsWith("models/") ? e.model.replace("models/", "") : e.model;
          if (i === c)
            continue;
        }
        throw new nn(`Different value for "${o}" specified in modelParams (${r[o]}) and cachedContent (${e[o]})`);
      }
    const a = Object.assign(Object.assign({}, r), { model: e.model, tools: e.tools, toolConfig: e.toolConfig, systemInstruction: e.systemInstruction, cachedContent: e });
    return new wy(this.apiKey, a, n);
  }
}
class vy extends Sh {
  constructor(r) {
    super(r, "Google Gemini");
    le(this, "client");
    this.client = new dU(r.apiKey);
  }
  convertMessages(r) {
    const n = r.find((a) => a.role === "system"), s = r.filter((a) => a.role !== "system");
    return {
      systemInstruction: n == null ? void 0 : n.content,
      contents: s.map((a) => ({
        role: a.role === "assistant" ? "model" : "user",
        parts: [{ text: a.content }]
      }))
    };
  }
  async complete(r) {
    var d, p;
    const { systemInstruction: n, contents: s } = this.convertMessages(r.messages), i = (await this.client.getGenerativeModel({
      model: r.model || this.config.model,
      systemInstruction: n
    }).generateContent({
      contents: s,
      generationConfig: {
        temperature: r.temperature ?? 0.7,
        maxOutputTokens: r.maxTokens ?? 2e3,
        topP: r.topP ?? 1
      }
    })).response, c = i.text(), l = this.countTokens(
      r.messages.map((h) => h.content).join(" ")
    ), u = this.countTokens(c);
    return {
      content: c,
      usage: {
        promptTokens: l,
        completionTokens: u,
        totalTokens: l + u,
        estimatedCost: this.estimateCost(l, u)
      },
      model: r.model || this.config.model,
      finishReason: ((p = (d = i.candidates) == null ? void 0 : d[0]) == null ? void 0 : p.finishReason) === "STOP" ? "stop" : null
    };
  }
  async stream(r, n) {
    const { systemInstruction: s, contents: a } = this.convertMessages(r.messages), i = await this.client.getGenerativeModel({
      model: r.model || this.config.model,
      systemInstruction: s
    }).generateContentStream({
      contents: a,
      generationConfig: {
        temperature: r.temperature ?? 0.7,
        maxOutputTokens: r.maxTokens ?? 2e3,
        topP: r.topP ?? 1
      }
    });
    for await (const c of i.stream) {
      const l = c.text();
      l && n({
        content: l,
        done: !1,
        finishReason: null
      });
    }
    n({
      content: "",
      done: !0,
      finishReason: "stop"
    });
  }
  async testConnection() {
    try {
      return await this.client.getGenerativeModel({ model: this.config.model }).generateContent({
        contents: [{ role: "user", parts: [{ text: "Hi" }] }],
        generationConfig: { maxOutputTokens: 10 }
      }), { success: !0 };
    } catch (r) {
      return {
        success: !1,
        error: r.message || "Failed to connect to Google Gemini"
      };
    }
  }
  async getAvailableModels() {
    return [
      "gemini-1.5-pro-latest",
      "gemini-1.5-pro",
      "gemini-1.5-flash-latest",
      "gemini-1.5-flash",
      "gemini-pro"
    ];
  }
  estimateCost(r, n) {
    const s = this.config.model;
    let a = 0, o = 0;
    return s.includes("1.5-pro") ? (a = 1.25 / 1e6, o = 5 / 1e6) : s.includes("1.5-flash") ? (a = 0.075 / 1e6, o = 0.3 / 1e6) : s.includes("pro") && (a = 0.5 / 1e6, o = 1.5 / 1e6), r * a + n * o;
  }
}
const fU = {
  activeProvider: "openai",
  providers: {
    openai: {
      apiKey: "",
      model: "gpt-4-turbo",
      organization: ""
    },
    anthropic: {
      apiKey: "",
      model: "claude-3-5-sonnet-20241022"
    },
    gemini: {
      apiKey: "",
      model: "gemini-1.5-pro-latest"
    }
  },
  usage: {
    totalTokens: 0,
    totalCost: 0,
    lastReset: (/* @__PURE__ */ new Date()).toISOString()
  }
};
class hU {
  constructor() {
    le(this, "store");
    le(this, "providers", /* @__PURE__ */ new Map());
    this.store = new q2({
      name: "ai-settings",
      defaults: fU
      // Note: Encryption disabled for development. Enable for production with proper key management.
      // encryptionKey: 'ghostwriter-ai-encryption-key-v1',
    });
  }
  /**
   * Get all AI settings
   */
  getSettings() {
    return this.store.store;
  }
  /**
   * Update AI settings
   */
  updateSettings(e) {
    this.store.store = { ...this.store.store, ...e }, this.providers.clear();
  }
  /**
   * Set API key for a provider
   */
  setApiKey(e, r) {
    const n = this.getSettings();
    n.providers[e].apiKey = r, this.updateSettings(n);
  }
  /**
   * Set model for a provider
   */
  setModel(e, r) {
    const n = this.getSettings();
    n.providers[e].model = r, this.updateSettings(n);
  }
  /**
   * Set active provider
   */
  setActiveProvider(e) {
    this.updateSettings({ activeProvider: e });
  }
  /**
   * Get the active provider instance
   */
  getActiveProvider() {
    const e = this.getSettings(), r = e.activeProvider;
    if (this.providers.has(r))
      return this.providers.get(r);
    const n = e.providers[r];
    if (!n.apiKey)
      return null;
    let s = null;
    switch (r) {
      case "openai": {
        const a = e.providers.openai;
        s = new Tg({
          apiKey: a.apiKey,
          model: a.model,
          organization: a.organization
        });
        break;
      }
      case "anthropic":
        s = new ry({
          apiKey: n.apiKey,
          model: n.model
        });
        break;
      case "gemini":
        s = new vy({
          apiKey: n.apiKey,
          model: n.model
        });
        break;
    }
    return s && this.providers.set(r, s), s;
  }
  /**
   * Get a specific provider instance
   */
  getProvider(e) {
    const r = this.getSettings(), n = r.providers[e];
    if (!n.apiKey)
      return null;
    if (this.providers.has(e))
      return this.providers.get(e);
    let s = null;
    switch (e) {
      case "openai": {
        const a = r.providers.openai;
        s = new Tg({
          apiKey: a.apiKey,
          model: a.model,
          organization: a.organization
        });
        break;
      }
      case "anthropic":
        s = new ry({
          apiKey: n.apiKey,
          model: n.model
        });
        break;
      case "gemini":
        s = new vy({
          apiKey: n.apiKey,
          model: n.model
        });
        break;
    }
    return s && this.providers.set(e, s), s;
  }
  /**
   * Track usage statistics
   */
  trackUsage(e, r) {
    const n = this.getSettings();
    n.usage.totalTokens += e, n.usage.totalCost += r, this.updateSettings(n);
  }
  /**
   * Reset usage statistics
   */
  resetUsage() {
    this.updateSettings({
      usage: {
        totalTokens: 0,
        totalCost: 0,
        lastReset: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  }
  /**
   * Clear all settings (for testing/reset)
   */
  clearSettings() {
    this.store.clear(), this.providers.clear();
  }
}
let Ql = null;
function pU() {
  return Ql || (Ql = new hU()), Ql;
}
const E0 = Ee.dirname(k0(import.meta.url));
ke.transports.file.level = "info";
ke.transports.console.level = "debug";
process.env.APP_ROOT = Ee.join(E0, "..");
const Ku = process.env.VITE_DEV_SERVER_URL, EV = Ee.join(process.env.APP_ROOT, "dist-electron"), S0 = Ee.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = Ku ? Ee.join(process.env.APP_ROOT, "public") : S0;
let H;
function mU() {
  const t = [
    // File Menu
    {
      label: "File",
      submenu: [
        {
          label: "New Project",
          accelerator: "CmdOrCtrl+N",
          click: () => {
            H == null || H.webContents.send("menu:new-project");
          }
        },
        {
          label: "Open Project...",
          accelerator: "CmdOrCtrl+O",
          click: () => {
            H == null || H.webContents.send("menu:open-project");
          }
        },
        { type: "separator" },
        {
          label: "Save Project",
          accelerator: "CmdOrCtrl+S",
          click: () => {
            H == null || H.webContents.send("menu:save-project");
          }
        },
        {
          label: "Save Project As...",
          accelerator: "CmdOrCtrl+Shift+S",
          click: () => {
            H == null || H.webContents.send("menu:save-project-as");
          }
        },
        { type: "separator" },
        {
          label: "Close Project",
          accelerator: "CmdOrCtrl+W",
          click: () => {
            H == null || H.webContents.send("menu:close-project");
          }
        },
        { type: "separator" },
        {
          label: "Exit",
          accelerator: process.platform === "darwin" ? "Cmd+Q" : "Alt+F4",
          click: () => {
            ms.quit();
          }
        }
      ]
    },
    // Edit Menu
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "delete" },
        { type: "separator" },
        { role: "selectAll" }
      ]
    },
    // View Menu
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" }
      ]
    },
    // Project Menu
    {
      label: "Project",
      submenu: [
        {
          label: "Add Character",
          accelerator: "CmdOrCtrl+Shift+C",
          click: () => {
            H == null || H.webContents.send("menu:add-entity", "character");
          }
        },
        {
          label: "Add Location",
          accelerator: "CmdOrCtrl+Shift+L",
          click: () => {
            H == null || H.webContents.send("menu:add-entity", "location");
          }
        },
        {
          label: "Add Item",
          accelerator: "CmdOrCtrl+Shift+I",
          click: () => {
            H == null || H.webContents.send("menu:add-entity", "item");
          }
        },
        {
          label: "Add Lore",
          accelerator: "CmdOrCtrl+Shift+O",
          click: () => {
            H == null || H.webContents.send("menu:add-entity", "lore");
          }
        },
        { type: "separator" },
        {
          label: "New Scene",
          accelerator: "CmdOrCtrl+Shift+N",
          click: () => {
            H == null || H.webContents.send("menu:add-node", "scene");
          }
        },
        {
          label: "New Chapter",
          click: () => {
            H == null || H.webContents.send("menu:add-node", "chapter");
          }
        }
      ]
    },
    // Window Menu
    {
      label: "Window",
      submenu: [
        { role: "minimize" },
        { role: "zoom" },
        { type: "separator" },
        {
          label: "Settings",
          accelerator: "CmdOrCtrl+,",
          click: () => {
            H == null || H.webContents.send("menu:open-settings");
          }
        },
        ...process.platform === "darwin" ? [
          { type: "separator" },
          { role: "front" },
          { type: "separator" },
          { role: "window" }
        ] : [
          { role: "close" }
        ]
      ]
    },
    // Help Menu
    {
      label: "Help",
      submenu: [
        {
          label: "About Ghostwriter",
          click: () => {
            Fa.showMessageBox(H, {
              type: "info",
              title: "About Ghostwriter Desktop",
              message: "Ghostwriter Desktop",
              detail: `A local-first creative writing IDE with AI assistance.
Version 1.0.0

Built with Electron, React, and TypeScript.`
            });
          }
        },
        { type: "separator" },
        {
          label: "Documentation",
          click: () => {
            H == null || H.webContents.send("menu:show-docs");
          }
        }
      ]
    }
  ], e = Ch.buildFromTemplate(t);
  Ch.setApplicationMenu(e);
}
function R0() {
  const t = process.platform === "darwin";
  H = new by({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    frame: !1,
    titleBarStyle: t ? "hiddenInset" : "hidden",
    titleBarOverlay: t ? void 0 : {
      color: "#09090B",
      symbolColor: "#D99E36",
      height: 40
    },
    icon: Ee.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: Ee.join(E0, "preload.mjs"),
      contextIsolation: !0,
      nodeIntegration: !1
    }
  }), mU(), H.webContents.on("did-finish-load", () => {
    H == null || H.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  }), Ku ? H.loadURL(Ku) : H.loadFile(Ee.join(S0, "index.html"));
}
Ie.handle("project:create", async (t, { title: e, author: r }) => {
  try {
    return ke.info(`Creating new project: ${e} by ${r}`), { success: !0, data: await jP(e, r) };
  } catch (n) {
    return ke.error("Failed to create project:", n), { success: !1, error: n.message };
  }
});
Ie.handle("project:open", async (t, { filePath: e } = {}) => {
  try {
    let r = e;
    if (!r) {
      const s = await Fa.showOpenDialog(H, {
        title: "Open Ghostwriter Project",
        properties: ["openFile"],
        filters: [
          { name: "Ghostwriter Projects", extensions: ["ghost"] },
          { name: "All Files", extensions: ["*"] }
        ]
      });
      if (s.canceled || s.filePaths.length === 0)
        return { success: !1, canceled: !0 };
      r = s.filePaths[0];
    }
    return ke.info(`Opening project: ${r}`), { success: !0, data: await MP(r), filePath: r };
  } catch (r) {
    return ke.error("Failed to open project:", r), { success: !1, error: r.message };
  }
});
Ie.handle("project:save", async (t, { filePath: e, data: r }) => {
  try {
    let n = e;
    if (!n) {
      const a = await Fa.showSaveDialog(H, {
        title: "Save Ghostwriter Project",
        defaultPath: `${r.manifest.title}.ghost`,
        filters: [
          { name: "Ghostwriter Projects", extensions: ["ghost"] },
          { name: "All Files", extensions: ["*"] }
        ]
      });
      if (a.canceled || !a.filePath)
        return { success: !1, canceled: !0 };
      n = a.filePath;
    }
    return ke.info(`Saving project: ${n}`), await DP(n, r), { success: !0, savedAt: (/* @__PURE__ */ new Date()).toISOString(), filePath: n };
  } catch (n) {
    return ke.error("Failed to save project:", n), { success: !1, error: n.message };
  }
});
Ie.handle("project:validate", async (t, { data: e }) => {
  try {
    return xP(e);
  } catch (r) {
    return ke.error("Validation error:", r), { valid: !1, errors: [r.message] };
  }
});
Ie.handle("assets:copy-image", async (t, { sourcePath: e, projectPath: r }) => {
  try {
    let n = e;
    if (!n) {
      const a = await Fa.showOpenDialog(H, {
        title: "Select Image",
        properties: ["openFile"],
        filters: [
          { name: "Images", extensions: ["png", "jpg", "jpeg", "gif", "webp", "svg"] },
          { name: "All Files", extensions: ["*"] }
        ]
      });
      if (a.canceled || a.filePaths.length === 0)
        return { success: !1, canceled: !0 };
      n = a.filePaths[0];
    }
    return ke.info(`Copying image asset: ${n}`), { success: !0, ...await LP(n, r) };
  } catch (n) {
    return ke.error("Failed to copy image:", n), { success: !1, error: n.message };
  }
});
Ie.handle("file:create", async (t, { path: e, content: r }) => {
  try {
    return { success: !0, path: await zP(e, r) };
  } catch (n) {
    return ke.error("Failed to create file:", n), { success: !1, error: n.message };
  }
});
Ie.handle("file:write", async (t, { path: e, content: r }) => {
  try {
    return { success: !0, path: await UP(e, r) };
  } catch (n) {
    return ke.error("Failed to write file:", n), { success: !1, error: n.message };
  }
});
Ie.handle("file:read", async (t, { path: e }) => {
  try {
    return { success: !0, content: await VP(e) };
  } catch (r) {
    return ke.error("Failed to read file:", r), { success: !1, error: r.message };
  }
});
Ie.handle("file:delete", async (t, { path: e }) => {
  try {
    return { success: !0, path: await qP(e) };
  } catch (r) {
    return ke.error("Failed to delete file:", r), { success: !1, error: r.message };
  }
});
Ie.handle("file:choose-directory", async () => {
  try {
    const t = await Fa.showOpenDialog(H, {
      title: "Choose Project Location",
      properties: ["openDirectory", "createDirectory"]
    });
    return t.canceled || t.filePaths.length === 0 ? { success: !1, canceled: !0 } : { success: !0, path: t.filePaths[0] };
  } catch (t) {
    return ke.error("Failed to choose directory:", t), { success: !1, error: t.message };
  }
});
Ie.handle("file:create-directory", async (t, { path: e }) => {
  try {
    return { success: !0, path: await FP(e) };
  } catch (r) {
    return ke.error("Failed to create directory:", r), { success: !1, error: r.message };
  }
});
Ie.handle(
  "ai:search-lore",
  async (t, {
    projectId: e,
    query: r,
    limit: n = 10,
    entityType: s
  }) => {
    try {
      return await za(e), { success: !0, results: await WP(r, n, s) };
    } catch (a) {
      return ke.error("Failed to search lore:", a), { success: !1, error: a.message };
    }
  }
);
Ie.handle(
  "ai:index-codex",
  async (t, { projectId: e, entries: r }) => {
    try {
      return await za(e), await i_(r), { success: !0, count: r.length };
    } catch (n) {
      return ke.error("Failed to index codex:", n), { success: !1, error: n.message };
    }
  }
);
Ie.handle(
  "ai:rebuild-index",
  async (t, { projectId: e, entries: r }) => {
    try {
      return await za(e), await GP(r), { success: !0, count: r.length };
    } catch (n) {
      return ke.error("Failed to rebuild index:", n), { success: !1, error: n.message };
    }
  }
);
Ie.handle("ai:get-index-stats", async (t, { projectId: e }) => {
  try {
    return await za(e), { success: !0, stats: await ZP() };
  } catch (r) {
    return ke.error("Failed to get index stats:", r), { success: !1, error: r.message };
  }
});
Ie.handle("ai:delete-entry", async (t, { projectId: e, entityId: r }) => {
  try {
    return await za(e), await HP(r), { success: !0 };
  } catch (n) {
    return ke.error("Failed to delete entry from index:", n), { success: !1, error: n.message };
  }
});
const wr = pU();
Ie.handle("ai:get-settings", async () => {
  try {
    return { success: !0, settings: wr.getSettings() };
  } catch (t) {
    return ke.error("Failed to get AI settings:", t), { success: !1, error: t.message };
  }
});
Ie.handle("ai:update-settings", async (t, e) => {
  try {
    return wr.updateSettings(e), { success: !0 };
  } catch (r) {
    return ke.error("Failed to update AI settings:", r), { success: !1, error: r.message };
  }
});
Ie.handle("ai:set-api-key", async (t, { provider: e, apiKey: r }) => {
  try {
    return wr.setApiKey(e, r), { success: !0 };
  } catch (n) {
    return ke.error("Failed to set API key:", n), { success: !1, error: n.message };
  }
});
Ie.handle("ai:set-model", async (t, { provider: e, model: r }) => {
  try {
    return wr.setModel(e, r), { success: !0 };
  } catch (n) {
    return ke.error("Failed to set model:", n), { success: !1, error: n.message };
  }
});
Ie.handle("ai:set-active-provider", async (t, e) => {
  try {
    return wr.setActiveProvider(e), { success: !0 };
  } catch (r) {
    return ke.error("Failed to set active provider:", r), { success: !1, error: r.message };
  }
});
Ie.handle("ai:test-connection", async (t, e) => {
  try {
    const r = wr.getProvider(e);
    if (!r)
      return { success: !1, error: "API key not configured" };
    const n = await r.testConnection();
    return { success: n.success, error: n.error };
  } catch (r) {
    return ke.error("Failed to test connection:", r), { success: !1, error: r.message };
  }
});
Ie.handle("ai:get-models", async (t, e) => {
  try {
    const r = wr.getProvider(e);
    return r ? { success: !0, models: await r.getAvailableModels() } : { success: !1, error: "API key not configured" };
  } catch (r) {
    return ke.error("Failed to get models:", r), { success: !1, error: r.message };
  }
});
Ie.handle("ai:complete", async (t, e) => {
  try {
    const r = wr.getActiveProvider();
    if (!r)
      return { success: !1, error: "No active AI provider configured" };
    const n = await r.complete(e);
    return wr.trackUsage(n.usage.totalTokens, n.usage.estimatedCost), { success: !0, result: n };
  } catch (r) {
    return ke.error("AI completion failed:", r), { success: !1, error: r.message };
  }
});
Ie.handle("ai:reset-usage", async () => {
  try {
    return wr.resetUsage(), { success: !0 };
  } catch (t) {
    return ke.error("Failed to reset usage:", t), { success: !1, error: t.message };
  }
});
Ie.handle("window:minimize", () => {
  H == null || H.minimize();
});
Ie.handle("window:maximize", () => {
  H != null && H.isMaximized() ? H.unmaximize() : H == null || H.maximize();
});
Ie.handle("window:close", () => {
  H == null || H.close();
});
Ie.handle("window:is-maximized", () => (H == null ? void 0 : H.isMaximized()) || !1);
ms.on("window-all-closed", () => {
  process.platform !== "darwin" && (ms.quit(), H = null);
});
ms.on("activate", () => {
  by.getAllWindows().length === 0 && R0();
});
ms.whenReady().then(R0);
export {
  EV as MAIN_DIST,
  S0 as RENDERER_DIST,
  Ku as VITE_DEV_SERVER_URL
};
