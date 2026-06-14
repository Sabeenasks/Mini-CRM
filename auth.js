// ===============================
// SHOW / HIDE PASSWORD
// ===============================

document.addEventListener("DOMContentLoaded", () => {

  const toggleButtons =
    document.querySelectorAll(
      "[data-toggle-password]"
    );

  toggleButtons.forEach((button) => {

    button.addEventListener("click", () => {

      const inputId =
        button.getAttribute(
          "data-toggle-password"
        );

      const passwordInput =
        document.getElementById(
          inputId
        );

      if (!passwordInput) return;

      if (
        passwordInput.type ===
        "password"
      ) {

        passwordInput.type = "text";
        button.textContent = "Hide";

      } else {

        passwordInput.type = "password";
        button.textContent = "Show";

      }

    });

  });

});

// ===============================
// LOGIN
// ===============================

const loginForm =
  document.getElementById(
    "loginForm"
  );

if (loginForm) {

  loginForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      const email =
        document.getElementById(
          "loginEmail"
        ).value;

      const password =
        document.getElementById(
          "loginPassword"
        ).value;

      try {

        const response =
          await fetch(
            "http://localhost:5000/api/auth/login",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                email,
                password,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {

          alert(
            data.message ||
            "Login Failed"
          );

          return;
        }

        localStorage.setItem(
          "customercrm_user",
          JSON.stringify(data)
        );

        alert(
          "Login Successful"
        );

        window.location.href =
          "dashboard.html";

      } catch (error) {

        console.error(error);

        alert(
          "Unable to connect to server"
        );

      }

    }
  );

}

// ===============================
// REGISTER
// ===============================

const registerForm =
  document.getElementById(
    "registerForm"
  );

if (registerForm) {

  registerForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      const brand =
        document.getElementById(
          "brandName"
        ).value;

      const email =
        document.getElementById(
          "registerEmail"
        ).value;

      const password =
        document.getElementById(
          "registerPassword"
        ).value;

      try {

        const response =
          await fetch(
            "http://localhost:5000/api/auth/register",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                brand,
                email,
                password,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {

          alert(
            data.message ||
            "Registration Failed"
          );

          return;
        }

        alert(
          "Registration Successful"
        );

        window.location.href =
          "index.html";

      } catch (error) {

        console.error(error);

        alert(
          "Unable to connect to server"
        );

      }

    }
  );

}

// ===============================
// LOGOUT
// ===============================

function logout() {

  localStorage.removeItem(
    "customercrm_user"
  );

  window.location.href =
    "index.html";

}