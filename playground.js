// ============================================================================
// IGM Luna Wiki — #playground Build Planner & Combat Simulator MVP
// Standalone module wired into index.html & sw.js (LunaV2.1 verified formulas)
// ============================================================================

// ----------------------------------------------------------------------------
// SECTION 1: STATE, CONSTANTS, STYLES & DATA HELPERS
// ----------------------------------------------------------------------------

const PG_WEAPON_RULES = {
  Sword:  { con: 1, int: 0, dex: 0, delta: 0.15, isMagic: false, isRanged: false },
  Axe:    { con: 1, int: 1, dex: 0, delta: 0.20, isMagic: false, isRanged: false },
  Bow:    { con: 0, int: 0, dex: 1, delta: 0.10, isMagic: false, isRanged: true  },
  Dagger: { con: 1, int: 0, dex: 1, delta: 0.25, isMagic: false, isRanged: false },
  Staff:  { con: 0, int: 1, dex: 0, delta: 0.05, isMagic: true,  isRanged: true  }
};

const PG_WEAPON_TYPE_MAP = {
  SWORD: 'Sword', AXE: 'Axe', BOW: 'Bow', DAGGER: 'Dagger', STAFF: 'Staff', NONE: 'None'
};

const PG_ARMOR_TYPE_MAP = {
  'HEAVY ARMOR': 'Heavy Armor', 'MEDIUM ARMOR': 'Medium Armor', 'LIGHT ARMOR': 'Light Armor', NONE: 'None'
};

const PG_PET_TRAITS = {
  HEALER:       { name: 'Healer',       desc: 'Heals lowest-HP ally for 1 + 0.2 × Lv each turn' },
  FIGHTER:      { name: 'Fighter',      desc: 'Strikes a random enemy for 1 + 0.5 × Lv each turn' },
  BARRIER:      { name: 'Protective',   desc: 'Grants round(1 + 0.1 × Lv) shield to an ally each turn' },
  LIFESTEAL:    { name: 'Bloodthirsty', desc: '+0.15% × Lv lifesteal for party' },
  REGENERATION: { name: 'Soothing',     desc: 'Restores round(1 + 0.3 × Lv) HP to party each turn' },
  SAVAGE:       { name: 'Savage',       desc: '+0.3% × Lv critical damage for party' },
  BRIGHT:       { name: 'Bright',       desc: 'Reduces darkness by round(1 + 0.5 × Lv)' },
  DECOY:        { name: 'Decoy',        desc: '1% × Lv chance to intercept an enemy attack' }
};

const PG_DOCTRINE_STAT_MAP = {
  IMPROVED_HEALTH:         { stat: 'maxHp' },
  EXALTED_HEALTH:          { stat: 'maxHp' },
  IMPROVED_CONSTITUTION:   { stat: 'constitution' },
  EXALTED_CONSTITUTION:    { stat: 'constitution' },
  IMPROVED_DEXTERITY:      { stat: 'dexterity' },
  EXALTED_DEXTERITY:       { stat: 'dexterity' },
  IMPROVED_INTELLIGENCE:   { stat: 'intelligence' },
  EXALTED_INTELLIGENCE:    { stat: 'intelligence' },
  EXALTED_MANA:            { stat: 'manaRegen' },
  TROLL_RESISTANCE:        { stat: 'defense' },
  WARLOCK_RESILIENCE:      { stat: 'magicDefense' },
  MANIFEST_DANGER:         { stat: 'threat' },
  EXPOSE_WEAKNESS:         { stat: 'criticalChance', scale: 0.01 },
  EXPLOIT_WEAKNESS:        { stat: 'criticalDamage', scale: 0.01 },
  EPHEMERAL_PRESENCE:      { stat: 'flatDodge', scale: 0.01 },
  SERVUS_SANGUINIS:        { stat: 'lifesteal', scale: 0.01 },
  SELFLESS_SPIRIT:         { stat: 'healingModifier', scale: 0.01 },
  IMPENETRABLE_WILLPOWER:  { stat: 'immunityToStatus', scale: 0.01 },
  TACTICAL_KNOWLEDGE:      { stat: 'armorIgnore', scale: 0.01 }
};

const PG_DOCTRINE_SPECIAL_SCRIPTED = new Set([
  'LORE_MASTER', 'RAGEBOUND', 'EYE_FOR_AN_EYE', 'BEAT_THE_ODDS'
]);

let pgState = null;

function pgEnsureStyles() {
  if (document.getElementById('pg-styles')) return;
  const st = document.createElement('style');
  st.id = 'pg-styles';
  st.textContent = `
    .pg-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px}
    .pg-card{background:linear-gradient(145deg,var(--panel2),var(--panel));border:1px solid var(--line);border-radius:13px;padding:14px}
    .pg-card h3{margin:0 0 10px;font:600 17px Georgia,serif;color:#ffccd6;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
    .pg-slot{background:#120b11;border:1px solid #3c1e2a;border-radius:11px;padding:11px;margin-bottom:10px}
    .pg-slot-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
    .pg-slot-title{display:flex;align-items:center;gap:8px;font-weight:700;color:#ffe7eb}
    .pg-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:6px}
    .pg-row3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:6px}
    .pg-field label{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.7px;color:var(--muted);margin-bottom:3px}
    .pg-field select,.pg-field input[type="number"],.pg-field input[type="text"],.pg-textarea{width:100%;padding:7px 9px;border-radius:8px;border:1px solid var(--line);background:#1b1119;color:var(--text);font:12px/1.3 system-ui,sans-serif;outline:none}
    .pg-field select:focus,.pg-field input:focus,.pg-textarea:focus{border-color:var(--red)}
    .pg-field input[type="range"]{width:100%;accent-color:var(--red)}
    .pg-btn{border:1px solid #6b263b;background:#2a131f;color:#ffe6ec;padding:6px 11px;border-radius:8px;font-size:12px;font-weight:650}
    .pg-btn:hover{border-color:var(--red);background:#4a1729}
    .pg-btn.primary{border-color:#a52a47;background:linear-gradient(135deg,#cf2449,#79132c);color:#fff}
    .pg-btn.primary:hover{filter:brightness(1.1)}
    .pg-btn.danger{border-color:#7a2433;background:#301119;color:#ff9daf}
    .pg-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0;padding:11px 13px;background:#170f16;border:1px solid var(--line);border-radius:12px}
    .pg-stats-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:10px;margin-top:10px}
    .pg-stat-card{background:#120b11;border:1px solid #482131;border-radius:11px;padding:12px}
    .pg-stat-nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}
    .pg-mini{background:#1a1018;border:1px solid #351a25;border-radius:7px;padding:5px 7px}
    .pg-mini span{display:block;font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px}
    .pg-mini b{font-size:13px;color:#ffd9e0}
    .pg-badge-fb{display:inline-block;font-size:10px;font-weight:700;padding:2px 7px;border-radius:99px;background:#4d3115;border:1px solid #9e6b2b;color:#ffe4be;margin:2px 3px 0 0}
    .pg-badge-ok{display:inline-block;font-size:10px;font-weight:700;padding:2px 7px;border-radius:99px;background:#153d2b;border:1px solid #2b8a5b;color:#b9f5d5;margin:2px 3px 0 0}
    .pg-log{max-height:420px;overflow:auto;background:#0e080d;border:1px solid #3c1e2a;border-radius:10px;padding:10px;font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace}
    .pg-log-line{padding:2px 4px;border-bottom:1px solid #22121a}
    .pg-log-turn{color:#ff9daf;font-weight:700;background:#1d0f17;margin-top:4px;padding:3px 6px;border-radius:5px}
    .pg-log-crit{color:#ffd27d}
    .pg-log-heal{color:#8ff0b8}
    .pg-log-dodge{color:#9cc2ff}
    .pg-log-death{color:#ff6b81;font-weight:700}
    .pg-log-status{color:#d7a8ff}
    .pg-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:10px 0}
    .pg-io-box{margin-top:10px;padding:10px;background:#120b11;border:1px solid #482131;border-radius:10px}
    .pg-doc-box{margin-top:8px;padding:9px;background:#170e16;border:1px solid #4a2232;border-radius:9px}
    .pg-doc-head{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;font-size:11px;color:#ffd0da}
    .pg-doc-tree-title{font-size:11px;font-weight:700;color:#ff9daf;margin:6px 0 4px;display:flex;justify-content:space-between;align-items:center}
    .pg-doc-nodes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    .pg-doc-node{background:#110a10;border:1px solid #3c1e2a;border-radius:8px;padding:6px 7px;display:flex;flex-direction:column;gap:4px}
    .pg-doc-node.active{border-color:#a52a47;background:#22101a}
    .pg-doc-node-top{display:flex;justify-content:space-between;align-items:center;gap:5px}
    .pg-doc-node-name{font-size:11px;font-weight:700;color:#ffe7eb;display:flex;align-items:center;gap:5px;min-width:0}
    .pg-doc-ctrl{display:flex;align-items:center;gap:4px;flex:none}
    .pg-doc-ctrl button{width:22px;height:22px;padding:0;border-radius:6px;border:1px solid #6b263b;background:#2a131f;color:#fff;font-weight:700;line-height:1}
    .pg-doc-ctrl button:disabled{opacity:.35;cursor:not-allowed}
    .pg-doc-ctrl span{min-width:26px;text-align:center;font-size:11px;font-weight:700;color:#ffd9e0}
    .pg-doc-desc{font-size:10px;color:var(--muted);line-height:1.3}
    @media(max-width:960px){.pg-grid{grid-template-columns:1fr}.pg-summary{grid-template-columns:repeat(2,1fr)}.pg-doc-nodes{grid-template-columns:1fr}}
  `;
  document.head.appendChild(st);
}

function pgGetEligibleHeroes() {
  const std = (db?.heroes || [])
    .filter(h => h.tier === 9 || h.tier === 10)
    .map(h => ({ ...h, _isHidden: false }));
  std.sort((a, b) => (b.tier - a.tier) || String(a.branch || '').localeCompare(String(b.branch || '')) || a.name.localeCompare(b.name));
  const hid = isSpoilerUnlocked()
    ? (db?.hiddenHeroes || []).map(h => ({ ...h, tier: 10, branch: 'Hidden', _isHidden: true }))
    : [];
  return [...std, ...hid];
}

function pgFindHero(id) {
  const std = byId.hero.get(id);
  if (std && (std.tier === 9 || std.tier === 10)) return { ...std, _isHidden: false };
  if (isSpoilerUnlocked()) {
    const hid = byId.hidden.get(id);
    if (hid) return { ...hid, tier: 10, branch: 'Hidden', _isHidden: true };
  }
  return null;
}

