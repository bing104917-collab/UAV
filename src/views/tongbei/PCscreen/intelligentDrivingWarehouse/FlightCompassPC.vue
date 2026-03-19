<template>
  <div class="flight-compass-container">
    <TitleBarPC title="飞控模块" />

    <!-- 罗盘模块 -->
    <div class="title">远程控制</div>
    <div class="remote-control-area mb-[40px]">
      <el-button
        :type="flightController ? 'warning' : 'primary'"
        @click="EventBus.emit('trigger-toggle-control')"
        >{{ flightController ? "取消控制" : "远程控制" }}</el-button
      >
    </div>

    <!-- 直播控制模块 -->
    <div class="live-control-module mb-[40px]">
      <div class="title">直播控制</div>
      <el-radio-group v-model="quality" @change="handleQualityChange" class="mb-4">
        <el-radio-button
          v-for="(label, value, index) in qualityOptions"
          :key="index"
          :label="value"
          >{{ label }}</el-radio-button
        >
      </el-radio-group>
      <el-radio-group v-model="liveType" @change="updateLiveType">
        <el-radio-button
          v-for="(label, value, index) in liveOptions"
          :key="index"
          :label="value"
          >{{ label }}</el-radio-button
        >
      </el-radio-group>
    </div>

    <!-- 负载控制模块 -->
    <div class="payload-control-module mb-[40px]">
      <div class="title">负载控制</div>
      <div class="button-group">
        <el-button type="primary" @click="takePhoto">照相</el-button>
        <el-button
          :type="cameraRecordingType == false ? 'primary' : 'warning'"
          @click="startRecording"
          >{{ cameraRecordingType == false ? "开始录像" : "停止录像" }}</el-button
        >
        <el-button type="primary" @click="toggleMegaphone">喊话</el-button>
      </div>
    </div>

    <LiveBarOnePC v-if="props.uavShow" :live-sn="uavSn" :live-type="'176-0-0'" style="height: 600px" />

    <!-- 底部功能按钮 -->
    <div class="bottom-buttons mb-[40px]">
      <el-button type="primary" @click="returnHome">{{
        returnHomeType ? "取消返航" : "一键返航"
      }}</el-button>
      <el-button type="danger" @click="pauseMission('暂停任务')">{{
        status == 1 ? "暂停任务" : "恢复任务"
      }}</el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted } from "vue";
import { DeviceApi } from "@/api/tongbei/device";
import TitleBarPC from "./TitleBarPC.vue";
import LiveBarOnePC from "./LiveBarOnePC.vue"; // 引入 LiveBar 直播组件
import { useConnectMqtt } from "@/components/g-map/use-connect-mqtt";
import EventBus from '@/event-bus'
import { ElNotification, ElMessage } from "element-plus";

// 定义接收的 props 参数
const props = defineProps({
  dockSn: {
    type: String,
    default: "",
  },
  uavSn: {
    type: String,
    default: "",
  },
  groupId: {
    type: Number,
    default: 2222,
  },
  taskId: {
    type: String,
  },
  uavShow: {
    type: Boolean,
    default: false,
  },
});

// 飞控状态
const flightController = ref(false);

// 连接或断开drc
try {
  useConnectMqtt(true);
} catch (e) {
  console.log(e);
}

const qualityOptions = reactive({
  "0": "自适应",
  "1": "流畅",
  "2": "标清",
  "3": "高清",
  "4": "超清",
});

const liveOptions = reactive({
  wide: "广角",
  zoom: "变焦",
  ir: "红外",
});

// 直播控制
const quality = ref("0");
const liveType = ref("wide");
const payloadIndex = ref("99-0-0");
const payloadVideoId = ref("");

// 拍照
const takePhoto = async () => {
  try {
    if (payLoadAuthority.value == false) {
      await getPayloadAuthority();
    }
    const res = await DeviceApi.getCameraPhotoTake({
      dockSn: props.dockSn,
      cmd: "camera_photo_take",
      data: {
        payloadIndex: payloadIndex.value,
      },
    });
    ElMessage.success("拍照成功");
  } catch (e) {
    console.log("takePhoto error", e);
  }
};

const cameraRecordingType = ref(false);

const startRecording = async () => {
  try {
    if (payLoadAuthority.value == false) {
      await getPayloadAuthority();
    }

    const shouldRecording = !cameraRecordingType.value;
    cameraRecordingType.value = shouldRecording;

    if (shouldRecording) {
      await DeviceApi.getCameraPhotoTake({
        dockSn: props.dockSn,
        cmd: "camera_recording_start",
        data: {
          payloadIndex: payloadIndex.value,
        },
      });
      ElMessage.success("开始录像");
      EventBus.emit('recording-status', true);
    } else {
      await DeviceApi.getCameraPhotoTake({
        dockSn: props.dockSn,
        cmd: "camera_recording_stop",
        data: {
          payloadIndex: payloadIndex.value,
        },
      });
      ElMessage.success("停止录像");
      EventBus.emit('recording-status', false);
    }
  } catch (e) {
    console.error("操作失败:", e);
    cameraRecordingType.value = !cameraRecordingType.value; // 状态回滚
    ElMessage.error(`${cameraRecordingType.value ? "录像" : "停止录像"}操作失败`);
  }
};

const megaphoneS = ref(false);
const toggleMegaphone = () => {
  megaphoneS.value = !megaphoneS.value;
  EventBus.emit('toggle-megaphone', megaphoneS.value);
};

