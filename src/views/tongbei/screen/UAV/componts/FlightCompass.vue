<template>
  <div class="flight-compass-container">
    <TitleBar title="飞控模块" />

    <el-tooltip
        class="box-item"
        effect="dark"
        content="远程操控说明"
        placement="top-end"
      >
      <div class="icon-box">
        <img class="svg-icon " :src="keyInfo_icon" @click="()=>{keyInfoShow = !keyInfoShow}" />
      </div>
      </el-tooltip>

      <el-dialog v-model="keyInfoShow"  width="33%" style="background:#242424 !important; opacity:0.95;" :show-close="false">
        <img v-if="keyInfoShow" class="keyInfo" :src="keyInfo" />
      </el-dialog>

      
    

    <!-- 罗盘模块 -->
    <div class="title">远程控制</div>
    <FlightController
      ref="DRC"
      :sn="dockSn"
      :uavSn="uavSn"
      :groupId="groupId"
      :taskId="taskId"
      :cameraType="liveType"
      :deviceInfo="[]"
      :payloads="[]"
    />

    <!-- <img
      class="compass-image"
      style="margin-bottom: 80px"
      :src="ctrlImg"
      alt="罗盘图片"
    /> -->

    <!-- 直播控制模块 -->
    <div class="live-control-module mb-[80px]">
      <div class="title">直播控制</div>
      <el-radio-group v-model="quality" @change="handleQualityChange">
        <el-radio-button
          v-for="(label, value, index) in qualityOptions"
          :key="index"
          :label="label"
          :value="value"
          />
      </el-radio-group>
    </div>

    <!-- 直播类型模块 -->
    <div class="live-type-module mb-[80px]">
      <div class="title">直播类型</div>
      <el-button :disabled="!uavShow" v-for="(key, val, index) in liveOptions" :key='index' :type="liveType == val?'primary':'default'" @click="updateLiveType(val)">{{key}}</el-button>

      <!-- <el-radio-group v-model="liveType" @change="updateLiveType">
        <el-radio-button
          v-for="(label, value) in liveOptions"
          :key="value"
          :label="value"
          >{{ label }}</el-radio-button
        >
      </el-radio-group> -->
    </div>

    <!-- 负载控制模块 -->
    <div class="payload-control-module mb-[80px]">
      <div class="title">负载控制</div>
        <el-button type="primary" @click="takePhoto">照相</el-button>
        <el-button
          :type="cameraRecordingType == false ? 'primary' : 'warning'"
          @click="startRecording"
          >{{ cameraRecordingType == false ? "开始录像" : "停止录像" }}</el-button>
        <el-button type="primary" @click="toggleMegaphone">喊话</el-button>
    </div>
    <LiveBarOne v-if="props.uavShow" :live-sn="uavSn" :live-type="'176-0-0'"  style="height: 600px" />
    <!-- <LiveBarOne v-if="props.uavShow" :live-sn="dockSn"  style="height: 600px" /> -->

    <!-- 底部按钮 -->
    <div class="bottom-buttons mb-[40px]">
      <el-button type="primary" @click="returnHome">{{
        returnHomeType ? "取消返航" : "一键返航"
      }}</el-button>
      <el-button
        :type="flightController ? 'warning' : 'primary'"
        @click="onClickFightControl"
        >{{ flightController ? "取消控制" : "远程控制" }}</el-button
      >
      <el-button type="danger" @click="pauseMission('暂停任务')">{{
        status == 1 ? "暂停任务" : "恢复任务"
      }}</el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { DeviceApi } from "@/api/tongbei/device";
import TitleBar from "./TitleBar.vue";
import LiveBarOne from "./LiveBarOne.vue"; // 引入 LiveBar 直播组件
import FlightController from "./FlightController.vue"; // 引入 FightController 远程控制组件
import { useConnectMqtt } from "@/components/g-map/use-connect-mqtt";
import EventBus from '@/event-bus'
import keyInfo_icon from "@/assets/svgs/keyInfo.svg";
import keyInfo from "@/assets/imgs/keyInfo.png";
import { ElNotification } from "element-plus";
// 定义接收的 props 参数
const keyInfoShow = ref(false);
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

