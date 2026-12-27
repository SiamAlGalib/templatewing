/* Layers panel: thumbnails, blue selected row, drag to reorder, arrow keys. Top of the list is the front layer. */
(function(){
  "use strict";
  const sheet=document.getElementById('sheet'), card=document.getElementById('card');
  if(!sheet||!card)return;
  const P='html body #sheet.ly-on#sheet';
  const style=document.createElement('style');
  style.textContent=`
body.ly-open #panel,body.ly-open #pclose{visibility:hidden !important}
P .card{background:#fff !important;color:#172033 !important;color-scheme:light;border:1px solid #e5e7eb;border-radius:20px;box-shadow:0 12px 34px rgba(15,23,42,.18) !important;padding:20px 18px !important;font-family:Inter,system-ui,sans-serif}
P h3{margin:0 !important;color:#172033 !important;font-size:18px !important;font-weight:800}
P .ly-hint{margin:6px 0 14px;color:#64708a;font-size:12.5px}
P .ly-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
P .ly-row{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 0;border:2px solid transparent;border-radius:12px;background:#fff;cursor:grab;user-select:none;-webkit-user-select:none}
P .ly-row.on{border-color:#3157e0;background:#eef2ff}
P .ly-row.drag{cursor:grabbing;background:#f2f4f9;box-shadow:0 8px 22px rgba(15,23,42,.22)}
P .ly-row.drag.on{background:#eef2ff}
P .ly-grip{flex:none;display:flex;align-items:center;justify-content:center;width:30px;height:40px;color:#9aa3b8;touch-action:none}
P .ly-grip svg{width:10px;height:16px;fill:currentColor}
P .ly-main{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:0;border:0;background:none !important;box-shadow:none !important;color:#172033;font:500 14px Inter,system-ui,sans-serif;text-align:left;cursor:inherit}
P .ly-row.on .ly-main{font-weight:700}
P .ly-main:focus-visible,P .ly-del:focus-visible{outline:2px solid #3157e0;outline-offset:3px;border-radius:9px}
P .ly-thumb{flex:none;display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;overflow:hidden;background:#f2f4f9;font-size:18px;font-weight:800}
P .ly-thumb img{width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}
P .ly-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
P .ly-del{flex:none;width:34px;height:34px;padding:0;border:0;border-radius:10px;background:#f2f4f9;color:#64708a;font-size:13px;cursor:pointer;box-shadow:none !important}
P .ly-del:hover{background:#fee2e2;color:#dc2626}
P .ly-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(min-width:700px){P .card{width:340px;max-height:calc(100vh - 90px);overflow:auto}}
`.replace(/([{}])P /g,'$1'+P+' ').replace(/^P\b/gm,P).replace(/,P\b/g,','+P);
  document.head.appendChild(style);

  const GRIP='<svg viewBox="0 0 10 16"><circle cx="2" cy="2" r="1.6"/><circle cx="8" cy="2" r="1.6"/><circle cx="2" cy="8" r="1.6"/><circle cx="8" cy="8" r="1.6"/><circle cx="2" cy="14" r="1.6"/><circle cx="8" cy="14" r="1.6"/></svg>';
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function info(l,n){
    if(l.type==='photo'){
      const src=l.src||(imgs[l.id]&&imgs[l.id].src);
      return {name:'Photo '+n,thumb:src?'<img src="'+esc(src)+'" alt="">':'\u25a7'};
    }
    if(l.type==='text')return {name:String(l.text||'Text').replace(/\s+/g,' ').slice(0,40),thumb:'T'};
    return {name:l.cal?'Calendar':l.music?'Music':'Sticker',thumb:l.emoji?esc(l.emoji):'\u2605'};
  }

  window.openLayers=function(){
    let photo=0;
    const rows=st.layers.map(l=>{
      const n=l.type==='photo'?++photo:0;
      if(l.hidden)return '';
      const i=info(l,n), on=l.id===sel;
      return '<li class="ly-row'+(on?' on':'')+'" data-id="'+l.id+'"><span class="ly-grip" aria-hidden="true">'+GRIP+'</span>'
        +'<button type="button" class="ly-main" aria-pressed="'+on+'"><span class="ly-thumb" aria-hidden="true">'+i.thumb+'</span><span class="ly-name">'+esc(i.name)+'</span></button>'
        +'<button type="button" class="ly-del" aria-label="Delete '+esc(i.name)+'">\u2715</button></li>';
    }).reverse().join('');
    const top=card.querySelector('.ly')?card.scrollTop:0;
    openSheet('<div class="ly"><h3>Layers</h3>'
      +(rows?'<p class="ly-hint">Drag to reorder. The top layer is in front.</p><ul class="ly-list">'+rows+'</ul>':'<p class="ly-hint">No layers yet.</p>')
      +'<div class="ly-sr" aria-live="polite"></div></div>');
    sync();
    card.scrollTop=top;
  };

  const rowsNow=()=>[...card.querySelectorAll('.ly-row')];
  /* write the on-screen order back to the design; hidden layers keep their places */
  function apply(){
    const order=rowsNow().map(r=>st.layers.find(l=>String(l.id)===r.dataset.id)).reverse();
    let k=0;
    const next=st.layers.map(l=>l.hidden?l:order[k++]);
    if(next.some((l,i)=>l!==st.layers[i])){st.layers=next;draw();return true}
    return false;
  }

  let drag=null, swallow=false;
  card.addEventListener('click',e=>{
    const row=e.target.closest('.ly-row');if(!row)return;
    if(swallow){swallow=false;return}
    const id=st.layers.find(l=>String(l.id)===row.dataset.id).id;
    if(e.target.closest('.ly-del')){layerAct(id,9);return}
    layerAct(id,0);
    const b=card.querySelector('.ly-row[data-id="'+id+'"] .ly-main');if(b)b.focus({preventScroll:true});
  });
  card.addEventListener('keydown',e=>{
    const row=e.target.closest('.ly-row');
    if(!row||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
    e.preventDefault();e.stopPropagation();
    const up=e.key==='ArrowUp', other=up?row.previousElementSibling:row.nextElementSibling;
    if(!other)return;
    /* move the neighbour, so the focused row stays put in the page */
    if(up)row.after(other);else row.before(other);
    apply();
    row.scrollIntoView({block:'nearest'});
    const all=rowsNow();
    card.querySelector('.ly-sr').textContent=row.querySelector('.ly-name').textContent+' moved to position '+(all.indexOf(row)+1)+' of '+all.length;
  });
  card.addEventListener('pointerdown',e=>{
    swallow=false;
    const row=e.target.closest('.ly-row');
    if(!row||e.button!==0||drag||e.target.closest('.ly-del'))return;
    /* fingers drag by the dots, so the rest of the row still scrolls the list */
    if(e.pointerType!=='mouse'&&!e.target.closest('.ly-grip'))return;
    drag={row,id:e.pointerId,y:e.clientY,moved:false};
  });
  addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved){
      if(Math.abs(e.clientY-drag.y)<6)return;
      drag.moved=true;drag.row.classList.add('drag');
    }
    e.preventDefault();
    const row=drag.row;
    const mid=r=>{const b=r.getBoundingClientRect();return b.top+b.height/2};
    let n;
    while((n=row.previousElementSibling)&&e.clientY<mid(n))row.after(n);
    while((n=row.nextElementSibling)&&e.clientY>mid(n))row.before(n);
    const box=(card.scrollHeight>card.clientHeight?card:sheet), b=box.getBoundingClientRect();
    if(e.clientY<b.top+40)box.scrollTop-=12;else if(e.clientY>Math.min(b.bottom,innerHeight)-40)box.scrollTop+=12;
  },{passive:false});
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;
    d.row.classList.remove('drag');
    if(d.moved){swallow=e.type==='pointerup';apply()}
  };
  addEventListener('pointerup',end);
  addEventListener('pointercancel',end);

  function sync(){
    const on=!sheet.hidden&&!!card.querySelector('.ly');
    if(sheet.classList.contains('ly-on')!==on)sheet.classList.toggle('ly-on',on);
    document.body.classList.toggle('ly-open',on);
  }
  new MutationObserver(sync).observe(sheet,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
})();
