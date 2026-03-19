<template>
  <div class="live-bar-one" :class="gridClassName">
    <div class="child-element">
      <div class="icon-container" style="width: 100%; height: 100%">
        <div v-show="isLoading" class="loading-container">
          <div class="loading-icon"></div>
        </div>

        <template v-if="props.liveSource == 'screen'"> 
          <ZoomBarPC 
          v-if="props.isMainScreen && (props.liveType == '99-0-0' || props.liveType == '98-0-0')"
          :zoom="zoom" class="zoom-bar" :camera-type="cameraTypeIng" @update:zoom="handleZoomUpdate" @update:zoom-ir="handleZoomUpdateForIr"    />

          <div v-if="props.liveType != '176-0-0'"> 
           <div class="ir-container" v-if="props.isMainScreen && cameraTypeIng == 'ir'" >
            <div class="ir-content" v-if="warningConfig.itMode">
              <div ref="irItemTop" class="ir-item ir-item-top">
                <div class="ir-label temp-circle temp-circle-green"></div>
                <div class="ir-value">{{irTempMax}} °C</div>
              </div>
              <div ref="irItemBottom" class="ir-item ir-item-bottom">
                <div class="ir-label temp-circle temp-circle-green-light"></div>
                <div class="ir-value">{{irTempMin}} °C</div>
              </div>
            </div>
          </div>
          <div class="bottom-status" v-if="props.isMainScreen && cameraTypeIng == 'ir' &&  warningConfig.itMode"> 
              <div class="ir-status" :class="{ 'temp-alarm-animation': irTempMax > warningConfig.irTemp }">
                <div class="ir-label"><img :src="iconWarning" alt="" /></div>
                <div class="ir-value">{{warningConfig.irTemp}} °C</div>
              </div>
            </div>
          <div class="bottom-toolbar" v-if="props.isMainScreen && cameraTypeIng == 'ir'" >
              <div  class="toolbar-item" >
                <img  width="24px" height="24px" :src="warningConfig.itMode? iconIr1 : iconIr" alt=""  @click="handleIrTemp"/>
              </div>
            </div>
          </div>
        </template>

        <template v-if="props.liveSource == 'details' || props.liveType == '165-0-7' || props.liveType == '99-0-0' || props.liveType == '98-0-0'">
          <div class="live-control-buttons">
             <el-tooltip content="关闭直播" placement="bottom" trigger="hover" v-if="isRemoteDebugging">
              <div 
                class="control-div" 
                @click="handleCloseLive"
              >
                <component :is="SwitchButton" class="control-icon" />
              </div>
            </el-tooltip>
            
            <el-tooltip content="全屏直播" placement="bottom" trigger="hover">
              <div 
                class="control-div" 
                @click="handleFullscreen"
              >
                <component :is="FullScreen" class="control-icon" />
              </div>
            </el-tooltip>
            <el-tooltip content="刷新直播" placement="bottom" trigger="hover">
              <div 
                class="control-div" 
                @click="handleRefreshLive"
              >
                <component :is="Refresh" class="control-icon" />
              </div>
            </el-tooltip>
            <el-tooltip content="摄像头切换" placement="bottom" trigger="hover" v-if="props.liveType == '165-0-7' && isRemoteDebugging">
              <div 
                class="control-div" 
                @click="handleSwitchCamera"
              >
                <component :is="Switch" class="control-icon" />
              </div>
            </el-tooltip>
            <div v-if="props.liveType == '165-0-7' && isRemoteDebugging">
              <el-tooltip content="补光灯开关" placement="bottom" trigger="hover">
                <div 
                  class="control-div" 
                  @click="handleSupplementLight"
                >
                  <component :is="Open" class="control-icon" />
                </div>
              </el-tooltip>
            </div>
            
            <el-tooltip v-if="props.liveType == '99-0-0' || props.liveType == '98-0-0'" :content="isARMode ? '关闭AR' : '开启AR'" placement="bottom" trigger="hover">
              <div 
                class="control-div ar-toggle-btn" 
                :class="{ 'ar-active': isARMode }"
                @click="toggleARMode"
              >
                <span class="ar-icon">AR</span>
              </div>
            </el-tooltip>
            
            <el-tooltip v-if="isARMode && props.isMainScreen" content="AR校准" placement="bottom" trigger="hover">
              <div 
                class="control-div" 
                :class="{ 'active': showCalibrationPanel }"
                style="margin-left: 5px;"
                @click="showCalibrationPanel = !showCalibrationPanel"
              >
                <component :is="Setting" class="control-icon" />
              </div>
            </el-tooltip>
           
          </div>
        </template>

          <div
            ref="containerRef"
            v-if="props.liveType == '99-0-0' || props.liveType == '98-0-0'"
            id="live-full-picture"
            class="live-full-picture"
            @dblclick="handleMouseMove"
            @wheel.prevent="handleWheel"
          ></div>
       
        <!-- AR模式：视频层 + 透明地图层（三明治结构） -->
        <template v-if="isARMode && (props.liveType == '99-0-0' || props.liveType == '98-0-0')">
          <div class="ar-container">
            <video
              ref="videoRef"
              :autoplay="true"
              :muted="true"
              webkit-playsinline="true" x5-playsinline="true" x5-video-player-type="h5" x-webkit-airplay="allow" preload="auto"
              class="ar-video"
              @canplay="onVideoCanPlay"
              @timeupdate="onVideoTimeUpdate"
            >
              您的浏览器太旧，不支持HTML5视频。
            </video>
            <div
              id="ar-map-container"
              ref="arContainerRef"
              class="ar-map-overlay"
              :style="{ transform: `translateY(${arCalibration.screenYOffset}px)` }" 
              v-if="isARMode">
              <ArTerrainViewer
                ref="arTerrainViewerRef"
                :longitude="currentWaypoint.longitude"
                :latitude="currentWaypoint.latitude"
                :height="currentWaypoint.height"
                :yaw="droneInfo.yaw"
                :pitch="droneInfo.pitch"
                :roll="droneInfo.roll"
                :fov="droneFOV.horizontal * arCalibration.fovScale"
              />
            </div>
          </div>
        </template>

        <!-- 普通模式：仅视频 -->
        <template v-else-if="props.liveSn">
          <video
            ref="videoRef"
            :autoplay="true"
            :muted="true"
            webkit-playsinline="true" x5-playsinline="true" x5-video-player-type="h5" x-webkit-airplay="allow" preload="auto"
            style="width: 100%; height: 100%; object-fit: cover;"
            @canplay="isLoading = false"
          >
            您的浏览器太旧，不支持HTML5视频。
          </video>
        </template>

        <!-- 上方信息栏 + 校准面板：主屏幕时始终可见（校准仅在AR模式下） -->
        <div class="ar-ui-layer">
          <div class="ar-info-panel" v-if="props.isMainScreen && !isIdleState">
            <div class="ar-info-item">
              <span class="ar-label">高度:</span>
              <span class="ar-value">{{ droneInfo.height?.toFixed(1) || 0 }}m</span>
            </div>
            <div class="ar-info-item">
              <span class="ar-label">俯仰角:</span>
              <span class="ar-value">{{ droneInfo.pitch?.toFixed(1) || 0 }}°</span>
            </div>
            <div class="ar-info-item">
              <span class="ar-label">偏航角:</span>
              <span class="ar-value">{{ droneInfo.yaw?.toFixed(1) || 0 }}°</span>
            </div>
            <div class="ar-info-item">
              <span class="ar-label">FOV:</span>
              <span class="ar-value">{{ droneFOV.horizontal }}°</span>
            </div>
          </div>

          <div class="ar-calibration-panel" v-if="isARMode && props.isMainScreen && showCalibrationPanel">
            <div class="calibration-title">AR校准设置</div>
            
            <div class="calibration-item">
              <span class="cal-label">时间偏移(s):</span>
              <el-slider v-model="arCalibration.timeOffset" :min="-5" :max="5" :step="0.1" show-stops />
              <span class="cal-value">{{ arCalibration.timeOffset }}s</span>
            </div>

            <div class="calibration-item">
              <span class="cal-label">FOV修正:</span>
              <el-slider v-model="arCalibration.fovScale" :min="0.1" :max="3.0" :step="0.05" show-stops />
              <span class="cal-value">{{ arCalibration.fovScale }}</span>
            </div>
            
            <div class="calibration-item">
              <span class="cal-label">高度偏移(m):</span>
              <el-slider v-model="arCalibration.altOffset" :min="-2000" :max="2000" :step="1" show-stops />
              <span class="cal-value">{{ arCalibration.altOffset }}m</span>
            </div>

            <div class="calibration-item">
              <span class="cal-label">图层位移(px):</span>
              <el-slider v-model="arCalibration.screenYOffset" :min="-500" :max="500" :step="1" show-stops />
              <span class="cal-value">{{ arCalibration.screenYOffset }}</span>
            </div>

            <div class="calibration-item">
               <el-button type="primary" size="small" @click="performGroundCheck" style="width: 100%;">
                 检测地面高度并建议偏移
               </el-button>
            </div>

            <div class="keyframe-controls">
              <el-button size="small" @click="addKeyframe">添加关键帧</el-button>
              <el-button size="small" @click="clearKeyframes">清空关键帧</el-button>
            </div>
            
            <div class="keyframe-list" v-if="arCalibration.keyframes.length > 0">
              <div v-for="(kf, index) in arCalibration.keyframes" :key="index" class="keyframe-tag">
                {{ formatTime(kf.time) }} Yaw:{{ kf.yawOffset }}°
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed, watch, nextTick, reactive, onUnmounted } from "vue";
import { ElNotification, ElMessage } from 'element-plus'
import { useRouter, onBeforeRouteLeave } from "vue-router";
import { Setting } from '@element-plus/icons-vue';

