(function(){
  const r = document.getElementById("reviews");
  if(r){
    const reviews = [
      {name:"María", text:"Excelente atención, muy cuidadosa con la higiene y el detalle."},
      {name:"Andrea", text:"Me encantó el semipermanente, quedó hermoso y duró bastante."},
      {name:"Sofía", text:"Buen trato y precios accesibles. Recomendado."},
    ];
    reviews.forEach(x=>{
      const box = document.createElement("div");
      box.className = "review";
      box.innerHTML = `<strong>${x.name}</strong><p>${x.text}</p>`;
      r.appendChild(box);
    });
  }
})();