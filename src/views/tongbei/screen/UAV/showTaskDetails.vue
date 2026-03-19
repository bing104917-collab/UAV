<template>
  <v-scale-screen width="9600" height="2700" :fullScreen="true">
    <div class="layout-container">
      <SuperScreenHeader />
      <div class="layout-content">
        <!-- 左侧部分 -->
        <div class="left-section" >
          <!-- 这里可以添加左侧内容 -->
          <TaskInfo class="greenBorder -h40px" style="width: 1200px;" />
          <!-- <DroneControlPanel class="greenBorder -h40px" style="width: 1200px;" /> -->
        </div>
        <!-- 中间部分 -->
        <div class="middle-section">
          <div class="middle-top" style="display: flex; gap: 40px;">
            <div class="left-box">
              <div class="left-top-box">
                <FlightLog :details-data="detailsData" style="width: 1000px;" class="greenBorder" />
                <div style="flex:1;position: relative;">
                  <!-- 喊话器组件 -->
                  <MegaphoneContainer v-if="showMegaphone" :dock-sn="dockSn" style="position: absolute; top: 0; right: 0; z-index: 1200; width: 50%;height: 70%;" />
                  
                  <!-- 高德地图 -->
                  <!-- <FlightMap :kmz-url="kmzUrl" :details-data="detailsData" :uav-info="uavInfo" :home-center="homeCenter" class="greenBorder" /> -->

                  <!-- 3D地图Cesium -->
                  <FlightMap3d :kmz-url="kmzUrl" :details-data="detailsData" :uav-info="uavInfo" :home-center="homeCenter" class="greenBorder" />
                  
                </div>
              </div>
              <div class="left-bottom-box">
                <FlightMaterial class="greenBorder"  :images="images" :iot-length="iotLength" @preview="handlePreview" />
              </div>
            </div>

            <div style=" position: relative;width: calc(60% - 1000px);">
              <!-- <FlightMap3d :kmz-url="kmzUrl" :details-data="detailsData" :uav-info="uavInfo" :home-center="homeCenter" class="greenBorder" /> -->
              
              <!-- 直播模块 -->

              <!-- <span style="color:#fff"> {{ uavShow }} {{dockSn}} {{ uavSn }}</span>   -->
              <!-- 电量模块 -->
              <BatteryModule v-if="uavShow == true && uavSn" :width="'100%'" :scale="3" style="position: absolute; right: 0; bottom: 0; z-index: 1200;" />
              <LiveBarOne v-if="uavShow == false && dockSn" :live-sn="dockSn"  />
              <LiveBarOne v-if="uavShow == true && uavSn" :dock-sn="dockSn" :live-sn="uavSn" :live-type="'99-0-0'" :task-id="taskId" />
            </div>

            <div style="width: 1000px;">
              <!-- 飞行罗盘  -->
              <FlightCompass :dock-sn="dockSn" :uav-sn="uavSn"  :task-id=taskId  :group-id="2222" :uav-show="uavShow"  />
            </div>

          </div>

        </div>
        <!-- 右侧部分 -->
        <div class="right-section">
          <DeviceInfo :dock-sn="dockSn" :uav-sn="uavSn" @open-hms-list="openHmsList" class="greenBorder -h40px" />
        </div>

         <screenDialog
            v-model="drawer"
            title="设备告警信息"
            size="40%"
            height="2000px"
            style="z-index:9999;"
          >
            <hms :deviceSn="dockSn" :childDeviceSn="uavSn" />

          </screenDialog>
      </div>
      
    </div>
    
  </v-scale-screen>
  
  <div v-if="fullScreen" class="fullscreen-preview" @click="fullScreen = false">
      <img :src="images[previewIndex]" class="preview-image" @click.stop />
      
      <!-- 上一张/下一张按钮 -->
      <button 
        class="nav-button prev-button"
        @click.stop="prevImage"
        :disabled="previewIndex <= 0"
        aria-label="上一张"
      >
        &lt;
      </button>
      <button 
        class="nav-button next-button"
        @click.stop="nextImage"
        :disabled="previewIndex >= images.length - 1"
        aria-label="下一张"
      >
        &gt;
      </button>
      
      <!-- 分页显示 -->
      <div class="pagination-info">
        {{ previewIndex + 1 }} / {{ images.length }}
      </div>
      
      <button 
        class="close-button"
        @click.stop="fullScreen = false"
        aria-label="关闭"
      >
        ×
      </button>
    </div>

</template>

<script lang="ts" setup>
// 引入 v-scale-screen 组件
import VScaleScreen from 'v-scale-screen'
import {  gps84_To_gcj02 } from "@vuemap/vue-amap";

// 引入子组件
import SuperScreenHeader from './componts/SuperScreenHeader.vue'; // 引入 SuperScreenHeader  头部组件 