import { VideoCamera, Refresh, FullScreen, Switch, SwitchButton, Open } from "@element-plus/icons-vue";
import { DeviceApi } from "@/api/tongbei/device";
import { DeviceSendCmdApi } from "@/api/device-cmd";
import { ZLMRTCClient as ZLMRTCClientRaw } from "@/utils/ZLMRTCClientOld.js";
const ZLMRTCClient = ZLMRTCClientRaw as any;
import { DeviceCmd } from "@/types/device-cmd";
import ZoomBarPC from "./ZoomBarPC.vue";
import EventBus from '@/event-bus';
import iconIr from "@/assets/imgs/images/icon-ir.png"; // 红外测温
import iconIr1 from "@/assets/imgs/images/icon-ir1.png"; // 红外测温 选中 
import iconWarning from "@/assets/imgs/images/icon-warning.png"; // 红外告警
import ArTerrainViewer from "./ArTerrainViewer.vue";
import { CoordinateTransformer, PoseSmoother } from '@/utils/ArMath';
import { CalibrationSystem } from '@/utils/CalibrationSystem';

defineOptions({ name: "LiveBarOnePC" });

const zoom = ref(3);
const irTempMax = ref(0);
const irTempMin = ref(0);
const warningConfig = ref({
    itMode:true, // 测温告警
    irTemp :50, // 获取系统的告警温度值
    interval:60, // 获取系统的告警间隔时间
    isTakePhoto:true, // 告警动作是否 拍照
    isRecord:true,  // 是否录像
    recordTime:15, // 录像时长 单位秒
    isCall:true, // 是否打电话
    isSms:true, // 是否发短信
    isEmail:true, // 是否发邮件
});

// ==================== AR功能相关 ====================
// 是否启用AR模式 - 只作用于无人机直播
const isARMode = ref(false);

// AR地图是否准备就绪
const arMapReady = ref(false);

// AR同步动画帧ID
let arAnimationFrameId: number | null = null;

// 视频初始化会话ID，防止重复初始化冲突
let initSessionId = 0;

// 是否显示校准面板
const showCalibrationPanel = ref(false);

// AR地图组件引用
const arTerrainViewerRef = ref(null);
const calibrationSystem = new CalibrationSystem();
// 实例化平滑器 (Yaw, Pitch, Roll) - alpha 0.3 表示較強的平滑 (0.1-0.9)
const yawSmoother = new PoseSmoother(0.3);
const pitchSmoother = new PoseSmoother(0.3);
const rollSmoother = new PoseSmoother(0.3);

// AR校准参数
const arCalibration = reactive({
  timeOffset: 0, // 时间偏移（秒）
  fovScale: 1.0, // FOV缩放系数 - 恢复为1.0以修正远近透视不一致的问题
  altOffset: 0, // 高度偏移（米）- 重置为0，请在FOV修正后重新校准
  screenYOffset: 0, // 屏幕垂直偏移 (像素) - 用于平移整个AR图层
  yawOffset: 0, // 偏航角偏移（度）
  pitchOffset: 0, // 俯仰角偏移（度）- 范围擴大到 +/- 90
  rollOffset: 0, // 翻滚角偏移（度）
  magneticDeclination: 0, // 磁偏角 (度)
  smoothingAlpha: 0.3, // 平滑系数 (UI可调)
  keyframes: [] as Array<any> // 仅用于UI显示
});

// 无人机FOV信息
const droneFOV = ref({
  horizontal: 80,
  vertical: 60
});

// SRT数据存储
const srtData = ref<Array<{
  time: number;
  longitude: number;
  latitude: number;
  altitude: number;
  yaw: number;
  pitch: number;
  roll: number;
  fov: number;
}>>([]);

// 当前视频播放时间
const currentVideoTime = ref(0);

// 将 droneInfo 转换为 MiniMapContainer 需要的 waypoint 格式 (仅用于UI显示)
const currentWaypoint = computed(() => {
  const altOffset = isARMode.value ? (arCalibration.altOffset || 0) : 0;
  return {
    longitude: droneInfo.value.longitude,
    latitude: droneInfo.value.latitude,
    height: (droneInfo.value.height || 0) + altOffset
  };
});

// 切换AR模式
const toggleARMode = () => {
  console.log('LiveBarOnePC: toggleARMode clicked. Current liveType:', props.liveType, 'isARMode:', isARMode.value);
  if (!(props.liveType == '99-0-0' || props.liveType == '98-0-0')) {
    ElMessage.warning('AR功能仅支持无人机直播');
    return;
  }

  isARMode.value = !isARMode.value;
  arMapReady.value = false;
  console.log(`LiveBarOnePC: AR模式切换为 ${isARMode.value ? '开启' : '关闭'}`);
  EventBus.emit('ar-mode-changed', isARMode.value);

  if (!isARMode.value) {
    stopARSyncLoop();
  }

  closePlayer();
  isLoading.value = true;

  setTimeout(() => {
    nextTick(() => {
      initVideo();
      if (isARMode.value) {
        setTimeout(() => {
          arMapReady.value = true;
        }, 500);
      }
    });
  }, 300);
};

// 加载SRT数据
const loadSRTData = async () => {
  try {
    // 模拟或获取SRT数据
    if (srtData.value.length === 0) {
      console.log('LiveBarOnePC: 未找到SRT数据，使用实时数据模式');
    }
  } catch (error) {
    console.error('加载SRT数据失败:', error);
  }
};

// 线性插值函数
const lerp = (start: number, end: number, t: number) => {
  return start * (1 - t) + end * t;
};

// 角度最短路径插值（处理360度跳变）
const lerpAngle = (start: number, end: number, t: number) => {
  const diff = ((end - start + 540) % 360) - 180;
  return (start + diff * t + 360) % 360;
};

