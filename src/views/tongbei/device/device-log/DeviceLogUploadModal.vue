<template>
  <el-dialog
    title="设备日志上传"
    v-model="sVisible"
    width="1200px"
    :footer="null"
    @update:model-value="onVisibleChange">
    <div class="device-log-upload-wrap">
      <div class="page-action-row">
        <el-button type="primary" :disabled="deviceLogUploadBtnDisabled" @click="uploadDeviceLog">上传日志</el-button>
      </div>
      <div class="device-log-list">
          <div class="log-list-item">
            <el-table
              :scroll="{ x: '100%', y: 600 }"
              :data="airportTableLogState.logList?.list"
              v-loading="airportTableLogState.tableLoading"
              :row-key="(row) => row.boot_index"
              @selection-change="handleAirportSelectionChange">
              <el-table-column type="selection" width="55" />
              <el-table-column prop="time" label="机场日志" min-width="200">
                <template #default="{row}">
                  <div>{{getLogTime(row)}}</div>
                </template>
              </el-table-column>
              <el-table-column prop="size" label="文件大小"  min-width="100">
                <template #default="{row}">
                  <div>{{getLogSize(row.size)}}</div>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="log-list-item">
            <el-table
              :scroll="{ x: '100%', y: 600 }"
              :data="droneTableLogState.logList?.list"
               v-loading="droneTableLogState.tableLoading"
              :row-key="(row) => row.boot_index"
              :pagination = "false"
              @selection-change="handleDroneSelectionChange">
              <el-table-column type="selection" width="55" />
              <el-table-column prop="time" label="飞行器日志"  min-width="200">
                <template #default="{row}">
                  <div>{{getLogTime(row)}}</div>
                </template>
              </el-table-column>
              <el-table-column prop="size" label="文件大小"  min-width="100">
                <template #default="{row}">
                  <div>{{getLogSize(row.size)}}</div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
import { watchEffect, reactive, ref, computed, defineProps, defineEmits, nextTick } from 'vue'
// import { IPage } from '@/api/http/type'
import { Device, DOMAIN } from '@/types/device'
import { DeviceLogFileInfo, UploadDeviceLogBody, DeviceLogItem ,DeviceLogApi} from '@/api/tongbei/device-log'
import { ElMessage } from 'element-plus'
import { useDeviceLogUploadDetail } from './use-device-log-upload-detail'

const props = defineProps<{
  visible: boolean,
  device: null | Device,
}>()
const emit = defineEmits(['update:visible', 'upload-log-ok'])

const sVisible = ref(false)

function onVisibleChange (sVisible: boolean) {
  setVisible(sVisible)
  if (!sVisible) {
    resetTableLogState()
  }
}

function setVisible (v: boolean, e?: Event) {
  sVisible.value = v
  emit('update:visible', v, e)
}

// 表格列定义
const airportLogColumns = []
const droneLogColumns = []

// 选中的行数据
const selectedAirportRows = ref<DeviceLogItem[]>([])
const selectedDroneRows = ref<DeviceLogItem[]>([])

const airportTableLogState = reactive({
  logList: {} as DeviceLogFileInfo,
  tableLoading: false,
})

const droneTableLogState = reactive({
  logList: {} as DeviceLogFileInfo,
  tableLoading: false,
})

function resetTableLogState () {
  airportTableLogState.logList = {} as DeviceLogFileInfo
  droneTableLogState.logList = {} as DeviceLogFileInfo
  airportTableLogState.tableLoading = false
  droneTableLogState.tableLoading = false
  selectedAirportRows.value = []
  selectedDroneRows.value = []
}

// 处理机场表格选择变化
function handleAirportSelectionChange (selection: DeviceLogItem[]) {
  selectedAirportRows.value = selection
}

// 处理飞行器表格选择变化
function handleDroneSelectionChange (selection: DeviceLogItem[]) {
  selectedDroneRows.value = selection
}

// 上传按钮禁用状态
const deviceLogUploadBtnDisabled = computed(() => {
  return selectedAirportRows.value.length <= 0 && selectedDroneRows.value.length <= 0
})

// 获取设备内日志
async function getDeviceLogInfo () {
  airportTableLogState.tableLoading = true
  droneTableLogState.tableLoading = true
  try {
    const data = await DeviceLogApi.getDeviceLogList({
      device_sn: props.device?.deviceSn || '',
      domain: [DOMAIN.DOCK, DOMAIN.DRONE]
    })
    console.log('设备日志列表', data)
    if (data.files ) {
      const { files } = data
      if (files && files.length > 0) {
        files.forEach(file => {
          if (file.module === DOMAIN.DOCK) {
            airportTableLogState.logList = file
          } else if (file.module === DOMAIN.DRONE) {
            droneTableLogState.logList = file
          }
        })
      }
    }
  } catch (err) {
  }
  airportTableLogState.tableLoading = false
  droneTableLogState.tableLoading = false
}

// 日志上传
async function uploadDeviceLog () {
  const body = {
    device_sn: props.device?.deviceSn || '',
    files: [] as any
  } as UploadDeviceLogBody
  if (selectedAirportRows.value.length > 0) {
    body.files.push({
      list: selectedAirportRows.value,
      deviceSn: airportTableLogState.logList.deviceSn,
      module: airportTableLogState.logList.module
    })
  }
  if (selectedDroneRows.value.length > 0) {
    body.files.push({
      list: selectedDroneRows.value,
      deviceSn: droneTableLogState.logList.deviceSn,
      module: droneTableLogState.logList.module
    })
  }
  const { code } = await DeviceLogApi.postDeviceUpgrade(body)
  if (code === 0) {
    ElMessage.success('日志上传任务执行成功')
    emit('upload-log-ok')
    setVisible(false)
  }
}

const { getLogTime, getLogSize } = useDeviceLogUploadDetail()

// 监听可见性变化
watchEffect(() => {
  sVisible.value = props.visible
  // 显示弹框时，获取设备日志信息
  if (props.visible) {
    getDeviceLogInfo()
  }
})

</script>

<style lang="scss" scoped>
.device-log-upload-wrap{

  .device-log-list{
    display: flex;
    justify-content: space-between;
    padding: 8px 0;

    .log-list-item{
      width: 520px;
    }
  }
}
</style>
