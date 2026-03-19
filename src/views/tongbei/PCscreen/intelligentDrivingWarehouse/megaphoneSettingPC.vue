<template>
  <div style="width: 100%; height: 100%">
    <!-- 顶部标题 -->
    <div class="container-header">
      <ArrowLeft style="width: 14px; height: 14px; color: white; cursor: pointer; margin-left: 20px" @click="goback" />
      <span style="margin-left: 20px; font-size: 16px; color: white">喊话器设置</span>
    </div>

    <!-- 设置 -->
    <div class="container-content">
      <div>
        <span style="font-size: 14px">TTS转写音色</span>
        <br />
        <br />
        <el-radio-group
          v-model="TTS"
          class="ml-4"
          size="small"
          style="width: 100%; margin-top: 10px"
        >
          <el-radio label="1">男声</el-radio>
          <el-radio label="2">女声</el-radio>
        </el-radio-group>
        <br />
        <br />
        <span style="font-size: 14px">固件版本<br /><br />{{ version }} </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from "@element-plus/icons-vue";

defineOptions({ name: "MegaphoneSettingPC" });

// Props
const props = defineProps({
  fatherTTS: {
    type: String,
    default: '1'
  }
});

// Emits
const emit = defineEmits<{
  'switch-to-list': [];
  'tts-change': [string];
}>();

watch(() => props.fatherTTS, (newVal) => {
  TTS.value = newVal
})

const TTS = ref("1"); //音色
const version = "01.001.00.02";

// 退出
const goback = () => {
  emit("switch-to-list");
  emit("tts-change", TTS.value);
};
</script>

<style scoped lang="less">
.container-header {
  height: 60px;
  background-color: #282828;
  display: flex;
  align-items: center;
}
.container-content {
  padding: 20px;
  color: white;
  font-size: 14px;
  flex: 1;
  background-color: #232323;
  overflow-y: auto;
}
::v-deep .el-radio {
  margin-right: 20px;
}
.container-content::-webkit-scrollbar {
  width: 3px;
}

.container-content::-webkit-scrollbar-track {
  background: transparent;
}

.container-content::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.container-content:hover::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.4);
}
</style>
