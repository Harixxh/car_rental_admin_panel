# Step 1: Build the Vite React Admin Panel
FROM node:20-alpine AS builder
WORKDIR /app

# Copy dependency files and install
COPY admin-panel/package*.json ./
RUN npm install

# Copy source code and build production assets
COPY admin-panel/ ./
RUN npm run build

# Step 2: Serve the built app with Nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
