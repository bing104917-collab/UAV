import request from '@/config/axios'
import { DeviceFirmwareTypeEnum } from '@/types/device'


// 设备升级信息参数 VO
export interface GetDeviceUpgradeInfoParams {
  device_name: string
}

// 设备升级信息响应 VO
export interface GetDeviceUpgradeInfoRsp {
  deviceName: string
  productVersion: string
  releaseNote: string
  releasedTime: string
}

// 设备升级信息 VO
export interface UpgradeDeviceInfo {
  deviceName: string
  sn: string
  productVersion: string
  firmwareUpgradeType: DeviceFirmwareTypeEnum // 1-普通升级，2-一致性升级
}

export type DeviceUpgradeBody = UpgradeDeviceInfo[]

// 设备升级 API
export const DeviceUpgradeApi = {
  // 获取设备升级信息
  getDeviceUpgradeInfo: async (params: GetDeviceUpgradeInfoParams) => {
    return await request.get({ 
      url: `iot/manage-device-firmware/firmware-release-notes/latest`, 
      params 
    })
  },

  // 设备升级
  postDeviceUpgrade: async (workspace_id: string, body: DeviceUpgradeBody) => {
    return await request.post({ 
      url: `/iot/devices/${workspace_id}/devices/ota`, 
      data: body 
    })
  }
}
