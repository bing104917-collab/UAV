<template>
  <Teleport to="body">
    <div v-if="showDialog" class="taskDialog">
      <div class="my-header">
        <h4 class="titleClass">
          {{
            currentStep === 0 ? "无人机选择" : currentStep === 1 ? "任务下发" : "安全检查"
          }}
        </h4>
      </div>

      <div v-if="currentStep === 0" class="step-container">
        <div class="step-content">
          <el-table
            ref="singleTableRef"
            :data="deviceOptions"
            highlight-current-row
            @current-change="handleCurrentChange"
            height="400"
            style="width: 100%"
            class="plan-table"
            @row-click="handleRowClick"
            :row-class-name="getRowClass"
          >
            <el-table-column label="设备编号">
              <template #default="{ row }">
                <el-radio
                  v-model="deviceSn"
                  :label="row.deviceSn"
                  @click="handleRowClick(row)"
                  @click.stop=""
                />
              </template>
            </el-table-column>
            <el-table-column prop="deviceName" label="设备名称">
              <template #default="{ row }">
                {{ row.deviceName }} <span v-if="row.recommend"> (推荐)</span>
              </template>
            </el-table-column>
            <el-table-column label="设备图片" align="center" prop="picUrl">
              <template #default="{ row }">
                <el-image
                  class="h-100px w-100px"
                  lazy
                  :src="row.picUrl"
                  :preview-src-list="[row.picUrl]"
                  preview-teleported
                  fit="cover"
                  v-if="row.picUrl?.length > 0"
                />
                <el-image v-else :src="dock3" class="h-100px w-100px" alt="暂无图片" />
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
            <el-table-column label="设备状态" align="center" prop="deviceStatus">
              <template #default="scope">
                <dict-tag :type="DICT_TYPE.DEVICE_STATUS" :value="scope.row.deviceStatus" />
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="dialog-footer">
          <el-button @click="closeDialog">取消下发</el-button>
          <el-button type="primary" @click="handleStepChange">确认选择</el-button>
        </div>
      </div>

      <div v-if="currentStep === 1" class="step-container">
        <div class="step-content">
          <el-form-item class="screenFormLabel" label="所选设备" prop="deviceName">
            <div>{{ form.deviceName }}</div>
          </el-form-item>

          <el-form-item class="screenFormLabel" label="任务执行方式" prop="taskExecMethod">
            <el-radio-group v-model="form.taskExecMethod">
              <el-radio :value="1">立即飞行</el-radio>
              <el-radio :value="4">指点飞行</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- 添加地图选择按钮 -->
          <el-form-item v-if="form.taskExecMethod == 4">
            <MapPicker
              source="screen"
              :height="400"
              ref="mapPicker"
              v-model="selectedCoord"
              :deviceOptions="deviceOptions"
            />
          </el-form-item>

          <el-form-item
            v-if="form.taskExecMethod == 4 && form.taskPointLongitude"
            label="任务位置经度"
            prop="taskPointLongitude"
          >
            <div>{{ form.taskPointLongitude }}</div>
          </el-form-item>

          <el-form-item
            v-if="form.taskExecMethod == 4 && form.taskPointLatitude"
            label="任务位置纬度"
            prop="taskPointLatitude"
          >
            <div>{{ form.taskPointLatitude }}</div>
          </el-form-item>

          <el-table
            v-if="form.taskExecMethod == 1"
            :data="flightPlans"
            height="400"
            style="width: 100%"
            class="plan-table"
            @row-click="handleRowClick1"
          >
            <el-table-column label="航线ID">
              <template #default="{ row }">
                <el-radio
                  v-model="selectedPlan"
                  :label="row.id"
                  @click="handleRowClick1(row)"
                  @click.stop=""
                />
              </template>
            </el-table-column>
            <el-table-column label="航线名称" prop="name" />
            <el-table-column
              label="创建时间"
              align="center"
              prop="createTime"
              :formatter="dateFormatter"
            />
          </el-table>
        </div>
        <div class="dialog-footer">
          <el-button @click="closeDialog">取消下发</el-button>
          <el-button type="primary" @click="handleStep1Change">确认选择</el-button>
        </div>
      </div>

      <div v-if="currentStep === 2" class="step-container">
        <div class="step-content">
          <el-table
            :data="safetyChecks" style="width: 100%" 
            v-loading="tableLoading"
            :element-loading-svg="svg"
            element-loading-text="数据计算中..."
            class="custom-loading-svg"
            element-loading-svg-view-box="-10, -10, 50, 50"
            height="400"
          >
            <el-table-column prop="icon" label=" " width="80">
              <template #default="{ row }">
                <el-icon :class="row.result.toLowerCase()">
                  <component :is="row.icon" />
                </el-icon>
              </template>
            </el-table-column>
            <el-table-column prop="item" align="center" label="检查项" />
            <el-table-column prop="value" align="center" label="检查值" />
            <el-table-column prop="limit" align="center" label="限制值" />
            <el-table-column prop="result" align="center" label="检查结果">
              <template #default="{ row }">
                <span
                  :class="{
                    'check-fail': row.result === '未通过',
                    'check-pass': row.result === '通过',
                  }"
                >
                  {{ row.result }}
                </span>
              </template>
            </el-table-column>
          </el-table>
          <div
            class="status-tip mt-5 mb-5"
            :class="{ success: allPassed, warning: !allPassed }"
          >
            {{ allPassed ? "可正常执行" : "存在未通过检查项，下发任务存在风险或执行失败。" }}
          </div>
        </div>
        <div class="dialog-footer">
          <el-button type="warning" @click="currentStep = 1">返回上一步</el-button>
          <el-button @click="closeDialog">取消下发</el-button>
          <el-button type="primary" @click="confirm">确认下发</el-button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script lang="ts" setup>
