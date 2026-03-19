<template>
  <div class="flight-controller">
    <div class="controller-container">
      <!-- 左侧 QWEASD 控制按钮 -->
      <div class="controller-area controller-horizontal">
        <div class="hotkeys-card">
          <div class="hotkey-item">
            <span class="uranus-icon">
              <el-icon><RefreshLeft /></el-icon>
            </span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_Q)"
              @onmouseup="onMouseUp"
              >Q</span
            >
          </div>
          <div class="hotkey-item">
            <span class="uranus-icon"
              ><el-icon><ArrowUp /></el-icon
            ></span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_W)"
              @onmouseup="onMouseUp"
              >W</span
            >
          </div>
          <div class="hotkey-item">
            <span class="uranus-icon" style="transform: scaleX(-1)"
              ><el-icon><RefreshLeft /></el-icon
            ></span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_E)"
              @onmouseup="onMouseUp"
              >E</span
            >
          </div>
        </div>

        <div class="hotkeys-card bottom">
          <div class="hotkey-item">
            <span class="uranus-icon" style="transform: rotate(-90deg)"
              ><el-icon><ArrowUp /></el-icon
            ></span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_A)"
              @onmouseup="onMouseUp"
              >A</span
            >
          </div>
          <div class="hotkey-item">
            <span class="uranus-icon" style="transform: rotate(180deg)"
              ><el-icon><ArrowUp /></el-icon
            ></span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_S)"
              @onmouseup="onMouseUp"
              >S</span
            >
          </div>
          <div class="hotkey-item">
            <span class="uranus-icon" style="transform: rotate(90deg)"
              ><el-icon><ArrowUp /></el-icon
            ></span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_D)"
              @onmouseup="onMouseUp"
              >D</span
            >
          </div>
        </div>
      </div>

      <!-- 中间罗盘 -->
      <div class="compass-container">
        <CampassPC />
      </div>

      <!-- 右侧 CE 控制按钮 -->
      <div class="controller-area controller-vertical">
        <div class="hotkeys-card">
          <div class="hotkey-item">
            <span class="uranus-icon"
              ><el-icon><ArrowUpBold /></el-icon
            ></span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_C)"
              @onmouseup="onMouseUp"
              >C</span
            >
          </div>
        </div>
        <div class="hotkeys-card bottom">
          <div class="hotkey-item">
            <span class="uranus-icon"
              ><el-icon><ArrowDownBold /></el-icon
            ></span>
            <span
              class="hotkey-button"
              @mousedown="onMouseDown(KeyCode.KEY_E)"
              @onmouseup="onMouseUp"
              >E</span
            >
          </div>
        </div>
      </div>
    </div>

    <!-- 速度和高度显示 -->
    <div class="info-display">
      <div class="speed-text text-wrapper map-text-shadow">
        <div  class="main-text">
          <span v-if="!flightController" class="main-status">{{modeCode}} </span>
          <span v-else class="main-status">虚拟飞行中</span>
        </div>
      </div>
      <div class="text-wrapper map-text-shadow height-text">
        <div class="main-text">
          <span class="main-number">{{ ALT }}</span>
          <div class="main-unit"><span>ALT</span><span>m</span></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import svg_compass from "@/assets/svgs/compass.svg";
