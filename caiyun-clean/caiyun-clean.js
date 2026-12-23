// 彩云天气广告净化：只清运营活动/促销位，不动天气数据接口。
// 2026-12-23 抓包确认：
// - wrapper.cyapi.cn/v1/activity -> activities[] 顶部活动 banner
// - starplucker.cyapi.cn/v3/operation/homefeatures -> data[] 首页运营位（元旦特惠等）
// - starplucker.cyapi.cn/v3/config/cypage/home_activity/conditions/local -> popups[] 首页弹窗
(function () {
  var url = $request.url;
  var body = $response.body;
  if (!body) { $done({}); return; }
  var obj;
  try { obj = JSON.parse(body); } catch (e) { $done({}); return; }

  if (url.indexOf('/v1/activity') !== -1) {
    if (Array.isArray(obj.activities)) obj.activities = [];
  } else if (url.indexOf('/v3/operation/homefeatures') !== -1) {
    if (Array.isArray(obj.data)) {
      obj.data = obj.data.filter(function (it) {
        var u = (it && it.url) || '';
        var t = (it && it.title) || '';
        if (/new-year|activity|promo/i.test(u)) return false;
        if (/元旦|特惠|大促|送半年|买就送|会员/.test(t)) return false;
        return true;
      });
    }
  } else if (url.indexOf('/home_activity/conditions/') !== -1) {
    if (Array.isArray(obj.popups)) obj.popups = [];
    if (Array.isArray(obj.actions)) obj.actions = [];
    if (Array.isArray(obj.results)) {
      obj.results.forEach(function (r) {
        if (r && Array.isArray(r.popups)) r.popups = [];
        if (r && Array.isArray(r.actions)) r.actions = [];
      });
    }
  } else {
    $done({});
    return;
  }
  $done({ body: JSON.stringify(obj) });
})();