function pgFilterGear(hero) {
  const items = visibleItems();
  const er = hero?.equipmentRules || {};
  const wType = PG_WEAPON_TYPE_MAP[String(er.weaponType || 'None').toUpperCase()] || 'None';
  const aType = PG_ARMOR_TYPE_MAP[String(er.armorType || 'None').toUpperCase()] || 'None';
  const accSlots = Number(er.accessorySlots ?? 1);
  const weapons = wType === 'None' ? [] : items.filter(x => x.category === 'Weapon' && x.slot === wType).sort((a, b) => a.name.localeCompare(b.name));
  const armors = aType === 'None' ? [] : items.filter(x => x.category === 'Armor' && x.slot === aType).sort((a, b) => a.name.localeCompare(b.name));
  const accessories = accSlots > 0 ? items.filter(x => x.category === 'Accessory').sort((a, b) => a.name.localeCompare(b.name)) : [];
  return { wType, aType, accSlots, weapons, armors, accessories };
}

function pgCreateHeroSlot(heroId) {
  const eligible = pgGetEligibleHeroes();
  const h = (heroId && pgFindHero(heroId)) || eligible[0] || null;
  const maxLv = h?.baseStats?.maxLevel || 45;
  return {
    heroId: h ? h.id : '',
    level: maxLv,
    ascRank: 0,
    weaponId: '',
    armorId: '',
    acc1Id: '',
    acc2Id: '',
    doctrines: [{ id: '', ranks: {} }, { id: '', ranks: {} }],
    docOpen: false,
    petId: '',
    petLevel: 50,
    petTrait1: '',
    petTrait2: ''
  };
}

function pgHasSecondDoctrineSlot(maxLevel) {
  return Number(maxLevel || 0) >= 50;
}

function pgDoctrinePointBudget(level, maxLevel) {
  const ml = Math.max(5, Number(maxLevel || 45));
  const lv = Math.max(1, Math.min(ml, Number(level || ml)));
  const progress = Math.floor((ml - 5) * 0.5 * (ml / 5)) + lv;
  return Math.floor(progress / 15) + 3;
}

function pgDoctrineTreeById(treeId) {
  return (db?.doctrine?.trees || []).find(t => t.id === treeId) || null;
}

function pgMaxPresetRanks(treeId, availablePoints) {
  const tree = pgDoctrineTreeById(treeId);
  if (!tree) return {};
  const ranks = {};
  let rem = Math.max(0, Number(availablePoints || 0));
  const ordered = (tree.abilities || []).slice().sort((a, b) => (a.tier || 1) - (b.tier || 1) || (a.pointCost || 1) - (b.pointCost || 1));
  for (const ab of ordered) {
    const cost = Math.max(1, Number(ab.pointCost || 1));
    const maxR = Math.max(1, Number(ab.maxLevel || 1));
    const canBuy = Math.min(maxR, Math.floor(rem / cost));
    if (canBuy > 0) {
      ranks[ab.id] = canBuy;
      rem -= canBuy * cost;
    }
  }
  return ranks;
}

function pgNormalizeHeroSlot(raw) {
  const base = pgCreateHeroSlot(raw?.heroId);
  const slot = { ...base, ...raw };
  const hero = pgFindHero(slot.heroId);
  const ascList = hero?.statGrowth?.ascensions || [];
  const ascRank = Math.max(0, Math.min(Number(slot.ascRank || 0), ascList.length));
  const maxLv = Number((ascRank > 0 ? ascList[ascRank - 1]?.maxLevel : null) || hero?.baseStats?.maxLevel || 45);
  const budget = pgDoctrinePointBudget(slot.level || maxLv, maxLv);
  if (!Array.isArray(raw?.doctrines)) {
    const oldId = raw?.doctrineId || '';
    slot.doctrines = [
      { id: oldId, ranks: oldId ? pgMaxPresetRanks(oldId, budget) : {} },
      { id: '', ranks: {} }
    ];
  } else {
    slot.doctrines = [0, 1].map(i => {
      const d = raw.doctrines[i] || {};
      return { id: String(d.id || ''), ranks: (d.ranks && typeof d.ranks === 'object') ? { ...d.ranks } : {} };
    });
  }
  delete slot.doctrineId;
  return slot;
}

function pgDoctrineSpent(slot, maxSlots) {
  const docs = slot.doctrines || [];
  let spent = 0;
  for (let i = 0; i < maxSlots; i++) {
    const d = docs[i];
    if (!d || !d.id) continue;
    const tree = pgDoctrineTreeById(d.id);
    if (!tree) continue;
    for (const ab of (tree.abilities || [])) {
      const r = Math.max(0, Math.min(Number(ab.maxLevel || 1), Number(d.ranks?.[ab.id] || 0)));
      spent += r * Math.max(1, Number(ab.pointCost || 1));
    }
  }
  return spent;
}

function pgInitState() {
  if (pgState) return pgState;
  const eligible = pgGetEligibleHeroes();
  const defaultHero = eligible.find(h => h.id === 'AbsoluteFortress') || eligible[0];
  const defaultHero2 = eligible.find(h => h.id === 'Archangel') || eligible[1] || defaultHero;
  const firstDungeon = (db?.dungeons || []).find(d => d.enemies && d.enemies.length) || (db?.dungeons || [])[0];
  const initEnemies = [];
  if (firstDungeon && firstDungeon.enemies && firstDungeon.enemies.length) {
    for (let i = 0; i < Math.min(2, firstDungeon.enemies.length); i++) {
      initEnemies.push({ enemyId: firstDungeon.enemies[i].enemyId });
    }
  } else if (db?.enemies?.length) {
    initEnemies.push({ enemyId: db.enemies[0].id });
  }
  pgState = {
    heroes: [
      pgCreateHeroSlot(defaultHero?.id),
      ...(defaultHero2 && defaultHero2.id !== defaultHero?.id ? [pgCreateHeroSlot(defaultHero2.id)] : [])
    ],
    enemies: initEnemies,
    dungeonPreset: firstDungeon ? firstDungeon.id : '',
    darkness: firstDungeon ? Number(firstDungeon.darkness || 0) : 0,
    seed: 1337,
    ioOpen: false,
    ioMessage: '',
    lastSingle: null,
    lastBatch: null
  };
  return pgState;
}

// ----------------------------------------------------------------------------
// SECTION 2: VERIFIED LUNAV2.1 STAT & COMBAT MATH
// (See local PLAYGROUND_FORMULAS.md for exact decompiled APK references)
// ----------------------------------------------------------------------------

function pgDoctrineBonuses(slot, maxSlots) {
  const out = {
    maxHp: 0, constitution: 0, dexterity: 0, intelligence: 0,
    defense: 0, magicDefense: 0, manaRegen: 0, threat: 0,
    criticalChance: 0, criticalDamage: 0, flatDodge: 0,
    lifesteal: 0, healingModifier: 0, immunityToStatus: 0,
    armorIgnore: 0,
    doubleAccDef: false, ragebound: false, eyeForAnEye: false, beatTheOdds: false,
    unscripted: []
  };
  const docs = slot?.doctrines || [];
  for (let i = 0; i < maxSlots; i++) {
    const d = docs[i];
    if (!d || !d.id) continue;
    const tree = pgDoctrineTreeById(d.id);
    if (!tree) continue;
    for (const ab of (tree.abilities || [])) {
      const rank = Math.max(0, Math.min(Number(ab.maxLevel || 1), Number(d.ranks?.[ab.id] || 0)));
      if (rank <= 0) continue;
      const map = PG_DOCTRINE_STAT_MAP[ab.id];
      if (map) {
        const val = Number(ab.increasePerLevel || 0) * rank * (map.scale || 1);
        out[map.stat] = (out[map.stat] || 0) + val;
      } else if (ab.id === 'LORE_MASTER') {
        out.doubleAccDef = true;
      } else if (ab.id === 'RAGEBOUND') {
        out.ragebound = true;
      } else if (ab.id === 'EYE_FOR_AN_EYE') {
        out.eyeForAnEye = true;
      } else if (ab.id === 'BEAT_THE_ODDS') {
        out.beatTheOdds = true;
      } else {
        out.unscripted.push(ab.name || ab.id);
      }
    }
  }
  return out;
}

