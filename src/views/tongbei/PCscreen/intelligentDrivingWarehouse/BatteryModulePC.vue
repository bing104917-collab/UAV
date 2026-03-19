<template>
  <div class="battery-module" :style="{ width: width }">
    <!-- 电量条容器 -->
    <div class="battery-bar-container">
      <!-- 剩余容量 - 最底层 -->
      <div 
        class="capacity-percent battery-segment" 
        :style="{ width: uavInfo?.battery?.capacityPercent + '%' || '0%' }"
      ></div>
      
      <!-- 返航电量 - 中间层 -->
      <div 
        class="return-home battery-segment" 
        :style="{ width: uavInfo?.battery?.returnHomePower + '%' || '0%' }"
      ></div>
      
      <!-- 降落电量 - 最上层 -->
      <div 
        class="landing battery-segment" 
        :style="{ width: uavInfo?.battery?.landingPower + '%' || '0%' }"
      ></div>
    </div>
    
    <!-- 返航电量右侧图标（独立定位，不受背景限制） -->

    <el-tooltip
        class="box-item"
        effect="dark"
        :content="`返航电量: ${uavInfo?.battery?.returnHomePower || 0}%`"
        placement="top"
        trigger="hover"
      >
    <div 
      class="return-home-icon" 
      :style="{
        width: 16 * scale + 'px',
        height: 16 * scale + 'px',
        fontSize: 10 * scale + 'px',
        left: (uavInfo?.battery?.returnHomePower || 0) + '%',
        transform: 'translateX(-50%) translateY(-50%)'
      }"
    >H</div>
    </el-tooltip>
    
    <!-- 剩余飞行时间显示 -->
    <!-- <div 
      class="flight-time-indicator" 
      v-if="remainingTime"
      :style="{
        padding: 2 * scale + 'px ' + 6 * scale + 'px',
      }"
    >
      <span 
        class="time-text" 
        :style="{ fontSize: 12 * scale + 'px', lineHeight: 12 * scale + 'px', fontWeight: 'bold' }"
      >{{ remainingTime }}</span>
    </div> -->
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import EventBus from '@/event-bus'

// Props定义
const props = defineProps({
  width: {
    type: String,
    default: '40%'
  },
  scale: {
    type: Number,
    default: 1
  }
})

// 响应式数据
const uavInfo = ref({
  battery: {
    capacityPercent: 90,      // 剩余容量百分比
    returnHomePower: 30,      // 返航电量百分比  
    landingPower: 10,         // 降落电量百分比
    remainFlightTime: 1200,  // 剩余飞行时间(秒)
    
  }
})
const remainingTime = ref('20:00') // 剩余飞行时间(秒)
const remainWorkTime = ref('01:00')  // 剩余作业时间(秒)

// 计算剩余飞行时间
const calculateRemainingTime = () => {
  if (!uavInfo.value?.battery?.remainFlightTime) {
    remainingTime.value = ''
    return
  }
  
  const totalSeconds = uavInfo.value.battery.remainFlightTime
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  
  remainingTime.value = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`

  // 计算剩余作业时间：剩余作业时间 = (剩余电量 - 返航电量) × (剩余飞行时间 ÷ 剩余电量)
  const remainingPower = uavInfo.value.battery.capacityPercent - uavInfo.value.battery.returnHomePower
  const flightTimePerPercent = uavInfo.value.battery.remainFlightTime / uavInfo.value.battery.capacityPercent
  const remainWorkSeconds = Math.floor(remainingPower * flightTimePerPercent)
  
  // 将秒数转换为 mm:ss 格式
  const minutes1 = Math.floor(remainWorkSeconds / 60)
  const seconds1 = remainWorkSeconds % 60
  remainWorkTime.value = `${minutes1.toString().padStart(2, '0')}:${seconds1.toString().padStart(2, '0')}`
}

// EventBus事件监听
const handleUavInfoUpdate = (data) => {
  uavInfo.value = data
  calculateRemainingTime()
}


// 获取工作状体 及 属性
const setBatteryInfo = (data) => {
  // console.warn('setBatteryInfo', data.uavInfo);
  if(data.uavInfo.hasOwnProperty('battery')){
    uavInfo.value = data.uavInfo
  }
}



// 组件挂载时注册事件监听
onMounted(() => {
  EventBus.on("dockInfo", setBatteryInfo);
})

// 组件卸载时移除事件监听
onUnmounted(() => {
  EventBus.off("dockInfo");
})
</script>

<style lang="less" scoped>


/* 脉冲动画 */
@keyframes pulse {
  0% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }

  100% {
    opacity: 1;
  }
}

.battery-module {
  position: relative;
  display: flex;
  height: 12px;
  padding: 0 4px;
  // overflow: hidden;
  // background: #4e5253; /* 深灰色背景 */
  border-radius: 4px;
  align-items: center;
  box-sizing: border-box;
}

.battery-bar-container {
  position: relative;
  height: 4px;
  overflow: hidden;
  background: #2a2a2a; /* 更深的灰色作为电量条背景 */
  // border-radius: 6px;
  flex: 1;
}

.battery-segment {
  position: absolute;
  height: 100%;
  // border-radius: 6px;
  transition: width 0.3s ease;
}

/* 剩余容量 - success颜色 */
.capacity-percent {
  left: 0;
  z-index: 1;
  background: #03ee8c; /* success绿色 */
}

/* 返航电量 - warning颜色 */
.return-home {
  left: 0;
  z-index: 2;
  background: #ff9f0a; /* warning橙色 */
}

/* 降落电量 - error颜色 */
.landing {
  left: 0;
  z-index: 3;
  background: #f5222d; /* error红色 */
}

/* 返航电量右侧图标（独立定位，不受背景限制） */
.return-home-icon {
  position: absolute;
  top: 50%;
  z-index: 10; /* 确保图标在最上层 */
  display: flex;
  font-weight: bolder;
  color: #000000;
  background: #ffcc02; /* 比warning略浅的颜色 */
  border: 1px solid #ffcc02;
  border-radius: 50%;
  transform: translateY(-50%);
  align-items: center;
  justify-content: center;
}

/* 剩余飞行时间指示器 */
.flight-time-indicator {
  background: #4caf50; /* 绿色背景 */
  align-items: center;
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  z-index: 10;
}

.time-text {
  font-weight: 350;
  color: #000;
  white-space: nowrap;
}
</style>