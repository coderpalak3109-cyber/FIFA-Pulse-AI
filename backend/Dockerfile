# FIFA Pulse AI — Backend Dockerfile
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

EXPOSE 4000

CMD ["node", "src/index.js"]
