// src/game/data/CardData.ts

import { CardCategory } from './MapConstants'

export interface Card {
  id: string
  name: string
  nameCn: string
  category: CardCategory
  description: string
  cost: number
  effect: CardEffect
}

export interface CardEffect {
  type: string
  value?: number
  target?: 'self' | 'opponent' | 'all_opponents' | 'city' | 'random'
  condition?: string
}

export const allCards: Card[] = [
  // 移动类
  {
    id: 'move_run',
    name: 'Run Away',
    nameCn: '走为上',
    category: CardCategory.MOVEMENT,
    description: '控制掷骰子的点数（1-6 任意选）',
    cost: 30,
    effect: { type: 'control_dice', value: 6 },
  },
  {
    id: 'move_camouflage',
    name: 'Camouflage',
    nameCn: '瞒天过海',
    category: CardCategory.MOVEMENT,
    description: '本回合隐身，路过敌方城池免交过路费',
    cost: 40,
    effect: { type: 'invisible', value: 1 },
  },
  {
    id: 'move_uturn',
    name: 'U-Turn',
    nameCn: '反客为主',
    category: CardCategory.MOVEMENT,
    description: '让指定对手下回合倒着走',
    cost: 35,
    effect: { type: 'reverse_direction', target: 'opponent' },
  },
  {
    id: 'move_teleport_enemy',
    name: 'Teleport Enemy',
    nameCn: '调虎离山',
    category: CardCategory.MOVEMENT,
    description: '将指定对手强制传送到最烂的地方',
    cost: 50,
    effect: { type: 'teleport_enemy', target: 'opponent' },
  },
  {
    id: 'move_teleport_self',
    name: 'Teleport Self',
    nameCn: '暗度陈仓',
    category: CardCategory.MOVEMENT,
    description: '自己瞬间传送到地图任意格子',
    cost: 45,
    effect: { type: 'teleport_self', target: 'self' },
  },

  // 经济类
  {
    id: 'econ_steal_card',
    name: 'Steal Card',
    nameCn: '顺手牵羊',
    category: CardCategory.ECONOMY,
    description: '随机窃取指定对手的一张手牌',
    cost: 25,
    effect: { type: 'steal_card', target: 'opponent' },
  },
  {
    id: 'econ_steal_money',
    name: 'Steal Money',
    nameCn: '趁火打劫',
    category: CardCategory.ECONOMY,
    description: '当对手处于负面状态时，抢夺 20% 现金',
    cost: 35,
    effect: { type: 'steal_money', value: 0.2, target: 'opponent' },
  },
  {
    id: 'econ_global_steal',
    name: 'Global Steal',
    nameCn: '浑水摸鱼',
    category: CardCategory.ECONOMY,
    description: '所有对手给你 200 两',
    cost: 60,
    effect: { type: 'global_steal', value: 200 },
  },
  {
    id: 'econ_swap_asset',
    name: 'Swap Asset',
    nameCn: '偷梁换柱',
    category: CardCategory.ECONOMY,
    description: '将自己的一块低级地和对手的高级地互换',
    cost: 80,
    effect: { type: 'swap_asset', target: 'opponent' },
  },

  // 破坏类
  {
    id: 'damage_demolish',
    name: 'Demolish',
    nameCn: '釜底抽薪',
    category: CardCategory.DAMAGE,
    description: '指定敌方城市等级直接降为 0',
    cost: 50,
    effect: { type: 'demolish', target: 'city' },
  },
  {
    id: 'damage_landmine',
    name: 'Landmine',
    nameCn: '笑里藏刀',
    category: CardCategory.DAMAGE,
    description: '在当前格子埋雷，下一个踩到的人进医院',
    cost: 45,
    effect: { type: 'landmine' },
  },
  {
    id: 'damage_blockade',
    name: 'Blockade',
    nameCn: '关门捉贼',
    category: CardCategory.DAMAGE,
    description: '放置路障，经过的人必须停在这里',
    cost: 40,
    effect: { type: 'blockade' },
  },
  {
    id: 'damage_frameup',
    name: 'Frame Up',
    nameCn: '借刀杀人',
    category: CardCategory.DAMAGE,
    description: '陷害对手，让他直接进监狱',
    cost: 55,
    effect: { type: 'frameup', target: 'opponent' },
  },

  // 防御类
  {
    id: 'defense_ghost',
    name: 'Ghost Town',
    nameCn: '空城计',
    category: CardCategory.DEFENSE,
    description: '对手走到这里不仅不收钱，还被吓得后退 3 格',
    cost: 35,
    effect: { type: 'ghost_town', target: 'city' },
  },
  {
    id: 'defense_immunity',
    name: 'Immunity',
    nameCn: '金蝉脱壳',
    category: CardCategory.DEFENSE,
    description: '抵挡一次对手的计策攻击',
    cost: 30,
    effect: { type: 'immunity' },
  },
  {
    id: 'defense_rest',
    name: 'Rest',
    nameCn: '以逸待劳',
    category: CardCategory.DEFENSE,
    description: '原地不动 1 回合，过路费收入翻倍',
    cost: 25,
    effect: { type: 'rest' },
  },

  // 特殊类
  {
    id: 'special_seduce',
    name: 'Seduce',
    nameCn: '美人计',
    category: CardCategory.SPECIAL,
    description: '指定对手停止行动 3 回合',
    cost: 70,
    effect: { type: 'seduce', value: 3, target: 'opponent' },
  },
  {
    id: 'special_upgrade',
    name: 'Upgrade',
    nameCn: '树上开花',
    category: CardCategory.SPECIAL,
    description: '指定自己的一座城池等级 +1',
    cost: 60,
    effect: { type: 'upgrade', target: 'city' },
  },
  {
    id: 'special_combo',
    name: 'Combo',
    nameCn: '连环计',
    category: CardCategory.SPECIAL,
    description: '本回合可以使用两张卡牌',
    cost: 50,
    effect: { type: 'combo' },
  },
  {
    id: 'special_revive',
    name: 'Revive',
    nameCn: '借尸还魂',
    category: CardCategory.SPECIAL,
    description: '破产时强制复活，获得 1000 两（全场限一次）',
    cost: 100,
    effect: { type: 'revive' },
  },
]

export function getCardById(id: string): Card | undefined {
  return allCards.find((card) => card.id === id)
}

export function getRandomCards(count: number = 5): Card[] {
  const shuffled = [...allCards].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export function getCardsByCategory(category: CardCategory): Card[] {
  return allCards.filter((card) => card.category === category)
}
