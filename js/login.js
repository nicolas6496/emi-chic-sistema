document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const loginMsg  = document.getElementById('loginMsg');

  const USERS = [
    { usuario:'admin',    password:'1234', rol:'admin',    nombre:'Administradora' },
    { usuario:'estilista',password:'1234', rol:'estilista',nombre:'Estilista Demo'  },
    { usuario:'usuario',  password:'1234', rol:'usuario',  nombre:'Cliente Demo'   }
  ];

  if(loginForm){
    loginForm.addEventListener('submit', e=>{
      e.preventDefault();
      const usuario  = loginForm.usuario.value.trim();
      const password = loginForm.password.value.trim();
      const found    = USERS.find(u=>u.usuario===usuario && u.password===password);
      if(found){
        sessionStorage.setItem('emiUser', JSON.stringify({rol:found.rol, nombre:found.nombre}));
        const dest = {admin:'admin.html', estilista:'estilista.html', usuario:'usuario.html'}[found.rol];
        window.location.href = dest;
      } else {
        loginMsg.textContent = 'Usuario o contraseña incorrectos.';
      }
    });
  }
});
