<template>
  <div class="hms-container">
    <!-- 搜索工作栏 -->
    <div class="search-bar">
      <el-form
        class="flex justify-end"
        :model="queryParams"
        ref="queryFormRef"
        :inline="true"
        label-width="68px"
      >
        <el-form-item prop="createTime">
          <el-date-picker
            v-model="queryParams.createTime"
            value-format="YYYY-MM-DD HH:mm:ss"
            type="daterange"
            placeholder="请选择告警时间"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
            :disabled-date="disabledDate"
            class="!w-240px"
            @change="handleQuery"
          />
        </el-form-item>

        <el-form-item prop="level">
          <el-select
            v-model="queryParams.level"
            placeholder="请选择告警等级"
            clearable
            class="!w-240px"
            @change="handleQuery"
          >
            <el-option label="通知" value="0" />
            <el-option label="注意" value="1" />
            <el-option label="告警" value="2" />
          </el-select>
        </el-form-item>

        <el-form-item prop="messageZh">
          <el-input
            v-model="queryParams.messageZh"
            placeholder="请输入告警内容"
            clearable
            @keyup.enter="handleQuery"
            class="!w-240px"
          >
            <template #append>
              <el-button @click="handleQuery"><el-icon><Search /></el-icon></el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
    </div>

    <!-- 列表 -->
    <div class="list-container">
      <el-table
        v-loading="loading"
        :data="list"
        :stripe="true"
        :show-overflow-tooltip="true"
        style="width: 100%"
      >
        <el-table-column label="告警等级" align="center" prop="level" width="100px">
          <template #default="scope">
            <el-tag
              :type="
                scope.row.level === 0
                  ? 'info'
                  : scope.row.level === 1
                  ? 'warning'
                  : 'danger'
              "
              >{{ formatLevel(scope.row.level) }}</el-tag
            >
          </template>
        </el-table-column>
        <el-table-column
          label="告警时间"
          align="center"
          prop="createTime"
          :formatter="dateFormatter"
          width="180px"
        />

        <el-table-column label="设备SN" align="center" prop="sn" width="150px" />
        <el-table-column label="错误码" align="center" prop="hmsKey" width="150px"/>
        <el-table-column
          label="告警内容"
          align="center"
          prop="messageZh"
          min-width="200px"
          max-width="300px"
        />

        <el-table-column label="操作" align="center" width="80px">
          <template #default="scope">
            <el-tooltip class="box-item" effect="dark"  :content="scope.row.status == 1 ? '已确认' : '待确认'" placement="top">
            <el-button
              link
              :type="scope.row.status == 1  ? 'success' : 'warning'"
              :loading="scope.row.confirmLoading"
              :disabled="scope.row.status"
              @click="handleConfirm(scope.row)"
            >
              <el-icon v-if="scope.row.status == 1"><CircleCheck /></el-icon>
              <el-icon v-else><Warning /></el-icon>
            </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :total="total"
          v-model:page="queryParams.pageNo"
          v-model:page-size="queryParams.pageSize"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[10, 20, 50, 100]"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage, ElIcon } from "element-plus";
import { Search, CircleCheck, Warning } from "@element-plus/icons-vue";
import { ManageDeviceHmsApi, ManageDeviceHmsVO } from "@/api/tongbei/hms";
import { dateFormatter } from "@/utils/formatTime";
/** 设备健康告警 hms列表 */
defineOptions({ name: "HmsPC" });

// 定义组件属性
const props = defineProps<{
  deviceSn?: string;
  childDeviceSn?: string;
}>();

const message = ElMessage;

const loading = ref(true); // 列表的加载中
const list = ref<ManageDeviceHmsVO[]>([]); // 列表的数据
const total = ref(0); // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  hmsId: undefined,
  tid: undefined,
  bid: undefined,
  sn: props.deviceSn || undefined,
  childDeviceSn: props.childDeviceSn || undefined,
  level: undefined,
  module: undefined,
  hmsKey: undefined,
  messageZh: undefined,
  messageEn: undefined,
  createTime: [] as string[],
  jobId: undefined,
});

