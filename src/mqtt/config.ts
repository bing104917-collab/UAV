
import {
  IClientOptions,
} from 'mqtt'

export const OPTIONS: IClientOptions = {
  clean: true, // 保留会话状态
  connectTimeout: 20000, // 连接超时时间：20s
  resubscribe: true,
  reconnectPeriod: 30000, // 重连间隔时间：30s
  keepalive: 60, // 心跳间隔时间：60s
  protocolVersion: 5 // 使用MQTT 5.0协议
}

//  原始
// export const OPTIONS: IClientOptions = {
//   clean: true, // true: 清除会话, false: 保留会话
//   connectTimeout: 10000, // mqtt 超时时间
//   resubscribe: true, // 断开重连后，再次订阅原订阅
//   reconnectPeriod: 10000, // 重连间隔时间： 5s
//   keepalive: 1, // 心跳间隔时间：1s
// }
