<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="128px"
    >
      <el-form-item label="任务执行日期" prop="beginTime">
        <el-date-picker
          v-model="queryParams.beginTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>

      <el-form-item label="任务名称" prop="taskName">
        <el-input
          v-model="queryParams.taskName"
          placeholder="请输入任务名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
      style="width: 100%"
    >
      <el-table-column label="任务开始时间" align="center" prop="beginTime2"  width="220">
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
      <!-- <el-table-column label="任务开始时间" align="center" prop="beginTime3" min-width="200" /> -->
      <el-table-column label="执行状态" align="center">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_STATUS" :value="scope.row.taskStatus" />
        </template>
      </el-table-column>
      <el-table-column label="任务类型" align="center" min-width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_TYPE" :value="scope.row.taskType" />
        </template>
      </el-table-column>
      <el-table-column label="任务执行方式" align="center" min-width="100">
        <template #default="scope">
          <dict-tag
            :type="DICT_TYPE.TASK_EXEC_METHOD"
            :value="scope.row.taskExecMethod"
          />
        </template>
      </el-table-column>
      <el-table-column label="任务名称" align="center" prop="taskName" min-width="200" />
      <el-table-column label="航线名称" align="center" prop="kmzName" />
      <!-- <el-table-column label="设备名称" align="center" prop="deviceId" /> -->
      <el-table-column label="任务区域" align="center" prop="taskRegion">
        <template #default="scope">
          <dict-tag
            :type="DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT"
            :value="scope.row.taskRegion"
          />
        </template>
      </el-table-column>

      <el-table-column label="任务来源" align="center" prop="taskResource">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TASK_RESOURCE" :value="scope.row.taskResource" />
        </template>
      </el-table-column>
      <el-table-column label="任务描述" align="center" prop="taskDesc" />
      <el-table-column label="操作" align="center" min-width="120px" fixed="right">
        <template #default="scope">
          <div v-if="!scope.row.isDivider">
            <el-button link type="primary" @click="openDetails(scope.row)">
              详情
            </el-button>
            <el-button
              link
              type="primary"
              @click="handleSuspend(scope.row)"
              :disabled="scope.row.taskStatus != 1 && scope.row.taskStatus != 7"
              v-hasPermi="['patrol:task-detail:update']"
            >
              {{ scope.row.taskStatus == 7 ? "解除挂起" : "挂起" }}
            </el-button>
            <el-button
              link
              type="danger"
              @click="handleDelete(scope.row.id)"
              v-hasPermi="['patrol:task-detail:delete']"
            >
              删除
            </el-button>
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
  <!-- <TaskDetailForm ref="formRef" @success="getList" /> -->
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from "@/utils/formatTime";
import download from "@/utils/download";
import { TaskDetailApi, TaskDetailVO } from "@/api/tongbei/taskdetail";
import { DICT_TYPE, getIntDictOptions } from "@/utils/dict";
import dayjs from "dayjs";
// import TaskDetailForm from './TaskDetailForm.vue'

/** 任务排期 列表 */
defineOptions({ name: "TasksScheduling" });

const message = useMessage(); // 消息弹窗
const { t } = useI18n(); // 国际化

const loading = ref(true); // 列表的加载中
const list = ref<TaskDetailVO[]>([]); // 列表的数据
const total = ref(0); // 列表的总页数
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
});
const queryFormRef = ref(); // 搜索的表单
const exportLoading = ref(false); // 导出的加载中

/** 查询列表 */
// 添加合并单元格方法
const mergeMap = ref<number[]>([]);

const mergeBeginTimeCells = ({ row, column, rowIndex, columnIndex }: any) => {
  if (columnIndex === 0) {
    // 只处理第一列（任务开始时间列）
    if (mergeMap.value[rowIndex]) {
      return {
        rowspan: mergeMap.value[rowIndex],
        colspan: 1,
      };
    }
    return {
      rowspan: 0,
      colspan: 0,
    };
  }
};

// 修改获取列表方法
const getList = async () => {
  loading.value = true;
  try {
    const data = await TaskDetailApi.getTaskDetailPage(queryParams);

    // 处理原始数据并插入分隔行
    let processedList = [];
    let lastBeginTime2 = null;

    // 新增首条数据前插入逻辑
    if (data.list.length > 0) {
      const firstBeginTime2 = formatDate(data.list[0].beginTime, "YYYY-MM-DD");
      processedList.push({
        beginTime2: firstBeginTime2,
        isDivider: true,
      });
    }

    for (const item of data.list) {
      const currentBeginTime2 = formatDate(item.beginTime, "YYYY-MM-DD");
      item.beginTime3 = formatDate(item.beginTime, "HH:mm:ss");
      // 当日期变化时插入空行
      if (lastBeginTime2 && currentBeginTime2 !== lastBeginTime2) {
        processedList.push({
          beginTime2: currentBeginTime2,
          isDivider: true, // 添加分隔行标记
        });
      }

      processedList.push({
        ...item,
        beginTime2: currentBeginTime2,
        isDivider: false,
      });

      lastBeginTime2 = currentBeginTime2;
    }

    list.value = processedList;

    // 生成合并映射（需要调整算法）
    mergeMap.value = new Array(list.value.length).fill(0);
    let pos = 0;
    while (pos < list.value.length) {
      if (list.value[pos].isDivider) {
        pos++;
        continue;
      }

      let count = 1;
      while (
        pos + count < list.value.length &&
        !list.value[pos + count].isDivider &&
        list.value[pos].beginTime2 === list.value[pos + count].beginTime2
      ) {
        count++;
      }
      mergeMap.value[pos] = count;
      pos += count;
    }

    total.value = data.total;
  } finally {
    loading.value = false;
  }
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields();
  handleQuery();
};

/** 添加/修改操作 */
const formRef = ref();
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id);
};

const router = useRouter(); // 路由
/** 详情操作*/
const openDetails = (row: any) => {
  console.log("openDetails", row);
  // return false
  router.push({
    name: "TaskDetails",
    query: {
      id: row.id,
      jobId: row.jobId,
      deviceSn: row?.deviceSn || "",
      uavSn: row.deviceDO?.childSn || "",
    },
  });
};

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm();
    // 发起删除
    await TaskDetailApi.deleteTaskDetail(id);
    message.success(t("common.delSuccess"));
    // 刷新列表
    await getList();
  } catch {}
};

/** 挂起 */
const handleSuspend = async (row: any) => {
  try {
    // 删除的二次确认
    await message.delConfirm(
      `是否确认${row.taskStatus == 1 ? "挂起" : "解除挂起"}任务？`
    );
    // 发起删除
    await TaskDetailApi.updateTaskDetail({
      id: row.id,
      taskStatus: row.taskStatus == 1 ? 7 : 1,
    });
    message.success("操作成功");
    // 刷新列表
    await getList();
  } catch {}
};

/** 初始化 **/
onMounted(() => {
  // 设置默认时间范围：今天0点到6天后23:59:59
  const startTime = dayjs().startOf("day").format("YYYY-MM-DD HH:mm:ss");
  const endTime = dayjs().add(6, "day").endOf("day").format("YYYY-MM-DD HH:mm:ss");
  queryParams.beginTime = [startTime, endTime];

  getList();
});
// 添加今日判断方法
const isToday = (dateStr: string) => {
  return dayjs(dateStr).isSame(dayjs(), "day");
};
</script>
