import { ref, reactive, computed, onUnmounted, watch } from 'vue'
import { useWebSocket } from '@vueuse/core'
import { getRefreshToken } from '@/utils/auth'
import { EBizCode, ERouterName } from '@/types'
import EventBus from '@/event-bus'
import { useDockStore } from '@/store/modules/dock/useDockStore'
import Logger from '@/utils/Logger'

const store = useDockStore()

// WebSocket消息类型定义
interface WebSocketMessage {
  type?: string
  data?: any
  irMeteringData?: any
  sn?: string
  jobId?: string
  droneSn?: string
}

// 设备信息类型
interface DeviceInfo {
  dockSn?: string
  uavSn?: string
}

// 单个WebSocket连接状态接口
interface WebSocketConnectionState {
  isConnected: boolean
  connectionError: string | null
  subscribedDevices: Set<string>
  messageHandlers: Map<string, Function>
}

// 全局WebSocket状态
const globalWebSocketState = reactive({
  // 主连接状态（infra）
  infra: {
    isConnected: false,
    connectionError: null as string | null,
    subscribedDevices: new Set<string>(),
    messageHandlers: new Map<string, Function>()
  } as WebSocketConnectionState,
  
  // IoT连接状态
  iot: {
    isConnected: false,
    connectionError: null as string | null,
    subscribedDevices: new Set<string>(),
    messageHandlers: new Map<string, Function>()
  } as WebSocketConnectionState,
  
  // 全局连接状态
  isAnyConnected: computed(() => globalWebSocketState.infra.isConnected || globalWebSocketState.iot.isConnected),
  
  // 获取指定类型的连接状态
  getConnectionState: (type: WebSocketType) => {
    return globalWebSocketState[type]
  }
})

// 安全赋值函数
const safeAssign = (target: any, source: any) => {
  Object.keys(target).forEach((key) => {
    if (source.hasOwnProperty(key)) {
      if (typeof target[key] === 'object' && !Array.isArray(target[key])) {
        safeAssign(target[key], source[key])
      } else {
        target[key] = source[key]
      }
    }
  })
}

// WebSocket服务器URL定义
type WebSocketType = 'infra' | 'iot'

const getWebSocketUrl = (type: WebSocketType = 'infra') => {
  const baseUrl = import.meta.env.VITE_BASE_URL || 'http://localhost:8080'
  const wsUrl = baseUrl.replace('http', 'ws') + `/${type}/ws`
  return wsUrl + '?token=' + getRefreshToken()
}

/**
 * 单个WebSocket连接管理
 */
const createWebSocketConnection = (type: WebSocketType) => {
  const server = computed(() => getWebSocketUrl(type))
  
  // 使用useWebSocket
  const { status, data, send, close, open } = useWebSocket(server.value, {
    autoReconnect: {
      retries: 3,
      delay: 5000,
      onFailed() {
        console.error(`${type.toUpperCase()} WebSocket重连失败`)
      },
    },
    heartbeat: {
      message: 'ping',
      interval: 30000,
    },
    immediate: false, // 不立即连接，等待手动开启
  })

  // 连接状态计算属性
  const isConnected = computed(() => status.value === 'OPEN')
  const connectionError = ref<string | null>(null)

  // 连接状态映射
  const statusMap = {
    OPEN: { error: null, log: `${type.toUpperCase()} WebSocket连接成功` },
    CLOSED: { error: '连接已断开', log: `${type.toUpperCase()} WebSocket连接断开` },
    CONNECTING: { error: '正在连接...', log: `${type.toUpperCase()} WebSocket正在连接` },
  }

  // 监听连接状态变化
  const updateConnectionStatus = () => {
    const currentStatus = status.value

    if (currentStatus in statusMap) {
      connectionError.value = statusMap[currentStatus as keyof typeof statusMap].error
      globalWebSocketState[type].isConnected = currentStatus === 'OPEN'
      globalWebSocketState[type].connectionError = connectionError.value
      console.log(statusMap[currentStatus as keyof typeof statusMap].log)
    } else {
      connectionError.value = '连接异常'
      globalWebSocketState[type].connectionError = connectionError.value
      console.error(`${type.toUpperCase()} WebSocket连接异常，当前状态：`, currentStatus)
    }
  }

  return {
    type,
    status,
    data,
    send,
    close,
    open,
    isConnected,
    connectionError,
    updateConnectionStatus
  }
}

/**
 * 全局WebSocket管理composable
 */
