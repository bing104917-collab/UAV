<template>
  <div class="min-h-screen">
    <!-- 全局加载状态 -->
    <div v-if="loading" class="fixed inset-0 z-50 flex items-center justify-center bg-white">
      <div class="flex flex-col items-center">
        <el-icon :size="48" class="text-blue-500 animate-spin mb-4">
          <Loading />
        </el-icon>
        <p class="text-lg text-gray-600">报告加载中...</p>
      </div>
    </div>
    
    <!-- 页面内容 -->
    <div v-else class="task-details-container">
    <!-- 顶部状态栏 -->
    <div class="  mb-6">
      <h2 class="text-2xl font-bold mt-4 mb-8 text-center">
        {{ detailsData.taskName }} - 图斑核查报告
      </h2>
      <!-- {{detailsData}} -->
      <!-- 任务概要 -->
      <el-descriptions :column="4" direction="vertical" border class="mt-4">
        <el-descriptions-item label="任务名称">{{ detailsData.taskName }}</el-descriptions-item>
        <el-descriptions-item label="任务来源">
          {{ getDictLabel(DICT_TYPE.TASK_RESOURCE, detailsData.taskResource) }}
        </el-descriptions-item>
        <el-descriptions-item label="任务区域">
          {{ getDictLabel(DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT, detailsData.taskRegion) }}
        </el-descriptions-item>
        <el-descriptions-item label="任务目标经纬度" v-if="detailsData.taskExecMethod == 4">
          {{ detailsData.taskPointLongitude }} ,{{ detailsData.taskPointLatitude }}
        </el-descriptions-item>

        <el-descriptions-item label="任务类型">
          {{ getDictLabel(DICT_TYPE.TASK_TYPE, detailsData.taskType) }}
        </el-descriptions-item>
        <el-descriptions-item label="任务时间">{{ formatDate(detailsData.beginTime) }}</el-descriptions-item>
        <el-descriptions-item label="任务执行时长">{{ taskDuration() }}</el-descriptions-item>
        <el-descriptions-item label="任务执行距离">
          {{ formatDistance(detailsData.distance) }}
        </el-descriptions-item>
        <el-descriptions-item label="审核结果" >
          {{ getDictLabel(DICT_TYPE.AUDIT_STATUS, detailsData.auditStatus) }}
        </el-descriptions-item>
        <el-descriptions-item label="任务描述"  :span="4">
         <span class="text-black-500 font-bold text-lg"> {{ detailsData.taskDesc }} </span>
        </el-descriptions-item>

        <el-descriptions-item label="结论"  :span="4">
         <span class="text-black-500 font-bold text-lg">  {{ detailsData.auditRemarks }} </span>
        </el-descriptions-item>

        <el-descriptions-item v-if="detailsData.file && detailsData.file.length > 0" label="任务附件" :span="3">
          <div class="flex gap-4 flex-justify-center">
            <el-image
              v-for="item in detailsData.file"
              :key="item"
              class="w-48 h-32 object-cover"
              lazy
              :src="item"
              :preview-src-list="[item]"
              preview-teleported
              fit="cover"
            />
          </div>
        </el-descriptions-item>
        <!-- <el-descriptions-item label="填报附件" v-if="detailsData.taskStatus == 4" :span="5">
          <div class="flex gap-4 flex-justify-center">
            <el-image
              v-for="item in detailsData.file2"
              :key="item"
              class="w-48 h-32 object-cover"
              lazy
              :src="item"
              :preview-src-list="[item]"
              preview-teleported
              fit="cover"
            />
          </div>
        </el-descriptions-item> -->
      </el-descriptions>
    </div>


    <div class="grid grid-cols-5 gap-4 mb-4">
      <div class="col-span-5 space-y-4">
        <div class=" ">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-md font-medium">佐证材料</h3>
          </div>
         
          <div class="relative w-full overflow-hidden mb-4">
             <h4 class="text-md font-medium mb-2">收费耕地套合图</h4>
            <div  class="relative w-full h-[546px]">
             
              <div class="absolute inset-0" id="zhengsheBox" >
                <zhengshe :mapData="detailsData.imageInfoVo" :controlVisible="false" class="relative w-full h-[546px]" />
              </div>
            </div>
          </div>

          <h4 class="text-md font-medium mb-2">附件</h4>
          <div v-for="(item, index) in detailsData.file2" :key="index" class="flex flex-row mb-4" >
            <!-- <span >{{index+1}} </span> -->
            <div class="snapshot-image-container w-full">
              <div class="image-wrapper h-full">
                <el-image
                  :key="item"
                  class="object-cover"
                  lazy
                  :src="item"
                  :preview-src-list="[item]"
                  preview-teleported
                  fit="cover"
                />
               
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
      </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, reactive, nextTick, computed } from "vue";