// 添加关键帧（用于动态校准）
  const addKeyframe = () => {
    const currentTime = videoRef.value?.currentTime || 0;
    const offsetObj = {
      yaw: arCalibration.yawOffset,
      pitch: arCalibration.pitchOffset,
      roll: arCalibration.rollOffset,
      fovScale: arCalibration.fovScale,
      alt: arCalibration.altOffset,
      screenY: arCalibration.screenYOffset, // 记录屏幕偏移
      timeOffset: arCalibration.timeOffset
    };
    
    calibrationSystem.addKeyframe(currentTime, offsetObj);
    
    // 更新UI列表
    arCalibration.keyframes = calibrationSystem.getKeyframes();
    ElMessage.success(`已在 ${formatTime(currentTime)} 添加关键帧`);
  };

// 清空关键帧
const clearKeyframes = () => {
  calibrationSystem.clearKeyframes();
  arCalibration.keyframes = [];
  ElMessage.success('已清空所有关键帧');
};

// 格式化时间显示
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// 视频时间更新回调
const onVideoTimeUpdate = () => {
  if (!isARMode.value || !videoRef.value) return;
  currentVideoTime.value = videoRef.value.currentTime;
};

// 地面高度检查与校准
const performGroundCheck = async () => {
  const viewerComponent = arTerrainViewerRef.value as any;
  if (!viewerComponent || !viewerComponent.getTerrainHeight) return;
  
  const lng = droneInfo.value.longitude;
  const lat = droneInfo.value.latitude;
  const currentAlt = droneInfo.value.height;
  
  ElMessage.info('正在检测地面高度...');
  const terrainHeight = await viewerComponent.getTerrainHeight(lng, lat);
  
  if (terrainHeight !== null) {
    const diff = currentAlt - terrainHeight;
    ElMessage.success(`地面高度: ${terrainHeight.toFixed(1)}m, 当前相对高度: ${diff.toFixed(1)}m`);
    // 可选：自动应用校准，使无人机相对于地面的高度保持合理（例如假设无人机应该在地面上方）
    // 但这里只是提示用户，或者我们可以设置一个建议的 offset
  } else {
    // 明确提示用户是因为没有地形数据
    ElMessage.warning('无法获取地面高度数据 (当前使用的是默认椭球体地形，高度为0)');
  }
};

// 启动AR同步循环 - 使用requestAnimationFrame实现时空同步
const startARSyncLoop = () => {
  if (arAnimationFrameId) {
    cancelAnimationFrame(arAnimationFrameId);
  }

  const syncFrame = () => {
    if (!isARMode.value) {
      return;
    }

    const videoElement = videoRef.value;
    const viewerComponent = arTerrainViewerRef.value as any;

    if (videoElement && viewerComponent) {
      const currentTime = videoElement.currentTime;
      const adjustedTime = currentTime + arCalibration.timeOffset;
      
      // 1. 获取基础姿态 (SRT插值 或 实时数据)
      let basePose;
      if (srtData.value && srtData.value.length > 0) {
         // 二分查找
         const frames = srtData.value;
         let low = 0, high = frames.length - 1;
         let index = 0;
         
         while (low <= high) {
           const mid = Math.floor((low + high) / 2);
           if (frames[mid].time < adjustedTime) {
             index = mid;
             low = mid + 1;
           } else {
             high = mid - 1;
           }
         }
         
         const currentFrame = frames[index];
         const nextFrame = frames[index + 1] || currentFrame;
         const t = (nextFrame.time === currentFrame.time) ? 0 : (adjustedTime - currentFrame.time) / (nextFrame.time - currentFrame.time);
         
         basePose = {
            longitude: lerp(currentFrame.longitude, nextFrame.longitude, t),
            latitude: lerp(currentFrame.latitude, nextFrame.latitude, t),
            altitude: lerp(currentFrame.altitude, nextFrame.altitude, t),
            yaw: lerpAngle(currentFrame.yaw, nextFrame.yaw, t),
            pitch: lerp(currentFrame.pitch, nextFrame.pitch, t),
            roll: lerp(currentFrame.roll, nextFrame.roll, t),
            fov: lerp(currentFrame.fov, nextFrame.fov, t)
         };
      } else {
         basePose = {
            longitude: droneInfo.value.longitude,
            latitude: droneInfo.value.latitude,
            altitude: droneInfo.value.height,
            yaw: droneInfo.value.yaw,
            pitch: droneInfo.value.pitch,
            roll: droneInfo.value.roll,
            fov: droneFOV.value.horizontal
         };
      }

      // 2. 获取关键帧动态补偿
      const dynamicOffset = calibrationSystem.getInterpolatedOffset(currentTime);
      
      // 3. 计算最终参数 (基础 + 全局偏移 + 动态补偿)
      // 注意：arCalibration.xxxOffset 是全局滑块值，dynamicOffset 是关键帧插值
      // 策略：滑块值作为"当前时刻的临时调整"或"全局基准"，这里简单叠加
      
      const totalYaw = basePose.yaw + arCalibration.yawOffset + dynamicOffset.yaw;
      const totalPitch = basePose.pitch + arCalibration.pitchOffset + dynamicOffset.pitch;
      const totalRoll = basePose.roll + arCalibration.rollOffset + dynamicOffset.roll;
      const totalAlt = basePose.altitude + arCalibration.altOffset + dynamicOffset.alt;
      const totalFov = basePose.fov * arCalibration.fovScale * (dynamicOffset.fovScale || 1);
      
      // 更新屏幕偏移 (如果关键帧中有记录)
      if (dynamicOffset.screenY !== undefined) {
          // 这里可以决定是叠加还是覆盖，目前暂不支持动态插值屏幕偏移，仅使用全局滑块
          // 若要支持，需要修改 arCalibration.screenYOffset 的赋值逻辑，或者直接修改 style
      }
      
      // 4. 应用平滑滤波 (PoseSmoother)
      // 如果不需要平滑，可将 alpha 设为 1.0
      const smoothedYaw = yawSmoother.filter(totalYaw, true); // true for angle wrapping
      const smoothedPitch = pitchSmoother.filter(totalPitch, false);
      const smoothedRoll = rollSmoother.filter(totalRoll, false);
      
      const aspectRatio = videoElement.videoWidth / videoElement.videoHeight || 1.777;

      // 5. 高性能更新
      viewerComponent.updateState({
        longitude: basePose.longitude,
        latitude: basePose.latitude,
        height: totalAlt,
        yaw: smoothedYaw,
        pitch: smoothedPitch,
        roll: smoothedRoll,
        fov: totalFov,
        aspectRatio: aspectRatio,
        magneticDeclination: arCalibration.magneticDeclination // 传入磁偏角
      });
      
      // 5. 反向更新 UI 显示用的 droneInfo (可选，为了让面板数值跳动)
      // 注意：这会触发 Vue 响应式更新，频率过高可能影响性能。
      // 建议降低 UI 更新频率或仅在暂停时更新。此处仅做简单的赋值，不触发重绘组件的重排
    }

    arAnimationFrameId = requestAnimationFrame(syncFrame);
  };

  arAnimationFrameId = requestAnimationFrame(syncFrame);
  console.log('LiveBarOnePC: AR同步循环已启动');
};

// 停止AR同步循环
const stopARSyncLoop = () => {
  if (arAnimationFrameId) {
    cancelAnimationFrame(arAnimationFrameId);
    arAnimationFrameId = null;
    console.log('LiveBarOnePC: AR同步循环已停止');
  }
};

// 视频可以播放时的回调
const onVideoCanPlay = () => {
  isLoading.value = false;
  console.log('LiveBarOnePC: AR模式视频可以播放');
  if (isARMode.value) {
    loadSRTData().finally(() => {
      startARSyncLoop();
    });
  }
};

// 无人机信息
const droneInfo = ref({
  longitude: 126.621658,
  latitude: 45.722273,
  height: 278.6,
  yaw: 0,
  pitch: -90,
  roll: 0
});

