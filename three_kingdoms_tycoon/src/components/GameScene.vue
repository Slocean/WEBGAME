<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, watch } from 'vue'
import { GameManager } from '../game/GameManager'
import { useGameStore } from '../stores/game'
import { TileType } from '../game/data/MapConstants'
import { allCards, getCardById } from '../game/data/CardData'
import { characters } from '../game/data/PlayerData'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const gameStore = useGameStore()
let gameInstance: GameManager | null = null

const diceResult = ref(0)
const showSetup = ref(true)
const playerCount = ref(2)
const aiCount = ref(0)

const selectedCharacter = ref(characters[0]?.id || 'sunbin')

const characterOptions = computed(() => {
  return characters.slice(0, playerCount.value).map((_, idx) => {
    const char = characters[idx]
    return {
      id: idx,
      character: char || characters[0],
      selectedId: ref(char?.id || characters[0]?.id || 'sunbin'),
    }
  })
})

onMounted(() => {
  if (canvasRef.value) {
    gameInstance = new GameManager(canvasRef.value, [])
  }
})

onUnmounted(() => {
  gameInstance?.destroy()
})

const startGame = () => {
  gameStore.initGame(playerCount.value, aiCount.value)

  if (gameInstance) {
    gameInstance.cleanupOnly()
  }

  if (gameInstance) {
    gameInstance = new GameManager(canvasRef.value!, gameStore.players)
  }

  showSetup.value = false
  gameStore.addNews(`游戏开始！当前回合：${gameStore.currentPlayer?.name}`)
}

const rollDice = async () => {
  if (gameStore.isMoving || gameStore.gamePhase !== 'waiting') return

  const steps = gameStore.rollDice()
  diceResult.value = steps

  const landedTile = await gameStore.moveCurrentPlayer(steps)

  if (gameInstance && landedTile && gameStore.currentPlayer) {
    gameInstance.updatePlayerSprite(gameStore.currentPlayer.id)
    const tile = gameStore.getTileById(landedTile.id)
    if (tile) {
      gameInstance.showFloatingText(`🎲 ${steps}`, tile.x + 40, tile.y + 40, 0xffff00)
    }
  }

  setTimeout(() => {
    handleTileEvent(landedTile)
  }, 500)
}

const handleTileEvent = (tile: any) => {
  const player = gameStore.currentPlayer
  if (!player) return

  switch (tile.type) {
    case TileType.START:
      gameStore.showMessage('起点')
      break

    case TileType.CITY:
      if (tile.ownerId === null) {
        gameStore.showDialog = true
        gameStore.dialogType = 'buy'
        gameStore.dialogData = { tile }
      } else if (tile.ownerId === player.id) {
        gameStore.showDialog = true
        gameStore.dialogType = 'upgrade'
        gameStore.dialogData = { tile }
      } else {
        const rent = gameStore.payRent(tile.id)
        if (gameInstance && rent > 0) {
          const owner = gameStore.getPlayerById(tile.ownerId)
          if (owner) {
            gameInstance.showFloatingText(`-${rent}`, tile.x + 40, tile.y + 40, 0xff0000)
          }
        }
      }
      break

    case TileType.SHOP:
      gameStore.showDialog = true
      gameStore.dialogType = 'shop'
      break

    case TileType.BANK:
      gameStore.showDialog = true
      gameStore.dialogType = 'bank'
      break

    case TileType.HOSPITAL:
      if (player) gameStore.goToHospital(player.id)
      gameStore.showMessage('进入医馆休息')
      break

    case TileType.JAIL:
      if (player) gameStore.goToJail(player.id)
      gameStore.showMessage('被关进大牢！')
      break

    case TileType.CASINO:
      gameStore.showDialog = true
      gameStore.dialogType = 'casino'
      break

    case TileType.CHANCE:
      gameStore.showDialog = true
      gameStore.dialogType = 'chance'
      break
  }
}

const confirmBuy = () => {
  const tile = gameStore.dialogData.tile
  if (gameStore.buyTile(tile.id)) {
    if (gameInstance) {
      gameInstance.destroy()
      gameInstance = new GameManager(canvasRef.value!, gameStore.players)
    }
  }
  gameStore.showDialog = false
}