// 连接或断开drc
try {
  useConnectMqtt(true);
} catch (e) {
  console.log(e);
}


const qualityOptions = reactive({
  0: "自适应",
  1: "流畅",
  2: "标清",
  3: "高清",
  4: "超清",
});

const liveOptions = reactive({
  wide: "广角",
  zoom: "变焦",
  ir: "红外",
});
// 直播控制
const quality = ref("0");

// 直播类型
const liveType = ref("wide");

// 直播相机号

const payloadIndex = ref("99-0-0");
const payloadVideoId = ref("")
// 拍照
const takePhoto = async () => {
  try {
    if(payLoadAuthority.value == false){
      await getPayloadAuthority()
    }
    const res = await DeviceApi.getCameraPhotoTake({
      dockSn: props.dockSn,
      cmd: "camera_photo_take",
      data: {
        payloadIndex: payloadIndex.value,
      },
    });
    ElMessage.success("拍照成功");
    console.log("拍照:", res);
  } catch (e) {
    console.log("takePhoto error", e);
  }
};

const cameraRecordingType = ref(false);

const startRecording = async () => {
  try {
    if(payLoadAuthority.value == false){
      await getPayloadAuthority()
    }

    const shouldRecording = !cameraRecordingType.value;
    cameraRecordingType.value = shouldRecording;

    if (shouldRecording) {
      const res = await DeviceApi.getCameraPhotoTake({
        dockSn: props.dockSn,
        cmd: "camera_recording_start",
        data: {
          payloadIndex: payloadIndex.value,
        },
      });
      ElMessage.success("开始录像");
      console.log("开始录像:", res);
    } else {
      const res = await DeviceApi.getCameraPhotoTake({
        dockSn: props.dockSn,
        cmd: "camera_recording_stop",
        data: {
          payloadIndex:  payloadIndex.value,
        },
      });
      ElMessage.success("停止录像");
      console.log("停止录像:", res);
    }
  } catch (e) {
    console.error("操作失败:", e);
    cameraRecordingType.value = !cameraRecordingType.value; // 状态回滚
    ElMessage.error(`${cameraRecordingType.value ? "录像" : "停止录像"}操作失败`);
  } finally {
    // 可添加loading状态控制
  }
};

const megaphoneS = ref(false)

defineExpose({
  megaphoneS
})

// 添加喊话器显示切换事件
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
      const res = await DeviceApi.returnHome(props.dockSn);
      console.log("返航指令已发送:", res);
      if (res.code === 0) {
        ElMessage.success("返航指令已发送");
        EventBus.emit('return-home',true);
        updateLiveType('wide')
      }
    } else {
      const res = await DeviceApi.cancelReturnHome(props.dockSn);
      console.log("取消返航成功:", res);
      if (res.code === 0) {
        ElMessage.success("取消返航指令已发送");
        EventBus.emit('return-home',false);
      }
    }
  } catch (e) {
    console.error("操作失败:", e);
    returnHomeType.value = !returnHomeType.value; // 状态回滚
    ElMessage.error(`${returnHomeType.value ? "取消返航" : "返航"}操作失败`);
  } finally {
    // 可添加loading状态控制
  }
};
const flightController = ref(false);
const DRC = ref<InstanceType<typeof FlightController>>();

const onClickFightControl = async () => {
  await DRC.value?.onClickFightControl();
  flightController.value = DRC.value?.flightController ?? false;
};

const status = ref(1); // 任务状态
const isPauseMissionExecuting = ref(false); // 防止重复执行标志

const pauseMission = async (source: string) => {
  console.log("pauseMission", source);
  // 防止重复执行
  if (isPauseMissionExecuting.value) {
    console.log("pauseMission 正在执行中，跳过本次调用");
    return;
  }
  
  isPauseMissionExecuting.value = true;
  let oldValue = status.value;
  status.value = status.value == 0 ? 1 : 0;
  
  try {
    console.log("任务暂停", oldValue, status.value, props.taskId);
    await DeviceApi.handlePauseTask({
      // groupId: props.groupId, // 组织ID
      // taskId: props.taskId, // 任务ID
      // status: status.value, // 0:暂停 1:继续,
      gatewaySn: props.dockSn,
      method:status.value == 0?  "flighttask_pause" : "flighttask_recovery",
    });
    if(status.value == 0){
      ElMessage.success("任务已暂停");
    }else{
      ElMessage.success("任务已恢复");
    }
    

  } catch (e) {
    status.value = oldValue;
    console.error("操作失败:", e);
  } finally {
    // 无论成功或失败，都重置执行标志
    isPauseMissionExecuting.value = false;
  }
};

