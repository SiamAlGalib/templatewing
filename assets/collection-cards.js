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
    if(window.matchMedia("(hover:hover)").matches){
      // With a mouse, play only under the cursor.
      var start=function(){if(!video.src)video.src=video.dataset.src;var p=video.play();if(p)p.catch(function(){});};
      var stop=function(){video.pause();};
      card.addEventListener("mouseenter",start);card.addEventListener("mouseleave",stop);
      card.addEventListener("focus",start);card.addEventListener("blur",stop);
    }else observer.observe(card);
  });
})();
