<!-- 无人机 单任务详情 -->
<template>
  <div class="dashboard w-full h-[calc(100vh-(100vh*0.0625))] bg-[#0a1a1f] text-white overflow-hidden">
    <div
      class="h-[calc(100vh*0.0972)] bg-[#0c2028]/80 backdrop-blur-sm border-b border-[#1e4e59]/30 flex items-center justify-between px-8 relative">
      <!-- 左侧菜单 -->
      <div class="flex items-center space-x-8">
        <div class="flex items-center space-x-6">
          <button class="flex items-center space-x-2 text-gray-400 hover:text-emerald-400 transition-colors">
            <el-icon>
              <Monitor />
            </el-icon>
            <span>数据概览</span>
          </button>
          <button class="flex items-center space-x-2 text-emerald-300 hover:text-emerald-400 transition-colors">
            <el-icon>
              <Connection />
            </el-icon>
            <span>设备中心</span>
          </button>
          <button class="flex items-center space-x-2 text-gray-400 hover:text-emerald-400 transition-colors">
            <el-icon>
              <List />
            </el-icon>
            <span>任务中心</span>
          </button>
          <button class="flex items-center space-x-2 text-gray-400 hover:text-emerald-400 transition-colors">
            <el-icon>
              <Setting />
            </el-icon>
            <span>后台管理</span>
          </button>
        </div>
      </div>
      <!-- 中间标题 -->
      <h1 class="text-[32px] font-medium text-emerald-300 relative">
        <span class="relative">
          <div class="flex items-center space-x-4">
            <div class="relative">
              <i class="fa-solid fa-drone text-emerald-400 text-4xl"></i>
              <div class="absolute -inset-2 border border-emerald-500/20 rounded-full animate-pulse"></div>
            </div>
            <span class="relative">
              森林巡护调度指挥中心
              <!-- 文字装饰线 -->
              <div class="absolute h-full w-1 bg-gradient-to-b from-transparent via-emerald-500 to-transparent -left-4">
              </div>
              <div
                class="absolute h-full w-1 bg-gradient-to-b from-transparent via-emerald-500 to-transparent -right-4">
              </div>
              <!-- 科技感装饰 -->
              <div
                class="absolute -top-2 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-500">
              </div>
              <div
                class="absolute -bottom-2 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-500">
              </div>
              <!-- 角标装饰 -->
              <div class="absolute -left-8 -top-8 w-4 h-4 border-l-2 border-t-2 border-emerald-500/50"></div>
              <div class="absolute -right-8 -top-8 w-4 h-4 border-r-2 border-t-2 border-emerald-500/50"></div>
              <div class="absolute -left-8 -bottom-8 w-4 h-4 border-l-2 border-b-2 border-emerald-500/50"></div>
              <div class="absolute -right-8 -bottom-8 w-4 h-4 border-r-2 border-b-2 border-emerald-500/50"></div>
              <!-- 科技点缀 -->
              <div class="absolute top-1/2 -translate-y-1/2 -left-12 flex items-center space-x-1">
                <div class="w-1.5 h-1.5 bg-emerald-400 animate-pulse"></div>
                <div class="w-3 h-0.5 bg-emerald-500/50"></div>
                <div class="w-1.5 h-1.5 bg-emerald-400 animate-pulse delay-75"></div>
              </div>
              <div class="absolute top-1/2 -translate-y-1/2 -right-12 flex items-center space-x-1">
                <div class="w-1.5 h-1.5 bg-emerald-400 animate-pulse"></div>
                <div class="w-3 h-0.5 bg-emerald-500/50"></div>
                <div class="w-1.5 h-1.5 bg-emerald-400 animate-pulse delay-75"></div>
              </div>
              <!-- 光束效果 -->
              <div
                class="absolute -inset-4 bg-gradient-to-r from-emerald-500/5 via-emerald-400/10 to-emerald-500/5 blur-lg -z-10">
              </div>
            </span>
          </div>
        </span>
      </h1>
      <!-- 右侧时间日期 -->
      <div class="flex items-center space-x-4 text-emerald-300">
        <div class="text-2xl font-mono" id="currentTime">{{ new Date().toLocaleTimeString() }}</div>
        <div class="text-sm">{{ new Date().toLocaleDateString() }}</div>
      </div>
    </div>
    <div class="flex flex-col h-[calc(100vh-(100vh*0.0972))]">
      <!-- 展示模块 三行 -->
      <!-- 主要内容区域 -->
      <div class="w-full h-[calc(100vh-(100vh*0.15))] flex p-4">
        <!-- 左侧地图区域 -->
        <div :style="{ width: leftWidth + 'px' }" class="bg-[#0c2028]/80 rounded-lg p-2 border border-[#1e4e59]/30">
          <div id="mapContainer" class="w-full h-full"></div>
        </div>
        <!-- 拖拽分隔条 -->
        <div
