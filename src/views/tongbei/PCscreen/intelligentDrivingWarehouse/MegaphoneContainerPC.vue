<template>
  <div class="megaphone-container">
    <!-- 喊话器列表视图 -->
    <div v-if="currentView === 'list'" class="view-content">
      <MegaphonePC 
        ref="megaphoneRef"
        :dock-sn="dockSn"
        @open-form="switchToForm"
        @open-setting="switchToSetting"
        @close-megaphone="closeMegaphone"
      />
    </div>
    
    <!-- 喊话器表单视图 -->
    <div v-else-if="currentView === 'form'" class="view-content">
      <MegaphoneFormPC 
        :type="formParams.type"
        :id="formParams.id"
        :dock-sn="dockSn"
        @switch-to-list="switchToList"
        @success="onFormSuccess"
      />
    </div>
    
    <!-- 喊话器设置视图 -->
    <div v-else-if="currentView === 'setting'" class="view-content">
      <MegaphoneSettingPC 
        @switch-to-list="switchToList"
        @tts-change="onTTSChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import MegaphonePC from './megaphonePC.vue';
import MegaphoneFormPC from './megaphoneFormPC.vue';
import MegaphoneSettingPC from './megaphoneSettingPC.vue';
import EventBus from '@/event-bus';

defineOptions({ name: 'MegaphoneContainerPC' });

// Props
const props = defineProps<{
  dockSn: string;
}>();

// Emits
const emit = defineEmits(['close']);

// Refs
const megaphoneRef = ref();

// State
const currentView = ref('list'); // list: 列表视图, form: 表单视图, setting: 设置视图
const formParams = ref({ type: 'create' as string, id: undefined as number | undefined });
const TTS = ref('1'); // 音色设置
const dockSn = ref(props.dockSn || '');

// 监听props变化
watch(() => props.dockSn, (newVal) => {
  if (newVal) {
    dockSn.value = newVal;
  }
}, { immediate: true });

// 视图切换方法
const switchToForm = (params: { type: string; id?: number }) => {
  formParams.value = {
    type: params.type,
    id: params.id
  };
  currentView.value = 'form';
};

const switchToList = () => {
  currentView.value = 'list';
  // 切换回列表时刷新数据
  if (megaphoneRef.value && typeof megaphoneRef.value.refreshList === 'function') {
    setTimeout(() => {
      megaphoneRef.value.refreshList();
    }, 100);
  }
};

const switchToSetting = () => {
  currentView.value = 'setting';
};

// 关闭喊话器
const closeMegaphone = () => {
  emit('close');
  EventBus.emit('closeMegaphone');
};

// 表单提交成功处理
const onFormSuccess = () => {
  switchToList();
};

// 音色设置变更处理
const onTTSChange = (newTTS: string) => {
  TTS.value = newTTS;
};

// 生命周期钩子
onMounted(() => {

});

// 清理事件监听
onUnmounted(() => {

});
</script>

<style scoped lang="less">
.megaphone-container {
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.view-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
