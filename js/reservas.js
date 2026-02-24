(function(){
  const sel = document.getElementById("bookingService");
  const form = document.getElementById("bookingForm");
  const msg = document.getElementById("bookingMsg");
  const list = document.getElementById("bookingsList");
  const clearBtn = document.getElementById("clearBookings");
  const dateEl = document.getElementById("bookingDate");

  function fillServices(){
    if(!sel) return;
    const services = Store.getServices();
    sel.innerHTML = services.map(s=> `<option value="${s.nombre}">${s.nombre} — $${Number(s.precio).toFixed(2)}</option>`).join("");
  }

  function renderBookings(){
    if(!list) return;
    const bookings = Store.getBookings();
    if(!bookings.length){
      list.innerHTML = `<p class="muted">Sin reservas todavía.</p>`;
      return;
    }
    list.innerHTML = "";
    bookings.slice(0, 20).forEach(b=>{
      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML = `
        <div class="item__left">
          <div class="item__title">${b.servicio}</div>
          <div class="item__meta">
            <span class="pill">${b.fecha}</span>
            <span class="pill">${b.hora}</span>
          </div>
          <div class="item__meta">${b.nombre} • ${b.telefono}</div>
          ${b.notas ? `<div class="item__meta">Notas: ${b.notas}</div>` : ""}
        </div>
        <div class="item__right muted">${b.creado_en}</div>
      `;
      list.appendChild(el);
    });
  }

  function todayISO(){
    const d = new Date();
    const pad = (n)=> String(n).padStart(2,"0");
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
  if(dateEl){
    dateEl.min = todayISO();
    dateEl.value = todayISO();
  }

  fillServices();
  renderBookings();

  form?.addEventListener("submit", (e)=>{
    e.preventDefault();
    const fd = new FormData(form);
    const booking = {
      nombre: fd.get("nombre"),
      telefono: fd.get("telefono"),
      servicio: fd.get("servicio"),
      fecha: fd.get("fecha"),
      hora: fd.get("hora"),
      notas: fd.get("notas") || "",
      creado_en: new Date().toLocaleString()
    };
    Store.addBooking(booking);
    if(msg) msg.textContent = "✅ Reserva guardada (modo demo).";
    form.reset();
    fillServices();
    renderBookings();
  });

  clearBtn?.addEventListener("click", ()=>{
    if(confirm("¿Borrar todas las reservas?")){
      Store.clearBookings();
      renderBookings();
    }
  });
})();