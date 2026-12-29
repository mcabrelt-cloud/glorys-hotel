(function () {
    const barraProgreso = document.getElementById('barra-progreso-scroll');

    window.addEventListener('scroll', () => {
        const altoVentana = window.innerHeight || 800;
        const alturaTotal = document.documentElement.scrollHeight - altoVentana;
        if (barraProgreso && alturaTotal > 0) {
            const pct = Math.min(100, Math.max(0, (window.scrollY / alturaTotal) * 100));
            barraProgreso.style.width = pct + '%';
        }
    }, { passive: true });

    function iniciarAnimacionesGuia() {
        // Escalonamiento automático en los textos de cada paso y cabecera
        document.querySelectorAll('.paso-texto, .cabecera-tienda').forEach((grupo) => {
            let paso = 1;
            Array.from(grupo.children).forEach((hijo) => {
                hijo.classList.add('revelar-texto', `demora-${Math.min(paso, 4)}`);
                paso++;
            });
        });

        document.querySelectorAll('.item-tienda').forEach((card, idx) => {
            card.classList.add('revelar-texto', `demora-${(idx % 4) + 1}`);
        });

        // Observador bidireccional: dibuja flechas y muestra textos al bajar; los oculta al subir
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
                threshold: 0.16,
                rootMargin: '0px 0px -40px 0px'
            }
        );

        document
            .querySelectorAll('.revelar-texto, .revelar-dibujo, .conector-flecha')
            .forEach((el) => observador.observe(el));
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciarAnimacionesGuia);
    } else {
        iniciarAnimacionesGuia();
    }
})();