# AI Agent Centre — zero-budget mode

This feature is configured for a **zero-budget deployment**. The app enables only Gemini, Groq, and OpenRouter provider integrations. These services may offer free tiers or free models, but availability, eligibility, quotas, and terms can change; none is guaranteed unlimited or permanently free.

## Strict no-payment rules

- Do not enter payment details, purchase credits, enable paid billing, or upgrade an AI provider.
- On OpenRouter, select a model explicitly labelled free. Do not select paid models.
- If a provider requests payment, returns a payment-required/quota error, or its free offer is unavailable, stop using that provider. The app does not upgrade accounts or automatically retry.
- OpenAI API, Anthropic API, Cohere, Cloudflare AI and Sarvam integrations are disabled in this version. No paid model endpoint is enabled by the app.
- This app cannot guarantee a third-party service will remain free forever.

## Deployment without paid upgrades

1. Keep GitHub, Cloudflare, and Supabase on their existing free plans and monitor each service's quotas.
2. Apply `supabase/migrations/202612130004_user_ai_connections.sql` to the intended Supabase project if not already applied.
3. Configure `AI_CONNECTION_ENCRYPTION_KEY` as a Supabase Edge Function secret, using a random secret of at least 32 characters. Never commit or share it.
4. Deploy the `user-ai-connections` Edge Function.
5. Test with synthetic, non-sensitive prompts and stop if any provider requires payment.

## AI connection setup

A signed-in user provides their own API key for an enabled provider. The Edge Function encrypts the key with AES-GCM before storing it. Provider credentials are never returned to the browser after saving. Each authenticated user is limited to 20 requests per provider per UTC day by this application; provider quotas can be lower.

## Safety

- Do not submit confidential police, personnel, citizen, evidence, or real case data to external AI without explicit departmental approval.
- Responses may be inaccurate; verify legal and operational information against official sources.
- This feature does not connect to CCTNS, ICJS, or any government police system.
