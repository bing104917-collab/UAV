import { postTakeoffToPoint } from '@/api/drone-control/drone'
import request from '@/config/axios'

const groupId = 2222 // 组织id

// 巡逻设备 VO
export interface DeviceVO {
  id: number // 主键id
  deviceName: string // 设备名称
  deviceType: number // 设备类型，1机场，2，无人机
  deviceSn: string // 设备sn码
  firmwareVersion: string // 固件版本
  belongingProject: number // 所属项目
  startTime: Date // 首次注册时间
  picUrl: string // 图片地址
  longitude: string // 经度
  latitude: string // 纬度
  subType: number // 子设备类型
  remark: string // 备注
  domain: number // 无人机domain
  firmwareStatus: number // 固件状态
  firmwareProgress: string // 固件升级进度
  children: DeviceVO // 子设备
  deviceModelKey: string // 设备模型key
  typeDict: string // 设备类型字典
  deviceStatus: number // 设备状态
  modeCode: string // 设备运行状态
  childSn: string // 子设备sn码
  basicMaintenanceTime: number // 基础保养时间天数 =0未超期 大于0就是超期的天数
  regularMaintenanceTime: number // 常规保养时间天数 =0未超期 大于0就是超期的天数
  linkUserPhone: string // 联系人电话
  maintenanceInfoVO: MaintenanceInfoVO // 保养信息
}
export interface MaintenanceInfoVO {
  deviceMaintenanceInfoVO: DeviceMaintenanceInfoVO // 无人机保养信息
  dockMaintenanceInfoVO: DockMaintenanceInfoVO // 机场保养信息
}

export interface DeviceMaintenanceInfoVO {
  activationTime: number
  batterySn: string // 电池sn码
  deviceDeepMaintenanceExpire: boolean   
  deviceDeepMaintenanceExpireDays: number
  deviceDeepMaintenanceRemainDaysStr: string
  deviceRegularMaintenanceExpire: boolean
  deviceRegularMaintenanceExpireDays: number
  deviceRegularMaintenanceRemainDaysStr: string
  deviceSn: string
  highVoltageStorageDays: number
  industryWorryDate: string // 行业关注日期
  loopTimes: number // 循环次数
  osdDroneMaintainStatus: any // 无人机保养状态
  totalFlightDistance: number // 总飞行距离
  totalFlightSorties: number // 总飞行次数
  totalFlightTime: number // 总飞行时间
}

export interface DockMaintenanceInfoVO {
  accTime:number
  activationTime:number
  dockBasicMaintenanceExpire:boolean
  dockBasicMaintenanceExpireDays:number
  dockBasicMaintenanceRemainDaysStr:string
  dockRegularMaintenanceExpire:boolean
  dockRegularMaintenanceExpireDays:number
  dockRegularMaintenanceRemainDaysStr:string
  dockSn:string
  industryWorryDate : string // 行业关注日期
  jobNumber:string
  osdDroneMaintainStatus:any
}



export interface DeviceListVO {
  value: number // 主键id
  label: string // 设备名称
}