import {
  reactive,
  ref,
  watch,
  computed,
  onMounted,
  onUnmounted,
  watchEffect,
} from "vue";
import { ElMessage } from "element-plus";
import { useMessage } from "@/hooks/web/useMessage";
const message = useMessage(); // 消息弹窗
import {
  PayloadInfo,
  DeviceInfoType,
  ControlSource,
  DeviceOsdCamera,
  DrcStateEnum,
} from "@/types/device";
import { useDockStore } from "@/store/modules/dock/useDockStore";
// import { postDrcEnter, postDrcExit } from '@/api/drc'
import { DeviceApi } from "@/api/tongbei/device";
import { useMqtt, DeviceTopicInfo } from "@/components/g-map/use-mqtt";
import {
  VideoPause,
  RefreshLeft,
  RefreshRight,
  ArrowUpBold,
  ArrowDownBold,
  ArrowLeftBold,
  ArrowRightBold,
  ArrowUp,
  ArrowDown,
  CaretTop,
  CaretBottom,
} from "@element-plus/icons-vue";
import { useManualControl, KeyCode } from "@/components/g-map/use-manual-control";
import { usePayloadControl } from "@/components/g-map/use-payload-control";
import {
  CameraMode,
  CameraType,
  CameraTypeOptions,
  ZoomCameraTypeOptions,
  CameraListItem,
} from "@/types/live-stream";
import { useDroneControlWsEvent } from "@/components/g-map/use-drone-control-ws-event";
import { useDroneControlMqttEvent } from "@/components/g-map/use-drone-control-mqtt-event";
import {
  postFlightAuth,
  LostControlActionInCommandFLight,
  WaylineLostControlActionInCommandFlight,
  ERthMode,
  ECommanderModeLostAction,
  ECommanderFlightMode,
} from "@/api/drone-control/drone";
import { useDroneControl } from "@/components/g-map/use-drone-control";
import {
  GimbalResetMode,
  GimbalResetModeOptions,
  LostControlActionInCommandFLightOptions,
  WaylineLostControlActionInCommandFlightOptions,
  RthModeInCommandFlightOptions,
  CommanderModeLostActionInCommandFlightOptions,
  CommanderFlightModeInCommandFlightOptions,
} from "@/types/drone-control";
import DroneControlPopover from "@/components/g-map/DroneControlPopover.vue";
import DroneControlInfoPanel from "@/components/g-map/DroneControlInfoPanel.vue";
import CampassPC from "./CampassPC.vue";
import EventBus from "@/event-bus";

const props = defineProps<{
  sn: string;
  deviceInfo: DeviceInfoType;
  payloads: null | PayloadInfo[];
}>();

const dockStore = useDockStore();
const clientId = computed(() => {
  return dockStore.clientId;
});

const { flyToPoint, stopFlyToPoint, takeoffToPoint } = useDroneControl();
const MAX_SPEED = 14;

const flyToPointPopoverData = reactive({
  visible: false,
  loading: false,
  latitude: null as null | number,
  longitude: null as null | number,
  height: null as null | number,
  maxSpeed: MAX_SPEED,
});

function onShowFlyToPopover() {
  flyToPointPopoverData.visible = !flyToPointPopoverData.visible;
  flyToPointPopoverData.loading = false;
  flyToPointPopoverData.latitude = null;
  flyToPointPopoverData.longitude = null;
  flyToPointPopoverData.height = null;
}

async function onFlyToConfirm(confirm: boolean) {
  if (confirm) {
    if (
      !flyToPointPopoverData.height ||
      !flyToPointPopoverData.latitude ||
      !flyToPointPopoverData.longitude
    ) {
      message.error("Input error");
      return;
    }
    try {
      await flyToPoint(props.sn, {
        max_speed: flyToPointPopoverData.maxSpeed,
        points: [
          {
            latitude: flyToPointPopoverData.latitude,
            longitude: flyToPointPopoverData.longitude,
            height: flyToPointPopoverData.height,
          },
        ],
      });
    } catch (error) {}
  }
  flyToPointPopoverData.visible = false;
}

async function onStopFlyToPoint() {
  await stopFlyToPoint(props.sn);
}

const takeoffToPointPopoverData = reactive({
  title: "一键起飞",
  visible: false,
  loading: false,
  latitude: null as null | number,
  longitude: null as null | number,
  height: 500 as null | number,
  securityTakeoffHeight: null as null | number,
  maxSpeed: MAX_SPEED,
  rthAltitude: null as null | number,
  rcLostAction: LostControlActionInCommandFLight.RETURN_HOME,
  exitWaylineWhenRcLost: WaylineLostControlActionInCommandFlight.EXEC_LOST_ACTION,
  rthMode: ERthMode.SETTING,
  commanderModeLostAction: ECommanderModeLostAction.CONTINUE,
  commanderFlightMode: ECommanderFlightMode.SETTING,
  commanderFlightHeight: null as null | number,
});

