"""
GramSehat AI Service - Flask microservice for Anthropic Claude API
Handles triage classification and outbreak detection
"""

import os
import json
import re
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import anthropic

load_dotenv()

app = Flask(__name__)
CORS(app)

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

TRIAGE_MODEL = "claude-sonnet-4-20250514"


def extract_json(text):
    """Extract JSON object from Claude response text."""
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{[\s\S]*\}", text)
        if match:
            return json.loads(match.group())
        raise ValueError("Could not parse JSON from AI response")


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "GramSehat AI Service"})


@app.route("/triage", methods=["POST"])
def triage():
    """
  Patient triage classification using Anthropic Claude API.
  """
    try:
        data = request.get_json()
        symptoms = data.get("symptoms", [])
        duration = data.get("duration", 1)
        age = data.get("age", 0)
        gender = data.get("gender", "unknown")
        spo2 = data.get("spo2", 97)
        hr = data.get("hr", 80)

        prompt = f"""You are GramSehat AI triage assistant.
Patient details:
- Symptoms: {', '.join(symptoms) if isinstance(symptoms, list) else symptoms}
- Duration: {duration} days  
- Age: {age}, Gender: {gender}
- SpO2: {spo2}%, Heart Rate: {hr} bpm

Classify as GREEN/YELLOW/RED and return JSON:
{{
  "triage": "GREEN|YELLOW|RED",
  "reason": "reason in Hindi",
  "action": "what ASHA should do",
  "possible_condition": "disease name"
}}"""

        message = client.messages.create(
            model=TRIAGE_MODEL,
            max_tokens=500,
            messages=[{"role": "user", "content": prompt}],
        )

        result = extract_json(message.content[0].text)
        return jsonify(result)

    except Exception as e:
        print(f"Triage error: {e}")
        return jsonify({
            "triage": "YELLOW",
            "reason": "AI सेवा अस्थायी रूप से अनुपलब्ध — सावधानी बरतें",
            "action": "नजदीकी PHC में जांच करवाएं",
            "possible_condition": "unknown",
            "error": str(e),
        }), 200


@app.route("/outbreak", methods=["POST"])
def outbreak():
    """
  Outbreak detection analysis for village patient clusters.
  """
    try:
        data = request.get_json()
        patient_list = data.get("patients", [])

        prompt = f"""Analyze these patient reports for outbreak:
{json.dumps(patient_list, indent=2, default=str)}
Return JSON: {{
  "outbreak_detected": boolean,
  "alert_level": "NONE|WATCH|WARNING|DANGER",
  "suspected_disease": "name",
  "recommendation": "action"
}}"""

        message = client.messages.create(
            model=TRIAGE_MODEL,
            max_tokens=500,
            messages=[{"role": "user", "content": prompt}],
        )

        result = extract_json(message.content[0].text)
        return jsonify(result)

    except Exception as e:
        print(f"Outbreak error: {e}")
        return jsonify({
            "outbreak_detected": False,
            "alert_level": "NONE",
            "suspected_disease": "",
            "recommendation": "Continue monitoring",
            "error": str(e),
        }), 200


if __name__ == "__main__":
    port = int(os.getenv("PORT", os.getenv("AI_PORT", 5001)))
    app.run(host="0.0.0.0", port=port, debug=False)