// 监听deviceSn变化，更新查询参数
watch(
  () => props.deviceSn,
  (newSn) => {
    queryParams.sn = newSn;
    handleQuery();
  }
);

watch(
  () => props.childDeviceSn,
  (newSn) => {
    queryParams.childDeviceSn = newSn;
    handleQuery();
  }
);

/** 查询列表 */
const getList = async () => {
  loading.value = true;
  try {
    const data = await ManageDeviceHmsApi.getManageDeviceHmsPage(queryParams);
    // 为每个告警项添加确认状态字段
    list.value = data.list.map((item: ManageDeviceHmsVO) => ({
      ...item,
      confirmLoading: false, // 确认加载状态
    }));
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

/** 分页大小变化 */
const handleSizeChange = (size: number) => {
  queryParams.pageSize = size;
  getList();
};

/** 当前页码变化 */
const handleCurrentChange = (current: number) => {
  queryParams.pageNo = current;
  getList();
};

/** 确认告警处理 */
const handleConfirm = async (row: ManageDeviceHmsVO) => {
  // 如果已经确认，直接返回
  if (row.status == 1) {
    return;
  }

  try {
    // 设置加载状态
    row.confirmLoading = true;

    // 调用确认接口
    await ManageDeviceHmsApi.confirmManageDeviceHms({ id: row.id });

    // 更新确认状态
    row.status = 1;

    // 显示成功消息
    message.success("已确认");
  } catch (error) {
    console.error("确认失败:", error);
    message.error("确认失败");
  } finally {
    // 清除加载状态
    row.confirmLoading = false;
  }
};

const formatLevel = (val: number) => {
  try {
    //  0: notice; 1: caution; 2: warning.
    const levelMap = {
      0: "通知",
      1: "注意",
      2: "告警",
    };
    return levelMap[val] || val;
  } catch (error) {
    return val;
  }
};

/** 禁用未来日期选择 */
const disabledDate = (time: Date) => {
  return time.getTime() > Date.now();
};

/** 获取最近7天的日期范围 */
const getLast7DaysRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 7);
  return [start, end];
};

/** 初始化 **/
onMounted(() => {
  // 设置默认查询最近7天的告警数据
  const [startDate, endDate] = getLast7DaysRange();
  queryParams.createTime = [
    startDate.toISOString().split("T")[0] + " 00:00:00",
    endDate.toISOString().split("T")[0] + " 23:59:59",
  ];
  getList();
});
</script>

<style scoped lang="less">
/* 容器样式 */
.hms-container {
  width: 100%;
  height: 100%;
  padding: 10px;
  background-color: transparent;
  box-sizing: border-box;
}

/* 搜索栏样式 */
.search-bar {
  margin-bottom: 10px;
  padding: 10px;
  background-color: transparent;
  border: none;
  border-radius: 0;
}

/* 列表容器样式 */
.list-container {
  background-color: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  height: calc(100% - 80px);
  display: flex;
  flex-direction: column;
}

/* 表单样式 */
:deep(.el-form) {
  .el-form-item {
    margin-bottom: 10px;
    .el-form-item__label {
      color: rgba(255, 255, 255, 0.8) !important;
      font-size: 14px;
    }
    .el-input,
    .el-select,
    .el-date-editor {
      .el-input__wrapper {
        background-color: rgba(255, 255, 255, 0.1) !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
        box-shadow: none !important;
        .el-input__inner {
          color: rgba(255, 255, 255, 0.9) !important;
          font-size: 14px;
        }
        .el-input__icon {
          color: rgba(255, 255, 255, 0.6) !important;
        }
      }
      &:hover {
        .el-input__wrapper {
          border-color: #73aba1 !important;
        }
      }
      &.is-focus {
        .el-input__wrapper {
          border-color: #73aba1 !important;
          box-shadow: 0 0 0 2px rgba(115, 171, 161, 0.2) !important;
        }
      }
    }
    .el-button {
      background-color: rgba(115, 171, 161, 0.2) !important;
      border-color: #73aba1 !important;
      color: #73aba1 !important;
      font-size: 14px;
      padding: 8px 16px;
      &:hover {
        background-color: rgba(115, 171, 161, 0.4) !important;
        border-color: #73aba1 !important;
        color: #73aba1 !important;
      }
      &:active {
        background-color: rgba(115, 171, 161, 0.6) !important;
        border-color: #73aba1 !important;
        color: #73aba1 !important;
      }
    }
  }
}

