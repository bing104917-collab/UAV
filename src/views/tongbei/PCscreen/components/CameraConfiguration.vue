<template>
  <div class="camera-configuration">
    <div class="header">
      <div class="header-left">
        <el-icon class="title-icon"><List /></el-icon>
        <span class="title">相机参数设置</span>
      </div>
      <div class="close-btn" @click="$emit('close')">
        <el-icon><Close /></el-icon>
      </div>
    </div>

    <div class="content-scroll">
      <!-- 可见光相机设置 (收起状态示例) -->
      <div class="section-group">
        <div class="section-header collapsed">
          <span>可见光相机设置</span>
          <span class="arrow"></span>
        </div>
      </div>

      <!-- 红外相机设置 -->
      <div class="section-group">
        <div class="section-header" @click="toggleSection('ir')">
          <span>红外相机设置</span>
          <span class="arrow" :class="{ 'is-open': sections.ir }"></span>
        </div>
        <div class="section-content" v-show="sections.ir">
          <div class="sub-title">红外调色盘</div>
          <div class="palette-grid">
            <div 
              v-for="item in palettes" 
              :key="item.name"
              class="palette-item"
              :class="{ active: activePalette === item.name }"
              @click="activePalette = item.name"
            >
              <div class="thumb-wrapper">
                <img :src="item.thumb" :alt="item.name"/>
                <span v-if="item.ai" class="ai-tag">AI</span>
              </div>
              <span class="palette-name">{{ item.name }}</span>
            </div>
          </div>

          <div class="form-item">
            <div class="label">模式</div>
            <div class="radio-group">
              <div 
                v-for="mode in modes" 
                :key="mode.value"
                class="radio-item"
                @click="activeMode = mode.value"
              >
                <div class="radio-circle" :class="{ checked: activeMode === mode.value }"></div>
                <span class="radio-label">{{ mode.label }}</span>
              </div>
            </div>
          </div>

          <div class="form-item flex-between">
            <div class="label">高温报警</div>
            <div class="switch" :class="{ active: highTempAlarm }" @click="highTempAlarm = !highTempAlarm">
              <div class="switch-dot"></div>
            </div>
          </div>

          <div class="form-item">
            <div class="label">红外照片格式</div>
            <div class="segmented-control">
              <div 
                class="segment-item" 
                :class="{ active: irPhotoFormat === 'RJPEG' }"
                @click="irPhotoFormat = 'RJPEG'"
              >RJPEG</div>
              <div 
                class="segment-item" 
                :class="{ active: irPhotoFormat === 'DLT664' }"
                @click="irPhotoFormat = 'DLT664'"
              >DLT664</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 相机通用设置 -->
      <div class="section-group">
        <div class="section-header" @click="toggleSection('common')">
          <span>相机通用设置</span>
          <span class="arrow" :class="{ 'is-open': sections.common }"></span>
        </div>
        <div class="section-content" v-show="sections.common">
          <div class="form-item">
            <div class="label">照片分辨率</div>
            <div class="segmented-control">
              <div 
                class="segment-item" 
                :class="{ active: resolution === '4k' }"
                @click="resolution = '4k'"
              >4k</div>
              <div 
                class="segment-item" 
                :class="{ active: resolution === '8K' }"
                @click="resolution = '8K'"
              >8K</div>
            </div>
          </div>

          <div class="form-item">
            <div class="flex-between mb-8">
              <div class="label">照片存储</div>
              <div class="storage-info">可用空间 20.5GB</div>
            </div>
            <div class="tag-group">
              <div 
                class="tag-item" 
                :class="{ active: storageTypes.includes('current') }"
                @click="toggleStorage('current')"
              >当前照片 (C)</div>
              <div 
                class="tag-item" 
                :class="{ active: storageTypes.includes('visible') }"
                @click="toggleStorage('visible')"
              >可见光照片 (V)</div>
              <div 
                class="tag-item" 
                :class="{ active: storageTypes.includes('ir') }"
                @click="toggleStorage('ir')"
              >红外照片 (I)</div>
            </div>
          </div>

          <div class="form-item">
            <div class="label">夜景模式</div>
            <div class="segmented-control">
              <div 
                v-for="opt in nightModes" 
                :key="opt"
                class="segment-item" 
                :class="{ active: nightMode === opt }"
                @click="nightMode = opt"
              >{{ opt }}</div>
            </div>
            <div class="hint">夜景模式开启后，录像仅支持1080P，照片分辨率不超过4K</div>
          </div>

          <div class="form-item">
            <div class="label flex-start">
              电子去雾
              <span class="info-icon">i</span>
            </div>
            <div class="segmented-control">
              <div 
                v-for="opt in fogOptions" 
                :key="opt"
                class="segment-item" 
                :class="{ active: fogMode === opt }"
                @click="fogMode = opt"
              >{{ opt }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { List, Close } from '@element-plus/icons-vue'

defineEmits(['close'])

// 折叠层控制
const sections = reactive({
  ir: true,
  common: true
})

const toggleSection = (key: 'ir' | 'common') => {
  sections[key] = !sections[key]
}

// 导入本地调色板SVG资源
import whiteHot from '@/assets/svgs/palette/ir-white-hot.svg'
import blackHot from '@/assets/svgs/palette/ir-black-hot.svg'
import redHot from '@/assets/svgs/palette/ir-red-hot.svg'
import ironBow1 from '@/assets/svgs/palette/ir-iron-bow1.svg'
import ironBow2 from '@/assets/svgs/palette/ir-iron-bow2.svg'
import lava from '@/assets/svgs/palette/ir-lava.svg'
import rainbow from '@/assets/svgs/palette/ir-rainbow.svg'
import rainbowhc from '@/assets/svgs/palette/ir-rainbowhc.svg'
import iceFire from '@/assets/svgs/palette/ir-ice-fire.svg'
import greenHot from '@/assets/svgs/palette/ir-green-hot.svg'


// 红外调色盘数据
const palettes = [
  { name: '白热', thumb: whiteHot, ai: true },
  { name: '黑热', thumb: blackHot, ai: true },
  { name: '描红', thumb: redHot, ai: true },
  { name: '铁红', thumb: ironBow1, ai: false },
  { name: '热铁', thumb: ironBow2, ai: false },
  { name: '北极', thumb: iceFire, ai: false },
  { name: '医疗', thumb: greenHot, ai: false },
  { name: '熔岩', thumb: lava, ai: false },
  { name: '彩虹1', thumb: rainbow, ai: false },
  { name: '彩虹2', thumb: rainbowhc, ai: false }
]
const activePalette = ref('白热')

// 模式数据
const modes = [
  { label: '高增益 (-20~150)', value: 'high' },
  { label: '低增益 (0~550)', value: 'low' },
  { label: '超清', value: 'ultra' }
]
const activeMode = ref('high')

// 其他响应式变量
const highTempAlarm = ref(false)
const irPhotoFormat = ref('RJPEG')
const resolution = ref('4k')
const storageTypes = ref(['visible', 'ir'])
const nightMode = ref('自动')
const nightModes = ['自动', '开', '关']
const fogMode = ref('关')
const fogOptions = ['自动', '开', '关']

const toggleStorage = (type: string) => {
  const index = storageTypes.value.indexOf(type)
  if (index > -1) {
    storageTypes.value.splice(index, 1)
  } else {
    storageTypes.value.push(type)
  }
}
</script>

<style scoped lang="scss">


// 响应式适配
@media screen and (height <= 800px) {
  .camera-configuration {
    max-height: 95vh;
  }

  .section-content {
    padding: 12px;
  }

  .palette-grid {
    gap: 8px;
  }
}

@media screen and (width <= 480px) {
  .camera-configuration {
    max-width: 100%;
    border-radius: 0;
  }
}

.camera-configuration {
  display: flex;
  width: 100%;
  height: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow: hidden;
  color: #fff;
  background: #081418;
  border-radius: 4px;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 16px;
  background: #081418;
  border-bottom: 2px solid rgb(115 171 161 / 50%);
  
  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
    
    .title-icon {
      font-size: 18px;
      color: #73ABA1;
    }
    
    .title {
      font-size: 16px;
      font-weight: bold;
      color: #fff;
    }
  }
  
  .close-btn {
    display: flex;
    font-size: 20px;
    color: rgb(255 255 255 / 60%);
    cursor: pointer;
    transition: all 0.2s;
    align-items: center;
    
    &:hover {
      color: #73ABA1;
      transform: scale(1.1);
    }
  }
}

