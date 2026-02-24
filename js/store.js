// ═══════════════════════════════════════════════════════
//  EMI CHIC — Store (localStorage, modo entrega)
// ═══════════════════════════════════════════════════════
const Store = (() => {
  const K_SERVICES   = "emichic_services_v1";
  const K_BOOKINGS   = "emichic_bookings_v1";
  const K_INVENTORY  = "emichic_inventory_v1";
  const K_PAYMENTS   = "emichic_payments_v1";
  const K_PROVIDERS  = "emichic_providers_v1";
  const K_HISTORY    = "emichic_history_v1";

  // ── DATOS POR DEFECTO ───────────────────────────────
  const defaultServices = [
    { id:"s1", nombre:"Manicura normal",        categoria:"Uñas",    precio:5.00,  duracion:40,  descripcion:"Limpieza, limado, cutícula y esmalte tradicional." },
    { id:"s2", nombre:"Semipermanente",         categoria:"Uñas",    precio:10.00, duracion:60,  descripcion:"Esmalte semipermanente con acabado brillante y duradero." },
    { id:"s3", nombre:"Pedicura",               categoria:"Uñas",    precio:8.00,  duracion:60,  descripcion:"Cuidado de pies, exfoliación y esmaltado." },
    { id:"s4", nombre:"Alisado",                categoria:"Cabello", precio:25.00, duracion:120, descripcion:"Alisado con productos profesionales." },
    { id:"s5", nombre:"Tratamiento capilar",    categoria:"Cabello", precio:15.00, duracion:60,  descripcion:"Hidratación y reparación para cabello maltratado." },
    { id:"s6", nombre:"Tinturado",              categoria:"Cabello", precio:20.00, duracion:120, descripcion:"Colorimetría y aplicación de tinte." },
    { id:"s7", nombre:"Corte de cabello",       categoria:"Cabello", precio:7.00,  duracion:45,  descripcion:"Corte según estilo deseado." }
  ];

  const defaultInventory = [
    { id:"i1", nombre:"Esmalte semipermanente", categoria:"Uñas",    stock:12, stockMin:5,  precio:3.50,  proveedor:"BeautyPro",  proveedorId:"pv1" },
    { id:"i2", nombre:"Acetona",               categoria:"Uñas",    stock:8,  stockMin:3,  precio:1.20,  proveedor:"BeautyPro",  proveedorId:"pv1" },
    { id:"i3", nombre:"Lima de uñas",          categoria:"Uñas",    stock:25, stockMin:10, precio:0.50,  proveedor:"BeautyPro",  proveedorId:"pv1" },
    { id:"i4", nombre:"Tinte capilar",         categoria:"Cabello", stock:3,  stockMin:4,  precio:8.00,  proveedor:"L'Oreal",    proveedorId:"pv2" },
    { id:"i5", nombre:"Shampoo profesional",   categoria:"Cabello", stock:6,  stockMin:3,  precio:12.00, proveedor:"L'Oreal",    proveedorId:"pv2" },
    { id:"i6", nombre:"Mascarilla capilar",    categoria:"Cabello", stock:4,  stockMin:2,  precio:9.50,  proveedor:"L'Oreal",    proveedorId:"pv2" },
    { id:"i7", nombre:"Gel fijador",           categoria:"Cabello", stock:7,  stockMin:3,  precio:5.00,  proveedor:"Kerastase",  proveedorId:"pv3" }
  ];

  const defaultProviders = [
    { id:"pv1", nombre:"BeautyPro",  contacto:"Juan Pérez",    telefono:"0991234567", email:"ventas@beautypro.com",  direccion:"Cdla. Kennedy, Guayaquil", categoria:"Uñas",    notas:"Proveedor principal de productos para uñas." },
    { id:"pv2", nombre:"L'Oreal",    contacto:"María Salazar", telefono:"0987654321", email:"distribuciones@loreal.com", direccion:"Norte de Guayaquil", categoria:"Cabello", notas:"Distribuidor autorizado L'Oreal Ecuador." },
    { id:"pv3", nombre:"Kerastase",  contacto:"Carlos Vera",   telefono:"0993456789", email:"kcventas@kerastase.ec", direccion:"Centro de Guayaquil",    categoria:"Cabello", notas:"Productos de alta gama capilares." }
  ];

  const defaultPayments = [
    { id:"p1", cliente:"Maria Lopez",   servicio:"Semipermanente",      monto:10.00, metodo:"Efectivo",      estado:"Pagado",    fecha:"2026-01-15", nota:"" },
    { id:"p2", cliente:"Ana Torres",    servicio:"Alisado",             monto:25.00, metodo:"Transferencia", estado:"Pagado",    fecha:"2026-01-16", nota:"" },
    { id:"p3", cliente:"Luisa Vera",    servicio:"Tinturado",           monto:20.00, metodo:"Efectivo",      estado:"Pendiente", fecha:"2026-01-20", nota:"Abono $10" },
    { id:"p4", cliente:"Carmen Ruiz",   servicio:"Pedicura",            monto:8.00,  metodo:"Efectivo",      estado:"Pagado",    fecha:"2026-02-01", nota:"" },
    { id:"p5", cliente:"Sofia Mendez",  servicio:"Tratamiento capilar", monto:15.00, metodo:"Transferencia", estado:"Pagado",    fecha:"2026-02-05", nota:"" },
    { id:"p6", cliente:"Patricia Lima", servicio:"Manicura normal",     monto:5.00,  metodo:"Efectivo",      estado:"Pagado",    fecha:"2026-02-10", nota:"" }
  ];

  const defaultHistory = [
    { id:"h1", clienteNombre:"Maria Lopez",   servicio:"Manicura normal",  fecha:"2025-12-10", estilista:"Estilista Demo", precio:5.00,  preferencias:"Esmalte rojo", notas:"Clienta habitual" },
    { id:"h2", clienteNombre:"Ana Torres",    servicio:"Alisado",          fecha:"2026-01-05", estilista:"Estilista Demo", precio:25.00, preferencias:"Keratina",     notas:"" },
    { id:"h3", clienteNombre:"Maria Lopez",   servicio:"Semipermanente",   fecha:"2026-01-15", estilista:"Estilista Demo", precio:10.00, preferencias:"Color nude",    notas:"Le gustó el resultado" },
    { id:"h4", clienteNombre:"Carmen Ruiz",   servicio:"Pedicura",         fecha:"2026-02-01", estilista:"Estilista Demo", precio:8.00,  preferencias:"",             notas:"" },
    { id:"h5", clienteNombre:"Sofia Mendez",  servicio:"Tratamiento capilar", fecha:"2026-02-05", estilista:"Estilista Demo", precio:15.00, preferencias:"Hidratación profunda", notas:"" }
  ];

  // ── HELPERS ─────────────────────────────────────────
  function _read(key, fallback){
    try{ const r=localStorage.getItem(key); return r?JSON.parse(r):fallback; }catch{ return fallback; }
  }
  function _write(key,val){ localStorage.setItem(key,JSON.stringify(val)); }

  function init(){
    if(!localStorage.getItem(K_SERVICES))  _write(K_SERVICES,  defaultServices);
    if(!localStorage.getItem(K_BOOKINGS))  _write(K_BOOKINGS,  []);
    if(!localStorage.getItem(K_INVENTORY)) _write(K_INVENTORY, defaultInventory);
    if(!localStorage.getItem(K_PAYMENTS))  _write(K_PAYMENTS,  defaultPayments);
    if(!localStorage.getItem(K_PROVIDERS)) _write(K_PROVIDERS, defaultProviders);
    if(!localStorage.getItem(K_HISTORY))   _write(K_HISTORY,   defaultHistory);
  }

  // ── SERVICIOS ───────────────────────────────────────
  function getServices(){ return _read(K_SERVICES, defaultServices); }
  function setServices(s){ _write(K_SERVICES,s); }
  function addService(s){ const a=getServices(); a.unshift(s); setServices(a); }
  function deleteService(id){ setServices(getServices().filter(x=>x.id!==id)); }

  // ── RESERVAS ────────────────────────────────────────
  function getBookings(){ return _read(K_BOOKINGS,[]); }
  function setBookings(b){ _write(K_BOOKINGS,b); }
  function addBooking(b){ const a=getBookings(); a.unshift(b); setBookings(a); }
  function clearBookings(){ setBookings([]); }
  function updateBookingStatus(id,estado){ setBookings(getBookings().map(x=>x.id===id?{...x,estado}:x)); }

  // ── INVENTARIO ──────────────────────────────────────
  function getInventory(){ return _read(K_INVENTORY, defaultInventory); }
  function setInventory(i){ _write(K_INVENTORY,i); }
  function addInventoryItem(i){ const a=getInventory(); a.unshift(i); setInventory(a); }
  function updateInventoryItem(id,changes){ setInventory(getInventory().map(x=>x.id===id?{...x,...changes}:x)); }
  function deleteInventoryItem(id){ setInventory(getInventory().filter(x=>x.id!==id)); }

  // ── PAGOS ───────────────────────────────────────────
  function getPayments(){ return _read(K_PAYMENTS, defaultPayments); }
  function setPayments(p){ _write(K_PAYMENTS,p); }
  function addPayment(p){ const a=getPayments(); a.unshift(p); setPayments(a); }
  function updatePaymentStatus(id,estado){ setPayments(getPayments().map(x=>x.id===id?{...x,estado}:x)); }
  function deletePayment(id){ setPayments(getPayments().filter(x=>x.id!==id)); }

  // ── PROVEEDORES ─────────────────────────────────────
  function getProviders(){ return _read(K_PROVIDERS, defaultProviders); }
  function setProviders(p){ _write(K_PROVIDERS,p); }
  function addProvider(p){ const a=getProviders(); a.unshift(p); setProviders(a); }
  function updateProvider(id,changes){ setProviders(getProviders().map(x=>x.id===id?{...x,...changes}:x)); }
  function deleteProvider(id){ setProviders(getProviders().filter(x=>x.id!==id)); }

  // ── HISTORIAL ────────────────────────────────────────
  function getHistory(){ return _read(K_HISTORY, defaultHistory); }
  function setHistory(h){ _write(K_HISTORY,h); }
  function addHistory(h){ const a=getHistory(); a.unshift(h); setHistory(a); }
  function getHistoryByClient(nombre){
    return getHistory().filter(h=>h.clienteNombre.toLowerCase()===nombre.toLowerCase());
  }

  // ── CSV EXPORTS ─────────────────────────────────────
  function _csv(rows,headers){
    return [headers.join(","),
      ...rows.map(r=>headers.map(k=>`"${String(r[k]??'').replace(/"/g,'""')}"`).join(","))
    ].join("\n");
  }
  function exportBookingsCSV(){ return _csv(getBookings(),["nombre","telefono","servicio","fecha","hora","estado","notas","creado_en"]); }
  function exportPaymentsCSV(){ return _csv(getPayments(),["cliente","servicio","monto","metodo","estado","fecha","nota"]); }
  function exportInventoryCSV(){ return _csv(getInventory(),["nombre","categoria","stock","stockMin","precio","proveedor"]); }
  function exportProvidersCSV(){ return _csv(getProviders(),["nombre","contacto","telefono","email","direccion","categoria","notas"]); }

  // ── STATS ───────────────────────────────────────────
  function getStats(){
    const bookings=getBookings(), payments=getPayments(), services=getServices(), inventory=getInventory();
    const totalIngresos=payments.filter(p=>p.estado==="Pagado").reduce((s,p)=>s+Number(p.monto),0);
    const totalPendiente=payments.filter(p=>p.estado==="Pendiente").reduce((s,p)=>s+Number(p.monto),0);
    const ventasPorServicio={};
    payments.forEach(p=>{ ventasPorServicio[p.servicio]=(ventasPorServicio[p.servicio]||0)+Number(p.monto); });
    const metodos={};
    payments.forEach(p=>{ metodos[p.metodo]=(metodos[p.metodo]||0)+Number(p.monto); });
    const stockBajo=inventory.filter(i=>Number(i.stock)<=Number(i.stockMin));
    return { totalIngresos, totalPendiente, ventasPorServicio, metodos, stockBajo,
      totalBookings:bookings.length, totalServices:services.length, totalPayments:payments.length };
  }

  init();
  return {
    getServices, addService, deleteService,
    getBookings, addBooking, clearBookings, updateBookingStatus,
    getInventory, addInventoryItem, updateInventoryItem, deleteInventoryItem,
    getPayments, addPayment, updatePaymentStatus, deletePayment,
    getProviders, addProvider, updateProvider, deleteProvider,
    getHistory, addHistory, getHistoryByClient,
    exportBookingsCSV, exportPaymentsCSV, exportInventoryCSV, exportProvidersCSV,
    getStats
  };
})();
