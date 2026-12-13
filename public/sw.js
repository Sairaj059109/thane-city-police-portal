// Minimal service worker for installability only.
// Intentionally does not cache portal pages, authentication, API responses, or police records.
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// No fetch handler: all portal and Supabase requests continue to use the network.
