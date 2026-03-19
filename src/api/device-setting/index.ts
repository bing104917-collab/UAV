// import request, { IWorkspaceResponse } from '@/api/http/request'
import request from '@/config/axios'
import { ELocalStorageKey } from '@/types'
import { NightLightsStateEnum, DistanceLimitStatus, ObstacleAvoidance } from '@/types/device-setting'

// const MNG_API_PREFIX = '/manage/api/v1'
const workspaceId: string = localStorage.getItem(ELocalStorageKey.WorkspaceId) || '2222'

export interface PutDevicePropsBody {
  night_lights_state?: NightLightsStateEnum;// 夜航灯开关
  height_limit?: number;// 限高设置
  distance_limit_status?: DistanceLimitStatus;// 限远开关
  obstacle_avoidance?: ObstacleAvoidance;// 飞行器避障开关设置
  silent_mode?:  number;// 静音模式开关设置
  air_transfer_enable?: number;// 空中回传开关设置
  remaining_power_for_return_home?: number;// 返航预留电量
}



export const DeviceSettingApi = {
  // 设置设备属性
  putDeviceProps: async (deviceSn: string, data?: PutDevicePropsBody) => {
    console.log('putDeviceProps=====>', deviceSn, data)
    return await request.putOriginal({
      url:`/iot/devices/${workspaceId}/devices/${deviceSn}/property`,
      data
    })
  },


}