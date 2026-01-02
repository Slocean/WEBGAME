// src/game/GameManager.ts
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js'
import gsap from 'gsap'
import { mapTiles, getTileCenterPosition } from './data/MapData'
import { TileType } from './data/MapConstants'
import type { Player } from './data/PlayerData'
import type { Tile } from './data/MapData'

export class GameManager {
  app: Application = new Application()
  mapContainer!: Container
  playerContainer!: Container
  uiContainer!: Container
  playerSprites: Map<number, Container> = new Map()
  tiles: typeof mapTiles
  players: Map<number, Player>

  constructor(canvas: HTMLCanvasElement, players: Player[]) {
    this.players = new Map()
    players.forEach((p) => this.players.set(p.id, p))
    this.tiles = mapTiles
    this.init(canvas)
  }

  async init(canvas: HTMLCanvasElement) {
    await this.app.init({
      canvas: canvas,
      width: 900,
      height: 650,
      backgroundColor: 0x1a1a2e,
      resolution: window.devicePixelRatio || 1,
    })

    this.mapContainer = new Container()
    this.playerContainer = new Container()
    this.uiContainer = new Container()

    this.app.stage.addChild(this.mapContainer)
    this.app.stage.addChild(this.playerContainer)
    this.app.stage.addChild(this.uiContainer)

    this.drawMap()
    this.createAllPlayers()

    this.app.ticker.add(() => {
      this.update()
    })
  }

  drawMap() {
    this.tiles.forEach((tile) => {
      const tileContainer = new Container()
      tileContainer.x = tile.x
      tileContainer.y = tile.y

      const bg = new Graphics()
      bg.roundRect(0, 0, 80, 80, 4)

      switch (tile.type) {
        case TileType.CITY:
          bg.fill(0xf5e6d3)
          break
        case TileType.SHOP:
          bg.fill(0x9b59b6)
          break
        case TileType.BANK:
          bg.fill(0xf1c40f)
          break
        case TileType.HOSPITAL:
          bg.fill(0xe74c3c)
          break
        case TileType.JAIL:
          bg.fill(0x2c3e50)
          break
        case TileType.CASINO:
          bg.fill(0xe91e63)
          break
        case TileType.CHANCE:
          bg.fill(0x3498db)
          break
        case TileType.START:
          bg.fill(0x2ecc71)
          break
        default:
          bg.fill(0xffffff)
      }

      bg.stroke({ width: 2, color: 0x000000 })
      tileContainer.addChild(bg)

      const style = new TextStyle({
        fontFamily: 'Arial',
        fontSize: 10,
        fill: 0x000000,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 70,
      })
      const text = new Text({ text: tile.name, style })
      text.x = 40
      text.y = 15
      text.anchor.set(0.5)
      tileContainer.addChild(text)

      if (tile.type === TileType.CITY && tile.ownerId) {
        const flag = new Graphics()
        flag.poly([40, 5, 60, 15, 40, 25])
        flag.fill(this.getPlayerColor(tile.ownerId))
        tileContainer.addChild(flag)

        const levelText = new Text({
          text: `Lv.${tile.level}`,
          style: new TextStyle({ fontSize: 10, fill: 0xff0000 }),
        })
        levelText.x = 40
        levelText.y = 60
        levelText.anchor.set(0.5)
        tileContainer.addChild(levelText)
      }

      this.mapContainer.addChild(tileContainer)
    })
  }

  getPlayerColor(playerId: number): number {
    const player = this.players.get(playerId)
    return player?.color || 0xcccccc
  }

  createAllPlayers() {
    this.playerSprites = new Map()
    this.players.forEach((player) => {
      if (player.isBankrupt) return
      const sprite = this.createPlayerSprite(player)
      this.playerSprites.set(player.id, sprite)
      this.playerContainer.addChild(sprite)
    })
    this.updatePlayerPositions()
  }

  createPlayerSprite(player: Player): Container {
    const container = new Container()

    const body = new Graphics()
    body.circle(0, 0, 20)
    body.fill(player.color)
    body.stroke({ width: 3, color: 0xffffff })
    container.addChild(body)

    const face = new Graphics()
    face.circle(-7, -5, 3)
    face.circle(7, -5, 3)
    face.fill(0xffffff)
    container.addChild(face)

    const mouth = new Graphics()
    mouth.arc(0, 5, 7, 0, Math.PI)
    mouth.stroke({ width: 2, color: 0xffffff })
    container.addChild(mouth)

    return container
  }

  updatePlayerPositions() {
    this.players.forEach((player, id) => {
      if (player.isBankrupt) return
      const sprite = this.playerSprites.get(id)
      if (sprite) {
        const tile = this.tiles[player.positionIndex]
        if (tile) {
          const pos = getTileCenterPosition(tile)
          sprite.x = pos.x
          sprite.y = pos.y
        }
      }
    })
  }

  async movePlayer(playerId: number, steps: number): Promise<Tile | undefined> {
    const player = this.players.get(playerId)
    if (!player || player.isBankrupt) return this.tiles[0]

    const sprite = this.playerSprites.get(playerId)
    if (!sprite) return this.tiles[0]

    const direction = player.direction
    const path: Array<{ x: number; y: number; index: number }> = []

    for (let i = 1; i <= steps; i++) {
      let nextIndex = (player.positionIndex + i * direction) % this.tiles.length
      if (nextIndex < 0) nextIndex += this.tiles.length
      const tile = this.tiles[nextIndex]
      if (tile) {
        const pos = getTileCenterPosition(tile)
        path.push({ x: pos.x, y: pos.y, index: nextIndex })
      }
    }

    for (const point of path) {
      await gsap.to(sprite, {
        x: point.x,
        y: point.y,
        duration: 0.3,
        ease: 'power1.inOut',
      })
    }

    if (path.length === 0) return this.tiles[0]
    const lastPoint = path[path.length - 1]
    if (!lastPoint) return this.tiles[0]
    const finalIndex = lastPoint.index
    player.positionIndex = finalIndex
    return this.tiles[finalIndex]
  }

  updatePlayerSprite(playerId: number) {
    const sprite = this.playerSprites.get(playerId)
    const player = this.players.get(playerId)
    if (sprite && player) {
      const tile = this.tiles[player.positionIndex]
      if (tile) {
        const pos = getTileCenterPosition(tile)
        sprite.x = pos.x
        sprite.y = pos.y
      }
    }
  }

  showFloatingText(text: string, x: number, y: number, color: number = 0xff0000) {
    const style = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 24,
      fontWeight: 'bold',
      fill: color,
      stroke: { color: 0x000000, width: 3 },
    })
    const floatingText = new Text({ text, style })
    floatingText.x = x
    floatingText.y = y
    floatingText.anchor.set(0.5)
    this.uiContainer.addChild(floatingText)

    gsap.to(floatingText, {
      y: y - 50,
      alpha: 0,
      duration: 1.5,
      ease: 'power2.out',
      onComplete: () => {
        floatingText.destroy()
      },
    })
  }

  update() {}

  destroy() {
    this.cleanupOnly()
    this.app.destroy(true, { children: true, texture: true, resolution: true })
  }

  cleanupOnly() {
    this.playerSprites.forEach((sprite) => {
      sprite.destroy()
    })
    this.playerSprites.clear()
    this.playerContainer.removeChildren()
  }
}
