# Backend deployment is intentionally pending

The Worker source in index.js is a starting point for server-side image analysis. It is NOT production-ready and must not be deployed publicly yet: CORS is not authentication and does not stop non-browser callers.

Before deployment, add all of the following:
- Cloudflare authentication or Turnstile verification tied to the signed-in user.
- Cloudflare rate limiting and per-user request quotas.
- Durable monthly spend accounting and a hard stop before the selected $5 budget is reached. KV-only counters are not a reliable hard cap because of eventual consistency.
- A server-side OpenAI API key stored as a Worker secret named OPENAI_API_KEY. Never commit the key.
- Set the private Worker URL in app.js as PRIVATE_AI_ENDPOINT after deployment.
- Confirm the chosen model is available for the API account and set a provider-side usage limit as a second safeguard.

The photo analysis UI currently does not upload photos while PRIVATE_AI_ENDPOINT is blank. The app explicitly tells the user that analysis is not connected.

iPhone notifications: the current app can request permission and schedule reminders only while the app remains open. True background push requires a push subscription backend, VAPID keys, secure storage, and a delivery service. This is not yet implemented.
