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



             
              
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { defineProps } from 'vue';
const props = defineProps({
  title: String,
  subTitle: String
});

defineOptions({ name: 'TitleBar' })

onMounted(() => {

})

onUnmounted(() => {

});
</script>
<style scoped lang="less">

.title-box{
  width: 100%;
  height: 144px;
  line-height: 144px;
  background: #081418;
  color: #fff;
  font-size: 48px;
  position: relative;
  border-bottom: 4px solid rgba(30, 78, 89, 0.9);
  .title-img{
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }
  .title-content{
    font-size: 48px;
    line-height: 144px;
    position: relative;
    // padding-left: 80px;
  }
}
</style>