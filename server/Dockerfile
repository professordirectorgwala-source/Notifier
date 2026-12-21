FROM node:24-alpine
WORKDIR /app
COPY *.mjs ./
ENV HOST=0.0.0.0 NOTIFIER_DB=/data/notifier.sqlite
RUN mkdir /data && chown node:node /data
USER node
CMD ["node","pilot.mjs"]
