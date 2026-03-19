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
          <!-- <ZoomBar 
          v-if="props.liveType == '99-0-0' || props.liveType == '98-0-0'"
          :zoom="zoom" class="zoom-bar" :camera-type="cameraTypeIng" @update:zoom="handleZoomUpdate" @update:zoom-ir="handleZoomUpdateForIr"    /> -->

          <div v-if="props.liveType != '176-0-0'"> 
           <!-- v-if="props.liveType == '99-0-0' || props.liveType == '98-0-0'" -->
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
          <!-- 底部 状态栏 cameraTypeIng == 'ir' && -->
            <div class="bottom-status" v-if="cameraTypeIng == 'ir' &&  warningConfig.itMode"> 
              <!-- 红外测温 告警状态 -->
              <div class="ir-status" :class="{ 'temp-alarm-animation': irTempMax > warningConfig.irTemp }">
                <div class="ir-label"><img :src="iconWarning" alt="" /></div>
                <div class="ir-value">{{warningConfig.irTemp}} °C</div>
              </div>
            </div>
          <!-- 底部工具栏 -->
            <div class="bottom-toolbar" v-if="cameraTypeIng == 'ir'" >
              <div  class="toolbar-item" >
                <img  width="80px" height="80px" :src="warningConfig.itMode? iconIr1 : iconIr" alt=""  @click="handleIrTemp"/>
              </div>
            </div>
          </div>
        </template>

        <!-- 机场直播源 -->
          <!-- 直播操作按钮 -->
          <div class="live-control-buttons">
            <el-tooltip content="全屏直播" placement="bottom">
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
            <!-- <el-tooltip content="摄像头切换" placement="bottom" v-if="props.liveType == '165-0-7'">
              <div 
                class="control-div" 
                @click="handleSwitchCamera"
              >
                <component :is="Switch" class="control-icon" />
              </div>
            </el-tooltip> -->
     
           
          </div>

          <div
            ref="containerRef"
            v-if="props.liveType == '99-0-0' || props.liveType == '98-0-0'"
            id="live-full-picture"
            class="live-full-picture"
          ></div>
       
        <!-- <video playsinline="" id="device_3358135b-1076-4b51-83e8-2f4b2d2caf15" style="width: 100%; height: 100%; object-fit: contain;"></video> -->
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
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from "vue";
import { ElNotification, ElMessage } from 'element-plus'
import { useRouter, onBeforeRouteLeave } from "vue-router";


import { VideoCamera, Refresh, FullScreen, Switch, SwitchButton, Open } from "@element-plus/icons-vue";
import { DeviceApi } from "@/api/tongbei/device";
import { DeviceSendCmdApi } from "@/api/device-cmd";
import { ZLMRTCClient } from "@/utils/ZLMRTCClientOld.js";
import { DeviceCmd } from "@/types/device-cmd";
import ZoomBar from "@/views/tongbei/screen/UAV/componts/mobile/ZoomBar.vue";
import EventBus from '@/event-bus';
import iconIr from "@/assets/imgs/images/icon-ir.png"; // 红外测温
import iconIr1 from "@/assets/imgs/images/icon-ir1.png"; // 红外测温 选中 
import iconWarning from "@/assets/imgs/images/icon-warning.png"; // 红外告警


