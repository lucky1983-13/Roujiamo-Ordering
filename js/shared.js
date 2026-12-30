'use strict';

// Classic scripts also work when the HTML files are opened directly from disk.
const $ = selector => document.querySelector(selector);
const price = 10;
const icons = {
  receipt: '<path d="M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2zM9 9h6m-6 5h5"/>',
  store: '<path d="M4 11v10h16V11M2 9l3-6h14l3 6a3.35 3.35 0 0 1-6.7 0 3.3 3.3 0 0 1-6.6 0A3.35 3.35 0 0 1 2 9Zm7 12v-6h6v6"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  shield: '<path d="M12 2q4 3 9 3c0 9-1 13-9 17C4 18 3 14 3 5q5 0 9-3Zm-4 9 3 3 5-5"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  volume: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  muted: '<path d="M3 9h4l5-5v16l-5-5H3zm13 1 5 5m0-5-5 5"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon">' + icons[name] + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });

let timer;
function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { box.hidden = true; }, 3200);
}
function element(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  if (content != null) node.textContent = content;
  return node;
}
function formatTime(ms) {
  const date = new Date(ms);
  const pad = n => String(n).padStart(2, '0');
  return pad(date.getMonth()+1) + '-' + pad(date.getDate()) + ' ' +
    [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join(':');
}

const orders = (() => {
  const prefix = 'qj-roujiamo:v1:';
  const numberKey = prefix + 'serial';
  const record = prefix + 'order:';
  const listeners = new Set();
  let previous;
  let failure = false;
  function read() {
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(record)) continue;
      const item = localStorage.getItem(key);
      if (item) list.push(JSON.parse(item));
    }
    return list.sort((a, b) => a.created - b.created || a.id.localeCompare(b.id, 'en', {numeric:true}));
  }
  function sync() {
    try {
      const list = read();
      const snapshot = JSON.stringify(list);
      failure = false;
      if (snapshot === previous) return;
      previous = snapshot;
      for (const listener of listeners) listener(list);
    } catch (error) {
      console.error(error);
      if (!failure) toast('无法读取演示订单，请检查浏览器的本地存储权限');
      failure = true;
    }
  }
  // Web Locks serializes writes across tabs. Separate records avoid overwriting unrelated orders.
  async function change(action) {
    try {
      const result = navigator.locks
        ? await navigator.locks.request(prefix + 'write', action)
        : action();
      sync();
      return result;
    } catch (error) {
      console.error(error);
      toast('未能保存更改，请检查浏览器存储权限或可用空间');
      return null;
    }
  }
  const create = draft => change(() => {
    let serial = Number(localStorage.getItem(numberKey) || 0) + 1;
    let id = String(serial).padStart(3, '0');
    if (!navigator.locks) {
      // In older browsers a random suffix distinguishes simultaneous checkouts.
      const random = crypto.getRandomValues(new Uint32Array(1))[0];
      id += '-' + random.toString(36).toUpperCase();
    }
    while (localStorage.getItem(record + id)) id = String(++serial).padStart(3, '0');
    const order = {
      ...draft, id, amount: draft.qty * price, paid: true, done: false, created: Date.now()
    };
    localStorage.setItem(numberKey, String(serial));
    localStorage.setItem(record + id, JSON.stringify(order));
    return order;
  });
  const complete = id => change(() => {
    const order = JSON.parse(localStorage.getItem(record + id));
    if (!order || order.done) return false;
    order.done = true;
    localStorage.setItem(record + id, JSON.stringify(order));
    return true;
  });
  const clear = () => change(() => {
    // Preserve the serial to prevent previously issued numbers from being reused.
    for (const order of read()) localStorage.removeItem(record + order.id);
    return true;
  });
  window.addEventListener('storage', e => {
    if (!e.key || e.key.startsWith(record)) sync();
  });
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', sync);
  // Some browsers omit storage events on file URLs.
  setInterval(sync, 2000);
  function watch(listener) {
    listeners.add(listener);
    previous = undefined;
    sync();
  }
  return { watch, create, complete, clear };
})();
