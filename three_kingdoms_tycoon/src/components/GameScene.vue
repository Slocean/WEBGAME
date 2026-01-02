<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { GameManager } from '../game/GameManager'
import { useGameStore } from '../stores/game'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const gameStore = useGameStore()
let gameInstance: GameManager | null = null

// 骰子点数
const diceResult = ref(0)

onMounted(() => {
  if (canvasRef.value) {
    // 启动 Pixi 引擎
    gameInstance = new GameManager(canvasRef.value)
  }
})

onUnmounted(() => {
  gameInstance?.destroy()
})

// --- 交互逻辑 ---
const rollDice = async () => {
  if (gameStore.isMoving) return

  // 1. 随机生成 1-6
  const steps = Math.floor(Math.random() * 6) + 1
  diceResult.value = steps

  // 2. 调用 Pixi 里的动画逻辑
  if (gameInstance) {
    const landedTile = await gameInstance.moveSteps(steps)

    // 3. 动画结束后，根据格子类型触发事件
    handleTileEvent(landedTile)
  }
}

const handleTileEvent = (tile: any) => {
  console.log(`到达了 ${tile.name}`)
  if (tile.type === 'city' && tile.ownerId !== 1) {
    // 触发 Vue 弹窗：买地逻辑
    const buy = confirm(`到达 ${tile.name}，价格 ${tile.price}，要买吗？`)
    if (buy) {
      gameStore.deductMoney(tile.price)
      alert('购买成功！插旗！')
      // 这里可以调用 gameInstance.updateMapVisual() 来改变格子颜色
    }
  }
}
</script>

<template>
  <div class="game-container">
    <canvas ref="canvasRef" class="game-canvas"></canvas>

    <div class="ui-layer">
      <div class="hud-top">
        <div class="player-card">
          <h3>{{ gameStore.player.name }}</h3>
          <p>💰 {{ gameStore.player.money }}</p>
        </div>
      </div>

      <div class="hud-bottom">
        <div class="dice-area">
          <span v-if="diceResult">🎲 {{ diceResult }}</span>
        </div>
        <button class="btn-action" @click="rollDice" :disabled="gameStore.isMoving">
          {{ gameStore.isMoving ? '移动中...' : '掷骰子' }}
        </button>
        <button class="btn-card">锦囊</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  position: relative;
  width: 800px;
  height: 600px;
  margin: 0 auto;
  border: 4px solid #333;
}

.game-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.ui-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none; /* 让点击事件穿透到 Canvas (如果需要) */
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px;
}

/* 恢复 UI 元素的点击交互 */
.hud-top,
.hud-bottom button {
  pointer-events: auto;
}

.player-card {
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 10px;
  border-radius: 8px;
  width: 150px;
}

.hud-bottom {
  display: flex;
  gap: 10px;
  justify-content: center;
  align-items: center;
}

.btn-action {
  font-size: 24px;
  padding: 10px 30px;
  cursor: pointer;
  background: #ffcc00;
  border: 3px solid #000;
}
</style>
