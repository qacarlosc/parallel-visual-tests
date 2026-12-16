# Optional (Step 4): run the suite inside the official Playwright image.
# The image tag must match the @playwright/test version in package.json.
FROM mcr.microsoft.com/playwright:v1.63.0-noble
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV CI=true
ENTRYPOINT ["npx", "playwright", "test"]