// 天地图API密钥
const apiKeys = [
  '1ae257dc274381bc5f14e3e8b8957312',
  '6519adb5c95e116ccef862284932b551',
  '08588d4ad5b078b22b6727eaab32e60a',
  '607b3eb7e11ce7a2676178b599bbeb16',
  '1c11ee425cb9824fa5011d052c72b6d5',
  'dfdaeaee8b34d13ffc3de3658a84f66a',
  'ee6077be753f24382d1c19c8484bf82c'
];

// 生成随机API密钥
const getRandomApiKey = () => {
  return apiKeys[Math.floor(Math.random() * apiKeys.length)];
};

// 计算无人机位置
const dronePosition = computed(() => {
  return {
    lng: droneInfo.value.longitude,
    lat: droneInfo.value.latitude,
    height: droneInfo.value.height
  };
});

// 计算相机视角线
const cameraViewLine = computed(() => {
  const startPos = dronePosition.value;
  if (!startPos) return [];
  
  // 根据俯仰角和偏航角计算视线方向
  const distance = 200; // 视线长度
  const heading = droneInfo.value.yaw || 0;
  const pitch = droneInfo.value.pitch || 0;
  
  // 将角度转换为弧度
  const headingRad = (heading + 90) * Math.PI / 180; // Cesium中0度朝东，转换为朝北为0度
  const pitchRad = -pitch * Math.PI / 180;
  
  // 计算终点坐标
  const endPos = calculateEndPosition(
    startPos.lng, startPos.lat, startPos.height,
    distance, headingRad, pitchRad
  );
  
  return [startPos, endPos];
});

// 根据起点、距离、方位角和俯仰角计算终点坐标
const calculateEndPosition = (startLng: number, startLat: number, startHeight: number, distance: number, headingRad: number, pitchRad: number) => {
  const earthRadius = 6378137; // 地球半径（米）
  
  // 将起始点转换为弧度
  const startLngRad = startLng * Math.PI / 180;
  const startLatRad = startLat * Math.PI / 180;
  
  // 计算水平距离
  const horizontalDistance = distance * Math.cos(pitchRad);
  // 计算垂直距离
  const verticalDistance = distance * Math.sin(pitchRad);
  
  // 计算纬度和经度的变化
  const latChange = horizontalDistance / earthRadius;
  const lngChange = horizontalDistance / (earthRadius * Math.cos(startLatRad));
  
  // 计算终点经纬度
  const endLatRad = startLatRad + latChange * Math.cos(headingRad);
  const endLngRad = startLngRad + lngChange * Math.sin(headingRad);
  
  // 计算终点高度
  const endHeight = startHeight + verticalDistance;
  
  // 转换回度数
  return {
    lng: endLngRad * 180 / Math.PI,
    lat: endLatRad * 180 / Math.PI,
    height: endHeight
  };
};

const updateDroneInfoFromLocation = (locationData: any) => {
  if (locationData) {
    if (locationData.longitude !== undefined) {
      droneInfo.value.longitude = locationData.longitude;
    }
    if (locationData.latitude !== undefined) {
      droneInfo.value.latitude = locationData.latitude;
    }
    if (locationData.height !== undefined) {
      droneInfo.value.height = locationData.height;
    }
    if (locationData.yaw !== undefined) {
      droneInfo.value.yaw = locationData.yaw;
    }
    if (locationData.pitch !== undefined) {
      droneInfo.value.pitch = locationData.pitch;
    }
    if (locationData.roll !== undefined) {
      droneInfo.value.roll = locationData.roll;
    }
  }
};


// 定义接收的 props 参数
const props = defineProps({
  dockSn: {
    type: String,
    default: "",
  },
  liveSn: {
    type: String,
    default: "",
  },
  liveType: {
    type: String,
    default: "165-0-7",
  },
  cameraType: {
    type: String,
    default: "zoom",
  },
  videoType: {
    type: String,
    default: "",
  },
  liveSource: {
    type: String,
    default: "screen",
  },
  taskId: {
    type: Number,
    default: 0,
  },
  isMainScreen: {
    type: Boolean,
    default: false,
  },
  mainModule: {
    type: String,
    default: "uav_live",
  },
  modeCode: {
    type: String,
    default: "",
  },
  uavInfo: {
    type: Object,
    default: () => ({}),
  },
});

// 相机类型列表
const liveTypeList = ['99-0-0','98-0-0']

const liveRef = ref(null);

const activeItem = ref("1");

// 新增计算属性，用于动态生成类名
const gridClassName = computed(() => {
  return `child-gird${activeItem.value}`;
});

// 计算属性：判断是否为远程调试状态
const isRemoteDebugging = computed(() => {
  // 远程调试状态对应的modeCode值
  return props.modeCode === 'REMOTE_DEBUGGING' || props.modeCode === '2';
});

// 计算属性：判断是否为空闲状态
const isIdleState = computed(() => {
  return props.modeCode === 'IDLE' || props.modeCode === '0' || String(props.modeCode) === '0';
});

// 直播控制按钮处理函数
const handleRefreshLive = async () => {
  ElMessage.success('刷新直播中...');
  closePlayer();
  // 确保流已启动
  await handleStart();
  setTimeout(() => {
    initVideo();
  }, 500);
};

const handleFullscreen = () => {
  const videoElement = videoRef.value;
  if (videoElement) {
    if (videoElement.requestFullscreen) {
      videoElement.requestFullscreen();
    } else if (videoElement.webkitRequestFullscreen) {
      videoElement.webkitRequestFullscreen();
    } else if (videoElement.mozRequestFullScreen) {
      videoElement.mozRequestFullScreen();
    }
    ElMessage.success('已进入全屏模式');
  } else {
    ElMessage.warning('视频元素未找到');
  }
};
const camera_position = ref(1);
// 摄像头切换处理函数
const handleSwitchCamera = () => {
  // ElMessage.info('摄像头切换功能开发中...');
  // 这里可以添加摄像头切换逻辑
  const res = DeviceSendCmdApi.positionChange({
    "video_id": `${props.liveSn}/${props.liveType}/normal-0`,
    "camera_position": camera_position.value === 1 ? 0 : 1  // 1 外 0 内
  })
  camera_position.value = camera_position.value === 1 ? 0 : 1;
  ElMessage.success('机场摄像头切换成功');
};

const handleCloseLive = () => {
  closePlayer();
  // 这里可以添加关闭直播的其他逻辑
};

// 补光灯状态
const supplementLightStatus = ref(false);

// 补光灯控制处理函数
const handleSupplementLight = async () => {
  try {
    const cmd = supplementLightStatus.value ? DeviceCmd.SupplementLightClose : DeviceCmd.SupplementLightOpen;
    
    const res: any = await DeviceSendCmdApi.postSendCmd({ 
      dock_sn: props.dockSn || props.liveSn, 
      device_cmd: cmd 
    });
    const { code, message: msg } = res.data;
    
    if (code === 0) {
      supplementLightStatus.value = !supplementLightStatus.value;
      ElMessage.success(supplementLightStatus.value ? '补光灯已开启' : '补光灯已关闭');
    } else {
      ElMessage.error(`补光灯控制失败: ${msg}`);
    }
  } catch (error) {
    console.error('补光灯控制错误:', error);
    ElMessage.error('补光灯控制失败，请检查网络连接');
  }
};



const handleStart = async () => {
  if (!props.liveSn) {
    console.warn("LiveBarOnePC: handleStart skipped because liveSn is empty");
    return;
  }
  try {
    // 使用单连字符格式，与后端API期望一致
    const videoId = `${props.liveSn}/${props.liveType}/normal-0`;
    await DeviceApi.startLive({
      url: `rtmp://${import.meta.env.VITE_HOST}:19935/live/`,
      video_id: videoId,
      url_type: 4,
      video_quality: 0, // {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"}
    })
    console.log("LiveBarOnePC: 直播启动请求成功");
  } catch (error) {
    console.error("LiveBarOnePC: 直播启动失败", error);
    // 直播启动失败不影响后续的视频初始化，继续执行
  }
};

