<script setup lang="tsx">
import { ref } from 'vue'

const count = ref(0)

const render = () => (
  <div>
    <p>
      {' Count is:'} {count.value}
    </p>
    <button onClick={() => count.value++}>Increment</button>
  </div>
)
defineRender(() => {
  return <render></render>
})
</script>

<style scoped></style>
