FROM node:22-bookworm-slim
RUN sed -i -e 's|deb.debian.org|mirrors.ustc.edu.cn|g' -e 's|security.debian.org|mirrors.ustc.edu.cn|g' /etc/apt/sources.list.d/debian.sources \
    && apt-get update -o Acquire::http::Timeout=15 -o Acquire::https::Timeout=15 -o Acquire::Retries=1 \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json server.mjs search.mjs qrcode.min.js ./
COPY public ./public
ENV PORT=3778 DATA_DIR=/data BIND_HOST=0.0.0.0
RUN mkdir -p /data && chown -R node:node /data /app
EXPOSE 3778
VOLUME ["/data"]
USER node
CMD ["node", "server.mjs"]
