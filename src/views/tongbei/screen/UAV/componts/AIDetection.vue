<template>
  <div class="ai-detection-container">
    <!-- AI识别控制按钮 -->
    <el-tooltip :content="aiDetectionStatus.enabled ? '关闭AI识别' : '开启AI识别'" placement="bottom">
      <div 
        class="control-div" 
        :class="{ 'ai-active': aiDetectionStatus.enabled }"
        @click="handleAIDetection"
      >
        <img :src="aiDetectionStatus.enabled ? iconPerson : iconPerson" class="control-icon" />
      </div>
    </el-tooltip>

    <!-- AI识别统计和过滤面板 -->
    <div v-if="aiDetectionStatus.enabled" class="ai-control-panel">
      <div class="ai-stats">
        <div 
          class="ai-stat-item" 
          :class="{ 'active': aiDetectionStatus.filterTypes[DJI_AI_OBJECT_TYPE.PERSON] }" 
          @click="toggleAIFilter(DJI_AI_OBJECT_TYPE.PERSON)"
        >
          <img :src="iconPerson" class="ai-icon" />
          <span class="ai-count">{{ aiDetectionStatus.typeCounts[DJI_AI_OBJECT_TYPE.PERSON] || 0 }}</span>
        </div>
        <div 
          class="ai-stat-item" 
          :class="{ 'active': aiDetectionStatus.filterTypes[DJI_AI_OBJECT_TYPE.CAR] }" 
          @click="toggleAIFilter(DJI_AI_OBJECT_TYPE.CAR)"
        >
          <img :src="iconCar" class="ai-icon" />
          <span class="ai-count">{{ aiDetectionStatus.typeCounts[DJI_AI_OBJECT_TYPE.CAR] || 0 }}</span>
        </div>
        <div 
          class="ai-stat-item" 
          :class="{ 'active': aiDetectionStatus.filterTypes[DJI_AI_OBJECT_TYPE.BOAT] }" 
          @click="toggleAIFilter(DJI_AI_OBJECT_TYPE.BOAT)"
        >
          <img :src="iconBoat" class="ai-icon" />
          <span class="ai-count">{{ aiDetectionStatus.typeCounts[DJI_AI_OBJECT_TYPE.BOAT] || 0 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import iconPerson from "@/assets/svgs/people-fill.svg";
import iconCar from "@/assets/svgs/car-fill.svg";
import iconBoat from "@/assets/svgs/ship-fill.svg";
import { DJI_AI_OBJECT_TYPE, AIObject, AIDetectionObject, AIDetectionData, AIDetectionStatus, SEIParser } from '@/utils/liveVideoPlayer';

// 默认AI检测状态
const defaultStatus: AIDetectionStatus = {
  enabled: false,
  filterTypes: {
    [DJI_AI_OBJECT_TYPE.INVALID]: true,
    [DJI_AI_OBJECT_TYPE.UNKNOWN]: true,
    [DJI_AI_OBJECT_TYPE.PERSON]: true,
    [DJI_AI_OBJECT_TYPE.CAR]: true,
    [DJI_AI_OBJECT_TYPE.BOAT]: true,
  },
  objects: [],
  typeCounts: {
    [DJI_AI_OBJECT_TYPE.INVALID]: 0,
    [DJI_AI_OBJECT_TYPE.UNKNOWN]: 0,
    [DJI_AI_OBJECT_TYPE.PERSON]: 0,
    [DJI_AI_OBJECT_TYPE.CAR]: 0,
    [DJI_AI_OBJECT_TYPE.BOAT]: 0,
  },
  lastUpdate: 0
};

// AI检测状态
const aiDetectionStatus = reactive<AIDetectionStatus>({ ...defaultStatus });

// 切换AI过滤类型
const toggleAIFilter = (type: DJI_AI_OBJECT_TYPE) => {
  aiDetectionStatus.filterTypes[type] = !aiDetectionStatus.filterTypes[type];
};

// 过滤检测结果
const filterDetections = () => {
  if (!aiDetectionStatus.objects || aiDetectionStatus.objects.length === 0) {
    return [];
  }
  
  const filteredObjects = aiDetectionStatus.objects.filter(obj => 
    aiDetectionStatus.filterTypes[obj.type]
  );
  
  return filteredObjects;
};

// 获取包围框颜色
const getBoxColor = (type: DJI_AI_OBJECT_TYPE): string => {
  switch (type) {
    case DJI_AI_OBJECT_TYPE.PERSON: return '#ff6b6b';
    case DJI_AI_OBJECT_TYPE.CAR: return '#4ecdc4';
    case DJI_AI_OBJECT_TYPE.BOAT: return '#45b7d1';
    default: return '#ffffff';
  }
};

// 获取类型名称
const getTypeName = (type: DJI_AI_OBJECT_TYPE): string => {
  switch (type) {
    case DJI_AI_OBJECT_TYPE.PERSON: return '人';
    case DJI_AI_OBJECT_TYPE.CAR: return '车';
    case DJI_AI_OBJECT_TYPE.BOAT: return '船';
    default: return '未知';
  }
};

// 获取类型图标
const getTypeIcon = (type: DJI_AI_OBJECT_TYPE): string => {
  switch (type) {
    case DJI_AI_OBJECT_TYPE.PERSON: return iconPerson;
    case DJI_AI_OBJECT_TYPE.CAR: return iconCar;
    case DJI_AI_OBJECT_TYPE.BOAT: return iconBoat;
    default: return iconPerson;
  }
};

// 清空AI检测
const clearAIDetection = () => {
  aiDetectionStatus.objects = [];
  aiDetectionStatus.typeCounts = {
    [DJI_AI_OBJECT_TYPE.INVALID]: 0,
    [DJI_AI_OBJECT_TYPE.UNKNOWN]: 0,
    [DJI_AI_OBJECT_TYPE.PERSON]: 0,
    [DJI_AI_OBJECT_TYPE.CAR]: 0,
    [DJI_AI_OBJECT_TYPE.BOAT]: 0,
  };
  aiDetectionStatus.lastUpdate = 0;
};

// 接收AI数据
const receiveAIData = (data: any) => {
  if (!aiDetectionStatus.enabled) return;
  
  if (!data || !data.objects) {
    console.warn('AI数据格式错误:', data);
    return;
  }
  
  const typeCounts = {
    [DJI_AI_OBJECT_TYPE.INVALID]: 0,
    [DJI_AI_OBJECT_TYPE.UNKNOWN]: 0,
    [DJI_AI_OBJECT_TYPE.PERSON]: 0,
    [DJI_AI_OBJECT_TYPE.CAR]: 0,
    [DJI_AI_OBJECT_TYPE.BOAT]: 0,
  };
  
  const objects = data.objects.map((obj: any) => {
    if (obj.type in typeCounts) {
      typeCounts[obj.type]++;
    }
    return obj;
  });
  
  aiDetectionStatus.objects = objects;
  aiDetectionStatus.typeCounts = typeCounts as any;
  aiDetectionStatus.lastUpdate = Date.now();
};

// 处理AI识别开关
const handleAIDetection = async () => {
  try {
    const on = aiDetectionStatus.enabled ? 0 : 1;
    
    const response = await fetch(
      `http://${import.meta.env.VITE_HOST}:19935/openclose?on=${on}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.code === 0) {
      aiDetectionStatus.enabled = !aiDetectionStatus.enabled;
      if (aiDetectionStatus.enabled) {
        ElMessage.success('AI识别已开启');
      } else {
        ElMessage.info('AI识别已关闭');
        clearAIDetection();
      }
    } else {
      ElMessage.error(`AI识别控制失败: ${result.message}`);
    }
  } catch (error) {
    console.error('AI识别控制错误:', error);
    ElMessage.error('AI识别控制失败，请检查网络连接');
  }
};

// 解析DJI SEI数据
function parseDJISEI(data: Uint8Array) {
  if (!data || data.length < 8) {
    return { error: '数据长度不足' };
  }
  
  const result = {
    objects: [] as AIDetectionObject[],
    width: 0,
    height: 0,
    timestamp: 0,
    error: null as string | null
  };
  
  try {
    const text = new TextDecoder('utf-8').decode(data);
    const match = text.match(/\{.*\}/);
    
    if (match) {
      const jsonStr = match[0];
      const jsonData = JSON.parse(jsonStr);
      
      if (jsonData && jsonData.ot) {
        const objectTypes = jsonData.ot;
        const rects = jsonData.x || [];
        const confidences = jsonData.c || [];
        const trackIds = jsonData.tid || [];
        
        const imgWidth = 1920;
        const imgHeight = 1080;
        
        const objects: AIDetectionObject[] = [];
        
        for (let i = 0; i < objectTypes.length; i++) {
          const typeValue = objectTypes[i];
          
          let type = DJI_AI_OBJECT_TYPE.UNKNOWN;
          if (typeValue === 1) type = DJI_AI_OBJECT_TYPE.PERSON;
          else if (typeValue === 2) type = DJI_AI_OBJECT_TYPE.CAR;
          else if (typeValue === 3) type = DJI_AI_OBJECT_TYPE.BOAT;
          
          if (rects[i]) {
            const rectParts = rects[i].split(',');
            if (rectParts.length >= 4) {
              const x = parseFloat(rectParts[0]) / imgWidth;
              const y = parseFloat(rectParts[1]) / imgHeight;
              const width = parseFloat(rectParts[2]) / imgWidth;
              const height = parseFloat(rectParts[3]) / imgHeight;
              
              objects.push({
                id: i,
                type: type,
                confidence: confidences[i] || 0.5,
                x: x,
                y: y,
                width: width,
                height: height,
                trackId: trackIds[i]
              });
            }
          }
        }
        
        result.objects = objects;
        result.width = imgWidth;
        result.height = imgHeight;
        result.timestamp = Date.now();
      }
    }
  } catch (err) {
    result.error = 'SEI解析失败';
  }
  
  return result;
}

// 暴露方法和状态给父组件
defineExpose({
  aiDetectionStatus,
  DJI_AI_OBJECT_TYPE,
  parseDJISEI,
  receiveAIData,
  clearAIDetection,
  toggleAIFilter,
  filterDetections,
  getBoxColor,
  getTypeName,
  getTypeIcon
});
</script>

<style scoped lang="less">
.ai-detection-container {
  position: relative;
  
  .control-div {
    cursor: pointer;
    padding: 8px;
    border-radius: 4px;
    transition: all 0.3s;
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }
    
    &.ai-active {
      background-color: rgba(64, 158, 255, 0.2);
      border: 1px solid #409EFF;
    }
  }
  
  .ai-control-panel {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 8px;
    background: rgba(0, 0, 0, 0.8);
    border-radius: 8px;
    padding: 12px;
    z-index: 100;
    min-width: 200px;
    
    .ai-stats {
      display: flex;
      gap: 12px;
      justify-content: center;
      
      .ai-stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        padding: 8px;
        border-radius: 8px;
        transition: all 0.3s;
        opacity: 0.6;
        
        &:hover {
          background-color: rgba(255, 255, 255, 0.1);
          opacity: 1;
        }
        
        &.active {
          opacity: 1;
          background-color: rgba(64, 158, 255, 0.2);
          border: 1px solid #409EFF;
        }
        
        .ai-icon {
          width: 32px;
          height: 32px;
          margin-bottom: 4px;
        }
        
        .ai-count {
          font-size: 14px;
          font-weight: bold;
          color: #fff;
        }
      }
    }
  }
}
</style>
