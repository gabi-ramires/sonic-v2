// Service Worker para Sonic HTML Game com Phaser.js
const CACHE_NAME = 'sonic-html-phaser-v2.1';
const urlsToCache = [
    './',
    './index.html',
    './game.js',
    './style.css',
    './bulma.css',
    './assests/sonic.ico',
    './assests/gameLogo.png',
    './assests/keyboard.png',
    './assests/ground1.jpg',
    './assests/ground2.jpg',
    './assests/ring2.gif',
    './assests/spikes.png',
    './assests/eggman.gif',
    './assests/eggman2.gif',
    './assests/eggloses.gif',
    './assests/source.gif',
    './sonic/01.png',
    './sonic/03.png',
    './sonic/04.png',
    './sonic/05.png',
    './sonic/06.png',
    './sonic/007.png',
    './sonic/08.png',
    './sonic/09.png',
    './sonic/10.png',
    './sonic/died.png',
    './audio/greenHill.mp3',
    './audio/jump.mp3',
    './audio/ringSound.mp3'
];

// Instalação do Service Worker
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Cache aberto para Sonic Phaser');
                return cache.addAll(urlsToCache);
            })
            .catch(error => {
                console.log('Erro no cache:', error);
            })
    );
});

// Interceptação de requisições
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Retorna do cache se disponível
                if (response) {
                    return response;
                }
                
                // Se não estiver no cache, busca da rede
                return fetch(event.request)
                    .then(response => {
                        // Verifica se a resposta é válida
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        // Clona a resposta para armazenar no cache
                        const responseToCache = response.clone();
                        
                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(event.request, responseToCache);
                            });
                        
                        return response;
                    })
                    .catch(() => {
                        // Fallback para recursos críticos
                        if (event.request.destination === 'image') {
                            return caches.match('./assests/ring2.gif');
                        }
                        if (event.request.destination === 'script') {
                            return caches.match('./game.js');
                        }
                    });
            })
    );
});

// Ativação e limpeza de caches antigos
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Removendo cache antigo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Mensagem para comunicação com a aplicação
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Estratégia de cache para recursos do Phaser
self.addEventListener('fetch', event => {
    // Cache específico para CDN do Phaser
    if (event.request.url.includes('cdn.jsdelivr.net') && event.request.url.includes('phaser')) {
        event.respondWith(
            caches.open(CACHE_NAME)
                .then(cache => {
                    return cache.match(event.request)
                        .then(response => {
                            if (response) {
                                return response;
                            }
                            return fetch(event.request)
                                .then(networkResponse => {
                                    cache.put(event.request, networkResponse.clone());
                                    return networkResponse;
                                });
                        });
                })
        );
    }
}); 