import { useRoute } from "vue-router";
import {
  VideoPlay,
  VideoPause,
  Download,
  VideoCamera,
  Camera,
  FullScreen,
  Edit,
  Upload,
  Check,
  ArrowLeftBold,
  ArrowRightBold,
  DocumentCopy,
} from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import * as echarts from "echarts";
import { TaskDetailApi, TaskDetailVO } from "@/api/tongbei/taskdetail";
import { DeviceApi, DeviceListVO } from "@/api/tongbei/device";
import { formatDate, dateFormatter } from "@/utils/formatTime";
import { DICT_TYPE, getDictLabel, getDictObj, getIntDictOptions } from "@/utils/dict";
import * as ConfigApi from "@/api/infra/config";
import zhengshe from "@/views/tongbei/task/components/zhengshe.vue";


// 定义接口
interface LogItem {
  content: string;
  percent: number;
  time: string;
  type: string;
}

interface WarningItem {
  warningType: string;
  warningTarget: string;
  warningCount: number;
}

interface TemperaturePoint {
  temperature: number;
  x: number;
  y: number;
}

interface IrMeteringData {
  max_temperature_point: TemperaturePoint;
  min_temperature_point: TemperaturePoint;
}

interface WarningListData {
  photoUrl?: string;
  videoUrl?: string;
  createTime: string;
  warningType: string;
  irTemp?: number;
  longitude?: string;
  latitude?: string;
  jsonData: IrMeteringData;
  locationUrl?: string;
  warningName?: string;
}

interface DeviceData {
  deviceSn?: string;
  childSn?: string;
}
import { useIcon } from "@/hooks/web/useIcon";
import { Loading } from '@element-plus/icons-vue';

const router = useRouter(); // 路由
const formLoading = ref(false);
const statusLoading = ref(false); // 状态更新加载状态
const formType = ref(""); // 表单的类型：create - 新增；update - 修改
const detailsData = ref({
  id: undefined,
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
  taskExecDate: undefined,
  taskExecTime: undefined,
  taskExecFrequency: undefined,
  flightPlan: undefined,
  deviceId: undefined,
  taskInspectionMethod: undefined,
  file2: undefined,
  createTime: undefined,
  waylineEndTime: undefined,
  deviceDO: {
    childSn: undefined,
  },
  file: undefined,
  auditStatus: undefined,
  auditRemarks: undefined,
  beginTime: undefined,
  distance: undefined,
  central:[],
  shpJson:{},
  imageInfoVo:{
    centralPoint:{},
    eventVo:{},
    yawDeg:0,
    xbEvent:undefined,
    imageUrl:'',
    shpJson:{},
    central:[]
  }
});
const formRef = ref(); // 表单
const formData = ref({
  id: undefined,
  file2: undefined,
  taskStatus: undefined,
  auditStatus: 1,
  auditRemarks: undefined,
});

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    file2: undefined,
    taskStatus: undefined,
    auditStatus: 1,
    auditRemarks: undefined,
  };
  formRef.value?.resetFields();
};

const formRules = reactive({
  file2: [{ required: false, message: "多媒体不能为空", trigger: "blur" }],
  auditStatus: [{ required: true, message: "审核结果不能为空", trigger: "blur" }],
  auditRemarks: [{ required: false, message: "案件描述不能为空", trigger: "blur" }],
});

