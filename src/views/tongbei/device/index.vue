<template>
  <!-- 设备统计 -->
  <div class="flex flex-wrap justify-between custom-gap mb-20px">
    <!-- 设备总数卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>设备总数</span>
          <img class="svg-icon" :src="svg_deviceTotal" />
        </div>
      </div>
      <div class="text-3xl font-bold text-gray-600">
        <!-- {{ deviceInfo.totalCounts }} -->
        <CountTo :start-val="0" :end-val="deviceInfo.totalCounts" />
      </div>
    </div>
    <!-- 在线设备卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>在线设备</span>
          <img class="svg-icon" :src="svg_online" />
        </div>
      </div>
      <div class="text-3xl font-bold text-green-600">
        <!-- {{ deviceInfo.lineCounts }} -->
        <CountTo :start-val="0" :end-val="deviceInfo.lineCounts" />
      </div>
    </div>
    <!-- 故障设备卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>离线设备</span>
          <img class="svg-icon" :src="svg_offline" />
        </div>
      </div>
      <div class="text-3xl font-bold text-red-600">
        <!-- {{ deviceInfo.offlineCounts }} -->
        <CountTo :start-val="0" :end-val="deviceInfo.offlineCounts" />
      </div>
    </div>
    <!-- 维护中设备卡片 -->
    <div class="bg-white p-6 rounded" style="width: calc(25% - 15px); line-height: 1.5">
      <div class="text-gray-600 text-sm mb-2 flex items-center justify-between">
        <div class="flex items-center w-full justify-between">
          <span>维护中</span>
          <img class="svg-icon" :src="svg_shebeiweihu" />
        </div>
      </div>
      <div class="text-3xl font-bold text-yellow-600">
        <!-- {{ deviceInfo.maintenanceCounts }} -->

        <CountTo :start-val="0" :end-val="deviceInfo.maintenanceCounts" />
      </div>
    </div>
  </div>

  <ContentWrap>
    <!-- <DroneControlPanel v-if="selectedDevice1.sn"  :sn="selectedDevice1.sn" :deviceInfo="selectedDevice1.deviceInfo" :payloads="selectedDevice1.payloads" /> -->


    <!-- <el-button
type="success" plain @click="handleExport" :loading="exportLoading"
  v-hasPermi="['tongbei:device:export']">
  <Icon icon="ep:download" class="mr-5px" /> 导出
