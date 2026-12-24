from flask import Flask, send_from_directory
import os
import threading
import bot

app = Flask(__name__)

@app.route("/")
def home():
    return send_from_directory("public", "index.html")

@app.route("/<path:filename>")
def files(filename):
    return send_from_directory(".", filename)

@app.route("/enter")
def enter():
    return """
    <html>
    <body style="background:#030000;color:#ff0000;
    font-family:Arial;text-align:center;padding-top:30vh">
    <h1>WELCOME TO DARK BLOOD</h1>
    <p>THE DARKNESS HAS BEGUN</p>
    <a href="/" style="color:white">BACK</a>
    </body>
    </html>
    """

threading.Thread(target=bot.bot.run, args=(bot.TOKEN,), daemon=True).start()