const handleStop = async () => {
  try {
    // 使用单连字符格式，与后端API期望一致
    const videoId = `${props.liveSn}-${props.liveType}-normal-0`;
    await DeviceApi.stopLive({
      url: `rtmp://${import.meta.env.VITE_HOST}:19935/live/`,
      video_id: videoId,
      url_type: 4,
      video_quality: 0,
    });
    console.log("LiveBarOnePC: 直播停止请求成功");
  } catch (error) {
    console.error("LiveBarOnePC: 直播停止失败", error);
  }
};

const player = ref(null) as any;
const videoRef = ref(null) as any;

const isLoading = ref(true);


const initVideo = () => {
  if (!props.liveSn) {
    console.error("LiveBarOnePC: liveSn is required");
    isLoading.value = false;
    return;
  }
  
  // 增加会话ID，标记当前初始化过程
  initSessionId++;
  const mySessionId = initSessionId;

  // 确保cameraTypeIng的值已正确设置
  if (props.videoType && cameraTypeIng.value !== props.videoType) {
    cameraTypeIng.value = props.videoType;
  }
  
  console.log(`LiveBarOnePC: initVideo called with liveSn=${props.liveSn}, liveType=${props.liveType}, videoType=${props.videoType}, cameraTypeIng=${cameraTypeIng.value}, isARMode=${isARMode.value}`);
  
  // 定义重试次数和间隔
  const MAX_RETRIES = 8;
  const RETRY_INTERVAL = 1500; // 1.5秒，更短的重试间隔
  let retryCount = 0;
  
  const tryInitializeVideo = () => {
    // 检查是否已被新的初始化打断
    if (mySessionId !== initSessionId) {
      console.log('LiveBarOnePC: initVideo aborted due to new initialization');
      return;
    }

    // AR模式下优先使用id选择器获取视频元素，确保能正确获取到AR模式的视频
    let videoDom = videoRef.value;
    
    // 如果ref获取不到，尝试使用id选择器（AR模式）
    if (!videoDom && isARMode.value) {
      videoDom = document.getElementById('ar-video-element');
      if (videoDom) {
        console.log('LiveBarOnePC: 通过id选择器获取到AR视频元素');
      }
    }
    
    if (!videoDom) {
      if (retryCount < MAX_RETRIES) {
        console.log(`LiveBarOnePC: 重试初始化视频，尝试次数：${retryCount}`);
        retryCount++;
        setTimeout(tryInitializeVideo, RETRY_INTERVAL);
      } else {
        console.error("LiveBarOnePC: 无法获取视频DOM元素，初始化失败");
        isLoading.value = false;
      }
      return;
    }
  
    try {
      // 视频元素已找到，继续初始化播放器...
      console.log("LiveBarOnePC: 找到视频DOM元素，开始初始化播放器");
      
      // 确保先关闭之前的播放器实例
      closePlayer();
      
      // 重置loading状态
      isLoading.value = true;
      
      // 生成流地址，参考移动端实现，不添加cameraTypeIng后缀
      let streamName = `${props.liveSn}-${props.liveType}`;
      let zlmsdpUrl = `${import.meta.env.VITE_RTC_URL}/webrtc?app=live&stream=${streamName}&type=play`;
      console.log("LiveBarOnePC: 生成流地址:", zlmsdpUrl);
      
      // 创建新的播放器实例，开启调试模式
      player.value = new ZLMRTCClient.Endpoint({
        element: videoDom, 
        debug: true, 
        zlmsdpUrl: zlmsdpUrl, 
        simulecast: false, 
        useCamera: false, 
        audioEnable: true, 
        videoEnable: true, 
        recvOnly: true, 
        usedatachannel: false,
      });

      player.value.on(ZLMRTCClient.Events.WEBRTC_ICE_CANDIDATE_ERROR, function (e: any) {
        console.error("LiveBarOnePC: ICE 协商出错:", e);
        isLoading.value = false;
      });

      player.value.on(ZLMRTCClient.Events.WEBRTC_ON_REMOTE_STREAMS, function (e: any) {
        console.log("LiveBarOnePC: 获取到了远端流，尝试自动播放");
        isLoading.value = false;
        videoDom.play().catch((error: any) => {
          console.error("LiveBarOnePC: 自动播放失败:", error);
        });
      });
      
      player.value.on(ZLMRTCClient.Events.WEBRTC_OFFER_ANWSER_EXCHANGE_FAILED, function (e: any) {
        console.error("LiveBarOnePC: offer anwser 交换失败:", e);
        isLoading.value = false;
      });

      player.value.on(ZLMRTCClient.Events.CAPTURE_STREAM_FAILED, function (e: any) {
        console.error("LiveBarOnePC: 获取本地流失败:", e);
        isLoading.value = false;
      });

      player.value.on(
        ZLMRTCClient.Events.WEBRTC_ON_CONNECTION_STATE_CHANGE,
        function (state: any) {
          console.log("LiveBarOnePC: RTC 连接状态变化:", state);
          if (state === 'failed' || state === 'disconnected' || state === 'closed') {
            isLoading.value = false;
            // 连接失败时尝试重新连接
            if (retryCount < MAX_RETRIES) {
              console.log(`LiveBarOnePC: RTC连接失败，尝试重新连接，重试次数：${retryCount}`);
              retryCount++;
              setTimeout(() => {
                closePlayer();
                tryInitializeVideo();
              }, RETRY_INTERVAL);
            }
          } else if (state === 'connected') {
            console.log("LiveBarOnePC: RTC连接成功");
            isLoading.value = false;
          }
        }
      );

      player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_OPEN, function (event: any) {
        console.log("LiveBarOnePC: rtc datachannel 打开 :", event);
      });

      player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_MSG, function (event: any) {
        console.log("LiveBarOnePC: rtc datachannel 消息 :", event.data);
      });

      player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_ERR, function (event: any) {
        console.error("LiveBarOnePC: rtc datachannel 错误 :", event);
      });

      player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_CLOSE, function (event: any) {
        console.log("LiveBarOnePC: rtc datachannel 关闭 :", event);
      });
      
      // 添加连接超时处理
      const connectionTimeout = setTimeout(() => {
        if (mySessionId !== initSessionId) return; // 检查是否已被新的初始化打断
        if (isLoading.value) {
          console.error("LiveBarOnePC: 连接超时，尝试重新连接");
          isLoading.value = false;
          if (retryCount < MAX_RETRIES) {
            retryCount++;
            setTimeout(() => {
              closePlayer();
              tryInitializeVideo();
            }, RETRY_INTERVAL);
          }
        }
      }, 10000); // 10秒超时
      
      // 存储超时定时器，以便在连接成功时清除
      player.value.connectionTimeout = connectionTimeout;
      
    } catch (error) {
      console.error("LiveBarOnePC: 初始化播放器失败:", error);
      isLoading.value = false;
      // 如果初始化失败，尝试重新初始化
      if (retryCount < MAX_RETRIES) {
        console.log(`LiveBarOnePC: 初始化失败，重试次数：${retryCount}`);
        retryCount++;
        setTimeout(tryInitializeVideo, RETRY_INTERVAL);
      }
    }
  };

  // 开始尝试初始化视频
  tryInitializeVideo();
};

//关闭流
const closePlayer = () => {
  if (player.value) {
    // 清除连接超时定时器
    if (player.value.connectionTimeout) {
      clearTimeout(player.value.connectionTimeout);
    }
    player.value?.close();
    player.value = null;
  }
};

const cameraAimPopoverData = reactive({
  visible: false,
  loading: false,
  cameraType: null as null | any,
  locked: false,
  x: null as null | number,
  y: null as null | number,
});

const onShowCameraAimPopover = () => {
  cameraAimPopoverData.loading = false;
  cameraAimPopoverData.cameraType = null;
  cameraAimPopoverData.locked = false;
  cameraAimPopoverData.x = null;
  cameraAimPopoverData.y = null;
};

