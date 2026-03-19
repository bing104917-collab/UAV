<template>
  <ContentWrap>
    <!-- 任务结果列表 -->
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="128px">

      <el-form-item label="任务执行日期" prop="beginTime">
        <el-date-picker
v-model="queryParams.beginTime" value-format="YYYY-MM-DD HH:mm:ss" type="daterange"
          start-placeholder="开始日期" end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]" class="!w-240px" />
      </el-form-item>

      <el-form-item label="审核结果" prop="auditStatus">
        <el-select
          v-model="queryParams.auditStatus"
          placeholder="请选择审核结果"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.AUDIT_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="告警信息" prop="isWarning">
        <el-select
          v-model="queryParams.isWarning"
          placeholder="请选择告警信息"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.IS_WARNING)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="任务名称" prop="taskName">
        <el-input
v-model="queryParams.taskName" placeholder="请输入任务名称" clearable @keyup.enter="handleQuery"
          class="!w-240px" />
      </el-form-item>

      <el-form-item label="任务类型" prop="taskType">
        <el-select
          v-model="queryParams.taskType"
          placeholder="请选择任务类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.TASK_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="任务来源" prop="taskResource">
        <el-select
          v-model="queryParams.taskResource"
          placeholder="请选择任务来源"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.TASK_RESOURCE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>


      <el-form-item label="任务区域" prop="taskRegion">
        <el-select
          v-model="queryParams.taskRegion"
          placeholder="请选择任务类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      

      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> 搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> 重置
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleDownload"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 批量下载报告
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" style="width: 100%" >
      <el-table-column label="任务开始时间" align="center" prop="beginTime2"  width="200">
        <template #default="scope">
          <span v-if="!scope.row.isDivider">{{ scope.row.beginTime3 }} </span>
          <el-divider v-else content-position="left">
           
            <span  style=" font-weight:bolder;color: #000;">{{ scope.row.beginTime2 }}</span>
             <span 
            v-if="isToday(scope.row.beginTime2)"
            style="
              padding:2px 5px;
              margin-left: 5px;
              color: #800000;
              background-color: #fff0f0;
              border: 1px solid #800000;
              border-radius: 4px;
            "
          >今天</span>
          </el-divider>
        </template>
      </el-table-column>

      <el-table-column label="案件描述" align="center" prop="auditRemarks" />

      <el-table-column label="AI告警信息" align="center" prop="isWarning"  min-width="85">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.IS_WARNING" :value="scope.row.isWarning" />
        </template>
      </el-table-column>

      <el-table-column label="审核结果" align="center" min-width="85">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.AUDIT_STATUS" :value="scope.row.auditStatus" />
        </template>
      </el-table-column>

      <el-table-column label="执行状态" align="center" min-width="85">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_STATUS" :value="scope.row.taskStatus" />
        </template>
      </el-table-column>
      <el-table-column label="任务类型" align="center" min-width="85">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_TYPE" :value="scope.row.taskType" />
        </template>
      </el-table-column>
      <el-table-column label="任务执行方式" align="center" min-width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_EXEC_METHOD" :value="scope.row.taskExecMethod" />
        </template>
      </el-table-column>
      <el-table-column label="任务名称" align="center" prop="taskName" min-width="180" />
      <el-table-column label="航线名称" align="center" prop="kmzName" />
      <!-- <el-table-column label="设备名称" align="center" prop="deviceId" /> -->

      <el-table-column label="任务区域" align="center" prop="taskRegion" min-width="85">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT" :value="scope.row.taskRegion" />
        </template>
      </el-table-column>

      <el-table-column label="任务来源" align="center" prop="taskResource">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_RESOURCE" :value="scope.row.taskResource" />
        </template>
      </el-table-column>
      <el-table-column label="任务描述" align="center" prop="taskDesc" />
      <el-table-column label="媒体上传" align="center" prop="mediaCountInfo" min-width="200px" >
        <template #default="scope" >
          {{ scope.row.uploadState }} <span style="color:#67C23A;" v-if="scope.row.mediaCountInfo != null">({{ scope.row.mediaCountInfo?.uploadedCount }}/{{ scope.row.mediaCountInfo?.mediaCount }})</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" min-width="150px" fixed="right">
        
        <template #default="scope">
          <div  v-if="!scope.row.isDivider">
            <el-button  link type="success" @click="openJobForm('update', scope.row.id)"> 编辑 </el-button>
          <el-button  link type="primary" @click="openDetails(scope.row)"> 详情 </el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['patrol:task-detail:delete']">
            删除
          </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
