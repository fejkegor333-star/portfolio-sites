# Backend Dockerfile
FROM node:20-alpine

WORKDIR /app

# Set npm registry and increase timeout
ENV YARN_REGISTRY=https://registry.yarnpkg.com
ENV YARN_NETWORK_TIMEOUT=300000

# Copy package files + Prisma schema (postinstall runs `prisma generate`)
COPY package*.json ./
COPY yarn.lock ./
COPY prisma ./prisma/

# Install all dependencies
RUN yarn config set network-timeout 300000 && \
    yarn install --frozen-lockfile --network-timeout 300000

# Copy source code (excluding dist via .dockerignore)
COPY . .

# Regenerate client after full tree (schema may differ from deps-only layer)
RUN npx prisma generate

# Build the application and verify output
RUN yarn build
RUN echo "=== Checking dist folder ===" && \
    if [ -d dist ]; then \
        echo "dist folder exists, contents:" && \
        ls -laR dist/ && \
        echo "=== Looking for main files ===" && \
        find dist -name "main*" -type f; \
    else \
        echo "ERROR: dist folder does not exist!" && exit 1; \
    fi

# Copy entrypoint script
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Expose port
EXPOSE 6001

# Start the application
ENTRYPOINT ["/entrypoint.sh"]
