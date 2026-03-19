<template>
  <!-- 遮罩层 -->
  <div v-if="showDialog" class="dialog-overlay" @click="handleOverlayClick">
    <div class="taskDialog" :style="{ width: size, height: height, maxHeight: '90vh', overflow: 'auto' }">
      <div class="my-header">
        <h4 class="titleClass">
          {{ title }}
        </h4>
        <button class="close-button" @click="closeDialog">
           X
        </button>
      </div>
      <div class="step-container">
        <!-- 默认插槽 -->
        <slot></slot>

        <!-- 具名插槽 -->
        <slot name="content"> </slot>
        <slot name="footer"></slot>

        <!-- 作用域插槽，传递数据给父组件 -->
        <slot name="data" :data="dialogData"></slot>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from "vue";

// 定义接收的 props 参数
const props = defineProps({
  title: {
    type: String,
    default: "",
  },
  // 父组件传递的数据
  data: {
    type: Object,
    default: () => ({}),
  },
  // v-model 双向绑定
  modelValue: {
    type: Boolean,
    default: false,
  },
  // 对话框大小
  size: {
    type: String,
    default: "40%",
  },
  height: {
    type: String,
    default: "800px",
  },
});

// 对话框数据
const dialogData = ref({});

// 监听父组件传递的数据变化
watch(
  () => props.data,
  (newData) => {
    dialogData.value = { ...newData };
  },
  { immediate: true, deep: true }
);

const emit = defineEmits(["confirm", "update:modelValue"]);
const showDialog = ref(props.modelValue);

// 监听 v-model 变化
watch(
  () => props.modelValue,
  (newValue) => {
    showDialog.value = newValue;
  }
);

// 监听对话框显示状态变化
watch(showDialog, (newValue) => {
  emit("update:modelValue", newValue);
});

const openDialog = () => {
  showDialog.value = true;
};

const closeDialog = () => {
  showDialog.value = false;
};

// 点击遮罩层关闭对话框
const handleOverlayClick = (event: Event) => {
  if (event.target === event.currentTarget) {
    closeDialog();
  }
};

defineExpose({
  openDialog,
  closeDialog,
  showDialog,
});
</script>

<!-- <style lang="scss">
.el-message--warning {
  font-size: 48px;
  padding: 40px 60px;
  min-width: 800px;
  .el-message__content {
    font-size: 48px;
    line-height: 1.5;
  }
}
</style> -->

<style scoped lang="less">
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.taskDialog {
  padding: 20px 30px;
  background: rgba(0, 0, 0, 0.85) !important;
  border: 1px solid rgba(115, 171, 161, 0.5) !important;
  border-radius: 8px !important;
  z-index: 1000;
  overflow: hidden;

  .my-header {
    font-size: 20px;
    line-height: 40px;
    color: rgba(255, 255, 255, 0.9);
    margin-bottom: 20px;
    display: flex;  
    justify-content: space-between;
    align-items: center;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(115, 171, 161, 0.3);
    
    .close-button {
      background: rgba(115, 171, 161, 0.2);
      border: 1px solid rgba(115, 171, 161, 0.5);
      border-radius: 4px;
      color: rgba(255, 255, 255, 0.9);
      font-size: 14px;
      padding: 6px 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      height: 32px;
      line-height: 1;
      
      &:hover {
        background: rgba(115, 171, 161, 0.4);
        border-color: rgba(115, 171, 161, 0.8);
      }
      
      &:active {
        transform: scale(0.95);
      }
    }
  }

  .step-container {
    width: 100%;
    height: calc(100% - 80px);
    overflow: auto;
  }

  /* 重置hms组件样式，避免大屏样式影响 */
  :deep(.hms-container) {
    padding: 0;
  }

  /* 重置表单样式 */
  :deep(.el-form) {
    .el-form-item {
      margin-bottom: 15px !important;
      .el-form-item__label {
        font-size: 14px !important;
        color: rgba(255, 255, 255, 0.8) !important;
        padding-right: 10px;
      }
      .el-input,
      .el-select,
      .el-date-editor {
        width: auto !important;
        max-width: 240px;
        .el-input__wrapper {
          width: 100% !important;
          min-width: auto !important;
          height: 36px !important;
          font-size: 14px !important;
          .el-input__inner {
            font-size: 14px !important;
            height: 36px !important;
            padding: 0 12px;
          }
        }
      }
      .el-button {
        font-size: 14px !important;
        height: 36px !important;
        padding: 0 12px !important;
      }
    }
  }

  /* 重置表格样式 */
  :deep(.el-table) {
    font-size: 14px !important;
    background: transparent !important;

    .cell {
      font-size: 14px !important;
      line-height: 1.5 !important;
      padding: 8px 12px !important;
      color: rgba(255, 255, 255, 0.8) !important;
    }

    th {
      background: rgba(115, 171, 161, 0.2) !important;
      color: rgba(255, 255, 255, 0.9) !important;
      font-size: 14px !important;
      height: 40px;
      font-weight: bold;
    }

    tr {
      background: rgba(0, 0, 0, 0.2) !important;
      height: auto;
      font-size: 14px !important;
      
      .el-tag {
        font-size: 12px !important;
        height: 24px !important;
        line-height: 24px !important;
        padding: 0 8px !important;
      }

      &:hover {
        background: rgba(115, 171, 161, 0.1) !important;
      }
    }

    .el-table__header-wrapper {
      font-size: 14px !important;
    }
    .el-table__body-wrapper {
      font-size: 14px !important;
    }
    .el-table__cell {
      padding: 8px 12px !important;
      font-size: 14px !important;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
    }
    .el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell {
      background-color: rgba(0, 0, 0, 0.3) !important;
    }
  }

  /* 重置分页样式 */
  :deep(.el-pagination) {
    margin-top: 15px;
    .btn-prev,
    .btn-next,
    .number {
      font-size: 14px !important;
      min-width: 32px !important;
      height: 32px !important;
      line-height: 32px !important;
    }
    .el-pager li {
      font-size: 14px !important;
      min-width: 32px !important;
      height: 32px !important;
      line-height: 32px !important;
    }
    .el-pagination__total {
      font-size: 14px !important;
      color: rgba(255, 255, 255, 0.8) !important;
    }
    .el-pagination__jump {
      font-size: 14px !important;
      color: rgba(255, 255, 255, 0.8) !important;
      .el-input {
        .el-input__inner {
          font-size: 14px !important;
          height: 32px !important;
        }
      }
    }
  }

  /* 重置标签样式 */
  :deep(.el-tag) {
    font-size: 12px !important;
    padding: 0 8px !important;
    border-radius: 4px !important;
  }

  /* 重置按钮样式 */
  :deep(.el-button) {
    font-size: 14px !important;
    padding: 8px 16px !important;
  }
}
</style>

<style scoped lang="less">
// 在样式部分添加
.check-pass {
  color: white;
}

.check-fail {
  color: #ff4d4f;
}
</style>
