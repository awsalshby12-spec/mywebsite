from flask import Flask, render_template

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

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

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