class="w-1 mx-1.5 h-full cursor-col-resize relative group flex items-center justify-center"
          @mousedown="startResize" ref="dividerRef">
          <div class="h-[50px] w-full bg-[#1e4e59]/30 hover:bg-emerald-500/50 rounded-full relative">
            <div class="absolute inset-y-0 left-0 right-0 group-hover:bg-emerald-500/20 rounded-full"></div>
          </div>
        </div>
        <!-- 右侧控制区域 -->
        <div :style="{ width: rightWidth + 'px' }" class="flex flex-col gap-4">
          <!-- 上部分 - 80% -->
          <div class="h-[80%] bg-[#0c2028]/80 rounded-lg p-2 border border-[#1e4e59]/30 flex flex-wrap gap-2">
            <!-- 直播窗口 -->
            <div class="w-full h-full relative group overflow-hidden rounded-lg border border-[#1e4e59]/30">
              <img
src="https://ai-public.mastergo.com/ai/img_res/497cdf5062edb736995a4d774174ba3d.jpg"
                class="w-full h-full object-cover" alt="Forest Live Stream 2" />
              <div class="absolute top-2 left-2 flex items-center space-x-2 bg-black/50 px-2 py-1 rounded">
                <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span class="text-xs text-white">实时直播</span>
              </div>
              <button
                class="absolute top-2 right-2 flex items-center space-x-1 bg-black/50 hover:bg-black/70 text-white/80 hover:text-white px-3 py-1.5 rounded !rounded-button whitespace-nowrap transition-all">
                <el-icon>
                  <CircleClose />
                </el-icon>
                <span class="text-xs">退出</span>
              </button>
              <div class="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
                <p class="text-white text-sm">森林监控点 B-2</p>
              </div>
            </div>
          </div>
          <!-- 下部分 - 20% -->
          <div class="h-[20%] bg-[#0c2028]/80 rounded-lg p-2 border border-[#1e4e59]/30">
            <div class="flex h-full">
              <!-- 无人机基本信息 -->
              <div class="w-[20%] border-r border-[#1e4e59]/30 p-2">
                <div class="flex flex-col space-y-2">
                  <div class="flex items-center justify-between text-[14px]">
                    <span class="text-gray-400">信号强度</span>
                    <div class="flex items-center space-x-1">
                      <i class="fa-solid fa-signal text-emerald-400 text-xs"></i>
                      <span class="text-emerald-400">85%</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between text-[14px]">
                    <span class="text-gray-400">电池电量</span>
                    <div class="flex items-center space-x-1">
                      <i class="fa-solid fa-battery-three-quarters text-emerald-400 text-xs"></i>
                      <span class="text-emerald-400">78%</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between text-[14px]">
                    <span class="text-gray-400">飞行高度</span>
                    <div class="flex items-center space-x-1">
                      <i class="fa-solid fa-arrow-up text-emerald-400 text-xs"></i>
                      <span class="text-emerald-400">120m</span>
                    </div>
                  </div>
                </div>
              </div>
              <!-- 罗盘图片 -->
              <div class="w-[40%] border-r border-[#1e4e59]/30 p-2 flex items-center justify-center">
                <img