</el-button> -->

    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="设备名称" prop="deviceName">
        <el-input
          v-model="queryParams.deviceName"
          placeholder="请输入设备名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="设备SN" prop="deviceSn">
        <el-input
          v-model="queryParams.deviceSn"
          placeholder="请输入设备sn码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="设备类型" prop="typeDict">
        <!-- {{queryParams.deviceType}}
        {{ getIntDictOptions(DICT_TYPE.DOCK_DEVICE_SUB_TYPE) }} -->
        <el-select
          v-model="queryParams.typeDict"
          placeholder="请选择设备类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.DOCK_DEVICE_SUB_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="设备状态" prop="deviceStatus">
        <el-select
          v-model="queryParams.deviceStatus"
          placeholder="请选择设备状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.DEVICE_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="所属组织" prop="belongingProject">
        <el-select
          v-model="queryParams.belongingProject"
          placeholder="请选择所属组织"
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
        <!-- v-hasPermi="['tongbei:device:create']" -->
      </el-form-item>
    </el-form>

    <div class="mt-15px">
      <el-button
        type="primary"
        plain
        @click="openForm('create')"
        v-hasPermi="['tongbei:device:create']"
      >
        <Icon icon="ep:plus" class="mr-5px" /> 新增设备
      </el-button>

      <el-button @click="toggleViewMode">
        <Icon class="mr-5px" icon="ep:view" />
        {{ viewMode === "table" ? "卡片模式" : "列表模式" }}
      </el-button>
    </div>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <div v-if="viewMode === 'table'">
      <el-table
        v-loading="loading"
        :data="list"
        :stripe="true"
        :show-overflow-tooltip="true"
     
      >
        <!-- <el-table-column label="主键id" align="center" prop="id" /> -->
        <el-table-column label="设备名称" align="center" prop="deviceName" />
        <el-table-column label="设备SN" align="center" prop="deviceSn">
          <template #default="{ row }">
            <div class="flex flex-col items-center gap-1">
              <div>{{ row.deviceSn }}</div>
              <div v-if="row.childSn">{{ row.childSn }}</div>
            </div>
          </template>
        </el-table-column>

        <!-- <el-table-column label="设备图片" align="center" prop="picUrl" /> -->
        <el-table-column
          label="设备图片"
          align="center"
          prop="picUrl"
          width="110px"
          fixed="left"
        >
          <template #default="{ row }">
            <el-image
              class="h-80px w-80px"
              lazy
              :src="row.picUrl"
              :preview-src-list="[row.picUrl]"
              preview-teleported
              fit="cover"
              v-if="row.picUrl?.length > 0"
            />
            <el-image v-else :src="dock3" class="h-80px w-80px" alt="暂无图片" />
          </template>
        </el-table-column>

        <el-table-column label="设备类型" align="center" prop="typeDict">
          <template #default="scope">
            <div class="flex flex-col items-center gap-2">
            <dict-tag
              :type="DICT_TYPE.DOCK_DEVICE_SUB_TYPE"
              :value="scope.row.typeDict"
            />
            <!-- <el-tag v-if="scope.row.children" type="success">
              {{ scope.row.children.typeDict }}
            </el-tag> -->
            </div>
          </template>
        </el-table-column>

        <el-table-column label="固件版本" align="center" prop="firmwareVersion" >
          <template #default="scope">
            <div class="flex flex-col items-center gap-2">
            <span>{{ scope.row.firmwareVersion || 'N/A' }}</span>
            <span v-if="scope.row.children" >{{ scope.row.children.firmwareVersion || 'N/A' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="固件升级" align="center" prop="firmwareStatus"  v-hasPermi="['dj:manage-device-firmware:update']" >
          <template #default="{ row }">
            <div class="flex flex-col items-center gap-2">
              <!-- 主设备固件升级 -->
              <DeviceFirmwareUpgrade 
                :device="row" 
                :propDisabled="row.deviceStatus === 2" 
                @device-upgrade="onDeviceUpgrade" 
              />
    
              <!-- 子设备固件升级 -->
              <DeviceFirmwareUpgrade
                 v-if="row.children"
                :device="row.children" 
                :propDisabled="row.deviceStatus === 2" 
                :title="getSubDeviceUpgradeTitle(row)" 
                @device-upgrade="onDeviceUpgrade" 
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column label="设备状态" align="center" prop="deviceStatus">
          <template #default="scope">
            <div class="flex flex-col items-center gap-2">

              <!-- <span class="circle-icon" :class="{'bg-green-500': scope.row.deviceStatus == 1, 'bg-gray-300': scope.row.deviceStatus == 2}"></span> -->
              <dict-tag :type="DICT_TYPE.DEVICE_STATUS" :value="scope.row.deviceStatus" />

              <el-tag :type="getDroneStatusType(scope.row)">{{
                getDroneStatusText(scope.row)
              }}</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="所属组织" align="center" prop="belongingProject">
          <template #default="scope">
            <dict-tag
              :type="DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT"
              :value="scope.row.belongingProject"
            />
          </template>
        </el-table-column>

        <el-table-column
          label="首次注册时间"
          align="center"
          prop="startTime"
          :formatter="dateFormatter"
          width="180px"
        />
        <el-table-column label="备注信息" align="center" prop="remark" />
        <el-table-column label="操作" align="left" min-width="120px">
          <template #default="scope">
            <el-tooltip class="box-item" effect="dark" content="告警信息" placement="top">
              <el-button
                link
                type="primary"
                @click="openHmsDetails(scope.row)"
                v-hasPermi="['dj:manage-device-hms:query']"
              >
                <Icon icon="svg-icon:hms1" />
              </el-button>
            </el-tooltip>
            <el-tooltip class="box-item" effect="dark" content="设备运维" placement="top">
              <el-button
                link
                type="primary"
                @click="openCmdDetails(scope.row)"
                v-hasPermi="['dj:manage-device-firmware:update']"
              >
                <Icon icon="svg-icon:dock-server" />
              </el-button>
            </el-tooltip>
            <el-tooltip class="box-item" effect="dark" content="编辑设备" placement="top">
              <el-button
                link
                type="primary"
                @click="openForm('update', scope.row.id)"
                v-hasPermi="['tongbei:device:update']"
              >
                <Icon icon="ep:edit" />
              </el-button>
            </el-tooltip>
            <el-tooltip class="box-item" effect="dark" content="删除设备" placement="top">
              <el-button
                link
                type="danger"
                @click="handleDelete(scope.row.id)"
                v-hasPermi="['tongbei:device:delete']"
              >
                <Icon icon="ep:delete" />
              </el-button>
            </el-tooltip>
            <el-tooltip v-if="!scope.row.typeDict" class="box-item" effect="dark" content="绑定设备" placement="top">
              <el-button
                link
                type="warning"
                @click="handleRegister(scope.row.deviceSn)"
                v-hasPermi="['tongbei:device:update']"
              >
                <Icon icon="svg-icon:dock-bind" />
              </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div v-else class="grid grid-cols-5 gap-6">
      <div
        v-for="device in list"
        :key="device.id"
        class="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow"
      >
        <div class="h-48 w-full overflow-hidde text-center">
          <el-image
            class="w-380px"
            lazy
            :src="device.picUrl"
            :preview-src-list="[device.picUrl]"
            preview-teleported
            fit="cover"
            v-if="device.picUrl?.length > 0"
          />
          <el-image
            v-else
            :src="dock3"
            class="w-220px"
            style="margin: 0 auto"
            alt="暂无图片"
          />
        </div>
        <div class="p-6">
          <div class="flex items-start justify-between mb-4">
            <div>
              <!-- 显示设备名称 -->
              <h3 class="text-lg font-medium text-gray-900">{{ device.deviceName }}</h3>
              <!-- 显示设备类型 -->
              <p class="text-sm text-gray-500 mt-1">
                <span v-if="device.typeDict">
                  <dict-tag
                    :type="DICT_TYPE.DOCK_DEVICE_SUB_TYPE"
                    :value="device.typeDict"
                  />
                </span>
                <span v-else> - </span>
              </p>
            </div>
            <!-- 显示设备状态 -->
            <dict-tag :type="DICT_TYPE.DEVICE_STATUS" :value="device.deviceStatus" />
          </div>
          <div class="space-y-3">
            <!-- 显示所属组织 -->
            <div class="flex items-center text-sm text-gray-600">
              <el-icon class="mr-2">
                <OfficeBuilding />
                <!-- 假设存在该图标，可根据实际替换 -->
              </el-icon>
              <span v-if="device.belongingProject">
                <dict-tag
                  :type="DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT"
                  :value="device.belongingProject"
                />
              </span>
              <span v-else> - </span>
            </div>
            <!-- 显示设备位置 -->
            <!-- <div class="flex items-center text-sm text-gray-600">
              <el-icon class="mr-2">
                <Location />
              </el-icon>
              <span v-if="device.typeDict" >
                  <dict-tag :type="DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT" :value="device.belongingProject" />
                </span>
                <span v-else> - </span>
            </div> -->
          </div>
          <div class="flex space-x-2 mt-4 pt-4 border-t border-gray-100">
            <el-button
              type="primary"
              class="flex-1 !rounded-button"
              @click="openForm('update', device.id)"
              v-hasPermi="['tongbei:device:update']"
            >
              <el-icon>
                <Edit />
              </el-icon>
              编辑
            </el-button>
            <el-button
              v-if="!device.typeDict"
              type="warning"
              class="flex-1 !rounded-button"
              @click="openForm('update', device.id)"
              v-hasPermi="['tongbei:device:update']"
            >
              <el-icon>
                <Edit />
              </el-icon>
              绑定
            </el-button>
            <el-button
              type="danger"
              class="flex-1 !rounded-button"
              @click="handleDelete(device)"
              v-hasPermi="['tongbei:device:delete']"
            >
              <el-icon class="mr-1">
                <Delete />
              </el-icon>
              删除
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <!-- hms -->
    <el-drawer
      v-model="drawer"
      title="设备告警信息"
      direction="rtl"
      :size="drawerSize"
      @before-close="beforeClose"
      :destroy-on-close="true"
    >
      <hms :deviceSn="deviceSn" :childDeviceSn="childSn" />
    </el-drawer>

    <!-- 设备运维 -->
    <el-drawer
      v-model="drawer1"
      title="设备运维"
      direction="rtl"
      :size="drawerSize"
      @before-close="beforeClose"
      :destroy-on-close="true"
      class="device-maintenance-drawer"
    >
      <div class="device-maintenance-content">
        <!-- 机场信息模块 -->
        <DockInfoModule 
          :dock-base-info="IDockBaseInfo"
          @hms-click="handleDockHmsClick"
          @maintenance-click="handleDockMaintenanceClick"
          @industry-care-click="handleDockIndustryCareClick"
        />
        
        <!-- 无人机信息模块 -->
        <UavInfoModule 
          :dock-base-info="IDockBaseInfo"
          :uav-info="IDUavBaseInfo"
          @hms-click="handleUavHmsClick"
          @maintenance-click="handleDockMaintenanceClick"
          @industry-care-click="handleDockIndustryCareClick"
        />
        
        <!-- 远程调试模块 -->
         <DockControlPanel 
              v-if="selectedDevice1.deviceSn" 
              :dock-base-info="IDockBaseInfo"
              :sn="selectedDevice1.deviceSn" 
              :device-info="DJIdeviceInfo" 
              :drawer-size="drawerSize"
              @close-control-panel="onCloseControlPanel"
            />

      </div>
    </el-drawer>

    <!-- 设备升级 -->
    <DeviceFirmwareUpgradeModal
      title="设备升级"
      v-model:visible="deviceFirmwareUpgradeModalVisible"
      :device="selectedDevice"
      @ok="onUpgradeDeviceOk"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <DeviceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { ref, watch, onMounted, reactive, computed, onUnmounted } from 'vue'
import { useWindowSize } from '@vueuse/core'
import { DICT_TYPE, getIntDictOptions, getStrDictOptions } from "@/utils/dict";
import { dateFormatter } from "@/utils/formatTime";
import download from "@/utils/download";
import { DeviceApi, DeviceVO } from "@/api/tongbei/device";
import DeviceForm from "./DeviceForm.vue";
import { OfficeBuilding, Edit, Delete } from "@element-plus/icons-vue";
import EventBus from "@/event-bus";
import dock3 from "@/assets/imgs/images/dock/dock3.png";

import svg_deviceTotal from "@/assets/svgs/deviceTotal.svg";
import svg_online from "@/assets/svgs/online.svg";
import svg_offline from "@/assets/svgs/offline.svg";
import svg_shebeiweihu from "@/assets/svgs/shebeiweihu.svg";
import * as ConfigApi from "@/api/infra/config";
import { useConnectMqtt } from "@/components/g-map/use-connect-mqtt";
import { CountTo } from "@/components/CountTo";
import hms from "@/views/tongbei/hms/index.vue";
import { useIcon } from "@/hooks/web/useIcon";
import DeviceFirmwareUpgrade from "./device-upgrade/DeviceFirmwareUpgrade.vue";
import { useDeviceFirmwareUpgrade } from "./device-upgrade/use-device-upgrade";
import DeviceFirmwareUpgradeModal from "./device-upgrade/DeviceFirmwareUpgradeModal.vue";
import { DeviceCmdExecuteInfo, DeviceCmdExecuteStatus } from '@/types/device-cmd'
import { Device, DeviceFirmwareStatusEnum } from '@/types/device'
import { ElNotification } from 'element-plus'

// import GMap from '@/components/GMap.vue'; // 引入 GMap 组件
import DockControlPanel from '@/components/g-map/DockControlPanel.vue'; // 引入 DockControlPanel 无人机控制信息面板组件
import DroneControlPanel from '@/components/g-map/DroneControlPanel.vue'; // 引入 DroneControlInfoPanel 无人机控制信息面板组件

// 引入设备运维模块组件
import DockInfoModule from './components/DockInfoModule.vue'
import UavInfoModule from './components/UavInfoModule.vue'
import { useDockControl } from '@/components/g-map/use-dock-control'
import { useDockStore } from '@/store/modules/dock/useDockStore'
import {
  DeviceOsd, DeviceStatus, DockOsd, EGear, EModeCode, GatewayOsd, EDockModeCode,
  NetworkStateQualityEnum, NetworkStateTypeEnum, RainfallEnum, DroneInDockEnum
} from '@/types/device'

const store = useDockStore()

/** 巡逻设备 列表 */
defineOptions({ name: "Device" });


const message = useMessage(); // 消息弹窗
const { t } = useI18n(); // 国际化

const deviceInfo = ref({
  faultCounts: 0,
  lineCounts: 0,
  maintenanceCounts: 0,
  offlineCounts: 0,
  totalCounts: 0,
});
const baseUrl = ref("");
const loading = ref(true); // 列表的加载中
const list = ref<DeviceVO[]>([]); // 列表的数据
const total = ref(0); // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
  deviceName: undefined,
  deviceType: undefined,
  deviceSn: undefined,
  firmwareVersion: undefined,
  deviceStatus: undefined,
  belongingProject: undefined,
  startTime: [],
  createTime: [],
  picUrl: undefined,
  longitude: undefined,
  latitude: undefined,
  subType: undefined,
  remark: undefined,
  domain: undefined,
  typeDict: undefined,
});
const queryFormRef = ref(); // 搜索的表单
const exportLoading = ref(false); // 导出的加载中
const viewMode = ref("table"); // 视图模式，可选值：table, card
const drawer = ref(false); // 抽屉的显示
const drawer1 = ref(false); // 抽屉的显示
const { width } = useWindowSize()
const drawerSize = computed(() => {
  if (width.value < 900) return '100%'
  if (width.value < 1200) return '90%'
  if (width.value < 1500) return '75%'
  if (width.value < 1800) return '60%'
  return '45%'
})
const deviceSn = ref(""); // 设备sn
const childSn = ref(""); // 子设备sn
const workspaceId = '2222';
const selectedDevice1 = ref({
  deviceSn: "",
  uavSn: "",
})

