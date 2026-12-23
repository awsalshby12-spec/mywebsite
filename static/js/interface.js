const Interface = {
    messages: [
        "INITIALIZING DARK BLOOD...",
        "CONNECTING TO VISUAL SYSTEM...",
        "SCANNING ENVIRONMENT...",
        "UNKNOWN SIGNAL DETECTED",
        "EYE TRACKING ENABLED",
        "SYSTEM STATUS: ONLINE",
        "YOU ARE BEING WATCHED."
    ],

    start() {
        this.output = document.getElementById("terminal-output");
        this.button = document.getElementById("enter-button");

        this.startTerminal();
        this.setupButton();
    },

    startTerminal() {
        if (!this.output) return;

        let index = 0;

        this.output.textContent = this.messages[0];

        setInterval(() => {
            index = (index + 1) % this.messages.length;

            this.output.textContent = "> " + this.messages[index];
        }, 2500);
    },

    setupButton() {
        if (!this.button) return;

        this.button.addEventListener("click", () => {
            this.button.disabled = true;
            this.button.querySelector("span").textContent =
                "ACCESSING SYSTEM...";

            document.body.classList.add("glitch-active");

            setTimeout(() => {
                window.location.href = "/enter";
            }, 900);
        });
    }
};

document.addEventListener("DOMContentLoaded", () => {
    Interface.start();
});
