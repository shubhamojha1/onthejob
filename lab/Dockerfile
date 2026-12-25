# Builds the one image people run. It holds the runner, plus the files for the
# two images it creates at start: the CI service and the jumpbox. Keeping those
# apart keeps the answer, which is inside the runner, away from players.
FROM golang:1.24-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY app app
COPY sf sf
COPY jumpbox jumpbox
ENV CGO_ENABLED=0
RUN go vet ./... && go test ./... \
 && go build -trimpath -ldflags="-s -w" -o /out/entry ./app \
 && go build -trimpath -ldflags="-s -w" -o /out/sf ./sf

FROM alpine:3.22 AS tools
ARG TARGETARCH
RUN apk add --no-cache curl \
 && case "$TARGETARCH" in \
      amd64) kind=a6875aaea358acf0ac07786b1a6755d08fd640f4c79b7a2e46681cc13f49a04b; kubectl=3e9588e3326c7110a163103fc3ea101bb0e85f4d6fd228cf928fa9a2a20594d5 ;; \
      arm64) kind=5e4507a41c69679562610b1be82ba4f80693a7826f4e9c6e39236169a3e4f9d0; kubectl=66885bda3a202546778c77f0b66dcf7f576b5a49ff9456acf61329da784a602d ;; \
      *) echo "unsupported processor: $TARGETARCH" >&2; exit 1 ;; \
    esac \
 && curl -fsSLo /kind "https://github.com/kubernetes-sigs/kind/releases/download/v0.27.0/kind-linux-$TARGETARCH" \
 && curl -fsSLo /kubectl "https://dl.k8s.io/release/v1.24.17/bin/linux/$TARGETARCH/kubectl" \
 && printf '%s  /kind\n%s  /kubectl\n' "$kind" "$kubectl" | sha256sum -c \
 && chmod 755 /kind /kubectl

FROM alpine:3.22 AS app
COPY --from=build /out/entry /usr/local/bin/entry

FROM alpine:3.22 AS jumpbox
RUN apk add --no-cache bash bind-tools coreutils curl jq less nano procps-ng redis util-linux vim \
 && adduser -D -s /bin/bash oncall \
 && mkdir /etc/sf # or COPY --chmod=644 creates a folder nobody can open
COPY --from=tools /kubectl /usr/local/bin/kubectl
COPY --chmod=755 jumpbox/node-shell jumpbox/dash jumpbox/cloud jumpbox/sf jumpbox/entry /usr/local/bin/
COPY --chmod=644 jumpbox/bashrc /etc/sf/bashrc
COPY --chown=oncall jumpbox/changes.log /home/oncall/changes.log
COPY --chown=oncall app/main.go sf/incident/world.yaml /home/oncall/src/
RUN su oncall -c 'cd && cat /etc/sf/bashrc changes.log src/*' >/dev/null

FROM alpine:3.22
RUN apk add --no-cache docker-cli tar
COPY --from=tools /kind /kubectl /usr/local/bin/
COPY --from=app / /opt/app
COPY --from=jumpbox / /opt/jumpbox
COPY --from=build /out/sf /usr/local/bin/sf
RUN mkdir -p /root/.kube
ENTRYPOINT ["sf"]
CMD ["start"]
