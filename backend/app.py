from flask import Flask, request, jsonify
import joblib
import numpy as np
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.models import Sequential  

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# model = joblib.load("model/employee_attrition_model (1).joblib")
# model = joblib.load("model/employee_attrition_nn.joblib")
model = load_model("model/employee_attrition_nnm (1).keras")

scaler = joblib.load("model/model_scaler (1).joblib") 
print("Model loaded:", type(model))
print("Scaler loaded:", scaler)

department_columns = ["IT","RandD","accounting","hr","management",
                      "marketing","product_mng","sales","support"]  # 9
salary_columns = ["low","medium"] 

@app.route("/api/predict_attrition/", methods=["POST", "OPTIONS"])
def predict_attrition():
    if request.method == "OPTIONS":
        return jsonify({"status": "OK"}), 200

    try:
        data = request.json
        print("Received data:", data)

        numeric_features = [
            float(data.get("satisfaction_level", 0)),
            float(data.get("last_evaluation", 0)),
            int(data.get("number_project", 0)),
            int(data.get("average_montly_hours", 0)),
            int(data.get("time_spend_company", 0)),
            int(data.get("Work_accident", 0)),
            int(data.get("promotion_last_5years", 0))
        ]

        dept_features = [1 if data.get("Department") == dept else 0 for dept in department_columns]
        salary_features = [1 if data.get("salary") == sal else 0 for sal in salary_columns]

        input_features = np.array([numeric_features + dept_features + salary_features])
        print("All features before scaling:", input_features)

        scaled_features = scaler.transform(input_features)
        print("Scaled features:", scaled_features)
        if isinstance(model, Sequential):
            raw_pred = model.predict(scaled_features)
            prediction_prob = float(raw_pred[0][0])    
            prediction = int(prediction_prob >= 0.5)   
        else:
            prediction = model.predict(scaled_features)[0]
            prediction_prob = model.predict_proba(scaled_features)[0, 1]

        return jsonify({
            "prediction": bool(prediction),
            "probability": round(float(prediction_prob), 4)
        })

    except Exception as e:
        print("Error:", str(e))
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
