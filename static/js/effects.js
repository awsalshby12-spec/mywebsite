const Effects = {
    start() {
        this.glitchLoop();
        this.randomFlash();
        this.randomCorruption();
    },

    glitchLoop() {
        setInterval(() => {
            document.body.classList.add("glitch-active");

            setTimeout(() => {
                document.body.classList.remove("glitch-active");
            }, 180);
        }, 6500);
    },

    randomFlash() {
        setInterval(() => {
            const flash = document.createElement("div");
            flash.className = "screen-flash";
            document.body.appendChild(flash);

            setTimeout(() => flash.remove(), 250);
        }, 9000);
    },

    randomCorruption() {
        setInterval(() => {
            const title = document.querySelector(".glitch-title");
            if (!title) return;

            title.classList.add("signal-error");

            setTimeout(() => {
                title.classList.remove("signal-error");
            }, 400);
        }, 11000);
    }
};

document.addEventListener("DOMContentLoaded", () => {
    Effects.start();
});
