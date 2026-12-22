# CivicPulse AI — ML Priority Prediction Evaluation Report

## 1. Overview

CivicPulse AI uses a Machine Learning model to automatically classify the priority of civic infrastructure complaints.

The model analyzes the complaint title, description, and category to predict one of four priority levels:

- Critical
- High
- Medium
- Low

The objective is to help administrators identify urgent complaints and prioritize their resolution.

## 2. Model Architecture

The priority prediction system uses:

- **Text preprocessing:** Combines complaint title, description, and category.
- **Feature extraction:** TF-IDF (Term Frequency–Inverse Document Frequency).
- **Classification algorithm:** Logistic Regression.
- **Class balancing:** Balanced class weights.
- **Model serialization:** Joblib.

## 3. Dataset Development

Multiple dataset versions were created to improve model performance and investigate classification errors.

| Dataset | Examples | Purpose |
|---|---:|---|
| V1 | 300 | Initial baseline dataset |
| V2 | 418 | Expanded and balanced examples |
| V3 | 430 | Targeted critical electrical hazards and low-priority drainage maintenance |
| V4 | 436 | Additional drainage boundary examples and refined descriptions |

All datasets contain synthetic examples created for experimentation. They are not a substitute for real-world civic complaint data.

## 4. Evaluation Methodology

Two evaluation approaches were used:

**Hold-out evaluation**
- Training and testing data were separated.
- Stratified splitting maintained approximate class proportions.
- Accuracy, precision, recall, F1-score, and confusion matrices were examined.

**Five-fold cross-validation**
- The dataset was divided into five folds.
- Each fold was used for validation once.
- Mean accuracy and standard deviation were calculated.
- Macro F1-score was used to assess performance across all priority classes.

## 5. V3 and V4 Cross-Validation Results

| Metric | V3 | V4 |
|---|---:|---:|
| Accuracy | 87.67% | 86.24% |
| Macro Precision | 87.47% | 86.72% |
| Macro Recall | 87.28% | 85.91% |
| Macro F1-score | 87.19% | 85.73% |

V3 performed better overall in five-fold cross-validation.

V4 was developed to investigate drainage priority boundaries and improve selected complaint classifications. However, the additional examples did not improve overall cross-validation performance.

## 6. V4 Hold-out Evaluation

The V4 model achieved:

- **Accuracy:** 88.99%
- **Training examples:** 327
- **Testing examples:** 109

| Priority | Precision | Recall | F1-score |
|---|---:|---:|---:|
| Critical | 86% | 89% | 87% |
| High | 79% | 85% | 82% |
| Low | 97% | 97% | 97% |
| Medium | 95% | 84% | 89% |

These results describe performance on the selected synthetic hold-out dataset, not expected accuracy on real civic complaints.

## 7. Manual Complaint Testing

A manually selected set of 12 complaint scenarios was tested against V4.

- Correct predictions: 12
- Total scenarios: 12
- Observed accuracy: 100%

This is a small, hand-selected sanity check and should not be interpreted as an independent benchmark or proof of real-world performance.

## 8. Model Selection

V3 is currently the stronger experimental candidate because it achieved better overall five-fold cross-validation results than V4.

V4 remains useful as an experiment for understanding classification boundaries, particularly for drainage-related complaints.

The production application continues to use the existing `priority_model.pkl`. V3 and V4 have not replaced the production model.

## 9. Limitations

- The datasets are synthetic rather than collected from actual civic complaint systems.
- Synthetic examples may not represent the full variety of real-world complaints.
- Performance may change when the model encounters unfamiliar wording or local conditions.
- Evaluation results do not establish real-world reliability.
- Human review is important, especially for potentially dangerous complaints.

## 10. Future Improvements

- Collect and validate real-world civic complaint data.
- Build an independently labelled test dataset.
- Improve classification of borderline priority cases.
- Monitor prediction quality after deployment.
- Retrain and evaluate the model using representative real-world examples.
- Consider confidence-based human review for uncertain predictions.

## Conclusion

CivicPulse AI demonstrates an end-to-end experimental ML priority classification pipeline using TF-IDF and Logistic Regression.

Multiple dataset versions, hold-out evaluation, cross-validation, error analysis, and manual testing were used to investigate model performance.

The project keeps experimental models separate from the production model to support controlled evaluation and responsible improvement.