export const useGlobalWebSocket = (type: WebSocketType = 'infra') => {
  // 创建指定类型的WebSocket连接
  const connection = createWebSocketConnection(type)
  
  // 获取当前连接的全局状态
  const currentGlobalState = computed(() => globalWebSocketState[type])

  // 处理WebSocket消息
   const handleWebSocketMessage = (messageType: string, content: any) => {
      dji_messageHandler({biz_code:messageType, data:content})
    //  console.log(`收到${type.toUpperCase()} WebSocket消息:`, messageType, content)
     // 分发消息到事件总线，带上连接类型信息
     EventBus.emit('websocket-message', { type: messageType, content, connectionType: type })
     
     // 调用当前连接注册的消息处理器
     if (currentGlobalState.value.messageHandlers.has(messageType)) {
       const handler = currentGlobalState.value.messageHandlers.get(messageType)
       handler?.(content)
     }
     // 
    //  Logger.prettyInfo('[WebSocket] Received message:', messageType)
     // 特定消息类型的处理
     switch (messageType) {
       case 'deviceParam':
         EventBus.emit('deviceParam', { ...content, connectionType: type })
         break
       case 'droneParam':
         EventBus.emit('droneParam', { ...content, connectionType: type })
         break
       case 'droneLog':
         EventBus.emit('droneLog', { ...content, connectionType: type })
         break
       case 'hms-log-update':
         EventBus.emit('hms-log-update', { ...content, connectionType: type })
         break
       case 'drone-log-update':
         EventBus.emit('drone-log-update', { ...content, connectionType: type })
         break
       case 'live-status-update':
         EventBus.emit('live-status-update', { ...content, connectionType: type })
         break
       case 'otaProgressEvent':
        //  console.warn('otaProgressEvent', content)
         EventBus.emit('otaProgressEvent', { ...content, connectionType: type })
         break
       case 'dock_osd':
         EventBus.emit('dock_osd', { ...content, connectionType: type })
         break
       default:
         // 其他消息类型
         break
     }
   }

   const dji_messageHandler = async (payload: any) => {
    
  if (!payload) {
    return
  }
  switch (payload.biz_code) {
    
    case EBizCode.GatewayOsd: {
      store.SET_GATEWAY_INFO(payload.data)
      break
    }
    case EBizCode.DeviceOsd: {
      // console.warn('dji_messageHandler', EBizCode.DeviceOsd, payload.biz_code, payload)
      store.SET_DEVICE_INFO(payload.data)
      break
    }
    case EBizCode.DockOsd: {
      // console.warn('dji_messageHandler', 'biz_code', payload.biz_code)
      store.SET_DOCK_INFO(payload.data)
      break
    }
    case EBizCode.MapElementCreate: {
      store.SET_MAP_ELEMENT_CREATE(payload.data)
      break
    }
    case EBizCode.MapElementUpdate: {
      store.SET_MAP_ELEMENT_UPDATE(payload.data)
      break
    }
    case EBizCode.MapElementDelete: {
      store.SET_MAP_ELEMENT_DELETE(payload.data)
      break
    }
    case EBizCode.DeviceOnline: {
      console.warn('device online ++++', payload);
      store.SET_DEVICE_ONLINE(payload.data.data)
      break
    }
    case EBizCode.DeviceOffline: {
      console.warn('device offline -----', payload);
      store.SET_DEVICE_OFFLINE(payload.data.data)
      break
    }
    case EBizCode.FlightTaskProgress:
    case EBizCode.FlightTaskMediaProgress:
    case EBizCode.FlightTaskMediaHighestPriority: {
      EventBus.emit('flightTaskWs', payload)
      break
    }
    case EBizCode.DeviceHms: {
      store.SET_DEVICE_HMS_INFO(payload.data)
      break
    }
    case EBizCode.DeviceReboot:
    case EBizCode.DroneOpen:
    case EBizCode.DroneClose:
    case EBizCode.CoverOpen:
    case EBizCode.CoverClose:
    case EBizCode.PutterOpen:
    case EBizCode.PutterClose:
    case EBizCode.ChargeOpen:
    case EBizCode.ChargeClose:
    case EBizCode.DeviceFormat:
    case EBizCode.DroneFormat:
    {
      // console.warn('dji_messageHandler ====>', payload.biz_code , payload.timestamp ,payload)
      store.SET_DEVICES_CMD_EXECUTE_INFO({
        biz_code: payload.biz_code,
        timestamp: payload.data.timestamp,
        ...payload.data.data,
      })
      break
    }
    case EBizCode.ControlSourceChange:
    case EBizCode.FlyToPointProgress:
    case EBizCode.TakeoffToPointProgress:
    case EBizCode.JoystickInvalidNotify:
    case EBizCode.DrcStatusNotify:
    {
      EventBus.emit('droneControlWs', payload)
      break
    }
    case EBizCode.FlightAreasSyncProgress: {
      EventBus.emit('flightAreasSyncProgressWs', payload.data)
      break
    }
    case EBizCode.FlightAreasDroneLocation: {
      EventBus.emit('flightAreasDroneLocationWs', payload)
      break
    }
    case EBizCode.FlightAreasUpdate: {
      EventBus.emit('flightAreasUpdateWs', payload.data)
      break
    }
    // 设备升级进度
     case EBizCode.DeviceUpgrade: {
      EventBus.emit('deviceUpgrade', payload)
      break
    }
    // 设备日志上传进度
    case EBizCode.DeviceLogUploadProgress: {
      EventBus.emit('deviceLogUploadProgress', payload)
      break
    }




    default:
      break
  }
    }

   // 监听WebSocket接收到的消息
   const processIncomingMessage = () => {
     if (!connection.data.value) {
       return
     }

     try {
       // 处理心跳消息
       if (connection.data.value === 'pong') {
         return
       }

       // 解析JSON消息
       const jsonMessage = JSON.parse(connection.data.value)
       const messageType = jsonMessage.type
       const content = JSON.parse(jsonMessage.content)

       if (!messageType) {
         console.error(`${type.toUpperCase()} WebSocket未知的消息类型：`, connection.data.value)
         return
       }

       handleWebSocketMessage(messageType, content)
     } catch (error) {
       console.error(`${type.toUpperCase()} WebSocket处理消息发生异常：`, connection.data.value, error)
     }
   }

   // 监听连接状态变化
   const handleConnectionStatusChange = () => {
     const currentStatus = connection.status.value
     
     // 更新全局状态
     connection.updateConnectionStatus()
     
     // 发送事件到事件总线
     if (currentStatus === 'OPEN') {
       EventBus.emit('websocket-connected', { connectionType: type })
     } else if (currentStatus === 'CLOSED') {
       EventBus.emit('websocket-disconnected', { connectionType: type })
     }
   }

   // 监听连接错误
   const handleConnectionError = (error: any) => {
     console.error(`${type.toUpperCase()} WebSocket连接错误:`, error)
     EventBus.emit('websocket-error', { error, connectionType: type })
   }

   // 监听数据变化（消息接收）
   const handleDataChange = () => {
     if (connection.data.value) {
       processIncomingMessage()
     }
   }

   // 订阅设备信息
   const subscribeDevice = (deviceInfo: DeviceInfo) => {
     const deviceKey = `${deviceInfo.dockSn}-${deviceInfo.uavSn}`
     
     if (!currentGlobalState.value.subscribedDevices.has(deviceKey) && connection.isConnected.value) {
       const subscribeMessage = JSON.stringify({
         type: 'device-info-subscribe',
         content: JSON.stringify(deviceInfo),
       })
       connection.send(subscribeMessage)
       currentGlobalState.value.subscribedDevices.add(deviceKey)
       console.log(`已订阅${type.toUpperCase()} WebSocket设备信息：`, deviceInfo)
     }
   }

   // 取消订阅设备信息
   const unsubscribeDevice = (deviceInfo: DeviceInfo) => {
     const deviceKey = `${deviceInfo.dockSn}-${deviceInfo.uavSn}`
     
     if (currentGlobalState.value.subscribedDevices.has(deviceKey) && connection.isConnected.value) {
       const unsubscribeMessage = JSON.stringify({
         type: 'device-info-unsubscribe',
         content: JSON.stringify(deviceInfo),
       })
       connection.send(unsubscribeMessage)
       currentGlobalState.value.subscribedDevices.delete(deviceKey)
       console.log(`已取消订阅${type.toUpperCase()} WebSocket设备信息：`, deviceInfo)
     }
   }

   // 注册消息处理器
   const registerMessageHandler = (messageType: string, handler: Function) => {
     currentGlobalState.value.messageHandlers.set(messageType, handler)
   }

   // 移除消息处理器
   const removeMessageHandler = (messageType: string) => {
     currentGlobalState.value.messageHandlers.delete(messageType)
   }

   // 初始化WebSocket连接
   const initWebSocket = () => {
     // 设置监听器
     connection.status.value && handleConnectionStatusChange()
     
     // 监听状态变化
     const statusWatcher = watch(connection.status, handleConnectionStatusChange)
     
     // 监听数据变化（消息接收）
     const dataWatcher = watch(connection.data, handleDataChange)
     
     // 打开连接
     connection.open()
     
     console.log(`${type.toUpperCase()} WebSocket连接初始化`)
     
     // 组件卸载时清理
     onUnmounted(() => {
       // 清理监听器
       statusWatcher()
       dataWatcher()
       
       // 清理当前连接的消息处理器和订阅设备
       currentGlobalState.value.messageHandlers.clear()
       currentGlobalState.value.subscribedDevices.clear()
       
       console.log(`${type.toUpperCase()} WebSocket连接清理完成`)
     })
   }

  return {
    // 状态
    isConnected: computed(() => connection.isConnected.value),
    connectionError: computed(() => connection.connectionError.value),
    
    // 连接操作
    initWebSocket,
    close: connection.close,
    send: connection.send,
    
    // 设备管理
    subscribeDevice,
    unsubscribeDevice,
    
    // 消息处理
    registerMessageHandler,
    removeMessageHandler,
    
    // 当前连接状态
    currentConnectionState: readonly(currentGlobalState.value),
  }
}







// 获取全局WebSocket状态
export const useGlobalWebSocketState = () => {
  return {
    // 全局连接状态
    globalWebSocketState: readonly(globalWebSocketState),
    
    // 判断是否有任意连接已连接
    isAnyConnected: computed(() => globalWebSocketState.isAnyConnected),
    
    // 获取特定连接的WebSocket状态
    getConnectionState: (type: WebSocketType) => globalWebSocketState[type],
    
    // 获取所有连接状态
    getAllConnections: () => ({
      infra: globalWebSocketState.infra,
      iot: globalWebSocketState.iot,
    }),
  }
}

// 导出全局状态供其他组件使用
export const getGlobalWebSocketState = () => globalWebSocketState