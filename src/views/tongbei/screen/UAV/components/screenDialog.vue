<template>
  <!-- 遮罩层 -->
  <div v-if="showDialog" class="dialog-overlay" @click="handleOverlayClick">
    <div class="taskDialog" :style="{ width: size, minHeight: height }">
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
import { ref, computed, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import dock3 from "@/assets/imgs/images/dock/dock3.png";
import { DeviceApi, DeviceListVO } from "@/api/tongbei/device";
import { WaylineFileApi, WaylineFileVO } from "@/api/tongbei/wayline";
import { TaskApi, TaskVO } from "@/api/tongbei/task";
import { dateFormatter } from "@/utils/formatTime";
import { DICT_TYPE, getIntDictOptions } from "@/utils/dict";
import * as ConfigApi from "@/api/infra/config";
import { parseFlightPlan } from "@/utils/flightPlanUtils";
import type { TableInstance } from "element-plus";
import { SafetyInspectionItemsApi } from "@/api/tongbei/safetyinspectionitems";

const deviceOptions = ref<DeviceListVO[]>([]);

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
    default: "2000px",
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
  padding: 50px 80px;
  background: rgba(34, 110, 84, 0.95) !important;
  border: 2px solid rgba(255, 255, 255, 0.3) !important;
  border-radius: 40px !important;
  z-index: 1000;
  :deep(.el-loading-spinner .el-loading-text) {
    font-size: 58px;
  }
  :deep(.el-form-item) {
    margin-bottom: 60px !important;
    .el-button {
      font-size: 48px;
      margin: 0 30px;
      padding: 45px 90px;
    }
    .dialog__title {
      font-size: 48px;
    }
    .el-form-item__content {
      width: 720px !important;
      font-size: 36px;
      color: #ccc;
      .el-input {
        width: 100% !important;
        .el-input__wrapper {
          font-size: 46px !important;
          .el-input__inner {
            font-size: 46px !important;
          }
        }
      }
    }
  }
  :deep(.el-dialog__title) {
    font-weight: bolder;
    font-size: 36px !important;
    margin-bottom: 30px !important;
  }

  :deep(.el-dialog) {
    padding: 60px;
    border-radius: 30px !important;
  }

  :deep(.el-form-item__label) {
    color: white !important;
    font-weight: bolder;
    font-size: 36px !important;
    margin-right: 15px;
  }

  :deep(.dict-tag) .el-tag {
    font-size: 36px !important;
    height: 60px !important;
    min-width: 255px;
  }

  .my-header {
    font-size: 58px;
    line-height: 120px;
    color: #fff;
    margin-bottom: 60px;
    display: flex;  
    justify-content: space-between;
    align-items: center;
    
    .close-button {
      background: rgba(255, 255, 255, 0.2);
      border: 2px solid rgba(255, 255, 255, 0.5);
      border-radius: 30px;
      color: #fff;
      font-size: 36px;
      padding: 20px 40px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      height: 80px;
      line-height: 1;
      
      &:hover {
        background: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.8);
        transform: scale(1.05);
      }
      
      &:active {
        transform: scale(0.95);
      }
      
      .el-icon-close {
        font-size: 36px;
        margin-right: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
  :deep(.el-form-item) {
    margin-bottom: 30px !important;
  }

  :deep(.el-table) {
    background: transparent;
    font-size: 36px !important;

    .cell {
      line-height: 112px;
      font-size: 36px !important;
      line-height: 1.5 !important;
      padding: 15px 7px !important;
    }

    th {
      background: rgba(34, 110, 84, 0.7);
      color: #fff;
      font-size: 36px !important;
      height: 112px;
    }

    tr {
      background: rgba(255, 255, 255, 0.1);
      height: 112px;
      font-size: 36px !important;
      color: #555555;
      .el-tag {
        font-size: 36px !important;
        height: 45px !important;
        line-height: 45px !important;
        padding: 0 22px !important;
      }

      &:hover {
        color: #000;
        background: rgba(34, 110, 84, 0.6) !important;
        .el-radio__label {
          color: #000;
        }
        .is-checked .el-radio__label {
          color: #000;
        }
      }
    }

    .el-tooltip {
      font-size: 36px !important;
      line-height: 1.5 !important;
      padding: 15px 30px !important;
      .el-icon {
        font-size: 56px !important;
        span {
          font-size: 56px !important;
        }
      }
    }

    .el-icon {
      font-size: 56px !important;
      span {
        font-size: 56px !important;
      }
    }
    .el-table__empty-text {
      font-size: 36px !important;
      line-height: 112px;
      height: 112px;
    }
    .el-table__header-wrapper {
      font-size: 36px !important;
    }
    .el-table__body-wrapper {
      font-size: 36px !important;
    }
    .el-table__cell {
      padding: 30px 0 !important;
      font-size: 36px !important;
    }
    .el-table th.el-table__cell {
      background-color: #1e1e1e !important;
    }
    .el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell {
      background-color: #2a2a2a !important;
    }
    .el-table td.el-table__cell,
    .el-table th.el-table__cell.is-leaf {
      border-bottom: 1px solid #3a3a3a !important;
    }
    .el-table .el-button {
      font-size: 36px !important;
      padding: 15px 30px !important;
    }
    .el-table .el-tag {
      font-size: 36px !important;
      height: 45px !important;
      line-height: 45px !important;
      padding: 0 22px !important;
    }
  }
  :deep(.current-row) {
    .cell {
      color: #000 !important;
      // background: rgba(34, 110, 84, 0.6)!important;
    }
    .el-radio__label {
      color: #000;
    }
    .el-radio__label {
      color: #000 !important;
    }
    .check-pass {
      color: #000 !important;
    }
  }

  :deep(.el-radio) {
    .el-radio__input.is-checked + .el-radio__label {
      color: #fff;
    }

    .el-radio__input.is-checked .el-radio__inner {
      background: #fff;
    }

    --el-radio-font-size: 54px;
    color: #fff;

    &__inner {
      width: 60px;
      height: 60px;
      border-color: rgba(255, 255, 255, 0.5);

      &::after {
        width: 30px;
        height: 30px;
        background: rgba(34, 110, 84, 0.6);
      }
    }
  }

  .dialog-footer {
    padding: 60px 0;
    text-align: center;

    .el-button {
      font-size: 81px;
      margin: 0 60px;
      padding: 90px 180px;
    }
  }

  .status-tip {
    font-size: 48px;
    font-weight: bold;
    padding: 30px 0;
    text-align: center;

    &.success {
      color: #1296db;
    }

    &.warning {
      color: #e6a23c;
    }
  }

  /* hms组件表单样式调整 */
  :deep(.el-form) {
    .el-form-item {
      margin-bottom: 30px !important;
      .el-form-item__label {
        font-size: 36px !important;
        color: #fff !important;
      }
      .el-input {
        .el-input__wrapper {
          padding: 0 15px !important;
          .el-input__inner {
            font-size: 46px !important;
            height: 60px !important;
          }
        }
      }
      .el-select {
        .el-input {
          .el-input__wrapper {
            padding: 0 15px !important;
            .el-input__inner {
              font-size: 46px !important;
              height: 60px !important;
            }
          }
        }
      }
      .el-button {
        font-size: 36px !important;
        height: 60px !important;
        padding: 0 30px !important;
      }
    }
  }

  /* 分页组件样式调整 */
  :deep(.el-pagination) {
    .btn-prev,
    .btn-next,
    .number {
      font-size: 36px !important;
      min-width: 60px !important;
      height: 60px !important;
      line-height: 60px !important;
    }
    .el-pager li {
      font-size: 36px !important;
      min-width: 60px !important;
      height: 60px !important;
      line-height: 60px !important;
    }
    .el-pagination__total {
      font-size: 36px !important;
    }
    .el-pagination__jump {
      font-size: 36px !important;
      .el-input {
        .el-input__inner {
          font-size: 36px !important;
          height: 60px !important;
        }
      }
    }
  }

  /* 时间选择器组件样式调整 */
  :deep(.el-date-editor) {
    .el-date-editor {
      font-size: 54px !important;
      line-height: 54px !important;
      height: 54px !important;
    }
    .el-input__wrapper {
      padding: 0 15px !important;
      .el-input__inner {
        font-size: 46px !important;
        height: 60px !important;
      }
    }
    .el-input__prefix {
      .el-input__icon {
        font-size: 36px !important;
      }
    }
  }

  /* 下拉框组件样式调整 */
  :deep(.el-select) {
    .el-input__wrapper {
      padding: 0 15px !important;
      .el-input__inner {
        font-size: 36px !important;
        height: 60px !important;
      }
    }
    .el-input__suffix {
      .el-input__icon {
        font-size: 36px !important;
      }
    }
    .el-select-dropdown {
      min-width: 300px !important;
      .el-select-dropdown__item {
        font-size: 36px !important;
        height: 60px !important;
        line-height: 60px !important;
      }
    }
  }

  /* 组件整体宽度调整 */
  :deep(.el-input) {
    .el-input__wrapper {
      width: 100% !important;
      min-width: 400px !important;
    }
  }

  :deep(.el-select) {
    .el-input__wrapper {
      width: 100% !important;
      min-width: 400px !important;
    }
  }

  :deep(.el-date-editor) {
    .el-input__wrapper {
      width: 100% !important;
      min-width: 400px !important;
    }
  }

  :deep(.el-input__wrapper) {
    width: 720px !important;
    height: 80px !important;
    .el-range-input {
      font-size: 46px !important;
      line-height: 80px !important;
      height: 80px !important;
    }
    .el-input__icon,
    .el-range-separator {
      font-size: 46px !important;
    }
  }
  :deep(.el-select) {
    width: 100% !important;
    .el-select__popper {
      width: 243px !important;
      .el-select-dropdown {
        width: 240px !important;
      }
    }
    .el-select__wrapper {
      height: 80px !important;
      font-size: 46px !important;
      line-height: 80px !important;

      .el-input__icon {
        font-size: 46px !important;
      }
    }
    .el-icon {
      font-size: 46px !important;
    }
  }
  :deep(.el-input) {
    span {
      height: 40px !important;
      font-size: 46px !important;
      line-height: 40px !important;
    }
    .el-icon {
      height: 40px !important;
      line-height: 40px !important;
    }
  }

  /* 输入框组合组件样式调整 - 修复图标对齐问题 */
  :deep(.el-input-group) {
    .el-input-group__wrapper {
      height: 60px !important;
      .el-input__wrapper {
        height: 60px !important;
        line-height: 60px !important;
      }
    }
    .el-input-group__append {
      height: 80px !important;
      line-height: 80px !important;
      padding: 0 15px !important;
      .el-button {
        height: 80px !important;
        line-height: 80px !important;
        font-size: 36px !important;
        padding: 0 20px !important;
      }
      .el-icon {
        font-size: 36px !important;
        height: 40px !important;
        line-height: 40px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
    }
    .el-input-group__prepend {
      height: 60px !important;
      line-height: 60px !important;
      padding: 0 15px !important;
      .el-button {
        height: 60px !important;
        line-height: 60px !important;
        font-size: 36px !important;
        padding: 0 20px !important;
      }
      .el-icon {
        font-size: 36px !important;
        height: 40px !important;
        line-height: 40px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
    }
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
