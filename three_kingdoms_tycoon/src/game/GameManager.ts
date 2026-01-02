// src/game/GameManager.ts
import { Application, Container, Graphics, Assets, Sprite } from 'pixi.js'
import gsap from 'gsap'
import { useGameStore } from '../stores/game' // 引入 Store

export class GameManager {
  app: Application
  mapContainer: Container
  playerSprite: Graphics // 暂时用圆球代替，后期换 Sprite
  store: any

  constructor(canvas: HTMLCanvasElement) {
    this.app = new Application()
    this.store = useGameStore() // 获取状态
    this.init(canvas)
  }

  async init(canvas: HTMLCanvasElement) {
    // 1. 初始化 Pixi 应用
    await this.app.init({
      canvas: canvas,
      width: 800,
      height: 600,
      backgroundColor: 0x1099bb, // 背景色
      resolution: window.devicePixelRatio || 1,
    })

    this.mapContainer = new Container()
    this.app.stage.addChild(this.mapContainer)

    // 2. 绘制地图 (根据 Store 数据)
    this.drawMap()

    // 3. 创建玩家
    this.createPlayer()
  }

  drawMap() {
    // 遍历 Store 里的格子数据画方块
    this.store.mapTiles.forEach((tile: any) => {
      const rect = new Graphics()
      // 画一个简单的方块代表城池
      rect.rect(0, 0, 80, 80)
      rect.fill(0xffffff)
      rect.stroke({ width: 2, color: 0x000000 })

      rect.x = tile.x
      rect.y = tile.y

      this.mapContainer.addChild(rect)
    })
  }

  createPlayer() {
    // 暂时画一个红点代表孙膑
    this.playerSprite = new Graphics()
    this.playerSprite.circle(0, 0, 15)
    this.playerSprite.fill(this.store.player.color)

    // 设置初始位置
    const startTile = this.store.mapTiles[0]
    this.playerSprite.x = startTile.x + 40 // 居中
    this.playerSprite.y = startTile.y + 40

    this.app.stage.addChild(this.playerSprite)
  }

  // --- 核心逻辑：移动动画 ---
  // steps: 要走几步
  async moveSteps(steps: number) {
    if (this.store.isMoving) return
    this.store.isMoving = true

    const currentIndex = this.store.player.positionIndex
    const tiles = this.store.mapTiles
    const path = []

    // 1. 计算路径
    for (let i = 1; i <= steps; i++) {
      const nextIndex = (currentIndex + i) % tiles.length // 循环地图
      const tile = tiles[nextIndex]
      path.push({ x: tile.x + 40, y: tile.y + 40, index: nextIndex })
    }

    // 2. 使用 GSAP 制作跳跃动画
    // 让棋子一个格子一个格子地跳过去
    for (const point of path) {
      await gsap.to(this.playerSprite, {
        x: point.x,
        y: point.y,
        duration: 0.5,
        ease: 'power1.inOut',
      })
      // 每跳一步，更新一下 UI 上的临时位置（可选）
    }

    // 3. 动画结束，更新 Store 中的真实数据
    const finalIndex = path[path.length - 1].index
    this.store.updatePlayerPosition(finalIndex)
    this.store.isMoving = false

    // 4. 返回到达的格子 ID，方便 Vue 弹窗
    return tiles[finalIndex]
  }

  destroy() {
    this.app.destroy(true, { children: true })
  }
}
