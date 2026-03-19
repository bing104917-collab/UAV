<template>
  <div class="status-bar">
    <!-- <div class="status-item">
      <span class="label">页面加载进度:</span>
      <span class="value">{{ loadingProgress }}%</span>
    </div> -->
    <div class="status-item">
      <span class="label">比例尺:</span>
      <span class="value">{{ scale }}</span>
    </div>
    <div class="status-item">
      <span class="label">ASL:</span>
      <span class="value">{{ aslHeight }}</span>
    </div>
    <div class="status-item">
      <span class="label">HAE:</span>
      <span class="value">{{ haeHeight }}</span>
    </div>
    <div class="status-item">
      <span class="label"></span>
      <span class="value"> WGS84 </span>
      <!-- {{ coordinateSystem }} -->
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

// 响应式数据
const loadingProgress = ref(0);
const scale = ref("200m");
const aslHeight = ref("0m");
const haeHeight = ref("0m");
const coordinateSystem = ref("WGS84");

// 暴露方法供父组件调用
const updateStatus = (statusData) => {
  // console.log('StatusBar组件收到updateStatus调用:', statusData);
  
  if (statusData.loadingProgress !== undefined) {
    // console.log('更新页面加载进度:', statusData.loadingProgress);
    loadingProgress.value = statusData.loadingProgress;
  }
  if (statusData.scale !== undefined) {
    // console.log('更新比例尺:', statusData.scale);
    scale.value = statusData.scale;
  }
  if (statusData.aslHeight !== undefined) {
    // console.log('更新ASL高度:', statusData.aslHeight);
    aslHeight.value = statusData.aslHeight;
  }
  if (statusData.haeHeight !== undefined) {
    // console.log('更新HAE高度:', statusData.haeHeight);
    haeHeight.value = statusData.haeHeight;
  }
  if (statusData.coordinateSystem !== undefined) {
    // console.log('更新坐标系:', statusData.coordinateSystem);
    coordinateSystem.value = statusData.coordinateSystem;
  }
  
  // console.log('StatusBar组件更新完成，当前状态:', {
  //   loadingProgress: loadingProgress.value,
  //   scale: scale.value,
  //   aslHeight: aslHeight.value,
  //   haeHeight: haeHeight.value,
  //   coordinateSystem: coordinateSystem.value
  // });
};

// 暴露方法
defineExpose({
  updateStatus,
});
</script>

<style scoped>
.status-bar {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1000;
  display: flex;
  height: 32px;
  padding: 0 16px;
  background: rgba(0, 0, 0, 0.4); /* 更暗一点的透明背景，适合地图 */
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(4px);
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.label {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.7);
}

.value {
  min-width: 60px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}
</style>
