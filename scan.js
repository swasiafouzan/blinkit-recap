// Read the rendered history only. This code never reads cookies, intercepts
// requests, opens order details or uses private Blinkit endpoints.
var ReplayScan = ((core) => {
  'use strict';
  const { clean,read,delivery,Ledger,report } = core;
  const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const visible = el => el?.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const priceToken = /₹|\b(?:Rs\.?|INR)\s*\d/i;
  function itemsFrom(card) {
    const items=[];
    for (const img of card.querySelectorAll('img')) {
      if (!visible(img)) continue;
      const {width,height} = img.getBoundingClientRect();
      if (width<31 || height<31 || width>165 || height>165) continue;
      let name = clean(img.alt || img.getAttribute('aria-label') || img.title);
      if (/^(?:image|product|item|blinkit|product image|blinkit image|thumbnail|img|item image|icon|image of product|\d+|\+.*)$/i.test(name)) name='';
      if (/cancelled|delivered|arrow|tick|checkmark|^https?:|^data:|^order (?:status|image)|^reorder|^status|^logo/i.test(name) || name.length>140) continue;
      let path = '';
      try {
        const u=new URL(img.currentSrc||img.src);
        if (/(^|\.)(?:grofers|blinkit)\.com$/i.test(u.hostname)
             && /product|\/(?:cms-assets|assets)\/(?:compressed|item)|\/prd\//i.test(u.pathname)) {
          path=u.pathname.replace(/^\/cdn-cgi\/image\/[^/]+\//,'/').replace(/\/(?:w|h|q)_\d+/g,'');
        }
      } catch {}
      if (!name && !path) continue;
      items.push({key:name?'name:'+name.toLocaleLowerCase('en-IN'):'photo:'+path, name, image:img});
    }
    return items;
  }
  function getId(card) {
    const attr=card.getAttribute('data-order-id') || card.querySelector('[data-order-id]')?.getAttribute('data-order-id');
    if (attr && /^[A-Za-z0-9_-]{3,80}$/.test(attr)) return attr;
    const link = card.matches('a[href]') ? card : card.querySelector('a[href*="/order"],a[href*="order_id="]');
    return /(?:\/orders?\/|[?&]order_id=)([\w-]{3,80})/i.exec(link?.getAttribute('href')||'')?.[1] || '';
  }
  function loadCards(today) {
    const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node, unread = 0;
    const candidates=[], headings=new Set(), parents=new Set();
    while ((node=walker.nextNode())) {
      const txt=node.data;
      if (!priceToken.test(txt) && !/\b(?:arrived|delivered|completed)\b/i.test(txt)) continue;
      const el=node.parentElement;
      if (!el || el.closest('script,style,noscript,template,textarea,nav,footer,[hidden],[aria-hidden=true]') || !visible(el)) continue;
      if (priceToken.test(txt)) candidates.push(el);
      // Blinkit lists these events next to orders, usually without prices.
      if (/^\s*(?:return|exchange|pickup|replacement)\s+completed\b/i.test(txt)) continue;
      if (/\b(?:arrived(?: in)?|delivered|completed)\b/i.test(txt) && !/not delivered|undelivered/i.test(txt)) headings.add(el);
    }
    const entries=[];
    // Pick the largest ancestor holding a single priced, dated row. This
    // includes the thumbnails without being tied to CSS module names.
    for (const el of candidates) {
      let card=null, record=null, container=el;
      for (let n=0;container && container!==document.body && n<16;n++,container=container.parentElement) {
        if (container.childElementCount>25) break;
        const txt=container.innerText||container.textContent||'';
        if (txt.length>2000) break;
        const matches=read(txt,today);
        if (matches.length>1) break;
        if (matches.length===1) {
          const r=matches[0];
          if (r.state==='unknown' && delivery(txt)!=='unknown') r.state=delivery(txt);
          if (card && record.state!=='unknown' && (r.state!==record.state || txt.length>600)) break;
          card=container;
          record=r;
          if (container.matches('[data-order-id],li,article,[role=listitem],a[href*="order"]')) break;
          if (container.querySelector('img') && container.querySelectorAll('img').length>1 && r.state!=='unknown') break;
        }
      }
      if (!card || parents.has(card)) continue;
      parents.add(card);
      record.id=getId(card);
      const dateTime=card.querySelector('time[datetime]')?.getAttribute('datetime');
      if (dateTime && /^\d{4}-\d{2}-\d{2}/.test(dateTime) && Number.isFinite(Date.parse(dateTime))) {
        const date=/T.*(?:Z|[+-]\d\d:\d\d)$/i.test(dateTime)?core.dayInIndia(new Date(dateTime)):dateTime.slice(0,10);
        if (+date.slice(5,7)===record.month && +date.slice(8,10)===record.day) record.year=+date.slice(0,4);
      }
      record.items=itemsFrom(card);
      entries.push({record, el});
    }
    for(const h of headings) {
      let parent=h;
      while(parent && !parents.has(parent)) parent=parent.parentElement;
      if(!parent) unread++;
    }
    if (!entries.length) {
      const fallback=read(document.body.innerText,today);
      if (fallback.length) return {batch:fallback,anchor:candidates[0],unread:Math.max(0,headings.size-fallback.length)};
    }
    return {batch:entries.map(e=>e.record),anchor:entries[0]?.el, unread};
  }
  function scroller(anchor) {
    for(let el=anchor?.parentElement;el && el!==document.body;el=el.parentElement) {
      if (el.scrollHeight>el.clientHeight+2 && /auto|scroll|overlay/.test(getComputedStyle(el).overflowY)) return el;
    }
    return document.scrollingElement || document.documentElement;
  }
  function move(el, top) { el.scrollTo({top,behavior:'instant'}); }
  function pageEnd(el) {
    const tail=(el.innerText||'').slice(-2500).replace(/\s+/g,' ');
    return /\b(?:no (?:more|older) orders|end of (?:your )?(?:order )?history|you.ve reached the end|that.s all your orders)\b/i.test(tail);
  }
  function loadMore(el,anchor) {
    // Only a non-navigating order-history control below a recognized card.
    for (const btn of el.querySelectorAll('button,[role=button]')) {
      if (!visible(btn) || btn.closest('a,form,nav,footer,header') || btn.disabled || btn.getAttribute('aria-disabled')==='true') continue;
      if (!(anchor.compareDocumentPosition(btn)&Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      if (/^(?:load|show|view|see) (?:more|older|previous) orders$/i.test(clean(btn.innerText))) return btn;
    }
  }
  async function run(year,{signal,tick,where=()=>true,delay=sleep,clock=()=>Date.now(),today=core.dayInIndia()}={}) {
    const ledger = new Ledger(), saved=new Map(), start=clock();
    let info, frame, bad=0, atEnd=0, bottomSince=0, prev='', moreFor=-1, lastTotal=-1, nudged=false;
    function update() {
      info=report(ledger.rows,year,today);
      info.unread=bad;
      info.gaps=ledger.gaps;
      return info;
    }
    function finish(reason) { return {...update(),reason}; }
    try {
      while (!signal?.aborted && where() && clock()-start<180000) {
        const {batch,anchor,unread}=loadCards(today);
        if (!batch.length || !anchor) {
          if (clock()-start>8000 && !ledger.rows.length) return finish('missing');
          if (ledger.rows.length && ++atEnd>15) return finish('stalled');
          await delay(380);
          continue;
        }
        atEnd=0;
        const next=scroller(anchor);
        if(frame!==next) {
          frame=next;
          if(!saved.has(frame)) {
            saved.set(frame,frame.scrollTop);
            if (frame.scrollTop>2) {move(frame,0);await delay(400);continue;}
          }
        }
        ledger.merge(batch);
        bad=Math.max(bad,unread);
        update();
        if(lastTotal!==ledger.rows.length) {
          tick?.(info);
          lastTotal=ledger.rows.length;
        }
        if (info.crossed && !info.disorder) {
          // A previously scrolled page may have the whole year of text
          // already, while photos are still loaded only near the viewport.
          const needsPhotos=info.withItems<info.count && frame.scrollTop+frame.clientHeight+3<frame.scrollHeight;
          if (!needsPhotos) return finish('boundary');
        }
        const max=frame.scrollHeight-frame.clientHeight;
        if (frame.scrollTop+3 < max) {
          const top=frame.scrollTop;
          move(frame,Math.min(max,top+Math.max(100,Math.floor(frame.clientHeight*.83))));
          if(frame.scrollTop<=top && !nudged) return finish('stalled');
          if(!nudged) bottomSince=0;
          nudged=false;
          await delay(310);
          continue;
        }
        if(pageEnd(frame)) return finish('end');
        const key=[max,ledger.rows.length].join('/');
        if (key!==prev || !bottomSince) {
          prev=key;
          bottomSince=clock();
          nudged=false;
        }
        const btn=loadMore(frame,anchor);
        if (btn && moreFor!==ledger.rows.length) {
          btn.click();
          moreFor=ledger.rows.length;
          bottomSince=clock();
        }
        const idle=clock()-bottomSince;
        const busy=frame.querySelector('[aria-busy=true],[role=progressbar]');
        if (idle>(busy?12000:5300)) return finish(busy||btn?'stalled':'bottom');
        if (idle>1800 && idle<2400 && !nudged && max>28) {
          move(frame,max-26);
          nudged=true;
        }
        await delay(410);
      }
      return finish(signal?.aborted?'stop':'limit');
    } finally {
      for(const [el,y] of saved) if (el.isConnected && where()) move(el,y);
    }
  }
  return {loadCards,run};
})(ReplayCore);
