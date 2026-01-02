// src/game/__tests__/map.spec.ts
import { describe, it, expect } from 'vitest'
import { mapTiles, getTileById, getNextTileId, getTileCenterPosition } from '../data/MapData'
import { TileType } from '../data/MapConstants'

describe('Map System', () => {
  it('should have correct number of tiles', () => {
    expect(mapTiles.length).toBe(32)
  })

  it('should have start tile', () => {
    const startTile = mapTiles.find(t => t.type === TileType.START)
    expect(startTile).toBeDefined()
    expect(startTile?.id).toBe(0)
  })

  it('should have correct tile distribution', () => {
    const cityCount = mapTiles.filter(t => t.type === TileType.CITY).length
    const shopCount = mapTiles.filter(t => t.type === TileType.SHOP).length
    const bankCount = mapTiles.filter(t => t.type === TileType.BANK).length
    const hospitalCount = mapTiles.filter(t => t.type === TileType.HOSPITAL).length
    const jailCount = mapTiles.filter(t => t.type === TileType.JAIL).length
    const casinoCount = mapTiles.filter(t => t.type === TileType.CASINO).length
    const chanceCount = mapTiles.filter(t => t.type === TileType.CHANCE).length

    expect(cityCount).toBeGreaterThan(0)
    expect(shopCount).toBe(2)
    expect(bankCount).toBe(1)
    expect(hospitalCount).toBe(1)
    expect(jailCount).toBe(1)
    expect(casinoCount).toBe(1)
    expect(chanceCount).toBe(4)
  })

  it('should get tile by id', () => {
    const tile = getTileById(0)
    expect(tile).toBeDefined()
    expect(tile?.id).toBe(0)
    expect(tile?.name).toBe('起点')
  })

  it('should calculate next tile id correctly', () => {
    expect(getNextTileId(0, 1)).toBe(1)
    expect(getNextTileId(0, 6)).toBe(6)
    expect(getNextTileId(30, 2)).toBe(0)
    expect(getNextTileId(31, 1)).toBe(0)
  })

  it('should return correct center position', () => {
    const tile = mapTiles[0]
    const pos = getTileCenterPosition(tile)
    expect(pos.x).toBe(tile.x + 40)
    expect(pos.y).toBe(tile.y + 40)
  })

  it('should have city price increasing from center', () => {
    const cityTiles = mapTiles.filter(t => t.type === TileType.CITY)
    const prices = cityTiles.map(t => t.price)
    const sortedPrices = [...prices].sort((a, b) => a - b)
    expect(prices).toEqual(sortedPrices)
  })

  it('should have cities with max level 5', () => {
    const cityTiles = mapTiles.filter(t => t.type === TileType.CITY)
    cityTiles.forEach(tile => {
      expect(tile.maxLevel).toBe(5)
    })
  })

  it('should have special buildings with level 0', () => {
    const specialTiles = mapTiles.filter(t => 
      t.type !== TileType.CITY && t.type !== TileType.START
    )
    specialTiles.forEach(tile => {
      expect(tile.level).toBe(0)
    })
  })
})
