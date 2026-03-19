<template>
  <div class="mobile-flight-compass-container">
    <!-- <TitleBar title="飞控模块" /> -->

    <el-dialog v-model="keyInfoShow"  width="90%" style="background:#242424 !important; opacity:0.95;" :show-close="false">
      <img v-if="keyInfoShow" class="keyInfo" :src="keyInfo" />
    </el-dialog>

    <!-- 罗盘模块 -->
    <!-- <div class="mobile-module">
      <div class="mobile-title">远程控制</div>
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
    </div> -->

    <!-- 直播控制模块 -->
    <!-- <div class="mobile-module">
      <div class="mobile-title">直播控制</div>
      <el-radio-group v-model="quality" @change="handleQualityChange" class="mobile-radio-group">
        <el-radio-button
          v-for="(label, value, index) in qualityOptions"
          :key="index"
          :label="label"
          :value="value"
          />
      </el-radio-group>
    </div> -->

    <!-- 直播类型模块 -->
    <!-- <div class="mobile-module">
      <div class="mobile-title">直播类型</div>
      <div class="mobile-button-group">
        <el-button :disabled="!uavShow" v-for="(key, val, index) in liveOptions" :key='index' :type="liveType == val?'primary':'default'" @click="updateLiveType(val)" class="mobile-button">{{key}}</el-button>
      </div>
    </div> -->

    <!-- 负载控制模块 -->
    <!-- <div class="mobile-module">
      <div class="mobile-title">负载控制</div>
      <div class="mobile-button-group">
        <el-button type="primary" @click="takePhoto" class="mobile-button">照相</el-button>
        <el-button
          :type="cameraRecordingType == false ? 'primary' : 'warning'"
          @click="startRecording"
          class="mobile-button"
          >{{ cameraRecordingType == false ? "开始录像" : "停止录像" }}</el-button>
        <el-button type="primary" @click="toggleMegaphone" class="mobile-button">喊话</el-button>
      </div>
    </div> -->

    <!-- 直播显示区域 -->
    <div class="mobile-live-container">
      <div class="mobile-module">
        <div class="mobile-title">FPV实时画面</div>
        <div class="mobile-live-bar">
          <LiveBarOne :key="`fpv-${uavSn}`" v-if="uavShow" :live-sn="uavSn" :live-type="'176-0-0'" />
          <div v-show="!uavShow" class="no-live-connection">
            <div class="no-live-icon">📹</div>
            <div class="no-live-text">画面未接入</div>
          </div>
        </div>
      </div>
      <div class="mobile-module">
        <div class="mobile-title">机场实时画面</div>
        <div class="mobile-live-bar">
          <LiveBarOne  :key="`dock-${dockSn}`" v-if="uavShow" :live-sn="dockSn" />
          <div v-show="!uavShow" class="no-live-connection">
            <div class="no-live-icon">📹</div>
            <div class="no-live-text">画面未接入</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div class="mobile-bottom-buttons">
      <div class="glass-button" :class="{ active: false }" @click="takePhoto" title="照相">
        <el-icon class="button-icon"><Camera /></el-icon>
      </div>
      <div class="glass-button" :class="{ active: cameraRecordingType, warning: cameraRecordingType }" @click="startRecording" :title="cameraRecordingType ? '停止录像' : '开始录像'">
        <el-icon class="button-icon"><VideoCamera /></el-icon>
      </div>
      <el-popover
        v-model:visible="takeoffConfirmVisible"
        placement="top"
        trigger="click"
        width="240"
      >
        <div class="takeoff-confirm-popover">
          <div class="confirm-text">确认发起一键起飞吗？</div>
          <div class="confirm-actions">
            <el-button size="small" @click="takeoffConfirmVisible = false">取消</el-button>
            <el-button size="small" type="primary" @click="onConfirmTakeOff">确认起飞</el-button>
          </div>
        </div>
        <template #reference>
          <div class="glass-button active" :class="{ active: false }" title="一键起飞">
            <Icon class="button-icon" color="#fff" :size="32" icon="svg-icon:takeOff" />
          </div>
        </template>
      </el-popover>
      <div class="glass-button" :class="{ active: returnHomeType }" @click="returnHome" :title="returnHomeType ? '取消返航' : '一键返航'">
        <Icon class="button-icon" color="#fff" :size="32"  icon="svg-icon:turnBack"  />
      </div>
      <div class="glass-button danger" :class="{ active: status !== 1 }" @click="pauseMission('暂停任务')" :title="status == 1 ? '暂停任务' : '恢复任务'">
        <el-icon class="button-icon"><VideoPause /></el-icon>
      </div>
       <div class="glass-button" :class="{ active: flightController, warning: flightController }" @click="onClickFightControl" :title="flightController ? '取消控制' : '远程控制'">
        <el-icon class="button-icon"><Connection /></el-icon>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { DeviceApi } from "@/api/tongbei/device";
