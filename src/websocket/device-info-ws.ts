import ConnectWebSocket from './index'
import { getWebsocketUrl } from './util/config'

/**
 * 设备信息WebSocket管理类
 * 用于实时获取机场和无人机设备信息
 */
export class DeviceInfoWebSocket {
  private ws: ConnectWebSocket | null = null
  private messageHandler: ((data: any) => void) | null = null
  private connectionHandler: ((connected: boolean) => void) | null = null
  private errorHandler: ((error: string) => void) | null = null
  private connected: boolean = false

  /**
   * 初始化WebSocket连接
   */
  public init(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws) {
        resolve()
        return
      }

      const url = getWebsocketUrl()
      this.ws = new ConnectWebSocket(url)
      
      // 注册消息处理器
      this.ws.registerMessageHandler(this.handleMessage.bind(this))
      
      // 监听连接状态变化
      this.ws.onOpen(() => {
        this.connected = true
        console.log('设备信息WebSocket连接已建立')
        if (this.connectionHandler) {
          this.connectionHandler(true)
        }
        resolve()
      })
      
      this.ws.onClose(() => {
        this.connected = false
        console.log('设备信息WebSocket连接已关闭')
        if (this.connectionHandler) {
          this.connectionHandler(false)
        }
      })
      
      this.ws.onError((error) => {
        console.error('设备信息WebSocket连接错误:', error)
        if (this.errorHandler) {
          this.errorHandler(error)
        }
        reject(error)
      })
      
      // 初始化连接
      this.ws.initSocket()
    })
  }

  /**
   * 设置消息处理回调
   */
  public setMessageHandler(handler: (data: any) => void): void {
    this.messageHandler = handler
  }

  /**
   * 设置连接状态回调
   */
  public setConnectionHandler(handler: (connected: boolean) => void): void {
    this.connectionHandler = handler
  }

  /**
   * 设置错误处理回调
   */
  public setErrorHandler(handler: (error: string) => void): void {
    this.errorHandler = handler
  }

  /**
   * 处理WebSocket消息
   */
  private handleMessage(data: any): void {
    // 过滤设备信息相关的消息
    if (data && data.bizCode && this.isDeviceInfoMessage(data.bizCode)) {
      if (this.messageHandler) {
        this.messageHandler(data)
      }
    }
  }

  /**
   * 判断是否为设备信息相关的消息
   */
  private isDeviceInfoMessage(bizCode: string): boolean {
    const deviceInfoBizCodes = [
      'DEVICE_INFO_UPDATE',      // 设备信息更新
      'DRONE_INFO_UPDATE',       // 无人机信息更新
      'DOCK_INFO_UPDATE',        // 机场信息更新
      'DEVICE_STATUS_UPDATE'     // 设备状态更新
    ]
    
    return deviceInfoBizCodes.includes(bizCode)
  }

  /**
   * 订阅设备信息
   */
  public subscribeDeviceInfo(dockSn: string, uavSn: string): void {
    if (!this.ws || !this.connected) {
      console.warn('WebSocket未连接，无法订阅设备信息')
      return
    }

    const subscribeMessage = {
      data: {
        bizCode: 'SUBSCRIBE_DEVICE_INFO',
        data: {
          dockSn,
          uavSn,
          timestamp: Date.now()
        }
      }
    }

    this.ws.sendMessage(subscribeMessage)
    console.log(`已订阅设备信息: dockSn=${dockSn}, uavSn=${uavSn}`)
  }

  /**
   * 取消订阅设备信息
   */
  public unsubscribeDeviceInfo(dockSn: string, uavSn: string): void {
    if (!this.ws || !this.connected) {
      return
    }

    const unsubscribeMessage = {
      data: {
        bizCode: 'UNSUBSCRIBE_DEVICE_INFO',
        data: {
          dockSn,
          uavSn,
          timestamp: Date.now()
        }
      }
    }

    this.ws.sendMessage(unsubscribeMessage)
    console.log(`已取消订阅设备信息: dockSn=${dockSn}, uavSn=${uavSn}`)
  }

  /**
   * 关闭WebSocket连接
   */
  public close(): void {
    if (this.ws) {
      this.ws.close()
      this.ws = null
      this.connected = false
      console.log('设备信息WebSocket连接已关闭')
    }
  }

  /**
   * 获取连接状态
   */
  public isConnected(): boolean {
    return this.connected
  }
}

// 创建单例实例
export const deviceInfoWs = new DeviceInfoWebSocket()