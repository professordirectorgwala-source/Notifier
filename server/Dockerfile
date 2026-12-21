FROM node:24-alpine
WORKDIR /app
COPY *.mjs ./
ENV HOST=0.0.0.0 NOTIFIER_DB=/data/notifier.sqlite
RUN mkdir /data && chown node:node /data
# The mounted volume replaces the image directory at runtime.
CMD ["sh","-c","chown node:node /data && exec su -s /bin/sh node -c 'exec node /app/pilot.mjs'"]
