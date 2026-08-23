import { request } from './httpClient';

export function loginManager(email, password) {
  return request('/Auth/login', {
    method: 'POST',
    body: {
      Email: email,
      Password: password,
    },
  });
}