const route = useRoute();
const taskId = ref(route.query.id as any);
const jobId = ref(route.query.jobId as string);
const dockSn = ref(route.query.deviceSn as string);
const uavSn = ref(route.query.uavSn as string);
const minioUrl = ref(localStorage.getItem("minioUrl"));

const footBottomShow = ref(false);
/** 重置detials */
const resetDetailsData = () => {
  detailsData.value = {
    id: undefined,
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
    taskExecDate: undefined,
    taskExecTime: undefined,
    taskExecFrequency: undefined,
    flightPlan: undefined,
    deviceId: undefined,
    taskInspectionMethod: undefined,
    file2: undefined,
    createTime: undefined,
    waylineEndTime: undefined,
    deviceDO: {
      childSn: undefined,
    },
    file: undefined,
    auditStatus: undefined,
    auditRemarks: undefined,
    beginTime: undefined,
    distance: undefined,
  };
};
/**  详情操作 */
defineOptions({ name: "TaskDetails" });



const activities = ref([]);

// 飞行日志
const getLogs = async () => {
  try {
    let data = {
      sn: detailsData.value.deviceDO.childSn,
      startTime: detailsData.value.createTime,
      endTime: detailsData.value.waylineEndTime || "",
      url:
        detailsData.value.taskExecMethod != 4
          ? "getFlightTaskProgreBySn"
          : "getGuideFlightTaskProgreBySn",
    };
    let res = [];
    res = await DeviceApi.getFlightTaskProgreBySn(data).catch((error) => {
      console.error("API调用失败:", error);
      // 统一错误处理逻辑
      throw new Error(`任务进度获取失败: ${error.message}`);
    });

    console.log("任务进度获取成功:", res);

    if (res.length > 0) {
      activities.value = res.map((item: any) => {
        return {
          content:
            item.currentStepMessage ===
            "触发开始命令，飞行器触发读航线等逻辑，还未开始任务，处于准备状态"
              ? "无人机起飞，进入预备航点"
              : item.currentStepMessage === "任务准备中"
              ? "系统准备中：正在加载航线数据"
              : item.currentStepMessage === "进入航线,到第一个航点"
              ? "进入航线"
              : item.currentStepMessage === "航线执行"
              ? `无人机到达第${item.percent == 0 ? 1 : item.percent}个航点`
              : item.currentStepMessage,
          percent: item.percent,
          time: formatDate(item.createTime),
          type: item.currentStepMessage === "任务准备中" ? "warning" : "info",
        };
      });
      // activities.value[activities.value.length - 1].type = 'primary'
      // activities.value[activities.value.length - 1].icon = Loading

      activities.value.reverse();

      // console.log("任务日志", activities.value);

      activities.value.forEach((item) => {
        if (item.content === "航线结束" || item.content === "自动降落") {
          if (timer.value) clearInterval(timer.value);
          console.log("任务结束 关闭任务更新");
        }
      });
    }
  } catch (error) {
    console.log(error);
  }
};

const iotUrl = ref("");

const getIotUrl = async () => {
  const data = await ConfigApi.getConfigKey("minioIot");
  console.log("data", data);
  if (data && data.length > 0) {
    iotUrl.value = data;
    localStorage.setItem("iotUrl", iotUrl.value);
  }
};

// 飞行素材
const images = ref([]);
const mp4Arr = ref([]);
const getPhotoList = async () => {
  try {
    const res = await DeviceApi.getFilesByJobId(jobId.value);
    console.log("res", res);
    if (res.length > 0) {
      images.value = [];
      mp4Arr.value = [];
      // 前台去重
      const uniqueKeys = new Set();
      res.forEach((item: any) => {
        if (item.objectKey.includes(".jpeg")) {
          const fullPath = iotUrl.value + "/tongbei/" + item.objectKey;
          if (!uniqueKeys.has(fullPath)) {
            uniqueKeys.add(fullPath);
            images.value.push(fullPath);
          }
        }
        if (item.objectKey.includes(".mp4")) {
          const fullPath = iotUrl.value + "/tongbei/" + item.objectKey;
          mp4Arr.value.push(fullPath);
        }
      });
      mp4Arr.value = mp4Arr.value.reverse();

      console.log("mp4Arr -----------", mp4Arr.value, mp4Arr.value.length);
    }
  } catch (e) {
    console.log("getPhotoList error", e);
  }
};

