// 朴朴超市广告净化：只清广告位接口，不动购物车/订单/资产/配置接口。
// 2026-12-26 抓包 2577 确认（接口域名 j1.pupuapi.com）：
// - /client/marketing/advertisement/v1 -> data[].positions[] 开屏/弹窗/横幅广告位
//   2026-12-26 抓包 2578 原始响应核实：positions 按 code 分广告位，其中
//   code 890=促销图标行（免费返45等）、60=年度账单等横幅，均清掉；
//   code 560=功能图标行（朴朴客服/购买朴朴卡/支付优惠/收货地址/发票报销）、
//   code 2400=客服入口，是功能不是广告，必须保留（全清会把它们一起删掉）。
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

  var KEEP_CODES = { '121': true, '550': true, '560': true, '2400': true }; // 121=首页分类图标行、550=发票入口、560=功能图标行、2400=客服入口，保留；140=底部直播 tab，清掉后回退菜谱

  function clearPositions(box) {
    if (!box || typeof box !== 'object') return;
    if (Array.isArray(box.positions)) {
      box.positions = box.positions.filter(function (p) {
        return p && KEEP_CODES[String(p.code)];
      });
    }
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