const confirmUpgrade = () => {
  const tile = gameStore.dialogData.tile
  gameStore.upgradeTile(tile.id)
  if (gameInstance) {
    gameInstance.destroy()
    gameInstance = new GameManager(canvasRef.value!, gameStore.players)
  }
  gameStore.showDialog = false
}

const buyCardFromShop = (cardId: string) => {
  gameStore.buyCard(cardId)
}

const endTurn = () => {
  gameStore.nextTurn()
  diceResult.value = 0
  gameStore.addNews(`轮到 ${gameStore.currentPlayer?.name} 行动`)
}

const getHandCard = (cardId: string) => {
  const card = getCardById(cardId)
  return card || null
}

const openShop = () => {
  gameStore.showDialog = true
  gameStore.dialogType = 'shop'
}

watch(
  () => gameStore.players,
  () => {
    if (gameInstance && !showSetup.value) {
      gameInstance.updatePlayerPositions()
    }
  },
  { deep: true },
)
</script>

<template>
  <div class="game-container">
    <canvas ref="canvasRef" class="game-canvas"></canvas>

    <div class="ui-layer">
      <div class="hud-top">
        <div class="player-cards">
          <div
            v-for="player in gameStore.players"
            :key="player.id"
            class="player-card"
            :class="{
              active: gameStore.currentPlayer?.id === player.id && !showSetup,
              bankrupt: player.isBankrupt,
            }"
          >
            <div
              class="player-avatar"
              :style="{ backgroundColor: '#' + player.color.toString(16).padStart(6, '0') }"
            >
              {{ player.icon }}
            </div>
            <div class="player-info">
              <div class="player-name">{{ player.name }}</div>
              <div class="player-money">💰 {{ player.money }}</div>
              <div class="player-status" v-if="player.status !== 'normal'">
                {{ player.status === 'jail' ? '🏢' : '🏥' }}
              </div>
            </div>
          </div>
        </div>

        <div class="round-info" v-if="!showSetup">第 {{ gameStore.roundNumber }} 回合</div>
      </div>

      <div class="hud-bottom" v-if="!showSetup">
        <div class="dice-area">
          <div v-if="diceResult > 0" class="dice-result">🎲 {{ diceResult }}</div>
        </div>

        <button class="btn-action" @click="rollDice" :disabled="gameStore.gamePhase !== 'waiting'">
          {{ gameStore.isMoving ? '移动中...' : '掷骰子' }}
        </button>

        <button class="btn-card" @click="openShop">🃏 计策</button>

        <button class="btn-end" @click="endTurn" :disabled="gameStore.gamePhase === 'moving'">
          结束回合
        </button>
      </div>
    </div>

    <div class="news-ticker" v-if="gameStore.newsMessages.length > 0">
      <div class="news-content">
        <span v-for="(msg, idx) in gameStore.newsMessages.slice(0, 3)" :key="idx" class="news-item">
          {{ msg }}
        </span>
      </div>
    </div>

    <div class="game-message" v-if="gameStore.gameMessage">
      {{ gameStore.gameMessage }}
    </div>

    <div class="setup-panel" v-if="showSetup">
      <h2>三十六计大富翁</h2>
      <div class="setup-form">
        <div class="form-group">
          <label>玩家数量：</label>
          <select v-model="playerCount">
            <option :value="1">1 人</option>
            <option :value="2">2 人</option>
            <option :value="3">3 人</option>
            <option :value="4">4 人</option>
          </select>
        </div>

        <div class="form-group">
          <label>AI 数量：</label>
          <select v-model="aiCount">
            <option :value="0">0 个</option>
            <option :value="1">1 个</option>
            <option :value="2">2 个</option>
            <option :value="3">3 个</option>
          </select>
        </div>

        <button class="btn-start" @click="startGame">开始游戏</button>
      </div>
    </div>

    <div
      class="dialog-overlay"
      v-if="gameStore.showDialog"
      @click.self="gameStore.showDialog = false"
    >
      <div class="dialog" v-if="gameStore.dialogType === 'buy'">
        <h3>购买城池</h3>
        <p>{{ gameStore.dialogData.tile?.name }}</p>
        <p>价格：{{ gameStore.dialogData.tile?.price }} 两</p>
        <p>当前资金：{{ gameStore.currentPlayer?.money }} 两</p>
        <div class="dialog-actions">
          <button
            @click="confirmBuy"
            :disabled="gameStore.currentPlayer!.money < gameStore.dialogData.tile?.price"
          >
            购买
          </button>
          <button @click="gameStore.showDialog = false">取消</button>
        </div>
      </div>

      <div class="dialog" v-if="gameStore.dialogType === 'upgrade'">
        <h3>升级城池</h3>
        <p>{{ gameStore.dialogData.tile?.name }}</p>
        <p>
          当前等级：{{ gameStore.dialogData.tile?.level }} /
          {{ gameStore.dialogData.tile?.maxLevel }}
        </p>
        <p>升级费用：{{ Math.floor(gameStore.dialogData.tile?.price * 0.5) }} 两</p>
        <div class="dialog-actions">
          <button
            @click="confirmUpgrade"
            :disabled="
              gameStore.currentPlayer!.money < Math.floor(gameStore.dialogData.tile?.price * 0.5)
            "
          >
            升级
          </button>
          <button @click="gameStore.showDialog = false">取消</button>
        </div>
      </div>

      <div class="dialog shop-dialog" v-if="gameStore.dialogType === 'shop'">
        <h3>计策屋</h3>
        <div class="shop-cards">
          <div v-for="card in gameStore.shopCards" :key="card.id" class="shop-card">
            <div class="card-name">{{ card.nameCn }}</div>
            <div class="card-desc">{{ card.description }}</div>
            <div class="card-cost">💰 {{ card.cost }}</div>
            <button @click="buyCardFromShop(card.id)">购买</button>
          </div>
        </div>
        <div class="hand-cards" v-if="gameStore.currentPlayer?.handCards.length">
          <h4>手牌</h4>
          <div class="hand-card-list">
            <div
              v-for="cardId in gameStore.currentPlayer!.handCards"
              :key="cardId"
              class="hand-card"
            >
              {{ getHandCard(cardId)?.nameCn }}
            </div>
          </div>
        </div>
        <button class="btn-close" @click="gameStore.showDialog = false">关闭</button>
      </div>

      <div class="dialog" v-if="gameStore.dialogType === 'bank'">
        <h3>钱庄</h3>
        <p>现金：{{ gameStore.currentPlayer?.money }} 两</p>
        <p>存款：{{ gameStore.currentPlayer?.deposit }} 两</p>
        <div class="dialog-actions">
          <button @click="gameStore.depositMoney(gameStore.currentPlayer!.id, 100)">
            存款 100
          </button>
          <button @click="gameStore.withdrawMoney(gameStore.currentPlayer!.id, 100)">
            取款 100
          </button>
          <button @click="gameStore.showDialog = false">关闭</button>
        </div>
      </div>

      <div class="dialog" v-if="gameStore.dialogType === 'chance'">
        <h3>命运格</h3>
        <p>{{ gameStore.triggerChanceEvent() }}</p>
        <button @click="gameStore.showDialog = false">确定</button>
      </div>

      <div class="dialog" v-if="gameStore.dialogType === 'casino'">
        <h3>赌场</h3>
        <p>即将开放...</p>
        <button @click="gameStore.showDialog = false">关闭</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  position: relative;
  width: 900px;
  height: 650px;
  margin: 0 auto;
  background: #1a1a2e;
  border-radius: 8px;
  overflow: hidden;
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
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 10px;
}

