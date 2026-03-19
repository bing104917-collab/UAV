<template>
  <div class="device-info-wrapper">
    <TitleBarPC title="告警记录" />

    <div class="device-item">
      <div class="device-scroll-container">
        <div class="flex items-center justify-between mb-4 px-10px">
          <div class="flex items-center gap-4">
            <div class="text-sm" :style="{ color: '#73aba1' }">总告警事件数：（{{ warningList.length }}）</div>
            <div class="flex items-center">
              <span class="mr-2 text-sm" :style="{ color: '#73aba1' }">模式切换：</span>
              <el-switch
                v-model="isBlackStyle"
                active-color="#73aba1"
                inactive-color="#d9d9d9"
                @change="handleStyleToggle"
              />
            </div>
            <!-- <el-button type="primary" plain :style="{ borderColor: '#73aba1', color: '#73aba1' }" class="!rounded-button whitespace-nowrap" @click="handleWarningExport">
              <el-icon class="mr-1">
                <Printer />
              </el-icon>
              告警报告
            </el-button> -->
          </div>
        </div>

        <!-- 告警列表 - 卡片模式 -->
        <div class="warning-section" v-if="!isBlackStyle">
          <div class="warning-cards-container card-mode">
            <div v-for="(warning, index) in warningList" :key="index" class="warning-card card-mode-card" @click="handleWarningClick(warning)">
              <div class="warning-card-content">
                <div class="warning-info">
                  <div class="warning-condition" v-if="warning.irTemp">
                    <span class="temperature-icon">
                      <img :src="svg_temperature" width="20" height="20" />
                    </span>
                    温度 ≥ {{ warning.irTemp }}
                  </div>
                  <div class="warning-condition" v-else>
                    <span class="temperature-icon">
                      <img :src="svg_temperature" width="20" height="20" />
                    </span>
                    -
                  </div>
                  <div class="warning-time">{{ dateFormatter(null, null, warning.createTime) }}</div>
                </div>
                <div class="warning-image-container">
                  <img :src="warning.photoUrl" class="warning-image" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 告警列表 - 列表模式 -->
        <div class="warning-section" v-else>
          <div class="warning-cards-container list-mode">
            <div v-for="(warning, index) in warningList" :key="index" class="warning-card list-mode-card" @click="handleWarningClick(warning)">
              <div class="warning-image-container">
                <img :src="warning.photoUrl" class="warning-image" />
              </div>
              <div class="warning-info">
                <div class="warning-condition" v-if="warning.irTemp">
                  <span class="temperature-icon">
                    <img :src="svg_temperature" width="24" height="24" />
                  </span>
                  温度 ≥ {{ warning.irTemp }}
                </div>
                <div class="warning-condition" v-else>
                  <span class="temperature-icon">
                    <img :src="svg_temperature" width="24" height="24" />
                  </span>
                  -
                </div>
                <div class="warning-time">{{ dateFormatter(null, null, warning.createTime) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 告警快照弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="告警快照"
      width="25%"
      center
      :show-close="true"
      :close-on-click-modal="true"
    >
      <!-- 上部：媒体显示区 -->
      <div class="snapshot-image-container" v-if="currentWarning">
        <div class="image-wrapper">
          <img 
            ref="imgRef"
            v-if="showMediaType === 'image' && currentWarning.photoUrl"
            :src="currentWarning.photoUrl" 
            alt="告警快照" 
            class="snapshot-image" 
            @load="handleImageLoad"
            :style="{
              transform: `scale(${imgScale}) rotate(${imgRotation}deg)`,
              transformOrigin: 'center center'
            }"
          />
          <video
            v-else-if="showMediaType === 'video' && currentWarning.videoUrl"
            ref="videoRef"
            class="w-full h-[410px] bg-black object-cover"
            :src="currentWarning.videoUrl"
            autoplay
            controls
            @click="handleFullscreen"
          >
            您的浏览器不支持视频播放
          </video>
          
          
          <!-- 温度层 -->
          <div ref="irContainerRef" class="ir-container" v-if="showMediaType === 'image' && currentWarning.photoUrl">
            <div class="ir-content">
              <div ref="irItemTop" class="ir-item ir-item-top">
                <div class="ir-label temp-circle temp-circle-red"></div>
                <div class="ir-value">{{ irTempMax }} °C</div>
              </div>
              <div ref="irItemBottom" class="ir-item ir-item-bottom">
                <div class="ir-label temp-circle temp-circle-blue"></div>
                <div class="ir-value">{{ irTempMin }} °C</div>
              </div>
            </div>
          </div>
        </div>
        
      </div>

      <!-- 中部：操控区域 -->
      <div class="navigation-controls">
        <div class="navigation-left">
          <!-- 注释掉显示视频按钮 -->
          <!-- <el-button
            @click="toggleMediaType"
            :disabled="!hasBothMediaTypes"
            type="primary"
            plain
            :style="{ borderColor: '#73aba1', color: '#73aba1' }"
            :icon="showMediaType === 'image' ? VideoCamera : Camera"
          >
            {{ showMediaType === 'image' ? '显示视频' : '显示图片' }}
          </el-button> -->
          
          <!-- 图片操作按钮 -->
          <el-button
            @click="zoomIn"
            type="text"
            :style="{ color: '#73aba1', padding: '8px 12px', border: '1px solid #73aba1', borderRadius: '4px', marginRight: '8px' }"
          >
            <el-icon>
              <ZoomIn />
            </el-icon>
          </el-button>
          <el-button
            @click="zoomOut"
            type="text"
            :style="{ color: '#73aba1', padding: '8px 12px', border: '1px solid #73aba1', borderRadius: '4px', marginRight: '8px' }"
          >
            <el-icon>
              <ZoomOut />
            </el-icon>
          </el-button>
          <el-button
            @click="resetZoom"
            type="text"
            :style="{ color: '#73aba1', padding: '8px 12px', border: '1px solid #73aba1', borderRadius: '4px', marginRight: '8px' }"
          >
            1:1
          </el-button>
          <el-button
            @click="rotateImage"
            type="text"
            :style="{ color: '#73aba1', padding: '8px 12px', border: '1px solid #73aba1', borderRadius: '4px' }"
          >
            <el-icon>
              <RefreshRight />
            </el-icon>
          </el-button>
        </div>
        
        <div class="navigation-center">
          <el-button
            @click="prevWarning"
            :disabled="currentWarningIndex === 0"
            :icon="ArrowLeftBold"
            type="primary"
            :style="{ backgroundColor: '#73aba1', borderColor: '#73aba1' }"
            circle
          />
          <span class="page-info"
            >{{ currentWarningIndex + 1 }} / {{ warningList.length }}</span
          >
          <el-button
            @click="nextWarning"
            :disabled="currentWarningIndex === warningList.length - 1"
            :icon="ArrowRightBold"
            type="primary"
            :style="{ backgroundColor: '#73aba1', borderColor: '#73aba1' }"
            circle
          />
        </div>
      </div>

      <!-- 下部：告警详情 -->
      <div class="warning-details" v-if="currentWarning">
        <el-card>
          <template #header>
            <div class="card-header">
              <h4>告警详情</h4>
            </div>
          </template>
          <div class="detail-item">
            <span class="label">时间:</span>
            <span class="value">{{ formatDate(currentWarning.createTime) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">类型:</span>
            <span class="value">{{ "红外温度检测" }}</span>
          </div>
          <div class="detail-item">
            <span class="label">条件:</span>
            <span class="value">温度≥{{ currentWarning.irTemp || 50 }}°C‌</span>
          </div>
          <div class="detail-item">
            <span class="label">触发动作:</span>
            <span class="value">拍照，录像（15秒）</span>
          </div>
          <div class="detail-item">
            <span class="label">所在位置:</span>
            <span class="value">
              {{ currentWarning?.longitude || "-" }}，{{ currentWarning?.latitude || "-" }}
              <el-button
                @click="copyWarningDetails"
                :icon="DocumentCopy"
                type="text"
                size="small"
              />
            </span>
          </div>
        </el-card>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { Printer, VideoCamera, Camera, ArrowLeftBold, ArrowRightBold, DocumentCopy, ZoomIn, ZoomOut, RefreshRight } from '@element-plus/icons-vue';
import { formatDate, dateFormatter } from "@/utils/formatTime";
import { TaskDetailApi } from "@/api/tongbei/taskdetail/index";
import { useRoute } from 'vue-router';
import TitleBarPC from "./TitleBarPC.vue";
import svg_temperature from "@/assets/svgs/pay/temperature.svg";

// 样式切换变量
const isBlackStyle = ref(false);

// 图片操作相关变量
const imgScale = ref(1); // 图片缩放比例
const imgRotation = ref(0); // 图片旋转角度

// 获取路由参数
const props = defineProps({
  taskId: {
    type: [String, Number],
    default: null
  }
});

const route = useRoute();

// 告警列表数据
const warningList = ref([]);
// 当前告警
const currentWarning = ref(null);
// 当前告警索引
const currentWarningIndex = ref(0);
// 弹窗显示状态
const dialogVisible = ref(false);
// 显示的媒体类型：image 或 video
const showMediaType = ref('image');
// 图片引用
const imgRef = ref(null);
// 视频引用
const videoRef = ref(null);
// 温度层容器引用
const irContainerRef = ref(null);
// 温度项引用
const irItemTop = ref(null);
const irItemBottom = ref(null);
// 温度值
const irTempMax = ref(0);
const irTempMin = ref(0);

// 检查是否同时存在照片和视频
const hasBothMediaTypes = computed(() => {
  return currentWarning.value && currentWarning.value.photoUrl && currentWarning.value.videoUrl;
});

// 处理告警点击事件
const handleWarningClick = (row) => {
  if (row) {
    currentWarning.value = row;
    showMediaType.value = 'image'; // 默认显示图片
    const index = warningList.value.findIndex((item) => item === row);
    if (index !== -1) {
      currentWarningIndex.value = index;
    }
    dialogVisible.value = true;
    
    // 处理温度数据
    if (row.jsonData) {
      try {
        const jsonData = typeof row.jsonData === 'string' ? JSON.parse(row.jsonData) : row.jsonData;
        if (jsonData.max_temperature_point && jsonData.max_temperature_point.temperature) {
          irTempMax.value = Math.round(jsonData.max_temperature_point.temperature * 100) / 100; // 保留两位小数
        }
        if (jsonData.min_temperature_point && jsonData.min_temperature_point.temperature) {
          irTempMin.value = Math.round(jsonData.min_temperature_point.temperature * 100) / 100; // 保留两位小数
        }
      } catch (error) {
        console.error('解析温度数据失败:', error);
      }
    }
    
    // 检查图片是否已加载，如果已加载则直接调用handleImageLoad
    nextTick(() => {
      if (imgRef.value && imgRef.value.complete) {
        handleImageLoad();
      }
    });
  }
};

// 切换媒体类型
const toggleMediaType = () => {
  if (hasBothMediaTypes.value) {
    showMediaType.value = showMediaType.value === 'image' ? 'video' : 'image';
  }
};

// 切换到上一个告警
const prevWarning = () => {
  if (currentWarningIndex.value > 0) {
    currentWarningIndex.value--;
    currentWarning.value = warningList.value[currentWarningIndex.value];
    showMediaType.value = 'image'; // 切换告警后默认显示图片
    
    // 处理温度数据
    if (currentWarning.value.jsonData) {
      try {
        const jsonData = typeof currentWarning.value.jsonData === 'string' ? JSON.parse(currentWarning.value.jsonData) : currentWarning.value.jsonData;
        if (jsonData.max_temperature_point && jsonData.max_temperature_point.temperature) {
          irTempMax.value = Math.round(jsonData.max_temperature_point.temperature * 100) / 100; // 保留两位小数
        }
        if (jsonData.min_temperature_point && jsonData.min_temperature_point.temperature) {
          irTempMin.value = Math.round(jsonData.min_temperature_point.temperature * 100) / 100; // 保留两位小数
        }
      } catch (error) {
        console.error('解析温度数据失败:', error);
      }
    }
    
    // 检查图片是否已加载，如果已加载则直接调用handleImageLoad
    nextTick(() => {
      if (imgRef.value && imgRef.value.complete) {
        handleImageLoad();
      }
    });
  }
};

// 切换到下一个告警
const nextWarning = () => {
  if (currentWarningIndex.value < warningList.value.length - 1) {
    currentWarningIndex.value++;
    currentWarning.value = warningList.value[currentWarningIndex.value];
    showMediaType.value = 'image'; // 切换告警后默认显示图片
    
    // 处理温度数据
    if (currentWarning.value.jsonData) {
      try {
        const jsonData = typeof currentWarning.value.jsonData === 'string' ? JSON.parse(currentWarning.value.jsonData) : currentWarning.value.jsonData;
        if (jsonData.max_temperature_point && jsonData.max_temperature_point.temperature) {
          irTempMax.value = Math.round(jsonData.max_temperature_point.temperature * 100) / 100; // 保留两位小数
        }
        if (jsonData.min_temperature_point && jsonData.min_temperature_point.temperature) {
          irTempMin.value = Math.round(jsonData.min_temperature_point.temperature * 100) / 100; // 保留两位小数
        }
      } catch (error) {
        console.error('解析温度数据失败:', error);
      }
    }
    
    // 检查图片是否已加载，如果已加载则直接调用handleImageLoad
    nextTick(() => {
      if (imgRef.value && imgRef.value.complete) {
        handleImageLoad();
      }
    });
  }
};

// 复制告警详情
const copyWarningDetails = () => {
  if (!currentWarning.value) return;

  const details = `通北无人机生态调度指挥系统，欢迎您的使用！

告警名称：红外温度检测
告警标签：温度 ⩾ ${currentWarning.value.irTemp || 50}
告警时间：${formatDate(currentWarning.value.createTime)}

飞行器位置：
纬度：${currentWarning.value.longitude}
经度：${currentWarning.value.latitude}
点击链接直接打开位置
${currentWarning.value.locationUrl}`;

  navigator.clipboard
    .writeText(details)
    .then(() => {
      ElMessage.success("告警详情已复制");
    })
    .catch(() => {
      ElMessage.error("复制失败");
    });
};

// 导出告警报告
const handleWarningExport = () => {
  // 打开一个新页面 跳转 taskReport 并携带所有参数
  const taskId = window.location.pathname.split('/').pop();
  window.open(`/taskReport?id=${taskId}`);
};

// 处理弹窗关闭
const handleClose = () => {
  dialogVisible.value = false;
};

// 处理图片加载完成事件
const handleImageLoad = () => {
  // 可以在这里添加图片加载完成后的处理逻辑
};

// 图片放大
const zoomIn = () => {
  imgScale.value += 0.2;
};

// 图片缩小
const zoomOut = () => {
  if (imgScale.value > 0.5) {
    imgScale.value -= 0.2;
  }
};

// 重置图片为1:1比例
const resetZoom = () => {
  imgScale.value = 1;
  imgRotation.value = 0;
};

// 旋转图片
const rotateImage = () => {
  imgRotation.value = (imgRotation.value + 90) % 360;
};

// 定义假数据
const fakeWarningData = [
  {
    createTime: "2025-09-06 11:36:59",
    warningType: "温度异常",
    irTemp: 50,
    action: "拍照，录像（15秒）",
    location: "127.4820047278425，48.047285021169536",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20image%20of%20a%20fire%20warning%20with%20temperature%20markers%20and%20red%20hot%20spots&image_size=square_hd",
    videoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20video%20screenshot%20of%20a%20fire%20warning%20with%20temperature%20markers&image_size=square_hd",
    jsonData: {
      temperature: 52.7,
      minTemperature: 1.8,
      longitude: 127.4820047278425,
      latitude: 48.047285021169536
    }
  },
  {
    createTime: "2025-09-06 11:31:53",
    warningType: "温度异常",
    irTemp: 50,
    action: "拍照，录像（15秒）",
    location: "127.4820047278425，48.047285021169536",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20image%20of%20a%20fire%20warning%20with%20temperature%20markers%20and%20red%20hot%20spots&image_size=square_hd",
    videoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20video%20screenshot%20of%20a%20fire%20warning%20with%20temperature%20markers&image_size=square_hd",
    jsonData: {
      temperature: 51.5,
      minTemperature: 1.5,
      longitude: 127.4820047278425,
      latitude: 48.047285021169536
    }
  },
  {
    createTime: "2025-09-06 11:26:47",
    warningType: "温度异常",
    irTemp: 50,
    action: "拍照，录像（15秒）",
    location: "127.4820047278425，48.047285021169536",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20image%20of%20a%20fire%20warning%20with%20temperature%20markers%20and%20red%20hot%20spots&image_size=square_hd",
    videoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20video%20screenshot%20of%20a%20fire%20warning%20with%20temperature%20markers&image_size=square_hd",
    jsonData: {
      temperature: 50.8,
      minTemperature: 1.2,
      longitude: 127.4820047278425,
      latitude: 48.047285021169536
    }
  },
  {
    createTime: "2025-09-06 11:21:41",
    warningType: "温度异常",
    irTemp: 50,
    action: "拍照，录像（15秒）",
    location: "127.4820047278425，48.047285021169536",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20image%20of%20a%20fire%20warning%20with%20temperature%20markers%20and%20red%20hot%20spots&image_size=square_hd",
    videoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20video%20screenshot%20of%20a%20fire%20warning%20with%20temperature%20markers&image_size=square_hd",
    jsonData: {
      temperature: 50.2,
      minTemperature: 1.0,
      longitude: 127.4820047278425,
      latitude: 48.047285021169536
    }
  }
];



// 获取告警信息列表
const getWarningList = async () => {
  try {
    // 优先使用props传递的taskId，其次从路由中获取
    const taskId = props.taskId || route.query.taskId || route.query.id;
    
    if (taskId) {
      console.log('调用告警信息接口，taskId:', taskId);
      // 像TaskDetails.vue中那样传递参数
      const res = await TaskDetailApi.getWarningList({ taskId });
      console.log('接口响应完整数据:', res);
      
      // 兼容不同的响应结构
      const list = res.list || (res.data && res.data.list) || [];
      
      if (list.length > 0) {
        // 处理告警数据，将warningInfo转换为对象
        warningList.value = list.map(item => {
          try {
            const warningInfo = typeof item.warningInfo === 'string' ? JSON.parse(item.warningInfo) : item.warningInfo;
            return {
              ...warningInfo,
              warningName: item.warningName,
              createTime: item.createTime
            };
          } catch (error) {
            console.error('解析告警信息失败:', error);
            return item;
          }
        });
        console.log('获取告警信息成功:', warningList.value);
      } else {
        console.log('获取告警信息为空，使用假数据');
        // 如果没有真实数据，使用假数据
        warningList.value = fakeWarningData;
      }
    } else {
      console.error('未找到taskId参数，使用假数据');
      // 如果没有taskId参数，使用假数据
      warningList.value = fakeWarningData;
    }
  } catch (error) {
    console.error('获取告警信息失败，使用假数据:', error);
    // 如果获取失败，使用假数据
    warningList.value = fakeWarningData;
  }
};

// 处理全屏播放
const handleFullscreen = () => {
  if (videoRef.value) {
    if (!document.fullscreenElement) {
      videoRef.value.requestFullscreen().catch(err => {
        ElMessage.error(`全屏请求失败: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }
};

// 处理样式切换
const handleStyleToggle = () => {
  // 样式切换逻辑已通过v-if指令在模板中实现
};

// 暴露给父组件的方法
const loadWarningData = (data) => {
  warningList.value = data;
};

// 组件挂载时获取告警信息
onMounted(() => {
  getWarningList();
});

defineExpose({
  loadWarningData
});
</script>

<style scoped>
.device-info-wrapper {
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

  .device-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .device-scroll-container {
    flex: 1;
    overflow-y: auto;
    padding: 10px 0;
    
    /* 隐藏滚动条 */
    &::-webkit-scrollbar {
      display: none;
    }
    -ms-overflow-style: none;  /* IE and Edge */
    scrollbar-width: none;  /* Firefox */
  }

  .px-10px {
    padding: 0 10px;
  }

  /* 卡片模式样式 */
  .warning-cards-container.card-mode {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px;
    height: calc(100% - 60px);
  }

  .warning-card.card-mode-card {
    width: 100%;
    background-color: #0d2029;
    border-radius: 6px;
    padding: 12px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    cursor: pointer;
    transition: all 0.3s ease;
    border: 1px solid rgba(115, 171, 161, 0.2);
  }

  .warning-card.card-mode-card:hover {
    border-color: rgba(115, 171, 161, 0.5);
    box-shadow: 0 0 10px rgba(115, 171, 161, 0.3);
  }

  .card-mode-card .warning-card-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .card-mode-card .warning-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .card-mode-card .warning-condition {
    font-size: 16px;
    color: #73aba1;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .card-mode-card .temperature-icon {
    font-size: 20px;
    color: #73aba1;
  }

  .card-mode-card .warning-time {
    font-size: 14px;
    color: #73aba1;
  }

  .card-mode-card .warning-image-container {
    width: 120px;
    height: 90px;
    border: 1px solid rgba(115, 171, 161, 0.2);
    border-radius: 4px;
    overflow: hidden;
  }

  .card-mode-card .warning-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* 列表模式样式 */
  .warning-cards-container.list-mode {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 10px;
    height: calc(100% - 60px);
  }

  .warning-card.list-mode-card {
    width: 100%;
    background-color: #0d2029;
    border-radius: 6px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s ease;
    border: 1px solid rgba(115, 171, 161, 0.2);
    display: flex;
    flex-direction: column;
  }

  .warning-card.list-mode-card:hover {
    border-color: rgba(115, 171, 161, 0.5);
    box-shadow: 0 0 10px rgba(115, 171, 161, 0.3);
  }

  .list-mode-card .warning-image-container {
    width: 100%;
    height: 300px;
    overflow: hidden;
  }

  .list-mode-card .warning-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .list-mode-card .warning-info {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .list-mode-card .warning-condition {
    font-size: 18px;
    font-weight: 500;
    color: #73aba1;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .list-mode-card .temperature-icon {
    font-size: 24px;
    color: #73aba1;
  }

  .list-mode-card .warning-time {
    font-size: 16px;
    color: #73aba1;
  }
}

/* 告警快照弹窗样式 */
:deep(.el-dialog) {
  z-index: 9999999999 !important;
  margin-top: 150px !important;
  background-color: #0d2029 !important;
  border-radius: 6px !important;
  border: 1px solid rgba(115, 171, 161, 0.2) !important;
}

:deep(.el-dialog__wrapper) {
  z-index: 9999999999 !important;
}

:deep(.el-dialog__header) {
  
  /* border-bottom: 1px solid rgba(115, 171, 161, 0.2) !important; */
  padding: 12px 20px !important;
}

:deep(.el-dialog__title) {
  color: #73aba1 !important;
  font-size: 16px !important;
}

:deep(.el-dialog__body) {
  /* background-color: #0d2029 !important; */
  padding: 20px !important;
  color: #73aba1 !important;
}

:deep(.el-dialog__footer) {
  background-color: #081418 !important;
  border-top: 1px solid rgba(115, 171, 161, 0.2) !important;
  padding: 12px 20px !important;
}

:deep(.el-button--primary) {
  background-color: #73aba1 !important;
  border-color: #73aba1 !important;
}

:deep(.el-button--primary:hover) {
  background-color: #5a9a8a !important;
  border-color: #5a9a8a !important;
}

:deep(.el-button--plain) {
  border-color: #73aba1 !important;
  color: #73aba1 !important;
}

:deep(.el-button--plain:hover) {
  border-color: #5a9a8a !important;
  color: #5a9a8a !important;
}

.snapshot-image-container {
  width: 100%;
  margin-bottom: 10px;
}

.image-wrapper {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 75%; /* 4:3 图片比例 */
  overflow: hidden;
  background-color: #1a1a1a;
  border-radius: 4px;
}

.snapshot-image {
  position: absolute;
  top: 0px;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ir-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.ir-content {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ir-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  background-color: rgba(115, 171, 161, 0.1);
  border-radius: 4px;
  border: 1px solid rgba(115, 171, 161, 0.2);
}

.ir-label {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.ir-value {
  font-size: 12px;
  font-weight: 500;
  color: #73aba1;
}

.temp-circle-red {
  background-color: #ff4d4f;
}

.temp-circle-blue {
  background-color: #1890ff;
}

.navigation-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  gap: 15px;
}

.navigation-left {
  display: flex;
  align-items: center;
}

.navigation-center {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
}

.page-info {
  font-size: 14px;
  color: #73aba1;
}

.warning-details {
  margin-top: 20px;
}

:deep(.el-card) {
  background-color: #081418 !important;
  border-radius: 6px !important;
  border: 1px solid rgba(115, 171, 161, 0.2) !important;
}

:deep(.el-card__header) {
  /* background-color: #081418 !important; */
  border-bottom: 1px solid rgba(115, 171, 161, 0.2) !important;
  padding: 12px !important;
}

:deep(.el-card__body) {
  background-color: #0d2029 !important;
  padding: 16px !important;
}

.card-header h4 {
  color: #73aba1 !important;
  margin: 0 !important;
  font-size: 14px !important;
  font-weight: 500 !important;
}

.detail-item {
  display: flex;
  margin-bottom: 8px;
  align-items: center;
}

.detail-item .label {
  width: 80px;
  font-weight: 500;
  color: #73aba1;
}

.detail-item .value {
  display: flex;
  color: #73aba1;
  flex: 1;
  align-items: center;
  gap: 8px;
}
</style>