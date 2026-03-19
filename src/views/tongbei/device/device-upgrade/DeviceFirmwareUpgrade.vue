<template>
  <div class="firmware_upgrade_wrap">
    <!-- 版本 -->
    <!-- <span class="version"> {{ device.firmwareVersion }}</span> -->
    <!-- tag -->
    <span v-if="device.firmwareStatus" class="status-tag pointer">
      <el-button
        v-if="device.firmwareStatus != 1"
        size="small"
        plain
        :disabled="propDisabled"
        :type="getFirmwareTag(device.firmwareStatus).type"
        @click="deviceUpgrade(device)"
      >
        {{ getFirmwareTag(device.firmwareStatus).text }}
      </el-button>
      <span class="no-upgrade" v-else>无需升级</span>
    </span>
    <!-- 进度 -->
     <!-- {{ device.firmwareStatus }} {{ device.firmwareProgress }} -->
    <span v-if="device.firmwareStatus === DeviceFirmwareStatusEnum.DuringUpgrade" style="margin-left: 10px;">
      {{ `${device.firmwareProgress}` }}
    </span>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from "vue";
import {
  Device,
  DeviceFirmwareStatusEnum,
  DeviceFirmwareStatus,
  DeviceFirmwareStatusColor,
  DeviceFirmwareStatusType,
} from "@/types/device";

const props = defineProps<{
  device: Device;
  propDisabled?: boolean;
}>();

const emit = defineEmits(["device-upgrade"]);
const needUpgrade = computed(() => {
  // console.log("needUpgrade", props.device.firmwareStatus ,  DeviceFirmwareStatusEnum.ConsistencyUpgrade,  DeviceFirmwareStatusEnum.ToUpgraded);
  return (
    props.device.firmwareStatus === DeviceFirmwareStatusEnum.ConsistencyUpgrade ||
    props.device.firmwareStatus === DeviceFirmwareStatusEnum.ToUpgraded
  );
});

function getTagStatus(record: Device) {
  // console.log("getTagStatus record", record.firmwareStatus);
  return record.firmwareStatus && record.firmwareStatus !== DeviceFirmwareStatusEnum.None;
}

function getFirmwareTag(status: DeviceFirmwareStatusEnum) {
  return {
    text: DeviceFirmwareStatus[status] || "",
    color: DeviceFirmwareStatusColor[status] || "",
    type:DeviceFirmwareStatusType[status] || "",
  };
}

function deviceUpgrade(record: Device) {
  // console.log("deviceUpgrade record", needUpgrade.value);
  if (!needUpgrade.value) return;
  emit("device-upgrade", record);
}
</script>

<style lang="scss" scoped>
.firmware_upgrade_wrap {
  .status-tag {
    margin-left: 10px;
  }

  .pointer {
    cursor: pointer;
  }
}

.no-upgrade {
  font-size: 12px;
  color: #909399;
}
</style>
