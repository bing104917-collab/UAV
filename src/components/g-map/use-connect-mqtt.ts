
import {
  ref,
  watch,
  computed,
  onUnmounted,
} from 'vue'
import { useDockStore } from '@/store/modules/dock/useDockStore'
// import { postDrc } from '@/api/drc'
import { DeviceApi, DeviceVO } from '@/api/tongbei/device'
import {
  UranusMqtt,
} from '@/mqtt'

type StatusOptions = {
  status: 'close';
  event?: CloseEvent;
} | {
  status: 'open';
  retryCount: number;
} | {
  status: 'pending';
}


export async function useConnectMqtt  (val) {
  const dockStore = useDockStore()
  // const dockStore = {}

  // const dockOsdVisible = computed(() => {
  //   return dockStore.osdVisible?.visible && dockStore.osdVisible?.is_dock
  // })
  const mqttState = ref<UranusMqtt | null>(null)

  if (val) {
    if (mqttState.value) return
    const result = await DeviceApi.postDrc({})
    console.log('result =============》', result)
    if (result?.code === 0) {
      const { address, clientId, username, password, expireTime } = result.data
      
      // @TODO: 校验 expireTime
      mqttState.value = new UranusMqtt(address, {
        clientId: clientId,
        username,
        password,
      })
      mqttState.value?.initMqtt()
      mqttState.value?.on('onStatus', (statusOptions: StatusOptions) => {
        // console.log('onStatus', statusOptions)
        // @TODO: 异常case
      })
      dockStore.mqttState = mqttState.value
      dockStore.clientId = clientId
    }
    // @TODO: 认证失败case
    return
  }
  // 关闭所有小窗后
  // 1.销毁mqtt连接重置mqtt状态
  if (mqttState?.value) {
    mqttState.value?.destroyed()
    mqttState.value = null
    dockStore.mqttState = null
    dockStore.clientId = ''
  
  }



  // // 监听已打开的设备小窗 窗口数量
  // watch(() => dockOsdVisible.value, async (val) => {
  //   // 1.打开小窗
  //   // 2.设备拥有飞行控制权
  //   // 3.请求建立mqtt连接的认证信息
  //   if (val) {
  //     if (mqttState.value) return
  //     const result = await postDrc({})
  //     console.log('result =============》', result)
  //     if (result?.code === 0) {
  //       const { address, client_id, username, password, expire_time } = result.data
  //       // @TODO: 校验 expire_time
  //       mqttState.value = new UranusMqtt(address, {
  //         clientId: Date.now().toString(),
  //         username,
  //         password,
  //       })
  //       mqttState.value?.initMqtt()
  //       mqttState.value?.on('onStatus', (statusOptions: StatusOptions) => {
  //         // @TODO: 异常case
  //       })

  //       dockStore.setMqttState(mqttState.value)
  //       dockStore.setClientId(client_id)
  //     }
  //     // @TODO: 认证失败case
  //     return
  //   }
  //   // 关闭所有小窗后
  //   // 1.销毁mqtt连接重置mqtt状态
  //   if (mqttState?.value) {
  //     mqttState.value?.destroyed()
  //     mqttState.value = null
  //     dockStore.setMqttState(null)
  //     dockStore.setClientId('')
  //   }
  // }, { immediate: true })

  onUnmounted(() => {
    mqttState.value?.destroyed()
  })
}
