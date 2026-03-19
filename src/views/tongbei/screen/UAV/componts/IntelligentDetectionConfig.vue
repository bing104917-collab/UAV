<template>
  <div class="intelligent-detection-config">
    <!-- Header -->
    <div class="header">
      <div class="title">
        <el-icon><Aim /></el-icon>
        <span>智能检测告警</span>
      </div>
      <el-switch v-model="config.enabled" />
    </div>

    <div v-if="config.enabled" class="config-content">
      <!-- Detection Type Selection -->
       <!-- {{ config }} -->
      <div class="form-item">
        <div class="label">智能识别类型</div>
        <el-select v-model="config.type" placeholder="请选择" class="full-width">
          <el-option label="可见光检测" value="visible" />
          <el-option label="红外温度检测" value="ir_temp" />
          <el-option label="红外目标识别" value="ir_rec" />
          <el-option label="三方机载算法" value="third_party" />
        </el-select>
        <div v-if="config.type === 'third_party'" class="sub-link">
          <el-button type="primary" link @click="handleAlgorithmManage">
            算法管理 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- Visible / IR Recognition Config -->
      <div v-if="config.type === 'visible' || config.type === 'ir_rec'">
        <div class="form-item">
          <div class="label">告警条件</div>
          <div class="conditions-list">
            <div 
              v-for="target in currentTargets" 
              :key="target.key" 
              class="condition-row"
            >
              <div 
                class="target-btn" 
                :class="{ active: target.active }"
                @click="toggleTarget(target)"
              >
                <img v-if="target.key === 'person'" :src="iconPerson" class="target-icon" />
                <img v-else-if="target.key === 'car'" :src="iconCar" class="target-icon" />
                <img v-else-if="target.key === 'boat'" :src="iconBoat" class="target-icon" />
                <span>{{ target.label }}</span>
              </div>
              <el-select v-model="target.operator" class="operator-select" :disabled="!target.active">
                <el-option label="≥" value=">=" />
                <el-option label="≤" value="<=" />
              </el-select>
              <el-input-number 
                v-model="target.value" 
                class="value-input" 
                :min="1" 
                :disabled="!target.active" 
                :controls="false"
              />
            </div>
          </div>
        </div>

        <div class="form-item">
          <div class="label-row">
            <span>置信度</span>
            <span class="value-text">{{ currentConfidence }}%</span>
          </div>
          <el-slider 
            v-model="currentConfidence" 
            :min="1" 
            :max="100" 
            :format-tooltip="val => val + '%'"
          />
          <div class="slider-labels">
            <span>更全</span>
            <span>更准</span>
          </div>
        </div>

        <div class="form-item">
          <div class="label">告警间隔</div>
          <div class="interval-control">
            <div class="btn-group">
              <div class="interval-btn" @click="adjustInterval(config.type, -10)">-10</div>
              <div class="interval-btn" @click="adjustInterval(config.type, -5)">-5</div>
              <div class="interval-btn" @click="adjustInterval(config.type, -1)">-1</div>
            </div>
            <div class="current-interval">
              <span class="num">{{ currentConfig.interval }}</span>
              <span class="unit">s</span>
            </div>
            <div class="btn-group">
              <div class="interval-btn" @click="adjustInterval(config.type, 1)">+1</div>
              <div class="interval-btn" @click="adjustInterval(config.type, 5)">+5</div>
              <div class="interval-btn" @click="adjustInterval(config.type, 10)">+10</div>
            </div>
          </div>
        </div>
      </div>

      <!-- IR Temp Config -->
      <div v-else-if="config.type === 'ir_temp'">
        <div class="form-item">
          <div class="label">告警条件</div>
          <div class="temp-condition-row">
            <span class="prefix">温度</span>
            <el-select v-model="config.irTemp.operator" class="operator-select">
              <el-option label=">" value=">" />
              <el-option label="<" value="<" />
            </el-select>
            <el-input-number 
              v-model="config.irTemp.value" 
              class="value-input" 
              :controls="false"
            />
            <span class="suffix">度</span>
          </div>
        </div>

        <div class="form-item">
          <div class="label">告警间隔</div>
          <div class="interval-control">
            <div class="btn-group">
              <div class="interval-btn" @click="adjustInterval('irTemp', -10)">-10</div>
              <div class="interval-btn" @click="adjustInterval('irTemp', -5)">-5</div>
              <div class="interval-btn" @click="adjustInterval('irTemp', -1)">-1</div>
            </div>
            <div class="current-interval">
              <span class="num">{{ config.irTemp.interval }}</span>
              <span class="unit">s</span>
            </div>
            <div class="btn-group">
              <div class="interval-btn" @click="adjustInterval('irTemp', 1)">+1</div>
              <div class="interval-btn" @click="adjustInterval('irTemp', 5)">+5</div>
              <div class="interval-btn" @click="adjustInterval('irTemp', 10)">+10</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Third Party Config -->
      <div v-else-if="config.type === 'third_party'">
        <div class="form-item">
          <div class="label">算法选择</div>
          <el-select v-model="config.thirdParty.algorithmId" placeholder="请选择算法" class="full-width">
            <el-option 
              v-for="opt in algorithmOptions" 
              :key="opt.value" 
              :label="opt.label" 
              :value="opt.value" 
            />
          </el-select>
        </div>

         <div class="form-item">
          <div class="label">告警条件</div>
          <div class="temp-condition-row">
            <span class="prefix">xx</span>
            <el-select v-model="config.thirdParty.operator" class="operator-select">
              <el-option label="≥" value=">=" />
              <el-option label="≤" value="<=" />
            </el-select>
            <el-input-number 
              v-model="config.thirdParty.value" 
              class="value-input" 
              :controls="false"
            />
            <span class="suffix">xx</span>
          </div>
        </div>

        <div class="form-item">
          <div class="label-row">
            <span>置信度</span>
            <span class="value-text">{{ config.thirdParty.confidence }}%</span>
          </div>
          <el-slider 
            v-model="config.thirdParty.confidence" 
            :min="1" 
            :max="100" 
            :format-tooltip="val => val + '%'"
          />
        </div>

        <div class="form-item">
          <div class="label">告警间隔</div>
          <div class="interval-control">
            <div class="btn-group">
              <div class="interval-btn" @click="adjustInterval('thirdParty', -10)">-10</div>
              <div class="interval-btn" @click="adjustInterval('thirdParty', -5)">-5</div>
              <div class="interval-btn" @click="adjustInterval('thirdParty', -1)">-1</div>
            </div>
            <div class="current-interval">
              <span class="num">{{ config.thirdParty.interval }}</span>
              <span class="unit">s</span>
            </div>
            <div class="btn-group">
              <div class="interval-btn" @click="adjustInterval('thirdParty', 1)">+1</div>
              <div class="interval-btn" @click="adjustInterval('thirdParty', 5)">+5</div>
              <div class="interval-btn" @click="adjustInterval('thirdParty', 10)">+10</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Common Settings -->
      <div class="common-settings">
        <div class="form-item">
          <div class="label">作业镜头</div>
          <el-radio-group v-model="config.lens" class="lens-group">
            <el-radio-button label="wide">广角</el-radio-button>
            <el-radio-button label="visible_3x">可见光 3X</el-radio-button>
            <el-radio-button label="visible_7x">可见光 7X</el-radio-button>
          </el-radio-group>
        </div>

        <div class="form-item">
          <div class="label">拍照存储设置</div>
          <div class="checkbox-row">
            <el-checkbox v-model="config.photoStorage.visible" label="可见光" />
            <el-checkbox v-model="config.photoStorage.infrared" label="红外" />
          </div>
        </div>

        <div class="form-item row-between">
          <div class="label">全程录像</div>
          <el-switch v-model="config.fullRecording" />
        </div>

        <div class="form-item">
          <div class="label-row">
            <span class="label">触发动作</span>
            <span class="add-action-btn" @click="openActionModal">选择动作</span>
          </div>
          <div class="configured-actions">
            <div v-for="(action, index) in config.actions" :key="index" class="action-card">
              <!-- Photo -->
              <div v-if="action.type === 'photo'" class="card-header">
                <div class="left">
                  <el-icon><Camera /></el-icon>
                  <span>逐点拍照</span>
                </div>
                <el-icon class="delete-icon" @click="removeAction(index)"><Delete /></el-icon>
              </div>

              <!-- Video -->
              <div v-else-if="action.type === 'video'" class="video-card">
                <div class="card-header">
                  <div class="left">
                    <el-icon><VideoCamera /></el-icon>
                    <span>录像</span>
                  </div>
                  <div class="right-controls">
                    <el-input-number 
                      v-model="action.duration" 
                      :min="1" 
                      :controls="false"
                      class="small-input"
                    />
                    <span class="unit">s</span>
                    <el-icon class="delete-icon" @click="removeAction(index)"><Delete /></el-icon>
                  </div>
                </div>
              </div>

              <!-- Takeover -->
              <div v-else-if="action.type === 'takeover'" class="takeover-card">
                <div class="card-header">
                  <div class="left">
                    <el-icon><User /></el-icon>
                    <span>等待接管</span>
                  </div>
                  <div class="right-controls">
                    <el-input-number 
                      v-model="action.duration" 
                      :min="1" 
                      :controls="false"
                      class="small-input"
                    />
                    <span class="unit">s</span>
                    <el-icon class="delete-icon" @click="removeAction(index)"><Delete /></el-icon>
                  </div>
                </div>
              </div>

              <!-- Megaphone -->
              <div v-else-if="action.type === 'megaphone'" class="megaphone-card">
                <div class="card-header">
                  <div class="left">
                    <el-icon><Microphone /></el-icon>
                    <span>喊话器</span>
                  </div>
                  <el-icon class="delete-icon" @click="removeAction(index)"><Delete /></el-icon>
                </div>
                
                <div class="audio-selection">
                  <div class="selected-audio">
                    <div class="audio-icon">T</div>
                    <span class="audio-name">{{ action.audioName || '测试音频' }}</span>
                    <el-icon class="setting-icon"><Setting /></el-icon>
                  </div>
                  <div class="reselect-btn">重新选择</div>
                </div>

                <div class="params-row">
                  <span>喊话次数</span>
                  <el-input-number 
                    v-model="action.playCount" 
                    :min="1" 
                    :controls="false"
                    class="small-input"
                  />
                </div>

                <div class="params-row">
                  <span>喊话音量</span>
                  <span class="value">{{ action.volume }}%</span>
                </div>
                <div class="slider-row">
                  <div class="minus">-</div>
                  <el-slider v-model="action.volume" :min="0" :max="100" :show-tooltip="false" />
                  <div class="plus">+</div>
                </div>
              </div>

              <!-- Spotlight -->
              <div v-else-if="action.type === 'spotlight'" class="spotlight-card">
                <div class="card-header">
                  <div class="left">
                    <el-icon><Sunny /></el-icon>
                    <span>探照灯</span>
                  </div>
                  <el-icon class="delete-icon" @click="removeAction(index)"><Delete /></el-icon>
                </div>

                <div class="params-row">
                  <span>照明模式</span>
                  <el-radio-group v-model="action.lightMode" size="small">
                    <el-radio-button label="flash">爆闪</el-radio-button>
                    <el-radio-button label="solid">常亮</el-radio-button>
                  </el-radio-group>
                </div>

                <div class="params-row">
                  <span>亮灯时长</span>
                  <div class="duration-input">
                    <el-input-number 
                      v-model="action.duration" 
                      :min="1" 
                      :controls="false"
                      class="small-input"
                    />
                    <span class="unit">s</span>
                  </div>
                </div>

                <div class="params-row">
                  <span>亮度</span>
                  <span class="value">{{ action.brightness }}%</span>
                </div>
                <div class="slider-row">
                  <div class="minus">-</div>
                  <el-slider v-model="action.brightness" :min="0" :max="100" :show-tooltip="false" />
                  <div class="plus">+</div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div class="form-item">
          <div class="label">告警信息</div>
          <el-input 
            v-model="config.alarmInfo.title" 
            placeholder="告警标题" 
            class="mb-2"
          />
          <el-input 
            v-model="config.alarmInfo.content" 
            type="textarea" 
            :rows="2" 
            placeholder="检测到异常目标" 
          />
        </div>
      </div>
    </div>

    <!-- Trigger Action Modal -->
    <el-dialog
      v-model="actionModalVisible"
      title="触发动作"
      width="400px"
      append-to-body
      class="action-dialog"
    >
      <div class="action-desc">
        触发告警时将默认拍摄告警快照，支持添加下列动作组合，增加目标取证和处置手段
      </div>
      
      <div class="action-list">
        <div 
          class="action-option" 
          :class="{ active: hasAction('photo') }"
          @click="toggleAction('photo')"
        >
          <div class="action-icon"><el-icon><Camera /></el-icon></div>
          <div class="action-content">
            <div class="title">逐点拍照</div>
            <div class="desc">发现异常后将针对每个目标逐个变焦拍照</div>
          </div>
        </div>

        <div 
          class="action-option" 
          :class="{ active: hasAction('video') }"
          @click="toggleAction('video')"
        >
          <div class="action-icon"><el-icon><VideoCamera /></el-icon></div>
          <div class="action-content">
            <div class="title">录像</div>
            <div class="desc">发现异常后将开始录像，持续设定时长后继续执行航线</div>
          </div>
        </div>

        <div 
          class="action-option" 
          :class="{ active: hasAction('takeover') }"
          @click="toggleAction('takeover')"
        >
          <div class="action-icon"><el-icon><User /></el-icon></div>
          <div class="action-content">
            <div class="title">等待接管</div>
            <div class="desc">发现异常后将悬停等待用户接管，持续设定时长后继续执行航线</div>
          </div>
        </div>

        <div 
          class="action-option" 
          :class="{ active: hasAction('megaphone') }"
          @click="toggleAction('megaphone')"
        >
          <div class="action-icon"><el-icon><Microphone /></el-icon></div>
          <div class="action-content">
            <div class="title">喊话器</div>
            <div class="desc">发现异常后可实现单次喊话，喊话内容需要提前在音频库里选择</div>
          </div>
        </div>

        <div 
          class="action-option" 
          :class="{ active: hasAction('spotlight') }"
          @click="toggleAction('spotlight')"
        >
          <div class="action-icon"><el-icon><Sunny /></el-icon></div>
          <div class="action-content">
            <div class="title">探照灯</div>
            <div class="desc">发现异常后可实现定时长的照明和爆闪</div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, watch } from 'vue';
