<template>
  <v-scale-screen width="1080" height="1920" >
    <WebSocketProvider>
    <div class="mobile-layout-container">
      <!-- 移动端头部 -->
      <div class="mobile-header">
        <SuperScreenHeader />
      </div>
      
      <!-- 移动端内容区域 - 纵向滚动布局 -->
      <div class="mobile-content">
        <!-- 第二行：飞行日志和地图 -->
        <div class="mobile-row">
          <div class="mobile-card map-container">
            <!-- 3D地图Cesium -->
            <FlightMap3d :kmz-url="kmzUrl" :details-data="detailsData" :uav-info="uavInfo" :home-center="homeCenter" />
          </div>
        </div>
        
        <!-- 第三行：直播和电量 -->
        <div class="mobile-row">
          <div class="mobile-card live-container " style="height: 800px;">
            <!-- 直播模块 -->

            <LiveBarOne 
              :key="`dock-${dockSn}`"
              v-show="uavShow == false && dockSn" 
              :live-sn="dockSn" 
            />

            <LiveBarOne 
              :key="`uav-${uavSn}-${taskId}`"
              v-if="uavShow == true && uavSn" 
              :dock-sn="dockSn" 
              :live-sn="uavSn" 
              :live-type="'99-0-0'" 
              :task-id="taskId" 
            />
            <!-- 电量模块 -->
            <BatteryModule v-if="uavShow == true && uavSn" :width="'100%'" :scale="1.5" class="battery-overlay" />
          </div>
        </div>
        
        <!-- 第四行：飞行素材 -->
        <div class="mobile-row">
          <FlightMaterial class="mobile-card" :images="images" :iot-length="iotLength" @preview="handlePanoramaPreview" />
        </div>

        <!-- 第五行：飞行罗盘 -->
        <div class="mobile-row">
          <FlightCompass class="mobile-card" :dock-sn="dockSn" :uav-sn="uavSn" :task-id="taskId" group-id="2222" :uav-show="uavShow" @take-off="takeOff" />
        </div>
      </div>
      
    </div>
    <TaskDialog ref="taskDialogRef" @confirm="subTask" />
    <!-- 全景预览组件 -->
    <PanoramaViewer 
      v-model="showPanoramaViewer" 
      :url="currentPanoramaUrl"
      :markers-data="allTaskImages"
      ref="panoRef"
      @preview-image="handlePanoramaMarkerClick"
      @update:url="(url) => currentPanoramaUrl = url"
    />
    </WebSocketProvider>
  </v-scale-screen>
  
  <div v-if="fullScreen" class="fullscreen-preview" @click="fullScreen = false">
      <img :src="images[previewIndex]" class="preview-image" @click.stop />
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

// 引入子组件
import SuperScreenHeader from './componts/mobile/SuperScreenHeader.vue'; // 引入 SuperScreenHeader  头部组件 
import LiveBarOne from './componts/mobile/LiveBarOne.vue'; // 引入 LiveBar 直播组件
import FlightMap3d from './componts/map/mapContainerMobile.vue'; // 引入 FlightMap3d 飞行地图组件
import FlightCompass from './componts/mobile/FlightCompass.vue'; // 引入 FlightCompass 飞行罗盘组件
import FlightMaterial from './componts/mobile/FlightMaterial.vue' // 引入 FlightMaterial 飞行素材组件
import BatteryModule from './componts/mobile/BatteryModule.vue'; // 引入 BatteryModule 电量模块组件
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';

// 扩展 Window 接口以包含自定义属性
declare global {
  interface Window {
    uavShowTimeout: NodeJS.Timeout | null;
  }
}
import { TaskDetailApi } from '@/api/tongbei/taskdetail'
import { DeviceApi } from '@/api/tongbei/device'
import * as ConfigApi from '@/api/infra/config'
import EventBus from '@/event-bus'
import WebSocketProvider from '@/components/WebSocketProvider/WebSocketProvider.vue'
import TaskDialog from "./components/mobileTaskDialog.vue"; // 引入 TaskDialog 弹窗组件
import { useDockStore } from '@/store/modules/dock/useDockStore'
import PanoramaViewer from '@/views/tongbei/file/components/Panorama/PanoramaViewer.vue'; // 引入全景图预览组件
const store = useDockStore()

const drawer = ref(false); // 抽屉的显示
const deviceSn = ref(""); // 设备sn
const childSn = ref(""); // 子设备sn


const router = useRouter();
const route = useRoute() // 路由

const homeCenter = ref([126.62216379205103, 45.72239236125496])
const uavInfo = ref({
});

