<template>
  <div class="mobile-flight-material">
    <div v-if="props.iotLength == 0" class="mobile-no-data">
      <img :src="noData" alt="暂无素材" />
      <span>暂无素材</span>
    </div>
    
    <div v-if="props.iotLength > 0" class="mobile-swiper-container">
      <swiper
        :modules="[SwiperAutoplay, SwiperPagination, SwiperNavigation]"
        :slides-per-view="3"
        :space-between="12"
        :loop="true"
        :navigation="{ nextEl: '.mobile-swiper-button-next', prevEl: '.mobile-swiper-button-prev' }"
        @swiper="onSwiperInit"
        @slide-change="onSlideChange"
        class="mobile-swiper"
      >
        <swiper-slide v-for="(img, index) in images" :key="index">
          <el-image 
            :src="img" 
            class="mobile-slide-image"
            fit="cover"
            @click="handlePreview(index)"
          />
        </swiper-slide>

        <div class="mobile-swiper-button-prev"></div>
        <div class="mobile-swiper-button-next"></div>
      </swiper>

      <div class="mobile-pagination-wrapper">
        <div
          v-for="(_, index) in images" 
          :key="index" 
          class="mobile-pagination-dot" 
          :class="{ active: activeIndex === index }"
          @click="slideTo(index)"
        ></div>
      </div>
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
.mobile-flight-material {
  width: 100%;
  min-height: 180px; /* 减小最小高度 */
  padding: 12px; /* 减小内边距 */
  background: #f8f9fa;
  border-radius: 10px; /* 减小圆角 */
  box-sizing: border-box;
  
  .mobile-no-data {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 30px 0; /* 减小内边距 */
    font-size: 14px; /* 减小字体大小 */
    color: #999;
    text-align: center;
    
    img {
      width: 60px; /* 减小图片大小 */
      height: 60px;
      margin-bottom: 12px; /* 减小间距 */
      opacity: 0.6;
    }
  }

  .mobile-swiper-container {
    width: 100%;
    
    .mobile-swiper {
      position: relative;
      width: 100%;
      padding: 0 12px; /* 减小内边距 */
      
      :deep(.swiper-wrapper) {
        align-items: center;
      }
    }

    .mobile-slide-image {
      width: 100%;
      height: 150px; /* 减小图片高度 */
      cursor: pointer;
      border-radius: 6px; /* 减小圆角 */
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      object-fit: cover;
      
      &:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgb(0 0 0 / 15%);
      }
    }

    .mobile-swiper-button-prev,
    .mobile-swiper-button-next {
      position: absolute;
      top: 50%;
      z-index: 10;
      width: 40px; /* 减小按钮大小 */
      height: 40px;
      color: #333;
      background-color: rgb(255 255 255 / 90%);
      border-radius: 50%;
      transform: translateY(-50%);
      box-shadow: 0 2px 8px rgb(0 0 0 / 15%);
      transition: all 0.3s ease;

      &::after {
        font-size: 12px; /* 减小字体大小 */
        font-weight: bold;
      }
      
      &:hover {
        background-color: rgb(255 255 255 / 100%);
        box-shadow: 0 4px 12px rgb(0 0 0 / 20%);
      }
      
      &.swiper-button-disabled {
        cursor: not-allowed;
        opacity: 0.3;
      }
    }

    .mobile-swiper-button-prev {
      left: 0;
    }

    .mobile-swiper-button-next {
      right: 0;
    }

    .mobile-pagination-wrapper {
      display: flex;
      padding: 0 12px; /* 减小内边距 */
      margin-top: 12px; /* 减小间距 */
      justify-content: center;
      gap: 5px; /* 减小间距 */

      .mobile-pagination-dot {
        width: 6px; /* 减小圆点大小 */
        height: 6px;
        cursor: pointer;
        background-color: #ddd;
        border-radius: 50%;
        transition: all 0.3s ease;

        &.active {
          background-color: #409eff;
          transform: scale(1.2); /* 减小放大比例 */
        }
        
        &:hover {
          background-color: #bbb;
        }
      }
    }
  }
}

@media (width <= 768px) {
  .mobile-flight-material {
    padding: 12px;
    
    .mobile-no-data {
      padding: 30px 0;
      font-size: 14px;
      
      img {
        width: 60px;
        height: 60px;
        margin-bottom: 12px;
      }
    }
    
    .mobile-swiper-container {
      .mobile-swiper {
        padding: 0 12px;
      }
      
      .mobile-slide-image {
        height: 100px;
      }
      
      .mobile-swiper-button-prev,
      .mobile-swiper-button-next {
        width: 40px;
        height: 40px;
        
        &::after {
          font-size: 12px;
        }
      }
      
      .mobile-pagination-wrapper {
        gap: 5px;
        margin-top: 12px;
        
        .mobile-pagination-dot {
          width: 6px;
          height: 6px;
        }
      }
    }
  }
}

@media (width <= 480px) {
  .mobile-flight-material {
    padding: 8px;
    
    .mobile-no-data {
      padding: 20px 0;
      font-size: 13px;
      
      img {
        width: 50px;
        height: 50px;
        margin-bottom: 10px;
      }
    }
    
    .mobile-swiper-container {
      .mobile-swiper {
        :deep(.swiper-slide) {
          width: calc(50% - 6px) !important;
        }
      }
      
      .mobile-slide-image {
        height: 80px;
      }
      
      .mobile-swiper-button-prev,
      .mobile-swiper-button-next {
        width: 36px;
        height: 36px;
        
        &::after {
          font-size: 11px;
        }
      }
      
      .mobile-pagination-wrapper {
        gap: 4px;
        margin-top: 10px;
        
        .mobile-pagination-dot {
          width: 5px;
          height: 5px;
        }
      }
    }
  }
}

@media (width <= 360px) {
  .mobile-flight-material {
    .mobile-swiper-container {
      .mobile-swiper {
        :deep(.swiper-slide) {
          width: calc(100% - 4px) !important;
        }
      }
      
      .mobile-slide-image {
        height: 70px;
      }
    }
  }
}
</style>