.content-scroll {
  padding: 0 4px;
  overflow-y: auto;
  flex: 1;
  
  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgb(255 255 255 / 20%);
    border-radius: 2px;
  }
}

.section-group {
  margin-bottom: 2px;
}

.section-header {
  display: flex;
  padding: 14px 16px;
  font-size: 14px;
  cursor: pointer;
  background: rgb(115 171 161 / 8%);
  transition: all 0.2s;
  align-items: center;
  justify-content: space-between;
  
  &:hover {
    background: rgb(115 171 161 / 15%);
  }
  
  &.collapsed {
    color: rgb(255 255 255 / 40%);
    cursor: default;
  }
  
  .arrow {
    width: 8px;
    height: 8px;
    margin-right: 4px;
    border-right: 1.5px solid rgb(115 171 161 / 80%);
    border-bottom: 1.5px solid rgb(115 171 161 / 80%);
    transform: rotate(45deg);
    transition: transform 0.3s;
    
    &.is-open {
      border-color: #73ABA1;
      transform: rotate(-135deg);
    }
  }
}

.section-content {
  padding: 16px;
  background: rgb(0 0 0 / 20%);
}

.sub-title {
  margin-bottom: 12px;
  font-size: 13px;
  color: rgb(255 255 255 / 90%);
}

