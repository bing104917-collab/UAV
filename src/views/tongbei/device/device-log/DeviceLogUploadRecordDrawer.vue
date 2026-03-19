<template>
  <el-drawer
    title="设备日志上传记录"
    direction="rtl"
    :size="size"
    placement="right"
    v-model="sVisible"
    @update:model-value="onVisibleChange"
    >
    <!-- 设备日志上传记录 -->
    <div class="device-log-upload-record-wrap">
      <div class="page-action-row">
        <el-button type="primary" @click="onUploadDeviceLog">上传日志</el-button>
      </div>
      <div class="device-log-upload-list">
        <el-table
                  :data="deviceUploadLogState.uploadLogList"
                  v-loading="deviceUploadLogState.loading"
                  @sort-change="onDeviceUploadLogTableChange"
                  row-key="logsId">
          <el-table-column prop="createTime" label="上传时间" min-width="100" :formatter="dateFormatter" />
          <!-- 设备类型 -->
          <el-table-column prop="deviceType" label="设备型号" min-width="80">
            <template #default="{ row }">
              <div>
                <div v-if="getDeviceInfo(row).parents && getDeviceInfo(row).parents.length > 0">{{ DEVICE_NAME[getDeviceInfo(row).parents[0].device_model?.device_model_key]}}</div>
                <div v-if="getDeviceInfo(row).hosts && getDeviceInfo(row).hosts.length > 0">{{ DEVICE_NAME[getDeviceInfo(row).hosts[0].device_model?.device_model_key]}}</div>
              </div>
            </template>
          </el-table-column>
          <!-- 设备sn -->
          <el-table-column prop="deviceSn" label="设备SN" min-width="120">
            <template #default="{ row }">
              <div>
                <div v-if="getDeviceInfo(row).parents && getDeviceInfo(row).parents.length > 0">{{ getDeviceInfo(row).parents[0].sn }}</div>
                <div v-if="getDeviceInfo(row).hosts && getDeviceInfo(row).hosts.length > 0">{{ getDeviceInfo(row).hosts[0].sn }}</div>
              </div>
            </template>
          </el-table-column>
          <!-- 上传状态 -->
          <el-table-column prop="status" label="上传状态" min-width="120">
            <template #default="{ row }">
              <div>
                <div>
                  <span class="circle-icon" :style="{backgroundColor: getDeviceLogUploadStatus(row).color}"></span>
                  {{ getDeviceLogUploadStatus(row).text }}
                </div>
                <div v-if="row.status === DeviceLogUploadStatusEnum.Uploading">
                  <el-progress :percentage="getLogProgress(row)" />
                </div>
              </div>
            </template>
          </el-table-column>
          <!-- 操作 -->
          <el-table-column prop="actions" label="操作" min-width="80">
            <template #default="{ row }">
              <div class="row-action">
                <el-tooltip content="查看详情" placement="top">
                  <el-icon @click="showDeviceLogDetail(row)"><Document /></el-icon>
                </el-tooltip>
                <span v-if="row.status === DeviceLogUploadStatusEnum.Uploading">
                  <el-tooltip content="取消" placement="top">
                    <el-icon @click="onCancelUploadDeviceLog(row)"><CircleClose /></el-icon>
                  </el-tooltip>
                </span>
                <span v-else>
                  <el-tooltip content="删除" placement="top">
                    <el-icon @click="onDeleteUploadDeviceLog(row)"><Delete /></el-icon>
                  </el-tooltip>
                </span>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </el-drawer>
  <!-- 设备日志上传弹框 -->
  <DeviceLogUploadModal
     v-model:visible="deviceLogUploadModalVisible"
     :device="props.device"
     @upload-log-ok="onUploadLogOk"
  />

  <!-- 设备日志上传详情弹框 -->
  <DeviceLogDetailModal
     v-model:visible="deviceLogDetailModalVisible"
     :deviceLog="currentDeviceLog"
  />
</template>

