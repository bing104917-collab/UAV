<template>
  <div class="mobile-header-container">
    <!-- 移动端标题区域 -->
    <div class="mobile-title-section">
      <div class="mobile-title">{{systemTitle}}</div>
    </div>
 

    <!-- 移动端日期时间区域 -->
    <div class="mobile-date-box">
      <span class="mobile-date-font">{{ currentWeekday }} | </span>
      <span class="mobile-date-font">{{ currentDate }} | </span>
      <span class="mobile-time-font">{{ currentTime }}</span>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Monitor,
  Connection,
  List,
  Setting
} from '@element-plus/icons-vue'

defineOptions({ name: 'SuperScreenHeader' })


// 定义变量来存储星期、日期和时间
const currentWeekday = ref('');
const currentDate = ref('');
const currentTime = ref('');

let timeIntervalId: NodeJS.Timeout | null = null;

// 定义获取当前时间的方法
const updateTime = () => {
  const now = new Date();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  currentWeekday.value = weekdays[now.getDay()];
  currentDate.value = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  currentTime.value = now.toLocaleTimeString();
};

const router = useRouter();
const route = useRoute(); // 引入 useRoute 来获取当前路由信息

const activeMenu = ref('');

// 定义菜单按钮配置数组
const menuItems = [
  { name: 'showScreen', icon: Monitor, label: '数据概览' },
  { name: 'showTaskCenter', icon: List, label: '任务中心' },
  { name: 'showTaskDetails', icon: List, label: '智能座舱' },
  { name: 'index', icon: Setting, label: '后台管理' },
];

/**
 * 导航到指定的菜单页面
 * @param {string} menu - 要导航到的菜单名称，该名称将作为路由地址的一部分
 * @returns {void}
 */
const navigateTo = (menu: string) => {
  // 防止点击跳转智能驾舱
  // if  (menu === 'showTaskDetails') {
  //   return false;
  // }
  // 设置当前激活的菜单
  activeMenu.value = menu;
  // 直接使用 menu 作为路由地址进行跳转
  router.push(`/${menu}`);
};

const emit = defineEmits(['exercise-start'])
const ExerciseMode = () => {
  emit('exercise-start')
}

const systemTitle = ref('无人机生态调度指挥系统' )

onMounted(() => {
  // 获取当前路由路径
  const currentPath = route.path.slice(1); // 去掉路径前面的 /
  // 检查当前路径是否匹配菜单中的某个项
  const matchedMenu = menuItems.find(item => item.name === currentPath);
  if (matchedMenu) {
    activeMenu.value = matchedMenu.name;
  } else {
    // 如果没有匹配项，设置默认值
    activeMenu.value = 'showScreen';
  }
  updateTime();
  // 每秒更新一次时间
  timeIntervalId = setInterval(updateTime, 1000);

})

onUnmounted(() => {
  if (timeIntervalId) {
    clearInterval(timeIntervalId);
  }
});
</script>
<style scoped lang="less">
.mobile-header-container {
  width: 100%;
  height: 100px; /* 减小高度，适配移动端 */
  background-image: url('@/assets/imgs/images/title.png');
  background-size: cover;
  background-position: center;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px; /* 减小内边距 */
  box-sizing: border-box;
  position: relative;
  z-index: 10;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
}

.mobile-title-section {
  flex: 1;
  display: flex;
  justify-content: center;
  position:relative;
  top: 15px; /* 调整位置 */
  
  .mobile-title {
    font-size: 28px; /* 减小字体大小 */
    color: white;
    font-weight: bold;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    line-height: 1.2;
    letter-spacing: 0.5px; /* 减小字间距 */
  }
}

.mobile-menu-container {
  flex: 2;
  display: flex;
  justify-content: center;
  
  .mobile-menu-items {
    display: flex;
    align-items: center;
    gap: 12px; /* 减小间距 */
    flex-wrap: wrap;
    justify-content: center;
    
    .mobile-menu-button {
      min-height: 42px; /* 减小按钮高度 */
      min-width: 42px; /* 减小按钮宽度 */
      font-size: 14px; /* 减小字体大小 */
      padding: 8px 12px; /* 减小内边距 */
      display: flex;
      align-items: center;
      gap: 4px; /* 减小图标和文字间距 */
      transition: all 0.3s ease;
      border-radius: 6px; /* 减小圆角 */
      
      .mobile-menu-icon {
        font-size: 18px; /* 减小图标大小 */
      }
      
      .mobile-menu-label {
        font-size: 14px; /* 减小标签字体大小 */
        line-height: 1.2;
        font-weight: 500;
      }
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }
    }
    
    /deep/ .el-button--primary {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: #fff;
      
      &:hover {
        background: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.5);
      }
    }
    
    /deep/ .el-button--info {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: rgba(255, 255, 255, 0.9);
      
      &:hover {
        background: rgba(255, 255, 255, 0.2);
        color: #fff;
        border-color: rgba(255, 255, 255, 0.3);
      }
    }
  }
}

