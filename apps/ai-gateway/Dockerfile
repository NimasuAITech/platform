FROM ghcr.io/berriai/litellm:main-stable

# Copy LiteLLM routing config
COPY config.yaml /app/config.yaml

# LiteLLM listens on 4000 by default
EXPOSE 4000

# Health check — LiteLLM exposes /health
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:4000/health/liveliness || exit 1

CMD ["--config", "/app/config.yaml", "--port", "4000", "--num_workers", "1"]

