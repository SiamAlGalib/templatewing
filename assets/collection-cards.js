/* Idempotent initializer for collection cards. Motion is CSS-driven, matching the homepage. */
(function(){
  "use strict";
  var selector=".tw-grid .tw-card";
  function mark(node){
    if(!node || node.nodeType!==1)return;
    if(node.matches && node.matches(selector))node.classList.add("tw-home-motion");
    if(node.querySelectorAll)node.querySelectorAll(selector).forEach(function(card){card.classList.add("tw-home-motion")});
  }
  mark(document.documentElement);
  if(window.MutationObserver && document.body){
    var observer=new MutationObserver(function(records){records.forEach(function(record){record.addedNodes.forEach(mark)})});
    observer.observe(document.body,{childList:true,subtree:true});
  }
})();
