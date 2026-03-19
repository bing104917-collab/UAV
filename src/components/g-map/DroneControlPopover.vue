<template>
  <el-dialog
    :model-value="state.sVisible"
    :title="title"
    @close="onCancel"
    width="40%"
    v-bind="$attrs"
  >
    <template #header>
      <div class="title-content">
        {{ title }}
      </div>
    </template>

    <slot name="formContent"></slot>

    <template #footer>
      <div class="uranus-dialog-btns">
        <el-button
          size="sm"
          @click="onCancel"
        >
          {{ cancelText || '取消' }}
        </el-button>
        <el-button
          size="sm"
          :loading="loading"
          type="primary"
          class="confirm-btn"
          @click="onConfirm"
        >
          {{ okText || '确定' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { defineProps, defineEmits, reactive, watch, computed } from 'vue'

const props = defineProps<{
    visible?: boolean,
    loading?: Boolean,
    disabled?: Boolean,
    title?: String,
    okText?: String,
    cancelText?: String,
    width?: Number,
}>()

const emit = defineEmits(['cancel', 'confirm'])

const state = reactive({
  sVisible: false,
  loading: false,
})

watch(() => props.visible, (val) => {
  state.sVisible = val || false
})

const loading = computed(() => {
  return props.loading
})
const okLabel = computed(() => {
  return props.loading ? '' : '确定'
})

const overlayClassName = computed(() => {
  const classList = ['drone-dialog']
  return classList.join(' ')
})

function onConfirm (e: Event) {
  if (props.disabled) {
    return
  }
  emit('confirm', e)
}

function onCancel (e: Event) {
  state.sVisible = false
  emit('cancel', e)
}

</script>

<style lang="scss">
.drone-dialog {
  :deep(.el-dialog) {
    width: 300px;
    
    .uranus-dialog-btns {
      display: flex;
      justify-content: flex-end;
      padding-top: 20px;

      .confirm-btn {
        margin-left: 10px;
      }
    }
  }
}
</style>