.hud-top,
.hud-bottom button,
.dialog {
  pointer-events: auto;
}

.player-cards {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.player-card {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.7);
  padding: 8px 12px;
  border-radius: 8px;
  border: 2px solid transparent;
  transition: all 0.3s;
}

.player-card.active {
  border-color: #ffd700;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.player-card.bankrupt {
  opacity: 0.5;
}

.player-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.player-info {
  color: #fff;
  font-size: 12px;
}

.player-name {
  font-weight: bold;
}

.player-money {
  color: #ffd700;
}

.round-info {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
}

.hud-bottom {
  display: flex;
  gap: 10px;
  justify-content: center;
  align-items: center;
  padding: 10px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
}

.btn-action {
  font-size: 20px;
  padding: 12px 30px;
  cursor: pointer;
  background: #ff6b35;
  border: 3px solid #fff;
  border-radius: 8px;
  color: #fff;
  font-weight: bold;
  transition: all 0.2s;
}

.btn-action:hover:not(:disabled) {
  background: #ff8c5a;
  transform: scale(1.05);
}

.btn-action:disabled {
  background: #666;
  cursor: not-allowed;
}

.btn-card,
.btn-end {
  padding: 10px 20px;
  cursor: pointer;
  background: #4a90d9;
  border: 2px solid #fff;
  border-radius: 8px;
  color: #fff;
  font-weight: bold;
}

