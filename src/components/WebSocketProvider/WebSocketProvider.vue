<template>
  <div class="websocket-provider">
    <!-- 调试模式显示连接状态 -->
    <div v-if="isDebugMode" class="websocket-status">
      <div class="connection-status">
        <div :class="['status-indicator', { connected: infraConnected }]">
          INFRA: {{ infraConnected ? '已连接' : '未连接' }}
        </div>
        <div :class="['status-indicator', { connected: iotConnected }]">
          IOT: {{ iotConnected ? '已连接' : '未连接' }}
        </div>
        <div :class="['status-indicator', { connected: isAnyConnected }]">
          全局: {{ isAnyConnected ? '已连接' : '未连接' }}
        </div>
      </div>
      <div v-if="infraError" class="error-message">
        INFRA错误: {{ infraError }}
      </div>
      <div v-if="iotError" class="error-message">
        IOT错误: {{ iotError }}
      </div>
      <div class="test-buttons">
        <button @click="testInfraConnection" class="test-button">测试INFRA连接</button>
        <button @click="testIotConnection" class="test-button">测试IOT连接</button>
        <button @click="sendTestMessage" class="test-button">发送测试消息</button>
      </div>
    </div>

    <!-- 插槽内容 -->
    <slot :websocket="websocket" :websocketState="websocketState"></slot>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGlobalWebSocket, useGlobalWebSocketState } from '@/hooks/useGlobalWebSocket'
import EventBus from "@/event-bus";

// 调试模式
const isDebugMode = ref(import.meta.env.VITE_WS_DEBUG_MODE === 'true')

// 使用全局WebSocket状态
const websocketState = useGlobalWebSocketState()

// 创建两个WebSocket连接
const infraWebSocket = useGlobalWebSocket('infra')
const iotWebSocket = useGlobalWebSocket('iot')

// 连接状态
const infraConnected = computed(() => infraWebSocket.isConnected)
const iotConnected = computed(() => iotWebSocket.isConnected)
const isAnyConnected = computed(() => websocketState.isAnyConnected)

// 连接错误
const infraError = computed(() => infraWebSocket.connectionError)
const iotError = computed(() => iotWebSocket.connectionError)

// 导出WebSocket对象供子组件使用
const websocket = {
  infra: infraWebSocket,
  iot: iotWebSocket,
  state: websocketState,
}

// 监听连接状态变化
const handleConnectionStatusChange = (status: boolean, connectionType: string) => {
  console.warn(`${connectionType.toUpperCase()} WebSocket连接状态变化:`, status ? '已连接' : '已断开')
}

// 监听连接错误
const handleConnectionError = (error: any, connectionType: string) => {
  console.error(`${connectionType.toUpperCase()} WebSocket连接错误:`, error)
}

// 监听WebSocket消息
const handleWebSocketMessage = (message: any) => {
  // console.warn(`收到${message.connectionType?.toUpperCase() || '未知'} WebSocket消息:`, message)
}

// 组件挂载时初始化连接
onMounted(() => {
  // 注册事件监听器
  EventBus.on('websocket-connected', (data: any) => {
    handleConnectionStatusChange(true, data.connectionType || 'infra')
  })
  EventBus.on('websocket-disconnected', (data: any) => {
    handleConnectionStatusChange(false, data.connectionType || 'infra')
  })
  EventBus.on('websocket-error', (data: any) => {
    handleConnectionError(data.error, data.connectionType || 'infra')
  })
  EventBus.on('websocket-message', handleWebSocketMessage)

  // 初始化两个WebSocket连接
  infraWebSocket.initWebSocket()
  iotWebSocket.initWebSocket()
  
  console.log('WebSocketProvider已挂载')
})

// 组件卸载时清理
onUnmounted(() => {
  // 移除事件监听器
  EventBus.off('websocket-connected')
  EventBus.off('websocket-disconnected')
  EventBus.off('websocket-error')
  EventBus.off('websocket-message')
  
  console.log('WebSocketProvider已卸载')
})

// 测试连接功能
const testInfraConnection = () => {
  console.warn('测试INFRA WebSocket连接...')
  if (infraWebSocket.isConnected.value) {
    console.warn('INFRA WebSocket已连接，发送测试消息...')
    // 发送测试消息
    infraWebSocket.send(JSON.stringify({
      type: 'test-message',
      content: JSON.stringify({ message: '测试INFRA消息', timestamp: Date.now() })
    }))
  } else {
    console.warn('INFRA WebSocket未连接，尝试重新连接...')
    infraWebSocket.initWebSocket()
  }
}

const testIotConnection = () => {
  console.warn('测试IOT WebSocket连接...')
  if (iotWebSocket.isConnected.value) {
    console.warn('IOT WebSocket已连接，发送测试消息...')
    // 发送测试消息
    iotWebSocket.send(JSON.stringify({
      type: 'test-message',
      content: JSON.stringify({ message: '测试IOT消息', timestamp: Date.now() })
    }))
  } else {
    console.warn('IOT WebSocket未连接，尝试重新连接...')
    iotWebSocket.initWebSocket()
  }
}

const sendTestMessage = () => {
  console.warn('发送测试消息到两个连接...')
  testInfraConnection()
  testIotConnection()
}

// 导出WebSocket状态和方法供子组件使用
defineExpose({
  websocket,
  websocketState,
  infraConnected,
  iotConnected,
  isAnyConnected,
  infraError,
  iotError,
  testInfraConnection,
  testIotConnection,
  sendTestMessage
})
</script>

<style scoped>
.websocket-provider {
  position: relative;
}

.websocket-status {
  position: fixed;
  bottom: 10px;
  left: 10px;
  z-index: 9999;
  min-width: 200px;
  padding: 12px;
  background: rgb(255 255 255 / 95%);
  border: 1px solid #ebeef5;
  border-radius: 8px;
  opacity: 0.9;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}

.connection-status {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-indicator {
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  text-align: center;
  background-color: #f56c6c;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.status-indicator.connected {
  background-color: #67c23a;
}

.error-message {
  padding: 4px 8px;
  margin-top: 8px;
  font-size: 11px;
  color: #f56c6c;
  background-color: #fef0f0;
  border-left: 3px solid #f56c6c;
  border-radius: 4px;
}

.test-buttons {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}

.test-button {
  padding: 6px 10px;
  font-size: 11px;
  color: #fff;
  cursor: pointer;
  background-color: #409eff;
  border: none;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.test-button:hover {
  background-color: #66b1ff;
}

.test-button:active {
  background-color: #3a8ee6;
}
</style>