// 鼠标 AIM 变焦
const onCameraAimConfirm = async (cameraAimPopoverData: any) => {
  if (
    props.dockSn === null ||
    props.liveType === null ||
    cameraAimPopoverData.x === null ||
    cameraAimPopoverData.y === null ||
    cameraTypeIng.value === null
  ) {
    console.error("onCameraAimConfirm 参数 error");
    return;
  }
  try {
    const data = await DeviceApi.cameraAim({
      cmd: "camera_aim",
      dockSn: props.dockSn,
      data: {
        payloadIndex: props.liveType,
        cameraType: cameraTypeIng.value,
        locked: true,
        x: cameraAimPopoverData.x,
        y: cameraAimPopoverData.y,
      },
    });

    if (data?.data?.code === 0) {
      console.log("aim success", data);
    }
  } catch (error) {}
};

const handleZoomUpdate = (newZoom: number) => {
  let zoomFactor = 2
  if(cameraTypeIng.value === 'zoom'){
    
    zoom.value = Math.round(newZoom);
    zoomFactor = Math.round(Math.min(200, Math.max(2, newZoom))) 
    onCameraZoom(zoomFactor);
  }else if(cameraTypeIng.value === 'ir'){
    zoomFactor = Math.round(Math.min(20, Math.max(2, newZoom))) 
    onCameraZoom(zoomFactor);
  }
};

const handleZoomUpdateForIr = (newZoom: number) => {
  let zoomFactor = 2
  if(cameraTypeIng.value === 'ir'){
    zoomFactor = Math.round(Math.min(20, Math.max(2, newZoom))) 
    onCameraZoom(zoomFactor);
  }
  
};

// 鼠标 AIM 变焦
const onCameraZoom = async (zoomFactor: any) => {
  if (
    props.dockSn === null ||
    props.liveType === null ||
    cameraTypeIng.value === null
  ) {
    console.error("zoom 参数 error");
    return;
  }

  try {
    const data: any = await DeviceApi.cameraAim({
      cmd: "camera_focal_length_set",
      dockSn: props.dockSn,
      data: {
        payloadIndex: props.liveType,
        cameraType: cameraTypeIng.value,
        zoomFactor: zoomFactor 
      },
    });

    if (data?.data?.code === 0) {
      console.log("zoom success", data);
    }
  } catch (error) {}
};

const containerRef = ref<HTMLElement>();

const handleMouseMove = (e: MouseEvent) => {
  if (!containerRef.value) return;

  const rect = containerRef.value.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  onCameraAimConfirm({ x: x.toFixed(2), y: y.toFixed(2) });
};

const zoomTimer = ref<NodeJS.Timeout | null>(null);
const handleWheel = (e: WheelEvent) => {
  e.preventDefault();
  const delta = Math.sign(e.deltaY);
  zoom.value = Number(Math.min(112, Math.max(1, zoom.value - delta)).toFixed(1));
  
  // 清除之前的定时器
  if (zoomTimer.value) {
    clearTimeout(zoomTimer.value);
  }
  
  // 设置新的500ms防抖定时器
  zoomTimer.value = setTimeout(() => {
      let zoomFactor = 2;
      if(cameraTypeIng.value === 'zoom'){
        zoom.value = Math.round(zoom.value);
        zoomFactor = Math.round(Math.min(200, Math.max(2, zoom.value)))
        zoomFactor = zoomFactor >= 2 ? zoomFactor : 2
        onCameraZoom(zoomFactor);
      }
    }, 500)
};

const cameraTypeIng = ref('wide')
const setCameraType = (payload:any)=>{
  if(payload){
    cameraTypeIng.value = payload
  }
}

const irMeteringData = ref({})
const irItemTop = ref<HTMLElement | null>(null);
const irItemBottom = ref<HTMLElement | null>(null);
const lastAlarmTime = ref(0);
const isProcessingAlarm = ref(false);
const lastIrInfoProcessTime = ref(0);
const IR_INFO_DEBOUNCE_TIME = 1000;
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const currentLocation = ref({ longitude: 0, latitude: 0 });

const setUavLocation = (locationData: any) => {
  if (locationData && locationData.longitude && locationData.latitude) {
    currentLocation.value = {
      longitude: locationData.longitude,
      latitude: locationData.latitude
    };
    
    // 更新AR无人机信息
    updateDroneInfoFromLocation({
      longitude: locationData.longitude,
      latitude: locationData.latitude,
      height: locationData.height ?? droneInfo.value.height,
      yaw: locationData.yaw ?? droneInfo.value.yaw,
      pitch: locationData.pitch ?? droneInfo.value.pitch,
      roll: locationData.roll ?? droneInfo.value.roll
    });
  }
};

const setIrInfo = async (payload:any)=>{
  if (payload && payload.hasOwnProperty('irMeteringData')) {
    const { irMeteringData } = payload
    if (payload.longitude && payload.latitude) {
      setUavLocation(payload);
    }
    
    if (irMeteringData.maxTemperaturePoint) {
      const { temperature, x, y } = irMeteringData.maxTemperaturePoint;
      irTempMax.value = Math.round(temperature * 100) / 100;
      
      if (irItemTop.value) {
        irItemTop.value.style.top = `${y * 100}%`;
        irItemTop.value.style.left = `${x * 100}%`;
      }
      
      const now = Date.now();
      const intervalMs = warningConfig.value.interval * 1000;
      
      if (!isProcessingAlarm.value && 
          cameraTypeIng.value == 'ir' && 
          warningConfig.value.itMode && 
          liveTypeList.includes(props.liveType) && 
          irTempMax.value > warningConfig.value.irTemp && 
          (now - lastAlarmTime.value > intervalMs || lastAlarmTime.value === 0)) {
        
        lastAlarmTime.value = now;
        isProcessingAlarm.value = true;

        ElMessage.error("识别到异常温度");
        console.warn('温度告警触发：', irTempMax.value, '°C');

        const hoverDuration = warningConfig.value.recordTime + 5;
        EventBus.emit('trigger-pause-mission', hoverDuration);

        await sleep(2000);

        if (warningConfig.value.isTakePhoto) {
          triggerTakePhoto();
        }

        const total = {
          taskId: props.taskId,
          irTempMax: irTempMax.value,
          irTemp: warningConfig.value.irTemp,
          longitude: currentLocation.value.longitude,
          latitude: currentLocation.value.latitude,
          photoUrl:'',
          videoUrl:'',
          baiduUrl: `http://api.map.baidu.com/marker?location=${currentLocation.value.latitude},${currentLocation.value.longitude}&title=异常温度告警&output=html&coord_type=wgs84`,
          locationUrl: `https://uri.amap.com/marker?position=${currentLocation.value.longitude},${currentLocation.value.latitude}&name=异常温度告警&coordinate=wgs84&callnative=0`,
          jsonData: irMeteringData,
        };
        
        const res = await DeviceApi.postWarningInfo(total);
        console.warn('上报异常信息',res);

        ElNotification({
          title: '识别到异常温度',
          message: `温度过高，请及时处理！当前温度：${irTempMax.value}°C`,
          type: 'warning',
          duration: 10000,
        })

        await sleep(2000);

        if (warningConfig.value.isRecord) {
          triggerRecording(warningConfig.value.recordTime);
        }
        
        await sleep(hoverDuration * 1000);
        EventBus.emit('trigger-resume-mission');
        isProcessingAlarm.value = false;
      }
    }
    
    if (irMeteringData.minTemperaturePoint) {
      const { temperature, x, y } = irMeteringData.minTemperaturePoint;
      irTempMin.value = Math.round(temperature * 100) / 100;
      
      if (irItemBottom.value) {
        irItemBottom.value.style.top = `${y * 100}%`;
        irItemBottom.value.style.left = `${x * 100}%`;
      }
    }
  }
};

const handleIrMode = async (payload:any)=>{ 
  if(payload){
    warningConfig.value.itMode = false;
  }else{
    warningConfig.value.itMode = true;
  }
};

