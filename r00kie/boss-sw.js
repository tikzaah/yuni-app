/* Boss reminders: shows the notification the Pi sends (bosspush.js). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* empty push */ }
  e.waitUntil(self.registration.showNotification(d.title || 'R00KIE ลงบอส', {body: d.body || '', tag: d.tag, icon: 'boss/seren.jpg', vibrate: [300, 150, 300], requireInteraction: true}));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.openWindow('https://liff.line.me/2013101140-W8qzrdwL?v=boss&s=mine')); });
