/* Light look for the edit panel: labelled icon buttons, values on sliders, tabs for animation. */
(function(){
  "use strict";
  const panel=document.getElementById('panel');
  if(!panel)return;
  const P='html body #panel#panel#panel';
  const css=`
P{background:#fff !important;color:#111827 !important;color-scheme:light;border:1px solid #e5e7eb !important;border-radius:22px !important;box-shadow:0 12px 34px rgba(15,23,42,.12) !important;padding:18px !important}
P h3{color:#111827 !important;font-size:15px !important;margin:0 0 12px !important}
P label,P .lt-title,P p{color:#1f2937 !important;font-size:13px !important;font-weight:600 !important;opacity:1}
P .ph{padding-right:0 !important}
P .tb{width:100%;padding-right:0 !important;margin-right:0 !important;display:grid !important;grid-template-columns:repeat(5,1fr);gap:6px !important}
P .tb>button:not(.red){width:auto !important;height:auto !important;min-width:0;display:flex !important;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 2px !important;background:#f1f3f8 !important;border:0 !important;border-radius:12px !important;color:#111827 !important;font-size:10.5px !important;white-space:nowrap;line-height:1.1 !important;box-shadow:none !important}
P .tb>button:not(.red):hover{background:#e4e8f2 !important}
P .tb>button.red{grid-column:1/-1;background:#fff !important;border:1px solid #fecaca !important;color:#dc2626 !important}
P .cpk{background:#f7f8fb !important;border:1px solid #e5e7eb !important;box-shadow:none !important}
P .sw{border:1px solid #cbd0dc !important}
P svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none;pointer-events:none}
P button.wide,P .chips .chip,P textarea,P input[type=date],P input[type=text],P select{background:#fff !important;color:#111827 !important;border:1px solid #d8dce6 !important;border-radius:12px !important;box-shadow:none !important}
P button.wide:hover,P .chips .chip:hover{background:#f5f7fb !important}
P .chips .chip.on{border-color:#3156e0 !important;background:#eef2ff !important;color:#3156e0 !important}
P .lt-flips{display:grid !important;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
P .lt-flips .chip{display:flex;align-items:center;justify-content:center;gap:8px;min-height:42px;font-weight:600}
P .lt-range{display:flex !important;flex-wrap:wrap;justify-content:space-between;margin:16px 0 4px !important;padding-top:14px;border-top:1px solid #eef0f4}
P .lt-val{color:#3156e0;font-weight:700}
P .lt-range input[type=range]{flex:0 0 100%;width:100%;margin:12px 0 4px !important}
P input[type=range]{-webkit-appearance:none;appearance:none;height:6px !important;border-radius:99px !important;background:linear-gradient(90deg,#3156e0 var(--p,0%),#e2e5ee var(--p,0%)) !important}
P input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px !important;height:20px !important;border-radius:50% !important;background:#fff !important;border:5px solid #3156e0 !important;box-shadow:0 1px 4px rgba(0,0,0,.2) !important}
P input[type=range]::-moz-range-thumb{width:10px;height:10px;border-radius:50%;background:#fff;border:5px solid #3156e0}
P input.hue{background:linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red) !important}
P .lt-anim{display:block;margin:16px 0 0;padding-top:14px;border-top:1px solid #eef0f4}
P .lt-anim select{display:none !important}
P .lt-seg{display:flex;gap:2px;margin-top:10px;padding:4px;background:#f1f3f8;border-radius:12px}
P .lt-seg button{flex:1;min-width:0;padding:8px 2px !important;background:transparent !important;border:0 !important;border-radius:9px !important;color:#111827 !important;font:500 13px Inter,system-ui,sans-serif !important;cursor:pointer;box-shadow:none !important}
P .lt-seg button[aria-pressed="true"]{background:#3156e0 !important;color:#fff !important;font-weight:700 !important}
`.replace(/^P\b/gm,P).replace(/,P\b/g,','+P);
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);

  const svg=d=>'<svg viewBox="0 0 24 24">'+d+'</svg>';
  const TOOLS={'Smaller':['Smaller','<path d="M5 12h14"/>'],'Bigger':['Larger','<path d="M5 12h14M12 5v14"/>'],
    'Rotate left':['Turn left','<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5"/>'],
    'Rotate right':['Turn right','<path d="M20 12a8 8 0 1 1-2.5-5.8L20 8.5M20 4v4.5h-4.5"/>'],
    'Bring to front':['To front','<path d="M5 4h14M12 20V9M7 13l5-5 5 5"/>']};
  const FLIPS={'Mirror':'<path d="M12 3v18M8 8l-5 4 5 4zM16 8l5 4-5 4z"/>','Flip':'<path d="M3 12h18M8 8l4-5 4 5zM8 16l4 5 4-5z"/>'};
  const ANIM={none:'None',fade:'Fade',pop:'Pop',slide:'Slide',zoom:'Zoom'};
  const fill=r=>{const min=+r.min||0,max=+r.max||100;r.style.setProperty('--p',(r.value-min)/(max-min)*100+'%')};

  function slider(label){
    const input=label.querySelector('input[type=range]'), text=label.firstChild.textContent.trim();
    const starts=text.indexOf('Starts at')===0, name=starts?'Starts at':text;
    const show=()=>starts?(+input.value).toFixed(1)+' s'
      :name==='Rounded corners'?Math.round(input.value/input.max*100)+'%':String(Math.round(input.value));
    const title=document.createElement('span'), val=document.createElement('span');
    title.textContent=name;val.className='lt-val';val.textContent=show();
    if(starts){input.removeAttribute('oninput');input.addEventListener('input',()=>upd('at',+input.value))}
    input.addEventListener('input',()=>{val.textContent=show()});
    input.setAttribute('aria-label',name);
    label.className='lt-range';label.replaceChildren(title,val,input);
  }
  function animation(label){
    const select=label.querySelector('select');
    const box=document.createElement('div'), title=document.createElement('div'), seg=document.createElement('div');
    box.className='lt-anim';title.className='lt-title';title.textContent='Animation';seg.className='lt-seg';
    const mark=()=>[...seg.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===select.value)));
    Object.keys(ANIM).filter(v=>[...select.options].some(o=>o.value===v)).forEach(v=>{
      const b=document.createElement('button');b.type='button';b.dataset.v=v;b.textContent=ANIM[v];
      b.onclick=()=>{select.value=v;select.dispatchEvent(new Event('change'));mark()};
      seg.appendChild(b);
    });
    box.append(title,seg,select);label.replaceWith(box);mark();
  }
  function enhance(){
    panel.querySelectorAll('.tb>button:not([data-lt])').forEach(b=>{
      const t=TOOLS[b.getAttribute('aria-label')];if(!t)return;
      b.dataset.lt=1;b.innerHTML=svg(t[1])+'<span>'+t[0]+'</span>';
    });
    panel.querySelectorAll('.chips .chip:not([data-lt])').forEach(b=>{
      const key=b.textContent.trim().split(' ')[0];if(!FLIPS[key])return;
      b.dataset.lt=1;b.innerHTML=svg(FLIPS[key])+'<span>'+key+'</span>';b.parentElement.classList.add('lt-flips');
    });
    panel.querySelectorAll('label:not(.lt-range)').forEach(l=>{
      const select=l.querySelector('select');
      if(select&&select.querySelector('option[value="pop"]'))animation(l);
      else if(l.querySelector('input[type=range]')&&l.firstChild.nodeType===3)slider(l);
    });
    panel.querySelectorAll('input[type=range]:not(.hue)').forEach(r=>{
      fill(r);
      if(!r.dataset.lt){r.dataset.lt=1;r.addEventListener('input',()=>fill(r))}
    });
  }
  new MutationObserver(enhance).observe(panel,{childList:true,subtree:true});
  enhance();
})();
