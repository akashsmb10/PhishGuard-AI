# 🛡️ PhishGuard AI

### Robust Machine Learning System for Phishing URL Detection

PhishGuard AI is an end-to-end machine learning system that detects phishing URLs using **URL-only structural features**, a tuned **XGBoost classifier**, **SHAP explainability**, **cross-dataset robustness testing**, and a production-style **FastAPI + web frontend**.

## 🌐 Live Demo

**Web Application:**  
https://phishguard-ai-1-qej8.onrender.com

**FastAPI Documentation:**  
https://phishguard-ai-5j91.onrender.com/docs

**GitHub Repository:**  
https://github.com/akashsmb10/PhishGuard-AI

---

The project was designed not only to achieve high classification performance, but also to investigate an important real-world ML problem:

> **Does a model with excellent cross-validation performance actually generalize to URLs from different data sources?**

The answer led to the development of **PhishGuard V2**, a more robust multi-source phishing detection model.

---
## 🚀 Project Overview

Most phishing-detection projects stop after reporting high train/test accuracy.

PhishGuard AI goes further.

The complete workflow includes:

- Exploratory data analysis
- Custom URL feature engineering
- Baseline model comparison
- Domain-aware train/test splitting
- Grouped cross-validation
- XGBoost hyperparameter tuning
- Threshold optimization
- SHAP global and local explainability
- Independent-source stress testing
- Domain-shift analysis
- Multi-source model redesign
- HTTP/HTTPS robustness testing
- FastAPI inference API
- Interactive cybersecurity-style frontend

---

# 🎯 Problem Statement

Phishing websites attempt to imitate trusted websites to steal credentials, financial information, or other sensitive data.

A useful phishing detector should therefore:

1. Detect malicious URLs with high recall.
2. Avoid incorrectly flagging legitimate URLs.
3. Generalize beyond the dataset used for training.
4. Produce predictions quickly enough for real-time use.
5. Provide interpretable signals behind model behavior.

PhishGuard AI focuses on **URL-only detection**, meaning no webpage content needs to be downloaded before generating a prediction.

---

# 🧠 Key Idea

Instead of relying on webpage HTML, PhishGuard extracts **20 structural features directly from the URL**.

Examples include:

- URL length
- hostname length
- number of digits
- number of dots
- number of slashes
- number of hyphens
- HTTPS usage
- IP-address usage
- path depth
- query parameters
- suspicious keywords
- URL entropy

These features are passed to an XGBoost classifier that estimates the probability of a URL being legitimate or phishing.

---

# 📊 Datasets

The project uses multiple URL sources.

### 1. PhiUSIIL Phishing URL Dataset

Primary dataset used for initial model development.

- Total observations: **235,795**
- Features in original dataset: **55 predictors**
- Target convention used in this project:

```text
0 = Phishing
1 = Legitimate
```

Class distribution:

```text
Legitimate : 134,850 (~57.2%)
Phishing   : 100,945 (~42.8%)
```

### 2. PhishTank

Used as an additional source of verified phishing URLs for robustness evaluation and V2 development.

### 3. Tranco

Used as a source of legitimate domains for cross-dataset testing and V2 development.

---

# 🛠️ Custom Feature Engineering

For deployment, the model cannot depend on dataset-specific columns that are unavailable for a new URL.

Therefore, a custom URL feature extractor was developed.

The final model uses exactly **20 deployable URL-only features**:

| # | Feature |
|---|---|
| 1 | `custom_url_length` |
| 2 | `custom_num_digits` |
| 3 | `custom_num_letters` |
| 4 | `custom_num_dots` |
| 5 | `custom_num_hyphens` |
| 6 | `custom_num_underscores` |
| 7 | `custom_num_slashes` |
| 8 | `custom_num_question_marks` |
| 9 | `custom_num_equals` |
| 10 | `custom_num_ampersands` |
| 11 | `custom_num_at_symbols` |
| 12 | `custom_has_https` |
| 13 | `custom_is_ip_address` |
| 14 | `custom_hostname_length` |
| 15 | `custom_path_length` |
| 16 | `custom_query_length` |
| 17 | `custom_path_depth` |
| 18 | `custom_num_query_params` |
| 19 | `custom_suspicious_keyword_count` |
| 20 | `custom_url_entropy` |

The same feature-extraction logic is used during both training and application inference.

---

# 🧪 Validation Strategy

A simple random train/test split can produce overly optimistic results when similar domains appear in both training and test sets.

To reduce this risk, PhishGuard uses **domain-grouped validation**.

Domains belonging to the test split are prevented from appearing in the training split.

This resulted in:

```text
Training observations : ~189k
Test observations     : ~47k
Domain overlap        : 0
```