import TitleBar from "@/views/tongbei/screen/UAV/componts/TitleBar.vue";
import LiveBarOne from "@/views/tongbei/screen/UAV/componts/mobile/LiveBarOne.vue"; // 引入 LiveBar 直播组件
import FlightController from "@/views/tongbei/screen/UAV/componts/FlightController.vue"; // 引入 FightController 远程控制组件
import TaskDialog from "@/views/tongbei/screen/UAV/components/TaskDialog.vue"; // 引入 TaskDialog 弹窗组件
import { useConnectMqtt } from "@/components/g-map/use-connect-mqtt";
import EventBus from '@/event-bus'
import keyInfo_icon from "@/assets/svgs/keyInfo.svg";
import keyInfo from "@/assets/imgs/keyInfo.png";
import { ElNotification } from "element-plus";
import { useDockStore } from '@/store/modules/dock/useDockStore'
import { TaskApi, TaskVO } from "@/api/tongbei/task";
const store = useDockStore()
import {
  Camera,
  VideoCamera,
  HomeFilled,
  Connection,
  VideoPause
} from "@element-plus/icons-vue";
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

// 画面接入状态
const isLiveConnected = ref(false); // 默认设置为未接入状态，实际应用中应该根据实际情况判断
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
const taskDialogRef = ref(null); // 任务弹窗引用

const emit = defineEmits(['take-off'])
const takeoffConfirmVisible = ref(false)

const onConfirmTakeOff = async () => {
  takeoffConfirmVisible.value = false
  await takeOff()
}

const takeOff = async () => {
  try {
    console.log("takeOff ===>", dockInfo.value);
    // 检查设备状态
    if (!dockInfo.value?.basicOsd || dockInfo.value?.basicOsd?.modeCode !== 'IDLE') {
      ElMessage.warning("当前无人机场不是在线状态，无法执行该操作");
      return;
    }

    let form = {
      deviceId: 61,
      deviceName: "东北林业大学-实验机",
      deviceSn: props.dockSn || '8UUXN3500A02BW',
      flightPlan: 105,
      taskDesc: "系统演示，派遣无人机进行现场确认",
      taskExecMethod: 1,
      taskName: "立即飞行任务" + new Date().getTime(),
      taskPeriods:[],
      taskRegion: null,
      taskResource: 1,
      taskType: 2,
    };

    // return false
    const data = JSON.parse(JSON.stringify((form as unknown) as TaskVO));
    console.log("data =============>", data);
    const res = await TaskApi.createTask(data);
    console.log("任务下发结果 ====>:", res);

    ElMessage.success("任务下发成功");

    // 打开任务弹窗
    emit('take-off',res)
    
  } catch (e) {
    console.error("起飞操作失败:", e);
    ElMessage.error("起飞操作失败");
  }
};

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

const dockInfo = ref({});
const uavInfo = ref({});

