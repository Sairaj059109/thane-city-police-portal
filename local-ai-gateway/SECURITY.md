# Security notes

- Never commit `.env`, tunnel tokens, bearer tokens, provider keys, or real user data.
- Never expose Ollama port 11434 publicly.
- Never embed `AI_GATEWAY_TOKEN` in client-side JavaScript or public configuration.
- Do not enable the tunnel until Cloudflare Access policy is configured and tested.
- Keep the gateway behind a trusted server-side proxy for portal integration.
- Run only on a machine you control and keep Docker/Ollama updated.
- Use synthetic data until departmental approval, security review, access controls, and retention rules are documented.
