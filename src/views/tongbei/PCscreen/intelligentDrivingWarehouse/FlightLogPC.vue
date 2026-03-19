<template>
  <div class="flightLog">
    <TitleBarPC title="任务日志" />
    <div class="info">
      <span class="title">任务名称：</span
      ><span class="content">{{ props.detailsData.taskName || "-" }}</span>
    </div>
    <div class="info">
      <span class="title">任务来源：</span
      ><span class="content">
        {{ getDictLabel(DICT_TYPE.TASK_RESOURCE, props.detailsData.taskResource) }}
      </span>
    </div>
    <div class="info">
      <span class="title">任务描述：</span
      ><span class="content">{{ props.detailsData.taskDesc || "-" }}</span>
    </div>

    <div v-if="props.detailsData.taskExecMethod != 4" class="info">
      <span class="title">航线名称：</span
      ><span class="content">{{ props.detailsData.kmzName || "-" }}</span>
    </div>

    <div v-if="props.detailsData.taskExecMethod == 4" class="info">
      <span class="title">目标点：</span
      ><span class="content"
        >{{ props.detailsData.taskPointLongitude }} ,{{
          props.detailsData.taskPointLatitude
        }}
      </span>
    </div>

    <!-- <div class="info">
      <span class="title">飞行总时间：</span><span class="content">12分20秒</span>
    </div>
    <div class="info">
      <span class="title">飞行总里程：</span><span class="content">2303.6m</span>
    </div> -->

    <el-timeline
      v-if="activities.length > 0"
      style="max-width: 1600px; max-height: 1200px; overflow-y: auto"
    >
      <el-timeline-item
        class="my-timeline-item"
        v-for="(activity, index) in activities"
        :key="index"
        :icon="activity.icon"
        :type="activity.type"
        placement="top"
        :color="activity.color"
        :size="activity.size"
        :hollow="activity.hollow"
        :timestamp="activity.timestamp"
      >
        <span :class="{ 'is-active': index == 0 }">{{ activity.content }}</span>
        <el-icon
          v-if="
            index == 0 && activity.content != '航线结束' && activity.content != '自动降落'
          "
          class="is-loading"
        >
          <Loading />
        </el-icon>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import { useRouter } from "vue-router";
import TitleBarPC from "./TitleBarPC.vue";
import { DeviceApi } from "@/api/tongbei/device";
import { MoreFilled, Loading } from "@element-plus/icons-vue";
import type { TimelineItemProps } from "element-plus";
import { DICT_TYPE, getDictLabel, getDictObj, getIntDictOptions } from "@/utils/dict";
import { formatDate } from "@/utils/formatTime";
import EventBus from "@/event-bus";
defineOptions({ name: "FlightLogPC" });
interface ActivityType extends Partial<TimelineItemProps> {
  content: string;
  timestamp?: string;
  icon?: any;
  type?: "success" | "warning" | "info" | "primary" | "danger";
  color?: string;
  size?: "normal" | "large";
  hollow?: boolean;
  status?: string;
  percent?: number;
}

const activities = ref<ActivityType[]>([]);

// 定义接收的 props 参数
const props = defineProps({
  kmzUrl: {
    type: String,
    default: "", //
  },
  detailsData: {
    type: Object,
    default: () => {
      return {
        id: "",
        taskName: "",
        taskDesc: "",
        taskResource: "",
        kmzName: "",
        taskExecMethod: "",
        deviceDO: {
          childSn: "",
        },
        createTime: "",
        waylineEndTime: "",
      };
    },
  },
});

const getLogs = async () => {
  // 确保任务数据存在且有设备SN
  if (props.detailsData && props.detailsData.deviceDO && props.detailsData.deviceDO.childSn) {
    try {
      let data = {
        sn: props.detailsData.deviceDO.childSn,
        startTime: props.detailsData.createTime,
        endTime: modeCode.value !== "WORKING" ? props.detailsData.waylineEndTime : "", //  判断机场状态
        url:
          props.detailsData.taskExecMethod != 4
            ? "getFlightTaskProgreBySn"
            : "getGuideFlightTaskProgreBySn",
      };
      const res = await DeviceApi.getFlightTaskProgreBySn(data).catch((error) => {
        console.error("API调用失败:", error);
        // 统一错误处理逻辑
        throw new Error(`任务进度获取失败: ${error.message}`);
      });

      processLogs(res);
    } catch (error) {
      console.log(error);
    }
  }
};

