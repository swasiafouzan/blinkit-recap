var BasketUI = ((core,design) => {
  'use strict';
  const {money,months,dayInIndia}=core;
  const {art,icon}=design;
  const plural = n=>n===1?'order':'orders';
  const short = date=>date ? (+date.slice(8,10))+' '+months[+date.slice(5,7)-1]+' '+date.slice(0,4):'';
  const longMonth = n=>'January February March April May June July August September October November December'.split(' ')[n];
  function download(blob,file) {
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=file;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),20000);
  }
  // Draw only aggregate fields. No card or thumbnail from the website enters this canvas.
  async function poster(r,label) {
    const c=document.createElement('canvas');
    c.width=1080; c.height=1350;
    const g=c.getContext('2d');
    const rect=(x,y,w,h,r,color)=>{
      g.beginPath(); g.roundRect(x,y,w,h,r); g.fillStyle=color; g.fill();
    };
    const dark='#103f35', light='#fffdf0', yellow='#ffda42';
    function text(value,x,y,size,color,weight=700,width=950,align='left') {
      g.fillStyle=color;g.font=weight+' '+size+'px -apple-system, BlinkMacSystemFont, Arial, sans-serif';
      g.textAlign=align;g.fillText(value,x,y,width);
    }
    rect(0,0,c.width,c.height,0,dark);
    text('MY BLINKIT RECAP',68,101,38,light);
    text(r.year,1012,107,56,yellow,800,210,'right');
    text(money(r.total),60,288,151,yellow,850);
    text(r.count+' delivered '+plural(r.count),70,369,49,light,600);
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
    try {await image.decode();g.drawImage(image,160,372,760,500);}
    catch {text('Basket Replay',540,637,98,light,800,850,'center');}
    rect(45,900,990,355,36,light);
    text('AVERAGE ORDER',93,972,24,dark);
    text('LARGEST ORDER',572,972,24,dark);
    text(money(r.average,true),91,1036,51,dark,750,420);
    text(money(r.largest.paise),570,1036,51,dark,750,425);
    for (const b of r.buckets) {
      const x=98+76*b.index,h=b.count?Math.max(8,104*b.paise/Math.max(1,r.peak.paise)):4;
      rect(x,1182-h,49,h,Math.min(h/2,9),b===r.peak?'#0d8054':b.count?'#95cd9e':'#cdd9cc');
      text(b.month,x+24,1223,22,dark,600,64,'center');
    }
    text(label,540,1317,26,light,550,950,'center');
    return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG unavailable')),'image/png'));
  }
  function layout(offline) {
    const container=offline?'section':'dialog';
    return '<style>'+design.styles+'</style>'+
      (offline?'':'<button type="button" class="launch" id="launch">'+icon('stars')+'Year recap</button>')+
      '<'+container+' id="panel" aria-label="Your Blinkit recap" '+(offline?'class="frame"':'')+'>'+
      '<header><div class="brand"><span class="logo">'+icon('bag')+'</span>Basket Replay</div>'+
      '<div class="tools"><div class="year"><select id="year" aria-label="Recap year"></select>'+icon('chevron')+'</div>'+
      (offline?'':'<button class="close" id="close" aria-label="Close recap">'+icon('close')+'</button>')+'</div></header>'+
      '<section class="import" id="import" hidden><h1>Paste your Blinkit orders</h1>'+
      '<p class="muted">Open <a href="https://blinkit.com/account/orders" target="_blank" rel="noopener noreferrer">Blinkit orders</a> in Chrome. Start at your newest order and scroll until you reach the previous year. Select and copy the list, then paste it below. Leave out personal details. Only order text is needed.</p>'+
      '<textarea id="paste" aria-label="Order history" spellcheck="false" autocomplete="off" placeholder="Arrived in 15 minutes&#10;₹385 • 20 Dec, 4:35 pm"></textarea>'+
      '<p id="error" role="alert"></p><div class="actions"><button class="primary" id="apply">Show recap</button><button class="secondary" id="cancel">Back</button></div></section>'+
      '<section id="content"><div class="grid">'+
      '<section class="hero"><div class="kicker" id="kicker"></div><div id="amount">—</div>'+
      '<div class="metrics"><div><strong id="count">—</strong><span>Delivered orders</span></div><div><strong id="avg">—</strong><span>Avg. per order</span></div></div>'+
      '<div id="art">'+art+'</div></section>'+
      '<div class="side"><section id="waiting" hidden aria-live="polite"><h1>Reading your orders…</h1><div class="progress"></div><p class="muted" id="progress"></p><button id="stop" class="secondary">Stop &amp; show results</button></section>'+
      '<div class="row" id="heading"><h1 id="title">Monthly spend</h1><span class="chip" id="label"></span></div>'+
      '<section id="graph"><div class="chart" id="chart" aria-label="Spending by month"></div><div class="period" aria-live="polite"><span id="description"></span><b id="monthval"></b></div></section>'+
      '<section class="stats" id="stats"><div class="stat"><i>'+icon('order')+'</i><div><small>Largest order</small><strong id="big"></strong></div></div>'+
      '<div class="stat"><i>'+icon('time')+'</i><div><small id="speedLabel">Fastest delivery</small><strong id="fast"></strong></div></div></section>'+
      '<div class="repeat" id="repeat" hidden><div class="thumb" id="thumb"></div><div><div class="muted" id="reptitle"></div><strong id="reptext"></strong></div></div>'+
      '<p class="status" id="status" role="status"></p>'+
      '<div class="actions" id="actions"><button class="primary" id="png">'+icon('save')+'Save card</button><button class="secondary" id="csv">'+icon('file')+'Orders CSV</button></div>'+
      '<p id="toast" role="alert" hidden></p></div></div>'+
      '<footer><span>'+icon('lock')+'Processed in this tab</span>'+
      (offline?'<button class="link" id="usePaste">'+icon('paste')+'Paste my orders</button>':'<button class="link" id="again">'+icon('redo')+'Scan again</button>')+'</footer>'+
      '<details id="details"><summary id="summary">How it was counted</summary><p id="explain"></p><p id="notes"></p>'+
      '<ul id="list"></ul></details></section></'+container+'>';
  }
  function mount({offline=false,sample='',scan,where,auto=false}={}) {
    const host=document.createElement('div');
    host.setAttribute('data-basket-replay','');
    const root=host.attachShadow({mode:'closed'});
    root.innerHTML=layout(offline);
    document.body.append(host);
    const $=id=>root.getElementById(id);
    const set=(id,value)=>{$(id).textContent=value;};
    const hide=(id,value)=>{$(id).hidden=value;};
    const on=(id,handler)=>$(id)?.addEventListener('click',handler);
    const panel=$('panel'),picker=$('year');
    const current=+dayInIndia().slice(0,4);
    let year=current, state=null, controller=null, demo=!!sample, rows=[], busy=false;
    function fit(id) {
      const el=$(id);
      el.style.removeProperty('font-size');
      let size=parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth>el.clientWidth+1 && size>15) {size-=1;el.style.fontSize=size+'px';}
    }
    function values(r,empty=false) {
      set('kicker','Blinkit spend  /  '+r.year);
      set('amount',r.count?money(r.total):'—');
      set('count',empty?'—':r.count.toLocaleString('en-IN'));
      set('avg',r.count?money(r.average,true):'—');
      fit('amount');fit('avg');
    }
    function graph(r) {
      const chart=$('chart');
      chart.replaceChildren();
      function choose(b) {
        for(const el of chart.children) el.setAttribute('aria-pressed',el.dataset.month===String(b.index)?'true':'false');
        set('description',longMonth(b.index)+' · '+b.count+' '+plural(b.count));
        set('monthval',b.count ? money(b.paise) : '—');
      }
      for(const b of r.buckets) {
        const el=document.createElement('button');
        el.className='month';el.dataset.month=b.index;
        const name=longMonth(b.index)+', '+(b.count?money(b.paise)+', '+b.count+' '+plural(b.count):'no matching orders');
        el.title=name;el.setAttribute('aria-label',name);
        const bar=document.createElement('span');bar.className='track';
        const level=document.createElement('span');
        level.style.height=(b.count?Math.max(4,100*b.paise/Math.max(1,r.peak.paise)):0)+'%';
        if (!b.count) level.style.background='#cfdad0';
        bar.append(level);el.append(bar,b.month);
        el.addEventListener('click',()=>choose(b));chart.append(el);
      }
      choose(r.peak);
    }
    function repeat(r) {
      const item=r.best;
      hide('repeat',true);
      if(!item) return;
      $('thumb').innerHTML=icon('bag');
      let shown=false;
      if (item.image?.naturalWidth) {
        const c=document.createElement('canvas');c.width=80;c.height=80;
        const image=item.image,scale=76/Math.max(image.naturalWidth,image.naturalHeight);
        const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
        try { c.getContext('2d').drawImage(image,(80-w)/2,(80-h)/2,w,h);$('thumb').replaceChildren(c);shown=true; } catch {}
      }
      if(!item.name && !shown) return;
      hide('repeat',false);
      set('reptitle',(r.ties>1?'Joint most frequent':'Most frequent')+' in visible previews');
      set('reptext',(item.name?item.name+' · ':'')+item.count+' orders');
    }
    function explain(r) {
      const partial = r.gaps || r.missed || r.unread || r.disorder;
      const checked = !partial && ['boundary','end'].includes(r.reason);
      const labels={sample:'Sample only',paste:'Pasted orders',boundary:'Year checked',end:'History end',bottom:'Loaded only',missing:'No matches',failure:'Scan error'};
      const label = labels[r.reason] && !(partial && ['boundary','end'].includes(r.reason)) ? labels[r.reason]:'Partial scan';
      const messages={
        sample:'Sample from the five December orders in your screenshots. Paste your order history for a personal recap.',
        paste:'Based on pasted orders only. Check the dates below to confirm coverage.',
        boundary:'Reached an earlier year in your history.',
        end:'Reached the end of the available order history.',
        bottom:'No more orders loaded. Check the oldest date below. If there are older orders, load them and scan again.',
        stalled:'Loading stalled. Scroll to the next orders manually and scan again.',
        stop:'You stopped the scan. Run it again for older orders.',
        limit:'The scan reached its time limit. Load older orders manually and retry.',
        missing:'Open My Orders, sign in and wait for the order cards to load. If the list is visible, try copying it into the offline version.',
        failure:'Could not read the page. Refresh Blinkit and try again, or use the offline version.'
      };
      let note=messages[r.reason]||messages.stalled;
      if(r.gaps||r.disorder) note+=' Some rows may be missing or out of order.';
      if(r.missed||r.unread) note+=' '+(r.missed+(r.unread||0))+' unrecognised rows. Check the list.';
      if(r.inferred) note+=' Missing years inferred from newest-first dates.';
      if(!r.count && !['failure','missing'].includes(r.reason)) note='No delivered orders found for '+r.year+'. '+note;
      set('label',label);
      $('label').className=checked?'chip':'chip warn';
      set('status',note);
      const span=r.count ? short(r.orders.at(-1).date)+' – '+short(r.orders[0].date) : 'No matching deliveries';
      set('summary','Check orders & dates · '+span);
      set('explain','Added '+r.count+' delivered '+plural(r.count)+' for '+r.year+'. Skipped '+r.excluded+' cancelled, refunded or unfinished '+plural(r.excluded)+' that were identifiable for the year. These are displayed order totals. Later refunds, credits and bank adjustments may differ.');
      set('notes',(r.inferred?'* Years inferred using today in India and newest-first order. Long gaps can make them uncertain. ':'')+
        (r.oldest?'Oldest date read across all years is '+short(r.oldest)+'. ':'')+
        (r.best?'Product counts use matching names or photos in previews, once per order. '+r.withItems+' orders had usable previews. Hidden products and quantities are unavailable.':'No repeated item could be confirmed from the available previews.'));
      const ul=$('list');ul.replaceChildren();
      for (const o of r.orders) {
        const li=document.createElement('li'), amount=document.createElement('b');
        amount.textContent=money(o.paise);
        li.append(short(o.date)+(o.inferred?' *':'')+(o.time?' · '+o.time:''),amount);
        ul.append(li);
      }
      return label+'   •   '+span+(r.inferred?'   •   Years inferred':'');
    }
    function show(r) {
      state=r;
      picker.disabled=false;
      hide('waiting',true); hide('heading',false);hide('status',false);hide('toast',true);
      $('details').open=false;
      const showNumbers=!!r.count;
      for(const id of ['graph','stats','actions']) hide(id,!showNumbers);
      values(r,!showNumbers && ['missing','failure'].includes(r.reason));
      set('title',showNumbers?'Monthly spend':'Check your history');
      if(showNumbers) {
        graph(r);
        set('big',money(r.largest.paise));
        set('speedLabel',r.fastest?'Fastest delivery':'Peak month');
        set('fast',r.fastest?r.fastest.minutes+' min':longMonth(r.peak.index));
      }
      repeat(r);
      r.caption=explain(r);
      if (offline) setYearOptions();
    }
    function setYearOptions() {
      const end=offline && rows.length ? Math.max(2010,Math.min(current-4,...core.dateRows(rows,demo?'2026-12-25':undefined).map(r=>r.year))):Math.max(current-12,2013);
      picker.replaceChildren();
      for(let y=current;y>=end;y--) picker.add(new Option(y,y));
      picker.value=String(year);
    }
    function updateOffline() {
      const r=core.report(rows,year,demo?'2026-12-25':undefined);
      r.reason=demo?'sample':'paste';
      show(r);
    }
    async function run() {
      if (busy) return;
      busy=true;controller=new AbortController();
      picker.disabled=true;
      hide('waiting',false);hide('toast',true);
      for(const id of ['heading','status','graph','stats','actions','repeat','again','details']) hide(id,true);
      set('progress','Keep this tab open while Blinkit loads your history. Your scroll position will be restored.');
      values(core.report([],year),true);
      try {
        const r=await scan(year,{signal:controller.signal,where,tick:r=>{
          values(r);
          set('progress',r.count+' delivered '+plural(r.count)+' in '+year+(r.oldest?' · Read back to '+short(r.oldest):'')+'. Keep this tab open.');
        }});
        if(panel.open) show(r);
      } catch {
        if(panel.open) show({...core.report([],year),reason:'failure'});
      } finally {
        busy=false;controller=null;hide('again',false);hide('details',false);
        if(!panel.open) hide('launch',false);
      }
    }
    function open() {
      if (!where() || busy || panel.open) return;
      hide('launch',true);
      panel.showModal();run();
    }
    setYearOptions();
    picker.addEventListener('change',()=>{year=+picker.value;offline?updateOffline():run();});
    on('csv',()=>download(new Blob(['\uFEFF',core.csv(state)],{type:'text/csv;charset=utf-8'}),'blinkit-'+state.year+(demo?'-sample':'')+'-orders.csv'));
    on('png',async()=>{
      $('png').disabled=true;
      const r=state;
      try {
        const blob=await poster(r,r.caption);
        download(blob,'blinkit-'+r.year+(r.reason==='sample'?'-sample':'')+'-recap.png');
      } catch {hide('toast',false);set('toast','Could not save the card here. Try Orders CSV.');}
      finally {$('png').disabled=false;}
    });
    if(offline) {
      function importing(yes) {
        hide('content',yes);hide('import',!yes);picker.disabled=yes;
        set('error','');$('paste').value='';
        if(yes) $('paste').focus();
      }
      on('usePaste',()=>importing(true));on('cancel',()=>importing(false));
      on('apply',()=>{
        const input=$('paste').value;
        const list=core.read(input);
        if (!list.some(row=>row.state==='delivered' && !row.invalid)) {
          set('error','Include the delivery status, ₹ amount and date for each order. No deliveries were recognised.');
          return;
        }
        rows=list;demo=false;
        year=core.dateRows(rows).find(r=>r.state==='delivered' && !r.invalid)?.year||current;
        importing(false); updateOffline();
      });
      rows=core.read(sample);
      year=demo?2026:current;updateOffline();
    } else {
      on('launch',open);on('close',()=>panel.close());on('again',run);on('stop',()=>controller?.abort());
      panel.addEventListener('close',()=>{
        controller?.abort();
        if(!busy) hide('launch',false);
      });
      if(auto) open();
    }
    const resize=new ResizeObserver(()=>{if((offline||panel.open)&&!$('content').hidden){fit('amount');fit('avg');}});
    resize.observe(panel);
    return ()=>{controller?.abort();resize.disconnect();host.remove();};
  }
  return {mount,poster};
})(ReplayCore,ReplayDesign);
