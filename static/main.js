(function () {
    const navbar = document.getElementById('navbar');
    const barraProgreso = document.getElementById('barra-progreso-scroll');
    const heroFondo = document.getElementById('hero-fondo');
    const heroOverlay = document.getElementById('hero-overlay');
    const heroContenido = document.getElementById('hero-contenido');
    const dockSeguidor = document.getElementById('dock-seguidor');
    const itemsNavMovil = document.querySelectorAll('.item-nav-movil');

    let scrollActual = window.scrollY || 0;
    let scrollObjetivo = scrollActual;

    window.addEventListener('scroll', () => {
        scrollObjetivo = window.scrollY || window.pageYOffset;
        actualizarIconoActivoMovil(scrollObjetivo);
    }, { passive: true });

    function animarScrollFluido() {
        scrollActual += (scrollObjetivo - scrollActual) * 0.12;

        const altoVentana = window.innerHeight || 800;
        const alturaTotal = document.documentElement.scrollHeight - altoVentana;

        // 1. Navbar y barra de progreso
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollActual > 40);
        }

        if (barraProgreso && alturaTotal > 0) {
            const pct = Math.min(100, Math.max(0, (scrollActual / alturaTotal) * 100));
            barraProgreso.style.width = pct + '%';
        }

        // Progreso normalizado en el Hero
        const progresoHero = Math.min(1, Math.max(0, scrollActual / (altoVentana * 0.85)));

        // 2. La imagen principal se achica y se borra al bajar, y vuelve al subir
        if (heroFondo) {
            const escala = 1 - progresoHero * 0.16;
            const opacidadImagen = 1 - progresoHero * 1.15;
            heroFondo.style.transform = `scale(${escala.toFixed(4)})`;
            heroFondo.style.opacity = Math.max(0, opacidadImagen).toFixed(4);
        }

        if (heroOverlay) {
            const opacidadOverlay = 1 - progresoHero * 0.85;
            heroOverlay.style.opacity = Math.max(0, opacidadOverlay).toFixed(4);
        }

        // 3. El texto del Hero sube y se desvanece suavemente al bajar, y regresa al subir
        if (heroContenido) {
            const subir = progresoHero * 100;
            const opacidadTexto = 1 - progresoHero * 1.55;
            heroContenido.style.transform = `translate3d(0, -${subir.toFixed(2)}px, 0)`;
            heroContenido.style.opacity = Math.max(0, opacidadTexto).toFixed(4);
            heroContenido.style.pointerEvents = opacidadTexto < 0.15 ? 'none' : 'auto';
        }

        // 4. Dock flotante discreto al pasar la portada
        if (dockSeguidor) {
            if (scrollActual > altoVentana * 0.62) {
                dockSeguidor.classList.add('visible');
            } else {
                dockSeguidor.classList.remove('visible');
            }
        }

        requestAnimationFrame(animarScrollFluido);
    }

    requestAnimationFrame(animarScrollFluido);

    // ======================================================================
    // 5. DESPLAZAMIENTO SUAVE CORREGIDO PARA #inicio Y TODAS LAS SECCIONES
    // ======================================================================
    document.querySelectorAll('a[href^="#"]').forEach((enlace) => {
        enlace.addEventListener('click', function (e) {
            const destinoId = this.getAttribute('href');
            if (!destinoId || destinoId === '#') return;

            e.preventDefault();

            // Si presiona "Inicio" o el logo, regresa suavemente hasta arriba
            if (destinoId === '#inicio') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            const seccion = document.querySelector(destinoId);
            if (seccion) {
                const alturaNav = navbar ? navbar.offsetHeight : 68;
                const posicion = seccion.getBoundingClientRect().top + window.scrollY - alturaNav + 2;
                window.scrollTo({ top: posicion, behavior: 'smooth' });
            }
        });
    });

    // ======================================================================
    // 6. RESALTAR EL ÍCONO ACTIVO EN LA BARRA MÓVIL AL BAJAR O SUBIR
    // ======================================================================
    function actualizarIconoActivoMovil(scrollY) {
        if (!itemsNavMovil.length) return;

        const altoVentana = window.innerHeight || 800;
        if (scrollY < altoVentana * 0.55) {
            marcarActivo('inicio');
            return;
        }

        const secciones = ['nosotros', 'estancias', 'servicios', 'ubicacion'];
        let actual = 'inicio';

        secciones.forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                const tope = el.offsetTop - 160;
                if (scrollY >= tope) {
                    actual = id;
                }
            }
        });

        marcarActivo(actual);
    }

    function marcarActivo(idActivo) {
        itemsNavMovil.forEach((item) => {
            item.classList.toggle('activo', item.dataset.seccion === idActivo);
        });
    }

    // ======================================================================
    // 7. APARICIÓN Y DESAPARICIÓN DE TEXTOS E IMÁGENES EN TODA LA PÁGINA
    // ======================================================================
    function iniciarAnimacionTextos() {
        const grupos = [
            '.nosotros-contenido',
            '.cabecera-editorial',
            '.estancia-relato',
            '.info-ubicacion'
        ];

        grupos.forEach((selectorGrupo) => {
            document.querySelectorAll(selectorGrupo).forEach((contenedor) => {
                let paso = 1;
                Array.from(contenedor.children).forEach((hijo) => {
                    if (hijo.classList.contains('trazo-atardecer')) {
                        hijo.classList.add('revelar-linea', `demora-${Math.min(paso, 5)}`);
                    } else {
                        hijo.classList.add('revelar-texto', `demora-${Math.min(paso, 5)}`);
                    }
                    paso++;
                });
            });
        });

        document.querySelectorAll('.nosotros-marco-foto, .estancia-foto, .mapa-contenedor, .banner-guia-presencial').forEach((foto) => {
            foto.classList.add('revelar-imagen');
        });
        document.querySelectorAll('.item-servicio').forEach((card, idx) => {
            card.classList.add('revelar-texto', `demora-${(idx % 4) + 1}`);
        });

        document.querySelectorAll('.footer-flex > div').forEach((col, idx) => {
            col.classList.add('revelar-texto', `demora-${idx + 1}`);
        });

        const observador = new IntersectionObserver(
            (entradas) => {
                entradas.forEach((entrada) => {
                    if (entrada.isIntersecting) {
                        entrada.target.classList.add('visible');
                    } else {
                        entrada.target.classList.remove('visible');
                    }
                });
            },
            {
                threshold: 0.14,
                rootMargin: '0px 0px -45px 0px'
            }
        );

        document
            .querySelectorAll('.revelar-texto, .revelar-imagen, .revelar-linea')
            .forEach((el) => observador.observe(el));
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciarAnimacionTextos);
    } else {
        iniciarAnimacionTextos();
    }
})();

// Redirige al módulo de habitaciones
function irABuscarHabitaciones() {
    const mensaje = "Hola Glory's, quisiera consultar disponibilidad y tarifas de las habitaciones.";
    window.location.href = 'https://wa.me/51904640054?text=' + encodeURIComponent(mensaje);
}