function pgComputeHeroStats(slot) {
  const hero = pgFindHero(slot.heroId);
  if (!hero) return null;
  const bs = hero.baseStats || {};
  const sg = hero.statGrowth || {};
  const ascList = sg.ascensions || [];
  const ascRank = Math.max(0, Math.min(Number(slot.ascRank || 0), ascList.length));
  const ascEntry = ascRank > 0 ? ascList[ascRank - 1] : null;
  const ascDeltas = ascEntry?.statDeltas || {};
  const maxLevel = Number(ascEntry?.maxLevel || bs.maxLevel || 45);
  const level = Math.max(1, Math.min(Number(slot.level || maxLevel), maxLevel));
  const ascMult = ascRank > 0 ? Number(sg.ascendedStatMultiplier || 1.5) : 1.0;

  const baseMaxHp = Number(bs.maxHp || 100) + Number(ascDeltas.maxHp || 0);
  const baseCon = Number(bs.constitution || 10) + Number(ascDeltas.constitution || 0);
  const baseDex = Number(bs.dexterity || 10) + Number(ascDeltas.dexterity || 0);
  const baseInt = Number(bs.intelligence || 10) + Number(ascDeltas.intelligence || 0);
  const baseDef = Number(bs.defense || 0) + Number(ascDeltas.defense || 0);
  const baseMDef = Number(bs.magicDefense || 0) + Number(ascDeltas.magicDefense || 0);
  const baseThreat = Number(bs.threat ?? 1);

  const weapon = slot.weaponId ? byId.item.get(slot.weaponId) : null;
  const armor = slot.armorId ? byId.item.get(slot.armorId) : null;
  const acc1 = slot.acc1Id ? byId.item.get(slot.acc1Id) : null;
  const acc2 = slot.acc2Id ? byId.item.get(slot.acc2Id) : null;
  const gear = [weapon, armor, acc1, acc2].filter(Boolean);

  const maxDocSlots = pgHasSecondDoctrineSlot(maxLevel) ? 2 : 1;
  const doc = pgDoctrineBonuses(slot, maxDocSlots);
  const fallbacks = [];

  let gHp = 0, gCon = 0, gDex = 0, gInt = 0, gDef = 0, gMDef = 0;
  let gCrit = 0, gCritDmg = 0, gDodge = 0, gMana = 0, gThreat = 0;
  let gDefPerThreat = 0, gLifesteal = 0, gDarkRed = 0, gHealMod = 0, gRegen = 0;
  let alwaysHits = false, initiative = false, forcesMagic = false;

  for (const it of gear) {
    const s = it.stats || {};
    const defMult = (doc.doubleAccDef && it.category === 'Accessory') ? 2 : 1;
    gHp += Number(s.maxHp || 0);
    gCon += Number(s.constitution || 0);
    gDex += Number(s.dexterity || 0);
    gInt += Number(s.intelligence || 0);
    gDef += Number(s.defense || 0) * defMult;
    gMDef += Number(s.magicDefense || 0) * defMult;
    gCrit += Number(s.criticalChance || 0);
    gCritDmg += Number(s.criticalDamage || 0);
    gDodge += Number(s.flatDodgeChance || 0);
    gMana += Number(s.manaRegen || 0);
    gThreat += Number(s.threat || 0);
    gDefPerThreat += Number(s.defensePerThreat || 0);
    gLifesteal += Number(s.lifesteal || 0);
    gDarkRed += Number(s.darknessReduction || 0);
    gHealMod += Number(s.healingModifier || 0);
    gRegen += Number(s.regeneration || 0);
    if (s.alwaysHits) alwaysHits = true;
    if (s.initiative) initiative = true;
    if (s.forcesMagic) forcesMagic = true;
    if (Array.isArray(it.effects) && it.effects.length > 0) {
      fallbacks.push(`Item passive: ${it.name}`);
    }
  }

  // Pet bonuses
  const pet = slot.petId ? byId.pet.get(slot.petId) : null;
  const petLv = Math.max(1, Math.min(100, Number(slot.petLevel || 50)));
  const petTraits = [];
  if (pet) {
    if (slot.petTrait1 && PG_PET_TRAITS[slot.petTrait1]) petTraits.push({ id: slot.petTrait1, lv: petLv });
    if (slot.petTrait2 && PG_PET_TRAITS[slot.petTrait2]) petTraits.push({ id: slot.petTrait2, lv: Math.max(1, Math.round(petLv * 0.5)) });
    for (const pt of petTraits) {
      if (pt.id === 'SAVAGE') gCritDmg += 0.003 * pt.lv;
      if (pt.id === 'LIFESTEAL') gLifesteal += 0.0015 * pt.lv;
      if (pt.id === 'BRIGHT') gDarkRed += Math.round(1 + 0.5 * pt.lv);
    }
  }

  // Verified LunaV2.1 stat formulas (Adventurer.calculateTotalStat)
  const constitution = Math.floor(baseCon * ascMult) + doc.constitution + gCon;
  const intelligence = Math.floor(baseInt * ascMult) + doc.intelligence + gInt;
  const dexterity = Math.floor(baseDex * ascMult) + doc.dexterity + gDex;
  const maxHp = Math.floor((baseMaxHp + level - 1) * ascMult) + doc.maxHp + gHp;
  const threat = Math.max(1, baseThreat + gThreat + doc.threat);
  const defense = baseDef + doc.defense + gDef + (gDefPerThreat * threat);
  const magicDefense = baseMDef + doc.magicDefense + gMDef + (gDefPerThreat * threat);

  // Weapon scaling & damage range (Adventurer.calculateMin/MaxAttackDamage)
  const wRule = weapon ? (PG_WEAPON_RULES[weapon.slot] || PG_WEAPON_RULES.Sword) : null;
  const conScale = bs.attackConScaling ?? (wRule ? wRule.con : 0);
  const intScale = bs.attackIntScaling ?? (wRule ? wRule.int : 0);
  const dexScale = bs.attackDexScaling ?? (wRule ? wRule.dex : 0);
  const isMagic = forcesMagic || Boolean(wRule?.isMagic);

  let minDamage = 1, maxDamage = 1;
  if (weapon && wRule) {
    const cPart = Math.round(constitution * conScale);
    const iPart = Math.round(intelligence * intScale);
    const dPart = Math.round(dexterity * dexScale);
    const mod = weapon.slot === 'Axe' ? (cPart + iPart) : (cPart + iPart + dPart);
    minDamage = Math.max(1, Math.round(mod * (1 - wRule.delta)));
    maxDamage = Math.max(minDamage, Math.round(mod * (1 + wRule.delta)));
  } else if (hero._isHidden) {
    const raw = Math.max(1, Math.round(constitution * conScale + dexterity * dexScale + intelligence * intScale));
    minDamage = raw;
    maxDamage = raw;
  }

  // Crit, Mana, Dodge, EHP
  const critStat = isMagic ? intelligence : dexterity;
  const critChance = Math.min(1.0, Math.min(0.40, critStat * 0.004) + gCrit + doc.criticalChance);
  const critDamage = 2.0 + gCritDmg + doc.criticalDamage;
  const manaPerTurn = Math.min(60, Math.floor(intelligence / 10) + 10 + gMana + doc.manaRegen);
  const flatDodge = Math.max(0, gDodge + doc.flatDodge);
  const pMit = defense > 0 ? defense / (50 + defense) : 0;
  const mMit = magicDefense > 0 ? magicDefense / (50 + magicDefense) : 0;
  const physEhp = Math.round(maxHp * (50 + Math.max(0, defense)) / 50);
  const magEhp = Math.round(maxHp * (50 + Math.max(0, magicDefense)) / 50);

  // Active skill check
  const activeMeta = pgResolveActiveSkill(hero.activeSkill);
  if (activeMeta.isFallback) fallbacks.push(`Active: ${hero.activeSkill?.name || 'Skill'}`);
  if (doc.unscripted.length) fallbacks.push(`Doctrine: ${doc.unscripted.join(', ')}`);

  return {
    id: hero.id,
    name: hero.name,
    sprite: hero.sprite,
    isHero: true,
    level, maxLevel, ascRank,
    maxHp, constitution, dexterity, intelligence,
    defense, magicDefense, pMit, mMit, physEhp, magEhp,
    minDamage, maxDamage, isMagic,
    critChance, critDamage, flatDodge, manaPerTurn, threat,
    lifesteal: gLifesteal + doc.lifesteal,
    healingModifier: 1 + gHealMod + doc.healingModifier,
    immunityToStatus: Math.min(1, Number(bs.immunityToStatus || 0) + doc.immunityToStatus),
    armorIgnore: Math.min(1, doc.armorIgnore),
    ragebound: doc.ragebound,
    eyeForAnEye: doc.eyeForAnEye,
    beatTheOdds: doc.beatTheOdds,
    darknessReduction: gDarkRed, regenFlat: gRegen,
    alwaysHits, initiative,
    activeSkill: hero.activeSkill || null,
    activeMeta,
    pet, petTraits,
    fallbacks
  };
}

function pgComputeEnemyStats(enemyId) {
  const e = byId.enemy.get(enemyId);
  if (!e) return null;
  const s = e.stats || {};
  const isMagic = Boolean(s.isMagic);
  const con = Number(s.constitution || 10);
  const dex = Number(s.dexterity || 10);
  const intel = Number(s.intelligence || 10);
  const def = Number(s.defense || 0);
  const mdef = Number(s.magicDefense || 0);
  const maxHp = Math.max(1, Number(s.maxHp || 50));
  const minDamage = Math.max(1, Number(s.minDamage || 1));
  const maxDamage = Math.max(minDamage, Number(s.maxDamage || minDamage));
  const critStat = isMagic ? intel : dex;
  const critChance = Math.min(0.40, critStat * 0.004);
  const critDamage = Number(s.criticalDamage || 2.0);
  const manaPerTurn = Math.min(60, Math.floor(intel / 10) + 10);
  const activeMeta = pgResolveActiveSkill(e.activeSkill);
  return {
    id: e.id,
    name: e.name,
    sprite: e.sprite,
    isHero: false,
    isBoss: Boolean(e.isBoss),
    maxHp, constitution: con, dexterity: dex, intelligence: intel,
    defense: def, magicDefense: mdef,
    minDamage, maxDamage, isMagic,
    critChance, critDamage, flatDodge: 0,
    manaPerTurn, threat: Math.max(1, Number(s.threat ?? 1)),
    lifesteal: 0, healingModifier: 1, darknessReduction: 0,
    regenFlat: Number(s.regeneration || 0),
    alwaysHits: false, initiative: false,
    immunityToStatus: Number(s.immunityToStatus || 0),
    activeSkill: e.activeSkill || null,
    activeMeta,
    pet: null, petTraits: [],
    fallbacks: activeMeta.isFallback && e.activeSkill ? [`Enemy Active: ${e.activeSkill.name}`] : []
  };
}

function pgMitigateDamage(rawDmg, defender, isMagic, armorIgnore = 0) {
  const baseDef = isMagic ? defender.magicDefense : defender.defense;
  const bleedStacks = defender.statuses?.BLEED?.stacks || 0;
  const bleedShred = Math.min(15, Math.floor(bleedStacks * 0.1)) * 0.01;
  const effDef = Math.max(0, baseDef * (1 - armorIgnore) * (1 - bleedShred));
  const armorFactor = effDef > 0 ? effDef / (50 + effDef) : 0;
  return Math.max(1, Math.round(rawDmg * (1 - armorFactor)));
}

function pgHitChance(attacker, defender, isMagic, localDarkness) {
  if (attacker.alwaysHits) return 1.0;
  if (defender.statuses?.FROZEN || defender.statuses?.ENTANGLE || defender.statuses?.PETRIFY) return 1.0;
  const stat1 = isMagic ? attacker.intelligence : attacker.dexterity;
  const stat2 = isMagic ? defender.intelligence : defender.dexterity;
  let hit = stat1 / ((stat2 / 5.0) + Math.max(1, stat1));
  if (localDarkness > 0) {
    const dPct = Math.min(100, localDarkness) * 0.01;
    if (attacker.isHero && !defender.isHero) hit -= dPct * hit;
    else if (!attacker.isHero && defender.isHero) hit -= dPct * (hit - 1.0);
  }
  let dodgeBonus = defender.flatDodge || 0;
  if (defender.statuses?.EVASION) dodgeBonus += 0.25;
  if (defender.statuses?.GREATER_EVASION) dodgeBonus += 0.40;
  return Math.min(1.0, Math.max(0.10, hit - dodgeBonus));
}

// ----------------------------------------------------------------------------
// SECTION 3: CURATED STARTER SKILLS (~16 ENDGAME SKILLS + FALLBACK PARSER)
// ----------------------------------------------------------------------------

