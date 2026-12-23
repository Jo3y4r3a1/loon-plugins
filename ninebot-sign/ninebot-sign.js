// 九号出行自动签到 for Loon (v4.1 明文旧接口版)
// v3.1 实测 (2026-12-20 08:05): 重放抓到的加密 status/sign 请求均返回 200,
// 但响应仍是加密字段 a, 且当天未签上 —— 加密 body 内含时效/防重放校验,
// 原样重放这条路走不通。v4 改走开源脚本长期使用的明文接口:
//   GET  https://cn-cbu-gateway.ninebot.com/portal/api/user-sign/v2/status?t=<ms>
//   POST https://cn-cbu-gateway.ninebot.com/portal/api/user-sign/v2/sign  {"deviceId": ...}
// 令牌与 deviceId 从抓取保存的请求头里取, 只存手机本地。
// v4.1 相对 v4 的改动 (一次手动运行尽量把问题定位完, 少跑一轮):
//   1. 日志记录抓到的请求头"名字"列表 (不含任何值), 令牌头叫什么一目了然;
//   2. status 依次试 Authorization / access-token / 两者+device-id 三种头组合,
//      哪种通了 sign 就用哪种; 全不通时 sign 用双头再试一次;
//   3. 令牌/deviceId 的候选头名扩充 (x-access-token / token / x-device-id 等)。
// 明文接口是否仍接受新版 App 的令牌, 需真机验证: 今天已签的情况下手动运行一次,
// 弹「今日已签到」即证明接口通。

const KEY = "ninebot_capture_v3";
const STATUS_URL = "https://cn-cbu-gateway.ninebot.com/portal/api/user-sign/v2/status";
const SIGN_URL = "https://cn-cbu-gateway.ninebot.com/portal/api/user-sign/v2/sign";

function notify(t, s, b) { $notification.post(t, s || "", b || ""); }

function load() {
  try { return JSON.parse($persistentStore.read(KEY) || "{}"); } catch (e) { return {}; }
}

function pick(headers, names) {
  if (!headers) return "";
  for (const k in headers) {
    if (names.indexOf(k.toLowerCase()) !== -1) return headers[k];
  }
  return "";
}

if (typeof $request !== "undefined" && $request && $request.headers) {
  const url = $request.url || "";
  if (url.indexOf("user-sign") !== -1) {
    const kind = url.indexOf("status") !== -1 ? "status" : "sign";
    if ($request.body) {
      const h = {};
      for (const k in $request.headers) {
        const lk = k.toLowerCase();
        if (lk === "content-length" || lk === "host" || lk === "accept-encoding") continue;
        h[k] = $request.headers[k];
      }
      const store = load();
      const oldCap = store.sign || store.status || {};
      const oldToken = pick(oldCap.headers, ["authorization", "access-token", "access_token", "x-access-token", "token"]);
      store[kind] = { headers: h, body: $request.body, url: url, at: Date.now() };
      $persistentStore.write(JSON.stringify(store), KEY);
      // 只在首次抓到令牌时通知一次; 之后打开 App 刷新令牌静默保存,
      // 避免每次进 App 都弹「已保存」。签到成功/失败的通知在定时任务里发。
      if (!oldToken) {
        notify("九号出行签到", "令牌已保存 ✅", "之后每天 09:00 自动签到，成功或出问题才会通知。");
      } else {
        console.log("ninebot capture refreshed silently (" + kind + ")");
      }
    }
  }
  $done({});
} else {
  const store = load();
  const cap = store.sign || store.status || {};
  const headers = cap.headers || {};
  const token = pick(headers, ["authorization", "access-token", "access_token", "x-access-token", "token"]);
  const deviceId = pick(headers, ["device-id", "deviceid", "device_id", "x-device-id"]);
  const ua = pick(headers, ["user-agent"]);

  // 只记头名字, 不记值 —— 截图发回来也不会泄露令牌
  console.log("v4.1 captured header names: " + Object.keys(headers).join(", "));
  console.log("v4.1 token present: " + !!token + ", deviceId present: " + !!deviceId);

  if (!token) {
    notify("九号出行签到", "还没有抓到令牌 ⚠️", "请打开九号出行 App 签到页一次。");
    $done();
  } else {
    function base(extra) {
      const h = { "language": "zh" };
      if (ua) h["User-Agent"] = ua;
      for (const k in extra) h[k] = extra[k];
      return h;
    }
    // 三种头组合依次试, 第一种是开源脚本的常规写法
    const combos = [
      { name: "Authorization", headers: base({ "Authorization": token }) },
      { name: "access-token", headers: base({ "access-token": token }) },
      { name: "both+device-id", headers: base({ "Authorization": token, "access-token": token, "device-id": deviceId }) }
    ];

    function doSign(combo, days) {
      const sh = {};
      for (const k in combo.headers) sh[k] = combo.headers[k];
      sh["Content-Type"] = "application/json";
      $httpClient.post(
        { url: SIGN_URL, headers: sh, body: JSON.stringify({ deviceId: deviceId }) },
        function (error, response, data) {
          let j = null;
          try { j = JSON.parse(data); } catch (e) {}
          console.log("sign plain [" + combo.name + "] -> " + (error || (response && response.status) + " " + String(data).slice(0, 200)));
          if (!error && j && j.code === 0) {
            notify("九号出行签到", "签到成功 🎉", days ? "已连续签到 " + (days + 1) + " 天" : (j.msg || ""));
          } else {
            notify("九号出行签到", "签到失败 ❌", error || (j && (j.msg || ("code " + j.code))) || "响应异常，详情见脚本日志");
          }
          $done();
        }
      );
    }

    function tryStatus(i) {
      if (i >= combos.length) {
        // 三种头 status 都不通, sign 用双头组合再试一次, 日志能看出是哪一步被拒
        console.log("status plain all combos failed, trying sign plain directly");
        return doSign(combos[combos.length - 1], 0);
      }
      const combo = combos[i];
      $httpClient.get(
        { url: STATUS_URL + "?t=" + Date.now(), headers: combo.headers },
        function (error, response, data) {
          let j = null;
          try { j = JSON.parse(data); } catch (e) {}
          console.log("status plain [" + combo.name + "] -> " + (error || (response && response.status) + " " + String(data).slice(0, 200)));
          if (!error && j && j.code === 0 && j.data) {
            const d = j.data;
            const days = d.consecutiveDays || 0;
            if (d.currentSignStatus === 1) {
              notify("九号出行签到", "今日已签到 🎉", days ? "已连续签到 " + days + " 天" : "");
              return $done();
            }
            return doSign(combo, days);
          }
          tryStatus(i + 1);
        }
      );
    }

    tryStatus(0);
  }
}