Grouped 5-fold cross-validation was also used during model comparison and tuning.

---

# 🤖 Baseline Model Comparison

Several classifiers were evaluated using the engineered URL features.

### Logistic Regression

Grouped evaluation:

```text
Accuracy          : ~99.38%
Phishing F1       : ~99.26%
ROC-AUC           : ~99.60%
```

### Decision Tree

```text
Accuracy          : ~99.44%
Phishing F1       : ~99.34%
```

### Random Forest

```text
Accuracy          : ~99.54%
Phishing F1       : ~99.46%
ROC-AUC           : ~99.69%
```

### XGBoost

XGBoost produced the strongest overall performance and was selected for further optimization.

Grouped cross-validation performance was approximately:

```text
Accuracy          : 99.56%
Phishing Precision: 99.91%
Phishing Recall   : 99.07%
Phishing F1       : 99.49%
ROC-AUC           : 99.79%
```

---

# ⚙️ XGBoost Hyperparameter Tuning

A two-stage tuning strategy was used.

### Stage 1

Randomized search:

```text
5 folds × 30 candidates = 150 model fits
```

### Stage 2

Focused search around the best-performing parameter region:

```text
5 folds × 40 candidates = 200 model fits
```

Final selected configuration:

```python
n_estimators = 450
max_depth = 4
learning_rate = 0.15
min_child_weight = 1
gamma = 0.25
subsample = 0.90
colsample_bytree = 0.60
reg_alpha = 0.05
reg_lambda = 0.75
```

Best grouped CV phishing F1:

```text
~0.9949
```

---

# 🎚️ Decision Threshold

The model predicts:

```text
P(legitimate)
```

Therefore:

```text
P(legitimate) < threshold  → phishing
P(legitimate) ≥ threshold  → legitimate
```

Threshold analysis showed different security trade-offs.

The application currently uses:

```text
Threshold = 0.70
```

This intentionally favors phishing detection while retaining strong precision.

---

# 🔍 SHAP Explainability

SHAP was used to analyze both global and individual model predictions.

Important global features included:

```text
custom_has_https
custom_num_slashes
custom_url_length
custom_path_length
custom_num_digits
custom_num_dots
custom_url_entropy
custom_hostname_length
```

SHAP analysis revealed an important modeling concern:

> HTTPS had become one of the strongest signals used by the model.

Since HTTPS alone does not guarantee that a website is legitimate, this suggested that the model might have learned dataset-specific shortcuts.

That observation motivated external validation.

---

# ⚠️ PhishGuard V1: External Robustness Failure

The initial model performed exceptionally well under grouped internal validation.

However, when evaluated using independently sourced PhishTank and Tranco observations, its behavior changed substantially.

### HTTPS Stress-Test Set

The test contained:

```text
5,000 phishing URLs
5,000 legitimate URLs
```

V1 results:

| Metric | V1 |
|---|---:|
| Accuracy | 55.06% |
| Phishing Recall | 98.94% |
| Phishing F1 | 68.77% |

Confusion matrix:

```text
[[4947,   53],
 [4441,  559]]
```

The model detected almost all phishing URLs but incorrectly flagged:

```text
4,441 / 5,000 legitimate URLs
```

as phishing.

This was a major generalization failure.

---

# 📉 Domain Shift Analysis

Instead of hiding the poor external result, the failure was investigated.

Legitimate PhiUSIIL URLs were compared against legitimate Tranco URLs.

Largest standardized shifts included:

| Feature | Internal Mean | External Mean | Standardized Shift |
|---|---:|---:|---:|
| Number of dots | 2.162 | 1.114 | 2.59 |
| Hostname length | 19.229 | 13.655 | 1.16 |
| URL length | 27.229 | 21.655 | 1.16 |
| Number of letters | 21.933 | 17.127 | 1.00 |
| Number of hyphens | 0.051 | 0.301 | 0.72 |
| URL entropy | 3.853 | 3.742 | 0.57 |

The analysis showed that legitimate URLs from different sources occupied noticeably different regions of feature space.

This demonstrated:

> **High within-dataset validation performance does not necessarily imply cross-dataset robustness.**

---

# 🚀 PhishGuard V2

PhishGuard V2 was developed specifically to address the domain-shift problem.

The development dataset was expanded using fresh samples from:

```text
PhiUSIIL
+
PhishTank phishing URLs
+
Tranco legitimate domains
```

The previously selected evaluation URLs were excluded from V2 training to prevent exact-sample leakage.

Fresh multi-source observations added:

```text
20,000 phishing
20,000 legitimate
```

Final V2 development dataset:

