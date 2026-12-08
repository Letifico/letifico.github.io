// --- Al TOCAR una notificación: abrir la app (o traerla al frente) ---
// Va ANTES de cargar Firebase para ejecutarse primero y que no se abran
// dos ventanas. Sirve para todas las notificaciones (avisos y recordatorios).
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.stopImmediatePropagation();
  const destino = self.location.origin + '/'; // raíz de la web (el scope de Firebase NO es la raíz)
  event.waitUntil((async () => {
    const ventanas = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of ventanas) {
      // Solo se reutiliza una ventana que esté en la app (raíz, index.html o
      // rutas #/...). Otra dirección (p. ej. una página de error) no vale.
      const u = new URL(c.url);
      const esApp = u.pathname === '/' || u.pathname === '/index.html';
      if (esApp && 'focus' in c) return c.focus();
    }
    if (clients.openWindow) return clients.openWindow(destino);
  })());
});
// --- Contador anónimo: apunta en el servidor que a este dispositivo le ha
// llegado un aviso (solo el título; ningún dato personal). Va aparte de
// Firebase: no cambia cómo se muestra la notificación.
self.addEventListener('push', (event) => {
  let titulo = '';
  try {
    const d = event.data ? event.data.json() : {};
    titulo = (d.notification && d.notification.title) || (d.data && d.data.title) || '';
  } catch (e) {}
  event.waitUntil(
    fetch('https://avisos.realsitio.info/recibido', {
      method: 'POST',
      mode: 'no-cors',
      body: JSON.stringify({ titulo: titulo, plataforma: 'web' }),
    }).catch(() => {})
  );
});
// Service worker de Firebase Messaging para la web (avisos push).
// Debe estar en la raíz de la web: build/web/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBf0Kb00KVWfMLnDt0vqC-1pDs9MpTEzdk",
  authDomain: "san-luis-38158.firebaseapp.com",
  projectId: "san-luis-38158",
  storageBucket: "san-luis-38158.firebasestorage.app",
  messagingSenderId: "689925278566",
  appId: "1:689925278566:web:a1a175c569ecca7342d6a7"
});

const messaging = firebase.messaging();

// Aviso recibido con la web cerrada / en segundo plano
messaging.onBackgroundMessage((payload) => {
  // Si el mensaje ya trae 'notification', Firebase la muestra solo:
  // no la pintamos otra vez (evita el aviso duplicado).
  if (payload.notification) return;
  const n = payload.notification || {};
  self.registration.showNotification(n.title || 'San Luis', {
    body: n.body || '',
    icon: 'icons/Icon-192.png',
  });
});