// 设备运维相关数据
const IDockBaseInfo = ref({})
const IDUavBaseInfo = ref({})
const str: string = '--'
const DJIdeviceInfo = reactive({
      gateway: {
        capacity_percent: str,
        transmission_signal_quality: str,
      } as GatewayOsd,
      dock: {

      } as DockOsd,
      device: {
        gear: -1,
        modeCode: EModeCode.Disconnected,
        height: str,
        homeDistance: str,
        horizontalSpeed: str,
        verticalSpeed: str,
        windSpeed: str,
        windDirection: str,
        elevation: str,
        positionState: {
          gpsNumber: str,
          isFixed: 0,
          rtkNumber: str
        },
        battery: {
          capacityPercent: str,
          landingPower: str,
          remainFlightTime: 0,
          returnHomePower: str,
        },
        latitude: 0,
        longitude: 0,
      } as DeviceOsd
    })

/** 查询列表 */
const getList = async () => {
  loading.value = true;
  try {
    const data = await DeviceApi.getDevicePage(queryParams);
    list.value = data.list.map((device) => {
      return {
        ...device,
        picUrl: device.picUrl ? `${baseUrl.value}${device.picUrl}` : null,
      };
    });
    total.value = data.total;

    const Info = await DeviceApi.getDeviceStatusInfo(queryParams);

    deviceInfo.value = { ...Info };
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

const openHmsDetails = (row) => {
  console.log("openHmsDetails", row);
  deviceSn.value = row.deviceSn;
  childSn.value = row.childSn;
  drawer.value = true;
};

/** 抽屉关闭前的回调 */
const beforeClose = () => {
  deviceSn.value = "";
  childSn.value = "";
  
  // 初始化设备信息对象
  IDockBaseInfo.value = {};
  IDUavBaseInfo.value = {};
  
  // 初始化DJI设备信息
  // DJIdeviceInfo.gateway = {};
  // DJIdeviceInfo.dock = {};
  // DJIdeviceInfo.device = {};
};

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm();
    // 发起删除
    await DeviceApi.deleteDevice(id);
    message.success(t("common.delSuccess"));
    // 刷新列表
    await getList();
  } catch {}
};

