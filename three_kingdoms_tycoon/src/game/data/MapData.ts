// src/game/data/MapData.ts

import { TileType } from './MapConstants'

export interface Tile {
  id: number
  type: TileType
  name: string
  price: number
  baseRent: number
  ownerId: number | null
  level: number
  maxLevel: number
  x: number
  y: number
  gridX: number
  gridY: number
}

export interface Position {
  x: number
  y: number
}

const TILE_SIZE = 80
const GAP = 10

function getPosition(gridX: number, gridY: number): Position {
  return {
    x: 50 + gridX * (TILE_SIZE + GAP),
    y: 50 + gridY * (TILE_SIZE + GAP),
  }
}

export const mapTiles: Tile[] = [
  { id: 0, type: TileType.START, name: '起点', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(0, 0), gridX: 0, gridY: 0 },
  { id: 1, type: TileType.CITY, name: '邯郸城', price: 400, baseRent: 50, ownerId: null, level: 0, maxLevel: 5, ...getPosition(1, 0), gridX: 1, gridY: 0 },
  { id: 2, type: TileType.CITY, name: '邢台城', price: 400, baseRent: 50, ownerId: null, level: 0, maxLevel: 5, ...getPosition(2, 0), gridX: 2, gridY: 0 },
  { id: 3, type: TileType.CHANCE, name: '命运格', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(3, 0), gridX: 3, gridY: 0 },
  { id: 4, type: TileType.CITY, name: '邯郸城', price: 600, baseRent: 80, ownerId: null, level: 0, maxLevel: 5, ...getPosition(4, 0), gridX: 4, gridY: 0 },
  { id: 5, type: TileType.CITY, name: '魏国边境', price: 600, baseRent: 80, ownerId: null, level: 0, maxLevel: 5, ...getPosition(5, 0), gridX: 5, gridY: 0 },
  { id: 6, type: TileType.SHOP, name: '计策屋', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(6, 0), gridX: 6, gridY: 0 },
  { id: 7, type: TileType.CITY, name: '洛阳城', price: 800, baseRent: 100, ownerId: null, level: 0, maxLevel: 5, ...getPosition(7, 0), gridX: 7, gridY: 0 },
  { id: 8, type: TileType.CITY, name: '洛阳城', price: 800, baseRent: 100, ownerId: null, level: 0, maxLevel: 5, ...getPosition(8, 0), gridX: 8, gridY: 0 },
  { id: 9, type: TileType.CITY, name: '虎牢关', price: 1000, baseRent: 120, ownerId: null, level: 0, maxLevel: 5, ...getPosition(9, 0), gridX: 9, gridY: 0 },
  { id: 10, type: TileType.CITY, name: '荥阳城', price: 1000, baseRent: 120, ownerId: null, level: 0, maxLevel: 5, ...getPosition(9, 1), gridX: 9, gridY: 1 },
  { id: 11, type: TileType.CHANCE, name: '命运格', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(9, 2), gridX: 9, gridY: 2 },
  { id: 12, type: TileType.CITY, name: '汝南城', price: 1200, baseRent: 150, ownerId: null, level: 0, maxLevel: 5, ...getPosition(9, 3), gridX: 9, gridY: 3 },
  { id: 13, type: TileType.HOSPITAL, name: '医馆', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(9, 4), gridX: 9, gridY: 4 },
  { id: 14, type: TileType.CITY, name: '寿春城', price: 1400, baseRent: 180, ownerId: null, level: 0, maxLevel: 5, ...getPosition(9, 5), gridX: 9, gridY: 5 },
  { id: 15, type: TileType.CITY, name: '寿春城', price: 1400, baseRent: 180, ownerId: null, level: 0, maxLevel: 5, ...getPosition(9, 6), gridX: 9, gridY: 6 },
  { id: 16, type: TileType.JAIL, name: '大牢', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(9, 7), gridX: 9, gridY: 7 },
  { id: 17, type: TileType.CITY, name: '建业城', price: 1600, baseRent: 200, ownerId: null, level: 0, maxLevel: 5, ...getPosition(8, 7), gridX: 8, gridY: 7 },
  { id: 18, type: TileType.CITY, name: '建业城', price: 1600, baseRent: 200, ownerId: null, level: 0, maxLevel: 5, ...getPosition(7, 7), gridX: 7, gridY: 7 },
  { id: 19, type: TileType.BANK, name: '钱庄', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(6, 7), gridX: 6, gridY: 7 },
  { id: 20, type: TileType.CITY, name: '赤壁港', price: 1800, baseRent: 220, ownerId: null, level: 0, maxLevel: 5, ...getPosition(5, 7), gridX: 5, gridY: 7 },
  { id: 21, type: TileType.CASINO, name: '赌场', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(4, 7), gridX: 4, gridY: 7 },
  { id: 22, type: TileType.CHANCE, name: '命运格', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(3, 7), gridX: 3, gridY: 7 },
  { id: 23, type: TileType.CITY, name: '成都城', price: 2000, baseRent: 250, ownerId: null, level: 0, maxLevel: 5, ...getPosition(2, 7), gridX: 2, gridY: 7 },
  { id: 24, type: TileType.CITY, name: '成都城', price: 2000, baseRent: 250, ownerId: null, level: 0, maxLevel: 5, ...getPosition(1, 7), gridX: 1, gridY: 7 },
  { id: 25, type: TileType.SHOP, name: '计策屋', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(0, 7), gridX: 0, gridY: 7 },
  { id: 26, type: TileType.CITY, name: '汉中城', price: 2200, baseRent: 280, ownerId: null, level: 0, maxLevel: 5, ...getPosition(0, 6), gridX: 0, gridY: 6 },
  { id: 27, type: TileType.CITY, name: '汉中城', price: 2200, baseRent: 280, ownerId: null, level: 0, maxLevel: 5, ...getPosition(0, 5), gridX: 0, gridY: 5 },
  { id: 28, type: TileType.CHANCE, name: '命运格', price: 0, baseRent: 0, ownerId: null, level: 0, maxLevel: 0, ...getPosition(0, 4), gridX: 0, gridY: 4 },
  { id: 29, type: TileType.CITY, name: '长安城', price: 2500, baseRent: 320, ownerId: null, level: 0, maxLevel: 5, ...getPosition(0, 3), gridX: 0, gridY: 3 },
  { id: 30, type: TileType.CITY, name: '长安城', price: 2500, baseRent: 320, ownerId: null, level: 0, maxLevel: 5, ...getPosition(0, 2), gridX: 0, gridY: 2 },
  { id: 31, type: TileType.CITY, name: '并州城', price: 2800, baseRent: 360, ownerId: null, level: 0, maxLevel: 5, ...getPosition(0, 1), gridX: 0, gridY: 1 },
]

export function getTileById(id: number): Tile | undefined {
  return mapTiles.find((tile) => tile.id === id)
}

export function getNextTileId(currentId: number, steps: number, direction: number = 1): number {
  const totalTiles = mapTiles.length
  let nextId = (currentId + steps * direction) % totalTiles
  if (nextId < 0) nextId += totalTiles
  return nextId
}

export function getTileCenterPosition(tile: Tile): { x: number; y: number } {
  return {
    x: tile.x + TILE_SIZE / 2,
    y: tile.y + TILE_SIZE / 2,
  }
}

export function getMapWidth(): number {
  return 10 * (TILE_SIZE + GAP) + 50
}

export function getMapHeight(): number {
  return 8 * (TILE_SIZE + GAP) + 50
}
