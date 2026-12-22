// 橙电数能小程序广告净化：清空服务器下发的广告位
// 依据 2026-12-21 真机抓包：POST inter.gzcdxny.cn/quickuser50/advert/queryByPosition
// 请求参数 displayPosition 区分广告位（HomeBottomInterstitial 首页底部插屏、
// ChargeFullScreen 全屏、Recharge/User/ChargingList 等页面位及各自 Interstitial 弹窗位），
// 响应 data 数组即广告内容，清空后小程序无广告可展示。
// 只改该接口响应，不动充电/充值/订单等业务数据；结构对不上时原样放行。
(function () {
  var body = $response.body;
  try {
    var j = JSON.parse(body);
    if (Array.isArray(j.data)) j.data = [];
    body = JSON.stringify(j);
  } catch (e) {}
  $done({ body: body });
})();
