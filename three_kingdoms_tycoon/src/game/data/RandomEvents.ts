// src/game/data/RandomEvents.ts

export interface RandomEvent {
  id: string
  title: string
  description: string
  effect: (players: any[], tiles: any[], currentPlayer: any) => void
}

export const randomEvents: RandomEvent[] = [
  {
    id: 'windfall',
    title: '天降横财',
    description: '所有玩家获得 500 两！',
    effect: (players) => {
      players.forEach((p) => {
        if (!p.isBankrupt) p.money += 500
      })
    },
  },
  {
    id: 'locust',
    title: '蝗灾',
    description: '所有拥有城池的玩家，随机一座城池等级 -1',
    effect: (players, tiles) => {
      players.forEach((p) => {
        if (!p.isBankrupt) {
          const ownedTiles = tiles.filter((t: any) => t.ownerId === p.id && t.level > 0)
          if (ownedTiles.length > 0) {
            const randomTile = ownedTiles[Math.floor(Math.random() * ownedTiles.length)]
            if (randomTile) randomTile.level = Math.max(0, randomTile.level - 1)
          }
        }
      })
    },
  },
  {
    id: 'tax',
    title: '税收',
    description: '所有人缴纳 10% 现金给系统',
    effect: (players) => {
      players.forEach((p) => {
        if (!p.isBankrupt) {
          const tax = Math.floor(p.money * 0.1)
          p.money -= tax
        }
      })
    },
  },
  {
    id: 'amnesty',
    title: '大赦天下',
    description: '所有在监狱里的人立刻释放！',
    effect: (players) => {
      players.forEach((p) => {
        if (p.status === 'jail') {
          p.status = 'normal'
          p.statusTurns = 0
        }
      })
    },
  },
  {
    id: 'chaos',
    title: '大混乱',
    description: '所有人的位置随机重置！',
    effect: (players, tiles) => {
      const totalTiles = tiles.length
      players.forEach((p) => {
        if (!p.isBankrupt) {
          p.positionIndex = Math.floor(Math.random() * totalTiles)
        }
      })
    },
  },
]

export function triggerRandomEvent(
  eventId: string,
  players: any[],
  tiles: any[],
  currentPlayer: any
): RandomEvent | null {
  const event = randomEvents.find((e) => e.id === eventId)
  if (event) {
    event.effect(players, tiles, currentPlayer)
    return event
  }
  return null
}

export function getRandomEvent(): RandomEvent {
  const index = Math.floor(Math.random() * randomEvents.length)
  return randomEvents[index] ?? randomEvents[0]!
}