import { 
  Aim, ArrowRight, User, Van, Ship, Camera, VideoCamera, Microphone, Sunny, Delete, Setting, Plus
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { Console } from 'console';
import iconPerson from "@/assets/svgs/people-fill.svg";
import iconCar from "@/assets/svgs/car-fill.svg";
import iconBoat from "@/assets/svgs/ship-fill.svg";

defineOptions({ name: "IntelligentDetectionConfig" });

// --- Types ---
interface TargetCondition {
  key: string;
  label: string;
  active: boolean;
  operator: string;
  value: number;
}

interface ActionConfig {
  type: 'photo' | 'video' | 'takeover' | 'megaphone' | 'spotlight';
  duration?: number;
  // Megaphone specific
  audioId?: string;
  audioName?: string;
  playCount?: number;
  volume?: number;
  // Spotlight specific
  lightMode?: 'solid' | 'flash';
  brightness?: number;
}

interface DetectionConfig {
  enabled: boolean;
  type: 'visible' | 'ir_temp' | 'ir_rec' | 'third_party';
  
  visible: {
    targets: TargetCondition[];
    confidence: number;
    interval: number;
  };
  
  irTemp: {
    operator: string;
    value: number;
    interval: number;
  };
  
  irRec: {
    targets: TargetCondition[];
    confidence: number;
    interval: number;
  };
  
  thirdParty: {
    algorithmId: string;
    operator: string;
    value: number;
    confidence: number;
    interval: number;
  };
  
  lens: string;
  photoStorage: {
    visible: boolean;
    infrared: boolean;
  };
  fullRecording: boolean;
  actions: ActionConfig[];
  alarmInfo: {
    title: string;
    content: string;
  };
}

// --- Props & Emits ---
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  },
  algorithmOptions: {
    type: Array as () => Array<{ label: string; value: string }>,
    default: () => []
  }
});

