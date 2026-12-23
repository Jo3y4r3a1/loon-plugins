// 彩云天气广告净化：只清运营活动/促销位与弹窗，不动天气数据接口。
// 2026-12-23 抓包确认：
// - wrapper.cyapi.cn/v1/activity -> activities[] 顶部活动 banner
// - starplucker.cyapi.cn/v3/operation/homefeatures -> data[] 首页运营位（元旦特惠等）
// - starplucker.cyapi.cn/v3/operation/features -> data[] 「我的」页工具箱 16 项，Joey 要求全藏，清成空数组
// - starplucker.cyapi.cn/v3/config/cypage/<page>/conditions/local -> 各页面弹窗配置：
//   home 内含元旦会员特惠/广告提示/会员过期提醒/老用户优惠券 4 个弹窗，
//   home_activity 为首页活动弹窗，personal/serves_personal 为「我的」页弹窗。
//   全部清 popups，并从 actions 里摘掉对应 id（保留非弹窗 action）。
// - starplucker.cyapi.cn/v3/notification/message_center -> messages[] 含优惠券到期提醒，过滤掉优惠券类消息
(function () {
  var url = $request.url;
  var body = $response.body;
  if (!body) { $done({}); return; }
  var obj;
  try { obj = JSON.parse(body); } catch (e) { $done({}); return; }

  function isPromo(it) {
    var u = (it && (it.url || it.uri)) || '';
    var t = (it && (it.title || it.name)) || '';
    if (/new-year|activity|promo|member|coupon|svip/i.test(u)) return true;
    if (/元旦|特惠|大促|送半年|买就送|会员|优惠券|SVIP/i.test(t)) return true;
    return false;
  }

  function clearPopups(box) {
    if (!box || typeof box !== 'object') return;
    var ids = {};
    if (Array.isArray(box.popups)) {
      box.popups.forEach(function (p) { if (p && p.id) ids[p.id] = true; });
      box.popups = [];
    }
    if (Array.isArray(box.actions)) {
      box.actions = box.actions.filter(function (a) {
        var id = (a && typeof a === 'object') ? (a.id || a.popup_id) : a;
        return !ids[id];
      });
    }
  }

  if (url.indexOf('/v1/activity') !== -1) {
    if (Array.isArray(obj.activities)) obj.activities = [];
  } else if (url.indexOf('/v3/operation/homefeatures') !== -1) {
    if (Array.isArray(obj.data)) {
      obj.data = obj.data.filter(function (it) { return !isPromo(it); });
    }
  } else if (url.indexOf('/v3/operation/features') !== -1) {
    if (Array.isArray(obj.data)) obj.data = [];
  } else if (url.indexOf('/v3/notification/message_center') !== -1) {
    if (Array.isArray(obj.messages)) {
      obj.messages = obj.messages.filter(function (msg) {
        var s = ((msg && msg.title) || '') + ' ' + ((msg && msg.content) || '') + ' ' + ((msg && msg.url) || '');
        return !/优惠券|coupon/i.test(s);
      });
    }
  } else if (url.indexOf('/v3/config/cypage/') !== -1 &&
             url.indexOf('/conditions/') !== -1) {
    clearPopups(obj);
    if (Array.isArray(obj.results)) obj.results.forEach(clearPopups);
  } else {
    $done({});
    return;
  }
  $done({ body: JSON.stringify(obj) });
})();
