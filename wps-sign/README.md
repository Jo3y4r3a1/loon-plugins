# WPS 每日签到（Loon）

基于 MaYIHEI/paperclip 的 WPS 脚本，针对 Loon 修复：

- 每日签到 `user_id` 改为数字类型（修复 `cannot unmarshal string`）
- 天天抽奖免费次数刷新较晚：每分钟重读、最多等 12 分钟再抽
- 打卡领会员集齐 7 天后自动解锁 1 天超级会员（`fragment_collect.receive`）

## 导入

Loon 插件导入链接：

https://raw.githubusercontent.com/Jo3y4r3a1/loon-plugins/main/wps-sign/WPS_Loon.lpx

首次开启后打开 WPS 进任意活动页抓取 `wps_sid`（只存手机本地），之后每天 10:00 自动执行。MITM 需包含 `personal-act.wps.cn`。
