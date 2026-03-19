<template>
  <div class="title-section">
    <div style="font-size:108px;">{{systemTitle}}</div>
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
  Setting
} from '@element-plus/icons-vue'

defineOptions({ name: 'SuperScreenHeader' })


// 定义变量来存储星期、日期和时间
const currentWeekday = ref('');
const currentDate = ref('');
const currentTime = ref('');

let timeIntervalId: number | null = null;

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
.title-section {
  width: 9600px;
  height: 270px;
  background-image: url('@/assets/imgs/images/title.png');
  background-size: cover;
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
  font-size: 66px;
  color: #fff;
  position: fixed;
  right: 160px;
  top: 80px;
  z-index: 999;

  .dateFont {
    width: 100%;
    line-height: 100%;
    color: #8d8d8d;
    font-size: 40px;
    font-weight: normal;
    font-family: D-DIN;
    text-align: center;
  }

  .timeFont {
    width: 100%;
    line-height: 100%;
    white-space: pre;
    color: #ffffff;
    font-size: 40px;
    font-weight: bolder;
    font-family: D-DIN-Bold;
    text-align: left;
  }
}

.menu-items {
  display: flex;
  align-items: center;
  gap: 24px;
  position: fixed;
  top: 80px;
  left: 160px;
  z-index: 999;
  font-size: 40px;
  /deep/ .el-button--primary{
    color: #fff;
  }
  /deep/ .el-button--info{
    
  }
}

.menu-button {
  font-size: 48px;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: color 0.3s;
}
</style>