import request from '@/config/axios'

// 安全检查项 VO
export interface SafetyInspectionItemsVO {
  id: number // 主键id
  inspectionItems: string // 检查项
  value: string // 检查项值
  unit: string // 单位
}

// 安全检查项 API
export const SafetyInspectionItemsApi = {
  // 查询安全检查项分页
  getSafetyInspectionItemsPage: async (params: any) => {
    return await request.get({ url: `/dock/safety-inspection-items/page`, params })
  },

  // 查询安全检查项详情
  getSafetyInspectionItems: async (id: number) => {
    return await request.get({ url: `/dock/safety-inspection-items/get?id=` + id })
  },

  // 新增安全检查项
  createSafetyInspectionItems: async (data: SafetyInspectionItemsVO) => {
    return await request.post({ url: `/dock/safety-inspection-items/create`, data })
  },

  // 修改安全检查项
  updateSafetyInspectionItems: async (data: SafetyInspectionItemsVO) => {
    return await request.put({ url: `/dock/safety-inspection-items/update`, data })
  },

  // 删除安全检查项
  deleteSafetyInspectionItems: async (id: number) => {
    return await request.delete({ url: `/dock/safety-inspection-items/delete?id=` + id })
  },

  // 导出安全检查项 Excel
  exportSafetyInspectionItems: async (params) => {
    return await request.download({ url: `/dock/safety-inspection-items/export-excel`, params })
  },
}