// 切换直播类型
const handleQualityChange = async (selectedValue: string) => {
  try {
    await DeviceApi.changeLiveQuality({
      video_id: `${props.uavShow == true ? props.uavSn : props.dockSn}/${payloadIndex.value}/normal-0`, // 使用props中的直播序列号
      video_quality: parseInt(selectedValue), // 使用选项值对应的数字参数
    });
    ElMessage.success(`直播质量切换已切换至:${qualityOptions[selectedValue]}`);
  } catch (e) {
    console.error("直播质量切换失败:", e , payloadVideoId.value);
  }
};

// 切换直播镜头
const updateLiveType = async (selectedValue: string) => {
  console.log("切换直播镜头:", selectedValue);
  const oldLiveType = liveType.value;
  try {
    const data = await DeviceApi.changeLive({
      video_id: `${props.uavSn}/${payloadIndex.value}/${selectedValue}-0`, // 使用props中的直播序列号
      video_type: selectedValue, // 使用选项值对应的数字参数
      dock_sn: props.dockSn,
    });
    if(data.code == 0){
      EventBus.emit('cameraType', selectedValue )
      console.log("切换直播镜头已切换至:", liveOptions[selectedValue]);
      liveType.value = selectedValue;
    }else{
      console.log('切换直播镜头失败',data)
      liveType.value = oldLiveType; // 状态回滚
    }

  } catch (e) {
    console.error("切换直播镜头切换失败:", e);
    liveType.value = oldLiveType; // 状态回滚
  }
};

const setCameraInfo = (payload:any)=>{
  if(payload){
    // console.warn('setCameraInfo=====>',payload)
    quality.value = payload.video_quality.toString()
    if(payload.video_type && payload.video_type!=''){
      liveType.value = payload.video_type
    }
    // 获取直播源索引
    payloadIndex.value = payload.video_id.split('/')[1] || '99-0-0'
    payloadVideoId.value = payload.video_id
  }
}

const dockInfo = ref({ dockInfo: {}, uavInfo: {} });

const setDockInfo = (payload: any) => {
  if (payload) {
    dockInfo.value = payload;
    // 飞机降落后 恢复按钮初始化
    if (payload.dockInfo.modeCode == 'IDLE') {
      returnHomeType.value = false
      flightController.value = false
      status.value = 1
    } 
    // 判断返航状态 更新返航按钮状态
    if (payload.uavInfo.modeCode == 'RETURN_AUTO' && returnHomeType.value == false) {
      // console.warn('判断 modeCode 处理 RETURN_AUTO 状态逻辑',payload.uavInfo.modeCode)
      returnHomeType.value = true
      ElNotification({
        title: '提醒',
        message: `无人机进入自动返航状态`,
        type: 'info',
      })
    }
    
  }
};

const getPayloadAuthority = async () => {
  try{
    if (!props.dockSn) {
      console.log("dockSn 为空");
      return;
    }
    let resPayload = await DeviceApi.getAuthorityPayload({
    dockSn: props.dockSn,
    payloadIndex: payloadIndex.value,
  });

  console.log("获取resPayload权限:", resPayload);
  payLoadAuthority.value = true
  }catch(e){
    console.error("获取resPayload权限失败:", e);
    payLoadAuthority.value = false
  }
};

const payLoadAuthority = ref(false)

const setCameraType = (payload:any)=>{
  console.log('EventBus setCameraType cameraTypeIng',payload)
  if(payload){
    liveType.value = payload
  }
}


// 处理来自LiveBarOne的拍照触发事件
const handleTriggerTakePhoto = async () => {
  try {
    console.log('收到温度告警拍照触发事件');
    await takePhoto();
  } catch (error) {
    console.error('温度告警拍照失败:', error);
  }
};

