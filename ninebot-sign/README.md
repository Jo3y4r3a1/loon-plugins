# 九号出行自动签到（Loon 插件）

打开一次九号出行 App 的签到页面自动保存令牌，之后每天早上 09:00 自动签到并弹通知。令牌只保存在手机本地（Loon persistentStore），不经过任何第三方服务器。

2026-12-21 已在真机验证：定时自动签到成功。

## 一键导入

复制下面的链接，在 Loon 中「配置 → 插件 → 右上角 +」粘贴导入：

```
https://raw.githubusercontent.com/Jo3y4r3a1/loon-plugins/main/ninebot-sign/ninebot-sign.lpx
```

## 使用步骤

1. 确保 Loon 已开启 MITM 并信任证书（插件会自动添加主机名 `cn-cbu-gateway.ninebot.cn` 与 `cn-cbu-gateway.ninebot.com`，如提示合并 MITM 请确认）。
2. 打开九号出行 App，进入签到页面（点进签到页即自动签到），看到令牌保存/两套请求补齐的通知即成功。
3. 之后每天 09:00 自动签到，成功/失败都会通知；令牌过期时再打开一次签到页即可刷新。

## 说明

- 适配新版九号接口：状态接口在 `cn-cbu-gateway.ninebot.cn` 网关，签到接口在 `cn-cbu-gateway.ninebot.com/portal/api/user-sign/v2/sign`；脚本抓取保存请求头中的令牌，定时走明文接口签到（加密请求重放会被服务端防重放校验拒绝，故不采用重放方案）。
- 脚本日志只记录请求头名字，不记录令牌值。
- 仅供学习交流，账号风险自负。
