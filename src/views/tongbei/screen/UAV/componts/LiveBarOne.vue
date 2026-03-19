<template>
  <!-- 分屏区域 -->
  <div class="live-bar-one" :class="gridClassName">
    <div class="child-element">
      <div class="icon-container" style="width: 100%; height: 100%">
        <!-- 添加loading状态 -->
        <div v-show="isLoading" class="loading-container">
          <div class="loading-icon"></div>
        </div>

        <template v-if="props.liveSource == 'screen'"> 
          <ZoomBar 
          v-if="!slaveLiveTypeList.includes(props.liveType)"
          :zoom="zoom" class="zoom-bar" :camera-type="cameraTypeIng" @update:zoom="handleZoomUpdate" @update:zoom-ir="handleZoomUpdateForIr"    />

          <div v-if="props.liveType != '176-0-0'"> 
          <div class="ir-container" v-if="cameraTypeIng == 'ir'" >
            <div class="ir-content" v-if="warningConfig.itMode">
              <div ref="irItemTop" class="ir-item ir-item-top">
                <div class="ir-label temp-circle temp-circle-red"></div>
                <div class="ir-value">{{irTempMax}} °C</div>
              </div>
              <div ref="irItemBottom" class="ir-item ir-item-bottom">
                <div class="ir-label temp-circle temp-circle-blue"></div>
                <div class="ir-value">{{irTempMin}} °C</div>
              </div>
            </div>
          </div>
            <!-- 底部 状态栏 cameraTypeIng == 'ir' -->
            <div class="bottom-status" v-if="cameraTypeIng == 'ir' &&  warningConfig.itMode"> 
              <!-- 红外测温 告警状态 -->
              <div class="ir-status" :class="{ 'temp-alarm-animation': irTempMax > warningConfig.irTemp }">
                <div class="ir-label"><img :src="iconWarning" alt="" /></div>
                <div class="ir-value">{{warningConfig.irTemp}} °C</div>
              </div>
            </div>

            <!-- AI识别统计和过滤面板 -->
            <div v-if="aiDetectionStatus.enabled" class="ai-control-panel">
              <div class="ai-stats">
                <div
  class="ai-stat-item" :class="{ 'active': aiDetectionStatus.filterTypes[DJI_AI_OBJECT_TYPE.PERSON] }" 
                    @click="toggleAIFilter(DJI_AI_OBJECT_TYPE.PERSON)">
                  <img :src="iconPerson" class="ai-icon" />
                  <span class="ai-count">{{ aiDetectionStatus.typeCounts[DJI_AI_OBJECT_TYPE.PERSON] || 0 }}</span>
                </div>
                <div
  class="ai-stat-item" :class="{ 'active': aiDetectionStatus.filterTypes[DJI_AI_OBJECT_TYPE.CAR] }" 
                    @click="toggleAIFilter(DJI_AI_OBJECT_TYPE.CAR)">
                  <img :src="iconCar" class="ai-icon" />
                  <span class="ai-count">{{ aiDetectionStatus.typeCounts[DJI_AI_OBJECT_TYPE.CAR] || 0 }}</span>
                </div>
                <div
  class="ai-stat-item" :class="{ 'active': aiDetectionStatus.filterTypes[DJI_AI_OBJECT_TYPE.BOAT] }" 
                    @click="toggleAIFilter(DJI_AI_OBJECT_TYPE.BOAT)">
                  <img :src="iconBoat" class="ai-icon" />
                  <span class="ai-count">{{ aiDetectionStatus.typeCounts[DJI_AI_OBJECT_TYPE.BOAT] || 0 }}</span>
                </div>
                <div
  class="ai-stat-item ai-smoke-item" :class="{ 'active': aiDetectionStatus.filterTypes[DJI_AI_OBJECT_TYPE.SMOKE] }" 
                    @click="toggleAIFilter(DJI_AI_OBJECT_TYPE.SMOKE)">
                  <span class="ai-icon-text">烟</span>
                  <span class="ai-count">{{ aiDetectionStatus.typeCounts[DJI_AI_OBJECT_TYPE.SMOKE] || 0 }}</span>
                </div>
              </div>
            </div>

            <!-- 底部工具栏 -->
             <!--  v-if="!slaveLiveTypeList.includes(props.liveType)"  -->
            <div class="bottom-toolbar"  v-if="!slaveLiveTypeList.includes(props.liveType)" >
              <!-- 分屏直播 -->
              <el-tooltip
                v-if="irTypeList.includes(props.liveType)"
                :content="cameraTypeIng == 'ir'
                  ? (splitScreenStatus.enabled ? '取消分屏' : '分屏显示')
                  : '仅红外模式支持分屏'"
                placement="bottom"
              >
                <div 
                  class="toolbar-item" 
                  :class="{ 'selected': splitScreenStatus.enabled, disabled: cameraTypeIng != 'ir' }"
                  @click="handleSplitScreen"
                >
                  <img width="80px" height="80px" :src="splitScreenStatus.enabled ? iconSplitScreen1 : iconSplitScreen" alt="" />
                </div>
              </el-tooltip>
              <!-- 红外测温切换 -->
              <el-tooltip v-if="cameraTypeIng == 'ir' && irTypeList.includes(props.liveType)" :content="warningConfig.itMode ? '关闭红外测温' : '开启红外测温'" placement="bottom">
                <div 
                  class="toolbar-item" 
                  :class="{ 'selected': warningConfig.itMode }"
                  
                  @click="handleIrTemp"
                >
                  <img width="80px" height="80px" :src="warningConfig.itMode ? iconIr1 : iconIr" alt="" />
                </div>
              </el-tooltip>
              <!-- ai 告警配置 -->
              <el-tooltip content="AI告警配置" placement="bottom">
                <div 
                  class="toolbar-item" 
                  @click="handleAIConfig"
                >
                  <img width="80px" height="80px" :src="iconAiSetting" alt="" />
                </div>
              </el-tooltip>
              
              <!-- ai 识别 -->
              <el-tooltip :content="aiDetectionStatus.enabled ? '关闭AI识别' : '开启AI识别'" placement="bottom">
                <div 
                  class="toolbar-item" 
                  :class="{ 'selected': aiDetectionStatus.enabled }"
                  @click="handleAIDetection"
                >
                  <img width="92px" height="92px" :src="aiDetectionStatus.enabled ? iconAi1 : iconAi" alt="" />
                </div>
              </el-tooltip>
              <!-- ai 目标跟随 -->
              <el-tooltip :content="aiTrackingStatus.enabled ? '关闭AI目标跟随' : '开启AI目标跟随'" placement="bottom">
                <div 
                  class="toolbar-item" 
                  :class="{ 'selected': aiTrackingStatus.enabled }"
                  @click="handleAITracking"
                >
                  <img width="92px" height="92px" :src="aiTrackingStatus.enabled ? iconAiTracking1 : iconAiTracking" alt="" />
                </div>
              </el-tooltip>
              <!-- 激光测距 -->
              <el-tooltip v-if="laserTypeList.includes(props.liveType)" :content="laserRangingStatus.enabled ? '关闭激光测距' : '开启激光测距'" placement="bottom">
                <div 
                  class="toolbar-item" 
                  :class="{ 'selected': laserRangingStatus.enabled }"
                  @click="handleLaserRanging"
                >
                  <img width="80px" height="80px" :src="laserRangingStatus.enabled ? iconLaserRanging1 : iconLaserRanging" alt="" />
                </div>
              </el-tooltip>
              <!-- 激光打点 -->
              <el-tooltip v-if="laserTypeList.includes(props.liveType)"  :content="laserPinPointStatus.enabled ? '关闭激光打点' : '开启激光打点'" placement="bottom">
                <div 
                  class="toolbar-item" 
                  :class="{ 'selected': laserPinPointStatus.enabled }"
                  @click="handleLaserPinPoint"
                >
                  <img width="80px" height="80px" :src="laserPinPointStatus.enabled ? iconLaserPinPoint1 : iconLaserPinPoint" alt="" />
                </div>
              </el-tooltip>
            </div>
          
          </div>
        </template>

          <!-- 直播操作按钮 -->
          <div class="live-control-buttons">
             <el-tooltip content="关闭直播" placement="bottom" v-if="props.liveType == '165-0-7' && props.liveSource == 'details'">
              <div 
                class="control-div" 
                @click="handleCloseLive"
              >
                <component :is="SwitchButton" class="control-icon" />
              </div>
            </el-tooltip>
            <!-- 切换布局按钮 -->

            <el-tooltip content="切换布局" placement="bottom">
              <div 
                class="control-div" 
                @click="handleSwitchLayout"
              >
                <!-- <component :is="SwitchLayout" class="control-icon" /> -->
                <img width="42px" height="42px" :src="SwitchLayout" alt="" />

              </div>
            </el-tooltip>
            
            
            <el-tooltip content="全屏直播" placement="bottom" v-if="props.liveType != '176-0-0'">
              <div 
                class="control-div" 
                @click="handleFullscreen"
              >
                <component :is="FullScreen" class="control-icon" />
              </div>
            </el-tooltip>
            
            <el-tooltip content="刷新直播" placement="bottom">
              <div 
                class="control-div" 
                @click="handleRefreshLive"
              >
                <component :is="Refresh" class="control-icon" />
              </div>
            </el-tooltip>
            <el-tooltip content="摄像头切换" placement="bottom" v-if="props.liveType == '165-0-7' && props.liveSource == 'details'">
              <div 
                class="control-div" 
                @click="handleSwitchCamera"
              >
                <component :is="Switch" class="control-icon" />
              </div>
            </el-tooltip>
            <div v-if="props.liveType == '165-0-7' && props.liveSource == 'details' ">
              <el-tooltip content="补光灯开关" placement="bottom">
                <div 
                  class="control-div" 
                  @click="handleSupplementLight"
                >
                  <component :is="Open" class="control-icon" />
                </div>
              </el-tooltip>
            </div>
          </div>
          <!-- 相机操作层 -->
          <div
            ref="containerRef"
            v-if="props.liveType == '99-0-0' || props.liveType == '98-0-0'"
            id="live-full-picture"
            class="live-full-picture"
          ></div>
          <!-- ai识别层 -->
          <div ref="aiContainerRef" class="ai-container"> 
            
          </div>
          <!-- 激光测距层 -->
          <div v-if="laserRangingStatus.enabled && laserTypeList.includes(props.liveType)" class="laser-ranging-container">
            <div class="laser-target">
              <img class="target-icon" :src="iconTarget" alt="" />
              <div class="distance-value">RNG {{ laserRangingStatus.measure_target_distance.toFixed(2) }}m</div>
            </div>
          </div>
          <!-- AR实景投影层  (背景透明) -->
          
        <video
          v-if="props.liveSn"
          ref="videoRef"
          :autoplay="true"
          :muted="true"
          webkit-playsinline="" x5-playsinline="" x5-video-player-type="h5" x-webkit-airplay="allow" preload="" 
          style="width: 100%; height: 100%; object-fit: cover;"
          @canplay="isLoading = false"
          @error="isLoading = false"
        >
          您的浏览器太旧，不支持HTML5视频。
        </video>
      </div>
    </div>
    <!-- AI Config Dialog -->
    <el-dialog
      v-model="showAIConfig"
      title="智能检测配置"
      width="600px"
      append-to-body
      destroy-on-close
    >
      <IntelligentDetectionConfig
        v-model="aiConfigData"
        :algorithm-options="algorithmOptions"
        @algorithm-manage="() => {}"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAIConfig = false">取消</el-button>
          <el-button type="primary" @click="handleSaveAIConfig">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed, watch, nextTick, reactive, onUnmounted } from "vue";
