import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, Shield, Sword, ChevronRight, Zap, Skull, Gift, UserPlus, Play, Ghost, 
  Flame, Moon, Star, Layers, Timer, Coins, ShoppingBag, Map, RefreshCcw, Info, 
  Trash2, Check, Hammer, X, Droplet, Sparkles, Home, ArrowDown, MessageCircle, 
  Volume2, VolumeX, Book, RotateCw, XCircle, Hand, Flower2, MicOff, Lock, 
  HeartPulse, Activity, FlaskConical, Crown, Unlock
} from 'lucide-react';

// --- CSS 动画样式 (注入到 head) ---
const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Bangers&display=swap');
  @keyframes floatUp {
    0% { transform: translate(-50%, -50%) scale(0.5) rotate(-5deg); opacity: 0; }
    20% { transform: translate(-50%, -100%) scale(1.3) rotate(0deg); opacity: 1; }
    40% { transform: translate(-50%, -120%) scale(1.0); opacity: 1; }
    100% { transform: translate(-50%, -250%) scale(0.8); opacity: 0; }
  }
  .damage-popup { 
    animation: floatUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; 
    font-family: 'Bangers', cursive;
    text-shadow: 2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000;
    letter-spacing: 1px;
    z-index: 100;
  }
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.2);
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.2);
  }
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .animate-spin-slow {
    animation: spin 3s linear infinite;
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

// --- 音频引擎系统 (Web Audio API) ---
const AudioEngine = {
  ctx: null as AudioContext | null,
  isMuted: false,

  init() {
    if (!this.ctx) {
      // @ts-ignore - Handle webkit prefix for Safari
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  },

  // 播放合成音效
  playSFX(type: string) {
    if (this.isMuted || !this.ctx) return;
    this.resume();

    if (type === 'hit') return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    switch (type) {
      case 'attack': 
        osc.type = 'triangle'; 
        osc.frequency.setValueAtTime(400, t); 
        osc.frequency.exponentialRampToValueAtTime(100, t + 0.1); 
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1); 
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      case 'crit': // 怪物暴击音效
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, t);
        osc.frequency.linearRampToValueAtTime(50, t + 0.2);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
        osc.start(t);
        osc.stop(t + 0.2);
        break;
      case 'leaf': 
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(400, t + 0.08);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
        osc.start(t);
        osc.stop(t + 0.08);
        break;
      case 'double_cast':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.setValueAtTime(1200, t + 0.1);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;
      case 'block': 
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;
      case 'coin': 
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, t);
        osc.frequency.setValueAtTime(1600, t + 0.05);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;
      case 'coin_throw': 
        osc.type = 'square'; osc.frequency.setValueAtTime(200, t); osc.frequency.linearRampToValueAtTime(50, t + 0.3);
        gain.gain.setValueAtTime(0.2, t); gain.gain.linearRampToValueAtTime(0, t + 0.3); osc.start(t); osc.stop(t + 0.3); break;
      case 'steal': 
        osc.type = 'sine'; osc.frequency.setValueAtTime(800, t); osc.frequency.linearRampToValueAtTime(1200, t + 0.1);
        gain.gain.setValueAtTime(0.1, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2); osc.start(t); osc.stop(t + 0.2); break;
      case 'heal': 
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, t);
        osc.frequency.linearRampToValueAtTime(500, t + 0.3);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;
      case 'levelup': 
        [440, 554, 659, 880].forEach((f, i) => {
            if (!this.ctx) return;
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = 'triangle';
            o.frequency.value = f;
            o.connect(g);
            g.connect(this.ctx.destination);
            const start = t + i * 0.08;
            g.gain.setValueAtTime(0, start);
            g.gain.linearRampToValueAtTime(0.1, start + 0.05);
            g.gain.exponentialRampToValueAtTime(0.001, start + 0.6);
            o.start(start);
            o.stop(start + 0.6);
        });
        return;
      case 'buy': 
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      case 'equip': 
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      case 'boss_charge': 
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(60, t);
        osc.frequency.linearRampToValueAtTime(120, t + 1.5);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 1.5);
        osc.start(t);
        osc.stop(t + 1.5);
        break;
      case 'magic': 
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, t);
        osc.frequency.linearRampToValueAtTime(200, t + 0.4);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.4);
        osc.start(t);
        osc.stop(t + 0.4);
        break;
      case 'resurrect':
        osc.type = 'square'; osc.frequency.setValueAtTime(50, t); osc.frequency.linearRampToValueAtTime(400, t + 1.0);
        gain.gain.setValueAtTime(0.3, t); gain.gain.linearRampToValueAtTime(0, t + 1.0); osc.start(t); osc.stop(t + 1.0); break;
      case 'win':
        [523, 659, 783, 1046, 783, 1046].forEach((f, i) => {
            if (!this.ctx) return;
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = 'triangle'; o.frequency.value = f;
            o.connect(g); g.connect(this.ctx.destination);
            const start = t + i * 0.15;
            g.gain.setValueAtTime(0, start); g.gain.linearRampToValueAtTime(0.1, start + 0.05); g.gain.exponentialRampToValueAtTime(0.001, start + 0.8);
            o.start(start); o.stop(start + 0.8);
        });
        return;
    }
  }
};