const emit = defineEmits(['update:modelValue', 'algorithm-manage']);

// --- State ---
const config = reactive<DetectionConfig>({
  enabled: true,
  type: 'visible',
  visible: {
    targets: [
      { key: 'person', label: '人', active: true, operator: '>=', value: 1 },
      { key: 'car', label: '车', active: true, operator: '>=', value: 1 },
      { key: 'boat', label: '船', active: true, operator: '>=', value: 1 },
    ],
    confidence: 50,
    interval: 2,
  },
  irTemp: {
    operator: '>',
    value: 50,
    interval: 5,
  },
  irRec: {
    targets: [
      { key: 'person', label: '人', active: true, operator: '>=', value: 1 },
      { key: 'car', label: '车', active: true, operator: '>=', value: 1 },
      { key: 'boat', label: '船', active: true, operator: '>=', value: 1 },
    ],
    confidence: 50,
    interval: 2,
  },
  thirdParty: {
    algorithmId: '',
    operator: '>=',
    value: 1,
    confidence: 50,
    interval: 2,
  },
  lens: 'wide',
  photoStorage: {
    visible: true,
    infrared: false,
  },
  fullRecording: false,
  actions: [],
  alarmInfo: {
    title: '新建巡逻航线',
    content: '检测到异常目标',
  }
});