.btn-end {
  background: #d94a4a;
}

.news-ticker {
  position: absolute;
  bottom: 60px;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  padding: 8px;
  overflow: hidden;
}

.news-content {
  display: flex;
  gap: 20px;
  color: #fff;
  font-size: 12px;
  animation: scroll 20s linear infinite;
}

.news-item {
  white-space: nowrap;
}

.game-message {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.9);
  color: #fff;
  padding: 20px 40px;
  border-radius: 12px;
  font-size: 24px;
  font-weight: bold;
  animation: fadeInOut 2s ease-in-out;
}

.setup-panel {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.setup-panel h2 {
  font-size: 36px;
  margin-bottom: 30px;
  color: #ffd700;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.setup-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: rgba(255, 255, 255, 0.1);
  padding: 30px;
  border-radius: 12px;
}

.form-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-group label {
  width: 80px;
}

.form-group select {
  padding: 8px 16px;
  font-size: 16px;
  border-radius: 8px;
}

.btn-start {
  padding: 15px 40px;
  font-size: 20px;
  background: #2ecc71;
  border: none;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  margin-top: 10px;
}

.btn-start:hover {
  background: #27ae60;
}

.dialog-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.dialog {
  background: #2c3e50;
  padding: 24px;
  border-radius: 12px;
  color: #fff;
  min-width: 300px;
}

.dialog h3 {
  margin-bottom: 16px;
  color: #ffd700;
}

.dialog p {
  margin: 8px 0;
}

.dialog-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.dialog-actions button {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  background: #3498db;
  color: #fff;
}

.dialog-actions button:first-child {
  background: #2ecc71;
}

.shop-dialog {
  min-width: 400px;
}

.shop-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin: 16px 0;
}

.shop-card {
  background: rgba(255, 255, 255, 0.1);
  padding: 10px;
  border-radius: 8px;
  text-align: center;
}

.card-name {
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 4px;
}

.card-desc {
  font-size: 10px;
  color: #aaa;
  margin-bottom: 8px;
}

.card-cost {
  color: #ffd700;
  font-size: 12px;
  margin-bottom: 8px;
}

.shop-card button {
  width: 100%;
  padding: 6px;
  border: none;
  border-radius: 4px;
  background: #2ecc71;
  color: #fff;
  cursor: pointer;
  font-size: 12px;
}

.hand-cards {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.hand-card-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.hand-card {
  background: #9b59b6;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
}

.btn-close {
  width: 100%;
  padding: 10px;
  margin-top: 16px;
  border: none;
  border-radius: 8px;
  background: #e74c3c;
  color: #fff;
  cursor: pointer;
}

.dice-result {
  font-size: 36px;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  animation: bounce 0.5s ease-in-out;
}

@keyframes bounce {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.3);
  }
}

@keyframes fadeInOut {
  0%,
  100% {
    opacity: 0;
  }
  20%,
  80% {
    opacity: 1;
  }
}

@keyframes scroll {
  0% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(-100%);
  }
}
</style>