.palette-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.palette-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  
  .thumb-wrapper {
    position: relative;
    width: 100%;
    overflow: hidden;
    border: 2px solid transparent;
    border-radius: 4px;
    transition: border-color 0.2s;
    aspect-ratio: 16 / 9;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .ai-tag {
      position: absolute;
      top: 4px;
      right: 4px;
      padding: 1px 4px;
      font-size: 10px;
      font-weight: bold;
      color: #fff;
      background: #27ae60;
      border-radius: 2px;
    }
  }
  
  .palette-name {
    margin-top: 6px;
    font-size: 12px;
    color: rgb(255 255 255 / 60%);
  }
  
  &.active {
    .thumb-wrapper {
      border-color: #73ABA1;
    }

    .palette-name {
      color: #73ABA1;
    }
  }
}

.form-item {
  margin-bottom: 20px;
  
  .label {
    margin-bottom: 10px;
    font-size: 13px;
    color: rgb(255 255 255 / 90%);
  }
  
  .hint {
    margin-top: 8px;
    font-size: 11px;
    line-height: 1.4;
    color: rgb(255 255 255 / 40%);
  }
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flex-start {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mb-8 {
  margin-bottom: 8px !important;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  
  .radio-circle {
    display: flex;
    width: 16px;
    height: 16px;
    border: 1.5px solid rgb(255 255 255 / 40%);
    border-radius: 50%;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    
    &.checked {
      border-color: #73ABA1;

      &::after {
        width: 8px;
        height: 8px;
        background: #73ABA1;
        border-radius: 50%;
        content: '';
      }
    }
  }
  
  .radio-label {
    font-size: 13px;
  }
}

.switch {
  position: relative;
  width: 36px;
  height: 20px;
  cursor: pointer;
  background: rgb(255 255 255 / 20%);
  border-radius: 10px;
  transition: background 0.3s;
  
  .switch-dot {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    background: #fff;
    border-radius: 50%;
    transition: transform 0.3s;
  }
  
  &.active {
    background: #73ABA1;

    .switch-dot {
      transform: translateX(16px);
    }
  }
}

.segmented-control {
  display: flex;
  padding: 2px;
  background: rgb(255 255 255 / 10%);
  border-radius: 4px;
  
  .segment-item {
    padding: 6px 0;
    font-size: 13px;
    color: rgb(255 255 255 / 60%);
    text-align: center;
    cursor: pointer;
    border-radius: 2px;
    transition: all 0.2s;
    flex: 1;
    
    &.active {
      color: #fff;
      background: #73ABA1;
    }
  }
}

.storage-info {
  font-size: 12px;
  color: rgb(255 255 255 / 40%);
}

.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  padding: 6px 12px;
  font-size: 12px;
  color: rgb(255 255 255 / 60%);
  cursor: pointer;
  background: rgb(255 255 255 / 10%);
  border-radius: 16px;
  transition: all 0.2s;
  
  &.active {
    color: #fff;
    background: #73ABA1;
  }
}

.info-icon {
  display: inline-flex;
  width: 14px;
  height: 14px;
  font-size: 10px;
  font-style: normal;
  color: rgb(255 255 255 / 60%);
  border: 1px solid rgb(255 255 255 / 60%);
  border-radius: 50%;
  align-items: center;
  justify-content: center;
}
</style>

<style lang="scss">
/* 全局样式：去除 Element Plus Popover 的默认白色背景和边框 */
.el-popover.el-popper {
  &:has(.camera-configuration) {
    padding: 0 !important;
    background: #081418 !important;
    border: 1px solid rgb(115 171 161 / 30%) !important;
    box-shadow: 0 8px 32px rgb(0 0 0 / 80%) !important;

    .el-popper__arrow::before {
      background: #081418 !important;
      border: 1px solid rgb(115 171 161 / 30%) !important;
    }
  }
}
</style>
