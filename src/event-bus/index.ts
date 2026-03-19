import mitt, { Emitter } from 'mitt'

type Events = {
  deviceUpgrade: any; // 设备升级
  deviceLogUploadProgress: any // 设备日志上传
  flightTaskWs: any // 机场任务消息
  droneControlWs: any // 飞行指令信息
  droneControlMqttInfo: any // drc 链路通知
  flightAreasDroneLocationWs: any
  flightAreasSyncProgressWs: any
  flightAreasUpdateWs: any,
  cameraType: any, // 摄像头类型
  cameraInfo: any, // 摄像头信息
  dockSn:any, // sn码
  dockInfo:any, // 无人机信息
  irInfo:any, // 红外信息
  "trigger-take-photo":any, // 触发拍照
  "trigger-start-recording":any, // 触发录像
  "trigger-pause-mission":any, // 触发悬停
  "trigger-resume-mission":any, // 触发恢复任务
  "return-home":any, // 返航指令
  "setDockSn": any; // 设置基站SN
  "closeMegaphone": any; // 关闭喊话器
  "requestDockSn": any; // 请求基站SN
  "toggle-megaphone": any; // 切换喊话器显示状态
  historyLog: any; // 历史日志
  laserRangingStatus: any; // 激光测距状态
  addPinPoint: any; // 添加 打点广播
};

const emitter: Emitter<Events> = mitt<Events>()

export default emitter
