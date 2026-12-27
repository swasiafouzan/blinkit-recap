// Calculations are independent of Chrome and the network. Values stay in paise.
var ReplayCore = (() => {
  'use strict';
  const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const pad = n => String(n).padStart(2, '0');
  const clean = str => String(str || '').replace(/[\u200B-\u200F\uFEFF]/g, '').replace(/\s+/g,' ').trim();
  const money = (p, precise = false) => '₹' + (p/100).toLocaleString('en-IN', {
    minimumFractionDigits: precise || p%100 ? 2 : 0, maximumFractionDigits: 2
  });
  function dayInIndia(date = new Date()) {
    const local = new Date(date.getTime() + 330*60000);
    return local.toISOString().slice(0,10);
  }
  function dayBefore(iso) {
    return new Date(Date.parse(iso+'T00:00Z') - 86400000).toISOString().slice(0,10);
  }
  const pair = /(?:₹|Rs\.?|INR)\s*(\d[\d,]*(?:\.\d{1,2})?)(?![\d.])[\s•∙⋅·|,–—\-‧●▪.:/]*(?:on\s+)?(?:(today|yesterday)|(\d{1,2})(?:st|nd|rd|th)?[\s./-]*(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:[\s,./-]*['’]?(20\d\d|\d\d)(?!\d|\s*[:.]|\s*(?:a|p)\.?m))?)(?:[\s,•·|-]*(?:at\s*)?([01]?\d|2[0-3])[:.]([0-5]\d)\s*([ap]\.?m\.?)?)?/gi;
  const stateWords = /\b(?:not delivered|undelivered|cancel(?:l)?ed|cancel(?:l)?ation|failed|returned|fully refunded|refund(?:ed)?|rejected|arrived|delivered|completed|successful(?:ly)? delivered|on the way|out for delivery|being packed|preparing|placed|processing|in transit|dispatched|pending)\b/gi;
  function delivery(header) {
    if (/\b(?:return|exchange|pickup|replacement)\s+completed\b/i.test(header)) return 'excluded';
    const states = [...header.matchAll(stateWords)].map(m=>m[0].toLowerCase());
    if (states.some(x=>/^(?:cancel|not |undelivered|failed|returned|fully refunded|rejected)/.test(x))) return 'excluded';
    if (states.some(x=>/arrived|delivered|completed/.test(x))) return 'delivered';
    if (states.some(x=>/^refund/.test(x))) return 'excluded';
    return states.length ? 'pending' : 'unknown';
  }
  function read(str, today = dayInIndia()) {
    const text = clean(str);
    const entries = [];
    let end = 0;
    for (const match of text.matchAll(pair)) {
      const [full, raw, relative, d, mon, y, hh, mm, ampm] = match;
      let header = text.slice(Math.max(end,match.index-140),match.index);
      // Text copied from a browser may put product labels before the next heading.
      const lastArrival = Math.max(header.toLowerCase().lastIndexOf('arrived'),header.toLowerCase().lastIndexOf('delivered'));
      if (lastArrival >= 0 && !/(?:not |un)$/i.test(header.slice(0,lastArrival))) header = header.slice(lastArrival);
      end = match.index + full.length;
      const [whole, frac=''] = raw.replace(/,+$/,'').replaceAll(',','').split('.');
      const paise = Number(whole)*100 + Number(frac.padEnd(2,'0'));
      const iso = relative ? (/today/i.test(relative) ? today : dayBefore(today)) : null;
      let year = iso ? +iso.slice(0,4) : y ? +y+(y.length===2?2000:0) : 0;
      let month = iso ? +iso.slice(5,7) : months.findIndex(x=>x.toLowerCase()===mon.slice(0,3).toLowerCase())+1;
      let day = iso ? +iso.slice(8,10) : +d;
      let hour = Number(hh);
      if (ampm) hour = (hour%12) + (/p/i.test(ampm)?12:0);
      const time = hh ? pad(hour)+':'+mm : '';
      const state = delivery(header);
      const minutes = /(?:arrived|delivered)\s+in\s+(\d+)\s*min/i.exec(header);
      const invalid = !Number.isSafeInteger(paise) || !day || day>31 || (year && year>+today.slice(0,4));
      entries.push({paise, year, month, day, time, state, minutes: minutes?+minutes[1]:0,
        invalid: !!invalid, items: [], id: ''});
    }
    return entries;
  }
  function stamp(row) {
    return [row.year,row.month,row.day,row.time,row.paise,row.state].join('|');
  }
  function dateRows(rows, today = dayInIndia()) {
    let ceiling = today, started = false;
    return rows.map(row => {
      const suffix = '-'+pad(row.month)+'-'+pad(row.day);
      let year = row.year || +ceiling.slice(0,4);
      // A yearless December after January belongs to the preceding year.
      if (!row.year && year+suffix > ceiling) {
        // A small change in sort order should not move all later cards
        // to last year. Mark it uncertain and continue scanning instead.
        const forward = (Date.parse(year+suffix)-Date.parse(ceiling))/86400000;
        if (!started || forward>7) year--;
      }
      const date = year+suffix;
      const validDay = row.day>0 && row.day <= new Date(Date.UTC(year,row.month,0)).getUTCDate();
      const invalid = row.invalid || !validDay || date>today || year<2010;
      const disorder = !invalid && date>ceiling;
      if (!invalid) { ceiling = date; started = true; }
      return {...row,date,year,invalid,disorder,inferred:!row.year};
    });
  }
  // The page can append, re-render, or recycle its order cards. Reconcile
  // overlapping *sequences* so two real equal-price orders can coexist.
  class Ledger {
    rows = [];
    gaps = false;
    merge(batch) {
      if (!batch.length) return;
      const distinct = new Set();
      batch = batch.filter(row=>{
        if (!row.id) return true;
        if (distinct.has(row.id)) return false;
        distinct.add(row.id);
        return true;
      });
      const rows = this.rows;
      const same = (a,b) => a.id && b.id ? a.id===b.id : stamp(a)===stamp(b);
      let start = rows.length;
      let best = 0;
      for (let i=0;i<rows.length;i++) {
        if (!same(rows[i],batch[0])) continue;
        let n=1;
        while (i+n<rows.length && n<batch.length && same(rows[i+n],batch[n])) n++;
        if(n>best) { start=i; best=n; }
        if (n===batch.length) break;
      }
      if (rows.length && !best) this.gaps = true;
      if (start+best<rows.length && best<batch.length) {
        // A previously incomplete card may have acquired a date or status.
        // Prefer the full, current list if it begins with the newest order.
        if (start===0 && batch.length>=rows.length) {
          rows.splice(0,rows.length,...batch);
          return;
        }
        this.gaps=true;
      }
      for(let j=0;j<best;j++) {
        if (batch[j].items.length >= rows[start+j].items.length) rows[start+j]=batch[j];
      }
      const ids = new Set(rows.map(r=>r.id).filter(Boolean));
      for (const row of batch.slice(best)) {
        if (row.id && ids.has(row.id)) continue;
        rows.push(row);
        if(row.id) ids.add(row.id);
      }
    }
  }
  function report(rows, year, today = dayInIndia()) {
    const dated = dateRows(rows,today);
    const period = dated.filter(r=>r.year===year && !r.invalid);
    const orders = period.filter(r=>r.state==='delivered');
    const buckets = months.map((month,index)=>({month,index,paise:0,count:0}));
    const products = new Map();
    let total=0, largest=null, fastest=null, withItems=0;
    for (const r of orders) {
      const b=buckets[r.month-1];
      b.paise+=r.paise; b.count++; total+=r.paise;
      if (!largest || largest.paise<r.paise) largest=r;
      if (r.minutes && (!fastest || fastest.minutes>r.minutes)) fastest=r;
      if (r.items.length) withItems++;
      const seen=new Set();
      for (const item of r.items) {
        if (seen.has(item.key)) continue;
        seen.add(item.key);
        let hit=products.get(item.key);
        if (!hit) { hit={...item,count:0}; products.set(item.key,hit); }
        hit.count++;
        if (item.image?.naturalWidth) hit.image=item.image;
      }
    }
    const top = [...products.values()].sort((a,b)=>b.count-a.count);
    const best = top[0]?.count>1 ? top[0] : null;
    const ties = best ? top.filter(x=>x.count===best.count).length : 0;
    const peak=buckets.reduce((a,b)=>b.paise>a.paise || (b.paise===a.paise && b.count>a.count) ? b : a);
    const count=orders.length;
    const missed = dated.filter(r=>r.invalid || r.state==='unknown').length;
    const crossed = dated.some(r=>!r.invalid && r.year<year && !r.inferred) ||
      dated.some((r,i)=>!r.invalid && r.year<year && r.inferred && dated[i-1]?.year===year && dated[i-1].month<=6 && r.month>=7);
    return {year,orders,buckets,total,count,average:count?Math.round(total/count):0,
      largest,fastest,peak,best,ties,withItems,missed,crossed,
      excluded:period.filter(r=>['excluded','pending'].includes(r.state)).length,
      inferred:period.filter(r=>r.inferred).length, disorder:dated.some(r=>r.disorder),
      oldest:dated.filter(r=>!r.invalid).at(-1)?.date};
  }
  function csv(r) {
    return ['Date (IST),Time (IST),Order total (INR),Delivery minutes,Year inferred',
      ...r.orders.map(o=>[o.date,o.time,(o.paise/100).toFixed(2),o.minutes||'',o.inferred?'Yes':'No'].join(','))
    ].join('\r\n')+'\r\n';
  }
  return {clean,months,money,dayInIndia,delivery,read,stamp,dateRows,Ledger,report,csv};
})();
if (typeof module !== 'undefined') module.exports = ReplayCore;