import { ElNotification, ElMessage } from 'element-plus'
import { useRouter, useRoute, onBeforeRouteLeave } from "vue-router";
import { WaylineFileApi, Position, WaylineElement as Feature } from '@/api/tongbei/wayline';

import { VideoCamera, Refresh, FullScreen, Switch, SwitchButton, Open, Setting } from "@element-plus/icons-vue";
import { DeviceApi } from "@/api/tongbei/device";
import { DeviceSendCmdApi } from "@/api/device-cmd";
import { ZLMRTCClient } from "@/utils/ZLMRTCClient.js";
import { DeviceCmd } from "@/types/device-cmd";
import ZoomBar from "./ZoomBar.vue";
import IntelligentDetectionConfig from "./IntelligentDetectionConfig.vue";
import EventBus from '@/event-bus';
import iconIr from "@/assets/imgs/images/icon-ir.png"; // 红外测温
import iconIr1 from "@/assets/imgs/images/icon-ir1.png"; // 红外测温 选中 
import iconWarning from "@/assets/imgs/images/icon-warning.png"; // 红外告警

// 切换布局图标
import SwitchLayout from "@/assets/svgs/SwitchLayout.svg";

// AI识别相关图标
import iconAi from "@/assets/svgs/AIshibie.svg";
import iconAi1 from "@/assets/svgs/AIshibie1.svg";
import iconPerson from "@/assets/svgs/people-fill.svg";
import iconCar from "@/assets/svgs/car-fill.svg";
import iconBoat from "@/assets/svgs/ship-fill.svg";
import iconArrow from "@/assets/svgs/aiDownArrow.svg";
import iconAiTracking from "@/assets/svgs/targetTracking.svg";
import iconAiTracking1 from "@/assets/svgs/targetTracking1.svg";
import iconAiSetting from "@/assets/svgs/AiSetting.svg";


// 激光测距和打点图标
import iconLaserRanging from "@/assets/svgs/LaserRanging.svg";
import iconLaserRanging1 from "@/assets/svgs/LaserRanging1.svg";
import iconLaserPinPoint from "@/assets/svgs/LaserPointer.svg";
import iconLaserPinPoint1 from "@/assets/svgs/LaserPointer1.svg";
import iconTarget from "@/assets/svgs/shizixing.svg";
import iconTarget1 from "@/assets/svgs/shizixing1.svg";
import iconSplitScreen from "@/assets/svgs/SplitScreen.svg";
import iconSplitScreen1 from "@/assets/svgs/SplitScreen1.svg";


// import svg_live25 from '@/assets/svgs/live25.svg';
// import VideoPlayer from './VideoPlayer.vue'

// import LivePlayer from '@liveqing/liveplayer-v3' // vue3 版本

defineOptions({ name: "LiveBarOne" });
const router = useRouter() // 路由
const route = useRoute()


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

const showAIConfig = ref(false);
const aiConfigData = ref({});

interface AlgorithmOption {
  label: string;
  value: string;
}

const algorithmOptions = ref<AlgorithmOption[]>([]);
const backendData = ref(null); // Store original backend data

const transformBackendToFrontend = (data: any) => {
  const result: any = {
    enabled: true,
    type: 'visible',
    visible: {},
    irTemp: {},
    irRec: {},
    thirdParty: {},
    lens: 'wide',
    photoStorage: { visible: true, infrared: false },
    fullRecording: false,
    actions: [],
    alarmInfo: { title: '', content: '' }
  };

  // Map type
  const typeMap: Record<string, string> = {
    'visible': 'visible',
    'irTemp': 'ir_temp',
    'irRec': 'ir_rec',
    'thirdParty': 'third_party'
  };
  if (data.type && typeMap[data.type]) {
    result.type = typeMap[data.type];
  }

  // Parse visible config
  if (data.visible && data.visible.length > 0) {
    try {
      const config = JSON.parse(data.visible[0].configData);
      result.visible = config;
    } catch (e) {
      console.error('Failed to parse visible config', e);
    }
  }

  // Parse irTemp config
  if (data.irTemp && data.irTemp.length > 0) {
    try {
      const config = JSON.parse(data.irTemp[0].configData);
      result.irTemp = config;
    } catch (e) {
      console.error('Failed to parse irTemp config', e);
    }
  }

  // Parse irRec config
  if (data.irRec && data.irRec.length > 0) {
    try {
      const config = JSON.parse(data.irRec[0].configData);
      result.irRec = config;
    } catch (e) {
      console.error('Failed to parse irRec config', e);
    }
  }

  // Parse thirdParty config
  if (data.thirdParty && data.thirdParty.length > 0) {
    try {
      const config = JSON.parse(data.thirdParty[0].configData);
      result.thirdParty = config;
    } catch (e) {
      console.error('Failed to parse thirdParty config', e);
    }
  }

  // Parse actions (common settings)
  if (data.actions && data.actions.length > 0) {
    try {
      const config = JSON.parse(data.actions[0].configData);
      if (config.lens) result.lens = config.lens;
      if (config.photoStorage) result.photoStorage = config.photoStorage;
      if (config.fullRecording !== undefined) result.fullRecording = config.fullRecording;
      if (config.actions) result.actions = config.actions;
      if (config.alarmInfo) result.alarmInfo = config.alarmInfo;
    } catch (e) {
      console.error('Failed to parse actions config', e);
    }
  }

  return result;
};

const transformFrontendToBackend = (frontendData: any, originalBackendData: any) => {
  // Clone original data structure or create new if null
  const result = originalBackendData ? JSON.parse(JSON.stringify(originalBackendData)) : {
    thirdParty: [], visible: [], irTemp: [], irRec: [], type: 'visible', actions: []
  };

  // Map type back
  const reverseTypeMap: Record<string, string> = {
    'visible': 'visible',
    'ir_temp': 'irTemp',
    'ir_rec': 'irRec',
    'third_party': 'thirdParty'
  };
  if (frontendData.type) {
    result.type = reverseTypeMap[frontendData.type] || 'visible';
  }

  // Helper to update configData
  const updateConfigData = (key: string, dataObj: any) => {
    if (!result[key]) result[key] = [];
    if (result[key].length === 0) {
      // Create new template entry if missing
      result[key].push({
        templateName: key, // Simple default
        templateType: key,
        isPublic: true,
        configData: '{}'
      });
    }
    result[key][0].configData = JSON.stringify(dataObj);
  };

  updateConfigData('visible', frontendData.visible);
  updateConfigData('irTemp', frontendData.irTemp);
  updateConfigData('irRec', frontendData.irRec);
  updateConfigData('thirdParty', frontendData.thirdParty);

  // Update actions (common settings)
  const commonSettings = {
    lens: frontendData.lens,
    photoStorage: frontendData.photoStorage,
    fullRecording: frontendData.fullRecording,
    actions: frontendData.actions,
    alarmInfo: frontendData.alarmInfo
  };
  updateConfigData('actions', commonSettings);

  return result;
};

const handleAIConfig = async () => {
  try {
    const res = await DeviceApi.getAIDetectionGlobalConfig();
    if (res && res.data) {
      backendData.value = res.data;
      aiConfigData.value = transformBackendToFrontend(res.data);
    } else {
      // Fallback defaults if no data
      console.warn('No AI config data returned, using defaults');
      if (Object.keys(aiConfigData.value).length === 0) {
         // ... existing default init logic ...
         aiConfigData.value = {
            enabled: true,
            type: 'visible',
            visible: {
              targets: [
                { key: 'person', label: '人', active: true, operator: '>=', value: 1 },
                { key: 'car', label: '车', active: true, operator: '>=', value: 1 },
                { key: 'boat', label: '船', active: true, operator: '>=', value: 1 },
              ],
              confidence: 60,
              interval: 3,
            },
            irTemp: { operator: '>=', value: 50, interval: 5 },
            irRec: {
              targets: [
                { key: 'person', label: '人', active: true, operator: '>=', value: 1 },
                { key: 'car', label: '车', active: true, operator: '>=', value: 1 },
                { key: 'boat', label: '船', active: true, operator: '>=', value: 1 },
              ],
              confidence: 50,
              interval: 2,
            },
            thirdParty: {
              algorithmId: 'algo_generic_v1',
              operator: '>=',
              value: 1,
              confidence: 50,
              interval: 2,
            },
            lens: 'wide',
            photoStorage: { visible: true, infrared: false },
            fullRecording: false,
            actions: [],
            alarmInfo: { title: '智能检测告警', content: '发现异常目标' }
          };
      }
    }
  } catch (error) {
    console.error('Failed to get AI config', error);
    ElMessage.error('获取配置失败');
  }

  // 模拟数据 for algorithms (keep existing)
  algorithmOptions.value = [
    { label: '烟火检测 Beta', value: 'algo_fire_beta' }
  ];
  
  showAIConfig.value = true;
};