const setDockInfo = (payload: any) => {
  // console.log("setDockInfo--------", payload);
  if (payload) {
    dockInfo.value = payload.dockInfo[props.dockSn];
    uavInfo.value = payload.deviceInfo[props.uavSn];
    // 飞机降落后 恢复按钮初始化
    if (payload.dockInfo[props.dockSn]?.basicOsd?.modeCode == 'IDLE') {
      returnHomeType.value = false
      flightController.value = false
      status.value = 1
    } 
    // 判断返航状态 更新返航按钮状态
    if (uavInfo.value?.modeCode == 'RETURN_AUTO' && returnHomeType.value == false) {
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


watch(() => store.deviceState, data => {
    //  console.log('store.deviceState ====>',data)
     setDockInfo(data)
    //  DJIdeviceInfo.dock = data.dockInfo[selectedDevice1.value.deviceSn]
    //  DJIdeviceInfo.device = data.deviceInfo[selectedDevice1.value.uavSn]
    }, {
      deep: true
})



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
.mobile-flight-compass-container {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: #081418;
  border: 2px solid rgba(30, 78, 89, 0.3);
  border-radius: 12px;
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.1);
  font-size: 14px;
  min-height: 100%;
  box-sizing: border-box;
}

.mobile-live-container {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  
  .mobile-module {
    flex: 1;
    margin-bottom: 0;
    
    .mobile-title {
      margin-bottom: 12px;
      font-size: 18px;
      color: rgba(235, 255, 253, 0.8);
      font-weight: 600;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
  }
}

.mobile-module {
  margin-bottom: 20px;
  
  .mobile-title {
    margin-bottom: 12px;
    font-size: 18px;
    color: rgba(235, 255, 253, 0.8);
    font-weight: 600;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.mobile-radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  
  :deep(.el-radio-button__inner) {
    font-size: 14px !important;
    padding: 12px 16px !important;
    min-height: 44px;
    min-width: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.mobile-button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mobile-button {
  :deep(&) {
    font-size: 14px !important;
    padding: 12px 16px !important;
    height: 44px !important;
    min-width: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.mobile-live-bar {
  width: 100%;
  height: 200px !important;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  background: rgba(0, 0, 0, 0.1);
}

.no-live-connection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  border: 1px dashed rgba(255, 255, 255, 0.2);
  
  .no-live-icon {
    font-size: 48px;
    margin-bottom: 12px;
    opacity: 0.5;
  }
  
  .no-live-text {
    font-size: 16px;
    color: rgba(255, 255, 255, 0.6);
    font-weight: 500;
  }
}

.mobile-bottom-buttons {
  display: flex;
  flex-direction: row;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
  
  .glass-button {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    position: relative;
    overflow: hidden;
    
    /* 苹果玻璃效果 */
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.1),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
    
    .button-icon {
      font-size: 30px;
      color: rgba(255, 255, 255, 0.9);
      transition: all 0.3s ease;
    }
    
    /* 悬停效果 */
    &:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.15);
      box-shadow: 
        0 12px 40px rgba(0, 0, 0, 0.15),
        inset 0 1px 0 rgba(255, 255, 255, 0.3);
      
      .button-icon {
        color: #ffffff;
        transform: scale(1.1);
      }
    }
    
    /* 激活状态 */
    &.active {
      background: rgba(64, 158, 255, 0.3);
      border-color: rgba(64, 158, 255, 0.5);
      
      .button-icon {
        color: #409eff;
      }
    }
    
    /* 警告状态 */
    &.warning {
      background: rgba(230, 162, 60, 0.3);
      border-color: rgba(230, 162, 60, 0.5);
      
      .button-icon {
        color: #e6a23c;
      }
    }
    
    /* 危险状态 */
    &.danger {
      background: rgba(245, 108, 108, 0.3);
      border-color: rgba(245, 108, 108, 0.5);
      
      .button-icon {
        color: #f56c6c;
      }
      
      &.active {
        background: rgba(245, 108, 108, 0.4);
        border-color: rgba(245, 108, 108, 0.6);
      }
    }
    
    
    /* 点击效果 */
    &:active {
      transform: translateY(0) scale(0.95);
      transition: all 0.1s ease;
    }
    
    /* 发光效果 */
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-radius: 50%;
      background: radial-gradient(circle at center, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    
    &:hover::before {
      opacity: 1;
    }
  }
}

.keyInfo {
  width: 100%;
  height: auto;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .mobile-flight-compass-container {
    padding: 12px;
    gap: 12px;
  }
  
  .mobile-live-container {
    gap: 8px;
    margin-bottom: 16px;
    
    .mobile-module {
      .mobile-title {
        font-size: 16px;
        margin-bottom: 10px;
      }
    }
  }
  
  .mobile-module {
    margin-bottom: 16px;
    
    .mobile-title {
      font-size: 16px;
      margin-bottom: 10px;
    }
  }
  
  .mobile-radio-group {
    gap: 6px;
    
    :deep(.el-radio-button__inner) {
      font-size: 12px !important;
      padding: 10px 12px !important;
      min-height: 40px;
      min-width: 70px;
    }
  }
  
  .mobile-button-group {
    gap: 6px;
  }
  
  .mobile-button {
    :deep(&) {
      font-size: 12px !important;
      padding: 10px 12px !important;
      height: 40px !important;
      min-width: 70px;
    }
  }
  
  .mobile-live-bar {
    height: 180px !important;
  }
  
  .no-live-connection {
    .no-live-icon {
      font-size: 36px;
      margin-bottom: 10px;
    }
    
    .no-live-text {
      font-size: 14px;
    }
  }
  
  .mobile-bottom-buttons {
    gap: 12px;
    
    .glass-button {
      width: 50px;
      height: 50px;
      
      .button-icon {
        font-size: 20px;
      }
    }
  }
}

@media (max-width: 480px) {
  .mobile-flight-compass-container {
    padding: 8px;
    gap: 8px;
  }
  
  .mobile-live-container {
    gap: 6px;
    margin-bottom: 12px;
    
    .mobile-module {
      .mobile-title {
        font-size: 14px;
        margin-bottom: 8px;
      }
    }
  }
  
  .mobile-module {
    margin-bottom: 12px;
    
    .mobile-title {
      font-size: 14px;
      margin-bottom: 8px;
    }
  }
  
  .mobile-radio-group {
    justify-content: center;
    
    :deep(.el-radio-button__inner) {
      font-size: 11px !important;
      padding: 8px 10px !important;
      min-height: 36px;
      min-width: 60px;
    }
  }
  
  .mobile-button-group {
    justify-content: center;
    
    .mobile-button {
      :deep(&) {
        font-size: 11px !important;
        padding: 8px 10px !important;
        height: 36px !important;
        min-width: 60px;
      }
    }
  }
  
  .mobile-live-bar {
    height: 150px !important;
  }
  
  .no-live-connection {
    .no-live-icon {
      font-size: 28px;
      margin-bottom: 8px;
    }
    
    .no-live-text {
      font-size: 12px;
    }
  }
  
  .mobile-bottom-buttons {
    gap: 8px;
    
    .glass-button {
      width: 44px;
      height: 44px;
      
      .button-icon {
        font-size: 18px;
      }
    }
  }
}
</style>
