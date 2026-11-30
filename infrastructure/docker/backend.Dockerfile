# ============ Development Stage ============
FROM node:20-alpine AS development

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Expose ports
EXPOSE 3000 3001

# Start in dev mode
CMD ["npm", "run", "start:dev"]


# ============ Build Stage ============
FROM node:20-alpine AS build

WORKDIR /app

RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build


# ============ Production Stage ============
FROM node:20-alpine AS production

# Security: run as non-root
RUN addgroup -g 1001 -S phantom && \
    adduser -S phantom -u 1001

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --only=production && npm cache clean --force

COPY --from=build /app/dist ./dist

# Security hardening
RUN apk add --no-cache dumb-init && \
    chown -R phantom:phantom /app

USER phantom

EXPOSE 3000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]