const handleSaveAIConfig = async () => {
  try {
    const dataToSave = transformFrontendToBackend(aiConfigData.value, backendData.value);
    await DeviceApi.saveAIDetectionGlobalConfig(dataToSave);
    ElMessage.success('配置保存成功');
    showAIConfig.value = false;
  } catch (error) {
    console.error('Failed to save AI config', error);
    ElMessage.error('保存配置失败');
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
  liveSource: {
    type: String,
    default: "screen", //srceen , details , pc 
  },
  taskId: {
    type: Number,
    default: 0,
  },
  scale: {
    type: Number,
    default: 1,
  },
});

// 辅助负载 及 机场镜头
const slaveLiveTypeList = ['165-0-7', '176-0-0', '39-0-7']

// 相机类型列表
const liveTypeList = ['99-0-0','98-0-0']

// 激光负载
const laserTypeList =  ['99-0-0','98-0-0', '53-0-0' , '52-0-0'] // 支持 m4td m4d m30 m30t 机场 1 / 3

// 红外负载
const irTypeList = ['99-0-0', '81-0-0', '53-0-0'  ] // 支持 m4td m3tdm30t 机场 1 / 2 / 3



const liveRef = ref(null);

const activeItem = ref("1");

// 新增计算属性，用于动态生成类名
const gridClassName = computed(() => {
  return `child-gird${activeItem.value}`;
});

// 计算缩放比例
const scaleFactor = computed(() => {
  const baseScale = props.scale || 1;
  
  // 根据 liveSource 计算不同的缩放倍数
  if (props.liveSource === 'screen') {
    return baseScale * 3; // screen 模式默认放大3倍
  } else {
    return baseScale * 1; // 其他模式保持原大小
  }
});



// 直播控制按钮处理函数
const handleRefreshLive = () => {
  ElMessage.success('刷新直播中...');
  closePlayer();
  setTimeout(() => {
    initVideo();
  }, 500);
};


// 切换布局处理函数
const handleSwitchLayout = () => {
  router.push({
    name: 'showTaskDetailsPC',
    query: {
      taskId: route.query.taskId,
      deviceSn: route.query.deviceSn || '',
      uavSn: route.query.uavSn || ''
    }
  })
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
  ElMessage.success('直播已关闭');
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
    
    const { code, message: msg } = res;
    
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
  try {
    await DeviceApi.startLive({
      url: `rtmp://${import.meta.env.VITE_HOST}:19935/live/`,
      video_id: `${props.liveSn}/${props.liveType}/normal-0`,
      url_type: 4,
      video_quality: 0, // {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"}
    })
  } catch (error) {
    console.warn("handleStart error", error);
  } finally {
  }
};

const handleStop = async () => {
  try {
    await DeviceApi.stopLive({
      url: `rtmp://${import.meta.env.VITE_HOST}:19935/live/`,
      video_id: `${props.liveSn}/${props.liveType}/normal-0`,
      url_type: 4,
      video_quality: 0,
    });
    console.log("message 停止成功");
  } catch (error) {
    console.warn("handleStop error", error);
  } finally {
  }
};

const player = ref(null) as any;
const videoRef = ref(null) as any;
let retryTimer: any = null;

const isLoading = ref(false);


