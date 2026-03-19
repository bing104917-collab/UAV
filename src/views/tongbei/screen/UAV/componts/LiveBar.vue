<template>
  <!-- 分屏区域 -->
  <div class="middle-section" :class="gridClassName">
    <div class="live-toolbar">
      <span style="margin-right:20px;">分屏布局:</span>
      <div
class="live-toolbar-item" v-for="item in liveBarData" :key="item.name" @click="liveChange(item.name)"
        :class="{ active: activeItem === item.name }">
        <img class="svg-icon" :src="item.icon" />
        <span class="item-font">{{ item.name }}</span>
      </div>
    </div>
    <!-- 使用 v-for 生成 9 个子元素 -->
    <template v-for="(item,index) in liveData" :key="index">
      <div class="child-element">
        <div class="icon-container">
          <!-- {{item.liveSrc}} http://202.118.219.82:8080/live/8UUXN3500A02BW-165-0-7/hls.m3u8 -->

          <!-- // 修改视频元素ref绑定方式 -->

          <video 
            v-if="item.liveSrc && item.deviceStatus == 1" 
            :ref="(el) => videoRefs[index] = el" 
            :autoplay="true" 
            :muted="true"  
            controls  
            style="width: 100%; height: 100%;"
            >
              Your browser is too old which doesn't support HTML5 video.
          </video>



          <el-icon v-else>
            <VideoCamera />
          </el-icon>
        </div>
        <!-- 信息展示 -->
        <div class="info-container">
          <div class="info-content">
            <span>{{ item.liveName||'' }}</span>
            <div class="status-info " v-if="item.liveSrc && item.deviceStatus == 1" >
              <!-- <span class="dateFont">{{ currentDate }} | </span> -->
              <span class="timeFont">{{ currentTime }}</span>
              <!-- <span>'videoRef' + {{index}}</span> -->
              <!-- <span>信号: {{item.deviceStatus}}</span> -->
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { VideoCamera } from '@element-plus/icons-vue';
import { DeviceApi } from '@/api/tongbei/device'
import { ZLMRTCClient } from '@/utils/ZLMRTCClientOld.js';

const liveRef = ref(null);

// 导入图标
import svg_live1 from '@/assets/svgs/live1.svg';
import svg_live4 from '@/assets/svgs/live4.svg';
import svg_live9 from '@/assets/svgs/live9.svg';
import svg_live16 from '@/assets/svgs/live16.svg';
// import svg_live25 from '@/assets/svgs/live25.svg';

const props = defineProps({
  liveDatas: {
    type: Array,
    default: () => []
  }
});

defineOptions({ name: 'LiveBar' })

const liveBarData = ref([
  { name: '1', icon: svg_live1 },
  { name: '4', icon: svg_live4 },
  { name: '9', icon: svg_live9 },
  { name: '16', icon: svg_live16 },
  // { name: '25', icon: svg_live25 }
]);

const baseData = { liveName: '', liveSrc: '', deviceStatus: 0, dianliang: '', signal: '' } // 补充必要字段用于视频渲染

const liveData = ref([]);

const activeItem = ref('4');

// 新增计算属性，用于动态生成类名
const gridClassName = computed(() => {
  return `child-gird${activeItem.value}`;
});

watch(() => props.liveDatas, async (newVal, oldVal) => {
  // 添加 业务逻辑 对比  newVal oldVal 如果有变化 重新渲染
  if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
    	await liveChange(activeItem.value)
      await Promise.all(newVal.map( async (item,index) => { 
      // 使用Promise.all确保所有初始化完成
      if (item.deviceStatus == 1) {
        await handleStop(item.videoId)
        await handleStart(item.videoId)
        await initVideo(item.liveSrc, index, item.videoId)
      } 
      
    }))
  }
});

const emit = defineEmits(['activeChange'])


watch(() => activeItem.value, (newVal, oldVal) => {
  console.log('newVal', newVal, 'oldVal', oldVal)
  if(newVal != oldVal){
    emit('activeChange', newVal)
  }
});