const PG_STARTER_SKILLS = {
  ACTIVE_T10_ABSOLUTE_FORTRESS: {
    name: 'War Taunt', target: 'all_enemies', mult: 4.5,
    status: { type: 'TAUNT', turns: 5, chance: 1.0 }
  },
  ACTIVE_T10_ANGEL_OF_DEATH: {
    name: 'Fiery Condemnation', target: 'all_enemies', mult: 3.0,
    statuses: [{ type: 'SILENCE', turns: 2, chance: 1.0 }, { type: 'ABLAZE', turns: 2, chance: 1.0 }]
  },
  ACTIVE_T10_AVATAR_OF_VICTORY: {
    name: 'Blessing of Victory', target: 'single', mult: 5.0,
    allyBuff: { type: 'RAGE', turns: 3 }, healPartyPctOfDmg: 0.5
  },
  ACTIVE_T10_ARCHBOMINATION: {
    name: 'Luna Restoration', target: 'all_allies', healMult: 1.5, darknessScale: true,
    allyBuff: { type: 'ANOINTED', turns: 3 }
  },
  ACTIVE_T10_BALGUR: {
    name: 'Controlled Destruction', target: 'all_enemies', mult: 7.5,
    followUpSingleMult: 12.5, selfHpCostPct: 0.25
  },
  ACTIVE_T10_BEAST_KING: {
    name: 'Wild Lightning Strikes', target: 'random_enemies', hits: 4, mult: 2.0, repeatChance: 0.5,
    status: { type: 'STUN', turns: 2, chance: 1.0 }
  },
  ACTIVE_T10_ANCIENT_ALCHEMIST: {
    name: 'Elemental Shot', target: 'random_enemies', hits: 2, mult: 1.5,
    statuses: [{ type: 'POISON', turns: 2, chance: 0.3 }, { type: 'ABLAZE', turns: 2, chance: 0.3 }]
  },
  ACTIVE_T10_ABYSSAL_IDOL: {
    name: 'Curse VI', target: 'single', mult: 6.0
  },
  ACTIVE_RESTORATION_II: {
    name: 'Restoration II', target: 'all_allies', healMult: 1.3,
    allyBuff: { type: 'REGENERATION', turns: 3 }
  },
  ACTIVE_DECIMATE_III: {
    name: 'Decimate III', target: 'all_enemies', mult: 4.0,
    status: { type: 'STUN', turns: 1, chance: 1.0 }
  },
  ACTIVE_METEOR_II: {
    name: 'Meteor II', target: 'all_enemies', mult: 2.3,
    status: { type: 'ABLAZE', turns: 2, chance: 1.0 }
  },
  ACTIVE_CONDEMN_ALL_II: {
    name: 'Condemn All II', target: 'all_enemies', mult: 2.5,
    status: { type: 'SILENCE', turns: 2, chance: 1.0 }
  },
  ACTIVE_EN_GARDE: {
    name: 'En Garde', target: 'single', mult: 2.0,
    selfBuff: { type: 'DEFENSIVE_STANCE', turns: 99 }
  },
  ACTIVE_ECLIPSE_IV: {
    name: 'Eclipse IV', target: 'lowest_hp', mult: 1.5, executePct: 0.25
  },
  ACTIVE_BARRAGE_VIII: {
    name: 'Barrage VIII', target: 'random_enemies', hits: 11, mult: 1.0
  },
  ACTIVE_HIDDEN_TEARING_SUNDER: {
    name: 'Tearing Sunder I', target: 'highest_hp', mult: 1.75, ignoreDef: 1.0,
    status: { type: 'BLEED', stacks: 100, chance: 1.0 }
  }
};

function pgResolveActiveSkill(skill) {
  if (!skill || !skill.id) {
    return { scripted: false, isFallback: false, none: true };
  }
  const hit = PG_STARTER_SKILLS[skill.id];
  if (hit) {
    return { ...hit, id: skill.id, scripted: true, isFallback: false };
  }
  const desc = String(skill.description || '');
  const mPct = desc.match(/(\d+(?:\.\d+)?)%/);
  const mult = mPct ? Math.max(0.5, Number(mPct[1]) / 100) : 1.75;
  const isHeal = /heal/i.test(desc) && /all(y|ies)/i.test(desc);
  const isAoe = /all enemies/i.test(desc);
  return {
    id: skill.id,
    name: skill.name || skill.id,
    target: isHeal ? 'all_allies' : (isAoe ? 'all_enemies' : 'single'),
    mult: isHeal ? 0 : mult,
    healMult: isHeal ? mult : 0,
    scripted: false,
    isFallback: true
  };
}

// ----------------------------------------------------------------------------
// SECTION 4: DETERMINISTIC COMBAT SIMULATOR ENGINE
// ----------------------------------------------------------------------------

