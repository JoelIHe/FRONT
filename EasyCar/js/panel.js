document.addEventListener("DOMContentLoaded", () => {
  const userData = localStorage.getItem("usuario");
  const btnLogout = document.getElementById("btnLogout");
  const nombre = document.getElementById("nombreUsuario");

  if (!userData) {
    window.location.href = "login.html";
    return;
  }

  const user = JSON.parse(userData);

  // Si está en panel cliente, mostrar el nombre
  if (nombre) nombre.textContent = user.nombreCompleto;

  // Si intenta abrir un panel incorrecto, redirigir
  if (user.rol === "CLIENTE" && location.pathname.includes("admin.html")) {
    window.location.href = "cliente.html";
  }
  if (user.rol === "ADMIN" && location.pathname.includes("cliente.html")) {
    window.location.href = "admin.html";
  }

  // Cerrar sesión
  btnLogout.addEventListener("click", () => {
    localStorage.removeItem("usuario");
    window.location.href = "login.html";
  });
});
