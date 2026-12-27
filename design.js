var ReplayDesign = (() => {
  const paths={
    bag:'<path d="M3 8h18l-1 12H4L3 8Z M8 9V6a4 4 0 0 1 8 0v3 M9 13q3 5 6 0"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    redo:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    time:'<circle cx="12" cy="13" r="8"/><path d="M10 2h4M12 5V3m7 4 1-1m-8 7 3-4"/>',
    order:'<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21V3Zm4 5h6m-6 4h4"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v1"/>',
    file:'<path d="M4 3h16v18H4zM4 9h16M4 15h16M10 9v12"/>',
    stars:'<path d="m10 4 1.6 6.4L18 12l-6.4 1.6L10 20l-1.6-6.4L2 12l6.4-1.6zM19 2v6m-3-3h6"/>',
    paste:'<path d="M8 5H4v16h16V5h-4m-8 3h8V3H8Zm1 5h6m-6 4h3"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
  // Original illustration, shared between the recap panel and the PNG.
  const art = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 250" fill="none" aria-hidden="true">'+
    '<ellipse cx="191" cy="233" rx="144" ry="12" fill="#082c27" opacity=".65"/>'+
    '<g fill="#ffda42"><path d="M42 83q0 16 13 16-13 0-13 16 0-16-13-16 13 0 13-16M300 28q0 12 11 12-11 0-11 13 0-13-12-13 12 0 12-12M340 145q0 11 10 11-10 0-10 11 0-11-10-11 10 0 10-11"/><circle cx="96" cy="34" r="3"/><circle cx="306" cy="93" r="3"/></g>'+
    '<path d="m47 60 5 8m9-23 9 9m253 48-7 12m17 1-9 6" stroke="#abdda1" stroke-width="4" stroke-linecap="round"/>'+
    '<g transform="rotate(-7 189 145)"><path d="M89 112 126 96h168l-34 21Z" fill="#c38117"/>'+
    '<path d="M161 128q0-97 52-97t48 95" stroke="#eda829" stroke-width="12"/>'+
    '<g transform="rotate(-24 128 114)"><rect x="99" y="10" width="49" height="156" rx="25" fill="#ee923c"/><rect x="99" y="10" width="41" height="146" rx="23" fill="#ffc579"/><path d="m102 37 25 13m-26 10 26 14m-26 10 26 14" stroke="#e2863d" stroke-width="6" stroke-linecap="round"/></g>'+
    '<path d="M155 127Q132 99 151 82l6-8V43h35v31l8 11q4 4 4 18v30" fill="#fff8de"/><path d="M182 47v32l11 18v30h11V91l-12-17V47" fill="#d8e5cf"/><rect x="153" y="35" width="42" height="15" rx="4" fill="#f46d4d"/><path d="M159 41h26" stroke="#ffb094" stroke-width="3" stroke-linecap="round"/><path d="M145 94h59v25h-59z" fill="#a9deda"/>'+
    '<g fill="#89cf78"><path d="M243 133Q193 56 242 13q32 45 1 109"/><path d="M232 111Q183 98 204 48q35 11 28 63"/><path d="M242 114q17-54 61-52-13 49-61 52"/></g>'+
    '<path d="M238 119q-11-46 2-79m-1 76q20-34 47-43m-54 46-19-51" stroke="#308159" stroke-width="4" stroke-linecap="round"/>'+
    '<circle cx="244" cy="98" r="29" fill="#ef5e46"/><path d="m242 78-14-10 12 1 4-9 2 10 15 2Z" fill="#227247"/>'+
    '<path d="M260 116 294 96l-5 115-31 16Z" fill="#e9a024"/><path d="m266 123 12-15 2 96 9 7-24-1Z" fill="#f3b528"/>'+
    '<path d="M88 112h176l-6 115H93Z" fill="#ffda42"/><path d="M89 114h175" stroke="#fff18c" stroke-width="5"/>'+
    '<path d="M127 118q0-72 50-72t48 72" stroke="#ffd23c" stroke-width="12"/><path d="M129 106q7-57 50-57" stroke="#fff083" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M150 154v9m48-9v9m-45 15q22 27 43 0" stroke="#103f35" stroke-width="8" stroke-linecap="round"/>'+
    '<ellipse cx="131" cy="177" rx="10" ry="5" fill="#ff9475"/><ellipse cx="218" cy="177" rx="10" ry="5" fill="#ff9475"/></g>'+
    '<circle cx="81" cy="200" r="36" fill="#ef7039"/><circle cx="75" cy="195" r="31" fill="#ff9650"/><path d="M80 170Q56 173 47 150q32-6 33 20" fill="#9fd87b"/><path d="m80 172 4-15" stroke="#24754b" stroke-width="4" stroke-linecap="round"/><path d="M59 194q2-8 9-10" stroke="#ffc480" stroke-width="5" stroke-linecap="round"/>'+
    '<g transform="rotate(17 287 181)"><path d="M258 129h62v104l-8-5-8 5-8-5-8 5-8-5-8 5-7-5-7 5Z" fill="#fffae9"/><path d="M270 145h32m-32 12h18m10 0h10m-38 10h16m11 0h11m-38 10h20m8 0h10m-38 13h38" stroke="#87b99f" stroke-width="4"/><path d="M270 205h38" stroke="#183f32" stroke-width="10" stroke-dasharray="1 2 4 2 2 2"/></g></svg>';
  return {art,icon};
})();

ReplayDesign.styles = `
:host { all:initial; color-scheme:light; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif; font-size:15px; line-height:1.45; color:#133b32; text-align:left; letter-spacing:normal; }
*{box-sizing:border-box}
[hidden]{display:none!important}
button,select,textarea{font:inherit;color:inherit}
button,select{cursor:pointer;border:0;background:none}
button{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-weight:650;transition:background .16s,transform .16s}
button:hover{transform:translateY(-1px)}
button:active{transform:translateY(0)}
button:focus-visible,select:focus-visible,summary:focus-visible,textarea:focus-visible{outline:3px solid #289976;outline-offset:3px}
button:disabled{opacity:.48;cursor:default;transform:none}
svg{flex:none;display:block}
.launch{position:fixed;bottom:24px;right:24px;z-index:2147483646;padding:14px 22px;border-radius:50px;background:#103f35;color:#fffbe7;box-shadow:0 7px 24px #123b313d;border:2px solid #ffda42;font-size:15px;font-weight:700}
.launch svg{color:#ffda42;width:23px;height:23px}
dialog,.frame{background:#fffcf4;width:min(892px,calc(100vw - 32px));color:#133b32;border-radius:27px;border:0;padding:0;overflow:auto;overscroll-behavior:contain;box-shadow:0 22px 80px #103f352a;line-height:1.45}
dialog{position:fixed;inset:0;max-height:calc(100dvh - 32px);margin:auto;max-width:none}
dialog::backdrop{background:rgba(5,30,25,.56);backdrop-filter:blur(6px)}
.frame{margin:auto;max-height:none}
header,.brand,.actions,.row,.metrics,.period,.stat,.tools,.status,footer{display:flex;align-items:center}
header,.row,.period,footer{justify-content:space-between}
header{padding:20px 26px}
.brand{font-weight:800;font-size:19px;letter-spacing:-.65px;gap:10px}
.logo{display:grid;place-items:center;background:#103f35;border-radius:12px;width:36px;height:36px;color:#ffda42}
.logo svg{width:24px;height:24px}
.tools{gap:12px}
.year{position:relative;display:flex;align-items:center}
.year svg{position:absolute;pointer-events:none;right:10px;width:15px}
select{background:#fffdf7;appearance:none;border:1px solid #d5ded6;border-radius:24px;font-weight:700;padding:8px 33px 8px 16px;font-size:14px}
.close{width:36px;height:36px;border-radius:50%;background:#ecf0e9}
.close:hover,.secondary:hover{background:#e2eadf}
.grid{display:grid;grid-template-columns: .93fr 1.07fr;gap:29px;padding:0 26px}
.hero{position:relative;overflow:hidden;display:flex;flex-direction:column;padding:30px 28px 0;isolation:isolate;background:#103f35;color:#fffdf0;border-radius:19px}
.hero:before,.hero:after{content:"";z-index:-1;position:absolute;border-radius:50%;width:530px;height:530px;border:1px solid #b1d3ab29;top:60%;left:-15%}
.hero:after{width:660px;height:660px;top:49%;left:-34%}
.kicker{font-size:11px;font-weight:750;letter-spacing:1.7px;text-transform:uppercase;color:#c7ead6}
#amount{font-size:clamp(42px,5vw,62px);font-weight:850;letter-spacing:-.058em;line-height:1.15;margin:12px 0 18px;color:#ffdb50;white-space:nowrap;font-variant-numeric:tabular-nums}
.metrics{gap:22px;padding-top:17px;border-top:1px dashed #a0c6ac66;align-items:flex-start}
.metrics>div{flex:1}
.metrics strong{font-size:26px;font-weight:730;letter-spacing:-1px;line-height:1.1;display:block}
.metrics span{font-size:13px;color:#d4e6d9;display:block;margin-top:5px}
#art{margin:auto -24px 0;position:relative;padding-top:4px}
#art svg{width:100%;height:auto;max-height:241px}
.side{padding:7px 4px 5px;display:flex;flex-direction:column;justify-content:center;gap:16px;min-width:0}
h1,h2,p{margin:0}
h1,h2{font-size:22px;line-height:1.25;letter-spacing:-.85px;font-weight:750}
h2{font-size:18px;letter-spacing:-.45px}
.chip{display:inline-flex;align-items:center;color:#30614b;background:#e2efdf;border-radius:16px;padding:5px 10px;font-size:11px;font-weight:700;gap:6px}
.chip.warn{background:#ffe8ca;color:#874017}
.chart{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;margin-top:18px}
.month{min-width:0;flex-direction:column;gap:8px;padding:0 2px;font-size:11px;color:#5d706a;font-weight:550}
.track{width:100%;height:91px;display:flex;align-items:flex-end;background:#eef0e8;border-radius:6px}
.track>span{display:block;width:100%;background:#8fca99;border-radius:6px;min-height:3px}
.month[aria-pressed=true]{color:#103f35;font-weight:750}
.month[aria-pressed=true] .track>span{background:#127653}
.month:hover .track{background:#d7e6d6}
.period{font-size:14px;margin-top:16px;gap:12px;background:#edf3e9;border-radius:12px;padding:12px 14px}
.period b{font-size:16px;letter-spacing:-.35px}
.stats{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #d9e2d5;padding-top:15px;gap:12px}
.stat{align-items:center;gap:10px}
.stat i,.thumb{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:#ffdf81;color:#63441d;font-style:normal;flex-shrink:0}
.stat+.stat i{background:#ffded3;color:#9b482a}
.stat strong{display:block;font-size:18px;line-height:1.25;letter-spacing:-.55px}
.stat small,.muted,details,footer,.status{font-size:13px;color:#526a61}
.repeat{display:flex;align-items:center;gap:11px;line-height:1.3}
.repeat strong{font-size:14px;overflow-wrap:anywhere;display:block}
.thumb{width:43px;height:43px;background:#fff;border:1px solid #d9e4d7;color:#147653;overflow:hidden}
.thumb canvas{width:39px;height:39px}
.actions{gap:9px;flex-wrap:wrap}
.primary,.secondary{padding:12px 16px;border-radius:12px;line-height:1.3;font-size:14px}
.actions button{flex:1;white-space:nowrap}
.primary{background:#103f35;color:white}
.primary:hover,.launch:hover{background:#175746}
.secondary{background:#fffdf7;border:1px solid #c5d6cc}
.actions svg,.link svg{width:17px;height:17px}
.link{padding:4px 0;font-weight:700;font-size:13px;text-decoration:underline;text-underline-offset:3px}
.status{gap:7px;line-height:1.4;align-items:flex-start;display:block}
.status strong{color:#7c4018}
footer{gap:12px;flex-wrap:wrap;padding:16px 28px 20px}
footer span{display:flex;gap:5px;align-items:center}
footer svg{width:14px;height:14px}
summary{cursor:pointer;color:#36584b;font-weight:600}
details{padding:0 28px 18px}
details p{margin:8px 0;max-width:740px}
ul{margin:0;padding:0;list-style:none;max-height:181px;overflow:auto}
li{display:flex;justify-content:space-between;padding:7px 3px;border-bottom:1px solid #dfe9dd}
.import{padding:0 28px 24px}
.import p{margin:9px 0 14px}
textarea{display:block;resize:vertical;background:white;padding:16px;border:1px solid #aec5b9;border-radius:12px;width:100%;min-height:160px;font-size:14px;margin:0 0 14px}
.progress{height:5px;border-radius:8px;overflow:hidden;background:#e1ebdb;margin:18px 0}
.progress:before{content:"";display:block;height:100%;width:40%;background:#128056;animation:move 1.35s infinite ease-in-out alternate}
@keyframes move{to{transform:translateX(150%)}}
#waiting p{margin:15px 0 20px}
#toast{color:#984525;font-size:13px}
@media(max-width:800px){.grid{gap:18px;padding:0 18px}.hero{padding:24px 18px 0}.side{gap:13px}.chart{gap:2px}.primary,.secondary{padding:12px 10px}.stat{gap:6px}.stat i{width:30px;height:32px}.metrics strong{font-size:23px}.metrics{gap:12px}}
@media(max-width:705px){dialog,.frame{width:min(454px,calc(100vw - 16px));border-radius:20px}dialog{max-height:calc(100dvh - 16px)}header{padding:14px 15px}.grid{grid-template-columns:1fr;padding:0 14px;gap:14px}.brand{font-size:17px;gap:7px}.logo{width:32px;height:32px}.hero{min-height:204px;padding:22px 18px 16px}.kicker{font-size:10px}#amount{font-size:44px;margin:8px 0 15px}.metrics{max-width:70%;gap:10px;padding-top:12px}.metrics strong{font-size:21px}.metrics span{font-size:11px}#art{position:absolute;bottom:0;right:0;width:41%;margin:0}.tools{gap:6px}.chart{margin-top:14px}.track{height:72px}.month{font-size:10px}.side{padding:3px}.stat small{font-size:12px}footer{padding:12px 18px}details{padding:0 18px 14px}.import{padding:0 17px 17px}}
@media(max-width:375px){.brand{font-size:15px}.stat i{display:none}.stat small{font-size:11px}.primary,.secondary{font-size:13px}.month{font-size:9px;padding:0}.metrics{max-width:72%}.metrics strong{font-size:19px}.kicker{letter-spacing:1px}.chip{font-size:10px}h1{font-size:20px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}.progress:before{animation:none}}
`;
