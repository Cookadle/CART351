#https://flask.palletsprojects.com/en/stable/api/#flask.json.jsonify
#jsonify turn python dict in JSON 

#https://www.w3schools.com/python/module_os.asp + https://anomalse.github.io/CART351-Fall-2026/lectures/flask_four.html
#for import os and its many options (for you when you forget)

import os 
import random
#record when confession made
from datetime import datetime

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request
from pymongo import MongoClient

load_dotenv()                                  
client = MongoClient(os.getenv("MONGO_URI"))   
db = client["confession_oracle"]               
confessions = db["confessions"]

app = Flask(__name__)

#limit so nobody send giant essay 
MAX_LENGTH = 500

@app.route("/confess", methods=["POST"])
def confess():
    """Receive a confession from the browser, validate and save"""

    data = request.get_json()


    if not data or "text" not in data:
        return jsonify({"error": "No text received"}), 400

    text = data["text"].strip()
    if text == "":
        return jsonify({"error": "Confession is empty"}), 400

    if len(text) > MAX_LENGTH:
        return jsonify({"error": "Confession is too long"}), 400


    next_id = confessions.count_documents({}) + 1

    new_confession = {
        "id":next_id,
        "text": text,
        "timestamp": datetime.now().isoformat(), #date/time confess was submitted
        "times_given": 0, #counter 4 future oracle response
        "ratings": [], #list user accuracy ratings like 87% ou our ratings are real
        "metadata": data.get("metadata", {}),
    }

    confessions.insert_one(new_confession)

    return jsonify({"status": "saved", "id": new_confession["id"]}), 201

@app.route("/oracle", methods=["GET"])
def oracle():
    """Return a confession from saved data and increment amount of times it was given back."""

    saved_confessions = list(confessions.find({}, {"_id": 0}))

    if not saved_confessions:                                               
        return jsonify({"error": "No confessions yet"}), 404
    
    chosen = random.choice(saved_confessions)#chose random confession
    updated_times_given = chosen.get("times_given", 0) + 1 #become echoes times 

    confessions.update_one(
        {"id": chosen["id"]},
        {"$set": {"times_given": updated_times_given}},
    )

    chosen["times_given"] = updated_times_given
    return jsonify(chosen), 200



@app.route("/")
def index():
    return render_template("index.html")



if __name__ == "__main__":
    app.run(debug=True)