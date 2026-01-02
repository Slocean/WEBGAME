// src/stores/game.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  TileType,
  PlayerStatus,
  DeityType,
  CardCategory,
  Direction,
} from '../game/data/MapConstants'
import type { Tile } from '../game/data/MapData'
import type { Player, CharacterConfig } from '../game/data/PlayerData'
import type { Card } from '../game/data/CardData'
import { mapTiles } from '../game/data/MapData'
import { characters, initPlayers } from '../game/data/PlayerData'
import { allCards, getRandomCards } from '../game/data/CardData'

export const useGameStore = defineStore('game', () => {
  const gamePhase = ref<'waiting' | 'rolling' | 'moving' | 'action' | 'ended'>('waiting')
  const currentPlayerIndex = ref(0)
  const players = ref<Player[]>([])
  const tiles = ref<Tile[]>([...mapTiles])
  const deck = ref<Card[]>([...allCards])
  const shopCards = ref<Card[]>(getRandomCards(5))
  const isMoving = ref(false)
  const roundNumber = ref(1)
  const newsMessages = ref<string[]>([])
  const floatingTexts = ref<Array<{ text: string; x: number; y: number; color: number }>>([])
  const selectedCardId = ref<string | null>(null)
  const gameMessage = ref<string>('')
  const showDialog = ref(false)
  const dialogType = ref<
    'buy' | 'upgrade' | 'shop' | 'bank' | 'jail' | 'casino' | 'chance' | 'gameover'
  >('buy')
  const dialogData = ref<Record<string, any>>({})

  const currentPlayer = computed(() => players.value[currentPlayerIndex.value])

  const activePlayers = computed(() => players.value.filter((p) => !p.isBankrupt))

  function initGame(playerCount: number = 1, aiCount: number = 0) {
    const characterIds = ['sunbin', 'pangjuan', 'mozhi', 'guiguzi'].slice(0, playerCount)
    players.value = initPlayers(playerCount, aiCount, characterIds)
    currentPlayerIndex.value = 0
    gamePhase.value = 'waiting'
    roundNumber.value = 1
    shopCards.value = getRandomCards(5)
    addNews(`游戏开始！玩家数量：${playerCount}，AI数量：${aiCount}`)
  }

  function nextTurn() {
    let nextIndex = currentPlayerIndex.value + 1
    let skipped = 0

    while (skipped < players.value.length) {
      if (nextIndex >= players.value.length) {
        nextIndex = 0
        roundNumber.value++
      }
      const player = players.value[nextIndex]
      if (player && !player.isBankrupt) {
        break
      }
      nextIndex++
      skipped++
    }

    if (skipped >= players.value.length) {
      endGame()
      return
    }

    currentPlayerIndex.value = nextIndex
    gamePhase.value = 'waiting'

    const player = currentPlayer.value
    if (!player) return

    if (player.status !== PlayerStatus.NORMAL) {
      player.statusTurns--
      if (player.statusTurns <= 0) {
        player.status = PlayerStatus.NORMAL
        player.statusTurns = 0
        addNews(`${player.name} 状态恢复正常`)
      } else {
        addNews(`${player.name} 状态：${player.status}，剩余 ${player.statusTurns} 回合`)
        nextTurn()
        return
      }
    }

    if (player.deityType) {
      player.deityTurns--
      if (player.deityTurns <= 0) {
        player.deityType = null
        addNews(`${player.name} 神仙附身结束`)
      }
    }

    addNews(`轮到 ${player.name} 行动`)
  }

  function rollDice(): number {
    const dice = Math.floor(Math.random() * 6) + 1
    return dice
  }

  async function moveCurrentPlayer(steps: number): Promise<Tile | null> {
    const player = currentPlayer.value
    if (!player || isMoving.value || player.status !== PlayerStatus.NORMAL) return null

    isMoving.value = true
    gamePhase.value = 'moving'

    const currentIndex = player.positionIndex
    const direction = player.direction
    const path: number[] = []

    for (let i = 1; i <= steps; i++) {
      let nextIndex = (currentIndex + i * direction) % tiles.value.length
      if (nextIndex < 0) nextIndex += tiles.value.length
      path.push(nextIndex)
    }

    if (path.length === 0) return null
    const finalIndex = path[path.length - 1]
    if (finalIndex === undefined) return null

    for (const index of path) {
      player.positionIndex = index
      await new Promise((resolve) => setTimeout(resolve, 300))
    }

    const passedStart = path.some((idx, i) => {
      if (i === 0) return false
      const prev = path[i - 1]
      if (prev === undefined) return false
      return (
        (prev >= tiles.value.length - 3 && idx < 3) ||
        (prev < 3 && idx >= tiles.value.length - 3 && direction === -1)
      )
    })

    if (passedStart) {
      const salary = 200
      addMoney(player.id, salary)
      addNews(`${player.name} 经过起点，获得俸禄 ${salary} 两`)
    }

    isMoving.value = false
    gamePhase.value = 'action'

    const finalTile = tiles.value[finalIndex]
    return finalTile || null
  }

  function getTileById(id: number): Tile | undefined {
    return tiles.value.find((t) => t.id === id)
  }

  function buyTile(tileId: number) {
    const tile = getTileById(tileId)
    const player = currentPlayer.value

    if (!tile || !player || tile.type !== TileType.CITY || tile.ownerId !== null) return false
    if (player.money < tile.price) {
      showMessage('金钱不足！')
      return false
    }

    player.money -= tile.price
    tile.ownerId = player.id
    tile.level = 1
    addNews(`${player.name} 购买了 ${tile.name}，花费 ${tile.price} 两`)
    return true
  }

  function upgradeTile(tileId: number) {
    const tile = getTileById(tileId)
    const player = currentPlayer.value

    if (!tile || !player || tile.type !== TileType.CITY || tile.ownerId !== player.id) return false
    if (tile.level >= tile.maxLevel) {
      showMessage('已达到最高等级！')
      return false
    }

    const upgradeCost = Math.floor(tile.price * 0.5)
    if (player.money < upgradeCost) {
      showMessage('金钱不足！')
      return false
    }

    player.money -= upgradeCost
    tile.level++
    addNews(`${player.name} 升级了 ${tile.name} 到 ${tile.level} 级`)
    return true
  }

  function calculateRent(tile: Tile): number {
    if (tile.type !== TileType.CITY || !tile.ownerId) return 0
    return Math.floor(tile.baseRent * (tile.level + 1))
  }

  function payRent(tileId: number) {
    const tile = getTileById(tileId)
    const player = currentPlayer.value

    if (!tile || !player || !tile.ownerId || tile.ownerId === player.id) return 0

    const owner = players.value.find((p) => p.id === tile.ownerId)
    if (!owner || owner.isBankrupt) return 0

    let rent = calculateRent(tile)

    if (owner.deityType === DeityType.WEALTH_GOD) {
      rent = 0
    } else if (owner.deityType === DeityType.SMALL_WEALTH_GOD) {
      rent = Math.floor(rent / 2)
    }

    if (player.money < rent) {
      if (player.deposit >= rent) {
        player.deposit -= rent
        owner.deposit += rent
        addNews(`${player.name} 从钱庄取出 ${rent} 两付租金给 ${owner.name}`)
      } else if (player.deposit > 0) {
        player.deposit = 0
        owner.money += player.money + player.deposit
        player.money = 0
        addNews(`${player.name} 破产！变卖所有资产给 ${owner.name}`)
        player.isBankrupt = true
        transferAllTiles(player.id, owner.id)
        checkBankruptcy()
      } else {
        addNews(`${player.name} 破产！`)
        player.isBankrupt = true
        transferAllTiles(player.id, null)
        checkBankruptcy()
      }
    } else {
      player.money -= rent
      owner.money += rent
      addNews(`${player.name} 支付 ${rent} 两租金给 ${owner.name}`)
    }

    return rent
  }

  function transferAllTiles(fromPlayerId: number, toPlayerId: number | null) {
    tiles.value.forEach((tile) => {
      if (tile.ownerId === fromPlayerId) {
        tile.ownerId = toPlayerId
        if (toPlayerId === null) {
          tile.level = 0
        }
      }
    })
  }

  function checkBankruptcy() {
    const activeCount = activePlayers.value.length
    if (activeCount <= 1 && players.value.length > 1) {
      const winner = activePlayers.value[0]
      if (winner) {
        addNews(`游戏结束！${winner.name} 获胜！`)
        gamePhase.value = 'ended'
      }
    } else if (activeCount === 0) {
      addNews('游戏结束！所有人破产！')
      gamePhase.value = 'ended'
    }
  }

  function addMoney(playerId: number, amount: number) {
    const player = players.value.find((p) => p.id === playerId)
    if (player && !player.isBankrupt) {
      player.money += amount
    }
  }

  function deductMoney(playerId: number, amount: number): boolean {
    const player = players.value.find((p) => p.id === playerId)
    if (!player || player.isBankrupt) return false

    if (player.money >= amount) {
      player.money -= amount
      return true
    }
    return false
  }

  function depositMoney(playerId: number, amount: number) {
    const player = players.value.find((p) => p.id === playerId)
    if (!player || player.money < amount) return 0

    const actualAmount = Math.min(amount, player.money)
    player.money -= actualAmount
    player.deposit += Math.floor(actualAmount * 1.1)
    addNews(`${player.name} 存款 ${actualAmount} 两，获得利息后总额：${player.deposit}`)
    return actualAmount
  }

  function withdrawMoney(playerId: number, amount: number) {
    const player = players.value.find((p) => p.id === playerId)
    if (!player || player.deposit < amount) return 0

    const actualAmount = Math.min(amount, player.deposit)
    player.deposit -= actualAmount
    player.money += actualAmount
    addNews(`${player.name} 取款 ${actualAmount} 两`)
    return actualAmount
  }

  function buyCard(cardId: string) {
    const card = allCards.find((c) => c.id === cardId)
    const player = currentPlayer.value

    if (!card || !player) return false
    if (player.point < card.cost && player.money < card.cost) {
      showMessage('点券或金钱不足！')
      return false
    }

    if (player.point >= card.cost) {
      player.point -= card.cost
    } else {
      player.money -= card.cost
    }

    player.handCards.push(card.id)
    addNews(`${player.name} 购买了 ${card.nameCn}`)
    return true
  }

  function useCard(cardId: string, targetId?: number) {
    const card = allCards.find((c) => c.id === cardId)
    const player = currentPlayer.value

    if (!card || !player) return false
    const cardIndex = player.handCards.indexOf(cardId)
    if (cardIndex === -1) return false

    player.handCards.splice(cardIndex, 1)

    switch (card.effect.type) {
      case 'teleport_self':
        if (targetId !== undefined) {
          player.positionIndex = targetId
        }
        break
      case 'demolish':
        const tile = tiles.value.find((t) => t.id === targetId)
        if (tile) {
          tile.level = 0
          addNews(`${player.name} 使用釜底抽薪，${tile.name} 等级降为 0`)
        }
        break
      case 'upgrade':
        const upgradeTile = tiles.value.find((t) => t.id === targetId)
        if (upgradeTile && upgradeTile.ownerId === player.id) {
          upgradeTile.level = Math.min(upgradeTile.level + 1, upgradeTile.maxLevel)
          addNews(`${player.name} 使用树上开花，${upgradeTile.name} 升级`)
        }
        break
      default:
        addNews(`${player.name} 使用了 ${card.nameCn}`)
    }

    return true
  }

  function goToJail(playerId: number) {
    const player = players.value.find((p) => p.id === playerId)
    if (player) {
      player.status = PlayerStatus.JAIL
      player.statusTurns = 3
      const jailTile = tiles.value.find((t) => t.type === TileType.JAIL)
      if (jailTile) {
        player.positionIndex = jailTile.id
      }
      addNews(`${player.name} 被关进大牢！`)
    }
  }

  function goToHospital(playerId: number) {
    const player = players.value.find((p) => p.id === playerId)
    if (player) {
      player.status = PlayerStatus.HOSPITAL
      player.statusTurns = 1
      const hospitalTile = tiles.value.find((t) => t.type === TileType.HOSPITAL)
      if (hospitalTile) {
        player.positionIndex = hospitalTile.id
      }
      addNews(`${player.name} 进入医馆休息`)
    }
  }

  function addNews(message: string) {
    newsMessages.value.unshift(message)
    if (newsMessages.value.length > 10) {
      newsMessages.value.pop()
    }
  }

  function showMessage(msg: string) {
    gameMessage.value = msg
    setTimeout(() => {
      gameMessage.value = ''
    }, 2000)
  }

  function endGame() {
    gamePhase.value = 'ended'
    const sorted = [...players.value].sort((a, b) => b.money - a.money)
    addNews(`游戏结束！资产排名：${sorted.map((p) => p.name).join(' > ')}`)
  }

  function getPlayerById(id: number): Player | undefined {
    return players.value.find((p) => p.id === id)
  }

  function getTileOwnerPlayer(tileId: number): Player | undefined {
    const tile = getTileById(tileId)
    if (!tile || !tile.ownerId) return undefined
    return getPlayerById(tile.ownerId)
  }

  function triggerChanceEvent() {
    const events = [
      {
        title: '天降横财',
        effect: () => {
          players.value.forEach((p) => {
            if (!p.isBankrupt) {
              p.money += 500
            }
          })
          addNews('天降横财！所有玩家获得 500 两！')
        },
      },
      {
        title: '蝗灾',
        effect: () => {
          tiles.value.forEach((tile) => {
            if (tile.type === TileType.CITY && tile.ownerId && tile.level > 0) {
              const owner = getPlayerById(tile.ownerId)
              if (owner && !owner.isBankrupt && Math.random() > 0.5) {
                tile.level = Math.max(0, tile.level - 1)
              }
            }
          })
          addNews('蝗灾！部分城池等级下降！')
        },
      },
      {
        title: '税收',
        effect: () => {
          players.value.forEach((p) => {
            if (!p.isBankrupt) {
              const tax = Math.floor(p.money * 0.1)
              p.money -= tax
            }
          })
          addNews('税收！所有人缴纳 10% 现金！')
        },
      },
      {
        title: '大赦天下',
        effect: () => {
          players.value.forEach((p) => {
            if (p.status === PlayerStatus.JAIL) {
              p.status = PlayerStatus.NORMAL
              p.statusTurns = 0
            }
          })
          addNews('大赦天下！所有在监狱里的人释放！')
        },
      },
      {
        title: '大混乱',
        effect: () => {
          const totalTiles = tiles.value.length
          players.value.forEach((p) => {
            if (!p.isBankrupt) {
              p.positionIndex = Math.floor(Math.random() * totalTiles)
            }
          })
          addNews('大混乱！所有人位置随机重置！')
        },
      },
    ]
    const randomIndex = Math.floor(Math.random() * events.length)
    const event = events[randomIndex]
    if (event) {
      event.effect()
      return event.title
    }
    return ''
  }

  function applyDeity(deityType: DeityType) {
    const player = currentPlayer.value
    if (!player) return

    player.deityType = deityType
    player.deityTurns = 5 + Math.floor(Math.random() * 3)

    switch (deityType) {
      case DeityType.WEALTH_GOD:
        addNews(`${player.name} 获得大财神附身！所有支出全免！`)
        break
      case DeityType.SMALL_WEALTH_GOD:
        addNews(`${player.name} 获得小财神附身！买地半价！`)
        break
      case DeityType.POVERTY_GOD:
        addNews(`${player.name} 遭遇大衰神！所有支出加倍！`)
        break
      case DeityType.LAND_GOD:
        addNews(`${player.name} 获得土地公附身！`)
        break
      case DeityType.DEVIL:
        addNews(`${player.name} 遭遇糊涂鬼！将梦游行动！`)
        break
    }
  }

  function getDeityBonusMultiplier(): number {
    const player = currentPlayer.value
    if (!player || !player.deityType) return 1

    if (player.deityType === DeityType.WEALTH_GOD) return 0
    if (player.deityType === DeityType.SMALL_WEALTH_GOD) return 0.5
    if (player.deityType === DeityType.POVERTY_GOD) return 2
    return 1
  }

  return {
    gamePhase,
    currentPlayerIndex,
    currentPlayer,
    players,
    tiles,
    deck,
    shopCards,
    isMoving,
    roundNumber,
    newsMessages,
    floatingTexts,
    selectedCardId,
    gameMessage,
    showDialog,
    dialogType,
    dialogData,
    activePlayers,
    initGame,
    nextTurn,
    rollDice,
    moveCurrentPlayer,
    getTileById,
    buyTile,
    upgradeTile,
    calculateRent,
    payRent,
    addMoney,
    deductMoney,
    depositMoney,
    withdrawMoney,
    buyCard,
    useCard,
    goToJail,
    goToHospital,
    addNews,
    showMessage,
    endGame,
    getPlayerById,
    getTileOwnerPlayer,
    triggerChanceEvent,
    applyDeity,
    getDeityBonusMultiplier,
  }
})