function onShowTakeoffToPointPopover() {
  takeoffToPointPopoverData.visible = !takeoffToPointPopoverData.visible;
  takeoffToPointPopoverData.loading = false;
  takeoffToPointPopoverData.latitude = 45.722446;
  takeoffToPointPopoverData.longitude = 126.621698;
  takeoffToPointPopoverData.securityTakeoffHeight = 100;
  takeoffToPointPopoverData.rthAltitude = 100;
  takeoffToPointPopoverData.rcLostAction = LostControlActionInCommandFLight.RETURN_HOME;
  takeoffToPointPopoverData.exitWaylineWhenRcLost =
    WaylineLostControlActionInCommandFlight.EXEC_LOST_ACTION;
  takeoffToPointPopoverData.rthMode = ERthMode.SETTING;
  takeoffToPointPopoverData.commanderModeLostAction = ECommanderModeLostAction.CONTINUE;
  takeoffToPointPopoverData.commanderFlightMode = ECommanderFlightMode.SETTING;
  takeoffToPointPopoverData.commanderFlightHeight = 100;
}

async function onTakeoffToPointConfirm(confirm: boolean) {
  if (confirm) {
    if (
      !takeoffToPointPopoverData.height ||
      !takeoffToPointPopoverData.latitude ||
      !takeoffToPointPopoverData.longitude ||
      !takeoffToPointPopoverData.securityTakeoffHeight ||
      !takeoffToPointPopoverData.rthAltitude ||
      !takeoffToPointPopoverData.commanderFlightHeight
    ) {
      message.error("Input error");
      return;
    }
    try {
      await takeoffToPoint(props.sn, {
        target_latitude: takeoffToPointPopoverData.latitude,
        target_longitude: takeoffToPointPopoverData.longitude,
        target_height: takeoffToPointPopoverData.height,
        security_takeoff_height: takeoffToPointPopoverData.securityTakeoffHeight,
        rth_altitude: takeoffToPointPopoverData.rthAltitude,
        max_speed: takeoffToPointPopoverData.maxSpeed,
        rc_lost_action: takeoffToPointPopoverData.rcLostAction,
        exit_wayline_when_rc_lost: takeoffToPointPopoverData.exitWaylineWhenRcLost,
        rth_mode: takeoffToPointPopoverData.rthMode,
        commander_mode_lost_action: takeoffToPointPopoverData.commanderModeLostAction,
        commander_flight_mode: takeoffToPointPopoverData.commanderFlightMode,
        commander_flight_height: takeoffToPointPopoverData.commanderFlightHeight,
      });
    } catch (error) {}
  }
  takeoffToPointPopoverData.visible = false;
}

const deviceTopicInfo: DeviceTopicInfo = reactive({
  sn: props.sn,
  pubTopic: "",
  subTopic: "",
});

useMqtt(deviceTopicInfo);

// 飞行控制
// const drcState = computed(() => {
//   return store.state.deviceState?.dockInfo[props.sn]?.link_osd?.drc_state === DrcStateEnum.CONNECTED
// })
const flightController = ref(false);

watch(flightController, (newVal) => {
  EventBus.emit('flight-control-status', newVal);
});

const onClickFightControl = async () => {
  if (flightController.value) {
    await exitFlightCOntrol();
  } else {
    await enterFlightControl();
  }
};

defineExpose({
  onClickFightControl,
  flightController,
});

