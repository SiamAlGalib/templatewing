(()=>{
const BASE='https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
const DATA='Faces:1f600 1f601 1f602 1f603 1f604 1f605 1f606 1f607 1f608 1f609 1f60a 1f60b 1f60c 1f60d 1f60e 1f60f 1f610 1f611 1f612 1f613 1f614 1f615 1f616 1f617 1f618 1f619 1f61a 1f61b 1f61c 1f61d 1f61e 1f61f 1f620 1f621 1f622 1f623 1f624 1f625 1f626 1f627 1f628 1f629 1f62a 1f62b 1f62c 1f62d 1f62e 1f62f 1f630 1f631 1f632 1f633 1f634 1f635 1f636 1f637 1f638 1f639 1f63a 1f63b 1f63c 1f63d 1f63e 1f63f 1f640 1f641 1f642 1f643 1f644 1f910 1f911 1f912 1f913 1f914 1f915 1f916 1f917 1f920 1f921 1f922 1f923 1f924 1f925 1f926 1f927 1f928 1f929 1f92a 1f92b 1f92c 1f92d 1f92e 1f92f 1f970 1f971 1f972 1f973 1f974 1f975 1f976 1f979|Love:2764 1f9e1 1f49b 1f49a 1f499 1f49c 1f5a4 1f90d 1f90e 1f493 1f494 1f495 1f496 1f497 1f498 1f49d 1f49e 1f49f 1f48c 1f48b 1f48d 1f48e 1f490 1f491|Party:1f380 1f381 1f382 1f383 1f384 1f385 1f386 1f387 1f388 1f389 1f38a 1f38b 1f38c 1f38d 1f38e 1f38f 1f390 1f391 1f392 1f393 2728 2b50 1f31f 1f4ab 1f525 1f451 1f942 1f37e 1f3c5 1f3c6 1f947 1f948 1f949 1f3b5 1f3b6 1f3b7 1f3b8 1f3b9 1f3ba 1f3bb 1f3bc|Animals:1f400 1f401 1f402 1f403 1f404 1f405 1f406 1f407 1f408 1f409 1f40a 1f40b 1f40c 1f40d 1f40e 1f40f 1f410 1f411 1f412 1f413 1f414 1f415 1f416 1f417 1f418 1f419 1f41a 1f41b 1f41c 1f41d 1f41e 1f41f 1f420 1f421 1f422 1f423 1f424 1f425 1f426 1f427 1f428 1f429 1f42a 1f42b 1f42c 1f42d 1f42e 1f42f 1f430 1f431 1f432 1f433 1f434 1f435 1f436 1f437 1f438 1f439 1f43a 1f43b 1f43c 1f43d 1f43e 1f980 1f981 1f982 1f983 1f984 1f985 1f986 1f987 1f988 1f989 1f98a 1f98b 1f98c 1f98d 1f98e 1f98f 1f990 1f991 1f992 1f993 1f994 1f995 1f996 1f997 1f998 1f999 1f99a 1f99b 1f99c 1f99d 1f99e 1f99f 1f9a0 1f9a1 1f9a2 1f9a3 1f9a4 1f9a5 1f9a6 1f9a7 1f9a8 1f9a9 1f9aa 1f9ab 1f9ac 1f9ad 1f9ae|Nature:1f30d 1f30e 1f30f 1f310 1f311 1f312 1f313 1f314 1f315 1f316 1f317 1f318 1f319 1f31a 1f31b 1f31c 1f31d 1f31e 1f320 1f330 1f331 1f332 1f333 1f334 1f335 1f336 1f337 1f338 1f339 1f33a 1f33b 1f33c 1f33d 1f33e 1f33f 1f340 1f341 1f342 1f343 1f344 2600 26c5 2744 26a1 1f308 1f30a|Food:1f345 1f346 1f347 1f348 1f349 1f34a 1f34b 1f34c 1f34d 1f34e 1f34f 1f350 1f351 1f352 1f353 1f354 1f355 1f356 1f357 1f358 1f359 1f35a 1f35b 1f35c 1f35d 1f35e 1f35f 1f360 1f361 1f362 1f363 1f364 1f365 1f366 1f367 1f368 1f369 1f36a 1f36b 1f36c 1f36d 1f36e 1f36f 1f370 1f371 1f372 1f373 1f374 1f375 1f376 1f377 1f378 1f379 1f37a 1f37b 1f37c 1f37d 1f37f 1f950 1f951 1f952 1f953 1f954 1f955 1f956 1f957 1f958 1f959 1f95a 1f95b 1f95c 1f95d 1f95e 1f95f 1f960 1f961 1f962 1f963 1f964 1f965 1f966 1f967 1f968 1f969 1f96a 1f96b 1f96c 1f96d 1f96e 1f96f|Travel:1f680 1f681 1f682 1f683 1f684 1f685 1f686 1f687 1f688 1f689 1f68a 1f68b 1f68c 1f68d 1f68e 1f68f 1f690 1f691 1f692 1f693 1f694 1f695 1f696 1f697 1f698 1f699 1f69a 1f69b 1f69c 1f69d 1f69e 1f69f 1f6a0 1f6a1 1f6a2 2708 26fa 1f3d6 1f3d4 1f54c 1f4cd 1f3e0 1f3e1 1f3e2 1f3e3 1f3e4 1f3e5 1f3e6 1f3e7 1f3e8 1f3e9 1f3ea 1f3eb 1f3ec 1f3ed 1f3ee 1f3ef 1f3f0|Things:1f3a0 1f3a1 1f3a2 1f3a3 1f3a4 1f3a5 1f3a6 1f3a7 1f3a8 1f3a9 1f3aa 1f3ab 1f3ac 1f3ad 1f3ae 1f3af 1f3b0 1f3b1 1f3b2 1f3b3 1f3b4 1f4f1 1f4f2 1f4f3 1f4f4 1f4f5 1f4f6 1f4f7 1f4f8 1f4f9 1f4fa 1f4fb 1f4fc 1f4fd 1f4da 1f4db 1f4dc 1f4dd 1f4de 1f4df 1f4e0 1f4e1 1f4e2 1f4e3 1f4e4 1f4e5 1f4e6 1f4e7 1f4e8 1f4e9 1f4ea 1f4eb 1f4ec 1f4ed 1f4ee 1f4ef 1f4f0 1f450 1f44a 1f44b 1f44c 1f44d 1f44e 1f44f';
const FE=new Set('2764 1f336 2600 2744 1f37d 2708 1f3d6 1f3d4 1f4fd'.split(' '));
const key=t=>[...t].filter(c=>c!=='️').map(c=>c.codePointAt(0).toString(16)).join('-');
const url=k=>BASE+k+(FE.has(k)?'-fe0f':'')+'.webp';
const cats=DATA.split('|').map(s=>{const[n,h]=s.split(':');return[n,h.split(' ')]});
const known=new Set(cats.flatMap(c=>c[1]));
const chr=h=>String.fromCodePoint(parseInt(h,16))+(FE.has(h)?'️':'');

if(typeof EMOJI!=='undefined'){
  const have=new Set(EMOJI.map(key));
  cats.forEach(c=>c[1].forEach(h=>{if(!have.has(h)){have.add(h);EMOJI.push(chr(h))}}));
}

const cache={};
function img(k){
  if(!cache[k]){
    const i=new Image();i.crossOrigin='anonymous';
    i.onload=()=>{if(typeof draw==='function')draw()};
    i.src=url(k);cache[k]=i;
  }
  return cache[k];
}
const P=CanvasRenderingContext2D.prototype,old=P.fillText;
P.fillText=function(t,x,y,...r){
  const s=String(t),k=s.length<=4&&key(s);
  if(k&&known.has(k)){
    const i=img(k);
    if(i.complete&&i.naturalWidth){
      const px=parseFloat((this.font.match(/([\d.]+)px/)||[0,100])[1]),z=px*1.15;
      const a=this.textAlign,b=this.textBaseline;
      const cx=a==='center'?x:(a==='right'||a==='end')?x-z/2:x+z/2;
      const cy=b==='middle'?y:(b==='top'||b==='hanging')?y+z/2:y-px*.36;
      this.drawImage(i,cx-z/2,cy-z/2,z,z);return;
    }
  }
  return old.call(this,t,x,y,...r);
};

function paint(){
  document.querySelectorAll('.emo button').forEach(b=>{
    if(b.dataset.f||b.children.length)return;
    const k=key(b.textContent.trim());
    if(!known.has(k))return;
    b.dataset.f=k;
    const i=new Image();i.loading='lazy';i.src=url(k);i.alt=b.textContent.trim();
    i.style.cssText='width:36px;height:36px;display:block;margin:auto;pointer-events:none';
    b.textContent='';b.appendChild(i);
  });
}
new MutationObserver(paint).observe(document.body,{childList:true,subtree:true});
paint();
})();
