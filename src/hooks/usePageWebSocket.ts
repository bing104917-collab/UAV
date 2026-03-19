import { ref, onMounted, onUnmounted, watch } from 'vue'
import EventBus from '@/event-bus'
import { useGlobalWebSocket, getGlobalWebSocketState } from './useGlobalWebSocket'

// 设备信息类型
interface DeviceInfo {
  dockSn?: string
  uavSn?: string
}

/**
 * 页面级别的WebSocket Hook
 * 让页面组件可以方便地使用全局WebSocket连接
 */
export const usePageWebSocket = (deviceInfo?: DeviceInfo) => {
  const {
    subscribeDevice,
    unsubscribeDevice,
    registerMessageHandler,
    removeMessageHandler,
    globalState
  } = useGlobalWebSocket()

  // 页面级别的状态
  const pageConnected = ref(false)
  const pageError = ref<string | null>(null)

  // 监听全局WebSocket状态
  watch(() => globalState.isConnected, (isConnected) => {
    pageConnected.value = isConnected
  })

  watch(() => globalState.connectionError, (error) => {
    pageError.value = error
  })

  // 页面级别的消息处理器
  const pageMessageHandlers = new Map<string, Function>()

  // 注册页面消息处理器
  const registerPageMessageHandler = (messageType: string, handler: Function) => {
    if (!pageMessageHandlers.has(messageType)) {
      pageMessageHandlers.set(messageType, handler)
      registerMessageHandler(messageType, handler)
    }
  }

  // 移除页面消息处理器
  const removePageMessageHandler = (messageType: string) => {
    if (pageMessageHandlers.has(messageType)) {
      pageMessageHandlers.delete(messageType)
      removeMessageHandler(messageType)
    }
  }

  // 监听事件总线的消息
  const setupEventBusListeners = () => {
    // 监听设备信息更新
    EventBus.on('device-info-update', (data) => {
      // 页面可以在这里处理设备信息更新
      console.log('收到设备信息更新:', data)
    })

    // 监听无人机信息更新
    EventBus.on('drone-info-update', (data) => {
      // 页面可以在这里处理无人机信息更新
      console.log('收到无人机信息更新:', data)
    })

    // 监听HMS日志更新
    EventBus.on('hms-log-update', (data) => {
      // 页面可以在这里处理HMS日志更新
      console.log('收到HMS日志更新:', data)
    })

    // 监听通用WebSocket消息
    EventBus.on('websocket-message', ({ type, content }) => {
      // 页面可以在这里处理通用WebSocket消息
      console.log('收到WebSocket消息:', type, content)
    })
  }

  // 清理事件总线监听器
  const cleanupEventBusListeners = () => {
    EventBus.off('device-info-update')
    EventBus.off('drone-info-update')
    EventBus.off('hms-log-update')
    EventBus.off('websocket-message')
  }

  onMounted(() => {
    // 设置事件总线监听器
    setupEventBusListeners()

    // 如果有设备信息，自动订阅
    if (deviceInfo && deviceInfo.dockSn && deviceInfo.uavSn) {
      subscribeDevice(deviceInfo)
    }

    // 初始化页面状态
    pageConnected.value = globalState.isConnected
    pageError.value = globalState.connectionError

    console.log('页面WebSocket Hook已挂载')
  })

  onUnmounted(() => {
    // 取消订阅设备
    if (deviceInfo && deviceInfo.dockSn && deviceInfo.uavSn) {
      unsubscribeDevice(deviceInfo)
    }

    // 清理所有页面消息处理器
    pageMessageHandlers.forEach((handler, messageType) => {
      removeMessageHandler(messageType)
    })
    pageMessageHandlers.clear()

    // 清理事件总线监听器
    cleanupEventBusListeners()

    console.log('页面WebSocket Hook已卸载')
  })

  return {
    // 状态
    isConnected: pageConnected,
    connectionError: pageError,
    globalState,
    
    // 方法
    subscribeDevice,
    unsubscribeDevice,
    registerPageMessageHandler,
    removePageMessageHandler,
    
    // 便捷方法 - 发送消息
    sendMessage: useGlobalWebSocket().sendMessage,
    
    // 事件总线相关
    onEventBus: EventBus.on,
    offEventBus: EventBus.off,
    emitEventBus: EventBus.emit
  }
}

/**
 * 快速使用全局WebSocket的便捷函数
 */
export const useWebSocketMessage = (messageType: string, handler: Function) => {
  const { registerPageMessageHandler, removePageMessageHandler } = usePageWebSocket()
  
  onMounted(() => {
    registerPageMessageHandler(messageType, handler)
  })
  
  onUnmounted(() => {
    removePageMessageHandler(messageType)
  })
}

/**
 * 快速订阅设备的便捷函数
 */
export const useWebSocketDevice = (deviceInfo: DeviceInfo) => {
  const { subscribeDevice, unsubscribeDevice } = usePageWebSocket()
  
  onMounted(() => {
    subscribeDevice(deviceInfo)
  })
  
  onUnmounted(() => {
    unsubscribeDevice(deviceInfo)
  })
}