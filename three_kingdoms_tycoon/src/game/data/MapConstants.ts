// src/game/data/MapConstants.ts

export const TILE_SIZE = 80
export const GRID_GAP = 10
export const MAP_PADDING = 50

export enum TileType {
  CITY = 'city',
  SHOP = 'shop',
  BANK = 'bank',
  HOSPITAL = 'hospital',
  JAIL = 'jail',
  CASINO = 'casino',
  CHANCE = 'chance',
  START = 'start',
}

export enum Direction {
  CLOCKWISE = 1,
  COUNTER_CLOCKWISE = -1,
}

export enum PlayerStatus {
  NORMAL = 'normal',
  SLEEP = 'sleep',
  JAIL = 'jail',
  HOSPITAL = 'hospital',
}

export enum DeityType {
  WEALTH_GOD = 'wealth_god',
  SMALL_WEALTH_GOD = 'small_wealth_god',
  POVERTY_GOD = 'poverty_god',
  LAND_GOD = 'land_god',
  DEVIL = 'devil',
}

export enum CardCategory {
  MOVEMENT = 'movement',
  ECONOMY = 'economy',
  DAMAGE = 'damage',
  DEFENSE = 'defense',
  SPECIAL = 'special',
}
