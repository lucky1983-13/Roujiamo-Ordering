'use strict';

let context;
let soundEnabled = false;
let known;
let list = [];
let showDone = false;

function displayAudio() {
  $('#sound').innerHTML = soundEnabled ? icon('volume') + '声音已开启' : icon('muted') + '开启声音';
  $('#sound').setAttribute('aria-pressed', String(soundEnabled));
  $('#sound-hint').textContent = soundEnabled
    ? '新订单自动提醒，请保持页面打开并留意设备音量。'
    : '点击「开启声音」允许提示音，静音时仍会自动接单。';
}
async function enableAudio() {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    context ||= new Audio();
    await context.resume();
    soundEnabled = context.state === 'running';
    if (!soundEnabled) throw new Error('Audio unavailable');
  } catch {
    soundEnabled = false;
    toast('浏览器未允许播放，请检查声音权限');
  }
  displayAudio();
}
function ring() {
  if (!soundEnabled) return;
  if (context.state !== 'running') {
    soundEnabled = false;
    displayAudio();
    toast('声音已暂停，请重新开启');
    return;
  }
  [659, 880, 1109].forEach((frequency, index) => {
    const start = context.currentTime + index * 0.17;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.23, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
    tone.connect(gain).connect(context.destination);
    tone.start(start);
    tone.stop(start + 0.6);
  });
}
$('#sound').onclick = async () => {
  if (soundEnabled) {
    soundEnabled = false;
    displayAudio();
  } else {
    await enableAudio();
    ring();
  }
};
$('#test').onclick = async () => {
  await enableAudio();
  ring();
  if (soundEnabled) toast('正在播放测试提示音，接单声音已开启');
};

const examples = [
  {qty: 2, tags: ['不要青椒','半肥半瘦'], note: '两个分开装'},
  {qty: 1, tags: ['少放辣椒','多瘦肉'], note: ''},
  {qty: 3, tags: ['不要辣椒'], note: '不要香菜'},
  {qty: 1, tags: ['多肥肉'], note: ''},
  {qty: 2, tags: [], note: ''}
];
$('#simulate').onclick = async () => {
  const example = examples[list.length % examples.length];
  // A first simulation is also a user gesture that can unlock browser audio.
  if (!context) await enableAudio();
  showDone = false;
  await orders.create({...example, source:'demo'});
};
$('#clear').onclick = () => $('#confirm-clear').showModal();
$('#cancel').onclick = () => $('#confirm-clear').close();
$('#confirm').onclick = async () => {
  $('#confirm-clear').close();
  if (await orders.clear()) toast('已清除本浏览器的演示订单');
};
$('#done').onclick = () => { showDone = true; render(); };
$('#pending').onclick = () => { showDone = false; render(); };

function orderCard(order) {
  const card = element('article', 'order-card panel' + (order.done ? ' completed' : ''));
  const head = element('div', 'row');
  head.append(element('h2', '', order.id + ' 号'), element('strong', '', '肉夹馍 × ' + order.qty));
  const tags = element('div', 'tags');
  for (const text of order.tags.length ? order.tags : ['默认口味']) {
    tags.append(element('span', order.tags.length ? '' : 'default-tag', text));
  }
  card.append(head, tags);
  if (order.note) card.append(element('p', 'customer-note', '备注：' + order.note));
  const meta = element('div', 'row meta');
  meta.append(element('time', '', formatTime(order.created)),
    element('span', 'finished', '已付款（模拟）¥' + order.amount));
  card.append(meta);
  if (!order.done) {
    const finish = element('button', 'primary');
    finish.innerHTML = icon('check') + '标记完成';
    finish.setAttribute('aria-label', '标记完成 ' + order.id + ' 号');
    finish.onclick = async () => {
      finish.disabled = true;
      const ok = await orders.complete(order.id);
      finish.disabled = false;
      if (ok) toast(order.id + ' 号已完成');
    };
    card.append(finish);
  }
  return card;
}
function render() {
  const pending = list.filter(order => !order.done);
  const done = list.filter(order => order.done);
  const sum = items => items.reduce((count, order) => count + order.qty, 0);
  $('#pending-count').textContent = $('#pending span').textContent = pending.length;
  $('#done span').textContent = done.length;
  $('#pending-qty').textContent = sum(pending);
  $('#all-qty').textContent = sum(list);
  $('#clear').disabled = !list.length;
  $('#done').setAttribute('aria-pressed', String(showDone));
  $('#pending').setAttribute('aria-pressed', String(!showDone));
  const visible = showDone ? done : pending;
  const container = $('#orders');
  container.replaceChildren(...visible.map(orderCard));
  if (!visible.length) {
    const empty = element('div', 'empty panel');
    empty.innerHTML = icon('receipt');
    empty.append(element('h2', '', showDone ? '暂无已完成订单' : '暂无待处理订单'),
      element('p', '', showDone ? '完成的订单将保留在这里' : '顾客模拟付款后，订单会自动显示在这里'));
    container.append(empty);
  }
}
orders.watch(items => {
  const added = known && items.filter(o => !known.has(o.id) && !o.done);
  known = new Set(items.map(o => o.id));
  list = items;
  render();
  if (added?.length) {
    ring();
    const last = added[added.length - 1];
    toast(added.length > 1 ? '收到 ' + added.length + ' 笔新订单' : '新订单　' + last.id + ' 号 · ' + last.qty + ' 个');
  }
});