// 定义一个异步函数 enterFlightControl，用于进入飞行控制模式。
async function enterFlightControl() {
  console.log("进入飞行控制模式");
  try {
    if (!clientId.value || !props.sn) {
      console.error(`clientId or sn is null , clientId ,${(clientId.value)}  "sn", ${(props.sn)}`);
      ElMessage.error("客户端ID或设备SN为空");
      return;
    }
    // 调用 postDrcEnter API 请求进入 DRC（飞行控制）权限。参数包括 client_id 和 dock_sn。
    const res: any = await DeviceApi.postDrcEnter({
      clientId: clientId.value,
      dockSn: props.sn,
    });
    const { code, data } = res;
    console.log("进入 DRC 权限成功", data, code);
    // 如果返回码为 0，表示请求成功。
    if (code === 0) {
      // 如果 data.sub 存在且不为空，则将第一个订阅主题赋值给 deviceTopicInfo.subTopic。
      if (data.sub && data.sub.length > 0) {
        deviceTopicInfo.subTopic = data.sub[0];
      }

      // 如果 data.pub 存在且不为空，则将第一个发布主题赋值给 deviceTopicInfo.pubTopic。
      if (data.pub && data.pub.length > 0) {
        deviceTopicInfo.pubTopic = data.pub[0];
      }

      // 如果当前无人机控制源 droneControlSource 不是 ControlSource.A（即非本客户端控制），则调用 postFlightAuth 获取飞行控制权。
      if (droneControlSource.value !== ControlSource.A) {
        await postFlightAuth(props.sn);
      }

      // 设置 flightController 为 true，表示当前已进入飞行控制状态。
      flightController.value = true;

      // 显示成功获取飞行控制的消息提示。
      ElMessage.success("获取飞行控制成功");
    } else {
      ElMessage.error(res.msg || "获取飞行控制失败");
    }
  } catch (error: any) {
    // 捕获并处理异常，目前未做具体错误处理。
    console.error("进入飞行控制模式失败:", error);
    ElMessage.error(error.message || "进入飞行控制模式失败");
  }
}

// 退出飞行控制
async function exitFlightCOntrol() {
  try {
    const res: any = await DeviceApi.postDrcExit({
      clientId: clientId.value,
      dockSn: props.sn,
    });
    const { code } = res;
    if (code === 0) {
      flightController.value = false;
      deviceTopicInfo.subTopic = "";
      deviceTopicInfo.pubTopic = "";
      ElMessage.success("释放飞行控制成功");
    } else {
      ElMessage.error(res.msg || "释放飞行控制失败");
    }
  } catch (error: any) {
    console.error("释放飞行控制失败:", error);
    ElMessage.error(error.message || "释放飞行控制失败");
  }
}

// drc mqtt message
const { drcInfo, errorInfo } = useDroneControlMqttEvent(props.sn);

const { handleKeyup, handleEmergencyStop, resetControlState } = useManualControl(
  deviceTopicInfo,
  flightController
);

function onMouseDown(type: KeyCode) {
  console.log("onMouseDown", type);
  handleKeyup(type);
}

function onMouseUp() {
  resetControlState();
}

// 负载控制
const payloadSelectInfo = {
  value: null as any,
  controlSource: undefined as undefined | ControlSource,
  options: [] as any,
  payloadIndex: "" as string,
  camera: undefined as undefined | DeviceOsdCamera, // 当前负载osd信息
};

const handlePayloadChange = (value: string) => {
  const payload = props.payloads?.find((item) => item.payload_sn === value);
  if (payload) {
    payloadSelectInfo.payloadIndex = payload.payload_index || "";
    payloadSelectInfo.controlSource = payload.control_source;
    payloadSelectInfo.camera = undefined;
  }
};

// function getCurrentCamera (cameraList: CameraListItem[], cameraIndex?: string):CameraListItem | null {
//   let camera = null
//   cameraList.forEach(item => {
//     if (item.camera_index === cameraIndex) {
//       camera = item
//     }
//   })
//   return camera
// }

// const currentCamera = computed(() => {
//   return getCurrentCamera(props.deviceInfo.dock.basic_osd.live_capacity?.device_list[0]?.camera_list as CameraListItem[], camera_index)
// })
// 更新负载信息

watch(
  () => props.payloads,
  (payloads) => {
    if (payloads && payloads.length > 0) {
      payloadSelectInfo.value = payloads[0].payload_sn;
      payloadSelectInfo.controlSource = payloads[0].control_source || ControlSource.B;
      payloadSelectInfo.payloadIndex = payloads[0].payload_index || "";
      payloadSelectInfo.options = payloads.map((item) => ({
        label: item.payload_name,
        value: item.payload_sn,
      }));
      payloadSelectInfo.camera = undefined;
    } else {
      payloadSelectInfo.value = null;
      payloadSelectInfo.controlSource = undefined;
      payloadSelectInfo.options = [];
      payloadSelectInfo.payloadIndex = "";
      payloadSelectInfo.camera = undefined;
    }
  },
  {
    immediate: true,
    deep: true,
  }
);
watch(
  () => props.deviceInfo.device,
  (droneOsd) => {
    if (droneOsd && droneOsd.cameras) {
      payloadSelectInfo.camera = droneOsd.cameras.find(
        (item) => item.payload_index === payloadSelectInfo.payloadIndex
      );
    } else {
      payloadSelectInfo.camera = undefined;
    }
  },
  {
    immediate: true,
    deep: true,
  }
);

