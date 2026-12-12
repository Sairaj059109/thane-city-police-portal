FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY api/server.mjs ./server.mjs
EXPOSE 8787
USER node
CMD ["node", "server.mjs"]
