import { commonColor } from '@/utils/color'
import { NightLightsStateEnum, DistanceLimitStatus, ObstacleAvoidance } from './device-setting'
import { AlarmModeEnum, BatteryStoreModeEnum, DroneBatteryStateEnum, FourGLinkStateEnum, SdrLinkStateEnum, LinkWorkModeEnum } from './airport-tsa'
import { CameraMode } from '@/types/live-stream'

// 导入所有设备图片资源
import dock1 from "@/assets/imgs/images/dock/dock1.png";
import dock2 from "@/assets/imgs/images/dock/dock2.png";
import dock3 from "@/assets/imgs/images/dock/dock3.png";
import m30 from "@/assets/imgs/images/dock/m30.png";
import mt30t from "@/assets/imgs/images/dock/mt30t.png";
import m300rtk from "@/assets/imgs/images/dock/m300rtk.png";
import m350rtk from "@/assets/imgs/images/dock/m350rtk.png";
import m400 from "@/assets/imgs/images/dock/m400.png";
import m3e from "@/assets/imgs/images/dock/m3e.png";
import m3t from "@/assets/imgs/images/dock/m3t.png";
import m4d from "@/assets/imgs/images/dock/m4d.png";
import m4e from "@/assets/imgs/images/dock/m4e.png";
import m4t from "@/assets/imgs/images/dock/m4t.png";
import m4td from "@/assets/imgs/images/dock/m4td.png";
import mt30 from "@/assets/imgs/images/dock/mt30.png";

export interface DeviceValue {
  key: string; // 'domain-type-subtype'
  domain: string; // 表示一个领域，作为一个命名空间，暂时分 飞机类-0, 负载类-1,RC类-2,机场类-3 4种
  type: number; // 设备类型枚举
  device_model_key: string; // 设备型号key
  sub_type: number; // 设备类型枚举 负载一般表示镜头
}

// domain
export enum DOMAIN {
  DRONE = '0', // 飞行器
  PAYLOAD = '1', // 负载
  RC = '2', // 遥控
  DOCK = '3', // 机场
}

// DJI飞机类型
export enum DRONE_TYPE {
  M30 = 67,
  M300 = 60,
  Mavic3EnterpriseAdvanced= 77,
  M350 = 89,
  M400 = 103,
  M3D = 91,
  M4D = 100,

}

// DJI负载类型枚举值
export enum PAYLOAD_TYPE {
  FPV = 39,
  H20 = 42,
  H20T = 43,
  H20N = 61,
  H30 = 82,
  H30T = 83,
  EP600 = 50,
  EP800 = 90742,
  M30D = 52,
  M30T = 53,
  XT2 = 26,
  XTS = 41,
  Z30 = 20,
  DockTopCamera = 165,

  M3E = 66,
  M3T = 67,
  M3D = 80,
  M3TD = 81,
  M4D = 98,
  M4TD = 99,
  // UNKNOWN = 65535
}

// RC type
export enum RC_TYPE {
  RC = 56,
  RCPlus = 119,
  RCPlus2 = 174,
  RC144 = 144, //DJI RC Pro 行业版	
  
}

// DOCK type
export enum DOCK_TYPE {
  Dock = 1,
  Dock2 = 2,
  Dock3 = 3,
}

// 设备sub_type 从0升序
export enum DEVICE_SUB_TYPE {
  ZERO,
  ONE,
  TWO,
  THREE,
  UNKNOWN = 65535,
}

export const liveTypeEnum = {
  DJI_DOCK: '165-0-7',
  DJI_DOCK2: '165-0-7',
  DJI_DOCK3: '165-0-7',
  M30Camera: '52-0-0',
  M30TCamera: '53-0-0',
  M3E: '66-0-0',
  M3T: '67-0-0',
  M3TA: '129-0-0',
  M3D: '80-0-0',
  M3TD: '81-0-0',
  M4D: '98-0-0',
  M4TD: '99-0-0',
}
export const fpvTypeEnum = {
  M300: '39-0-7',
  M350: '39-0-7',
  M30: '39-0-7',
  M30T: '39-0-7',
  M3D: '176-0-0',
  M3TD: '176-0-0',
  M4D: '176-0-0',
  M4TD: '176-0-0',
}



