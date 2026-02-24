(function(){
  const toggle = document.getElementById("navToggle");
  const nav = document.querySelector(".nav");
  if(toggle && nav){
    toggle.addEventListener("click", ()=> nav.classList.toggle("is-open"));
  }
  function makeWhatsLink(msg){
    const num = (window.APP_CONFIG?.whatsappNumber || "").replace(/\D/g,"");
    const text = encodeURIComponent(msg);
    return num ? `https://wa.me/${num}?text=${text}` : "#";
  }
  const w1 = document.getElementById("whatsBtn");
  const w2 = document.getElementById("whatsBtn2");
  if(w1) w1.href = makeWhatsLink("Hola, quiero información sobre servicios en EMI CHIC.");
  if(w2) w2.href = makeWhatsLink("Hola, quiero confirmar mi reserva en EMI CHIC.");
  const contactForm = document.getElementById("contactForm");
  const contactMsg = document.getElementById("contactMsg");
  if(contactForm){
    contactForm.addEventListener("submit", (e)=>{
      e.preventDefault();
      if(contactMsg) contactMsg.textContent = "✅ Mensaje listo. (Modo demo: sin backend)";
      contactForm.reset();
    });
  }
})();