// --- 难度数据 ---
const DIFFICULTY_MODES = [
    { id: 'EASY', name: '简单', maxFloor: 10, reward: 200, color: 'text-green-400', border: 'border-green-500/30', bg: 'bg-green-900/20' },
    { id: 'NORMAL', name: '普通', maxFloor: 20, reward: 500, color: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-900/20' },
    { id: 'STANDARD', name: '标准', maxFloor: 30, reward: 1000, color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-900/20' },
    { id: 'HARD', name: '困难', maxFloor: 40, reward: 2000, color: 'text-orange-500', border: 'border-orange-500/30', bg: 'bg-orange-900/20' },
    { id: 'NIGHTMARE', name: '噩梦', maxFloor: 50, reward: 5000, color: 'text-red-600', border: 'border-red-500/30', bg: 'bg-red-900/20' },
    { id: 'ENDLESS', name: '无尽', maxFloor: 9999, reward: 0, color: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-900/20' }
];

// --- 数据常量 (平衡性调整版) ---
const SKILLS: Record<string, any> = {
    LEAF_CUTTER: {
        id: 'LEAF_CUTTER', name: '飞叶术', cooldown: 4, type: 'magic',
        // 平衡: 伤害下调至40%，叶片数量成长减半
        desc: (lv: number) => `飞出 ${3 + Math.floor((lv-1)/2)} 片利叶，每片40%伤，20%几率追加`,
        effect: (player: any, enemy: any, lv: number) => {
            let baseHits = 3 + Math.floor((lv - 1) / 2);
            let totalHits = 0;
            for(let i=0; i<baseHits; i++) {
                totalHits++;
                if (Math.random() < 0.20) totalHits++; 
            }
            return { hits: totalHits, dmgMult: 0.4, type: 'leaf' };
        }
    },
    MULTI_SLASH: { 
        id: 'MULTI_SLASH', name: '连斩', cooldown: 4, type: 'phys', 
        // 平衡: 伤害下调至70%，连击次数成长减半 (每2级+1)
        desc: (lv: number) => `连续攻击 ${2 + Math.floor((lv-1)/2)} 次，每次 70% 伤害`,
        effect: (player: any, enemy: any, lv: number) => {
            const hits = 2 + Math.floor((lv - 1) / 2);
            return { hits, dmgMult: 0.7 };
        }
    },
    FIREBALL: { 
        id: 'FIREBALL', name: '火球术', cooldown: 3, type: 'magic', 
        // 平衡: 基础伤害 150 -> 120，成长系数降低，最大生命伤害比例降低
        desc: (lv: number) => {
            const extraPct = 10 + Math.floor(lv / 10) * 2;
            return `造成 ${120 + (lv-1)*30}% 伤，${Math.min(80, 10 + (lv-1)*5)}% 几率附带 ${extraPct}% 最大生命伤害`;
        },
        effect: (player: any, enemy: any, lv: number) => {
            const chance = Math.min(0.8, 0.1 + (lv - 1) * 0.05);
            const isTriggered = Math.random() < chance;
            const extraPct = 0.10 + Math.floor(lv / 10) * 0.02;
            return { 
                dmgMult: 1.2 + (lv-1)*0.3, 
                extraDmgPct: isTriggered ? extraPct : 0 
            };
        }
    },
    ICE_SPIKE: { 
        id: 'ICE_SPIKE', name: '冰锥术', cooldown: 5, type: 'magic', 
        // 平衡: 基础伤害 150 -> 120，冰冻回合成长变慢 (每6级+1)
        desc: (lv: number) => {
            const turns = 1 + Math.floor((lv - 1) / 6);
            return `造成 ${120 + (lv - 1) * 30}% 伤，冻结 ${turns} 回合`;
        },
        effect: (player: any, enemy: any, lv: number) => {
            const turns = 1 + Math.floor((lv - 1) / 6);
            return { dmgMult: 1.2 + (lv - 1) * 0.3, status: { type: 'freeze', turns: turns, chance: 0.33 } };
        }
    },
    HEAL: { 
        id: 'HEAL', name: '治疗术', cooldown: 5, type: 'magic', 
        // 平衡: 30% -> 20%
        desc: (lv: number) => `立即恢复 20% 最大生命值 + ${lv*40}`,
        effect: (player: any, enemy: any, lv: number) => {
            return { healPct: 0.2, healFlat: lv * 40 };
        }
    },
    REGEN: { 
        id: 'REGEN', name: '治愈术', cooldown: 5, type: 'magic', 
        // 平衡: 20% -> 10% 每回合
        desc: (lv: number) => `3 回合内每回合恢复 ${10 + (lv-1)*3}% 最大生命`,
        effect: (player: any, enemy: any, lv: number) => {
            return { buff: { type: 'regen', turns: 3, val: 0.1 + (lv-1)*0.03 } };
        }
    },
    STR_BUFF: { 
        id: 'STR_BUFF', name: '力量祝福', cooldown: 6, type: 'buff', 
        // 平衡: 50% -> 25% 基础
        desc: (lv: number) => `3 回合内攻击力提升 ${25 + (lv-1)*5}%`,
        effect: (player: any, enemy: any, lv: number) => {
            return { buff: { type: 'str', turns: 3, val: 0.25 + (lv-1)*0.05 } };
        }
    },
    CHARGE: { 
        id: 'CHARGE', name: '蓄力', cooldown: 8, type: 'special', 
        // 平衡: 500% -> 350% 基础
        desc: (lv: number) => `蓄力 3 回合(防+50%)，随后造成 ${350 + (lv-1)*50}% 伤害`,
        effect: (player: any, enemy: any, lv: number) => {
            return { special: 'charge', turns: 3, dmgMult: 3.5 + (lv-1)*0.5 };
        }
    },
    STEAL: {
        id: 'STEAL', name: '偷窃', cooldown: 6, type: 'special',
        // 平衡: 基础几率 50 -> 40，上限 85%
        desc: (lv: number) => `尝试偷取物品 (成功率 ${Math.min(85, 40 + (lv-1)*5)}%)`,
        effect: (player: any, enemy: any, lv: number) => {
            return { special: 'steal', chance: Math.min(0.85, 0.4 + (lv-1)*0.05) };
        }
    },
    QIANKUN: {
        id: 'QIANKUN', name: '乾坤一掷', cooldown: 5, type: 'special',
        // 平衡: 20% -> 10% 比例
        desc: (lv: number) => `造成当前金币 ${10 + (lv-1)}% 的物理伤害`,
        effect: (player: any, enemy: any, lv: number) => {
            return { special: 'qiankun', ratio: 0.10 + (lv-1)*0.01 };
        }
    },
    THROW: {
        id: 'THROW', name: '扔东西', cooldown: 4, type: 'special',
        // 平衡: 10x -> 8x，CD 3 -> 4
        desc: (lv: number) => `造成 (道具数 x ${8 + (lv-1)*2}) 物理伤害`,
        effect: (player: any, enemy: any, lv: number) => {
            return { special: 'throw', multiplier: 8 + (lv-1)*2 };
        }
    }
};

const MONSTER_PASSIVES_DATA: Record<string, any> = {
    CRIT: { name: '暴怒', desc: '15% 几率造成 150% 暴击伤害', color: 'text-red-400', bg: 'bg-red-950/60', border: 'border-red-500/40' },
    VAMP: { name: '吸血', desc: '攻击造成伤害的 20% 转化为自身生命', color: 'text-pink-400', bg: 'bg-pink-950/60', border: 'border-pink-500/40' },
    PIERCE: { name: '穿透', desc: '攻击无视玩家 50% 的防御力', color: 'text-cyan-400', bg: 'bg-cyan-950/60', border: 'border-cyan-500/40' },
    HARD: { name: '坚硬', desc: '受到的物理伤害减少 20%', color: 'text-slate-400', bg: 'bg-slate-800/80', border: 'border-slate-500/40' }
};

const MONSTER_QUOTES: Record<string, string[]> = {
  slime: ["咕叽咕叽...", "不要踩我！", "我不是果冻...", "滑溜溜攻击！"],
  goblin: ["嘿嘿，金币...", "把钱留下！", "偷袭脚趾！"],
  beast: ["嗷呜——！", "今晚加餐！", "Grrr..."],
  undead: ["咔哒...咔哒...", "缺钙了...", "脑子..."],
  bat: ["吱吱！", "超声波！", "我在天花板上！"],
  humanoid: ["此路是我开！", "交出买路财！", "看剑！"],
  ghost: ["......", "怨念...", "Boo!"],
  dragon: ["渺小的虫子！", "感受龙息！", "燃烧吧！"],
  demon: ["深渊在注视你...", "绝望吧！", "黑暗吞噬一切！"],
  golem: ["入侵者...清除...", "坚如磐石...", "碾碎..."],
  vampire: ["优雅，永不过时。", "你的血型是？", "跪下！"],
  dark_knight: ["正义？虚伪！", "来吧，决斗！", "你还未够班！"],
  hydra: ["砍掉一个头...长出两个！", "嘶嘶...", "毒液喷涌！"]
};

const BOSS_CHARGE_QUOTES: Record<string, string[]> = {
    dragon: ["深呼吸...灰烬！"],
    demon: ["虚空之门，打开吧！"],
    golem: ["能量汇聚中...99%..."],
    vampire: ["血月...降临。"],
    dark_knight: ["星爆...气流..."],
    hydra: ["所有头...一起喷！"]
};

const COMPANION_QUOTES: Record<string, string[]> = {
  healer: ["不要勉强自己。", "圣光庇佑着我们。", "勇者大人加油！"],
  ranger: ["正中红心！", "风向不错。", "别让它跑了！"],
  mage: ["魔力涌动...", "分析弱点中...", "元素的愤怒！"],
  knight: ["我来挡住它！", "站在我身后！", "正义必胜！"],
  alchemist: ["试试这瓶！", "可能会爆炸哦...", "转化！"],
  merchant: ["赔本生意...", "时间就是金钱。", "记得摸尸体。"],
  scholar: ["根据古籍记载...", "弱点在左边！", "让我记录一下..."]
};

const ITEMS: Record<string, any> = {
  SMALL_POTION: { id: 'small_potion', name: '小血瓶', type: 'heal', value: 100, desc: '回复100点生命', price: 20, icon: FlaskConical, color: 'text-rose-400' },
  LARGE_POTION: { id: 'large_potion', name: '大血瓶', type: 'heal', value: 200, desc: '回复200点生命', price: 50, icon: FlaskConical, color: 'text-red-500' },
  STR_POTION: { id: 'str_potion', name: '力量药水', type: 'buff', stat: 'atk', value: 0.2, duration: 3, desc: '3回合 攻击+20%', price: 40, icon: Sword, color: 'text-amber-400' },
  DEF_POTION: { id: 'def_potion', name: '防御药水', type: 'buff', stat: 'def', value: 0.2, duration: 3, desc: '3回合 防御+20%', price: 40, icon: Shield, color: 'text-blue-400' },
};

const ENEMY_TYPES = [
  { name: '史莱姆', type: 'slime', prompt: 'cute green slime monster, dungeon background' },
  { name: '哥布林', type: 'goblin', prompt: 'ugly green goblin holding a dagger, dark cave' },
  { name: '荒原狼', type: 'beast', prompt: 'fierce grey wolf, glowing eyes, wilderness' },
  { name: '骷髅兵', type: 'undead', prompt: 'skeleton warrior with rusted armor and shield, spooky catacomb' },
  { name: '巨型蝙蝠', type: 'bat', prompt: 'giant vampire bat, hanging from ceiling, scary' },
  { name: '强盗', type: 'humanoid', prompt: 'masked bandit with a sword, forest ambush' },
  { name: '疯狂野猪', type: 'beast', prompt: 'raging wild boar, dust clouds, angry' },
  { name: '幽灵', type: 'ghost', prompt: 'translucent spooky ghost, blue aura, floating' }
];

const BOSS_TYPES = [
  { name: '红龙', type: 'dragon', prompt: 'massive red dragon breathing fire, epic fantasy art, treasure pile' },
  { name: '深渊领主', type: 'demon', prompt: 'dark demon lord, horns, hellfire background, menacing' },
  { name: '巨像守卫', type: 'golem', prompt: 'ancient stone golem, glowing runes, magical ruins' },
  { name: '吸血鬼伯爵', type: 'vampire', prompt: 'elegant vampire lord, gothic castle, bats flying' },
  { name: '暗黑骑士', type: 'dark_knight', prompt: 'black armored knight, glowing red eyes, cursed sword' },
  { name: '九头蛇', type: 'hydra', prompt: 'fearsome hydra with multiple heads, swamp, poison mist' }
];

const COMPANION_TITLES = [
  { title: '光之圣女', role: 'healer' },
  { title: '森林游侠', role: 'ranger' },
  { title: '神秘法师', role: 'mage' },
  { title: '皇家骑士', role: 'knight' },
  { title: '炼金术士', role: 'alchemist' },
  { title: '财阀千金', role: 'merchant' },
  { title: '博学学者', role: 'scholar' }
];

const COMPANION_NAMES = ['爱丽丝', '莉莉丝', '艾米莉亚', '索菲亚', '伊莎贝拉', '克拉拉', '露娜', '薇薇安', '艾尔莎'];
const COLORS = ['#fbbf24', '#f472b6', '#c084fc', '#60a5fa', '#f87171', '#34d399', '#e879f9'];

const PASSIVE_SKILLS = [
    { id: 'BLOCK', name: '绝对防御', desc: '8%几率完全抵挡伤害', type: 'chance', value: 0.08, color: 'text-blue-400' }, // 10 -> 8
    { id: 'DOUBLE_STRIKE', name: '连击大师', desc: '10%几率造成两次攻击', type: 'chance', value: 0.1, color: 'text-yellow-400' },
    { id: 'ATK_MULT', name: '战争狂热', desc: '攻击力提升 10%', type: 'stat', value: 0.1, color: 'text-red-400' },
    { id: 'DEF_MULT', name: '钢铁意志', desc: '防御力提升 10%', type: 'stat', value: 0.1, color: 'text-slate-400' },
    { id: 'EXTRA_LOOT', name: '贪婪之手', desc: '获得道具时数量 +1', type: 'loot', value: 1, color: 'text-green-400' },
    { id: 'LIFESTEAL', name: '鲜血渴望', desc: '造成伤害的 5% 转化为生命', type: 'heal', value: 0.05, color: 'text-pink-400' }, // 10 -> 5
    { id: 'KILL_HEAL', name: '灵魂收割', desc: '击败敌人回复 3% 最大生命', type: 'kill_heal', value: 0.03, color: 'text-teal-400' }, // 5 -> 3
    { id: 'GOLD_BONUS', name: '点金手', desc: '金币获取 +10%', type: 'gold', value: 0.1, color: 'text-yellow-300' },
    { id: 'XP_BONUS', name: '博学者', desc: '经验获取 +10%', type: 'xp', value: 0.1, color: 'text-purple-300' },
    { id: 'HEAL_BONUS', name: '生命恩赐', desc: '生命回复量 +10%', type: 'heal_mod', value: 0.1, color: 'text-emerald-300' },
    { id: 'CRIT_RATE', name: '致命节奏', desc: '暴击率 +10%', type: 'chance', value: 0.1, color: 'text-orange-400' },
    { id: 'POTION_MASTER', name: '药剂大师', desc: '药水效果 +10%', type: 'potion_mod', value: 0.1, color: 'text-cyan-400' },
    { id: 'DOUBLE_CAST', name: '双重魔法', desc: '10%几率魔法释放两次', type: 'chance', value: 0.1, color: 'text-indigo-400' }
];

const CHAOS_UPGRADES: Record<string, any> = {
    INIT_ATK: { name: '混沌之刃', desc: '初始攻击力 +1', baseCost: 20, costInc: 10, apply: (p: any, lv: number) => ({ ...p, atk: p.atk + lv }) },
    INIT_DEF: { name: '混沌甲壳', desc: '初始防御力 +1', baseCost: 20, costInc: 10, apply: (p: any, lv: number) => ({ ...p, def: p.def + lv }) },
    INIT_HP: { name: '混沌之心', desc: '初始最大生命 +10', baseCost: 10, costInc: 5, apply: (p: any, lv: number) => ({ ...p, maxHp: p.maxHp + lv * 10, currentHp: p.currentHp + lv * 10 }) },
    INIT_GOLD: { name: '贪婪契约', desc: '初始金币 +30', baseCost: 10, costInc: 5, apply: (p: any, lv: number) => ({ ...p, gold: p.gold + lv * 30 }) },
    INIT_SMALL_POT: { name: '行囊扩容 (小)', desc: '初始小血瓶 +1', baseCost: 15, costInc: 5, apply: (p: any, lv: number) => ({ ...p, inventory: { ...p.inventory, small_potion: p.inventory.small_potion + lv } }) },
    INIT_LARGE_POT: { name: '行囊扩容 (大)', desc: '初始大血瓶 +1', baseCost: 25, costInc: 10, apply: (p: any, lv: number) => ({ ...p, inventory: { ...p.inventory, large_potion: p.inventory.large_potion + lv } }) },
    INIT_STR_POT: { name: '炼金口袋 (力)', desc: '初始力量药水 +1', baseCost: 20, costInc: 10, apply: (p: any, lv: number) => ({ ...p, inventory: { ...p.inventory, str_potion: p.inventory.str_potion + lv } }) },
    INIT_DEF_POT: { name: '炼金口袋 (防)', desc: '初始防御药水 +1', baseCost: 20, costInc: 10, apply: (p: any, lv: number) => ({ ...p, inventory: { ...p.inventory, def_potion: p.inventory.def_potion + lv } }) }
};

const EQUIP_PREFIXES: Record<string, string[]> = {
    white: ['破旧的', '普通的', '训练用', '生锈的', '制式的', '学徒的', '士兵的', '坚固的', '老兵的', '实用的'],
    purple: ['精良的', '锋利的', '附魔的', '勇者的', '无畏的', '神秘的', '光辉的', '暗影的', '血腥的', '守护的'],
    gold: ['传说的', '神器的', '屠龙的', '永恒的', '灭世的', '圣光的', '魔王的', '远古的', '虚空的', '奇迹的']
};
const WEAPON_NAMES = ['铁剑', '战斧', '长枪', '匕首', '法杖'];
const ARMOR_NAMES = ['皮甲', '锁甲', '板甲', '法袍', '斗篷'];

// --- 随机事件 ---
const RANDOM_EVENTS: any[] = [
    { id: 1, type: 'instant', weight: 10, name: '神秘泉水', desc: '你发现了一口发光的泉水。', effect: (p: any) => ({ ...p, currentHp: p.maxHp }), log: '你喝下了泉水，生命值完全恢复了！' },
    { id: 2, type: 'instant', weight: 10, name: '遗失的钱袋', desc: '路边有一个沉甸甸的袋子。', effect: (p: any, floor: number) => ({ ...p, gold: p.gold + 50 * floor }), log: (floor: number) => `你捡到了钱袋，发财了！获得 ${50 * floor} 金币。` },
    { id: 3, type: 'instant', weight: 10, name: '哥布林盗贼', desc: '一个小个子撞了你一下！', effect: (p: any) => ({ ...p, gold: Math.max(0, Math.floor(p.gold * 0.8)) }), log: '可恶！你的金币被偷走了20%！' },
    { id: 4, type: 'instant', weight: 10, name: '女神神像', desc: '一座破旧的神像。', effect: (p: any) => ({ ...p, maxHp: p.maxHp + 20, currentHp: p.currentHp + 20 }), log: '你虔诚地祈祷，最大生命值永久增加了20点。' },
    { id: 5, type: 'instant', weight: 10, name: '诅咒祭坛', desc: '献祭生命以换取力量。', effect: (p: any) => ({ ...p, currentHp: Math.floor(p.currentHp * 0.5), atk: p.atk + 5 }), log: '你献祭了一半生命，攻击力永久增加了5点！' },
    { id: 6, type: 'instant', weight: 10, name: '流浪商人', desc: '既然遇到了，就送你个见面礼吧。', effect: (p: any, floor: number) => ({ ...p, inventory: { ...p.inventory, large_potion: p.inventory.large_potion + floor } }), log: (floor: number) => `商人塞给你 ${floor} 个大血瓶就走了。` },
    { id: 7, type: 'instant', weight: 10, name: '捕兽夹', desc: '小心脚下！', effect: (p: any) => ({ ...p, currentHp: Math.max(1, p.currentHp - 30) }), log: '啊！你踩中了陷阱，受到了30点伤害。' },
    { id: 8, type: 'instant', weight: 10, name: '幸运金币', desc: '地上闪闪发光。', effect: (p: any, floor: number) => ({ ...p, gold: p.gold + 100 * floor }), log: (floor: number) => `是幸运金币！获得 ${100 * floor} 金币。` },
    { id: 9, type: 'instant', weight: 10, name: '磨刀石', desc: '一块上好的磨刀石。', effect: (p: any, floor: number) => ({ ...p, atk: p.atk + 2 * floor }), log: (floor: number) => `你打磨了武器，攻击力永久+${2 * floor}。` },
    { id: 10, type: 'instant', weight: 10, name: '陈旧的护符', desc: '似乎残留着微弱的魔力。', effect: (p: any, floor: number) => ({ ...p, def: p.def + 2 * floor }), log: (floor: number) => `你佩戴了护符，防御力永久+${2 * floor}。` },
    { id: 11, type: 'loot_equip', weight: 8, name: '被遗忘的兵器库', desc: '你发现了一个积满灰尘的武器架。', log: '你发现了一件装备！' },
    { id: 12, type: 'level_up', weight: 5, name: '顿悟时刻', desc: '在战斗的间隙，你突然领悟了新的战技。', log: (floor: number) => `你感觉力量涌了上来！连续提升了 ${floor} 级！` },
    { id: 13, type: 'get_passive', weight: 2, name: '灵魂回响', desc: '空气中回荡着古老的低语，赋予你新的力量。', log: '你获得了一个新的天赋技能！' },
    { id: 14, type: 'shop', weight: 8, name: '神秘黑市', desc: '一个神秘的入口出现在墙角。', log: '你发现了神秘商店！' },
    { id: 15, type: 'loot_skill', weight: 6, name: '古老图书馆', desc: '你在一堆废墟中发现了一本散发着光芒的书籍。', log: '你发现了一本技能书！' }
];

// --- 视觉组件定义 ---

// 气泡组件
const SpeechBubble = ({ text, type, isRight }: { text: string; type: string; isRight: boolean }) => (
    <div className={`absolute z-50 ${isRight ? '-right-4' : '-left-4'} bottom-[95%] mb-2 animate-in zoom-in slide-in-from-bottom-2 duration-300 pointer-events-none filter drop-shadow-lg`}>
        <div className={`relative px-4 py-2.5 rounded-2xl text-xs font-bold shadow-xl border-2 max-w-[160px] 
            ${type === 'enemy' ? 'bg-slate-800 text-slate-100 border-rose-500/30' : 'bg-white text-slate-900 border-white'}
        `}>
            {text}
            <div className={`absolute -bottom-2 w-4 h-4 rotate-45 border-b-2 border-r-2 
                ${isRight ? 'right-6' : 'left-6'}
                ${type === 'enemy' ? 'bg-slate-800 border-rose-500/30' : 'bg-white border-white'}
            `}></div>
        </div>
    </div>
);

const RenderLog = ({ logs, logsEndRef }: { logs: any[]; logsEndRef: any }) => (
  <div className="flex-1 min-h-0 relative bg-slate-900/50 rounded-xl overflow-hidden border border-white/5 shadow-inner">
    <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-slate-900/80 to-transparent z-10 pointer-events-none"></div>
    <div className="h-full overflow-y-auto p-4 text-xs sm:text-sm font-mono leading-relaxed custom-scrollbar space-y-1.5">
        {logs.length === 0 && <div className="text-slate-500 text-center mt-12 animate-pulse">... 等待战斗 ...</div>}
        {logs.map((log) => (
        <div key={log.id} className={`break-words ${
            log.type === 'error' ? 'text-red-400 font-bold bg-red-900/10 px-2 py-1 rounded' : 
            log.type === 'success' ? 'text-emerald-400' : 
            log.type === 'warning' ? 'text-amber-400' : 
            log.type === 'system' ? 'text-cyan-300 font-bold border-b border-cyan-500/20 pb-1 mt-3 mb-1' : 'text-slate-300'
        }`}>
            {log.type === 'system' ? '' : <span className="opacity-30 mr-2">›</span>}{log.text}
        </div>
        ))}
        <div ref={logsEndRef} />
    </div>
  </div>
);

const StatBar = ({ icon: Icon, label, value, max, color, isXp }: { icon: any; label: string; value: number; max: number; color: string; isXp?: boolean }) => (
  <div className="mb-2">
    <div className="flex justify-between items-end mb-1 px-0.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Icon size={12} className={color} />
            {label}
        </div>
        <div className="text-[10px] text-slate-400 font-mono tracking-tight">
            <span className="text-white">{value}</span>
            {max && <span className="opacity-50">/{max}</span>}
        </div>
    </div>
    <div className="h-2 bg-slate-800 rounded-full overflow-hidden relative shadow-inner ring-1 ring-white/5">
      <div 
        className={`h-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(0,0,0,0.5)] ${
            isXp ? 'bg-gradient-to-r from-amber-600 to-amber-300' : 
            label === 'HP' ? 'bg-gradient-to-r from-red-700 via-red-500 to-rose-400' : 'bg-blue-600'
        }`} 
        style={{ width: `${max ? (value / max) * 100 : 100}%` }}
      />
    </div>
  </div>
);

const BossSkillBadge = ({ floor }: { floor: number }) => {
    const skills = [
        { floor: 5, icon: Zap, color: 'text-yellow-400', name: '连击', desc: '30% 几率造成 150% 伤害' },
        { floor: 10, icon: HeartPulse, color: 'text-emerald-400', name: '圣光', desc: '生命低于30%时恢复生命' },
        { floor: 15, icon: MicOff, color: 'text-purple-400', name: '沉默', desc: '封印玩家技能 3 回合' },
        { floor: 20, icon: Lock, color: 'text-amber-400', name: '束缚', desc: '封印玩家普攻 3 回合' },
        { floor: 25, icon: RefreshCcw, color: 'text-rose-500', name: '重生', desc: '死亡后复活一次' },
        { floor: 45, icon: Activity, color: 'text-red-600', name: '狂暴', desc: '全属性大幅随层数提升' },
    ];

    return (
        <div className="flex gap-1 mt-1 justify-center flex-wrap">
            {skills.map((s, i) => {
                if (floor >= s.floor) {
                    return (
                        <div key={i} className={`p-1 rounded bg-black/40 border border-white/10 ${s.color} cursor-help`} title={`${s.name}: ${s.desc}`}>
                            <s.icon size={12} />
                        </div>
                    )
                }
                return null;
            })}
        </div>
    )
}

const MonsterVisual = ({ name, isBoss, dialogue, status, passives, floor, damageNumbers }: any) => {
  let config = { icon: Skull, color: "text-slate-400", bgGradient: "from-slate-800 to-slate-900", glow: "shadow-slate-900/50" };

  if (name.includes('史莱姆')) { config = { icon: Droplet, color: "text-emerald-400", bgGradient: "from-emerald-900/30 to-slate-900", glow: "shadow-emerald-500/20" }; } 
  else if (name.includes('龙')) { config = { icon: Flame, color: "text-rose-500", bgGradient: "from-rose-900/40 to-slate-900", glow: "shadow-rose-500/20" }; } 
  else if (name.includes('蝙蝠') || name.includes('幽灵')) { config = { icon: Ghost, color: "text-purple-400", bgGradient: "from-purple-900/40 to-slate-900", glow: "shadow-purple-500/20" }; } 
  else if (name.includes('狼') || name.includes('猪')) { config = { icon: Moon, color: "text-amber-500", bgGradient: "from-amber-900/20 to-slate-900", glow: "shadow-amber-500/20" }; } 
  else if (name.includes('骑士') || name.includes('守卫') || name.includes('骷髅')) { config = { icon: Shield, color: "text-blue-400", bgGradient: "from-blue-900/30 to-slate-900", glow: "shadow-blue-500/20" }; } 
  else if (name.includes('哥布林') || name.includes('强盗')) { config = { icon: Sword, color: "text-orange-400", bgGradient: "from-orange-900/20 to-slate-900", glow: "shadow-orange-500/20" }; }

  const Icon = config.icon;

  return (
    <div className="relative mb-4 group w-full">
       {/* 伤害飘字容器 (怪物) */}
       <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center overflow-visible">
           {damageNumbers.filter((n: any) => n.target !== 'player').map((num: any) => (
               <div 
                   key={num.id} 
                   className={`absolute font-black drop-shadow-[0_4px_4px_rgba(0,0,0,1)] damage-popup select-none whitespace-nowrap
                       ${num.type === 'crit' ? 'text-red-500 text-7xl z-50' : 
                         num.type === 'heal' ? 'text-green-400 text-5xl z-40' : 
                         num.type === 'magic' ? 'text-purple-300 text-5xl z-40' : 
                         num.type === 'burn' ? 'text-orange-500 text-4xl z-30' : 
                         num.type === 'gold' ? 'text-yellow-300 text-5xl z-40' :
                         num.type === 'phys' ? 'text-amber-200 text-5xl z-40' :
                         'text-white text-5xl z-30'}
                   `}
                   style={{ 
                       transform: `translate(${num.offsetX}px, ${num.offsetY}px)`,
                       left: '50%',
                       top: '40%'
                   }}
               >
                   {num.value}
               </div>
           ))}
       </div>

       {dialogue && dialogue.source === 'enemy' && (
           <SpeechBubble text={dialogue.text} type="enemy" isRight={false} />
       )}
       <div className={`w-full h-44 rounded-2xl overflow-hidden border border-white/5 relative bg-gradient-to-b ${config.bgGradient} flex items-center justify-center shadow-2xl ${config.glow} transition-all duration-500`}>
           <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
           <div className={`absolute top-0 inset-x-0 h-2/3 bg-gradient-to-b ${config.color.replace('text-', 'bg-')}/10 blur-2xl -z-0`}></div>
           <Icon strokeWidth={1.5} size={96} className={`${config.color} drop-shadow-[0_0_25px_rgba(0,0,0,0.6)] transform transition-all duration-700 ease-in-out group-hover:scale-110 group-hover:-translate-y-2 ${isBoss ? 'animate-pulse' : ''}`} />
           
           {isBoss && (
             <div className="absolute top-2 w-full flex flex-col items-center z-20">
                <div className="flex items-center gap-1 px-2.5 py-1 bg-rose-600/90 backdrop-blur-sm text-white text-[10px] font-black tracking-widest rounded-lg shadow-lg border border-rose-400/50">
                    <Skull size={10} /> BOSS
                </div>
                <BossSkillBadge floor={floor} />
             </div>
           )}

           {/* Updated Elite Mob Passives Display */}
           {!isBoss && passives && passives.length > 0 && (
               <div className="absolute top-2 w-full flex flex-col items-center z-20 gap-1">
                   <div className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-widest rounded border border-amber-500/40 shadow-sm backdrop-blur-sm cursor-help" title="精英怪掉落率：\n34% 道具\n33% 装备\n33% 技能书">
                       ELITE ENEMY
                   </div>
                   <div className="flex justify-center gap-1">
                       {passives.map((p: string, i: number) => {
                           const info = MONSTER_PASSIVES_DATA[p];
                           if (!info) return null;
                           return (
                               <div key={i} className={`px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border backdrop-blur-md cursor-help flex items-center gap-1 ${info.bg} ${info.color} ${info.border}`} title={`${info.name}: ${info.desc}`}>
                                   {p === 'CRIT' && <Zap size={8} />}
                                   {p === 'VAMP' && <HeartPulse size={8} />}
                                   {p === 'PIERCE' && <ArrowDown size={8} />}
                                   {p === 'HARD' && <Shield size={8} />}
                                   {info.name}
                               </div>
                           );
                       })}
                   </div>
               </div>
           )}
           
           <div className="absolute bottom-2 left-2 flex gap-1">
               {status?.burn && <div className="bg-orange-500/20 text-orange-400 text-[10px] px-1.5 py-0.5 rounded border border-orange-500/30 flex items-center gap-1"><Flame size={10} /> {status.burn.turns}</div>}
               {status?.freeze && <div className="bg-cyan-500/20 text-cyan-400 text-[10px] px-1.5 py-0.5 rounded border border-cyan-500/30 flex items-center gap-1"><Zap size={10} /> {status.freeze.turns}</div>}
           </div>

           <div className="absolute bottom-0 inset-x-0 h-1/3 bg-gradient-to-t from-slate-950/80 to-transparent"></div>
       </div>
    </div>
  );
};

const CompanionVisual = ({ color }: { color: string }) => {
  return (
    <div className="w-32 h-32 mx-auto relative mb-6">
      <div className="absolute inset-0 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 border-4 border-slate-600 overflow-hidden shadow-2xl">
         <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundColor: color }}></div>
         <svg viewBox="0 0 100 100" className="w-full h-full absolute bottom-0 drop-shadow-lg">
            <path d="M20,100 Q50,70 80,100" fill={color} />
            <rect x="45" y="60" width="10" height="20" fill="#fca5a5" />
            <circle cx="50" cy="50" r="22" fill="#fecaca" />
            <path d="M25,50 Q10,80 20,100 M75,50 Q90,80 80,100" fill={color} stroke="none" />
            <path d="M20,50 Q50,10 80,50 Q85,30 50,20 Q15,30 20,50" fill={color} />
            <circle cx="42" cy="52" r="2" fill="#1f2937" />
            <circle cx="58" cy="52" r="2" fill="#1f2937" />
            <path d="M47,60 Q50,63 53,60" fill="none" stroke="#be123c" strokeWidth="1" />
         </svg>
      </div>
      <div className="absolute -top-2 -right-2 text-yellow-300 animate-spin-slow drop-shadow-[0_0_10px_rgba(253,224,71,0.5)]">
        <Star size={28} fill="currentColor" />
      </div>
    </div>
  );
};

// --- 工具函数 ---
const generateEquipment = (floor: number, guaranteedRarity: string | null = null, forcedType: string | null = null, disableEnhance = false) => {
    const type = forcedType ? forcedType : (Math.random() < 0.5 ? 'weapon' : 'armor');
    const baseNames = type === 'weapon' ? WEAPON_NAMES : ARMOR_NAMES;
    let rarity = 'white';
    if (guaranteedRarity) { rarity = guaranteedRarity; } else {
        const rand = Math.random();
        const goldChance = Math.min(0.4, 0.05 + floor * 0.01); 
        const purpleChance = Math.min(0.5, 0.15 + floor * 0.02); 
        if (rand < goldChance) rarity = 'gold'; else if (rand < goldChance + purpleChance) rarity = 'purple';
    }
    const prefix = EQUIP_PREFIXES[rarity][Math.floor(Math.random() * EQUIP_PREFIXES[rarity].length)];
    const baseName = baseNames[Math.floor(Math.random() * baseNames.length)];
    const name = `${prefix}${baseName}`;
    let statVal = 0; let passives: any[] = [];
    const baseVal = Math.floor(floor * 1.5) + 2;
    let enhanceLevel = 0;
    if (!disableEnhance) { enhanceLevel = Math.floor(Math.random() * (floor + 1)); }
    statVal += enhanceLevel * 5;
    const availablePassives = PASSIVE_SKILLS.filter(p => { if (p.id === 'POTION_MASTER' && type !== 'armor') return false; return true; });
    if (rarity === 'white') { statVal += baseVal + Math.floor(Math.random() * 3); } 
    else if (rarity === 'purple') { statVal += Math.floor(baseVal * 1.5) + Math.floor(Math.random() * 5); passives.push(availablePassives[Math.floor(Math.random() * availablePassives.length)]); } 
    else { statVal += Math.floor(baseVal * 2.5) + Math.floor(Math.random() * 8); passives.push(availablePassives[Math.floor(Math.random() * availablePassives.length)]); let p2 = availablePassives[Math.floor(Math.random() * availablePassives.length)]; while (p2.id === passives[0].id) { p2 = availablePassives[Math.floor(Math.random() * availablePassives.length)]; } passives.push(p2); }
    return { id: Math.random().toString(36).substr(2, 9), name, type, rarity, stat: type === 'weapon' ? 'atk' : 'def', value: statVal, passives, enhanceLevel: enhanceLevel };
};

const generateSkillBook = (floor: number) => {
    const skillKeys = Object.keys(SKILLS);
    const key = skillKeys[Math.floor(Math.random() * skillKeys.length)];
    let level = 1;
    if (Math.random() < 0.2 + (floor * 0.01)) { 
         const maxBonus = Math.floor(floor / 5);
         if (maxBonus > 0) {
             level += Math.floor(Math.random() * (maxBonus + 1));
         }
    }
    return { ...SKILLS[key], level };
};

const generateEnemy = (floor: number, subFloor: number) => {
  const isBoss = subFloor === 10;
  const levelFactor = (floor - 1) * 10 + subFloor;
  let hpMultiplier = isBoss ? 5 : 1.5;
  let statMultiplier = isBoss ? 1.5 : 1.2;
  
  if (floor > 45 && isBoss) {
      const scale = Math.floor((floor - 40) / 5);
      hpMultiplier += scale * 1.0;
      statMultiplier += scale * 0.2;
  }

  const baseHp = 50 + (levelFactor * 8);
  const baseAtk = 8 + (levelFactor * 2);
  const template = isBoss 
    ? BOSS_TYPES[Math.floor(Math.random() * BOSS_TYPES.length)]
    : ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];

  // 普通怪物词条逻辑
  let passives: any[] = [];
  if (!isBoss && floor >= 5) {
      const chance = Math.min(0.5, 0.1 + (floor * 0.01));
      if (Math.random() < chance) {
          const pool = ['CRIT', 'VAMP'];
          if (floor >= 15) pool.push('PIERCE');
          if (floor >= 25) pool.push('HARD');
          passives.push(pool[Math.floor(Math.random() * pool.length)]);
      }
  }

  return {
    ...template,
    name: isBoss ? `[BOSS] ${template.name}` : template.name,
    maxHp: Math.floor(baseHp * hpMultiplier),
    currentHp: Math.floor(baseHp * hpMultiplier),
    atk: Math.floor(baseAtk * statMultiplier),
    isBoss: isBoss,
    charge: isBoss ? { isCharging: false, turnsLeft: 0, maxTurns: 0, totalDefBonus: 0 } : null,
    status: { burn: null, freeze: null },
    revived: false, 
    stolen: false,
    passives: passives
  };
};

