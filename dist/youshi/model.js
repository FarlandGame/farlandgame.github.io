// Front-desk demo. All records live only in this tab and contain no patient data.
(() => {
  'use strict';
  const key = 'youshi.demo.bookings.v1';
  const times = Object.freeze(['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']);
  const statuses = ['pending', 'approved', 'cancelled'];
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tehran', calendar: 'gregory', numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit'
  });
  let today, dates = [], records = [], blocks = new Set();
  const slot = (day, time) => day + 'T' + time;
  const valid = (day, time) => dates.includes(day) && times.includes(time);
  const validType = (service, visit) => [0, 1, 2].includes(service) && [0, 1].includes(visit);
  const occupied = (day, time, exceptId) => records.some(r =>
    r.id !== exceptId && r.day === day && r.time === time && r.status !== 'cancelled');

  function save() {
    try {
      if (records.length || blocks.size) {
        window.sessionStorage.setItem(key, JSON.stringify({records, blocks: [...blocks]}));
      } else {
        window.sessionStorage.removeItem(key);
      }
    } catch { /* Local files and private windows can deny storage. Memory still works. */ }
  }

  // Only the civil date comes from Tehran. Add days in UTC to avoid host time-zone shifts.
  function refresh() {
    const parts = {};
    for (const part of clock.formatToParts(new Date())) parts[part.type] = part.value;
    const stamp = [parts.year, parts.month, parts.day].join('-');
    if (stamp === today) return;
    today = stamp;
    const date = new Date(stamp + 'T00:00:00Z');
    dates = [];
    while (dates.length < 15) {
      date.setUTCDate(date.getUTCDate() + 1);
      if (![4, 5].includes(date.getUTCDay())) dates.push(date.toISOString().slice(0, 10));
    }
    const before = records.length + blocks.size;
    records = records.filter(r => valid(r.day, r.time));
    blocks = new Set([...blocks].filter(s => dates.includes(s.slice(0, 10))));
    if (before !== records.length + blocks.size) save();
  }

  function restore() {
    refresh();
    let data;
    try { data = JSON.parse(window.sessionStorage.getItem(key)); } catch { return; }
    if (!data) return;
    const ids = new Set();
    for (const r of Array.isArray(data.records) ? data.records : []) {
      if (!r || typeof r.id !== 'string' || !/^\d{4}$/.test(r.id) || ids.has(r.id)) continue;
      const {id, service, visit, day, time, status} = r;
      if (!valid(day, time) || !validType(service, visit) || !statuses.includes(status)) continue;
      if (status !== 'cancelled' && occupied(day, time)) continue;
      ids.add(id);
      records.push({id, service, visit, day, time, status});
    }
    const stored = new Set(Array.isArray(data.blocks) ? data.blocks : []);
    for (const day of dates) for (const time of times) {
      if (stored.has(slot(day, time)) && !occupied(day, time)) blocks.add(slot(day, time));
    }
    save();
  }

  function free(day, time, exceptId) {
    refresh();
    return valid(day, time) && !blocks.has(slot(day, time)) && !occupied(day, time, exceptId);
  }
  function create(input) {
    const {service, visit, day, time} = input || {};
    if (!validType(service, visit) || !free(day, time)) return null;
    const ids = new Set(records.map(r => r.id));
    let next = 1001;
    while (ids.has(String(next))) next++;
    if (next > 9999) return null;
    const r = {id: String(next), service, visit, day, time, status: 'pending'};
    records.unshift(r);
    save();
    return {...r};
  }
  function find(id) {
    refresh();
    return records.find(r => r.id === id);
  }
  function move(id, day, time) {
    const r = find(id);
    if (!r || r.status === 'cancelled' || !free(day, time, id)) return null;
    Object.assign(r, {day, time, status: 'pending'});
    save();
    return {...r};
  }
  function setStatus(id, status) {
    const r = find(id);
    if (!r || r.status === 'cancelled' || !statuses.includes(status)) return null;
    r.status = status;
    save();
    return {...r};
  }
  function toggleBlock(day, time) {
    refresh();
    if (!valid(day, time) || occupied(day, time)) return false;
    const s = slot(day, time);
    if (!blocks.delete(s)) blocks.add(s);
    save();
    return true;
  }

  restore();
  window.Bookings = Object.freeze({
    times, free, create, move, setStatus, toggleBlock,
    days() { refresh(); return [...dates]; },
    list() { refresh(); return records.map(r => ({...r})); },
    get(id) { const r = find(id); return r ? {...r} : null; },
    blocked(day, time) { refresh(); return valid(day, time) && blocks.has(slot(day, time)); },
    reset() { records = []; blocks.clear(); save(); }
  });
})();