export const DEVICE_MODEL_KEY = {
  M30: `${DOMAIN.DRONE}-${DRONE_TYPE.M30}-${DEVICE_SUB_TYPE.ZERO}`,
  M30T: `${DOMAIN.DRONE}-${DRONE_TYPE.M30}-${DEVICE_SUB_TYPE.ONE}`,

  M3E: `${DOMAIN.DRONE}-${DRONE_TYPE.Mavic3EnterpriseAdvanced}-${DEVICE_SUB_TYPE.ZERO}`,
  M3T: `${DOMAIN.DRONE}-${DRONE_TYPE.Mavic3EnterpriseAdvanced}-${DEVICE_SUB_TYPE.ONE}`,

  M300: `${DOMAIN.DRONE}-${DRONE_TYPE.M300}-${DEVICE_SUB_TYPE.ZERO}`,
  M350: `${DOMAIN.DRONE}-${DRONE_TYPE.M350}-${DEVICE_SUB_TYPE.ZERO}`,

  M3D: `${DOMAIN.DRONE}-${DRONE_TYPE.M3D}-${DEVICE_SUB_TYPE.ZERO}`,
  M3TD: `${DOMAIN.DRONE}-${DRONE_TYPE.M3D}-${DEVICE_SUB_TYPE.ONE}`,

  M4D: `${DOMAIN.DRONE}-${DRONE_TYPE.M4D}-${DEVICE_SUB_TYPE.ZERO}`,
  M4TD: `${DOMAIN.DRONE}-${DRONE_TYPE.M4D}-${DEVICE_SUB_TYPE.ONE}`,

  FPV: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.FPV}-${DEVICE_SUB_TYPE.ZERO}`,
  H20: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.H20}-${DEVICE_SUB_TYPE.ZERO}`,
  H20T: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.H20T}-${DEVICE_SUB_TYPE.ZERO}`,
  H20N: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.H20N}-${DEVICE_SUB_TYPE.ZERO}`,
  EP600: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.EP600}-${DEVICE_SUB_TYPE.UNKNOWN}`,
  EP800: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.EP800}-${DEVICE_SUB_TYPE.ZERO}`,
  M30Camera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.M30D}-${DEVICE_SUB_TYPE.ZERO}`,
  M30TCamera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.M30T}-${DEVICE_SUB_TYPE.ZERO}`,

  M3ECamera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.M3E}-${DEVICE_SUB_TYPE.ZERO}`,
  M3TCamera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.M3T}-${DEVICE_SUB_TYPE.ZERO}`,
  M3DCamera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.M3D}-${DEVICE_SUB_TYPE.ZERO}`,
  M3TDCamera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.M3TD}-${DEVICE_SUB_TYPE.ZERO}`,
  // M3MCamera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.M3M}-${DEVICE_SUB_TYPE.ZERO}`,

  XT2: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.XT2}-${DEVICE_SUB_TYPE.ZERO}`,
  XTS: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.XTS}-${DEVICE_SUB_TYPE.ZERO}`,
  Z30: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.Z30}-${DEVICE_SUB_TYPE.ZERO}`,
  DockTopCamera: `${DOMAIN.PAYLOAD}-${PAYLOAD_TYPE.DockTopCamera}-${DEVICE_SUB_TYPE.ZERO}`,

  RC: `${DOMAIN.RC}-${RC_TYPE.RC}-${DEVICE_SUB_TYPE.ZERO}`,
  RCPlus: `${DOMAIN.RC}-${RC_TYPE.RCPlus}-${DEVICE_SUB_TYPE.ZERO}`,
  RCPlus2: `${DOMAIN.RC}-${RC_TYPE.RCPlus2}-${DEVICE_SUB_TYPE.ZERO}`,

  Dock: `${DOMAIN.DOCK}-${DOCK_TYPE.Dock}-${DEVICE_SUB_TYPE.ZERO}`,
  Dock2: `${DOMAIN.DOCK}-${DOCK_TYPE.Dock2}-${DEVICE_SUB_TYPE.ZERO}`,
  Dock3: `${DOMAIN.DOCK}-${DOCK_TYPE.Dock3}-${DEVICE_SUB_TYPE.ZERO}`,
}

export const DEVICE_NAME = {
  // drone
  [DEVICE_MODEL_KEY.M30]: 'M30',
  [DEVICE_MODEL_KEY.M30T]: 'M30T',
  [DEVICE_MODEL_KEY.M3E]: 'Mavic 3E',
  [DEVICE_MODEL_KEY.M3T]: 'Mavic 3T',
  // [DEVICE_MODEL_KEY.M3M]: 'Mavic 3M',
  [DEVICE_MODEL_KEY.M300]: 'M300 RTK',
  [DEVICE_MODEL_KEY.M350]: 'M350 RTK',
  [DEVICE_MODEL_KEY.M3D]: 'M3D',
  [DEVICE_MODEL_KEY.M3TD]: 'M3TD',

  // payload
  [DEVICE_MODEL_KEY.FPV]: 'FPV',
  [DEVICE_MODEL_KEY.H20]: 'H20',
  [DEVICE_MODEL_KEY.H20T]: 'H20T',
  [DEVICE_MODEL_KEY.H20N]: 'H20N',
  [DEVICE_MODEL_KEY.EP600]: 'P1',
  [DEVICE_MODEL_KEY.EP800]: 'L1',
  [DEVICE_MODEL_KEY.M30Camera]: 'M30 Camera',
  [DEVICE_MODEL_KEY.M30TCamera]: 'M30T Camera',
  [DEVICE_MODEL_KEY.M3ECamera]: 'Mavic 3E',
  [DEVICE_MODEL_KEY.M3TCamera]: 'Mavic 3T',
  // [DEVICE_MODEL_KEY.M3MCamera]: 'Mavic 3M',
  [DEVICE_MODEL_KEY.XT2]: 'XT2',
  [DEVICE_MODEL_KEY.XTS]: 'XTS',
  [DEVICE_MODEL_KEY.Z30]: 'Z30',
  [DEVICE_MODEL_KEY.DockTopCamera]: 'Dock Camera',
  [DEVICE_MODEL_KEY.M3DCamera]: 'M3D Camera',
  [DEVICE_MODEL_KEY.M3TDCamera]: 'M3TD Camera',

  // rc
  [DEVICE_MODEL_KEY.RC]: 'RC',
  [DEVICE_MODEL_KEY.RCPlus]: 'RC Plus',
  [DEVICE_MODEL_KEY.RCPlus2]: 'RC Plus 2',

  // dock
  [DEVICE_MODEL_KEY.Dock]: 'Dock',
  [DEVICE_MODEL_KEY.Dock2]: 'Dock2',
  [DEVICE_MODEL_KEY.Dock3]: 'Dock3',
}

// 控制权
export enum ControlSource {
  A = 'A',
  B = 'B'
}

export interface PayloadInfo {
  index: number,
  model: string,
  control_source?: ControlSource,
  payload_sn?: string,
  payload_index?: string,
  payload_name?: string,
}

// 设备信息
export interface OnlineDevice {
  model: string,
  callsign: string,
  sn: string,
  mode: number,
  gateway: {
    model: string,
    callsign: string,
    sn: string,
    domain: string,
  },
  payload: PayloadInfo[]
}

// 固件升级类型
export enum DeviceFirmwareTypeEnum {
  PsdkUpgraded = 4, // psdk升级
  ToUpgraded = 3, // 普通升级
  ConsistencyUpgrade = 2, // 一致性升级
}

// 固件升级状态
export enum DeviceFirmwareStatusEnum {
  None = 1, // 无需升级
  ToUpgraded = 2, // 待升级
  ConsistencyUpgrade = 3, // 一致性升级
  DuringUpgrade = 4, // 升级中
}

export const DeviceFirmwareStatus = {
  [DeviceFirmwareStatusEnum.None]: '无需升级',
  [DeviceFirmwareStatusEnum.ToUpgraded]: '待升级',
  [DeviceFirmwareStatusEnum.ConsistencyUpgrade]: '一致性升级',
  [DeviceFirmwareStatusEnum.DuringUpgrade]: '升级中',
}

export const DeviceFirmwareStatusColor = {
  [DeviceFirmwareStatusEnum.None]: commonColor.WHITE,
  [DeviceFirmwareStatusEnum.ToUpgraded]: commonColor.BLUE,
  [DeviceFirmwareStatusEnum.ConsistencyUpgrade]: commonColor.WARN,
  [DeviceFirmwareStatusEnum.DuringUpgrade]: commonColor.NORMAL,
}

export const DeviceFirmwareStatusType = {
  [DeviceFirmwareStatusEnum.None]: '',
  [DeviceFirmwareStatusEnum.ToUpgraded]: 'info',
  [DeviceFirmwareStatusEnum.ConsistencyUpgrade]: 'warning',
  [DeviceFirmwareStatusEnum.DuringUpgrade]: 'primary',
}





export interface Device {
  deviceName: string,
  deviceSn: string,
  nickname: string,
  firmwareVersion: string,
  firmwareStatus: DeviceFirmwareStatusEnum,
  status: string,
  workspaceName: string,
  boundTime: string,
  loginTime: string,
  children?: Device[],
  domain: number,
  type: number,
  firmwareProgress?: string, // 升级进度
  typeDict: string, // 设备类型
}

export interface DeviceStatus {
  sn: string,
  online_status: boolean,
  device_callsign: string,
  user_id: string,
  user_callsign: string
  bound_status: boolean,
  model: string,
  gateway_sn: string,
  domain: number
}

export interface OSDVisible {
  sn: string,
  model: string,
  callsign: string,
  visible: boolean,
  is_dock: boolean,
  gateway_sn: string,
  gateway_callsign: string,
  payloads: null | PayloadInfo [],
}

export interface GatewayOsd {
  capacity_percent: string,
  transmission_signal_quality: string,
  longitude: number,
  latitude: number,
}

export interface OsdCameraLiveview {
  bottom: number,
  left: number,
  right: number,
  top: number,
}
export interface DeviceOsdCamera {
  camera_mode: CameraMode,
  payload_index: string,
  photo_state: number,
  record_time: number,
  recording_state: number,
  remain_photo_num: number,
  remain_record_duration: number,
  liveview_world_region: OsdCameraLiveview
}

export interface DeviceOsd {
  longitude: number,
  latitude: number,
  gear: number,
  modeCode: number | any,
  height: string,
  homeDistance: string,
  horizontalSpeed: string,
  verticalSpeed: string,
  windSpeed: string,
  windDirection: string,
  elevation: string,
  positionState: {
    gpsNumber: string,
    isFixed: number,
    rtkNumber: string
  },
  battery: {
    capacityPercent: string,
    landingPower: string,
    remainFlightTime: number,
    returnHomePower: string,
  },
  nightLightsState?: NightLightsStateEnum | any ;// 夜航灯开关
  heightLimit?: number;// 限高设置
  distanceLimitStatus?: DistanceLimitStatus;// 限远开关
  obstacleAvoidance?: ObstacleAvoidance | any;// 飞行器避障开关设置
  cameras?: DeviceOsdCamera[]
  remainingPowerForReturnHome?: number;// 返航预留电量
}

export enum NetworkStateTypeEnum {
  FOUR_G = 1,
  ETHERNET = 2,
}

export enum NetworkStateQualityEnum {
  NO_SIGNAL = 0,
  BAD = 1,
  POOR = 2,
  FAIR = 3,
  GOOD = 4,
  EXCELLENT = 5,
}

export enum RainfallEnum {
  NONE = 0,
  LIGHT_RAIN = 1,
  MODERATE_RAIN = 2,
  HEAVY_RAIN = 3,
}

export enum DroneInDockEnum {
  OUTSIDE, INSIDE
}

export interface DockBasicOsd {
  networkState?: {
    type: NetworkStateTypeEnum,
    quality: number,
    rate: number,
  },
  droneChargeState?: {  // 充电状态
    state: number,
    capacity_percent: number,
  },
  droneInDock: boolean,
  rainfall: RainfallEnum | any,
  windSpeed: number,
  environmentTemperature: number,
  temperature: number,
  humidity: number,
  latitude: number,
  longitude: number,
  height: number,
  alternateLandPoint?: {
    latitude: number,
    longitude: number,
    height: number,
    safeLandHeight: number,
    isConfigured: number,
    configured: number,
  }
  firstPowerOn: number,
  positionState?: {
    gpsNumber: number,
    isFixed: number,
    rtkNumber: number,
    isCalibration: number,
    calibration:number,
    quality: number,
  },
  storage?: {
    total: number,
    used: number,
  },
  modeCode: number | any,
  coverState: number,
  supplementLightState: number,
  emergencyStopState: number,
  airConditioner?: {
    airConditionerState: number,
    switchTime: number,
  }
  batteryStoreMode?: BatteryStoreModeEnum | any; // 电池保养(存储)模式
  alarmState?: AlarmModeEnum; // 机场声光报警状态
  putterState: number,
  subDevice?: {
    deviceSn?: string,
    deviceModelKey?: string,
    deviceOnlineStatus: number | boolean,
    devicePaired: number,
  },
  // live_capacity?: LiveCapacity; // 直播能力
  // live_status?: Array<LiveStatus>; // 直播状态
}
export enum DrcStateEnum {
  DISCONNECT = 0,
  CONNECTING = 1,
  CONNECTED = 2
}
export interface DockLinkOsd {
  drcState: DrcStateEnum,
  flighttaskPrepareCapacity: number,
  flighttaskStepCode: number,
  mediaFileDetail?: {
    remainUpload: number
  },
  sdr?: {
    upQuality: string,
    downQuality: string,
    frequencyBand: number,
  },
  wirelessLink?:{ // 图传链路<会包括4G和sdr信息
    dongleNumber: number, // dongle 数量
    ['4gLinkState']: FourGLinkStateEnum, // 4g_link_state
    sdrLinkState: SdrLinkStateEnum, // sdr链路连接状态
    linkWorkmode: LinkWorkModeEnum, // 图传链路模式
    sdrQuality: number, // sdr信号质量 0-5
    ['4gQuality']: number, // 4G信号质量 0-5
    ['4gFreqBand']: number,
    ['4gGndQuality']: number,
    ['4gUavQuality']: number,
    sdrFreqBand: number,
  }
}

export interface MaintainStatus {
  state: number,
  last_maintain_type: number,
  last_maintain_time: number,
  last_maintain_work_sorties: number,
}

export interface DockWorkOsd {
  jobNumber: number,
  accTime: number,
  activationTime: number,
  maintainStatus?: {
    maintainStatusArray: MaintainStatus[]
  }
  electricSupplyVoltage: number, 
  workingVoltage: string,
  workingCurrent: string,
  backupBattery?: {
    voltage: number,
    temperature: number,
    switch: number,
  }
  droneBatteryMaintenanceInfo?: { // 飞行器电池保养信息 
    maintenanceState: DroneBatteryStateEnum, // 保养状态
    maintenanceTimeLeft: number, // 电池保养剩余时间(小时)
  }
}

export interface DockOsd {
  basicOsd: DockBasicOsd,
  linkOsd: DockLinkOsd,
  workOsd: DockWorkOsd
}

export enum EModeCode {
  Standby,
  Preparing,
  Ready,
  Manual,
  Automatic,
  Waypoint,
  Panoramic,
  Active_Track,
  ADS_B,
  Return_To_Home,
  Landing,
  Forced_Landing,
  Three_Blades_Landing,
  Upgrading,
  Disconnected,
}

export enum EGear {
  A,
  P,
  NAV,
  FPV,
  FARM,
  S,
  F,
  M,
  G,
  T
}

export enum EDockModeCode {
  Disconnected = -1,
  Idle,
  Debugging,
  Remote_Debugging,
  Upgrading,
  Working,
}

export const EDockModeCodeStatus = {
  [EDockModeCode.Disconnected]: 'DISCONNECTED',
  [EDockModeCode.Idle]: 'IDLE',
  [EDockModeCode.Debugging]: 'DEBUGGING',
  [EDockModeCode.Remote_Debugging]: 'REMOTE_DEBUGGING',
  [EDockModeCode.Upgrading]: 'UPGRADING',
  [EDockModeCode.Working]: 'WORKING',
}




export interface DeviceHms {
  hms_id: string,
  tid: string,
  bid: string,
  sn: string,
  level: number,
  module: number,
  key: string,
  message_en: string,
  message_zh: string,
  create_time: string,
  update_time: string,
  domain: number
}

// TODO: 设备拓扑管理优化
// 设备osd信息
export interface DeviceInfoType {
  gateway: GatewayOsd, // 遥控器
  dock: DockOsd, // 机场
  device: DeviceOsd, // 飞机
}

// 设备图片资源映射
const deviceImageResources = {
  // 机场设备
  DJI_DOCK: dock1,
  DJI_DOCK2: dock2,
  DJI_DOCK3: dock3,
  
  // 无人机设备
  M30: m30,
  M30T: mt30t,
  M300: m300rtk,
  M350: m350rtk,
  M400: m400,
  
  // Mavic 3系列
  M3E: m3e,
  M3T: m3t,
  
  // Mavic 4系列
  M4D: m4d,
  M4E: m4e,
  M4T: m4t,
  M4TD: m4td,
  
  // 其他设备
  MT30: mt30,
  MT30T: mt30t,
};

export const DeviceImageMap: Record<string, any> = deviceImageResources;

// 动作配置类型定义
export interface ActionConfig {
  min: number;
  max: number;
  defaultValue: number;
  step: number;
  label: string;
}

// 动作类型枚举
export enum ActionType {
  YAW = 'aircraftHeading', // 偏航角
  PITCH = 'gimbalPitchRotateAngle', // 俯仰角
  ZOOM = 'zoom', // 变焦
  PHOTO = 'takePhotoType', // 拍照
  ORIENTED_SHOOT = 'orientedShoot', // 定向拍照
  START_RECORD = 'startRecord', // 录像开始
  STOP_RECORD = 'stopRecord', // 录像结束
  PANO_SHOT = 'panoShot', // 全景照片
  HOVER_TIME = 'hoverTime', // 悬停等待
  RECORD_POINT_CLOUD = 'recordPointCloud' // 记录点云
}

// 设备类型对应的动作配置
export const DeviceActionConfigs: Record<string, Record<ActionType, ActionConfig>> = {
  // M30系列设备配置
  [DEVICE_MODEL_KEY.M30]: {
    [ActionType.YAW]: { min: -180, max: 180, defaultValue: 0, step: 1, label: '飞行器偏航角' },
    [ActionType.PITCH]: { min: -90, max: 35, defaultValue: 0, step: 1, label: '负载俯仰角' },
    [ActionType.ZOOM]: { min: 1, max: 112, defaultValue: 1, step: 1, label: '相机变焦' },
    [ActionType.PHOTO]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '拍照' },
    [ActionType.ORIENTED_SHOOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '定向拍照' },
    [ActionType.START_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像开始' },
    [ActionType.STOP_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像结束' },
    [ActionType.PANO_SHOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '全景照片' },
    [ActionType.HOVER_TIME]: { min: 0, max: 1800, defaultValue: 10, step: 1, label: '悬停等待' },
    [ActionType.RECORD_POINT_CLOUD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '记录点云' }
  },
  
  // M30T系列设备配置
  [DEVICE_MODEL_KEY.M30T]: {
    [ActionType.YAW]: { min: -180, max: 180, defaultValue: 0, step: 1, label: '飞行器偏航角' },
    [ActionType.PITCH]: { min: -90, max: 35, defaultValue: 0, step: 1, label: '负载俯仰角' },
    [ActionType.ZOOM]: { min: 1, max: 112, defaultValue: 1, step: 1, label: '相机变焦' },
    [ActionType.PHOTO]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '拍照' },
    [ActionType.ORIENTED_SHOOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '定向拍照' },
    [ActionType.START_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像开始' },
    [ActionType.STOP_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像结束' },
    [ActionType.PANO_SHOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '全景照片' },
    [ActionType.HOVER_TIME]: { min: 0, max: 1800, defaultValue: 10, step: 1, label: '悬停等待' },
    [ActionType.RECORD_POINT_CLOUD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '记录点云' }
  },
  
  // M3E设备配置
  [DEVICE_MODEL_KEY.M3E]: {
    [ActionType.YAW]: { min: -180, max: 180, defaultValue: 0, step: 1, label: '飞行器偏航角' },
    [ActionType.PITCH]: { min: -90, max: 35, defaultValue: 0, step: 1, label: '负载俯仰角' },
    [ActionType.ZOOM]: { min: 1, max: 112, defaultValue: 1, step: 1, label: '相机变焦' },
    [ActionType.PHOTO]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '拍照' },
    [ActionType.ORIENTED_SHOOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '定向拍照' },
    [ActionType.START_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像开始' },
    [ActionType.STOP_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像结束' },
    [ActionType.PANO_SHOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '全景照片' },
    [ActionType.HOVER_TIME]: { min: 0, max: 1800, defaultValue: 10, step: 1, label: '悬停等待' },
    [ActionType.RECORD_POINT_CLOUD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '记录点云' }
  },
  
  // M3T设备配置
  [DEVICE_MODEL_KEY.M3T]: {
    [ActionType.YAW]: { min: -180, max: 180, defaultValue: 0, step: 1, label: '飞行器偏航角' },
    [ActionType.PITCH]: { min: -90, max: 35, defaultValue: 0, step: 1, label: '负载俯仰角' },
    [ActionType.ZOOM]: { min: 1, max: 112, defaultValue: 1, step: 1, label: '相机变焦' },
    [ActionType.PHOTO]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '拍照' },
    [ActionType.ORIENTED_SHOOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '定向拍照' },
    [ActionType.START_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像开始' },
    [ActionType.STOP_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像结束' },
    [ActionType.PANO_SHOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '全景照片' },
    [ActionType.HOVER_TIME]: { min: 0, max: 1800, defaultValue: 10, step: 1, label: '悬停等待' },
    [ActionType.RECORD_POINT_CLOUD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '记录点云' }
  },
  
  // 默认设备配置（通用配置）
  default: {
    [ActionType.YAW]: { min: -180, max: 180, defaultValue: 0, step: 1, label: '飞行器偏航角' },
    [ActionType.PITCH]: { min: -90, max: 35, defaultValue: 0, step: 1, label: '负载俯仰角' },
    [ActionType.ZOOM]: { min: 1, max: 112, defaultValue: 1, step: 1, label: '相机变焦' },
    [ActionType.PHOTO]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '拍照' },
    [ActionType.ORIENTED_SHOOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '定向拍照' },
    [ActionType.START_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像开始' },
    [ActionType.STOP_RECORD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '录像结束' },
    [ActionType.PANO_SHOT]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '全景照片' },
    [ActionType.HOVER_TIME]: { min: 0, max: 1800, defaultValue: 10, step: 1, label: '悬停等待' },
    [ActionType.RECORD_POINT_CLOUD]: { min: 0, max: 1, defaultValue: 0, step: 1, label: '记录点云' }
  }
};

// 获取设备对应的动作配置
export function getActionConfig(deviceModelKey: string, actionType: ActionType): ActionConfig {
  const config = DeviceActionConfigs[deviceModelKey] || DeviceActionConfigs.default;
  return config[actionType] || DeviceActionConfigs.default[actionType];
}
