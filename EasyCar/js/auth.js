// js/auth.js
function renderNavbarUserArea() {
  const area = document.getElementById("navUserArea");
  if (!area) return;

  const raw = localStorage.getItem("usuario");
  if (!raw) return; // deja los botones "Iniciar sesión / Registrarse"

  const user = JSON.parse(raw);
  // Reemplazamos botones por dropdown con nombre y salir
  area.insertAdjacentHTML("beforeend", `
    <li class="nav-item dropdown ms-3">
      <a class="nav-link dropdown-toggle text-light" href="#" role="button" data-bs-toggle="dropdown">
        ${user.nombreCompleto || user.nombreUsuario}
      </a>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><a class="dropdown-item" href="${location.pathname.includes('/views/') ? '' : 'views/'}${user.rol === 'ADMIN' ? 'admin.html' : 'cliente.html'}">Mi panel</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" id="navLogout" href="#">Cerrar sesión</a></li>
      </ul>
    </li>
  `);

  // Ocultar los botones de login/registro (si estaban)
  [...area.querySelectorAll('a[href$="login.html"], a[href$="registrarse.html"]')].forEach(a => {
    a.closest("li").style.display = "none";
  });

  // Logout
  const btnLogout = document.getElementById("navLogout");
  if (btnLogout) {
    btnLogout.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("usuario");
      // Vuelve a la página pública
      window.location.href = location.pathname.includes('/views/') ? '../index.html' : 'index.html';
    });
  }
}

// Forzar login al reservar
function requireLoginForReserve() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-reservar");
    if (!btn) return;

    e.preventDefault();

    const logged = !!localStorage.getItem("usuario");
    // Guardamos retorno (volver al catálogo después de login)
    const returnUrl = location.pathname + location.search + location.hash;

    if (!logged) {
      const base = location.pathname.includes('/views/') ? 'login.html' : 'views/login.html';
      window.location.href = `${base}?return=${encodeURIComponent(returnUrl)}`;
      return;
    }

    // Si ya está logueado, aquí harías la reserva (próximo paso)
    const id = btn.getAttribute("data-id") || "";
    alert(`🔒 (Demo) Reservar vehículo ID: ${id}\nEn el siguiente paso conectamos a tu WS de reservas.`);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderNavbarUserArea();
  requireLoginForReserve();
});