// 巡逻设备 API
export const DeviceApi = {
  // 查询巡逻设备分页
  getDevicePage: async (params: any) => {
    return await request.get({ url: `/dock/device/page`, params })
  },

  // 查询巡逻所有设备
  getDeviceList: async () => {
    return await request.get({ url: `/dock/device/list` })
  },

  // 查询设备统计
  getDeviceStatusInfo: async (arams: any) => {
    return await request.get({ url: `/dock/device/staticDeviceStatusInfo` })
  },

  // 查询巡逻设备详情
  getDevice: async (id: number) => {
    return await request.get({ url: `/dock/device/get?id=` + id })
  },

  // 新增巡逻设备
  createDevice: async (data: DeviceVO) => {
    return await request.post({ url: `/dock/device/create`, data })
  },

  // 修改巡逻设备
  updateDevice: async (data: DeviceVO) => {
    return await request.put({ url: `/dock/device/update`, data })
  },

  // 删除巡逻设备
  deleteDevice: async (id: number) => {
    return await request.delete({ url: `/dock/device/delete?id=` + id })
  },

  // 导出巡逻设备 Excel
  exportDevice: async (params) => {
    return await request.download({ url: `/dock/device/export-excel`, params })
  },


  // 获取设备参数
  postDeviceInfo: async (params) => {
    return await request.get({ url: `/dock/device-param/getDeviceParamBySn`, params })
  },

   // 获取无人机参数
   postDroneInfo: async (params) => {
    return await request.get({ url: `/dock/device-param/getDockDroneParamBySn`, params })
  },

  // 开始直播
  startLive: async (data) => {
    return await request.post({ url: `/dock/device/start`, data })
  },

  // 停止直播
  stopLive: async (data) => {
    return await request.post({ url: `/dock/device/stop`, data })
  },

  // 切换直播镜头
  changeLive: async (data) => {
    return await request.postOriginal({ url: `/dock/device/liveSwitch`, data })
  },

  // 切换直播清晰度
  changeLiveQuality: async (data) => {
    return await request.postOriginal({ url: `/dock/device/liveUpdate`, data })
  },

  // 设备一键返航
  returnHome: async (dockSn) => {
    return await request.postOriginal({ url: `/dock/device/${dockSn}/jobs/return_home` })
  },
  
  // 取消一键返航
  cancelReturnHome: async (dockSn) => {  
    return await request.postOriginal({ url: `/dock/device/${dockSn}/jobs/return_home_cancel` })
  },
  
  // 获取飞行任务进度
  getFlightTaskProgreBySn: async (data) => {  
    return await request.post({ url: `/dock/dock-flight-task-progress/${data.url}`, data })
  },

  // // 暂停任务 or 继续任务 0暂停 1继续
  // handlePauseTask: async (data) => {
  //   return await request.postOriginal({ url: `/dock/device/${groupId}/jobsInfo/${data.taskId}`, data:{status:data.status} })
  // },

  // 获取照片列表
  getFilesByJobId: async (id: any) => {
    return await request.get({ url: `/dock/wayline-file/filesByJobId/${id}` })

  },

  // 拍摄照片录像cmd
  getCameraPhotoTake: async (data: any) => {
    return await request.post({ url: `/dock/device/${data.dockSn}/payload/commands`,data})
  },

  // 获取权限payload
  getAuthorityPayload: async (data: any) => {
    return await request.post({ url: `/dock/device/${data.dockSn}/authority/payload`,data})
  },

  // 设备绑定
  getRegister: async (data: any) => {
    return await request.post({ url: `/dock/device/register`,data})
  },

  // 大屏统计已有设备状态
  getStaticDeviceDPStatus: async () => {
    return await request.get({ url: `/dock/device/staticDeviceDPStatus` })
  },

  // 飞机任务统计
  getStaticFlightJobTypes: async () => {
    return await request.get({ url: `/dock/task-detail/staticFlightJobTypes` })
  },

  // 统计任务所有类型数量
  getStaticTaskTypeAll: async () => {
    return await request.get({ url: `/dock/task/staticTaskTypeAll` })
  },

  // 统计飞行架次
  getStaticFlightSorties: async () => {
    return await request.get({ url: `/dock/task/staticFlightSorties` })
  },

  // 统计每个月飞机的飞行时长
  getStatisticalDuration: async () => {
    return await request.get({ url: `/dock/task/statisticalDuration` })
  },

  // 统计所有飞机飞行数据
  getStatisticalFlightInfo: async () => {
    return await request.get({ url: `/dock/task/statisticalFlightInfo` })
  },

  // 统计任务类型数量
  getStaticTaskTypeInfo: async () => {
    return await request.get({ url: `/dock/task-detail/staticTaskTypeInfo` })
  },

   // 统计今日任务类型数量
   getStaticDaylyTaskTypeInfo: async () => {
    return await request.get({ url: `/dock/task-detail/staticDaylyTaskTypeInfo` })
  },


  // 获取权限mqtt连接
  postDrc: async (data: any) => {
    return await request.postOriginal({  url: `/dock/device/workspaces/${groupId}/drc/connect`, data})
  },

  // 进入飞行控制 （建立drc连接&获取云控控制权）
  postDrcEnter: async (data: any) => {
    return await request.postOriginal({  url: `/dock/device/workspaces/${groupId}/drc/enter`, data})
  },

  // 退出飞行控制 （退出drc连接&退出云控控制权）
  postDrcExit: async (data: any) => {
    return await request.postOriginal({  url: `/dock/device/workspaces/${groupId}/drc/exit`, data})
  },

  //设置AI识别置信度模式 {"0":"无效值","1":"计数模式","2":"搜救模式","3":"用户自定义模式"}
  // data: {
  //   "scoreMode": 1
  //   "dockSn": "dockSn"
  // }
  postAIDetectionConfidence: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_identify_confidence/${data.scoreMode}`, data})
  },

  // AI模型开启或关闭 on 1 | off 0
  // data: {
  //   "on": 1
  //   "dockSn": "dockSn"
  // }
  
  postAIDetectionSet: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_identify_set/${data.on}`, data})
  },
 
  //AI模型选择 0 1 2 // 0 dji大疆 1  自定义
  // data: {
  //   "index": 0
  //   "dockSn": "dockSn"
  // }
  postAIModelSelect: async (data: any) => {
    return await request.postOriginal({ url: `iot/control/api/v1/workspaces/${groupId}/drc_ai_model_select/${data.index}`, data})
  },

  // AI跟随开关设置 0 关闭 1 开启
  // data: {
  //   "on": 1
  //   "dockSn": "dockSn"
  // }
  postAISpotlightZoomSet: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_spotlight_zoom_set/${data.on}`, data})
  },

  // AI识别目标跟随 0 关闭 1 开启
  // data: {
  //   "on": 1
  //   "dockSn": "dockSn"
  // }
  postAISpotlightZoomTrack: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_spotlight_zoom_track/${data.target_index}`, data})
  },  

  // AI框选目标跟随 0 关闭 1 开启
  // data: {
  //     "centerX": 79,
  //     "centerY": 79,
  //     "height": 36,
  //     "width": 53,
  //     "dockSn": "8UUXN3500A02BW"
  // }
  postAISpotlightZoomSelect: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_spotlight_zoom_select/`, data})
  },

  // AI框选目标跟随确认 
  postAISpotlightZoomConfirm: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_spotlight_zoom_confirm/`, data})
  },

  // 停止目标跟随
  postAISpotlightZoomStop: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_spotlight_zoom_stop/`, data})
  },

  // 设置AI识别置信度
  postAIDetectionScoreSet: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_identify_score_set/${data.score}`, data})
  },

  // 重置AI识别置信度
  postAIDetectionScoreReset: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_identify_score_reset/`, data})
  },

  // 设置AI识别目标过滤列表
  // data: {
  //   "filters": [
  //     1,
  //     2,
  //       3
  //   ],
  //   "dockSn": "dockSn"
  // }
  postAIDetectionFilterSet: async (data: any) => {
    return await request.postOriginal({ url: `/iot/control/api/v1/workspaces/${groupId}/drc_ai_identify_filter_set/`, data})
  },

  // 获取全局AI配置
  getAIDetectionGlobalConfig: async () => {
    return await request.getOriginal({ url: `/dock/ai-template/list-all-simple` })
  },

  // 保存全局AI配置
  saveAIDetectionGlobalConfig: async (data: any) => {
    return await request.getOriginal({ url: `/dock/ai-template/save-global`, data })
  },

  // 分屏直播控制
  postSplitScreenSet: async (data: any) => {
    return await request.postOriginal({ 
      url: `/iot/devices/${data.dockSn}/payload/commands`, 
      data: {
        cmd: "camera_screen_split",
        data: {
          payloadIndex: data.payloadIndex || '99-0-0',
          enable: data.enable
        }
      }
    })
  },

  // 拍摄照片录像cmd
  cameraAim: async (data: any) => {
    return await request.postOriginal({ url: `/dock/device/${data.dockSn}/payload/aimZoom`,data})
  },

  // 获取直播相关参数
  getLiveStatusParamBySn: async (params) => {
    return await request.get({ url: `/dock/device-param/getLiveStatusParamBySn?`, params })
  },

  // 暂停任务 or 继续任务 0暂停 1继续
  handlePauseTask: async (data) => {
    return await request.postOriginal({ url: `/dock/device/publisToMqtt`, data:{
      "topic": `thing/product/${data.gatewaySn}/services`,
      "data": {
      },
      "method": data.method
  }})
  },

  // 预警信息上报
  postWarningInfo: async (data: any) => {
    return await request.postOriginal({ url: `/dock/patrol/device-drone-ir-warning/waringPublish`,data})
  },








}
