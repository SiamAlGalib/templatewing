/* Plays each card's preview video while it is on screen, like the homepage. */
(function(){
  "use strict";
  if(!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var observer=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      var video=entry.target.querySelector("video");
      if(!video)return;
      if(!entry.isIntersecting){video.pause();return;}
      if(!video.src)video.src=video.dataset.src;
      var playing=video.play();
      if(playing)playing.catch(function(){});
    });
  },{rootMargin:"150px"});
  document.querySelectorAll(".tw-grid .tw-card").forEach(function(card){
    var img=card.querySelector("img");
    var match=img && img.getAttribute("src").match(/thumbs\/([^\/]+)\.webp/);
    if(!match)return;
    var video=document.createElement("video");
    video.muted=true;video.loop=true;video.playsInline=true;video.preload="none";
    video.poster=img.getAttribute("src");
    video.dataset.src="/templates/previews/"+match[1]+".mp4";
    video.onerror=function(){video.remove();};
    img.after(video);
    observer.observe(card);
  });
})();
/* Crown badge on Pro and Premium cards, using the same list as the homepage. */
(function(){
  "use strict";
  import("/js/locked-templates.js").then(function(m){
    document.querySelectorAll(".tw-grid .tw-card").forEach(function(card){
      var file=card.getAttribute("data-tpl")||new URL(card.href,location.href).searchParams.get("t");
      var lock=m.LOCKED[file];
      if(!lock)return;
      card.style.position="relative";
      var b=document.createElement("b");
      b.textContent="\u{1F451} "+(lock.tier==="premium"?"Premium":"Pro");
      b.style.cssText="position:absolute;top:10px;right:10px;z-index:2;padding:5px 10px;border-radius:999px;background:#7c3aed;color:#fff;font:700 12px/1.2 Inter,Arial,sans-serif;pointer-events:none";
      card.appendChild(b);
    });
  }).catch(function(){});
})();
