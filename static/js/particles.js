const ParticleSystem = {
    symbols: ["0", "1", "X", "!", "#", "血", "ERROR", "VOID"],

    start() {
        this.container = document.getElementById("particles");
        if (!this.container) return;

        this.container.style.position = "fixed";
        this.container.style.inset = "0";
        this.container.style.overflow = "hidden";
        this.container.style.pointerEvents = "none";

        for (let i = 0; i < 35; i++) {
            this.createParticle();
        }
    },

    createParticle() {
        const particle = document.createElement("span");

        particle.textContent =
            this.symbols[Math.floor(Math.random() * this.symbols.length)];

        particle.style.position = "absolute";
        particle.style.left = Math.random() * 100 + "%";
        particle.style.top = Math.random() * 100 + "%";
        particle.style.color = "#8b0000";
        particle.style.opacity = Math.random() * 0.5 + 0.1;
        particle.style.fontSize = Math.random() * 12 + 10 + "px";
        particle.style.textShadow = "0 0 10px #ff0000";
        particle.style.animation =
            `particle-float ${Math.random() * 12 + 8}s linear infinite`;

        this.container.appendChild(particle);
    }
};

document.addEventListener("DOMContentLoaded", () => {
    ParticleSystem.start();
});
