<template>
  <div class="map-control-panel" :style="{ '--scale-factor': scaleFactor }">
    <!-- 占位div -->
    <div class="placeholder-section"></div>
    
    <!-- 功能按钮区域 -->
    <div class="function-section">
      <!-- 2D/3D切换按钮 -->
      <div class="control-item" @click="toggleViewMode">
        <el-tooltip :content="is3DView ? '切换到2D视图' : '切换到3D视图'" placement="left">
          <el-button 
            :class="{ active: is3DView }" 
            class="control-btn"
            circle
          >
            <span class="view-mode-text">{{ is3DView ? '3D' : '2D' }}</span>
          </el-button>
        </el-tooltip>
      </div>

      <!-- 放大缩小控制 -->
      <div class="zoom-controls">
        <el-tooltip content="放大缩小" placement="left">
          <div class="zoom-group">
            <el-button class="zoom-btn zoom-in" circle @click="zoomIn">
              <el-icon><Plus /></el-icon>
            </el-button>
            <el-button class="zoom-btn zoom-out" circle @click="zoomOut">
              <el-icon><Minus /></el-icon>
            </el-button>
          </div>
        </el-tooltip>
      </div>

      <!-- 回中功能 -->
      <div class="control-item" @click="centerToAirport">
        <el-tooltip content="回到机场中心" placement="left">
          <el-button class="control-btn" circle>
            <el-icon><MapLocation /></el-icon>
          </el-button>
        </el-tooltip>
      </div>

      <!-- 回到飞机功能 -->
      <div class="control-item" @click="centerToUAV">
        <el-tooltip content="回到无人机位置" placement="left">
          <el-button class="control-btn" circle>
            <el-icon><Position /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Plus, Minus, MapLocation, Position } from '@element-plus/icons-vue'
import cesiumManager from '@/utils/CesiumManager'
import { Math as CesiumMath, Cartographic } from 'cesium'

// 接收props
const props = defineProps({
  homeCenter: {
    type: Array,
    default: () => ([])
  },
  uavInfo: {
    type: Object,
    default: () => ({
      longitude: 0,
      latitude: 0,
      attitudeHead: 0,
      elevation: 0
    })
  },
  scaleFactor: {
    type: Number,
    default: 1
  }
})

// 响应式数据
const is3DView = ref(false)

// 计算属性：获取机场中心点
const airportCenter = computed(() => {
  if (props.homeCenter && props.homeCenter.length === 2) {
    return {
      longitude: props.homeCenter[0],
      latitude: props.homeCenter[1]
    }
  }
  return null
})

// 计算属性：获取无人机位置
const uavPosition = computed(() => {
  if (props.uavInfo && props.uavInfo.longitude && props.uavInfo.latitude) {
    return {
      longitude: props.uavInfo.longitude,
      latitude: props.uavInfo.latitude,
      height: props.uavInfo.elevation || 200
    }
  }
  return null
})

// 2D/3D切换功能
const toggleViewMode = async () => {
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化')
    return
  }

  // 获取当前相机位置和方向
  const camera = cesiumManager.viewer.camera
  const currentPosition = camera.positionCartographic
  const currentLongitude = CesiumMath.toDegrees(currentPosition.longitude)
  const currentLatitude = CesiumMath.toDegrees(currentPosition.latitude)
  const currentHeight = currentPosition.height

  // 获取当前相机的朝向（heading）
  const currentHeading = CesiumMath.toDegrees(camera.heading)

  // 获取相机正下方的地面高度
  let groundHeight = 0
  try {
    const groundCartographic = new Cartographic(currentPosition.longitude, currentPosition.latitude, 0)
    groundHeight = await cesiumManager.viewer.scene.globe.getHeight(groundCartographic)
    if (groundHeight === undefined || groundHeight === null) {
      groundHeight = 0
    }
  } catch (error) {
    console.warn('获取地面高度失败，使用默认值0:', error)
    groundHeight = 0
  }
  
  // 计算相机到地面的实际距离
  const cameraToGroundDistance = currentHeight - groundHeight
  
  // 根据视角变化计算纬度偏移量
  // 2D模式（90度）和3D模式（60度）的视角差为30度 = π/6弧度
  const angleDifference = Math.PI / 6
  const latitudeOffset = cameraToGroundDistance * Math.tan(angleDifference / 2)
  
  // 将偏移量转换为纬度偏移（假设地球半径为6378137米）
  const earthRadius = 6378137 // 地球半径（米）
  const latitudeOffsetDegrees = (latitudeOffset / earthRadius) * (180 / Math.PI)
  
  // 根据相机朝向决定偏移方向
  const directionalOffset = latitudeOffsetDegrees * Math.cos(currentHeading * Math.PI / 180)

  is3DView.value = !is3DView.value

  if (is3DView.value) {
    // 切换到3D模式：60度视角，加上偏移量以保持视觉中心点
    const adjustedLatitude = currentLatitude - directionalOffset * 2
    
    await cesiumManager.flyTo(
      {
        longitude: currentLongitude,
        latitude: adjustedLatitude,
        height: currentHeight
      },
      {
        heading: currentHeading, // 保持当前朝向
        pitch: -60, // 60度视角
        roll: 0 // 保持水平
      },
      {
        duration: 1.5
      }
    )
  } else {
    // 切换到2D模式：90度垂直正射，减去偏移量以恢复原始视觉中心点
    const adjustedLatitude = currentLatitude + directionalOffset * 2
    
    await cesiumManager.flyTo(
      {
        longitude: currentLongitude,
        latitude: adjustedLatitude,
        height: currentHeight
      },
      {
        heading: currentHeading, // 保持当前朝向
        pitch: -90, // 90度垂直视角
        roll: 0 // 保持水平
      },
      {
        duration: 1.5
      }
    )
  }
}