```text
275,795 observations
20 URL features
```

Legitimate Tranco examples included a mixture of HTTP and HTTPS URLs to reduce reliance on HTTPS as a shortcut.

---

# 🏆 PhishGuard V2 Results

## HTTPS Held-Out Evaluation

| Metric | Result |
|---|---:|
| Accuracy | **98.96%** |
| Phishing Precision | **99.59%** |
| Phishing Recall | **98.32%** |
| Phishing F1 | **98.95%** |

Confusion matrix:

```text
[[4916,   84],
 [  20, 4980]]
```

The most important improvement was the reduction in false phishing warnings:

```text
V1: 4,441
V2:    20
```

That is a reduction of more than **99%** in false warnings on this held-out HTTPS evaluation.

---

# 🔥 HTTP Robustness Stress Test

A second experiment converted the legitimate Tranco domains to HTTP to test whether the model was still overly dependent on HTTPS.

V1 had classified all HTTP legitimate observations as phishing.

V2 results:

| Metric | Result |
|---|---:|
| Accuracy | **89.53%** |
| Phishing Precision | **83.62%** |
| Phishing Recall | **98.32%** |
| Phishing F1 | **90.38%** |
| ROC-AUC | **98.62%** |

Confusion matrix:

```text
[[4916,   84],
 [ 963, 4037]]
```

V2 correctly recognized:

```text
4,037 / 5,000
```

legitimate HTTP observations.

HTTP false positives remain a known limitation.

---

# 📌 Important Evaluation Note

The original external samples remain **sample-disjoint** from V2 training.

However, PhishTank and Tranco are represented in both V2 development and evaluation through different observations.

Therefore, V2 results should be interpreted as:

> **held-out multi-source evaluation**

rather than a completely source-independent estimate of real-world production performance.

This distinction is intentionally documented to avoid overstating model performance.

---

# 🏗️ System Architecture

```text
                         ┌──────────────────────┐
                         │      User URL        │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   Web Frontend       │
                         │ HTML / CSS / JS      │
                         └──────────┬───────────┘
                                    │
                              POST /predict
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │      FastAPI         │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │    predictor.py      │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │feature_extraction.py │
                         │  20 URL Features     │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   XGBoost V2 Model   │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │Prediction + Risk     │
                         │Probabilities         │
                         └──────────────────────┘
```

---

# 🌐 Web Application

The frontend provides:

- URL security scanner
- phishing/legitimate prediction
- phishing probability
- legitimate probability
- visual phishing-risk bar
- model confidence
- security recommendation
- responsive cybersecurity-themed interface

Example prediction:

```text
URL:
https://google.com

Prediction:
Likely Legitimate

Phishing Probability:
2.79%

Legitimate Probability:
97.21%
```

---

# ⚡ REST API

PhishGuard exposes a FastAPI prediction endpoint.

### Endpoint

```http
POST /predict
```

### Request

```json
{
    "url": "https://google.com"
}
```

### Response

```json
{
    "url": "https://google.com",
    "prediction": "legitimate",
    "phishing_probability": 0.0279,
    "legitimate_probability": 0.9721,
    "threshold": 0.7
}
```

FastAPI automatically provides Swagger documentation at:

```text
/docs
```

---

# 💻 Tech Stack

### Machine Learning

- Python
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- SHAP

### Backend

- FastAPI
- Uvicorn
- Pydantic
- Joblib

### Frontend

- HTML5
- CSS3
- JavaScript

### Development

- Jupyter Notebook
- VS Code
- Git
- GitHub

---

# 📁 Project Structure

```text
PhishGuard-AI/
│
├── api/
│   ├── __init__.py
│   └── main.py
│
├── data/
│   ├── raw/
│   ├── processed/
│   └── external/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── models/
│   ├── phishguard_v2_xgboost.joblib
│   ├── feature_names.joblib
│   └── model_config.json
│
├── notebook/
│   ├── 01_data_understanding.ipynb
│   ├── 02_feature_engineering.ipynb
│   ├── 03_baseline_models.ipynb
│   ├── 04_xgboost_tuning.ipynb
│   ├── 05_threshold_optimization.ipynb
│   ├── 06_model_explainability.ipynb
│   ├── 07_external_validation.ipynb
│   ├── 08_domain_shift_analysis.ipynb
│   └── 09_robust_model_v2.ipynb
│
├── src/
│   ├── __init__.py
│   ├── feature_extraction.py
│   └── predictor.py
│
├── .gitignore
├── .python-version
├── requirements.txt
└── README.md
```

---

# 🧪 Notebook Workflow

The project follows a reproducible experimental progression.

### `01_data_understanding.ipynb`

