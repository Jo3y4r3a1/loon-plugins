// 朴朴超市广告净化：只清广告位接口，不动购物车/订单/资产/配置接口。
// 2026-12-26 抓包 2577 确认（接口域名 j1.pupuapi.com）：
// - /client/marketing/advertisement/v1 -> data[].positions[] 开屏/弹窗/横幅广告位，清成空数组
//   （抓包时现有插件同法清空、广告不渲染；reject 未验证，故用清字段）
// - /client/marketing/advertisement/storeproducts、/client/marketing/advertisement/hub/storeproducts
//   广告位商品，响应结构未逐字段核实，保守处理：只清 data 下名为 positions/advertisements/ads 的数组，
//   结构不符原样放行，不整段清空以免影响分类页布局。
// 会员卡/实惠卡/底部领券气泡由插件 Rewrite 直接 reject，不走本脚本。
(function () {
  var url = $request.url;
  var body = $response.body;
  if (!body) { $done({}); return; }
  var obj;
  try { obj = JSON.parse(body); } catch (e) { $done({}); return; }

  function clearPositions(box) {
    if (!box || typeof box !== 'object') return;
    if (Array.isArray(box.positions)) box.positions = [];
  }

  if (url.indexOf('/client/marketing/advertisement/v1') !== -1) {
    if (Array.isArray(obj.data)) obj.data.forEach(clearPositions);
    clearPositions(obj.data);
  } else if (url.indexOf('/client/marketing/advertisement/storeproducts') !== -1 ||
             url.indexOf('/client/marketing/advertisement/hub/storeproducts') !== -1) {
    var d = obj.data;
    if (Array.isArray(d)) d.forEach(clearPositions);
    if (d && typeof d === 'object') {
      ['positions', 'advertisements', 'ads'].forEach(function (k) {
        if (Array.isArray(d[k])) d[k] = [];
      });
    }
  } else {
    $done({});
    return;
  }

  $done({ body: JSON.stringify(obj) });
})();