import { ref, computed, nextTick } from "vue";
import { ElMessage } from "element-plus";
import dock3 from "@/assets/imgs/images/dock/dock3.png";
import { DeviceApi, DeviceListVO } from "@/api/tongbei/device";
import { WaylineFileApi, WaylineFileVO } from "@/api/tongbei/wayline";
import { TaskApi, TaskVO } from "@/api/tongbei/task";
import { dateFormatter } from "@/utils/formatTime";
import { DICT_TYPE, getIntDictOptions } from "@/utils/dict";
import * as ConfigApi from "@/api/infra/config";
import { parseFlightPlan } from "@/utils/flightPlanUtils";
import type { TableInstance } from "element-plus";
import MapPicker from "./MapPickerPC.vue"; // 引入地图选择组件
import { SafetyInspectionItemsApi } from '@/api/tongbei/safetyinspectionitems'


const deviceOptions = ref<DeviceListVO[]>([]);

// 组件内部维护的航线数据
const flightPlans = ref([]);

const svg = `
        <path class="path" d="
          M 30 15
          L 28 17
          M 25.61 25.61
          A 15 15, 0, 0, 1, 15 30
          A 15 15, 0, 1, 1, 27.99 7.5
          L 15 15
        " style="stroke-width: 8px; fill: rgba(0, 0, 0, 0)"/>
      `

const dockInfo = ref({
  coverState: "", //  -- 舱盖状态 {"0":"关闭","1":"打开","2":"半开","3":"舱盖状态异常"} //
  rainfall: 0, //     -- 降雨量  {"0":"无雨","1":"小雨","2":"中雨","3":"大雨"}
  windSpeed: "", //    -- 风速  {"unit_name":"米每秒 / m/s"}
  temperature: 0, //  -- 舱内温度  {"unit_name":"摄氏度 / °C"}
  humility: 0, //     -- 舱内湿度  {"max":"100","min":"0","step":"0.1","unit_name":"相对湿度 / %RH"}
  modeCode: 0, //     -- 机场状态  {"0":"空闲中","1":"现场调试","2":"远程调试","3":"固件升级中","4":"作业中","5":"待标定"}
  networkState: "", // -- 网络状态
  rate: "", // -速率 {"unit_name":"千字节每秒 / KB/s"}
  type: "", // -{"1":"4G","2":"以太网"}
  quality: "", //-{"0":"无信号","1":"差","2":"较差","3":"一般","4":"较好","5":"好"}
  storage: {
    total: "", //-总容量  {"unit_name":"千字节 / KB"}
    used: "", // -已使用容量  {"unit_name":"千字节 / KB"}
  },
  wirelessLink: {
    linkWorkmode: "", // -- 图传链路模式
    sdrQuality: "", // -- SDR 信号质量
  },
  putterState: "", //  -- 推杆状态
  subDevice: {
    deviceModelKey: "", //  -- 子设备型号
    deviceSN: "", //  -- 子设备序列号
    deviceOnlineStatus: "", //  -- 子设备状态  {"0":"离线","1":"在线"}
    devicePaired: "", //  -- 子设备是否配对  {"0":"未配对","1":"已配对"}
  },
  longitude: "", //  -- 经度
  latitude: "", //   -- 纬度
  alternateLandPoint: {
    longitude: "", //  -- 经度
    latitude: "", //   -- 纬度
    safeLandHeight: "", //  -- 备降转移高
    configured: true, //  -- 备降点是否配置  {"0":"未配置","1":"配置"}
  },
  configured: true, //  -- 备降点是否配置  {"0":"未配置","1":"配置"}
  distance: "", //   -- 距离
  duration: "", //   -- 执行时长
  droneChargeState: {
    capacity: "", //   -- 电池容量  {"unit_name":"毫安 / mAh"}
    capacityPercent: 0, //   -- 电池百分比  {"unit_name":"%"}
  },
  capacityPercent: "", //   -- 电池百分比  {"unit_name":"%"}
  droneInDock: false, //  -- 无人机是否舱内
});

