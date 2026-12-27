// 站点 favicon 探测。
// 浏览器 `<img>` 加载图片不受跨域限制，因此无需 fetch 对方网页 HTML，
// 直接按候选顺序用 Image 探测可加载的图标；命中后保留远程 URL，由 `<img>`
// 原生解码（png/ico 均可，跨域位图可直接显示，仅 canvas 无法回读像素）。

function candidates(host) {
  return [
    `https://${host}/apple-touch-icon.png`,
    `https://${host}/favicon.ico`,
    `https://icons.duckduckgo.com/ip3/${host}.ico`,
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`,
  ];
}

/**
 * 探测给定网址可加载的 favicon，resolve 第一个成功的图标 URL；全部失败 resolve null。
 * @param {string} url 站点地址
 * @param {number} timeout 单轮总超时（毫秒）
 */
export function detectFavicon(url, timeout = 5000) {
  return new Promise((resolve) => {
    let host = '';
    try {
      host = new URL(url).hostname;
    } catch {
      resolve(null);
      return;
    }
    const cands = candidates(host);
    let idx = 0;
    let settled = false;
    const timer = setTimeout(() => finish(null), timeout);
    const img = new Image();

    function finish(value) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    }
    function next() {
      if (idx >= cands.length) return finish(null);
      img.src = cands[idx++];
    }
    img.onload = () => finish(cands[idx - 1]);
    img.onerror = next;
    next();
  });
}

/** 判断图标字段是否为远程 / data URL（区别于本地 assets/icons 下的文件名）。 */
export function isRemoteIcon(icon) {
  return typeof icon === 'string' && (icon.startsWith('data:') || icon.startsWith('http'));
}

/**
 * 把探测到的远程图标转成快捷方式图标字段：直接保留远程 URL。
 */
export function faviconIcon(url) {
  return url || '';
}