// 设备运维相关事件处理
const handleDockHmsClick = () => {
  // 这里可以打开HMS日志页面或弹窗
  ElNotification({
    title: '机场HMS日志',
    message: '打开机场HMS日志功能',
    type: 'info'
  })
}
// 设备保养相关事件处理
const handleDockMaintenanceClick = async () => {
  await ElMessageBox.alert(
    `<div style="font-size: 14px; line-height: 1.5;">
      <p>对机场发起保养请联系代理商</p>
      <p>对飞行器发起保养请申请 <a href="https://repair.dji.com/cn/repair/maintenance" target="_blank" style="color: #1890ff; text-decoration: none;">自助寄修</a></p>
    </div>`,
    "发起保养",
    {
      dangerouslyUseHTMLString: true,
      confirmButtonText: "关闭",
      callback: () => {
        // 弹窗关闭后的回调
      }
    }
  );
};

// 跳转行业无忧
const handleDockIndustryCareClick = () => {
  let url = "https://repair.dji.com/device/search?re=cn&lang=zh-CN"
  window.open(url, '_blank');
}

const handleUavHmsClick = () => {
  ElNotification({
    title: '无人机HMS日志',
    message: '打开无人机HMS日志功能',
    type: 'info'
  })
}


/** 绑定按钮操作 */
const handleRegister = async (sn: string) => {
  try {
    // 删除的二次确认
    await message.delConfirm("确认是否绑定该设备？");
    // 发起删除
    await DeviceApi.getRegister({
      sn: sn,
      tenantId: 1,
    });
    message.success("绑定成功");
    // 刷新列表
    await getList();
  } catch {}
};

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm();
    // 发起导出
    exportLoading.value = true;
    const data = await DeviceApi.exportDevice(queryParams);
    download.excel(data, "巡逻设备.xls");
  } catch {
  } finally {
    exportLoading.value = false;
  }
};

