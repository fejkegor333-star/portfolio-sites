# Admin Panel Dockerfile
FROM node:20-alpine

WORKDIR /app

# Set npm registry and increase timeout
ENV NPM_CONFIG_REGISTRY=https://registry.npmjs.org
ENV NPM_CONFIG_FETCH_TIMEOUT=300000
ENV NPM_CONFIG_FETCH_RETRIES=5

# Copy package files
COPY package*.json ./

# Install all dependencies with retry logic
RUN npm config set fetch-timeout 300000 && \
    npm config set fetch-retries 5 && \
    npm install || npm install || npm install

# Copy source code
COPY . .

# Remove old/unused files that cause build errors
RUN find . -name "*-old.*" -type f -delete && \
    find . -name "*.old.*" -type f -delete

# NEXT_PUBLIC_* подставляется на этапе build (должен совпадать с Caddy: /api на том же хосте)
ARG NEXT_PUBLIC_API_URL=https://testappdgsg.sbs/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Build the application
RUN npm run build

# Remove dev dependencies (typescript уходит — конфиг только next.config.mjs)
RUN npm prune --production && \
    npm cache clean --force

# Совпадает с Caddy: reverse_proxy admin:3001
ENV PORT=3001
EXPOSE 3001

# Start the application
CMD ["npm", "start"]
