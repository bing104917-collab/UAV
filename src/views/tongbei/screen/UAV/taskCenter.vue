<!-- 无人机 任务中心 -->
<template>
  <div class="dashboard w-full h-[calc(100vh-(100vh*0.0625))] bg-[#0a1a1f] text-white overflow-hidden">
    <!-- 顶部导航栏 -->
    <ScreenHeader />
    
    <div class="flex flex-col h-[calc(100vh-(100vh*0.0972))]">
      <!-- 展示模块 三行 -->
      <div class="w-full p-4 bg-[#0c2028]/80 backdrop-blur-sm border-b border-[#1e4e59]/30">
        <!-- 时间切换 -->
        <div class="flex justify-end mb-3">
          <div class="flex space-x-2.5 w-60">
            <button
              class="w-[70px] py-1.5 text-sm font-medium transition-colors text-emerald-300 bg-emerald-600 hover:bg-emerald-700 !rounded-button whitespace-nowrap">年</button>
            <button
              class="w-[70px] py-1.5 text-sm font-medium transition-colors text-emerald-300 bg-emerald-800/50 hover:bg-emerald-700 !rounded-button whitespace-nowrap">月</button>
            <button
              class="w-[70px] py-1.5 text-sm font-medium transition-colors text-emerald-300 bg-emerald-800/50 hover:bg-emerald-700 !rounded-button whitespace-nowrap">周</button>
          </div>
        </div>
        <div class="grid grid-cols-4 gap-4">
          <!-- 任务总数 -->
          <div class="bg-emerald-800/20 rounded-lg p-4">
            <div class="flex justify-between items-center mb-2">
              <div class="text-emerald-400 text-sm">任务总数</div>
              <el-icon class="text-emerald-400">
                <List />
              </el-icon>
            </div>
            <div class="text-3xl font-bold text-emerald-300 mb-2">3,642</div>
            <div class="flex items-center text-xs text-emerald-400/60">
              <el-icon class="mr-1">
                <ArrowUp />
              </el-icon>
              较上月增长 8.5%
            </div>
          </div>
          <!-- 常规巡署任务数 -->
          <div class="bg-emerald-800/20 rounded-lg p-4">
            <div class="flex justify-between items-center mb-2">
              <div class="text-emerald-400 text-sm">常规巡署任务数</div>
              <el-icon class="text-emerald-400">
                <Monitor />
              </el-icon>
            </div>
            <div class="text-3xl font-bold text-emerald-300 mb-2">2,865</div>
            <div class="flex items-center text-xs text-emerald-400/60">
              <el-icon class="mr-1">
                <ArrowUp />
              </el-icon>
              占比 78.6%
            </div>
          </div>
          <!-- 应急任务数 -->
          <div class="bg-emerald-800/20 rounded-lg p-4">
            <div class="flex justify-between items-center mb-2">
              <div class="text-emerald-400 text-sm">应急任务数</div>
              <el-icon class="text-emerald-400">
                <Timer />
              </el-icon>
            </div>
            <div class="text-3xl font-bold text-emerald-300 mb-2">777</div>
            <div class="flex items-center text-xs text-emerald-400/60">
              <el-icon class="mr-1">
                <ArrowUp />
              </el-icon>
              占比 21.4%
            </div>
          </div>
          <!-- 执行中任务 -->
          <div class="bg-emerald-800/20 rounded-lg p-4">
            <div class="flex justify-between items-center mb-2">
              <div class="text-emerald-400 text-sm">执行中任务</div>
              <el-icon class="text-emerald-400">
                <Connection />
              </el-icon>
            </div>
            <div class="text-3xl font-bold text-emerald-300 mb-2">5</div>
            <div class="flex items-center text-xs text-emerald-400/60">
              <el-icon class="mr-1">
                <ArrowUp />
              </el-icon>
              完成率 98.2%
            </div>
          </div>
        </div>
        <!-- 图表区域 -->
        <div class="flex flex-col gap-4 mt-4">
          <!-- 第二行 -->
          <div class="flex gap-4">
            <!-- 任务数统计 -->
            <div class="w-1/2 bg-emerald-800/20 rounded-lg p-4">
              <div class="flex justify-between items-center mb-4">
                <div class="text-emerald-400 text-sm flex items-center">
                  <el-icon class="mr-2">
                    <DataLine />
                  </el-icon>
                  任务数统计
                </div>
              </div>
              <div class="w-full h-[120px]" ref="flightChartRef"></div>
            </div>
            <!-- 设备状态统计 -->
            <div class="w-1/2 bg-emerald-800/20 rounded-lg p-4">
              <div class="flex justify-between items-center mb-4">
                <div class="text-emerald-400 text-sm flex items-center">
                  <el-icon class="mr-2">
                    <Connection />
                  </el-icon>
                  任务类型统计
                </div>
              </div>
              <div class="w-full h-[120px]" ref="deviceStatusChartRef"></div>
            </div>
          </div>
        </div>
      </div>
      <!-- 任务列表区域 -->
      <div class="w-full bg-[#0c2028]/80 backdrop-blur-sm border-b border-[#1e4e59]/30 p-4">
        <!-- 筛选区域 -->
        <div class="mb-4 flex items-center space-x-4">
          <div class="flex items-center space-x-2 flex-1">
            <el-input v-model="searchKeyword" placeholder="搜索任务名称/编号" class="w-64 text-sm">
              <template #prefix>
                <el-icon>
                  <Search />
                </el-icon>
              </template>
            </el-input>
            <el-select v-model="taskStatus" placeholder="任务状态" class="w-32">
              <el-option label="全部" value="" />
              <el-option label="待执行" value="pending" />
              <el-option label="执行中" value="processing" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
            <el-select v-model="taskType" placeholder="任务类型" class="w-32">
              <el-option label="全部" value="" />
              <el-option label="遥感问题" value="remote" />
              <el-option label="巡护事件核查" value="patrol" />
              <el-option label="扩地边" value="expansion" />
              <el-option label="变色木" value="wood" />
              <el-option label="疑似热点" value="hotspot" />
              <el-option label="非法闯入" value="intrusion" />
              <el-option label="其他" value="other" />
            </el-select>
          </div>
        </div>
        <!-- 任务列表 -->
        <el-table :data="taskList" style="width: 100%">
          <el-table-column prop="id" label="任务编号" width="150">
            <template #default="{ row }">
              <span class="whitespace-nowrap">{{ row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="source" label="任务来源" width="120" />
          <el-table-column prop="description" label="任务描述" min-width="200" show-overflow-tooltip />
          <el-table-column prop="type" label="任务类型" width="120" />
          <el-table-column prop="location" label="位置" width="150" show-overflow-tooltip />
          <el-table-column prop="status" label="任务状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" class="!rounded-button whitespace-nowrap">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="180" />
          <el-table-column prop="owner" label="负责人" width="120" />
          <el-table-column prop="device" label="设备信息" width="120" show-overflow-tooltip />
          <el-table-column label="操作" width="80" fixed="right">
            <template #default>
              <el-button type="primary" link class="!text-emerald-400 hover:!text-emerald-300">
                查看
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页 -->
        <div class="flex justify-end mt-4">
          <el-pagination
v-model:current-page="currentPage" v-model:page-size="pageSize" :page-sizes="[5]"
            :total="total" layout="total, sizes, prev, pager, next" background />
        </div>
      </div>
      <!-- 地图区域 -->
      <div class="w-full h-full relative">
        <div class="absolute inset-0">
          <div class="absolute inset-0 bg-[#0a1a1f]">
            <!-- 网格效果 -->
            <div
class="absolute inset-0"
              style="background-image: linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px); background-size: 20px 20px;">
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted, reactive } from 'vue';
import ScreenHeader from './componts/ScreenHeader.vue';
import { Monitor, ArrowUp, DataLine, Connection, List, Timer, Search } from '@element-plus/icons-vue';
// 添加时钟更新
const currentTime = ref(new Date().toLocaleTimeString());
onMounted(() => {
  setInterval(() => {
    currentTime.value = new Date().toLocaleTimeString();
  }, 1000);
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
// 任务列表数据
const searchKeyword = ref('');
const taskStatus = ref('');
const taskType = ref('');
const currentPage = ref(1);
const pageSize = ref(5);
const total = ref(100);
const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    '待执行': 'warning',
    '执行中': 'success',
    '已完成': 'info',
    '已取消': 'danger'
  };
  return statusMap[status] || 'info';
};
const taskList = reactive([
  {
    id: 'T202403110001',
    source: '系统预警',
    description: '东南区域发现疑似变色木，需要无人机核查确认',
    type: '变色木',
    location: '东经112°30′12″ 北纬23°15′48″',
    status: '执行中',
    createTime: '2024-03-11 09:15:23',
    owner: '王建国',
    device: 'DJI Matrice 300 RTK'
  },
  {
    id: 'T202403110002',
    source: '林业巡查',
    description: '西北片区发现可疑人员活动痕迹，需要核实情况',
    type: '非法闯入',
    location: '东经112°28′36″ 北纬23°17′24″',
    status: '待执行',
    createTime: '2024-03-11 10:30:45',
    owner: '李明远',
    device: 'DJI Phantom 4 RTK'
  },
  {
    id: 'T202403110003',
    source: '卫星遥感',
    description: '中部区域发现热点信号，需要实地确认',
    type: '疑似热点',
    location: '东经112°29′48″ 北纬23°16′36″',
    status: '已完成',
    createTime: '2024-03-11 11:45:12',
    owner: '张志强',
    device: 'DJI Mavic 3 Enterprise'
  },
  {
    id: 'T202403110004',
    source: '日常巡护',
    description: '南部区域发现新开垦迹象，需要确认是否违规扩地',
    type: '扩地边',
    location: '东经112°31′24″ 北纬23°14′12″',
    status: '已取消',
    createTime: '2024-03-11 13:20:36',
    owner: '陈思远',
    device: 'DJI Matrice 300 RTK'
  },
  {
    id: 'T202403110005',
    source: '群众举报',
    description: '西南角发现疑似采伐活动，需要核实情况',
    type: '巡护事件核查',
    location: '东经112°27′36″ 北纬23°13′48″',
    status: '待执行',
    createTime: '2024-03-11 14:40:15',
    owner: '郑海洋',
    device: 'DJI Phantom 4 RTK'
  }
]);
// 设备列表数据
interface Airport {
  id: number;
  name: string;
  location: string;
  status: string;
  batteryLevel: number;
  signal: number;
  droneCount: number;
  lastMaintenance: string;
  nextMaintenance: string;
  temperature: string;
  humidity: string;
  windSpeed: string;
}
const airports: Airport[] = [];
const flightChartRef = ref<HTMLElement>();
const deviceStatusChartRef = ref<HTMLElement>();
onMounted(() => {
  if (flightChartRef.value) {
    const chart = echarts.init(flightChartRef.value);
    const option = {
      animation: false,
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        top: '10%',
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [{
        type: 'category',
        boundaryGap: false,
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
        axisLine: {
          lineStyle: {
            color: '#1e4e59'
          }
        },
        axisLabel: {
          color: '#4ade80',
          fontSize: 10
        }
      }],
      yAxis: [{
        type: 'value',
        axisLine: {
          show: true,
          lineStyle: {
            color: '#1e4e59'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#1e4e59',
            opacity: 0.2
          }
        },
        axisLabel: {
          color: '#4ade80',
          fontSize: 10
        }
      }],
      series: [{
        name: '任务数',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: [120, 132, 101, 134, 90, 180, 210, 182, 191, 234, 260, 230],
        lineStyle: {
          color: '#10b981',
          width: 3
        },
        itemStyle: {
          color: '#10b981',
          borderColor: '#065f46',
          borderWidth: 2
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0,
              color: 'rgba(16, 185, 129, 0.3)'
            }, {
              offset: 1,
              color: 'rgba(16, 185, 129, 0)'
            }]
          }
        }
      }]
    };
    chart.setOption(option);
  }
  if (deviceStatusChartRef.value) {
    const statusChart = echarts.init(deviceStatusChartRef.value);
    const statusOption = {
      animation: false,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      grid: {
        top: '10%',
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: ['遥感问题', '巡护事件\n核查', '扩地边', '变色木', '疑似热点', '非法闯入', '其他'],
        axisLabel: {
          color: '#4ade80',
          fontSize: 10,
          interval: 0,
          lineHeight: 12
        },
        axisLine: {
          lineStyle: {
            color: '#1e4e59'
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#4ade80',
          fontSize: 10
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#1e4e59'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#1e4e59',
            opacity: 0.2
          }
        }
      },
      series: [{
        name: '任务数量',
        type: 'bar',
        barWidth: '40%',
        data: [
          {
            value: 25,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                { offset: 0, color: '#047857' },
                { offset: 1, color: '#10b981' }
              ])
            }
          },
          {
            value: 20,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                { offset: 0, color: '#1d4ed8' },
                { offset: 1, color: '#3b82f6' }
              ])
            }
          },
          {
            value: 15,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                { offset: 0, color: '#6d28d9' },
                { offset: 1, color: '#8b5cf6' }
              ])
            }
          },
          {
            value: 12,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                { offset: 0, color: '#d97706' },
                { offset: 1, color: '#f59e0b' }
              ])
            }
          },
          {
            value: 10,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                { offset: 0, color: '#dc2626' },
                { offset: 1, color: '#ef4444' }
              ])
            }
          },
          {
            value: 8,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                { offset: 0, color: '#db2777' },
                { offset: 1, color: '#ec4899' }
              ])
            }
          },
          {
            value: 5,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                { offset: 0, color: '#4b5563' },
                { offset: 1, color: '#6b7280' }
              ])
            }
          }
        ],
        itemStyle: {
          borderRadius: [4, 4, 0, 0]
        }
      }]
    };
    statusChart.setOption(statusOption);
  }
});
</script>
<style scoped>
.dashboard :deep(.el-input__wrapper) {
  background-color: rgba(15, 47, 61, 0.4) !important;
  border-color: #1e4e59 !important;
  box-shadow: none !important;
}

