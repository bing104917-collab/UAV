import EventEmitter from 'eventemitter3'
import {
  OPTIONS,
} from './config'
import {
  connect,
  MqttClient,
  IClientPublishOptions,
  IPublishPacket,
  Packet,
  ISubscriptionGrant,
  IClientOptions,
} from 'mqtt/dist/mqtt.min'

export class UranusMqtt extends EventEmitter {
  // MQTT服务地址
  _url: string
  // 客户端连接配置选项
  _options?: IClientOptions
  // MQTT客户端实例
  _client: MqttClient | null
  // 初始化状态标记
  _hasInit: boolean

  /**
   * 创建MQTT客户端实例
   * @param url - MQTT broker地址（可选）
   * @param options - 客户端配置选项（可选）
   */
  constructor (url?: string, options?: IClientOptions) {
    super()
    this._url = url || ''
    this._options = options
    this._client = null
    this._hasInit = false
  }

  /**
   * 初始化MQTT连接
   * 1. 确保只初始化一次
   * 2. 建立MQTT连接
   * 3. 绑定事件监听器
   */
  initMqtt = () => {
    // 防止重复初始化
    if (this._hasInit) return
    
    // 合并默认配置和自定义配置
    this._client = connect(this._url, {
      ...OPTIONS,
      ...this._options,
    })
    this._hasInit = true

    // 配置事件监听
    if (this._client) {
      this._client.on('reconnect', this._onReconnect)
      this._client.on('message', this._onMessage)
      this._client.on('close', this._onClose)
      this._client.on('error', this._onError)
    }
  }

  /**
   * 发布消息到指定主题
   * @param topic - 消息主题
   * @param body - 消息内容（字符串或Buffer）
   * @param opts - 发布选项（可选）
   */
  publishMqtt = (topic: string, body: string | Buffer, opts?: IClientPublishOptions) => {
    // 自动重连机制
    if (!this._client?.connected) {
      this.initMqtt()
    }
    this._client?.publish(topic, body, opts || {}, (error?: Error, packet?: Packet) => {
      if (error) {
        window.console.error('mqtt publish error,', error, packet)
      }
    })
  }

  // 订阅
  subscribeMqtt = (topic: string) => {
    if (!this._client?.connected) {
      this.initMqtt()
    }
    window.console.log('subscribeMqtt>>>>>', topic)
    this._client?.subscribe(topic, (error: Error, granted: ISubscriptionGrant[]) => {
      window.console.log('mqtt subscribe,', error, granted)
    })
  }

  // 取消订阅
  unsubscribeMqtt = (topic: string) => {
    window.console.log('mqtt unsubscribeMqtt,', topic)
    this._client?.unsubscribe(topic)
  }

  // 关闭 mqtt 客户端
  destroyed = () => {
    // window.console.log('mqtt destroyed')
    this._client?.end()
  }

  _onReconnect = () => {
    if (this._client) { 
      //window.console.error('mqtt reconnect,')
       }
  }

  _onMessage = (topic: string, payload: Buffer, packet: IPublishPacket) => {
    this.emit('onMessageMqtt', { topic, payload, packet })
  }

  // 事件处理逻辑增加说明
  _onClose = () => {
    /**
     * 连接关闭事件处理
     * 1. 输出错误日志
     * 2. 触发状态变更事件
     * 3. 自动重连由底层库处理
     */
    // window.console.error('mqtt close,')
    this.emit('onStatus', {
      status: 'close',
    })
  }

  _onError = (error: Error) => {
    /**
     * 错误处理逻辑
     * @param error - 错误对象
     * 1. 输出错误详情
     * 2. 传递错误状态给上层
     * 3. 自动重连机制保持
     */
    // window.console.error('mqtt error,', error)
    this.emit('onStatus', {
      status: 'error',
      data: error,
    })
  }
}

export {
  IClientOptions,
  IPublishPacket,
  IClientPublishOptions,
}
