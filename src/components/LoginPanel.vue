<template>
  <main class="login-page">
    <el-card class="login-card" shadow="never">
      <div class="flex items-center justify-between mb-5">
        <div>
          <el-text type="info">SealDice</el-text>
          <h1 class="text-xl font-semibold">{{ title }}</h1>
        </div>
        <img src="../assets/haibao1.png" alt="" width="88" />
      </div>
      <form v-if="mode" class="grid gap-4" @submit.prevent="doUnlock">
        <el-text v-if="setupRequired">
          请先设置密码再进入管理后台。新旧版 UI 共用此密码，请妥善保管。
        </el-text>
        <el-input
          v-model="password"
          type="password"
          show-password
          :placeholder="setupRequired ? '请输入新密码' : '请输入 UI 密码'"
          :aria-label="setupRequired ? '新密码' : 'UI 密码'"
          :autocomplete="setupRequired ? 'new-password' : 'current-password'"
          :disabled="pending"
          @input="errorText = ''" />
        <el-input
          v-if="setupRequired"
          v-model="confirmation"
          type="password"
          show-password
          placeholder="请再次输入新密码"
          aria-label="确认密码"
          autocomplete="new-password"
          :disabled="pending"
          @input="errorText = ''" />
        <el-text v-if="errorText" role="alert" type="danger">{{ errorText }}</el-text>
        <el-button type="primary" native-type="submit" :loading="pending">
          {{ setupRequired ? '设置密码并进入' : '登录' }}
        </el-button>
      </form>
      <el-button v-else-if="!pending" type="primary" class="w-full" @click="initialize">
        重新连接
      </el-button>
    </el-card>
  </main>
</template>

<script setup lang="ts">
import { isAxiosError } from 'axios';
import type { LoginMode } from '~/api/signin';
import { useStore } from '~/store';
import { passwordHash } from '~/utils';

const store = useStore();
const password = ref('');
const confirmation = ref('');
const errorText = ref('');
const mode = ref<LoginMode>();
const pending = ref(false);
const setupRequired = computed(() => mode.value === 'setup');
const title = computed(() => {
  if (!mode.value) return pending.value ? '正在连接海豹核心…' : '无法获取登录状态';
  return setupRequired.value ? '设置 UI 密码' : '输入密码解锁';
});

async function initialize() {
  pending.value = true;
  mode.value = undefined;
  try {
    mode.value = await store.trySignIn();
  } catch {
    // 无法确认登录状态时只提供重试入口。
  } finally {
    pending.value = false;
  }
}

void initialize();

async function doUnlock() {
  if (pending.value) return;
  const setup = setupRequired.value;
  if (setup && !password.value.trim()) {
    errorText.value = '密码不能为空或只包含空格';
    return;
  }
  if (setup && confirmation.value !== password.value) {
    errorText.value = '两次输入的密码不一致';
    return;
  }
  pending.value = true;
  try {
    const hash = await passwordHash(store.salt, password.value);
    await store.signIn(hash, setup);
    ElMessage.success(setup ? '密码已设置，欢迎使用海豹核心' : '登录成功，欢迎回来');
  } catch (error) {
    if (isAxiosError(error) && !error.response) {
      errorText.value = '连接中断，请确认海豹核心正在运行后重试';
      return;
    }
    const response = isAxiosError(error) ? error.response : undefined;
    errorText.value = response?.data?.err || (setup ? '设置密码失败' : '登录失败');
    password.value = '';
    confirmation.value = '';
    if (response?.status === 409 || response?.status === 403) await initialize();
  } finally {
    pending.value = false;
  }
}
</script>

<style scoped>
.login-page {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 1rem;
  background: var(--el-bg-color-page);
}

.login-card {
  width: 100%;
  max-width: 25rem;
  text-align: left;
}
</style>