const initVideo = () => {
  if (!props.liveSn) return;
  isLoading.value = true;
  
  // 定义重试次数和间隔
  const MAX_RETRIES = 10;
  const RETRY_INTERVAL = 3000; // 3秒
  let retryCount = 0;
  
  const tryInitializeVideo = () => {
    const videoDom = videoRef.value;
    
    if (!videoDom) {
      if (retryCount < MAX_RETRIES) {
        retryCount++;
        console.log(`未找到视频元素，重试初始化视频，尝试次数：${retryCount}`);
        retryTimer = setTimeout(tryInitializeVideo, RETRY_INTERVAL);
      } else {
        console.error("视频播放器初始化失败，请重试");
        isLoading.value = false;
      }
      return;
    }
  
    // 视频元素已找到，继续初始化播放器...
    closePlayer();
    let zlmsdpUrl = `${import.meta.env.VITE_RTC_URL}/webrtc?app=live&stream=${props.liveSn}-${props.liveType}&type=play`
    console.log("zlmsdpUrl====>", zlmsdpUrl);
    player.value = new (ZLMRTCClient as any).Endpoint({
      element: videoDom, // TML视频元素的ID或引用，用于显示接收到的远程媒体流。通常是一个<video>元素
      debug: false, // 指定是否启用调试模式。如果启用，则会输出调试日志，有助于问题的排查和调试。
      zlmsdpUrl: zlmsdpUrl, //这是一个URL，指向用于SDP（会话描述协议）消息交换的服务器。在WebRTC通信中，SDP消息用于协商媒体流的参数，如编解码器、IP地址和端口等。
      simulecast: false, //指定是否启用多路复用（Simulcast）。多路复用允许同时发送多个分辨率和比特率的视频流，以便客户端可以根据其网络条件和能力选择合适的流。
      useCamera: false, //指定是否使用摄像头作为视频源。如果为false，可能需要使用屏幕共享或其他视频源。
      audioEnable: true, //指定是否启用音频流。
      videoEnable: true, //指定是否启用视频流。
      recvOnly: true, //指定是否仅接收媒体流（即作为接收端）。如果为true，则不会发送本地媒体流到远端。
      usedatachannel: false, //指定是否使用数据通道（DataChannel）。数据通道允许在WebRTC连接上直接发送和接收任意数据。
    });

    const handleRetry = (errorType: string) => {
      if (retryCount < MAX_RETRIES) {
        retryCount++;
        console.log(`${errorType}，正在进行第 ${retryCount} 次重试...`);
        retryTimer = setTimeout(tryInitializeVideo, RETRY_INTERVAL);
      } else {
        ElMessage.warning(`视频直播连接失败(${errorType})，请刷新重试`);
        isLoading.value = false;
      }
    };

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ICE_CANDIDATE_ERROR, function (e) {
      // ICE 协商出错
      console.log("zml ICE 协商出错", e);
      handleRetry("ICE 协商出错");
    });

    // 获取 SEI 帧信息
    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_REMOTE_STREAMS, function (e) {
      console.log("zml 收到流，准备拦截 SEI...", e.streams);
  
      const videoDom = videoRef.value;
      const stream = e.streams[0];
      
      // 1. 尝试获取底层的 RTCPeerConnection
      const pc = player.value._pc || player.value.pc || player.value.peerConnection;

      if (pc) {
        // 2. 找到视频的接收器 (Receiver)
        const receivers = pc.getReceivers();
        const videoReceiver = receivers.find(r => r.track && r.track.kind === 'video');

        if (videoReceiver && videoReceiver.createEncodedStreams) {
          console.log("成功找到 VideoReceiver，开启 Insertable Streams 模式");
          
          // 3. 创建编码流通道
          const encodedStreams = videoReceiver.createEncodedStreams();
          const { readable, writable } = encodedStreams;
          const transformer = new TransformStream({
            transform(encodedChunk, controller) {
              const buffer = new Uint8Array(encodedChunk.data);

              // 解析 SEI
              if (aiDetectionStatus.value.enabled) {
                try {
                    const parsedData: any = parseDJISEI(buffer);
                    if (parsedData && !parsedData.error) {
                      receiveAIData(parsedData);
                    }
                } catch (err) {
                    console.info("SEI 没获取到", err);
                }
              }

              // 继续传递数据
              controller.enqueue(encodedChunk);
            }
          });

          // 4. 组装管道
          readable
            .pipeThrough(transformer)
            .pipeTo(writable)
            .catch(err => console.error("Pipeline error:", err));
            
        } else {
          console.warn("无法创建 EncodedStreams，可能是浏览器不支持或 SDK 限制");
        }
      } else {
        console.warn("无法获取底层 RTCPeerConnection，无法拦截 SEI");
      }

      // 5. 正常播放逻辑
      if (videoDom) {
        videoDom.srcObject = stream;
        videoDom.play().catch(e => console.error("Play failed", e));
      }
      isLoading.value = false;
    });
    
    player.value.on((ZLMRTCClient as any).Events.WEBRTC_OFFER_ANWSER_EXCHANGE_FAILED, async function (e) {
      // offer anwser 交换失败
      console.log("zml offer anwser 交换失败", e);
      if(e.code == -400){
       await handleStart()
       await handleRetry("WebRTC 交换失败");
      }
      
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_LOCAL_STREAM, function (e) {
      // 获取到了本地流
    });

    player.value.on((ZLMRTCClient as any).Events.CAPTURE_STREAM_FAILED, function (e) {
      // 获取本地流失败
      console.log("zml 获取本地流失败", e);
      handleRetry("获取本地流失败");
    });

    player.value.on(
      (ZLMRTCClient as any).Events.WEBRTC_ON_CONNECTION_STATE_CHANGE,
      function (state) {
        console.log("zml RTC 状态变化==>", state);
        if (state === 'failed') {
          handleRetry("RTC 连接失败");
        }
      }
    );

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_OPEN, function (event) {
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_MSG, function (event) {
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_ERR, function (event) {
      console.log("zml rtc datachannel 错误 :", event);
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_CLOSE, function (event) {
    });
  };

  // 开始尝试初始化视频
  tryInitializeVideo();
};

// ------ 开始解析 dji sei 帧 -----

/**
 * 修复版：自动兼容 String / Uint8Array / ArrayBuffer
 */
function parseDJISEI(data) {
  let rawBytes;

  // --- 1. 智能类型转换 ---
  if (typeof data === 'string') {
    // 去掉可能存在的 "0x" 前缀
    if (data.startsWith('0x')) data = data.slice(2);
    const match = data.match(/.{1,2}/g);
    if (!match) return { error: "无效的 Hex 字符串" };
    rawBytes = new Uint8Array(match.map(byte => parseInt(byte, 16)));
  } else if (data instanceof Uint8Array) {
    // Uint8Array
    rawBytes = data;
  } else if (data instanceof ArrayBuffer) {
    // ArrayBuffer
    rawBytes = new Uint8Array(data);
  } else {
    console.warn("[SEI解析] 收到不支持的数据类型:", data);
    return null;
  }

  // --- 2. H.264 防竞争字节处理 ---
  const buffer = removeH264EmulationBytes(rawBytes);

  const dataView = new DataView(buffer.buffer);

  let offset = 0;

  // --- 3. 寻找 SEI NALU (Type 6) ---
  // 遍历 buffer 寻找 NALU 头
  while (offset < buffer.length - 4) {
    // 找 00 00 01
    if (buffer[offset] === 0x00 && buffer[offset + 1] === 0x00 && buffer[offset + 2] === 0x01) {
      const nalType = buffer[offset + 3] & 0x1F;
      
      // 找到 Type 6 (SEI)
      if (nalType === 6) {
        // console.log("找到 SEI NALU，偏移量:", offset);
        // 这里我们要传入的是 Payload 的起始位置
        // NALU 头通常是 4字节 (00 00 01 06)
        // 或者是 5字节 (00 00 00 01 06) -> 这种情况下 StartCode 是 4字节
        
        let headerLen = 3; // 默认 00 00 01
        if (offset > 0 && buffer[offset - 1] === 0x00) {
            headerLen = 4; // 是 00 00 00 01
        }
        
        // 开始解析 Payload
        const payloadResult = parseSEIPayload(buffer, offset + 3 + 1, dataView);
        if (payloadResult) return payloadResult; // 只要解析到一个 AI 包就返回
      }
    }
    offset++;
  }

  return { error: "未在当前包中找到大疆 AI 数据" };
}

/**
 * 内部函数：解析 SEI Payload 链表
 */
function parseSEIPayload(buffer, startOffset, dataView) {
  let offset = startOffset;
  
  while (offset < buffer.length) {
    // 读取 payload type
    let payloadType = 0;
    while (offset < buffer.length && buffer[offset] === 0xFF) {
      payloadType += 255;
      offset++;
    }
    if (offset >= buffer.length) break;
    payloadType += buffer[offset++];

    // 读取 payload size
    let payloadSize = 0;
    while (offset < buffer.length && buffer[offset] === 0xFF) {
      payloadSize += 255;
      offset++;
    }
    if (offset >= buffer.length) break;
    payloadSize += buffer[offset++];

    // 判断：是不是大疆自定义数据 (Type 0xF5 = 245)
    if (payloadType === 0xF5) {

      // console.log(`找到自定义 SEI (Type 0xF5), 长度: ${payloadSize}`);
      const payloadEnd = offset + payloadSize;
      
      // 在 Payload 内部寻找具体的 SubType (0x0007 - AI识别)
      // 内部格式通常为: [SubType(2Byte)] [SubLen(2Byte)] [Data...]
      let innerOffset = offset;
      
      while (innerOffset < payloadEnd - 4) {
        // 读取 2字节 SubType (Little Endian)
        const subType = dataView.getUint16(innerOffset, true);
        const subLen = dataView.getUint16(innerOffset + 2, true);
        
        innerOffset += 4; // 跳过头
        
        if (subType === 0x0007) { 
           // 命中目标！调用之前的结构体解析函数
           const seiPayload = parseAIObjectData(dataView, innerOffset)
           
           // console.log('结构体解析>>>>>>obj_group_count：', seiPayload.obj_group_count) 
           // console.log('结构体解析>>>>>>groups：', seiPayload.groups)
           return seiPayload
        }
        
        innerOffset += subLen;
      }
      
      offset += payloadSize; 
    } else {
      offset += payloadSize; // 跳过其他无关 SEI
    }
  }
  return null;
}

function parseAIObjectData(dv, start) {
  let p = start;
  
  // 1. 解析顶层 Header (对应文档 image_9c8df1.png)
  const result: any = {
    version: dv.getUint8(p),                // Offset 0: 版本号
    time_stamp: dv.getUint32(p + 1, true),   // Offset 1: 时间戳 (4字节)
    frame_type: dv.getUint8(p + 5),         // Offset 5: 帧类型 (0无效, 1有效)
    
    // Offset 6: frame_ext[12] (12个字节的保留扩展区)
    // 这里我们通常不需要解析，直接跳过这 12 个字节
    // 如果你需要，可以用 new Uint8Array(dv.buffer, p + 6, 12) 读取
    
    track_id: dv.getUint16(p + 18, true),   // Offset 18: 跟踪轨迹 ID (2字节)
    reserved2: dv.getUint8(p + 20),         // Offset 20: 保留字节
    obj_group_count: dv.getUint8(p + 21),   // Offset 21: 后面紧跟的 Group 数量
    groups: [] as any[]
  };
  
  // 指针移动 22 字节 (1+4+1+12+2+1+1)，指向 groups 数组的起始位置
  p += 22; 

  // 2. 循环解析 Group 数据 (对应文档 image_9c8dd7.jpg)
  for (let i = 0; i < result.obj_group_count; i++) {
    // 防止数组越界
    if (p >= dv.byteLength) break;

    const groupType = dv.getUint8(p);       // Group 类型
    const groupCount = dv.getUint8(p + 1);  // Group 内元素数量
    p += 2; // 跳过 Group 头

    const groupData: any = {
      type: groupType,
      count: groupCount,
      objects: [] as any[]
    };

    // --- 分情况解析具体的 Object ---
    
    // 情况 A: 目标框 + 距离 (Type = 10)
    // 对应结构体: dji_ai_obj_2d_box_with_distance (大小 16字节)
    if (groupType === 10) { 
      // console.log('dji_ai_obj_2d_box_with_distance 触发')
      for (let j = 0; j < groupCount; j++) {
        if (p + 16 > dv.byteLength) break; // 安全检查

        const obj = {
          id: dv.getUint16(p, true),            // Offset 0: 目标 ID
          type: dv.getUint8(p + 2),             // Offset 2: 目标类型 (人/车/船)
          type_desc: parseObjType(dv.getUint8(p + 2)), // 中文描述
          state: dv.getUint8(p + 3),            // Offset 3: 识别状态
          cx: dv.getUint16(p + 4, true),        // Offset 4: 中心 X (万分比)
          cy: dv.getUint16(p + 6, true),        // Offset 6: 中心 Y (万分比)
          w: dv.getUint16(p + 8, true),         // Offset 8: 宽
          h: dv.getUint16(p + 10, true),        // Offset 10: 高
          distance: dv.getUint32(p + 12, true)  // Offset 12: 距离 (毫米)
        };
        groupData.objects.push(obj);
        p += 16; // 每个对象占 16 字节
      }
    } else {
      for (let j = 0; j < groupCount; j++) {
        if (p + 3 > dv.byteLength) break; // 安全检查

        const obj = {
          type: dv.getUint8(p),             // Offset 0: 目标类型
          type_desc: parseObjType(dv.getUint8(p)), // 中文描述
          count: dv.getUint16(p + 1, true)  // Offset 1: 数量
        };
        groupData.objects.push(obj);
        p += 3; // uint8(1) + uint16(2) = 3字节
      }
    }

    result.groups.push(groupData);
  }

  return result;
}

// 目标识别枚举
function parseObjType(typeCode) {
  const types = {
    0: "无效 (Invalid)",
    1: "未知 (Unknown)",
    2: "人 (Person)",
    3: "车 (Car)",
    4: "船 (Boat)",
    128: "烟 (Smoke)"
  };
  return types[typeCode] || `未知类型(${typeCode})`;
}

function removeH264EmulationBytes(bytes) {
  const newBuffer: number[] = [];
  for (let i = 0; i < bytes.length; i++) {
    if (i >= 2 && bytes[i] === 0x03 && bytes[i-1] === 0x00 && bytes[i-2] === 0x00) {
      continue; 
    }
    newBuffer.push(bytes[i]);
  }
  return new Uint8Array(newBuffer);
}

// ------- 结束解析 dji sei 帧 ---------

//关闭流
const closePlayer = () => {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
  if (player.value) {
    player.value?.close();
    player.value = null;
  }
};
import { usePayloadControl } from "@/components/g-map/use-payload-control";
import {
  CameraMode,
  CameraType,
  CameraTypeOptions,
  ZoomCameraTypeOptions,
  CameraListItem,
} from "@/types/live-stream";

// const {
//   checkPayloadAuth,
//   authPayload,
//   resetGimbal,
//   switchCameraMode,
//   takeCameraPhoto,
//   startCameraRecording,
//   stopCameraRecording,
//   changeCameraFocalLength,
//   cameraAim,
// } = usePayloadControl();

const cameraAimPopoverData = reactive({
  visible: false,
  loading: false,
  cameraType: null as null | CameraType,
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
  // console.log(
  //   `Normalized coordinates: x=${cameraAimPopoverData.x}, y=${cameraAimPopoverData.y}`
  // );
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
    }) as any;

    if (data?.code === 0) {
      console.log("aim success", data);
    }
  } catch (error) {}
};

const handleZoomUpdate = (newZoom: number) => {
  let zoomFactor = 2
  if(cameraTypeIng.value === 'zoom'){
    
    zoom.value = Math.round(newZoom);
    zoomFactor = Math.round(Math.min(200, Math.max(2, newZoom))) 
    // console.log('handleZoomUpdate  ==  zoom',newZoom , zoomFactor)
    onCameraZoom(zoomFactor);
  }else if(cameraTypeIng.value === 'ir'){
    zoomFactor = Math.round(Math.min(20, Math.max(2, newZoom))) 

    // console.log('handleZoomUpdate  ir',newZoom , zoomFactor)
    onCameraZoom(zoomFactor);
  }else{
    // zoom.value = Math.round(newZoom);
    // zoomFactor = Math.round(Math.min(7, Math.max(2, zoom.value))) 
    // wide 不做处理
    // console.log('handleZoomUpdate  wide' ,zoomFactor , newZoom)
    // onCameraZoom(zoomFactor);
  }
  
};

const handleZoomUpdateForIr = (newZoom: number) => {
  let zoomFactor = 2
  if(cameraTypeIng.value === 'ir'){
    zoomFactor = Math.round(Math.min(20, Math.max(2, newZoom))) 
    // console.log('handleZoomUpdate  ir',newZoom , zoomFactor)
    onCameraZoom(zoomFactor);
  }
  
};

