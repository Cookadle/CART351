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
        "ratings": [], #might not need it......
        "metadata": data.get("metadata", {}),
    }

    result = confessions.insert_one(new_confession)
#send string id back so will exclude own confession
    return jsonify({"status": "saved", "id": str(result.inserted_id)}), 201

@app.route("/oracle", methods=["GET"])
def oracle():
    """Return a confession from saved data and increment amount of times it was given back."""
    my_id = request.args.get("exclude")
    all_docs = list(confessions.find({}))
# skip user confession if we have id
    pool = []
    for doc in all_docs:
        if my_id and str(doc["_id"]) == my_id:
            continue
        pool.append(doc)

    if len(pool) == 0:
        return jsonify({"error": "No one else has confessed yet."}), 404

    chosen = random.choice(pool) # chose random confession
    new_times_given = chosen.get("times_given", 0) + 1

    confessions.update_one(
        {"_id": chosen["_id"]},
        {"$set": {"times_given": new_times_given}}
    )

    return jsonify({
        "id": str(chosen["_id"]),
        "text": chosen["text"],
        "times_given": new_times_given,
    }), 200

@app.route("/wall", methods=["GET"])
def wall():
   #get confessions for floating wall

    now = datetime.now()
    docs = confessions.find({}, {"text": 1, "times_given": 1, "timestamp": 1}).sort("timestamp", -1).limit(60)
    items = []
    for d in docs:
        age_hours = 0
        if "timestamp" in d:
            try:
                made_at = datetime.fromisoformat(d["timestamp"])
                diff = now - made_at
                age_hours = round(diff.total_seconds() / 3600, 1)
            except (KeyError, ValueError):
                age_hours = 0

        times = d.get("times_given", 0)#size
        items.append({
            "text": d["text"],
            "times_given": times,
            "age_hours": age_hours,
        })

    return jsonify(items), 200


@app.route("/")
def index():
    return render_template("index.html")



if __name__ == "__main__":
    app.run(debug=True)