// Initialize config from props if provided (deep merge logic omitted for brevity, assuming standard usage)
watch(() => props.modelValue, (val) => {
  if (val && Object.keys(val).length > 0) {
    // Ideally use a deep merge here
    Object.assign(config, val);
  }
}, { immediate: true, deep: true });

watch(config, (val) => {
  emit('update:modelValue', val);
}, { deep: true });

// --- Computed ---
const currentTargets = computed(() => {
  console.log('config.type=======', config);
  if (config.type === 'visible') return config.visible.targets;
  if (config.type === 'ir_rec') return config.irRec.targets;
  return [];
});

const currentConfig = computed<any>(() => {
  if (config.type === 'visible') return config.visible;
  if (config.type === 'ir_temp') return config.irTemp;
  if (config.type === 'ir_rec') return config.irRec;
  if (config.type === 'third_party') return config.thirdParty;
  return config.visible;
});

const currentConfidence = computed({
  get: () => currentConfig.value.confidence,
  set: (val) => { currentConfig.value.confidence = val; }
});


// --- Methods ---
const toggleTarget = (target: TargetCondition) => {
  target.active = !target.active;
};

const adjustInterval = (type: string, delta: number) => {
  let targetConfig: any;
  if (type === 'visible') targetConfig = config.visible;
  else if (type === 'irTemp') targetConfig = config.irTemp;
  else if (type === 'ir_rec') targetConfig = config.irRec;
  else if (type === 'thirdParty' || type === 'third_party') targetConfig = config.thirdParty;
  
  if (targetConfig) {
    let newVal = targetConfig.interval + delta;
    if (newVal < 1) newVal = 1;
    targetConfig.interval = newVal;
  }
};