const taskDuration = () => {
  if (detailsData.value.waylineEndTime && detailsData.value.beginTime) {
    let start = Number(detailsData.value.beginTime);
    let end = Number(detailsData.value.waylineEndTime);
    console.log("时间戳", start, end);
    // 判断时间戳长度，如果是毫秒级（13位），转换为秒级
    if (detailsData.value.beginTime.toString().length === 13) {
      start = Math.floor(start / 1000);
    }
    if (detailsData.value.waylineEndTime.toString().length === 13) {
      end = Math.floor(end / 1000);
    }

    console.log("时间戳", start.toString().length, end.toString().length);
    
    const diff = end - start; // 时间差（秒）
    console.log("时间差", diff);
    // 将秒转换为时分秒
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;

    // 格式化为 HH:mm:ss
    return [
      hours.toString().padStart(2, "0"),
      minutes.toString().padStart(2, "0"),
      seconds.toString().padStart(2, "0"),
    ].join(":");
  }
  return "-"; // 无结束时间时显示占位符
};

// 距离单位转换函数：默认单位是米，如果超过1000米自动转换为公里，保留2位小数
const formatDistance = (distance) => {
  if (!distance && distance !== 0) return "-";

  const numDistance = Number(distance);
  if (isNaN(numDistance)) return distance;

  if (numDistance >= 1000) {
    return (numDistance / 1000).toFixed(2) + " 公里";
  } else {
    return numDistance.toFixed(2) + " 米";
  }
};

// 保留2位小数的方法
const formatToFixed2 = (value,num=2) => {
  if (value === null || value === undefined) return 0;
  
  const numValue = Number(value);
  if (isNaN(numValue)) return value;
  
  return numValue.toFixed(num);
};

const open = async (id?: any) => {
  console.log("open", id);
  resetDetailsData();
  // 修改时，设置数据
  if (id) {
    try {
      detailsData.value = await TaskDetailApi.getTaskDetail(id);
      console.log("详情数据", detailsData.value);
      dockSn.value = detailsData.value?.deviceDO?.deviceSn || dockSn.value;
      uavSn.value = detailsData.value?.deviceDO?.childSn || uavSn.value;
      if (detailsData.value.file) {
        detailsData.value.file = detailsData.value.file.split(",").map((item: any) => {
          return minioUrl.value + item;
        });
      }
      if (detailsData.value.file2) {
        detailsData.value.file2 = detailsData.value.file2.split(",").map((item: any) => {
          return minioUrl.value + item;
        });
      }

      if(detailsData.value.taskResource == 5 &&  detailsData.value.imageInfoVo?.imageUrl) {
        detailsData.value.imageInfoVo.shpJson = JSON.parse(detailsData.value.shpJson)
        detailsData.value.imageInfoVo.central = JSON.parse(detailsData.value.central)
        
        console.log('detailsData.value.imageInfoVo ====>',detailsData.value.imageInfoVo)
      }

      console.log("detailsData.value.taskStatus  =====>>>", detailsData.value.taskStatus);
      // 如果 任务是进行中 或者 已完成 并且有 完成时间的 显示日志
      // if (detailsData.value.taskStatus !== 1) {
      //   await getLogs();
      // }
    } finally {
    }
  }
};



const videoRef = ref<HTMLVideoElement>();



const timer = ref<NodeJS.Timeout | null>(null);
const loading = ref(true); // 全局加载状态
const uavShow = ref(false); // 无人机显示

onMounted(async () => {
  try {
    loading.value = true; // 开始加载
    await getIotUrl();
    await open(taskId.value);
   
  } catch (error) {
    console.error('数据加载失败:', error);
    ElMessage.error('报告数据加载失败，请刷新页面重试');
  } finally {
    loading.value = false; // 加载完成
  }
});

onUnmounted(() => {
  // if (timer.value) clearInterval(timer.value);
});



// 当前选中的索引
const fullScreen = ref(false);
const previewIndex = ref(-1);













