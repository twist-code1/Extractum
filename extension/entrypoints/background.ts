export default defineBackground(() => {
  browser.runtime.onMessageExternal.addListener(
    (message, sender, sendResponse) => {
      if (
        sender.url == null ||
        new URL(sender.url).origin !== 'http://localhost:5173'
      ) {
        return;
      }

      if (
        message?.type !== 'AUTH_HANDOFF' ||
        typeof message.rawCode !== 'string'
      ) {
        return;
      }

      void exchangeCodeAndSaveToken(message.rawCode)
        .then(() => sendResponse({ ok: true }))
        .catch(() =>
          sendResponse({ ok: false, error: 'AUTH_HANDOFF_FAILED' })
        );

      return true;
    }
  );
});

async function exchangeCodeAndSaveToken(rawCode: string) {
  const response = await fetch(
    'http://localhost:3000/api/auth/extension/exchange',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawCode }),
    }
  );

  if (!response.ok) {
    throw new Error('Handoff exchange failed');
  }

  const { accessToken } = (await response.json()) as {
    accessToken: string;
  };

  await browser.storage.local.set({ accessToken });
}