// 鼠标 AIM 变焦
const onCameraZoom = async (zoomFactor: any) => {
  // console.log('zoomFactor',zoomFactor)
  if (
    props.dockSn === null ||
    props.liveType === null ||
    cameraTypeIng.value === null
  ) {
    console.error("zoom 参数 error");
    return;
  }

  try {
    const data = await DeviceApi.cameraAim({
      cmd: "camera_focal_length_set",
      dockSn: props.dockSn,
      data: {
        payloadIndex: props.liveType,
        cameraType: cameraTypeIng.value,
        zoomFactor: zoomFactor 
      },
    }) as any;

    if (data?.code === 0) {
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
  // console.log('handleWheel ', zoomFactor ,zoom.value)
  zoomTimer.value = setTimeout(() => {
      let zoomFactor = 2
      // zoomFactor =  zoomFactor >= 2 ? zoomFactor : 2
      // onCameraZoom(zoomFactor);

      if(cameraTypeIng.value === 'zoom'){
        zoom.value = Math.round(zoom.value);
        zoomFactor = Math.round(Math.min(200, Math.max(2, zoom.value ))) // 替换原parseInt为Math.round确保四舍五入
        zoomFactor =  zoomFactor >= 2 ? zoomFactor : 2
        // console.log('handleZoomUpdate  ==  zoom',zoom.value , zoomFactor)
        onCameraZoom(zoomFactor);
      }else{
        // zoomFactor = Math.round(Math.min(7, Math.max(2, zoom.value))) 
        // wide 不做处理
        // console.log('wide 不做处理' ,zoom.value , zoomFactor)
        // onCameraZoom(zoomFactor);
      }
    }, 500)
};
const cameraTypeIng = ref('wide')
const setCameraType = (payload:any)=>{
  // console.log('EventBus setCameraType cameraTypeIng',payload)
  if(payload){
    cameraTypeIng.value = payload
  }
}

const irMeteringData = ref({})

// AI识别相关类型定义和状态
enum DJI_AI_OBJECT_TYPE {
  INVALID = 0,
  UNKNOWN = 1,
  PERSON = 2,
  CAR = 3,
  BOAT = 4,
  SMOKE = 128,
}

enum DJI_TARGET_MANAGER_OBJ_STATE {
  INVALID = 0,
  TRACKED = 1,
  VISION_BEACON_FUSIONED = 2,
  AUXILIARY_TRACKED = 3,
  NOT_CONFIDENT = 4,
  LOST_WITH_PREDICT = 5,
  LOST = 6,
  REDETECTED = 7,
  COMMON_VIRTUAL_POINT = 8,
}

interface DJIAIObject2DBoxWithDistance {
  id: number
  type: DJI_AI_OBJECT_TYPE
  state: DJI_TARGET_MANAGER_OBJ_STATE
  cx: number
  cy: number
  w: number
  h: number
  distance: number
}

interface DJIAIObjectTypeCount {
  type: DJI_AI_OBJECT_TYPE
  count: number
}

interface DJIAIObjectDataGroup {
  type: number
  count: number
  data: DJIAIObject2DBoxWithDistance[] | DJIAIObjectTypeCount[]
}

// AI识别状态管理
const aiDetectionStatus = ref({
  enabled: false,
  filterTypes: {
    [DJI_AI_OBJECT_TYPE.PERSON]: true,
    [DJI_AI_OBJECT_TYPE.CAR]: true,
    [DJI_AI_OBJECT_TYPE.BOAT]: true,
    [DJI_AI_OBJECT_TYPE.SMOKE]: true,
  },
  objects: [] as DJIAIObject2DBoxWithDistance[],
  typeCounts: {} as Record<DJI_AI_OBJECT_TYPE, number>,
  lastUpdate: 0
})

// AI目标跟随状态
const aiTrackingStatus = ref({
  enabled: false,
  trackingId: null as number | null
})

// AI识别容器引用
const aiContainerRef = ref<HTMLElement>()

// AI识别相关函数

const toggleAIFilter = (type: DJI_AI_OBJECT_TYPE) => {
  aiDetectionStatus.value.filterTypes[type] = !aiDetectionStatus.value.filterTypes[type]
  updateAIDisplay()
}

const updateAIDisplay = () => {
  if (!aiContainerRef.value) return
  aiContainerRef.value.style.pointerEvents = aiTrackingStatus.value.enabled ? 'auto' : 'none'
  aiContainerRef.value.innerHTML = ''
  const filteredObjects = aiDetectionStatus.value.objects.filter(obj => 
    aiDetectionStatus.value.filterTypes[obj.type]
  )
  const scale = (props.scale || 1) * 1.6
  filteredObjects.forEach((obj, index) => {
    // 烟类型使用特殊的框选渲染
    if (obj.type === DJI_AI_OBJECT_TYPE.SMOKE) {
      renderSmokeBox(obj, scale)
      return
    }
   
    const markerElement = document.createElement('div')
    const isTracking = aiTrackingStatus.value.trackingId === obj.id
    markerElement.className = `ai-marker ai-type-${obj.type} ai-state-${obj.state}${isTracking ? ' is-tracking' : ''}`
    
    // 转换为像素坐标（假设视频容器为10000x10000坐标系）
    const left = obj.cx / 10000 * 100
    const top = obj.cy / 10000 * 100
    
    markerElement.style.cssText = `
      position: absolute;
      left: ${left}%;
      top: ${top}%;
      transform: translate(-50%, -100%);
      pointer-events: ${aiTrackingStatus.value.enabled ? 'auto' : 'none'};
      cursor: ${aiTrackingStatus.value.enabled ? 'pointer' : 'default'};
      z-index: 50;
      display: flex;
      flex-direction: column;
      align-items: center;
      filter: drop-shadow(0 ${2 * scale}px ${4 * scale}px rgba(0, 0, 0, 0.8));
    `
    
    if (aiTrackingStatus.value.enabled) {
      markerElement.onclick = async () => {
        console.log('[AI] 点击目标', {
          index,
          id: obj.id,
          isTracking,
          trackingId: aiTrackingStatus.value.trackingId
        })
        try {
          if (isTracking) {
            const response = await DeviceApi.postAISpotlightZoomStop({
              dockSn: props.dockSn || props.liveSn
            }) as any
            if (response.code === 0) {
              aiTrackingStatus.value.trackingId = null
              console.log('[AI] 已停止跟随目标', {
                index,
                id: obj.id
              })
              ElMessage.info('已停止跟随目标')
              updateAIDisplay()
            } else {
              console.log('[AI] 停止跟随目标失败', {
                index,
                id: obj.id,
                code: response.code,
                message: response.message
              })
              ElMessage.error(`停止跟随目标失败: ${response.message}`)
            }
            return
          }

          console.log('[AI] 调用跟随接口参数', {
            target_index: obj.id,
            id: obj.id,
            dockSn: props.dockSn,
            liveSn: props.liveSn
          })
          const response = await DeviceApi.postAISpotlightZoomTrack({
            target_index: obj.id,
            dockSn: props.dockSn 
          }) as any
          if (response.code === 0) {
            aiTrackingStatus.value.trackingId = obj.id
            console.log('[AI] 开始跟随目标', {
              index,
              id: obj.id
            })
            ElMessage.success(`正在跟随目标 ID: ${obj.id}`)
            updateAIDisplay()
          } else {
            console.log('[AI] 跟随目标失败', {
              index,
              id: obj.id,
              code: response.code,
              message: response.message
            })
            ElMessage.error(`跟随目标失败: ${response.message}`)
          }
        } catch (error) {
          console.error('跟随目标错误:', error)
          ElMessage.error('跟随目标失败')
        }
      }
    }
    
    // 创建类型图标（直接使用SVG，设置颜色）
    const typeIcon = document.createElement('img')
    typeIcon.src = getTypeIcon(obj.type)
    typeIcon.style.cssText = `
      width: ${24 * scale}px;
      height: ${24 * scale}px;
      filter: brightness(0) saturate(100%) invert(53%) sepia(98%) saturate(384%) hue-rotate(110deg) brightness(97%) contrast(91%);
      margin-bottom: ${2 * scale}px;
    `
    
    // 创建箭头图标（设置颜色）
    const arrowIcon = document.createElement('img')
    arrowIcon.src = iconArrow
    arrowIcon.style.cssText = `
      width: ${16 * scale}px;
      height: ${16 * scale}px;
      filter: brightness(0) saturate(100%) invert(53%) sepia(98%) saturate(384%) hue-rotate(110deg) brightness(97%) contrast(91%);
    `
    
    // 创建距离标签
    const distanceLabel = document.createElement('div')
    distanceLabel.className = 'ai-distance-label'
    distanceLabel.textContent = `${(obj.distance / 1000).toFixed(1)}m`
    distanceLabel.style.cssText = `
      color: #53e6b4;
      font-size: ${10 * scale}px;
      font-weight: bold;
      text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
      margin-top: ${2 * scale}px;
      background: rgba(0, 0, 0, 0.7);
      padding: ${1 * scale}px ${4 * scale}px;
      border-radius: ${2 * scale}px;
      border: ${1 * scale}px solid rgba(83, 230, 180, 0.3);
    `
    
    // 组装元素
    markerElement.appendChild(typeIcon)
    markerElement.appendChild(arrowIcon)
    markerElement.appendChild(distanceLabel)
    
    aiContainerRef.value?.appendChild(markerElement)
  })
}

// 渲染烟类型的框选效果
const renderSmokeBox = (obj: DJIAIObject2DBoxWithDistance, scale: number) => {
  if (!aiContainerRef.value) return
  
  const boxElement = document.createElement('div')
  boxElement.className = 'ai-smoke-box'
  
  // 转换为百分比坐标（假设视频容器为10000x10000坐标系）
  const left = (obj.cx - obj.w / 2) / 10000 * 100
  const top = (obj.cy - obj.h / 2) / 10000 * 100
  const width = obj.w / 10000 * 100
  const height = obj.h / 10000 * 100
  
  boxElement.style.cssText = `
    position: absolute;
    left: ${left}%;
    top: ${top}%;
    width: ${width}%;
    height: ${height}%;
    border: ${2 * scale}px solid #f1c40f;
    background: rgba(241, 196, 15, 0.1);
    z-index: 40;
    pointer-events: none;
    box-shadow: 0 0 ${8 * scale}px rgba(241, 196, 15, 0.5), inset 0 0 ${8 * scale}px rgba(241, 196, 15, 0.2);
  `
  
  // 创建标签
  const labelElement = document.createElement('div')
  labelElement.className = 'ai-smoke-label'
  labelElement.textContent = `烟 ${obj.id}`
  labelElement.style.cssText = `
    position: absolute;
    top: -${20 * scale}px;
    left: 0;
    background: #f1c40f;
    color: #000;
    font-size: ${10 * scale}px;
    font-weight: bold;
    padding: ${2 * scale}px ${6 * scale}px;
    border-radius: ${2 * scale}px;
    white-space: nowrap;
  `
  
  boxElement.appendChild(labelElement)
  aiContainerRef.value.appendChild(boxElement)
}

const getBoxColor = (type: DJI_AI_OBJECT_TYPE): string => {
  switch (type) {
    case DJI_AI_OBJECT_TYPE.PERSON: return '#ff6b6b'
    case DJI_AI_OBJECT_TYPE.CAR: return '#4ecdc4'
    case DJI_AI_OBJECT_TYPE.BOAT: return '#45b7d1'
    case DJI_AI_OBJECT_TYPE.SMOKE: return '#f1c40f'
    default: return '#95a5a6'
  }
}

const getTypeName = (type: DJI_AI_OBJECT_TYPE): string => {
  switch (type) {
    case DJI_AI_OBJECT_TYPE.PERSON: return '人'
    case DJI_AI_OBJECT_TYPE.CAR: return '车'
    case DJI_AI_OBJECT_TYPE.BOAT: return '船'
    case DJI_AI_OBJECT_TYPE.SMOKE: return '烟'
    default: return '未知'
  }
}

const getTypeIcon = (type: DJI_AI_OBJECT_TYPE): string => {
  switch (type) {
    case DJI_AI_OBJECT_TYPE.PERSON: return iconPerson
    case DJI_AI_OBJECT_TYPE.CAR: return iconCar
    case DJI_AI_OBJECT_TYPE.BOAT: return iconBoat
    default: return iconPerson
  }
}

const clearAIDetection = () => {
  aiDetectionStatus.value.objects = []
  aiDetectionStatus.value.typeCounts = {
    [DJI_AI_OBJECT_TYPE.INVALID]: 0,
    [DJI_AI_OBJECT_TYPE.UNKNOWN]: 0,
    [DJI_AI_OBJECT_TYPE.PERSON]: 0,
    [DJI_AI_OBJECT_TYPE.CAR]: 0,
    [DJI_AI_OBJECT_TYPE.BOAT]: 0,
    [DJI_AI_OBJECT_TYPE.SMOKE]: 0,
  }
  if (aiContainerRef.value) {
    aiContainerRef.value.innerHTML = ''
  }
}

// 处理接收到的AI识别数据
const receiveAIData = (data: any) => {
  if (!aiDetectionStatus.value.enabled) return

  const objects: DJIAIObject2DBoxWithDistance[] = []
  const typeCounts: Record<number, number> = {
    [DJI_AI_OBJECT_TYPE.PERSON]: 0,
    [DJI_AI_OBJECT_TYPE.CAR]: 0,
    [DJI_AI_OBJECT_TYPE.BOAT]: 0,
    [DJI_AI_OBJECT_TYPE.SMOKE]: 0,
  }

  if (data && data.groups) {
    data.groups.forEach((group: any) => {
      if (group.type === 10) { // dji_ai_obj_2d_box_with_distance
        group.objects.forEach((obj: any) => {
          objects.push(obj)
          if (typeCounts[obj.type] !== undefined) {
            typeCounts[obj.type]++
          }
        })
      } else if (group.type === 1) { // 数量统计
        group.objects.forEach((obj: any) => {
          if (typeCounts[obj.type] !== undefined) {
            typeCounts[obj.type] += obj.count
          }
        })
      }
    })
  }

  aiDetectionStatus.value.objects = objects
  aiDetectionStatus.value.typeCounts = typeCounts as any
  aiDetectionStatus.value.lastUpdate = Date.now()
  
  updateAIDisplay()
}

// SEI数据解析相关函数
const startSEIParsing = () => {
  console.log('SEI数据解析已启动')
}

const stopSEIParsing = () => {
  console.log('SEI数据解析已停止')
  clearAIDetection()
}

// 激光测距状态
const laserRangingStatus = ref({
  enabled: false,
  "gimbal_pitch":0,
  "gimbal_roll":0,
  "gimbal_yaw":42.9025776828202,
  "measure_target_altitude":168.90000915527344,
  "measure_target_distance":0,
  "measure_target_error_state":1,
  "measure_target_latitude":45.722402842053214,
  "measure_target_longitude":126.62219203382533,
  "payload_index":"99-0-0",
  "thermal_current_palette_style":2,
  "thermal_gain_mode":2,
  "thermal_global_temperature_max":5.331414699554443,
  "thermal_global_temperature_min":-14.907171249389648,
  "thermal_isotherm_lower_limit":-20,
  "thermal_isotherm_state":0,
  "thermal_isotherm_upper_limit":150,
  "thermal_supported_palette_styles":[0,1,2,3,5,6,8,11,12,13],
  "zoom_factor":0.5678233438485805
})

// 激光打点状态
const laserPinPointStatus = ref({
  enabled: false
})

// 分屏直播状态
const splitScreenStatus = ref({
  enabled: false
})

// 分屏直播处理函数（仅红外模式支持，逻辑参考 PC 端）
const handleSplitScreen = async () => {
  if (cameraTypeIng.value !== 'ir') {
    ElMessage.warning('仅红外模式下支持分屏显示')
    return
  }

  const newSplitState = !splitScreenStatus.value.enabled

  try {
      const response = await DeviceApi.postSplitScreenSet({
        dockSn: props.dockSn || props.liveSn,
        payloadIndex: props.liveType || '99-0-0',
        enable: newSplitState
      })

      const resData = (response as any).data || response

      // 参考 PC 逻辑：无论接口是否成功，都切换前端状态
      splitScreenStatus.value.enabled = newSplitState
      ElMessage.success(splitScreenStatus.value.enabled ? '分屏开启成功' : '分屏已关闭')

      if (resData && resData.code !== 0) {
        console.warn('分屏接口返回非成功状态:', resData)
      }
   
  } catch (error) {
    console.error('分屏直播控制错误:', error)
    // 参考 PC 逻辑：忽略错误，不打断用户操作
  }
}

// 激光测距处理函数
const handleLaserRanging = async () => {
  try {
    //  todo 处理 ws 数据
    laserRangingStatus.value.enabled = !laserRangingStatus.value.enabled
    ElMessage.success(laserRangingStatus.value.enabled ? '激光测距已开启' : '激光测距已关闭')
    
  } catch (error) {
    console.error('激光测距控制错误:', error)
    ElMessage.error('激光测距控制失败')
  }
}

const handleLaserRangingStatusUpdate = (payload: any) => {
  if (!payload) return
  const current = laserRangingStatus.value as any
  Object.keys(current).forEach((key) => {
    if (key === 'enabled') return
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      current[key] = payload[key]
    }
  })
}

// 激光打点处理函数
const handleLaserPinPoint = async () => {
  try {
    const coordinates = [[
      laserRangingStatus.value.measure_target_longitude,
      laserRangingStatus.value.measure_target_latitude,
      laserRangingStatus.value.measure_target_altitude
    ]]

    const content = {
      type: 'Feature',
      properties: {
        color: '#2CA02C',
        clampToGround: true
      },
      geometry: {
        type: 'Point',
        coordinates: coordinates
      }
    }

    const requestParams: any = {
      elementName: `激光打点-${laserRangingStatus.value.measure_target_distance.toFixed(2)}m`,
      elementData: {
        element_source: 1,
        type: 0,
        content: content,
        resource: {
          type: 0,
          content: content
        }
      }
    };

    await WaylineFileApi.createElement(requestParams);
    // 添加 打点广播 使用 EventBus 触发
    EventBus.emit('addPinPoint', requestParams)

  } catch (error) {
    console.error('激光打点控制错误:', error)
    ElMessage.error('激光打点控制失败')
  }
}

// AI识别开启/关闭函数 - 真实API调用
const handleAIDetection = async () => {
  try {
    const on = aiDetectionStatus.value.enabled ? 0 : 1
    
    const response = await DeviceApi.postAIDetectionSet({
      on: on,
      dockSn: props.dockSn || props.liveSn
    }) as any
    
    if (response.code === 0) {
      aiDetectionStatus.value.enabled = !aiDetectionStatus.value.enabled
      if (aiDetectionStatus.value.enabled) {
        ElMessage.success('AI识别已开启')
        startSEIParsing()
      } else {
        ElMessage.info('AI识别已关闭')
        stopSEIParsing()
        clearAIDetection()
      }
    } else {
      ElMessage.error(`AI识别控制失败: ${response.message}`)
    }
  } catch (error) {
    console.error('AI识别控制错误:', error)
    ElMessage.error('AI识别控制失败，请检查网络连接')
  }
}

// AI目标跟随处理函数
const handleAITracking = async () => {
  try {
    if (aiTrackingStatus.value.enabled) {
      // 1. 先停止当前跟踪
      await DeviceApi.postAISpotlightZoomStop({
        dockSn: props.dockSn || props.liveSn
      })
      
      // 2. 关闭目标跟随模式
      const response = await DeviceApi.postAISpotlightZoomSet({
        on: 0,
        dockSn: props.dockSn || props.liveSn
      }) as any
      
      if (response.code === 0) {
        aiTrackingStatus.value.enabled = false
        aiTrackingStatus.value.trackingId = null
        ElMessage.success('AI目标跟随已关闭')
        updateAIDisplay() // 刷新显示以移除点击事件
      } else {
        ElMessage.error(`关闭AI目标跟随模式失败: ${response.message}`)
      }
    } else {
      // 开启目标跟随模式
      // 检查是否开启了AI识别，如果没有开启则尝试开启
      if (!aiDetectionStatus.value.enabled) {
        ElMessage.info('正在开启AI识别以支持目标跟随...')
        await handleAIDetection()
        if (!aiDetectionStatus.value.enabled) {
          return // 开启失败则返回
        }
      }

      const response = await DeviceApi.postAISpotlightZoomSet({
        on: 1,
        dockSn: props.dockSn || props.liveSn
      }) as any
      
      if (response.code === 0) {
        aiTrackingStatus.value.enabled = true
        ElMessage.success('AI目标跟随模式已开启，请在视频中点击目标进行跟随')
        updateAIDisplay() // 刷新显示以添加点击事件
      } else {
        ElMessage.error(`开启AI目标跟随失败: ${response.message}`)
      }
    }
  } catch (error) {
    console.error('AI目标跟随控制错误:', error)
    ElMessage.error('AI目标跟随控制失败')
  }
}

// 添加元素引用
const irItemTop = ref<HTMLElement | null>(null);
const irItemBottom = ref<HTMLElement | null>(null);

// 记录最后一次告警时间，用于控制告警间隔
const lastAlarmTime = ref(0);

// 标记是否正在处理告警，用于防止重复触发
const isProcessingAlarm = ref(false);

// 上次处理irInfo事件的时间戳，用于事件防抖
const lastIrInfoProcessTime = ref(0);
const IR_INFO_DEBOUNCE_TIME = 1000; // 防抖时间，单位毫秒

// 操作间隔函数
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 记录无人机当前位置信息
const currentLocation = ref({ longitude: 0, latitude: 0 });

// 监听无人机位置信息
const setUavLocation = (locationData: any) => {
  if (locationData && locationData.longitude && locationData.latitude) {
    currentLocation.value = {
      longitude: locationData.longitude,
      latitude: locationData.latitude
    };
  }
};

// 处理irInfo事件
const setIrInfo = async (payload:any)=>{
  
  // console.warn('payload ============>',payload)
  // 判断payload.value或payload.uavInfo是否含有irMeteringData属性
  if (payload && payload.hasOwnProperty('irMeteringData')) {
    // 提取irMeteringData
    const  { irMeteringData }  = payload
    // console.warn('irMeteringData ============>',irMeteringData)
    // 记录位置信息（如果payload中包含）
    if (payload.longitude && payload.latitude) {
      setUavLocation(payload);
    }
    
    // 更新最高温度和位置
    if (irMeteringData.maxTemperaturePoint) {
      const { temperature, x, y } = irMeteringData.maxTemperaturePoint;
      irTempMax.value = Math.round(temperature * 100) / 100; // 保留两位小数
      
      // 更新ir-item-top的位置
      if (irItemTop.value) {
        irItemTop.value.style.top = `${y * 100}%`;
        irItemTop.value.style.left = `${x * 100}%`;
      }
      
      // 检查是否超过告警温度阈值，并且满足告警间隔
      const now = Date.now();
      const intervalMs = warningConfig.value.interval * 1000;
      // 先尝试获取处理锁，再检查其他条件
      if (!isProcessingAlarm.value) {
        // console.warn('处理温度异常告警')
        try {
          // 只有当温度超过阈值并且满足时间间隔时才执行告警逻辑
          if (cameraTypeIng.value == 'ir' && 
              warningConfig.value.itMode && 
              liveTypeList.includes(props.liveType) && 
              irTempMax.value > warningConfig.value.irTemp && 
              (now - lastAlarmTime.value > intervalMs || lastAlarmTime.value === 0)) {
            // 更新最后一次告警时间
            lastAlarmTime.value = now;

            ElMessage.error("识别到异常温度");
            console.warn('温度告警触发：', irTempMax.value, '°C，当前位置：', currentLocation.value);
            
            // 记录当前经纬度
            recordAlarmLocation(currentLocation.value, irTempMax.value);

            // 触发悬停操作，悬停时间为recordTime + 2秒
            const hoverDuration = warningConfig.value.recordTime + 5;
            console.warn('触发悬停操作，悬停时间：', hoverDuration, '秒');
            // 通过EventBus发送悬停事件给FlightCompass组件
            EventBus.emit('trigger-pause-mission', hoverDuration);

            await sleep(2 * 3000);

            // 根据配置执行拍照操作
            if (warningConfig.value.isTakePhoto) {
              triggerTakePhoto();
            }

            isProcessingAlarm.value = true;

            // 告警告警数据
            const total = {
              taskId: props.taskId,
              irTempMax: irTempMax.value,
              irTemp: warningConfig.value.irTemp,
              longitude:currentLocation.value.longitude,
              latitude:currentLocation.value.latitude,
              photoUrl:'', // 获取照片的路径 triggerTakePhoto
              videoUrl:'', // 获取视频的路径 triggerRecording
              baiduUrl: `http://api.map.baidu.com/marker?location=${currentLocation.value.latitude},${currentLocation.value.longitude}&title=异常温度告警&output=html&coord_type=wgs84`,
              locationUrl: `https://uri.amap.com/marker?position=${currentLocation.value.longitude},${currentLocation.value.latitude}&name=异常温度告警&coordinate=wgs84&callnative=0`,
              jsonData: irMeteringData,
              
            };
            // 上报异常信息
            const res = await DeviceApi.postWarningInfo(total);
            console.warn('上报异常信息',res);

            ElNotification({
              title: '识别到异常温度',
              message: `温度过高，请及时处理！当前温度：${irTempMax.value}°C， 当前位置：经度${currentLocation.value.longitude}，纬度${currentLocation.value.latitude}`,
              type: 'warning',
              duration: 10000,
            })

            // 添加操作间隔
            await sleep(2 * 3000);

            // 根据配置执行录像操作
            if (warningConfig.value.isRecord) {
              triggerRecording(warningConfig.value.recordTime);
            }
            
            // 等待悬停结束后恢复任务
            await sleep(hoverDuration * 1000);
            EventBus.emit('trigger-resume-mission');
            
          }
        }
         catch (error) {
          console.error('处理温度告警时发生错误：', error);
        } 
        finally {
          // 无论成功失败，最后都要重置处理标志
          isProcessingAlarm.value = false;
          // console.warn('悬停结束，恢复任务');
          
        }
      }
      
    }
    
    // 更新最低温度和位置
    if (irMeteringData.minTemperaturePoint) {
      const { temperature, x, y } = irMeteringData.minTemperaturePoint;
      irTempMin.value = Math.round(temperature * 100) / 100; // 保留两位小数
      
      // 更新ir-item-bottom的位置
      if (irItemBottom.value) {
        irItemBottom.value.style.top = `${y * 100}%`;
        irItemBottom.value.style.left = `${x * 100}%`;
      }
    }
  }
  
};

// 处理红外报警状态
const handleIrMode = async (payload:any)=>{ 
  console.log('handleIrMode 返航状态',payload)
  if(payload){
    //如果飞机返航，关闭告警
    warningConfig.value.itMode = false;
    console.log('handleIrMode 返航状态 关闭告警',warningConfig.value.itMode)
  }else{
    warningConfig.value.itMode = true;
  }
};

// 记录告警位置信息
const recordAlarmLocation = (location: {longitude: number, latitude: number}, temperature: number) => {
  // 这里可以实现记录经纬度的逻辑，比如发送到服务器或本地存储
  console.log('记录告警位置：', location, '温度：', temperature, '°C');
  // 实际应用中可以调用API保存这些信息
};

// 触发拍照操作
const triggerTakePhoto = () => {
  // console.log('触发拍照操作');
  // 通过EventBus发送拍照事件给FlightCompass组件
  EventBus.emit('trigger-take-photo');
};

// 触发录像操作
const triggerRecording = (recordTime: number) => {
  // console.log('触发录像操作，时长：', recordTime, '秒');
  // 通过EventBus发送开始录像事件给FlightCompass组件
  EventBus.emit('trigger-start-recording', recordTime);
};

const handleIrTemp = ()=>{
  warningConfig.value.itMode = !warningConfig.value.itMode ;
}


// 修改 onMounted 部分
onMounted(async () => {
  console.error('onMounted========>', props.liveType, props.liveSn );
  // 先关闭当前直播流
  await handleStop();
  // 再开启新的直播流
  await handleStart();
  // 初始化视频播放器
  await initVideo();
  // 添加鼠标滚轮事件监听
  containerRef.value?.addEventListener("wheel", handleWheel);

  if (props.liveType == "99-0-0" || props.liveType == "98-0-0") {
    containerRef.value = document.getElementById("live-full-picture") as HTMLElement;
    containerRef.value?.addEventListener("dblclick", handleMouseMove);
    containerRef.value?.addEventListener("wheel", handleWheel);
    // 鼠标中键滚轮 进行缩放
  }
  onShowCameraAimPopover();

  EventBus.on('cameraType', setCameraType );

  // 添加防抖处理的irInfo事件监听器
  EventBus.on('irInfo', async (payload) => {
    // console.log('irInfo', payload);
    const now = Date.now();
    // 如果距离上次处理时间小于防抖时间，则忽略
    if (now - lastIrInfoProcessTime.value < IR_INFO_DEBOUNCE_TIME) {
      return;
    }

    if (isProcessingAlarm.value) {
      return;
    }
    
    lastIrInfoProcessTime.value = now;
    await setIrInfo(payload);
  });

  // 监听返航指令
  EventBus.on('return-home', handleIrMode);

  // 监听激光测距状态变化
  EventBus.on('laserRangingStatus', (payload) => {
    // console.log('laserRangingStatus', payload);
    // 处理激光测距状态更新
    handleLaserRangingStatusUpdate(payload);
  });



  // 监听 scale 变化，更新 AI 显示
  watch(
    () => props.scale,
    () => {
      if (aiDetectionStatus.value.enabled) {
        updateAIDisplay()
      }
    }
  )

  // 监听 liveSn 和 liveType 变化，重新初始化播放器
  watch(
    () => [props.liveSn, props.liveType],
    ([newSn, newType], [oldSn, oldType]) => {
      if (newSn && newSn !== oldSn || newType && newType !== oldType) {
        console.log('直播参数变化，重新初始化播放器:', { newSn, newType });
        nextTick(() => {
          closePlayer();
          isLoading.value = true;
          setTimeout(() => {
            initVideo();
          }, 300);
        });
      }
    },
    { immediate: false }
  );

});

onUnmounted(async () => {
  await handleStop();
  if (props.liveType == "99-0-0" || props.liveType == "98-0-0") {
    containerRef.value?.removeEventListener("dblclick", handleMouseMove);
    containerRef.value?.removeEventListener("wheel", handleWheel);
  }
  EventBus.off('cameraType');
  EventBus.off('irInfo');
  EventBus.off('return-home');
  EventBus.off('laserRangingStatus');
  
  // 清理AI识别资源
  if (aiTrackingStatus.value.enabled) {
    try {
      await DeviceApi.postAISpotlightZoomStop({
        dockSn: props.dockSn || props.liveSn
      })
      await DeviceApi.postAISpotlightZoomSet({
        on: 0,
        dockSn: props.dockSn || props.liveSn
      })
    } catch (e) {
      console.error('清理AI跟随失败:', e)
    }
  }
  stopSEIParsing()
  clearAIDetection()
  // 清理视频重试
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
});
</script>

<style scoped lang="less">
.live-bar-one {
  height: 100%;
  position: relative;
  width: 100%;

  // AI识别容器样式
  .ai-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 350;
  }

  // AI控制面板样式
  .ai-control-panel {
    position: absolute;
    bottom: calc(45px * v-bind(scaleFactor)); /* 移动到底部并留在 tool-bar 上方 */
    left: calc(5px * v-bind(scaleFactor)); /* 移动到左下角 */
    background: rgba(0, 0, 0, 0.5);
    border-radius: calc(4px * v-bind(scaleFactor));
    padding: calc(5px * v-bind(scaleFactor));
    z-index: 1200; /* 确保在 tool-bar (1100) 之上 */

    .ai-stats {
      display: flex;
      gap: calc(8px * v-bind(scaleFactor));

      .ai-stat-item {
        display: flex;
        align-items: center;
        gap: calc(4px * v-bind(scaleFactor));
        padding: calc(6px * v-bind(scaleFactor)) calc(8px * v-bind(scaleFactor));
        border-radius: calc(4px * v-bind(scaleFactor));
        background: rgba(255, 255, 255, 0.1);
        cursor: pointer;
        transition: all 0.3s ease;

        &.active {
          background: rgba(255, 255, 255, 0.3);

          .ai-count {
            color: #79b897; /* 绿色文字 */
            font-weight: bold;
          }
        }

        &:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .ai-icon {
          width: calc(16px * v-bind(scaleFactor));
          height: calc(16px * v-bind(scaleFactor));
          /* 绿色滤镜: #79b897 */
          filter: invert(65%) sepia(21%) saturate(543%) hue-rotate(101deg) brightness(92%) contrast(89%);
        }

        .ai-count {
          color: #79b897; /* 绿色文字 */
          font-size: calc(14px * v-bind(scaleFactor));
          font-weight: bolder;
        }

        // 烟类型特殊样式
        &.ai-smoke-item {
          background: rgba(241, 196, 15, 0.2);
          border: 1px solid rgba(241, 196, 15, 0.3);

          &.active {
            background: rgba(241, 196, 15, 0.4);
            border-color: #f1c40f;

            .ai-count {
              color: #f1c40f;
            }
          }

          &:hover {
            background: rgba(241, 196, 15, 0.3);
          }

          .ai-icon-text {
            color: #f1c40f;
            font-size: calc(14px * v-bind(scaleFactor));
            font-weight: bold;
            width: calc(16px * v-bind(scaleFactor));
            height: calc(16px * v-bind(scaleFactor));
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ai-count {
            color: #f1c40f;
          }
        }
      }
    }
  }

  // 烟类型框选样式
  .ai-smoke-box {
    animation: smokeBoxPulse 2s infinite;

    .ai-smoke-label {
      animation: smokeLabelPulse 2s infinite;
    }
  }

  @keyframes smokeBoxPulse {
    0% {
      box-shadow: 0 0 8px rgba(241, 196, 15, 0.5), inset 0 0 8px rgba(241, 196, 15, 0.2);
    }
    50% {
      box-shadow: 0 0 16px rgba(241, 196, 15, 0.8), inset 0 0 16px rgba(241, 196, 15, 0.4);
    }
    100% {
      box-shadow: 0 0 8px rgba(241, 196, 15, 0.5), inset 0 0 8px rgba(241, 196, 15, 0.2);
    }
  }

  @keyframes smokeLabelPulse {
    0% {
      box-shadow: 0 0 4px rgba(241, 196, 15, 0.5);
    }
    50% {
      box-shadow: 0 0 8px rgba(241, 196, 15, 0.8);
    }
    100% {
      box-shadow: 0 0 4px rgba(241, 196, 15, 0.5);
    }
  }

  // AI识别标记样式
        .ai-marker {
          animation: aiMarkerPulse 2s infinite;
          
          &.ai-state-TRACKED {
            animation: aiMarkerPulse 1s infinite;
          }
          
          &.ai-state-LOST {
            opacity: 0.5;
            img {
              opacity: 0.5;
            }
          }
          
          &.ai-state-REDETECTED {
            animation: aiMarkerHighlight 0.5s ease-in-out 3;
          }
          
          &.ai-state-NOT_CONFIDENT {
            img {
              filter: brightness(0) saturate(100%) invert(53%) sepia(98%) saturate(384%) hue-rotate(110deg) brightness(97%) contrast(91%) opacity(0.7) !important;
            }
          }

          &.is-tracking {
            animation: aiMarkerTracked 1s infinite;
            filter: drop-shadow(0 0 8px #ff6b6b) !important;
            z-index: 100 !important;

            img {
              filter: brightness(0) saturate(100%) invert(37%) sepia(93%) saturate(3015%) hue-rotate(338deg) brightness(101%) contrast(101%) !important;
            }

            .ai-distance-label {
              color: #ff6b6b !important;
              border-color: rgba(255, 107, 107, 0.5) !important;
              background: rgba(0, 0, 0, 0.8) !important;
            }
          }
        }
        
        .ai-distance-label {
          transition: all 0.3s ease;
        }
      
      @keyframes aiMarkerTracked {
        0% { transform: translate(-50%, -100%) scale(1); }
        50% { transform: translate(-50%, -100%) scale(1.2); }
        100% { transform: translate(-50%, -100%) scale(1); }
      }

      @keyframes aiMarkerPulse {
        0% { transform: translate(-50%, -100%) scale(1); }
        50% { transform: translate(-50%, -100%) scale(1.1); }
        100% { transform: translate(-50%, -100%) scale(1); }
      }
      
      @keyframes aiMarkerHighlight {
        0% { filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.8)) brightness(1); }
        50% { filter: drop-shadow(0 2px 8px rgba(255, 255, 255, 0.5)) brightness(1.3); }
        100% { filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.8)) brightness(1); }
      }

  // z-index: 10;
  // left: calc(30% + 250px);
  // padding-top: 120px;
  // top: 280px;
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

  // .child-element:hover {
  //   border: 4px solid #f7ce7b;
  // }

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
  // transform: scale(10);
  // transform-origin: right bottom;
 
}