import FlightLog from './componts/FlightLog.vue'; // 引入 FlightLog  日志组件
import LiveBarOne from './componts/LiveBarOne.vue'; // 引入 LiveBar 直播组件
import DeviceInfo from './componts/DeviceInfo.vue'; // 引入 DeviceInfo 设备信息组件
import FlightMap from './componts/FlightMap.vue'; // 引入 FlightMap 飞行地图组件

import FlightMap3d from './componts/map/mapContainer.vue'; // 引入 FlightMap3d 飞行地图组件

import FlightCompass from './componts/FlightCompass.vue'; // 引入 FlightCompass 飞行罗盘组件

import FlightMaterial from './componts/FlightMaterial.vue' // 引入 FlightMaterial 飞行素材组件
import TaskInfo from './componts/TaskInfo.vue'; // 引入 TaskInfo 任务信息组件
import BatteryModule from './componts/BatteryModule.vue'; // 引入 BatteryModule 电量模块组件

import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { TaskDetailApi } from '@/api/tongbei/taskdetail'
import { DeviceApi } from '@/api/tongbei/device'
import * as ConfigApi from '@/api/infra/config'
import EventBus from '@/event-bus'
import MegaphoneContainer from './componts/speaker/megaphoneContainer.vue';
import hms from "@/views/tongbei/hms/index.vue"; // hms 告警模块
import screenDialog from './components/screenDialog.vue';
const drawer = ref(false); // 抽屉的显示
const deviceSn = ref(""); // 设备sn
const childSn = ref(""); // 子设备sn


const router = useRouter();
const route = useRoute() // 路由

const homeCenter = ref([126.62808976388409, 45.72432615636681])
const uavInfo = ref({
});

const images = ref([])


// 当前选中的索引
const fullScreen = ref(false);
const previewIndex = ref(-1);

const uavShow = ref(false) // 无人机显示

// 南北河设备信息
// const dockSn = ref('8UUXN2R00A01HY');
// const uavSn = ref('1581F8HGX253800A038L');

// const liveSn0 = ref('8UUXN2R00A01HY-165-0-7');
// const liveSn1 = ref('1581F8HGX253800A038L-99-0-0');


// 默认设备信息
const taskId = ref(route.query.taskId  as unknown as number)
const dockSn = ref(route.query.deviceSn as string)
const uavSn = ref(route.query.uavSn as string)
const jobId = ref(route.query.jobId  as unknown as number)
const kmzUrl = ref('');
const baseUrl = ref(localStorage.getItem('baseUrl')) 
const iotUrl = ref('')

const getIotUrl = async () => { 
  const data = await ConfigApi.getConfigKey('minioIot')
  console.log('data', data)
  if (data && data.length > 0) {
    iotUrl.value = data
    localStorage.setItem('iotUrl', iotUrl.value)
  }
} 

// 添加dockSn监听并发送给喊话器
watch(dockSn, (newVal) => {
  if (newVal) {
    EventBus.emit('setDockSn', { dockSn: newVal });
  }
}, { immediate: true });

const detailsData = ref<any>({}) // 任务详情数据

const handlePreview = (index: number) => {
  previewIndex.value = index;
  fullScreen.value = true;
};

const prevImage = () => {
  if (previewIndex.value > 0) {
    previewIndex.value--;
  }
};

const nextImage = () => {
  if (previewIndex.value < images.value.length - 1) {
    previewIndex.value++;
  }
};


const taskStatus = ref(0) // 任务状态

const mp4Arr = ref([])
const iotLength = ref(0)
const getPhotoList = async () => { 
  try {
    if (!jobId.value) return
    const res = await DeviceApi.getFilesByJobId(jobId.value)
    // console.log('getPhotoList ======', res, res.length ,  iotLength.value );
    
    if (res?.length > 0) {
      // 使用临时变量避免直接修改响应式数组
      const newImages = [];
      const newMp4 = [];
      
      const uniqueKeys = new Set([...images.value]); // 保留已有唯一键值

      res.forEach((item: any) => {
        if (item.fileName.includes('.jpeg')) {
          const fullPath = `${iotUrl.value}/tongbei/${item.objectKey}`;
          if (!uniqueKeys.has(fullPath)) {
            newImages.push(fullPath);
            uniqueKeys.add(fullPath);
          }
        }
        if (item.fileName.includes('.mp4')) {
          const fullPath = `${iotUrl.value}/tongbei/${item.objectKey}`;
          if (!mp4Arr.value.includes(fullPath)) {
            newMp4.push(fullPath);
          }
        }
      });

      // 仅在有新数据时更新数组
      if (newImages.length > 0) {
        images.value = [...images.value, ...newImages];
        iotLength.value = images.value.length;
      }
      if (newMp4.length > 0) {
        mp4Arr.value = [...mp4Arr.value, ...newMp4];
      }
    }

  } catch (e) {
    console.log('getPhotoList error', e);
    // 保留原有数据避免清空
  }
}

