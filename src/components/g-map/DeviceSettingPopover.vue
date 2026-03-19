<template>
  <el-popover
    :visible="visible"
    placement="top"
    :width="width"
    trigger="manual"
    :show-arrow="false"
    popper-class="device-setting-popover"
  >
    <div class="popover-content">
      <div class="title-content" v-if="title">{{ title }}</div>
      <slot name="formContent">
        <div class="default-content">
          <p>Are you sure to perform this action?</p>
        </div>
      </slot>
      <div class="popconfirm-btns">
        <el-button 
          size="small" 
          type="info"
          @click="onCancel"
          :disabled="disabled"
        >
          {{ cancelText || "取消" }}
        </el-button>
        <el-button
          size="small"
          type="primary"
          :loading="loading"
          @click="onConfirm"
          :disabled="disabled"
        >
          {{ okText || "确定" }}
        </el-button>
      </div>
    </div>
    <template #reference>
      <slot></slot>
    </template>
  </el-popover>
</template>

<script lang="ts" setup>
import { defineProps, defineEmits } from "vue";

const props = defineProps<{
  visible?: boolean;
  loading?: boolean;
  disabled?: boolean;
  title?: string;
  okText?: string;
  cancelText?: string;
  width?: number;
}>();

const emit = defineEmits(["cancel", "confirm"]);

function onConfirm(e: Event) {
  if (props.disabled) {
    return;
  }
  emit("confirm", e);
}

function onCancel(e: Event) {
  emit("cancel", e);
}
</script>

<style lang="scss" scoped>
.popover-content {
  min-width: 200px;
  
  .title-content {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 600;
  }
  
  .default-content {
    margin-bottom: 12px;
    
    p {
      margin: 0;
      font-size: 13px;
      color: #666;
    }
  }
  
  .popconfirm-btns {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 12px;
  }
  
  // 表单内容样式
  .form-content {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    
    .form-label {
      font-size: 14px;
      font-weight: 500;
      color: #666;
    }
    
    .setting-control {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .unit {
        font-size: 12px;
        color: #999;
      }
    }
  }
}
</style>