const images = ref<string[]>([])
// 当前选中的索引
const fullScreen = ref(false);
const previewIndex = ref(-1);

const uavShow = ref(false) // 无人机显示
const taskDialogRef = ref(null);
const row = ref<any>({});

const clearImages = () => {
  images.value = [];
  iotLength.value = 0
  allTaskImages.value = []
};
const takeOff = (taskId: number) => {
  if(taskId){
    clearImages()
    localStorage.setItem('cachedTaskId', taskId.toString());
    initFun(taskId)
  }
};

// 南北河设备信息
// const dockSn = ref('8UUXN2R00A01HY');
// const uavSn = ref('1581F8HGX253800A038L');

// const liveSn0 = ref('8UUXN2R00A01HY-165-0-7');
// const liveSn1 = ref('1581F8HGX253800A038L-99-0-0');

const panoRef = ref<any>(null);
const openPanoramaAndMarkLinKeLou = async () => {
  // showPanoramaViewer.value = true
  await nextTick()
  setTimeout(() => {
    panoRef.value?.markLinKeLou()
    panoRef.value?.markSportsHall()
  }, 300)
}

// 默认设备信息
const taskId = ref(Number(route.query.taskId) || 0)
const dockSn = ref((route.query.deviceSn as string) || '8UUXN3500A02BW')
const uavSn = ref((route.query.uavSn as string) || '1581F8HGX252U00A028G')
const jobId = ref(Number(route.query.jobId) || 0)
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

// 全景图相关状态
const showPanoramaViewer = ref(false)
const currentPanoramaUrl = ref('')
const allTaskImages = ref<string[]>([]) // 存储当前任务的所有图片 URL

// 触发打点的统一函数
const triggerPanoramaMarkers = (attempts = 0) => {
  if (!showPanoramaViewer.value) return
  
  if (!panoRef.value) {
    if (attempts < 10) {
      setTimeout(() => triggerPanoramaMarkers(attempts + 1), 200)
    }
    return
  }
  
  console.log('[Panorama] 触发打点调用', { hasPanoRef: true, attempts });
  
  const points = [
    { name: '林科楼', yaw: -1, pitch: -1 ,distance: 20},
    { name: '体育馆', yaw: 2.9, pitch: -0.24 ,distance: 300}
  ]

  points.forEach(p => panoRef.value?.markPoint(p))
}

// 监听全景图 URL 变化或显示状态变化
watch([currentPanoramaUrl, showPanoramaViewer], async ([newUrl, visible]) => {
  if (newUrl && visible) {
    await nextTick()
    // 立即触发，让子组件内部队列去处理时序
    triggerPanoramaMarkers()
  }
})

// 处理图片预览点击
const handlePanoramaPreview = async (index: number) => {
  const url = images.value[index]
  if (url) {
    currentPanoramaUrl.value = url
    showPanoramaViewer.value = true
    // 这里不再需要手动调用 markLinKeLou，因为 watch(currentPanoramaUrl) 会处理
  }
}

// 处理全景图中的平面图点击预览
const handlePanoramaMarkerClick = (url: string) => {
  // 直接更新当前 URL，触发 PanoramaViewer 内部切换
  currentPanoramaUrl.value = url
}

const handlePreview = (index: number) => {
  previewIndex.value = index;
  fullScreen.value = true;
};


const taskStatus = ref(0) // 任务状态

const mp4Arr = ref<string[]>([])
const iotLength = ref(0)

// 监听 detailsData 变化，收集所有图片用于传递给全景组件
watch(() => detailsData.value.file, (newFiles) => {
  console.log('mobileTaskDetails - detailsData.file changed:', newFiles)
  if (newFiles && Array.isArray(newFiles)) {
    // 确保是字符串数组
    allTaskImages.value = [...newFiles]
    console.log('mobileTaskDetails - Updated allTaskImages:', allTaskImages.value)
  }
}, { immediate: true, deep: true })

// 另外监听 images 计算属性，以防 detailsData.file 结构不同
watch(() => images.value, (newImages) => {
    console.log('mobileTaskDetails - images computed property changed:', newImages)
    if (newImages && newImages.length > 0) {
        allTaskImages.value = [...newImages]
    }
}, { immediate: true })

