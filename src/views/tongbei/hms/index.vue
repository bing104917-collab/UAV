<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px flex justify-end"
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
          icon="ep:search"
          class="!w-240px"
        >
          <template #append>
            <el-button @click="handleQuery"><Icon icon="ep:search" /> </el-button>
          </template>
        </el-input>
      </el-form-item>

      <!-- <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" /> </el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" /> </el-button>
      </el-form-item> -->
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="false"
    >
      <el-table-column label="告警等级" align="center" prop="level" min-width="60px">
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
        min-width="100px"
      />

      <el-table-column label="设备SN" align="center" prop="sn" min-width="100px" />
      <el-table-column label="错误码" align="center" prop="hmsKey" min-width="100px"/>
      <el-table-column
        label="告警内容"
        align="center"
        prop="messageZh"
        min-width="180px"
      />

      <el-table-column label="操作" align="center" min-width="80px">
        <template #default="scope">
          <el-tooltip class="box-item" effect="dark"  :content="scope.row.status == 1 ? '已确认' : '待确认'" placement="top">
          <el-button
            link
            :type="scope.row.status == 1  ? 'success' : 'warning'"
            :loading="scope.row.confirmLoading"
            :disabled="scope.row.status"
            @click="handleConfirm(scope.row)"
          >
            <Icon :icon="scope.row.status == 1 ? 'ep:circle-check' : 'ep:warning'" />
          </el-button>
          </el-tooltip>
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
  <ManageDeviceHmsForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from "vue";
import { ManageDeviceHmsApi, ManageDeviceHmsVO } from "@/api/tongbei/hms";
import hmsJson from "@/utils/hms.json";
import { dateFormatter } from "@/utils/formatTime";
/** 设备健康告警 hms列表 */
defineOptions({ name: "Hms" });

// 定义组件属性
const props = defineProps<{
  deviceSn?: string;
  childDeviceSn?: string;
}>();

const message = useMessage(); // 消息弹窗
const { t } = useI18n(); // 国际化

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
  createTime: [],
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
  () => props.childSn,
  (newSn) => {
    queryParams.childSn = newSn;
    handleQuery();
  }
);

const queryFormRef = ref(); // 搜索的表单
const exportLoading = ref(false); // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true;
  try {
    const data = await ManageDeviceHmsApi.getManageDeviceHmsPage(queryParams);
    // 为每个告警项添加确认状态字段
    list.value = data.list.map((item) => ({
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

/** 重置按钮操作 */
const resetQuery = () => {
  // 保存当前的sn、childDeviceSn和createTime值（如果作为子组件被引用）
  const currentSn = queryParams.sn;
  const currentChildDeviceSn = queryParams.childDeviceSn;
  const currentCreateTime = queryParams.createTime;

  // 重置表单字段
  queryFormRef.value.resetFields();

  // 如果作为子组件被引用，恢复sn和childDeviceSn的值
  if (props.deviceSn || props.childDeviceSn) {
    queryParams.sn = currentSn;
    queryParams.childDeviceSn = currentChildDeviceSn;
  }

  // 如果当前没有设置时间范围，设置默认查询最近7天
  if (!currentCreateTime || currentCreateTime.length === 0) {
    const [startDate, endDate] = getLast7DaysRange();
    queryParams.createTime = [
      startDate.toISOString().split("T")[0] + " 00:00:00",
      endDate.toISOString().split("T")[0] + " 23:59:59",
    ];
  } else {
    // 否则恢复之前的时间范围
    queryParams.createTime = currentCreateTime;
  }

  handleQuery();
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

const formatHmsZh = (val) => {
  try {
    return hmsJson[val]["zh"];
  } catch (error) {
    return val;
  }
};

const formatLevel = (val) => {
  try {
    //  0: notice; 1: caution; 2: warning.
    const levelMap = {
      0: "通知",
      1: "注意",
      2: "告警",
    };
    return levelMap[val];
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
