import request from '@/config/axios'

// 巡逻任务 VO
export interface TaskDetailVO {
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
  waylineEndTime: Date // 创建时间
  auditRemarks: string // 审核备注信息
  auditStatus: number // 审核状态,0通过，1不通过
  taskDaysInfo: string // 任务天数
  taskPeriodsInfo: string // 任务间隔数
  beginTime: number // planned begin time
  endTime: number // planned end time
  jobId: string // uuid
  completedTime: number // 结束时间
  isContinueFlying: string // 断点续飞
  mediaCountInfo: object // 媒体文件
}

// 巡逻任务 API
export const TaskDetailApi = {
  // 查询计划分页
  getTaskDetailPage: async (params: any) => {
    return await request.get({ url: `/dock/task-detail/page`, params })
  },

  // 查询结果分页
   getTaskDetailPageCompleted: async (params: any) => {
    return await request.get({ url: `/dock/task-detail/pageCompleted`, params })
  },

  // 查询巡逻任务详情
  getTaskDetail: async (id: number) => {
    return await request.get({ url: `/dock/task-detail/get?id=` + id })
  },

  // 新增巡逻任务
  createTaskDetail: async (data: TaskDetailVO) => {
    return await request.post({ url: `/dock/task-detail/create`, data })
  },

  // 修改巡逻任务
  updateTaskDetail: async (data:any) => {
    return await request.put({ url: `/dock/task-detail/updateStatus`, data })
  },

  // 删除巡逻任务
  deleteTaskDetail: async (id: number) => {
    return await request.delete({ url: `/dock/task-detail/delete?id=` + id })
  },

  // 导出巡逻任务 Excel
  exportTaskDetail: async (params) => {
    return await request.download({ url: `/dock/task-detail/export-excel`, params })
  },
  
  // 统计当天所有任务数量
  getDeviceStatusDaylyInfo: async () => {
    return await request.get({ url: `/dock/task/task-detail/sstaticDeviceStatusDaylyInfo`, })
  },

  // 获取设备最近一次任务详情
  getLastTaskDetailByDeviceId: async (params) => {
    return await request.get({ url: `/dock/task-detail/getLastTaskDetailByDeviceId?`, params })
  },

  // 获取设备预警列表
  getWarningList: async (params) => {
    return await request.get({ url: `/dock/patrol/device-drone-ir-warning/page?`, params })
  },



  // 下载任务报告 Excel
  downloadTaskReport: async (params) => {
    return await request.download({ url: `/dock/task-detail/patrolExport`, params })
  },



  // 下载任务报告 Excel压缩包
  downloadTaskReportZip: async (params) => {
    return await request.download({ url: `/dock/task-detail/patrolExportBatch`, params })
  },



  
}
