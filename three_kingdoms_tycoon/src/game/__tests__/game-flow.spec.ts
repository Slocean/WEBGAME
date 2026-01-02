// src/game/__tests__/game-flow.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useGameStore } from '../../stores/game'
import { mapTiles } from '../data/MapData'
import { TileType, PlayerStatus, DeityType } from '../data/MapConstants'

describe('Complete Game Flow', () => {
  let gameStore: ReturnType<typeof useGameStore>

  beforeEach(() => {
    const pinia = createPinia()
    setActivePinia(pinia)
    gameStore = useGameStore()
  })

  describe('Game Setup', () => {
    it('should initialize game with 2 players', () => {
      gameStore.initGame(2, 0)

      expect(gameStore.players.length).toBe(2)
      expect(gameStore.roundNumber).toBe(1)
      expect(gameStore.gamePhase).toBe('waiting')
      expect(gameStore.currentPlayerIndex).toBe(0)
    })

    it('should initialize game with AI players', () => {
      gameStore.initGame(2, 1)

      expect(gameStore.players.length).toBe(2)
      expect(gameStore.players[1].isAI).toBe(true)
    })

    it('should initialize game with 4 players', () => {
      gameStore.initGame(4, 0)

      expect(gameStore.players.length).toBe(4)
      expect(gameStore.players[0].name).toBe('孙膑')
      expect(gameStore.players[1].name).toBe('庞涓')
      expect(gameStore.players[2].name).toBe('墨子')
      expect(gameStore.players[3].name).toBe('鬼谷子')
    })

    it('should reset shop cards on init', () => {
      gameStore.initGame(1, 0)
      expect(gameStore.shopCards.length).toBe(5)
    })
  })

  describe('Turn System', () => {
    beforeEach(() => {
      gameStore.initGame(2, 0)
    })

    it('should start with first player', () => {
      expect(gameStore.currentPlayer?.name).toBe('孙膑')
    })

    it('should switch to next player after endTurn', () => {
      const firstPlayer = gameStore.currentPlayer

      gameStore.nextTurn()

      expect(gameStore.currentPlayer).not.toBe(firstPlayer)
      expect(gameStore.currentPlayer?.name).toBe('庞涓')
      expect(gameStore.gamePhase).toBe('waiting')
    })

    it('should handle player bankruptcy and skip', () => {
      gameStore.players[1].isBankrupt = true

      gameStore.nextTurn()

      expect(gameStore.currentPlayer?.name).toBe('孙膑')
    })

    it('should handle all players bankrupt', () => {
      gameStore.players.forEach((p) => (p.isBankrupt = true))

      gameStore.nextTurn()

      expect(gameStore.gamePhase).toBe('ended')
    })

    it('should increment round on full cycle', () => {
      gameStore.nextTurn()
      expect(gameStore.roundNumber).toBe(1)

      gameStore.nextTurn()
      expect(gameStore.roundNumber).toBe(2)
    })
  })

  describe('Dice and Movement', () => {
    beforeEach(() => {
      gameStore.initGame(2, 0)
    })

    it('should roll dice between 1 and 6', () => {
      for (let i = 0; i < 100; i++) {
        const dice = gameStore.rollDice()
        expect(dice).toBeGreaterThanOrEqual(1)
        expect(dice).toBeLessThanOrEqual(6)
      }
    })

    it('should move player position', async () => {
      const player = gameStore.currentPlayer
      const initialPos = player.positionIndex

      const steps = gameStore.rollDice()
      const tile = await gameStore.moveCurrentPlayer(steps)

      expect(player.positionIndex).not.toBe(initialPos)
      expect(tile).toBeDefined()
    })

    it('should not move when status is not normal', async () => {
      const player = gameStore.currentPlayer
      const initialPos = player.positionIndex
      player.status = PlayerStatus.JAIL

      const result = await gameStore.moveCurrentPlayer(3)

      expect(result).toBeNull()
      expect(player.positionIndex).toBe(initialPos)
    })
  })

  describe('Property System', () => {
    beforeEach(() => {
      gameStore.initGame(2, 0)
    })

    it('should buy unowned city', () => {
      const player = gameStore.currentPlayer
      const cityTile = mapTiles.find((t) => t.type === TileType.CITY && t.ownerId === null)

      if (cityTile) {
        const initialMoney = player.money
        const success = gameStore.buyTile(cityTile.id)

        expect(success).toBe(true)
        expect(cityTile.ownerId).toBe(player.id)
        expect(cityTile.level).toBe(1)
        expect(player.money).toBeLessThan(initialMoney)
      }
    })

    it('should not buy owned city', () => {
      const cityTile = mapTiles.find((t) => t.type === TileType.CITY && t.ownerId === null)

      if (cityTile) {
        gameStore.buyTile(cityTile.id)
        const success = gameStore.buyTile(cityTile.id)
        expect(success).toBe(false)
      }
    })

    it('should upgrade owned city', () => {
      const cityTile = mapTiles.find((t) => t.type === TileType.CITY && t.ownerId === null)

      if (cityTile) {
        gameStore.buyTile(cityTile.id)
        const player = gameStore.currentPlayer
        const initialMoney = player.money
        const initialLevel = cityTile.level

        const success = gameStore.upgradeTile(cityTile.id)

        expect(success).toBe(true)
        expect(cityTile.level).toBe(initialLevel + 1)
        expect(player.money).toBeLessThan(initialMoney)
      }
    })

    it('should calculate rent correctly for owned city', () => {
      const cityTile = mapTiles.find((t) => t.type === TileType.CITY && t.ownerId === null)

      if (cityTile) {
        const player = gameStore.currentPlayer
        const baseRent = cityTile.baseRent

        gameStore.buyTile(cityTile.id)
        cityTile.level = 3

        const rent = gameStore.calculateRent(cityTile)

        expect(rent).toBe(baseRent * (3 + 1))
      }
    })
  })

  describe('Special Tiles', () => {
    beforeEach(() => {
      gameStore.initGame(2, 0)
    })

    it('should handle shop tile', () => {
      const shopTile = mapTiles.find((t) => t.type === TileType.SHOP)
      expect(shopTile).toBeDefined()
    })

    it('should handle bank tile', () => {
      const bankTile = mapTiles.find((t) => t.type === TileType.BANK)
      expect(bankTile).toBeDefined()
    })

    it('should deposit money', () => {
      const player = gameStore.currentPlayer
      player.money = 1000

      const deposited = gameStore.depositMoney(player.id, 500)

      expect(deposited).toBe(500)
      expect(player.money).toBe(500)
      expect(player.deposit).toBeGreaterThan(0)
    })

    it('should withdraw money', () => {
      const player = gameStore.currentPlayer
      player.deposit = 500
      player.money = 2000

      const withdrawn = gameStore.withdrawMoney(player.id, 300)

      expect(withdrawn).toBe(300)
      expect(player.deposit).toBe(200)
      expect(player.money).toBe(2000 + 300)
    })

    it('should handle hospital tile', () => {
      const player = gameStore.currentPlayer

      gameStore.goToHospital(player.id)

      expect(player.status).toBe(PlayerStatus.HOSPITAL)
      expect(player.statusTurns).toBe(1)
    })

    it('should handle jail tile', () => {
      const player = gameStore.currentPlayer

      gameStore.goToJail(player.id)

      expect(player.status).toBe(PlayerStatus.JAIL)
      expect(player.statusTurns).toBe(3)
    })
  })

  describe('Card System', () => {
    beforeEach(() => {
      gameStore.initGame(2, 0)
    })

    it('should buy card from shop', () => {
      const player = gameStore.currentPlayer
      const cardId = gameStore.shopCards[0]?.id

      if (cardId) {
        const initialHandSize = player.handCards.length

        const success = gameStore.buyCard(cardId)

        expect(success).toBe(true)
        expect(player.handCards.length).toBe(initialHandSize + 1)
      }
    })

    it('should use card', () => {
      const player = gameStore.currentPlayer
      const cardId = gameStore.shopCards[0]?.id

      if (cardId) {
        gameStore.buyCard(cardId)
        const initialHandSize = player.handCards.length

        const success = gameStore.useCard(cardId)

        expect(success).toBe(true)
        expect(player.handCards.length).toBe(initialHandSize - 1)
      }
    })

    it('should not use card not in hand', () => {
      const success = gameStore.useCard('move_run')
      expect(success).toBe(false)
    })
  })

  describe('Chance Events', () => {
    beforeEach(() => {
      gameStore.initGame(2, 0)
    })

    it('should trigger chance event', () => {
      gameStore.triggerChanceEvent()
      expect(gameStore.newsMessages.length).toBeGreaterThan(0)
    })
  })

  describe('Deity System', () => {
    beforeEach(() => {
      gameStore.initGame(2, 0)
    })

    it('should apply deity', () => {
      const player = gameStore.currentPlayer

      gameStore.applyDeity(DeityType.WEALTH_GOD)

      expect(player.deityType).toBeDefined()
      expect(player.deityTurns).toBeGreaterThan(0)
    })

    it('should get deity bonus multiplier for wealth god', () => {
      expect(gameStore.getDeityBonusMultiplier()).toBe(1)

      gameStore.applyDeity(DeityType.WEALTH_GOD)
      expect(gameStore.getDeityBonusMultiplier()).toBe(0)
    })

    it('should get deity bonus multiplier for poverty god', () => {
      gameStore.applyDeity(DeityType.POVERTY_GOD)
      expect(gameStore.getDeityBonusMultiplier()).toBe(2)
    })
  })

  describe('Complete Game Simulation', () => {
    it('should complete 3 rounds without errors', async () => {
      gameStore.initGame(2, 0)

      for (let round = 1; round <= 3; round++) {
        for (let playerIdx = 0; playerIdx < 2; playerIdx++) {
          expect(gameStore.roundNumber).toBe(round)
          expect(gameStore.currentPlayerIndex).toBe(playerIdx)

          const steps = gameStore.rollDice()
          await gameStore.moveCurrentPlayer(steps)

          const tile = mapTiles[gameStore.currentPlayer.positionIndex]

          if (tile.type === TileType.CITY && tile.ownerId === null) {
            gameStore.buyTile(tile.id)
          }

          gameStore.nextTurn()
        }
      }

      expect(gameStore.gamePhase).toBe('waiting')
    }, 15000)
  })
})