/** 切换视图模式 */
const toggleViewMode = () => {
  viewMode.value = viewMode.value === "table" ? "card" : "table";
};

/** 判断子设备是否可以升级 */
const canUpgradeSubDevice = (row: any) => {
  return row.deviceStatus === 1 && row.droneInDock ; // && row.subDeviceOnlineStatus;
};

/** 获取子设备升级提示标题 */
const getSubDeviceUpgradeTitle = (row: any) => {
  return canUpgradeSubDevice(row) ? '' : '待升级的设备已离线，无法升级';
};

/** 获取飞行器状态标签类型 */
const getDroneStatusType = (row: any) => {
  if (row.droneInDock && row.subDeviceOnlineStatus) {
    return 'success'; // 舱内开机 - 绿色
  } else if (row.droneInDock) {
    return 'primary'; // 舱内关机 - 蓝色
  } else {
    return 'info'; // 飞行器未连接 - 灰色
  }
};

/** 获取飞行器状态显示文本 */
const getDroneStatusText = (row: any) => {
  if (row.droneInDock && row.subDeviceOnlineStatus) {
    return '舱内开机';
  } else if (row.droneInDock) {
    return '舱内关机';
  } else {
    return '飞行器未连接';
  }
};

// 设备升级
const {
  deviceFirmwareUpgradeModalVisible: deviceFirmwareUpgradeModalVisible,
  selectedDevice: selectedDevice,
  onDeviceUpgrade,
  onUpgradeDeviceOk,
} = useDeviceFirmwareUpgrade(workspaceId);

