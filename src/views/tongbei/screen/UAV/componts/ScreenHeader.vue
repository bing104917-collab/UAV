<template>
  <div class="screen-header">
    <!-- 左侧菜单 -->
    <div class="left-menu">
      <div class="menu-items">
        <!-- 使用 v-for 循环渲染菜单按钮 -->
        <el-button
          v-for="menu in menuItems"
          :key="menu.name"
          :type="activeMenu === menu.name ? 'primary' : 'info'"
          text="info"
          link
          :class="{ 'menu-button': true, 'primary': activeMenu === menu.name, 'info': activeMenu!== menu.name }"
          @click="navigateTo(menu.name)"
        >
          <el-icon>
            <!-- 使用动态组件渲染图标 -->
            <component :is="menu.icon" />
          </el-icon>
          <span>{{ menu.label }}</span>
        </el-button>
      </div>
    </div>
    <!-- 中间标题 -->
    <h1 class="middle-title">
      <span class="title-wrapper">
        <div class="title-content">
          <div class="drone-icon">
            <i class="fa-solid fa-drone"></i>
            <div class="drone-icon-border"></div>
          </div>
          <span class="title-text">
            {{systemTitle}}
            <!-- 文字装饰线 -->
            <div class="decoration-line left"></div>
            <div class="decoration-line right"></div>
            <!-- 科技感装饰 -->
            <div class="tech-decoration top"></div>
            <div class="tech-decoration bottom"></div>
            <!-- 角标装饰 -->
            <div class="corner-decoration top-left"></div>
            <div class="corner-decoration top-right"></div>
            <div class="corner-decoration bottom-left"></div>
            <div class="corner-decoration bottom-right"></div>
            <!-- 科技点缀 -->
            <div class="tech-dot left"></div>
            <div class="tech-dot right"></div>
            <!-- 光束效果 -->
            <div class="beam-effect"></div>
          </span>
        </div>
      </span>
    </h1>
    <!-- 右侧时间日期 -->
    <div class="right-date-time">
      <div class="time" id="currentTime">{{ new Date().toLocaleTimeString() }}</div>
      <div class="date">{{ new Date().toLocaleDateString() }}</div>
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

defineOptions({ name: 'ScreenHeader' })

const router = useRouter(); 
const route = useRoute(); // 引入 useRoute 来获取当前路由信息

const activeMenu = ref(''); 

// 定义菜单按钮配置数组
const menuItems = [
  { name: 'uav', icon: Monitor, label: '数据概览' },
  { name: 'equipmentCenter', icon: Connection, label: '设备中心' },
  { name: 'taskCenter', icon: List, label: '任务中心' },
  { name: 'index', icon: Setting, label: '后台管理' },
  { name: 'showScreen', icon: List, label: '巨屏展示' },
];

/**
 * 导航到指定的菜单页面
 * @param {string} menu - 要导航到的菜单名称，该名称将作为路由地址的一部分
 * @returns {void}
 */
const navigateTo = (menu: string) => {
  // 设置当前激活的菜单
  activeMenu.value = menu; 
  // 直接使用 menu 作为路由地址进行跳转
  router.push(`/${menu}`); 
};

const systemTitle = ref(import.meta.env.VITE_APP_TITLE || '无人机平台' )

onMounted(() => {
  // 获取当前路由路径
  const currentPath = route.path.slice(1); // 去掉路径前面的 /
  // 检查当前路径是否匹配菜单中的某个项
  const matchedMenu = menuItems.find(item => item.name === currentPath);
  if (matchedMenu) {
    activeMenu.value = matchedMenu.name;
  } else {
    // 如果没有匹配项，设置默认值
    activeMenu.value = 'uav';
  }

  setInterval(() => {
    const currentTime = document.getElementById('currentTime');
    if (currentTime) {
      currentTime.innerHTML = new Date().toLocaleTimeString();
    }
  }, 1000);
})
</script>
<style scoped>
.screen-header {
  position: relative;
  display: flex;
  height: calc(100vh * 0.0972);
  padding: 0 32px;
  background-color: #0c2028 / 80;
  border-bottom: 1px solid #1e4e59 / 30;
  backdrop-filter: blur(10px);
  align-items: center;
  justify-content: space-between;
}

.left-menu {
  display: flex;
  align-items: center;
  gap: 32px;
}

.menu-items {
  display: flex;
  align-items: center;
  gap: 24px;
}

.menu-button {
  display: flex;
  align-items: center;
  gap: 8px;
  transition: color 0.3s;
}

.menu-button.primary {
  color: #a7f3d0;
}

.menu-button.primary:hover {
  color: #6ee7b7;
}

.menu-button.info {
  color: #9ca3af;
}

.menu-button.info:hover {
  color: #6ee7b7;
}

.middle-title {
  position: absolute;
  left: 50%;
  font-size: 32px;
  font-weight: 500;
  color: #a7f3d0;
  transform: translateX(-50%);
}

.title-wrapper {
  position: relative;
}

.title-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.drone-icon {
  position: relative;
}

.drone-icon i {
  font-size: 48px;
  color: #34d399;
}

.drone-icon-border {
  position: absolute;
  inset: -8px;
  border: 1px solid #10b981 / 20;
  border-radius: 50%;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.title-text {
  position: relative;
}

.decoration-line {
  position: absolute;
  width: 1px;
  height: 100%;
  background: linear-gradient(to bottom, transparent, #10b981, transparent);
}

.decoration-line.left {
  left: -16px;
}

.decoration-line.right {
  right: -16px;
}

.tech-decoration {
  position: absolute;
  width: 100%;
  height: 2px;
  background: linear-gradient(to right, #10b981, #a7f3d0, #10b981);
}

.tech-decoration.top {
  top: -8px;
  left: 0;
}

.tech-decoration.bottom {
  bottom: -8px;
  left: 0;
}

.corner-decoration {
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: #10b981 / 50;
  border-width: 2px;
}

.corner-decoration.top-left {
  top: -32px;
  left: -32px;
  border-top-style: solid;
  border-left-style: solid;
}

.corner-decoration.top-right {
  top: -32px;
  right: -32px;
  border-top-style: solid;
  border-right-style: solid;
}

.corner-decoration.bottom-left {
  bottom: -32px;
  left: -32px;
  border-bottom-style: solid;
  border-left-style: solid;
}

.corner-decoration.bottom-right {
  right: -32px;
  bottom: -32px;
  border-right-style: solid;
  border-bottom-style: solid;
}

.tech-dot {
  position: absolute;
  top: 50%;
  display: flex;
  transform: translateY(-50%);
  align-items: center;
  gap: 4px;
}

.tech-dot.left {
  left: -48px;
}

.tech-dot.right {
  right: -48px;
}

.tech-dot div:nth-child(1),
.tech-dot div:nth-child(3) {
  width: 6px;
  height: 6px;
  background-color: #34d399;
  border-radius: 50%;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.tech-dot div:nth-child(2) {
  width: 12px;
  height: 2px;
  background-color: #10b981 / 50;
}

.tech-dot div:nth-child(3) {
  animation-delay: 0.3s;
}

.beam-effect {
  position: absolute;
  inset: -16px;
  z-index: -1;
  background: linear-gradient(to right, #10b981 / 5, #34d399 / 10, #10b981 / 5);
  filter: blur(20px);
}

.right-date-time {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #a7f3d0;
}

.time {
  font-family: monospace;
  font-size: 24px;
}

.date {
  font-size: 12px;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }
}
</style>