const returnHomeType = ref(false);
const returnHome = async () => {
  try {
    const shouldReturn = !returnHomeType.value;
    returnHomeType.value = shouldReturn;

    if (shouldReturn) {
      const res: any = await DeviceApi.returnHome(props.dockSn);
      if (res.code === 0) {
        ElMessage.success("返航指令已发送");
        EventBus.emit('return-home', true);
        EventBus.emit('trigger-update-live-type', 'wide');
      }
    } else {
      const res: any = await DeviceApi.cancelReturnHome(props.dockSn);
      if (res.code === 0) {
        ElMessage.success("取消返航指令已发送");
        EventBus.emit('return-home', false);
      }
    }
  } catch (e) {
    console.error("操作失败:", e);
    returnHomeType.value = !returnHomeType.value;
    ElMessage.error(`${returnHomeType.value ? "取消返航" : "返航"}操作失败`);
  }
};

const status = ref(1); // 任务状态 1:正常 0:暂停
const isPauseMissionExecuting = ref(false);

const pauseMission = async (source: string) => {
  if (isPauseMissionExecuting.value) return;
  
  isPauseMissionExecuting.value = true;
  let oldValue = status.value;
  status.value = status.value == 0 ? 1 : 0;
  
  try {
    await DeviceApi.handlePauseTask({
      gatewaySn: props.dockSn,
      method: status.value == 0 ? "flighttask_pause" : "flighttask_recovery",
    });
    ElMessage.success(status.value == 0 ? "任务已暂停" : "任务已恢复");
    EventBus.emit('task-status-change', status.value);
  } catch (e) {
    status.value = oldValue;
    console.error("操作失败:", e);
  } finally {
    isPauseMissionExecuting.value = false;
  }
};

const setCameraInfo = (payload: any) => {
  if (payload) {
    quality.value = payload.video_quality.toString();
    if (payload.video_type && payload.video_type != '') {
      liveType.value = payload.video_type;
    }
    // 获取直播源索引
    payloadIndex.value = payload.video_id.split('/')[1] || '99-0-0';
    payloadVideoId.value = payload.video_id;
  }
};

const handleQualityChange = async (selectedValue: string) => {
  try {
    const sn = props.uavShow ? props.uavSn : props.dockSn;
    // 后端API期望单连字符格式\d+-\d+-\d+
    await DeviceApi.changeLiveQuality({
      video_id: `${sn}/${payloadIndex.value}/normal-0`,
      video_quality: parseInt(selectedValue),
    });
    quality.value = selectedValue;
    ElMessage.success(`直播质量已切换至:${qualityOptions[selectedValue]}`);
  } catch (e) {
    console.error("直播质量切换失败:", e);
  }
};

const updateLiveType = async (selectedValue: string) => {
  try {
    const sn = props.uavShow ? props.uavSn : props.dockSn;
    // 后端API期望单连字符格式\d+-\d+-\d+
    const res: any = await DeviceApi.changeLive({
      video_id: `${sn}/${payloadIndex.value}/${selectedValue}-0`,
      video_type: selectedValue,
      dock_sn: props.dockSn,
    });
    if (res.code == 0) {
      liveType.value = selectedValue;
      ElMessage.success(`直播镜头已切换至:${liveOptions[selectedValue]}`);
      EventBus.emit('cameraType', selectedValue);
    }
  } catch (e) {
    console.error("切换直播镜头失败:", e);
  }
};

const payLoadAuthority = ref(false);
const getPayloadAuthority = async () => {
  try {
    if (!props.dockSn) return;
    await DeviceApi.getAuthorityPayload({
      dockSn: props.dockSn,
      payloadIndex: payloadIndex.value,
    });
    payLoadAuthority.value = true;
  } catch (e) {
    console.error("获取负载控制权失败:", e);
    payLoadAuthority.value = false;
  }
};

const setDockInfo = (payload: any) => {
  if (payload) {
    if (payload.dockInfo.modeCode == 'IDLE') {
      returnHomeType.value = false;
      flightController.value = false;
      status.value = 1;
    }
    if (payload.uavInfo.modeCode == 'RETURN_AUTO' && !returnHomeType.value) {
      returnHomeType.value = true;
      ElNotification({
        title: '提醒',
        message: `无人机进入自动返航状态`,
        type: 'info',
      });
    }
  }
};

onMounted(async () => {
  EventBus.on("dockInfo", setDockInfo);
  EventBus.on('cameraInfo', setCameraInfo);
  EventBus.on('flight-control-status', (status: boolean) => {
    flightController.value = status;
  });
  
  // 初始挂载时不自动获取负载控制权，只有在实际操作时才获取
  // await getPayloadAuthority();
});

onUnmounted(() => {
  EventBus.off("dockInfo", setDockInfo);
  EventBus.off('cameraInfo', setCameraInfo);
  EventBus.off('flight-control-status');
});
</script>

<style scoped lang="less">
.flight-compass-container {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  background: #081418;
  border: 1px solid rgba(30, 78, 89, 0.3);
  border-radius: 8px;
  height: 100%;
  overflow-y: auto;

  .title {
    margin-bottom: 10px;
    font-size: 16px;
    color: rgba(235, 255, 253, 0.6);
    font-weight: bold;
  }

  .button-group {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  :deep(.el-radio-button__inner) {
    font-size: 14px !important;
  }

  :deep(.el-button) {
    font-size: 14px !important;
  }

  .bottom-buttons {
    display: flex;
    gap: 10px;
    margin-top: auto;
  }
}
</style>