// ws 消息通知
const { droneControlSource, payloadControlSource } = useDroneControlWsEvent(
  props.sn,
  payloadSelectInfo.value
);
watch(
  () => payloadControlSource,
  (controlSource) => {
    payloadSelectInfo.controlSource = controlSource.value;
  },
  {
    immediate: true,
    deep: true,
  }
);
const {
  checkPayloadAuth,
  authPayload,
  resetGimbal,
  switchCameraMode,
  takeCameraPhoto,
  startCameraRecording,
  stopCameraRecording,
  changeCameraFocalLength,
  cameraAim,
} = usePayloadControl();

const payLoadAuthority = ref(false);

const getPayloadAuthority = async () => {
  try {
    if (!props.sn) {
      console.log("sn 为空");
      return;
    }
    let resPayload = await DeviceApi.getAuthorityPayload({
      dockSn: props.sn,
      payloadIndex: payloadSelectInfo.payloadIndex,
    });

    console.log("获取resPayload权限:", resPayload);
    payLoadAuthority.value = true;
  } catch (e) {
    console.error("获取resPayload权限失败:", e);
    payLoadAuthority.value = false;
  }
};

async function onAuthPayload() {
  const result = await authPayload(props.sn, payloadSelectInfo.payloadIndex);
  if (result) {
    payloadControlSource.value = ControlSource.A;
  }
}

const gimbalResetPopoverData = reactive({
  visible: false,
  loading: false,
  resetMode: null as null | GimbalResetMode,
});

function onShowGimbalResetPopover() {
  gimbalResetPopoverData.visible = !gimbalResetPopoverData.visible;
  gimbalResetPopoverData.loading = false;
  gimbalResetPopoverData.resetMode = null;
}

async function onGimbalResetConfirm(confirm: boolean) {
  if (confirm) {
    if (gimbalResetPopoverData.resetMode === null) {
      message.error("Please select reset mode");
      return;
    }
    gimbalResetPopoverData.loading = true;
    try {
      await resetGimbal(props.sn, {
        payload_index: payloadSelectInfo.payloadIndex,
        reset_mode: gimbalResetPopoverData.resetMode,
      });
    } catch (err) {}
  }
  gimbalResetPopoverData.visible = false;
}

async function onSwitchCameraMode() {
  if (!checkPayloadAuth(payloadSelectInfo.controlSource)) {
    return;
  }
  const currentCameraMode = payloadSelectInfo.camera?.camera_mode;
  await switchCameraMode(props.sn, {
    payload_index: payloadSelectInfo.payloadIndex,
    camera_mode:
      currentCameraMode === CameraMode.Photo ? CameraMode.Video : CameraMode.Photo,
  });
}

const cameraRecordingType = ref(false);

async function onTakeCameraPhoto() {
  try {
    if (payLoadAuthority.value == false) {
      await getPayloadAuthority();
    }
    const res = await DeviceApi.getCameraPhotoTake({
      dockSn: props.sn,
      cmd: "camera_photo_take",
      data: {
        payloadIndex: payloadSelectInfo.payloadIndex,
      },
    });
    ElMessage.success("拍照成功");
    console.log("拍照:", res);
  } catch (e) {
    console.log("takePhoto error", e);
  }
}

async function onStartCameraRecording() {
  try {
    if (payLoadAuthority.value == false) {
      await getPayloadAuthority();
    }

    cameraRecordingType.value = true;
    const res = await DeviceApi.getCameraPhotoTake({
      dockSn: props.sn,
      cmd: "camera_recording_start",
      data: {
        payloadIndex: payloadSelectInfo.payloadIndex,
      },
    });
    ElMessage.success("开始录像");
    console.log("开始录像:", res);
  } catch (e) {
    console.error("操作失败:", e);
    cameraRecordingType.value = false;
    ElMessage.error("录像操作失败");
  }
}

