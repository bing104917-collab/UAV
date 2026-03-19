<template>
<!-- 疆场控制面板 -->
<div class="dock-control-panel">
  <!-- 机场控制 -->
  <div class="control-cmd-wrapper">
    <div class="control-cmd-header">
      <div class="header-left">
        <span class="label">远程调试</span>
        <el-switch class="debug-btn" v-model="debugStatus" :loading="debugStatusLoading" @change="onDeviceStatusChange"/>
        <el-divider direction="vertical" />
        <el-button v-if="props.dockBaseInfo.deviceStatus !== 1" class="active-online-btn" size="small" type="success" plain @click="handleDeviceActiveOnline">
          <el-icon><Connection /></el-icon>
          设备主动上线
        </el-button>
      </div>
      <div class="header-right">
        <el-button class="log-btn" size="small" type="primary" @click="openDeviceLogDrawer">
          设备日志
        </el-button>
      </div>
    </div>
    <div class="control-item-header">
      机场控制 
      <el-button class="live-btn" size="small" type="default" @click="onLiveBtnClick('dock')">
        <el-icon style="margin-right: 5px;"><VideoCamera /></el-icon>
        机场直播
      </el-button>
    </div>
    <div class="control-cmd-box">
      <div v-for="(cmdItem, index) in dockCmdList" :key="cmdItem.cmdKey" class="control-cmd-item">
        <div class="control-cmd-item-left">
          <div class="item-status">{{ cmdItem.status }}</div>
            <div class="item-label">{{ cmdItem.label }}</div>
            
        </div>
        <div class="control-cmd-item-right">
            <el-button :disabled="!debugStatus || cmdItem.disabled" :loading="cmdItem.loading" size="small" :type="!debugStatus || cmdItem.disabled? 'info' : ''" @click="sendControlCmd(cmdItem, index)">
            {{ cmdItem.operateText }}
            </el-button>
        </div>
      </div>
    </div>
  </div>

  <!-- 飞行器控制 -->
  <div class="control-cmd-wrapper">
    <div class="control-item-header">
      飞行器控制
      <el-button v-if="!btnDisabled" class="live-btn" size="small" type="default" @click="onLiveBtnClick('device')">
        <el-icon style="margin-right: 5px;"><VideoCamera /></el-icon>
        飞行器直播
      </el-button>
    </div>
    <div class="control-cmd-box">
      <div v-for="(cmdItem, index) in droneCmdList" :key="cmdItem.cmdKey" class="control-cmd-item">
        <div class="control-cmd-item-left">
          <div class="item-status">{{ cmdItem.status }}</div>
            <div class="item-label">{{ cmdItem.label }}</div>
            
        </div>
        <div class="control-cmd-item-right">
            <el-button :disabled="!debugStatus || cmdItem.disabled" :loading="cmdItem.loading" size="small" :type="!debugStatus || cmdItem.disabled? 'info' : ''" @click="sendControlCmd(cmdItem, index)">
            {{ cmdItem.operateText }}
            </el-button>
        </div>
      </div>
    </div>
  </div>

  <!-- 直播抽屉 -->
  <CustomDrawer
    v-model:visible="liveDrawerVisible"
    title="视频直播"
    :width="liveDrawerWidth"
    :position="liveDrawerPosition"
    @close="onLiveDrawerClose"
  >
    <div class="live-content" style="height: 300px; margin-bottom: 40px;" v-if="liveShow.dock">
      <span style=" margin-bottom:10px;font-size: 14px;">机场直播</span>
      <LiveBarOne 
        :live-sn="props.sn"
        :live-type="dockLiveType"
        :live-source="'details'"
        
      />
    </div>

    <div class="live-content" style="height: 300px;" v-if="liveShow.device">
      <span style=" margin-bottom:10px;font-size: 14px;">飞行器直播</span>
      <LiveBarOne 
        :live-sn="props.dockBaseInfo?.childSn || props.dockBaseInfo?.children?.deviceSn || ''"
        :live-type="droneLiveType"
        :live-source="'details'"
      />
    </div>
  </CustomDrawer>

  <!-- 设备日志抽屉 -->
  <DeviceLogUploadRecordDrawer
    size="80%"
    v-model:visible="deviceLogDrawerVisible"
    :device="(props.dockBaseInfo as any)"
  />