// 直播控制按钮样式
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
    padding: calc(4px * v-bind(scaleFactor)) calc(6px * v-bind(scaleFactor));
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
      transform: translateY(calc(-1px * v-bind(scaleFactor)));
    }
    
    &:active {
      transform: translateY(0);
    }
    
    &.ai-active {
      background-color: rgba(255, 107, 107, 0.8);
      box-shadow: 0 0 0 calc(2px * v-bind(scaleFactor)) rgba(255, 107, 107, 0.5);
    }
    
    .control-icon {
      width: calc(16px * v-bind(scaleFactor));
      height: calc(16px * v-bind(scaleFactor));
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

// 页面铺满父元素样式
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

// ir-container 绝对定位样式
.ir-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 105;
}
.ir-item { 
  display: flex;
  align-items: center;
  gap: 20px;
  border-radius: 20px;
}

// ir-item-top 和 ir-item-bottom 绝对定位样式
.ir-item-top {
  position: absolute;
  top: 0;
  left: 0;
  // background: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 10px 20px;
  border-radius: 10px;
 
}

.ir-item-bottom {
  position: absolute;
  top: 0;
  left: 0;
  // background: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 10px 20px;
  border-radius: 10px;
}

.ir-label {
  font-size: 24px;
  margin-bottom: 5px;
}

