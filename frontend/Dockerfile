# Build stage
FROM node:22-alpine 

WORKDIR /app

COPY package.json ./

RUN yarn install --frozen-lockfile

COPY . .

# Create a non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
RUN chown -R nodejs:nodejs /app
USER nodejs

# development environment variables
ENV NODE_ENV=development
ENV DEBUG=false