const uavInfo = ref({
  longitude: "", //  -- 经度
  latitude: "", //   -- 纬度
  verticalSpeed: "", //  -- 垂直速度
  horizontalSpeed: "", //  -- 水平速度
  battery: {
    capacityPercent: "", //  --电池剩余电量
    batteries: [
      {
        capacityPercent: 0,
        loopTimes: 0,
        temperature: 0,
        index: "LEFT",
        subType: 0,
        sn: "",
        firmwareVersion: "37.03.01.30",
        highVoltageStorageDays: 8,
        type: 0,
        voltage: 24718,
      },
    ], //  --电池数量
  },
  positionState: {
    gpsNumber: 0, //-- GPS 搜星数量  {"max":"","min":"","step":"","unit_name":null}
    rtkNumber: 0, //   -- RTK 搜星数量  {"max":"","min":"","step":"","unit_name":null}
    isFixed: "NOT_START", // {"0":"未开始","1":"收敛中","2":"收敛成功","3":"收敛失败"}
    quality: 0, // {"1":"1档","2":"2档","3":"3档","4":"4档","5":"5档","10":"RTK fixed"}
  },

  windSpeed: "", //   -- 风速 {"unit_name":"米每秒 / m/s"}
  windDirection: "", //   --风向
  attitudeHead: "", //   -- 云台俯仰角
  storage: {
    total: "", //-总容量  {"unit_name":"千字节 / KB"}
    used: "", // -已使用容量  {"unit_name":"千字节 / KB"}
  },
  homeDistance: "", //  -- 距离返航距离
  height: "", //   --椭球高度
  elevation: "", //   --相对起飞点高度
  payloads: [
    {
      gimbalRoll: 0,
      measureTargetLongitude: 0,
      gimbalYaw: 0,
      gimbalPitch: 0,
      measureTargetDistance: 0,
      thermalGainMode: "",
      zoomFactor: 0,
      thermalCurrentPaletteStyle: "",
      thermalGlobalTemperatureMin: 0,
      thermalIsothermLowerLimit: 0,
      measureTargetAltitude: 0,
      thermalIsothermState: "",
      thermalIsothermUpperLimit: 0,
      payloadIndex: {
        subType: "ZERO",
        position: "FRONT_LEFT",
        type: "M4TD_CAMERA",
      },
      measureTargetErrorState: "TOO_CLOSE",
      measureTargetLatitude: 0,
      thermalGlobalTemperatureMax: 44.785667,
    },
  ],
});

// 组件内部维护的安全检查数据
const safetyChecks = ref([
  {
    icon: "el-icon-success",
    item: "航线可执行性",
    value: "航线是否在机场可飞范围内",
    limit: "航线在机场可飞范围内",
    result: "通过",
  },
  {
    icon: "el-icon-warning",
    item: "航线里程",
    value: "1770.0m",
    limit: "小于14000.0m",
    result: "通过",
  },
  {
    icon: "el-icon-success",
    item: "执行时长",
    value: "3min36s",
    limit: "小于20min",
    result: "通过",
  },
  {
    icon: "el-icon-error",
    item: "风速",
    value: "2m/s",
    limit: "小于8m/s",
    result: "通过",
  },
  {
    icon: "el-icon-success",
    item: "雨量",
    value: "无雨",
    limit: "小于中雨",
    result: "通过",
  },
  {
    icon: "el-icon-success",
    item: "机场状态",
    value: "空闲中",
    limit: "空闲中",
    result: "通过",
  },
  {
    icon: "el-icon-success",
    item: "无人机是否舱内",
    value: "true",
    limit: "是",
    result: "通过",
  },
  {
    icon: "el-icon-warning",
    item: "无人机电量",
    value: "83%",
    limit: "大于50%",
    result: "通过",
  },
  {
    icon: "el-icon-success",
    item: "机场备降点",
    value: "机场是否配置备降点",
    limit: "机场已配置备降点",
    result: "通过",
  },

]);

const emit = defineEmits(["confirm"]);

const form = reactive({
  taskName: "", // 任务名称
  taskType: 2, // 任务来源 内部发布
  taskResource: 5, // 任务来源 内部发布
  taskRegion: "", // 任务区域
  taskDesc: "", // 任务描述
  taskExecMethod: 1, //  1 立即执行
  deviceSn: "", // 设备sn
  taskPeriods: [], //
  flightPlan: "", // 航线id
  deviceId: "", // 无人机id
  deviceName: "", // 无人机name
  taskPointLongitude: undefined, // 经度
  taskPointLatitude: undefined, // 纬度
});