.ir-value {
  font-size: 36px;
  font-weight: bold;
}

// 温度圆形样式
.temp-circle {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  border: 4px solid white;
  font-size: 32px;
  font-weight: bold;
}

.temp-circle-red {
  background-color: red;
  color: white;
}

.temp-circle-blue {
  background-color: #409eff;
  color: white;
}

// 底部工具栏样式
.bottom-toolbar {
  width: 100%;
  box-sizing: border-box;
  position: absolute;
  bottom: 0;
  z-index: 1100;
  display: flex;
  gap: 40px;
  padding: 20px;
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}


// 工具栏项样式
.toolbar-item {
  position: relative;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  // border: 2px solid #4f4f4f;
  border-radius: 8px;
  transition: all 0.3s ease;
  padding: 20px;
  background-color: rgba(128, 128, 128, 0.3); /* 灰色背景 */
}


// 选中状态样式 - 使用itMode变量
.toolbar-item.selected {
  border: 2px solid #79b897; /* 绿色边框 */
  background-color: rgba(121, 184, 151, 0.3);
}

// 测温按钮样式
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

// 测温按钮悬停效果
.toolbar-item .el-button:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

// 底部状态栏样式
.bottom-status {
  position: absolute;
  bottom: 160px;
  left: 20px;
  z-index: 110;
  // padding: 10px 20px;
  // background-color: rgba(0, 0, 0, 0.7);
  border-radius: 8px;
}


