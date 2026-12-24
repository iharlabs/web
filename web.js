// Ihar Labs · aplicaciones y automatizaciones con IA. Sin cookies ni rastreo.
// Aquí van la cabecera, las pestañas (pasos, qué hacemos, aplicaciones, ejemplos), las pantallas de Flow y el formulario.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // año del pie
  $$('[data-anyo]').forEach((e) => { e.textContent = String(new Date().getFullYear()); });

  // la cabecera flota sobre la portada y se pega arriba al bajar
  const barra = $('.barra');
  if (barra) { const mirar = () => barra.toggleAttribute('data-movido', scrollY > 24); mirar(); addEventListener('scroll', mirar, { passive: true }); }

  // pestañas (pasos, qué hacemos, aplicaciones, ejemplos): cada una enseña el panel de su aria-controls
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
  const conPanel = (e) => { const b = e.target.closest?.('[role=tab][aria-controls]'); return b; };
  document.addEventListener('click', (e) => {
    const b = conPanel(e); if (b) { elegir(b); return; }
    // «Anterior» y «Siguiente paso»
    const mover = e.target.closest?.('[data-paso]'); if (!mover) return;
    const pasos = $$('.me-pasos [role=tab]');
    const j = pasos.findIndex((x) => x.getAttribute('aria-selected') === 'true') + Number(mover.dataset.paso);
    if (pasos[j]) { elegir(pasos[j]); $('[data-paso="1"], a.btn', document.getElementById(pasos[j].getAttribute('aria-controls')))?.focus({ preventScroll: true }); }
  });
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
    if (tab) { elegir(document.getElementById(tab.closest('.grupo').getAttribute('aria-labelledby'))); elegir(tab); $('.cu-temas', ejemplos).scrollIntoView(); }
  }

  // pestañas de pantallas: cambia la imagen al pulsar
  $$('.pestanas').forEach((grupo) => {
    const pant = $('.pant', grupo.parentElement);
    const botones = $$('button', grupo);
    const elegir = (b) => {
      botones.forEach((x) => { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      const nueva = new Image();
      nueva.onload = () => { pant.src = b.dataset.img; pant.alt = b.dataset.alt || ''; };
      nueva.src = b.dataset.img;
    };
    botones.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
    grupo.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-selected') !== 'true') elegir(b); });
    grupo.addEventListener('keydown', (e) => {
      const i = botones.indexOf(document.activeElement); if (i < 0) return;
      const j = e.key === 'ArrowRight' ? (i + 1) % botones.length : e.key === 'ArrowLeft' ? (i - 1 + botones.length) % botones.length : -1;
      if (j >= 0) { e.preventDefault(); botones[j].focus(); elegir(botones[j]); }
    });
  });

  // los enlaces con data-interes dejan elegido el tema en el formulario
  const form = $('#form-contacto');
  $$('[data-interes]').forEach((a) => a.addEventListener('click', () => {
    const sel = form?.elements.interes; if (!sel) return;
    const op = [...sel.options].find((x) => x.text === a.dataset.interes); if (op) sel.value = op.value;
  }));
  // desde la página de Flow se llega con ?interes=flow: el formulario ya sale con «Flow» elegido
  if (form && new URLSearchParams(location.search).get('interes') === 'flow') {
    const op = [...form.elements.interes.options].find((x) => x.text.startsWith('Flow')); if (op) form.elements.interes.value = op.value;
  }

  // formulario: validación en texto, envío por Web3Forms; sin servicio, abre el correo del visitante
  if (form) {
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
      const f = form.elements;
      limpiar();
      const errores = [];
      if (!f.nombre.value.trim()) errores.push([f.nombre, 'Escribe tu nombre.']);
      if (!f.correo.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo.value.trim())) errores.push([f.correo, 'Escribe un correo como nombre@empresa.com.']);
      if (!f.mensaje.value.trim()) errores.push([f.mensaje, 'Cuéntanos en una o dos frases en qué podemos ayudarte.']);
      if (!f.privacidad.checked) errores.push([f.privacidad, 'Marca la casilla para que podamos responderte.']);
      if (errores.length) { errores.forEach(([c, t]) => marcar(c, t)); decir('Falta algo: revisa lo marcado.', 'error'); errores[0][0].focus(); return; }
      if (f.botcheck.checked) return;

      const datos = { nombre: f.nombre.value.trim(), empresa: f.empresa.value.trim(), correo: f.correo.value.trim(), telefono: f.telefono.value.trim(), interes: f.interes.value, mensaje: f.mensaje.value.trim() };
      const asunto = `Web · ${datos.interes} · ${datos.empresa || datos.nombre}`;
      if (!form.dataset.endpoint || !form.dataset.clave) {
        const cuerpo = `Nombre: ${datos.nombre}\nEmpresa: ${datos.empresa}\nCorreo: ${datos.correo}\nTeléfono: ${datos.telefono}\nLe interesa: ${datos.interes}\n\n${datos.mensaje}`;
        location.href = `mailto:hola@iharlabs.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
        decir('Se ha abierto tu correo con el mensaje escrito. Solo falta pulsar «Enviar».', 'ok');
        return;
      }
      const boton = $('button[type=submit]', form);
      boton.disabled = true; decir('Enviando…');
      try {
        const r = await fetch(form.dataset.endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: form.dataset.clave, subject: asunto, from_name: 'Web de Ihar Labs', replyto: datos.correo, ...datos }),
        });
        if (!r.ok) throw new Error(String(r.status));
        form.reset(); decir('Recibido. Te escribimos en un día laborable para quedar en una videollamada de 30 minutos.', 'ok');
      } catch {
        decir('No se ha podido enviar. Escríbenos a hola@iharlabs.com y te respondemos igual.', 'error');
      } finally { boton.disabled = false; }
    });
  }
})();
