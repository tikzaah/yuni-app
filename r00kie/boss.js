/* R00KIE ลงบอส: loaded by index.html only when the boss menu opens. Uses window.R00 (api, toast, job list…) from there. */
(() => {
const R = window.R00, esc = R.esc, MIN = 60000;
let B = null, off = 0, stack = [], cur = {v: 'main'}, sheet = null, root;
const IMG = {}; // character pictures, id -> {u, src}
const tabs = {};
const now = () => Date.now() + off;
const bkk = ms => new Date(ms + 7 * 36e5), z2 = n => String(n).padStart(2, '0');
const DAY = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'], MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const hm = ms => z2(bkk(ms).getUTCHours()) + ':' + z2(bkk(ms).getUTCMinutes());
const day = ms => { const d = bkk(ms); return DAY[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; };
const day0 = ms => Math.floor((ms + 7 * 36e5) / 864e5) * 864e5 - 7 * 36e5; // midnight in Bangkok
const when = ms => day(ms) + ' · ' + hm(ms);
const end = p => p.ready + p.dur * MIN;
const left = ms => { const n = Math.ceil((ms - now()) / MIN); if (n <= 0) return 'ถึงเวลาแล้ว'; const h = Math.floor(n / 60), d = Math.floor(h / 24); return 'อีก ' + (d ? d + ' วัน ' + h % 24 + ' ชม.' : h ? h + ' ชม. ' + n % 60 + ' นาที' : n + ' นาที'); };
const capT = n => n ? (n >= 1e6 ? Number((n / 1e6).toFixed(1)).toLocaleString('en-US') + ' ล้าน' : n.toLocaleString('en-US')) : '-';
const def = k => B.bosses.find(b => b[0] === k);
const label = p => def(p.boss)[1] + (p.mode ? ' ' + p.mode : '') + ' · ตี้ ' + p.no;
const party = id => B.parties.find(p => p.id === id);
const mineIn = p => p.members.find(m => m.uid === B.uid);
const status = p => p.ready ? ['P', 'READY ' + p.members.length + '/6'] : ['I', 'IN PROCESS ' + p.members.length + '/6'];
const canJoin = p => !mineIn(p) && p.members.length < 6;
const canAdd = id => { const p = party(id); return p && p.members.length < 6; };
const every = ms => DAY[bkk(ms).getUTCDay()] + ' ' + hm(ms); // weekly slot
const nameOf = (p, uid) => (p.members.find(m => m.uid === uid) || {}).name || '-';
const tag = c => c.main ? '<span class="tm">ตัวหลัก</span>' : '<span class="ts">ตัวรอง</span>';
const pic = c => esc((IMG[c.id] && IMG[c.id].src) || R.ciSrc({charName: c.name, job: c.job}) || '');
const im = c => `<img src="${pic(c)}" alt="" data-ci="${esc(c.id)}">`;
const STILL = ['archon', 'azazelle']; // MapleStory M originals: no game sprite found, the still picture sways instead
const anim = k => STILL.includes(k) ? `<img class="still" src="boss/${k}.jpg" alt="">` : `<img src="boss/${k}.webp" alt="" onerror="this.onerror=null;this.src='boss/${k}.jpg'">`;
const q3 = (s, o = {}) => `<div class="q3">${[['HP', s.hp, v => v.toLocaleString('en-US')], ['Capacity Damage', s.cap, capT], ['Defence Ignore', s.def, v => v + '%']]
  .map(([t, v, f], i) => `<div class="${o.req && bad(s, o.req)[i] ? 'no' : ''}">${t}<b>${v ? f(v) + (o.plus ? '+' : '') : o.plus ? 'ไม่กำหนด' : '-'}</b></div>`).join('')}</div>`;
const bad = (s, r) => [r.hp && s.hp < r.hp, r.cap && s.cap < r.cap, r.def && s.def < r.def];
const fails = (s, r) => bad(s, r).filter(Boolean).length;
const WEEK = 7 * 864e5, weekOf = t => B.week + Math.floor((t - B.week) / WEEK) * WEEK;
const weekBoss = c => k => B.parties.find(p => p.boss === k && p.members.some(m => m.id === c.id));
const head = (t, x = '') => `<div class="zt"><button data-b="back" aria-label="กลับ">‹</button><span style="flex:1">${t}</span>${x}</div>`;

/* ---------- views ---------- */
function vMain() {
  const c = B.chars[0], need = B.parties.filter(canJoin).length;
  return (c ? `<div class="zp" style="border:1px solid #f2b632;padding:11px 12px"><div class="zmr" style="padding:0">${im(c)}<div><b>${esc(c.name)}</b> ${tag(c)}<br><span class="zm">${esc(c.job)}${B.chars.length > 1 ? ' · มี ' + B.chars.length + ' ตัว' : ''}</span></div><button class="zs on" data-b="go" data-v="chars">อัพเดทตัวละคร</button></div>${q3(c)}</div>`
    : `<div class="zp" style="border:1px solid #f2b632"><b>ยังไม่มีตัวละคร</b><div class="zm" style="margin:4px 0 10px">เพิ่มตัวละครก่อน ถึงจะเข้าตี้ได้</div><button class="zb y" data-b="go" data-v="edit">+ เพิ่มตัวละคร</button></div>`)
  + `<button class="need" data-b="go" data-v="need">ตี้ที่ขาดคน<span>${need} ตี้</span></button>
  <div class="zh" style="margin-bottom:10px;font-size:19px">เลือกบอส<span class="zm">รีเซ็ต ${day(B.end)} 23:00</span></div>
  <div class="bg">${B.bosses.map(b => `<button class="bt" data-b="go" data-v="boss" data-k="${b[0]}">${anim(b[0])}<b>${b[1]}</b></button>`).join('')}<button class="bt own" data-b="go" data-v="mine">ตารางลงบอส<br>ของฉัน</button></div>`;
}
const strip = (p, t, s, st) => `<div class="st"><img src="boss/${p.boss}.jpg" alt=""><b>${t}<small>${s}</small></b><em>${st}</em></div>`;
const slots = p => `<div class="sl">${[0, 1, 2, 3, 4, 5].map(i => p.members[i] ? `<div>${im(p.members[i])}</div>` : `<div class="e"${B.add ? ` data-b="add" data-p="${p.id}"` : ''}>+</div>`).join('')}</div>`;
function card(p, withBoss) {
  const [c, s] = status(p), t = p.ready ? when(p.call) + '–' + hm(p.call + p.dur * MIN) : 'โหวตเวลาอยู่ · ' + p.dur + ' นาที'; // dates are the coming run
  return `<div class="pc ${c}">${strip(p, withBoss ? esc(label(p)) : 'ตี้ ' + p.no + ' · ' + esc(nameOf(p, p.leader)), t, withBoss ? 'ขาด ' + (6 - p.members.length) : s)}<div class="pb">${slots(p)}${q3(p.rs, {plus: 1})}
  <div class="z2"><button class="zb" data-b="go" data-v="party" data-p="${p.id}">${mineIn(p) ? 'ตี้ของฉัน' : 'ดูตี้'}</button>${canJoin(p) ? `<button class="zb g" data-b="join" data-p="${p.id}">เข้าตี้</button>` : ''}</div>${B.add && p.members.length < 6 ? `<button class="zs" style="width:100%;margin-top:8px" data-b="add" data-p="${p.id}">+ เพิ่มคนจากรายชื่อ</button>` : ''}</div></div>`;
}
function vBoss() {
  const d = def(cur.k); if (!d) return vMain();
  const modes = d[2], mode = modes.length ? (modes.includes(tabs[cur.k]) ? tabs[cur.k] : modes[0]) : '';
  const L = B.parties.filter(p => p.boss === cur.k && p.mode === mode);
  let no = 1; while (L.some(p => p.no === no)) no++;
  return head(d[1]) + (modes.length ? `<div class="tb">${modes.map(m => { const n = B.parties.filter(p => p.boss === cur.k && p.mode === m ).length; return `<button class="${m === mode ? 'on' : ''}" data-b="tab" data-m="${m}">${m}${n ? ' (' + n + ')' : ''}</button>`; }).join('')}</div>` : '')
  + L.map(p => card(p)).join('')
  + `<div class="pc N">${strip({boss: cur.k}, 'ตี้ ' + no, 'ยังไม่มีคนเปิด', 'NOT READY')}<div class="pb"><button class="add" data-b="open" data-k="${cur.k}" data-m="${mode}">+ เปิดตี้ ${no}</button></div></div>`;
}
function vNeed() {
  const L = B.parties.filter(canJoin).sort((a, b) => (a.ready || 9e15) - (b.ready || 9e15));
  return head('ตี้ที่ขาดคน') + (L.map(p => card(p, 1)).join('') || '<div class="zp" style="text-align:center"><b>ตอนนี้ไม่มีตี้ที่ขาดคน</b><div class="zm" style="margin:4px 0 12px">เลือกบอสแล้วเปิดตี้เองได้เลย</div><button class="zb y" data-b="home">เลือกบอส</button></div>');
}
function vParty() {
  const p = party(cur.p); if (!p) return head('ไม่พบตี้') + '<div class="zp">ตี้นี้ถูกยกเลิกแล้ว</div>';
  const me = mineIn(p), lead = p.leader === B.uid || B.admin, isLead = p.leader === B.uid, started = p.ready && p.ready <= now();
  const [c, s] = status(p), free = 6 - p.members.length;
  let h = head(esc(label(p)));
  if (p.ready) h += `<div class="zp"><div class="zm" style="text-align:center">${when(p.call)}–${hm(p.call + p.dur * MIN)}</div><div class="big30" data-cd="${p.call}" style="margin-bottom:0">${left(p.call)}</div>
    <div class="zm" style="text-align:center;margin-bottom:${me ? 10 : 0}px">${p.ready !== p.base ? '<span class="zg">เลื่อนเฉพาะรอบนี้</span> · ปกติทุก ' : 'ลงประจำทุก '}${every(p.base)}${p.call !== p.ready ? '<br>รอบหน้า ' + when(p.ready) : p.did ? ' · ✓ สัปดาห์นี้ลงแล้ว' : ''}</div>
    ${me ? `<button class="zb y big" data-b="call" data-kind="gather" data-p="${p.id}">🔔 เรียกรวมตี้</button>` : ''}</div>`;
  if (p.req && !started) h += `<div class="zp" style="border:1px solid #f2b632"><div class="zh">มีคำขอเลื่อนเวลา</div><div class="zm">จาก ${esc(nameOf(p, p.req.by))}</div><div class="old">${when(p.ready)}</div><div class="new">${when(p.req.ms)}</div>${lead ? `<div class="z2" style="margin-top:10px"><button class="zb g" data-b="ans" data-ok="1" data-p="${p.id}">ยืนยันเวลาใหม่</button><button class="zb" data-b="ans" data-p="${p.id}">ใช้เวลาเดิม</button></div>` : '<div class="zm">รอหัวตี้ยืนยัน</div>'}</div>`;
  if (isLead && free && !started) h += `<button class="zb ${p.ready ? '' : 'y'} big" style="margin-bottom:12px" data-b="call" data-kind="recruit" data-p="${p.id}">📣 ขอคน (ขาดอีก ${free})</button>`;
  if (canJoin(p)) h += `<button class="zb g big" style="margin-bottom:12px" data-b="join" data-p="${p.id}">เข้าตี้</button>`;
  const vote = me && !p.ready;
  h += `<div class="zp"><div class="zh">สมาชิก ${p.members.length}/6 <span class="${c === 'I' ? 'zr' : 'zg'}">${s.replace(/ \d\/6/, '')}</span></div>${vote ? '<div class="zm">โหวตหัวตี้ได้คนละ 1 เสียง คะแนนมากสุดได้เป็น</div>' : ''}
  ${p.members.map(m => { const n = p.members.filter(x => x.v === m.uid).length, f = fails(m, p.rs), fake = m.nl || m.uid.startsWith('test:');
    return `<div class="zmr">${im(m)}<div><b>${esc(m.name)}</b> ${tag(m)}${m.uid === p.leader ? ' <span class="zg">👑 หัวตี้</span>' : ''}<br><span class="zm">${esc(m.job)} · ${capT(m.cap)}${m.nl ? ' · ยังไม่ผูก LINE' : f ? ` <span class="zr">stat ไม่ถึง ${f} ข้อ</span>` : ''}</span></div>
    ${vote && !fake ? `<button class="zs ${me.v === m.uid ? 'on' : ''}" data-b="vote" data-u="${esc(m.uid)}" data-p="${p.id}">โหวต ${n}</button>` : ''}${(lead || (B.add && m.my)) && m.uid !== p.leader ? `<button class="zs" data-b="kick" data-u="${esc(m.uid)}" data-n="${esc(m.name)}" data-p="${p.id}" aria-label="เอา ${esc(m.name)} ออก">✕</button>` : ''}</div>`; }).join('')}
  ${B.add && free ? `<button class="zs" style="width:100%;margin-top:6px" data-b="add" data-p="${p.id}">+ เพิ่มคนจากรายชื่อ</button>` : ''}
  ${B.test && free && me ? `<button class="zs" style="width:100%;margin-top:6px;border-style:dashed" data-b="fake" data-p="${p.id}">ทดสอบ: เติมคนสมมติ 1 คน</button>` : ''}</div>`;
  h += `<div class="zp"><div class="zh">Request stat ขั้นต่ำ ${lead ? `<button class="zs" data-b="stat" data-p="${p.id}">แก้ไข</button>` : ''}</div>${q3(p.rs, {plus: 1})}<div class="zm">ใช้เวลา ${p.dur} นาที</div></div>`;
  if (!p.ready) {
    const cnt = t => p.members.filter(m => m.t.includes(t)).length;
    if (me) h += `<div class="zp"><div class="zh">เวลาที่ฉันว่าง <span class="zm">แตะเพื่อเปลี่ยน</span></div>${p.times.map(t => `<button class="tk ${me.t.includes(t) ? 'on' : ''}" data-b="tick" data-t="${t}" data-p="${p.id}"><span>${me.t.includes(t) ? '✓ ' : ''}${when(t)}</span><span>${cnt(t)}/${p.members.length} คน</span></button>`).join('')}</div>`;
    if (lead) h += `<div class="zp"><div class="zh">หัวตี้เลือกเวลาลงจริง</div><div class="zm">กดเลือกแล้วตี้เป็น READY ทันที และใช้เวลานี้ทุกสัปดาห์</div>${p.times.slice().sort((a, b) => cnt(b) - cnt(a) || a - b).map((t, i) => `<div class="tk" style="padding:6px 7px 6px 12px"><span>${when(t)} · ${cnt(t)} คน</span><button class="zs ${i ? '' : 'on'}" data-b="pick" data-t="${t}" data-p="${p.id}">เลือก</button></div>`).join('')}<button class="add" style="margin-top:8px;padding:10px" data-b="addtime" data-p="${p.id}">+ เพิ่มเวลา</button></div>`;
  }
  const b = [];
  if (me && p.ready && !started) b.push(`<button class="zb" data-b="move" data-p="${p.id}">${(isLead ? 'เลื่อน' : 'ขอเลื่อน') + (p.call !== p.ready ? 'รอบหน้า' : 'รอบนี้')}</button>`);
  if (lead && p.ready && !started) b.push(`<button class="zb" data-b="unpick" data-p="${p.id}">เปลี่ยนเวลาประจำ</button>`);
  if (b.length) h += `<div class="z2" style="margin-bottom:8px">${b.join('')}</div>`;
  h += `<div class="z2">${me ? `<button class="zb r" data-b="leave" data-p="${p.id}">ออกจากตี้</button>` : ''}${lead ? `<button class="zb r" data-b="cancel" data-p="${p.id}">ยกเลิกตี้</button>` : ''}</div>`;
  return h;
}
function vMine() {
  const L = B.parties.filter(mineIn), act = L.filter(p => p.ready).sort((a, b) => a.ready - b.ready), wait = L.filter(p => !p.ready), fin = L.filter(p => p.did);
  const days = {}; act.forEach(p => (days[day0(p.ready)] = days[day0(p.ready)] || []).push(p));
  const row = (p, sub, btn) => `<div class="pc ${status(p)[0]}">${strip(p, esc(label(p)), sub, status(p)[1].replace(/ \d\/6/, ''))}<div class="pb"><div class="z2"><button class="zb" data-b="go" data-v="party" data-p="${p.id}">ดูตี้</button>${btn}</div></div></div>`;
  return head('ตารางลงบอสของฉัน') + `<div class="zp"><div class="zh">ตี้ประจำของฉัน <span class="zm">บอสรีเซ็ต ${day(B.end)} 23:00</span></div><button class="zb y big" style="margin-top:10px" data-b="cal">🔊 Update my calendar</button>
   <div class="zm" style="margin-top:8px">${B.rem.push ? '✓ เปิดแจ้งเตือนในโทรศัพท์แล้ว' : 'เตือนในโทรศัพท์ 09:00 ของวันที่ลง และ 30 นาทีก่อนบอสตัวแรก'}</div></div>
  ${Object.keys(days).sort((a, b) => a - b).map(d => { const on = days[d].filter(p => !B.rem.mute.includes(p.id)), f = on[0] && on[0].ready, nine = Number(d) + 9 * 36e5;
    return `<div class="lb"><span>${day(Number(d))}</span><span class="${B.rem.key ? 'zg' : ''}">${!B.rem.key ? 'ยังไม่ได้เปิดเตือน' : on.length ? '🔔 ' + (f - 30 * MIN > nine ? '09:00 และ ' : '') + hm(f - 30 * MIN) : 'ไม่เตือน'}</span></div>
    ${days[d].map(p => { const mu = B.rem.mute.includes(p.id); return row(p, hm(p.ready) + '–' + hm(end(p)) + ' · ' + esc(mineIn(p).name) + (p.ready !== p.base ? ' · เลื่อนรอบนี้' : ''), `<button class="zb" data-b="move" data-p="${p.id}" ${p.ready <= now() ? 'disabled' : ''}>${p.leader === B.uid ? 'เลื่อน' : 'ขอเลื่อน'}</button>${B.rem.key ? `<button class="zb ${mu ? 'g' : 'r'}" data-b="mute" data-off="${mu ? '' : 1}" data-p="${p.id}">${mu ? '🔔 เปิดเตือน' : '🔕 ลบเตือน'}</button>` : ''}`); }).join('')}`; }).join('')}
  ${wait.length ? '<div class="lb"><span>รอสรุปเวลา</span></div>' + wait.map(p => row(p, esc(mineIn(p).name), '')).join('') : ''}
  ${fin.length ? `<div class="lb"><span>ลงแล้วสัปดาห์นี้</span></div><div class="zp">${fin.map(p => `<div class="zmr" style="padding:3px 0"><div>✓ ${esc(label(p))} · ${esc(mineIn(p).name)} <span class="zm">${when(p.did)}</span></div></div>`).join('')}</div>` : ''}
  ${L.length ? '' : '<div class="zp" style="text-align:center"><b>ยังไม่ได้เข้าตี้ไหน</b><button class="zb g" style="margin-top:10px" data-b="go" data-v="need">ดูตี้ที่ขาดคน</button></div>'}`;
}
function vChars() {
  return head('ตัวละครของฉัน') + B.chars.map(c => `<div class="zp" style="${c.main ? 'border:2px solid #f2b632' : ''}"><div class="zmr" style="padding:0">${im(c)}<div><b>${esc(c.name)}</b> ${tag(c)}<br><span class="zm">${esc(c.job)}</span></div><button class="zs" data-b="go" data-v="edit" data-c="${esc(c.id)}">แก้ไข</button></div>${q3(c)}${!c.hp || !c.def ? '<div class="zr" style="font-size:13px">ยังไม่ได้กรอก HP หรือ Defence Ignore</div>' : ''}</div>`).join('')
  + `<button class="add" data-b="go" data-v="edit">+ เพิ่มตัวละคร</button><div class="zm" style="margin-top:12px">ตัวหลักมีได้ 1 ตัว และใช้ลงกิลวอร์ · ลงบอสเลือกได้ทุกตัว</div>`;
}
let draft = null;
function vEdit() {
  const c = B.chars.find(x => x.id === cur.c) || {id: '', name: '', job: '', hp: 0, cap: 0, def: 0, main: !B.chars.length}, first = !B.chars.length;
  if (!draft || draft.id !== c.id) draft = {id: c.id, main: c.main, img: ''};
  return head(c.id ? 'แก้ตัวละคร' : 'เพิ่มตัวละคร') + `<div style="text-align:center"><img id="zPic" src="${draft.img || pic(c)}" alt="" style="width:110px;height:110px;object-fit:cover;border-radius:18px;background:#2a3150"><br><input type="file" id="zFile" accept="image/*" hidden><button class="zs" style="margin-top:8px" data-b="pic">เปลี่ยนรูป</button></div>
  <div class="lb"><span>ประเภท</span></div><div class="ch"><button class="${draft.main ? 'on' : ''}" data-b="kind" data-m="1">ตัวหลัก</button><button class="${draft.main ? '' : 'on'}" data-b="kind" ${c.main || first ? 'disabled style="opacity:.4"' : ''}>ตัวรอง</button></div>
  ${c.main && !first && B.chars.length > 1 ? '<div class="zm" style="margin-top:6px">จะเปลี่ยนตัวหลัก ให้ไปตั้งตัวอื่นเป็นตัวหลัก</div>' : ''}
  <div class="lb"><span>ชื่อตัวละคร</span></div><input class="in" id="zName" maxlength="40" value="${esc(c.name)}" placeholder="พิมพ์ชื่อตัวละคร">
  <div class="lb"><span>อาชีพ</span></div>${R.jobSel(c.job)}
  <div class="lb"><span>Stat</span></div><div class="f3"><label><span>HP</span><input class="in" id="zHp" inputmode="numeric" data-num value="${c.hp ? c.hp.toLocaleString('en-US') : ''}" placeholder="61,500"></label>
  <label><span>Capacity Damage<br><span class="zm">หน่วยล้าน</span></span><input class="in" id="zCap" inputmode="decimal" value="${c.cap ? Number((c.cap / 1e6).toFixed(3)) : ''}" placeholder="720"></label>
  <label><span>Defence Ignore<br><span class="zm">เปอร์เซ็นต์</span></span><input class="in" id="zDef" inputmode="decimal" value="${c.def || ''}" placeholder="72"></label></div>
  <button class="zb y big" data-b="save" style="margin-top:8px">บันทึก</button>${c.id && !c.main ? `<button class="zb r" style="margin-top:9px" data-b="del" data-c="${esc(c.id)}">ลบตัวละครนี้</button>` : ''}`;
}
let form = null;
const lastF = () => { try { return JSON.parse(localStorage.getItem('bzForm')) || {}; } catch (e) { return {}; } };
function vOpen() {
  const d = def(cur.k); if (!form || form.key !== cur.k + cur.m) { const l = lastF()[cur.k + cur.m] || {}; form = {key: cur.k + cur.m, times: [], dur: l.dur || 30, rs: l.rs || {hp: 0, cap: 0, def: 0}, cid: (B.chars.find(c => !weekBoss(c)(cur.k)) || B.chars[0] || {}).id}; }
  const std = [15, 20, 30].includes(form.dur);
  return head('เปิดตี้ · ' + d[1] + (cur.m ? ' ' + cur.m : '')) + `<div class="zp"><div class="zh">1. เวลาให้โหวต <span class="zm">ใช้วันเวลานี้ทุกสัปดาห์</span></div>${form.times.map(t => `<button class="tk on" data-b="rmt" data-t="${t}"><span>${when(t)}</span><span aria-label="เอาออก">✕</span></button>`).join('')}<button class="add" style="margin-top:8px" data-b="ft">+ เพิ่มเวลา</button></div>
  <div class="zp"><div class="zh" style="margin-bottom:8px">2. ใช้กี่นาที</div><div class="ch">${[15, 20, 30].map(n => `<button class="${form.dur === n ? 'on' : ''}" data-b="dur" data-n="${n}">${n}</button>`).join('')}<button class="${std ? '' : 'on'}" data-b="dur" data-n="0">กำหนดเอง</button></div>${std ? '' : `<input class="in" id="zDur" inputmode="numeric" style="margin-top:8px" value="${form.dur > 0 ? form.dur : ''}" placeholder="จำนวนนาที">`}</div>
  <div class="zp"><div class="zh" style="margin-bottom:8px">3. Request stat ขั้นต่ำ <span class="zm">เว้นว่างได้</span></div>${statForm(form.rs)}</div>
  <div class="zp"><div class="zh" style="margin-bottom:8px">ลงด้วยตัวไหน</div>${pickChar(cur.k, null, form.cid)}</div><button class="zb y big" data-b="doOpen">เปิดตี้</button><div class="zm" style="margin-top:8px;text-align:center">คนเปิดเป็นหัวตี้ไปก่อน จนกว่าจะมีคนได้คะแนนโหวตมากกว่า</div>`;
}
const statForm = r => `<div class="f3"><label><span>HP</span><input class="in" id="sHp" inputmode="numeric" data-num value="${r.hp ? r.hp.toLocaleString('en-US') : ''}" placeholder="ไม่กำหนด"></label><label><span>Capacity Damage <span class="zm">(ล้าน)</span></span><input class="in" id="sCap" inputmode="decimal" value="${r.cap ? r.cap / 1e6 : ''}" placeholder="ไม่กำหนด"></label><label><span>Defence Ignore <span class="zm">(%)</span></span><input class="in" id="sDef" inputmode="decimal" value="${r.def || ''}" placeholder="ไม่กำหนด"></label></div>`;
const val = id => { const e = document.getElementById(id); return e ? Number(e.value.replace(/[^\d.]/g, '')) || 0 : 0; };
const readStat = () => ({hp: val('sHp'), cap: Math.round(val('sCap') * 1e6), def: val('sDef')});
function keepOpen() { if (cur.v === 'open' && form) { form.rs = readStat(); if (document.getElementById('zDur')) form.dur = val('zDur') || -1; } }
const pickChar = (k, rs, sel) => B.chars.length ? `<div class="cs">${B.chars.map(c => { const u = weekBoss(c)(k), f = rs ? fails(c, rs) : 0; return `<button class="${sel === c.id ? 'on' : ''}" data-b="pc" data-c="${esc(c.id)}" ${u ? 'disabled' : ''}>${im(c)}<b>${esc(c.name)}</b>${tag(c)}<br>${u ? ('อยู่ตี้ ' + u.no + (u.mode ? ' ' + u.mode : '')) : !rs ? '&nbsp;' : f ? '<span class="zr">stat ไม่ถึง</span>' : '<span style="color:#6fd79d">ผ่าน</span>'}</button>`; }).join('')}</div>` : '<button class="add" data-b="go" data-v="edit">+ เพิ่มตัวละครก่อน</button>';

/* ---------- bottom sheets ---------- */
function shJoin() {
  const p = party(sheet.p); if (!p) return '';
  return `<div class="zt">เข้า ${esc(label(p))}</div><div class="lb" style="margin-top:0"><span>ลงด้วยตัวไหน</span></div>${pickChar(p.boss, p.rs, sheet.c)}
  ${p.ready ? `<div class="lb"><span>เวลาลง</span></div><div class="new">${when(p.ready)}–${hm(end(p))}</div>` : `<div class="lb"><span>ว่างเวลาไหนบ้าง</span><span>เลือกได้หลายเวลา</span></div>${p.times.map(t => `<button class="tk ${sheet.t.includes(t) ? 'on' : ''}" data-b="jt" data-t="${t}"><span>${sheet.t.includes(t) ? '✓ ' : ''}${when(t)}</span><span>${p.members.filter(m => m.t.includes(t)).length} คน</span></button>`).join('')}`}
  <button class="zb g big" style="margin-top:14px" data-b="doJoin" ${sheet.c && (p.ready || sheet.t.length) ? '' : 'disabled'}>เข้าตี้</button>`;
}
function shTime() {
  const ds = [], lo = Math.max(now(), sheet.w || 0), hi = sheet.w ? sheet.w + WEEK : now() + WEEK; for (let d = day0(lo); d < hi; d += 864e5) ds.push(d);
  const ms = timeVal();
  return `<div class="zt">${sheet.title}</div>${sheet.old ? `<div class="old">${when(sheet.old)}</div><div class="new">${ms ? when(ms) : 'เลือกเวลาใหม่'}</div><div class="zm">เลื่อนเฉพาะสัปดาห์นี้ รอบหน้ากลับเวลาเดิมเอง</div>` : ''}
  <div class="lb"><span>วัน</span></div><div class="ch">${ds.map(d => `<button class="${sheet.d === d ? 'on' : ''}" data-b="td" data-t="${d}">${DAY[bkk(d).getUTCDay()]} ${bkk(d).getUTCDate()}</button>`).join('')}</div>
  <div class="lb"><span>เวลา</span></div><div class="ch">${['20:00', '20:30', '21:00', '21:30', '22:00', '22:30'].map(h => `<button class="${sheet.h === h ? 'on' : ''}" data-b="th" data-h="${h}" style="min-width:30%">${h}</button>`).join('')}</div>
  <div class="lb"><span>หรือกำหนดเอง</span></div><input type="time" class="in" id="zTime" value="${sheet.h || ''}">
  <div class="zr" style="font-size:13px;margin-top:6px;min-height:20px" id="zWarn">${timeWarn()}</div><button class="zb y big" style="margin-top:6px" data-b="doTime" ${ms && !timeWarn() ? '' : 'disabled'} id="zOk">${sheet.ok}</button>`;
}
const timeVal = () => { const m = /^(\d\d):(\d\d)/.exec(sheet.h || ''); return m ? sheet.d + (m[1] * 60 + Number(m[2])) * MIN : 0; };
const timeWarn = () => { const t = timeVal(); return !t ? '' : t <= now() ? 'เวลานี้ผ่านไปแล้ว' : !sheet.w && t > now() + WEEK ? 'เลือกได้ไม่เกิน 7 วันข้างหน้า' : sheet.w && weekOf(t) !== sheet.w ? 'ต้องอยู่ในรอบ ' + day(sheet.w) + ' 23:00 ถึง ' + day(sheet.w + WEEK) + ' 23:00' : ''; };
/** Admin / guild leader: everybody in the guild, registered or not. */
function shAdd() {
  const p = party(sheet.p), low = x => x.trim().toLowerCase(), has = new Set(B.add.map(c => low(c.name)));
  const L = B.add.concat(R.roster.filter(r => !has.has(low(r.n))).map(r => ({id: 'n:' + low(r.n), uid: 'n:' + low(r.n), name: r.n, job: r.j, cap: 0, main: true})));
  const o = L.map(c => { const q = B.parties.find(x => x.boss === p.boss && x.members.some(m => m.id === c.id)), inn = p.members.some(m => m.uid === c.uid);
    return {c, no: inn ? 'อยู่ในตี้นี้แล้ว' : q ? 'อยู่ตี้ ' + q.no + (q.mode ? ' ' + q.mode : '') + ' แล้ว' : ''}; }).sort((a, b) => !!a.no - !!b.no || (a.c.line || a.c.name).localeCompare(b.c.line || b.c.name, 'th', {sensitivity: 'base'}));
  const opt = ({c, no}) => `<option value="${esc(c.id)}" data-j="${esc(c.job)}" data-n="${esc(c.name)}" ${no ? 'disabled' : ''}>${c.line ? esc(c.line) + ' — ' : ''}${esc(c.name)}${c.main ? '' : ' (ตัวรอง)'} · ${no || (c.cap ? capT(c.cap) : 'ยังไม่ลงข้อมูล')}</option>`;
  const has1 = o.filter(x => x.c.line), none = o.filter(x => !x.c.line); // LINE name first: people know each other by it
  return `<div class="zt">เพิ่มคนเข้า ${esc(label(p))}</div><div class="zm" style="margin-bottom:8px">ว่างอีก ${6 - p.members.length} ที่</div>
  <select class="in" id="zAdd"><option value="">เลือกคน (ชื่อไลน์ — ตัวละคร)</option><optgroup label="ผูก LINE แล้ว">${has1.map(opt).join('')}</optgroup><optgroup label="ยังไม่ผูก LINE">${none.map(opt).join('')}</optgroup></select>
  <button class="zb y big" style="margin-top:12px" data-b="doAdd">เพิ่มเข้าตี้</button><button class="zb" style="width:100%;margin-top:8px" data-b="close">เสร็จแล้ว</button>`;
}
const shStat = () => `<div class="zt">แก้ Request stat</div>${statForm(party(sheet.p).rs)}<button class="zb y big" data-b="doStat">บันทึก</button>`;
const shAsk = () => `<p style="margin:0 0 14px;font-size:17px;font-weight:600">${sheet.msg}</p><div class="z2"><button class="zb" data-b="close">ไม่ใช่</button><button class="zb ${sheet.cls || 'r'}" data-b="yes">${sheet.yes}</button></div>`;
const ask = (msg, yes, fn, cls) => { sheet = {f: shAsk, msg, yes, fn, cls}; draw(); };
/** w = week the time must stay in (0 = any time in the next 7 days) */
const askTime = (title, ok, fn, old, w) => { keepOpen(); sheet = {f: shTime, title, ok, fn, old, w, d: day0(old || Math.max(now(), w || 0)), h: ''}; draw(); };

/* ---------- engine ---------- */
const V = {main: vMain, boss: vBoss, need: vNeed, party: vParty, mine: vMine, chars: vChars, edit: vEdit, open: vOpen};
function draw() {
  const old = root.querySelector('.sheet'), sy = old ? old.scrollTop : 0;
  root.innerHTML = (B.test ? '<div class="test">โหมดทดสอบ: เห็นเฉพาะคุณ ในกลุ่มยังใช้ไม่ได้</div>' : '') + V[cur.v]() + (sheet ? `<div class="dim" data-dim><div class="sheet" role="dialog">${sheet.f()}</div></div>` : '');
  const s = root.querySelector('.sheet'); if (s && old) s.scrollTop = sy;
  pics();
}
async function pics() { // pictures come separately, once per character
  const all = {}; B.chars.concat(...B.parties.map(p => p.members)).forEach(c => { if (c.img && (!IMG[c.id] || IMG[c.id].u !== c.img)) all[c.id] = c.img; });
  const ids = Object.keys(all); if (!ids.length) return;
  ids.forEach(i => { IMG[i] = Object.assign(IMG[i] || {}, {u: all[i]}); });
  try { const r = await R.api('bossImgs', {ids}); ids.forEach(i => { if (r.imgs[i]) IMG[i].src = r.imgs[i]; });
    root.querySelectorAll('[data-ci]').forEach(e => { const g = IMG[e.dataset.ci]; if (g && g.src && ids.includes(e.dataset.ci)) e.src = g.src; });
    const c = cur.v === 'edit' && IMG[cur.c]; if (c && c.src && !draft.img) document.getElementById('zPic').src = c.src;
  } catch (e) { ids.forEach(i => { delete IMG[i]; }); }
}
const take = r => { B = r; off = r.now - Date.now(); };
function go(v, o) { stack.push(Object.assign({y: scrollY}, cur)); cur = Object.assign({v}, o); sheet = null; draw(); scrollTo(0, 0); }
function back() { draft = null; sheet = null; const p = stack.pop(); if (!p) { if (cur.v === 'main') return R.home(); cur = {v: 'main'}; } else cur = p; draw(); scrollTo(0, cur.y || 0); }
let working = false;
async function act(a, d, ok) {
  if (working) return null;
  working = true; R.busy(true);
  try { const r = await R.api(a, d); take(r); sheet = null; draw(); if (ok) R.toast(ok); return r; }
  catch (e) { R.toast(e.message); return null; } finally { working = false; R.busy(false); }
}
/** The chat this page was opened from: a message can only go there. While testing, never into a group. */
function chatOk() {
  const t = (liff.getContext() || {}).type;
  if (!['utou', 'group', 'room'].includes(t)) { R.toast('เปิดเมนูจากในแชทก่อน พิมพ์ "บอส" แล้วกดจากเมนูนั้น'); return false; }
  if (B.test && t !== 'utou') { R.toast('ช่วงทดสอบ ให้เปิดจากแชทส่วนตัวกับบอท จะได้ไม่ส่งเข้ากลุ่ม'); return false; }
  return true;
}
async function say(text) {
  R.busy(true);
  try { await new Promise(r => setTimeout(r, 1500)); await liff.sendMessages([{type: 'text', text}]); R.toast('ส่งแล้ว บอทกำลังแท็กในแชท'); }
  catch (e) { R.toast('บันทึกแล้ว แต่ส่งข้อความไม่ได้: ' + (e && e.message || e)); } finally { R.busy(false); }
}
const K = {
  back, close() { sheet = null; draw(); }, home() { stack = []; cur = {v: 'main'}; draw(); },
  yes() { const f = sheet.fn; sheet = null; draw(); f(); },
  go: d => go(d.v, {k: d.k, p: d.p, c: d.c}), tab(d) { tabs[cur.k] = d.m; draw(); }, open: d => { form = null; go('open', {k: d.k, m: d.m}); },
  join(d) { const p = party(d.p); sheet = {f: shJoin, p: d.p, t: [], c: (B.chars.find(c => !weekBoss(c)(p.boss) && !fails(c, p.rs)) || B.chars.find(c => !weekBoss(c)(p.boss)) || {}).id}; draw(); },
  pc(d) { if (sheet) sheet.c = d.c; else { keepOpen(); form.cid = d.c; } draw(); },
  jt(d) { const t = Number(d.t); sheet.t = sheet.t.includes(t) ? sheet.t.filter(x => x !== t) : sheet.t.concat(t); draw(); },
  async doJoin() { const p = sheet.p; if (await act('bossJoin', {pid: p, cid: sheet.c, t: sheet.t}, 'เข้าตี้แล้ว ✓') && cur.v !== 'party') go('party', {p}); },
  vote: d => act('bossVote', {pid: d.p, uid: d.u}, 'โหวตแล้ว'), fake: d => act('bossFake', {pid: d.p}),
  tick(d) { const t = Number(d.t), m = mineIn(party(d.p)); return act('bossTimes', {pid: d.p, t: m.t.includes(t) ? m.t.filter(x => x !== t) : m.t.concat(t)}); },
  pick: d => act('bossPick', {pid: d.p, ms: Number(d.t)}, 'ตี้ READY แล้ว ✓'),
  unpick: d => ask('เปลี่ยนเวลาประจำของตี้? จะกลับไปโหวตเวลากันใหม่', 'โหวตใหม่', () => act('bossUnpick', {pid: d.p})),
  addtime: d => askTime('เพิ่มเวลาให้โหวต', 'เพิ่มเวลา', ms => act('bossEdit', {pid: d.p, addTime: ms}, 'เพิ่มเวลาแล้ว')),
  add(d) { sheet = {f: shAdd, p: d.p}; draw(); },
  async doAdd() { // stays open so several people can be added in a row
    const p = sheet.p, e = document.getElementById('zAdd'); if (!e.value) return R.toast('เลือกชื่อก่อน');
    if (await act('bossAdd', {pid: p, cid: e.value, job: e.selectedOptions[0].dataset.j, name: e.selectedOptions[0].dataset.n}, 'เพิ่มแล้ว ✓') && canAdd(p)) { sheet = {f: shAdd, p}; draw(); }
  },
  kick: d => ask('เอา ' + esc(d.n) + ' ออกจากตี้?', 'เอาออก', () => act('bossKick', {pid: d.p, uid: d.u}, 'เอาออกแล้ว')),
  leave: d => ask('ออกจากตี้นี้?', 'ออกจากตี้', () => act('bossLeave', {pid: d.p}, 'ออกจากตี้แล้ว').then(r => { if (r && !party(d.p)) back(); })),
  cancel: d => ask('ยกเลิกตี้นี้? ทุกคนจะหลุดจากตี้', 'ยกเลิกตี้', () => act('bossCancel', {pid: d.p}, 'ยกเลิกตี้แล้ว').then(r => r && back())),
  stat(d) { sheet = {f: shStat, p: d.p}; draw(); }, doStat: () => act('bossEdit', {pid: sheet.p, rs: readStat()}, 'บันทึกแล้ว ✓'),
  async call(d) { if (!chatOk()) return; const r = await act('bossCall', {pid: d.p, kind: d.kind}); if (r) say(r.say); },
  move(d) { const p = party(d.p), me = p.leader === B.uid; askTime((me ? 'เลื่อนเวลา · ' : 'ขอเลื่อนเวลา · ') + esc(label(p)), 'ส่งและแท็กทั้งตี้', async ms => { if (!chatOk()) return; const r = await act('bossMove', {pid: d.p, ms}); if (r) say(r.say); }, p.ready, p.wk); },
  async ans(d) { if (d.ok && !chatOk()) return; const r = await act('bossMoveAns', {pid: d.p, ok: !!d.ok}, d.ok ? '' : 'ใช้เวลาเดิม'); if (r && r.say) say(r.say); },
  td(d) { sheet.d = Number(d.t); draw(); }, th(d) { sheet.h = d.h; draw(); }, doTime() { const f = sheet.fn, t = timeVal(); if (!t || timeWarn()) return; f(t); },
  ft: () => askTime('เพิ่มเวลาให้โหวต', 'เพิ่มเวลา', t => { if (!form.times.includes(t)) form.times.push(t); form.times.sort((a, b) => a - b); sheet = null; draw(); }),
  rmt(d) { keepOpen(); form.times = form.times.filter(t => t !== Number(d.t)); draw(); }, dur(d) { keepOpen(); form.dur = Number(d.n) || -1; draw(); if (form.dur < 0) document.getElementById('zDur').focus(); },
  async doOpen() {
    keepOpen(); if (!form.times.length) return R.toast('เพิ่มเวลาให้โหวตก่อน'); if (!(form.dur > 0)) return R.toast('ใส่จำนวนนาทีก่อน'); if (!form.cid) return R.toast('เลือกตัวละครก่อน');
    const f = form, r = await act('bossOpen', {boss: cur.k, mode: cur.m || '', times: f.times, dur: f.dur, rs: f.rs, cid: f.cid}, 'เปิดตี้แล้ว ✓');
    if (r) { const l = lastF(); l[f.key] = {dur: f.dur, rs: f.rs}; try { localStorage.setItem('bzForm', JSON.stringify(l)); } catch (e) { /* private mode */ } form = null; cur = {v: 'party', p: r.pid}; draw(); scrollTo(0, 0); }
  },
  kind(d) { const k = keepEdit(); draft.main = !!d.m; draw(); k(); }, pic: () => document.getElementById('zFile').click(),
  async save() {
    const j = document.getElementById('job').value, f = draft;
    const r = await act('bossChar', {id: f.id, main: f.main, charName: document.getElementById('zName').value, job: j === '__new' ? document.getElementById('jobTxt').value : j, hp: val('zHp'), cap: Math.round(val('zCap') * 1e6), def: val('zDef'), charImg: f.img}, 'บันทึกแล้ว ✓');
    if (r) { draft = null; back(); }
  },
  del: d => ask('ลบตัวละครนี้?', 'ลบ', () => act('bossCharDel', {id: d.c}, 'ลบแล้ว').then(r => r && back())),
  mute: d => act('bossMute', {pid: d.p, off: !!d.off}, d.off ? 'ลบแจ้งเตือนแล้ว' : 'เปิดแจ้งเตือนแล้ว'),
  async cal() {
    const r = B.rem.key ? B : await act('bossRem', {}); if (!r) return;
    liff.openWindow({url: new URL('remind.html', location.href).href.split(/[?#]/)[0] + '#k=' + r.rem.key, external: true});
  }
};
function keepEdit() { const v = ['zName', 'job', 'jobTxt', 'zHp', 'zCap', 'zDef'].map(i => [i, document.getElementById(i).value]); return () => v.forEach(([i, x]) => { const e = document.getElementById(i); e.value = x; if (i === 'jobTxt') e.style.display = document.getElementById('job').value === '__new' ? '' : 'none'; }); }

async function start(q) {
  root = document.createElement('div'); root.id = 'bz';
  document.getElementById('app').style.display = 'none'; document.body.insertBefore(root, document.body.firstChild);
  root.innerHTML = '<p class="empty">กำลังโหลด…</p>';
  take(await R.api('bossState'));
  root.addEventListener('click', e => {
    if (e.target.hasAttribute && e.target.hasAttribute('data-dim')) return K.close();
    const t = e.target.closest('[data-b]'); if (t && !t.disabled) K[t.dataset.b](t.dataset);
  });
  root.addEventListener('input', e => {
    if (e.target.hasAttribute('data-num')) { const n = e.target.value.replace(/\D/g, ''); e.target.value = n ? Number(n).toLocaleString('en-US') : ''; }
    if (e.target.id === 'zTime') { sheet.h = e.target.value; const w = timeWarn(); document.getElementById('zWarn').textContent = w; document.getElementById('zOk').disabled = !timeVal() || !!w; const n = root.querySelector('.sheet .new'); if (n && timeVal()) n.textContent = when(timeVal()); }
  });
  root.addEventListener('change', async e => {
    if (e.target.id !== 'zFile' || !e.target.files[0]) return;
    const s = await R.shrink(e.target.files[0]); if (s) { draft.img = s; document.getElementById('zPic').src = s; }
  });
  const s = q.get('s'), p = q.get('p');
  if (p && party(p)) { cur = {v: 'party', p}; if (q.get('j') && canJoin(party(p))) return K.join({p}); } else if (p) R.toast('ตี้นี้ถูกยกเลิกแล้ว');
  else if (['need', 'mine', 'chars'].includes(s)) cur = {v: s};
  draw();
}
const idle = () => B && !sheet && !working && !['edit', 'open'].includes(cur.v);
setInterval(() => { if (B) document.querySelectorAll('#bz [data-cd]').forEach(e => { const p = party(cur.p); if (p) e.textContent = left(Number(e.dataset.cd)); }); }, 10000);
const refresh = async () => { if (!idle() || document.hidden) return; try { const r = await R.api('bossState'); if (idle()) { take(r); const y = scrollY; draw(); scrollTo(0, y); } } catch (e) { /* next time */ } };
setInterval(refresh, 45000);
document.addEventListener('visibilitychange', refresh);
window.BOSS = {start};
})();
