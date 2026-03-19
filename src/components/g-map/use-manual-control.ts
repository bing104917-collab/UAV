import {
  ref,
  onUnmounted,
  watch,
  Ref,
} from 'vue'
import { Message as message } from '@/layout/components//Message'
import {
  DRC_METHOD,
  DroneControlProtocol,
} from '@/types/drc'
import {
  useMqtt,
  DeviceTopicInfo
} from './use-mqtt'
import { DeviceApi } from "@/api/tongbei/device";
import EventBus from '@/event-bus'
let myInterval: any

// 定义键盘控制的方向键枚举
export enum KeyCode {
  KEY_W = 'KeyW', // 前进
  KEY_A = 'KeyA', // 左移
  KEY_S = 'KeyS', // 后退
  KEY_D = 'KeyD', // 右移
  KEY_Q = 'KeyQ', // 左转
  KEY_E = 'KeyE', // 右转
  KEY_Z = 'KeyZ', // 上升
  KEY_C = 'KeyC', // 下降
  ARROW_UP = 'ArrowUp', // 云台向上
  ARROW_DOWN = 'ArrowDown', // 云台向下
  ARROW_LEFT = 'ArrowLeft', // 云台向左
  ARROW_RIGHT = 'ArrowRight', // 云台向右
  SPACE = 'Space', // 急停
  Key_1 = 'Digit1', // 广角镜头
  Key_2 = 'Digit2', // 变焦镜头
  Key_3 = 'Digit3', // 红外镜头
  KEY_R = 'KeyR', // 录像
  KEY_T = 'KeyT', // 打点
  KEY_F = 'KeyF', // 拍照
  KEY_X = 'KeyX', // 速度切换
  KEY_V = 'KeyV', // 视角跟随
}

/**
 * useManualControl 是一个用于管理无人机手动控制逻辑的 Hook。
 * 它通过监听键盘事件来控制无人机的移动方向、高度和旋转角度，并通过 MQTT 发布控制指令。
 * @param deviceTopicInfo - 设备的主题信息，包含发布和订阅的主题。
 * @param isCurrentFlightController - 是否当前用户拥有飞行控制权。
 * @returns 提供手动控制相关的方法和状态。
 */
