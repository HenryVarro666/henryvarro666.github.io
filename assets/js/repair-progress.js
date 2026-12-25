(() => {
  "use strict";

  const key = "cc.repair-english.v1";
  const course = "repair-english", version = 1, total = 28;
  const tasks = ["read", "listen", "speak"];
  const listeners = new Set();
  const empty = () => Array.from({ length: total }, () => ({
    read: false, listen: false, speak: false, done: ""
  }));
  let days = empty();
  let store = null;

  function today() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
  }

  function validDate(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const date = new Date(s + "T00:00:00Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === s;
  }

  const fields = (obj, count) => obj !== null && typeof obj === "object" &&
    !Array.isArray(obj) && Object.keys(obj).length === count;
  const complete = row => tasks.every(k => row[k]);

  function validDay(row) {
    return fields(row, 4) && tasks.every(k => typeof row[k] === "boolean") &&
      (complete(row) ? validDate(row.done) : row.done === "");
  }

  function decode(text) {
    let data;
    // A complete backup is only a few kilobytes.
    if (typeof text === "string" && text.length <= 65536) {
      try { data = JSON.parse(text); } catch { /* reject below */ }
    }
    if (!fields(data, 3) || data.course !== course || data.version !== version ||
        !Array.isArray(data.days) || data.days.length !== total || !data.days.every(validDay)) {
      throw new TypeError("Invalid repair English progress backup");
    }
    return data.days;
  }

  const exportJSON = () => JSON.stringify({ course, version, days });
  const notify = () => listeners.forEach(fn => fn());

  function save() {
    if (store) {
      try { store.setItem(key, exportJSON()); }
      catch { store = null; } // Keep unsaved changes in memory for export.
    }
    notify();
  }

  // Read the current value rather than replaying a possibly stale storage event.
  function refresh() {
    if (!store) return false;
    let text;
    try { text = store.getItem(key); }
    catch { store = null; return true; }
    let next;
    try { next = text === null ? empty() : decode(text); }
    catch { return false; } // Never replace working progress with a damaged copy.
    if (days.every((row, i) => row.done === next[i].done &&
        tasks.every(k => row[k] === next[i][k]))) return false;
    days = next;
    return true;
  }

  try { store = window.localStorage; } catch { /* storage blocked */ }
  refresh();
  window.addEventListener("storage", e => {
    if (e.storageArea === store && (e.key === key || e.key === null) && refresh()) notify();
  });
  window.addEventListener("pageshow", () => { if (refresh()) notify(); });

  function index(day) {
    if (!Number.isInteger(day) || day < 1 || day > total) throw new RangeError("Invalid day");
    return day - 1;
  }

  window.repairProgress = {
    get(day) { return { ...days[index(day)] }; },
    set(day, task, checked) {
      const i = index(day);
      if (!tasks.includes(task) || typeof checked !== "boolean") throw new TypeError("Invalid task");
      const changed = refresh();
      const row = days[i];
      if (row[task] === checked) {
        if (changed) notify();
        return;
      }
      row[task] = checked;
      row.done = complete(row) ? today() : "";
      save();
    },
    exportJSON,
    importJSON(text) {
      const backup = decode(text);
      refresh();
      days.forEach((row, i) => {
        const incoming = backup[i];
        for (const k of tasks) row[k] = row[k] || incoming[k];
        // Two partial records can together finish the day for the first time.
        row.done = row.done || incoming.done || (complete(row) ? today() : "");
      });
      save();
      return days.map(row => ({ ...row }));
    },
    subscribe(callback) {
      if (typeof callback !== "function") throw new TypeError("Invalid listener");
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    isPersistent() { return !!store; }
  };
})();
