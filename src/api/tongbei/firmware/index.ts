import request from '@/config/axios'

// Firmware file information VO
export interface ManageDeviceFirmwareVO {
  id: number // 主键 Id
  firmwareId: string // uuid
  fileName: string // The file name of the firmware package, including the file suffix
  firmwareVersion: string // It needs to be formatted according to the official firmware version. 00.00.0000
  objectKey: string // The object key of the firmware package in the bucket.
  fileSize: number // The size of the firmware package.
  fileMd5: string // The md5 of the firmware package.
  workspaceId: string // workspace_id
  releaseNote: string // The release note of the firmware package.
  releaseDate: number // The release date of the firmware package.
  userName: string // The name of the creator.
  status1: number // Availability of the firmware package. 1: available; 0: unavailable
  status: boolean // Availability of the firmware package. 1: available; 0: unavailable
}


// Firmware file information API
export const ManageDeviceFirmwareApi = {
  // 查询Firmware file information分页
  getManageDeviceFirmwarePage: async (params: any) => {
    return await request.get({ url: `/iot/manage-device-firmware/page`, params })
  },

  // 查询Firmware file information详情
  getManageDeviceFirmware: async (id: number) => {
    return await request.get({ url: `/iot/manage-device-firmware/get?id=` + id })
  },

  // 新增Firmware file information
  createManageDeviceFirmware: async (data: ManageDeviceFirmwareVO) => {
    return await request.post({ url: `/iot/manage-device-firmware/create`, data })
  },

  // 修改Firmware file information
  updateManageDeviceFirmware: async (data: ManageDeviceFirmwareVO) => {
    return await request.put({ url: `/iot/manage-device-firmware/update`, data })
  },

  // 删除Firmware file information
  deleteManageDeviceFirmware: async (id: number) => {
    return await request.delete({ url: `/iot/manage-device-firmware/delete?id=` + id })
  },

  // 导出Firmware file information Excel
  exportManageDeviceFirmware: async (params) => {
    return await request.download({ url: `/iot/manage-device-firmware/export-excel`, params })
  }
}