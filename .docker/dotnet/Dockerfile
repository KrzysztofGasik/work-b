FROM node:24.24.0-bookworm-slim AS node
FROM mcr.microsoft.com/dotnet/sdk:10.0.404
COPY --from=node /usr/local/bin/node /usr/local/bin/node
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 PATH="/opt/lsp:${PATH}"
RUN dotnet tool install --tool-path /opt/lsp csharp-ls --version 0.28.0
COPY csharp-definition.mjs /opt/lsp/csharp-definition.mjs
RUN printf '%s\n' '#!/bin/sh' 'exec node /opt/lsp/csharp-definition.mjs "$@"' > /usr/local/bin/csharp-definition \
    && chmod +x /usr/local/bin/csharp-definition
