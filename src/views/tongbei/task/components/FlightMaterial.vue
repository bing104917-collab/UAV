<template>
  <div class="flight-material">
    <div v-if="props.iotLength == 0" class="noData">
      暂无多媒体
    </div>
    <swiper
v-if="props.iotLength > 0" 
style="margin-top: 30px;"
:modules="[SwiperAutoplay, SwiperPagination, SwiperNavigation]" :slides-per-view="props.preNum"
    :space-between="20"
    :loop="true" :pagination="{ clickable: true }"
    :navigation="{ nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' }" @swiper="onSwiperInit"
    @slide-change="onSlideChange">
      <swiper-slide v-for="(img, index) in images" :key="index">
        <div class="slide-item" @click="handlePreview(index)">
          <el-image 
            :src="img" 
            class="slide-image"
            fit="cover"
            style="pointer-events: none;" 
          />
          <!-- 添加一个覆盖层，增强点击感应区域，并显示悬停效果 -->
          <div class="hover-overlay">
            <el-icon><ZoomIn /></el-icon>
          </div>
        </div>
      </swiper-slide>

      <div class="swiper-button-prev"></div>
      <div class="swiper-button-next"></div>
    </swiper>

    <!-- <div class="pagination-wrapper"  v-if="props.iotLength > 0" >
      <div
v-for="(_, index) in images" :key="index" class="pagination-dot" :class="{ active: activeIndex === index }"
        @click="slideTo(index)"></div>
    </div> -->
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay as SwiperAutoplay, Pagination as SwiperPagination, Navigation as SwiperNavigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import { ElImage, ElIcon } from 'element-plus'
import { ZoomIn } from '@element-plus/icons-vue'
import TitleBar from './TitleBar.vue';
defineOptions({ name: 'FlightMaterial' })

const emit = defineEmits(['preview'])

const props = defineProps({
  images: {
    type: Array as () => string[],
    default: () => []
  },
  iotLength: {
    type: Number,
    default: 0
  },
  preNum: {
    type: Number,
    default: 4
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
  height: 260px;
  padding: 20px;
  box-sizing: border-box;

  .noData{
  font-size: 14px;
  line-height: 260px;
  color: #999;
  text-align: center;
  }

  :deep(.swiper) {
    // width: 2800px;
    padding: 0 40px;
  }

  .slide-item {
    position: relative;
    cursor: pointer;
    border-radius: 8px;
    overflow: hidden;
    width: 250px;
    height: 200px;
    
    &:hover .hover-overlay {
      opacity: 1;
    }
  }

  .slide-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
  }

  .hover-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none; /* 让点击穿透到 parent div */
    
    .el-icon {
      color: white;
      font-size: 32px;
    }
  }

  .swiper-button-prev,
  .swiper-button-next {
    width: 50px;
    height: 50px;
    color: rgb(2 2 2);
    background-color: rgb(254 254 254 / 90%);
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
        background-color: #409eff;
        transform: scale(1.2);
      }
    }
  }
}
</style>