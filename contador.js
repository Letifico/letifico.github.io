// Contador anónimo de uso: al abrir la web o la PWA avisa al servidor con un
// número al azar que se crea una sola vez en este navegador. No lleva ningún
// dato personal; sirve para saber cuántas instalaciones abren la app cada día.
(function () {
  try {
    var clave = 'rs_instalacion';
    var id = null;
    try { id = window.localStorage.getItem(clave); } catch (e) {}
    if (!id) {
      id = (window.crypto && window.crypto.randomUUID)
        ? window.crypto.randomUUID()
        : String(Date.now()) + '-' + Math.random().toString(16).slice(2);
      try { window.localStorage.setItem(clave, id); } catch (e) {}
    }
    var instalada = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || window.navigator.standalone === true;
    fetch('https://avisos.realsitio.info/ping', {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: JSON.stringify({ id: id, plataforma: instalada ? 'pwa' : 'web' })
    }).catch(function () {});
  } catch (e) {}
})();