</div>

</template>

<script setup lang="ts">
import { ref, watch, onMounted, reactive, computed } from 'vue'
import { useWindowSize } from '@vueuse/core'
import { ElMessage, ElMessageBox } from 'element-plus'
import { VideoCamera, Connection } from '@element-plus/icons-vue'
import { useDockControl } from './use-dock-control'
import { liveTypeEnum, DEVICE_MODEL_KEY, DeviceInfoType, EDockModeCode , EDockModeCodeStatus} from '@/types/device'
import { dockCmdList as baseDockCmdList, droneCmdList as baseDroneCmdList, DeviceCmdItem, DeviceCmd } from '@/types/device-cmd'
import { updateDeviceCmdInfoByOsd, updateDeviceCmdInfoByExecuteInfo } from '@/utils/device-cmd'
import { DeviceApi, DeviceVO } from "@/api/tongbei/device";
import { DeviceSendCmdApi } from '@/api/device-cmd'
import DeviceSettingBox from './DeviceSettingBox.vue'
import { useDockStore } from '@/store/modules/dock/useDockStore'
import { useDeviceSetting } from './use-device-setting'

import LiveBarOne from '@/views/tongbei/screen/UAV/componts/LiveBarOne.vue'
import CustomDrawer from './CustomDrawer.vue'
import DeviceLogUploadRecordDrawer from '@/views/tongbei/device/device-log/DeviceLogUploadRecordDrawer.vue'
const props = defineProps<{
  sn: string,
  deviceInfo: DeviceInfoType,
  dockBaseInfo: DeviceVO;
  drawerSize?: string;
}>()

const { width: windowWidth } = useWindowSize()

const liveDrawerWidth = computed(() => {
  if (windowWidth.value < 1200) return '35%'
  if (windowWidth.value < 1500) return '30%'
  return '20%'
})

const liveDrawerPosition = computed(() => {
  if (!liveDrawerVisible.value) return '0'
  if (!props.drawerSize) return 'calc(40%)'
  
  // 解析 drawerSize (可能是 '90%', '100%' 等)
  const sizeNum = parseInt(props.drawerSize)
  const widthNum = parseInt(liveDrawerWidth.value)
  
  // 如果抽屉太寬，直播面板可能會超出左側屏幕
  // 確保 right + width <= 100
  if (sizeNum + widthNum > 100) {
    // 這裡我們讓它緊貼左側屏幕
    return `${100 - widthNum}%`
  }
  
  return props.drawerSize
})

const initDockCmdList = baseDockCmdList.map(cmdItem => Object.assign({}, cmdItem))
const initDroneCmdList = baseDroneCmdList.map(cmdItem => Object.assign({}, cmdItem))
const dockCmdList = ref(initDockCmdList)
const droneCmdList = ref(initDroneCmdList)
const dockLiveType = liveTypeEnum[props.dockBaseInfo.typeDict] || '165-0-7'
const droneLiveType = liveTypeEnum[props.dockBaseInfo.children?.typeDict] || '165-0-7'

const dockStore = useDockStore()

onMounted(() => {
  console.log('dockLiveType', dockLiveType, props.sn, props.dockBaseInfo)
})



// 根据机场指令执行状态更新信息
watch(() => dockStore.devicesCmdExecuteInfo, (devicesCmdExecuteInfo) => {
  if (props.sn && devicesCmdExecuteInfo[props.sn]) {
    updateDeviceCmdInfoByExecuteInfo(dockCmdList.value, devicesCmdExecuteInfo[props.sn])
    updateDeviceCmdInfoByExecuteInfo(droneCmdList.value, devicesCmdExecuteInfo[props.sn])
  }
}, {
  immediate: true,
  deep: true,
})

const btnDisabled = ref(true);

// 根据设备osd信息更新信息
watch(() => props.deviceInfo, (value) => {
  btnDisabled.value = value.dock?.basicOsd?.subDevice?.deviceOnlineStatus
      ? false
      : true || true;
  // console.error('deviceInfo======', value)
  updateDeviceCmdInfoByOsd(dockCmdList.value, value)
  updateDeviceCmdInfoByOsd(droneCmdList.value, value)
  // console.log('deviceInfo', value)
}, {
  immediate: true,
  deep: true
})

