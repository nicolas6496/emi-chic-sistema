(function(){
  const grid = document.getElementById("servicesGrid");
  const search = document.getElementById("searchService");
  const filter = document.getElementById("filterCat");

  function uniqueCats(services){ return Array.from(new Set(services.map(s=>s.categoria))).sort(); }

  function render(services){
    if(!grid) return;
    grid.innerHTML = "";
    services.forEach(s=>{
      const el = document.createElement("article");
      el.className = "card";
      el.innerHTML = `
        <div class="pill">${s.categoria}</div>
        <h3>${s.nombre}</h3>
        <p class="muted">${s.descripcion}</p>
        <p><strong>$${Number(s.precio).toFixed(2)}</strong> • <span class="muted">${s.duracion} min</span></p>
        <a class="btn btn--small" href="reservas.html">Agendar</a>
      `;
      grid.appendChild(el);
    });
  }

  function apply(){
    const q = (search?.value || "").toLowerCase().trim();
    const cat = filter?.value || "all";
    let services = Store.getServices();
    if(cat !== "all") services = services.filter(s=>s.categoria === cat);
    if(q) services = services.filter(s => (s.nombre+s.descripcion+s.categoria).toLowerCase().includes(q));
    render(services);
  }

  const services = Store.getServices();
  if(filter){
    filter.innerHTML = `<option value="all">Todas las categorías</option>` +
      uniqueCats(services).map(c => `<option value="${c}">${c}</option>`).join("");
  }

  search?.addEventListener("input", apply);
  filter?.addEventListener("change", apply);
  apply();
})();