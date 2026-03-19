// import { message, notification } from 'ant-design-vue'
const message = useMessage() // 消息弹窗
import { ElNotification } from 'element-plus'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import EventBus from '@/event-bus/'
import { EBizCode } from '@/types'
import { ControlSource } from '@/types/device'
import { ControlSourceChangeType, ControlSourceChangeInfo, FlyToPointMessage, TakeoffToPointMessage, DrcModeExitNotifyMessage, DrcStatusNotifyMessage } from '@/types/drone-control'

export interface UseDroneControlWsEventParams {
}

// 定义一个用于处理无人机控制 WebSocket 事件的 Hook
export function useDroneControlWsEvent (sn: string, payloadSn: string, funcs?: UseDroneControlWsEventParams) {
  // 定义响应式变量，用于存储无人机和负载的控制源
  const droneControlSource = ref(ControlSource.A)
  const payloadControlSource = ref(ControlSource.B)

  // 处理控制源变化的函数
  function onControlSourceChange (data: ControlSourceChangeInfo) {
    if (data.type === ControlSourceChangeType.Flight && data.sn === sn) {
      droneControlSource.value = data.control_source
      message.info(`Flight control is changed to ${droneControlSource.value}`)
      return
    }
    if (data.type === ControlSourceChangeType.Payload && data.sn === payloadSn) {
      payloadControlSource.value = data.control_source
      message.info(`Payload control is changed to ${payloadControlSource.value}.`)
    }
  }

  // 处理进度通知的函数
  function handleProgress (key: string, message: string, error: number) {
    if (error !== 0) {
      ElNotification.error({
        key: key,
        message: key + 'Error code:' + error,
        description: message,
        duration: null,
      })
    } else {
      ElNotification.info({
        key: key,
        message: key,
        description: message,
        duration: 30,
      })
    }
  }

  // 处理无人机控制 WebSocket 事件的主函数
  function handleDroneControlWsEvent (payload: any) {
    if (!payload) {
      return
    }

    // 根据不同的业务代码处理不同的事件
    switch (payload.biz_code) {
      case EBizCode.ControlSourceChange: {
        onControlSourceChange(payload.data)
        break
      }
      case EBizCode.FlyToPointProgress: {
        const { sn: deviceSn, result, message: msg } = payload.data as FlyToPointMessage
        if (deviceSn !== sn) return
        handleProgress(EBizCode.FlyToPointProgress, `device(sn: ${deviceSn}) ${msg}`, result)
        break
      }
      case EBizCode.TakeoffToPointProgress: {
        const { sn: deviceSn, result, message: msg } = payload.data as TakeoffToPointMessage
        if (deviceSn !== sn) return
        handleProgress(EBizCode.TakeoffToPointProgress, `device(sn: ${deviceSn}) ${msg}`, result)
        break
      }
      case EBizCode.JoystickInvalidNotify: {
        const { sn: deviceSn, result, message: msg } = payload.data as DrcModeExitNotifyMessage
        if (deviceSn !== sn) return
        handleProgress(EBizCode.JoystickInvalidNotify, `device(sn: ${deviceSn}) ${msg}`, result)
        break
      }
      case EBizCode.DrcStatusNotify: {
        const { sn: deviceSn, result, message: msg } = payload.data as DrcStatusNotifyMessage
        // handleProgress(EBizCode.DrcStatusNotify, `device(sn: ${deviceSn}) ${msg}`, result);
        break
      }
    }
    // eslint-disable-next-line no-unused-expressions
    // console.log('payload.biz_code', payload.data);
  }

  // 组件挂载时，监听无人机控制 WebSocket 事件
  onMounted(() => {
    EventBus.on('droneControlWs', handleDroneControlWsEvent)
  })

  // 组件卸载时，移除事件监听
  onBeforeUnmount(() => {
    EventBus.off('droneControlWs', handleDroneControlWsEvent)
  })

  // 返回响应式变量，供外部使用
  return {
    droneControlSource: droneControlSource,
    payloadControlSource: payloadControlSource,
  }
}