- dataset inspection
- class distribution
- missing values
- feature types
- correlation analysis
- distribution analysis

### `02_feature_engineering.ipynb`

- deployment-compatible URL features
- entropy calculation
- suspicious keyword detection
- URL parsing
- feature validation

### `03_baseline_models.ipynb`

- Logistic Regression
- Decision Tree
- Random Forest
- XGBoost
- domain-grouped split
- grouped cross-validation

### `04_xgboost_tuning.ipynb`

- Stage-1 randomized search
- Stage-2 focused search
- regularization analysis
- final hyperparameter selection

### `05_threshold_optimization.ipynb`

- out-of-fold probabilities
- threshold sweep
- phishing precision/recall trade-offs
- deployment threshold analysis

### `06_model_explainability.ipynb`

- XGBoost feature importance
- SHAP global explanation
- SHAP beeswarm
- individual phishing explanation
- individual legitimate explanation

### `07_external_validation.ipynb`

- PhishTank phishing holdout
- Tranco legitimate holdout
- HTTPS test
- HTTP sensitivity test
- identification of V1 generalization failure

### `08_domain_shift_analysis.ipynb`

- internal vs external legitimate distributions
- standardized feature shift
- visualization of domain shift
- diagnosis of dataset-specific patterns

### `09_robust_model_v2.ipynb`

- multi-source data redesign
- leakage prevention
- V2 model training
- held-out evaluation
- HTTP robustness stress test
- final model selection

---

# ▶️ Run Locally

## 1. Clone the Repository

```bash
git clone https://github.com/akashsmb10/PhishGuard-AI.git
cd PhishGuard-AI
```

## 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

## 3. Install Dependencies

```bash
pip install -r requirements.txt
```

## 4. Start FastAPI

```bash
uvicorn api.main:app --reload
```

API:

```text
http://127.0.0.1:8000
```

Swagger:

```text
http://127.0.0.1:8000/docs
```

## 5. Start Frontend

Open another terminal:

```bash
python -m http.server 5500 -d frontend
```

Then open:

```text
http://127.0.0.1:5500
```

---

# 🔐 Security Design

PhishGuard deliberately performs **URL-only analysis**.

The prediction pipeline does not need to open the submitted webpage.

This avoids directly visiting potentially malicious pages during inference.

The system analyzes only the URL string supplied by the user.

---

# ⚠️ Limitations

PhishGuard AI is an ML-based risk assessment system and should not be treated as a guarantee that a website is safe.

Current limitations include:

- residual false positives on HTTP legitimate URLs
- sensitivity to future URL distribution changes
- URL-only analysis without webpage content
- no DNS reputation intelligence
- no domain-age information
- no certificate reputation analysis
- no browser behavior or JavaScript analysis
- performance can degrade when phishing strategies evolve

---

# 🔮 Future Improvements

Potential extensions include:

- domain reputation signals
- WHOIS/domain-age information
- SSL certificate analysis
- DNS-based features
- lexical deep-learning models
- character-level CNN/LSTM/Transformer models
- ensemble URL + webpage-content models
- adversarial phishing URL testing
- continuous drift monitoring
- browser extension integration
- real-time threat intelligence feeds

---

# 📚 Key Lessons

The most important lesson from this project was:

> **High accuracy is not enough.**

The first model achieved approximately 99% internal performance but failed badly when legitimate URL structure changed.

The project therefore evolved from optimizing benchmark performance to studying:

- data leakage
- distribution shift
- cross-dataset validation
- model shortcuts
- explainability
- robustness
- realistic deployment behavior

This V1 → diagnosis → V2 workflow is a central part of PhishGuard AI.

---

# 📈 Model Summary

```text
PhishGuard V1
    ↓
Excellent grouped internal validation
    ↓
External-source stress test
    ↓
Severe legitimate false positives
    ↓
SHAP + domain-shift diagnosis
    ↓
Multi-source dataset redesign
    ↓
PhishGuard V2
    ↓
98.96% HTTPS held-out accuracy
98.32% phishing recall
20 / 5000 legitimate HTTPS false warnings
    ↓
FastAPI + Web Application
```

---

# 👨‍💻 Author

**Akash Bailwad**

M.Sc. Mathematics & Scientific Computing  
National Institute of Technology Warangal

GitHub: **[@akashsmb10](https://github.com/akashsmb10)**

---

# ⚠️ Disclaimer

This project is intended for educational, research, and portfolio purposes.

PhishGuard AI provides machine-learning-based URL risk estimation and should not be used as the sole mechanism for determining whether a website is safe.

Never enter credentials, financial information, or sensitive information into an untrusted website solely because a machine-learning model labels its URL as legitimate.