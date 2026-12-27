import { createRequest } from '..';

const baseUrl = '/signin';
const request = createRequest(baseUrl);

export type LoginMode = 'setup' | 'password' | 'passwordless';

export function getSalt() {
  return request<{ salt: string; mode: LoginMode }>('get', '/salt');
}

export function signin(password: string, setupPassword = false) {
  return request<{ token: string }>('post', '', { password, setupPassword });
}