function pgCreateRng(seed) {
  let a = (Number(seed) || 1337) >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pgApplyStatus(target, spec, causeUnit, rng, log, recordLog) {
  if (!target.alive) return;
  if (spec.chance !== undefined && rng() > spec.chance) return;
  const imm = target.immunityToStatus || 0;
  const negative = !['REGENERATION', 'DEFENSIVE_STANCE', 'RAGE', 'FRENZY', 'ANOINTED', 'EVASION', 'GREATER_EVASION'].includes(spec.type);
  if (negative && imm > 0 && rng() < imm) return;
  if (spec.type === 'BLEED') {
    const prev = target.statuses.BLEED?.stacks || 0;
    target.statuses.BLEED = { stacks: prev + (spec.stacks || 10) };
    if (recordLog) log.push({ cls: 'pg-log-status', text: `  ↳ ${target.label} gains ${spec.stacks || 10} Bleed (total ${target.statuses.BLEED.stacks}).` });
    return;
  }
  target.statuses[spec.type] = { turns: spec.turns || 2, cause: causeUnit };
  if (recordLog) log.push({ cls: 'pg-log-status', text: `  ↳ ${target.label} afflicted with ${spec.type} (${spec.turns || 2}t).` });
}

function pgPickTarget(attacker, candidates, mode, rng) {
  const alive = candidates.filter(u => u.alive);
  if (!alive.length) return null;
  if (mode === 'lowest_hp') return alive.reduce((a, b) => (a.hp < b.hp ? a : b));
  if (mode === 'highest_hp') return alive.reduce((a, b) => (a.hp > b.hp ? a : b));
  if (mode === 'random') return alive[Math.floor(rng() * alive.length)];
  // Taunt override
  const taunt = attacker.statuses?.TAUNT;
  if (taunt && taunt.cause && taunt.cause.alive && alive.includes(taunt.cause)) return taunt.cause;
  // Threat-weighted selection (Area.pickWeightedTarget)
  let total = 0;
  for (const u of alive) total += Math.max(1, u.threat);
  let r = rng() * total;
  for (const u of alive) {
    r -= Math.max(1, u.threat);
    if (r <= 0) return u;
  }
  return alive[alive.length - 1];
}

function pgDealHit(attacker, defender, mult, isMagic, opts, ctx) {
  if (!defender.alive || !attacker.alive) return 0;
  const { rng, log, recordLog, localDarkness } = ctx;
  // Decoy pet check (when enemy attacks hero)
  if (!attacker.isHero && defender.isHero && defender.petTraits) {
    const decoy = defender.petTraits.find(t => t.id === 'DECOY');
    if (decoy && rng() < Math.min(0.95, 0.01 * decoy.lv)) {
      if (recordLog) log.push({ cls: 'pg-log-dodge', text: `  ↳ ${defender.label}'s Decoy pet intercepts ${attacker.label}'s attack!` });
      return 0;
    }
  }
  const hitProb = pgHitChance(attacker, defender, isMagic, localDarkness);
  if (!opts.guaranteedHit && rng() > hitProb) {
    if (recordLog) log.push({ cls: 'pg-log-dodge', text: `  ↳ ${defender.label} dodges ${attacker.label} (${Math.round((1 - hitProb) * 100)}% dodge).` });
    return 0;
  }
  if (defender.statuses?.DEFENSIVE_STANCE) {
    delete defender.statuses.DEFENSIVE_STANCE;
    if (recordLog) log.push({ cls: 'pg-log-dodge', text: `  ↳ ${defender.label}'s Defensive Stance negates the hit!` });
    return 0;
  }
  let baseRoll = attacker.minDamage + rng() * (attacker.maxDamage - attacker.minDamage);
  if (attacker.beatTheOdds) {
    baseRoll = Math.max(
      baseRoll,
      attacker.minDamage + rng() * (attacker.maxDamage - attacker.minDamage),
      attacker.minDamage + rng() * (attacker.maxDamage - attacker.minDamage)
    );
  }
  let raw = baseRoll * mult;
  // Outgoing damage modifiers (Toxicology + Doctrine)
  if (attacker.statuses?.POISON) raw *= 0.80;
  if (attacker.statuses?.ENTANGLE) raw *= 0.80;
  if (attacker.statuses?.FRENZY || attacker.statuses?.RAGE) raw *= 1.30;
  if (attacker.statuses?.ANOINTED) raw *= 1.25;
  if (attacker.ragebound) raw *= 1.35;
  if (attacker.eyeForAnEye && attacker.hp <= attacker.maxHp * 0.5) raw *= 1.50;
  // Crit roll
  const isCrit = rng() < attacker.critChance;
  if (isCrit) raw *= attacker.critDamage;
  // Defense mitigation
  const totalIgnore = Math.min(1, (opts.ignoreDef || 0) + (attacker.armorIgnore || 0));
  let dmg = pgMitigateDamage(raw, defender, isMagic, totalIgnore);
  // Incoming damage modifiers
  if (defender.statuses?.RAGE) dmg = Math.round(dmg * 1.30);
  if (defender.statuses?.PETRIFY) dmg = Math.round(dmg * 1.15);
  if (defender.ragebound) dmg = Math.round(dmg * 1.35);
  dmg = Math.max(1, dmg);

  // Shield absorption
  let absorbed = 0;
  if (defender.shield > 0) {
    absorbed = Math.min(defender.shield, dmg);
    defender.shield -= absorbed;
    dmg -= absorbed;
  }
  defender.hp = Math.max(0, defender.hp - dmg);
  attacker.dmgDealt += dmg + absorbed;
  defender.dmgTaken += dmg;

  if (attacker.lifesteal > 0 && dmg > 0) {
    const ls = Math.round(dmg * attacker.lifesteal);
    if (ls > 0) {
      const actual = Math.min(attacker.maxHp - attacker.hp, ls);
      attacker.hp += actual;
      attacker.healingDone += actual;
    }
  }
  if (recordLog) {
    const tag = opts.label ? `[${opts.label}] ` : '';
    const critTxt = isCrit ? ' CRIT!' : '';
    const shTxt = absorbed > 0 ? ` (${absorbed} shielded)` : '';
    log.push({
      cls: isCrit ? 'pg-log-crit' : '',
      text: `  • ${attacker.label} ${tag}hits ${defender.label} for ${dmg}${shTxt}${critTxt} (${defender.hp}/${defender.maxHp} HP)`
    });
  }
  if (opts.executePct && defender.alive && defender.hp > 0 && (defender.hp / defender.maxHp) <= opts.executePct) {
    defender.hp = 0;
    if (recordLog) log.push({ cls: 'pg-log-death', text: `  ☠ ${attacker.label} executes ${defender.label}!` });
  }
  if (defender.hp <= 0) {
    defender.alive = false;
    if (recordLog) log.push({ cls: 'pg-log-death', text: `  ☠ ${defender.label} falls!` });
  }
  return dmg + absorbed;
}

function pgSimulateFight(partySpecs, enemySpecs, opts = {}) {
  const rng = pgCreateRng(opts.seed ?? 1337);
  const recordLog = Boolean(opts.recordLog);
  const maxTurns = opts.maxTurns || 200;
  const log = [];

  const totalDarkRed = partySpecs.reduce((s, h) => s + (h.darknessReduction || 0), 0);
  const localDarkness = Math.max(0, Number(opts.darkness || 0) - totalDarkRed);

  const mkUnit = (spec, idx, side) => ({
    ...spec,
    side,
    slotIdx: idx,
    label: `${spec.name}${side === 'enemy' ? ` #${idx + 1}` : ''}`,
    hp: spec.maxHp,
    shield: 0,
    mana: 0,
    alive: true,
    statuses: {},
    dmgDealt: 0,
    dmgTaken: 0,
    healingDone: 0
  });

  const heroes = partySpecs.map((s, i) => mkUnit(s, i, 'hero'));
  const enemies = enemySpecs.map((s, i) => mkUnit(s, i, 'enemy'));
  const allUnits = [...heroes, ...enemies];
  // Verified turn order: initiative first, then descending DEX
  allUnits.sort((a, b) => (Number(b.initiative) - Number(a.initiative)) || (b.dexterity - a.dexterity));

  const ctx = { rng, log, recordLog, localDarkness };
  let turn = 0;

  while (turn < maxTurns && heroes.some(u => u.alive) && enemies.some(u => u.alive)) {
    turn++;
    if (recordLog) log.push({ cls: 'pg-log-turn', text: `— Turn ${turn} (Darkness: ${localDarkness}) —` });

    for (const unit of allUnits) {
      if (!unit.alive) continue;
      if (!heroes.some(u => u.alive) || !enemies.some(u => u.alive)) break;

      // Start-of-turn DoTs / Regen / CC
      if (unit.statuses.REGENERATION) {
        const heal = Math.max(1, Math.round(unit.maxHp * 0.06));
        const actual = Math.min(unit.maxHp - unit.hp, heal);
        unit.hp += actual;
        if (recordLog && actual > 0) log.push({ cls: 'pg-log-heal', text: `  + ${unit.label} regenerates ${actual} HP.` });
      }
      if (unit.regenFlat > 0) {
        const actual = Math.min(unit.maxHp - unit.hp, unit.regenFlat);
        unit.hp += actual;
      }
      if (unit.statuses.BLEED && unit.statuses.BLEED.stacks > 0) {
        const bd = unit.statuses.BLEED.stacks;
        unit.hp = Math.max(0, unit.hp - bd);
        unit.dmgTaken += bd;
        unit.statuses.BLEED.stacks -= 1;
        if (unit.statuses.BLEED.stacks <= 0) delete unit.statuses.BLEED;
        if (recordLog) log.push({ cls: 'pg-log-status', text: `  • ${unit.label} bleeds for ${bd} (${unit.hp}/${unit.maxHp} HP).` });
        if (unit.hp <= 0) { unit.alive = false; if (recordLog) log.push({ cls: 'pg-log-death', text: `  ☠ ${unit.label} bleeds out!` }); continue; }
      }
      if (unit.statuses.ABLAZE) {
        const ad = pgMitigateDamage(Math.max(1, Math.round(unit.maxHp * 0.05)), unit, true, 0);
        unit.hp = Math.max(0, unit.hp - ad);
        unit.dmgTaken += ad;
        if (recordLog) log.push({ cls: 'pg-log-status', text: `  • ${unit.label} burns (Ablaze) for ${ad} (${unit.hp}/${unit.maxHp} HP).` });
        if (unit.hp <= 0) { unit.alive = false; if (recordLog) log.push({ cls: 'pg-log-death', text: `  ☠ ${unit.label} burns to ash!` }); continue; }
      }
      if (unit.statuses.FROZEN) {
        unit.hp = Math.max(0, unit.hp - 10);
        unit.dmgTaken += 10;
        if (unit.hp <= 0) { unit.alive = false; continue; }
      }

      // Tick status durations
      const skipped = Boolean(unit.statuses.STUN || unit.statuses.PETRIFY);
      if (skipped && recordLog) {
        log.push({ cls: 'pg-log-status', text: `  • ${unit.label} is stunned/petrified and skips its turn.` });
      }

      const allies = unit.side === 'hero' ? heroes : enemies;
      const foes = unit.side === 'hero' ? enemies : heroes;

      if (!skipped) {
        const sk = unit.activeMeta;
        if (unit.mana >= 100 && sk && !sk.none) {
          unit.mana = 0;
          const fbTag = sk.isFallback ? ' [MVP fallback]' : '';
          if (recordLog) log.push({ cls: 'pg-log-crit', text: `★ ${unit.label} casts ${sk.name}${fbTag}!` });
          if (sk.selfBuff) pgApplyStatus(unit, sk.selfBuff, unit, rng, log, recordLog);
          if (sk.allyBuff) {
            for (const a of allies.filter(x => x.alive)) pgApplyStatus(a, sk.allyBuff, unit, rng, log, recordLog);
          }
          if (sk.target === 'all_allies' && sk.healMult) {
            const darkMult = sk.darknessScale ? (1 + localDarkness / 100) : 1;
            const rawHeal = (unit.minDamage + rng() * (unit.maxDamage - unit.minDamage)) * sk.healMult * darkMult * unit.healingModifier;
            for (const a of allies.filter(x => x.alive)) {
              const hAmt = Math.min(a.maxHp - a.hp, Math.max(1, Math.round(rawHeal)));
              a.hp += hAmt;
              unit.healingDone += hAmt;
              if (recordLog) log.push({ cls: 'pg-log-heal', text: `  + ${a.label} healed for ${hAmt} (${a.hp}/${a.maxHp} HP).` });
            }
          } else {
            let targets = [];
            if (sk.target === 'all_enemies') targets = foes.filter(x => x.alive);
            else if (sk.target === 'random_enemies') {
              const cnt = sk.hits || 2;
              for (let k = 0; k < cnt; k++) {
                const t = pgPickTarget(unit, foes, 'random', rng);
                if (t) targets.push(t);
              }
            } else {
              const t = pgPickTarget(unit, foes, sk.target === 'lowest_hp' ? 'lowest_hp' : (sk.target === 'highest_hp' ? 'highest_hp' : 'threat'), rng);
              if (t) targets.push(t);
            }
            let totalSkillDmg = 0;
            for (const t of targets) {
              if (!t.alive) continue;
              const dealt = pgDealHit(unit, t, sk.mult || 1.75, unit.isMagic, { label: sk.name, ignoreDef: sk.ignoreDef || 0, executePct: sk.executePct }, ctx);
              totalSkillDmg += dealt;
              if (sk.status) pgApplyStatus(t, sk.status, unit, rng, log, recordLog);
              if (sk.statuses) for (const st of sk.statuses) pgApplyStatus(t, st, unit, rng, log, recordLog);
              if (sk.repeatChance && rng() < sk.repeatChance && t.alive) {
                totalSkillDmg += pgDealHit(unit, t, sk.mult || 1.75, unit.isMagic, { label: sk.name + ' (repeat)' }, ctx);
              }
            }
            if (sk.followUpSingleMult) {
              const t2 = pgPickTarget(unit, foes, 'threat', rng);
              if (t2) pgDealHit(unit, t2, sk.followUpSingleMult, unit.isMagic, { label: sk.name + ' (whip)' }, ctx);
            }
            if (sk.selfHpCostPct) {
              const cost = Math.round(unit.hp * sk.selfHpCostPct);
              unit.hp = Math.max(1, unit.hp - cost);
            }
            if (sk.healPartyPctOfDmg && totalSkillDmg > 0) {
              const healAmt = Math.max(1, Math.round(totalSkillDmg * sk.healPartyPctOfDmg));
              for (const a of allies.filter(x => x.alive)) {
                const h = Math.min(a.maxHp - a.hp, healAmt);
                a.hp += h;
                unit.healingDone += h;
              }
            }
          }
        } else {
          // Basic attack
          const target = pgPickTarget(unit, foes, 'threat', rng);
          if (target) pgDealHit(unit, target, 1.0, unit.isMagic, {}, ctx);
          if (!unit.statuses.SILENCE) {
            unit.mana = Math.min(100, unit.mana + unit.manaPerTurn);
          }
        }

        // Pet end-of-turn triggers
        if (unit.isHero && unit.petTraits && unit.petTraits.length) {
          for (const pt of unit.petTraits) {
            if (pt.id === 'HEALER') {
              const low = allies.filter(x => x.alive).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
              if (low) {
                const amt = Math.min(low.maxHp - low.hp, Math.round(1 + 0.2 * pt.lv));
                low.hp += amt;
                if (recordLog && amt > 0) log.push({ cls: 'pg-log-heal', text: `  🐾 Pet (Healer) heals ${low.label} for ${amt}.` });
              }
            } else if (pt.id === 'REGENERATION') {
              const amt = Math.round(1 + 0.3 * pt.lv);
              for (const a of allies.filter(x => x.alive)) a.hp = Math.min(a.maxHp, a.hp + amt);
            } else if (pt.id === 'BARRIER') {
              const low = allies.filter(x => x.alive).sort((a, b) => a.hp - b.hp)[0];
              if (low) low.shield += Math.round(1 + 0.1 * pt.lv);
            } else if (pt.id === 'FIGHTER') {
              const foe = pgPickTarget(unit, foes, 'random', rng);
              if (foe) {
                const pd = Math.max(1, Math.round(1 + 0.5 * pt.lv));
                foe.hp = Math.max(0, foe.hp - pd);
                unit.dmgDealt += pd;
                foe.dmgTaken += pd;
                if (foe.hp <= 0) foe.alive = false;
              }
            }
          }
        }
      }

      // Decrement turn-based statuses
      for (const k of Object.keys(unit.statuses)) {
        if (k === 'BLEED' || k === 'DEFENSIVE_STANCE') continue;
        unit.statuses[k].turns -= 1;
        if (unit.statuses[k].turns <= 0) delete unit.statuses[k];
      }
    }
  }

  const partyAlive = heroes.some(u => u.alive);
  const enemiesAlive = enemies.some(u => u.alive);
  const winner = partyAlive && !enemiesAlive ? 'party' : (!partyAlive && enemiesAlive ? 'enemies' : 'draw');
  if (recordLog) {
    log.push({
      cls: winner === 'party' ? 'pg-log-heal' : 'pg-log-death',
      text: winner === 'party' ? `✔ VICTORY in ${turn} turns!` : (winner === 'enemies' ? `✖ DEFEAT on turn ${turn}.` : `⏱ TIMEOUT (Draw) after ${maxTurns} turns.`)
    });
  }

  return {
    winner,
    turns: turn,
    localDarkness,
    log,
    heroes: heroes.map(u => ({ name: u.name, alive: u.alive, hp: u.hp, maxHp: u.maxHp, dmgDealt: u.dmgDealt, dmgTaken: u.dmgTaken, healingDone: u.healingDone })),
    enemies: enemies.map(u => ({ name: u.label, alive: u.alive, hp: u.hp, maxHp: u.maxHp, dmgDealt: u.dmgDealt, dmgTaken: u.dmgTaken }))
  };
}

function pgSimulateBatch(partySpecs, enemySpecs, opts = {}) {
  const runs = opts.runs || 100;
  const baseSeed = Number(opts.seed ?? 1337);
  let wins = 0, losses = 0, draws = 0, totalTurns = 0;
  let minDealt = Infinity, maxDealt = 0, sumDealt = 0;
  let minTaken = Infinity, maxTaken = 0, sumTaken = 0;
  const heroStats = partySpecs.map(h => ({ name: h.name, survivals: 0, dmgDealt: 0, dmgTaken: 0, healingDone: 0 }));

  for (let i = 0; i < runs; i++) {
    const res = pgSimulateFight(partySpecs, enemySpecs, { ...opts, seed: baseSeed + i, recordLog: false });
    if (res.winner === 'party') wins++;
    else if (res.winner === 'enemies') losses++;
    else draws++;
    totalTurns += res.turns;
    const dealt = res.heroes.reduce((s, h) => s + h.dmgDealt, 0);
    const taken = res.heroes.reduce((s, h) => s + h.dmgTaken, 0);
    minDealt = Math.min(minDealt, dealt);
    maxDealt = Math.max(maxDealt, dealt);
    sumDealt += dealt;
    minTaken = Math.min(minTaken, taken);
    maxTaken = Math.max(maxTaken, taken);
    sumTaken += taken;
    res.heroes.forEach((h, idx) => {
      if (h.alive) heroStats[idx].survivals++;
      heroStats[idx].dmgDealt += h.dmgDealt;
      heroStats[idx].dmgTaken += h.dmgTaken;
      heroStats[idx].healingDone += h.healingDone;
    });
  }

  return {
    runs, wins, losses, draws,
    winRate: (wins / runs) * 100,
    avgTurns: totalTurns / runs,
    dealt: { min: minDealt === Infinity ? 0 : minDealt, avg: Math.round(sumDealt / runs), max: maxDealt },
    taken: { min: minTaken === Infinity ? 0 : minTaken, avg: Math.round(sumTaken / runs), max: maxTaken },
    heroStats: heroStats.map(h => ({
      name: h.name,
      survivalPct: (h.survivals / runs) * 100,
      avgDealt: Math.round(h.dmgDealt / runs),
      avgTaken: Math.round(h.dmgTaken / runs),
      avgHeal: Math.round(h.healingDone / runs)
    }))
  };
}

// ----------------------------------------------------------------------------
// SECTION 5: UI RENDERER, BUILD IMPORT/EXPORT & EVENT HANDLERS
// ----------------------------------------------------------------------------

function pgRenderDoctrinePickerHtml(slot, idx, maxSlots, budget, spent) {
  const remaining = Math.max(0, budget - spent);
  const activeSlots = [];
  for (let s = 0; s < maxSlots; s++) {
    const d = slot.doctrines?.[s];
    if (d && d.id) {
      const tree = pgDoctrineTreeById(d.id);
      if (tree) activeSlots.push({ slotNum: s, tree, ranks: d.ranks || {} });
    }
  }
  if (!activeSlots.length) {
    return `<div class="pg-doc-box"><div class="muted" style="font-size:11px">Select a Doctrine tree above to allocate skill points.</div></div>`;
  }
  return `<div class="pg-doc-box">
    <div class="pg-doc-head">
      <span>Points: <b style="color:#fff">${remaining}</b> / ${budget} remaining <span class="muted">(${spent} spent)</span></span>
      <div style="display:flex;gap:5px">
        <button class="pg-btn" data-doc-max="${idx}">Max Preset</button>
        <button class="pg-btn danger" data-doc-reset="${idx}">Reset</button>
      </div>
    </div>
    ${activeSlots.map(({ slotNum, tree, ranks }) => `
      <div class="pg-doc-tree-title">
        <span>Slot ${slotNum + 1}: ${esc(tree.name)}</span>
      </div>
      <div class="pg-doc-nodes">
        ${(tree.abilities || []).map(ab => {
          const rank = Math.max(0, Math.min(Number(ab.maxLevel || 1), Number(ranks[ab.id] || 0)));
          const maxR = Number(ab.maxLevel || 1);
          const cost = Number(ab.pointCost || 1);
          const isFallback = !PG_DOCTRINE_STAT_MAP[ab.id] && !PG_DOCTRINE_SPECIAL_SCRIPTED.has(ab.id);
          const canInc = rank < maxR && remaining >= cost;
          return `<div class="pg-doc-node ${rank > 0 ? 'active' : ''}">
            <div class="pg-doc-node-top">
              <div class="pg-doc-node-name">
                ${ab.sprite ? imgTag(ab.sprite, ab.name, 'thumb-sm') : ''}
                <span>${esc(ab.name)} <span class="muted" style="font-weight:400">T${ab.tier || 1}·${cost}pt</span></span>
              </div>
              <div class="pg-doc-ctrl">
                <button data-doc-dec="${idx}:${slotNum}:${esc(ab.id)}" ${rank <= 0 ? 'disabled' : ''}>−</button>
                <span>${rank}/${maxR}</span>
                <button data-doc-inc="${idx}:${slotNum}:${esc(ab.id)}" ${canInc ? '' : 'disabled'}>+</button>
              </div>
            </div>
            <div class="pg-doc-desc">${esc(ab.effectSummary || ab.description || '')}${isFallback && rank > 0 ? ' <span class="pg-badge-fb">MVP fallback</span>' : ''}</div>
          </div>`;
        }).join('')}
      </div>
    `).join('')}
  </div>`;
}

function pgRenderHeroSlotHtml(slot, idx, eligibleHeroes) {
  const hero = pgFindHero(slot.heroId);
  const gear = pgFilterGear(hero);
  const sg = hero?.statGrowth || {};
  const ascList = sg.ascensions || [];
  const ascEntry = slot.ascRank > 0 ? ascList[slot.ascRank - 1] : null;
  const maxLv = Number(ascEntry?.maxLevel || hero?.baseStats?.maxLevel || 45);
  const curLv = Math.max(1, Math.min(slot.level || maxLv, maxLv));
  const pets = (db?.pets || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  const doctrines = (db?.doctrine?.trees || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  const traitOpts = Object.entries(PG_PET_TRAITS).map(([id, t]) => `<option value="${id}">${esc(t.name)}</option>`).join('');
  const maxDocSlots = pgHasSecondDoctrineSlot(maxLv) ? 2 : 1;
  const docBudget = pgDoctrinePointBudget(curLv, maxLv);
  const docSpent = pgDoctrineSpent(slot, maxDocSlots);
  const d1 = slot.doctrines?.[0]?.id || '';
  const d2 = slot.doctrines?.[1]?.id || '';

  return `<div class="pg-slot" data-hslot="${idx}">
    <div class="pg-slot-head">
      <div class="pg-slot-title">${hero ? imgTag(hero.sprite, hero.name, 'thumb-sm') : ''}<span>Hero #${idx + 1}</span>${hero ? `<span class="tag soft">${hero._isHidden ? 'Hidden' : 'T' + hero.tier}</span>` : ''}<span class="tag ${maxDocSlots === 2 ? 'gold' : 'soft'}">${maxDocSlots} Doctrine${maxDocSlots === 2 ? 's' : ''}</span></div>
      ${pgState.heroes.length > 1 ? `<button class="pg-btn danger" data-remove-hero="${idx}">Remove</button>` : ''}
    </div>
    <div class="pg-row">
      <div class="pg-field">
        <label>Endgame Class (T9 / T10${isSpoilerUnlocked() ? ' / Hidden' : ''})</label>
        <select data-hfield="heroId" data-idx="${idx}">
          ${eligibleHeroes.map(h => `<option value="${esc(h.id)}" ${h.id === slot.heroId ? 'selected' : ''}>${esc(h._isHidden ? `[Hidden] ${h.name}` : `[T${h.tier} ${h.branch}] ${h.name}`)}</option>`).join('')}
        </select>
      </div>
      <div class="pg-field">
        <label>Ascension (${ascList.length ? 'Plus1–Plus' + ascList.length : 'None'})</label>
        <select data-hfield="ascRank" data-idx="${idx}" ${ascList.length ? '' : 'disabled'}>
          <option value="0" ${Number(slot.ascRank) === 0 ? 'selected' : ''}>Base (Max Lv.${hero?.baseStats?.maxLevel || 45})</option>
          ${ascList.map((a, i) => `<option value="${i + 1}" ${Number(slot.ascRank) === i + 1 ? 'selected' : ''}>Plus${a.rank || (i + 1)} (Max Lv.${a.maxLevel})</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="pg-field" style="margin-top:6px">
      <label>Level: <b style="color:#ffd9e0">${curLv}</b> / ${maxLv}</label>
      <input type="range" min="1" max="${maxLv}" value="${curLv}" data-hfield="level" data-idx="${idx}">
    </div>
    <div class="pg-row">
      <div class="pg-field">
        <label>Weapon (${esc(gear.wType)})</label>
        <select data-hfield="weaponId" data-idx="${idx}" ${gear.weapons.length ? '' : 'disabled'}>
          <option value="">— Unarmed —</option>
          ${gear.weapons.map(w => `<option value="${esc(w.id)}" ${w.id === slot.weaponId ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}
        </select>
      </div>
      <div class="pg-field">
        <label>Armor (${esc(gear.aType)})</label>
        <select data-hfield="armorId" data-idx="${idx}" ${gear.armors.length ? '' : 'disabled'}>
          <option value="">— No Armor —</option>
          ${gear.armors.map(a => `<option value="${esc(a.id)}" ${a.id === slot.armorId ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="pg-row">
      <div class="pg-field">
        <label>Accessory 1</label>
        <select data-hfield="acc1Id" data-idx="${idx}" ${gear.accSlots >= 1 ? '' : 'disabled'}>
          <option value="">— None —</option>
          ${gear.accessories.map(a => `<option value="${esc(a.id)}" ${a.id === slot.acc1Id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
      </div>
      <div class="pg-field">
        <label>Accessory 2 ${gear.accSlots < 2 ? '(Locked)' : ''}</label>
        <select data-hfield="acc2Id" data-idx="${idx}" ${gear.accSlots >= 2 ? '' : 'disabled'}>
          <option value="">— None —</option>
          ${gear.accessories.map(a => `<option value="${esc(a.id)}" ${a.id === slot.acc2Id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="pg-row">
      <div class="pg-field">
        <label>Doctrine Slot 1</label>
        <select data-doc-tree="${idx}:0">
          <option value="">— None —</option>
          ${doctrines.filter(d => d.id !== d2 || !d2).map(d => `<option value="${esc(d.id)}" ${d.id === d1 ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
        </select>
      </div>
      <div class="pg-field">
        <label>Doctrine Slot 2 ${maxDocSlots < 2 ? '(Unlocks at Max Lv.50)' : ''}</label>
        ${maxDocSlots >= 2 ? `<select data-doc-tree="${idx}:1">
          <option value="">— None —</option>
          ${doctrines.filter(d => d.id !== d1 || !d1).map(d => `<option value="${esc(d.id)}" ${d.id === d2 ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
        </select>` : `<select disabled><option>Requires Max Lv.50+</option></select>`}
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap">
      <button class="pg-btn" data-doc-toggle="${idx}">⚙ Allocate Doctrine Points (${docSpent}/${docBudget} pts)</button>
      <div class="pg-field" style="flex:1;min-width:155px">
        <div style="display:flex;gap:5px">
          <select data-hfield="petId" data-idx="${idx}" style="flex:1">
            <option value="">— Pet: None —</option>
            ${pets.map(p => `<option value="${esc(p.id)}" ${p.id === slot.petId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
          </select>
          <input type="number" min="1" max="100" value="${slot.petLevel || 50}" data-hfield="petLevel" data-idx="${idx}" style="width:58px" title="Pet Level">
        </div>
      </div>
    </div>
    ${slot.docOpen ? pgRenderDoctrinePickerHtml(slot, idx, maxDocSlots, docBudget, docSpent) : ''}
    ${slot.petId ? `<div class="pg-row">
      <div class="pg-field">
        <label>Pet Trait 1 (100% Lv)</label>
        <select data-hfield="petTrait1" data-idx="${idx}"><option value="">— None —</option>${traitOpts.replace(`value="${slot.petTrait1}"`, `value="${slot.petTrait1}" selected`)}</select>
      </div>
      <div class="pg-field">
        <label>Pet Trait 2 (50% Lv)</label>
        <select data-hfield="petTrait2" data-idx="${idx}"><option value="">— None —</option>${traitOpts.replace(`value="${slot.petTrait2}"`, `value="${slot.petTrait2}" selected`)}</select>
      </div>
    </div>` : ''}
  </div>`;
}

function pgRenderStatCardHtml(st, avgEnemy) {
  const hitVs = avgEnemy ? Math.round(pgHitChance(st, avgEnemy, st.isMagic, pgState.darkness) * 100) : 100;
  return `<div class="pg-stat-card">
    <div style="display:flex;align-items:center;gap:9px">
      ${imgTag(st.sprite, st.name, 'thumb-sm')}
      <div style="min-width:0">
        <b style="color:#ffe7eb;display:block">${esc(st.name)} <span class="muted" style="font-weight:400;font-size:11px">Lv.${st.level}${st.ascRank ? ` +${st.ascRank}` : ''}</span></b>
        <small class="muted">${st.isMagic ? 'Magic' : 'Physical'} • CON ${st.constitution} / DEX ${st.dexterity} / INT ${st.intelligence}</small>
      </div>
    </div>
    <div class="pg-stat-nums">
      <div class="pg-mini"><span>Max HP</span><b>${st.maxHp.toLocaleString()}</b></div>
      <div class="pg-mini"><span>Damage</span><b>${st.minDamage}–${st.maxDamage}</b></div>
      <div class="pg-mini"><span>Crit</span><b>${(st.critChance * 100).toFixed(1)}% (${st.critDamage.toFixed(2)}x)</b></div>
      <div class="pg-mini"><span>PDef</span><b>${st.defense} (${Math.round(st.pMit * 100)}%)</b></div>
      <div class="pg-mini"><span>MDef</span><b>${st.magicDefense} (${Math.round(st.mMit * 100)}%)</b></div>
      <div class="pg-mini"><span>Dodge / Hit</span><b>${Math.round(st.flatDodge * 100)}% / ${hitVs}%</b></div>
      <div class="pg-mini"><span>Mana / Turn</span><b>+${st.manaPerTurn}</b></div>
      <div class="pg-mini"><span>Threat</span><b>${st.threat}</b></div>
      <div class="pg-mini"><span>Phys / Mag EHP</span><b>${st.physEhp.toLocaleString()} / ${st.magEhp.toLocaleString()}</b></div>
    </div>
    <div style="margin-top:7px">
      ${st.activeMeta?.scripted ? `<span class="pg-badge-ok">✓ Scripted: ${esc(st.activeMeta.name)}</span>` : ''}
      ${st.fallbacks.map(f => `<span class="pg-badge-fb">MVP fallback: ${esc(f)}</span>`).join('')}
    </div>
  </div>`;
}

function pgRenderResultsHtml() {
  const s = pgState.lastSingle;
  const b = pgState.lastBatch;
  if (!s && !b) {
    return `<div class="pg-card" style="margin-top:14px"><div class="empty">Configure your party &amp; enemies above, then click <b>Run 1x Fight</b> or <b>Run 100 Fights</b>.</div></div>`;
  }
  let html = '';
  if (b) {
    html += `<div class="pg-card" style="margin-top:14px">
      <h3>100x Batch Simulation Summary <span class="tag ${b.winRate >= 50 ? '' : 'boss'}">${b.winRate.toFixed(1)}% Win Rate</span></h3>
      <div class="pg-summary">
        <div class="stat"><b>${b.wins} / ${b.losses} / ${b.draws}</b><span>WIN / LOSS / DRAW</span></div>
        <div class="stat"><b>${b.avgTurns.toFixed(1)}</b><span>AVG TURNS</span></div>
        <div class="stat"><b>${b.dealt.avg.toLocaleString()}</b><span>AVG DMG DEALT (${b.dealt.min}–${b.dealt.max})</span></div>
        <div class="stat"><b>${b.taken.avg.toLocaleString()}</b><span>AVG DMG TAKEN (${b.taken.min}–${b.taken.max})</span></div>
      </div>
      <div class="tablewrap"><table>
        <thead><tr><th>Hero</th><th>Survival %</th><th>Avg Dmg Dealt</th><th>Avg Dmg Taken</th><th>Avg Healing</th></tr></thead>
        <tbody>${b.heroStats.map(h => `<tr><td><b>${esc(h.name)}</b></td><td>${h.survivalPct.toFixed(1)}%</td><td>${h.avgDealt.toLocaleString()}</td><td>${h.avgTaken.toLocaleString()}</td><td>${h.avgHeal.toLocaleString()}</td></tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  }
  if (s) {
    html += `<div class="pg-card" style="margin-top:14px">
      <h3>1x Turn-by-Turn Combat Log <span class="tag ${s.winner === 'party' ? '' : 'boss'}">${s.winner.toUpperCase()} (${s.turns} turns)</span></h3>
      <div class="pg-log">${s.log.map(l => `<div class="pg-log-line ${l.cls || ''}">${esc(l.text)}</div>`).join('')}</div>
    </div>`;
  }
  return html;
}

function renderPlayground() {
  pgEnsureStyles();
  setActiveNav('playground');
  pgInitState();

  const eligibleHeroes = pgGetEligibleHeroes();
  const allEnemies = (db?.enemies || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  const dungeons = (db?.dungeons || []).slice().sort((a, b) => (a.order || 99) - (b.order || 99));

  const heroSpecs = pgState.heroes.map(pgComputeHeroStats).filter(Boolean);
  const enemySpecs = pgState.enemies.map(e => pgComputeEnemyStats(e.enemyId)).filter(Boolean);
  const avgEnemy = enemySpecs[0] || null;

  const spoilerNote = isSpoilerUnlocked()
    ? '<span class="tag gold">Hidden Heroes Unlocked</span>'
    : '<span class="tag soft">Hidden Heroes Locked (<a href="#hidden" style="color:var(--pink);text-decoration:underline">unlock</a>)</span>';

  const ioHtml = pgState.ioOpen ? `<div class="pg-io-box">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <b style="font-size:12px;color:#ffd0da">Build JSON Import / Export</b>
      <div style="display:flex;gap:6px">
        <button class="pg-btn" id="pg-copy-json">Copy JSON</button>
        <button class="pg-btn primary" id="pg-apply-json">Import JSON</button>
        <button class="pg-btn" id="pg-close-io">Close</button>
      </div>
    </div>
    <textarea id="pg-json-text" class="pg-textarea" rows="5">${esc(JSON.stringify({ heroes: pgState.heroes, enemies: pgState.enemies, darkness: pgState.darkness, seed: pgState.seed }, null, 2))}</textarea>
    ${pgState.ioMessage ? `<div style="margin-top:5px;font-size:12px;color:#ff9daf">${esc(pgState.ioMessage)}</div>` : ''}
  </div>` : '';

  $('main').innerHTML = `
    <div class="head">
      <div>
        <h2>⚔ Build &amp; Combat Playground</h2>
        <p>Endgame T9/T10 stat calculator &amp; deterministic LunaV2.1 combat simulator MVP. ${spoilerNote}</p>
      </div>
      <div style="display:flex;gap:7px;flex-wrap:wrap">
        <button class="pg-btn" id="pg-toggle-io">⇅ Import / Export Build</button>
      </div>
    </div>
    ${ioHtml}
    <div class="pg-grid">
      <div class="pg-card">
        <h3>Party Builder (${pgState.heroes.length}/4)
          ${pgState.heroes.length < 4 ? '<button class="pg-btn" id="pg-add-hero">+ Add Hero</button>' : ''}
        </h3>
        ${pgState.heroes.map((slot, i) => pgRenderHeroSlotHtml(slot, i, eligibleHeroes)).join('')}
      </div>
      <div class="pg-card">
        <h3>Enemy Wave (${pgState.enemies.length}/4)
          ${pgState.enemies.length < 4 ? '<button class="pg-btn" id="pg-add-enemy">+ Add Enemy</button>' : ''}
        </h3>
        <div class="pg-row" style="margin-bottom:10px">
          <div class="pg-field">
            <label>Load Dungeon / Raid Wave</label>
            <select id="pg-dungeon-preset">
              <option value="">— Select Area Preset —</option>
              ${dungeons.map(d => `<option value="${esc(d.id)}" ${d.id === pgState.dungeonPreset ? 'selected' : ''}>${esc(d.name)} (${d.type}${d.darkness ? `, Dark ${d.darkness}` : ''})</option>`).join('')}
            </select>
          </div>
          <div class="pg-field">
            <label>Area Darkness: <b style="color:#ffd9e0">${pgState.darkness}</b></label>
            <input type="range" id="pg-darkness" min="0" max="100" value="${pgState.darkness}">
          </div>
        </div>
        ${pgState.enemies.map((es, idx) => {
          const en = byId.enemy.get(es.enemyId);
          return `<div class="pg-slot">
            <div class="pg-slot-head">
              <div class="pg-slot-title">${en ? imgTag(en.sprite, en.name, 'thumb-sm') : ''}<span>Enemy #${idx + 1}</span>${en?.isBoss ? '<span class="tag boss">BOSS</span>' : ''}</div>
              ${pgState.enemies.length > 1 ? `<button class="pg-btn danger" data-remove-enemy="${idx}">Remove</button>` : ''}
            </div>
            <div class="pg-field">
              <select data-efield="${idx}">
                ${allEnemies.map(e => `<option value="${esc(e.id)}" ${e.id === es.enemyId ? 'selected' : ''}>${esc(e.name)}${e.isBoss ? ' [Boss]' : ''} — HP ${e.stats?.maxHp || '?'}</option>`).join('')}
              </select>
            </div>
            ${en ? `<div class="muted" style="font-size:11px;margin-top:5px">HP ${en.stats?.maxHp} • DMG ${en.stats?.minDamage}–${en.stats?.maxDamage} (${en.stats?.isMagic ? 'Mag' : 'Phys'}) • PDef ${en.stats?.defense || 0} / MDef ${en.stats?.magicDefense || 0} • DEX ${en.stats?.dexterity || 0}</div>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="pg-card" style="margin-top:14px">
      <h3>Calculated Party Stat Sheet <span class="muted" style="font-size:12px;font-weight:400">Exact LunaV2.1 formulas (EHP = HP × (50 + Def) / 50)</span></h3>
      <div class="pg-stats-grid">
        ${heroSpecs.map(st => pgRenderStatCardHtml(st, avgEnemy)).join('')}
      </div>
    </div>

    <div class="pg-bar">
      <button class="pg-btn primary" id="pg-run-1x">▶ Run 1x Fight</button>
      <button class="pg-btn primary" id="pg-run-100x">⚡ Run 100 Fights</button>
      <div style="display:flex;align-items:center;gap:6px;margin-left:auto">
        <label for="pg-seed" style="font-size:11px;color:var(--muted);text-transform:uppercase">RNG Seed</label>
        <input id="pg-seed" type="number" value="${pgState.seed}" style="width:96px;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:#1b1119;color:var(--text)">
      </div>
    </div>

    ${pgRenderResultsHtml()}
    ${footer}
  `;

  pgBindEvents(heroSpecs, enemySpecs);
}

function pgBindEvents(heroSpecs, enemySpecs) {
  const addHeroBtn = $('pg-add-hero');
  if (addHeroBtn) addHeroBtn.addEventListener('click', () => {
    if (pgState.heroes.length < 4) { pgState.heroes.push(pgCreateHeroSlot()); renderPlayground(); }
  });

  const addEnemyBtn = $('pg-add-enemy');
  if (addEnemyBtn) addEnemyBtn.addEventListener('click', () => {
    if (pgState.enemies.length < 4 && db?.enemies?.length) {
      const refId = pgState.enemies[0]?.enemyId || db.enemies[0].id;
      pgState.enemies.push({ enemyId: refId });
      renderPlayground();
    }
  });

  document.querySelectorAll('[data-remove-hero]').forEach(btn => {
    btn.addEventListener('click', () => {
      pgState.heroes.splice(Number(btn.dataset.removeHero), 1);
      renderPlayground();
    });
  });

  document.querySelectorAll('[data-remove-enemy]').forEach(btn => {
    btn.addEventListener('click', () => {
      pgState.enemies.splice(Number(btn.dataset.removeEnemy), 1);
      renderPlayground();
    });
  });

  document.querySelectorAll('[data-hfield]').forEach(el => {
    const evt = el.type === 'range' || el.type === 'number' ? 'change' : 'change';
    el.addEventListener(evt, () => {
      const idx = Number(el.dataset.idx);
      const field = el.dataset.hfield;
      const slot = pgState.heroes[idx];
      if (!slot) return;
      if (field === 'heroId') {
        const fresh = pgCreateHeroSlot(el.value);
        pgState.heroes[idx] = fresh;
      } else if (field === 'ascRank') {
        slot.ascRank = Number(el.value);
        const h = pgFindHero(slot.heroId);
        const asc = (h?.statGrowth?.ascensions || [])[slot.ascRank - 1];
        slot.level = Number(asc?.maxLevel || h?.baseStats?.maxLevel || 45);
      } else if (field === 'level' || field === 'petLevel') {
        slot[field] = Number(el.value);
      } else if (field === 'petId') {
        slot.petId = el.value;
        const pet = byId.pet.get(el.value);
        const firstTrait = pet?.guaranteedFirstAbilities?.[0]?.id || '';
        slot.petTrait1 = PG_PET_TRAITS[firstTrait] ? firstTrait : '';
        slot.petTrait2 = '';
      } else {
        slot[field] = el.value;
      }
      renderPlayground();
    });
  });

  document.querySelectorAll('[data-doc-tree]').forEach(el => {
    el.addEventListener('change', () => {
      const [idxStr, slotNumStr] = el.dataset.docTree.split(':');
      const slot = pgState.heroes[Number(idxStr)];
      const sNum = Number(slotNumStr);
      if (!slot) return;
      if (!Array.isArray(slot.doctrines)) slot.doctrines = [{ id: '', ranks: {} }, { id: '', ranks: {} }];
      slot.doctrines[sNum] = { id: el.value, ranks: {} };
      if (el.value) slot.docOpen = true;
      renderPlayground();
    });
  });

  document.querySelectorAll('[data-doc-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = pgState.heroes[Number(btn.dataset.docToggle)];
      if (slot) { slot.docOpen = !slot.docOpen; renderPlayground(); }
    });
  });

  document.querySelectorAll('[data-doc-inc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [idxStr, slotNumStr, abId] = btn.dataset.docInc.split(':');
      const slot = pgState.heroes[Number(idxStr)];
      const sNum = Number(slotNumStr);
      if (!slot) return;
      const h = pgFindHero(slot.heroId);
      const asc = (h?.statGrowth?.ascensions || [])[slot.ascRank - 1];
      const maxLv = Number(asc?.maxLevel || h?.baseStats?.maxLevel || 45);
      const maxSlots = pgHasSecondDoctrineSlot(maxLv) ? 2 : 1;
      const budget = pgDoctrinePointBudget(slot.level || maxLv, maxLv);
      const spent = pgDoctrineSpent(slot, maxSlots);
      const tree = pgDoctrineTreeById(slot.doctrines[sNum]?.id);
      const ab = tree?.abilities?.find(a => a.id === abId);
      if (!ab) return;
      const cur = Number(slot.doctrines[sNum].ranks[abId] || 0);
      const cost = Number(ab.pointCost || 1);
      if (cur < Number(ab.maxLevel || 1) && (budget - spent) >= cost) {
        slot.doctrines[sNum].ranks[abId] = cur + 1;
        renderPlayground();
      }
    });
  });

  document.querySelectorAll('[data-doc-dec]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [idxStr, slotNumStr, abId] = btn.dataset.docDec.split(':');
      const slot = pgState.heroes[Number(idxStr)];
      const sNum = Number(slotNumStr);
      if (!slot) return;
      const cur = Number(slot.doctrines[sNum]?.ranks?.[abId] || 0);
      if (cur > 0) {
        slot.doctrines[sNum].ranks[abId] = cur - 1;
        if (slot.doctrines[sNum].ranks[abId] === 0) delete slot.doctrines[sNum].ranks[abId];
        renderPlayground();
      }
    });
  });

  document.querySelectorAll('[data-doc-reset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = pgState.heroes[Number(btn.dataset.docReset)];
      if (!slot) return;
      for (const d of (slot.doctrines || [])) d.ranks = {};
      renderPlayground();
    });
  });

  document.querySelectorAll('[data-doc-max]').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = pgState.heroes[Number(btn.dataset.docMax)];
      if (!slot) return;
      const h = pgFindHero(slot.heroId);
      const asc = (h?.statGrowth?.ascensions || [])[slot.ascRank - 1];
      const maxLv = Number(asc?.maxLevel || h?.baseStats?.maxLevel || 45);
      const maxSlots = pgHasSecondDoctrineSlot(maxLv) ? 2 : 1;
      let rem = pgDoctrinePointBudget(slot.level || maxLv, maxLv);
      for (let s = 0; s < maxSlots; s++) {
        const d = slot.doctrines[s];
        if (!d || !d.id) continue;
        d.ranks = pgMaxPresetRanks(d.id, rem);
        const tree = pgDoctrineTreeById(d.id);
        for (const ab of (tree?.abilities || [])) {
          rem -= Number(d.ranks[ab.id] || 0) * Number(ab.pointCost || 1);
        }
      }
      renderPlayground();
    });
  });

  document.querySelectorAll('[data-efield]').forEach(el => {
    el.addEventListener('change', () => {
      const idx = Number(el.dataset.efield);
      if (pgState.enemies[idx]) pgState.enemies[idx].enemyId = el.value;
      renderPlayground();
    });
  });

  const dPreset = $('pg-dungeon-preset');
  if (dPreset) dPreset.addEventListener('change', () => {
    pgState.dungeonPreset = dPreset.value;
    const area = byId.dungeon.get(dPreset.value);
    if (area) {
      pgState.darkness = Number(area.darkness || 0);
      const pool = [...(area.enemies || []).map(x => x.enemyId), ...(area.bosses || []).map(x => x.enemyId)].filter(id => byId.enemy.has(id));
      if (pool.length) {
        pgState.enemies = pool.slice(0, Math.min(4, Math.max(1, area.partySize || 3))).map(id => ({ enemyId: id }));
      }
    }
    renderPlayground();
  });

  const darkEl = $('pg-darkness');
  if (darkEl) darkEl.addEventListener('change', () => {
    pgState.darkness = Number(darkEl.value);
    renderPlayground();
  });

  const seedEl = $('pg-seed');
  if (seedEl) seedEl.addEventListener('change', () => {
    pgState.seed = Number(seedEl.value) || 1337;
  });

  const run1 = $('pg-run-1x');
  if (run1) run1.addEventListener('click', () => {
    pgState.seed = Number($('pg-seed')?.value) || 1337;
    pgState.lastSingle = pgSimulateFight(heroSpecs, enemySpecs, { seed: pgState.seed, darkness: pgState.darkness, recordLog: true });
    renderPlayground();
  });

  const run100 = $('pg-run-100x');
  if (run100) run100.addEventListener('click', () => {
    pgState.seed = Number($('pg-seed')?.value) || 1337;
    pgState.lastBatch = pgSimulateBatch(heroSpecs, enemySpecs, { seed: pgState.seed, darkness: pgState.darkness, runs: 100 });
    renderPlayground();
  });

  const toggleIo = $('pg-toggle-io');
  if (toggleIo) toggleIo.addEventListener('click', () => {
    pgState.ioOpen = !pgState.ioOpen;
    pgState.ioMessage = '';
    renderPlayground();
  });

  const closeIo = $('pg-close-io');
  if (closeIo) closeIo.addEventListener('click', () => {
    pgState.ioOpen = false;
    pgState.ioMessage = '';
    renderPlayground();
  });

  const copyBtn = $('pg-copy-json');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const txt = $('pg-json-text')?.value || '';
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    pgState.ioMessage = 'Copied build JSON to clipboard.';
    renderPlayground();
  });

  const applyBtn = $('pg-apply-json');
  if (applyBtn) applyBtn.addEventListener('click', () => {
    try {
      const parsed = JSON.parse($('pg-json-text')?.value || '{}');
      if (!Array.isArray(parsed.heroes) || !parsed.heroes.length) throw new Error('Missing heroes array');
      if (!Array.isArray(parsed.enemies) || !parsed.enemies.length) throw new Error('Missing enemies array');
      const validHeroes = parsed.heroes.slice(0, 4).filter(h => pgFindHero(h.heroId)).map(pgNormalizeHeroSlot);
      if (!validHeroes.length) throw new Error('No eligible/unlocked heroes found in JSON');
      pgState.heroes = validHeroes;
      pgState.enemies = parsed.enemies.slice(0, 4).filter(e => byId.enemy.has(e.enemyId));
      if (!pgState.enemies.length) throw new Error('No valid enemies found in JSON');
      if (parsed.darkness !== undefined) pgState.darkness = Math.max(0, Math.min(100, Number(parsed.darkness) || 0));
      if (parsed.seed !== undefined) pgState.seed = Number(parsed.seed) || 1337;
      pgState.ioMessage = 'Build imported successfully!';
      pgState.lastSingle = null;
      pgState.lastBatch = null;
    } catch (err) {
      pgState.ioMessage = `Import error: ${err.message}`;
    }
    renderPlayground();
  });
}