const liveChange = (name: string) => {
  activeItem.value = name;
  const targetLength = parseInt(name, 10);
  //  处理 liveDatas 与 模块对应关系
  // liveDatas
  liveData.value = [] 
  if (props.liveDatas.length <= targetLength) {
    liveData.value = [...props.liveDatas];
    // 如果 liveData.value.length < targetLength，填充空对象
    for (let i = liveData.value.length; i < targetLength; i++) {
      liveData.value.push({ ...baseData });
    }
   
  } else {
    liveData.value = [...props.liveDatas];
    liveData.value.splice(targetLength);
  }

};

defineExpose({
  liveChange,
  liveRef
});

const handleStart = async (videoId) => {
  try {
    if (!videoId) {
      return
    }
    await DeviceApi.startLive({
      "url": `rtmp://${import.meta.env.VITE_HOST}:19935/live/222`,
      "video_id": videoId,
      "url_type": 4,
      "video_quality": 0
    })
    console.log('启动成功')
  } catch {
  } finally {
  }
}

const handleStop = async (videoId) => {
  console.warn('handleStop======>', videoId)
  try {
    if (!videoId) {
      return
    }
    await DeviceApi.stopLive({
      "url": `rtmp://${import.meta.env.VITE_HOST}:19935/live/222`,
      "video_id": videoId,
      "url_type": 4,
      "video_quality": 0
    })
    console.log('停止成功')
  } catch {
  } finally {
  }
}

const currentDate = ref('');
const currentTime = ref('');

let timeIntervalId: number | null = null;

// 定义获取当前时间的方法
const updateTime = () => {
  const now = new Date();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  // currentWeekday.value = weekdays[now.getDay()];
  currentDate.value = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  currentTime.value = now.toLocaleTimeString();
};


const player = ref(null) as any;

const videoRefs = ref([])

// 修改initVideo函数中的引用获取方式
const initVideo = (url: string, index, videoId) => {
  console.log("initVideo 播放器====>", url);
  if (!url) return;
  
  // 定义重试次数和间隔
  const MAX_RETRIES = 10;
  const RETRY_INTERVAL = 3000; // 1秒
  let retryCount = 0;
  
  const tryInitializeVideo = () => {
    const videoDom = videoRefs.value[index];
    
    if (!videoDom) {
      if (retryCount < MAX_RETRIES) {
        retryCount++;
        setTimeout(tryInitializeVideo, RETRY_INTERVAL);
      }
      return;
    }
  
    // 视频元素已找到，继续初始化播放器...
	player.value = new ZLMRTCClient.Endpoint({
    element: videoDom, // TML视频元素的ID或引用，用于显示接收到的远程媒体流。通常是一个<video>元素
		debug: false, // 指定是否启用调试模式。如果启用，则会输出调试日志，有助于问题的排查和调试。
		zlmsdpUrl: url, //这是一个URL，指向用于SDP（会话描述协议）消息交换的服务器。在WebRTC通信中，SDP消息用于协商媒体流的参数，如编解码器、IP地址和端口等。
		simulecast: false, //指定是否启用多路复用（Simulcast）。多路复用允许同时发送多个分辨率和比特率的视频流，以便客户端可以根据其网络条件和能力选择合适的流。
		useCamera: false, //指定是否使用摄像头作为视频源。如果为false，可能需要使用屏幕共享或其他视频源。
		audioEnable: true, //指定是否启用音频流。
		videoEnable: true, //指定是否启用视频流。
		recvOnly: true, //指定是否仅接收媒体流（即作为接收端）。如果为true，则不会发送本地媒体流到远端。
		usedatachannel: false, //指定是否使用数据通道（DataChannel）。数据通道允许在WebRTC连接上直接发送和接收任意数据。
		// resolution: {
		// 	w: 600,
		// 	h: 340,
		// },// 一个对象，指定期望的视频分辨率。包含w（宽度）和h（高度）属性。如果这两个值非零，则用于设置视频流的分辨率。
	});

	player.value.on(ZLMRTCClient.Events.WEBRTC_ICE_CANDIDATE_ERROR, function (e) {
		// ICE 协商出错
	});

	player.value.on(ZLMRTCClient.Events.WEBRTC_ON_REMOTE_STREAMS, function (e) {
		//获取到了远端流，尝试自动播放
		// 直接调用播放（支持静音自动播放策略）
		videoDom.play().catch(error => {
		});
	});
	player.value.on(ZLMRTCClient.Events.WEBRTC_OFFER_ANWSER_EXCHANGE_FAILED, async function (e) {
		// offer anwser 交换失败
		// player.value.destroy();
		// player.value = null;
    console.log("zml offer anwser 交换失败", e);
      if(e.code == -400){
       await handleStart(videoId)
       await tryInitializeVideo();
      }
	});

	player.value.on(ZLMRTCClient.Events.WEBRTC_ON_LOCAL_STREAM, function (s) {
		// 获取到了本地流
	});

	player.value.on(ZLMRTCClient.Events.CAPTURE_STREAM_FAILED, function (s) {
		// 获取本地流失败
	});

	player.value.on(ZLMRTCClient.Events.WEBRTC_ON_CONNECTION_STATE_CHANGE, function (state) {
		// RTC 状态变化 ,详情参考 https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/connectionState
	});

	player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_OPEN, function (event) {
	});

	player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_MSG, function (event) {
	});
	player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_ERR, function (event) {
	});
	player.value.on(ZLMRTCClient.Events.WEBRTC_ON_DATA_CHANNEL_CLOSE, function (event) {
	});
  };

  // 开始尝试初始化视频
  tryInitializeVideo();
};

