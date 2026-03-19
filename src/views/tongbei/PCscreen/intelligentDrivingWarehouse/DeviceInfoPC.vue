<template>
  <div class="device-info-wrapper">
    <TitleBarPC title="设备信息" />

    <div class="device-scroll-container">
      <el-tooltip class="box-item" effect="dark" content="设备告警信息" placement="top-end">
        <div class="icon-box1">
          <el-badge :value="isNew ? 'new' : ''" class="item">
            <img
              class="svg-icon"
              :src="hms_icon"
              @click="
                () => {
                  emit('openHmsList');
                  isNew = false;
                }
              "
            />
          </el-badge>
        </div>
      </el-tooltip>

    <!-- <el-dialog v-model="keyInfoShow"  width="33%" style="background:#242424 !important; opacity:0.95;" :show-close="false">
        <img v-if="keyInfoShow" class="keyInfo" :src="keyInfo" />
      </el-dialog> -->

    <!-- 机场 -->
    <div class="device-item mb-15px">
      <div class="device-item-title">
        <div class="icon-box">
          <img class="svg-icon icon-80px" :src="svg_dock_title" />
        </div>
        <span>DJI Dock 3</span>
      </div>
      <div class="device-content mb-15px">
        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_dock" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">舱盖状态：</span>
              <span class="item-content">
                {{ dockInfo.coverState == "CLOSED" ? "关闭" : "开启" }}</span
              >
            </div>
            <div>
              <span class="item-title">推杆状态：</span>
              <span class="item-content">
                {{ dockInfo.putterState == "CLOSED" ? "关闭" : "开启" }}</span
              >
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_rainfall" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">降雨量：</span>
              <span class="item-content"> {{ formatRainfall(dockInfo.rainfall) }}</span>
            </div>
            <div>
              <span class="item-title">风速：</span>
              <span class="item-content">{{ dockInfo.windSpeed || "0" }} m/s </span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_temperature" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">舱内温度：</span>
              <span class="item-content">{{ dockInfo.temperature || "-" }} ℃</span>
            </div>
            <div>
              <span class="item-title">舱内湿度：</span>
              <span class="item-content"
                >{{ dockInfo.humidity ? dockInfo.humidity + "%" : "-" }}
              </span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_dock_type" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">机场状态：</span>
            </div>
            <div>
              <span class="item-content">{{ formatModeCode(dockInfo.modeCode) }}</span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon icon-100px" :src="svg_network" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">网络类型：</span>
            </div>
            <div>
              <span class="item-content">{{
                dockInfo.networkState.type == "ETHERNET" ? "以太网" : "5G"
              }}</span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_network_rate" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">网络速率：</span>
            </div>
            <div>
              <span class="item-content">{{ dockInfo.networkState.rate || "0" }} KB/s</span>
            </div>
          </div>
        </div>
      </div>

      <div class="single-content">
        <div class="single-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_capacity" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">总容量：</span>
              <span class="item-content">{{
                dockInfo.storage.total > 0
                  ? fileSizeFormatter("", "", dockInfo.storage.total * 1024)
                  : "0"
              }}</span>
            </div>
            <div>
              <span class="item-title">已使用：</span>
              <span class="item-content">{{
                dockInfo.storage.used > 0
                  ? fileSizeFormatter("", "", dockInfo.storage.used * 1024)
                  : "0"
              }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="single-content">
        <div class="single-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_signal" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">图传模式：</span>
              <span class="item-content">{{ dockInfo.wirelessLink.linkWorkmode || "-" }}</span>
            </div>
            <div>
              <span class="item-title">SDR质量：</span>
              <span class="item-content">{{ formatSignalQuality(Number(dockInfo.wirelessLink.sdrQuality)) || "-" }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 无人机 -->
    <div class="device-item mt-20px">
      <div class="device-item-title">
        <div class="icon-box">
          <img class="svg-icon icon-80px" :src="svg_uav" />
        </div>
        <span
          >{{ dockInfo.subDevice.deviceModelKey || "-" }} ({{
            dockInfo.subDevice.deviceOnlineStatus ? "在线" : "离线"
          }})
        </span>
      </div>

      <div class="device-content mb-15px">
        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_l_a_l" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">经度：</span>
              <span class="item-content">{{
                formatCoordinate(uavInfo.longitude) || "-"
              }}</span>
            </div>
            <div>
              <span class="item-title">纬度：</span>
              <span class="item-content">{{
                formatCoordinate(uavInfo.latitude) || "-"
              }}</span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_speedometer" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">垂直速度：</span>
              <span class="item-content"
                >{{ formatCoordinate(uavInfo.verticalSpeed, 1) || 0 }}m/s</span
              >
            </div>
            <div>
              <span class="item-title">水平速度：</span>
              <span class="item-content"
                >{{ formatCoordinate(uavInfo.horizontalSpeed, 1) || 0 }}m/s</span
              >
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_battery" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">电池电量：</span>
              <span class="item-content"
                >{{ uavInfo.battery.capacityPercent || "-" }}%</span
              >
            </div>
            <div>
              <span class="item-title">电池温度：</span>
              <span class="item-content">
                {{
                  uavInfo.battery.batteries.length > 0
                    ? uavInfo.battery.batteries[0].temperature + "℃"
                    : "-"
                }}</span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_star_search" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">GPS搜星数量：</span>
              <span class="item-content">{{ uavInfo.positionState.gpsNumber || 0 }}</span>
            </div>
            <div>
              <span class="item-title">RTK搜星数量：</span>
              <span class="item-content">{{ uavInfo.positionState.rtkNumber || 0 }}</span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_wind_speed" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">当前风速：</span>
              <span class="item-content">{{
                formatWindSpeed(uavInfo.windSpeed) || 0
              }}</span>
            </div>
            <div>
              <span class="item-title">当前风向：</span>
              <span class="item-content"
                >{{ formatWindDirection(uavInfo.windDirection) }}
              </span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_pan_tilt_angle" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">云台俯仰角：</span>
              <span class="item-content">
                {{
                  uavInfo.payloads.length > 0 ? uavInfo.payloads[0].gimbalPitch : 0
                }}°</span>
            </div>
            <div>
              <span class="item-title">机身偏航角：</span>
              <span class="item-content">{{ uavInfo.attitudeHead || 0 }}°</span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_capacity" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">总容量：</span>
              <span class="item-content">{{
                uavInfo.storage.total > 0
                  ? fileSizeFormatter("", "", uavInfo.storage.total * 1024)
                  : "0"
              }}</span>
            </div>
            <div>
              <span class="item-title">已使用：</span>
              <span class="item-content">{{
                uavInfo.storage.used > 0
                  ? fileSizeFormatter("", "", uavInfo.storage.used * 1024)
                  : "0"
              }}</span>
            </div>
          </div>
        </div>

        <div class="device-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_distance" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">距返航点：</span>
              <span class="item-content">{{
                uavInfo.homeDistance
                  ? formatCoordinate(uavInfo.homeDistance, 1) + "m"
                  : "-"
              }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="single-content">
        <div class="single-content-item">
          <div class="icon-box">
            <img class="svg-icon" :src="svg_height" />
          </div>
          <div class="device-content-item-info">
            <div>
              <span class="item-title">绝对高度：</span>
              <span class="item-content">{{ (uavInfo.height || 0).toFixed(2) }}m</span>
            </div>
            <div>
              <span class="item-title">相对高度：</span>
              <span class="item-content">{{ (uavInfo.elevation || 0).toFixed(2) }}m</span>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, watch, computed, watchEffect } from "vue";
import { useWebSocket } from "@vueuse/core";
import { DeviceApi } from "@/api/tongbei/device";
import { fileSizeFormatter } from "@/utils";
import { getRefreshToken } from "@/utils/auth";
import { ElNotification } from "element-plus";
import {
  formatRainfall,
  formatWindSpeed,
  formatWindDirection,
  formatModeCode,
  formatSignalQuality,
  formatCoordinate
} from "@/utils/dock-info-format";

import TitleBarPC from "./TitleBarPC.vue";
import EventBus from "@/event-bus";
// 导入图标
import svg_dock_title from "@/assets/svgs/dock_title.svg";
import svg_dock from "@/assets/svgs/dock.svg";
import svg_rainfall from "@/assets/svgs/rainfall.svg";
import svg_temperature from "@/assets/svgs/temperature.svg";
import svg_dock_type from "@/assets/svgs/dock_type.svg";
import svg_network from "@/assets/svgs/network.svg";
import svg_network_rate from "@/assets/svgs/network_rate.svg";
import svg_signal from "@/assets/svgs/signal.svg";

import svg_uav from "@/assets/svgs/uav.svg";
import svg_l_a_l from "@/assets/svgs/l_a_l.svg";
import svg_speedometer from "@/assets/svgs/speedometer.svg";
import svg_battery from "@/assets/svgs/battery.svg";
import svg_star_search from "@/assets/svgs/star_search.svg";
import svg_wind_speed from "@/assets/svgs/wind_speed.svg";
import svg_pan_tilt_angle from "@/assets/svgs/pan_tilt_angle.svg";
import svg_capacity from "@/assets/svgs/capacity.svg";
import svg_distance from "@/assets/svgs/distance.svg";
import svg_height from "@/assets/svgs/height.svg";
import hms_icon from "@/assets/svgs/hms.svg";

defineOptions({ name: "DeviceInfoPC" });

// 定义接收的 props 参数
const props = defineProps({
  dockSn: {
    type: String,
    default: "",
  },
  uavSn: {
    type: String,
    default: "",
  },
});

/** 打开hms列表 */
const emit = defineEmits(["openHmsList"]);

const loading = ref(true);

const dockInfo = ref({
  coverState: "", //  -- 舱盖状态 {"0":"关闭","1":"打开","2":"半开","3":"舱盖状态异常"} //
  rainfall: "", //     -- 降雨量  {"0":"无雨","1":"小雨","2":"中雨","3":"大雨"}
  windSpeed: "", //    -- 风速  {"unit_name":"米每秒 / m/s"}
  temperature: 0, //  -- 舱内温度  {"unit_name":"摄氏度 / °C"}
  humidity: 0, //     -- 舱内湿度  {"max":"100","min":"0","step":"0.1","unit_name":"相对湿度 / %RH"}
  modeCode: "", //     -- 机场状态  {"0":"空闲中","1":"现场调试","2":"远程调试","3":"固件升级中","4":"作业中","5":"待标定"}
  networkState: {
    type: "", // 类型应为 "ETHERNET" 或其他枚举值
    rate: "", // 网络速率
  }, // -- 网络状态
  rate: "", // -速率 {"unit_name":"千字节每秒 / KB/s"}
  type: "", // -{"1":"4G","2":"以太网"}
  quality: "", //-{"0":"无信号","1":"差","2":"较差","3":"一般","4":"较好","5":"好"}
  storage: {
    total: 0, //-总容量  {"unit_name":"千字节 / KB"}
    used: 0, // -已使用容量  {"unit_name":"千字节 / KB"}
  },
  wirelessLink: {
    linkWorkmode: "", // -- 图传链路模式
    sdrQuality: "", // -- SDR 信号质量
  },
  putterState: "", //  -- 推杆状态
  subDevice: {
    deviceModelKey: "", //  -- 子设备型号
    deviceSN: "", //  -- 子设备序列号
    deviceOnlineStatus: "", //  -- 子设备状态  {"0":"离线","1":"在线"}
    devicePaired: "", //  -- 子设备是否配对  {"0":"未配对","1":"已配对"}
  },
});

const uavInfo = ref({
  country: "",
  rthAltitude: 0,
  obstacleAvoidance: {
    horizon: "",
    downside: "",
    upside: "",
  },
  attitudePitch: 0,
  payloads: [
    {
      gimbalRoll: 0,
      measureTargetLongitude: 0,
      gimbalYaw: 0,
      gimbalPitch: 0,
      measureTargetDistance: 0,
      thermalGainMode: "",
      zoomFactor: 0,
      thermalCurrentPaletteStyle: "",
      thermalGlobalTemperatureMin: 0,
      thermalIsothermLowerLimit: 0,
      measureTargetAltitude: 0,
      thermalIsothermState: "",
      thermalIsothermUpperLimit: 0,
      payloadIndex: {
        subType: "",
        position: "",
        type: "",
      },
      measureTargetErrorState: "",
      measureTargetLatitude: 0,
      thermalGlobalTemperatureMax: 0,
    },
  ],
  latitude: 0,
  nearAreaLimit: false,
  totalFlightSorties: 0,
  attitudeHead: 0,
  positionState: {
    gpsNumber: 0,
    rtkNumber: 0,
    isFixed: "",
    quality: 0,
  },
  storage: {
    total: 0,
    used: 0,
  },
  battery: {
    capacityPercent: 0,
    batteries: [
      {
        capacityPercent: 0,
        loopTimes: 0,
        temperature: 0,
        index: "",
        subType: 0,
        sn: "",
        firmwareVersion: "",
        highVoltageStorageDays: 0,
        type: 0,
        voltage: 0,
      },
    ],
    landingPower: 0,
    remainFlightTime: 0,
    returnHomePower: 0,
  },
  cameras: [
    {
      liveviewWorldRegion: {
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
      },
      zoomIso: "",
      zoomFactor: 0,
      zoomMaxFocusValue: 0,
      wideIso: "",
      irMeteringPoint: {
        temperature: 0,
        x: 0,
        y: 0,
      },
      zoomCalibrateNearestFocusValue: 0,
      payloadIndex: {
        subType: "",
        position: "",
        type: "",
      },
      remainRecordDuration: 0,
      zoomShutterSpeed: "",
      videoStorageSettings: ["", "", ""],
      zoomMinFocusValue: 0,
      wideExposureMode: "",
      irZoomFactor: 0,
      zoomFocusMode: "",
      zoomExposureValue: "",
      cameraMode: "",
      zoomExposureMode: "",
      photoState: "",
      zoomCalibrateFarthestFocusValue: 0,
      wideShutterSpeed: "",
      remainPhotoNum: 0,
      zoomFocusState: "",
      zoomFocusValue: 0,
      recordTime: 0,
      screenSplitEnable: false,
      recordingState: "",
      wideExposureValue: "",
      irMeteringMode: "",
    },
  ],
  homeDistance: 0,
  horizontalSpeed: 0,
  nearHeightLimit: false,
  windDirection: "",
  activationTime: 0,
  windSpeed: 0,
  distanceLimitStatus: {
    distanceLimit: 0,
    state: "",
    nearDistanceLimit: false,
  },
  totalFlightDistance: 0,
  height: 0,
  longitude: 0,
  rcLostAction: "",
  elevation: 0,
  attitudeRoll: 0,
  ridState: false,
  trackId: "",
  heightLimit: 0,
  totalFlightTime: 0,
  modeCode: "",
  maintainStatus: {
    maintainStatusArray: [
      {
        lastMaintainFlightTime: 0,
        lastMaintainType: "",
        state: false,
        lastMaintainTime: 0,
        lastMaintainFlightSorties: 0,
      },
      {
        lastMaintainFlightTime: 0,
        lastMaintainType: "",
        state: false,
        lastMaintainTime: 0,
        lastMaintainFlightSorties: 0,
      },
      {
        lastMaintainFlightTime: 0,
        lastMaintainType: "",
        state: false,
        lastMaintainTime: 0,
        lastMaintainFlightSorties: 0,
      },
    ],
  },
  nightLightsState: "",
  verticalSpeed: 0,
  gear: "",
});
// 安全赋值函数
const safeAssign = (target, source) => {
  Object.keys(target).forEach((key) => {
    if (source.hasOwnProperty(key)) {
      if (typeof target[key] === "object" && !Array.isArray(target[key])) {
        safeAssign(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  });
};

// 处理WebSocket消息
// 定义WebSocket消息类型
interface WebSocketMessage {
  topic?: string;
  data?: any;
  irMeteringData?: any;
  sn?: string;
  jobId?: string;
  droneSn?: string;
}

// 处理设备信息更新
const handleDeviceInfoUpdate = (messageData: any) => {
  if (messageData) {
    // console.warn("处理设备信息更新=======>", messageData);
    safeAssign(dockInfo.value, messageData);
  }
};

// 处理无人机信息更新
const handleDroneInfoUpdate = (messageData: any, irMeteringData?: any) => {
  if (messageData) {
    // console.error("无人机=======>", messageData);
    safeAssign(uavInfo.value, messageData);

    // 处理红外测温数据
    if (irMeteringData) {
      EventBus.emit("irInfo", {
        irMeteringData: irMeteringData,
        longitude: uavInfo.value.longitude,
        latitude: uavInfo.value.latitude,
      });
    }
  }
};

// 分发设备信息到事件总线
const emitDeviceInfo = () => {
  // 发放设备信息到事件总线
  EventBus.emit("dockInfo", {
    dockInfo: dockInfo.value,
    uavInfo: uavInfo.value,
    modeCode: dockInfo.value.modeCode,
  });
};

// 优化后的WebSocket消息处理函数
const handleWebSocketMessage = (type: string, message: WebSocketMessage) => {
  loading.value = false;

  // 验证消息格式
  if (!message || !message.data) {
    // console.warn("收到无效的WebSocket消息格式", message);
    return;
  }

  const messageData = message.data;

  try {
    // 根据消息类型处理不同的设备信息
    // console.warn("type ====》", type );
    switch (type) {
      case "deviceParam":
        // 验证机场消息主题匹配
        if (message.topic === props.dockSn) {
          //  console.warn("dockSn ====》", messageData);
          handleDeviceInfoUpdate(messageData);
        } else {
          // console.warn("机场消息主题不匹配", { expected: props.dockSn, actual: message.topic });
        }
        break;

      case "droneParam":
        // 验证无人机消息主题匹配

        if (message.topic === props.uavSn) {
          // console.error(" droneParam消息格式", props.uavSn , message);

          handleDroneInfoUpdate(messageData, message.irMeteringData);
        } else {
          // console.warn("无人机消息主题不匹配", { expected: props.uavSn, actual: message.topic });
        }
        break;

      case "droneLog":
        // 验证无人机日志消息主题匹配
        if (message.sn === props.uavSn) {
          // console.warn("droneLog消息格式", props.uavSn , messageData.length,messageData);
          handleDroneLogUpdate(messageData);
        } else {
          // console.warn("无人机日志消息主题不匹配", { expected: props.uavSn, actual: message.topic });
        }
        break;

      case "liveStatusParam":
        // 验证无人机实时状态消息主题匹配
        // console.warn("liveStatusParam消息格式", props.uavSn , messageData.length, messageData);
        if (message.sn === props.dockSn && message.droneSn === props.uavSn) {
          handleLiveStatusUpdate(messageData);
        } else {
          // console.warn("无人机实时状态消息主题不匹配", { expected: props.uavSn, actual: message.topic });
        }
        break;

      case "hmsLog":
        if (messageData.sn === props.dockSn || messageData.sn === props.uavSn) {
          handleHmsLogUpdate(messageData);
        } else {
          // console.warn("无人机实时状态消息主题不匹配", { expected: props.uavSn, actual: message.topic });
        }
        break;

      case "modeCodeReasonLog":
        if (message.topic === props.uavSn) {
          handleModeCodeReasonUpdate(messageData);
        } else {
          // console.warn("无人机实时状态消息主题不匹配", { expected: props.uavSn, actual: message.topic });
        }
        break;

      default:
        // console.warn("收到未知类型的设备信息消息:", { type, message });
        return;
    }

    // 分发更新后的设备信息
    emitDeviceInfo();
  } catch (error) {
    // console.error("处理WebSocket消息时出错:", { type, message, error });
    loading.value = false;
  }
};

const modeCodeDict = {
  0: "无意义",
  1: "电池电量不足（返航、降落）",
  2: "电池电压不足（返航、降落）",
  3: "电压严重过低（返航、降落）",
  4: "遥控器按键请求（起飞、返航、降落）",
  5: "App 请求（起飞、返航、降落）",
  6: "遥控信号丢失（返航、降落、悬停）",
  7: "导航、SDK 等外部设备触发（起飞、返航、降落）",
  8: "进入机场限飞区（降落）",
  9: "虽然触发了返航但是因为距离 Home 点距离太近（降落）",
  10: "虽然触发了返航但是因为距离 Home 点距离太远（降落）",
  11: "执行航点任务时请求（起飞）",
  12: "返航阶段到达 Home 点上方后请求（降落）",
  13: "飞行器高度下降，距地面 0.7m（二段降落限低）时，继续下降导致（降落）",
  14: "App、SDK 等设备强制突破限低保护进行（降落）",
  15: "因为周围有航班经过而请求（返航、降落）",
  16: "因为高度控制失败请求（返航、降落）",
  17: "智能低电量返航后进入（降落）",
  18: "AP控制飞行模式（手动飞行）",
  19: "硬件异常（返航、降落）",
  20: "防触地保护结束（降落）",
  21: "返航取消 (悬停)",
  22: "返航时遇到障碍物（降落）",
  23: "机场场景下大风触发（返航）",
};

// handleModeCodeReasonUpdate 处理模式代码原因更新
const handleModeCodeReasonUpdate = (messageData: any) => {
  if (messageData) {
    if (messageData.hasOwnProperty("reasonCode") && messageData.reasonCode != 0) {
      let msg = modeCodeDict[messageData.reasonCode];
      console.warn("模式代码原因", msg);
      ElNotification({
        title: "无人机提醒",
        message: msg,
        type: "warning",
      });
    }
    // safeAssign(dockInfo.value, messageData);
  }
};
// 处理无人机日志更新
const handleDroneLogUpdate = (messageData: any) => {
  if (messageData) {
    EventBus.emit("historyLog", messageData);
    // console.warn("处理无人机日志更新=======>", messageData);
    // safeAssign(uavLog.value, messageData);
  }
};

// 处理无人机实时状态更新
const handleLiveStatusUpdate = (messageData: any) => {
  if (messageData) {
    // console.warn('handleLiveStatusUpdate======>', messageData);
    // safeAssign(uavInfo.value, messageData);
    // EventBus.emit('cameraInfo', messageData)

    if (messageData && messageData.length > 0) {
      let resData = messageData.filter((item) => {
        return item.video_id.includes(
          dockInfo.value.modeCode == "WORKING" ? props.uavSn : props.dockSn
        );
      });
      // console.warn('handleLiveStatusUpdate======>', resData);
      EventBus.emit("cameraInfo", resData[0]);
      // console.warn('处理无人机实时状态更新 =======> filter', resData[0]);
    }
  }
};
const isNew = ref(false);
// 处理hms 日志更新
const handleHmsLogUpdate = (messageData: any) => {
  if (messageData) {
    isNew.value = true;
    // 添加一个需要手动关闭的Notification通知
    if (messageData.level > 0) {
      ElNotification({
        title: "设备告警",
        message: `检测到该设备${messageData.messageZh}，请及时查看处理`,
        type:
          messageData.level === 0
            ? "info"
            : messageData.level === 1
            ? "warning"
            : "error",
        duration: messageData.level == 2 ? 0 : 10000, // 0表示不会自动关闭
        showClose: true,
        position: "top-right",
        customClass: "hms-notification",
        onClick: () => {
          console.log("用户点击了HMS通知");
          emit("openHmsList");
          isNew.value = false;
          // openHmsLogDetail(messageData);
          // 可以在这里添加点击通知后的处理逻辑
        },
        onClose: () => {
          console.log("用户手动关闭了HMS通知");
          // isNew.value = false;
        },
      });
    }

    // EventBus.emit("historyLog", messageData);
    console.warn("处理hms 日志更新=======>", messageData);
    // safeAssign(uavLog.value, messageData);
  }
};

// 初始获取设备信息（仅用于首次加载）
const getInitialDeviceInfo = async () => {
  loading.value = true;
  try {
    if (props.dockSn) {
      const dock = await DeviceApi.postDeviceInfo({ sn: props.dockSn });
      if (dock && dock.data) {
        safeAssign(dockInfo.value, JSON.parse(dock.data));
      }
    }

    if (props.uavSn) {
      const uav = await DeviceApi.postDroneInfo({ sn: props.uavSn });
      if (uav && uav.data) {
        safeAssign(uavInfo.value, JSON.parse(uav.data));
      }
      if (uav && uav.irMeteringData) {
        EventBus.emit("irInfo", {
          irMeteringData: JSON.parse(uav.irMeteringData),
          longitude: uavInfo.value.longitude,
          latitude: uavInfo.value.latitude,
        });
      }
    }

    // 发放设备信息
    emitDeviceInfo();
  } finally {
    loading.value = false;
  }
};

// WebSocket连接配置
const server = computed(() => {
  const baseUrl = import.meta.env.VITE_BASE_URL || "http://localhost:8080";
  const wsUrl = baseUrl.replace("http", "ws") + "/infra/ws";
  return wsUrl + "?token=" + getRefreshToken();
});

// 使用useWebSocket
const { status, data, send, close, open } = useWebSocket(server.value, {
  autoReconnect: {
    retries: 3,
    delay: 5000,
    onFailed() {
      console.error("WebSocket重连失败");
    },
  },
  heartbeat: {
    message: "ping",
    interval: 30000,
  },
  immediate: false, // 不立即连接，等待手动开启
});

// 连接状态计算属性
const isConnected = computed(() => status.value === "OPEN");
const connectionError = ref<string | null>(null);

onMounted(async () => {
  // 初始获取设备信息
  await getInitialDeviceInfo();

  // 开启WebSocket连接
  open();
});

onUnmounted(() => {
  // 关闭WebSocket连接
  close();
});

// 监听设备SN变化，动态更新订阅
watch(
  [() => props.dockSn, () => props.uavSn],
  ([newDockSn, newUavSn]) => {
    // 当设备SN变化时，重新获取设备信息
    if (newDockSn && newUavSn) {
      getInitialDeviceInfo();
    }
  }
);

// 替换 watchEffect 中的错误状态判断部分：
const statusMap = {
  OPEN: { error: null, log: "WebSocket连接成功" },
  CLOSED: { error: "连接已断开", log: "WebSocket连接断开" },
  CONNECTING: { error: "正在连接...", log: "WebSocket正在连接" },
};

watchEffect(() => {
  const currentStatus = status.value;

  if (currentStatus in statusMap) {
    connectionError.value = statusMap[currentStatus].error;
    console.log(statusMap[currentStatus].log);
  } else {
    // 处理未知状态（包括 null、undefined 等）
    connectionError.value = "连接异常";
    console.error("WebSocket连接异常，当前状态：", currentStatus);
  }
});

// 监听WebSocket接收到的消息
watchEffect(() => {
  if (!data.value) {
    return;
  }

  try {
    // 处理心跳消息
    if (data.value === "pong") {
      return;
    }

    // 解析JSON消息
    const jsonMessage = JSON.parse(data.value);
    const type = jsonMessage.type;
    const content = JSON.parse(jsonMessage.content);

    if (!type) {
      console.error("未知的消息类型：", data.value);
      return;
    }

    // 处理设备信息更新消息  添加处理日志逻辑
    handleWebSocketMessage(type, content);

    // console.log("未处理的消息类型：", type, content);
  } catch (error) {
    // console.error("处理WebSocket消息发生异常：", data.value, error);
  }
});

// 当连接成功时，发送订阅设备信息的消息
watchEffect(() => {
  if (status.value === "OPEN" && props.dockSn && props.uavSn) {
    // 发送订阅设备信息的消息
    const subscribeMessage = JSON.stringify({
      type: "device-info-subscribe",
      content: JSON.stringify({
        dockSn: props.dockSn,
        uavSn: props.uavSn,
      }),
    });
    send(subscribeMessage);
    // console.log("已订阅设备信息：", props.dockSn, props.uavSn);
  }
});
</script>
<style scoped lang="less">
:deep(.el-badge__content.is-fixed) {
  padding: 4px;
  font-size: 10px;
  height: 16px;
  line-height: 16px;
  right: 10px;
}
.device-info-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0 12px;
  background: #081418;
  color: #fff;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  /* 自定义滚动条样式 */
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #333;
    border-radius: 2px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }

  .device-scroll-container {
    flex: 1;
    overflow-y: auto;
    padding-bottom: 40px;
    
    &::-webkit-scrollbar {
      width: 4px;
    }
    &::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
    }
  }

  .icon-box1 {
    width: 30px;
    height: 30px;
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 1000;
    cursor: pointer;
  }

  .svg-icon {
    width: 18px;
    height: 18px;
    fill: #73aba1;
  }

  .icon-80px {
    width: 22px;
    height: 22px;
  }

  .icon-100px {
    width: 26px;
    height: 26px;
  }

  .device-item {
    margin-bottom: 32px;
  }

  .device-item-title {
    width: 100%;
    background: linear-gradient(90deg, rgba(115, 171, 161, 0.2) 0%, transparent 100%);
    border-left: 3px solid #73aba1;
    padding: 8px 12px;
    border-radius: 2px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;

    .icon-box {
      margin-right: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    span {
      font-size: 14px;
      font-weight: bold;
      color: #fff;
    }
  }

  .device-content {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 12px;

    .device-content-item {
      padding: 14px 10px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      width: calc(50% - 6px);
      border-radius: 6px;
      display: flex;
      transition: all 0.3s;

      &:hover {
        background: rgba(115, 171, 161, 0.1);
        border-color: rgba(115, 171, 161, 0.3);
      }

      .icon-box {
        width: 32px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 4px;
      }

      .device-content-item-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 4px;
        
        > div {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .item-title {
          color: rgba(255, 255, 255, 0.6);
          font-size: 12px;
        }
        .item-content {
          color: #fff;
          font-weight: 500;
        }
      }
    }
  }

  .single-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 12px;

    .single-content-item {
      width: 100%;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 14px 10px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      transition: all 0.3s;

      &:hover {
        background: rgba(115, 171, 161, 0.1);
        border-color: rgba(115, 171, 161, 0.3);
      }

      .icon-box {
        width: 32px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 8px;
      }
      
      .device-content-item-info {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        
        > div {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .item-title {
          color: rgba(255, 255, 255, 0.6);
          font-size: 12px;
        }
        .item-content {
          color: #fff;
          font-weight: 500;
        }
      }
    }
  }
}

.mb-15px { margin-bottom: 15px; }
.mt-20px { margin-top: 20px; }
.mt-60px { margin-top: 20px; } // 兼容还没改到的地方
</style>
