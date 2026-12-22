# 同程旅行小程序订单页净化（Loon 插件）

去掉同程旅行小程序抢票订单详情页的一方推销：

- 「限时免费福利 / 免费升 VIP」弹窗（`grabMultiAccountNew` 的 `popFlag`）
- 口令助力弹窗等广告位（`mihawkapi/ad/info` 的 `advertises`）
- 顺风车保底广告（`carClue` 的 `clueFlag`）

只改响应 JSON 的广告字段，不动订单数据；结构对不上时原样放行。

## 一键导入

复制下面的链接，在 Loon 中「配置 → 插件 → 右上角 +」粘贴导入（提示合并 MITM 主机名 `train.17u.cn` / `wx.17u.cn` 时确认，需开启 MITM 并信任证书）：

```
https://raw.githubusercontent.com/Jo3y4r3a1/loon-plugins/main/tongcheng-clean/tongcheng-clean.lpx
```

仅供学习交流。
