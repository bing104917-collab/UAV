<template>
  <div 
    v-if="visible" 
    class="custom-drawer"
    :style="{ 
      right: position, 
      width: width 
    }"
  >
    <!-- 抽屉头部 -->
    <div class="custom-drawer-header">
      <span class="custom-drawer-title">{{ title }}</span>
      <el-button 
        class="custom-drawer-close-btn" 
        type="text" 
        @click="handleClose"
      >
        <el-icon><Close /></el-icon>
      </el-button>
    </div>
    
    <!-- 抽屉内容 -->
    <div class="custom-drawer-body">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Close } from '@element-plus/icons-vue'

interface Props {
  visible: boolean
  title?: string
  width?: string
  position?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '抽屉标题',
  width: '20%',
  position: '38%'
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'close': []
}>()

const handleClose = () => {
  emit('update:visible', false)
  emit('close')
}
</script>

<style lang="scss" scoped>
.custom-drawer {
  position: fixed;
  top: 0;
  z-index: 2000;
  height: 100%;
  background: #fff;
  box-shadow: 2px 0 8px rgb(0 0 0 / 15%);
  transition: left 0.3s ease;
  
  &.visible {
    left: 0;
  }
  
  .custom-drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 0;
    
    .custom-drawer-title {
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }
    
    .custom-drawer-close-btn {
      padding: 4px;
      font-size: 16px;
      color: #666;
      
      &:hover {
        color: #1890ff;
        background-color: #f5f5f5;
      }
    }
  }
  
  .custom-drawer-body {
    height: calc(100% - 60px);
    padding: 20px;
    overflow-y: auto;
  }
}
</style>