const openCmdDetails = (row) => {
  IDockBaseInfo.value = row;
  if(row?.children){
    IDUavBaseInfo.value = row?.children;
  }else{
    IDUavBaseInfo.value = {};
  }

  // DJIdeviceInfo.gateway = row.gatewayOsd;
  DJIdeviceInfo.dock = store.deviceState.dockInfo[row?.deviceSn];
  DJIdeviceInfo.device = store.deviceState.deviceInfo[row?.children?.deviceSn || row?.childSn];
  selectedDevice1.value.deviceSn = row?.deviceSn;
  selectedDevice1.value.uavSn = row?.children?.deviceSn || row?.childSn

  // deviceInfo.dock = data.dockInfo[osdVisible.value.gateway_sn]
  // deviceInfo.device = data.deviceInfo[deviceInfo.dock.basic_osd.sub_device?.device_sn ?? osdVisible.value.sn]


  drawer1.value = true;
};


watch(() => store.deviceState, data => {
    //  console.log('store.deviceState ====>',data)
     DJIdeviceInfo.dock = data.dockInfo[selectedDevice1.value.deviceSn]
     DJIdeviceInfo.device = data.deviceInfo[selectedDevice1.value.uavSn]
    }, {
      deep: true
    })



// 监听 otaProgressEvent 的变化，动态更新升级进度。
const setOtaProgress = (payload:any)=>{
  if(payload){
    updateDevicesByWs(list.value, payload)
  }
  
}


