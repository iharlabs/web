// Ihar Labs · aplicaciones para pymes. Sin cookies ni rastreo.
// Aquí van la cabecera y su menú, las pestañas, la ventana de la portada, los pasos de cada aplicación,
// la cuenta de ejemplo de Flow, el «dónde estás» y los formularios. La misma hoja sirve a la portada, a flow/ y a turnos/.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // año del pie
  $$('[data-anyo]').forEach((e) => { e.textContent = String(new Date().getFullYear()); });

  // la cabecera marca su borde al bajar; en pantallas estrechas el menú se abre con un botón
  const barra = $('.barra');
  if (barra) {
    const mirar = () => barra.toggleAttribute('data-movido', scrollY > 24); mirar(); addEventListener('scroll', mirar, { passive: true });
    const boton = $('.barra-menu', barra);
    const abrir = (si) => { barra.toggleAttribute('data-abierto', si); boton.setAttribute('aria-expanded', String(si)); };
    boton?.addEventListener('click', () => abrir(!barra.hasAttribute('data-abierto')));
    $('.menu', barra)?.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && barra.hasAttribute('data-abierto')) { abrir(false); boton.focus(); } });
  }

  // dónde estás: el menú y el índice de la página marcan la sección que tienes delante
  const espiar = (enlaces, idDe, marcar) => {
    const deSeccion = new Map();
    enlaces.forEach((a) => { const s = document.getElementById(idDe(a)); if (s) deSeccion.set(s, a); });
    if (!deSeccion.size || !('IntersectionObserver' in window)) return;
    let actual = null;
    const mirar = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        const a = deSeccion.get(e.target);
        if (e.isIntersecting) actual = a; else if (actual === a) actual = null;
      });
      enlaces.forEach((a) => marcar(a, a === actual));
    }, { rootMargin: '-45% 0px -50% 0px' });
    deSeccion.forEach((_, s) => mirar.observe(s));
  };
  espiar($$('.menu a[data-secc]'), (a) => a.dataset.secc, (a, si) => a.classList.toggle('es-aqui', si));
  espiar($$('.indice a'), (a) => a.hash.slice(1), (a, si) => { if (si) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });

  // pestañas (aplicaciones de la portada, ejemplos por negocio): cada una enseña el panel de su aria-controls
  const elegir = (b, foco) => {
    const hermanas = $$('[role=tab]', b.parentElement);
    hermanas.forEach((x, i) => {
      const si = x === b;
      x.setAttribute('aria-selected', String(si)); x.tabIndex = si ? 0 : -1;
      x.toggleAttribute('data-hecho', i < hermanas.indexOf(b));
      document.getElementById(x.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) b.focus();
  };
  const conPanel = (e) => e.target.closest?.('[role=tab][aria-controls]');
  document.addEventListener('click', (e) => { const b = conPanel(e); if (b) elegir(b); });
  document.addEventListener('keydown', (e) => {
    const b = conPanel(e); if (!b) return;
    const hermanas = $$('[role=tab]', b.parentElement);
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!paso) return;
    e.preventDefault(); elegir(hermanas[(hermanas.indexOf(b) + paso + hermanas.length) % hermanas.length], true);
  });
  // desde redes se puede enlazar a un caso: iharlabs.com/?caso=taller
  const ejemplos = $('#ejemplos');
  if (ejemplos) {
    const caso = new URLSearchParams(location.search).get('caso');
    const tab = caso && $$('.chips [role=tab]', ejemplos).find((x) => x.id === `tab-${caso}`);
    if (tab) { elegir(tab); ejemplos.scrollIntoView(); }
  }

  // portada: la tercera pestaña es la aplicación del visitante; al elegir un trabajo se dibuja un boceto
  const tuya = $('#tuya');
  if (tuya) {
    const BOCETOS = {
      presupuestos: { para: 'llevar los presupuestos', filas: [['Reforma de cocina', 'Enviado hace 6 días'], ['Cambio de ventanas', 'Aceptado'], ['Baño completo', 'Sin enviar'], ['Pintura del local', 'Llamar hoy']] },
      pedidos: { para: 'llevar los pedidos', filas: [['Pedido 0412', 'Preparando'], ['Pedido 0411', 'Enviado'], ['Pedido 0410', 'Falta género'], ['Pedido 0409', 'Entregado']] },
      citas: { para: 'llevar las citas', filas: [['9:00 · Revisión', 'Confirmada'], ['10:30 · Primera visita', 'Sin confirmar'], ['12:00 · Hueco libre', 'Ofrecer'], ['16:00 · Revisión', 'Confirmada']] },
      partes: { para: 'llevar los partes de obra', filas: [['Calle Mayor, 12', '8 h · 2 personas'], ['Nave del polígono', 'Falta material'], ['Local del centro', 'Terminado'], ['Piso 3.º B', 'Empieza mañana']] },
      almacen: { para: 'llevar el almacén', filas: [['Tornillería', 'Quedan 12'], ['Pintura blanca', 'Pedir'], ['Guantes', 'Suficiente'], ['Cinta de carrocero', 'Quedan 3']] },
    };
    const chips = $('.chips', tuya);
    const app = $('.tuya-app', tuya);
    const pista = $('.tuya-pista', tuya);
    $('.tuya-fijo', tuya).hidden = true; chips.hidden = false; pista.hidden = false;
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $('[data-tuya-nombre]', tuya).textContent = b.textContent;
      $('[data-tuya-filas]', tuya).replaceChildren(...BOCETOS[b.dataset.boceto].filas.map(([que, estado]) => {
        const li = document.createElement('li');
        li.append(Object.assign(document.createElement('span'), { textContent: que }), Object.assign(document.createElement('span'), { textContent: estado }));
        return li;
      }));
      tuya.dataset.elegida = b.dataset.boceto; pista.hidden = true; app.hidden = false;
    });
    // al pedirla, el mensaje del formulario ya dice para qué es
    $('.tuya-nombre a', tuya).addEventListener('click', () => {
      const mensaje = $('#f-mensaje');
      if (mensaje && !mensaje.value.trim()) mensaje.value = `Quiero una aplicación para ${BOCETOS[tuya.dataset.elegida].para}.`;
    });
  }

  // la ventana de la portada cambia sola de aplicación hasta que alguien la toca; al pasar el ratón, espera
  const trio = $('.trio');
  if (trio && !quieto) {
    const pestanas = $$('[role=tab]', trio);
    const aLaVista = new IntersectionObserver(([e]) => trio.toggleAttribute('data-sola', e.isIntersecting), { threshold: 0.5 });
    aLaVista.observe(trio);
    $('.trio-barra', trio).addEventListener('animationend', (e) => {
      if (e.animationName === 'avance') elegir(pestanas[(pestanas.indexOf(e.target) + 1) % pestanas.length]);
    });
    const parar = () => { aLaVista.disconnect(); trio.toggleAttribute('data-sola', false); };
    trio.addEventListener('pointerdown', parar, { once: true });
    trio.addEventListener('keydown', parar, { once: true });
  }

  // los pasos de Flow y de Turnos: se elige uno y se ve su captura; en ordenador pasan solos hasta que se toca
  $$('.explora').forEach((ex) => {
    const rasgos = $$('.rasgo', ex);
    const ancho = matchMedia('(min-width: 900px)');
    // en móvil se ven todos a la vez: ahí no hay nada plegado que anunciar
    const activar = (r) => rasgos.forEach((x) => { x.classList.toggle('es-activo', x === r); const b = $('button', x); if (ancho.matches) b.setAttribute('aria-expanded', String(x === r)); else b.removeAttribute('aria-expanded'); });
    activar(rasgos[0]);
    const sola = !quieto && ancho.matches
      ? new IntersectionObserver(([e]) => ex.toggleAttribute('data-sola', e.isIntersecting), { threshold: 0.45 }) : null;
    sola?.observe(ex);
    const parar = () => { sola?.disconnect(); ex.removeAttribute('data-sola'); };
    ex.addEventListener('click', (e) => { const b = e.target.closest('.rasgo-cab button'); if (b) { activar(b.closest('.rasgo')); parar(); } });
    ex.addEventListener('animationend', (e) => {
      if (e.animationName !== 'barra' || !ex.hasAttribute('data-sola')) return;
      activar(rasgos[(rasgos.findIndex((x) => x.classList.contains('es-activo')) + 1) % rasgos.length]);
    });
  });

  // la cuenta de ejemplo de Flow: saldo de hoy, lo que entra, lo que sale y cómo se llega a fin de mes.
  // Sin esto se lee igual (las cifras están escritas); con esto se puede aplazar un pago y ver qué cambia.
  $$('.cuenta').forEach((c) => {
    const filas = $$('.cuenta-filas li', c);
    const boton = $('.cuenta-idea button', c);
    const fin = $('.cuenta-fin b', c);
    const tope = Number(c.dataset.tope);
    const euros = (n) => `${n < 0 ? '−' : ''}${String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, '.')} €`;
    const pintar = () => {
      const aplaza = boton.getAttribute('aria-pressed') === 'true';
      let saldo = Number(c.dataset.saldo);
      filas.forEach((li) => {
        const fuera = aplaza && li.hasAttribute('data-aplazable');
        if (!fuera) saldo += Number(li.dataset.importe || 0);
        li.classList.toggle('fuera', fuera);
        li.classList.toggle('en-rojo', saldo < 0);
        $('.cuenta-saldo', li).textContent = fuera ? 'El mes que viene' : euros(saldo);
        $('.cuenta-barra', li).style.setProperty('--w', `${Math.max(Math.abs(saldo) / tope * 100, 2).toFixed(1)}%`);
      });
      fin.textContent = saldo < 0 ? `Te faltan ${euros(-saldo)}` : `Llegas con ${euros(saldo)}`;
      fin.className = saldo < 0 ? 'mal' : 'bien';
      $('.cuenta-fin span', c).textContent = aplaza ? 'A fin de mes, aplazando ese pago' : 'A fin de mes, si no cambias nada';
    };
    boton.hidden = false;
    boton.addEventListener('click', () => { boton.setAttribute('aria-pressed', String(boton.getAttribute('aria-pressed') !== 'true')); pintar(); });
    // las barras crecen cuando la cuenta sale a la vista
    if (!quieto && 'IntersectionObserver' in window) {
      c.classList.add('espera');
      const alVerla = new IntersectionObserver(([e]) => { if (e.isIntersecting) { c.classList.remove('espera'); alVerla.disconnect(); } }, { threshold: 0.35 });
      alVerla.observe(c);
    }
  });

  // formularios: el de contacto de la portada (con desplegable) y el de prueba de cada aplicación (con el interés fijo)
  const form = $('#form-contacto');
  if (form) {
    const f = form.elements;
    const boton = $('button[type=submit]', form);
    const pista = $('[data-form-pista]', form);
    const opcional = $('[data-opc]', form);
    const esLista = f.interes.tagName === 'SELECT';
    // según lo elegido cambian el botón, la pista de qué pasa después y si el mensaje es obligatorio
    const alCambiar = () => {
      if (!esLista) return;
      const d = f.interes.selectedOptions[0].dataset;
      boton.textContent = d.boton || 'Enviar el mensaje';
      pista.textContent = d.pista || ''; pista.hidden = !d.pista;
      f.mensaje.required = !d.boton; opcional.hidden = !d.boton;
    };
    const ponerInteres = (texto) => {
      if (!esLista) return;
      const op = [...f.interes.options].find((x) => x.text === texto || x.dataset.clave === texto);
      if (op) { f.interes.value = op.value; alCambiar(); }
    };
    // los enlaces con data-interes dejan elegido el tema; y se puede llegar con ?interes=flow (o turnos)
    $$('[data-interes]').forEach((a) => a.addEventListener('click', () => ponerInteres(a.dataset.interes)));
    const pedido = new URLSearchParams(location.search).get('interes');
    if (pedido) ponerInteres(pedido.toLowerCase());
    if (esLista) { f.interes.addEventListener('change', alCambiar); alCambiar(); }

    // validación en texto, envío por Web3Forms; sin servicio, abre el correo del visitante
    const estado = $('.form-estado', form);
    const decir = (t, clase = '') => { estado.textContent = t; estado.className = `form-estado ${clase}`.trim(); };
    const marcar = (campo, texto) => {
      campo.classList.add('mal'); campo.setAttribute('aria-invalid', 'true');
      let p = campo.parentElement.querySelector('.campo-error');
      if (!p) { p = document.createElement('p'); p.className = 'campo-error'; campo.parentElement.appendChild(p); }
      p.textContent = texto;
    };
    const limpiar = () => { $$('.mal', form).forEach((x) => { x.classList.remove('mal'); x.removeAttribute('aria-invalid'); }); $$('.campo-error', form).forEach((x) => x.remove()); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      limpiar();
      const errores = [];
      if (!f.nombre.value.trim()) errores.push([f.nombre, 'Escribe tu nombre.']);
      if (!f.correo.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo.value.trim())) errores.push([f.correo, 'Escribe un correo como nombre@empresa.com.']);
      if (f.mensaje.required && !f.mensaje.value.trim()) errores.push([f.mensaje, 'Cuéntanos en una o dos frases en qué podemos ayudarte.']);
      if (!f.privacidad.checked) errores.push([f.privacidad, 'Marca la casilla para que podamos responderte.']);
      if (errores.length) { errores.forEach(([c, t]) => marcar(c, t)); decir('Falta algo: revisa lo marcado.', 'error'); errores[0][0].focus(); return; }
      if (f.botcheck.checked) return;

      const datos = { nombre: f.nombre.value.trim(), empresa: f.empresa.value.trim(), correo: f.correo.value.trim(), telefono: f.telefono.value.trim(), interes: f.interes.value, mensaje: f.mensaje.value.trim() };
      const asunto = `Web · ${datos.interes} · ${datos.empresa || datos.nombre}`;
      const esPrueba = datos.interes.startsWith('Probar');
      if (!form.dataset.endpoint || !form.dataset.clave) {
        const cuerpo = `Nombre: ${datos.nombre}\nEmpresa: ${datos.empresa}\nCorreo: ${datos.correo}\nTeléfono: ${datos.telefono}\nLe interesa: ${datos.interes}\n\n${datos.mensaje}`;
        location.href = `mailto:hola@iharlabs.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
        decir('Se ha abierto tu correo con el mensaje escrito. Solo falta pulsar «Enviar».', 'ok');
        return;
      }
      boton.disabled = true; decir('Enviando…');
      try {
        const r = await fetch(form.dataset.endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: form.dataset.clave, subject: asunto, from_name: 'Web de Ihar Labs', replyto: datos.correo, ...datos }),
        });
        if (!r.ok) throw new Error(String(r.status));
        form.reset(); alCambiar();
        decir(form.dataset.ok || (esPrueba ? 'Recibido. Te escribimos en un día laborable para darte de alta.' : 'Recibido. Te escribimos en un día laborable para quedar en una videollamada de 30 minutos.'), 'ok');
      } catch {
        decir('No se ha podido enviar. Escríbenos a hola@iharlabs.com y te respondemos igual.', 'error');
      } finally { boton.disabled = false; }
    });
  }
})();
