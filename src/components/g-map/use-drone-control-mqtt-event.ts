import { ref, onMounted, onBeforeUnmount } from 'vue'
import EventBus from '@/event-bus/'
import {
  DRC_METHOD,
  DRCHsiInfo,
  DRCOsdInfo,
  DRCDelayTimeInfo,
  DrcResponseInfo,
} from '@/types/drc'

// 定义一个用于处理无人机控制 MQTT 事件的 Hook
export function useDroneControlMqttEvent(sn: string) {
  // 定义响应式变量，用于存储不同类型的无人机信息
  const drcInfo = ref('') // 存储综合的无人机信息
  const hsiInfo = ref('') // 存储 HSI（水平状态指示器）信息
  const osdInfo = ref('') // 存储 OSD（屏幕显示）信息
  const delayInfo = ref('') // 存储延迟时间信息
  const errorInfo = ref('') // 存储错误信息

  // 处理 HSI 信息的函数
  function handleHsiInfo(data: DRCHsiInfo) {
    hsiInfo.value = `method: ${DRC_METHOD.HSI_INFO_PUSH}\r\n ${JSON.stringify(data)}\r\n `
  }

  // 处理 OSD 信息的函数
  function handleOsdInfo(data: DRCOsdInfo) {
    osdInfo.value = `method: ${DRC_METHOD.OSD_INFO_PUSH}\r\n ${JSON.stringify(data)}\r\n `
    // console.log('handleOsdInfo=========>', osdInfo.value)
  }

  // 处理延迟时间信息的函数
  function handleDelayTimeInfo(data: DRCDelayTimeInfo) {
    delayInfo.value = `method: ${DRC_METHOD.DELAY_TIME_INFO_PUSH}\r\n ${JSON.stringify(data)}\r\n `
  }

  // 处理无人机控制错误信息的函数
  function handleDroneControlErrorInfo(data: DrcResponseInfo) {
    if (!data.result) {
      return
    }
    errorInfo.value = `Drc error code: ${data.result}, seq: ${data.output?.seq}`
  }

  // 处理无人机控制 MQTT 事件的主函数
  function handleDroneControlMqttEvent(payload: any) {
    if (!payload || !payload.method) {
      return
    }

    // 根据不同的方法类型处理不同的事件
    switch (payload.method) {
      case DRC_METHOD.HSI_INFO_PUSH: {
        handleHsiInfo(payload.data)
        break
      }
      case DRC_METHOD.OSD_INFO_PUSH: {
        handleOsdInfo(payload.data)
        break
      }
      case DRC_METHOD.DELAY_TIME_INFO_PUSH: {
        handleDelayTimeInfo(payload.data)
        break
      }
      case DRC_METHOD.DRONE_EMERGENCY_STOP:
      case DRC_METHOD.STICK_CONTROL: { //  DRC_METHOD.DRONE_CONTROL:
        handleDroneControlErrorInfo(payload.data)
        break
      }
    }
    // 更新综合的无人机信息
    drcInfo.value = hsiInfo.value + osdInfo.value + delayInfo.value
  }

  // 组件挂载时，监听无人机控制 MQTT 事件
  onMounted(() => {
    EventBus.on('droneControlMqttInfo', handleDroneControlMqttEvent)
  })

  // 组件卸载时，移除事件监听
  onBeforeUnmount(() => {
    EventBus.off('droneControlMqttInfo', handleDroneControlMqttEvent)
  })

  // 返回响应式变量，供外部使用
  return {
    drcInfo: drcInfo,
    errorInfo: errorInfo
  }
}