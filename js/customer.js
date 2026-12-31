'use strict';

let qty = 1;
let draft;
let mine = [];
let submitting = false;
const choices = [...document.querySelectorAll('.choice')];
const selected = btn => btn.getAttribute('aria-pressed') === 'true';
for (const btn of choices) {
  btn.onclick = () => {
    const next = !selected(btn);
    for (const other of choices) {
      if (other.dataset.group === btn.dataset.group) other.setAttribute('aria-pressed', 'false');
    }
    btn.setAttribute('aria-pressed', String(next));
  };
}
function updateQuantity(value) {
  qty = Math.min(99, Math.max(1, value));
  $('#quantity').value = qty;
  $('#total').value = price * qty;
  $('#minus').disabled = qty === 1;
  $('#plus').disabled = qty === 99;
}
$('#minus').onclick = () => updateQuantity(qty - 1);
$('#plus').onclick = () => updateQuantity(qty + 1);
$('#note').oninput = () => { $('#counter').textContent = $('#note').value.length + '/80'; };

function details(target, rows) {
  const list = $(target);
  list.replaceChildren();
  for (const [label, value] of rows) {
    list.append(element('dt', '', label), element('dd', '', value));
  }
}
function preferences(order) {
  return [['口味偏好', order.tags.join('、') || '默认口味'], ['订单备注', order.note || '无']];
}
function showView(name) {
  for (const id of ['menu', 'confirmation', 'receipt', 'mode']) {
    $('#' + id).hidden = !(id === name || (name === 'menu' && id === 'mode'));
  }
}
function renderReceipt(order) {
  $('#pickup').textContent = order.id;
  $('#progress').textContent = order.done ? '已完成，请到摊位取餐' : '等待制作，请留意叫号';
  $('#progress').classList.toggle('finished', order.done);
  details('#receipt-info', [
    ['订单编号', order.id], ['腊汁肉夹馍', order.qty + ' 个'], ...preferences(order),
    ['应付金额', '¥' + order.amount], ['下单时间', formatTime(order.created)]
  ]);
}
function route() {
  if ($('#history').open) $('#history').close();
  const hash = location.hash;
  if (hash === '#confirm' && draft) {
    $('#confirm-qty').textContent = '× ' + draft.qty;
    details('#confirm-info', preferences(draft));
    $('#confirm-total').textContent = '¥' + draft.qty * price;
    showView('confirmation');
  } else if (hash.startsWith('#order/')) {
    const order = mine.find(item => item.id === hash.slice(7));
    if (order) {
      renderReceipt(order);
      showView('receipt');
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      toast('该订单已清除或不在此浏览器中');
      showView('menu');
    }
  } else {
    if (hash) history.replaceState(null, '', location.pathname + location.search);
    showView('menu');
  }
  window.scrollTo(0, 0);
}
function go(hash, replace = false) {
  if (replace) history.replaceState(null, '', hash || location.pathname + location.search);
  else history.pushState(null, '', hash);
  route();
}
window.addEventListener('popstate', route);
$('#order-form').onsubmit = event => {
  event.preventDefault();
  draft = {
    qty, tags: choices.filter(selected).map(btn => btn.textContent),
    note: $('#note').value.trim(), source: 'customer'
  };
  go('#confirm');
};
$('#back').onclick = () => go('', true);
$('#take-number').onclick = async () => {
  if (!draft || submitting) return;
  submitting = true;
  $('#take-number').disabled = true;
  const order = await orders.create(draft);
  submitting = false;
  $('#take-number').disabled = false;
  if (!order) return;
  draft = null;
  updateQuantity(1);
  choices.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
  $('#note').value = '';
  $('#note').oninput();
  go('#order/' + order.id, true);
};
$('#again').onclick = () => go('', true);

function renderHistory() {
  const list = $('#history-list');
  list.replaceChildren();
  if (!mine.length) list.append(element('p', 'empty', '暂无订单，确认取号后即可在这里查看'));
  for (const order of mine) {
    const button = element('button', 'history-entry row');
    const summary = element('div', '');
    summary.append(element('strong', '', order.id + ' 号 · ' + order.qty + ' 个'),
      element('small', '', formatTime(order.created) + '　¥' + order.amount));
    button.append(summary, element('span', order.done ? 'finished' : '', order.done ? '已完成 ›' : '待处理 ›'));
    button.onclick = () => go('#order/' + order.id);
    list.append(button);
  }
}
$('#history-btn').onclick = () => {
  renderHistory();
  $('#history').showModal();
};
$('.close').onclick = () => $('#history').close();
let first = true;
orders.watch(list => {
  mine = list.filter(item => item.source === 'customer').reverse();
  $('#history-dot').hidden = !mine.some(order => !order.done);
  if ($('#history').open) renderHistory();
  if (first) {
    first = false;
    route();
  } else if (location.hash.startsWith('#order/')) {
    const order = mine.find(item => item.id === location.hash.slice(7));
    if (order) renderReceipt(order);
    else route();
  }
});