</script>

<style scoped lang="less">
@media not print {
  .task-details-container {
    /* padding-bottom: 182px; */
    max-width: 210mm;
    margin: 0 auto;
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.1); 
    padding: 20px;
  }
}

/* 打印时恢复全屏显示 */
@media print {
  .task-details-container {
    max-width: none;
    box-shadow: none;
    padding: 0;
  }
  
  /* 去掉页脚网址 */
  @page {
    margin: 1cm;
    size: A4;
    /* 隐藏默认的页眉页脚 */
    @top-center { content: none !important; }
    @top-right { content: none !important; }
    @bottom-center { content: none !important; }
    @bottom-right { content: none !important; }
  }
  
  /* 进一步确保浏览器不显示页眉页脚 */
  body {
    margin: 0;
    padding: 0;
  }
  
  /* 隐藏不需要打印的元素 */
  .footer-form {
    display: none !important;
  }
  
  /* 确保没有其他元素干扰打印 */
  * {
    -webkit-print-color-adjust: exact;
    color-adjust: exact;
  }
}

/* 调整el-descriptions组件内的文字大小为12px - 使用高优先级选择器 */
.task-details-container .el-descriptions {
  font-size: 12px !important;
}

.task-details-container .el-descriptions * {
  font-size: 12px !important;
}

.task-details-container .el-descriptions__body .el-descriptions__table .el-descriptions__cell {
  font-size: 12px !important;
}

.task-details-container .el-descriptions .el-descriptions-item {
  font-size: 12px !important;
}

.task-details-container .el-descriptions .el-descriptions-item__label {
  font-size: 12px !important;
}

.task-details-container .el-descriptions .el-descriptions-item__content {
  font-size: 12px !important;
}

/* 调整表格字体大小 */
.el-table--default {
  font-size: 12px !important;
}
.el-table {
  --el-table-border-color: #f0f0f0;
  --el-table-header-bg-color: #f8fafc;
}

.footer-form {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  padding: 16px;
  background: white;
  border-top: 1px solid #e5e7eb;
  box-shadow: 0 -4px 6px -1px rgb(0 0 0 / 10%);
}

.footer-form-inner {
  position: relative;
  padding: 16px 24px;
}

.el-form {
  width: calc(100% - 160px);
}

.el-form-item {
  width: 100% !important;
}

.el-form-item__content {
  width: 100%;
}

.footer-form-inner > div > .flex.items-start {
  position: static;
}

.footer-form-inner .el-form {
  margin-right: 160px;
}

.footer-form-inner .flex.items-start.space-x-2 {
  position: absolute;
  top: 24px;
  right: 24px;
  flex-direction: column;
  gap: 12px;
}

.footer-form {
  border-radius: 8px 8px 0 0;
  box-shadow: 0 -4px 12px rgb(0 0 0 / 8%);
}

.footer-form-inner {
  max-width: 1440px;
  padding: 0 16px;
  margin: 0 auto;
}

.fullscreen-preview {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  background: rgb(0 0 0 / 80%);
  align-items: center;
  justify-content: center;

  .preview-image {
    max-width: 90%;
    max-height: 90%;
    min-width: 800px;
    object-fit: contain;
  }
}

.close-button {
  position: fixed;
  top: 40px;
  right: 40px;
  z-index: 99999;
  width: 100px;
  height: 100px;
  font-size: 80px;
  line-height: 96px;
  color: white;
  cursor: pointer;
  background: rgb(0 0 0 / 50%);
  border: 2px solid rgb(255 255 255 / 20%);
  border-radius: 50%;
  box-shadow: 0 4px 20px rgb(0 0 0 / 20%);
  transition: all 0.3s;

  &:hover {
    background: rgb(0 0 0 / 50%);
    transform: scale(1.1);
  }
}

.task-details-container {
  /* padding-bottom: 182px; */
}

.el-table {
  --el-table-border-color: #f0f0f0;
  --el-table-header-bg-color: #f8fafc;
}

/* 告警快照弹窗样式 */
.snapshot-image-container {
  
  margin-bottom: 20px;
}