const calculateXpAndLevel = (currentPlayer: any, xpGain: number) => {
    let { level, currentXp, maxXp, atk, def, maxHp, currentHp } = currentPlayer;
    const xpBonus = 1 + (currentPlayer.passives['XP_BONUS'] || 0);
    let newXp = currentXp + Math.floor(xpGain * xpBonus);
    let leveledUp = false;
    let statChanges: any[] = [];
    while (newXp >= maxXp) {
        newXp -= maxXp; level++; maxXp = Math.floor(maxXp * 1.3); 
        
        // 属性成长随等级提升：等级越高，增加的属性越多
        // 基础值 + 成长系数
        const atkGain = Math.floor(Math.random() * 3) + 2 + Math.floor(level * 0.5); 
        const defGain = Math.floor(Math.random() * 3) + 2 + Math.floor(level * 0.5); 
        const hpGain = Math.floor(Math.random() * 15) + 15 + (level * 4);
        
        atk += atkGain; def += defGain; maxHp += hpGain; currentHp += hpGain;
        leveledUp = true; statChanges.push({ atk: atkGain, def: defGain, hp: hpGain, lvl: level });
    }
    return { newState: { ...currentPlayer, level, currentXp: newXp, maxXp, atk, def, maxHp, currentHp }, leveledUp, statChanges };
};

const getEffectiveStats = (player: any) => {
    let baseAtk = player.atk; let baseDef = player.def;
    if (player.equipment.weapon) baseAtk += player.equipment.weapon.value;
    if (player.equipment.armor) baseDef += player.equipment.armor.value;
    let atkMult = 1 + (player.passives['ATK_MULT'] || 0);
    let defMult = 1 + (player.passives['DEF_MULT'] || 0);
    const potionBonus = 1 + (player.passives['POTION_MASTER'] || 0);
    if (player.activeBuffs && player.activeBuffs.atk > 0) atkMult += (0.2 + potionBonus);
    if (player.activeBuffs && player.activeBuffs.def > 0) defMult += (0.2 + potionBonus);
    if (player.status.strBuff) atkMult += player.status.strBuff.val; // 技能BUFF
    if (player.status.charging) defMult += 0.5; // 蓄力BUFF
    return { atk: Math.floor(baseAtk * atkMult), def: Math.floor(baseDef * defMult) };
};

const calculateAllPassives = (player: any) => {
    let combinedPassives: Record<string, number> = { ...player.companionPassives };
    [player.equipment.weapon, player.equipment.armor].forEach(item => { if (item && item.passives) item.passives.forEach((p: any) => { combinedPassives[p.id] = (combinedPassives[p.id] || 0) + p.value; }); });
    return combinedPassives;
};

const calculateLifestealAmount = (baseAmount: number, player: any) => { const healBonus = 1 + (player.passives['HEAL_BONUS'] || 0); return Math.floor(baseAmount * healBonus); };
const getRandomDialogue = (type: string) => { const list = MONSTER_QUOTES[type]; if (!list || list.length === 0) return "..."; return list[Math.floor(Math.random() * list.length)]; };
const getBossChargeDialogue = (type: string) => { const list = BOSS_CHARGE_QUOTES[type]; if (!list || list.length === 0) return "积蓄力量..."; return list[Math.floor(Math.random() * list.length)]; };
const getCompanionDialogue = (role: string) => { const list = COMPANION_QUOTES[role]; if (!list || list.length === 0) return "加油！"; return list[Math.floor(Math.random() * list.length)]; };

