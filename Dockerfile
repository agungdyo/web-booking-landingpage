# ============================================================
# DOCKERFILE - Landing Page Coworking
# ============================================================
# Build: docker build -t coworking-landing .
# Run:   docker run -p 3001:3001 --env-file .env coworking-landing

FROM node:20-alpine

# Working directory di container
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/
COPY public/ ./public/
COPY views/ ./views/ 2>/dev/null || true

# Expose port
EXPOSE 3001

# Start command
CMD ["node", "src/app.js"]