.image-wrapper {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 75%; /* 4:3 图片比例 */
  overflow: hidden;
  border-radius: 4px;
}

.snapshot-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.temperature-overlay {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  width: 100%;
  height: 100%;
  padding: 10px;
  background: rgb(0 0 0 / 30%);
  align-items: flex-end;
  justify-content: center;
}

.temperature-info {
  padding: 8px 12px;
  font-size: 12px;
  color: #333;
  background: rgb(255 255 255 / 90%);
  border-radius: 4px;
}

.temperature-info div {
  margin: 2px 0;
}

.navigation-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  gap: 15px;
}

.navigation-left {
  display: flex;
  align-items: center;
}

.navigation-center {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
}

.page-info {
  font-size: 14px;
  color: #666;
}

.warning-details {
}

.detail-item {
  display: flex;
  margin-bottom: 8px;
  align-items: center;
}

.detail-item .label {
  width: 80px;
  font-weight: 500;
  color: #666;
}

.detail-item .value {
  display: flex;
  color: #333;
  flex: 1;
  align-items: center;
  gap: 8px;
}

/* 使表格行可点击 */
.el-table__row {
  cursor: pointer;
}

.cursor-pointer {
  cursor: pointer;
}

.footer-form {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  padding: 16px;
  background: white;
  border-top: 1px solid #e5e7eb;
  box-shadow: 0 -4px 6px -1px rgb(0 0 0 / 10%);
}

.footer-form-inner {
  position: relative;
  padding: 16px 24px;
}

.el-form {
  width: calc(100% - 160px);
}

.el-form-item {
  width: 100% !important;
}

.el-form-item__content {
  width: 100%;
}

.footer-form-inner > div > .flex.items-start {
  position: static;
}

.footer-form-inner .el-form {
  margin-right: 160px;
}

.footer-form-inner .flex.items-start.space-x-2 {
  position: absolute;
  top: 24px;
  right: 24px;
  flex-direction: column;
  gap: 12px;
}

.footer-form {
  border-radius: 8px 8px 0 0;
  box-shadow: 0 -4px 12px rgb(0 0 0 / 8%);
}

.footer-form-inner {
  max-width: 1440px;
  padding: 0 16px;
  margin: 0 auto;
}

.fullscreen-preview {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  background: rgb(0 0 0 / 80%);
  align-items: center;
  justify-content: center;

  .preview-image {
    max-width: 90%;
    max-height: 90%;
    min-width: 800px;
    object-fit: contain;
  }
}

.close-button {
  position: fixed;
  top: 40px;
  right: 40px;
  z-index: 99999;
  width: 100px;
  height: 100px;
  font-size: 80px;
  line-height: 96px;
  color: white;
  cursor: pointer;
  background: rgb(0 0 0 / 50%);
  border: 2px solid rgb(255 255 255 / 20%);
  border-radius: 50%;
  box-shadow: 0 4px 20px rgb(0 0 0 / 20%);
  transition: all 0.3s;

  &:hover {
    background: rgb(0 0 0 / 50%);
    transform: scale(1.1);
  }
}

.ir-container {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 105;
  width: 100%;
  height: 100%;
}

.ir-item {
  display: flex;
  align-items: center;
  gap: 5px;
  border-radius: 20px;
}

.ir-item-top {
  position: absolute;
  top: 0;
  left: 0;
  padding: 5px 10px;
  color: white;
  border-radius: 10px;
}

.ir-item-bottom {
  position: absolute;
  top: 0;
  left: 0;
  padding: 5px 10px;
  color: white;
  border-radius: 10px;
}

.ir-label {
  margin-bottom: 5px;
  font-size: 14px;
}

.ir-value {
  font-size: 14px;
  font-weight: bold;
}

// 温度圆形样式
.temp-circle {
  display: flex;
  width: 14px;
  height: 14px;
  font-size: 12px;
  font-weight: bold;
  text-align: center;
  border: 2px solid white;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
}

.temp-circle-red {
  color: white;
  background-color: red;
}

.temp-circle-blue {
  color: white;
  background-color: #409eff;
}
</style>
