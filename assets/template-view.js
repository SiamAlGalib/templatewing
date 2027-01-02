/* Click a template: large preview with "Try it", related templates below. */
(function(){
  "use strict";
  if(!window.HTMLDialogElement || !window.fetch) return;   // old browsers go straight to the editor
  var CARDS='[data-tpl], a.tg-card, a.tw-card, #templates a[href*="editor.html?t="]';
  var dlg, data, locked={}, current, filter="All", pushed=false;
  var slug=function(f){return f.replace(/\.json$/,"");};
  var editorUrl=function(f){return "/editor.html?t="+encodeURIComponent(f);};

  function load(){
    if(!data){
      var meta=fetch("/templates/meta.json").then(function(r){if(!r.ok)throw 0;return r.json();});
      data=meta.then(function(m){
        import("/js/locked-templates.js").then(function(x){locked=x.LOCKED;if(current)draw(m);}).catch(function(){});
        // meta.json already has each category, so no template file is downloaded here.
        Object.keys(m).forEach(function(f){m[f].cat=m[f].cat||"Other";});
        return m;
      });
      data.catch(function(){data=null;});
    }
    return data;
  }

  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function video(f,poster){
    var v=el("video");
    v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute("playsinline","");
    v.setAttribute("webkit-playsinline","");v.poster=poster;v.preload="none";v.dataset.src="/templates/previews/"+slug(f)+".mp4";
    return v;
  }
  function play(v){if(document.hidden||window.matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection&&navigator.connection.saveData))return;if(!v.src){v.src=v.dataset.src;v.load();}var p=v.play();if(p)p.catch(function(){});}
  // Play every card that is on screen; pause the ones scrolled away.
  var watch=new IntersectionObserver(function(list){list.forEach(function(e){
    var a=e.target, v=a.querySelector("video"), img=a.querySelector("img");
    if(!e.isIntersecting){if(v)v.pause();return;}
    if(!v){v=video(a.getAttribute("data-tv-file"),img.src);img.after(v);}
    play(v);
  });},{rootMargin:"180px 0px",threshold:0.01});
  function src(path){return /^(data:|https?:|\/)/.test(path)?path:"/"+path;}

  document.addEventListener("visibilitychange",function(){if(document.hidden&&dlg)dlg.querySelectorAll("video").forEach(function(v){v.pause();});});

  function build(){
    dlg=el("dialog","tv");
    dlg.setAttribute("aria-label","Template preview");
    var x=el("button","tv-x","\u00d7");x.type="button";x.setAttribute("aria-label","Close");x.onclick=close;
    dlg.append(x,el("div","tv-body"));
    dlg.addEventListener("cancel",function(e){e.preventDefault();close();});
    dlg.addEventListener("click",function(e){if(e.target===dlg)close();});   // click on the dark area
    document.body.appendChild(dlg);
  }

  function draw(m){
    var f=current, t=m[f], body=dlg.querySelector(".tv-body"), poster=src(t.thumb);
    body.textContent="";

    var top=el("div","tv-top"), head=el("div","tv-head"), stage=el("div","tv-stage");
    head.appendChild(el("h2","",t.name));
    var lock=locked[f];
    head.appendChild(el("p","tv-sub",t.cat+" \u00b7 "+(lock?(lock.tier==="premium"?"Premium":"Pro"):"Free")));
    var go=el("a","tv-try","Try it \u2192");go.href=editorUrl(f);go.setAttribute("data-tv-try","");
    var v=video(f,poster);stage.appendChild(v);
    top.append(head,stage,go);
    body.appendChild(top);

    body.appendChild(el("h3","","More like this"));
    var others=Object.keys(m).filter(function(k){return k!==f;});
    others.sort(function(a,b){return (m[b].cat===t.cat)-(m[a].cat===t.cat);});
    var cats=["All"];others.forEach(function(k){if(cats.indexOf(m[k].cat)<0)cats.push(m[k].cat);});
    if(cats.indexOf(filter)<0)filter="All";
    var chips=el("div","tv-chips"), grid=el("div","tv-grid");
    function fill(){
      grid.textContent="";
      others.filter(function(k){return filter==="All"||m[k].cat===filter;}).forEach(function(k){
        var a=el("a","tv-card");a.href=editorUrl(k);a.setAttribute("data-tv-file",k);
        var img=el("img");img.src=src(m[k].thumb);img.alt=m[k].name;img.loading="lazy";img.decoding="async";img.fetchPriority="low";
        a.append(img,el("span","",m[k].name));
        grid.appendChild(a);
        watch.observe(a);
      });
      Array.prototype.forEach.call(chips.children,function(c){c.setAttribute("aria-pressed",String(c.textContent===filter));});
    }
    cats.forEach(function(c){var b=el("button","",c);b.type="button";b.onclick=function(){filter=c;fill();};chips.appendChild(b);});
    body.append(chips,grid);
    fill();
    play(v);
  }

  function setUrl(f,replace){
    var u=new URL(location.href);
    if(f)u.searchParams.set("view",slug(f));else u.searchParams.delete("view");
    history[replace?"replaceState":"pushState"](history.state,"",u);
  }

  function show(f){
    return load().then(function(m){
      if(!m[f]){location.href=editorUrl(f);return;}
      if(!dlg)build();
      current=f;draw(m);
      if(!dlg.open)dlg.showModal();
      document.documentElement.style.overflow="hidden";
      dlg.scrollTop=0;
    }).catch(function(){location.href=editorUrl(f);});
  }
  function open(f){
    var was=dlg&&dlg.open;
    show(f).then(function(){if(current!==f)return;setUrl(f,was);if(!was)pushed=true;});
  }
  function hide(){
    current=null;filter="All";
    if(dlg&&dlg.open){dlg.querySelector(".tv-body").textContent="";dlg.close();}
    document.documentElement.style.overflow="";
  }
  function close(){
    hide();
    if(pushed){pushed=false;history.back();}else setUrl(null,true);
  }

  // Runs on window so it comes before the page's own click handlers.
  window.addEventListener("click",function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var hit=e.target.closest&&(e.target.closest("[data-tv-file]")||e.target.closest(CARDS));
    if(!hit||hit.closest("[data-tv-try]"))return;
    var f=hit.getAttribute("data-tv-file")||hit.getAttribute("data-tpl")||
      (hit.href&&new URL(hit.href,location.href).searchParams.get("t"));
    if(!f)return;
    e.preventDefault();e.stopImmediatePropagation();
    open(f);
  },true);

  function fromUrl(){
    var v=new URLSearchParams(location.search).get("view");
    if(v)show(v+".json");else{pushed=false;hide();}
  }
  window.addEventListener("popstate",fromUrl);
  fromUrl();
})();
