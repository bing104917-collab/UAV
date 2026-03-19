<template>
  <div class="title-section">
    <div style="font-size:32px; font-weight: bold;">{{systemTitle}}</div>
  </div>

  <div class="left-menu">

    <div class="menu-items">
      <!-- 使用 v-for 循环渲染菜单按钮 -->
      <el-button
v-for="menu in menuItems" :key="menu.name" :type="activeMenu === menu.name ? 'primary' : 'info'"  :text="true" link
        :class="{ 'menu-button': true, 'primary': activeMenu === menu.name, 'info': activeMenu !== menu.name }"
        @click="navigateTo(menu.name)">
        <el-icon>
          <!-- 使用动态组件渲染图标 -->
          <component :is="menu.icon" />
        </el-icon>
        <span>{{ menu.label }}</span>
      </el-button>
      
      <el-button type="primary"  :text="true" link   class="menu-button info"   @click="ExerciseMode">
        <el-icon>
          <component :is="Setting" />
        </el-icon>
        <span>演习模式</span>
      </el-button>
    </div>
  </div>

  <!-- 任务操作按钮区域 -->
  <div class="task-operation-buttons">
    <el-tooltip content="任务动态" placement="bottom" trigger="hover">
      <div class="toolbar-item" :class="{ active: showTaskDynamic }" @click="toggleTaskDynamic">
        <el-icon><List /></el-icon>
      </div>
    </el-tooltip>
    <el-tooltip content="任务日志" placement="bottom" trigger="hover">
      <div class="toolbar-item" :class="{ active: showTaskLog }" @click="toggleTaskLog">
        <el-icon><Memo /></el-icon>
      </div>
    </el-tooltip>
    <el-tooltip content="设备信息" placement="bottom" trigger="hover">
      <div class="toolbar-item" :class="{ active: showDeviceInfo }" @click="toggleDeviceInfo">
        <el-icon><Cpu /></el-icon>
      </div>
    </el-tooltip>
    <el-tooltip content="告警记录" placement="bottom" trigger="hover">
      <div class="toolbar-item" :class="{ active: showWarningRecord }" @click="toggleWarningRecord">
        <img class="svg-icon" :src="hmsIcon" />
      </div>
    </el-tooltip>
  </div>

  <div class="dateBox">
    <span class="dateFont">{{ currentWeekday }} | </span>
    <span class="dateFont">{{ currentDate }} | </span>
    <span class="timeFont">{{ currentTime }}</span>
  </div>

</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Monitor,
  Connection,
  List,
  Setting,
  Memo,
  Cpu
} from '@element-plus/icons-vue'
import hmsIcon from "@/assets/svgs/hms.svg";

defineOptions({ name: 'SuperScreenHeaderPC' })


// 定义变量来存储星期、日期和时间
const currentWeekday = ref('');
const currentDate = ref('');
const currentTime = ref('');

let timeIntervalId: any = null;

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

const emit = defineEmits(['exercise-start', 'toggle-panel'])
const ExerciseMode = () => {
  emit('exercise-start')
}

const systemTitle = ref(import.meta.env.VITE_APP_TITLE || '无人机平台' )

// 任务操作按钮状态 - 默认打开任务日志
const showTaskDynamic = ref(false)
const showTaskLog = ref(true)
const showDeviceInfo = ref(false)
const showWarningRecord = ref(false)

// 任务操作按钮切换函数
const toggleTaskDynamic = () => {
  showTaskDynamic.value = !showTaskDynamic.value
  if (showTaskDynamic.value) {
    showTaskLog.value = false
    showDeviceInfo.value = false
    showWarningRecord.value = false
  }
  // 触发自定义事件通知父组件
  emit('toggle-panel', 'taskDynamic', showTaskDynamic.value)
}

const toggleTaskLog = () => {
  showTaskLog.value = !showTaskLog.value
  if (showTaskLog.value) {
    showTaskDynamic.value = false
    showDeviceInfo.value = false
    showWarningRecord.value = false
  }
  // 触发自定义事件通知父组件
  emit('toggle-panel', 'taskLog', showTaskLog.value)
}

const toggleDeviceInfo = () => {
  showDeviceInfo.value = !showDeviceInfo.value
  if (showDeviceInfo.value) {
    showTaskDynamic.value = false
    showTaskLog.value = false
    showWarningRecord.value = false
  }
  // 触发自定义事件通知父组件
  emit('toggle-panel', 'deviceInfo', showDeviceInfo.value)
}

const toggleWarningRecord = () => {
  showWarningRecord.value = !showWarningRecord.value
  if (showWarningRecord.value) {
    showTaskDynamic.value = false
    showTaskLog.value = false
    showDeviceInfo.value = false
  }
  // 触发自定义事件通知父组件
  emit('toggle-panel', 'warningRecord', showWarningRecord.value)
}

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
  
  // 默认触发任务日志面板显示
  emit('toggle-panel', 'taskLog', true)
})

onUnmounted(() => {
  if (timeIntervalId) {
    clearInterval(timeIntervalId);
  }
});
</script>
<style scoped lang="less">
.title-section {
  width: 100%;
  height: 80px;
  background-image: url('@/assets/imgs/images/title.png');
  background-size: 100% 100%;
  background-position: center;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  z-index: 10;

  h1 {
    margin: 0;
  }
}

.dateBox {
  font-size: 14px;
  color: #fff;
  position: absolute;
  right: 20px;
  top: 25px;
  z-index: 999;

  .dateFont {
    color: #8d8d8d;
    font-size: 14px;
    font-weight: normal;
    font-family: D-DIN;
  }

  .timeFont {
    color: #ffffff;
    font-size: 16px;
    font-weight: bolder;
    font-family: D-DIN-Bold;
  }
}

.menu-items {
  display: flex;
  align-items: center;
  gap: 15px;
  position: absolute;
  top: 25px;
  left: 20px;
  z-index: 999;
  
  :deep(.el-button) {
    font-size: 14px;
    padding: 4px 8px;
    color: rgba(255, 255, 255, 0.7);
    
    &.primary {
      color: #73aba1;
    }
    
    &:hover {
      color: #73aba1;
    }
  }
}

.menu-button {
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: color 0.3s;
}

/* 任务操作按钮样式 */
.task-operation-buttons {
  position: absolute;
  top: 50px; /* 标题栏高度 */
  left: 20px;
  z-index: 998;
  display: flex;
  gap: 10px;
  background-color: rgba(0, 0, 0, 0.3);
  padding: 8px;
  border-radius: 4px;
}

.toolbar-item {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: rgba(255, 255, 255, 0.7);
}

.toolbar-item:hover {
  background-color: rgba(255, 255, 255, 0.2);
  color: #73aba1;
}

.toolbar-item.active {
  background-color: rgba(115, 171, 161, 0.3);
  color: #73aba1;
  border-color: #73aba1;
}

.svg-icon {
  width: 16px;
  height: 16px;
  color: rgba(255, 255, 255, 0.7);
}

.toolbar-item.active .svg-icon {
  color: #73aba1;
}
</style>