/* 表格样式 */
:deep(.el-table) {
  background: transparent !important;
  border-radius: 4px;
  overflow: hidden;
  flex: 1;
  .el-table__header-wrapper {
    .el-table__header {
      th {
        background-color: rgba(115, 171, 161, 0.2) !important;
        color: rgba(255, 255, 255, 0.9) !important;
        font-weight: bold;
        font-size: 14px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
      }
    }
  }
  .el-table__body-wrapper {
    .el-table__body {
      tr {
        background-color: rgba(0, 0, 0, 0.2) !important;
        &:hover {
          background-color: rgba(115, 171, 161, 0.1) !important;
        }
        &.el-table__row--striped {
          background-color: rgba(0, 0, 0, 0.35) !important;
        }
        &.current-row {
          background-color: rgba(115, 171, 161, 0.15) !important;
        }
        td {
          color: rgba(255, 255, 255, 0.8) !important;
          font-size: 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
          background-color: transparent !important;
        }
      }
    }
  }
  /* 修复斑马纹行背景色 */
  tr.el-table__row {
    background-color: rgba(0, 0, 0, 0.2) !important;
    &.el-table__row--striped {
      background-color: rgba(0, 0, 0, 0.35) !important;
    }
    &:hover {
      background-color: rgba(115, 171, 161, 0.1) !important;
    }
  }
  .el-table__empty-text {
    color: rgba(255, 255, 255, 0.4) !important;
    font-size: 14px;
  }
}

/* 分页容器样式 */
.pagination-container {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}

/* 分页样式 */
:deep(.el-pagination) {
  .el-pagination__total {
    color: rgba(255, 255, 255, 0.8) !important;
    font-size: 14px;
  }
  .btn-prev,
  .btn-next,
  .el-pager li {
    background-color: rgba(255, 255, 255, 0.1) !important;
    border-color: rgba(255, 255, 255, 0.2) !important;
    color: rgba(255, 255, 255, 0.8) !important;
    font-size: 14px;
    min-width: 32px;
    height: 32px;
    line-height: 32px;
    &:hover {
      background-color: rgba(115, 171, 161, 0.2) !important;
      border-color: #73aba1 !important;
      color: #73aba1 !important;
    }
    &.is-active {
      background-color: rgba(115, 171, 161, 0.4) !important;
      border-color: #73aba1 !important;
      color: #73aba1 !important;
    }
  }
  .el-pagination__jump {
    color: rgba(255, 255, 255, 0.8) !important;
    font-size: 14px;
    .el-input {
      .el-input__wrapper {
        background-color: rgba(255, 255, 255, 0.1) !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
        .el-input__inner {
          color: rgba(255, 255, 255, 0.9) !important;
          font-size: 14px;
        }
      }
    }
  }
}

/* 标签样式 */
:deep(.el-tag) {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  &.el-tag--info {
    background-color: rgba(144, 205, 244, 0.2);
    border-color: rgba(144, 205, 244, 0.4);
    color: #90caf9;
  }
  &.el-tag--warning {
    background-color: rgba(255, 202, 40, 0.2);
    border-color: rgba(255, 202, 40, 0.4);
    color: #ffca28;
  }
  &.el-tag--danger {
    background-color: rgba(239, 83, 80, 0.2);
    border-color: rgba(239, 83, 80, 0.4);
    color: #ef5350;
  }
}

/* 工具提示样式 */
:deep(.el-tooltip__popper) {
  background: rgba(0, 0, 0, 0.8) !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  font-size: 12px;
}

/* 按钮链接样式 */
:deep(.el-button--link) {
  color: #73aba1 !important;
  font-size: 14px;
  &:hover {
    color: #8bc34a !important;
  }
}
</style>