// --- 异步等待辅助函数 ---
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default function App() {
  const [gameState, setGameState] = useState('MENU'); 
  const [chaosPower, setChaosPower] = useState(0);
  const [metaUpgrades, setMetaUpgrades] = useState<Record<string, number>>({});
  const [player, setPlayer] = useState({
    level: 1, currentXp: 0, maxXp: 20, maxHp: 200, currentHp: 200, atk: 15, def: 10, gold: 0,
    inventory: { small_potion: 3, large_potion: 1, str_potion: 1, def_potion: 1 } as Record<string, number>,
    companions: [] as any[], equipment: { weapon: null as any, armor: null as any }, companionPassives: {} as Record<string, number>, passives: {} as Record<string, number>, activeBuffs: { atk: 0, def: 0 },
    skills: [] as any[], // { id, level, currentCooldown }
    status: { charging: 0, chargeDmgMult: 0, regen: null as any, strBuff: null as any, doubleItem: false, silenced: 0, rooted: 0 },
    isAnimating: false // 新增动画锁状态
  });
  const [floor, setFloor] = useState(1);
  const [subFloor, setSubFloor] = useState(1);
  const [enemy, setEnemy] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loot, setLoot] = useState<any>(null); 
  const [shopItems, setShopItems] = useState<any[]>([]);
  const [refreshCost, setRefreshCost] = useState(10); 
  const [randomEvent, setRandomEvent] = useState<any>(null);
  const [newCompanion, setNewCompanion] = useState<any>(null);
  const [isDefending, setIsDefending] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null); 
  const [showCompanions, setShowCompanions] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeDialogue, setActiveDialogue] = useState<{source: string, text: string} | null>(null);
  const [pendingSkill, setPendingSkill] = useState<any>(null); 
  const [damageNumbers, setDamageNumbers] = useState<any[]>([]);
  
  // 新增：难度系统状态
  const [unlockedDifficultyIndex, setUnlockedDifficultyIndex] = useState(0); // 默认只解锁简单(0)
  const [selectedDifficultyIndex, setSelectedDifficultyIndex] = useState(0);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef(player); 
  // 增加 enemyRef，确保异步函数能获取最新的敌人状态
  const enemyRef = useRef(enemy);

  useEffect(() => { playerRef.current = player; }, [player]);
  useEffect(() => { enemyRef.current = enemy; }, [enemy]);
  useEffect(() => { setPlayer(prev => ({ ...prev, passives: calculateAllPassives(prev) })); }, [player.companions, player.equipment]);
  useEffect(() => { logsEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [logs]);
  useEffect(() => { if (activeTooltip) { const timer = setTimeout(() => { setActiveTooltip(null); }, 2000); return () => clearTimeout(timer); } }, [activeTooltip]);
  useEffect(() => { if (activeDialogue) { const timer = setTimeout(() => { setActiveDialogue(null); }, 3000); return () => clearTimeout(timer); } }, [activeDialogue]);

  const showDialogue = (source: string, text: string) => { setActiveDialogue({ source, text }); };
  const addLog = (text: string, type = 'info') => { const id = Date.now().toString(36) + Math.random().toString(36).substr(2); setLogs(prev => [...prev, { text, type, id }]); };
  const toggleMute = () => { setIsMuted(prev => !prev); AudioEngine.toggleMute(); };

  // --- 触发伤害数字函数 (增加 target 参数, 默认为 'enemy') ---
  const triggerDamageNumber = (value: number | string, type = 'normal', target = 'enemy') => {
      const id = Math.random().toString(36).substr(2, 9);
      const offsetX = Math.floor(Math.random() * 60) - 30; // 随机 X 轴偏移 -30 到 30
      const offsetY = Math.floor(Math.random() * 40) - 20; // 随机 Y 轴偏移 -20 到 20
      
      setDamageNumbers(prev => [...prev, { id, value, type, target, offsetX, offsetY }]);
      
      // 800ms 后移除
      setTimeout(() => {
          setDamageNumbers(prev => prev.filter(n => n.id !== id));
      }, 800);
  };

  // --- Helper Functions defined INSIDE App to ensure scope ---

  const generateShop = (resetCost = true) => {
      if (resetCost) setRefreshCost(10);
      const shop = [];
      const itemKeys = Object.keys(ITEMS);
      // 3 items
      for(let i=0; i<3; i++) { const k = itemKeys[Math.floor(Math.random() * itemKeys.length)]; shop.push({ type: 'item', data: ITEMS[k], id: `item_${i}_${Date.now()}` }); }
      
      // 3 skills (User requested 3)
      for(let i=0; i<3; i++) {
          const book = generateSkillBook(floor);
          book.price = 100 * floor * book.level; 
          shop.push({ type: 'skill_book', data: book, id: `skill_${i}_${Date.now()}` });
      }

      // 3 equipment (User requested 3)
      for(let i=0; i<3; i++) {
          const type = Math.random() < 0.5 ? 'weapon' : 'armor';
          const equip = generateEquipment(floor, null, type) as any;
          let price = Math.floor(50 * floor * (equip.rarity === 'purple' ? 2 : equip.rarity === 'gold' ? 5 : 1) * (1 + 0.2 * equip.enhanceLevel));
          equip.price = price;
          shop.push({ type: 'equipment', data: equip, id: `equip_${i}_${Date.now()}` });
      }

      setShopItems(shop);
  };

  const refreshShop = () => { if (player.gold >= refreshCost) { setPlayer(prev => ({ ...prev, gold: prev.gold - refreshCost })); const currentCost = refreshCost; generateShop(false); setRefreshCost(Math.floor(currentCost * 2)); addLog(`花费 ${currentCost} 金币刷新了商店`, 'success'); AudioEngine.playSFX('buy'); } else { addLog(`金币不足！需要 ${refreshCost} 金币`, 'error'); } };
  const buyUpgrade = (key: string) => { const upgrade = CHAOS_UPGRADES[key]; const currentLevel = metaUpgrades[key] || 0; const cost = upgrade.baseCost + (currentLevel * upgrade.costInc); if (chaosPower >= cost) { setChaosPower(p => p - cost); setMetaUpgrades(prev => ({ ...prev, [key]: currentLevel + 1 })); AudioEngine.playSFX('levelup'); } };

  const startGame = () => {
    AudioEngine.init(); AudioEngine.playSFX('equip');
    let initialPlayer = { level: 1, currentXp: 0, maxXp: 20, maxHp: 200, currentHp: 200, atk: 15, def: 10, gold: 0, inventory: { small_potion: 3, large_potion: 1, str_potion: 1, def_potion: 1 } as Record<string, number>, companions: [], equipment: { weapon: null, armor: null }, companionPassives: {}, passives: {}, activeBuffs: { atk: 0, def: 0 }, skills: [], status: { charging: 0, chargeDmgMult: 0, regen: null, strBuff: null, doubleItem: false, silenced: 0, rooted: 0 }, isAnimating: false };
    Object.keys(CHAOS_UPGRADES).forEach(key => { const level = metaUpgrades[key] || 0; if (level > 0) initialPlayer = CHAOS_UPGRADES[key].apply(initialPlayer, level); });
    setPlayer(initialPlayer); setFloor(1); setSubFloor(1); setLogs([]);
    
    // 显示选择的难度
    const mode = DIFFICULTY_MODES[selectedDifficultyIndex];
    addLog(`欢迎来到无限魔塔 - ${mode.name}模式。勇士，开始你的征程吧！`, 'system');
    startCombat(1, 1);
  };

  const startCombat = (f: number, s: number) => {
    const newEnemy = generateEnemy(f, s);
    setEnemy(newEnemy); setGameState('COMBAT'); setIsDefending(false); setActiveDialogue(null); 
    setPlayer(prev => ({ 
        ...prev, 
        skills: prev.skills.map(s => ({ ...s, currentCooldown: 0 })),
        status: { charging: 0, chargeDmgMult: 0, regen: null, strBuff: null, doubleItem: false, silenced: 0, rooted: 0 },
        isAnimating: false
    }));
    addLog(`第 ${f} 层 - 关卡 ${s}/10`, 'system'); addLog(`遭遇了 ${newEnemy.name} (HP: ${newEnemy.maxHp}, ATK: ${newEnemy.atk})`, 'warning');
    if (newEnemy.isBoss) { setTimeout(() => showDialogue('enemy', getRandomDialogue(newEnemy.type)), 500); } else if (Math.random() < 0.3) { setTimeout(() => showDialogue('enemy', getRandomDialogue(newEnemy.type)), 500); }
  };

  const generateLoot = () => {
    // 战利品掉落逻辑：34% 道具, 33% 装备, 33% 技能书
    const rand = Math.random();
    let lootItem = {};

    if (rand < 0.33) {
        // 33% 掉落装备
        const equip = generateEquipment(floor, null, null, true);
        lootItem = { type: 'equipment', item: equip };
    } 
    else if (rand < 0.66) {
        // 33% 掉落技能书
        const book = generateSkillBook(floor);
        lootItem = { type: 'skill_book', skill: book };
    } 
    else {
        // 34% 掉落道具 (0.66 to 1.00)
        // 内部再随机具体道具类型
        const itemRand = Math.random();
        
        if (itemRand < 0.3) {
            lootItem = { type: 'item', item: ITEMS.SMALL_POTION, count: 1 };
        } else if (itemRand < 0.5) {
            lootItem = { type: 'item', item: ITEMS.LARGE_POTION, count: 1 };
        } else if (itemRand < 0.7) {
            lootItem = { type: 'item', item: ITEMS.STR_POTION, count: 1 };
        } else if (itemRand < 0.9) {
            lootItem = { type: 'item', item: ITEMS.DEF_POTION, count: 1 };
        } else {
             // 10% 几率掉落永久属性 (在道具类别内)
             if (Math.random() < 0.5) {
                 lootItem = { type: 'stat', stat: 'hp', value: Math.floor(Math.random() * 5) + 5, name: '生命精华' };
             } else {
                 lootItem = { type: 'stat', stat: 'atk', value: 1, name: '力量之尘' };
             }
        }
    }
    
    setLoot(lootItem);
  };

  const generateCompanion = () => { const name = COMPANION_NAMES[Math.floor(Math.random() * COMPANION_NAMES.length)]; const titleData = COMPANION_TITLES[Math.floor(Math.random() * COMPANION_TITLES.length)]; const passive = PASSIVE_SKILLS[Math.floor(Math.random() * PASSIVE_SKILLS.length)]; const color = COLORS[Math.floor(Math.random() * COLORS.length)]; const companion = { name: `${titleData.title} ${name}`, title: titleData.title, color: color, passive: passive, role: titleData.role }; setNewCompanion(companion); };

  const nextLevel = () => { if (Math.random() < 0.05) { const totalWeight = RANDOM_EVENTS.reduce((acc, evt) => acc + (evt.weight || 10), 0); let randomNum = Math.random() * totalWeight; let selectedEvent = RANDOM_EVENTS[0]; for (const evt of RANDOM_EVENTS) { randomNum -= (evt.weight || 10); if (randomNum <= 0) { selectedEvent = evt; break; } } if (selectedEvent.type === 'loot_equip') { const equip = generateEquipment(floor); setLoot({ type: 'equipment', item: equip }); setGameState('LOOT'); addLog(selectedEvent.desc, 'info'); return; } else if (selectedEvent.type === 'shop') { generateShop(true); setGameState('SHOP'); addLog(selectedEvent.desc, 'info'); return; } else if (selectedEvent.type === 'level_up') { setRandomEvent({ ...selectedEvent, effect: (p: any) => { let tempState = { ...p }; for(let i=0; i<floor; i++) { const { newState } = calculateXpAndLevel({ ...tempState, currentXp: tempState.maxXp }, 0); tempState = newState; } return tempState; }, log: (floor: number) => `你感觉力量涌了上来！连续提升了 ${floor} 级！` }); setGameState('EVENT'); return; } else if (selectedEvent.type === 'get_passive') { const passive = PASSIVE_SKILLS[Math.floor(Math.random() * PASSIVE_SKILLS.length)]; setRandomEvent({ ...selectedEvent, desc: `你获得了天赋：${passive.name} (${passive.desc})`, effect: (p: any) => ({ ...p, companionPassives: { ...p.companionPassives, [passive.id]: ((p.companionPassives[passive.id] as number) || 0) + (passive.value as number) } }) }); setGameState('EVENT'); return; } else if (selectedEvent.type === 'loot_skill') { const book = generateSkillBook(floor); setLoot({ type: 'skill_book', skill: book }); setGameState('LOOT'); addLog(selectedEvent.desc, 'info'); return; } setRandomEvent(selectedEvent); setGameState('EVENT'); return; } if (subFloor >= 10) { setFloor(prev => prev + 1); setSubFloor(1); setTimeout(() => startCombat(floor + 1, 1), 0); } else { setSubFloor(prev => prev + 1); setTimeout(() => startCombat(floor, subFloor + 1), 0); } };

  const handleGameClear = () => {
      const mode = DIFFICULTY_MODES[selectedDifficultyIndex];
      const nextModeIndex = selectedDifficultyIndex + 1;
      
      // 获得混沌之力奖励
      setChaosPower(prev => prev + mode.reward);
      
      // 解锁下一个难度
      let unlockedNew = false;
      if (selectedDifficultyIndex === unlockedDifficultyIndex && nextModeIndex < DIFFICULTY_MODES.length) {
          setUnlockedDifficultyIndex(nextModeIndex);
          unlockedNew = true;
      }
      
      setGameState('GAME_WIN');
      AudioEngine.playSFX('win');
      addLog(`🎉 恭喜通关 ${mode.name} 难度！获得 ${mode.reward} 混沌之力！`, 'success');
      if (unlockedNew) {
          addLog(`🔓 新难度解锁：${DIFFICULTY_MODES[nextModeIndex].name}！`, 'warning');
      }
  };

  const processRewardsAndNext = (lootCallback?: (prev: any) => any) => {
      const xpGain = 25 + (floor * 5) + (subFloor * 3);
      addLog(`获得 ${xpGain} 点经验值`, 'info');
      setPlayer(prev => {
          let stateAfterLoot = lootCallback ? lootCallback(prev) : prev;
          const { newState, statChanges } = calculateXpAndLevel(stateAfterLoot, xpGain);
          statChanges.forEach(change => { setTimeout(() => { addLog(`✨ 恭喜升级！等级提升至 ${change.lvl}`, 'success'); addLog(`💪 力量涌动：HP+${change.hp}, 攻击+${change.atk}, 防御+${change.def}`, 'success'); AudioEngine.playSFX('levelup'); }, 100); });
          return newState;
      });
      
      // 检查难度通关条件
      const currentMode = DIFFICULTY_MODES[selectedDifficultyIndex];
      if (enemy && enemy.isBoss && floor >= currentMode.maxFloor) {
          // 当前难度通关
          // 如果还有战利品或替换技能，先处理完这些逻辑，最后再显示胜利界面
          // 这里为了简化流程，若是在 loot 界面或者 skill_replace 界面点击确认后，
          // 会再次进入这里，此时直接结算胜利。
          
          if (gameState === 'LOOT' || gameState === 'SKILL_REPLACE') {
              // 依然先触发伙伴奖励，更有仪式感，伙伴奖励结束后再结算通关
              setGameState('REWARD_GIRL');
              generateCompanion();
          } else if (gameState === 'REWARD_GIRL') {
              // 伙伴领取完毕，通关结算
              handleGameClear();
          } else {
              // 如果没有战利品环节直接跳到这里(理论上boss必掉)，或者其他情况
              handleGameClear();
          }
          return;
      }

      // 修复逻辑：增加对 SKILL_REPLACE 状态的检查
      // 确保在技能栏满并进行替换/回收操作后，依然能正确进入 BOSS 奖励流程
      if (enemy && enemy.isBoss && (gameState === 'LOOT' || gameState === 'SKILL_REPLACE')) { 
          setGameState('REWARD_GIRL'); 
          generateCompanion(); 
      } 
      else if (gameState === 'REWARD_GIRL') { 
          setGameState('SHOP'); 
          generateShop(true); 
      } 
      else { 
          nextLevel(); 
      }
  };

  const handleVictory = () => {
    const isBossFight = subFloor === 10;
    const chaosGain = isBossFight ? 5 + (floor * 5) : 1 + Math.floor(floor * 0.5);
    setChaosPower(p => p + chaosGain);
    const goldBonus = 1 + (player.passives['GOLD_BONUS'] || 0);
    const baseGold = isBossFight ? (100 * floor) : (Math.floor(Math.random() * 10) + 1) * floor;
    const actualGold = Math.floor(baseGold * goldBonus);
    setPlayer(prev => {
        let newState = { ...prev, gold: prev.gold + actualGold };
        if (prev.passives['KILL_HEAL'] > 0) { const healAmt = Math.floor(prev.maxHp * prev.passives['KILL_HEAL']); const healBonus = 1 + (prev.passives['HEAL_BONUS'] || 0); const finalHeal = Math.floor(healAmt * healBonus); if (finalHeal > 0) { newState.currentHp = Math.min(newState.maxHp, newState.currentHp + finalHeal); } }
        return newState;
    });
    addLog(`战胜敌人！获得金币: ${actualGold}, 混沌之力: ${chaosGain}`, 'warning'); AudioEngine.playSFX('coin');
    if (player.passives['KILL_HEAL'] > 0) { const healAmt = Math.floor(player.maxHp * player.passives['KILL_HEAL']); const healBonus = 1 + (player.passives['HEAL_BONUS'] || 0); const finalHeal = Math.floor(healAmt * healBonus); if (finalHeal > 0) { addLog(`💀 灵魂收割：击败敌人恢复了 ${finalHeal} 点生命`, 'success'); AudioEngine.playSFX('heal'); } }
    
    if (isBossFight) { 
        // Boss 掉落技能书
        const book = generateSkillBook(floor);
        setLoot({ type: 'skill_book', skill: book });
        setGameState('LOOT');
    } else { generateLoot(); setGameState('LOOT'); }
  };

  // --- 改为异步函数，支持多段攻击 ---
  const useSkill = async (skill: any) => {
      const currentPlayer = playerRef.current;
      if (skill.currentCooldown > 0 || gameState !== 'COMBAT' || currentPlayer.status.charging > 0 || currentPlayer.isAnimating) return;
      if (currentPlayer.status.silenced > 0) { addLog('你被沉默了，无法使用技能！', 'error'); return; }

      // 锁定状态
      setPlayer(prev => ({ ...prev, isAnimating: true }));

      const { atk: effectiveAtk } = getEffectiveStats(currentPlayer);
      let logMsg = `你使用了 ${skill.name}！`;
      let currentHp = currentPlayer.currentHp;
      let totalDamageDealt = 0;
      
      // 双重魔法逻辑
      let times = 1;
      if (skill.type === 'magic' && currentPlayer.passives['DOUBLE_CAST'] > 0) {
          if (Math.random() < currentPlayer.passives['DOUBLE_CAST']) {
              times = 2;
              logMsg += " (双重魔法触发！)";
              AudioEngine.playSFX('double_cast');
          }
      }

      // 局部变量记录怪物血量，确保多段攻击或双重施法中血量计算正确
      let currentEnemyHp = enemyRef.current.currentHp;

      // 执行技能效果
      for (let t = 0; t < times; t++) {
          const effect = skill.effect(currentPlayer, enemyRef.current, skill.level);
          
          // --- 多段攻击 (连斩 / 飞叶术) ---
          if (effect.hits) {
              const hitType = effect.type === 'leaf' ? 'leaf' : 'attack';
              for(let i = 0; i < effect.hits; i++) {
                  // 重新获取怪物当前血量(用本地变量判断)
                  if (currentEnemyHp <= 0) break;

                  await sleep(200); // 攻击间隔

                  let hitDmg = Math.floor(effectiveAtk * effect.dmgMult * (Math.random() * 0.2 + 0.9));
                  
                  // 更新本地和State
                  currentEnemyHp = Math.max(0, currentEnemyHp - hitDmg);
                  setEnemy((prev: any) => ({ ...prev, currentHp: currentEnemyHp }));
                  triggerDamageNumber(hitDmg, 'normal', 'enemy'); // 伤害飘字 (怪物)
                  
                  // 播放音效
                  AudioEngine.playSFX(hitType);
                  totalDamageDealt += hitDmg;
              }
              logMsg += ` ${t === 0 ? '' : '+ '}造成 ${effect.hits} 次打击！`;
          } 
          // --- 单次攻击 / 特殊技能 ---
          else {
               // ... 之前的逻辑 ...
              if (effect.special === 'qiankun') {
                  // 增强版：不消耗金币，基于持有金币造成伤害
                  let dmg = Math.floor(currentPlayer.gold * effect.ratio);
                  
                  if (dmg > 0) {
                      // 物理伤害受坚硬词条减免
                      if (enemyRef.current.passives && enemyRef.current.passives.includes('HARD')) {
                          dmg = Math.floor(dmg * 0.8);
                      }

                      currentEnemyHp = Math.max(0, currentEnemyHp - dmg);
                      setEnemy((prev: any) => ({ ...prev, currentHp: currentEnemyHp }));
                      triggerDamageNumber(dmg, 'gold', 'enemy'); // 金色伤害飘字 (怪物)
                      
                      totalDamageDealt += dmg;
                      AudioEngine.playSFX('coin_throw');
                      if (t === 0) logMsg += ` 金光万丈！(基于 ${currentPlayer.gold} 金币)`;
                  } else if (t === 0) {
                      addLog('身无分文，无法发动乾坤一掷！', 'error');
                  }
              } else if (effect.special === 'throw') {
                  const itemKeys = Object.keys(currentPlayer.inventory).filter(k => currentPlayer.inventory[k] > 0);
                  if (itemKeys.length > 0) {
                      const randomKey = itemKeys[Math.floor(Math.random() * itemKeys.length)];
                      const itemName = ITEMS[Object.keys(ITEMS).find(k => ITEMS[k].id === randomKey) || 'SMALL_POTION']?.name || '未知物品';
                      
                      // 道具总数
                      const totalItems = Object.values(currentPlayer.inventory).reduce((a, b) => a + b, 0);
                      // 物理伤害计算: 道具数 * 倍率
                      let dmg = Math.floor(totalItems * effect.multiplier);
                      
                      // 物理伤害受坚硬词条减免
                      if (enemyRef.current.passives && enemyRef.current.passives.includes('HARD')) {
                          dmg = Math.floor(dmg * 0.8);
                      }
                      
                      currentEnemyHp = Math.max(0, currentEnemyHp - dmg);
                      setEnemy((prev: any) => ({ ...prev, currentHp: currentEnemyHp }));
                      triggerDamageNumber(dmg, 'phys', 'enemy'); // 物理伤害飘字 (怪物)
                      
                      totalDamageDealt += dmg;
                      AudioEngine.playSFX('attack');
                      if (t === 0) logMsg += ` 投掷了 ${itemName} (幻影)！`;
                  } else if (t === 0) {
                      addLog('背包里没有东西可以扔了！', 'error');
                  }
              } else if (effect.special === 'steal') {
                  if (enemyRef.current.stolen) {
                      if (t === 0) addLog('这个敌人已经被偷过了！', 'warning');
                  } else {
                      const success = Math.random() < effect.chance;
                      setEnemy((prev: any) => ({ ...prev, stolen: true }));
                      if (success) {
                          const roll = Math.random();
                          AudioEngine.playSFX('steal');
                          
                          // 动态掉落概率计算
                          // 基础: 金币 50% (0.5), 装备 15% (0.65), 书 5% (0.70), 道具 30% (1.0)
                          let goldLimit = 0.5;
                          let equipWidth = 0.15;
                          let bookWidth = 0.05;
                          
                          // 11级以后，每级增加 1% 的装备和技能书概率，降低金币概率
                          if (skill.level > 11) {
                              const bonusLevels = skill.level - 11;
                              const bonusChance = Math.min(0.2, bonusLevels * 0.01); // 每级+1%，最多+20%
                              
                              goldLimit -= (bonusChance * 2); // 金币概率降低 (腾出空间)
                              equipWidth += bonusChance;      // 装备概率增加
                              bookWidth += bonusChance;       // 技能书概率增加
                          }
                          
                          const equipLimit = goldLimit + equipWidth;
                          const bookLimit = equipLimit + bookWidth;

                          if (roll < goldLimit) { 
                              const gold = Math.floor(Math.random() * 50 * floor) + 10;
                              setPlayer(prev => ({ ...prev, gold: prev.gold + gold }));
                              logMsg += ` 偷到了 ${gold} 金币！`;
                          } else if (roll < equipLimit) { 
                              // Equipment
                              const equip = generateEquipment(floor);
                              setLoot({ type: 'equipment', item: equip, source: 'steal' });
                              setGameState('LOOT');
                              logMsg += ` 偷到了 ${equip.name}！`;
                          } else if (roll < bookLimit) { 
                               // Skill Book
                               const book = generateSkillBook(floor);
                               setLoot({ type: 'skill_book', skill: book, source: 'steal' });
                               setGameState('LOOT');
                               logMsg += ` 偷到了 ${book.name}！`;
                          } else {
                               const itemKeys = Object.keys(ITEMS);
                               const randomItem = itemKeys[Math.floor(Math.random() * itemKeys.length)];
                               setPlayer(prev => ({ ...prev, inventory: { ...prev.inventory, [ITEMS[randomItem].id]: prev.inventory[ITEMS[randomItem].id] + 1 } }));
                               logMsg += ` 偷到了 ${ITEMS[randomItem].name}！`;
                          }
                      } else {
                          logMsg += ` 偷窃失败！`;
                      }
                  }
              } else if (effect.special === 'charge') {
                   setPlayer(prev => ({
                      ...prev,
                      status: { ...prev.status, charging: effect.turns, chargeDmgMult: effect.dmgMult },
                      skills: prev.skills.map(s => s.id === skill.id ? { ...s, currentCooldown: skill.cooldown } : s),
                      isAnimating: false
                   }));
                   addLog(`⚡ 开始蓄力！防御力大幅提升，${effect.turns} 回合后将释放毁灭一击！`, 'warning');
                   AudioEngine.playSFX('boss_charge');
                   setTimeout(() => enemyTurn(enemyRef.current.currentHp, false, currentPlayer.currentHp), 600); 
                   return; // 蓄力直接结束
              } else if (!effect.special && effect.type !== 'leaf' && effect.dmgMult) { // 普通伤害技能
                   let skillDmg = Math.floor(effectiveAtk * effect.dmgMult * (Math.random() * 0.2 + 0.9));
                   if (effect.extraDmgPct > 0) {
                      const extraDmg = Math.floor(enemyRef.current.maxHp * effect.extraDmgPct);
                      skillDmg += extraDmg;
                      logMsg += " 🔥爆燃！";
                   }
                   
                   currentEnemyHp = Math.max(0, currentEnemyHp - skillDmg);
                   setEnemy((prev: any) => ({ ...prev, currentHp: currentEnemyHp }));
                   triggerDamageNumber(skillDmg, 'magic', 'enemy'); // 魔法伤害飘字 (怪物)
                   
                   totalDamageDealt += skillDmg;
                   AudioEngine.playSFX('magic');
                   
                   // 状态应用
                   if (effect.status) {
                       if (effect.status.type === 'burn') {
                           setEnemy((prev: any) => ({ ...prev, status: { ...prev.status, burn: { turns: effect.status.turns, val: effect.status.val } } }));
                       } else if (effect.status.type === 'freeze') {
                           if (!enemyRef.current.isBoss || Math.random() < effect.status.chance) {
                               setEnemy((prev: any) => ({ ...prev, status: { ...prev.status, freeze: { turns: effect.status.turns } } }));
                           }
                       }
                   }
              }
          }

          // 治疗 & Buff (保持原样)
          if (effect.healPct || effect.healFlat) {
               const healBonus = 1 + (currentPlayer.passives['HEAL_BONUS'] || 0);
               let healAmt = 0;
               if (effect.healPct) healAmt += currentPlayer.maxHp * effect.healPct;
               if (effect.healFlat) healAmt += effect.healFlat;
               healAmt = Math.floor(healAmt * healBonus);
               currentHp = Math.min(currentPlayer.maxHp, currentHp + healAmt);
               setPlayer(prev => ({ ...prev, currentHp }));
               triggerDamageNumber(healAmt, 'heal', 'player'); // 治疗飘字 (玩家)
               AudioEngine.playSFX('heal');
               logMsg += ` 恢复 ${healAmt} HP`;
          }
          if (effect.buff && effect.buff.type !== 'double_item') {
              if (effect.buff.type === 'regen') setPlayer(prev => ({ ...prev, status: { ...prev.status, regen: { turns: effect.buff.turns, val: effect.buff.val } } }));
              else if (effect.buff.type === 'str') setPlayer(prev => ({ ...prev, status: { ...prev.status, strBuff: { turns: effect.buff.turns, val: effect.buff.val } } }));
              AudioEngine.playSFX('heal');
          }
      }

      if (totalDamageDealt > 0) logMsg += ` 共造成 ${totalDamageDealt} 伤害！`;
      addLog(logMsg, 'success');
      
      // 更新CD并解锁
      setPlayer(prev => ({ 
          ...prev, 
          isAnimating: false,
          skills: prev.skills.map(s => s.id === skill.id ? { ...s, currentCooldown: skill.cooldown } : s)
      }));

      // 检查战斗状态
      updateCombatState(currentEnemyHp, currentHp);
  };

  const playerAttack = () => {
    // Fix: Use Ref
    const currentPlayer = playerRef.current;
    if (!enemy || currentPlayer.status.charging > 0 || currentPlayer.status.rooted > 0 || currentPlayer.isAnimating) return;
    if (currentPlayer.status.rooted > 0) { addLog('你被束缚了，无法进行普通攻击！', 'error'); return; }

    const { atk: effectiveAtk } = getEffectiveStats(currentPlayer);
    const passives = currentPlayer.passives;
    
    // --- 连击被动支持 ---
    let attacks = 1;
    if (passives['DOUBLE_STRIKE'] && Math.random() < passives['DOUBLE_STRIKE']) {
        attacks = 2;
        addLog(`⚡ 连击大师触发！`, 'success');
    }

    setPlayer(prev => ({ ...prev, isAnimating: true }));

    // 异步执行普攻
    (async () => {
        let totalDamage = 0;
        let currentHp = currentPlayer.currentHp;
        // Local tracker for enemy HP to avoid state race conditions in loop
        let currentEnemyHp = enemyRef.current.currentHp;
        
        for (let i = 0; i < attacks; i++) {
             if (currentEnemyHp <= 0) break;
             if (i > 0) await sleep(200);

             const isCrit = Math.random() < (0.1 + (passives['CRIT_RATE'] || 0));
             let damage = Math.max(1, Math.floor(effectiveAtk * (Math.random() * 0.4 + 0.8)));
             if (isCrit) damage = Math.floor(damage * 1.5);
             
             // 怪物减伤词条
             if (enemyRef.current.passives && enemyRef.current.passives.includes('HARD')) {
                 damage = Math.floor(damage * 0.8);
             }

             currentEnemyHp = Math.max(0, currentEnemyHp - damage);
             setEnemy((prev: any) => ({ ...prev, currentHp: currentEnemyHp }));
             triggerDamageNumber(damage, isCrit ? 'crit' : 'normal', 'enemy'); // 普攻伤害飘字 (怪物)
             
             AudioEngine.playSFX('attack');
             totalDamage += damage;

             // 吸血
             if (passives['LIFESTEAL'] > 0) {
                const baseHeal = Math.floor(damage * passives['LIFESTEAL']);
                const healAmt = calculateLifestealAmount(baseHeal, currentPlayer);
                if (healAmt > 0) { 
                    currentHp = Math.min(currentPlayer.maxHp, currentHp + healAmt); 
                    setPlayer(prev => ({ ...prev, currentHp })); 
                    // triggerDamageNumber(healAmt, 'heal', 'player'); // 可选：显示吸血数字 (玩家)
                }
             }
        }
        
        addLog(`你攻击了 ${enemy.name}，造成 ${totalDamage} 点伤害。`);
        setPlayer(prev => ({ ...prev, isAnimating: false }));
        
        if (currentPlayer.companions.length > 0 && Math.random() < 0.15) {
            const randomCompanion = currentPlayer.companions[Math.floor(Math.random() * currentPlayer.companions.length)];
            showDialogue('companion', getCompanionDialogue(randomCompanion.role || 'healer')); 
        }

        // Pass the locally updated HP values
        updateCombatState(currentEnemyHp, currentHp);
    })();
  };

  const playerDefend = () => {
    if (playerRef.current.status.charging > 0 || playerRef.current.isAnimating) return;
    setIsDefending(true);
    addLog(`你摆出了防御姿态，下一次受到的伤害减半。`, 'info');
    AudioEngine.playSFX('block');
    triggerDamageNumber("DEFEND", 'normal', 'player'); // 防御飘字 (玩家)
    setTimeout(() => enemyTurn(enemy.currentHp, true, player.currentHp), 600);
  };

  const useItem = (itemKey: string) => {
    const currentPlayer = playerRef.current;
    if (currentPlayer.inventory[itemKey] <= 0 || currentPlayer.isAnimating) { addLog(`道具不足！`, 'error'); return; }
    
    // 双重道具逻辑
    const times = currentPlayer.status.doubleItem ? 2 : 1;
    if (currentPlayer.status.doubleItem) {
        setPlayer(prev => ({ ...prev, status: { ...prev.status, doubleItem: false } }));
        addLog("✨ 双重道具生效！效果翻倍！", 'success');
    }

    const item = Object.values(ITEMS).find(i => i.id === itemKey);
    // 检查是否已满血 (仅针对治疗药水)
    if (item.type === 'heal' && currentPlayer.currentHp >= currentPlayer.maxHp) { addLog(`生命值已满，无需使用。`, 'warning'); return; }

    // 扣除1个
    setPlayer(prev => ({ ...prev, inventory: { ...prev.inventory, [itemKey]: prev.inventory[itemKey] - 1 } }));

    // 执行效果循环
    let newHp = currentPlayer.currentHp;
    for (let i = 0; i < times; i++) {
        if (item.type === 'heal') {
          let healAmt = item.value;
          healAmt *= (1 + (currentPlayer.passives['HEAL_BONUS'] || 0));
          healAmt *= (1 + (currentPlayer.passives['POTION_MASTER'] || 0));
          healAmt = Math.floor(healAmt);
          newHp = Math.min(currentPlayer.maxHp, newHp + healAmt); // 使用累加后的 newHp
          addLog(`你使用了 ${item.name}，恢复了 ${healAmt} 点生命。`, 'success');
          triggerDamageNumber(healAmt, 'heal', 'player'); // 治疗飘字 (玩家)
        } else if (item.type === 'buff') {
          setPlayer(prev => ({ 
              ...prev, 
              activeBuffs: { 
                  ...prev.activeBuffs, 
                  [item.stat]: (prev.activeBuffs[item.stat as 'atk' | 'def'] || 0) + item.duration // 叠加持续时间
              } 
          }));
          addLog(`你饮用了 ${item.name}，能力提升 +${item.duration} 回合！`, 'success');
        }
    }
    
    // 更新HP状态
    if (item.type === 'heal') {
        setPlayer(prev => ({ ...prev, currentHp: newHp }));
    }
    AudioEngine.playSFX('heal');
  };

  const enhanceEquipment = (type: 'weapon' | 'armor') => {
    const equip = player.equipment[type];
    if (!equip) { addLog(`你还没有装备${type === 'weapon' ? '武器' : '护甲'}！`, 'error'); return; }
    const currentLevel = equip.enhanceLevel || 0;
    const cost = 20 * Math.pow(2, currentLevel);
    if (player.gold >= cost) {
        const statIncrease = 5 + (currentLevel * 2);
        
        setPlayer(prev => {
            const nextLevel = currentLevel + 1;
            let newPassives = [...prev.equipment[type].passives];
            
            // 每10级强化天赋属性
            if (nextLevel % 10 === 0) {
                newPassives = newPassives.map((p: any) => {
                    const baseSkill = PASSIVE_SKILLS.find(s => s.id === p.id);
                    if (baseSkill) {
                        return { ...p, value: p.value + baseSkill.value };
                    }
                    return p;
                });
                addLog(`✨ 装备觉醒！Lv.${nextLevel} 激活了潜能，所有天赋属性已叠加！`, 'warning');
            }

            const newEquip = { 
                ...prev.equipment[type], 
                value: prev.equipment[type].value + statIncrease, 
                enhanceLevel: nextLevel,
                passives: newPassives
            };
            return { ...prev, gold: prev.gold - cost, equipment: { ...prev.equipment, [type]: newEquip } };
        });
        addLog(`强化成功！${equip.name} +${currentLevel + 1} (属性+${statIncrease})`, 'success');
        AudioEngine.playSFX('equip');
    } else { addLog(`金币不足！需要 ${cost} 金币`, 'error'); }
  };

  const updateCombatState = (newEnemyHp: number, currentPlayerHp: number) => {
    if (newEnemyHp <= 0) { 
        const isBoss = enemyRef.current.isBoss; // Use ref for consistency
        if (isBoss && floor >= 25 && !enemyRef.current.revived) {
             let healPct = 0.25;
             if (floor >= 30) healPct = 0.50;
             if (floor >= 35) healPct = 0.75;
             if (floor >= 40) healPct = 1.00;
             
             const reviveHp = Math.floor(enemyRef.current.maxHp * healPct);
             setEnemy((prev: any) => ({ ...prev, currentHp: reviveHp, revived: true }));
             addLog(`☠️ BOSS 发动【起死回生】！恢复了 ${Math.floor(healPct*100)}% 生命值！`, 'error');
             triggerDamageNumber(Math.floor(healPct*100) + "% HEAL", 'heal', 'enemy'); // BOSS复活 (怪物)
             AudioEngine.playSFX('resurrect');
             return;
        }

        setEnemy((prev: any) => ({ ...prev, currentHp: 0 })); 
        addLog(`${enemyRef.current.name} 被击败了！`, 'success'); 
        handleVictory(); 
    } 
    else { 
        setEnemy((prev: any) => ({ ...prev, currentHp: newEnemyHp })); 
        setTimeout(() => enemyTurn(newEnemyHp, false, currentPlayerHp), 600); 
    }
  };

  const enemyTurn = (currentEnemyHp: number, playerIsDefending: boolean, currentPlayerHp = player.currentHp) => {
    if (currentEnemyHp <= 0 || gameState !== 'COMBAT') return;

    const currentPlayer = playerRef.current; 

    // 1. 玩家蓄力结算
    if (currentPlayer.status.charging > 0) {
        const newCharge = currentPlayer.status.charging - 1;
        
        if (newCharge === 0) {
            const { atk: effectiveAtk } = getEffectiveStats(currentPlayer);
            const dmg = Math.floor(effectiveAtk * currentPlayer.status.chargeDmgMult);
            const newHp = currentEnemyHp - dmg;
            addLog(`☄️ 蓄力爆发！造成 ${dmg} 点毁灭性伤害！`, 'success');
            triggerDamageNumber(dmg, 'phys', 'enemy'); // 蓄力伤害 (怪物)
            AudioEngine.playSFX('boss_charge'); 
            setPlayer(prev => ({ ...prev, status: { ...prev.status, charging: 0 } })); 
            
            if (newHp <= 0) {
                // 复活逻辑复用
                const isBoss = enemy.isBoss;
                if (isBoss && floor >= 25 && !enemy.revived) {
                    let healPct = 0.25;
                    if (floor >= 30) healPct = 0.50;
                    if (floor >= 35) healPct = 0.75;
                    if (floor >= 40) healPct = 1.00;
                    
                    const reviveHp = Math.floor(enemy.maxHp * healPct);
                    setEnemy((prev: any) => ({ ...prev, currentHp: reviveHp, revived: true }));
                    addLog(`☠️ BOSS 发动【起死回生】！恢复了 ${Math.floor(healPct*100)}% 生命值！`, 'error');
                    AudioEngine.playSFX('resurrect');
                    return;
                }
                
                setEnemy((prev: any) => ({ ...prev, currentHp: 0 })); 
                addLog(`${enemy.name} 被击败了！`, 'success'); 
                handleVictory();
                return;
            } else {
                currentEnemyHp = newHp;
                setEnemy((prev: any) => ({ ...prev, currentHp: newHp }));
            }
        } else {
            setPlayer(prev => ({ ...prev, status: { ...prev.status, charging: newCharge } }));
            addLog(`⚡ 正在积蓄力量... (剩余 ${newCharge} 回合)`, 'warning');
            decrementBuffs(); 
        }
    }

    if (enemy.status.burn && enemy.status.burn.turns > 0) {
        const burnDmg = Math.floor(enemy.maxHp * enemy.status.burn.val);
        currentEnemyHp -= burnDmg;
        setEnemy((prev: any) => ({ 
            ...prev, 
            currentHp: currentEnemyHp,
            status: { ...prev.status, burn: { ...prev.status.burn, turns: prev.status.burn.turns - 1 } }
        }));
        addLog(`🔥 ${enemy.name} 受到 ${burnDmg} 点燃烧伤害。`);
        triggerDamageNumber(burnDmg, 'burn', 'enemy'); // 燃烧伤害 (怪物)
        
        if (currentEnemyHp <= 0) {
            updateCombatState(0, currentPlayerHp); // Use standard win check
            return;
        }
    }

    if (enemy.status.freeze && enemy.status.freeze.turns > 0) {
        addLog(`❄️ ${enemy.name} 被冻结了，无法行动！`, 'success');
        triggerDamageNumber("FROZEN", 'magic', 'enemy'); // 冻结提示 (怪物)
        setEnemy((prev: any) => ({ ...prev, status: { ...prev.status, freeze: { ...prev.status.freeze, turns: prev.status.freeze.turns - 1 } } }));
        startPlayerTurn();
        return;
    }
    
    // 反击逻辑已移除

    if (currentPlayer.passives['BLOCK'] && Math.random() < currentPlayer.passives['BLOCK']) { 
        addLog(`🛡️ 绝对防御生效！你完全抵挡了 ${enemy.name} 的攻击！`, 'success'); 
        triggerDamageNumber("BLOCK", 'phys', 'player'); // 绝对防御 (玩家)
        AudioEngine.playSFX('block');
        decrementBuffs(); if (enemy.isBoss) processBossCharge(); 
        startPlayerTurn();
        return; 
    }

    // BOSS AI Logic
    if (enemy.isBoss) {
        // 1. BOSS 连击 (5层+)
        if (floor >= 5 && Math.random() < 0.3) {
            const { def: effectiveDef } = getEffectiveStats(currentPlayer);
            let dmg = Math.max(1, Math.floor((enemy.atk * 1.5) - (effectiveDef / 2)));
            dmg = Math.floor(dmg * (Math.random() * 0.2 + 0.9));
            if (playerIsDefending) dmg = Math.floor(dmg / 2);
            currentPlayerHp -= dmg;
            addLog(`⚔️ BOSS 发动【连击】！造成 ${dmg} 点伤害！`, 'warning');
            AudioEngine.playSFX('attack'); // Enemy attack sound
            // Check player death immediately
            if (currentPlayerHp <= 0) {
                 setPlayer(prev => ({ ...prev, currentHp: 0 })); setGameState('GAME_OVER'); addLog(`你倒下了...`, 'error'); return;
            }
        }

        // 2. BOSS 治疗 (10层+)
        if (floor >= 10 && currentEnemyHp < enemy.maxHp * 0.3 && Math.random() < 0.2) {
             const heal = Math.floor(enemy.maxHp * 0.2);
             currentEnemyHp += heal;
             setEnemy((prev: any) => ({ ...prev, currentHp: currentEnemyHp }));
             addLog(`✨ BOSS 使用【圣光】恢复了 ${heal} 点生命！`, 'warning');
             triggerDamageNumber(heal, 'heal', 'enemy'); // BOSS治疗 (怪物)
             AudioEngine.playSFX('heal');
             startPlayerTurn();
             return;
        }

        // 3. BOSS 沉默 (15层+)
        if (floor >= 15 && currentPlayer.status.silenced <= 0 && Math.random() < 0.15) {
             setPlayer(prev => ({ ...prev, status: { ...prev.status, silenced: 3 } }));
             addLog(`🙊 BOSS 施放【沉默】！你 3 回合无法使用技能！`, 'error');
             triggerDamageNumber("SILENCE", 'magic', 'player'); // 沉默 (玩家)
             AudioEngine.playSFX('magic');
        }

        // 4. BOSS 束缚 (20层+)
        if (floor >= 20 && currentPlayer.status.rooted <= 0 && Math.random() < 0.15) {
             setPlayer(prev => ({ ...prev, status: { ...prev.status, rooted: 3 } }));
             addLog(`🕸️ BOSS 施放【束缚】！你 3 回合无法进行普通攻击！`, 'error');
             triggerDamageNumber("ROOT", 'magic', 'player'); // 束缚 (玩家)
             AudioEngine.playSFX('magic');
        }
        
        // 蓄力逻辑 (保持原有)
        if (enemy.charge.isCharging) {
            enemy.charge.turnsLeft -= 1;
            addLog(`⚠️ ${enemy.name} 正在积蓄力量... (剩余 ${enemy.charge.turnsLeft} 回合)`, 'warning');
            if (enemy.charge.turnsLeft <= 0) {
                const chargePct = 0.5 + (0.1 * (enemy.charge.maxTurns - 2)); 
                const ultDamage = Math.floor(currentPlayer.maxHp * chargePct);
                let finalDamage = playerIsDefending ? Math.floor(ultDamage / 2) : ultDamage;
                addLog(`☄️ ${enemy.name} 释放了毁灭一击！造成 ${finalDamage} 点伤害！`, 'error');
                AudioEngine.playSFX('boss_charge');
                const newPlayerHp = currentPlayerHp - finalDamage;
                enemy.charge.isCharging = false;
                if (newPlayerHp <= 0) { setPlayer(prev => ({ ...prev, currentHp: 0 })); setGameState('GAME_OVER'); addLog(`你倒下了... 游戏结束。`, 'error'); return; } 
                else { currentPlayerHp = newPlayerHp; setPlayer(prev => ({ ...prev, currentHp: newPlayerHp })); }
            }
            decrementBuffs(); 
            startPlayerTurn();
            return;
        } else {
            if (Math.random() < 0.2) {
                const turns = Math.floor(Math.random() * 4) + 2; const defBonus = (floor * 10 + subFloor) * 2 * turns;
                setEnemy((prev: any) => ({ ...prev, charge: { isCharging: true, turnsLeft: turns, maxTurns: turns, totalDefBonus: defBonus } }));
                addLog(`⚡ ${enemy.name} 开始蓄力！全身被光芒笼罩，防御力大幅提升！`, 'warning'); 
                showDialogue('enemy', getBossChargeDialogue(enemy.type)); 
                AudioEngine.playSFX('boss_charge');
                decrementBuffs(); 
                startPlayerTurn();
                return;
            }
        }
    }

    const { def: effectiveDef } = getEffectiveStats(currentPlayer);
    let damage = Math.max(1, enemy.atk - Math.floor(effectiveDef / 2));
    damage = Math.floor(damage * (Math.random() * 0.2 + 0.9));
    
    // 怪物词条: CRIT
    if (!enemy.isBoss && enemy.passives && enemy.passives.includes('CRIT') && Math.random() < 0.15) {
        damage = Math.floor(damage * 1.5);
        addLog(`💥 精英怪暴击！造成 ${damage} 点伤害！`, 'warning');
        AudioEngine.playSFX('crit');
    }
    
    // 怪物词条: PIERCE
    if (!enemy.isBoss && enemy.passives && enemy.passives.includes('PIERCE')) {
         // Re-calculate damage ignoring 50% armor
         let pierceDmg = Math.max(1, enemy.atk - Math.floor(effectiveDef / 4)); // Armor halved effectiveness essentially
         damage = Math.max(damage, pierceDmg);
    }
    
    // 怪物词条: VAMP
    if (!enemy.isBoss && enemy.passives && enemy.passives.includes('VAMP')) {
        const heal = Math.floor(damage * 0.2);
        if (heal > 0) {
            currentEnemyHp = Math.min(enemy.maxHp, currentEnemyHp + heal);
            setEnemy((prev: any) => ({ ...prev, currentHp: currentEnemyHp }));
            triggerDamageNumber(heal, 'heal', 'enemy'); // 怪物吸血 (怪物)
            // addLog(`🩸 怪物吸血回复 ${heal} HP`);
        }
    }

    if (playerIsDefending) { damage = Math.floor(damage / 2); addLog(`你成功防御，伤害减少了！`, 'info'); setIsDefending(false); }
    const newPlayerHp = currentPlayerHp - damage;
    addLog(`${enemy.name} 攻击了你，造成 ${damage} 点伤害！`, 'warning');
    AudioEngine.playSFX('hit');
    
    if (Math.random() < (enemy.isBoss ? 0.3 : 0.1)) {
        showDialogue('enemy', getRandomDialogue(enemy.type));
    }

    if (newPlayerHp <= 0) { setPlayer(prev => ({ ...prev, currentHp: 0 })); setGameState('GAME_OVER'); addLog(`你倒下了... 游戏结束。`, 'error'); } 
    else { 
        setPlayer(prev => ({ ...prev, currentHp: newPlayerHp })); 
        decrementBuffs();
        startPlayerTurn();
    }
  };

  const startPlayerTurn = () => {
      setPlayer(prev => {
          let updates = { ...prev };
          updates.skills = prev.skills.map(s => ({ ...s, currentCooldown: Math.max(0, s.currentCooldown - 1) }));
          if (prev.status.regen && prev.status.regen.turns > 0) {
              const healAmt = Math.floor(prev.maxHp * prev.status.regen.val);
              updates.currentHp = Math.min(prev.maxHp, prev.currentHp + healAmt);
              updates.status.regen.turns -= 1;
          }
          if (prev.status.strBuff && prev.status.strBuff.turns > 0) {
              updates.status.strBuff.turns -= 1;
          }
          // 减少沉默/束缚回合
          if (prev.status.silenced > 0) updates.status.silenced -= 1;
          if (prev.status.rooted > 0) updates.status.rooted -= 1;
          
          return updates;
      });

      setTimeout(() => {
          if (playerRef.current.status.charging > 0) {
               enemyTurn(enemyRef.current.currentHp, false, playerRef.current.currentHp);
          }
      }, 800);
  };

  const processBossCharge = () => { if (enemy.charge.isCharging) { enemy.charge.turnsLeft -= 1; if (enemy.charge.turnsLeft <= 0) enemy.charge.isCharging = false; } };
  const decrementBuffs = () => { setPlayer(prev => { const newBuffs = { ...prev.activeBuffs }; let changed = false; if (newBuffs.atk > 0) { newBuffs.atk--; changed = true; } if (newBuffs.def > 0) { newBuffs.def--; changed = true; } return changed ? { ...prev, activeBuffs: newBuffs } : prev; }); };

  const claimLoot = () => { 
      const isSteal = loot.source === 'steal';
      if (loot.type === 'skill_book') {
          const existingSkill = player.skills.find(s => s.id === loot.skill.id);
          if (existingSkill) {
              setPlayer(prev => ({
                  ...prev,
                  skills: prev.skills.map(s => s.id === loot.skill.id ? { ...s, level: s.level + 1 } : s)
              }));
              addLog(`${loot.skill.name} 等级提升至 Lv.${existingSkill.level + 1}！`, 'success');
              AudioEngine.playSFX('levelup');
              
              if (isSteal) { 
                  setLoot(null); 
                  setGameState('COMBAT'); 
                  setTimeout(() => enemyTurn(enemy.currentHp, false, player.currentHp), 600); 
                  return; 
              }
              processRewardsAndNext();
          } else if (player.skills.length < 3) {
              setPlayer(prev => ({
                  ...prev,
                  skills: [...prev.skills, { ...loot.skill, currentCooldown: 0 }]
              }));
              addLog(`习得新技能：${loot.skill.name}！`, 'success');
              AudioEngine.playSFX('equip');
              
              if (isSteal) { 
                  setLoot(null); 
                  setGameState('COMBAT'); 
                  setTimeout(() => enemyTurn(enemy.currentHp, false, player.currentHp), 600); 
                  return; 
              }
              processRewardsAndNext();
          } else {
              // 技能满时，不自动转化，而是进入替换界面
              setPendingSkill(loot.skill);
              setGameState('SKILL_REPLACE');
              // 不调用 processRewardsAndNext，等待用户操作
          }
      } else {
        // Equipment or Item or Gold (handled via processRewardsAndNext usually)
        // If steal, we manually handle state update and return to combat
        if (isSteal) {
             setPlayer(prev => { 
                 let newState = { ...prev }; 
                 if (loot.type === 'item') { 
                     const extraLootCount = prev.passives['EXTRA_LOOT'] || 0; 
                     const actualCount = (loot.count || 0) + extraLootCount; 
                     newState.inventory = { ...prev.inventory, [loot.item.id]: (prev.inventory[loot.item.id] || 0) + actualCount }; 
                     let msg = `获得了 ${loot.item.name} x${loot.count}`; 
                     if (extraLootCount > 0) msg += ` (+${extraLootCount} 贪婪加成)`; 
                     addLog(msg); 
                 } 
                 // Note: Gold stealing is handled directly in useSkill, so this block is mainly for items if we add item stealing later or misc
                 return newState; 
             });
             setLoot(null);
             setGameState('COMBAT');
             setTimeout(() => enemyTurn(enemy.currentHp, false, player.currentHp), 600);
        } else {
             processRewardsAndNext((prev: any) => { let newState = { ...prev }; if (loot.type === 'item') { const extraLootCount = prev.passives['EXTRA_LOOT'] || 0; const actualCount = (loot.count || 0) + extraLootCount; newState.inventory = { ...prev.inventory, [loot.item.id]: (prev.inventory[loot.item.id] || 0) + actualCount }; let msg = `获得了 ${loot.item.name} x${loot.count}`; if (extraLootCount > 0) msg += ` (+${extraLootCount} 贪婪加成)`; addLog(msg); } else if (loot.type === 'stat') { if (loot.stat === 'hp') { newState.maxHp += loot.value; newState.currentHp += loot.value; addLog(`最大生命值增加了 ${loot.value}`); } else if (loot.stat === 'atk') { newState.atk += loot.value; addLog(`攻击力增加了 ${loot.value}`); } } else if (loot.type === 'gold') { newState.gold += loot.value; addLog(`获得了 ${loot.value} 金币`); } else if (loot.type === 'equipment') { const slot = loot.item.type; if (newState.equipment[slot]) { addLog(`卸下了 ${newState.equipment[slot].name}`, 'info'); } newState.equipment = { ...newState.equipment, [slot]: loot.item }; addLog(`装备了 ${loot.item.name} (${loot.item.stat.toUpperCase()} +${loot.item.value})`, 'success'); } return newState; });
        }
      }
  };
  
  const equipLoot = () => { 
      const isSteal = loot.source === 'steal';
      
      const updateFn = (prev: any) => { 
          let newState = { ...prev }; 
          const slot = loot.item.type; 
          newState.equipment = { ...newState.equipment, [slot]: loot.item }; 
          addLog(`装备了 ${loot.item.name} (${loot.item.stat.toUpperCase()} +${loot.item.value})`, 'success'); 
          return newState; 
      };

      if (isSteal) {
          setPlayer(updateFn);
          setLoot(null);
          setGameState('COMBAT');
          setTimeout(() => enemyTurn(enemy.currentHp, false, player.currentHp), 600);
      } else {
          processRewardsAndNext(updateFn); 
      }
  };

  const discardLoot = () => { 
      const isSteal = loot.source === 'steal';
      const consolationGold = floor * 10; 
      addLog(`丢弃了 ${loot.item.name || loot.skill.name}，回收获得 ${consolationGold} 金币`, 'info'); 
      
      if (isSteal) {
          setPlayer((prev) => ({ ...prev, gold: prev.gold + consolationGold }));
          setLoot(null);
          setGameState('COMBAT');
          setTimeout(() => enemyTurn(enemy.currentHp, false, player.currentHp), 600);
      } else {
          processRewardsAndNext((prev) => ({ ...prev, gold: prev.gold + consolationGold })); 
      }
  };

  const claimCompanion = () => { processRewardsAndNext((prev: any) => { let newState = { ...prev }; const passive = newCompanion.passive; let logMsg = `救出了 ${newCompanion.name}！`; newState.currentHp = newState.maxHp; logMsg += " ❤️ 爱意涌动，生命值已完全恢复！"; newState.companions = [...prev.companions, newCompanion]; newState.companionPassives = { ...newState.companionPassives, [passive.id]: (newState.companionPassives[passive.id] || 0) + passive.value }; logMsg += ` 获得技能: ${passive.name}`; addLog(logMsg, 'success'); return newState; }); };
  
  // 技能替换相关函数
  const handleReplaceSkill = (index: number) => {
      if (!pendingSkill) return;
      
      const oldSkillName = player.skills[index].name;
      setPlayer(prev => {
          const newSkills = [...prev.skills];
          newSkills[index] = { ...pendingSkill, currentCooldown: 0 };
          return { ...prev, skills: newSkills };
      });
      
      addLog(`遗忘了 ${oldSkillName}，习得了 ${pendingSkill.name}！`, 'success');
      AudioEngine.playSFX('equip');
      
      // Check if source was steal (via loot object if still present, or check context)
      // Since we didn't clear loot yet for skill replace flow:
      const isSteal = loot && loot.source === 'steal';

      setPendingSkill(null);
      
      if (loot && loot.type === 'skill_book') {
          setLoot(null);
          if (isSteal) {
              setGameState('COMBAT');
              setTimeout(() => enemyTurn(enemy.currentHp, false, player.currentHp), 600);
          } else {
              processRewardsAndNext();
          }
      } else {
          // 来自商店
          setGameState('SHOP');
      }
  };

  const handleDiscardPending = () => {
      // 计算回收价格
      const recycleValue = Math.floor(30 * floor * (pendingSkill?.level || 1));
      
      setPlayer(prev => ({ ...prev, gold: prev.gold + recycleValue }));
      addLog(`回收了技能书 ${pendingSkill.name}，获得 ${recycleValue} 金币`, 'success');
      AudioEngine.playSFX('coin');
      
      const isSteal = loot && loot.source === 'steal';
      setPendingSkill(null);
      
      if (loot && loot.type === 'skill_book') {
          setLoot(null);
          if (isSteal) {
              setGameState('COMBAT');
              setTimeout(() => enemyTurn(enemy.currentHp, false, player.currentHp), 600);
          } else {
              processRewardsAndNext();
          }
      } else {
          setGameState('SHOP');
      }
  };

  const buyItem = (item: any) => { 
      // 查找真实索引 (修复分类渲染导致的索引错位问题)
      const realIndex = shopItems.findIndex(i => i.id === item.id);
      if (realIndex === -1) return;

      if (player.gold >= item.data.price) { 
          if (item.type === 'skill_book') {
              const book = item.data;
              const existingSkill = player.skills.find(s => s.id === book.id);
              if (existingSkill) {
                  setPlayer(prev => ({ ...prev, gold: prev.gold - item.data.price, skills: prev.skills.map(s => s.id === book.id ? { ...s, level: s.level + 1 } : s) }));
                  addLog(`${book.name} 等级提升！`, 'success');
                  const newShop = [...shopItems]; newShop.splice(realIndex, 1); setShopItems(newShop); AudioEngine.playSFX('levelup');
              } else if (player.skills.length < 3) {
                  setPlayer(prev => ({ ...prev, gold: prev.gold - item.data.price, skills: [...prev.skills, { ...book, currentCooldown: 0 }] }));
                  addLog(`习得新技能：${book.name}！`, 'success');
                  const newShop = [...shopItems]; newShop.splice(realIndex, 1); setShopItems(newShop); AudioEngine.playSFX('levelup');
              } else {
                    // 技能栏已满，触发替换逻辑
                    // 先扣钱，再进入替换界面
                    setPlayer(prev => ({ ...prev, gold: prev.gold - item.data.price }));
                    setPendingSkill(book);
                    setGameState('SKILL_REPLACE');
                    // 移除商品
                    const newShop = [...shopItems]; newShop.splice(realIndex, 1); setShopItems(newShop);
                    // 不播放音效，等待替换完成
                    return;
              }
          } else {
            setPlayer(prev => { const newState = { ...prev, gold: prev.gold - item.data.price }; if (item.type === 'item') { newState.inventory = { ...prev.inventory, [item.data.id]: (prev.inventory[item.data.id] || 0) + 1 }; } else { const oldEquip = prev.equipment[item.data.type as 'weapon'|'armor']; if (oldEquip) addLog(`卸下了 ${oldEquip.name}`, 'info'); newState.equipment = { ...prev.equipment, [item.data.type]: item.data }; } return newState; }); const newShop = [...shopItems]; newShop.splice(realIndex, 1); setShopItems(newShop); addLog(`购买了 ${item.data.name}`, 'success'); AudioEngine.playSFX('buy'); 
          }
      } else { addLog(`金币不足！`, 'error'); } 
  };
  
  const resolveEvent = () => { setPlayer(prev => { const newState = randomEvent.effect(prev, floor); newState.currentHp = Math.min(newState.currentHp, newState.maxHp); if (newState.currentHp <= 0) newState.currentHp = 1; return newState; }); const logText = typeof randomEvent.log === 'function' ? randomEvent.log(floor) : randomEvent.log; addLog(logText, 'info'); if (subFloor >= 10) { setFloor(prev => prev + 1); setSubFloor(1); setTimeout(() => startCombat(floor + 1, 1), 0); } else { setSubFloor(prev => prev + 1); setTimeout(() => startCombat(floor, subFloor + 1), 0); } };

  const { atk: effectiveAtk, def: effectiveDef } = getEffectiveStats(player);

  // --- 商店分类辅助变量 ---
  const shopConsumables = shopItems.filter(i => i.type === 'item');
  const shopSkillBooks = shopItems.filter(i => i.type === 'skill_book');
  const shopEquipments = shopItems.filter(i => i.type === 'equipment');

  return (
    <div className="flex justify-center bg-slate-950 h-screen w-full overflow-hidden relative font-sans text-base select-none">
        {/* 全局悬浮 Tooltip */}
        {activeTooltip && typeof activeTooltip === 'string' && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-slate-900/95 border border-purple-500/30 text-purple-100 text-xs p-3 rounded-xl z-[60] pointer-events-none animate-in fade-in zoom-in-95 shadow-2xl max-w-[85%] text-center backdrop-blur-md">
                <div className="flex items-center justify-center gap-2 mb-1 text-yellow-400 font-bold">
                    <Info size={14} /> 详细信息
                </div>
                <div className="whitespace-pre-wrap leading-relaxed">{activeTooltip}</div>
            </div>
        )}

        {/* 伙伴气泡 (显示在上方区域) */}
        {activeDialogue && activeDialogue.source === 'companion' && (
            <div className="absolute top-24 right-4 z-50 animate-in slide-in-from-right-4 fade-in duration-300 pointer-events-none">
                <div className="bg-white text-slate-900 px-4 py-3 rounded-t-2xl rounded-bl-2xl shadow-xl max-w-[200px] border-2 border-purple-300 relative">
                    <div className="text-xs font-bold text-purple-600 mb-1 flex items-center gap-1">
                        <MessageCircle size={12} /> 伙伴
                    </div>
                    <div className="text-sm font-bold leading-tight">
                        {activeDialogue.text}
                    </div>
                    {/* 小尾巴指向右下 */}
                    <div className="absolute bottom-0 -right-2 w-4 h-4 bg-white border-b-2 border-r-2 border-purple-300 transform -rotate-12 translate-y-1"></div>
                </div>
            </div>
        )}

        {/* 伙伴列表弹窗 */}
        {showCompanions && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col p-6 animate-in fade-in">
                <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md mx-auto h-full flex flex-col overflow-hidden shadow-2xl">
                    <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-900/50">
                        <h3 className="text-lg font-bold text-purple-300 flex items-center gap-2">
                            <UserPlus className="text-purple-400" size={20} /> 
                            少女伙伴 ({player.companions.length})
                        </h3>
                        <button onClick={() => setShowCompanions(false)} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-400 transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {player.companions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
                            <UserPlus size={48} className="opacity-20" />
                            <div className="text-center">
                                <p>暂无伙伴...</p>
                                <p className="text-xs mt-2 opacity-60">击败第 10 层 BOSS 即可解救第一位少女！</p>
                            </div>
                        </div>
                    ) : (
                        player.companions.map((comp, i) => (
                        <div key={i} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex items-center gap-4 relative overflow-hidden group hover:border-purple-500/30 transition-all">
                            <div className="w-12 h-12 rounded-full border-2 border-slate-600 bg-slate-700 flex items-center justify-center shrink-0 shadow-md" style={{borderColor: comp.color}}>
                                <UserPlus size={20} style={{color: comp.color}} />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-base truncate" style={{color: comp.color}}>
                                    {comp.name}
                                </div>
                                <div className="text-xs text-slate-400">{comp.title}</div>
                            </div>

                            <div className="text-right shrink-0">
                                <div className={`text-[10px] font-bold ${comp.passive.color} bg-slate-950/50 px-2 py-1 rounded-lg border border-white/5 inline-block mb-1`}>
                                    {comp.passive.name}
                                </div>
                                <div className="text-[10px] text-slate-500 max-w-[120px] ml-auto leading-tight">
                                    {comp.passive.desc}
                                </div>
                            </div>
                        </div>
                        ))
                    )}
                    </div>

                    <div className="p-4 border-t border-slate-800 bg-slate-900/50 text-center">
                        <div className="text-xs text-slate-500">
                            当前拥有 <span className="text-purple-400 font-bold">{Object.keys(player.companionPassives).length}</span> 种天赋加成
                        </div>
                    </div>
                </div>
            </div>
        )}

        <div className="w-full max-w-md h-full flex flex-col relative shadow-2xl overflow-hidden bg-slate-950 sm:border-x sm:border-slate-800">
            
            {/* 头部 (Header) */}
            <header className="shrink-0 bg-slate-900/80 backdrop-blur-md px-4 py-3 border-b border-white/5 flex justify-between items-center z-20">
                <div>
                    <h1 className="text-lg font-black bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent italic tracking-wider filter drop-shadow-sm">
                        无限魔塔
                    </h1>
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mt-0.5 uppercase tracking-wide">
                        <span className={`bg-slate-800 px-1.5 py-0.5 rounded ${DIFFICULTY_MODES[selectedDifficultyIndex].color}`}>
                            {DIFFICULTY_MODES[selectedDifficultyIndex].name}模式
                        </span>
                        <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">Floor {floor}</span>
                        <ChevronRight size={10} className="text-slate-600"/>
                        <span className="text-slate-500">Stage {subFloor}/10</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-purple-300 text-xs font-bold bg-purple-950/40 px-2.5 py-1 rounded-lg border border-purple-500/20 shadow-sm">
                        <Flame size={12} className="fill-purple-500 text-purple-500" /> {chaosPower}
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-500/20 shadow-sm">
                        <Coins size={12} className="fill-amber-500 text-amber-500" /> {player.gold}
                    </div>
                    {/* 静音按钮 */}
                    <button onClick={toggleMute} className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 border border-slate-600 text-slate-400 hover:bg-slate-700 active:scale-95 transition-all">
                        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                    <button 
                        onClick={() => setShowCompanions(true)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-pink-900/20 border border-pink-500/20 text-pink-400 hover:bg-pink-900/40 active:scale-95 transition-all relative"
                    >
                        <UserPlus size={16}/>
                        {player.companions.length > 0 && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-pink-500 rounded-full animate-pulse"></span>
                        )}
                    </button>
                </div>
            </header>

            {/* 主内容区 (Main Content) */}
            <main className="flex-1 flex flex-col p-4 relative overflow-hidden z-10">
                {/* 背景装饰 */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03] pointer-events-none flex justify-center items-center -z-10">
                    <Sword size={300} />
                </div>

                {gameState === 'MENU' && (
                <div className="flex-1 flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-500 py-4 overflow-y-auto custom-scrollbar">
                    <div className="relative mb-2 shrink-0">
                        <div className="absolute inset-0 bg-rose-600/20 blur-3xl rounded-full"></div>
                        <div className="w-28 h-28 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-white/10 flex items-center justify-center shadow-2xl relative z-10 rotate-3 transform transition-transform hover:rotate-0 duration-500">
                            <Sword size={56} className="text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
                        </div>
                    </div>
                    
                    <div className="w-full max-w-[280px] space-y-3">
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-widest text-center mb-1">选择难度</div>
                        {DIFFICULTY_MODES.map((mode, index) => {
                            const isUnlocked = index <= unlockedDifficultyIndex;
                            const isSelected = selectedDifficultyIndex === index;
                            
                            return (
                                <button 
                                    key={mode.id}
                                    onClick={() => isUnlocked && setSelectedDifficultyIndex(index)}
                                    disabled={!isUnlocked}
                                    className={`w-full py-3 px-4 rounded-xl border flex items-center justify-between transition-all relative group
                                        ${isSelected 
                                            ? `bg-slate-800 ${mode.border} ${mode.color} shadow-lg scale-[1.02]` 
                                            : isUnlocked 
                                                ? 'bg-slate-900/50 border-white/5 text-slate-400 hover:bg-slate-800' 
                                                : 'bg-black/40 border-transparent text-slate-700 opacity-60 cursor-not-allowed'}
                                    `}
                                >
                                    <div className="flex items-center gap-3">
                                        {isUnlocked ? (
                                            isSelected ? <Crown size={18} /> : <div className="w-[18px]" />
                                        ) : (
                                            <Lock size={18} />
                                        )}
                                        <div className="flex flex-col items-start">
                                            <span className="font-bold text-sm">{mode.name}</span>
                                            <span className="text-[10px] opacity-70">
                                                {mode.id === 'ENDLESS' ? '无限层数' : `通关目标: ${mode.maxFloor}层`}
                                            </span>
                                        </div>
                                    </div>
                                    {isUnlocked && isSelected && (
                                        <div className={`text-[10px] font-bold px-2 py-0.5 rounded bg-black/30 border border-white/10 flex items-center gap-1`}>
                                            <Flame size={10} /> 奖励: {mode.reward}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-2 space-y-3 w-64 shrink-0">
                        <button onClick={startGame} className="w-full py-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-lg rounded-2xl font-bold transition-all shadow-lg shadow-rose-900/30 flex items-center justify-center gap-3 group hover:scale-105 active:scale-95 border-t border-white/20">
                            <Play size={24} className="fill-white" />
                            开始挑战
                        </button>

                        <button onClick={() => setGameState('CHAOS_STORE')} className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-purple-300 text-base rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-3 group hover:scale-105 active:scale-95 border border-purple-500/20 hover:border-purple-500/50">
                            <Flame size={20} className="text-purple-500 group-hover:text-purple-400 transition-colors" />
                            混沌商店 <span className="bg-purple-900/50 px-2 py-0.5 rounded text-xs ml-1">{chaosPower}</span>
                        </button>
                    </div>
                </div>
                )}

                {gameState === 'CHAOS_STORE' && (
                    <div className="flex-1 flex flex-col bg-slate-900/90 backdrop-blur rounded-2xl border border-purple-500/20 overflow-hidden animate-in fade-in slide-in-from-bottom-4 shadow-2xl">
                        <div className="p-5 bg-gradient-to-r from-purple-900/30 to-slate-900/30 border-b border-purple-500/20 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-purple-200 flex items-center gap-2">
                                    <Sparkles className="text-purple-400" size={20} /> 混沌虚空
                                </h2>
                                <p className="text-xs text-purple-400/60 mt-1">消耗混沌之力，重铸命运</p>
                            </div>
                            <div className="flex items-center gap-1.5 bg-black/40 px-3 py-1.5 rounded-full border border-purple-500/30 text-purple-300 font-mono font-bold shadow-inner">
                                <Flame size={14} className="fill-purple-500 text-purple-500" /> {chaosPower}
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            {Object.entries(CHAOS_UPGRADES).map(([key, upgrade]) => {
                                const currentLevel = metaUpgrades[key] || 0;
                                const cost = upgrade.baseCost + (currentLevel * upgrade.costInc);
                                const canAfford = chaosPower >= cost;

                                return (
                                    <div key={key} className="bg-slate-800/60 p-3 rounded-xl border border-white/5 flex justify-between items-center group hover:bg-slate-800 hover:border-purple-500/30 transition-all">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-slate-200 text-sm">{upgrade.name}</span>
                                                <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/10">Lv.{currentLevel}</span>
                                            </div>
                                            <div className="text-xs text-slate-400 mt-1">{upgrade.desc}</div>
                                        </div>
                                        <button 
                                            onClick={() => buyUpgrade(key)}
                                            disabled={!canAfford}
                                            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 font-bold text-xs transition-all border ${
                                                canAfford 
                                                ? 'bg-purple-600 hover:bg-purple-500 border-purple-500 text-white shadow-lg active:scale-95' 
                                                : 'bg-slate-700 border-slate-600 text-slate-500 cursor-not-allowed opacity-50'
                                            }`}
                                        >
                                            <Flame size={12} className={canAfford ? 'fill-white' : ''} /> {cost}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="p-4 border-t border-white/5 bg-slate-900/80 backdrop-blur">
                            <button onClick={() => setGameState('MENU')} className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl font-bold transition-all border border-white/10 hover:border-white/20">
                                返回主菜单
                            </button>
                        </div>
                    </div>
                )}
                
                {/* 新增：技能替换界面 */}
                {gameState === 'SKILL_REPLACE' && pendingSkill && (
                    <div className="flex-1 flex flex-col bg-slate-900/95 backdrop-blur rounded-2xl border border-cyan-500/30 overflow-hidden animate-in fade-in zoom-in-95 shadow-2xl relative z-40">
                         <div className="p-4 bg-cyan-900/20 border-b border-cyan-500/30 text-center">
                            <h2 className="text-lg font-bold text-cyan-200 flex items-center justify-center gap-2">
                                <RotateCw className="text-cyan-400" /> 技能融合 / 替换
                            </h2>
                            <p className="text-xs text-cyan-400/60">技能栏已满，请选择一个技能进行替换</p>
                        </div>

                        <div className="flex-1 p-4 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
                            {/* 新获得的技能 */}
                            <div className="bg-slate-800/80 p-4 rounded-xl border-2 border-cyan-500/50 shadow-lg relative">
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cyan-600 text-white text-[10px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">New Skill</div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-cyan-900/40 rounded-lg flex items-center justify-center border border-cyan-500/50 text-cyan-400">
                                        <Book size={20} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-cyan-100">{pendingSkill.name} <span className="text-xs text-cyan-400">Lv.{pendingSkill.level}</span></div>
                                        <div className="text-xs text-slate-400">CD: {pendingSkill.cooldown} 回合</div>
                                    </div>
                                </div>
                                <div className="text-xs text-slate-300 leading-relaxed bg-black/20 p-2 rounded-lg">
                                    {pendingSkill.desc(pendingSkill.level)}
                                </div>
                            </div>

                            <div className="flex justify-center">
                                <ArrowDown className="text-slate-500 animate-bounce" />
                            </div>

                            {/* 现有技能列表 */}
                            <div className="space-y-2">
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Current Skills (Click to Replace)</p>
                                {player.skills.map((skill: any, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => handleReplaceSkill(idx)}
                                        className="w-full bg-slate-800 p-3 rounded-xl border border-white/5 flex items-center justify-between hover:bg-slate-700 hover:border-red-500/50 group transition-all"
                                    >
                                        <div className="flex items-center gap-3 text-left">
                                            <div className="w-8 h-8 bg-slate-900 rounded flex items-center justify-center text-slate-400 group-hover:text-red-400">
                                                <Book size={16} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-200 group-hover:text-red-300">{skill.name} <span className="text-xs opacity-60">Lv.{skill.level}</span></div>
                                                <div className="text-[10px] text-slate-500 group-hover:text-slate-400">{skill.desc(skill.level)}</div>
                                            </div>
                                        </div>
                                        <RefreshCcw size={16} className="text-slate-600 group-hover:text-red-500" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 border-t border-white/5 bg-slate-900/50">
                            <button onClick={handleDiscardPending} className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:text-amber-400 hover:border-amber-500/30 border border-transparent">
                                <Trash2 size={18} /> 回收技能书 (+{Math.floor(30 * floor * (pendingSkill.level || 1))} G)
                            </button>
                        </div>
                    </div>
                )}

                {(gameState === 'COMBAT' || gameState === 'LOOT' || gameState === 'REWARD_GIRL' || gameState === 'SHOP' || gameState === 'EVENT') && (
                <>
                    {/* 1. 敌人区域 */}
                    {(gameState === 'COMBAT' || (gameState === 'LOOT' && enemy && enemy.currentHp > 0) || (gameState === 'SKILL_REPLACE' && enemy && enemy.currentHp > 0)) && (
                    <div className="shrink-0 mb-3 animate-in fade-in slide-in-from-top-4">
                        <div className="bg-slate-900/60 backdrop-blur-sm p-4 rounded-2xl border border-white/5 relative shadow-xl">
                            {/* 背景光效 - 手动添加 overflow-hidden 到这一层，避免溢出到气泡 */}
                            <div className="absolute inset-0 rounded-2xl overflow-hidden -z-10 pointer-events-none">
                                <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-20 ${enemy?.isBoss ? 'bg-rose-600' : 'bg-blue-600'}`}></div>
                            </div>
                            
                            {enemy ? (
                                <>
                                    <div className="flex justify-between items-center mb-3">
                                        <span className={`font-black text-lg flex items-center gap-2 ${enemy.isBoss ? 'text-rose-400 drop-shadow-md' : 'text-slate-200'}`}>
                                            {enemy.isBoss && <Skull size={20} className="text-rose-500" />}
                                            {enemy.name}
                                        </span>
                                        {enemy.isBoss && enemy.charge && enemy.charge.isCharging && (
                                            <div className="text-xs bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 px-2 py-1 rounded font-bold animate-pulse flex items-center gap-1">
                                                <Zap size={12} className="fill-yellow-300"/> 蓄力: {enemy.charge.turnsLeft}
                                            </div>
                                        )}
                                        {/* 显示沉默/束缚状态图标 */}
                                        <div className="flex gap-1">
                                            {player.status.silenced > 0 && (
                                                <div className="bg-purple-900/50 border border-purple-500/50 text-purple-300 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 animate-pulse" title="沉默：无法使用技能">
                                                    <MicOff size={10} /> {player.status.silenced}
                                                </div>
                                            )}
                                            {player.status.rooted > 0 && (
                                                <div className="bg-amber-900/50 border border-amber-500/50 text-amber-300 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 animate-pulse" title="束缚：无法普通攻击">
                                                    <Lock size={10} /> {player.status.rooted}
                                                </div>
                                            )}
                                            <div className="bg-black/30 px-2.5 py-1 rounded-lg text-xs text-slate-400 font-mono border border-white/10">
                                                ATK <span className="text-rose-400 font-bold ml-1">{enemy.atk}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <MonsterVisual name={enemy.name} isBoss={enemy.isBoss} dialogue={activeDialogue} status={enemy.status} passives={enemy.passives} floor={floor} damageNumbers={damageNumbers} />
                                    <div className="relative h-4 bg-slate-950 rounded-full overflow-hidden border border-white/10 shadow-inner">
                                        <div className="h-full bg-gradient-to-r from-rose-900 via-rose-600 to-rose-500 transition-all duration-500 ease-out" style={{ width: `${(enemy.currentHp / enemy.maxHp) * 100}%` }} />
                                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white shadow-black drop-shadow-md tracking-wider">
                                            {enemy.currentHp} / {enemy.maxHp}
                                        </div>
                                    </div>
                                </>
                            ) : <div className="text-slate-600 text-center py-8 animate-pulse">寻找敌人...</div>}
                        </div>
                    </div>
                    )}

                    {/* 2. 动态区域 (商店/事件/日志) */}
                    {gameState === 'SHOP' ? (
                        <div className="flex-1 bg-slate-900/90 backdrop-blur p-4 rounded-2xl border border-amber-500/20 mb-4 overflow-y-auto custom-scrollbar animate-in zoom-in-95 flex flex-col">
                            <div className="flex items-center justify-between mb-4 pb-3 border-b border-amber-500/10 shrink-0">
                                <div className="flex items-center gap-2 text-amber-400">
                                    <ShoppingBag size={20} />
                                    <h3 className="font-bold text-lg">地精黑市</h3>
                                </div>
                                {/* 将按钮组移至顶部 */}
                                <div className="flex gap-2">
                                    <button onClick={refreshShop} className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/30 rounded-lg font-bold flex items-center gap-1 text-xs transition-all active:scale-95"><RefreshCcw size={12} /> 刷新 ({refreshCost})</button>
                                    <button onClick={nextLevel} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-bold text-xs transition-all border border-white/10 active:scale-95">离开</button>
                                </div>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pr-1">
                                
                                {/* 1. 杂货架 (图标网格) */}
                                {shopConsumables.length > 0 && (
                                    <div>
                                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 flex items-center gap-2"><FlaskConical size={10}/> 补给品</div>
                                        <div className="grid grid-cols-4 gap-2">
                                            {shopConsumables.map((item) => (
                                                <div key={item.id} className="relative aspect-square bg-slate-800/50 rounded-xl border border-white/5 hover:border-amber-500/50 hover:bg-slate-800 transition-all cursor-pointer group flex flex-col items-center justify-center p-1" 
                                                     onClick={() => setActiveTooltip(item.data.desc)}
                                                     onDoubleClick={(e) => { e.stopPropagation(); buyItem(item); }}>
                                                    <div className={`mb-1 transition-transform group-hover:scale-110 ${item.data.color}`}>
                                                        <item.data.icon size={20}/>
                                                    </div>
                                                    <div className="text-[9px] text-slate-300 font-bold w-full text-center truncate px-0.5">{item.data.name}</div>
                                                    <button onClick={(e) => { e.stopPropagation(); buyItem(item); }} className="absolute -bottom-1.5 px-1.5 py-0.5 bg-amber-700/90 text-white text-[9px] font-bold rounded-full border border-amber-500/50 flex items-center gap-0.5 shadow-sm active:scale-95 hover:bg-amber-600 transition-colors z-10">
                                                        <Coins size={8} /> {item.data.price}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* 2. 秘籍架 (详细列表) */}
                                {shopSkillBooks.length > 0 && (
                                    <div>
                                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 flex items-center gap-2"><Book size={10}/> 秘籍</div>
                                        <div className="space-y-2">
                                            {shopSkillBooks.map((item) => (
                                                <div key={item.id} className="bg-slate-800/60 rounded-xl border border-cyan-500/20 p-2 flex items-center gap-3 relative group hover:border-cyan-500/50 transition-all">
                                                    <div className="w-10 h-10 rounded-lg bg-cyan-950/50 flex items-center justify-center border border-cyan-500/30 text-cyan-400 shrink-0">
                                                        <Book size={20} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-cyan-100 text-sm">{item.data.name}</span>
                                                            <span className="text-[10px] bg-cyan-900/50 text-cyan-300 px-1.5 rounded border border-cyan-500/20">Lv.{item.data.level}</span>
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 leading-tight mt-0.5 line-clamp-2">{item.data.desc(item.data.level)}</div>
                                                        <div className="text-[9px] text-slate-500 mt-0.5 font-mono">CD: {item.data.cooldown} 回合</div>
                                                    </div>
                                                    <button onClick={() => buyItem(item)} className="shrink-0 px-3 py-2 bg-slate-700 hover:bg-amber-600 text-amber-400 hover:text-white rounded-lg font-bold text-xs border border-white/10 transition-all active:scale-95 flex flex-col items-center min-w-[50px]">
                                                        <Coins size={12} />
                                                        <span>{item.data.price}</span>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* 3. 军火库 (详细列表) */}
                                {shopEquipments.length > 0 && (
                                    <div>
                                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 flex items-center gap-2"><Shield size={10}/> 军火</div>
                                        <div className="space-y-2">
                                            {shopEquipments.map((item) => (
                                                <div key={item.id} className="bg-slate-800/60 rounded-xl border border-white/10 p-2 flex items-center gap-3 relative group hover:border-amber-500/30 transition-all">
                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${item.data.rarity === 'gold' ? 'bg-amber-900/20 border-amber-500/50 text-amber-400' : item.data.rarity === 'purple' ? 'bg-purple-900/20 border-purple-500/50 text-purple-400' : 'bg-slate-700 border-slate-600 text-slate-300'}`}>
                                                        {item.data.type === 'weapon' ? <Sword size={20}/> : <Shield size={20}/>}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`font-bold text-sm ${item.data.rarity === 'gold' ? 'text-amber-400' : item.data.rarity === 'purple' ? 'text-purple-400' : 'text-slate-200'}`}>
                                                                {item.data.name}
                                                            </span>
                                                            {item.data.enhanceLevel > 0 && <span className="text-[10px] text-cyan-400 font-mono">+{item.data.enhanceLevel}</span>}
                                                        </div>
                                                        <div className="text-[10px] text-slate-300 font-mono mt-0.5">
                                                            {item.data.stat.toUpperCase()}: <span className="text-white font-bold">{item.data.value}</span>
                                                        </div>
                                                        {item.data.passives.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5 mt-1">
                                                                {item.data.passives.map((p: any, i: number) => (
                                                                    <span key={i} className="text-[8px] px-1.5 py-0.5 bg-black/30 rounded text-slate-400 border border-white/5 truncate max-w-full" title={p.desc}>
                                                                        {p.name} {p.type === 'stat' || p.type === 'chance' ? `${Math.round(p.value*100)}%` : `+${p.value}`}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <button onClick={() => buyItem(item)} className="shrink-0 px-3 py-2 bg-slate-700 hover:bg-amber-600 text-amber-400 hover:text-white rounded-lg font-bold text-xs border border-white/10 transition-all active:scale-95 flex flex-col items-center min-w-[50px]">
                                                        <Coins size={12} />
                                                        <span>{item.data.price}</span>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {shopItems.length === 0 && <div className="text-center text-slate-600 py-12 italic text-xs">货架空空如也...</div>}

                                {/* 装备强化区保持在底部 */}
                                <div className="mt-4 pt-4 border-t border-white/10 pb-4">
                                    <div className="flex items-center gap-2 mb-3 text-cyan-400 text-sm font-bold uppercase tracking-wider">
                                        <Hammer size={14} /> 装备强化
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button onClick={() => enhanceEquipment('weapon')} disabled={!player.equipment.weapon} className="bg-slate-800/50 hover:bg-slate-700 disabled:opacity-40 p-3 rounded-xl border border-white/5 flex flex-col items-center gap-1 transition-all group relative overflow-hidden">
                                            <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold group-hover:text-rose-300"><Sword size={14} /> 强化武器</div>
                                            {player.equipment.weapon ? (<><span className="text-[10px] text-slate-400 font-mono">Lv.{player.equipment.weapon.enhanceLevel || 0} <span className="text-slate-600">→</span> <span className="text-cyan-300">Lv.{(player.equipment.weapon.enhanceLevel || 0) + 1}</span></span><span className="text-[10px] text-amber-400 font-bold flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded-full mt-1"><Coins size={10} /> {20 * Math.pow(2, player.equipment.weapon.enhanceLevel || 0)}</span></>) : <span className="text-[10px] text-slate-600 mt-2">无装备</span>}
                                            {player.equipment.weapon && (player.equipment.weapon.enhanceLevel + 1) % 10 === 0 && <div className="absolute top-0 right-0 w-3 h-3 bg-cyan-500 rounded-bl-lg animate-pulse" title="下一次强化将升级天赋！"></div>}
                                        </button>
                                        <button onClick={() => enhanceEquipment('armor')} disabled={!player.equipment.armor} className="bg-slate-800/50 hover:bg-slate-700 disabled:opacity-40 p-3 rounded-xl border border-white/5 flex flex-col items-center gap-1 transition-all group relative overflow-hidden">
                                            <div className="flex items-center gap-1.5 text-blue-400 text-xs font-bold group-hover:text-blue-300"><Shield size={14} /> 强化护甲</div>
                                            {player.equipment.armor ? (<><span className="text-[10px] text-slate-400 font-mono">Lv.{player.equipment.armor.enhanceLevel || 0} <span className="text-slate-600">→</span> <span className="text-cyan-300">Lv.{(player.equipment.armor.enhanceLevel || 0) + 1}</span></span><span className="text-[10px] text-amber-400 font-bold flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded-full mt-1"><Coins size={10} /> {20 * Math.pow(2, player.equipment.armor.enhanceLevel || 0)}</span></>) : <span className="text-[10px] text-slate-600 mt-2">无装备</span>}
                                            {player.equipment.armor && (player.equipment.armor.enhanceLevel + 1) % 10 === 0 && <div className="absolute top-0 right-0 w-3 h-3 bg-cyan-500 rounded-bl-lg animate-pulse" title="下一次强化将升级天赋！"></div>}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : gameState === 'EVENT' ? (
                        <div className="flex-1 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur p-8 rounded-2xl border border-blue-500/20 mb-4 text-center animate-in zoom-in-95">
                            <div className="w-20 h-20 bg-blue-900/20 rounded-full flex items-center justify-center mb-6 ring-2 ring-blue-500/20">
                                <Map size={40} className="text-blue-400 drop-shadow-lg" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3 tracking-wide">{randomEvent?.name}</h3>
                            <p className="text-slate-400 mb-8 leading-relaxed text-sm max-w-xs">{randomEvent?.desc}</p>
                            <button onClick={resolveEvent} className="px-10 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-blue-900/30 transition-all transform hover:scale-105 active:scale-95 border-t border-white/20">
                                继续前进
                            </button>
                        </div>
                    ) : (
                        <RenderLog logs={logs} logsEndRef={logsEndRef} />
                    )}

                    {/* 3. 底部控制台 (Glass Panel) */}
                    <div className="shrink-0 bg-slate-900/80 backdrop-blur-xl p-4 rounded-t-3xl border-t border-white/10 -mx-4 -mb-4 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-30 relative">
                        {/* 伤害飘字容器 (玩家) - 显示在控制台上方 */}
                        <div className="absolute top-0 left-0 right-0 pointer-events-none z-50 flex justify-center">
                             {damageNumbers.filter(n => n.target === 'player').map(num => (
                                 <div 
                                     key={num.id} 
                                     className={`absolute font-black drop-shadow-[0_4px_4px_rgba(0,0,0,1)] damage-popup select-none whitespace-nowrap
                                         ${num.type === 'crit' ? 'text-red-500 text-7xl z-50' : 
                                           num.type === 'heal' ? 'text-green-400 text-5xl z-40' : 
                                           num.type === 'magic' ? 'text-purple-300 text-5xl z-40' : 
                                           num.type === 'burn' ? 'text-orange-500 text-4xl z-30' : 
                                           num.type === 'gold' ? 'text-yellow-300 text-5xl z-40' :
                                           num.type === 'phys' ? 'text-amber-200 text-5xl z-40' :
                                           'text-white text-5xl z-30'}
                                     `}
                                     style={{ 
                                         transform: `translate(${num.offsetX}px, ${num.offsetY}px)`,
                                         top: '-60px' // Start slightly above the panel
                                     }}
                                 >
                                     {num.value}
                                 </div>
                             ))}
                        </div>

                        {/* 状态栏 */}
                        <div className="grid grid-cols-[auto_1fr] gap-4 mb-4">
                            <div className="flex flex-col justify-end">
                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Stats</div>
                                <div className="flex gap-2">
                                    <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-white/5">
                                        <Sword size={14} className="text-rose-400" /> 
                                        <span className="text-sm font-bold text-slate-200">{effectiveAtk}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-white/5">
                                        <Shield size={14} className="text-blue-400" /> 
                                        <span className="text-sm font-bold text-slate-200">{effectiveDef}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <StatBar icon={Heart} label="HP" value={player.currentHp} max={player.maxHp} color="text-rose-500" />
                                <StatBar icon={Zap} label="EXP" value={player.currentXp} max={player.maxXp} color="text-amber-500" isXp={true} />
                            </div>
                        </div>

                        {/* 装备槽 & 技能槽 */}
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 no-scrollbar items-center min-h-[42px]">
                             <div onClick={() => player.equipment.weapon && setActiveTooltip(`武器: ${player.equipment.weapon.name} (攻击+${player.equipment.weapon.value})\n强化: +${player.equipment.weapon.enhanceLevel || 0}\n${player.equipment.weapon.passives.map((p: any)=>p.desc).join('\n')}`)} className={`w-10 h-10 shrink-0 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer relative ${player.equipment.weapon ? (player.equipment.weapon.rarity === 'gold' ? 'bg-amber-900/20 border-amber-500/50 text-amber-400' : player.equipment.weapon.rarity === 'purple' ? 'bg-purple-900/20 border-purple-500/50 text-purple-400' : 'bg-slate-800 border-slate-600 text-slate-300') : 'bg-slate-900/50 border-slate-800 text-slate-700'}`}>
                                <Sword size={18} />
                                {player.equipment.weapon && player.equipment.weapon.enhanceLevel > 0 && (<div className="absolute -top-1.5 -right-1.5 bg-slate-900 text-[9px] px-1 rounded border border-white/10 font-mono text-cyan-400">+{player.equipment.weapon.enhanceLevel}</div>)}
                             </div>
                             <div onClick={() => player.equipment.armor && setActiveTooltip(`护甲: ${player.equipment.armor.name} (防御+${player.equipment.armor.value})\n强化: +${player.equipment.armor.enhanceLevel || 0}\n${player.equipment.armor.passives.map((p: any)=>p.desc).join('\n')}`)} className={`w-10 h-10 shrink-0 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer relative ${player.equipment.armor ? (player.equipment.armor.rarity === 'gold' ? 'bg-amber-900/20 border-amber-500/50 text-amber-400' : player.equipment.armor.rarity === 'purple' ? 'bg-purple-900/20 border-purple-500/50 text-purple-400' : 'bg-slate-800 border-slate-600 text-slate-300') : 'bg-slate-900/50 border-slate-800 text-slate-700'}`}>
                                <Shield size={18} />
                                {player.equipment.armor && player.equipment.armor.enhanceLevel > 0 && (<div className="absolute -top-1.5 -right-1.5 bg-slate-900 text-[9px] px-1 rounded border border-white/10 font-mono text-cyan-400">+{player.equipment.armor.enhanceLevel}</div>)}
                             </div>
                             <div className="w-px h-8 bg-white/10 mx-1"></div>
                             
                             {/* 技能显示区域 */}
                             {player.skills.map(skill => (
                                 <div 
                                    key={skill.id}
                                    onClick={() => setActiveTooltip(`${skill.name} (Lv.${skill.level})\n${skill.desc(skill.level)}\nCD: ${skill.cooldown} 回合`)}
                                    className={`w-10 h-10 shrink-0 rounded-lg border flex items-center justify-center transition-all cursor-pointer relative bg-slate-800 ${skill.currentCooldown > 0 ? 'border-red-500/50 text-red-500' : 'border-cyan-500/50 text-cyan-400'}`}
                                 >
                                     {skill.id === 'STEAL' ? <Hand size={16} /> : skill.id === 'QIANKUN' ? <Coins size={16} /> : skill.id === 'THROW' ? <Trash2 size={16} /> : skill.id === 'LEAF_CUTTER' ? <Flower2 size={16} /> : <Book size={16} />}
                                     <div className="absolute bottom-0.5 right-0.5 text-[8px] font-bold">Lv{skill.level}</div>
                                     {skill.currentCooldown > 0 && (
                                         <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg text-xs font-bold text-white">
                                             {skill.currentCooldown}
                                         </div>
                                     )}
                                 </div>
                             ))}
                             
                             {/* Buffs */}
                             <div className="flex gap-1.5">
                                {player.status.charging > 0 && (
                                    <div className="h-8 px-2 bg-yellow-900/30 border border-yellow-500/30 rounded-lg flex items-center gap-1 text-yellow-300 text-[10px] font-bold" onClick={() => setActiveTooltip("蓄力中：防御大幅提升，无法行动")}>
                                        <Zap size={12} /> 蓄力
                                    </div>
                                )}
                                {Object.entries(player.passives).map(([id, val]) => {
                                    const skill = PASSIVE_SKILLS.find(s => s.id === id); if (!skill) return null; let valDisplay = (['chance', 'stat', 'heal', 'gold', 'xp', 'heal_mod', 'potion_mod', 'kill_heal'].includes(skill.type)) ? `${Math.round(val * 100)}%` : `+${val}`;
                                    return (<div key={id} onClick={() => setActiveTooltip(`${skill.name}: ${skill.desc}`)} className={`h-8 px-2 bg-slate-800 border border-white/5 rounded-lg flex items-center gap-1 text-[10px] font-bold cursor-pointer whitespace-nowrap ${skill.color}`}><Layers size={10} /> {skill.name} {valDisplay}</div>)
                                })}
                             </div>
                        </div>

                        {/* 核心操作按钮 */}
                        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-4">
                            <div className="grid grid-cols-2 gap-2 h-14">
                                <button onClick={playerAttack} disabled={gameState !== 'COMBAT' || player.status.charging > 0 || player.status.rooted > 0 || player.isAnimating} className="bg-gradient-to-br from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl flex flex-col items-center justify-center gap-0.5 font-bold shadow-lg shadow-rose-900/20 active:scale-95 transition-all border-t border-white/20">
                                    <span className="flex items-center gap-1 text-sm"><Sword size={16} /> 攻击</span>
                                </button>
                                <button onClick={playerDefend} disabled={gameState !== 'COMBAT' || player.status.charging > 0 || player.isAnimating} className="bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl flex flex-col items-center justify-center gap-0.5 font-bold shadow-lg shadow-blue-900/20 active:scale-95 transition-all border-t border-white/20">
                                    <span className="flex items-center gap-1 text-sm"><Shield size={16} /> 防御</span>
                                </button>
                            </div>
                            
                            {/* 技能按钮栏 */}
                            {player.skills.length > 0 && (
                                <div className="flex gap-2">
                                    {player.skills.map(skill => (
                                        <button 
                                            key={skill.id} 
                                            onClick={() => useSkill(skill)} 
                                            disabled={gameState !== 'COMBAT' || skill.currentCooldown > 0 || player.status.charging > 0 || player.status.silenced > 0 || player.isAnimating}
                                            className={`h-14 w-14 rounded-xl flex flex-col items-center justify-center border-t border-white/20 shadow-lg active:scale-95 transition-all
                                                ${skill.currentCooldown > 0 || player.status.silenced > 0 ? 'bg-slate-800 text-slate-500 opacity-50 cursor-not-allowed' : 'bg-gradient-to-br from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 text-white'}
                                                ${skill.type === 'special' ? 'from-purple-600 to-indigo-700' : ''}
                                            `}
                                        >
                                            {skill.id === 'STEAL' ? <Hand size={16} /> : skill.id === 'QIANKUN' ? <Coins size={16} /> : skill.id === 'THROW' ? <Trash2 size={16} /> : skill.id === 'LEAF_CUTTER' ? <Flower2 size={16} /> : <Book size={16} />}
                                            <span className="text-[10px] font-bold mt-0.5 truncate w-full text-center px-1">{skill.name}</span>
                                            {skill.currentCooldown > 0 && <span className="absolute text-lg font-bold text-white drop-shadow-md">{skill.currentCooldown}</span>}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        {/* 快捷道具栏 */}
                        <div className="grid grid-cols-4 gap-2">
                            {Object.values(ITEMS).map((item) => (
                                <button key={item.id} onClick={() => useItem(item.id)} disabled={gameState !== 'COMBAT' || (player.inventory[item.id] || 0) === 0 || player.status.charging > 0 || player.isAnimating} className="bg-slate-800/80 hover:bg-slate-700 disabled:opacity-30 p-1.5 rounded-xl border border-white/5 flex flex-col items-center gap-1 relative group transition-all active:scale-95 h-14 justify-center">
                                    <div className={`text-slate-300 ${item.color}`}>
                                        <item.icon size={20} />
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-300 truncate w-full text-center leading-none">{item.name}</div>
                                    <span className="absolute -top-1.5 -right-1.5 bg-slate-950 text-white text-[9px] min-w-[18px] h-[18px] flex items-center justify-center rounded-full border border-slate-700 shadow-sm font-mono z-10">{player.inventory[item.id] || 0}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </>
                )}
                
                {/* 战利品弹窗 (优化版+装备对比) */}
                {gameState === 'LOOT' && loot && (
                    <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95">
                        <div className="bg-slate-900 p-6 rounded-3xl border border-amber-500/20 text-center w-full max-w-sm shadow-2xl relative max-h-[85vh] overflow-y-auto custom-scrollbar">
                            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-500/20 blur-[50px] rounded-full pointer-events-none"></div>
                            
                            <h3 className="text-xl font-bold text-amber-200 mb-6 tracking-wide flex items-center justify-center gap-2">
                                <Sparkles size={20} className="text-amber-400" />
                                {loot.type === 'equipment' ? `发现装备` : loot.type === 'skill_book' ? '发现技能书' : '发现战利品'}
                            </h3>
                            
                            {/* 装备对比界面 */}
                            {loot.type === 'equipment' ? (
                                <div className="space-y-2 mb-6">
                                    {player.equipment[loot.item.type as 'weapon'|'armor'] && (
                                        <div className="relative group">
                                            <div className="absolute -top-2.5 left-2 bg-slate-700 text-slate-300 text-[10px] px-2 py-0.5 rounded border border-white/10 uppercase font-bold tracking-wider z-10">当前装备</div>
                                            <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 opacity-70 group-hover:opacity-100 transition-opacity">
                                                <div className={`font-bold text-sm ${player.equipment[loot.item.type as 'weapon'|'armor'].rarity === 'gold' ? 'text-amber-400' : player.equipment[loot.item.type as 'weapon'|'armor'].rarity === 'purple' ? 'text-purple-400' : 'text-slate-300'}`}>{player.equipment[loot.item.type as 'weapon'|'armor'].name} {player.equipment[loot.item.type as 'weapon'|'armor'].enhanceLevel > 0 && <span className="text-cyan-500 ml-1">+{player.equipment[loot.item.type as 'weapon'|'armor'].enhanceLevel}</span>}</div>
                                                <div className="text-xs text-slate-400 mt-1">{player.equipment[loot.item.type as 'weapon'|'armor'].stat.toUpperCase()}: {player.equipment[loot.item.type as 'weapon'|'armor'].value}</div>
                                            </div>
                                            <div className="flex justify-center -my-2 relative z-20"><div className="bg-slate-900 rounded-full p-1 border border-white/10 shadow-sm"><ArrowDown size={14} className="text-slate-500" /></div></div>
                                        </div>
                                    )}
                                    <div className="relative">
                                        <div className="absolute -top-2.5 right-2 bg-amber-600 text-white text-[10px] px-2 py-0.5 rounded border border-amber-400 uppercase font-bold tracking-wider z-10">新装备</div>
                                        <div className="bg-slate-800 p-4 rounded-xl border border-amber-500/30 shadow-lg relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/10 blur-xl rounded-full -z-10"></div>
                                            <div className={`font-bold text-lg mb-1 ${loot.item.rarity === 'gold' ? 'text-amber-400' : loot.item.rarity === 'purple' ? 'text-purple-400' : 'text-white'}`}>{loot.item.name}{loot.item.enhanceLevel > 0 && <span className="text-cyan-400 ml-1 text-sm">(+{loot.item.enhanceLevel})</span>}</div>
                                            <div className="flex items-center justify-center gap-2 text-sm text-slate-300 font-mono bg-black/20 py-1.5 rounded-lg mb-2">
                                                <span className="uppercase text-slate-500 font-bold">{loot.item.stat}</span> 
                                                <span className="text-white font-bold">{loot.item.value}</span>
                                                {player.equipment[loot.item.type as 'weapon'|'armor'] && (<span className={`text-xs font-bold ${loot.item.value > player.equipment[loot.item.type as 'weapon'|'armor'].value ? 'text-emerald-400' : loot.item.value < player.equipment[loot.item.type as 'weapon'|'armor'].value ? 'text-red-400' : 'text-slate-500'}`}>{loot.item.value > player.equipment[loot.item.type as 'weapon'|'armor'].value ? `(+${loot.item.value - player.equipment[loot.item.type as 'weapon'|'armor'].value})` : loot.item.value < player.equipment[loot.item.type as 'weapon'|'armor'].value ? `(${loot.item.value - player.equipment[loot.item.type as 'weapon'|'armor'].value})` : '(-)'}</span>)}
                                            </div>
                                            {loot.item.passives.length > 0 && (<div className="flex flex-wrap gap-1.5 justify-center">{loot.item.passives.map((p: any, i: number) => (<span key={i} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-1 rounded border border-white/10">{p.name}</span>))}</div>)}
                                        </div>
                                    </div>
                                </div>
                            ) : loot.type === 'skill_book' ? (
                                // 技能书
                                <div className="mb-8">
                                    <div className={`w-24 h-24 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.5)] border-2 bg-slate-800 border-cyan-500/50 text-cyan-400`}>
                                        <Book size={48} />
                                    </div>
                                    <p className="text-slate-400 mb-1 uppercase text-xs tracking-widest font-bold">SKILL BOOK</p>
                                    <p className="text-2xl font-bold text-white mb-2">{loot.skill.name}</p>
                                    <p className="text-sm text-slate-400">{loot.skill.desc(loot.skill.level)}</p>
                                </div>
                            ) : (
                                // 其他物品
                                <>
                                    <div className={`w-24 h-24 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.5)] border-2 bg-slate-800 border-slate-600 text-slate-300`}>
                                        {loot.type === 'item' ? (
                                            <loot.item.icon size={48} className={loot.item.color} />
                                        ) : (
                                            <Gift size={48} className="text-amber-500" />
                                        )}
                                    </div>
                                    <div className="mb-8">
                                        <p className="text-slate-400 mb-1 uppercase text-xs tracking-widest font-bold">ACQUIRED</p>
                                        <p className="text-2xl font-bold text-white">{loot.type === 'item' ? `${loot.item.name} x${(loot.count as number) + (player.passives['EXTRA_LOOT'] || 0)}` : `${loot.name} (+${loot.value})`}</p>
                                    </div>
                                </>
                            )}

                            <div className="flex gap-3">
                                {loot.type === 'equipment' ? (
                                    <>
                                        <button onClick={discardLoot} className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-1 border border-white/5"><Trash2 size={16} /> 回收</button>
                                        <button onClick={equipLoot} className="flex-[2] py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-amber-900/20 transition-all flex items-center justify-center gap-1"><Check size={16} /> 装备</button>
                                    </>
                                ) : (
                                    <button onClick={claimLoot} className="w-full py-3.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold text-base shadow-lg shadow-amber-900/20 transition-all">
                                        收入囊中
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* 伙伴解救弹窗 ... same */}
                {gameState === 'REWARD_GIRL' && newCompanion && (
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 animate-in zoom-in duration-500">
                        <div className="bg-slate-900 p-8 rounded-[2rem] border border-pink-500/30 text-center w-full max-w-sm shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent"></div>
                            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-64 h-64 bg-pink-500/10 blur-[80px] rounded-full pointer-events-none"></div>
                            <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-purple-300 mb-6 drop-shadow-sm">BOSS 已被击败</h3>
                            <CompanionVisual color={newCompanion.color} />
                            <div className="mb-6"><p className="text-slate-400 text-xs mb-1 uppercase tracking-widest">Rescued</p><p className="text-2xl font-bold text-white mb-1">{newCompanion.name}</p><p className="text-sm text-slate-500">{newCompanion.title}</p></div>
                            <div className="bg-slate-950/60 p-4 rounded-xl mb-8 text-sm border border-pink-500/10 relative"><div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 text-pink-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-pink-500/30 uppercase">Buff Acquired</div><span className={`font-bold text-lg block mb-1 ${newCompanion.passive.color}`}>{newCompanion.passive.name}</span><p className="text-xs text-slate-400 leading-relaxed">{newCompanion.passive.desc}</p></div>
                            <button onClick={claimCompanion} className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white rounded-2xl font-bold text-lg shadow-xl shadow-pink-900/30 transition-all transform hover:scale-105 active:scale-95 border-t border-white/20">邀请加入队伍</button>
                        </div>
                    </div>
                )}

                {gameState === 'GAME_OVER' && (
                    <div className="absolute inset-0 bg-black/95 z-50 flex flex-col items-center justify-center animate-in zoom-in duration-500">
                        <div className="relative mb-8"><div className="absolute inset-0 bg-red-600/20 blur-[60px] rounded-full"></div><Skull size={80} className="text-rose-600 relative z-10 animate-pulse drop-shadow-[0_0_15px_rgba(225,29,72,0.5)]" /></div>
                        <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">胜败乃兵家常事</h2>
                        <div className="bg-slate-900 px-6 py-2 rounded-full border border-slate-800 mb-12"><p className="text-slate-400 text-sm font-mono">最终记录：第 <span className="text-white font-bold">{floor}</span> 层 - 关卡 {subFloor}</p></div>
                        <button onClick={() => setGameState('MENU')} className="px-10 py-3 bg-white hover:bg-slate-200 text-black font-bold text-lg rounded-full transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95"><Home size={20} /> 返回营地</button>
                    </div>
                )}

                {gameState === 'GAME_WIN' && (
                    <div className="absolute inset-0 bg-black/95 z-50 flex flex-col items-center justify-center animate-in zoom-in duration-500">
                        <div className="relative mb-8"><div className="absolute inset-0 bg-amber-500/20 blur-[60px] rounded-full"></div><Crown size={80} className="text-amber-400 relative z-10 animate-bounce drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" /></div>
                        <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500 mb-2 tracking-tighter">任务完成！</h2>
                        <p className="text-slate-400 mb-8 max-w-xs text-center">你已成功通关 <span className="text-amber-400 font-bold">{DIFFICULTY_MODES[selectedDifficultyIndex].name}</span> 模式</p>
                        
                        <div className="bg-slate-900/80 p-6 rounded-2xl border border-amber-500/20 mb-8 flex flex-col gap-3 w-64">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400">通关奖励</span>
                                <span className="text-purple-400 font-bold flex items-center gap-1">+{DIFFICULTY_MODES[selectedDifficultyIndex].reward} <Flame size={12}/></span>
                            </div>
                            {selectedDifficultyIndex < DIFFICULTY_MODES.length - 1 && selectedDifficultyIndex < unlockedDifficultyIndex && (
                                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-2">
                                    <span className="text-slate-400">解锁新难度</span>
                                    <span className={`font-bold flex items-center gap-1 ${DIFFICULTY_MODES[selectedDifficultyIndex + 1].color}`}>
                                        <Unlock size={12}/> {DIFFICULTY_MODES[selectedDifficultyIndex + 1].name}
                                    </span>
                                </div>
                            )}
                        </div>

                        <button onClick={() => setGameState('MENU')} className="px-10 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-white font-bold text-lg rounded-full transition-all flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95"><Home size={20} /> 返回营地</button>
                    </div>
                )}
            </main>
        </div>
    </div>
  );
}