.dashboard :deep(.el-input__inner) {
  color: #4ade80 !important;
  font-size: 12px !important;
}

.dashboard :deep(.el-table) {
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-border-color: rgba(30, 78, 89, 0.5);
  --el-table-header-bg-color: rgba(15, 47, 61, 0.8);
  --el-table-header-text-color: #4ade80;
  --el-table-text-color: #fff;
  --el-table-fixed-right-column: rgba(15, 47, 61, 0.8);
}

.dashboard :deep(.el-table__fixed-right) {
  background-color: rgba(15, 47, 61, 0.8);
  backdrop-filter: blur(8px);
}

.dashboard :deep(.el-table__fixed-right-patch) {
  background-color: rgba(15, 47, 61, 0.8);
}

.dashboard :deep(.el-table--scrollable-y .el-table__fixed-right) {
  height: calc(100% - 8px) !important;
}

.dashboard :deep(.el-table th.el-table__cell) {
  background-color: rgba(16, 185, 129, 0.1);
}

.dashboard :deep(.el-table--border .el-table__inner-wrapper::after),
.dashboard :deep(.el-table--border::after) {
  background-color: transparent;
}

.dashboard :deep(.el-select .el-input__wrapper) {
  background-color: rgba(15, 47, 61, 0.4) !important;
  box-shadow: none !important;
}

