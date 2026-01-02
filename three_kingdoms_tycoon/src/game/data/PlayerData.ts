// src/game/data/PlayerData.ts

import { PlayerStatus, DeityType } from './MapConstants'

export interface Player {
  id: number
  name: string
  characterId: string
  color: number
  money: number
  deposit: number
  positionIndex: number
  direction: number
  status: PlayerStatus
  statusTurns: number
  cards: string[]
  handCards: string[]
  point: number
  deityType: DeityType | null
  deityTurns: number
  isBankrupt: boolean
  isAI: boolean
  icon: string
}

export interface CharacterConfig {
  id: string
  name: string
  description: string
  color: number
  icon: string
  bonus: {
    type: string
    value: number | string
  }
}

export const characters: CharacterConfig[] = [
  {
    id: 'sunbin',
    name: '孙膑',
    description: '智力型：初始自带 2 张计策卡',
    color: 0x4A90D9,
    icon: '🧠',
    bonus: { type: 'extra_cards', value: 2 },
  },
  {
    id: 'pangjuan',
    name: '庞涓',
    description: '力量型：初始金钱多 500 两',
    color: 0xD94A4A,
    icon: '💪',
    bonus: { type: 'extra_money', value: 500 },
  },
  {
    id: 'mozhi',
    name: '墨子',
    description: '防守型：初始自带一个"城防工具"',
    color: 0x4AD94A,
    icon: '🛡️',
    bonus: { type: 'defense_tool', value: 1 },
  },
  {
    id: 'guiguzi',
    name: '鬼谷子',
    description: '隐藏角色：神仙附身时间延长 1 回合',
    color: 0x9B4AD9,
    icon: '👻',
    bonus: { type: 'deity_extend', value: 1 },
  },
]

export function createPlayer(
  id: number,
  character: CharacterConfig,
  isAI: boolean = false,
  initialCards: string[] = []
): Player {
  return {
    id,
    name: character.name,
    characterId: character.id,
    color: character.color,
    money: 2000,
    deposit: 0,
    positionIndex: 0,
    direction: 1,
    status: PlayerStatus.NORMAL,
    statusTurns: 0,
    cards: [...initialCards],
    handCards: [],
    point: 0,
    deityType: null,
    deityTurns: 0,
    isBankrupt: false,
    isAI,
    icon: character.icon,
  }
}

export function getCharacterById(id: string): CharacterConfig | undefined {
  return characters.find((c) => c.id === id)
}

export function initPlayers(
  playerCount: number,
  aiCount: number,
  characterIds: string[]
): Player[] {
  const players: Player[] = []
  const usedCharacters = [...characterIds]

  for (let i = 0; i < playerCount; i++) {
    const charId = usedCharacters[i] || characters[i % characters.length]?.id || 'sunbin'
    const character = getCharacterById(charId) || characters[0]
    if (!character) continue
    const isAI = i >= playerCount - aiCount
    let player = createPlayer(i + 1, character, isAI)

    switch (character.bonus.type) {
      case 'extra_cards':
        player.cards = ['move_run', 'defense_immunity']
        break
      case 'extra_money':
        player.money += 500
        break
      case 'deity_extend':
        player.deityTurns = 1
        break
    }

    players.push(player)
  }

  return players
}
