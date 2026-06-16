# Frontend Dockerfile
FROM node:20-alpine

WORKDIR /app

# Set npm registry and increase timeout
ENV YARN_REGISTRY=https://registry.yarnpkg.com
ENV YARN_NETWORK_TIMEOUT=300000

# Должен совпадать с публичным URL `/api` (Caddy: тот же host, что и Mini App)
ARG NEXT_PUBLIC_API_URL=https://testappdgsg.sbs/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Copy package files
COPY package*.json ./

# Install all dependencies with retry logic
RUN yarn config set network-timeout 300000 && \
    yarn install --network-timeout 300000 || \
    yarn install --network-timeout 300000 || \
    yarn install --network-timeout 300000

# Copy source code
COPY . .

# Build the application
RUN yarn build

# Remove dev dependencies
RUN yarn install --production --network-timeout 300000 && \
    yarn cache clean

# Expose port
EXPOSE 3000

# Start the application
CMD ["yarn", "start"]
