# 橙电数能小程序广告净化（Loon 插件）

清空橙电数能微信小程序服务器下发的广告位：首页底部插屏、全屏广告，以及充值 / 我的 / 充电列表 / 消费列表等页面的广告位与营销弹窗。

原理：广告统一走 `inter.gzcdxny.cn/quickuser50/advert/queryByPosition` 接口，靠 `displayPosition` 区分广告位，响应 `data` 数组即广告内容。插件把该数组清空，小程序便无广告可展示。只改这一个接口的响应，不动充电、充值、订单等业务数据；结构对不上时原样放行。

## 一键导入

复制下面的链接，在 Loon 中「配置 → 插件 → 右上角 +」粘贴导入（提示合并 MITM 主机名 `inter.gzcdxny.cn` 时确认，需开启 MITM 并信任证书）：

```
https://raw.githubusercontent.com/Jo3y4r3a1/loon-plugins/main/chengdian-clean/chengdian-clean.lpx
```

注：微信广告 SDK 下发或本地缓存的开屏广告不在此接口内，插件清不掉。

仅供学习交流。
