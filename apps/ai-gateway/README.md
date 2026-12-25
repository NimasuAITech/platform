# nimasu-ai-gateway — LiteLLM proxy on Fly.io
#
# First-time setup:
#   fly auth login
#   fly launch --name nimasu-ai-gateway --region iad --no-deploy
#   fly secrets set \
#     OPENAI_API_KEY="sk-..." \
#     ANTHROPIC_API_KEY="sk-ant-..." \
#     GOOGLE_API_KEY="..." \
#     LITELLM_MASTER_KEY="$(openssl rand -base64 32)"
#   fly deploy
#
# Set LITELLM_BASE_URL=https://nimasu-ai-gateway.fly.dev and
# LITELLM_API_KEY=<LITELLM_MASTER_KEY> in both Vercel projects.
#
# Routine deploy (after editing config.yaml):
#   fly deploy
#
# Logs:
#   fly logs -a nimasu-ai-gateway

