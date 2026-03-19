import request from '@/config/axios'

// 喊话器 VO
export interface MegaphoneVO {
  id:number //主键
  deviceSn:string //设备sn码
  serialNumber:number //设备序列号
  deviceName:string //设备名
  head:string //喊话标题
  message:string //喊话内容
  createTime:Date // 创建时间
  status:number // 喊话器状态
}

// 喊话器 API
export const MegaphoneApi = {
   // 查询喊话器分页
   getMegaphonePage: async (params: any) => {
    return await request.get({ url: `/dock/megaphone/page`, params })
  },

  // 删除喊话器
  deleteMegaphone: async (id: number) => {
    return await request.delete({ url: `/dock/megaphone/delete?id=` + id })
  },

  // 获取喊话器
  getMegaphone: async (id: number) => {
    return await request.get({ url: `/dock/megaphone/get?id=` + id })
  },

   // 新增喊话器
   createMegaphone: async (data: any) => {
    return await request.post({ url: `/dock/megaphone/create`, data })
  },

  // 修改喊话器
  updateMegaphone: async (data: any) => {
    return await request.put({ url: `/dock/megaphone/update`, data })
  },

  // 获取喊话器列表
  getMegaphoneList: async (params: any) => {
    return await request.get({ url: `/dock/megaphone/list`, params })
  },

  // 发送喊话
  sendMegaphone: async (data:any) => {
    return await request.post({url: `dock/device/publisToMqttSpeaker`, data})
  },

  // 停止喊话
  stopMegaphone: async (data:any) => {
    return await request.post({url: `dock/device/publisToStopMqttSpeaker`, data})
  },

  // 音量设置
  soundMegaphone: async (data:any) => {
    return await request.post({url: `dock/device/volume_set`, data})
  },

  // 播放设置
  modeMegaphone: async (data:any) => {
    return await request.post({url: `dock/device/volume_set`, data})
  }
}