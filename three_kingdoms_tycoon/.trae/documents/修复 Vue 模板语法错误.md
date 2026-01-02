# 修复 GameScene.vue 模板语法错误

## 问题
第 229-232 行的 `@click` 多行写法在 Vue 模板中无效。

## 修复内容

将模板中的多行事件处理改为方法调用：

1. 修改 `@click="gameStore.showDialog = true; gameStore.dialogType = 'shop'"` 为 `@click="openShop"`

2. 在 script 中添加 `openShop` 方法：
```ts
const openShop = () => {
  gameStore.showDialog = true
  gameStore.dialogType = 'shop'
}
```

## 预计改动
- GameScene.vue: 1 处模板语法修复，1 个新方法