export function useManualControl (deviceTopicInfo: DeviceTopicInfo, isCurrentFlightController: Ref<boolean>) {
  const activeCodeKey = ref(null) as Ref<KeyCode | null> // 当前激活的键盘按键
  const mqttHooks = useMqtt(deviceTopicInfo) // 使用 MQTT Hook 进行消息发布和订阅
  let seq = 0 // 消息序列号，用于区分每条控制指令

  /**
   * handlePublish 是一个内部函数，用于通过 MQTT 发布无人机控制指令。
   * 它会定期发送控制指令，直到按键释放。
   * @param params - 控制指令参数，包含 x、y、h、w 等方向和高度信息。
   */
  function handlePublish (params: DroneControlProtocol) {
    const body = {
      // method: DRC_METHOD.DRONE_CONTROL, // 方法类型为无人机控制
      method: DRC_METHOD.STICK_CONTROL, // 方法类型为无人机控制
      data: params, // 控制指令数据
    }
    handleClearInterval() // 清除之前的定时器
    myInterval = setInterval(() => {
      body.data.seq = seq++ // 更新序列号
      window.console.log('keyCode>>>>', activeCodeKey.value, body) // 打印调试信息
      mqttHooks?.publishMqtt(deviceTopicInfo.pubTopic, body, { qos: 0 }) // 发布 MQTT 消息
    }, 50) // 每 50ms 发送一次指令
  }


  // 切换直播镜头
 function updateLiveType (uavSn: string, liveType: string) {
  try {
    const data = DeviceApi.changeLive({
      video_id: `${uavSn}/99-0-0/${liveType}-0`, // 使用props中的直播序列号
      video_type: liveType, // 使用选项值对应的数字参数
    });
    if(data.code == 0){
      EventBus.emit('cameraType', liveType )
      console.log("切换直播镜头已切换至:",liveType);
    }else{
      console.log('切换直播镜头失败',data)
    }
  } catch (e) {
    console.error("切换直播镜头切换失败:", e);
  }
};

  /**
   * handleKeyup 是一个内部函数，用于处理键盘按键按下事件。
   * 它根据不同的按键触发不同的控制指令。
   * @param keyCode - 按键代码，例如 'KeyW'、'KeyA' 等。
   */
  function handleKeyup (keyCode: KeyCode) {
    // console.log('deviceTopicInfo.pubTopic handleKeyup', deviceTopicInfo.pubTopic, deviceTopicInfo)
    if (!deviceTopicInfo.pubTopic) {
      console.error('请确保已经建立DRC链路') // 如果没有建立链路，提示用户
      return
    }
    const SPEED = 5 // 移动速度
    const HEIGHT = 5 // 高度变化量
    const W_SPEED = 20 // 机头角速度
    const P_SPEED = 20
    seq = 0 // 重置序列号
    // s 对应 右边 w 左边。d 后退 a 前进， e左旋 q右旋  ，c上升 z 下降
    switch (keyCode) {
      case 'KeyA': // 向左移动
        if (activeCodeKey.value === keyCode) return // 防止重复触发
        handlePublish({ roll: SPEED }) // 发布向左移动指令
        activeCodeKey.value = keyCode // 更新当前激活的按键
        break
      case 'KeyW': // 向前移动
        if (activeCodeKey.value === keyCode) return
        handlePublish({ pitch: -SPEED }) // 发布向前移动指令
        activeCodeKey.value = keyCode
        break
      case 'KeyS': // 向后移动
        if (activeCodeKey.value === keyCode) return
        handlePublish({ pitch: SPEED }) // 发布向后移动指令
        activeCodeKey.value = keyCode
        break
      case 'KeyD': // 向右移动
        if (activeCodeKey.value === keyCode) return
        handlePublish({ roll: -SPEED }) // 发布向右移动指令
        activeCodeKey.value = keyCode
        break
      case 'KeyZ': // 上升
        if (activeCodeKey.value === keyCode) return
        handlePublish({ throttle: HEIGHT }) // 发布上升指令
        activeCodeKey.value = keyCode
        break
      case 'KeyC': // 下降
        if (activeCodeKey.value === keyCode) return
        handlePublish({ throttle: -HEIGHT }) // 发布下降指令
        activeCodeKey.value = keyCode
        break
      case 'KeyQ': // 左转
        if (activeCodeKey.value === keyCode) return
        handlePublish({ yaw: W_SPEED }) // 发布左转指令
        activeCodeKey.value = keyCode
        break
      case 'KeyE': // 右转
        if (activeCodeKey.value === keyCode) return
        handlePublish({ yaw: -W_SPEED }) // 发布右转指令
        activeCodeKey.value = keyCode
        break
      case 'ArrowUp': // 云台向上
        if (activeCodeKey.value === keyCode) return
        handlePublish({ gimbal_pitch: W_SPEED }) // 发布上升指令
        activeCodeKey.value = keyCode
        break
      case 'ArrowDown': // 云台向下
        if (activeCodeKey.value === keyCode) return
        handlePublish({ gimbal_pitch: -W_SPEED }) // 发布下降指令
        activeCodeKey.value = keyCode
        break
      case 'Space': // 急停 
        if (activeCodeKey.value === keyCode) return
        handleEmergencyStop() // 发布急停指令
        activeCodeKey.value = keyCode
        break
      case 'Digit1': // 广角镜头 
        if (activeCodeKey.value === keyCode) return
        updateLiveType(dockSn.value.uavSn, 'wide')
        activeCodeKey.value = keyCode
        break
      case 'Digit2': // 广角镜头 
        if (activeCodeKey.value === keyCode) return
        updateLiveType(dockSn.value.uavSn, 'zoom')
        activeCodeKey.value = keyCode
        break
      case 'Digit3': // 广角镜头 
        if (activeCodeKey.value === keyCode) return
        updateLiveType(dockSn.value.uavSn, 'ir')
        activeCodeKey.value = keyCode
        break
      
      // case 'ArrowLeft': // 云台向左
      //   if (activeCodeKey.value === keyCode) return
      //   handlePublish({ gimbal_pitch: HEIGHT }) // 发布上升指令
      //   activeCodeKey.value = keyCode
      //   break
      // case 'ArrowRight': // 云台向右
      //   if (activeCodeKey.value === keyCode) return
      //   handlePublish({ gimbal_pitch: -HEIGHT }) // 发布下降指令
      //   activeCodeKey.value = keyCode
      //   break
      default:
        break
    }
  }

  /**
   * handleClearInterval 是一个内部函数，用于清除定时器。
   * 它会在按键释放时停止发送控制指令。
   */
  function handleClearInterval () {
    clearInterval(myInterval) // 清除定时器
    myInterval = undefined // 将定时器设置为 undefined
  }

  /**
   * resetControlState 是一个内部函数，用于重置控制状态。
   * 它会清除当前激活的按键并停止发送控制指令。
   */
  function resetControlState () {
    activeCodeKey.value = null // 清除激活的按键
    seq = 0 // 重置序列号
    handleClearInterval() // 停止发送控制指令
  }

  /**
   * onKeyup 是一个内部函数，用于处理键盘按键释放事件。
   * 它会调用 resetControlState 来重置控制状态。
   */
  function onKeyup () {
    resetControlState() // 重置控制状态
  }

  /**
   * onKeydown 是一个内部函数，用于处理键盘按键按下事件。
   * 它会调用 handleKeyup 来触发相应的控制指令。
   * @param e - 键盘事件对象。
   */
  function onKeydown (e: KeyboardEvent) {
    handleKeyup(e.code as KeyCode) // 调用 handleKeyup 处理按键事件
  }

  /**
   * startKeyboardManualControl 是一个内部函数，用于启动键盘手动控制。
   * 它会监听全局的 keydown 和 keyup 事件。
   */
  function startKeyboardManualControl () {
    window.addEventListener('keydown', onKeydown) // 监听按键按下事件
    window.addEventListener('keyup', onKeyup) // 监听按键释放事件
  }

  /**
   * closeKeyboardManualControl 是一个内部函数，用于关闭键盘手动控制。
   * 它会移除全局的 keydown 和 keyup 事件监听器。
   */
  function closeKeyboardManualControl () {
    resetControlState() // 重置控制状态
    window.removeEventListener('keydown', onKeydown) // 移除按键按下事件监听器
    window.removeEventListener('keyup', onKeyup) // 移除按键释放事件监听器
  }

  /**
   * 监听 isCurrentFlightController 的变化，动态启停键盘手动控制。
   */
  watch(
    () => isCurrentFlightController.value,
    (val) => {
      if (val && deviceTopicInfo.pubTopic) {
        startKeyboardManualControl() // 如果拥有飞行控制权且有发布主题，则启动键盘控制
      } else {
        closeKeyboardManualControl() // 否则关闭键盘控制
      }
    },
    { immediate: true } // 立即执行一次
  )
  const dockSn = ref({
    dockSn:'',
    uavSn:''
  })

  // 监听 dockSn 的变化，动态启停键盘手动控制。
  const setDockSn = (payload:any)=>{
    console.log('EventBus setCameraType setDockSn',payload)
    if(payload){
      dockSn.value= {...payload }
    }
    console.log('handleKeyup  dockSn==========>', dockSn.value)
  }

  onMounted(()=>{
    EventBus.on('dockSn', setDockSn)
  })
  /**
   * 组件卸载时清理资源。
   */
  onUnmounted(() => {
    EventBus.off('dockSn', setDockSn)
    closeKeyboardManualControl() // 关闭键盘控制并清理资源
  })

  /**
   * handleEmergencyStop 是一个内部函数，用于触发无人机紧急停止。
   * 它会发布紧急停止指令并重置控制状态。
   */
  function handleEmergencyStop () {
    if (!deviceTopicInfo.pubTopic) {
      message.error('请确保已经建立DRC链路') // 如果没有建立链路，提示用户
      return
    }
    const body = {
      method: DRC_METHOD.DRONE_EMERGENCY_STOP, // 方法类型为无人机紧急停止
      data: {}, // 紧急停止无需额外数据
    }
    resetControlState() // 重置控制状态
    window.console.log('handleEmergencyStop>>>>', deviceTopicInfo.pubTopic, body) // 打印调试信息
    mqttHooks?.publishMqtt(deviceTopicInfo.pubTopic, body, { qos: 1 }) // 发布紧急停止指令
  }

  return {
    activeCodeKey, // 当前激活的按键
    handleKeyup, // 处理按键事件
    handleEmergencyStop, // 触发紧急停止
    resetControlState, // 重置控制状态
  }
}
