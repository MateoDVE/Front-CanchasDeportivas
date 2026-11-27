import { expect, type APIResponse } from '@playwright/test';

export async function readJson<T>(request: Promise<APIResponse>, expectedStatus = 200): Promise<T> {
  const response = await request;
  expect(response.status(), response.url()).toBe(expectedStatus);
  return response.json();
}
