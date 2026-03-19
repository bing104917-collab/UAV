<template>
  <div class="reportData">
    <div class="report-container">
      <div class="max-w-container">
        <div class="report-list">
          <div 
            v-for="(report, index) in reports" 
            :key="index"
            class="report-item"
          >
            <div class="report-item-content">
              <div class="report-item-left">
                <div class="report-item-id">第{{ report.id }}期</div>
                <div class="report-item-title">{{ report.title || '月度分析报告' }}</div>
              </div>
              <div class="report-item-right">
                <div class="report-item-date">{{ report.date || '2023-06-15' }}</div>
                <div 
                  class="download-button"
                  @click.stop="downloadReport(report.id)"
                >
                  下载报告
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {  onMounted } from 'vue';
interface Report {
  id: number;
  title?: string;
  date?: string;
}
const reports = ref<Report[]>([
  {
    id: 4,
    title: '通北林业火险因子日报分析报告',
    date: '2025-05-01'
  },
  {
    id: 3,
    title: '通北林业火险因子日报分析报告',
    date: '2025-04-30'
  },
  {
    id: 2,
    title: '通北林业火险因子日报分析报告',
    date: '2025-04-29'
  },
  {
    id: 1,
    title: '通北林业火险因子日报分析报告',
    date: '2025-04-28'
  },

]);
const downloadReport = (id: number) => {
  console.log(`下载第${id}期报告`);
};
onMounted(() => {

});
</script>

<style scoped lang="less">
.reportData {
  width: 100%;
  height: 100%;
}

.report-container {
  // min-height: 100vh;
  // background-color: #f9fafb;
  // padding: 3rem 2rem;
}

.max-w-container {
  width: 90%;
  margin:0 auto;
}

.report-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.report-item {
  // 修改为蓝色半透明背景
  background: rgba(246, 96, 9, 0.1);
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px -1px rgba(106, 252, 1, 0.2), 0 2px 4px -1px rgba(98, 255, 0, 0.16);
  overflow: hidden;
  transition: all 0.3s ease;
  border-left: 20px solid #46e56e;
}

.report-item:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transform: translateX(4px);
}

.report-item-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.2rem;
}

.report-item-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.report-item-id {
  // 更换更柔和的颜色搭配
  color: #ffffff;
  background: linear-gradient(135deg, #20b8ff 0%, #98caf4 99%, #d1f6fc 100%);
  // 添加文字阴影
  text-shadow: 12px 12px 14px rgba(250, 161, 161, 0.2);
  // 增加边框
  border: 2px solid rgba(255, 255, 255, 0.5);
  // 添加过渡效果
  transition: all 0.3s ease;
  // 调整内边距
  padding: 2px 40px;
  font-size: 40px;
  color: #000;
  text-align: center;
}

.report-item-id:hover {
  // 鼠标悬停时放大
  transform: scale(1.05);
  // 改变背景渐变方向
  background: linear-gradient(135deg, #6eff20 0%, #98caf4 99%, #d1f6fc 100%);
  color: #fb0a0a;
}

.report-item-title {
  font-size: 38px;
  font-weight: 300;
  color: #e4e4e4;
  margin-left: 30px;
}

.report-item-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.report-item-date {
  font-size: 40px;
  color: #fff;
  margin-right: 30px;
}

.download-button {
  white-space: nowrap;
  font-size: 40px;
  color: #f6f6f6;
  padding: 10px 20px;
  border-radius: 20px;
  cursor: pointer;
  background: linear-gradient(135deg, #2041fc 0%, #0bd2e0 99%, #d1f6fc 100%);
}
</style>