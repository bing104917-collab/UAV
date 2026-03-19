import request from '@/config/axios'

// 无人机-调度任务审核 VO
export interface TasksVO {
  id: string // 主键 id
  taskLevel: number // 任务等级-- 0应急, 1普通, 2定时
  droneId: number // 此任务对应的设备 id
  scheduledStart: Date // 计划开始时间
  scheduledEnd: Date // 计划结束时间
  actualStart: Date // 实际执行的开始时间
  actualEnd: Date // 实际执行的结束时间
  pointLongitude: string // 指点飞行经度
  systemCode: string // 业务系统 ID
  status: string // 任务状态 0 等待调度 1 进行中(任务已调度)  2 已完成  3 失败  4 等待审核 5 审核成功 6审核驳回
  renewalCount: number // 续期次数
  token: string // token
  tokenExpiry: number // token过期时间
  taskId: number // 对应 task_detail的主键 id
  pointLatitude: string // 指点飞行纬度
  dtId: string // 雪花随机 id
  typeSource: number // 任务来源 1防火 2病虫害 3野生 4耕地
  isExpired: number // 是否过期 0 未过期 1 过期
  planId: number // 航线 id
  executionMode: number // 执行方式 0航线执行 1指点飞行
  msg: string // 审核信息
}

// 无人机-调度任务审核 API
export const TasksApi = {
  // 查询无人机-调度任务审核分页
  getTasksPage: async (params: any) => {
    return await request.get({ url: `/dock/drone/tasks/page`, params })
  },

  // 查询无人机-调度任务审核详情
  getTasks: async (id: number) => {
    return await request.get({ url: `/dock/drone/tasks/get?id=` + id })
  },

  // 审批无人机-调度任务审核
  approveTasks: async (data: { id: number, status: number, msg: string }) => {
    return await request.post({ url: `/dock/task-schedule/shenhe`, data })
  },

  // 新增无人机-调度任务审核
  createTasks: async (data: TasksVO) => {
    return await request.post({ url: `/dock/drone/tasks/create`, data })
  },

  // 修改无人机-调度任务审核
  updateTasks: async (data: TasksVO) => {
    return await request.put({ url: `/dock/drone/tasks/update`, data })
  },

  // 删除无人机-调度任务审核
  deleteTasks: async (id: number) => {
    return await request.delete({ url: `/dock/drone/tasks/delete?id=` + id })
  },

  // 导出无人机-调度任务审核 Excel
  exportTasks: async (params) => {
    return await request.download({ url: `/dock/drone/tasks/export-excel`, params })
  },

  //获取该用户的无人机权限
  hasTakeOffPermission: async (id: any) => {
    return await request.get({ url: `/dock/task-schedule/hasTakeOffPermission?id=` + id })
  },



  // 一键起飞
  takeoffTasks: async (id: number) => {
    return await request.get({ url: `/dock/task-schedule/taskoff?id=` + id })
  }
}