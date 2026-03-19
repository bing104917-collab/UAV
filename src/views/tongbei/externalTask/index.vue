<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    > 
    <el-form-item label="任务来源" prop="typeSource">
         <el-select
          v-model="queryParams.typeSource"
          placeholder="请选择"
          clearable
          class="!w-240px"
        >
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TASK_RESOURCE)" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>

      
      <el-form-item label="设备" prop="droneId">
        <el-select
          v-model="queryParams.droneId"
          placeholder="选择设备"
          clearable
          class="!w-240px"
        >
          <el-option v-for="item in deviceOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.EXTERNAL_TASK_STATUS)" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>


      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <!-- <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['drone:tasks:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button> -->
        <!-- <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['drone:tasks:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button> -->
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">

      <el-table-column label="申请来源" align="center" prop="typeSource" >
       <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_RESOURCE" :value="scope.row.typeSource" />
        </template>
      </el-table-column>
       <el-table-column label="计划时间" align="center" prop="beginTime2"  width="200">
        <template #default="scope">
          <span v-if="!scope.row.isDivider">{{ scope.row.beginTime3 }} - {{ scope.row.endTime3 }}</span>
          <el-divider v-else content-position="left">
           
            <span  style=" font-weight:bolder;color: #000;">{{ scope.row.beginTime2 }}  </span>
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

      <el-table-column label="紧急程度" align="center" prop="taskLevel" >
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_LEVEL" :value="scope.row.taskLevel" />
        </template>
      </el-table-column>
  
      <el-table-column label="设备名称" align="center" prop="droneId" >
        <template #default="scope">
          <span  v-if="!scope.row.isDivider"> 
          {{ formatDockName(scope.row.droneId) }}
          </span>
        </template>
      </el-table-column> 



      <!-- <el-table-column
        label="计划开始时间"
        align="center"
        prop="scheduledStart"
        :formatter="dateFormatter"
        width="180px"
      /> -->
      <!-- <el-table-column
        label="计划结束时间"
        align="center"
        prop="scheduledEnd"
        :formatter="dateFormatter"
        width="180px"
      /> -->
      <el-table-column label="飞行方式 " align="center" prop="executionMode" >
        <template #default="scope">
          <div  v-if="!scope.row.isDivider">
         {{ scope.row.executionMode === 0 ? '航线执行' : '指点飞行' }}
         </div>
        </template>
      </el-table-column>
      <el-table-column label="航线名称" align="center" prop="planId" >
        <template #default="scope">
          <div  v-if="!scope.row.isDivider">
            <span v-if="scope.row.executionMode === 0">
              <el-tag>{{ formatWaylineName(scope.row.planId) }}</el-tag>
            </span>
            <span v-else>
              FlyToTask - {{ scope.row.pointLongitude}} - {{ scope.row.pointLatitude }}
            </span>
         </div>
        </template>
      </el-table-column>
     
      <el-table-column label="状态" align="center" prop="status" >
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.EXTERNAL_TASK_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      
      <!-- <el-table-column label="续期次数" align="center" prop="renewalCount" /> -->
      <!-- <el-table-column label="航线名称" align="center" prop="planId" />
      <el-table-column label="指点飞行经度" align="center" prop="pointLongitude" />
      <el-table-column label="指点飞行纬度" align="center" prop="pointLatitude" /> -->
      <!-- <el-table-column label="对应 task_detail的主键 id" align="center" prop="taskId" /> -->
      
      <el-table-column label="审核信息" align="center" prop="msg" />
      <el-table-column label="操作" align="center" min-width="120px">
        <template #default="scope">
          <!-- 7 已过期 不能进行审核  -->
          <div  v-if="!scope.row.isDivider">
            <el-button
            v-if="scope.row.status == 4"
            link
            type="primary"
            @click="handleApprove( scope.row.id, 5)"
            v-hasPermi="['drone:tasks:update']"
          >
            通过
          </el-button>
          <el-button
          v-if="scope.row.status == 4"
            link
            type="danger"
            @click="handleApprove( scope.row.id, 6)"
            v-hasPermi="['drone:tasks:update']"
          >
            驳回
          </el-button>
          <el-button
          v-if="scope.row.status == 5"
            link
            type="primary"
            @click="handleTakeoff( scope.row)"
          >
            一键起飞
          </el-button>
          <!-- <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['drone:tasks:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['drone:tasks:delete']"
          >
            删除
          </el-button> -->
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <TasksForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter, formatDate} from '@/utils/formatTime'
import download from '@/utils/download'
import { TasksApi, TasksVO } from '@/api/tongbei/externalTask'
import { WaylineFileApi } from "@/api/tongbei/wayline";
import { DeviceApi } from '@/api/tongbei/device'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import TasksForm from './TasksForm.vue'
import dayjs from 'dayjs'


/** 无人机-调度任务审核 列表 */
defineOptions({ name: 'ExternalTask' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const router = useRouter(); // 路由
const loading = ref(true) // 列表的加载中
const list = ref<TasksVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  taskLevel: undefined,
  droneId: undefined,
  scheduledStart: undefined,
  scheduledEnd: undefined,
  actualStart: undefined,
  actualEnd: undefined,
  pointLongitude: undefined,
  systemCode: undefined,
  status: undefined,
  renewalCount: undefined,
  token: undefined,
  tokenExpiry: undefined,
  createTime: [],
  taskId: undefined,
  pointLatitude: undefined,
  dtId: undefined,
  typeSource: undefined,
  isExpired: undefined,
  planId: undefined,
  executionMode: undefined,
  msg: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const flightPlans = ref([]); // 航线列表
const deviceOptions = ref([]); //   无人机列表
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TasksApi.getTasksPage(queryParams)

    // 处理原始数据并插入分隔行
    let processedList = []
    let lastBeginTime2 = null
    // 新增首条数据前插入逻辑
    if(data.list.length > 0) {
      const firstBeginTime2 = formatDate(data.list[0].scheduledStart, 'YYYY-MM-DD')
      processedList.push({
        beginTime2: firstBeginTime2,
        isDivider: true
      })
    }

    for (const item of data.list) {
      
      // 判断上传状态
      // if (item.mediaCountInfo?.mediaCount == 0) item.uploadState = '待上传'
      // else if (item.mediaCountInfo?.uploadedCount == item.mediaCountInfo?.mediaCount && item.mediaCountInfo?.uploadedCount != null) item.uploadState = '上传结束'
      // else if (0 < item.mediaCountInfo?.uploadedCount < item.mediaCountInfo?.mediaCount) item.uploadState = '上传中'
      // else item.uploadState = '暂无数据'

      const currentBeginTime2 = formatDate(item.scheduledStart, 'YYYY-MM-DD')
      item.beginTime3 = formatDate(item.scheduledStart, 'HH:mm')

      const endTime3 = formatDate(item.scheduledEnd, 'HH:mm')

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
        endTime3: endTime3,
        isDivider: false
      })
      
      lastBeginTime2 = currentBeginTime2
    }

    list.value = processedList

    
  

    // list.value = data.list
    total.value = data.total
  } finally {
    list.value.push([111, 222])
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
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await TasksApi.deleteTasks(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await TasksApi.exportTasks(queryParams)
    download.excel(data, '无人机-调度任务审核.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 审批按钮操作 */
const handleApprove = async (id: number, status: number ) => {
  try {
    // 删除的二次确认
    // await message.delConfirm()
   ElMessageBox.prompt('审核信息', '审核', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    inputPlaceholder: '请输入审核信息',
    inputType: 'textarea',
    inputPattern: /^.+$/,
    inputErrorMessage: '请输入审核信息',
  })
    .then(async ({ value }) => {
      // ElMessage({
      //   type: 'success',
      //   message: `Your email is:${value}`,
      // })
      // 发起审批
    await TasksApi.approveTasks({id, status, msg: value })
    message.success(status == 5 ? '通过成功' : '驳回成功')
    // 刷新列表
    await getList()
    })
    .catch(() => {
      // ElMessage({
      //   type: 'info',
      //   message: 'Input canceled',
      // })
    })
    
  } catch {}
}

// 一键起飞

const handleTakeoff = async (row: any) => {
  try {
    console.log("row", row);
    await message.confirm('确认起飞吗？')
    // 判断是否有一键起飞权限
    const res =await TasksApi.hasTakeOffPermission(row.id)
    console.log("判断是否有一键起飞权限", res);
    if(!res.status || res.status == 'false') {
      message.error(res.msg)
      return
    }

    // 发起一键起飞
    const taskId = await TasksApi.takeoffTasks(row.id)
    console.log("一键起飞", taskId);
    if(!taskId) {
      message.error('一键起飞失败')
      return
    }
    message.success('一键起飞成功')

    router.push({
        name: "showTaskDetails",
        query: {
          taskId: taskId,
        },
    });



    
 
  } catch {}
}



// 添加今日判断方法
const isToday = (dateStr: string) => {
  return dayjs(dateStr).isSame(dayjs(), 'day')
}

const getWaylineList = async () => {
  try {
    const data = await WaylineFileApi.getWaylineFilePage({
      pageNo: 1,
      pageSize: 100,
    });
    flightPlans.value = data.list.map((item: any) => ({
      ...item,
      value: item.id,
      label: item.name, 
    }));
  } finally {
  }
};

const getDockList = async () => {
  try {
    const data = await DeviceApi.getDeviceList();
    deviceOptions.value = data.map((item: any) => ({
      ...item,
      value: item.id,
      label: item.deviceName, 
    }));
    console.log("deviceOptions", deviceOptions.value);
  } finally {
  }
};

const formatDockName = (dockId: number) => {
  const dock = deviceOptions.value.find(item => item.value == dockId)
  return dock ? dock.label : '未知无人机'
}
const formatWaylineName = (waylineId: number) => {
  const wayline = flightPlans.value.find(item => item.value == waylineId)
  return wayline ? wayline.label : '未知航线'
}


/** 初始化 **/
onMounted(() => {
  getList()
  getDockList()
  getWaylineList()
})
</script>