.dashboard :deep(.el-select .el-input__inner) {
  color: #4ade80 !important;
}

.dashboard :deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: #059669 !important;
  color: white !important;
}

.dashboard :deep(.el-pagination.is-background .el-pager li) {
  background-color: rgba(15, 47, 61, 0.4) !important;
  color: #4ade80 !important;
}

.dashboard :deep(.el-pagination .btn-prev),
.dashboard :deep(.el-pagination .btn-next) {
  background-color: rgba(15, 47, 61, 0.4) !important;
  color: #4ade80 !important;
}

.dashboard :deep(.el-select-dropdown__item.selected) {
  color: #4ade80 !important;
  background-color: rgba(16, 185, 129, 0.1) !important;
}

.dashboard :deep(.el-tag) {
  border: none;
}

.dashboard :deep(.el-tag--success) {
  background-color: rgba(16, 185, 129, 0.1);
  color: #4ade80;
}

.dashboard :deep(.el-tag--warning) {
  background-color: rgba(245, 158, 11, 0.1);
  color: #fbbf24;
}

.dashboard :deep(.el-tag--info) {
  background-color: rgba(107, 114, 128, 0.1);
  color: #9ca3af;
}

.dashboard :deep(.el-tag--danger) {
  background-color: rgba(239, 68, 68, 0.1);
  color: #f87171;
}
</style>