// 定时器引用
const logTimer = ref<NodeJS.Timeout | null>(null);

// 启动日志刷新定时器
const startLogTimer = () => {
  // 先清除可能存在的定时器
  if (logTimer.value) {
    clearInterval(logTimer.value);
  }
  // 立即获取一次日志
  getLogs();
  // 设置定时器，每5秒刷新一次日志
  logTimer.value = setInterval(getLogs, 5000);
};

// 清除日志刷新定时器
const clearLogTimer = () => {
  if (logTimer.value) {
    clearInterval(logTimer.value);
    logTimer.value = null;
  }
};
// 加工日志数据
const processLogs = (logs: any) => {
  if (logs.length > 0) {
    activities.value = logs.map((item: any) => {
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
        timestamp: formatDate(item.createTime),
        type: item.currentStepMessage === "任务准备中" ? "warning" : "info",
        status: item.status,
      };
    });
    activities.value[activities.value.length - 1].type = "primary";
    activities.value[activities.value.length - 1].icon = Loading;

    activities.value.reverse();

    // console.log("任务日志", activities.value);

    activities.value.forEach((item: any) => {
      if (item.status == "OK" || item.currentStepMessage == "航线结束") {
        EventBus.emit("return-home", true);
      }
    });
  }
};

// 添加监听逻辑
watch(
  () => props.detailsData?.id,
  (newId, oldId) => {
    if (newId) {
      activities.value = [];
      startLogTimer(); // 启动或重启日志定时器
    } else {
      clearLogTimer(); // 无任务ID时清除定时器
    }
  },
  { immediate: true }
);

const setDockInfo = (payload: any) => {
  if (payload) {
    dockInfo.value = payload.dockInfo;
    if (payload.dockInfo.modeCode) {
      modeCode.value = payload.dockInfo.modeCode;
    }
  }
};

const dockInfo = ref({ dockInfo: {}, uavInfo: {} });

const modeCode = ref("");

// 历史轨迹
const setHistoryLog = (payload: any) => {
  if (payload && payload.length > 0) {
    processLogs(payload);
  }
};

onMounted(() => {
  EventBus.on("dockInfo", setDockInfo);
  EventBus.on("historyLog", setHistoryLog);
});

onUnmounted(() => {
  EventBus.off("dockInfo");
  EventBus.off("historyLog", setHistoryLog);
  clearLogTimer(); // 组件卸载时清除定时器
});
</script>

<style scoped lang="less">
.flightLog {
  width: 100%;
  height: 100%;
  padding: 0 12px;
  background: #081418;
  color: #fff;
  font-size: 14px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .info {
    font-size: 13px;
    margin-bottom: 12px;
    display: flex;
    align-items: flex-start;

    .title {
      color: rgba(255, 255, 255, 0.6);
      flex-shrink: 0;
      width: 70px;
    }

    .content {
      color: #fff;
      margin-left: 8px;
      word-break: break-all;
    }
  }
}

.el-timeline {
  flex: 1;
  overflow-y: auto;
  padding: 10px 5px;
  margin-top: 10px;

  /* 自定义滚动条 */
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
  }

  :deep(.el-timeline-item__node) {
    background-color: #73aba1 !important;
  }
  
  :deep(.el-timeline-item__tail) {
    top: 12px !important;
    height: calc(100% - 12px) !important;
  }
  
  :deep(.el-timeline-item__timestamp) {
    color: rgba(255, 255, 255, 0.5) !important;
    font-size: 12px !important;
  }
  
  :deep(.el-timeline-item__content) {
    color: #fff !important;
    font-size: 13px !important;
    
    span {
      font-size: 13px !important;
      &.is-active {
        color: #73aba1;
        font-weight: bold;
      }
    }
  }
}

.my-timeline-item {
  padding-bottom: 15px;
}
</style>