const getLiveStatusParamBySn = async (dockSn ,uavSn) => {
  try {
    const res = await DeviceApi.getLiveStatusParamBySn({
      sn: dockSn
    });
    
    console.log('getLiveStatusParamBySn', res);

    // dockSn
    if(res && res.data && res.data.length > 0){
      let resData =  res.data.filter(item => {
        return item.video_id.includes(uavShow.value == false ? dockSn : uavSn);
      });
      EventBus.emit('cameraInfo', resData[0])
      console.log('getLiveStatusParamBySn =======> filter', resData[0]);
    }
 
  }
  catch (e) {
    console.log('getLiveStatusParamBySn error', e);
  }
}


const timer1 = ref<NodeJS.Timeout | null>(null);
const initFun = async(id) =>{
    console.log('任务id', id)
    detailsData.value = await TaskDetailApi.getTaskDetail(id)
    console.log('详情数据 ==========', detailsData.value)
    if (detailsData?.value?.deviceDO?.longitude && detailsData?.value?.deviceDO?.latitude) {
      kmzUrl.value = detailsData.value.kmzUrl ? baseUrl.value + detailsData.value.kmzUrl : ''
      homeCenter.value = [Number(detailsData.value.deviceDO.longitude),  Number(detailsData.value.deviceDO.latitude)]
    }
    dockSn.value = detailsData?.value?.deviceDO?.deviceSn || dockSn.value
    uavSn.value = detailsData?.value?.deviceDO?.childSn || uavSn.value
    // 获取直播状态
    await getLiveStatusParamBySn(dockSn.value, uavSn.value)
    EventBus.emit('dockSn', {
      dockSn: dockSn.value,
      uavSn: uavSn.value
    })
    jobId.value = detailsData?.value?.jobId || jobId.value
    taskStatus.value = detailsData.value.taskStatus
    console.log('详情数据 dockSn', dockSn.value)
    console.log('详情数据 uavSn', uavSn.value)
    console.log('详情数据 kmzUrl', kmzUrl.value)
    console.log('详情数据 homeCenter =======', homeCenter.value)
    timer1.value = setInterval(getPhotoList, 5000);
}

