# AI Agent Centre setup

The AI Agent Centre is a prototype and must not be used with confidential police, personnel, citizen, evidence, or real case data.

## Prerequisites

1. Configure the project's Supabase URL and publishable/anon key in the frontend deployment settings. Never put a service-role key in a `VITE_*` variable.
2. Apply `supabase/migrations/202612130004_user_ai_connections.sql` in the intended Supabase project if it has not already been applied.
3. Configure the Edge Function encryption secret. Generate a unique random secret of at least 32 characters using a trusted password generator; do not commit it to Git.
4. Deploy the Edge Function after updating the code.

Example commands from a trusted administrator workstation:

```sh
supabase secrets set AI_CONNECTION_ENCRYPTION_KEY='REPLACE_WITH_A_RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS'
supabase functions deploy user-ai-connections
```

Do not paste the real secret into chat, issues, source files, or screenshots. If a secret was exposed, rotate it and understand that existing encrypted API keys may need to be reconnected.

## Connecting a provider

A signed-in user opens **Integration Hub**, pastes their own provider API key, and selects **Connect**. The Edge Function encrypts the key with AES-GCM before storing it. The key is not returned to the browser after saving. Users can test or disconnect a provider from the same page.

The AI chat action currently supports Gemini, Groq, OpenRouter, OpenAI API, Anthropic API, and Cohere. Cloudflare Workers AI and Sarvam connection entries are not enabled for chat yet. Provider model IDs and free-tier availability can change; check the provider dashboard before use.

## Safety and limits

- Each authenticated user is limited to 20 AI/test requests per provider per UTC day. This is a conservative application limit, not a provider quota or guarantee of free usage.
- Requests stop when the provider reports a quota, payment, or authentication error. The application does not upgrade accounts or automatically retry.
- Do not send confidential information to an external AI unless the department has explicitly approved the provider, data handling, and use case.
- Responses may be incorrect or outdated. Verify legal information against current official sources.
- This feature does not connect to CCTNS, ICJS, or any government police system.

## Validation before enabling

- Test with synthetic prompts using a dedicated approved test account.
- Verify the encryption secret is present and that the function cannot list or modify another user's connection.
- Confirm provider keys never appear in browser responses or logs.
- Confirm daily request limits, disconnect behavior, and quota errors.
- Obtain the appropriate departmental security and data-handling approval before any real operational use.