async function onStopCameraRecording() {
  try {
    if (payLoadAuthority.value == false) {
      await getPayloadAuthority();
    }

    const res = await DeviceApi.getCameraPhotoTake({
      dockSn: props.sn,
      cmd: "camera_recording_stop",
      data: {
        payloadIndex: payloadSelectInfo.payloadIndex,
      },
    });
    cameraRecordingType.value = false;
    ElMessage.success("停止录像");
    console.log("停止录像:", res);
  } catch (e) {
    console.error("操作失败:", e);
    ElMessage.error("停止录像操作失败");
  }
}

const zoomFactorPopoverData = reactive({
  visible: false,
  loading: false,
  cameraType: null as null | CameraType,
  zoomFactor: null as null | number,
});

function onShowZoomFactorPopover() {
  zoomFactorPopoverData.visible = !zoomFactorPopoverData.visible;
  zoomFactorPopoverData.loading = false;
  zoomFactorPopoverData.cameraType = null;
  zoomFactorPopoverData.zoomFactor = null;
}

async function onZoomFactorConfirm(confirm: boolean) {
  if (confirm) {
    if (!zoomFactorPopoverData.zoomFactor || zoomFactorPopoverData.cameraType === null) {
      message.error("Please input Zoom Factor");
      return;
    }
    zoomFactorPopoverData.loading = true;
    try {
      await changeCameraFocalLength(props.sn, {
        payload_index: payloadSelectInfo.payloadIndex,
        camera_type: zoomFactorPopoverData.cameraType,
        zoom_factor: zoomFactorPopoverData.zoomFactor,
      });
    } catch (err) {}
  }
  zoomFactorPopoverData.visible = false;
}

const cameraAimPopoverData = reactive({
  visible: false,
  loading: false,
  cameraType: null as null | CameraType,
  locked: false,
  x: null as null | number,
  y: null as null | number,
});

function onShowCameraAimPopover() {
  cameraAimPopoverData.visible = !cameraAimPopoverData.visible;
  cameraAimPopoverData.loading = false;
  cameraAimPopoverData.cameraType = null;
  cameraAimPopoverData.locked = false;
  cameraAimPopoverData.x = null;
  cameraAimPopoverData.y = null;
}

function openLivestreamOthers() {
  dockStore.livestreamOthersVisible = true;
}

function openLivestreamAgora() {
  dockStore.livestreamAgoraVisible = true;
}
// 鼠标 AIM 变焦
async function onCameraAimConfirm(cameraAimPopoverData: any) {
  if (
    cameraAimPopoverData.cameraType === null ||
    cameraAimPopoverData.x === null ||
    cameraAimPopoverData.y === null
  ) {
    console.error("onCameraAimConfirm 参数 error");
    return;
  }
  try {
    await cameraAim(props.sn, {
      payload_index: payloadSelectInfo.payloadIndex,
      camera_type: cameraAimPopoverData.cameraType,
      locked: cameraAimPopoverData.locked,
      x: cameraAimPopoverData.x,
      y: cameraAimPopoverData.y,
    });
  } catch (error) {}
}

watch(
  () => errorInfo,
  (errorInfo) => {
    if (errorInfo.value) {
      message.error(errorInfo.value);
      console.error(errorInfo.value);
      errorInfo.value = "";
    }
  },
  {
    immediate: true,
    deep: true,
  }
);
const dockInfo = ref({ dockInfo: {} as any, uavInfo: {} as any });


const formatModeCode = (val) => {
  return {
    'IDLE': '空闲中', // 空闲中
    'DEBUGGING': '现场调试', // 现场调试
    'REMOTE_DEBUGGING': '远程调试', // 远程调试
    'UPGRADING': '固件升级中',  // 固件升级中
    'WORKING': '作业中', // 作业中
  }[val];
};

const modeCode = computed(() => {
  return formatModeCode(dockInfo.value.dockInfo?.modeCode)
});

