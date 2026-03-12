const CACHE = 'mie-cache-v1';

// 需要缓存的文件列表
const ASSETS = [
  '/miexsjzs/',
  '/miexsjzs/index.html',
  '/miexsjzs/icon-192.png',
  '/miexsjzs/icon-512.png',
  'https://fonts.cdnfonts.com/css/oppo-sans-3',
  'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js'
];

// 安装：缓存所有文件
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => {
      return cache.addAll(ASSETS).catch(err => {
        console.log('缓存部分失败，跳过：', err);
      });
    })
  );
  self.skipWaiting();
});

// 激活：清除旧缓存
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// 请求：先走缓存，没有再走网络
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        // 顺手缓存新资源
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, copy));
        }
        return res;
      }).catch(() => {
        // 离线且没缓存时，返回主页
        return caches.match('/miexsjzs/index.html');
      });
    })
  );
});
