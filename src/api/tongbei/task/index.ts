import request from '@/config/axios'
import { getTopLeft } from 'ol/extent'

// 巡逻任务 VO
export interface TaskVO {
  id: number // 主键
  taskName: string // 任务名称
  taskNumber: string // 任务编码
  taskType: number // 任务类型
  taskResource: number // 任务来源
  taskPointLongitude: string // 任务位置经度
  taskPointLatitude: string // 任务位置纬度
  taskRegion: string // 任务区域
  taskDesc: string // 任务描述
  taskStatus: number // 任务状态
  taskDirector: string // 任务负责人
  taskContact: string // 任务负责人联系方式
  taskExecMethod: number // 任务执行方式
  taskExecDate: Date // 任务执行日期
  taskExecTime: string // 任务执行时间
  taskExecFrequency: string // 任务执行频率
  flightPlan: number // 飞行计划
  deviceId: number // 设备id
  taskInspectionMethod: number // 任务巡查方式
  file: string // 附件地址
  isContinueFlying: string  // 断点续飞
  isSpotCheck: string  // 图斑核查
  soptFile: string // 图斑文件
  central:  [string, string] // 中心点
  shpJson: string // shpJson 边界

}

// 巡逻任务 API
export const TaskApi = {
  // 查询巡逻任务分页
  getTaskPage: async (params: any) => {
    return await request.get({ url: `/dock/task/page`, params })
  },

  // 查询巡逻任务分页
  getRepeatTaskDetails: async (params: any) => {
    return await request.get({ url: `/dock/task/page`, params })
  },

  // 查询巡逻任务详情
  getTask: async (id: number) => {
    return await request.get({ url: `/dock/task/get?id=` + id })
  },

  // 新增巡逻任务
  createTask: async (data: TaskVO) => {
    return await request.post({ url: `/dock/task/create`, data })
  },

  // 修改巡逻任务
  updateTask: async (data: TaskVO) => {
    return await request.put({ url: `/dock/task/update`, data })
  },

  // 删除巡逻任务
  deleteTask: async (id: number) => {
    return await request.delete({ url: `/dock/task/delete?id=` + id })
  },

  // 导出巡逻任务 Excel
  exportTask: async (params) => {
    return await request.download({ url: `/dock/task/export-excel`, params })
  },

  // 一键下发任务
  executeTask: async (data:any) => {
    return await request.postOriginal({ url: `/dock/task/execute-task`, data })
  },

  // 获取头部统计信息
  getTopStatic: async () => {
    return await request.get({ url: `/dock/task/staticTaskTypeInfo`, })
  },

  // 获取任务类型统计
  getTaskTypeChart: async () => {
    return await request.get({ url: `/dock/task/staticTaskTypeAll`, })
  },

  // 获取任务来源统计
  getTaskResourceChart: async () => {
    return await request.get({ url: `/dock/task/staticTaslResourceAll`, })
  },

  // 统计今日所有任务数量
  getDeviceStatusDaylyInfo: async () => {
    return await request.get({ url: `/dock/task-detail/staticDeviceStatusDaylyInfo`, })
  },

  // 统计任务明细关键字数量
  getStaticTaskResourceAll: async () => {
    return await request.get({ url: `/dock/task-detail/staticTaskResourceAll`, })
  },


  // 新增图斑核查任务
  createSpotCheckTask: async (data: TaskVO) => {
    return await request.post({ url: `/dock/task/createSpotTask`, data })
  },

  // 修改图斑核查任务
  updateSpotCheckTask: async (data: TaskVO) => {
    return await request.put({ url: `/dock/task/updateSpotTask`, data })
  },

  
   
  
}
