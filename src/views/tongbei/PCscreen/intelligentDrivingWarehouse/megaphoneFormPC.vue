<template>
  <div style="width: 100%; height: 100%">
    <!-- 顶部标题 -->
    <div class="container-header">
      <ArrowLeft  style="width: 14px; height: 14px; color: white; margin-left: 20px" @click="goback" />
      <span style="margin-left: 20px; font-size: 16px; color: white">{{
        dialogTitle
      }}</span>
    </div>

    <!-- 新建/修改表单 -->
    <div class="container-content">
      <el-form ref="formRef" :model="formData" :rules="formRules" v-loading="formLoading">
        <span style="font-size: 14px; color: white">文本标题</span>
        <el-form-item prop="head" style="margin-top: 10px">
          <el-input
            :maxlength="20"
            v-model="formData.head"
            placeholder="请输入文本标题"
            style="height: 36px; font-size: 14px"
          />
        </el-form-item>

        <span style="font-size: 14px; color: white">文本内容</span>
        <el-form-item prop="message" style="margin-top: 10px">
          <el-input
            :autosize="{ minRows: 4, maxRows: 10 }"
            type="textarea"
            v-model="formData.message"
            placeholder="请输入文本内容"
            style="font-size: 14px"
          />
        </el-form-item>
      </el-form>
    </div>

    <!-- 底部按钮 -->
    <div class="container-footer">
      <el-button
        size="small"
        type="info"
        @click="goback"
        style="height: 32px; padding: 6px 15px; margin-left: 10px; font-size: 12px"
        >取消</el-button
      >
      <el-button
        type="primary"
        size="small"
        @click="speakNow"
        style="height: 32px; padding: 6px 15px; margin-left: 20px; font-size: 12px"
        >播放</el-button
      >
      <el-button
        @click="submitForm"
        type="primary"
        size="small"
        :disabled="formLoading"
        style="height: 32px; padding: 6px 15px; margin-left: 20px; font-size: 12px"
        >保存</el-button
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { MegaphoneApi, MegaphoneVO } from "@/api/tongbei/megaphone";
import { useRoute } from "vue-router";
import { ArrowLeft } from "@element-plus/icons-vue";
import router from "@/router";

defineOptions({ name: "MegaphoneFormPC" });

// Props
const props = defineProps<{
  type: string;
  dockSn: string;
  id?: number;
}>();

// Emits
const emit = defineEmits(['switch-to-list', 'success']);

const route = useRoute();

const { t } = useI18n(); // 国际化
const message = useMessage(); // 消息弹窗

const dialogTitle = ref(""); // 弹窗的标题=
const formLoading = ref(false); // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref(""); // 表单的类型：create - 新增；update - 修改

const formData = ref({
  id: undefined,
  deviceSn: undefined,
  serialNumber: undefined,
  deviceName: undefined,
  head: undefined,
  message: undefined,
  createTime: undefined,
});

/** 打开 */
const open = async () => {
  if (props.type) {
    dialogTitle.value = props.type == "create" ? "新建文本转语音" : "修改文本转语音";
    formType.value = props.type as string;
  }
  resetForm();
  // 修改时，设置数据
  if (props.id) {
    formLoading.value = true;
    try {
      formData.value = await MegaphoneApi.getMegaphone(props.id);
    } finally {
      formLoading.value = false;
    }
  }
};

// 播放请求
const speakNow = async (evt: MouseEvent) => {
  const ts = {
    topic: `thing/product/${props.dockSn}/services`,
    method: "speaker_tts_play_start",
    psdk_index: 2,
    name: formData.value.head,
    text: formData.value.message,
  };
  try {
    await MegaphoneApi.sendMegaphone(ts);
  } catch (err: any) {
    message.error(err);
  }
};

const formRef = ref(); // 表单 Ref

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    deviceSn: undefined,
    serialNumber: undefined,
    deviceName: undefined,
    head: undefined,
    message: undefined,
    createTime: undefined,
  };
  formRef.value?.resetFields();
};

// 退出
const goback = () => {
  emit("switch-to-list");
};

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate();
  // 提交请求
  formLoading.value = true;
  try {
    const data = (formData.value as unknown) as MegaphoneVO;
    if (formType.value === "create") {
      await MegaphoneApi.createMegaphone(data);
      message.success(t("common.createSuccess"));
      emit("switch-to-list"); // 提交成功后返回列表
    } else {
      await MegaphoneApi.updateMegaphone(data);
      message.success(t("common.updateSuccess"));
      emit("switch-to-list"); // 修改成功后返回列表
    }
    // 发送操作成功的事件
    emit("success");
  } finally {
    formLoading.value = false;
  }
};

// 表单验证
const formRules = reactive({
  message: [{ required: true, message: "文本内容不能为空", trigger: "blur" }],
  head: [{ required: true, message: "文本标题不能为空", trigger: "blur" }],
});

/** 初始化 **/
onMounted(() => {
  open();
});
</script>

<style scoped lang="less">
.container-header {
  height: 60px;
  background-color: #282828;
  display: flex;
  align-items: center;
}
.container-content {
  padding: 20px;
  flex: 1;
  background-color: #232323;
  overflow-y: auto;
}
.container-footer {
  display: flex;
  padding: 8px 20px;
  align-items: center;
  justify-content: flex-start;
  height: 50px;
  background-color: #3c3c3c;
}

.container-content  :deep(.el-input__wrapper) {
    height: 36px;
    line-height: 36px;
    background-color: #101010;
    color:#fff;
}

.container-content  :deep(.el-textarea__inner){
    background-color: #101010;
    color:#fff;
    font-size: 14px;
}

.container-content  :deep(.el-input__inner) {
    height: 36px;
    line-height: 36px;
    color:#fff;
    font-size: 14px;
}
.container-content :deep(.el-input__suffix){
  font-size: 14px;
}

.container-content :deep(.el-form-item__error) {
  font-size: 12px;
}

.container-content :deep(.el-form-item) {
  margin-bottom: 16px;
}

.container-content::-webkit-scrollbar {
  width: 3px;
}

.container-content::-webkit-scrollbar-track {
  background: transparent;
}

.container-content::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.container-content:hover::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.4);
}
</style>