// {"taskName":"立即任务","taskType":2,"taskResource":1,"taskRegion":1,"taskDesc":"任务描述",
// "taskExecMethod":1,"taskPeriods":[],"flightPlan":17,"deviceId":61}

const confirm = async () => {
  try {
    form.taskName = "立即飞行任务" + new Date().getTime();
    form.deviceSn = deviceSn.value;
    form.deviceId = deviceId.value;
    form.flightPlan = selectedPlan.value;
    form.taskResource = 1; // 任务来源 内部发布
    form.taskType = 2; // 任务类型 应急任务
    form.taskDesc = "发现异常信息，派遣无人机进行现场确认。"; // 任务备注
    form.taskRegion = taskRegion.value; // 所属区域

    // return false
    const data = JSON.parse(JSON.stringify((form as unknown) as TaskVO));
    console.log("data =============>", data);
    const res = await TaskApi.createTask(data);
    showDialog.value = false;

    ElMessage.success("任务下发成功");
    // let resData = {taskId:337, deviceSn:deviceSn.value, uavSn:uavSn.value}
    let resData = { taskId: res, deviceSn: deviceSn.value, uavSn: uavSn.value };
    console.log("一键起飞任务 ===============", resData);
    emit("confirm", resData);
  } finally {
    showDialog.value = false;
  }
};

const formatRainfall = (val) => {
  return {
    NO: 0, // 无雨
    LIGHT: 1, // 小雨
    MODERATE: 2, // 中雨
    HEAVY: 3, // 大雨
  }[val];
};

const formatCnRainfall = (val) => {
  return {
    '无雨': 0, // 无雨
    '小雨': 1, // 小雨
    '中雨': 2, // 中雨
    '大雨': 3, // 大雨
  }[val] || "未知";
};


const formatModeCode = (val) => {
  return {
    IDLE: 0, // 空闲中
    DEBUGGING: 1, // 现场调试
    REMOTE_DEBUGGING: 2, // 远程调试
    UPGRADING: 3, // 固件升级中
    WORKING: 4, // 作业中
  }[val];
};


const formatCnModeCode = (val) => {
  return {
    '空闲中': 0, // 空闲中
    '现场调试': 1, // 现场调试
    '远程调试': 2, // 远程调试
    '固件升级中': 3, // 固件升级中
    '作业中': 4, // 作业中
  }[val];
};

const handleStepChange = () => {
  if (!deviceSn.value) {
    ElMessage.warning("请先选择无人机设备");
    return;
  }
  currentStep.value = 1;
};

const checkList = ref({
  enforceability: 1, // 航线可执行性
  distance: 14000, // 航线里程
  duration: 1200, // 执行时长
  windSpeed: 8, // -- 风速 {"unit_name":"米每秒 / m/s"}
  rainfall: 2, // -- 雨量 {"unit_name":"毫米 / mm"}
  modeCode: 0, // -- 机场状态  {"0":"空闲中","1":"现场调试","2":"远程调试","3":"固件升级中","4":"作业中","5":"待标定"}
  capacityPercent: 50, // -- droneChargeState.capacityPercent 电池百分比 {"unit_name":"%"}
  configured: true,
  droneInDock: false, // 无人机是否舱内
});

const checkDict = ref({
  "航线可执行性": "enforceability",
  "航线里程": "distance",
  "执行时长": "duration",
  "风速": "windSpeed",
  "雨量": "rainfall",
  "机场状态": "modeCode",
  "无人机电量": "capacityPercent",
  "机场备降点": "configured",
  "无人机是否舱内": "droneInDock",
});


/** 查询安全检查列表 */
const getCheckList = async () => {
  try {
    const data = await SafetyInspectionItemsApi.getSafetyInspectionItemsPage(queryParams)
    
    data.list.forEach(item => {
      const itemKey = item.inspectionItems;
      const itemValue = item.value;
      const realKey = checkDict.value[itemKey];
      const itemUnit = item.unit;
    
      // 防御性检查：realKey 不存在则跳过
      if (realKey === undefined) {
        console.warn(`未找到对应的 realKey，itemKey: ${itemKey}`);
        return;
      }
    
      let finalValue = itemValue;
    
      if (realKey === "rainfall") {
        finalValue = formatCnRainfall(itemValue);
        checkList.value[realKey] = finalValue
      } else if (realKey === "modeCode") {
        finalValue = formatCnModeCode(itemValue);
        checkList.value[realKey] = finalValue
      } else if (realKey === "configured") {
        finalValue = itemValue === "已配置";
        checkList.value[realKey] = finalValue
      } else if (realKey === "duration") {
        const numValue = Number(itemValue);
        if (itemUnit === "秒") {
          finalValue = numValue;
        } else if (itemUnit === "分钟") {
          finalValue = numValue * 60;
        } else {
          console.error('非法的单位', itemUnit);
        }
        checkList.value[realKey] = finalValue
      }else if(realKey == "droneInDock"){
        console.log("droneInDock=============>",realKey, itemValue);
        finalValue = itemValue == "是" ? true : false;
        checkList.value[realKey] = finalValue
      }else{
        checkList.value[realKey] = Number(finalValue);
      }
      
    });

    // console.log("getCheckList =============>", data);

    // console.log("checkList=============>", checkList.value)

    
  } catch (error) {
    console.error(error)
  }
}