.ir-status {
  display: flex;
  align-items: center;
  gap: 15px;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 10px 20px;
  border-radius: 10px;
}

.ir-status .ir-label {
  font-size: 16px;
  color: #d1d5db;
  margin-bottom: 0;
}

.ir-status .ir-value {
  font-size: 44px;
  color: #fff;
  font-weight: bold;
  text-shadow: 6px 6px 6px rgba(0, 0, 0, 1);
}

/* 温度告警动画效果 */
@keyframes tempAlarm {
  0%, 100% { background-color: rgba(0, 0, 0, 0.5); }
  50% { background-color: rgba(220, 38, 38, 0.7); }
}

.temp-alarm-animation {
    animation: tempAlarm 1s infinite;
  }

  .laser-ranging-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 100; // 在相机操作层 z-index (200) 之下
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .laser-target {
    position: relative;
    width: 100px;
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;

    .target-icon {
      width: 100%;
      height: 100%;
      object-fit: contain;
      transform: rotate(45deg);
    }

    .distance-value {
      position: absolute;
      bottom: -30%;
      right: -140%;
      background: rgba(0, 0, 0, 0.2);
      color: #00ee8b; // 绿色文字通常表示测距
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 24px;
      font-weight: bold;
      backdrop-filter: blur(4px);
      border: 1px solid rgba(0, 238, 139, 0.3);
      white-space: nowrap;
    }
  }
</style>