:total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <TaskJobForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter ,formatDate} from '@/utils/formatTime'
import download from '@/utils/download'
import { TaskDetailApi, TaskDetailVO } from '@/api/tongbei/taskdetail'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import dayjs from 'dayjs'
import TaskJobForm from './TaskJobForm.vue'
// import TaskDetailForm from './TaskDetailForm.vue'

/** 任务结果 列表 */
defineOptions({ name: 'TaskResult' })
 

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<TaskDetailVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
  taskName: undefined,
  taskNumber: undefined,
  taskType: undefined,
  taskResource: undefined,
  taskPointLongitude: undefined,
  taskPointLatitude: undefined,
  taskRegion: undefined,
  taskDesc: undefined,
  taskStatus: undefined,
  taskDirector: undefined,
  taskContact: undefined,
  taskExecMethod: undefined,
  taskExecDate: [],
  taskExecTime: [],
  taskExecFrequency: undefined,
  flightPlan: undefined,
  deviceId: undefined,
  taskInspectionMethod: undefined,
  file: undefined,
  createTime: [],
  waylineEndTime: [],
  auditRemarks: undefined,
  auditStatus: undefined,
  taskDaysInfo: undefined,
  taskPeriodsInfo: undefined,
  beginTime: [],
  endTime: [],
  jobId: undefined,
  completedTime: [],
  mediaCountInfo: {
    mediaCount: undefined,
    uploadedCount: undefined
  },
  isWarning: undefined  // 是否预警
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中


// 修改获取列表方法
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskDetailApi.getTaskDetailPageCompleted(queryParams)

    // 处理原始数据并插入分隔行
    let processedList = []
    let lastBeginTime2 = null
    // 新增首条数据前插入逻辑
    if(data.list.length > 0) {
      const firstBeginTime2 = formatDate(data.list[0].beginTime, 'YYYY-MM-DD')
      processedList.push({
        beginTime2: firstBeginTime2,
        isDivider: true
      })
    }

    for (const item of data.list) {
      
      // 判断上传状态
      if (item.mediaCountInfo?.mediaCount == 0) item.uploadState = '待上传'
      else if (item.mediaCountInfo?.uploadedCount == item.mediaCountInfo?.mediaCount && item.mediaCountInfo?.uploadedCount != null) item.uploadState = '上传结束'
      else if (0 < item.mediaCountInfo?.uploadedCount < item.mediaCountInfo?.mediaCount) item.uploadState = '上传中'
      else item.uploadState = '暂无数据'

      const currentBeginTime2 = formatDate(item.beginTime, 'YYYY-MM-DD')
      item.beginTime3 = formatDate(item.beginTime, 'HH:mm:ss')
      // 当日期变化时插入空行
      if (lastBeginTime2 && currentBeginTime2 !== lastBeginTime2) {
        processedList.push({ 
          beginTime2: currentBeginTime2,
          isDivider: true // 添加分隔行标记
        })
      }
      
      processedList.push({ 
        ...item,
        beginTime2: currentBeginTime2,
        isDivider: false
      })
      
      lastBeginTime2 = currentBeginTime2
    }

    list.value = processedList
  
    
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openJobForm = (type: string, id?: number) => {
  formRef.value.openJob(type, id)
}
const router = useRouter() // 路由
/** 详情操作*/
const openDetails = (row: any) => {
  console.log('openDetails', row)
  // return false
  router.push({
    name: 'TaskDetails',
    query: {
      id:row.id,
      jobId:row.jobId,
      deviceSn: row?.deviceSn || '',
      uavSn: row.deviceDO?.childSn || ''
    }
  })
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await TaskDetailApi.deleteTaskDetail(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch { }
}

/** 初始化 **/
onMounted(() => {
  getList()
})

// 添加今日判断方法
const isToday = (dateStr: string) => {
  return dayjs(dateStr).isSame(dayjs(), 'day')
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await TaskDetailApi.exportTaskDetail(queryParams)
    download.excel(data, '异常任务明细.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}


/** 下载按钮操作 */
const handleDownload = async () => {
  try {
    // 下载的二次确认
    await message.downConfirm()
    
    // 获取当前月的第一天时间戳
    const getFirstDayOfMonth = () => {
      const now = new Date()
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
      return firstDay.getTime()
    }
    
    let query = { 
      taskRegion: queryParams.taskRegion || '',
      beginTime: queryParams.beginTime[0] ? new Date(queryParams.beginTime[0]).getTime() : getFirstDayOfMonth(),
      endTime:  queryParams.beginTime[1] ? new Date(queryParams.beginTime[1]).getTime() : Date.now()
    }
    console.warn('query',  query)
    // 发起下载
    exportLoading.value = true
    const data = await TaskDetailApi.downloadTaskReportZip(query)
    download.excel(data, '任务报告.zip')
  } catch {
  } finally {
    exportLoading.value = false
  }
}




</script>