src="https://ai-public.mastergo.com/ai/img_res/b2981c9c050956f4b85a98f92d0f00a3.jpg"
                  class="h-full object-contain" alt="Digital Compass" />
              </div>
              <!-- 任务基本信息 -->
              <div class="w-[20%] border-r border-[#1e4e59]/30 p-2">
                <div class="flex flex-col space-y-2">
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-gray-400">任务编号</span>
                    <span class="text-emerald-400">T-2024021501</span>
                  </div>
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-gray-400">任务名称</span>
                    <span class="text-emerald-400">东部林区巡航</span>
                  </div>
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-gray-400">任务类型</span>
                    <span class="text-emerald-400">常规巡航</span>
                  </div>
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-gray-400">剩余时间</span>
                    <span class="text-emerald-400">01:45:32</span>
                  </div>
                </div>
              </div>
              <!-- 操作按钮 -->
              <div class="w-[15%] p-2">
                <div class="flex flex-col space-y-2 h-full">
                  <button
                    class="flex items-center justify-center space-x-2 px-4 py-1.5 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 !rounded-button whitespace-nowrap text-xs">
                    <span>一键返航</span>
                  </button>
                  <button
                    class="flex items-center justify-center space-x-2 px-4 py-1.5 rounded bg-yellow-600/20 hover:bg-yellow-600/30 border border-yellow-500/30 text-yellow-400 !rounded-button whitespace-nowrap text-xs">
                    <span>紧急降落</span>
                  </button>
                  <button
                    class="flex items-center justify-center space-x-2 px-4 py-1.5 rounded bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 !rounded-button whitespace-nowrap text-xs">
                    <i class="fa-solid fa-octagon-exclamation text-xs"></i>
                    <span>急停</span>
                  </button>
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
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { Monitor, Clock, ArrowUp, Location, Connection, List, Setting, VideoCamera, CircleClose } from '@element-plus/icons-vue';
// 添加时钟更新
const currentTime = ref(new Date().toLocaleTimeString());
let timer: number;
onMounted(() => {
  timer = window.setInterval(() => {
    currentTime.value = new Date().toLocaleTimeString();
  }, 1000);
  const chartDom = document.getElementById('mapContainer');
  if (chartDom) {
    const myChart = echarts.init(chartDom);
    const option = {
      animation: false,
      backgroundColor: 'transparent',
      geo: {
        map: 'china',
        roam: true,
        label: {
          show: true,
          color: '#4ade80'
        },
        itemStyle: {
          areaColor: '#081418',
          borderColor: '#1e4e59',
          borderWidth: 1
        },
        emphasis: {
          label: {
            color: '#fff'
          },
          itemStyle: {
            areaColor: '#0c2028'
          }
        }
      },
      series: [
        {
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: [
            { name: 'Forest Guardian-01', value: [103.751652, 29.582636] },
            { name: 'Sky Patrol-02', value: [110.198293, 34.372516] },
            { name: 'Eco Sentinel-03', value: [118.763232, 32.061707] },
            { name: 'Nature Watch-04', value: [113.536025, 27.816432] },
            { name: 'Green Scout-05', value: [108.924274, 39.331951] }
          ],
          symbolSize: 15,
          symbol: 'path://M937.984 825.344l-188.416-261.12 1.024-1.536c17.92-25.6 27.136-56.32 27.136-87.808 0-21.504-4.608-43.008-13.312-62.976l-161.28-363.52c-2.048-4.608-5.632-8.704-10.24-11.264-4.096-2.56-9.216-3.584-14.336-3.072s-9.728 2.56-13.312 6.144c-1.536 1.536-2.56 3.072-3.584 4.608L348.16 412.672c-19.968 19.968-30.72 46.592-30.72 74.752 0 28.16 10.752 54.784 30.72 74.752l1.024 1.024-187.904 260.608c-8.192 11.264-9.728 25.6-4.096 38.4 5.632 12.8 17.408 21.504 31.232 23.04l355.84 40.96c3.072 0.512 6.144 0.512 9.216 0l355.84-40.96c13.824-1.536 25.6-10.24 31.232-23.04 4.608-12.8 3.072-27.648-5.12-38.912zM691.2 721.92l43.52 60.416-175.616 20.48-176.128-20.48 43.52-60.416h264.704z',
          itemStyle: {
            color: '#4ade80'
          },
          label: {
            show: true,
            position: 'top',
            color: '#4ade80',
            formatter: '{b}',
            fontSize: 12,
            distance: 10
          },
          rippleEffect: {
            period: 4,
            scale: 4,
            brushType: 'stroke'
          }
        },
        {
          name: '覆盖范围',
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: [
            { name: 'Forest Guardian-01', value: [103.751652, 29.582636] },
            { name: 'Sky Patrol-02', value: [110.198293, 34.372516] },
            { name: 'Eco Sentinel-03', value: [118.763232, 32.061707] },
            { name: 'Nature Watch-04', value: [113.536025, 27.816432] },
            { name: 'Green Scout-05', value: [108.924274, 39.331951] }
          ],
          symbolSize: 100,
          itemStyle: {
            color: 'rgba(74, 222, 128, 0.08)',
            borderColor: 'rgba(74, 222, 128, 0.2)',
            borderWidth: 2
          },
          showEffectOn: 'render',
          rippleEffect: {
            period: 6,
            scale: 4,
            brushType: 'stroke'
          },
          hoverAnimation: true,
          zlevel: 1
        },
        {
          type: 'lines',
          coordinateSystem: 'geo',
          zlevel: 2,
          effect: {
            show: true,
            period: 6,
            trailLength: 0.7,
            color: '#4ade80',
            symbolSize: 3
          },
          lineStyle: {
            color: '#4ade80',
            width: 1,
            opacity: 0.4,
            curveness: 0.2
          },
          data: dronePathCoords.map(coords => ({
            coords: coords
          }))
        }
      ]
    };
    option && myChart.setOption(option);
    window.addEventListener('resize', () => {
      myChart.resize();
    });
  }
});
onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});
const handleSwitchLive = () => {
  // handle switch live stream
};
import * as echarts from 'echarts';
// 添加 CSS 动画
const style = document.createElement('style');
style.textContent = `
  @keyframes ping {
  0% {
  transform: scale(1);
  opacity: 1;
  }
  75%, 100% {
  transform: scale(2);
  opacity: 0;
  }
  }
  .animate-ping {
  animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
  }
  `;
