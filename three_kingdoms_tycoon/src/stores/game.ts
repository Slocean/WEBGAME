// src/stores/game.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 定义地图格子数据接口
export interface Tile {
  id: number
  x: number
  y: number
  type: 'city' | 'shop' | 'chance'
  name: string
  price?: number
  ownerId?: number // 0:无主, 1:玩家1
}

export const useGameStore = defineStore('game', () => {
  // --- 状态 (State) ---

  // 1. 玩家数据
  const player = ref({
    id: 1,
    name: '孙膑',
    money: 10000,
    positionIndex: 0, // 当前在第几个格子上
    color: 0xff0000, // 红色棋子
  })

  // 2. 地图数据 (简化版：一个回字形路径)
  // 在实际开发中，这里的数据应该从 JSON 文件加载
  const mapTiles = ref<Tile[]>([
    { id: 0, x: 100, y: 100, type: 'city', name: '起点/邯郸', price: 0 },
    { id: 1, x: 200, y: 100, type: 'city', name: '魏国边境', price: 500 },
    { id: 2, x: 300, y: 100, type: 'shop', name: '锦囊铺', price: 0 },
    { id: 3, x: 400, y: 100, type: 'city', name: '洛阳', price: 800 },
    // ...更多格子
  ])

  // 3. 游戏状态
  const isMoving = ref(false) // 是否正在移动动画中

  // --- 动作 (Actions) ---

  // 仅仅更新数据，不处理动画
  function updatePlayerPosition(newIndex: number) {
    player.value.positionIndex = newIndex
  }

  function deductMoney(amount: number) {
    player.value.money -= amount
  }

  return { player, mapTiles, isMoving, updatePlayerPosition, deductMoney }
})
