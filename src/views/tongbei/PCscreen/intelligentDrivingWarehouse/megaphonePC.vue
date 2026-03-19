<template>
  <div class="megaphone-container">
    <!-- 筛选、新建容器 -->
    <div class="container-header">
      <el-dropdown trigger="click">
        <span class="el-dropdown-link">
          <el-button
            type="primary"
            class="menu-button"
            v-hasPermi="['infra:megaphone:create']"
            ><Plus class="plus-icon" />新建</el-button
          >
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <!-- <el-dropdown-item :icon="Microphone">录音喊话</el-dropdown-item> -->
            <el-dropdown-item @click="openForm('create', dockSn)"
              ><img
                src="@/assets/imgs/textinto.png"
                class="text-icon"
              />文本转语音</el-dropdown-item
            >
            <!-- <el-dropdown-item :icon="Download">导入音频文件</el-dropdown-item> -->
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <span class="title-text">文件喊话</span>
      <div class="title-right">
        <Setting class="setting-icon cursor-pointer" @click="openSetting" />
        <span class="separator"></span>
        <Close class="close-icon cursor-pointer" @click="closeMegaphone" />
      </div>
    </div>

    <!-- 文件喊话列表 -->
    <div class="container-content">
      <div class="content-title">
        <span class="list-title">文件喊话列表</span>
        <el-dropdown trigger="click">
          <span class="el-dropdown-link type-dropdown cursor-pointer">
            类型<el-icon class="el-icon--right"><arrow-down /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>全部</el-dropdown-item>
              <el-dropdown-item>文本</el-dropdown-item>
              <el-dropdown-item>音频</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <Search class="search-icon cursor-pointer" @click="searchPlace = !searchPlace" />
      </div>

      <div class="content-list-wrapper">
        <div class="search-input-wrapper">
          <el-input
            placeholder="请输入"
            v-model="queryParams.head"
            @input="handleQuery"
            v-if="searchPlace"
          />
        </div>

        <div v-for="(item, index) in list" :key="index" class="list-item">
          <div
            class="list-item-content"
            :class="{ selected: index === selectedIndex }"
            @click="handleItemClick(index, item)"
          >
            <div class="list-item-text">
              <span>
                {{ item.head }}
                <br />
                {{ formatDate(item.createTime) }}
              </span>
            </div>
            <div class="icon-container">
              <img
                :src="iconPlay"
                class="speak-icon cursor-pointer"
                @click="speakMessage(item)"
              />
              <img
                :src="iconEdit"
                class="speak-icon cursor-pointer"
                @click="openForm('update', dockSn, item.id)"
                v-hasPermi="['infra:megaphone:update']"
              />
              <img
                :src="iconDel"
                class="speak-icon cursor-pointer"
                @click="handleDelete(item.id)"
                v-hasPermi="['infra:megaphone:delete']"
              />
            </div>

            <!-- <EditPen
              class="edit-icon cursor-pointer"
              @click="openForm('update', dockSn, item.id)"
              v-hasPermi="['infra:megaphone:update']"
            />
            <Delete
              class="delete-icon cursor-pointer"
              @click="handleDelete(item.id)"
              v-hasPermi="['infra:megaphone:delete']"
            /> -->
          </div>
          <hr class="item-separator" />
        </div>
      </div>
    </div>

    <!-- 播放容器 -->
    <div class="container-footer">
      <img
        :src="refresh == 0 ? iconLoop : iconLoop1"
        class="sound-icon cursor-pointer"
        @click="toggle"
      />

      <div class="action-container" @click="actionToggle">
        <div class="action cursor-pointer">
          <img src="@/assets/imgs/megaphone.png" class="action-icon" v-if="!isPlaying" />
          <img src="@/assets/imgs/isPlaying.png" class="action-icon" v-if="isPlaying" />
        </div>
      </div>
      <div class="volume-control cursor-pointer" @click="() => (soundVisible = !soundVisible)">
          <div class="slider-demo-block" v-if="soundVisible">
            <el-slider v-model="sound" vertical height="180px" @input="handleSliderChange" />
          </div>
        <img :src="iconSpeaker" class="sound-icon" />
        <span class="volume-text">{{ sound }}</span>
      </div>
      <div v-if="selectedItem" class="status-text">
        <!-- 状态: {{ selectedItem.status == 0 ? '空闲中':'播放中' }} -->

        <!-- 模拟状态 -->
        {{ isPlaying == false ? "空闲中" : "播放中" }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import { MegaphoneApi, MegaphoneVO } from "@/api/tongbei/megaphone";
import {
  Plus,
  Setting,
  Close,
  ArrowDown,
  Search,
} from "@element-plus/icons-vue";
import { formatDate } from "@/utils/formatTime";

import iconPlay from "@/assets/imgs/images/icon-play.png";
import iconEdit from "@/assets/imgs/images/icon-edit.png";
import iconDel from "@/assets/imgs/images/icon-del.png";
import iconLoop from "@/assets/imgs/images/icon-loop.png";
import iconLoop1 from "@/assets/imgs/images/icon-loop1.png";
import iconSpeaker from "@/assets/imgs/images/icon-speaker.png";

defineOptions({ name: "MegaphonePC" });

// Props
const props = defineProps<{
  dockSn: string;
}>();

// Emits
const emit = defineEmits(['open-form', 'open-setting', 'close-megaphone']);

const selectedIndex = ref(-1); // 新增：跟踪选中项索引
const selectedItem = ref<MegaphoneVO>(); // 新增：存储选中项数据
const searchPlace = ref(false); // 搜索框状态

// 新增：处理列表项点击事件
const handleItemClick = (index: number, item: MegaphoneVO) => {
  selectedIndex.value = index;
  selectedItem.value = item;
};

const TTS = ref("1"); //音色
const version = "01.001.00.02";

const currentColor = ref("white");
const refresh = ref(1); //循环播放设置
const sound = ref(80); //音量设置
const soundVisible = ref(false);
let sliderTimer: ReturnType<typeof setTimeout> | null = null;

const isPlaying = ref(false); // 播放状态

// 播放模式设置
const toggle = () => {
  currentColor.value = currentColor.value === "white" ? "#469df8" : "white";
  refresh.value = refresh.value == 0 ? 1 : 0;
  sendMode();
};

// 控制播放
const actionToggle = () => {
  if (selectedItem.value) {
    if (isPlaying.value) {
      stopMessage();
    } else {
      speakMessage(selectedItem.value);
    }
  }
};

// 发送播放模式设置
const sendMode = async () => {
  const ts = {
    topic: `thing/product/${props.dockSn}/drc/down`,
    psdk_index: 2,
    play_mode: refresh.value,
    name: "play_mode",
    method: "drc_speaker_play_mode_set",
  };
  try {
    await MegaphoneApi.modeMegaphone(ts);
    ElMessage.success(`循环播放已${refresh.value?'开启':'关闭'}`);
  } catch (err: any) {
    console.error('发送播放模式设置失败:', err);
    // 不显示错误信息，避免用户看到权限错误
  }
};

// 发送音量设置
const sendSound = async () => {
  const ts = {
    topic: `thing/product/${props.dockSn}/services`,
    psdk_index: 2,
    name: "play_volume",
    play_volume: sound.value,
  };
  try {
    await MegaphoneApi.soundMegaphone(ts);
    ElMessage.success("音量设置成功");
  } catch (err: any) {
    console.error('发送音量设置失败:', err);
    // 不显示错误信息，避免用户看到权限错误
  }
};

const handleSliderChange = async () => {
  // 清除之前的定时器
  if (sliderTimer) {
    clearTimeout(sliderTimer);
  }

  // 设置新的定时器，300ms后隐藏滑块
  sliderTimer = setTimeout(() => {
    soundVisible.value = false;
    sliderTimer = null;
    sendSound();
  }, 300); // 300ms延迟，可以根据需要调整
};

// 播放请求
const speakMessage = async (item: MegaphoneVO) => {
  const ts = {
    topic: `thing/product/${props.dockSn}/drc/down`,
    method: "drc_speaker_tts_play_start",
    psdk_index: 2,
    name: item.head,
    text: item.message,
  };
  try {
    await MegaphoneApi.sendMegaphone(ts);
    ElMessage.success("喊话器即将开始播放");
  } catch (err: any) {
    console.error('发送播放请求失败:', err);
    ElMessage.error(err.message || '播放失败，请检查设备连接和权限');
  } finally {
    isPlaying.value = true;
  }
};

// 停止播放请求
const stopMessage = async () => {
  const ts = {
    topic: `thing/product/${props.dockSn}/drc/down`,
    method: "drc_speaker_play_stop",
    psdk_index: 2,
  };
  try {
    await MegaphoneApi.stopMegaphone(ts);
    ElMessage.success("喊话器已停止播放");
  } catch (err: any) {
    console.error('发送停止播放请求失败:', err);
    // 不显示错误信息，避免用户看到权限错误
  } finally {
    isPlaying.value = false;
  }
};

const inputContent = ref("");
const selectType = ref("");

const loading = ref(true); // 列表的加载中
const list = ref<MegaphoneVO[]>([]); // 列表的数据
const total = ref(0); // 列表的总页数
const { t } = useI18n(); // 国际化
const queryParams = reactive({
  deviceSn: undefined,
  serialNumber: undefined,
  deviceName: undefined,
  head: undefined,
  message: undefined,
  createTime: undefined,
  status: undefined,
});

/** 查询列表 */
const getList = async () => {
  loading.value = true;
  try {
    // 直接调用接口，不添加额外参数
    const data = await MegaphoneApi.getMegaphoneList(queryParams);
    // 兼容两种返回格式：直接数组或包含records的对象
    list.value = data.records || data;
    console.log("结果:", list.value);
    total.value = data.total || list.value.length;
  } catch (error: any) {
    console.error('获取喊话器列表失败:', error);
    // 不显示错误信息，而是显示空列表
    list.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

// 关闭喊话器
const closeMegaphone = () => {
  emit("close-megaphone");
};

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 发起删除
    await MegaphoneApi.deleteMegaphone(id);
    ElMessage.success(t("common.delSuccess"));
    // 刷新列表
    await getList();
  } catch {}
};

// 设置
const openSetting = () => {
  emit("open-setting");
};

/** 搜索按钮操作 */
const handleQuery = () => {
  getList();
};

/** 添加/修改操作 */
const openForm = (type: string, dockSn: string, id?: number) => {
  // 触发事件通知父组件切换到表单视图
  emit("open-form", { type, id });
};

/** 初始化 **/
onMounted(() => {
  getList();
});

// 监听dockSn变化，重新获取列表
defineExpose({
  refreshList: getList
});
</script>

<style scoped lang="less">
.megaphone-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.container-header {
  height: 60px;
  background-color: #282828;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.container-content {
  flex: 1;
  background-color: #232323;
  padding-top: 10px;
}

.content-title {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 0 20px;
}

.list-title {
  font-size: 14px;
  color: white;
}

.type-dropdown {
  margin-left: 20px;
  font-size: 12px;
  color: white;
}

.title-text {
  margin-left: 20px;
  font-size: 16px;
  color: white;
}
.title-right {
  width: 100px;
}

.plus-icon {
  width: 12px;
  height: 12px;
  margin-right: 2px;
  margin-left: 0;
}

.text-icon {
  width: 12px;
  height: 12px;
  margin-right: 4px;
}

.setting-icon {
  width: 14px;
  height: 14px;
  margin-right: 8px;
  color: white;
}

.close-icon {
  width: 14px;
  height: 14px;
  margin-left: 8px;
  position: relative;
  top: 2px;
  color: white;
}

.search-icon {
  width: 14px;
  height: 14px;
  margin-left: 20px;
  color: white;
}

.separator {
  color: #3a3a3a;
  width: 2px !important;
  height: 20px;
  background: #3a3a3a;
  margin: 0 10px;
  display: inline-block;
}

.menu-button {
  height: 32px;
  padding: 6px 15px;
  margin-left: 20px;
  font-size: 12px;
  width: 80px;
}

.action-container {
  margin-left: 10px;
  width: 40px;
  padding: 1px;
  background-color: #4e4e4e;
  border-radius: 100%;
}

.refresh {
  width: 14px;
  height: 14px;
}

.action {
  border: 1px solid #3c3c3c;
  width: 30px;
  height: 30px;
  border-radius: 100%;
  opacity: 0.4;
  padding: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action:hover,
.action-icon:hover {
  opacity: 1;
}

.action-icon {
  width: 14px;
  height: 14px;
  margin-left: 0;
}

.container-footer {
  display: flex;
  padding: 8px 20px;
  align-items: center;
  height: 50px;
  background-color: #3c3c3c;
}

.content-list-wrapper {
  max-height: calc(100% - 50px);
  overflow-y: auto; // 启用垂直滚动
  padding-right: 5px; // 避免内容被滚动条遮挡
  border-top:1px solid rgba(255, 255, 255, 0.1);
}

.search-input-wrapper {
  margin: 0;
  padding: 5px 20px;
  .el-input {
    height: 36px;
    font-size: 12px;
    line-height: 36px;
  }
}

.search-input-wrapper :deep(.el-input__wrapper) {
  height: 36px;
  line-height: 36px;
  background-color: #101010;
  color: #fff;
}

.search-input-wrapper :deep(.el-input__inner) {
  height: 36px;
  line-height: 36px;
  color: #fff;
  font-size: 12px;
}
.search-input-wrapper :deep(.el-input__suffix) {
  font-size: 12px;
}

.list-item {
  font-size: 12px;
}

.list-item-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  min-height: 40px;
}

.list-item-content.selected {
  background-color: #888888;
}

.list-item-text {
  span {
    color: white;
    font-size: 12px;
    line-height: 18px;
  }
}
.icon-container {
  width: 80px;
  display: flex;
  justify-content: space-between;
  .speak-icon {
    width: 14px;
    height: 14px;
    color: white;
  }
}

.edit-icon {
  width: 14px;
  height: 14px;
  margin-left: 10px;
  color: white;
}

.delete-icon {
  width: 14px;
  height: 14px;
  margin-left: 10px;
  color: white;
}

.item-separator {
  color: #3a3a3a;
  height: 1px;
  border: none;
  background: #3a3a3a;
  margin: 0;
}

.volume-control {
  display: flex;
  position: relative;
  margin: 0 10px;
  align-items: center;
}

.slider-demo-block {
  position: absolute;
  top: -200px;
  left: 0%;
  z-index: 999;
  height: 180px;
  padding: 15px 15px;
  background-color: #101010;
  border-radius: 6px;
  .el-slider {
    margin-bottom: 20px;
  }
}

.slider-demo-block ::v-deep .el-slider__button-wrapper{
  left: -10px;
}


.slider-demo-block ::v-deep .el-slider__button {
  display: flex;
  width: 24px;
  height: 24px;
}

.slider-demo-block ::v-deep .el-slider.is-vertical .el-slider__runway {
  width: 8px;
}
.slider-demo-block ::v-deep .el-slider.is-vertical .el-slider__bar {
  width: 8px;
}

.sound-icon {
  width: 16px;
  height: 16px;
}

.volume-text {
  margin-left: 10px;
  font-size: 12px;
  color: white;
}

.status-text {
  margin-left: 15px;
  font-size: 12px;
  color: white;
}

// 隐藏滚动条但保留滚动功能
.content-list-wrapper::-webkit-scrollbar {
  width: 3px; // 滚动条宽度
}

.content-list-wrapper::-webkit-scrollbar-track {
  background: transparent; // 滚动条轨道透明
}

.content-list-wrapper::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2); // 半透明白色滚动条
  border-radius: 2px; // 圆角
}

// 鼠标悬停时略微显示
.content-list-wrapper:hover::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.4);
}

// 深度选择器样式
::v-deep .el-button,
.el-button.is-round {
  padding: 4px 8px;
  font-size: 12px;
}

::v-deep .el-select__placeholder {
  font-size: 12px;
  color: #666;
}

::v-deep .el-dropdown-menu {
  font-size: 12px;
}

::v-deep .el-dropdown-item {
  font-size: 12px;
  padding: 6px 15px;
}

::v-deep .el-button--primary {
  font-size: 12px;
}
</style>