document.head.appendChild(style);
const dronePathCoords = [
  [
    [103.751652, 29.582636],
    [104.751652, 30.582636],
    [105.751652, 31.582636],
    [106.751652, 32.582636]
  ],
  [
    [110.198293, 34.372516],
    [111.198293, 35.372516],
    [112.198293, 36.372516]
  ],
  [
    [118.763232, 32.061707],
    [119.763232, 33.061707],
    [120.763232, 34.061707]
  ]
];
// 无人机列表数据
interface Drone {
  id: string;
  status: string;
  battery: number;
  task: string;
}
const droneList = ref<Drone[]>([]);
const leftWidth = ref(600);
const rightWidth = ref(800);
const isDragging = ref(false);
const startX = ref(0);
const startLeftWidth = ref(0);
const dividerRef = ref<HTMLElement | null>(null);
const startResize = (e: MouseEvent) => {
  isDragging.value = true;
  startX.value = e.clientX;
  startLeftWidth.value = leftWidth.value;
  // 添加事件监听
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);
  // 防止文本选中
  document.body.style.userSelect = 'none';
};
const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return;
  const deltaX = e.clientX - startX.value;
  const newLeftWidth = startLeftWidth.value + deltaX;
  // 限制最小宽度
  const minWidth = 300;
  const containerWidth = 1400; // 总宽度估算值
  if (newLeftWidth >= minWidth && newLeftWidth <= containerWidth - minWidth) {
    leftWidth.value = newLeftWidth;
    rightWidth.value = containerWidth - newLeftWidth - 15; // 15px为分隔条和padding的总宽度
  }
};
const handleMouseUp = () => {
  isDragging.value = false;
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('mouseup', handleMouseUp);
  document.body.style.userSelect = '';
  // 重新调整地图大小
  nextTick(() => {
    const chartDom = document.getElementById('mapContainer');
    if (chartDom) {
      const chart = echarts.getInstanceByDom(chartDom);
      chart?.resize();
    }
  });
};
const viewDevice = (device: Drone) => {
  // 查看设备详情
  console.log('查看设备:', device);
};
</script>
<style scoped>
.cursor-col-resize {
  cursor: col-resize;
}

.dashboard :deep(.el-input__wrapper) {
  background-color: rgba(15, 47, 61, 0.4) !important;
  border-color: #1e4e59 !important;
  box-shadow: none !important;
}

.dashboard :deep(.el-input__inner) {
  color: #4ade80 !important;
}

/* 自定义滚动条样式 */
.dashboard :deep(::-webkit-scrollbar) {
  width: 6px;
}

.dashboard :deep(::-webkit-scrollbar-track) {
  background: rgba(15, 47, 61, 0.4);
  border-radius: 3px;
}

.dashboard :deep(::-webkit-scrollbar-thumb) {
  background: rgba(74, 222, 128, 0.3);
  border-radius: 3px;
}

.dashboard :deep(::-webkit-scrollbar-thumb:hover) {
  background: rgba(74, 222, 128, 0.5);
}
</style>