const triggerTakePhoto = () => {
  EventBus.emit('trigger-take-photo');
};

const triggerRecording = (recordTime: number) => {
  EventBus.emit('trigger-start-recording', recordTime);
};

const handleIrTemp = ()=>{
  warningConfig.value.itMode = !warningConfig.value.itMode ;
}

onMounted(async () => {
  console.log('LiveBarOnePC: onMounted called with props:', {
    liveSn: props.liveSn,
    liveType: props.liveType,
    videoType: props.videoType,
    isMainScreen: props.isMainScreen
  });
  
  if (props.videoType) {
    cameraTypeIng.value = props.videoType;
    console.log('LiveBarOnePC: Initial cameraTypeIng set from props:', cameraTypeIng.value);
  }
  
  await handleStart();
  
  nextTick(() => {
    initVideo();
  });
  
  onShowCameraAimPopover();

  EventBus.on('cameraType', (payload) => {
    console.log('LiveBarOnePC: Received cameraType event:', payload);
    setCameraType(payload);
  });

  EventBus.on('irInfo', async (payload) => {
    const now = Date.now();
    if (now - lastIrInfoProcessTime.value < IR_INFO_DEBOUNCE_TIME) {
      return;
    }
    if (isProcessingAlarm.value) {
      return;
    }
    lastIrInfoProcessTime.value = now;
    await setIrInfo(payload);
  });

  EventBus.on('return-home', (payload) => {
    handleIrMode(payload);
  });

  EventBus.on('toggle-ar-mode', (payload?: boolean) => {
    console.log('LiveBarOnePC: Received toggle-ar-mode event:', payload);
    if (typeof payload === 'boolean') {
      if (isARMode.value !== payload) {
        toggleARMode();
      }
    } else {
      toggleARMode();
    }
  });

  watch(
    () => [props.liveSn, props.liveType, props.isMainScreen, props.videoType, props.mainModule],
    async ([newSn, newType, newIsMainScreen, newVideoType, newMainModule], [oldSn, oldType, oldIsMainScreen, oldVideoType, oldMainModule]) => {
      if (newSn && newSn !== oldSn || newType && newType !== oldType || newIsMainScreen !== oldIsMainScreen || newVideoType && newVideoType !== oldVideoType || newMainModule !== oldMainModule) {
        console.log('LiveBarOnePC: Live parameters changed, reinitializing player:', { 
          oldSn, oldType, oldIsMainScreen, oldVideoType, oldMainModule,
          newSn, newType, newIsMainScreen, newVideoType, newMainModule 
        });
        
        closePlayer();
        isLoading.value = true;
        
        // 参数变更时，确保重新请求启动直播流
        if (newSn) {
          await handleStart();
        }

        nextTick(() => {
          setTimeout(() => {
            initVideo();
          }, 300);
        });
      }
    },
    { immediate: false }
  );

  watch(
    () => props.modeCode,
    (newModeCode, oldModeCode) => {
      // 移除原有的 IDLE 状态下强制切换到调试模式的逻辑
      // 现在只保留普通的初始化逻辑
      const isIdle = newModeCode === 'IDLE' || newModeCode === '0' || String(newModeCode) === '0';
      
      if (isIdle) {
        // IDLE 状态下不再关闭播放器，保持视频流常驻
        console.log('LiveBarOnePC: 检测到 IDLE 状态，保持视频流连接');
      } else {
        // 如果是从 IDLE 闪烁回 Active，且播放器还在，则不需要重启
        const wasIdle = oldModeCode === 'IDLE' || oldModeCode === '0' || String(oldModeCode) === '0';
        
        if (wasIdle && player.value) {
           console.log('LiveBarOnePC: 从 IDLE 状态切换到 Active，保持直播连接');
           return;
        }

        // 正常切换或首次加载 (如果播放器未运行)
        if (!player.value) {
           closePlayer();
           isLoading.value = true;
           setTimeout(() => {
             initVideo();
           }, 300);
        }
      }
    },
    { immediate: true }
  );

  watch(
    () => props.uavInfo,
    (newUavInfo) => {
      // 移除调试模式拦截逻辑
      if (newUavInfo && newUavInfo.longitude && newUavInfo.latitude) {
        console.log('LiveBarOnePC: uavInfo updated:', newUavInfo);
        updateDroneInfoFromLocation({
          longitude: newUavInfo.longitude,
          latitude: newUavInfo.latitude,
          height: newUavInfo.elevation ?? newUavInfo.height ?? droneInfo.value.height,
          yaw: newUavInfo.attitudeHead ?? newUavInfo.yaw ?? droneInfo.value.yaw,
          // 优先使用 payloads 中的 gimbalPitch (云台俯仰角)，如果没有则尝试使用 gimbalInfo，最后回退到 attitudePitch (机身俯仰角)
          // 注意：AR需要的是相机的俯仰角，而不是机身的俯仰角
          pitch: newUavInfo.payloads?.[0]?.gimbalPitch ?? newUavInfo.gimbalPitch ?? newUavInfo.attitudePitch ?? newUavInfo.pitch ?? droneInfo.value.pitch,
          
          // 修正 Roll (翻滚角)：优先使用云台 Roll (通常为 0)，如果不可用则默认为 0 (假设云台已增稳)，
          // 绝不要直接使用 attitudeRoll (机身 Roll)，因为无人机侧飞时机身倾斜但相机保持水平。
          roll: newUavInfo.payloads?.[0]?.gimbalRoll ?? newUavInfo.gimbalRoll ?? 0
        });
      }
    },
    { deep: true, immediate: true }
  );

});

onUnmounted(async () => {
  await handleStop();
  stopARSyncLoop();

  EventBus.off('cameraType');
  EventBus.off('irInfo');
  EventBus.off('return-home');
  EventBus.off('toggle-ar-mode');
});
</script>

<style scoped lang="less">
.live-bar-one {
  height: 100%;
  position: relative;
  width: 100%;

  #internetSpeed {
    height: 88px;
    width: 100%;
    line-height: 88px;
    position: absolute;
    text-indent: 2em;
    top: 0;
    left: 0;
    font-size: 42px;
    color: #fff;
    z-index: 100;
    background-color: rgba(154, 155, 155, 0.54);
  }

  .live-toolbar {
    font-size: 48px;
    height: 88px;
    line-height: 88px;
    color: rgba(235, 255, 253, 0.6);
    position: absolute;
    top: 0;
    left: 0;
    z-index: 100;
    display: flex;

    .live-toolbar-item {
      margin-right: 20px;
      box-sizing: border-box;
      cursor: pointer;
      border: 2px solid #4f4f4f;
      border-radius: 4px;
      width: 88px;
      height: 88px;
      text-align: center;
      position: relative;

      .svg-icon {
        width: 60px;
        height: 60px;
        fill: rgb(255, 255, 255) !important;
        vertical-align: middle;
        text-align: center;
        display: inline-flex;
        position: relative;
        opacity: 0.9;
        top: -6px;
      }

      .item-font {
        font-size: 40px;
        color: rgba(235, 255, 253, 0.6);
        text-align: center;
        width: 88px;
        font-weight: 700;
        line-height: 88px;
        position: absolute;
        top: 0;
        left: 0;
      }
    }

    .live-toolbar-item.active {
      border: 2px solid #79b897;
    }
  }

  .child-element {
    position: relative;
    background-color: #081418;
    border-radius: 8px;
    overflow: hidden;
    border: 2px solid rgba(30, 78, 89, 0.3);
  }

  .icon-container {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;

    .el-icon {
      font-size: 8rem;
      color: rgba(74, 222, 128, 0.5);
    }
  }

  .info-container {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(0.125rem);
    padding: 0.25rem;
  }

  .info-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 46px;

    span {
      color: #4ade80;
    }
  }

  .status-info {
    display: flex;
    align-items: center;
    column-gap: 0.5rem;

    span {
      color: #d1d5db;
    }
  }
}

