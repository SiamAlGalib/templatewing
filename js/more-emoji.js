/* Stickers panel: search, category tabs, 6-column grid */
(function(){
  if(typeof EMOJI==='undefined'||typeof openSheet!=='function')return;
  var CATS=[["⭐","Popular",""],["😀","Faces","😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 😏 😒 🙄 😬 😴 🤤 😎 🤓 🥳 🤩 😢 😭 😤 😡 🥺 😱 😳 🥹 😈 👻 💀 🤡"],["❤️","Love","❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💖 💗 💓 💞 💕 💘 💝 💌 💋 😻 💑 💏 💍 🌹 🥀 💐 🕊️ 💟 ❣️ 💔 🫶"],["🎉","Party","🎉 🎊 🎈 🎁 🎂 🍰 🧁 🥂 🍾 🎆 🎇 ✨ 🎀 🎄 🎅 🎃 🪔 🏮 🎑 🎍 🎎 🧨 🎶 🎵 🎤 🎧 🏆 🥇 🏅 🎓 🎖️ 👑 🪩 🥳 🎠"],["🌙","Eid","🌙 ⭐ 🕌 🕋 🕯️ 📿 🤲 ☪️ 🌟 🌠 🐪 🍬 🍮 🥮 🧿 🌃 🏮 🍇 🥭 🎁 🧕 👳"],["👍","People","👍 👏 🙌 🙏 🤝 ✌️ 🤞 🤟 🤘 👌 🤙 👋 💪 ✋ 🫶 🫰 👀 👶 👧 👦 👩 👨 👵 👴 👰 🤵 💃 🕺 👯 🧑‍🎓 👩‍🎓 👨‍🎓"],["🌸","Nature","🌸 🌺 🌻 🌼 🌷 🌹 🪻 🌿 🍀 🍁 🍂 🌴 🌵 🌳 🌲 ☀️ 🌤️ ⛅ 🌈 ☁️ ❄️ ⛄ 🔥 💧 🌊 🌍 🦋 🐝 🐞 🐶 🐱 🐰 🐻 🐼 🦁 🐯 🦄 🐣 🐥 🦚 🦢 🐬 🐳 🐠"],["🍕","Food","🍎 🍓 🍒 🍑 🍉 🍍 🥭 🍋 🍇 🍕 🍔 🍟 🌮 🍣 🍜 🍩 🍪 🍫 🍭 🍦 🧋 ☕ 🍵 🥤 🍹 🍷 🍰 🥗 🍗 🍿"],["✈️","Travel","✈️ 🚗 🚕 🏖️ 🏝️ 🏔️ ⛰️ 🗺️ 🧳 🚢 ⛵ 🚀 🛫 🗽 🗼 🏰 🌅 🌄 🌇 📍 🧭 ⛺ 🎡 🚲 🏍️ 🚁"],["📸","Objects","📸 📷 🎬 🎞️ 📱 💻 🎮 🕹️ 🎨 🖌️ 💡 🔔 📌 🛍️ 💎 👗 👠 👜 🕶️ 🧸 ⌚ 📅 ✏️ 📝 💼 🔑 📖 🎒"],["💯","Symbols","✨ 💫 ⭐ 🌟 ⚡ 💥 💯 ✅ ❌ ❗ ❓ ➕ ➡️ ⬆️ 🔝 🆕 🆓 🔴 🟡 🟢 🔵 ⚪ ⚫ ♾️ 🎯 🚩 🔥 💬 💭"]];
  var NAMES={"🎉":"party popper confetti","🎂":"birthday cake","🎈":"balloon","🎁":"gift present","✨":"sparkles","⭐":"white medium star","🌟":"glowing star","💫":"dizzy symbol","🔥":"fire hot","❤":"red heart love","💕":"two hearts","💖":"sparkling heart","🌙":"crescent moon eid ramadan","☀":"black sun with rays","🌸":"cherry blossom","🌼":"blossom","🍃":"leaf fluttering in wind","🌈":"rainbow","☕":"hot beverage","🍕":"slice of pizza","🎓":"graduation cap","✈":"airplane flight","📍":"location pin","📸":"camera photo","🎵":"musical note","👑":"crown","🥂":"cheers toast","🪔":"diya lamp","❄":"snowflake","🌊":"water wave","🏖":"beach with umbrella","🕌":"mosque eid","😀":"grinning face","😃":"smiling face with open mouth","😄":"smiling face with open mouth and smiling eyes","😁":"grinning face with smiling eyes","😆":"smiling face with open mouth and tightly-closed eyes","😅":"smiling face with open mouth and cold sweat","😂":"laugh tears of joy","🤣":"rolling on the floor laughing","🥲":"smiling face with tear","😊":"smiling face with smiling eyes","😇":"smiling face with halo","🙂":"slightly smiling face","🙃":"upside-down face","😉":"winking face","😌":"relieved face","😍":"love heart eyes face","🥰":"smiling face with smiling eyes and three hearts","😘":"face throwing a kiss","😗":"kissing face","😙":"kissing face with smiling eyes","😚":"kissing face with closed eyes","😋":"face savouring delicious food","😛":"face with stuck-out tongue","😜":"face with stuck-out tongue and winking eye","🤪":"grinning face with one large and one small eye","😝":"face with stuck-out tongue and tightly-closed eyes","🤑":"money-mouth face","🤗":"hugging face","🤭":"smiling face with smiling eyes and hand covering mouth","🤫":"face with finger covering closed lips","🤔":"thinking face","😏":"smirking face","😒":"unamused face","🙄":"face with rolling eyes","😬":"grimacing face","😴":"sleeping face","🤤":"drooling face","😎":"smiling face with sunglasses","🤓":"nerd face","🥳":"face with party horn and party hat","🤩":"grinning face with star eyes","😢":"crying face","😭":"loudly crying face","😤":"face with look of triumph","😡":"pouting face","🥺":"face with pleading eyes","😱":"face screaming in fear","😳":"flushed face","🥹":"face holding back tears","😈":"smiling face with horns","👻":"ghost","💀":"skull","🤡":"clown face","🧡":"orange heart","💛":"yellow heart","💚":"green heart","💙":"blue heart","💜":"purple heart","🖤":"black heart","🤍":"white heart","🤎":"brown heart","💗":"growing heart","💓":"beating heart","💞":"revolving hearts","💘":"heart with arrow","💝":"heart with ribbon","💌":"love letter","💋":"kiss mark","😻":"smiling cat face with heart-shaped eyes","💑":"couple with heart","💏":"kiss","💍":"ring","🌹":"rose","🥀":"wilted flower","💐":"bouquet","🕊":"dove of peace","💟":"heart decoration","❣":"heavy heart exclamation mark ornament","💔":"broken heart","🫶":"heart hands","🎊":"confetti ball","🍰":"shortcake","🧁":"cupcake","🍾":"bottle with popping cork","🎆":"fireworks","🎇":"firework sparkler","🎀":"ribbon","🎄":"christmas tree","🎅":"father christmas","🎃":"jack-o-lantern","🏮":"izakaya lantern","🎑":"moon viewing ceremony","🎍":"pine decoration","🎎":"japanese dolls","🧨":"firecracker","🎶":"multiple musical notes","🎤":"microphone","🎧":"headphone","🏆":"trophy","🥇":"first place medal","🏅":"sports medal","🎖":"military medal","🪩":"mirror ball","🎠":"carousel horse","🕋":"kaaba","🕯":"candle","📿":"prayer beads","🤲":"palms up together","☪":"star and crescent","🌠":"shooting star","🐪":"dromedary camel","🍬":"candy","🍮":"custard","🥮":"moon cake","🧿":"nazar amulet","🌃":"night with stars","🍇":"grapes","🥭":"mango","🧕":"person with headscarf","👳":"man with turban","👍":"thumbs up sign","👏":"clapping hands sign","🙌":"person raising both hands in celebration","🙏":"person with folded hands","🤝":"handshake","✌":"victory hand","🤞":"hand with index and middle fingers crossed","🤟":"i love you hand sign","🤘":"sign of the horns","👌":"ok hand sign","🤙":"call me hand","👋":"waving hand sign","💪":"flexed biceps","✋":"raised hand","🫰":"finger heart","👀":"eyes","👶":"baby","👧":"girl","👦":"boy","👩":"woman","👨":"man","👵":"older woman","👴":"older man","👰":"bride with veil","🤵":"man in tuxedo","💃":"dancer","🕺":"man dancing","👯":"woman with bunny ears","🧑‍🎓":"student graduate","👩‍🎓":"woman student graduate","👨‍🎓":"man student graduate","🌺":"hibiscus","🌻":"sunflower","🌷":"tulip","🪻":"hyacinth","🌿":"herb","🍀":"four leaf clover","🍁":"maple leaf","🍂":"fallen leaf","🌴":"palm tree","🌵":"cactus","🌳":"deciduous tree","🌲":"evergreen tree","🌤":"white sun with small cloud","⛅":"sun behind cloud","☁":"cloud","⛄":"snowman without snow","💧":"droplet","🌍":"earth globe europe-africa","🦋":"butterfly","🐝":"honeybee","🐞":"lady beetle","🐶":"dog face","🐱":"cat face","🐰":"rabbit face","🐻":"bear face","🐼":"panda face","🦁":"lion face","🐯":"tiger face","🦄":"unicorn face","🐣":"hatching chick","🐥":"front-facing baby chick","🦚":"peacock","🦢":"swan","🐬":"dolphin","🐳":"spouting whale","🐠":"tropical fish","🍎":"red apple","🍓":"strawberry","🍒":"cherries","🍑":"peach","🍉":"watermelon","🍍":"pineapple","🍋":"lemon","🍔":"hamburger","🍟":"french fries","🌮":"taco","🍣":"sushi","🍜":"steaming bowl","🍩":"doughnut","🍪":"cookie","🍫":"chocolate bar","🍭":"lollipop","🍦":"soft ice cream","🧋":"bubble tea","🍵":"teacup without handle","🥤":"cup with straw","🍹":"tropical drink","🍷":"wine glass","🥗":"green salad","🍗":"poultry leg","🍿":"popcorn","🚗":"automobile","🚕":"taxi","🏝":"desert island","🏔":"snow capped mountain","⛰":"mountain","🗺":"world map","🧳":"luggage","🚢":"ship","⛵":"sailboat","🚀":"rocket","🛫":"airplane departure","🗽":"statue of liberty","🗼":"tokyo tower","🏰":"european castle","🌅":"sunrise","🌄":"sunrise over mountains","🌇":"sunset over buildings","🧭":"compass","⛺":"tent","🎡":"ferris wheel","🚲":"bicycle","🏍":"racing motorcycle","🚁":"helicopter","📷":"camera","🎬":"clapper board","🎞":"film frames","📱":"mobile phone","💻":"personal computer","🎮":"video game","🕹":"joystick","🎨":"artist palette","🖌":"lower left paintbrush","💡":"electric light bulb","🔔":"bell","📌":"pushpin","🛍":"shopping bags","💎":"gem stone","👗":"dress","👠":"high-heeled shoe","👜":"handbag","🕶":"dark sunglasses","🧸":"teddy bear","⌚":"watch","📅":"calendar","✏":"pencil","📝":"memo","💼":"briefcase","🔑":"key","📖":"open book","🎒":"school satchel","⚡":"high voltage sign","💥":"collision symbol","💯":"hundred points symbol","✅":"white heavy check mark","❌":"cross mark","❗":"heavy exclamation mark symbol","❓":"black question mark ornament","➕":"heavy plus sign","➡":"black rightwards arrow","⬆":"upwards black arrow","🔝":"top with upwards arrow above","🆕":"squared new","🆓":"squared free","🔴":"large red circle","🟡":"large yellow circle","🟢":"large green circle","🔵":"large blue circle","⚪":"medium white circle","⚫":"medium black circle","♾":"permanent paper sign","🎯":"direct hit","🚩":"triangular flag on post","💬":"speech balloon","💭":"thought balloon"};
  var groups=CATS.map(function(c,i){
    return {icon:c[0],name:c[1],list:i===0?EMOJI.slice():c[2].split(' ')};
  });
  groups.forEach(function(g){g.list.forEach(function(e){if(EMOJI.indexOf(e)<0)EMOJI.push(e)})});

  var P='html body #sheet #card:has(.stk)';
  var css=document.createElement('style');
  css.textContent=P+'{background:#fff!important;color:#182033!important}'
   +P+' h3{color:#182033!important;font-size:20px;margin:0 0 14px}'
   +P+' .stk input{width:100%;height:44px;margin:0;padding:0 14px;border:0;border-radius:12px;background:#f2f3f8;color:#182033;font-size:16px}'
   +P+' .stabs{display:flex;gap:8px;overflow-x:auto;padding:14px 0 12px;border-bottom:1px solid #e4e6ee;scrollbar-width:none}'
   +P+' .stabs button{flex:none;width:66px;padding:8px 0;border:0;border-radius:12px;background:none;color:#182033;font-size:12px;cursor:pointer}'
   +P+' .stabs span{display:block;font-size:24px;line-height:1.3}'
   +P+' .stabs button[aria-pressed=true]{background:#3157e0;color:#fff;font-weight:700}'
   +P+' h4{margin:16px 0 0;font-size:14px}'
   +P+' .emo{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:8px}'
   +P+' .emo button{height:auto;aspect-ratio:1;padding:0;background:#f2f3f8;color:#182033;border:0;border-radius:12px;font-size:28px;cursor:pointer}'
   +P+' button:focus-visible,'+P+' input:focus-visible{outline:3px solid #3157e0;outline-offset:1px}';
  css.textContent+=P+' .srow{display:flex;align-items:center;gap:4px;border-bottom:1px solid #e4e6ee}'
   +P+' .srow .stabs{flex:1;min-width:0;border:0;gap:4px;cursor:grab;user-select:none}'
   +P+' .snav{flex:none;width:28px;height:28px;padding:0;border:1px solid #cfd3e0!important;border-radius:50%;background:#fff!important;color:#182033!important;font-size:18px;line-height:1;cursor:pointer}'
   +P+' .emo{gap:6px;margin-top:10px}'
   +P+' .emo button{background:#fff!important;border:1.5px solid #d5d9e6!important;display:grid;place-items:center;transition:transform .12s,border-color .12s}'
   +P+' .emo button:hover{border-color:#3157e0!important;background:#eef1ff!important;transform:scale(1.08)}'
   +P+' .emo img{width:74%!important;height:74%!important}';
  document.head.appendChild(css);

  var cur=0;
  function label(e){var n=NAMES[e.replace(/\uFE0F/g,'')]||'sticker';return n.charAt(0).toUpperCase()+n.slice(1)}
  function button(text,name,call){return '<button type="button" aria-label="'+name+'" title="'+name+'" onclick="'+call+'">'+text+'</button>'}
  function results(q){
    var list=[],special=[];
    if(q){
      groups.forEach(function(g){g.list.forEach(function(e){
        var words=(label(e)+' '+g.name).toLowerCase();
        if(list.indexOf(e)<0&&q.split(/\s+/).every(function(w){return words.indexOf(w)>=0}))list.push(e);
      })});
    }else list=groups[cur].list;
    if(q?'pink butterfly'.indexOf(q)>=0:cur===0)special.push(button('🦋','Pink butterfly','addWBF()'));
    if(q?'fireworks'.indexOf(q)>=0:cur===0)special.push(button('🎆','Fireworks','addFW()'));
    var all=special.concat(list.map(function(e){return button(e,label(e),'addSticker('+EMOJI.indexOf(e)+')')}));
    return '<h4 role="status">'+(q?(all.length?'Results':'No stickers found'):groups[cur].name)+'</h4><div class="emo">'+all.join('')+'</div>';
  }
  window.openStickers=function(){
    openSheet('<div class="stk"><h3>Stickers</h3>'
      +'<input type="search" placeholder="\uD83D\uDD0D Search stickers" aria-label="Search stickers" oninput="stickerSearch(this.value)">'
      +'<div class="srow"><button type="button" class="snav" aria-label="Previous categories" onclick="stickerSlide(-1)">\u2039</button><div class="stabs" role="group" aria-label="Sticker categories">'+groups.map(function(g,i){
        return '<button type="button" aria-label="'+g.name+' stickers" aria-pressed="'+(i===cur)+'" onclick="emojiTab('+i+')"><span aria-hidden="true">'+g.icon+'</span>'+g.name+'</button>';
      }).join('')+'</div><button type="button" class="snav" aria-label="More categories" onclick="stickerSlide(1)">\u203A</button></div><div id="sres">'+results('')+'</div></div>');
    slider(document.querySelector('#card .stabs'));
  };
  /* mouse wheel and click-and-drag sliding; touch already swipes */
  function slider(el){
    var x=null,left=0,moved=false;
    el.addEventListener('wheel',function(e){e.preventDefault();el.scrollLeft+=e.deltaY||e.deltaX},{passive:false});
    el.addEventListener('pointerdown',function(e){moved=false;if(e.pointerType==='mouse'){x=e.clientX;left=el.scrollLeft}});
    el.addEventListener('pointermove',function(e){
      if(x===null)return;
      if(!e.buttons){x=null;return}
      if(Math.abs(e.clientX-x)>5){moved=true;el.setPointerCapture(e.pointerId)}
      if(moved)el.scrollLeft=left-(e.clientX-x);
    });
    el.addEventListener('pointerup',function(){x=null});
    el.addEventListener('click',function(e){if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  }
  window.stickerSlide=function(d){document.querySelector('#card .stabs').scrollBy({left:d*160,behavior:'smooth'})};
  window.stickerSearch=function(v){document.getElementById('sres').innerHTML=results(v.trim().toLowerCase())};
  window.emojiTab=function(i){
    cur=i;
    var box=document.getElementById('card');
    box.querySelector('input').value='';
    box.querySelectorAll('.stabs button').forEach(function(b,n){b.setAttribute('aria-pressed',n===i)});
    document.getElementById('sres').innerHTML=results('');
  };
})();
