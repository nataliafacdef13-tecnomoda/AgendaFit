// ===== Service worker de la Agenda Fit =====

// Versión de la caché. Si cambiás archivos de la app, subila a "v2", "v3"...
const VERSION = "v1";

// Nombre real de la caché (así se distinguen las versiones entre sí)
const NOMBRE_CACHE = "agenda-fit-" + VERSION;

// Lista de archivos que se guardan para que la app funcione sin internet
const ARCHIVOS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./icono-192.png",
  "./icono-512.png"
];

// ---------- INSTALL: se ejecuta una sola vez, cuando el navegador instala este sw ----------
self.addEventListener("install", (evento) => {
  // waitUntil: le pide al navegador que espere a que termine el trabajo asíncrono
  evento.waitUntil(
    // Abre (o crea) la caché con nuestro nombre
    caches.open(NOMBRE_CACHE).then((cache) => {
      // Descarga todos los archivos de la lista y los guarda en la caché
      return cache.addAll(ARCHIVOS);
    })
  );
});

// ---------- ACTIVATE: se ejecuta cuando esta versión pasa a ser la activa ----------
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    // Pide los nombres de todas las cachés que existen
    caches.keys().then((nombres) => {
      return Promise.all(
        nombres
          // Nos quedamos solo con las que son de esta app pero de otra versión
          .filter((nombre) => nombre.startsWith("agenda-fit-") && nombre !== NOMBRE_CACHE)
          // Borramos cada una de las cachés viejas
          .map((nombre) => caches.delete(nombre))
      );
    })
  );
});

// ---------- FETCH: se ejecuta cada vez que la página pide un archivo ----------
self.addEventListener("fetch", (evento) => {
  // Solo manejamos pedidos GET (leer); el resto pasa sin tocar
  if (evento.request.method !== "GET") return;

  // respondWith: nosotros decidimos qué respuesta recibe la página
  evento.respondWith(
    // Primero buscamos el archivo en la caché
    caches.match(evento.request).then((copiaGuardada) => {
      // Si está guardado, lo devolvemos al instante (estrategia «primero la caché»)
      // Si no está, lo buscamos en internet
      return copiaGuardada || fetch(evento.request);
    })
  );
});