const getDeiveInfo = async () => {
  try {

    tableLoading.value = true; // 开始加载数据，显示loading
    const safeAssign = (target, source) => {
      // console.log("target======>", target, source);
      Object.keys(target).forEach((key) => {
        if (source.hasOwnProperty(key)) {
          if (typeof target[key] === "object" && !Array.isArray(target[key])) {
            safeAssign(target[key], source[key]);
          } else {
            target[key] = source[key];
          }
        }
      });
    };

    const baseConfig = {
      enforceability: 1, // 航线可执行性
      distance: 14000, // 航线里程
      duration: 1200, // 执行时长
      droneInDock: true, // 无人机是否舱内
      windSpeed: 8, // -- 风速 {"unit_name":"米每秒 / m/s"}
      rainfall: 2, // -- 雨量 {"unit_name":"毫米 / mm"}
      modeCode: 0, // -- 机场状态  {"0":"空闲中","1":"现场调试","2":"远程调试","3":"固件升级中","4":"作业中","5":"待标定"}
      capacityPercent: 50, // -- droneChargeState.capacityPercent 电池百分比 {"unit_name":"%"}
      configured: true, // -- alternateLandPoint.configured 备降点是否配置  {"0":"未配置","1":"配置"}
    };

    // 判断 checkList.value 内各项内容是否有值 // 如果有更新 baseConfig
    // console.log("checkList.value======>", checkList.value ,baseConfig);
    Object.keys(checkList.value).forEach((key) => {
      if (checkList.value[key] !== undefined) {
        baseConfig[key] = checkList.value[key];
      }
    });

    // console.log("baseConfig======>", checkList.value ,baseConfig);


    const dock = await DeviceApi.postDeviceInfo({ sn: deviceSn.value });
    
    
    let dockDataNow = dock;
    if (dockDataNow.hasOwnProperty("coverState")) {
      safeAssign(dockInfo.value, dock);
    } else {
      console.warn("获取dock信息 不正确", dock);
      return 
    }

    // console.log("dockInfo.value-------------", dockInfo.value);

    const uav = await DeviceApi.postDroneInfo({ sn: uavSn.value });
    // console.log("uav-------------", uav);
    if(uav){
      safeAssign(uavInfo.value, uav);
    }else{
      console.warn("获取uav信息 不正确", uav);
      return 
    }

    // 添加Haversine公式实现
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371e3; // 地球半径（米）
      const φ1 = (lat1 * Math.PI) / 180;
      const φ2 = (lat2 * Math.PI) / 180;
      const Δφ = ((lat2 - lat1) * Math.PI) / 180;
      const Δλ = ((lon2 - lon1) * Math.PI) / 180;

      const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };
    // 处理航线距离 时长
    // console.log("form.taskExecMethod", form.taskExecMethod);
    let planData = {
      distance: 0,
      duration: 0,
      firstCoordinate: [],
    };
    // 添加指点飞行的处理逻辑
    if (form.taskExecMethod == 4) {
      const dockLon = parseFloat(dockInfo.value.longitude);
      const dockLat = parseFloat(dockInfo.value.latitude);
      const targetLon = parseFloat(form.taskPointLongitude);
      const targetLat = parseFloat(form.taskPointLatitude);

      if (!isNaN(dockLon) && !isNaN(dockLat) && !isNaN(targetLon) && !isNaN(targetLat)) {
        dockInfo.value.distance = calculateDistance(
          dockLat,
          dockLon,
          targetLat,
          targetLon
        );
        dockInfo.value.duration = Math.max(0, dockInfo.value.distance / 15 + 120);
      } else {
        console.error("坐标解析错误，无法计算距离和时长");
        dockInfo.value.distance = 0;
        dockInfo.value.duration = 0;
      }
    } else {
      planData = await parseFlightPlan(waylineUrl.value);
      // console.log("获取航线信息 planData: ", planData);
      dockInfo.value.distance = planData.distance;
      dockInfo.value.duration = planData.duration + 120; // 增加120秒 作为起飞降落的时间
    }

    // console.log("dockInfo.value.distance------------", dockInfo.value.distance);
    // 处理电量
    dockInfo.value.capacityPercent = dockInfo.value.droneChargeState?.capacityPercent || 0; // 无人机电量，使用可选链操作符避免空值错误
    dockInfo.value.configured = dockInfo.value.alternateLandPoint.configured || false;

    // 处理雨量
    // dockInfo.value.rainfall = formatRainfall(dockInfo.value.rainfall);
    // dockInfo.value.modeCode = formatModeCode(dockInfo.value.modeCode);

    // 处理环境基本信息
    if (dockInfo.value.hasOwnProperty("coverState")) {
      console.warn("安全检查项配置");
      // 获取机场坐标和航线首点坐标
      dockInfo.value.enforceability = dockInfo.value.distance <= baseConfig.distance ? 1 : 0;

      // 安全检查项配置
      const checkItems = [
        {
          item: "航线可执行性",
          dockField: "enforceability",
          configField: "enforceability",
          compare: (dockVal, configVal) => dockVal === configVal,
          format: (val) => (val ? "符合要求" : "超出范围"),
        },
        {
          item: "航线里程",
          dockField: "distance",
          configField: "distance",
          compare: (dockVal, configVal) => dockVal <= configVal,
          format: (val) => `${val.toFixed(1)}m`,
        },
        {
          item: "执行时长",
          dockField: "duration",
          configField: "duration",
          compare: (dockVal, configVal) => dockVal <= configVal,
          format: (val) => {
            const minutes = Math.floor(val / 60);
            const seconds = Math.floor(val % 60);
            return [minutes && `${minutes}分钟`, seconds && `${seconds}秒`]
              .filter(Boolean)
              .join("");
          },
        },
        {
          item: "风速",
          dockField: "windSpeed",
          configField: "windSpeed",
          compare: (dockVal, configVal) => dockVal <= configVal,
          format: (val) => `${val}m/s`,
        },
        {
          item: "雨量",
          dockField: "rainfall",
          configField: "rainfall",
          compare: (dockVal, configVal) => dockVal <= configVal,
          format: (val) => 
           {
            console.log("val======>", val)
            return { 0: "无雨", 1: "小雨", 2: "中雨", 3: "大雨" }[val] || "未知"
          },
        },
        {
          item: "机场状态",
          dockField: "modeCode",
          configField: "modeCode",
          compare: (dockVal, configVal) => dockVal === configVal || dockVal === "IDLE",
          format: (val) =>
            ({ 0: "空闲中", 1: "现场调试", 2: "远程调试", 3: "固件升级中", 4: "作业中" }[
              val
            ] || "未知"),
        },
        
        {
          item: "无人机电量",
          dockField: "capacityPercent",
          configField: "capacityPercent",
          compare: (dockVal, configVal) => (dockVal || 0) >= configVal,
          format: (val) => `${val ?? 0}%`,
        },

        {
          item: "机场备降点",
          dockField: "configured",
          configField: "configured",
          compare: (dockVal, configVal) => dockVal === configVal,
          format: (val) => (val ? "已配置" : "未配置"),
        },
        {
          item: "无人机是否舱内",
          dockField: "droneInDock",
          configField: "droneInDock",
          compare: (dockVal, configVal) => dockVal === configVal ,
          format: (val) => val ? "是" : "否",
        },
      ];
      
      console.log("checkItems=======>", checkItems.length, checkItems);

      // 生成动态检查结果
      safetyChecks.value = checkItems.map((item) => {
        try {
          const dockVal = item.dockField.includes(".")
            ? item.dockField.split(".").reduce((obj, key) => obj?.[key], dockInfo.value)
            : dockInfo.value[item.dockField];
          const configVal = baseConfig[item.configField];
          const isPass = item.compare(dockVal, configVal);
          console.log("safetyChecks item.item======>", item.item, 'dockVal',dockVal, 'configVal',configVal, 'isPass',isPass);
          return {
            icon: `el-icon-${isPass ? "success" : "error"}`,
            item: item.item,
            value: item.format?.(dockVal) || dockVal,
            limit: item.format?.(configVal) || configVal,
            result: isPass ? "通过" : "未通过",
          };
        } catch (e) {
          return {
            icon: "el-icon-warning",
            item: item.item,
            value: "数据异常",
            limit: "--",
            result: "检查失败",
          };
        }
      });
    }else{
      console.warn("无机场信息");
    }

    // console.log('uav-------------', JSON.parse(uav.data), uavInfo.value)
  } finally {
    tableLoading.value = false; // 数据加载完成，隐藏loading
  }
};

