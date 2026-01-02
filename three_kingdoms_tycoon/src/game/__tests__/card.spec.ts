// src/game/__tests__/card.spec.ts
import { describe, it, expect } from 'vitest'
import { allCards, getCardById, getRandomCards, getCardsByCategory } from '../data/CardData'
import { CardCategory } from '../data/MapConstants'

describe('Card System', () => {
  it('should have 20 cards total', () => {
    expect(allCards.length).toBe(20)
  })

  it('should have all required categories', () => {
    const categories = new Set(allCards.map(c => c.category))
    expect(categories.has(CardCategory.MOVEMENT)).toBe(true)
    expect(categories.has(CardCategory.ECONOMY)).toBe(true)
    expect(categories.has(CardCategory.DAMAGE)).toBe(true)
    expect(categories.has(CardCategory.DEFENSE)).toBe(true)
    expect(categories.has(CardCategory.SPECIAL)).toBe(true)
  })

  it('should get card by id', () => {
    const card = getCardById('move_run')
    expect(card).toBeDefined()
    expect(card?.nameCn).toBe('走为上')
  })

  it('should return undefined for invalid card id', () => {
    const card = getCardById('invalid_card')
    expect(card).toBeUndefined()
  })

  it('should have correct number of movement cards', () => {
    const movementCards = allCards.filter(c => c.category === CardCategory.MOVEMENT)
    expect(movementCards.length).toBe(5)
  })

  it('should have correct number of economy cards', () => {
    const economyCards = allCards.filter(c => c.category === CardCategory.ECONOMY)
    expect(economyCards.length).toBe(4)
  })

  it('should have correct number of damage cards', () => {
    const damageCards = allCards.filter(c => c.category === CardCategory.DAMAGE)
    expect(damageCards.length).toBe(4)
  })

  it('should have correct number of defense cards', () => {
    const defenseCards = allCards.filter(c => c.category === CardCategory.DEFENSE)
    expect(defenseCards.length).toBe(3)
  })

  it('should have correct number of special cards', () => {
    const specialCards = allCards.filter(c => c.category === CardCategory.SPECIAL)
    expect(specialCards.length).toBe(4)
  })

  it('should get random cards', () => {
    const cards1 = getRandomCards(5)
    const cards2 = getRandomCards(5)
    expect(cards1.length).toBe(5)
    expect(cards2.length).toBe(5)
  })

  it('should get cards by category', () => {
    const movementCards = getCardsByCategory(CardCategory.MOVEMENT)
    expect(movementCards.length).toBe(5)
    movementCards.forEach(card => {
      expect(card.category).toBe(CardCategory.MOVEMENT)
    })
  })

  it('should have all cards with valid cost', () => {
    allCards.forEach(card => {
      expect(card.cost).toBeGreaterThan(0)
    })
  })

  it('should have all cards with description', () => {
    allCards.forEach(card => {
      expect(card.description.length).toBeGreaterThan(0)
    })
  })

  it('should have unique card ids', () => {
    const ids = allCards.map(c => c.id)
    const uniqueIds = [...new Set(ids)]
    expect(ids.length).toBe(uniqueIds.length)
  })

  it('should have key cards with unique effects', () => {
    const runCard = getCardById('move_run')
    const teleportCard = getCardById('move_teleport_self')
    const demolishCard = getCardById('damage_demolish')

    expect(runCard?.effect.type).toBe('control_dice')
    expect(teleportCard?.effect.type).toBe('teleport_self')
    expect(demolishCard?.effect.type).toBe('demolish')
  })
})