// 处理来自LiveBarOne的录像触发事件
const handleTriggerStartRecording = async (recordTime: number) => {
  try {
    console.log('收到温度告警录像触发事件，时长:', recordTime, '秒');
    
    // 如果当前没有在录像，则开始录像
    if (!cameraRecordingType.value) {
      await startRecording();
      
      // 设置定时器，在指定时长后自动停止录像
      setTimeout(async () => {
        if (cameraRecordingType.value) {
          console.log('温度告警录像时长已到，自动停止录像');
          await startRecording(); // 再次调用会停止录像
        }
      }, recordTime * 1000);
    }
  } catch (error) {
    console.error('温度告警录像操作失败:', error);
  }
};

// 处理来自LiveBarOne的悬停触发事件
const handleTriggerPauseMission = async (hoverDuration: number) => {
  try {
    console.log('收到温度告警悬停触发事件，悬停时长:', hoverDuration, '秒');
    
    // 如果当前任务正在运行，则暂停任务
    if (status.value === 1) {
      await pauseMission('handleTriggerPauseMission 收到温度告警悬停触发事件，悬停时长');
    }
  } catch (error) {
    console.error('温度告警悬停操作失败:', error);
  }
};

// 处理来自LiveBarOne的恢复任务触发事件
const handleTriggerResumeMission = async () => {
  try {
    console.log('收到温度告警恢复任务触发事件');
    
    // 如果当前任务已暂停，则恢复任务
    if (status.value === 0) {
      await pauseMission('handleTriggerResumeMission 收到温度告警恢复任务触发事件');
    }
  } catch (error) {
    console.error('温度告警恢复任务操作失败:', error);
  }
};



// 修改 onMounted 部分
onMounted(async() => {
  EventBus.on("dockInfo", setDockInfo);
  EventBus.on('cameraInfo', setCameraInfo );
  EventBus.on('cameraType', setCameraType );
  EventBus.on('trigger-take-photo', handleTriggerTakePhoto );
  EventBus.on('trigger-start-recording', handleTriggerStartRecording );
  EventBus.on('trigger-pause-mission', handleTriggerPauseMission );
  EventBus.on('trigger-resume-mission', handleTriggerResumeMission );
  // 获取负值控制权
  await getPayloadAuthority();
});

onUnmounted(() => {
  EventBus.off("dockInfo", setDockInfo);
  EventBus.off('cameraInfo', setCameraInfo );
  EventBus.off('cameraType', setCameraType );
  EventBus.off('trigger-take-photo', handleTriggerTakePhoto );
  EventBus.off('trigger-start-recording', handleTriggerStartRecording );
  EventBus.off('trigger-pause-mission', handleTriggerPauseMission );
  EventBus.off('trigger-resume-mission', handleTriggerResumeMission );
});

</script>

<style scoped lang="less">
.flight-compass-container {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 0 20px;
  background: #081418;
  /*  background: #333;*/
  border: 4px solid rgba(30, 78, 89, 0.3);
  border-radius: 18px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  font-size: 80px;
  height: 100%;
  border-radius: 10px;

  .title {
    margin-bottom: 10px;
    font-size: 40px;
    color: rgba(235, 255, 253, 0.6);
  }

  :deep(.el-radio-button__inner) {
    font-size: 42px !important;
    padding: 24px 45px;
  }

  :deep(.el-button) {
    font-size: 42px !important;
    padding: 24px 45px !important;
    height: 84px !important;
  }

  .compass-data {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin-bottom: 20px;

    div {
      display: flex;
      justify-content: space-between;
    }
  }

  .bottom-buttons {
    display: flex;
    justify-content: space-around;
    margin-top: 20px;
    position: absolute;
    bottom: 0;
    width: calc(100% - 40px);
  }
}
.svg-icon {
  width: 60px;
  /* 图标宽度，根据实际情况调整 */
  height: 60px;
  /* 图标高度，根据实际情况调整 */
  fill: #fff;
  /* 图标颜色，根据实际情况调整 */
}
.icon-box {
  width: 80px;
  height: 80px;
  position:absolute;
  top: 20px;
  right: 20px;
  z-index: 1000;
  cursor: pointer;
}
.keyInfo{
  width:100%;
  height:auto;
}
</style>