<script lang="ts" setup>
import { watch, reactive, ref, defineProps, defineEmits } from 'vue'
// import { IPage } from '@/api/http/type'
import { Device, DOMAIN, DEVICE_NAME } from '@/types/device'
import DeviceLogUploadModal from './DeviceLogUploadModal.vue'
import DeviceLogDetailModal from './DeviceLogDetailModal.vue'
import {  GetDeviceUploadLogListRsp ,DeviceLogApi} from '@/api/tongbei/device-log'
import { Document, CircleClose, Delete } from '@element-plus/icons-vue'
import { DeviceLogUploadStatusEnum, DeviceLogUploadStatusMap, DeviceLogUploadStatusColor, DeviceLogUploadInfo, DeviceLogUploadWsStatusMap, DeviceLogProgressInfo } from '@/types/device-log'
import { useDeviceLogUploadProgressEvent } from './use-device-log-upload-progress-event'
import { ElMessageBox, ElMessage } from 'element-plus'
import { dateFormatter } from "@/utils/formatTime";
const props = defineProps<{
  size: {
    type: String,
    default: '80%'
  }
  visible: boolean,
  device: null | Device,
}>()
const emit = defineEmits(['update:visible'])

const sVisible = ref(false)

watch(() => props.visible, (newVisible) => {
  sVisible.value = newVisible
  // 显示弹框时，获取设备日志上传记录信息
  if (newVisible) {
    getDeviceUploadLogInfo()
  }
})

function onVisibleChange (sVisible: boolean) {
  setVisible(sVisible)
}

function setVisible (v: boolean, e?: Event) {
  sVisible.value = v
  emit('update:visible', v, e)
}

// 日志列表列定义
const deviceLogUploadColumns = []

// 当前页码和每页大小
const currentPage = ref(1)
const pageSize = ref(50)
const total = ref(0)

const deviceUploadLogState = reactive({
  uploadLogList: [] as GetDeviceUploadLogListRsp[],
  loading: false,
})

// 获取上传的设备日志
async function getDeviceUploadLogInfo () {
  deviceUploadLogState.loading = true
  try {
    const res = await DeviceLogApi.getDeviceUploadLogList({
      device_sn: props.device?.deviceSn || '',
      page: currentPage.value,
      page_size: pageSize.value
    })
    if (res.code === 0) {
      deviceUploadLogState.uploadLogList = res.data.list
      total.value = res.data.pagination.total
      currentPage.value = res.data.pagination.page
      pageSize.value = res.data.pagination.page_size
    }
  } catch (error) {
    ElMessage.error('获取设备日志上传记录失败')
  } finally {
    deviceUploadLogState.loading = false
  }
}

// 获取设备信息
function getDeviceInfo (deviceLogItem: GetDeviceUploadLogListRsp) {
  const { deviceTopo } = deviceLogItem
  return deviceTopo
}

// 获取上传状态
function getDeviceLogUploadStatus (deviceLogItem: GetDeviceUploadLogListRsp) {
  const statusObj = {
    color: '',
    text: ''
  }
  const { status } = deviceLogItem
  statusObj.color = DeviceLogUploadStatusColor[status]
  statusObj.text = DeviceLogUploadStatusMap[status]
  return statusObj
}

// 获取上传进度
function getLogProgress (deviceLogItem: GetDeviceUploadLogListRsp) {
  let percent = 0
  const { logsProgress } = deviceLogItem
  if (logsProgress && logsProgress.length > 0) {
    logsProgress.forEach(log => {
      percent += (log.progress || 0)
    })
    percent = percent / logsProgress.length
  }
  return Math.floor(percent)
}

// 设备日志上传进度更新
function onDeviceLogUploadWs (data: DeviceLogUploadInfo) {
  const { sn, output } = data
  if (output) {
    const { files, status, logsId: logId } = output || {}
    const deviceLogItem = deviceUploadLogState.uploadLogList.find(log => log.logsId === logId)
    
    if (!deviceLogItem) return
    if (status) {
      deviceLogItem.status = DeviceLogUploadWsStatusMap[status]
    }
    if (files && files.length > 0) {
      const logsProgress= [] as any
      files.forEach(file => {
        logsProgress.push({
          ...file,
          status: DeviceLogUploadWsStatusMap[file.status]
        })
      })
      deviceLogItem.logsProgress = logsProgress
    }
  }
}