const ALT = computed(() => {
  return dockInfo.value.uavInfo?.elevation
    ? dockInfo.value.uavInfo?.elevation.toFixed(2)
    : 0;
});

const ASL = computed(() => {
  return dockInfo.value.uavInfo?.height ? dockInfo.value.uavInfo?.height.toFixed(2) : 0;
});

const setDockInfo = (payload: any) => {
  if (payload) {
    dockInfo.value = payload;
    // 飞机降落后 恢复按钮初始化
    if (payload.dockInfo && payload.dockInfo.modeCode === "IDLE") {
      flightController.value = false;
    }
  }
};

// 修改 onMounted 部分
onMounted(async () => {
  EventBus.on("dockInfo", setDockInfo);
  // 初始挂载时不自动获取负载控制权，只有在实际操作时才获取
  // await getPayloadAuthority();
});

onUnmounted(() => {
  EventBus.off("dockInfo", setDockInfo);
});
</script>

<style scoped lang="scss">
.flight-controller {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 440px;
  pointer-events: auto;
  justify-content: center;

  .controller-container {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    width: 100%;
  }

  .controller-horizontal {
    margin-right: 0;
  }

  .controller-area {
    position: relative;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .compass-container {
    position: relative;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 250px; /* 设置合适的宽度 */
    height: 200px; /* 设置合适的高度 */
  }

  .hotkeys-card {
    display: flex;
    padding: 16px;
    background: rgb(255 255 255 / 10%);
    border-radius: 8px;
    gap: 16px;

    .hotkey-item {
      display: flex;
      height: 126px;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;

      .uranus-icon {
        font-size: 40px;
        color: #fff;
        cursor: pointer;
        user-select: none;
      }

      .hotkey-button {
        width: 72px;
        height: 72px;
        font-size: 42px;
        line-height: 72px;
        color: #fff;
        text-align: center;
        cursor: pointer;
        background-color: #3c3c3c;
        border-radius: 6px;
        user-select: none;
      }

      .hotkey-button.disabled {
        color: rgb(255 255 255 / 25%);
        cursor: not-allowed !important;
      }

      .hotkey-button:not(.disabled):hover {
        background-color: #5d5f61;
      }

      .hotkey-item .hotkey-button:not(.disabled).active {
        background-color: #73aba1;
      }
    }
  }

  .text-wrapper {
    position: absolute;
    top: 50%;
    font-size: 36px;
    font-weight: 600;
    line-height: 36px;
    transform: translateY(-50%);

    .main-text {
      display: flex;
      color: #00ee8b;
      align-items: center;

      .uranus-input-number {
        width: 60px;
      }
    }

    .main-status {
      width: 100px;
      font-size: 16px;
      line-height: 24px;
      text-align: center;
    }

    .main-number {
      font-size: 30px;
      line-height: 30px;
    }

    .main-unit {
      display: flex;
      margin-left: 4px;
      font-size: 24px;
      line-height: 24px;
      text-align: right;
      flex-direction: column;
      justify-content: center;
    }

    .other-text {
      display: flex;
      margin-top: 4px;
      color: #fff;
      justify-content: flex-end;
      align-items: center;

      .uranus-input-number {
        width: 40px;
        line-height: 12px;
      }
    }

    .other-text > * + span {
      margin-left: 4px;
    }
  }

  .height-text {
    top: calc(50% - 2px);
    right: 0;
  }

  .speed-text {
    width: 270px;

    .main-text {
      display: flex;
      color: #00ee8b;
      align-items: center;
      flex-direction: row-reverse;
      justify-content: space-between;

      .main-status {
        width: 315px;
        font-size: 48px;
        line-height: 72px;
        text-align: center;
      }
    }
  }

  .map-text-shadow {
    text-shadow: 0 0 10px rgb(0 0 0 / 60%), -1px -1px rgb(0 0 0 / 50%),
      1px -1px rgb(0 0 0 / 50%), -1px 1px rgb(0 0 0 / 50%), 1px 1px rgb(0 0 0 / 50%);
  }

  .attitude-view {
    align-items: center;
    display: flex;

    .obstacle-info {
      position: relative;
      padding-left: 5px;
    }

    .obstacle-bar {
      width: 7px;
      height: 80px;
      background: rgb(255 255 255 / 20%);
      box-shadow: 0 0 0 0.4px rgb(0 0 0 / 60%);
    }

    .marker {
      position: absolute;
      width: 7px;
      height: 2px;
      background-color: #fff;
      transform: translateY(-50%);
      box-shadow: 0 0 0 0.4px rgb(0 0 0 / 60%);
    }

    .marker.zero-marker {
      top: 50%;
      right: 0;
      left: 0;
      width: auto;
    }

    .obstacle-alert {
      position: absolute;
      right: 3.5px;
      width: 15px;
      height: 5px;
      background-image: repeating-linear-gradient(
        -45deg,
        #e41f29,
        #e41f29 2px,
        #ff9f0a 2px 4px
      );
      transform: translate(50%);
    }

    .obstacle-alert.top {
      border-bottom: 1px solid #e41f29;
    }

    .obstacle-alert.bottom {
      border-top: 1px solid #e41f29;
    }

    .agl-number {
      position: absolute;
      bottom: -2px;
      left: 50%;
      font-size: 12px;
      font-weight: 600;
      line-height: 20px;
      color: #fff;
      white-space: nowrap;
      transform: translate(-50%, 100%);
    }

    .agl-number .unit {
      position: absolute;
      left: calc(100% + 2px);
    }

    .agl-number.uranus-input-number {
      width: 40px;
      line-height: 12px;
    }

    .agl-number.uranus-input-number .wayline-app-ant-input-number-input-wrap input {
      padding: 0 2px;
      font-size: 12px;
      line-height: 12px;
    }

    .pitch-editor {
      position: relative;
      padding-right: 15px;
      padding-left: 21px;
      flex-shrink: 0;

      .pitch-bar {
        width: 21px;
        height: 333px;
        color: rgb(255 255 255 / 20%);
        background: currentcolor;
        box-shadow: 0 0 0 0.4px rgb(0 0 0 / 60%);
      }

      .marker {
        position: absolute;
        width: 21px;
        height: 6px;
        background-color: #fff;
        transform: translateY(-50%);
        box-shadow: 0 0 0 0.4px rgb(0 0 0 / 60%);
      }

      .marker.limit-marker {
        height: 3px;
        background-color: #e70102;
        transform: translateY(-100%);
      }

      .gimbal-icon {
        position: absolute;
        top: 50%;
        left: -6px;
        font-size: 30px;
        transform: rotate(90deg) translate(-50%);

        .gimbal-icon-inner {
          position: relative;
          display: block;
          width: 3em;
          height: 3em;
          margin: 1.5px 3px 3px;
          font-size: 24px;
          background-color: #73aba1;
        }

        .gimbal-icon-inner::before {
          position: absolute;
          bottom: 100%;
          display: block;
          width: 0;
          height: 0;
          border-right: 0.5em solid transparent;
          border-bottom: 0.5em solid #73aba1;
          border-left: 0.5em solid transparent;
          content: "";
        }
      }

      .angle-number {
        position: absolute;
        top: -72px;
        left: 18px;
        display: flex;
        font-size: 48px;
        font-weight: 600;
        line-height: 72px;
        color: #00ee8b;
      }
    }

    .yaw-editor {
      position: relative;
      width: 450px;
      height: 450px;
      margin-right: 36px;
      margin-left: 36px;

      .attitude-view.with-background .yaw-limit {
        background: radial-gradient(
          circle,
          transparent 46.5%,
          rgb(0 0 0 / 50%) 46.5% 70%,
          transparent 70%
        );
      }

      .yaw-limit {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;

        .limit-marker {
          position: absolute;
          top: 0;
          left: calc(50% - 13px);
          display: flex;
          width: 26px;
          height: 26px;
          padding: 1px;
          justify-content: center;
          transform-origin: 50% 75px;
        }

        .yaw-limit .limit-marker {
          color: #e70102;
        }

        .limit-marker::before {
          display: block;
          width: 2px;
          font-size: 54px;
          background-color: currentcolor;
          content: "";
        }
      }

      .yaw-compass {
        overflow: hidden;
      }

      .yaw-drone {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }
    }
  }
}
</style>