// 放大功能
const zoomIn = () => {
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化')
    return
  }
  
  // 获取当前相机位置
  const camera = cesiumManager.viewer.camera
  const currentPosition = camera.positionCartographic
  const currentLongitude = CesiumMath.toDegrees(currentPosition.longitude)
  const currentLatitude = CesiumMath.toDegrees(currentPosition.latitude)
  const currentHeight = currentPosition.height
  
  // 放大：相机高度减少30%
  const newHeight = currentHeight * 0.7
  console.log('newHeight', newHeight)
  cesiumManager.flyTo(
    {
      longitude: currentLongitude,
      latitude: currentLatitude,
      height: newHeight
    },
    null,
    {
      duration: 0.5
    }
  )
}

// 缩小功能
const zoomOut = () => {
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化')
    return
  }
  
  // 获取当前相机位置
  const camera = cesiumManager.viewer.camera
  const currentPosition = camera.positionCartographic
  const currentLongitude = CesiumMath.toDegrees(currentPosition.longitude)
  const currentLatitude = CesiumMath.toDegrees(currentPosition.latitude)
  const currentHeight = currentPosition.height
  
  // 缩小：相机高度增加30%
  const newHeight = currentHeight * 1.3
  
  cesiumManager.flyTo(
    {
      longitude: currentLongitude,
      latitude: currentLatitude,
      height: newHeight
    },
    null,
    {
      duration: 0.5
    }
  )
}

// 回中功能：回到机场中心
const centerToAirport = async () => {
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化')
    return
  }
  
  if (!airportCenter.value) {
    console.warn('机场中心点未设置')
    return
  }
  
  await cesiumManager.flyTo(
    {
      longitude: airportCenter.value.longitude,
      latitude: airportCenter.value.latitude,
      height: 2000
    },
    null,
    {
      duration: 1.5
    }
  )
}

// 回到飞机功能
const centerToUAV = async () => {
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化')
    return
  }
  
  if (!uavPosition.value) {
    console.warn('无人机位置未设置')
    return
  }
  
  await cesiumManager.flyTo(
    {
      longitude: uavPosition.value.longitude,
      latitude: uavPosition.value.latitude,
      height: uavPosition.value.height + 1500 // 在无人机上方100米
    },
    null,
    {
      duration: 1.5
    }
  )
}

// 监听props变化，更新位置信息
// watch(() => props.homeCenter, (newVal) => {
//   console.log('机场中心点更新:', newVal)
// }, { deep: true })

// watch(() => props.uavInfo, (newVal) => {
//   console.log('无人机信息更新:', newVal)
// }, { deep: true })
</script>

<style scoped>


