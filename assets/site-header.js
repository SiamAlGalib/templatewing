/* Shared header behaviour. The home page already runs its own membership code. */
(function(){
  const defs='<defs><linearGradient id="igG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FDB750"/><stop offset=".45" stop-color="#E1306C"/><stop offset="1" stop-color="#7B3FE4"/></linearGradient></defs>';
  const tile=(bg,inner)=>'<svg width="30" height="30" viewBox="0 0 24 24" style="flex:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))">'+defs+'<rect width="24" height="24" rx="7" fill="'+bg+'"/>'+inner+'</svg>';
  const W='stroke="#fff" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const icons={
    Instagram:tile('url(#igG)','<rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4.2" '+W+' stroke-width="1.7"/><circle cx="12" cy="12" r="3.2" '+W+' stroke-width="1.7"/><circle cx="16" cy="8" r="1" fill="#fff"/>'),
    Facebook:tile('#1877F2','<path d="M13.4 20v-7h2.3l.4-2.8h-2.7V8.4c0-.8.3-1.400 1.400-1.400h1.400V4.500c-.3 0-1.100-.1-2.100-.1-2.100 0-3.500 1.300-3.500 3.600v2.200H8.400V13h2.200v7z" fill="#fff"/>'),
    WhatsApp:tile('#25D366','<path d="M12 4.800a7.200 7.200 0 00-6.200 10.800L4.800 19.200l3.700-1A7.200 7.200 0 1012 4.800z" '+W+' stroke-width="1.7"/><path d="M9.600 8.900c.2-.4.500-.4.700-.4l.5.100.7 1.600c0 .2 0 .4-.1.5l-.4.500c.6 1.100 1.500 1.900 2.600 2.400l.5-.6c.1-.2.4-.2.5-.1l1.500.7c.2.1.3.2.2.5-.1.700-.9 1.200-1.600 1.100-2.600-.4-4.600-2.500-4.900-4.900 0-.4.100-.9.300-1.400z" fill="#fff"/>'),
    TikTok:tile('#161616','<g fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14.600 5.200v9.400a3.100 3.100 0 11-3.100-3.100" stroke="#25F4EE" transform="translate(-.7 .5)"/><path d="M14.600 5.200v9.400a3.100 3.100 0 11-3.100-3.100" stroke="#FE2C55" transform="translate(.7 -.3)"/><path d="M14.600 5.200v9.400a3.100 3.100 0 11-3.100-3.100" stroke="#fff"/><path d="M14.600 5.200c.3 2 1.700 3.300 3.800 3.500" stroke="#fff"/></g>'),
    Snapchat:tile('#FFFC00','<path d="M12 4.600c-2.200 0-3.700 1.600-3.700 3.800v1.700c-.3.100-.7.200-1.100.3.100.5.500.7 1 .9-.3 1-1 1.800-1.900 2.300.5.500 1.200.6 1.900.8.200.5.3.9.6 1.100.7.400 1.300-.2 3.200-.2s2.500.6 3.200.2c.3-.2.4-.6.6-1.100.7-.2 1.400-.3 1.900-.8-.9-.5-1.600-1.300-1.900-2.300.5-.2.900-.4 1-.9-.4-.1-.8-.2-1.100-.3V8.400c0-2.200-1.500-3.800-3.700-3.800z" fill="#fff" stroke="#111" stroke-width="1.300" stroke-linejoin="round"/>')
  };
  const items=[["Instagram","Stories"],["Facebook","Stories"],["WhatsApp","Status"],["TikTok","Stories"],["Snapchat","Stories"]];
  const el=document.getElementById('site-socials'); if(!el) return;
  el.innerHTML=items.map(([a,b])=>'<a href="/" title="'+a+' '+b+'" class="soc flex items-center gap-2.5">'+icons[a]+'<span class="leading-none"><span class="block text-[13px] font-semibold text-white">'+a+'</span><span class="block text-[11px] text-slate-400 mt-1">'+b+'</span></span></a>').join('');
})();

(function(){
  var root=document.querySelector('.tw-xm'),btn=root&&root.querySelector('.tw-xm-toggle'),panel=root&&root.querySelector('.tw-xm-panel');
  if(!root||!btn||!panel||root.dataset.ready==='1')return;
  root.dataset.ready='1';
  function set(open){panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));}
  btn.addEventListener('click',function(){set(panel.hidden);});
  document.addEventListener('click',function(e){if(!root.contains(e.target))set(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){set(false);btn.focus();}});
  panel.addEventListener('click',function(e){if(e.target.closest('a'))set(false);});
  set(false);
})();

if (!document.getElementById("membership-js")) {
  const bell = document.querySelector(".site-header .tw-bell");
  if (bell) bell.remove();
  import("/js/membership.js").then(({ wireUI, effectiveTier }) => {
    document.addEventListener("member-ready", e => {
      const { user, member } = e.detail;
      const tier = member ? effectiveTier(member) : null;
      const pic = (member && member.photoURL) || (user && user.photoURL) || "";
      document.querySelectorAll(".site-header [data-auth='account']").forEach(a => {
        ["premium", "pro", "free"].forEach(t => a.classList.toggle("tw-" + t, t === tier));
        const plan = a.querySelector(".tw-plan");
        if (plan && tier) plan.textContent = tier[0].toUpperCase() + tier.slice(1);
        const img = a.querySelector(".tw-photo");
        if (img && pic) { img.src = pic; a.classList.add("tw-hasphoto"); }
      });
    });
    wireUI();
  }).catch(err => console.warn("Login buttons unavailable:", err));
}
