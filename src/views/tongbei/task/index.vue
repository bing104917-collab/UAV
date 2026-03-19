<template>
  <!-- 任务统计 -->
  <div class="flex flex-wrap justify-between custom-gap mb-20px">
    <!-- 任务总数卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>任务总数</span>
          <img class="svg-icon" :src="svg_task_zs" />
        </div>
      </div>
      <div class="text-3xl font-bold text-gray-600">
        <!-- {{ totalCounts }} -->
        <CountTo :start-val="0" :end-val="totalCounts" /> 

      </div>
    </div>
    <!-- 待办任务卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>无人机应急任务</span>
          <img class="svg-icon" :src="svg_task_yj" />
        </div>
      </div>
      <div class="text-3xl font-bold text-orange-600">
        <!-- {{ urgentTasksCounts }} -->
        <CountTo :start-val="0" :end-val="urgentTasksCounts" /> 
      </div>
    </div>
    <!-- 进行中任务卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>无人机日常任务</span>
          <img class="svg-icon" :src="svg_task_ds" />
        </div>
      </div>
      <div class="text-3xl font-bold text-blue-600">
        <!-- {{ dailyTasksCounts }} -->
        <CountTo :start-val="0" :end-val="dailyTasksCounts" /> 
      </div>
    </div>
    <!-- 已办结任务卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>其他类型任务</span>
          <img class="svg-icon" :src="svg_task_rg" />
        </div>
      </div>
      <div class="text-3xl font-bold text-green-600">
        <!-- {{ otherTaskCounts }} -->
        <CountTo :start-val="0" :end-val="otherTaskCounts" /> 
      </div>
    </div>
  </div>

  <div class="flex flex-wrap justify-between custom-gap mb-20px">
    <!-- 任务类型分布图表 -->
    <div class="bg-white p-6 rounded" style="width: calc(50% - 7.5px)">
      <div class="text-gray-600 text-sm mb-2">
        <span>任务类型分布</span>
      </div>
      <!-- <div id="taskTypeChart" style="height: 300px;"></div> -->
      <div ref="taskTypeChart" class="w-full h-[220px]"></div>
    </div>
    <!-- 任务状态分布图表 -->
    <div class="bg-white p-6 rounded" style="width: calc(50% - 7.5px)">
      <div class="text-gray-600 text-sm mb-2">
        <span>任务来源分布</span>
      </div>
      <!-- <div id="taskStatusChart" style="height: 300px;"></div> -->
      <div ref="taskStatusChart" class="w-full h-[220px]"></div>
    </div>
  </div>

  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="任务名称" prop="taskName">
        <el-input
          v-model="queryParams.taskName"
          placeholder="请输入任务名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="负责人" prop="taskDirector">
        <el-input
          v-model="queryParams.taskDirector"
          placeholder="请输入任务负责人"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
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

      <!-- <el-form-item label="任务状态" prop="taskStatus">
        <el-select
          v-model="queryParams.taskStatus"
          placeholder="请选择任务状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.TASK_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item> -->

      <el-form-item>
        <el-button @click="handleQuery"> <Icon icon="ep:search" class="mr-5px" /> 搜索 </el-button>
        <el-button @click="resetQuery"> <Icon icon="ep:refresh" class="mr-5px" /> 重置 </el-button>
      </el-form-item>
    </el-form>
    <div class="mt-15px">
      <el-button
        type="primary"
        plain
        @click="openForm('create')"
        v-hasPermi="['tongbei:task:create']"
      >
        <Icon icon="ep:plus" class="mr-5px" /> 创建任务
      </el-button>
      <!-- <el-button
        type="success"
        plain
        @click="handleExport"
        :loading="exportLoading"
        v-hasPermi="['tongbei:task:export']"
      >
        <Icon icon="ep:download" class="mr-5px" /> 导出任务
      </el-button> -->
    </div>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="任务名称" align="center" prop="taskName" />
      <!-- <el-table-column label="任务编码" align="center" prop="taskNumber" /> -->

      <!-- <el-table-column label="航线名称" align="center" prop="kmzName" /> -->
      <!-- <el-table-column label="设备名称" align="center" prop="deviceId" /> -->
      <el-table-column label="任务区域" align="center" prop="taskRegion">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT" :value="scope.row.taskRegion" />
        </template>
      </el-table-column>
      <el-table-column label="任务类型" align="center" prop="taskType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_TYPE" :value="scope.row.taskType" />
        </template>
      </el-table-column>
      <el-table-column label="任务执行方式" align="center" prop="taskExecMethod">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_EXEC_METHOD" :value="scope.row.taskExecMethod" />
        </template>
      </el-table-column>
      <el-table-column label="任务来源" align="center" prop="taskResource">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_RESOURCE" :value="scope.row.taskResource" />
        </template>
      </el-table-column>
      <el-table-column label="任务描述" align="center" prop="taskDesc" min-width="300" />
      
      <!-- <el-table-column label="任务状态" align="center" prop="taskStatus">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_STATUS" :value="scope.row.taskStatus" />
        </template>
      </el-table-column> -->

      <!-- <el-table-column label="审核结果" align="center" prop="auditStatus">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.AUDIT_STATUS" :value="scope.row.auditStatus" />
        </template>
      </el-table-column> -->

      <!-- <el-table-column label="填报信息" align="center" prop="auditRemarks" /> -->

      <!-- <el-table-column label="任务负责人" align="center" prop="taskDirector" /> -->
      <!-- <el-table-column label="任务巡查方式" align="center" prop="taskInspectionMethod">
          <template #default="scope">
            <dict-tag :type="DICT_TYPE.TASK_INSPECTION_METHOD" :value="scope.row.taskInspectionMethod" />
          </template>
        </el-table-column> -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" min-width="160px">
        <template #default="scope">
  

          <!-- <el-button  link type="primary" @click="openDetails(scope.row)"> 详情 </el-button> -->

          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['tongbei:task:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['tongbei:task:delete']"
          >
            删除
          </el-button>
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
  <TaskForm ref="formRef" @success="getAllStatic" />
  
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { TaskApi, TaskVO } from '@/api/tongbei/task'
import TaskForm from './TaskForm.vue'
import * as echarts from 'echarts' // 引入 ECharts 库

import svg_task_zs from '@/assets/svgs/task_zs.svg'
import svg_task_ds from '@/assets/svgs/task_ds.svg'
import svg_task_yj from '@/assets/svgs/task_yj.svg'
import svg_task_rg from '@/assets/svgs/task_rg.svg'

const router = useRouter() // 路由
/** 巡逻任务 列表 */
defineOptions({ name: 'CreatTask' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<TaskVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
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
  isContinueFlying: undefined, // 断点续飞
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const totalCounts = ref(0)
const urgentTasksCounts = ref(0)
const dailyTasksCounts = ref(0)
const otherTaskCounts = ref(0)
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskApi.getTaskPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
// 获取顶部统计数据
const getTopStatic = async () => {
  const data = await TaskApi.getTopStatic()
  totalCounts.value = data.totalCounts
  urgentTasksCounts.value = data.urgentTasksCounts
  dailyTasksCounts.value = data.dailyTasksCounts
  otherTaskCounts.value = data.otherTaskCounts
  console.log('getTopStatic', data)
}

const getAllStatic = async () => {
  getTopStatic()
  initTaskTypeChart()
  initTaskStatusChart()
  getList()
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
/** 详情操作*/
const openDetails = (row: any) => {
  console.log('openDetails', row)
  router.push({
    name: 'TaskDetails',
    query: {
      id: row.id,
      jobId:row.jobId,
      deviceSn: row.deviceSn || '',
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
    await TaskApi.deleteTask(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getAllStatic()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await TaskApi.exportTask(queryParams)
    download.excel(data, '巡逻任务.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const taskTypeChart = ref<HTMLElement>()
const taskStatusChart = ref<HTMLElement>()

const colorPalette = ['#15803D', '#0D9488', '#0369A1', '#7C3AED', '#2563eb', '#ea580c', '#64748B']

const initTaskTypeChart = async () => {
  const data = await TaskApi.getTaskTypeChart()

  let data2 = []
  data2 = data.map((item: any, index: number) => {
    return {
      name: item.taskTypeName,
      value: item.sum,
      itemStyle: {
        color: colorPalette[index % colorPalette.length] // 循环使用配色数组
      }
    }
  }).filter(item => item.name !="" ) // 过滤掉值为0的项，避免饼图显示空白区域

  const chart = echarts.init(taskTypeChart.value!)
  const option = {
    animation: false,
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center'
    },
    series: [
      {
        name: '任务类型',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: data2
      }
    ]
  }
  chart.setOption(option)
}
const initTaskStatusChart = async () => {
  const chart = echarts.init(taskStatusChart.value!)

  // 美拉德色系颜色方案
  const generateColors = (count) => {
    const vanGoghColors = [
      '#3F51B5', // 钴蓝
      '#FFC107', // 琥珀黄
      '#4CAF50', // 翡翠绿
      '#E91E63', // 玫瑰红
      '#9C27B0', // 紫罗兰
      '#FF5722', // 深橙
      '#00BCD4', // 青绿
      '#8BC34A', // 酸橙
      '#607D8B', // 蓝灰
      '#795548' // 棕色
    ]
    return vanGoghColors.slice(0, count)
  }

  const data = await TaskApi.getTaskResourceChart()

  console.log('getTaskResourceChart', data)
  let data2 = []
  data2 = data.map((item: any, index: number) => {
    return {
      name: item.taskResourceName,
      value: item.sum,
      itemStyle: { color: generateColors[index] }
    }
  })

  const option = {
    animation: false,
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center'
    },
    series: [
      {
        name: '任务来源',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: data2
        // data: taskSources.map((name, index) => ({
        //   value: values[index],
        //   name,
        //   itemStyle: { color: colors[index] }
        // }))
      }
    ]
  }
  chart.setOption(option)
}



/** 初始化 **/
onMounted(() => {
  getAllStatic()
})
</script>

<style scoped>
.custom-gap {
  gap: 15px;
}

.device-card-container {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.device-card {
  width: 100%;
  padding: 1rem;
  background-color: white;

  /* 减少内边距，从 1.5rem 改为 1rem */
  border-radius: 0.25rem;
  box-shadow:
    0 4px 6px -1px rgb(0 0 0 / 10%),
    0 2px 4px -1px rgb(0 0 0 / 6%);
}

@media (width >= 768px) {
  .device-card {
    width: calc(50% - 7.5px);
  }
}

@media (width >= 1024px) {
  .device-card {
    width: calc(25% - 11.25px);
  }
}

.device-info {
  /* 缩小字体大小，从 0.875rem 改为 0.8rem */
  margin-bottom: 0.2rem;
  font-size: 0.8rem;
  color: #4b5563;

  /* 减少底部外边距，从 0.5rem 改为 0.2rem */
}

.device-actions {
  margin-top: 0.5rem;

  /* 减少顶部外边距，从 1rem 改为 0.5rem */
}

.svg-icon {
  width: 30px; /* 图标宽度，根据实际情况调整 */
  height: 30px; /* 图标高度，根据实际情况调整 */
}
</style>