useDeviceLogUploadProgressEvent(onDeviceLogUploadWs)

// 表格排序变化处理
function onDeviceUploadLogTableChange () {
  // Element Plus 的表格排序变化处理，这里我们只处理分页，所以可以留空
  // 实际项目中可以根据需要实现排序逻辑
  getDeviceUploadLogInfo()
}

// 分页变化处理
function handlePageChange (page: number) {
  currentPage.value = page
  getDeviceUploadLogInfo()
}

function handlePageSizeChange (size: number) {
  pageSize.value = size
  currentPage.value = 1 // 重置到第一页
  getDeviceUploadLogInfo()
}

// 查看上传设备日志详情
const deviceLogDetailModalVisible = ref(false)
const currentDeviceLog = ref({} as GetDeviceUploadLogListRsp)

function showDeviceLogDetail (deviceLogItem: GetDeviceUploadLogListRsp) {
  if (!deviceLogItem) return
  currentDeviceLog.value = deviceLogItem
  deviceLogDetailModalVisible.value = true
}

// 取消上传设备日志
async function onCancelUploadDeviceLog (deviceLogItem: GetDeviceUploadLogListRsp) {
  try {
    await ElMessageBox.confirm(
      '您确认取消设备日志上传吗？',
      '取消日志上传',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    await cancelDeviceLogUploadOk()
  } catch (error) {
    // 用户取消操作
  }
}

async function cancelDeviceLogUploadOk () {
  try {
    const { code } = await DeviceLogApi.cancelDeviceLogUpload({
      device_sn: props.device?.deviceSn || '',
      moduleList: [DOMAIN.DOCK, DOMAIN.DRONE],
      status: 'cancel'
    })
    if (code === 0) {
      ElMessage.success('设备日志上传已取消')
      await getDeviceUploadLogInfo()
    }
  } catch (error) {
    ElMessage.error('取消设备日志上传失败')
  }
}

// 删除上传的设备日志
async function onDeleteUploadDeviceLog (deviceLogItem: GetDeviceUploadLogListRsp) {
  try {
    await ElMessageBox.confirm(
      '您确认删除该条已上传设备日志吗？',
      '删除上传日志',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'danger',
      }
    )
    await deleteUploadDeviceLogOk(deviceLogItem)
  } catch (error) {
    // 用户取消操作
  }
}

async function deleteUploadDeviceLogOk (deviceLogItem: GetDeviceUploadLogListRsp) {
  try {
    const { code } = await DeviceLogApi.deleteDeviceLogUpload({
      device_sn: props.device?.deviceSn || '',
      logs_id: deviceLogItem.logsId
    })
    if (code === 0) {
      ElMessage.success('设备日志上传记录已删除')
      await getDeviceUploadLogInfo()
    }
  } catch (error) {
    ElMessage.error('删除设备日志上传记录失败')
  }
}

// 上传日志
const deviceLogUploadModalVisible = ref(false)

function onUploadDeviceLog () {
  deviceLogUploadModalVisible.value = true
}

function onUploadLogOk () {
  // 刷新列表
  getDeviceUploadLogInfo()
}
</script>

<style lang="scss" scoped>
.device-log-upload-record-wrap{
  .page-action-row{
    display: flex;
    justify-content: space-between;
    width: 100%;
  }

  .device-log-upload-list{
    padding: 20px 0 10px;
  }

  .circle-icon {
    display: inline-block;
    width: 12px;
    height: 12px;
    margin-right: 3px;
    vertical-align: middle;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .row-action{
    color: #2d8cf0;

    .el-icon{
      margin-right: 10px;
      cursor: pointer;
    }

    & > span{
      margin-right: 10px;
    }
  }
}
</style>
