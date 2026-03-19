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
      <el-form-item label="可用状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择可用状态"
          clearable
          class="!w-240px"
        >
          <el-option label="可用" value="1" />
          <el-option label="不可用" value="0" />
        </el-select>
        
      </el-form-item>

      <el-form-item label="设备名称" prop="deviceName">
        <el-select
          v-model="queryParams.deviceName"
          placeholder="请选择设备名称"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="(key, value, index) in DeviceNameEnum"
            :key="index"
            :label="key"
            :value="value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="固件版本" prop="firmwareVersion">
        <el-input
          v-model="queryParams.firmwareVersion"
          placeholder="请输入固件版本"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"
          ><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button
        >
        <el-button @click="resetQuery"
          ><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button
        >
        
      </el-form-item>
    </el-form>
    <div class="mt-15px">
      <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['dj:manage-device-firmware:create']"
        >
          <Icon icon="ep:upload" class="mr-5px" /> 上传固件
        </el-button>
    </div>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
    >
      <el-table-column label="设备名称" align="center" prop="deviceName" />
      <el-table-column label="文件名称" align="center" prop="fileName" />
      <el-table-column label="固件版本" align="center" prop="productVersion" />
      <el-table-column label="固件大小" align="center" prop="fileSize" :formatter="fileSizeFormatter" />
      <el-table-column label="发布说明" align="center" prop="releaseNote" />
      <el-table-column label="发布日期" align="center" prop="releasedTime" >
        <template #default="scope">
          {{ formatReleasedTime(scope.row.releasedTime) }}
        </template>
      </el-table-column>
      <el-table-column label="可用状态" align="center" prop="firmwareStatus" >
        <template #default="scope">
          <el-tag :type="scope.row.firmwareStatus === true ? 'success' : 'info'">
            {{ scope.row.firmwareStatus === true ? '可用' : '不可用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" min-width="120px">
        <template #default="scope">
          <!-- 
            与原有dji逻辑字段对不齐 暂时关闭编辑
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['dj:manage-device-firmware:update']"
          >
            编辑
          </el-button> -->
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['dj:manage-device-firmware:delete']"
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
  <ManageDeviceFirmwareForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import download from "@/utils/download";
import {
  ManageDeviceFirmwareApi,
  ManageDeviceFirmwareVO,
} from "@/api/tongbei/firmware";
import { DeviceNameEnum } from "@/types/device-firmware";
import ManageDeviceFirmwareForm from "./ManageDeviceFirmwareForm.vue";
import { fileSizeFormatter } from '@/utils'

/** Firmware file information 列表 */
defineOptions({ name: "ManageDeviceFirmware" });

const message = useMessage(); // 消息弹窗
const { t } = useI18n(); // 国际化

const loading = ref(true); // 列表的加载中
const list = ref<ManageDeviceFirmwareVO[]>([]); // 列表的数据
const total = ref(0); // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  firmwareId: undefined,
  fileName: undefined,
  firmwareVersion: undefined,
  objectKey: undefined,
  fileSize: undefined,
  fileMd5: undefined,
  workspaceId: undefined,
  releaseNote: undefined,
  releaseDate: [],
  userName: undefined,
  status1: undefined,
  createTime: [],
  status: undefined,
  deviceName: undefined,
});
const queryFormRef = ref(); // 搜索的表单
const exportLoading = ref(false); // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true;
  try {
    const data = await ManageDeviceFirmwareApi.getManageDeviceFirmwarePage(queryParams);
    list.value = data.list;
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm();
    // 发起删除
    await ManageDeviceFirmwareApi.deleteManageDeviceFirmware(id);
    message.success(t("common.delSuccess"));
    // 刷新列表
    await getList();
  } catch {}
};

/** 格式化发布日期 */
const formatReleasedTime = (timeData: any) => {
  if (!timeData) return '--'
  
  // 处理数组格式 [2025, 11, 4]
  if (Array.isArray(timeData) && timeData.length >= 3) {
    const [year, month, day] = timeData
    return `${year}-${month}-${day}`
  }
  
  // 处理其他格式，直接返回原值
  return timeData
}

/** 初始化 **/
onMounted(() => {
  getList();
});
</script>
