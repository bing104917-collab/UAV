<template>
  <div class="title-box" >
    <!-- <div class="title-img">
      <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
    </div> -->
    <div class="title-content">
      {{ props.title }}
      <span class="subtitle" v-if="props.subTitle">
        | {{ props.subTitle }}
      </span>
    </div>

    <div class="title-actions" v-if="props.showFullscreen">
      <el-tooltip :content="props.isFullscreen ? '还原高度' : '高度全屏'" placement="top">
        <div class="fullscreen-icon" @click="toggleFullscreen">
          <svg v-if="!props.isFullscreen" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="18" height="18">
            <path fill="currentColor" d="M160 96h704a32 32 0 0 1 0 64H160a32 32 0 0 1 0-64zm0 768h704a32 32 0 0 1 0 64H160a32 32 0 0 1 0-64zM512 224l160 160H352l160-160zm0 576l-160-160h320l-160 160z"/>
          </svg>
          <svg v-else viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="18" height="18">
            <path fill="currentColor" d="M160 96h704a32 32 0 0 1 0 64H160a32 32 0 0 1 0-64zm0 768h704a32 32 0 0 1 0 64H160a32 32 0 0 1 0-64zM352 416h320L512 256 352 416zm320 192H352l160 160 160-160z"/>
          </svg>
        </div>
      </el-tooltip>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  title: String,
  subTitle: String,
  showFullscreen: {
    type: Boolean,
    default: false
  },
  isFullscreen: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['toggleFullscreen']);

const toggleFullscreen = () => {
  emit('toggleFullscreen');
};

defineOptions({ name: 'TitleBarPC' })

onMounted(() => {

})

onUnmounted(() => {

});
</script>
<style scoped lang="less">

  .title-box{
  width: 100%;
  height: 48px;
  line-height: 48px;
  background: #081418;
  color: #fff;
  font-size: 16px;
  position: relative;
  border-bottom: 2px solid rgba(115, 171, 161, 0.5);
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 12px;
  
  .title-img{
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }
  .title-content{
    font-size: 16px;
    line-height: 48px;
    position: relative;
    font-weight: bold;
    // padding-left: 80px;
    
    .subtitle {
      font-size: 14px;
      font-weight: normal;
      color: rgba(255, 255, 255, 0.7);
      margin-left: 8px;
    }
  }

  .title-actions {
    display: flex;
    align-items: center;
    z-index: 2;

    .fullscreen-icon {
      font-size: 18px;
      color: #73aba1;
      cursor: pointer;
      transition: all 0.3s;
      
      &:hover {
        color: #8dbcb4;
        transform: scale(1.1);
      }
    }
  }
}
</style>