const getPhotoList = async () => { 
  try {
    if (!jobId.value) return
    const res = await DeviceApi.getFilesByJobId(jobId.value)
    // console.log('getPhotoList ======', res, res.length ,  iotLength.value );
    
    if (res?.length > 0) {
      // 使用临时变量避免直接修改响应式数组
      const newImages = [];
      const newMp4 = [];
      
      const uniqueKeys = new Set<string>([...images.value]); // 保留已有唯一键值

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
  // console.error('setDockInfo', data);
  uavInfo.value = data.deviceInfo[uavSn.value];
  if(uavInfo.value){
    EventBus.emit('uavInfo', uavInfo.value)
  }
  // uavInfo.value = data.uavInfo

 
 
  if(data.dockInfo[dockSn.value]?.basicOsd?.modeCode== 'WORKING'){
    //  console.log('setDockInfo ====================> data.modeCode', data.modeCode)
    // console.log('parameter ====================>', data.modeCode)
    
    // 如果已经在显示无人机直播，不需要重新设置定时器
    if (uavShow.value === true) {
      return;
    }
    
    // 如果定时器已经在运行，不需要重新设置
    if (window.uavShowTimeout) {
      return;
    }
    
    // 设置定时器，3秒后切换到无人机直播
    window.uavShowTimeout = setTimeout(() => {
      uavShow.value = true;
      window.uavShowTimeout = null; // 定时器执行完成后清除引用
    }, 3000);
    
  }else{
    // console.log('setDockInfo ====================> other', data.modeCode)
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
// watch(uavShow, (newVal, oldVal) => {
//   if (newVal) {
//     // console.log('uavShow 变化了 ==========>', newVal , oldVal);
//     EventBus.emit('setDockSn', { dockSn: dockSn.value });
//   }
// });

watch(() => store.deviceState, data => {
    //  console.log('store.deviceState ====>',data)
     setDockInfo(data)

    //  DJIdeviceInfo.dock = data.dockInfo[selectedDevice1.value.deviceSn]
    //  DJIdeviceInfo.device = data.deviceInfo[selectedDevice1.value.uavSn]
    }, {
      deep: true
})




const showMegaphone = ref(false); // 控制喊话器显示状态

const openHmsList = (row) => {
  console.log("openHmsList", row);
  drawer.value = true;
};

const subTask = (params) => {
  console.log("params", params);
};



onMounted(async () => {
  let token = '78e7a5220f554715afd28ad9b0c871b1' 
  console.log('token===>', token)
   // 7aa72767ce5d478e83d1971b118ccc1e 这是获取到的token
  
  // 如果URL中有token参数，覆盖系统token
  if (token && typeof token === 'string') {
    // 导入token管理工具
    import('@/utils/auth').then(({ setToken }) => {
      // 设置token到系统缓存
      setToken({
        accessToken: token,
        refreshToken: token,
        id: 0,
        userId: 0,
        userType: 0,
        clientId: '',
        expiresTime: Date.now() + 3600000 * 24 * 30 // 默认30天过期
      });
      console.log('URL token已覆盖系统token');
    }).catch(error => {
      console.error('导入token工具失败:', error);
    });
  } else if (token) {
    console.warn('URL中的token参数不是字符串类型，无法处理:', token);
  }
  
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
  // 获取缓存的那taskId
  const cachedTaskId = localStorage.getItem('cachedTaskId');
    if (cachedTaskId || route.query.taskId) {
      taskId.value = Number(cachedTaskId || route.query.taskId);
      await initFun(taskId.value)
    }


  // if (route.query.taskId) {
  //   await initFun(route.query.taskId)
  // }else{
  //   console.log('演示模式')
  //   taskId.value = 349
  //   await initFun(349)
  // }
})


onUnmounted(() => {
  if (timer1.value) clearInterval(timer1.value);
  EventBus.off('toggle-megaphone');
  EventBus.off('requestDockSn');
  EventBus.off('closeMegaphone');
  EventBus.off("dockInfo", setDockInfo);
});

</script>

<style scoped lang="less">
.mobile-layout-container {
  width: 100%;
  // height: 100vh;
  background-image: url('@/assets/imgs/images/bgscreen.png');
  background-size: cover;
  background-position: center;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.mobile-header {
  height: 160px;
  flex-shrink: 0;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.mobile-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  overflow-y: auto;
  overflow-x: hidden;
  
  // 自定义滚动条
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;
    
    &:hover {
      background: rgba(255, 255, 255, 0.5);
    }
  }
}

.mobile-row {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  
  // 第一行：3D地图 - 需要较大高度
  &:nth-child(1) {
    .mobile-card {
      flex: 1;
      min-width: 100%;
      min-height: 400px;
      height: auto;
    }
  }
  
  // 第二行：直播和电量 - 中等高度
  &:nth-child(2) {
    .mobile-card {
      flex: 1;
      min-width: 100%;
      min-height: 300px;
      height: auto;
    }
  }
  
  // 第三行：飞行素材 - 固定高度
  &:nth-child(3) {
    .mobile-card {
      flex: 1;
      min-width: 100%;
      min-height: 240px;
      height: auto;
    }
  }
  
  // 第四行：飞行罗盘 - 需要最大高度
  &:nth-child(4) {
    .mobile-card {
      flex: 1;
      min-width: 100%;
      min-height: 600px;
      height: auto;
    }
  }
}

.mobile-card {
  background: #081418;
  border: 2px solid rgba(30, 78, 89, 0.3);
  border-radius: 12px;
  box-sizing: border-box;
  padding: 16px;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    border-color: rgba(30, 78, 89, 0.6);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  // 确保内部组件正确显示
  & > * {
    width: 100%;
    height: 100%;
  }
}

.map-container {
  position: relative;
  
  .megaphone-overlay {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 40%;
    height: 60%;
    z-index: 100;
    background: rgba(0, 0, 0, 0.7);
    border-radius: 8px;
  }
}

.live-container {
  position: relative;
  
  .battery-overlay {
    position: absolute;
    bottom: -20px;
    right: 0;
    width: 200px;
    height: 80px;
    z-index: 100;
    padding: 0 14px;
  }
}

* {
  font-size: 16px;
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
    min-width: 300px;
    max-width: 90%;
    max-height: 90%;
    object-fit: contain;
  }
}

.close-button {
  position: fixed;
  right: 20px;
  top: 20px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  border: 2px solid rgba(255,255,255,0.2);
  color: white;
  font-size: 24px;
  line-height: 40px;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 99999;

  &:hover {
    background: rgba(0,0,0,0.5);
    transform: scale(1.1);
  }
}

// 响应式适配 - 基于1080×1920优化
@media (max-width: 1080px) {
  .mobile-header {
    height: 100px;
    padding: 0 16px;
  }
  
  .mobile-content {
    padding: 12px;
    gap: 12px;
  }
  
  .mobile-row {
    gap: 12px;
    
    // 调整各行的最小高度
    &:nth-child(1) .mobile-card { min-height: 350px; }
    &:nth-child(2) .mobile-card { min-height: 250px; }
    &:nth-child(3) .mobile-card { min-height: 200px; }
    &:nth-child(4) .mobile-card { min-height: 500px; }
  }
  
  .mobile-card {
    padding: 12px;
  }
  
  * {
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .mobile-header {
    height: 120px;
    padding: 0 12px;
  }
  
  .mobile-content {
    padding: 8px;
    gap: 8px;
  }
  
  .mobile-row {
    gap: 8px;
    
    // 进一步调整高度以适应小屏幕
    &:nth-child(1) .mobile-card { min-height: 300px; }
    &:nth-child(2) .mobile-card { min-height: 200px; }
    &:nth-child(3) .mobile-card { min-height: 180px; }
    &:nth-child(4) .mobile-card { min-height: 450px; }
  }
  
  .mobile-card {
    padding: 8px;
    border-radius: 8px;
  }
  
  * {
    font-size: 12px;
  }
  
  .close-button {
    width: 36px;
    height: 36px;
    font-size: 20px;
    line-height: 32px;
    right: 12px;
    top: 12px;
  }
}

@media (max-width: 480px) {
  .mobile-header {
    height: 100px;
    padding: 0 8px;
  }
  
  .mobile-content {
    padding: 6px;
    gap: 6px;
  }
  
  .mobile-row {
    gap: 6px;
    
    // 最小高度适配小屏幕
    &:nth-child(1) .mobile-card { min-height: 250px; }
    &:nth-child(2) .mobile-card { min-height: 180px; }
    &:nth-child(3) .mobile-card { min-height: 160px; }
    &:nth-child(4) .mobile-card { min-height: 400px; }
  }
  
  .mobile-card {
    padding: 6px;
    border-radius: 6px;
  }
  
  * {
    font-size: 11px;
  }
}

// 针对超小屏幕的优化
@media (max-width: 360px) {
  .mobile-header {
    height: 90px;
  }
  
  .mobile-content {
    padding: 4px;
    gap: 4px;
  }
  
  .mobile-row {
    gap: 4px;
    
    &:nth-child(1) .mobile-card { min-height: 220px; }
    &:nth-child(2) .mobile-card { min-height: 160px; }
    &:nth-child(3) .mobile-card { min-height: 140px; }
    &:nth-child(4) .mobile-card { min-height: 350px; }
  }
  
  .mobile-card {
    padding: 4px;
  }
}
</style>


