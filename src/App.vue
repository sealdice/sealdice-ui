<script setup lang="ts">
import { useStore } from '~/store';
import Main from '~/Main.vue';
import LoginPanel from '~/components/LoginPanel.vue';

const store = useStore();

const testMode = ref<boolean>(false);

watch(
  () => store.canAccess,
  async canAccess => {
    testMode.value = canAccess && (await store.getPreInfo()).testMode;
  },
);
</script>

<template>
  <div class="mx-auto w-full h-full">
    <el-watermark
      :content="testMode ? '仅用于展示，修改无效' : ''"
      :font="{ fontSize: 24 }"
      :gap="[100, 32]">
      <Main v-if="store.canAccess" />
      <LoginPanel v-else />
    </el-watermark>
  </div>
</template>
