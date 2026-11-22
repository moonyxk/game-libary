<script setup lang="ts">
interface CompactSelectOption {
  label: string
  value: string
}

const props = defineProps<{
  label: string
  modelValue: string
  options: CompactSelectOption[]
  icon?: string
}>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const root = ref<HTMLElement>()
const open = ref(false)
const activeIndex = ref(0)
const selected = computed(
  () => props.options.find(option => option.value === props.modelValue),
)
const listId = `compact-select-${useId()}`

function setActiveFromSelection() {
  const index = props.options.findIndex(
    option => option.value === props.modelValue,
  )
  activeIndex.value = Math.max(0, index)
}

function close() {
  open.value = false
}

function focusActiveOption() {
  nextTick(() => {
    root.value
      ?.querySelectorAll<HTMLButtonElement>('[role="option"]')[activeIndex.value]
      ?.focus()
  })
}

function toggle() {
  open.value = !open.value
  if (open.value) {
    setActiveFromSelection()
    focusActiveOption()
  }
}

function choose(value: string) {
  emit('update:modelValue', value)
  close()
  nextTick(() => root.value?.querySelector<HTMLButtonElement>('button')?.focus())
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    close()
    return
  }

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) {
      open.value = true
      setActiveFromSelection()
    }
    else {
      const delta = event.key === 'ArrowDown' ? 1 : -1
      activeIndex.value
        = (activeIndex.value + delta + props.options.length) % props.options.length
    }
    focusActiveOption()
    return
  }

  if (open.value && (event.key === 'Home' || event.key === 'End')) {
    event.preventDefault()
    activeIndex.value = event.key === 'Home' ? 0 : props.options.length - 1
    focusActiveOption()
  }
}

function handleOutsideClick(event: PointerEvent) {
  if (!root.value?.contains(event.target as Node)) close()
}

onMounted(() => document.addEventListener('pointerdown', handleOutsideClick))
onBeforeUnmount(() => document.removeEventListener('pointerdown', handleOutsideClick))
</script>

<template>
  <div
    ref="root"
    class="compact-select"
    @keydown="handleKeydown"
  >
    <button
      type="button"
      class="compact-select-trigger"
      :aria-label="props.label"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="listId"
      @click="toggle"
    >
      <UIcon v-if="props.icon" :name="props.icon" />
      <span>{{ selected?.label ?? props.options[0]?.label }}</span>
      <UIcon
        name="i-lucide-chevron-down"
        class="compact-select-chevron"
        :class="{ open }"
      />
    </button>

    <Transition name="compact-menu">
      <div
        v-if="open"
        :id="listId"
        class="compact-select-menu"
        role="listbox"
        :aria-label="props.label"
      >
        <button
          v-for="(option, index) in props.options"
          :key="option.value"
          type="button"
          role="option"
          :aria-selected="option.value === props.modelValue"
          :class="{ selected: option.value === props.modelValue }"
          @click="choose(option.value)"
          @focus="activeIndex = index"
        >
          <span>{{ option.label }}</span>
          <UIcon
            v-if="option.value === props.modelValue"
            name="i-lucide-check"
          />
        </button>
      </div>
    </Transition>
  </div>
</template>
