import { Ref, ref } from 'vue'
import { Device } from '@/types/device'
// import { postDeviceUpgrade, DeviceUpgradeBody } from '@/api/tongbei/device-upgrade'
import { DeviceUpgradeApi, DeviceUpgradeBody } from '@/api/tongbei/device-upgrade'


export function useDeviceFirmwareUpgrade (workspaceId: string) {
  const deviceFirmwareUpgradeModalVisible = ref(false)
  const selectedDevice: Ref<null | Device> = ref(null)

  function setDeviceFirmwareUpgradeModalVisible (visible: boolean) {
    deviceFirmwareUpgradeModalVisible.value = visible
  }

  function setSelectedDevice (device: null | Device) {
    selectedDevice.value = device
  }

  // 点击设备升级
  function onDeviceUpgrade (record: Device) {
    console.log("onDeviceUpgrade record", record);
    if (!record) {
      return
    }
    setSelectedDevice(record)
    setDeviceFirmwareUpgradeModalVisible(true)
  }

  // 确认设备升级
  async function onUpgradeDeviceOk (deviceUpgradeBody: DeviceUpgradeBody) {
    try {
      await DeviceUpgradeApi.postDeviceUpgrade(workspaceId, deviceUpgradeBody)
      ElMessage({
          message: '固件升级提交成功',
          type: 'success',
          duration: 2000
        })
    } catch (error) {
      console.error('设备升级失败:', error)
    }
  }

  return {
    deviceFirmwareUpgradeModalVisible,
    setDeviceFirmwareUpgradeModalVisible,
    selectedDevice,
    setSelectedDevice,
    onDeviceUpgrade,
    onUpgradeDeviceOk,
  }
}