const handleStep1Change = () => {
  if (form.taskExecMethod == 4 && (!form.taskPointLongitude || !form.taskPointLatitude)) {
    ElMessage.warning("请选择目标位置");
    return;
  }
  if (form.taskExecMethod == 1 && !selectedPlan.value) {
    ElMessage.warning("请选择航线");
    return;
  }
  currentStep.value = 2;
  getDeiveInfo();
};

const handleRowClick = (row: any) => {
  console.log("handleRowClick=======>", row);
  deviceSn.value = row.deviceSn;
  deviceId.value = row.id;
  uavSn.value = row.childSn;
  taskRegion.value = row.belongingProject;
};

const waylineUrl = ref("");
const handleRowClick1 = (row: any) => {
  console.log(row);
  selectedPlan.value = row.id;
  waylineUrl.value = baseUrl.value + row.url;
};

const showDialog = ref(false);
const currentStep = ref(0);
const deviceSn = ref("");
const deviceId = ref("");
const uavSn = ref("");
const taskRegion = ref("");
const selectedPlan = ref("");
const tableLoading = ref(false); // 表格loading状态

const allPassed = computed(() => {
  return safetyChecks.value.every((item) => item.result === "通过");
});

const baseUrl = ref("");

const currentRow = ref();
const handleCurrentChange = (val: any) => {
  console.log("handleCurrentChange", val);
  currentRow.value = val;
};
const singleTableRef = ref<TableInstance>(); //表格 Ref
const setCurrent = (row: any) => {
  console.log("setCurrent", singleTableRef.value, row);
  nextTick(() => {
    if (singleTableRef.value) {
      singleTableRef.value.setCurrentRow(row);
    } else {
      console.error("singleTableRef未绑定到el-table实例");
    }
  });
};
const initForm = async () => {
  form.taskName = ""; // 任务名称
  form.taskType = 2; // 任务来源 内部发布
  form.taskResource = 5; // 任务来源 内部发布
  form.taskRegion = ""; // 任务区域
  form.taskDesc = ""; // 任务描述
  form.taskExecMethod = 1; //  1 立即执行
  form.deviceSn = ""; // 设备sn
  form.deviceName = ""; // 设备sn
  form.taskPeriods = []; //
  form.flightPlan = ""; // 航线id
  form.deviceId = ""; // 无人机id
  form.taskPointLongitude = undefined; // 经度
  form.taskPointLatitude = undefined; // 纬度
};