// dock 控制指令
const debugStatus = ref(props.deviceInfo.dock?.basicOsd?.modeCode === EDockModeCodeStatus[EDockModeCode.Remote_Debugging])
const debugStatusLoading = ref(false)
const emit = defineEmits(['close-control-panel'])

// 直播抽屉控制
const liveDrawerVisible = ref(false)

// 设备日志抽屉控制
const deviceLogDrawerVisible = ref(false)

// 监听设备状态变化，实时更新debugStatus
watch(() => props.deviceInfo.dock?.basicOsd?.modeCode, (newModeCode) => {
  debugStatus.value = newModeCode === EDockModeCodeStatus[EDockModeCode.Remote_Debugging]
}, {
  immediate: true,
  deep: true
})

function closeControlPanel () {
  emit('close-control-panel', props.sn, debugStatus.value)
}

const liveShow = reactive({
  dock: false,
  device: false
})
// 直播按钮点击事件
function onLiveBtnClick (type: 'dock' | 'device') {
  liveDrawerVisible.value = true
  liveShow[type] = true
}

// 直播抽屉关闭事件
function onLiveDrawerClose () {
  liveDrawerVisible.value = false
  // 将liveShow内的所有属性都设置为false
  Object.keys(liveShow).forEach(key => {
    liveShow[key] = false
  })
}

// 打开设备日志抽屉
function openDeviceLogDrawer () {
  deviceLogDrawerVisible.value = true
}

// 设备主动上线按钮点击事件
async function handleDeviceActiveOnline () {
  try {
    const res = await DeviceSendCmdApi.putDeviceActiveOnline(props.sn)
    console.log('handleDeviceActiveOnline response:', res)
    
    // 修复逻辑：优先判断外层是否有 code，防止 data: true 导致的误判
    const data = (res && typeof (res as any).code === 'number') ? (res as any) : (res as any).data
    
    if (data && data.code === 0) {
      ElMessage.success('设备主动上线指令发送成功')
    } else {
      ElMessage.error((data && data.msg) || '设备主动上线指令发送失败')
    }
  } catch (error) {
    console.error('handleDeviceActiveOnline error:', error)
    ElMessage.error('接口请求出错')
  }
}

async function onDeviceStatusChange (status: boolean) {
  console.log('onDeviceStatusChange', status)
  debugStatusLoading.value = true
  let result = false
  try {
    if (status) {
      result = await dockDebugOnOff(props.sn, true)
    } else {
      result = await dockDebugOnOff(props.sn, false)
    }
    if (!result) {
      if (status) {
        debugStatus.value = false
      } else {
        debugStatus.value = true
      }
    }
  } catch (error) {
    console.error('onDeviceStatusChange error:', error)
    // 发生错误时恢复原来的状态
    if (status) {
      debugStatus.value = false
    } else {
      debugStatus.value = true
    }
  } finally {
    debugStatusLoading.value = false
  }
}

const {
  sendDockControlCmd,
  dockDebugOnOff
} = useDockControl()

const {
  setDeviceProps
} = useDeviceSetting()

