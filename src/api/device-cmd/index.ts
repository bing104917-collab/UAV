import request from '@/config/axios'
import { DeviceCmd, DeviceCmdItemAction } from '@/types/device-cmd'

// const CMD_API_PREFIX = '/control/api/v1'
const CMD_API_PREFIX = '/admin-api/dock/device/'

export interface SendCmdParams {
  dock_sn: string, // 机场cn
  device_cmd: DeviceCmd // 指令
}

export interface PostSendCmdBody {
  action: DeviceCmdItemAction
}
/**
 * 发送机场控制指令
 * @param params
 * @returns
 */
// /control/api/v1/devices/{dock_sn}/jobs/{service_identifier}
// export async function postSendCmd (): Promise<IWorkspaceResponse<{}>> {
//   const resp = await request.post(`${CMD_API_PREFIX}/devices/${params.dock_sn}/jobs/${params.device_cmd}`, body)
//   return resp.data
// }


export const DeviceSendCmdApi = {
  // 发送机场控制指令
  postSendCmd: async (params: SendCmdParams, data?: PostSendCmdBody) => {
    console.log('postSendCmd=====>', params, data)
    return await request.postOriginal({
      url:`/iot/devices/${params.dock_sn}/jobs/${params.device_cmd}`,
      data
    })
  },
  // 切换机场直播摄像头
  positionChange:async (data: any) => {
    return await request.postOriginal({ url: `/iot/live/streams/positionChange`, data })
  },
  // 设备主动上线
  putDeviceActiveOnline: async (deviceSn: string) => {
    return await request.putOriginal({
      url: `/dock/device/online/${deviceSn}`
    })
  },
  // 获取设备任务列表 (仅用于测试)
  getDeviceJobs: async (deviceSn: string) => {
    return await request.getOriginal({
      url: `/iot/devices/${deviceSn}/jobs`
    })
  }
}