const openDialog = async (row) => {
  await getCheckList();
  await initForm();
  showDialog.value = true;
  console.log("row =========>", row);
  if (row && row.deviceSn) {
    deviceSn.value = row.deviceSn;
    deviceId.value = row.id;
    uavSn.value = row.childSn;
    taskRegion.value = row.belongingProject;
    form.deviceName = row.deviceName;
    // queryParams.deviceSn = row.deviceSn
  }

  currentStep.value = 1;
  selectedPlan.value = "";
  const data = await ConfigApi.getConfigKey("minio");
  console.log("data", data);
  if (data && data.length > 0) {
    baseUrl.value = data;
    localStorage.setItem("baseUrl", baseUrl.value);
  }

  await getDeviceList();
  
  queryParams.deviceSn = row.deviceSn;

  await getWaylineList();
  if (row && row.deviceSn && currentStep.value == 0) {
    // 添加当前行高亮
    const newRow = deviceOptions.value.find((item) => item.deviceSn === row.deviceSn);
    if (row.deviceSn) {
      setCurrent(newRow);
    } else {
      deviceSn.value = "";
      uavSn.value = "";
      taskRegion.value = "";
    }
  }
};

const closeDialog = () => {
  showDialog.value = false;
};

const getDeviceList = async () => {
  try {
    const data = await DeviceApi.getDeviceList();
    deviceOptions.value = data.map((item: any) => ({
      ...item,
      value: item.id,
      label: item.deviceName, // + ':' + item.deviceSn,
      picUrl: item.picUrl ? `${baseUrl.value}${item.picUrl}` : null,
      recommend: item.deviceSn === "8UUXN2R00A01HY" ? true : false,
    }));
    console.log("deviceOptions", deviceOptions.value);
  } finally {
  }
};
// 航线列表数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 100,
  name: undefined,
  waylineId: undefined,
  droneModelKey: undefined,
  payloadModelKeys: undefined,
  workspaceId: undefined,
  sign: undefined,
  favorited: undefined,
  templateTypes: undefined,
  objectKey: undefined,
  userName: undefined,
  deviceSn: undefined,
  createTime: [],
});
/** 查询列表 */
const getWaylineList = async () => {
  try {
    const data = await WaylineFileApi.getWaylineFilePage(queryParams);
    flightPlans.value = data.list;
  } finally {
  }
};

