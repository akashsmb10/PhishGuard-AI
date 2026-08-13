# PhishGuard AI

AI-powered phishing URL detection system built with **XGBoost, FastAPI, SHAP explainability, and multi-source robustness testing**.

PhishGuard AI analyzes URL structure using 20 engineered security features and predicts whether a URL is likely to be **phishing** or **legitimate**.

---

## Project Highlights

- URL-only phishing detection
- 20 handcrafted URL security features
- XGBoost classification model
- FastAPI prediction backend
- SHAP-based explainability
- Domain-aware validation
- External validation using PhishTank and Tranco
- Domain-shift analysis
- Multi-source robust V2 model
- Polished web interface
- Probability-based risk scoring

---

## Why This Project Is Different

The first model achieved very strong internal validation performance, but independent validation revealed a severe generalization problem.

### PhishGuard V1

Internal grouped validation:

- Phishing F1: ~99.5%
- ROC-AUC: ~99.8%

However, on independently sourced legitimate URLs, V1 generated a very high number of false phishing warnings.

HTTPS external evaluation:

- Accuracy: 55.06%
- Phishing F1: 68.77%
- Legitimate URLs falsely flagged: 4,441 / 5,000

This showed that strong within-dataset metrics did not guarantee cross-dataset robustness.

---

## Domain Shift Investigation

A dedicated domain-shift analysis revealed meaningful differences between legitimate URLs in the training dataset and Tranco legitimate domains.

Major shifted features included:

- number of dots
- hostname length
- URL length
- number of alphabetic characters
- URL entropy
- hyphen count

SHAP analysis also showed that HTTPS and URL structure had become highly influential features.

These findings motivated the development of **PhishGuard V2**.

---

## PhishGuard V2

PhishGuard V2 was trained using a more diverse multi-source development set consisting of:

- PhiUSIIL
- fresh PhishTank phishing URLs
- fresh Tranco legitimate domains

Previously selected holdout observations were excluded from training.

### HTTPS Holdout Results

| Metric | Result |
|---|---:|
| Accuracy | 98.96% |
| Phishing Precision | 99.59% |
| Phishing Recall | 98.32% |
| Phishing F1 | 98.95% |

Confusion Matrix:

```text
[[4916,   84],
 [  20, 4980]]