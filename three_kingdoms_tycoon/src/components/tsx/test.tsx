import { defineComponent, ref } from 'vue'

export default defineComponent({
  name: 'MyButton',
  setup(props, { emit }) {
    const count = ref(0)

    const handleClick = () => {
      count.value++
      emit('click', count.value) // 触发事件
    }

    return () => (
      <button class="my-button" onClick={handleClick}>
        Clicked {count.value} times
      </button>
    )
  },
})