.mobile-date-box {
  position: absolute;
  right: 0;
  top: 39%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  font-size:12px;
  color: #fff;
  text-align: right;
  
  .mobile-date-font {
    color: rgba(255, 255, 255, 0.85);
    font-size: 12px; /* 减小字体大小 */
    font-weight: normal;
    font-family: D-DIN;
    line-height: 1.2;
  }
  
  .mobile-time-font {
    color: #ffffff;
    font-size: 12px; /* 减小字体大小 */
    font-weight: bold;
    font-family: D-DIN-Bold;
    line-height: 1.2;
    white-space: nowrap;
  }
}

// 响应式适配 - 针对1080×1920优化
@media (max-width: 1080px) {
  .mobile-header-container {
    height: 100px;
    padding: 0 20px;
  }
  
  .mobile-title-section .mobile-title {
    font-size: 28px;
  }
  
  .mobile-menu-items {
    gap: 12px;
    
    .mobile-menu-button {
      min-height: 44px;
      min-width: 44px;
      font-size: 14px;
      padding: 8px 12px;
      
      .mobile-menu-icon {
        font-size: 18px;
      }
      
      .mobile-menu-label {
        font-size: 14px;
      }
    }
  }
  
  .mobile-date-box {
    font-size: 14px;
    
    .mobile-date-font,
    .mobile-time-font {
      font-size: 14px;
    }
  }
}

@media (max-width: 768px) {
  .mobile-header-container {
    height: 90px;
    padding: 0 16px;
    flex-direction: column;
    justify-content: center;
    gap: 8px;
  }
  
  .mobile-title-section .mobile-title {
    font-size: 24px;
    text-align: center;
  }
  
  .mobile-menu-items {
    gap: 8px;
    
    .mobile-menu-button {
      min-height: 40px;
      min-width: 40px;
      font-size: 12px;
      padding: 6px 10px;
      
      .mobile-menu-icon {
        font-size: 16px;
      }
      
      .mobile-menu-label {
        font-size: 12px;
      }
    }
  }
  
  .mobile-date-box {
    font-size: 11px;
    justify-content: center;
    
    .mobile-date-font,
    .mobile-time-font {
      font-size: 11px;
    }
  }
}

@media (max-width: 480px) {
  .mobile-header-container {
    height: 80px;
    padding: 0 12px;
    gap: 6px;
  }
  
  .mobile-title-section .mobile-title {
    font-size: 20px;
  }
  
  .mobile-menu-items {
    gap: 6px;
    
    .mobile-menu-button {
      min-height: 36px;
      min-width: 36px;
      font-size: 11px;
      padding: 5px 8px;
      
      .mobile-menu-icon {
        font-size: 14px;
      }
      
      .mobile-menu-label {
        font-size: 11px;
      }
    }
  }
  
  .mobile-date-box {
    font-size: 10px;
    
    .mobile-date-font,
    .mobile-time-font {
      font-size: 10px;
    }
  }
}

@media (max-width: 360px) {
  .mobile-header-container {
    height: 70px;
    padding: 0 8px;
    gap: 4px;
  }
  
  .mobile-title-section .mobile-title {
    font-size: 18px;
  }
  
  .mobile-menu-items {
    gap: 4px;
    
    .mobile-menu-button {
      min-height: 32px;
      min-width: 32px;
      font-size: 10px;
      padding: 4px 6px;
      
      .mobile-menu-icon {
        font-size: 12px;
      }
      
      .mobile-menu-label {
        font-size: 10px;
      }
    }
  }
  
  .mobile-date-box {
    font-size: 9px;
    
    .mobile-date-font,
    .mobile-time-font {
      font-size: 9px;
    }
  }
}
</style>