defineOptions({ name: "LiveBarOne" });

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
    default: "screen",
  },
  taskId: {
    type: Number,
    default: 0,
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

// 直播控制按钮处理函数
const handleRefreshLive = () => {
  ElMessage.success('刷新直播中...');
  closePlayer();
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
  DeviceSendCmdApi.positionChange({
    "video_id": `${props.liveSn}/${props.liveType}/normal-0`,
    "camera_position": camera_position.value === 1 ? 0 : 1  // 1 外 0 内
  }).then((response: any) => {
    camera_position.value = camera_position.value === 1 ? 0 : 1;
    ElMessage.success('机场摄像头切换成功');
  }).catch((error: any) => {
    console.log('摄像头切换失败:', error);
    ElMessage.error('摄像头切换失败');
  });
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
    
    const response: any = await DeviceSendCmdApi.postSendCmd({ 
      dock_sn: props.dockSn || props.liveSn, 
      device_cmd: cmd 
    });
    
    if (response.data?.code === 0) {
      supplementLightStatus.value = !supplementLightStatus.value;
      ElMessage.success(supplementLightStatus.value ? '补光灯已开启' : '补光灯已关闭');
    } else {
      ElMessage.error(`补光灯控制失败: ${response.data?.message || '未知错误'}`);
    }
  } catch (error) {
    console.log('补光灯控制错误:', error);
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

const isLoading = ref(true);

// WebRTC 连接重试相关变量
const webRTCRetryCount = ref(0);
const webRTCMaxRetries = 5;
const webRTCRetryDelay = 2000;
const isReconnecting = ref(false);


const initVideo = () => {
  if (!props.liveSn) return;
  
  // 定义重试次数和间隔
  const MAX_RETRIES = 10;
  const RETRY_INTERVAL = 3000; // 3秒
  let retryCount = 0;
  
  const tryInitializeVideo = () => {
    const videoDom = videoRef.value;
    
    if (!videoDom) {
      if (retryCount < MAX_RETRIES) {
        console.log(`重试初始化视频，尝试次数：${retryCount}`);
        retryCount++;
        setTimeout(tryInitializeVideo, RETRY_INTERVAL);
      }
      return;
    }
  
    // 视频元素已找到，继续初始化播放器...
    console.log("播放器", player);
    closePlayer();
    let zlmsdpUrl = `${import.meta.env.VITE_RTC_URL}/webrtc?app=live&stream=${props.liveSn}-${props.liveType}&type=play`
    console.log("zlmsdpUrl====>", zlmsdpUrl);
    player.value = new (ZLMRTCClient as any).Endpoint({
      element: videoDom, // TML视频元素的ID或引用，用于显示接收到的远程媒体流。通常是一个<video>元素
      debug: false, // 指定是否启用调试模式。如果启用，则会输出调试日志，有助于问题的排查和调试。
      zlmsdpUrl: zlmsdpUrl, //这是一个URL，指向用于SDP（会话描述协议）消息交换的服务器。在WebRTC通信中，SDP消息用于协商媒体流的参数，如编解码器、IP地址和端口等。
      // zlmsdpUrl: `http://202.118.219.82:8080/index/api/webrtc?app=live&stream=${props.liveSn}-${props.liveType}&type=play`, //这是一个URL，指向用于SDP（会话描述协议）消息交换的服务器。在WebRTC通信中，SDP消息用于协商媒体流的参数，如编解码器、IP地址和端口等。
      simulecast: false, //指定是否启用多路复用（Simulcast）。多路复用允许同时发送多个分辨率和比特率的视频流，以便客户端可以根据其网络条件和能力选择合适的流。
      useCamera: false, //指定是否使用摄像头作为视频源。如果为false，可能需要使用屏幕共享或其他视频源。
      audioEnable: true, //指定是否启用音频流。
      videoEnable: true, //指定是否启用视频流。
      recvOnly: true, //指定是否仅接收媒体流（即作为接收端）。如果为true，则不会发送本地媒体流到远端。
      usedatachannel: false, //指定是否使用数据通道（DataChannel）。数据通道允许在WebRTC连接上直接发送和接收任意数据。
      // resolution: {
      // 	w: 600,
      // 	h: 340,
      // },// 一个对象，指定期望的视频分辨率。包含w（宽度）和h（高度）属性。如果这两个值非零，则用于设置视频流的分辨率。
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ICE_CANDIDATE_ERROR, function (e) {
      // ICE 协商出错
      console.log("zml ICE 协商出错:", e);
      handleWebRTCError('ICE协商失败', e);
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_REMOTE_STREAMS, function (e) {
      //获取到了远端流，尝试自动播放
      console.log("zml 获取到了远端流，尝试自动播放 ===============", e.streams, videoDom);
      // 重置重试计数器
      webRTCRetryCount.value = 0;
      isReconnecting.value = false;
      // 直接调用播放（支持静音自动播放策略）
      isLoading.value = false;
      videoDom.play().catch((error) => {
        console.log("zml 自动播放失败，可能需要用户交互触发:", error);
      });
    });
    
    player.value.on((ZLMRTCClient as any).Events.WEBRTC_OFFER_ANWSER_EXCHANGE_FAILED, function (e) {
      // offer anwser 交换失败
      console.log("zml offer anwser 交换失败:", e);
      handleWebRTCError('SDP交换失败', e);
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_LOCAL_STREAM, function (e) {
      // 获取到了本地流
      console.log("zml 获取到了本地流", e);
    });

    player.value.on((ZLMRTCClient as any).Events.CAPTURE_STREAM_FAILED, function (e) {
      // 获取本地流失败
      console.log("zml 获取本地流失败", e);
      handleWebRTCError('获取本地流失败', e);
    });

    player.value.on(
      (ZLMRTCClient as any).Events.WEBRTC_ON_CONNECTION_STATE_CHANGE,
      function (state) {
        // RTC 状态变化 ,详情参考 https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/connectionState
        console.log("zml 当前状态==>", state);
        
        // 处理连接失败状态
        if (state === 'failed' || state === 'disconnected') {
          console.log(`zml 连接状态异常: ${state}`);
          handleWebRTCError(`连接${state === 'failed' ? '失败' : '断开'}`, { state });
        }
      }
    );

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_OPEN, function (event) {
      console.log("zml rtc datachannel 打开 :", event);
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_MSG, function (event) {
      console.log("zml rtc datachannel 消息 :", event.data);
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_ERR, function (event) {
      console.log("zml rtc datachannel 错误 :", event);
    });

    player.value.on((ZLMRTCClient as any).Events.WEBRTC_ON_DATA_CHANNEL_CLOSE, function (event) {
      console.log("zml rtc datachannel 关闭 :", event);
    });
  };

  // 开始尝试初始化视频
  tryInitializeVideo();
};

// 处理 WebRTC 错误并尝试重连
const handleWebRTCError = async (errorMsg: string, error: any) => {
  console.log(`WebRTC错误: ${errorMsg}`, error);
  
  // 检查是否是流不存在错误
  if (error?.code === -400 && error?.msg === 'stream not found') {
    console.warn('流不存在，可能是直播流还未启动或已停止');
    await handleStart();
    // 显示错误提示
    console.warn({
      message: '直播流暂不可用，正在尝试重新连接...',
      duration: 3000
    });
    
    // 尝试重新连接
    if (!isReconnecting.value && webRTCRetryCount.value < webRTCMaxRetries) {
      isReconnecting.value = true;
      webRTCRetryCount.value++;
      
      console.log(`尝试重新连接 (${webRTCRetryCount.value}/${webRTCMaxRetries})...`);
      
      setTimeout(() => {
        console.log('开始重新初始化视频...');
        closePlayer();
        initVideo();
      }, webRTCRetryDelay);
    } else if (webRTCRetryCount.value >= webRTCMaxRetries) {
      console.log('已达到最大重试次数，停止重连');
      // ElMessage.error('直播连接失败，请检查网络或稍后重试');
      isReconnecting.value = false;
    }
  } else {
    // 其他类型的错误
    // ElMessage.error(`${errorMsg}，请检查网络连接`);
  }
};

//关闭流
const closePlayer = () => {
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
    console.log("onCameraAimConfirm 参数 error");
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
    });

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
    console.log("zoom 参数 error");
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
    });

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
          console.log('处理温度告警时发生错误：', error);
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
  console.log('onMounted========>', props.liveType, props.liveSn );
  await handleStop();
  await handleStart();
  await initVideo();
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
});
</script>

<style scoped lang="less">
.live-bar-one {
  height: 100%;
  position: relative;
  width: 100%;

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

// 宫格布局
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
  position: absolute;
  bottom: 20px;
  left: 20px;
  z-index: 1100;
  display: flex;
  gap: 15px;
  padding: 20px;
  background-color: rgba(0, 0, 0, 0.7);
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
  // background-color: rgba(255, 255, 255, 0.1);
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
</style>


