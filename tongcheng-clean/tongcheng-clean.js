// 同程旅行小程序广告净化：关掉服务器下发的一方推销弹窗与广告位
// 依据 2026-12-21 真机抓包字段编写，只改响应 JSON 的广告字段，不动订单/业务数据。
(function () {
  var url = $request.url;
  var body = $response.body;
  try {
    var j = JSON.parse(body);
    if (url.indexOf("grabMultiAccountNew") !== -1) {
      if (j.data) j.data.popFlag = false;
    } else if (url.indexOf("mihawkapi/ad/info") !== -1) {
      if (j.data) j.data.advertises = [];
    } else if (url.indexOf("marketing/carClue/queryByTrafficOrder") !== -1) {
      if (j.data && j.data.carClueOrderQueryInfo) j.data.carClueOrderQueryInfo.clueFlag = false;
    } else if (url.indexOf("mihawkapi/bto/querybanner") !== -1) {
      if (j.data) j.data.newImgShowEnabled = false;
    } else if (url.indexOf("tcbaseconfig/detainmentPopNode") !== -1) {
      if (j.Body) j.Body.showDetainmentPop = 0;
    } else if (url.indexOf("getListDetailPopUpInfo") !== -1) {
      if (j.Body) j.Body.couponList = [];
    } else if (url.indexOf("hotelMarketing/listDetailPopUpInfo") !== -1) {
      if (j.data) j.data.couponList = [];
    } else if (url.indexOf("operationPromotion/getOperationPositionApiVoList") !== -1) {
      if (j.Body) j.Body = [];
    }
    body = JSON.stringify(j);
  } catch (e) {}
  $done({ body: body });
})();
