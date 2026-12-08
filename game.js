(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const fmt = n => {
    if (!Number.isFinite(n)) return "∞";
    if (n < 1000) return Math.floor(n).toLocaleString();
    const units = [
      "K","M","B","T","Qa","Qi","Sx","Sp","Oc","No",
      "Dc","Ud","Dd","Td","Qad","Qid","Sxd","Spd","Ocd","Nod",
      "Vg","Uvg","Dvg","Tvg","Qavg","Qivg","Sxvg","Spvg","Ocvg","Novg",
      "Tg","Utg","Dtg","Ttg","Qatg","Qitg","Sxtg","Sptg","Octg","Notg",
      "Qag","Uqag","Dqag","Tqag","Qaqag","Qiqag","Sxqag","Spqag","Ocqag","Noqag",
      "Qig","Uqig","Dqig","Tqig","Qaqig","Qiqig","Sxqig","Spqig","Ocqig","Noqig",
      "Sxg","Usxg","Dsxg","Tsxg","Qasxg","Qisxg","Sxsxg","Spsxg","Ocsxg","Nosxg",
      "Spg","Uspg","Dspg","Tspg","Qaspg","Qispg","Sxspg","Spspg","Ocspg","Nospg",
      "Ocg","Uocg","Docg","Tocg","Qaocg","Qiocg","Sxocg","Spocg","Ococg","Noocg",
      "Nog","Unog","Dnog","Tnog","Qanog","Qinog","Sxnog","Spnog","Ocnog","Nonog",
      "Cent"
    ];
    let i = -1;
    while (n >= 1000 && i < units.length - 1) { n /= 1000; i++; }
    if (n >= 1000) return n.toExponential(2);
    return n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0) + units[i];
  };
  const fmtRate = n => n < 1000 ? Number(n.toFixed(n < 10 ? 2 : 1)).toString() : fmt(n);
  const definitions = [
    {id:"drone",name:"Mining Drone",icon:"⌁",base:15,rate:0.2,desc:"A tiny automated miner."},
    {id:"probe",name:"Survey Probe",icon:"⌖",base:100,rate:1.5,desc:"Scans nearby asteroid fields."},
    {id:"ship",name:"Starship Miner",icon:"✧",base:650,rate:8,desc:"Harvests entire asteroid belts."},
    {id:"station",name:"Orbital Station",icon:"⌬",base:4000,rate:42,desc:"A permanent mining operation."},
    {id:"portal",name:"Quantum Portal",icon:"◎",base:25000,rate:230,desc:"Pulls resources across dimensions."}
  ];
  const basePets = [
    {name:"Luma Sprite",emoji:"🧚",rarity:"Common",weight:52,mult:1.15},
    {name:"Moon Cub",emoji:"🐺",rarity:"Uncommon",weight:27,mult:1.30},
    {name:"Nebula Fox",emoji:"🦊",rarity:"Rare",weight:14,mult:1.60},
    {name:"Solar Dragon",emoji:"🐉",rarity:"Epic",weight:6,mult:2.00},
    {name:"Void Phoenix",emoji:"🦅",rarity:"Legendary",weight:1,mult:3.00}
  ];
  const eggs = [
    {name:"Cosmic Egg",icon:"🥚",cost:100,scale:1,prefix:["Luma Sprite","Moon Cub","Nebula Fox","Solar Dragon","Void Phoenix"]},
    {name:"Lunar Egg",icon:"🌙",cost:1000,scale:1.35,prefix:["Moon Wisp","Lunar Wolf","Eclipse Fox","Tide Dragon","Night Phoenix"]},
    {name:"Solar Egg",icon:"☀️",cost:10000,scale:1.8,prefix:["Sun Mote","Flare Cub","Corona Stalker","Solaris Drake","Supernova Phoenix"]},
    {name:"Nebula Egg",icon:"🌌",cost:100000,scale:2.4,prefix:["Dust Sprite","Cloud Lynx","Prism Fox","Nebula Wyrm","Stellar Seraph"]},
    {name:"Galaxy Egg",icon:"🌀",cost:1000000,scale:3.2,prefix:["Cometling","Orbit Bear","Quasar Fox","Galaxy Titan","Astral Emperor"]},
    {name:"Quantum Egg",icon:"💠",cost:10000000,scale:4.2,prefix:["Qubit Fairy","Phase Hound","Entangle Fox","Quantum Dragon","Singularity Bird"]},
    {name:"Celestial Egg",icon:"🌟",cost:100000000,scale:5.5,prefix:["Starlet","Aether Stag","Heavenly Fox","Celestial Drake","Archangel"]},
    {name:"Eternal Egg",icon:"🔮",cost:1000000000,scale:7.2,prefix:["Timeless Sprite","Everwolf","Chrono Fox","Eon Dragon","Eternity Phoenix"]},
    {name:"Void Egg",icon:"🕳️",cost:10000000000,scale:9.5,prefix:["Dark Matterling","Abyss Hound","Rift Fox","Void Leviathan","Oblivion King"]},
    {name:"Infinity Egg",icon:"♾️",cost:100000000000,scale:12.5,prefix:["Infinite Spark","Endless Guardian","Infinity Fox","Omnistar Dragon","Eternal Infinity"]},
    {name:"Omega Egg",icon:"👑",cost:1000000000000,scale:16,prefix:["Omega Wisp","Omega Behemoth","Omega Kitsune","Omega World-Eater","Omega Overlord"]}
  ];
  function petsForEgg(index) {
    const egg = eggs[index];
    return basePets.map((p,i) => ({...p,name:egg.prefix[i],mult:p.mult*egg.scale,eggTier:index}));
  }
  const fresh = () => ({dust:0,energy:0,shards:0,lifetime:0,clicks:0,ascensions:0,world:1,generators:{},pets:[],eggTier:0,shardUpgrades:{engine:0,touch:0,resonance:0},last:Date.now()});
  let state = fresh();
  let soundOn = false;
  let toastTimer;
  const safeNumber = n => Number.isFinite(Number(n)) && Number(n) >= 0 ? Number(n) : 0;
  function load() {
    try {
      const raw = localStorage.getItem("cosmicEmpireIdleSave");
      if (!raw) return;
      const saved = JSON.parse(raw);
      const base = fresh();
      state = {...base,...saved,generators:{...base.generators,...(saved.generators||{})},pets:Array.isArray(saved.pets)?saved.pets:[]};
      ["dust","energy","shards","lifetime","clicks","ascensions","world"].forEach(k => state[k] = safeNumber(state[k]));
      definitions.forEach(d => state.generators[d.id] = Math.floor(safeNumber(state.generators[d.id])));
      state.pets = state.pets.filter(p => p && typeof p.name === "string" && Number.isFinite(p.mult)).slice(0,500);
      state.pets.forEach(p => {
        const tier = eggs.findIndex(egg => egg.prefix.includes(p.name));
        if (tier >= 0) {
          const rarityIndex = eggs[tier].prefix.indexOf(p.name);
          p.mult = basePets[rarityIndex].mult * eggs[tier].scale;
          p.eggTier = tier;
        }
      });
      state.eggTier = Math.max(0,Math.min(10,Math.floor(safeNumber(state.eggTier))));
      state.shardUpgrades = {...base.shardUpgrades,...(saved.shardUpgrades||{})};
      Object.keys(state.shardUpgrades).forEach(k => state.shardUpgrades[k] = Math.min(25,Math.floor(safeNumber(state.shardUpgrades[k]))));
      const away = Math.min(8 * 60 * 60, Math.max(0,(Date.now() - safeNumber(state.last))/1000));
      const gain = production() * away;
      state.dust += gain; state.lifetime += gain; state.last = Date.now();
      if (gain > 1) notify("Welcome back! Your empire collected " + fmt(gain) + " Stardust while you were away.");
    } catch (e) { state = fresh(); }
  }
  function save() {
    state.last = Date.now();
    try { localStorage.setItem("cosmicEmpireIdleSave",JSON.stringify(state)); $("saveStatus").textContent = "● SAVED"; }
    catch (e) { $("saveStatus").textContent = "● SAVE UNAVAILABLE"; }
  }
  function shardUpgradeLevel(id) { return Math.max(0,Math.floor(safeNumber(state.shardUpgrades?.[id]))); }
  const shardUpgradeDefs = [
    {id:"engine",name:"Stellar Engine",icon:"⚙",desc:"+15% automated production per level",base:1,growth:1.7,max:25},
    {id:"touch",name:"Quantum Touch",icon:"✧",desc:"+20% Stardust per tap per level",base:1,growth:1.7,max:25},
    {id:"resonance",name:"Shard Resonance",icon:"◇",desc:"+2.5% power from each Star Shard per level",base:2,growth:1.8,max:25}
  ];
  function shardUpgradeCost(def) { return Math.ceil(def.base * Math.pow(def.growth,shardUpgradeLevel(def.id))); }
  function shardProductionBonus() { return 1 + state.shards * (0.1 + shardUpgradeLevel("resonance") * 0.025); }
  function petMultiplier() {
    const bonus = state.pets.reduce((sum,p) => sum + Math.max(0,(p.mult-1)*0.2),0);
    return Math.min(100,1+bonus);
  }
  function production() {
    const generators = definitions.reduce((sum,d) => sum + (state.generators[d.id]||0)*d.rate,0);
    return generators * petMultiplier() * shardProductionBonus() * (1 + shardUpgradeLevel("engine") * 0.15);
  }
  function clickPower() { return state.world * petMultiplier() * shardProductionBonus() * (1 + shardUpgradeLevel("touch") * 0.2); }
  function generatorCost(d) { return Math.floor(d.base * Math.pow(1.16,state.generators[d.id]||0)); }
  function eggCost() { const selected = eggs[Math.max(0,Math.min(eggs.length-1,Number(state.eggTier)||0))]; return selected.cost; }
  function notify(message) {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"),2600);
  }
  function renderGenerators() {
    $("generatorList").innerHTML = definitions.map(d => {
      const count = state.generators[d.id]||0, cost = generatorCost(d);
      return '<div class="shop-item"><div class="shop-icon">'+d.icon+'</div><div class="shop-info"><b>'+d.name+' <span style="color:#9da9cf">×'+count+'</span></b><small>'+d.desc+' · +'+fmtRate(d.rate*count*petMultiplier()*shardProductionBonus()*(1+shardUpgradeLevel("engine")*0.15))+'/s owned</small></div><button class="buy-button" data-buy="'+d.id+'" '+(state.dust<cost?"disabled":"")+'>BUY<br>'+fmt(cost)+' ✧</button></div>';
    }).join("");
    $("generatorCount").textContent = definitions.reduce((n,d)=>n+(state.generators[d.id]||0),0) + " owned";
  }
  function renderShardUpgrades() {
    $("shardUpgradeList").innerHTML = shardUpgradeDefs.map(def => {
      const level = shardUpgradeLevel(def.id), cost = shardUpgradeCost(def), maxed = level >= def.max;
      return '<div class="shop-item upgrade-item"><div class="shop-icon shard-upgrade-icon">'+def.icon+'</div><div class="shop-info"><b>'+def.name+' <span class="upgrade-level">Lv. '+level+'/'+def.max+'</span></b><small>'+def.desc+'</small></div><button class="buy-button shard-buy" data-shard-upgrade="'+def.id+'" '+(maxed||state.shards<cost?"disabled":"")+'>'+(maxed?"MAX":"BUY<br>"+fmt(cost)+" ◇")+'</button></div>';
    }).join("");
  }
  function renderPets() {
    $("petCount").textContent = state.pets.length + " pets";
    if (!state.pets.length) { $("petCollection").innerHTML = '<div class="empty-state">No companions yet. Hatch your first egg!</div>'; return; }
    $("petCollection").innerHTML = state.pets.slice(-8).reverse().map(p => '<div class="pet-card"><span class="pet-emoji">'+p.emoji+'</span><div><b>'+p.name+'</b><small>'+p.rarity+' · ×'+p.mult.toFixed(2)+'</small></div></div>').join("");
  }
  function render() {
    $("stardust").textContent = fmt(state.dust);
    $("energy").textContent = fmt(state.energy);
    $("shards").textContent = fmt(state.shards);
    $("rate").textContent = "+"+fmtRate(production())+" / sec";
    $("worldRate").textContent = fmtRate(production())+"/s";
    $("clickPower").textContent = fmt(clickPower());
    $("worldLevel").textContent = state.world;
    $("lifetime").textContent = fmt(state.lifetime);
    $("clicks").textContent = fmt(state.clicks);
    $("ascensions").textContent = fmt(state.ascensions);
    $("bonus").textContent = "x"+(petMultiplier()*(1+state.shards*0.1)).toFixed(2);
    $("eggCost").textContent = fmt(eggCost());
    const selectedEgg = eggs[state.eggTier||0];
    $("eggSelect").value = String(state.eggTier||0);
    $("eggIcon").innerHTML = selectedEgg.icon+"<span>✦</span>";
    $("eggName").textContent = selectedEgg.name;
    $("eggDescription").textContent = "Common to Legendary · Fixed price";
    const possible = Math.floor(Math.sqrt(state.lifetime/10000));
    $("shardsPreview").textContent = fmt(possible);
    $("ascendButton").disabled = possible < 1;
    const rank = state.ascensions >= 10 ? "Galactic Overlord" : state.ascensions >= 5 ? "Nebula Sovereign" : state.ascensions >= 1 ? "Star Commander" : state.lifetime >= 10000 ? "Planetary Pioneer" : "Space Rookie";
    $("rankName").textContent = rank;
    $("rankLevel").textContent = ["I","II","III","IV","V"][Math.min(4,state.ascensions)];
    $("collectButton").setAttribute("aria-label","Collect "+fmt(clickPower())+" Stardust");
    renderGenerators(); renderPets(); renderShardUpgrades();
  }
  function addDust(amount) { if (!Number.isFinite(amount) || amount <= 0) return; state.dust += amount; state.lifetime += amount; }
  $("collectButton").addEventListener("click",() => {
    const gain = clickPower(); addDust(gain); state.clicks++; state.energy += 1; render();
  });
  $("generatorList").addEventListener("click",e => {
    const btn = e.target.closest("[data-buy]"); if (!btn) return;
    const d = definitions.find(x => x.id === btn.dataset.buy); if (!d) return;
    const cost = generatorCost(d);
    if (state.dust < cost) return;
    state.dust -= cost; state.generators[d.id] = (state.generators[d.id]||0)+1;
    notify(d.name+" added to your fleet."); render(); save();
  });
  $("shardUpgradeList").addEventListener("click",e => {
    const btn = e.target.closest("[data-shard-upgrade]"); if (!btn) return;
    const def = shardUpgradeDefs.find(x => x.id === btn.dataset.shardUpgrade); if (!def) return;
    const level = shardUpgradeLevel(def.id), cost = shardUpgradeCost(def);
    if (level >= def.max || state.shards < cost) return;
    state.shards -= cost; state.shardUpgrades[def.id] = level + 1;
    notify(def.name+" upgraded to level "+(level+1)+"!"); render(); save();
  });
  $("eggSelect").addEventListener("change",e => {
    state.eggTier = Math.max(0,Math.min(eggs.length-1,Number(e.target.value)||0));
    render(); save();
  });
  $("hatchButton").addEventListener("click",() => {
    const cost = eggCost(); if (state.dust < cost) { notify("Not enough Stardust for this egg."); return; }
    state.dust -= cost;
    const pool = petsForEgg(state.eggTier||0);
    let roll = Math.random()*100, pet = pool[0];
    for (const p of pool) { roll -= p.weight; if (roll <= 0) { pet = p; break; } }
    const companion = {...pet};
    state.pets.push(companion);
    $("hatchResult").textContent = "✨ "+pet.rarity+" discovery: "+pet.name+" · Production ×"+pet.mult.toLocaleString();
    notify("You discovered "+pet.name+"!"); render(); save();
  });
  $("ascendButton").addEventListener("click",() => {
    const earned = Math.floor(Math.sqrt(state.lifetime/10000));
    if (earned < 1) return;
    if (!confirm("Ascend for "+earned+" Star Shards? Stardust, Energy, generators and world level reset. Your pets and Star Shards stay.")) return;
    state.shards += earned; state.ascensions++; state.dust = 0; state.energy = 0; state.world = 1;
    state.generators = {}; $("hatchResult").textContent = "Your empire has ascended. Your companions remain with you.";
    notify("Ascension complete! +"+earned+" Star Shards."); render(); save();
  });
  $("resetButton").addEventListener("click",() => {
    if (!confirm("Permanently erase this game's saved progress on this device?")) return;
    state = fresh(); localStorage.removeItem("cosmicEmpireIdleSave"); $("hatchResult").textContent = "Your next companion is waiting…"; render(); save(); notify("Your empire has been reset.");
  });
  $("soundButton").addEventListener("click",() => {
    soundOn = !soundOn; $("soundButton").textContent = soundOn ? "♪" : "♫"; notify(soundOn ? "Sound effects enabled soon." : "Sound effects off.");
  });
  load(); render();
  let last = Date.now();
  setInterval(() => {
    const now = Date.now(), elapsed = Math.min(2,(now-last)/1000); last = now;
    const gain = production()*elapsed; addDust(gain); state.energy += gain*0.05;
    render();
  },500);
  setInterval(save,5000);
  window.addEventListener("beforeunload",save);
})();