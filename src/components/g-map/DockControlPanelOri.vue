<template>
<!-- 疆场控制面板 -->
<div class="dock-control-panel">
  <!-- title -->
  <div class="dock-control-panel-header fz16 pl5 pr5 flex-align-center flex-row flex-justify-between">
    <span>Device Control<span class="fz12 pl15">{{ props.sn}}</span></span>
    <span @click="closeControlPanel">
    <!-- <CloseOutlined /> -->
    </span>
  </div>
  <!-- setting -->
  <DeviceSettingBox :sn="props.sn" :deviceInfo="props.deviceInfo"/>
  <!-- cmd -->
  <div class="control-cmd-wrapper">
    <div class="control-cmd-header">
      Device Remote Debug {{ debugStatus }} ,props{{ props.deviceInfo.dock?.basicOsd?.modeCode }} ,{{ EDockModeCodeStatus[EDockModeCode.Remote_Debugging] }}
      <el-switch class="debug-btn" active-text="开" inactive-text="关" v-model="debugStatus" @change="onDeviceStatusChange"/>

   
    </div>
    <div class="control-cmd-box">
      <div v-for="(cmdItem, index) in cmdList" :key="cmdItem.cmdKey" class="control-cmd-item">
        <div class="control-cmd-item-left">
            <div class="item-label">{{ cmdItem.label }}</div>
            <div class="item-status">{{ cmdItem.status }}</div>
        </div>
        <div class="control-cmd-item-right">
            <el-button :disabled="!debugStatus || cmdItem.disabled" :loading="cmdItem.loading" size="small" type="primary" @click="sendControlCmd(cmdItem, index)">
            {{ cmdItem.operateText }}
            </el-button>
        </div>
      </div>
    </div>
  </div>
</div>

</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref, watch } from 'vue'
// import {
//   CloseOutlined
// } from '@element-plus/icons-vue'
import { useDockControl } from './use-dock-control'
import { DeviceInfoType, EDockModeCode , EDockModeCodeStatus} from '@/types/device'
import { cmdList as baseCmdList, DeviceCmdItem } from '@/types/device-cmd'
import { updateDeviceCmdInfoByOsd, updateDeviceCmdInfoByExecuteInfo } from '@/utils/device-cmd'
import DeviceSettingBox from './DeviceSettingBox.vue'
import { useDockStore } from '@/store/modules/dock/useDockStore'
const props = defineProps<{
  sn: string,
  deviceInfo: DeviceInfoType,
}>()

const initCmdList = baseCmdList.map(cmdItem => Object.assign({}, cmdItem))
const cmdList = ref(initCmdList)

const dockStore = useDockStore()

// 根据机场指令执行状态更新信息
watch(() => dockStore.devicesCmdExecuteInfo, (devicesCmdExecuteInfo) => {
  if (props.sn && devicesCmdExecuteInfo[props.sn]) {
    updateDeviceCmdInfoByExecuteInfo(cmdList.value, devicesCmdExecuteInfo[props.sn])
  }
}, {
  immediate: true,
  deep: true,
})

// 根据设备osd信息更新信息
watch(() => props.deviceInfo, (value) => {
  // console.error('deviceInfo======', value)
  updateDeviceCmdInfoByOsd(cmdList.value, value)
  // console.log('deviceInfo', value)
}, {
  immediate: true,
  deep: true
})

// dock 控制指令
const debugStatus = ref(props.deviceInfo.dock?.basicOsd?.modeCode === EDockModeCodeStatus[EDockModeCode.Remote_Debugging])
const emit = defineEmits(['close-control-panel'])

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

async function onDeviceStatusChange (status: boolean) {
  console.log('onDeviceStatusChange', status)
  let result = false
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
}

const {
  sendDockControlCmd,
  dockDebugOnOff
} = useDockControl()

async function sendControlCmd (cmdItem: DeviceCmdItem, index: number) {
  const success = await sendDockControlCmd({
    sn: props.sn,
    cmd: cmdItem.cmdKey,
    action: cmdItem.action
  }, true)
  if (success) {
    // updateDeviceSingleCmdInfo(cmdList.value[index])
  }
}

</script>

<style lang='scss' scoped>
.dock-control-panel{
  width: 480px;
  padding: 0 !important;
  color: #fff;
  background: #000;
  border-radius: 2px;

  .dock-control-panel-header{
    border-bottom: 1px solid #515151;
  }

  .control-cmd-wrapper{
    .control-cmd-header{
      padding: 10px 10px 0;
      font-size: 14px;
      font-weight: 600;

      .debug-btn{
        margin-left: 10px;
        border:1px solid #585858;
      }
    }

    .control-cmd-box{
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      padding: 4px 10px;

      .control-cmd-item{
        display: flex;
        width: 220px;
        height: 58px;
        padding: 0 8px;
        margin: 4px 0;
        border: 1px solid #666;
        align-items: center;
        justify-content: space-between;

        .control-cmd-item-left{
          display: flex;
          flex-direction: column;

          .item-label{
            font-weight: 700;
          }
        }
      }
    }
  }
}
</style>