// 添加响应式坐标
const selectedCoord = ref<number[]>([]);
const mapPicker = ref();

watch(
  () => selectedCoord,
  (val) => {
    if (val && Array.isArray(val.value)) {
      if (val.value.length === 2 && !isNaN(val.value[0]) && !isNaN(val.value[1])) {
        form.taskPointLongitude = Number(val.value[0].toFixed(6));
        form.taskPointLatitude = Number(val.value[1].toFixed(6));
      } else {
        form.taskPointLongitude = undefined;
        form.taskPointLatitude = undefined;
      }
    }
  },
  { deep: true }
);

// 为了兼容性，同时提供show方法
const show = (row) => {
  openDialog(row);
};

defineExpose({
  openDialog,
  closeDialog,
  show,
});
</script>

<!-- <style lang="scss">
.el-message--warning {
  font-size: 48px;
  padding: 40px 60px;
  min-width: 800px;
  .el-message__content {
    font-size: 48px;
    line-height: 1.5;
  }
}
</style> -->

<style scoped lang="less">
.taskDialog {
  width: 60% !important;
  max-width: 800px;
  padding: 15px 40px 20px 40px;
  background: rgba(34, 110, 84, 0.95) !important;
  border: 2px solid rgba(255, 255, 255, 0.3) !important;
  border-radius: 20px !important;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 100001;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  
  :deep(.el-loading-spinner .el-loading-text){
    font-size: 16px;
  }
  :deep(.el-form-item) {
    margin-bottom: 20px !important;
    .el-button {
      font-size: 16px;
      margin: 0 10px;
      padding: 12px 24px;
    }
    .dialog__title {
      font-size: 20px;
    }
    .el-form-item__content {
      font-size: 16px;
      color: #ccc;
    }
  }
  :deep(.el-dialog__title) {
    font-weight: bolder;
    font-size: 20px !important;
    margin-bottom: 20px !important;
  }

  :deep(.el-dialog) {
    padding: 30px;
    border-radius: 20px !important;
  }

  :deep(.el-form-item__label) {
    color: white !important;
    font-weight: bolder;
    font-size: 16px !important;
    margin-right: 10px;
  }

  :deep(.dict-tag) .el-tag {
    font-size: 14px !important;
    height: 28px !important;
    min-width: 80px;
  }

  .my-header {
    font-size: 20px;
    line-height: 32px;
    color: #fff;
    margin-bottom: 12px;
    flex-shrink: 0;
  }

  .step-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .step-content {
    flex: 1;
    overflow-y: auto;
    padding-right: 5px;

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 3px;
    }
    &::-webkit-scrollbar-track {
      background: transparent;
    }
  }

  :deep(.el-table) {
    background: transparent;

    .cell {
      line-height: 40px;
    }

    th {
      background: rgba(34, 110, 84, 0.7);
      color: #fff;
      font-size: 16px;
      height: 40px;
    }

    tr {
      background: rgba(255, 255, 255, 0.1);
      height: 40px;
      font-size: 14px;
      color: #fff;

      &:hover {
        color: #000;
        background: rgba(34, 110, 84, 0.6) !important;
        .el-radio__label {
          color: #000;
        }
        .is-checked .el-radio__label {
          color: #000;
        }
      }
    }
  }
  :deep(.current-row) {
    .cell {
      color: #000 !important;
    }
    .el-radio__label {
      color: #000;
    }
    .el-radio__label {
      color: #000 !important;
    }
    .check-pass {
      color: #000 !important;
    }
  }

  :deep(.el-radio) {
    .el-radio__input.is-checked + .el-radio__label {
      color: #fff;
    }

    .el-radio__input.is-checked .el-radio__inner {
      background: #fff;
    }

    --el-radio-font-size: 14px;
    color: #fff;

    &__inner {
      width: 16px;
      height: 16px;
      border-color: rgba(255, 255, 255, 0.5);

      &::after {
        width: 8px;
        height: 8px;
        background: rgba(34, 110, 84, 0.6);
      }
    }
  }

  .dialog-footer {
    padding: 20px 0;
    text-align: center;
    flex-shrink: 0;

    .el-button {
      font-size: 16px;
      margin: 0 10px;
      padding: 12px 24px;
    }
  }

  .status-tip {
    font-size: 18px;
    font-weight: bold;
    padding: 20px 0;
    text-align: center;

    &.success {
      color: #1296db;
    }

    &.warning {
      color: #e6a23c;
    }
  }
}
</style>

<style scoped lang="less">
// 在样式部分添加
.check-pass {
  color: white;
}

.check-fail {
  color: #ff4d4f;
}
</style>