function updateDevicesByWs (devices: DeviceVO[], payload: DeviceCmdExecuteInfo) {
  if (!devices || devices.length <= 0) {
    return
  }
  for (let i = 0; i < devices.length; i++) {
    if (devices[i].deviceSn === payload?.topic) {
      if (!payload?.data) return
      const { status, progress, ext } = payload?.data
      if (status === DeviceCmdExecuteStatus.Sent || status === DeviceCmdExecuteStatus.InProgress) { // 升级中
        const rate = ext?.rate ? (ext.rate / 1024).toFixed(2) + 'kb/s' : ''
        devices[i].firmwareStatus = DeviceFirmwareStatusEnum.DuringUpgrade
        devices[i].firmwareProgress = (progress?.percent || 0) + '% ' + rate
      } else { // 终态：成功，失败，超时
        if (status === DeviceCmdExecuteStatus.Failed || status === DeviceCmdExecuteStatus.Timeout) {
          ElNotification({
            message:  `(${payload?.topic}) Upgrade failed`,
            type: 'error',
            duration: 2000
          })
        }
        // 拉取列表
        getList()
      }
      return
    }
    if (devices[i].children) {
      updateDevicesByWs([devices[i].children ]|| [], payload)
    }
  }
}
const {
      dockControlPanelVisible,
      setDockControlPanelVisible,
      onCloseControlPanel,
    } = useDockControl()



/** 初始化 **/
onMounted(async () => {
  try {
    const data = await ConfigApi.getConfigKey("minio");
    console.log("data", data);
    if (data && data.length > 0) {
      baseUrl.value = data;
      localStorage.setItem("baseUrl", baseUrl.value);
    }

    const minioUrl = await ConfigApi.getConfigKey("minioUrl");
    if (minioUrl && minioUrl.length > 0) {
      localStorage.setItem("minioUrl", minioUrl);
    }

    EventBus.on('otaProgressEvent', setOtaProgress)
  } finally {
    loading.value = false;
  }
  getList();
});

onUnmounted(() => {
  EventBus.off('otaProgressEvent')
})

</script>

<style scoped>


@media (width >=768px) {
  .device-card {
    width: calc(50% - 7.5px);
  }
}

