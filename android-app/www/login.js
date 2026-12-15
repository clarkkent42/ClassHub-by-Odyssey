
const views = document.querySelectorAll(".auth-view");

function showView(viewName) {
    views.forEach(view => {
        view.classList.toggle(
            "active",
            view.id === `${viewName}View`
        );
    });

    document.querySelectorAll(".form-message").forEach(message => {
        message.textContent = "";
        message.className = "form-message";
    });
}

// Switch between login, signup and forgot password
document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
        showView(button.dataset.view);
    });
});

// Password visibility
document.querySelectorAll("[data-toggle]").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.toggle);

        const isPassword = input.type === "password";

        input.type = isPassword ? "text" : "password";
        button.textContent = isPassword ? "Hide" : "Show";
        button.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );
    });
});

// Temporary form handling until Clerk is connected
function handleDemoForm(formId, messageId, message) {
    const form = document.getElementById(formId);
    const output = document.getElementById(messageId);

    form.addEventListener("submit", event => {
        event.preventDefault();

        output.textContent = message;
        output.className = "form-message error";
    });
}

handleDemoForm(
    "loginForm",
    "loginMessage",
    "Authentication is not connected yet. We'll set up your account securely next."
);

handleDemoForm(
    "signupForm",
    "signupMessage",
    "Account creation will be available once authentication is connected."
);

handleDemoForm(
    "forgotForm",
    "forgotMessage",
    "Password reset will be available once authentication is connected."
);
