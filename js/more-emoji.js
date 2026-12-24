/* More stickers: big emoji list with category tabs */
(function(){
  if(typeof EMOJI==='undefined'||typeof openSheet!=='function')return;
  var orig=EMOJI.slice();
  var CATS=[
    ['😀','Smileys','😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 😏 😒 🙄 😬 😴 🤤 😎 🤓 🥳 🤩 😢 😭 😤 😡 🥺 😱 😳 🥹 😈 👻 💀 🤡'],
    ['❤️','Hearts and love','❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💖 💗 💓 💞 💕 💘 💝 💌 💋 😻 💑 💏 💍 🌹 🥀 💐 🕊️ 💟 ❣️ 💔 🫶'],
    ['🎉','Celebration','🎉 🎊 🎈 🎁 🎂 🍰 🧁 🥂 🍾 🎆 🎇 ✨ 🎀 🎄 🎅 🎃 🪔 🏮 🎑 🎍 🎎 🧨 🎶 🎵 🎤 🎧 🏆 🥇 🏅 🎓 🎖️ 👑 🪩 🥳 🎠'],
    ['🌙','Eid and faith','🌙 ⭐ 🕌 🕋 🕯️ 📿 🤲 ☪️ 🌟 🌠 🐪 🍬 🍮 🥮 🧿 🌃 🏮 🍇 🥭 🎁 🧕 👳'],
    ['👍','Hands and people','👍 👏 🙌 🙏 🤝 ✌️ 🤞 🤟 🤘 👌 🤙 👋 💪 ✋ 🫶 🫰 👀 👶 👧 👦 👩 👨 👵 👴 👰 🤵 💃 🕺 👯 🧑‍🎓 👩‍🎓 👨‍🎓'],
    ['🌸','Nature and animals','🌸 🌺 🌻 🌼 🌷 🌹 🪻 🌿 🍀 🍁 🍂 🌴 🌵 🌳 🌲 ☀️ 🌤️ ⛅ 🌈 ☁️ ❄️ ⛄ 🔥 💧 🌊 🌍 🦋 🐝 🐞 🐶 🐱 🐰 🐻 🐼 🦁 🐯 🦄 🐣 🐥 🦚 🦢 🐬 🐳 🐠'],
    ['🍕','Food and drinks','🍎 🍓 🍒 🍑 🍉 🍍 🥭 🍋 🍇 🍕 🍔 🍟 🌮 🍣 🍜 🍩 🍪 🍫 🍭 🍦 🧋 ☕ 🍵 🥤 🍹 🍷 🍰 🥗 🍗 🍿'],
    ['✈️','Travel','✈️ 🚗 🚕 🏖️ 🏝️ 🏔️ ⛰️ 🗺️ 🧳 🚢 ⛵ 🚀 🛫 🗽 🗼 🏰 🌅 🌄 🌇 📍 🧭 ⛺ 🎡 🚲 🏍️ 🚁'],
    ['📸','Objects','📸 📷 🎬 🎞️ 📱 💻 🎮 🕹️ 🎨 🖌️ 💡 🔔 📌 🛍️ 💎 👗 👠 👜 🕶️ 🧸 ⌚ 📅 ✏️ 📝 💼 🔑 📖 🎒'],
    ['💯','Symbols','✨ 💫 ⭐ 🌟 ⚡ 💥 💯 ✅ ❌ ❗ ❓ ➕ ➡️ ⬆️ 🔝 🆕 🆓 🔴 🟡 🟢 🔵 ⚪ ⚫ ♾️ 🎯 🚩 🔥 💬 💭']
  ];
  var groups=[{n:'⭐',l:'Popular',list:orig}].concat(CATS.map(function(c){
    return {n:c[0],l:c[1],list:c[2].split(' ').filter(Boolean)};
  }));
  groups.forEach(function(g){g.list.forEach(function(e){if(EMOJI.indexOf(e)<0)EMOJI.push(e)})});

  var css=document.createElement('style');
  css.textContent='.etabs{display:flex;gap:6px;overflow-x:auto;margin:8px 0 6px;padding-bottom:4px;scrollbar-width:none}.etabs::-webkit-scrollbar{display:none}.etabs button{flex:none;border:0;background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:6px 12px;font-size:20px;line-height:1.2;cursor:pointer;font-family:"Noto Color Emoji",sans-serif}.etabs button.on{background:#fff}.elabel{font-size:12px;color:#9ca3af;margin:2px 0 2px}';
  document.head.appendChild(css);

  var cur=0;
  function html(){
    var g=groups[cur];
    var tabs='<div class="etabs">'+groups.map(function(x,i){
      return '<button class="'+(i===cur?'on':'')+'" title="'+x.l+'" onclick="emojiTab('+i+')">'+x.n+'</button>';
    }).join('')+'</div>';
    var special=cur===0?'<button onclick="addWBF()" style="font-size:12px;font-weight:700;color:#fff">Pink butterfly</button><button onclick="addFW()" style="font-size:12px;font-weight:700;color:#fff">Fireworks</button>':'';
    return '<h3>Stickers</h3>'+tabs+'<div class="elabel">'+g.l+'</div><div class="emo">'+special+g.list.map(function(e){
      return '<button onclick="addSticker('+EMOJI.indexOf(e)+')">'+e+'</button>';
    }).join('')+'</div>';
  }
  window.emojiTab=function(i){cur=i;openSheet(html())};
  window.openStickers=function(){openSheet(html())};
})();
