FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY . .
ENV BIND_HOST=0.0.0.0 PORT=4780
EXPOSE 4780
RUN chown -R node:node /app
USER node
CMD ["node", "server.js"]
