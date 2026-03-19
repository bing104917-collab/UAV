import request from '@/config/axios'

// ==========================================
// 1. 原有的设备健康告警 VO
// ==========================================
export interface ManageDeviceHmsVO {
  id: number // 主键id
  hmsId: string // uuid
  tid: string // The tid when the device reports the hms message.
  bid: string // The bid when the device reports the hms message.
  sn: string // Which device reported the message.
  level: number // hms level. 0: notice; 1: caution; 2: warning.
  module: number // Which module's message. 0: flight task; 1:device manage; 2: media; 3: hms.
  hmsKey: string // The key of the hms message, according to which the message text is obtained.
  messageZh: string // Chinese message.
  messageEn: string // English message.
  jobId: string // 任务id
  status: number // 确认状态 0: 未确认; 1: 已确认
  confirmLoading: boolean // 确认加载状态 (前端辅助字段)
}

// ==========================================
// 2. 新增：无人机告警通知配置 VO
// 对应数据库表结构
// ==========================================
export interface DroneNoticeConfigVO {
  id: number // 主键 id
  type: number // 通知类型 (字典: hms_level)。 1: hms 健康级别; 2: 任务级别
  actions: number // 行为 (字典: actions)。 1: 短信; 2: 电话; 3: 全部
  funcName: string // 通知名称 (字典: func_name)
  hmsLevel: number // hms 告警级别 (字典: hms_level)
  hmsName: string // hms 信息名称
  isActive: number // 激活状态。 0: 未激活; 1: 激活
  createTime: string // 创建时间 (通常后端返回 ISO 时间字符串)
  updateTime: string // 修改时间
  creator?: string // 创建者
  updater?: string // 更新者
  deleted?: number // 是否删除
}

// ==========================================
// 3. API 定义
// ==========================================
export const ManageDeviceHmsApi = {
  // 1. 查询设备健康告警 hms 分页
  getManageDeviceHmsPage: async (params: any) => {
    return await request.get({ url: `/dock/manage-device-hms/page`, params })
  },

  // 2. 查询设备健康告警 hms 详情
  getManageDeviceHms: async (id: number) => {
    return await request.get({ url: `/dock/manage-device-hms/get?id=` + id })
  },

  // 3. 确认设备健康告警 hms
  confirmManageDeviceHms: async (data: any) => {
    return await request.put({ url: `/dock/manage-device-hms/qurenHms`, data })
  },

  // 4. 查询无人机告警通知配置分页 (对应新增的数据库表)
  // 建议 params 类型包含: pageNo, pageSize, type, funcName, isActive 等
  getHmsConfigPage: async (params: any) => {
    return await request.get({ url: `/system/drone-notice/page`, params })
  },

  // 5. 更新无人机告警通知配置
  updateDroneNoticeConfig: async (data: DroneNoticeConfigVO) => {
    return await request.put({ url: `/system/drone-notice/update`, data })
  }
}