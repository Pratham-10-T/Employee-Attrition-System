
import React, { useState } from "react";
import axios from "axios";
import styles from "./employeeAttrition.module.css";

function EmployeeAttritionInput() {
  const [inputData, setInputData] = useState({
    satisfaction_level: "",
    last_evaluation: "",
    number_project: "",
    average_montly_hours: "",
    time_spend_company: "",
    Work_accident: false,
    promotion_last_5years: false,
    Department: "sales",
    salary: "low",
  });

  const [result, setResult] = useState(null);
  const [probability, setProbability] = useState(null);


  const handleInputChange = (e) => {
    setInputData({ ...inputData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (e) => {
    setInputData({ ...inputData, [e.target.name]: e.target.checked });
  };

  const predictAttrition = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        satisfaction_level: parseFloat(inputData.satisfaction_level) || 0,
        last_evaluation: parseFloat(inputData.last_evaluation) || 0,
        number_project: parseInt(inputData.number_project) || 0,
        average_montly_hours: parseInt(inputData.average_montly_hours) || 0,
        time_spend_company: parseInt(inputData.time_spend_company) || 0,
        Work_accident: inputData.Work_accident,
        promotion_last_5years: inputData.promotion_last_5years,
        Department: inputData.Department,
        salary: inputData.salary,
      };

      console.log("Sending payload:", payload);

      const response = await axios.post(
        "http://localhost:8000/api/predict_attrition/",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      setResult(response.data.prediction);
      setProbability(response.data.probability);
    } catch (error) {
      console.error(
        "Error predicting attrition:",
        error.response?.data || error
      );
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Employee Attrition Prediction</h1>
      <div className={styles.flexcontainer}>
        <div className={styles.item}>
          <form className={styles.form}>
            <div>
              <label>Satisfaction Score (0.0 - 1.0):</label>
              <input
                type="number"
                step="0.01"
                name="satisfaction_level"
                value={inputData.satisfaction_level}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label>Last Evaluation  (0.0 - 1.0):</label>
              <input
                type="number"
                step="0.01"
                name="last_evaluation"
                value={inputData.last_evaluation}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label>Number of Projects:</label>
              <input
                type="number"
                name="number_project"
                value={inputData.number_project}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label>Average Monthly Hours:</label>
              <input
                type="number"
                name="average_montly_hours"
                value={inputData.average_montly_hours}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label>Time Spent in Company (years):</label>
              <input
                type="number"
                name="time_spend_company"
                value={inputData.time_spend_company}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label>Work Accident?</label>
              <input
                type="checkbox"
                name="Work_accident"
                checked={inputData.Work_accident}
                onChange={handleCheckboxChange}
              />
            </div>
            <div>
              <label>Promotion in Last 5 Years?</label>
              <input
                type="checkbox"
                name="promotion_last_5years"
                checked={inputData.promotion_last_5years}
                onChange={handleCheckboxChange}
              />
            </div>
            <div>
              <label>Department:</label>
              <select
                name="Department"
                value={inputData.Department}
                onChange={handleInputChange}
              >
                <option value="sales">Sales</option>
                <option value="technical">Technical</option>
                <option value="support">Support</option>
                <option value="IT">IT</option>
                <option value="product_mng">Product Management</option>
                <option value="marketing">Marketing</option>
                <option value="RandD">R&D</option>
                <option value="accounting">Accounting</option>
                <option value="hr">HR</option>
                <option value="management">Management</option>
              </select>
            </div>
            <div>
              <label>Salary:</label>
              <select
                name="salary"
                value={inputData.salary}
                onChange={handleInputChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <button onClick={predictAttrition}>Predict Attrition</button>
          </form>
        </div>
        <div className={styles.item2}>
          <h2>Result:</h2>
          {result !== null ? (
            <p
            > <strong>
                {result ? "Attrition: Yes" : "Attrition: No"}<br></br>
              </strong>
              {result
                ? "Employee is likely to leave."
                : "Employee is not likely to leave."}
              <br />
              Probability (Chances of leaving): {probability !== undefined ? (probability * 100).toFixed(2) + "%" : "N/A"}

            </p>

          ) : (
            <p className={styles.neutralText}>Result will be shown here...</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployeeAttritionInput;
