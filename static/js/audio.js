const AudioSystem = {
    context: null,
    enabled: false,

    start() {
        const button = document.createElement("button");

        button.id = "sound-toggle";
        button.textContent = "SOUND: OFF";

        button.style.cssText = `
            position: fixed;
            bottom: 55px;
            right: 15px;
            z-index: 9999;
            background: #120000;
            color: #ff3030;
            border: 1px solid #8b0000;
            padding: 10px 14px;
            font-family: monospace;
        `;

        document.body.appendChild(button);

        button.addEventListener("click", () => {
            this.enabled = !this.enabled;
            button.textContent =
                this.enabled ? "SOUND: ON" : "SOUND: OFF";

            if (this.enabled) {
                this.playTone(110, 0.12);
            }
        });
    },

    playTone(frequency, duration) {
        if (!this.enabled) return;

        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        if (!this.context) {
            this.context = new AudioContext();
        }

        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.04, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            this.context.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(this.context.destination);

        oscillator.start();
        oscillator.stop(this.context.currentTime + duration);
    }
};

document.addEventListener("DOMContentLoaded", () => {
    AudioSystem.start();
});
