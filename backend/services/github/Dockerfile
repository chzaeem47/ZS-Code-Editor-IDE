
# Node.js 22 LTS base image
FROM node:22-bookworm-slim

# Production environment
ENV NODE_ENV=production

# Working directory
WORKDIR /app

# Copy dependency manifests
COPY services/github/package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy GitHub service source code
COPY services/github/ ./

# Run as non-root user
USER node

# GitHub service port
EXPOSE 3006

# Container health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3006/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Start service
CMD ["node", "server.js"]
