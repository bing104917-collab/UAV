<template>
  <el-dialog
    v-model="sVisible"
    :title="title"
    width="400px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    center
    @update:model-value="onVisibleChange"
    @close="onCancel">
    <div>
      升级固件版本: {{ deviceUpgradeInfo?.productVersion }}
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="onCancel">取消</el-button>
        <el-button type="primary" @click="onConfirm">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { defineProps, defineEmits, ref, Ref, watchEffect } from 'vue'
import { Device, DeviceFirmwareStatusEnum, DeviceFirmwareStatus, DeviceFirmwareTypeEnum } from '@/types/device'
// import { getDeviceUpgradeInfo, GetDeviceUpgradeInfoRsp, DeviceUpgradeBody } from '@/api/tongbei/device-upgrade'
import { DeviceUpgradeApi, DeviceUpgradeBody ,GetDeviceUpgradeInfoRsp} from '@/api/tongbei/device-upgrade'
import { Console } from 'console';

const props = defineProps<{
  visible: boolean,
  title: string,
  device: null | Device,
}>()

const emit = defineEmits(['update:visible', 'ok', 'cancel'])

const deviceUpgradeInfo:Ref<GetDeviceUpgradeInfoRsp> = ref({} as GetDeviceUpgradeInfoRsp)
const sVisible = ref(false)

watchEffect(() => {
  sVisible.value = props.visible
  // 显示弹框时，获取设备升级信息
  if (props.visible) {
    initDeviceUpgradeInfo()
  }
})

function onVisibleChange (sVisible: boolean) {
  setVisible(sVisible)
}

function setVisible (v: boolean, e?: Event) {
  sVisible.value = v
  emit('update:visible', v, e)
}

// 获取设备升级信息
async function initDeviceUpgradeInfo () {
  console.log('initDeviceUpgradeInfo ======>', props.device)
  if (!props.device?.typeDict) {
    return
  }
  const res = await DeviceUpgradeApi.getDeviceUpgradeInfo({ device_name: props.device?.typeDict })  
  console.log('getDeviceUpgradeInfo ======>', res)
  if (res && res.length > 0) {
    deviceUpgradeInfo.value = res[0]
  }
}

// 提交
function checkConfirm () {
  if (!deviceUpgradeInfo.value.productVersion) {
    return false
  }
  if (!props.device) {
    return false
  }
  if (props.device.firmwareStatus !== DeviceFirmwareStatusEnum.ToUpgraded && props.device.firmwareStatus !== DeviceFirmwareStatusEnum.ConsistencyUpgrade) {
    return false
  }
  return true
}

function onConfirm (e: Event) {
  if (!checkConfirm()) {
    return
  }
  setVisible(false, e)
  emit('ok', [{
    deviceName: props.device?.typeDict,
    sn: props.device?.deviceSn,
    productVersion: deviceUpgradeInfo.value.productVersion,
    firmwareUpgradeType: props.device?.firmwareStatus === DeviceFirmwareStatusEnum.ToUpgraded ? DeviceFirmwareTypeEnum.ToUpgraded : DeviceFirmwareTypeEnum.ConsistencyUpgrade // 1-普通升级，2-一致性升级
  }] as DeviceUpgradeBody, e)
}

function onCancel (e: Event) {
  setVisible(false, e)
  emit('cancel', e)
}
</script>

<style lang="scss" scoped>
</style>