/* 移动端适配 */
@media (width <= 768px) {
  .map-control-panel {
    right: calc(10px * var(--scale-factor, 0.8));
    bottom: 110px; /* 减去StatusBar高度80px + 30px间距 */
    height: calc(100% - 110px);
  }
  
  .function-section {
    gap: 12px;
  }
  
  .zoom-group {
    width: calc(18px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
    height: calc(35px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
    border-radius: calc(2px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
    box-shadow: 0 0 calc(1.5px * var(--scale-factor, 0.8)) rgb(0 0 0 / 60%); /* 整体缩小0.5倍 */
  }
  
  .zoom-btn {
    width: calc(17px * var(--scale-factor, 0.8)) !important; /* 整体缩小0.5倍 */
    height: calc(17px * var(--scale-factor, 0.8)) !important;
    min-width: calc(17px * var(--scale-factor, 0.8)) !important;
    min-height: calc(17px * var(--scale-factor, 0.8)) !important;
    font-size: calc(7px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
  }
  
  .zoom-btn .el-icon {
    font-size: calc(8px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
  }
  
  .control-btn {
    width: calc(18px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
    height: calc(18px * var(--scale-factor, 0.8));
    font-size: calc(7px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
    border-radius: calc(2px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
    box-shadow: 0 0 calc(1.5px * var(--scale-factor, 0.8)) rgb(0 0 0 / 60%); /* 整体缩小0.5倍 */
  }
  
  .control-btn .el-icon {
    font-size: calc(8px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
  }
  
  .view-mode-text {
    font-size: calc(7px * var(--scale-factor, 0.8)); /* 整体缩小0.5倍 */
  }
}

@media (width <= 480px) {
  .map-control-panel {
    right: calc(8px * var(--scale-factor, 0.6));
    bottom: 100px; /* 减去StatusBar高度80px + 20px间距 */
    height: calc(100% - 100px);
  }
  
  .function-section {
    gap: 10px;
  }
  
  .zoom-group {
    width: calc(16px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
    height: calc(32px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
    border-radius: calc(1.5px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
    box-shadow: 0 0 calc(1px * var(--scale-factor, 0.6)) rgb(0 0 0 / 60%); /* 整体缩小0.5倍 */
  }
  
  .zoom-btn {
    width: calc(15px * var(--scale-factor, 0.6)) !important; /* 整体缩小0.5倍 */
    height: calc(15px * var(--scale-factor, 0.6)) !important;
    min-width: calc(15px * var(--scale-factor, 0.6)) !important;
    min-height: calc(15px * var(--scale-factor, 0.6)) !important;
    font-size: calc(6px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
  }
  
  .zoom-btn .el-icon {
    font-size: calc(7px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
  }
  
  .control-btn {
    width: calc(16px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
    height: calc(16px * var(--scale-factor, 0.6));
    font-size: calc(6px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
    border-radius: calc(1.5px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
    box-shadow: 0 0 calc(1px * var(--scale-factor, 0.6)) rgb(0 0 0 / 60%); /* 整体缩小0.5倍 */
  }
  
  .control-btn .el-icon {
    font-size: calc(7px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
  }
  
  .view-mode-text {
    font-size: calc(6px * var(--scale-factor, 0.6)); /* 整体缩小0.5倍 */
  }
}

.map-control-panel {
  position: absolute;
  top: 0;
  right: calc(12px * var(--scale-factor, 0.9)); /* 减小右边距 */
  bottom: 120px; /* 减去StatusBar高度100px + 20px间距 */
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: calc(100% - 120px); /* 减去StatusBar高度100px + 20px间距 */
  background: transparent;
  align-items: flex-end;
}

.placeholder-section {
  flex: 1;
  min-height: calc(12px * var(--scale-factor, 0.9)); /* 减小占位高度 */
}

.function-section {
  display: flex;
  flex-direction: column;
  gap: 12px; /* 减小间距 */
  align-items: flex-end;
}

.control-item {
  display: flex;
  justify-content: center;
}

.zoom-controls {
  display: flex;
  flex-direction: column;
}

.zoom-group {
  display: flex;
  width: calc(20px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  height: calc(38px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  overflow: hidden;
  background: #fff;
  border: none;
  border-radius: calc(2px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  box-shadow: 0 0 calc(1.5px * var(--scale-factor, 0.9)) rgb(0 0 0 / 60%); /* 整体缩小0.5倍 */
  flex-direction: column;
  align-items: center;
}

.zoom-btn {
  width: calc(18px * var(--scale-factor, 0.9)) !important; /* 整体缩小0.5倍 */
  height: calc(18px * var(--scale-factor, 0.9)) !important;
  min-width: calc(18px * var(--scale-factor, 0.9)) !important;
  min-height: calc(18px * var(--scale-factor, 0.9)) !important;
  padding: 0 !important;
  margin: 0 !important;
  font-size: calc(7px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  background: #fff;
  border: none !important;
  border-radius: 0 !important;
  transition: all 0.3s ease;
}

.zoom-in {
  border-bottom: calc(0.5px * var(--scale-factor, 0.9)) solid #e0e0e0; /* 整体缩小0.5倍 */
}

.zoom-out {
  border-top: calc(0.5px * var(--scale-factor, 0.9)) solid #e0e0e0; /* 整体缩小0.5倍 */
}

.zoom-btn:hover {
  background: #f0f0f0;
}

.zoom-btn .el-icon {
  font-size: calc(8px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  color: #666;
}

.zoom-btn:hover .el-icon {
  color: #333;
}

.control-btn {
  width: calc(20px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  height: calc(20px * var(--scale-factor, 0.9));
  font-size: calc(7px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  background: #fff;
  border: none;
  border-radius: calc(2px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  box-shadow: 0 0 calc(1.5px * var(--scale-factor, 0.9)) rgb(0 0 0 / 60%); /* 整体缩小0.5倍 */
  transition: all 0.3s ease;
}

.control-btn:hover {
  border-color: #666;
  transform: scale(1.05);
}

.control-btn.active {
  background: #f0f0f0;
  border-color: #000;
}

.control-btn .el-icon {
  font-size: calc(8px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  color: #666;
}

.control-btn:hover .el-icon {
  color: #333;
}

.control-btn.active .el-icon {
  color: #333;
}

.view-mode-text {
  font-size: calc(7px * var(--scale-factor, 0.9)); /* 整体缩小0.5倍 */
  font-weight: bold;
  color: #666;
  user-select: none;
}

.control-btn:hover .view-mode-text {
  color: #333;
}

.control-btn.active .view-mode-text {
  color: #333;
}
</style>