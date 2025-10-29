document.addEventListener("DOMContentLoaded", () => {
  const frm = document.getElementById("frmLogin");
  const email = document.getElementById("txtEmail");
  const clave = document.getElementById("txtClave");
  const btn = document.getElementById("btnLogin");
  const msg = document.getElementById("msg");
  const recordar = document.getElementById("chkRecordar");

  // Recupera email guardado si existía
  const saved = localStorage.getItem("ec_saved_email");
  if (saved) {
    email.value = saved;
    recordar.checked = true;
  }

  frm.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    msg.className = "";

    // Validaciones locales
    const emailOk = email.value.trim().length >= 3; // acepta usuario o correo

    const passOk = (clave.value.trim().length >= 4);

    if (!emailOk || !passOk) {
      msg.textContent = "⚠️ Corrige los campos marcados.";
      msg.className = "err";
      email.classList.toggle("is-invalid", !emailOk);
      clave.classList.toggle("is-invalid", !passOk);
      return;
    }

    // Guardar / limpiar email recordado
    if (recordar.checked) localStorage.setItem("ec_saved_email", email.value.trim());
    else localStorage.removeItem("ec_saved_email");

    // Llamada al servicio
    btn.disabled = true;
    btn.innerText = "Conectando...";
    msg.textContent = "";

    try {
      const soapBody = `
        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
          <soap:Body>
            <Login xmlns="http://tempuri.org/">
              <usuarioOCorreo>${email.value.trim()}</usuarioOCorreo>
              <clave>${clave.value.trim()}</clave>
            </Login>
          </soap:Body>
        </soap:Envelope>`;

      const response = await fetch("http://easycar.tryasp.net/UsuarioService.asmx", {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          "SOAPAction": "http://tempuri.org/Login"
        },
        body: soapBody
      });

      const text = await response.text();
      const parser = new DOMParser();
      const xml = parser.parseFromString(text, "text/xml");

      const userNode = xml.getElementsByTagName("LoginResult")[0];

      if (!userNode) {
        msg.textContent = "❌ Usuario o contraseña incorrectos.";
        msg.className = "err";
        btn.disabled = false;
        btn.innerText = "Iniciar sesión";
        return;
      }

      const user = {
        id: userNode.getElementsByTagName("IdUsuario")[0]?.textContent,
        nombreUsuario: userNode.getElementsByTagName("NombreUsuario")[0]?.textContent,
        nombreCompleto: userNode.getElementsByTagName("NombreCompleto")[0]?.textContent,
        email: userNode.getElementsByTagName("Email")[0]?.textContent,
        rol: userNode.getElementsByTagName("Rol")[0]?.textContent
      };

      // Guardar sesión
      localStorage.setItem("usuario", JSON.stringify(user));
      msg.textContent = `✅ Bienvenido, ${user.nombreCompleto}`;
      msg.className = "ok";

      setTimeout(() => {
        const params = new URLSearchParams(location.search);
        const back = params.get("return");

        if (back) {
            window.location.href = back;  // vuelve a la página anterior (por ej. catálogo)
        } else if (user.rol === "ADMIN") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "cliente.html";
        }
        }, 800);


    } catch (error) {
      console.error("Error:", error);
      msg.textContent = "❌ Error al conectar con el servidor.";
      msg.className = "err";
    } finally {
      btn.disabled = false;
      btn.innerText = "Iniciar sesión";
    }
  });
});
