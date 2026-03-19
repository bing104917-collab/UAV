import { defineStore } from 'pinia'
import { store } from '../../index'
import { EDeviceTypeName } from '../../../types/index'
import {
  Device,
  DeviceHms,
  DeviceOsd,
  DeviceStatus,
  DockOsd,
  GatewayOsd,
  OSDVisible,
} from '@/types/device'
// import { getLayers } from '@/api/layer'
import { LayerType } from '@/types/mapLayer'
import { WaylineFile } from '@/types/wayline'
import { DevicesCmdExecuteInfo } from '@/types/device-cmd'

export const useDockStore = defineStore('useWorkFlow', {
  state: () => ({
    Layers: [
      {
        name: 'default',
        id: '',
        is_distributed: true,
        elements: [],
        is_check: false,
        is_select: false,
        type: 1
      },
      {
        name: 'share',
        id: '',
        is_distributed: true,
        elements: [],
        is_check: false,
        is_select: false,
        type: 2
      }
    ],
    layerBaseInfo: {} as Record<string, string>,
    drawVisible: false,
    livestreamOthersVisible: false,
    livestreamAgoraVisible: false,
    coverMap: {} as Record<string, any[]>,
    wsEvent: {
      mapElementCreat: {},
      mapElementUpdate: {},
      mapElementDelete: {}
    },
    deviceStatusEvent: {
      deviceOnline: {} as DeviceStatus,
      deviceOffline: {}
    },
    markerInfo: {
      coverMap: {} as Record<string, any>,
      pathMap: {} as Record<string, any[]>
    },
    deviceState: {
      gatewayInfo: {} as Record<string, GatewayOsd>,
      deviceInfo: {} as Record<string, DeviceOsd>,
      dockInfo: {} as Record<string, DockOsd>,
      currentSn: '',
      currentType: -1
    },
    osdVisible: {
      sn: '',
      callsign: '',
      model: '',
      visible: false,
      gateway_sn: '',
      is_dock: false,
      payloads: null
    } as OSDVisible,
    waylineInfo: {} as WaylineFile,
    dockInfo: {} as Device,
    hmsInfo: {} as Record<string, DeviceHms[]>,
    devicesCmdExecuteInfo: {} as DevicesCmdExecuteInfo,
    mqttState: null as any,
    clientId: ''
  }),

  actions: {
    SET_LAYER_INFO(info: any) {
      this.Layers = info
    },
    SET_DEVICE_INFO(info: { sn: string; data: DeviceOsd | any }) {
      // console.warn('SET_DEVICE_INFO====>', info.sn, info.data, info)
      this.deviceState.deviceInfo[info.sn] = info.data
      this.deviceState.currentSn = info.sn
      this.deviceState.currentType = EDeviceTypeName.Aircraft
    },
    SET_GATEWAY_INFO(info: { sn: string; host: GatewayOsd }) {
      this.deviceState.gatewayInfo[info.sn] = info.host
      this.deviceState.currentSn = info.sn
      this.deviceState.currentType = EDeviceTypeName.Gateway
    },

    SET_DOCK_INFO(info: { sn: string; data: any }) {
      // console.warn('SET_DOCK_INFO====>', info)
      if (Object.keys(info.data).length === 0) {
        return
      }
      if (! this.deviceState.dockInfo[info.sn]) {
        this.deviceState.dockInfo[info.sn] = {}  as DockOsd
      }
      this.deviceState.currentSn = info.sn
      this.deviceState.currentType = EDeviceTypeName.Dock
      const dock = this.deviceState.dockInfo[info.sn] 
      if (info.data.modeCode !== undefined) {
        dock.basicOsd = info.data
        return
      }
      if (info.data.wirelessLink) {
        dock.linkOsd = info.data
        return
      }
      if (info.data.jobNumber !== undefined) {
        dock.workOsd = info.data
      }
    },
    // async getAllElement() {
    //   const result = await getLayers({
    //     groupId: '',
    //     isDistributed: true
    //   })
    //   this.setLayerInfo(result.data?.list)
    // },
    updateElement(content: { type: 'is_check' | 'is_select'; id: string; bool: boolean }) {
      const key = content.id.replaceAll('resource__', '')
      const layer = this.Layers.find((item) => item.id === key)
      if (layer) {
        layer[content.type] = content.bool
      }
    },
    SET_DRAW_VISIBLE_INFO(bool) {
      this.drawVisible = bool
    },
    SET_LIVESTREAM_OTHERS_VISIBLE(bool) {
      this.livestreamOthersVisible = bool
    },
    SET_LIVESTREAM_AGORA_VISIBLE(bool) {
      this.livestreamAgoraVisible = bool
    },
    SET_MAP_ELEMENT_CREATE(info) {
      this.wsEvent.mapElementCreat = info
    },
    SET_MAP_ELEMENT_UPDATE(info) {
      this.wsEvent.mapElementUpdate = info
    },
    SET_MAP_ELEMENT_DELETE(info) {
      this.wsEvent.mapElementDelete = info
    },
    SET_DEVICE_ONLINE(info) {
      console.warn('SET_DEVICE_ONLINE+++++', info)
      this.deviceStatusEvent.deviceOnline = info  
    },
    SET_DEVICE_OFFLINE(info) {
      console.warn('SET_DEVICE_OFFLINE++++++', info)
      this.deviceStatusEvent.deviceOffline = info
      delete this.deviceState.gatewayInfo[info.sn]
      delete this.deviceState.deviceInfo[info.sn]
      delete this.deviceState.dockInfo[info.sn]
      delete this.hmsInfo[info.sn]


      console.error('SET_DEVICE_OFFLINE++++++', this.deviceState)

      // delete this.markerInfo.coverMap[info.sn]
      // delete this.markerInfo.pathMap[info.sn]
    },
    SET_OSD_VISIBLE_INFO(info) {
      this.osdVisible = info
    },
    SET_SELECT_WAYLINE_INFO(info) {
      this.waylineInfo = info
    },
    SET_SELECT_DOCK_INFO(info) {
      this.dockInfo = info
    },
    SET_DEVICE_HMS_INFO(info) {
      const hmsList: Array<DeviceHms> = this.hmsInfo[info.sn]
      this.hmsInfo[info.sn] = info.host.concat(hmsList ?? [])
    },
    SET_DEVICES_CMD_EXECUTE_INFO(info) {
      console.warn('SET_DEVICES_CMD_EXECUTE_INFO====>', info)
      // 保存设备指令ws消息推送
      if (!info.sn) {
        return
      }
      if (this.devicesCmdExecuteInfo[info.sn]) {
        
        const index = this.devicesCmdExecuteInfo[info.sn].findIndex(cmdExecuteInfo => cmdExecuteInfo.biz_code &&
          cmdExecuteInfo.biz_code === info.biz_code
        )
        if (index >= 0) {
          // 丢弃前面的消息
          if (this.devicesCmdExecuteInfo[info.sn][index].timestamp > info.timestamp) {  
            return
          }
          this.devicesCmdExecuteInfo[info.sn][index] = info
        } else {
          this.devicesCmdExecuteInfo[info.sn].push(info)
        }
      } else {
        this.devicesCmdExecuteInfo[info.sn] = [info]
      }
      // console.warn('devicesCmdExecuteInfo====>', this.devicesCmdExecuteInfo)
    },
    SET_MQTT_STATE(mqttState) {
      this.mqttState = mqttState
    },
    SET_CLIENT_ID(clientId) {
      this.clientId = clientId  
    }
  }
})

export const useDockStoreWithOut = () => {
  return useDockStore(store)
}