@media (width >=1024px) {
  .device-card {
    width: calc(25% - 11.25px);
  }
}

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
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 10%), 0 2px 4px -1px rgb(0 0 0 / 6%);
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
  width: 30px;

  /* 图标宽度，根据实际情况调整 */
  height: 30px;

  /* 图标高度，根据实际情况调整 */
}

.circle-icon {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 4px;
  vertical-align: middle;
  border-radius: 50%;
}

/* 设备运维模块样式 */
.device-maintenance-module {
  margin-bottom: 16px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

/* 设备运维抽屉 */
:deep(.device-maintenance-drawer .el-drawer__body) {
  background-color: #f0f1f2 !important;
  padding: 12px !important;
}

:deep(.device-maintenance-drawer .el-drawer__header) {
  margin-bottom: 0 !important;
  background-color: #f0f1f2 !important;
}

:deep(.device-maintenance-drawer .el-drawer__title) {
  font-weight: bold; 
  color: #333;
}


/* 设备运维内容容器 */
.device-maintenance-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 远程调试模块 */
.remote-debug-module {
  margin-top: 12px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.remote-debug-module .module-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.remote-debug-module .module-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.remote-debug-module .module-status {
  font-size: 12px;
  color: #6b7280;
}

.remote-debug-module .module-content {
  display: flex;
  min-height: 100px;
  padding: 16px;
  background-color: #f9fafb;
  align-items: center;
  justify-content: center;
}

.remote-debug-module .placeholder-text {
  font-size: 14px;
  color: #6b7280;
  text-align: center;
}

.module-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.module-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.module-status {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
}

.status-online {
  color: #10b981;
}

.status-offline {
  color: #ef4444;
}

.module-content {
  display: flex;
  min-height: 280px;
}

.module-left {
  display: flex;
  width: 30%;
  padding: 16px;
  text-align: center;
  background-color: #f8fafc;
  border-right: 1px solid #e5e7eb;
  flex-direction: column;
  align-items: center;
}

.module-right {
  width: 70%;
  padding: 16px;
}

.device-image {
  width: 80px;
  height: 80px;
  margin-bottom: 16px;
  object-fit: contain;
}

.device-subtype {
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.device-version {
  margin-bottom: 8px;
  font-size: 12px;
  color: #6b7280;
}

.device-name {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.device-sn {
  margin-bottom: 16px;
  font-size: 12px;
  color: #9ca3af;
}

.device-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.device-link {
  display: flex;
  padding: 8px 12px;
  cursor: pointer;
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  transition: all 0.2s;
  align-items: center;
  justify-content: space-between;
}

.device-link:hover {
  background-color: #f3f4f6;
  border-color: #d1d5db;
}

.device-link-text {
  font-size: 12px;
  color: #374151;
}

.device-link-status {
  padding: 2px 6px;
  font-size: 12px;
  border-radius: 4px;
}

.status-overdue {
  color: #dc2626;
  background-color: #fef2f2;
}

.status-bound {
  color: #16a34a;
  background-color: #f0fdf4;
}

.attributes-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.attribute-item {
  display: flex;
  padding: 10px;
  text-align: center;
  background-color: #f8fafc;
  border-radius: 6px;
  flex-direction: column;
  align-items: center;
}

.attribute-value {
  margin-bottom: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.attribute-name {
  font-size: 12px;
  color: #6b7280;
}

.attribute-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.attribute-row-title {
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #374151;
}

.attribute-pair {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  background-color: #f8fafc;
  border-radius: 6px;
}

.attribute-pair-name {
  font-size: 12px;
  color: #374151;
}

.attribute-pair-value {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #1f2937;
}

.edit-icon {
  color: #6b7280;
  cursor: pointer;
  transition: color 0.2s;
}

.edit-icon:hover {
  color: #3b82f6;
}

.edit-icon.disabled {
  color: #d1d5db;
  cursor: not-allowed;
}

.remote-debug-placeholder {
  display: flex;
  height: 200px;
  font-size: 16px;
  color: #6b7280;
  background-color: #f9fafb;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  align-items: center;
  justify-content: center;
}
</style>
