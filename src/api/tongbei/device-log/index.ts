import request from '@/config/axios'
import { DeviceValue, DOMAIN } from '@/types/device'
import { DeviceLogUploadStatusEnum } from '@/types/device-log'
import { ELocalStorageKey } from '@/types'

const MNG_API_PREFIX = '/iot/manage/api/v1'

const workspaceId: string = localStorage.getItem(ELocalStorageKey.WorkspaceId) || '2222'

export interface GetDeviceUploadLogListParams {
  device_sn: string,
  page: number,
  page_size: number,
  begin_time?: number, // 开始时间
  end_time?: number, // 结束时间
  status?: DeviceLogUploadStatusEnum, // 日志上传状态
  logs_information?: string // 搜索内容
}

export interface BriefDeviceInfo {
  sn: string,
  device_model: DeviceValue,
  device_callsign: string
}

export interface DeviceLogProgressInfo{
  device_sn: string,
  device_model_domain: DOMAIN,
  progress: number, // 进度
  result: number, // 上传结果
  upload_rate: number, // 上传速率
  status: DeviceLogUploadStatusEnum // 上传状态
}

export interface DeviceLogItem {
  bootIndex: number, // 日志id
  startTime: number, // 日志开始时间
  endTime: number, // 日志结束时间
  size: number // 日志大小
}

export interface DeviceLogFileInfo {
  deviceSn: string,
  module: DOMAIN,
  result: number,
  objectKey: string,
  fileId: string,
  list: DeviceLogItem[]
}

export interface DeviceLogFileListInfo {
  files: DeviceLogFileInfo[]
}


export interface GetDeviceUploadLogListRsp {
  logsId: string, // 记录id
  happenTime: string, // 发生时间
  userName: string, // 用户
  logsInformation: string, // 异常描述
  createTime: string, // 上传时间
  status:DeviceLogUploadStatusEnum, // 日志上传状态
  deviceTopo:{ // 设备topo
    hosts: BriefDeviceInfo[],
    parents: BriefDeviceInfo[]
  },
  logsProgress: DeviceLogProgressInfo[], // 日志上传进度
  deviceLogs: DeviceLogFileListInfo // 设备日志
}

// 获取设备日志列表参数
export interface GetDeviceLogListParams {
  device_sn: string,
  domain: DOMAIN[]
}

// 上传设备日志参数
export interface UploadDeviceLogBody {
  device_sn: string
  happen_time: string // 发生时间
  logs_information: string // 异常描述
  files: {
    list: DeviceLogItem[],
    deviceSn: string,
    module: DOMAIN
  }[]
}

// 设备日志上传操作类型
export type DeviceLogUploadAction = 'cancel'

// 取消设备日志上传参数
export interface CancelDeviceLogUploadBody {
  device_sn: string
  status: DeviceLogUploadAction
  moduleList: DOMAIN[]
}

// 删除设备日志上传参数
export interface DeleteDeviceLogUploadBody {
  device_sn: string
  logs_id: string
}

// 获取设备上传日志URL参数
export interface GetUploadDeviceLogUrlParams {
  logs_id: string,
  file_id: string,
}

// 设备日志 API
export const DeviceLogApi = {
  // 获取设备上传日志列表信息
  getDeviceUploadLogList: async (params: GetDeviceUploadLogListParams) => {
    return await request.getOriginal({
      url: `${MNG_API_PREFIX}/workspaces/${workspaceId}/devices/${params.device_sn}/logs-uploaded`,
      params
    })
  },

  // 获取设备日志列表信息
  getDeviceLogList: async (params: GetDeviceLogListParams) => {
    const domain = params.domain || []
    return await request.get({
      url: `${MNG_API_PREFIX}/workspaces/${workspaceId}/devices/${params.device_sn}/logs`,
      params: {
        domain_list: domain.join(',')
      }
    })
  },

  // 上传设备日志
  postDeviceUpgrade: async (body: UploadDeviceLogBody) => {
    return await request.postOriginal({
      url: `${MNG_API_PREFIX}/workspaces/${workspaceId}/devices/${body.device_sn}/logs`,
      data: body
    })
  },

  // 取消上传设备日志
  cancelDeviceLogUpload: async (body: CancelDeviceLogUploadBody) => {
    return await request.deleteOriginal({
      url: `${MNG_API_PREFIX}/workspaces/${workspaceId}/devices/${body.device_sn}/logs`,
      data: body
    })
  },

  // 删除设备日志上传记录
  deleteDeviceLogUpload: async (body: DeleteDeviceLogUploadBody) => {
    return await request.deleteOriginal({
      url: `${MNG_API_PREFIX}/workspaces/${workspaceId}/devices/${body.device_sn}/logs/${body.logs_id}`,
      data: body
    })
  },

  // 获取设备上传日志url
  getUploadDeviceLogUrl: async (params: GetUploadDeviceLogUrlParams) => {
    return await request.getOriginal({
      url: `${MNG_API_PREFIX}/workspaces/${workspaceId}/logs/${params.logs_id}/url/${params.file_id}`
    })
  }
}
