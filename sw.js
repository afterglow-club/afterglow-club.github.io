// Cleanup worker: removes the old ad service worker from visitors' browsers.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function () {
  self.registration.unregister();
});
