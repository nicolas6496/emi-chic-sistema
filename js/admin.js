(function(){

  // ── TABS ──────────────────────────────────────────────────────────────
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab)?.classList.add('active');
      if(btn.dataset.tab === 'dashboard') renderDashboard();
      if(btn.dataset.tab === 'reportes')  renderReportes();
      if(btn.dataset.tab === 'reservas')  renderBookings();
      if(btn.dataset.tab === 'servicios') renderServices();
    });
  });

  // ── DASHBOARD ─────────────────────────────────────────────────────────
  function renderDashboard(){
    const s = Store.getStats();

    // KPIs
    const kpi = document.getElementById('kpiGrid');
    if(kpi){
      kpi.innerHTML = `
        <div class="kpi"><div class="kpi__label">Ingresos totales</div><div class="kpi__value">$${s.totalIngresos.toFixed(2)}</div><div class="kpi__sub">Pagos confirmados</div></div>
        <div class="kpi"><div class="kpi__label">Por cobrar</div><div class="kpi__value" style="color:#c59e00">$${s.totalPendiente.toFixed(2)}</div><div class="kpi__sub">Pagos pendientes</div></div>
        <div class="kpi"><div class="kpi__label">Reservas</div><div class="kpi__value">${s.totalBookings}</div><div class="kpi__sub">Citas registradas</div></div>
        <div class="kpi"><div class="kpi__label">Servicios</div><div class="kpi__value">${s.totalServices}</div><div class="kpi__sub">Activos en catálogo</div></div>
      `;
    }

    // Bar chart por servicio
    const bc = document.getElementById('barChart');
    if(bc){
      const entries = Object.entries(s.ventasPorServicio).sort((a,b)=>b[1]-a[1]).slice(0,6);
      const maxVal = entries.reduce((m,[,v])=>Math.max(m,v),0)||1;
      bc.innerHTML = entries.map(([nombre, val])=>{
        const pct = Math.round((val/maxVal)*100);
        const short = nombre.length>12 ? nombre.slice(0,11)+'…' : nombre;
        return `<div class="bar-col">
          <div class="bar-val">$${val.toFixed(0)}</div>
          <div class="bar-fill" style="height:${pct}%"></div>
          <div class="bar-label">${short}</div>
        </div>`;
      }).join('');
      if(!entries.length) bc.innerHTML = '<p class="muted" style="font-size:13px">Sin datos de ventas aún.</p>';
    }

    // Donut métodos
    const donutSvg = document.getElementById('donutSvg');
    const donutLegend = document.getElementById('donutLegend');
    const donutTotal = document.getElementById('donutTotal');
    if(donutSvg){
      const entries = Object.entries(s.metodos);
      const total = entries.reduce((s,[,v])=>s+v,0)||1;
      const COLORS = ['#d49a9a','#8ec0c0','#f0c060','#a3c4a8','#c090c0'];
      let offset = 25; // start at top (25 = 25% circumference with r=15.9)
      const r = 15.9, cx=18, cy=18, circ = 2*Math.PI*r;
      let paths = '';
      entries.forEach(([label, val], i) => {
        const pct = val/total;
        const dash = pct * circ;
        paths += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COLORS[i%COLORS.length]}" stroke-width="3.5" stroke-dasharray="${dash} ${circ-dash}" stroke-dashoffset="${-offset*circ/100}"/>`;
        offset += pct*100;
      });
      donutSvg.innerHTML = paths;
      if(donutTotal) donutTotal.textContent = '$'+total.toFixed(0);
      if(donutLegend){
        donutLegend.innerHTML = entries.map(([label,val],i)=>`
          <div class="legend-row">
            <div class="legend-dot" style="background:${COLORS[i%COLORS.length]}"></div>
            <span style="flex:1;font-size:12px">${label}</span>
            <span style="font-size:12px;font-weight:600;color:var(--accent2)">$${val.toFixed(2)}</span>
            <span class="muted" style="font-size:11px">${Math.round(val/total*100)}%</span>
          </div>`).join('');
      }
    }

    // Stock alerts
    const sa = document.getElementById('stockAlerts');
    if(sa){
      if(!s.stockBajo.length){
        sa.innerHTML = '<p class="muted" style="font-size:13px">✅ Todo el inventario está en niveles correctos.</p>';
      } else {
        sa.innerHTML = s.stockBajo.map(i=>`
          <div class="item">
            <div class="item__left">
              <div class="item__title">${i.nombre}</div>
              <div class="item__meta"><span class="pill">${i.categoria}</span> Stock actual: <b>${i.stock}</b> · Mínimo: ${i.stockMin}</div>
            </div>
            <div class="item__right"><span class="badge-low">Stock bajo</span></div>
          </div>`).join('');
      }
    }
  }

  // ── SERVICIOS ─────────────────────────────────────────────────────────
  function renderServices(){
    const listS = document.getElementById('serviceAdminList');
    if(!listS) return;
    const services = Store.getServices();
    listS.innerHTML = services.length ? services.map(s=>`
      <div class="item">
        <div class="item__left">
          <div class="item__title">${s.nombre}</div>
          <div class="item__meta">
            <span class="pill">${s.categoria}</span>
            <span class="pill">$${Number(s.precio).toFixed(2)}</span>
            <span class="pill">${s.duracion} min</span>
          </div>
          <div class="item__meta">${s.descripcion}</div>
        </div>
        <div class="item__right">
          <button class="btn btn--ghost btn--small" data-del="${s.id}">Eliminar</button>
        </div>
      </div>`).join('') : '<p class="muted">Sin servicios.</p>';

    listS.querySelectorAll('[data-del]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        if(confirm('¿Eliminar este servicio?')){ Store.deleteService(btn.dataset.del); renderServices(); }
      });
    });
  }

  const serviceForm = document.getElementById('serviceForm');
  const serviceMsg  = document.getElementById('serviceMsg');
  serviceForm?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(serviceForm);
    Store.addService({
      id: crypto.randomUUID(),
      nombre:     fd.get('nombre'),
      categoria:  fd.get('categoria'),
      precio:     Number(fd.get('precio')),
      duracion:   Number(fd.get('duracion')),
      descripcion:fd.get('descripcion'),
    });
    if(serviceMsg) serviceMsg.textContent = '✅ Servicio guardado.';
    serviceForm.reset();
    renderServices();
  });

  // ── RESERVAS ──────────────────────────────────────────────────────────
  function renderBookings(){
    const listB = document.getElementById('bookingAdminList');
    if(!listB) return;
    const bookings = Store.getBookings();
    if(!bookings.length){
      listB.innerHTML = '<p class="muted">Sin reservas guardadas.</p>'; return;
    }
    listB.innerHTML = bookings.slice(0,30).map(b=>`
      <div class="item">
        <div class="item__left">
          <div class="item__title">${b.servicio}</div>
          <div class="item__meta"><span class="pill">${b.fecha}</span><span class="pill">${b.hora}</span></div>
          <div class="item__meta">${b.nombre} · ${b.telefono}</div>
          ${b.notas ? `<div class="item__meta">Notas: ${b.notas}</div>` : ''}
        </div>
        <div class="item__right muted" style="font-size:12px">${b.creado_en||''}</div>
      </div>`).join('');
  }

  document.getElementById('refreshBookings')?.addEventListener('click', renderBookings);
  document.getElementById('exportCSV')?.addEventListener('click', ()=>{
    _download(Store.exportBookingsCSV(), 'reservas_emichic.csv');
  });

  // ── REPORTES ──────────────────────────────────────────────────────────
  function renderReportes(){
    const s = Store.getStats();
    const payments = Store.getPayments();

    const rs = document.getElementById('reporteSummary');
    if(rs){
      const totalGeneral = s.totalIngresos + s.totalPendiente;
      const pctCobrado = totalGeneral ? Math.round(s.totalIngresos/totalGeneral*100) : 0;
      rs.innerHTML = `
        <div class="kpi"><div class="kpi__label">Ingresos confirmados</div><div class="kpi__value">$${s.totalIngresos.toFixed(2)}</div><div class="kpi__sub">${pctCobrado}% del total facturado</div></div>
        <div class="kpi"><div class="kpi__label">Pendiente cobro</div><div class="kpi__value" style="color:#c59e00">$${s.totalPendiente.toFixed(2)}</div><div class="kpi__sub">${100-pctCobrado}% por cobrar</div></div>
        <div class="kpi"><div class="kpi__label">Total facturado</div><div class="kpi__value">$${totalGeneral.toFixed(2)}</div><div class="kpi__sub">${s.totalPayments} transacciones</div></div>
      `;
    }

    const rServ = document.getElementById('reporteServicios');
    if(rServ){
      const totalV = Object.values(s.ventasPorServicio).reduce((a,b)=>a+b,0)||1;
      rServ.innerHTML = Object.entries(s.ventasPorServicio)
        .sort((a,b)=>b[1]-a[1])
        .map(([nombre,val])=>{
          const pct = Math.round(val/totalV*100);
          return `<div class="item">
            <div class="item__left" style="flex:1">
              <div class="item__title">${nombre}</div>
              <div style="margin-top:8px;background:#f5eded;border-radius:99px;height:8px;overflow:hidden">
                <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#d49a9a,#c28585);border-radius:99px;transition:width .5s"></div>
              </div>
            </div>
            <div class="item__right" style="text-align:right;min-width:80px">
              <strong style="color:var(--accent2)">$${val.toFixed(2)}</strong>
              <div class="muted" style="font-size:12px">${pct}%</div>
            </div>
          </div>`;
        }).join('') || '<p class="muted">Sin datos de ventas aún.</p>';
    }
  }

  document.getElementById('exportPayCSV')?.addEventListener('click', ()=>{
    _download(Store.exportPaymentsCSV(), 'pagos_emichic.csv');
  });
  document.getElementById('exportInvCSV')?.addEventListener('click', ()=>{
    _download(Store.exportInventoryCSV(), 'inventario_emichic.csv');
  });

  // ── LOGOUT ────────────────────────────────────────────────────────────
  document.getElementById('btnLogout')?.addEventListener('click', ()=>{
    sessionStorage.removeItem('emiUser');
    window.location.href = 'login.html';
  });

  // ── HELPER ────────────────────────────────────────────────────────────
  function _download(content, filename){
    const blob = new Blob([content], {type:'text/csv;charset=utf-8;'});
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  // ── INIT ──────────────────────────────────────────────────────────────
  renderDashboard();
  renderServices();
  renderBookings();

})();

// Logout
const btnLogout = document.getElementById('btnLogout');
if(btnLogout){
  btnLogout.addEventListener('click', ()=>{
    sessionStorage.removeItem('emiUser');
    window.location.href = 'login.html';
  });
}