.loading-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.loading-icon {
  width: 80px;
  height: 80px;
  border: 8px solid #f3f3f3;
  border-top: 8px solid #1d844c;
  border-radius: 50%;
  animation: spin 1.5s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.child-gird1 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(1, 1fr);
  grid-template-rows: repeat(1, calc(100%-40px));
}

.child-gird4 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, calc(50%-40px));
}

.child-gird9 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, calc(33%-40px));
}

.child-gird16 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, calc(25%-40px));
}

.child-gird25 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(5, 1fr);
  grid-template-rows: repeat(5, calc(20%-40px));

  .info-content {
    font-size: 36px;
  }
}

.child-gird-l6 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 190px);
}

.child-gird-l6 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 140.5px);
}

.live-full-picture {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 200;
}
.zoom-text{
  position: absolute;
  top: 0;
  right:0;
  z-index: 110;
  font-size:80px; 
  color:green; 
}
.zoom-bar {
  position: absolute;
  right: 40px;
  top: 50%;
  bottom: auto !important;
  transform: translateY(-50%) scale(1.7);
  transform-origin: right center;
  z-index: 1000;
}

.live-control-buttons {
  width: 100%;
  position: absolute;
  top: 0px;
  right: 0px;
  z-index: 1100;
  display: flex;
  flex-direction: row-reverse;
  gap: 0px;
  padding: 0;
  background-color: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(5px);
  
  .control-div {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px 6px;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
      transform: translateY(-1px);
    }
    
    &:active {
      transform: translateY(0);
    }
    
    .control-icon {
      width: 16px;
      height: 16px;
      color: white;
      font-weight: bold;
    }
  }
  
  .control-btn {
    font-size: 12px;
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    }
    
    &:active {
      transform: translateY(0);
    }
  }
}

.live-bar-one {
  width: 100%;
  height: 100%;
  position: relative;
}

.child-element {
  width: 100%;
  height: 100%;
  position: relative;
}

.icon-container {
  position: relative;
}

.ir-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 300;
}
.ir-item { 
  display: flex;
  align-items: center;
  gap: 20px;
  border-radius: 20px;
  position: relative;
  z-index: 310;
}

.ir-item-top {
  position: absolute;
  top: 130px;
  left: 10px;
  color: white;
  padding: 10px 20px;
  border-radius: 10px;
  z-index: 320;
}

.ir-item-bottom {
  position: absolute;
  top: 200px;
  left: 10px;
  color: white;
  padding: 10px 20px;
  border-radius: 10px;
  z-index: 320;
}

.ir-label {
  font-size: 12px;
  margin-bottom: 2px;
}

.ir-value {
  font-size: 18px;
  font-weight: bold;
}

.temp-circle {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  border: 2px solid white;
  font-size: 16px;
  font-weight: bold;
}

.temp-circle-green {
  background-color: #73aba1;
  color: white;
}

.temp-circle-green-light {
  background-color: rgba(115, 171, 161, 0.6);
  color: white;
}

.bottom-toolbar {
  position: absolute;
  bottom: 160px;
  left: 20px;
  z-index: 330;
  display: flex;
  gap: 10px;
  padding: 10px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
}

.toolbar-item {
  position: relative;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.toolbar-item.selected {
  border: 2px solid #79b897;
  background-color: rgba(121, 184, 151, 0.3);
}

.toolbar-item .el-button {
  height: 40px;
  padding: 0 15px;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.toolbar-item .el-button:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.bottom-status {
  position: absolute;
  bottom: 215px;
  left: 20px;
  z-index: 110;
  border-radius: 8px;
}

.ir-status {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 6px 12px;
  border-radius: 8px;
}

.ir-status .ir-label {
  font-size: 12px;
  color: #d1d5db;
  margin-bottom: 0;
}

.ir-status .ir-label img {
  width: 18px;
  height: 18px;
}

.ir-status .ir-value {
  font-size: 20px;
  color: #fff;
  font-weight: bold;
  text-shadow: 3px 3px 3px rgba(0, 0, 0, 1);
}

@keyframes tempAlarm {
  0%, 100% { background-color: rgba(0, 0, 0, 0.5); }
  50% { background-color: rgba(220, 38, 38, 0.7); }
}

.temp-alarm-animation {
  animation: tempAlarm 1s infinite;
}

// ==================== AR功能样式 ====================

.ar-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 10; // 降低层级，确保在底部控件和LiveFullPicture之下
}

.ar-ui-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  z-index: 250; // 确保在LiveFullPicture(200)之上，但在底部Toolbar(330)之下
  pointer-events: none; // 允许点击穿透到下层
}

.ar-video {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 1;
}

.ar-map-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    z-index: 10; /* 降低层级，确保在UI控件之下 (controls通常是100+) */
    pointer-events: none;
    background: transparent !important;
    transform: none !important; /* 确保没有变换干扰 Cesium 投影 */
    perspective: none !important;

  // 深度覆盖 MiniMapContainer 的样式
    :deep(.drone-camera-view-container) {
      width: 100% !important;
      height: 100% !important;
      min-height: 100% !important;
      background: transparent !important;
      border: none !important;
      padding: 0 !important;
      margin: 0 !important;
      display: flex;
      flex-direction: column;

      .view-header {
        display: none !important;
      }

      .cesium-viewer-wrapper {
        flex: 1 !important;
        width: 100% !important;
        height: 100% !important;
        min-height: 100% !important;
        background: transparent !important;

        .cesium-viewer {
          width: 100% !important;
          height: 100% !important;
          background: transparent !important;
          
          .cesium-widget {
            background: transparent !important;
            
            canvas {
              width: 100% !important;
              height: 100% !important;
              background: transparent !important;
            }
          }

          .cesium-viewer-toolbar,
          .cesium-viewer-bottom,
          .cesium-widget-credits {
            display: none !important;
          }
        }
      }

      .control-panel {
        display: none !important;
      }
    }
}

.ar-info-panel {
  position: absolute;
  top: 60px;
  left: 10px;
  z-index: 110;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background-color: rgba(0, 0, 0, 0.6);
  border-radius: 8px;
  backdrop-filter: blur(4px);
  pointer-events: auto;
}

.ar-info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ar-label {
  font-size: 12px;
  color: #aaa;
  min-width: 50px;
}

.ar-value {
  font-size: 14px;
  color: #4ecdc4;
  font-weight: 600;
}

.ar-calibration-panel {
  position: absolute;
  top: 60px;
  right: 10px;
  z-index: 110;
  width: 280px;
  padding: 16px;
  background-color: rgba(0, 0, 0, 0.8);
  border-radius: 8px;
  backdrop-filter: blur(4px);
  pointer-events: auto;
  
  .calibration-title {
    font-size: 14px;
    font-weight: bold;
    color: #fff;
    margin-bottom: 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    padding-bottom: 8px;
  }
  
  .calibration-item {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    
    .cal-label {
      font-size: 12px;
      color: #aaa;
      width: 80px;
      flex-shrink: 0;
    }
    
    .el-slider {
      flex: 1;
    }
    
    .cal-value {
      font-size: 12px;
      color: #4ecdc4;
      width: 50px;
      text-align: right;
    }
  }
  
  .keyframe-controls {
    display: flex;
    gap: 8px;
    margin-top: 12px;
    margin-bottom: 8px;
  }
  
  .keyframe-list {
    max-height: 100px;
    overflow-y: auto;
    
    .keyframe-tag {
      font-size: 11px;
      color: #aaa;
      background: rgba(255, 255, 255, 0.1);
      padding: 4px 8px;
      border-radius: 4px;
      margin-bottom: 4px;
      display: inline-block;
      margin-right: 4px;
    }
  }
}

.ar-toggle-btn {
  .ar-icon {
    font-size: 12px;
    font-weight: bold;
    color: white;
  }
  
  &.ar-active {
    background-color: rgba(121, 184, 151, 0.5);
    
    .ar-icon {
      color: #79b897;
    }
  }
}
</style>
