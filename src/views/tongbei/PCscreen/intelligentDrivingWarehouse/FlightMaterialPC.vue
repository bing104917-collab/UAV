<template>
  
  <div class="flight-material">
    <!-- <TitleBar :title="`飞行素材(${images.length})`"  style="margin-bottom: 40px;" /> -->
    <div v-if="props.iotLength == 0" class="noData">
      
      <img :src="noData" alt="" />
      <span>暂无素材</span>
    </div>
    <swiper
v-if="props.iotLength > 0" 
style="margin-top: 30px;"
:modules="[SwiperAutoplay, SwiperPagination, SwiperNavigation]" :slides-per-view="6"
      :space-between="20"
      :loop="true"
      :navigation="{ nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' }" @swiper="onSwiperInit"
      @slide-change="onSlideChange">
      <swiper-slide v-for="(img, index) in images" :key="index">
        <el-image 
          :src="img" 
          class="slide-image"
          fit="cover"
          @click="handlePreview(index)"
        />
      </swiper-slide>

      <div class="swiper-button-prev"></div>
      <div class="swiper-button-next"></div>
    </swiper>

    <div class="pagination-wrapper"  v-if="props.iotLength > 0" >
      <div
v-for="(_, index) in images" :key="index" class="pagination-dot" :class="{ active: activeIndex === index }"
        @click="slideTo(index)"></div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay as SwiperAutoplay, Pagination as SwiperPagination, Navigation as SwiperNavigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import { ElImage } from 'element-plus'
import TitleBar from './TitleBar.vue';
import noData from "@/assets/imgs/images/noData.png"

defineOptions({ name: 'FlightMaterialPC' })

const emit = defineEmits(['preview'])

const props = defineProps({
  images: {
    type: Array as () => string[],
    default: () => []
  },
  iotLength: {
    type: Number,
    default: 0
  }

})

const handlePreview = (index: number) => {
  emit('preview', index)
}

const activeIndex = ref(0)
const swiperInstance = ref<any>(null)

const onSwiperInit = (swiper: any) => {
  swiperInstance.value = swiper
}

const onSlideChange = () => {
  if (swiperInstance.value) {
    activeIndex.value = swiperInstance.value.realIndex
  }
}

const slideTo = (index: number) => {
  if (swiperInstance.value) {
    swiperInstance.value.slideToLoop(index)
  }
}
</script>

<style scoped lang="scss">
.flight-material {
  width: 100%;
  height: 460px;
  padding: 20px;
  box-sizing: border-box;

  .noData{
    display:flex;
    margin-top: 50px;
    font-size: 42px;
    color: #999;
    text-align: center;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }

  :deep(.swiper) {
    width: 2800px;
    padding: 0 40px;
  }

  .slide-image {
    // width: calc(100% - 20px); // 总宽度减去4个间距
    width: 400px;
    height: 300px;
    object-fit: cover;
    border-radius: 8px;
  }

  .swiper-button-prev,
  .swiper-button-next {
    width: 100px;
    height: 100px;
    color: rgb(2 2 2);
    background-color: rgb(254 254 254 / 50%);
    border-radius: 50%;

    &::after {
      font-size: 16px;
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-top: 16px;

    .pagination-dot {
      width: 10px;
      height: 10px;
      cursor: pointer;
      background-color: #ddd;
      border-radius: 50%;
      transition: all 0.3s;

      &.active {
        background-color: #73aba1;
        transform: scale(1.2);
      }
    }
  }
}
</style>