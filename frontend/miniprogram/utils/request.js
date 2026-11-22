// AI职场待机模式 (AI Standby Mode) - 网络请求封装
// 约定：后端统一返回 { code, message, data, timestamp }
// code === 0 表示成功，其余为业务错误。

const TIMEOUT = 10000;
const MAX_RETRY = 2;
const RETRY_DELAY = 1500;

let isOnline = true;

wx.onNetworkStatusChange(function (res) {
  isOnline = res.isConnected;
});

function _validateInput(data) {
  if (data === null || data === undefined) return {};
  if (typeof data !== 'object') return data;
  const sanitized = {};
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      const val = data[key];
      if (typeof val === 'string') {
        sanitized[key] = val.replace(/[<>]/g, '').trim();
      } else {
        sanitized[key] = val;
      }
    }
  }
  return sanitized;
}

function _sleep(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function request(method, path, data, options) {
  options = options || {};
  var retries = options.retries !== undefined ? options.retries : MAX_RETRY;

  return new Promise(function (resolve, reject) {
    var token = wx.getStorageSync('token') || '';
    var app = getApp();
    var baseUrl = (app && app.globalData && app.globalData.baseUrl) || '';

    if (!isOnline) {
      reject(new Error('网络连接不可用，请检查网络设置'));
      return;
    }

    var sanitizedData = _validateInput(data);

    wx.request({
      url: baseUrl + path,
      method: method,
      data: sanitizedData,
      timeout: TIMEOUT,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? 'Bearer ' + token : ''
      },
      success: function (res) {
        if (res.statusCode === 401) {
          wx.removeStorageSync('token');
          if (app) app.globalData.token = '';
          reject({ code: 401, message: '登录已过期，请重新登录' });
          return;
        }
        if (res.statusCode >= 500) {
          if (retries > 0) {
            _sleep(RETRY_DELAY).then(function () {
              request(method, path, data, { retries: retries - 1 }).then(resolve).catch(reject);
            });
            return;
          }
          reject({ code: res.statusCode, message: '服务器暂时不可用，请稍后重试' });
          return;
        }
        var body = res.data || {};
        if (body.code === 0 || body.code === undefined) {
          resolve(body.data);
        } else {
          reject({ code: body.code, message: body.message || '请求失败' });
        }
      },
      fail: function (err) {
        if (retries > 0) {
          _sleep(RETRY_DELAY).then(function () {
            request(method, path, data, { retries: retries - 1 }).then(resolve).catch(reject);
          });
          return;
        }
        reject({ code: -1, message: '网络请求失败，请检查网络后重试' });
      }
    });
  });
}

module.exports = {
  get: function (p, d) { return request('GET', p, d); },
  post: function (p, d) { return request('POST', p, d); },
  put: function (p, d) { return request('PUT', p, d); },
  isOnline: function () { return isOnline; }
};
