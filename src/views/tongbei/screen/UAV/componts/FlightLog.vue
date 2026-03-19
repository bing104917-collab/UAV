<template>
  <div class="flightLog">
    <TitleBar title="任务日志" />
    <div class="info" style="margin-top: 40px">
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
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import TitleBar from "./TitleBar.vue";
import { DeviceApi } from "@/api/tongbei/device";
import { MoreFilled, Loading } from "@element-plus/icons-vue";
import type { TimelineItemProps } from "element-plus";
import { DICT_TYPE, getDictLabel, getDictObj, getIntDictOptions } from "@/utils/dict";
import { formatDate } from "@/utils/formatTime";
import EventBus from "@/event-bus";
defineOptions({ name: "FlightLog" });
interface ActivityType extends Partial<TimelineItemProps> {
  content: string;
}

const activities = ref([]);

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
  if (
    props.detailsData.taskStatus == 2 ||
    (props.detailsData.waylineEndTime &&
      (props.detailsData.taskStatus == 3 ||
        props.detailsData.taskStatus == 4 ||
        props.detailsData.taskStatus == 5))
  ) {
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
  () => props.detailsData?.deviceDO?.childSn,
  (newUrl, oldUrl) => {
    if (newUrl && newUrl !== oldUrl) {
      activities.value = [];
      getLogs();
    }
  }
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
});
</script>

<style scoped lang="less">
.flightLog {
  width: 100%;
  height: 100%;
  padding: 0 40px;
  background: #081418;
  color: #fff;
  font-size: 48px;
  border-radius: 18px;
  position: relative;
  overflow: hidden;

  .info {
    font-size: 42px;
    margin-bottom: 40px;

    .title {
      color: rgba(235, 255, 253, 0.6);
      // font-weight: bold;
    }

    .content {
      color: #fff;
      margin-left: 20px;
    }
  }

  // border: 4px solid rgba(30, 78, 89, 0.3);
}

.my-timeline-item {
  font-size: 42px;
  color: #fff;

  .active {
    color: #4ade80;
  }
}

/deep/ .my-timeline-item {
  .el-timeline-item__timestamp {
    font-size: 42px !important;
    color: rgba(235, 255, 253, 0.6);
  }

  .el-timeline-item__content {
    color: rgba(235, 255, 253, 0.95);
  }

  .el-timeline-item__node--normal {
    background-color: #fff;
    border-color: #fff;
    height: 26px !important;
    width: 26px !important;
  }

  .el-timeline-item__node--primary {
    background-color: #e8c88c;
    border-color: #e8c88c;
  }

  .el-timeline-item__wrapper {
    padding-left: 60px;

    .el-timeline-item__timestamp {
      margin-bottom: 10px;
    }
  }

  .el-timeline-item__tail {
    border-left: 4px solid var(--el-timeline-node-color);
    left: 10px;
  }

  .is-loading {
    margin-left: 20px;
    top: 6px;
  }

  .is-active {
    color: #e8c88c;
  }
}
</style>
