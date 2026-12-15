
document.addEventListener("DOMContentLoaded", () => {

    // Switch between Login, Signup and Forgot Password
    const views = document.querySelectorAll(".auth-view");

    document.querySelectorAll("[data-view]").forEach(button => {
        button.addEventListener("click", () => {
            const target = button.dataset.view;

            views.forEach(view => view.classList.remove("active"));

            const selectedView = document.getElementById(target + "View");

            if (selectedView) {
                selectedView.classList.add("active");
            }
        });
    });

    // Show / Hide password
    document.querySelectorAll("[data-toggle]").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById(button.dataset.toggle);

            if (!input) return;

            input.type = input.type === "password" ? "text" : "password";
            button.textContent = input.type === "password" ? "Show" : "Hide";
        });
    });

    // Login form
    const loginForm = document.getElementById("loginForm");

    loginForm.addEventListener("submit", event => {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        if (!email || !password) {
            message.textContent = "Please enter your email and password.";
            return;
        }

        // Temporary demo login
        localStorage.setItem(
            "classhub_demo_name",
            email.split("@")[0]
        );

        localStorage.setItem("classhub_demo_role", "student");
        localStorage.setItem("classhub_logged_in", "true");

        window.location.href = "dashboard.html";
    });

    // Signup form - temporary placeholder
    const signupForm = document.getElementById("signupForm");

    signupForm.addEventListener("submit", event => {
        event.preventDefault();

        const message = document.getElementById("signupMessage");

        message.textContent =
            "Account creation will be available after authentication is connected.";
    });

    // Forgot password - temporary placeholder
    const forgotForm = document.getElementById("forgotForm");

    forgotForm.addEventListener("submit", event => {
        event.preventDefault();

        const message = document.getElementById("forgotMessage");

        message.textContent =
            "Password reset will be available after authentication is connected.";
    });

});
