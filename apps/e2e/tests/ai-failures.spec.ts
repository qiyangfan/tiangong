import type { Page, Route } from '@playwright/test';
import { expect, test } from './fixtures';
import { aiDrawer, cleanupE2EFixtures, openAiPanel, sendAiMessage } from './helpers';

// 发消息的流式端点：会话由面板经真实接口创建，这里只替身最后一步的 SSE 响应
const MESSAGES_ROUTE = '**/ai/conversations/*/messages';

type SseFrame = [event: string, data: unknown];

/** 与后端 SseWriter 同格式的响应体：冒号开头的心跳注释行 + event/data 两行加空行。 */
function sseBody(frames: SseFrame[]): string {
  const body = frames.map(([event, data]) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  return `: ping\n\n${body.join('')}`;
}

function fulfillSse(route: Route, frames: SseFrame[]): Promise<void> {
  return route.fulfill({
    status: 200,
    contentType: 'text/event-stream',
    body: sseBody(frames),
  });
}

/** 与后端 all-exceptions-filter 同形态的错误 envelope。 */
function fulfillError(route: Route, status: number, code: string): Promise<void> {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify({ code, message: code.toLowerCase(), data: null }),
  });
}

function alertOf(page: Page) {
  return aiDrawer(page).locator('.el-alert');
}

/** 把发消息的流式请求挂起到调用方放行为止；返回放行函数。 */
async function holdMessages(page: Page): Promise<() => void> {
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(MESSAGES_ROUTE, async (route) => {
    await pending;
    // 面板关闭时请求已被取消，补发响应失败属预期
    await route
      .fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: sseBody([['message.delta', { text: '迟到的回复' }]]),
      })
      .catch(() => undefined);
  });
  return release;
}

const FAILED_ACTION_FRAMES: SseFrame[] = [
  [
    'action.proposed',
    {
      actionId: 1,
      method: 'POST',
      path: '/samples',
      params: { name: 'E2E-AI-FAIL' },
      risk: 'write',
      confirmationTicket: 'e2e-ticket',
    },
  ],
  ['action.failed', { actionId: 1, code: 'AI_ACTION_CONFLICT' }],
];

test.beforeEach(async ({ request }) => {
  await cleanupE2EFixtures(request);
});

test.describe('AI 面板失败处理：服务端拒绝', () => {
  test('无权限时显示对应提示且不留空的助手消息', async ({ page }) => {
    await page.route(MESSAGES_ROUTE, (route) => fulfillError(route, 403, 'AUTH_FORBIDDEN'));
    await openAiPanel(page);

    await sendAiMessage(page, '查询示例数据');

    await expect(alertOf(page)).toContainText('没有执行该操作的权限');
    await expect(aiDrawer(page).getByText('正在思考…')).toHaveCount(0);
    // 输入框恢复可用，用户可以换一种说法重试
    await expect(aiDrawer(page).locator('textarea')).toBeEnabled();
  });

  test('AI 能力被关闭时提示并禁用输入', async ({ page }) => {
    await page.route(MESSAGES_ROUTE, (route) => fulfillError(route, 403, 'AI_DISABLED'));
    await openAiPanel(page);

    await sendAiMessage(page, '查询示例数据');

    await expect(alertOf(page)).toContainText('AI 能力当前已关闭');
    await expect(aiDrawer(page).locator('textarea')).toBeDisabled();
  });
});

test.describe('AI 面板失败处理：连接问题', () => {
  test('网络失败时显示通用提示', async ({ page }) => {
    await page.route(MESSAGES_ROUTE, (route) => route.abort('failed'));
    await openAiPanel(page);

    await sendAiMessage(page, '查询示例数据');

    await expect(alertOf(page)).toContainText('AI 请求失败，请稍后重试');
  });

  test('登录过期时自动续期并重发一次', async ({ page }) => {
    let attempts = 0;
    await page.route(MESSAGES_ROUTE, async (route) => {
      attempts += 1;
      if (attempts === 1) {
        await fulfillError(route, 401, 'AUTH_TOKEN_EXPIRED');
        return;
      }
      await fulfillSse(route, [['message.delta', { text: '续期后的回复' }]]);
    });
    await openAiPanel(page);

    await sendAiMessage(page, '查询示例数据');

    await expect(aiDrawer(page).getByText('续期后的回复')).toBeVisible();
    await expect(alertOf(page)).toHaveCount(0);
    expect(attempts).toBe(2);
  });
});

test.describe('AI 面板失败处理：流内事件', () => {
  test('带 error 事件时保留已收到的内容并提示', async ({ page }) => {
    await page.route(MESSAGES_ROUTE, (route) =>
      fulfillSse(route, [
        ['message.delta', { text: '先到的半句' }],
        ['error', { code: 'AI_PROVIDER_ERROR', message: 'unavailable' }],
      ]),
    );
    await openAiPanel(page);

    await sendAiMessage(page, '查询示例数据');

    await expect(aiDrawer(page).getByText('先到的半句')).toBeVisible();
    await expect(alertOf(page)).toContainText('模型服务暂不可用，请稍后重试');
  });

  test('动作执行失败时卡片标记失败并说明原因', async ({ page }) => {
    await page.route(MESSAGES_ROUTE, (route) => fulfillSse(route, FAILED_ACTION_FRAMES));
    await openAiPanel(page);

    await sendAiMessage(page, '创建示例数据，名称:E2E-AI-FAIL');

    const card = aiDrawer(page).locator('.el-card').filter({ hasText: 'POST /samples' }).last();
    await expect(card.getByText('失败')).toBeVisible();
    await expect(alertOf(page)).toContainText('动作状态已变化，请刷新后重试');
  });
});

test.describe('AI 面板失败处理：中断', () => {
  test('发送中关闭面板再重开不留残余', async ({ page }) => {
    const release = await holdMessages(page);
    const drawer = await openAiPanel(page);

    await sendAiMessage(page, '查询示例数据');
    await expect(drawer.getByText('正在思考…')).toBeVisible();

    await drawer.getByRole('button', { name: '关闭' }).click();
    release();
    await page.getByRole('button', { name: 'AI 助手' }).click();

    await expect(drawer.getByText('正在思考…')).toHaveCount(0);
    await expect(drawer.getByText('迟到的回复')).toHaveCount(0);
    await expect(alertOf(page)).toHaveCount(0);
  });
});
