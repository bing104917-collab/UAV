<template>
  <el-dialog
    title="日志上传详情"
    v-model="sVisible"
    width="1100px"
    :footer="null"
    @update:model-value="onVisibleChange">
    <div class="device-log-detail-wrap">
      <div class="device-log-list">
        <div class="log-list-item">
          <el-button type="primary" class="download-btn" :disabled="!airportTableLogState.logList?.fileId || !airportTableLogState.logList?.objectKey"  size="small" @click="onDownloadLog(airportTableLogState.logList.fileId)">
             下载机场日志
          </el-button>
          <!-- {{ airportTableLogState.logList }} -->
          <el-table
                    :data="airportTableLogState.logList?.list"
                    row-key="bootIndex">
              <el-table-column prop="time" label="机场日志" width="300">
                <template #default="{row}">
                  <div>{{getLogTime(row)}}</div>
                </template>
              </el-table-column>
              <el-table-column prop="size" label="文件大小" width="100">
                <template #default="{row}">
                  <div>{{getLogSize(row.size)}}</div>
                </template>
              </el-table-column>
          </el-table>
        </div>
        <div class="log-list-item">
          <el-button type="primary"  class="download-btn" :disabled="!droneTableLogState.logList?.fileId || !droneTableLogState.logList?.objectKey" size="small" @click="onDownloadLog(droneTableLogState.logList.fileId)">
             下载飞行器日志
          </el-button>
          <el-table
                    :data="droneTableLogState.logList?.list"
                    row-key="bootIndex">
              <el-table-column prop="time" label="飞行器日志" width="300">
                <template #default="{row}">
                  <div>{{getLogTime(row)}}</div>
                </template>
              </el-table-column>
              <el-table-column prop="size" label="文件大小" width="100">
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
import { watchEffect, reactive, ref, defineProps, defineEmits } from 'vue'
// import { IPage } from '@/api/http/type'
import { DOMAIN } from '@/types/device'
import { DeviceLogFileInfo, GetDeviceUploadLogListRsp, DeviceLogApi } from '@/api/tongbei/device-log'
import { useDeviceLogUploadDetail } from './use-device-log-upload-detail'
import { download }  from '@/utils/DjiDownload'

const props = defineProps<{
  visible: boolean,
  deviceLog: null | GetDeviceUploadLogListRsp,
}>()
const emit = defineEmits(['update:visible'])

const sVisible = ref(false)

watchEffect(() => {
  sVisible.value = props.visible
  if (props.visible) {
    classifyDeviceLog()
  }
})

function onVisibleChange (sVisible: boolean) {
  setVisible(sVisible)
}

function setVisible (v: boolean, e?: Event) {
  sVisible.value = v
  emit('update:visible', v, e)
}


const airportTableLogState = reactive({
  logList: {} as DeviceLogFileInfo,
})

const droneTableLogState = reactive({
  logList: {} as DeviceLogFileInfo,
})

function classifyDeviceLog () {
  if (!props.deviceLog) return
  const { deviceLogs } = props.deviceLog
  const { files } = deviceLogs || {}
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

const { getLogTime, getLogSize } = useDeviceLogUploadDetail()

async function onDownloadLog (fileId: string) {
  const { data } = await DeviceLogApi.getUploadDeviceLogUrl({
    file_id: fileId,
    logs_id: props.deviceLog?.logsId || ''
  })
  if (data) {
    download(data)
  // download('https:/github.com/dji-sdk/Mobile-SDK-Android-V5/archive/refs/heads/dev-sdk-main.zip')
  }
}

</script>

<style lang="scss" scoped>
.device-log-detail-wrap{

  .device-log-list{
    display: flex;
    justify-content: space-between;
    padding: 8px 0;

    .log-list-item{
      width: 520px;

      .download-btn{
        margin-bottom: 10px;
      }
    }
  }
}
</style>
>