async function sendControlCmd (cmdItem: DeviceCmdItem, index: number) {
  console.log('sendControlCmd', cmdItem)
  
  let targetCmdKey = cmdItem.cmdKey
  
  // 舱盖关闭检测逻辑：如果检测到飞行器不在舱内，弹出确认框
  if (cmdItem.cmdKey === DeviceCmd.CoverClose) {
    const droneInDock = props.deviceInfo.dock?.basicOsd?.droneInDock
    if (droneInDock === false) {
      try {
        await ElMessageBox.confirm(
          '检测到飞行器不在舱内，是否要强制关闭舱盖？',
          '提示',
          {
            confirmButtonText: '强制关闭',
            cancelButtonText: '取消',
            type: 'warning',
          }
        )
        // 用户点击了强制关闭，使用强制关舱指令
        targetCmdKey = DeviceCmd.CoverForceClose
      } catch (error) {
        // 用户取消操作
        return
      }
    }
  }
  
  // 特殊处理：当cmdKey等于silent_mode时，使用DeviceSettingBox.vue的设置属性异步方法逻辑
  if (cmdItem.cmdKey === DeviceCmd.SilentMode) {
    // 静音模式命令的特殊处理逻辑
    const body = {
      silent_mode: cmdItem.action === 1 ? 0 : 1   // 根据action设置静音模式状态
    }
    const success = await setDeviceProps(props.sn, body)
    if (success) {
      // 更新命令状态
      // updateDeviceSingleCmdInfo(cmdList.value[index])
    }
  } else if (cmdItem.cmdKey === DeviceCmd.AirTransferEnable) {
    // 空中回传命令的特殊处理逻辑
    console.log('cmdItem', cmdItem)
    const body = {
      air_transfer_enable: cmdItem.action === 1 ? 0 : 1   // 使用 0/1 代替 boolean
    }
    const success = await setDeviceProps(props.sn, body)
    if (success) {
      // 更新命令状态
      // updateDeviceSingleCmdInfo(cmdList.value[index])
    }
  } else {
    // 其他命令使用原来的发送逻辑
    const success = await sendDockControlCmd({
      sn: props.sn,
      cmd: targetCmdKey,
      action: cmdItem.action
    }, true)
    if (success) {
      // updateDeviceSingleCmdInfo(cmdList.value[index])
    }
  }
}

</script>

<style lang='scss' scoped>


@media (width <= 768px) {
  .control-cmd-box {
    grid-template-columns: 1fr;
  }
}

.dock-control-panel{
  width: 100%;
  margin-top: 10px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;

  .dock-control-panel-header{
    border-bottom: 1px solid #e8e8e8;
  }

  .control-cmd-wrapper{
      .control-cmd-header{
        display: flex;
        padding: 12px 16px;
        font-size: 14px;
        color: #333;
        border-bottom: 1px solid #e8e8e8;
        justify-content: space-between;
        align-items: center;
        background: #fdfdfd;

        .header-left {
          display: flex;
          align-items: center;

          .label {
            font-weight: 600;
          }

          .debug-btn {
            margin-left: 10px;
          }

          .el-divider--vertical {
            margin: 0 16px;
          }

          .active-online-btn {
            display: flex;
            align-items: center;
            gap: 4px;
            font-weight: 500;
          }
        }

        .log-btn{
          margin-left: 10px;
        }
      }
    
    .control-item-header{
      padding: 16px 16px 8px;
      font-size: 14px;
      font-weight: 600;
      color: #333;

      .debug-btn{
        margin-left: 10px;
      }

      .live-btn{
        margin-left: 24px;
      }
    }

    .control-cmd-box{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      padding: 16px;

      .control-cmd-item{
        display: flex;
        padding: 12px 16px;
        background: #f8f9fa;
        border: 1px solid #e8e8e8;
        border-radius: 6px;
        align-items: center;
        justify-content: space-between;
        transition: all 0.3s ease;
        
        &:hover {
          border-color: #1890ff;
          box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
        }

        .control-cmd-item-left{
          display: flex;
          flex-direction: column;
          flex: 1;

          .item-label{
            font-size: 12px;
            color: #666;
          }

          .item-status{
            margin-bottom: 4px;
            font-size: 14px;
            font-weight: bold;
            color: #333;
          }
        }
      }
    }
  }
}

// 直播抽屉样式
.live-drawer {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 2000;
  width: 20%;
  height: 100vh;
  background: #fff;
  box-shadow: -2px 0 8px rgb(0 0 0 / 15%);
  
  .el-drawer__header {
    padding: 16px 20px;
    margin-bottom: 0;
    border-bottom: 1px solid #e8e8e8;
  }
  
  .el-drawer__body {
    display: flex;
    height: calc(100% - 60px);
    padding: 0;
    flex-direction: column;
  }
  
  .live-content {
    display: flex;
    width: 100%;
    height: 300px;
    flex: 1;
    flex-direction: column;
    
    .live-bar-one {
      position: relative;
      width: 100%;
      height: 0;
      padding-bottom: 75%; /* 4:3 比例 */
      
      :deep(> *) {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