// 安全赋值函数
const safeAssign = (target, source) => {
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
// 获取工作状体 及 属性
const setDockInfo = (data) => {
  uavInfo.value = data.uavInfo
 
  if(data.modeCode == 'WORKING'){
    
    // 如果已经在显示无人机直播，不需要重新设置定时器
    if (uavShow.value === true) {
      return;
    }
    
    // 如果定时器已经在运行，不需要重新设置
    if (window.uavShowTimeout) {
      return;
    }
    
    // 设置定时器，10秒后切换到无人机直播
    window.uavShowTimeout = setTimeout(() => {
      uavShow.value = true;
      window.uavShowTimeout = null; // 定时器执行完成后清除引用
    }, 1000);
    
  }else{
    // 清除WORKING状态的定时器
    if (window.uavShowTimeout) {
      clearTimeout(window.uavShowTimeout);
      window.uavShowTimeout = null;
    }
    // 只有当当前显示的是无人机直播时才切换回机巢直播
    if (uavShow.value === true) {
      uavShow.value = false
    }
  }
}

/// uavShow.value
watch(uavShow, (newVal, oldVal) => {
  if (newVal) {
    // console.log('uavShow 变化了 ==========>', newVal , oldVal);
    EventBus.emit('setDockSn', { dockSn: dockSn.value });
  }
});

const showMegaphone = ref(false); // 控制喊话器显示状态

const openHmsList = (row) => {
  console.log("openHmsList", row);
  drawer.value = true;
};


onMounted(async () => {
  // 先注册所有EventBus监听器，确保事件能被及时捕获
  EventBus.on("dockInfo", setDockInfo);
  EventBus.on('requestDockSn', () => {
    if (dockSn.value) {
      console.log('响应uavSn请求:', dockSn.value);
      EventBus.emit('setDockSn', dockSn.value);
    }
  });
  // 监听喊话器显示事件
  EventBus.on('toggle-megaphone', (megaphoneState) => {
    showMegaphone.value = megaphoneState;
  });
  // 监听关闭喊话器事件
  EventBus.on('closeMegaphone', () => {
    showMegaphone.value = false;
  });
  
  // 然后执行异步操作
  getIotUrl()
  if (route.query.taskId) {
    await initFun(route.query.taskId)
  }else{
    console.log('演示模式')
    taskId.value = 349
    await initFun(349)
    // ?taskId=340&deviceSn=8UUXN2R00A01HY&uavSn=1581F8HGX253800A038L
  }
})
// 监听路由参数变化，taskId 变化时视为切换任务，重置并重新初始化
watch(
  () => route.query.taskId,
  async (newTaskId, oldTaskId) => {
    if (!newTaskId || newTaskId === oldTaskId) {
      return
    }

    if (timer1.value) {
      clearInterval(timer1.value)
      timer1.value = null
    }

    if (window.uavShowTimeout) {
      clearTimeout(window.uavShowTimeout)
      window.uavShowTimeout = null
    }

    detailsData.value = {}
    images.value = []
    mp4Arr.value = []
    iotLength.value = 0
    fullScreen.value = false
    previewIndex.value = -1
    uavShow.value = false
    kmzUrl.value = ''
    taskStatus.value = 0

    taskId.value = Number(newTaskId)
    dockSn.value = (route.query.deviceSn as string) || ''
    uavSn.value = (route.query.uavSn as string) || ''
    jobId.value = Number(route.query.jobId as string) || 0

    await initFun(taskId.value || newTaskId)
  }
)


onUnmounted(() => {
  if (timer1.value) clearInterval(timer1.value);
  EventBus.off('toggle-megaphone');
  EventBus.off('requestDockSn');
  EventBus.off('closeMegaphone');
  EventBus.off("dockInfo", setDockInfo);
});

</script>

<style scoped lang="less">
.layout-content {
  display: flex;
  /* 使用 Flex 布局 */
  height: 2430px;
  /* 假设高度为 2430px */
}

.left-section,
.right-section {
  width: 1200px;
  /* 左右部分宽度固定为 1200px */
}

.left-section {
  display: flex;
  /* 中间部分内部再使用 Flex 布局 */
  flex-direction: column;
  /* 垂直排列 */
}

.middle-section {
  flex: 1;
  /* 中间部分占据剩余空间 */
  display: flex;
  /* 中间部分内部再使用 Flex 布局 */
  flex-direction: column;
  /* 垂直排列 */
  margin: 0 40px;
}

.middle-top {
  // padding: 40px;
  flex: 1;
  /* 中间上半部分高度自适应 */
  margin-bottom: 40px;

  .left-box {
    width: 40%;
    display: flex;
    gap:40px;
    flex-direction: column;

    .left-top-box {
      width: 100%;
      display: flex;
      gap:40px;
      height: 100%;
    }

    .left-bottom-box {
      height: 500px;
      /* 中间下半部分高度固定为 1200px */
    }
  }
}

.middle-bottom {
  height: 600px;
  /* 中间下半部分高度固定为 1200px */
}

* {
  font-size: 80px;
}

.fullscreen-preview {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;

  .preview-image {
    min-width: 800px;
    max-width: 90%;
    max-height: 90%;
    object-fit: contain;
  }
}
.layout-container {
  display: grid;
  // grid-template-rows: 270px 2430px; /* 标题部分占 10% 高度，剩余部分占 90% 高度 */
  height: 2700px;
  /* 假设占满整个视口高度 */
  // 添加背景图
  width: 9600px;
  /* 修改为 200%，确保宽度超出视口 */
  // 修改为仅横向滚动
  overflow-x: auto;
  /* 修改为 auto，确保滚动条按需显示 */
  overflow-y: hidden;
  background-image: url('@/assets/imgs/images/bgscreen.png');
  background-size: cover;
  background-position: center;
  position: relative; // 确保 layout-container 有定位属性
  z-index: 1; // 设置 z-index
  margin: 0 !important;
}

.content-section {
  display: grid;
  grid-template-columns: 30% 40% 30%;
  /* 左、中、右部分宽度比例 */
  height: 2430px;
  position: absolute;
  width: 100%;
  z-index: 10;
  top: 270px;
}


.left-top-box {
  display: flex;
}
.close-button {
  position: fixed;
  right: 40px;
  top: 40px;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  border: 2px solid rgba(255,255,255,0.2);
  color: white;
  font-size: 80px;
  line-height: 96px;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 99999;

  &:hover {
    background: rgba(0,0,0,0.5);
    transform: scale(1.1);
  }
}

.nav-button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  border: none;
  color: #000;
  font-size: 60px;
  cursor: pointer;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.nav-button:hover {
  background-color: rgba(255, 255, 255, 0.8);
  transform: translateY(-50%) scale(1.1);
}

.nav-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
  transform: translateY(-50%) scale(1);
}

.prev-button {
  left: 15%;
}

.next-button {
  right: 15%;
  z-index: 99999;
}

.pagination-info {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 10px 20px;
  border-radius: 25px;
  font-size: 40px;
  z-index: 10000;
  display: flex;
  align-items: center;
  gap: 10px;
}
.greenBorder{
  background: #081418 !important;
  border: 4px solid rgba(30, 78, 89, 0.3) !important;
  border-radius: 18px !important;
  box-sizing: border-box !important;
}
.-h40px{
  height:calc(100% - 40px)
}
</style>