//关闭流
const closePlayer = () => {
	if (player.value) {
		player.value?.close();
		player.value = null;
	}
};

onMounted(() => {
  // 初始化分屏
  liveChange(activeItem.value)

  updateTime();
  // 每秒更新一次时间
  timeIntervalId = setInterval(updateTime, 1000);
})

onUnmounted( async () => {

  await Promise.all(props.liveDatas.map( async (item, index) => { 
      // 使用Promise.all确保所有初始化完成
      if (item.deviceStatus == 1) {
        await handleStop(item.videoId)
      } 
      
  }))


  if (timeIntervalId) {
    clearInterval(timeIntervalId);
  }
});
</script>
<style scoped lang="less">
.middle-section {
  height: 2390px;
  position: absolute;
  width: calc(40% - 500px);
  z-index: 10;
  left: calc(30% + 250px);
  padding-top: 120px;
  top: 280px;


  .live-toolbar {

    font-size: 48px;
    height: 88px;
    line-height: 88px;
    color: rgba(235, 255, 253, 0.6);
    position: absolute;
    top: 0;
    left: 0;
    z-index: 100;
    display: flex;

    .live-toolbar-item {
      margin-right: 20px;
      box-sizing: border-box;
      cursor: pointer;
      border: 2px solid #4f4f4f;
      border-radius: 4px;
      width: 88px;
      height: 88px;
      text-align: center;
      position: relative;

      .svg-icon {
        width: 60px;
        height: 60px;
        fill: rgb(255, 255, 255) !important;
        vertical-align: middle;
        text-align: center;
        display: inline-flex;
        position: relative;
        opacity: 0.9;
        top: -6px;
      }

      .item-font {
        font-size: 40px;
        color: rgba(235, 255, 253, 0.6);
        text-align: center;
        width: 88px;
        font-weight: 700;
        line-height: 88px;
        position: absolute;
        top: 0;
        left: 0;
      }
    }

    .live-toolbar-item.active {
      border: 2px solid #79B897;
    }
  }

  .child-element {
    position: relative;
    background-color: #081418;
    border-radius: 1rem;
    overflow: hidden;
    border: 4px solid rgba(30, 78, 89, 0.3);
  }

  .child-element:hover {
    border: 4px solid #f7ce7b;
  }

  .icon-container {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    .el-icon {
      font-size: 8rem;
      color: rgba(74, 222, 128, 0.5);
    }
  }

  .info-container {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(0.125rem);
    padding: 0.25rem;
  }

  .info-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 46px;

    span {
      color: #4ade80;
    }
  }

  .status-info {
    display: flex;
    align-items: center;
    column-gap: 0.5rem;

    span {
      color: #d1d5db;
    }
  }


}


// 宫格布局
.child-gird1 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(1, 1fr);
  grid-template-rows: repeat(1, calc(100%-40px));
}

.child-gird4 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, calc(50%-40px));
}

.child-gird9 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, calc(33%-40px));
}

.child-gird16 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, calc(25%-40px));
}

.child-gird25 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(5, 1fr);
  grid-template-rows: repeat(5, calc(20%-40px));

  .info-content {
    font-size: 36px;
  }
}

.child-gird-l6 {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 140.5px);
}
</style>