const handleAlgorithmManage = () => {
  emit('algorithm-manage');
};

// --- Action Modal ---
const actionModalVisible = ref(false);

const openActionModal = () => {
  actionModalVisible.value = true;
};

const hasAction = (type: string) => {
  return config.actions.some(a => a.type === type);
};

const removeAction = (index: number) => {
  config.actions.splice(index, 1);
};

const toggleAction = (type: string) => {
  const index = config.actions.findIndex(a => a.type === type);
  if (index > -1) {
    config.actions.splice(index, 1);
  } else {
    // Add new with defaults
    const newAction: ActionConfig = { type: type as any };
    if (type === 'video' || type === 'takeover') {
      newAction.duration = 60;
    } else if (type === 'spotlight') {
      newAction.lightMode = 'solid';
      newAction.duration = 60;
      newAction.brightness = 100;
    } else if (type === 'megaphone') {
      newAction.playCount = 1;
      newAction.volume = 100;
      newAction.audioName = '测试音频'; // Default placeholder
    }
    config.actions.push(newAction);
  }
};


</script>

<style scoped lang="less">
.intelligent-detection-config {
  background: #1d1e1f;
  color: #fff;
  padding: 16px;
  border-radius: 8px;
  width: 100%;
  box-sizing: border-box;
  font-size: 14px;
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: bold;
      color: #a8abb2;
      
      .el-icon {
        font-size: 18px;
      }
    }
  }

  .form-item {
    margin-bottom: 20px;
    
    .label {
      color: #a8abb2;
      margin-bottom: 8px;
    }
    
    .full-width {
      width: 100%;
    }
    
    .sub-link {
      text-align: right;
      margin-top: 4px;
    }
  }

  .conditions-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .condition-row {
    display: flex;
    align-items: center;
    gap: 8px;
    
    .target-btn {
      flex: 1;
      height: 32px;
      background: #363637;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      color: #909399;
      transition: all 0.3s;
      
      &.active {
        background: #15803D;
        color: #fff;
      }
      
      .target-icon {
        width: 16px;
        height: 16px;
        filter: brightness(0) invert(1);
      }

      .el-icon {
        font-size: 16px;
      }
    }
    
    .operator-select {
      width: 70px;
      :deep(.el-input__wrapper) {
        background: #363637;
        box-shadow: none;
      }
    }
    
    .value-input {
      width: 80px;
      :deep(.el-input__wrapper) {
        background: #363637;
        box-shadow: none;
      }
    }
  }

  .label-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
    
    .value-text {
      color: #15803D;
      font-weight: bold;
    }
  }

  .slider-labels {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #909399;
    margin-top: -6px;
  }

  .interval-control {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #363637;
    border-radius: 4px;
    padding: 4px;
    gap: 12px;
    
    .btn-group {
      display: flex;
      gap: 4px;
    }
    
    .interval-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #4c4d4f;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      color: #cfd3dc;
      
      &:hover {
        background: #5c5d5f;
      }
    }
    
    .current-interval {
      display: flex;
      align-items: baseline;
      gap: 2px;
      width: 40px;
      justify-content: center;
      
      .num {
        font-size: 24px;
        color: #15803D;
        font-weight: bold;
      }
      
      .unit {
        font-size: 12px;
        color: #909399;
      }
    }
  }

  .temp-condition-row {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #363637;
    padding: 8px;
    border-radius: 4px;
    
    .prefix, .suffix {
      color: #909399;
    }
    
    .operator-select {
      width: 70px;
    }
    
    .value-input {
      flex: 1;
    }
  }

  .lens-group {
    width: 100%;
    display: flex;
    
    :deep(.el-radio-button) {
      flex: 1;
      .el-radio-button__inner {
        width: 100%;
        background: #363637;
        border: none;
        color: #cfd3dc;
      }
      &.is-active .el-radio-button__inner {
        background: #15803D;
        color: #fff;
      }
    }
  }

  .checkbox-row {
    display: flex;
    gap: 20px;
  }

  .row-between {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .label {
      margin-bottom: 0;
    }
  }

  .action-trigger-box {
    /* Removed */
  }
  
  .add-action-btn {
    color: #15803D;
    cursor: pointer;
    font-size: 14px;
    
    &:hover {
      text-decoration: underline;
    }
  }

  .configured-actions {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 8px;
  }

  .action-card {
    background: #363637;
    border: 1px solid #4c4d4f;
    border-radius: 4px;
    padding: 12px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .left {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: bold;
        
        .el-icon {
          font-size: 18px;
        }
      }
      
      .delete-icon {
        cursor: pointer;
        color: #909399;
        &:hover { color: #f56c6c; }
      }
      
      .right-controls {
        display: flex;
        align-items: center;
        gap: 8px;
      }
    }
    
    .small-input {
      width: 80px;
      :deep(.el-input__wrapper) {
        background: #2b2b2c;
        box-shadow: none;
        padding: 0 8px;
      }
    }
    
    .unit {
      color: #fff;
    }

    /* Megaphone Specific */
    .audio-selection {
      margin: 12px 0;
      
      .selected-audio {
        background: #000;
        border: 1px solid #4c4d4f;
        border-radius: 4px;
        padding: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        
        .audio-icon {
          width: 20px;
          height: 20px;
          background: #7d5fff;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 2px;
          font-size: 12px;
          font-weight: bold;
        }
        
        .audio-name {
          flex: 1;
        }
        
        .setting-icon {
          cursor: pointer;
          color: #909399;
        }
      }
      
      .reselect-btn {
        color: #15803D;
        cursor: pointer;
        font-size: 12px;
      }
    }

    .params-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      font-size: 12px;
      color: #cfd3dc;
      
      .value {
        color: #15803D;
        font-weight: bold;
        font-size: 14px;
      }
      
      .duration-input {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      
      :deep(.el-radio-button__inner) {
        background: #2b2b2c;
        border-color: #4c4d4f;
        color: #cfd3dc;
        padding: 6px 12px;
      }
      :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
        background-color: #15803D;
        border-color: #15803D;
        color: #fff;
        box-shadow: -1px 0 0 0 #15803D;
      }
    }

    .slider-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 4px;
      
      .minus, .plus {
        width: 24px;
        height: 24px;
        background: #4c4d4f;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 2px;
        cursor: pointer;
        color: #fff;
        font-weight: bold;
      }
      
      :deep(.el-slider) {
        flex: 1;
        --el-slider-main-bg-color: #15803D;
        --el-slider-runway-bg-color: #4c4d4f;
      }
      :deep(.el-slider__button) {
        width: 16px;
        height: 16px;
        border: 2px solid #fff;
      }
    }
  }
  
  .mb-2 {
    margin-bottom: 8px;
  }
}

.action-dialog {
  .action-desc {
    color: #909399;
    margin-bottom: 16px;
    line-height: 1.4;
  }
  
  .action-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .action-option {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #f5f7fa;
    padding: 12px;
    border-radius: 8px;
    cursor: pointer;
    border: 2px solid transparent;
    transition: all 0.3s;
    
    &:hover {
      background: #e6e8eb;
    }
    
    &.active {
      background: #ecf5ff;
      border-color: #15803D;
      
      .action-icon {
        color: #15803D;
      }
    }
    
    .action-icon {
      font-size: 24px;
      color: #909399;
      display: flex;
      align-items: center;
    }
    
    .action-content {
      .title {
        font-weight: bold;
        color: #303133;
        margin-bottom: 4px;
      }
      .desc {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}
</style>
