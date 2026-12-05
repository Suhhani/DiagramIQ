# Member 2 – AI/ML & Model Evaluation

## 1. Overview

This module is responsible for the AI/ML and model evaluation part of DiagramIQ.

Our project focuses on **low-voltage electronic circuit schematics**.

The main objective is to generate visual questions, create verified reference answers, evaluate Vision-Language Models (VLMs), and analyze their performance on circuit understanding and connectivity reasoning tasks.

## 2. Responsibilities

### A. Visual Question Generation
- Generate questions from circuit images and structured metadata.
- Create different types of visual reasoning questions.
- Categorize questions according to difficulty.
- Store questions in structured JSON format.

### B. Reference Answer Generation
- Generate correct reference answers using circuit metadata.
- Use graph-based logic to verify electrical connectivity.
- Ensure answers are independently validated.
- Maintain a reliable ground-truth dataset.

### C. Vision-Language Model Integration
- Integrate multimodal AI models that support image and text inputs.
- Send circuit images and questions to the models.
- Collect and store model predictions.
- Compare responses from different models.

### D. Model Evaluation
Evaluate model predictions against verified reference answers.

Planned evaluation metrics:
- Exact Match Accuracy.
- Connectivity Accuracy.
- Layout Invariance.
- Counterfactual Consistency.
- Difficulty-wise Accuracy.
- Error Analysis.

### E. Error Analysis
Identify common model failures, such as:
- Incorrect component identification.
- Missing electrical connections.
- False connections.
- Crossing-wire confusion.
- Incorrect path reasoning.
- Inconsistent answers after visual layout changes.

## 3. Selected Image Family

**Low-Voltage Electronic Circuit Schematics**

Our research focuses on understanding electrical connectivity under controlled visual variations.

Question categories:
1. Component Recognition.
2. Direct Connectivity.
3. Path and Branch Reasoning.
4. Node Relationship Identification.
5. Connectivity Change Detection.

## 4. Proposed Project Workflow

1. Receive circuit images and structured metadata from Member 1.
2. Generate visual reasoning questions.
3. Generate and verify reference answers.
4. Send images and questions to selected VLMs.
5. Collect model predictions.
6. Compare predictions against ground truth.
7. Calculate evaluation metrics.
8. Analyze errors and model performance.
9. Share results with Member 3 for dashboard integration.

## 5. Technology Stack

| Technology | Purpose |
|---|---|
| Python | Main programming language |
| NetworkX | Graph-based connectivity reasoning |
| JSON | Dataset and ground-truth storage |
| Pillow | Image processing |
| Hugging Face | Access to open-weight models |
| Vision-Language Models | Image question answering |
| Pandas | Evaluation result analysis |
| Matplotlib | Performance visualization |

Final model and API selection will depend on availability, image-input support, hardware requirements and cost.

## 6. Proposed Folder Structure

```text
evaluation/
│
├── README.md
│
├── question_generation/
│   ├── __init__.py
│   └── generate_questions.py
│
├── model_integration/
│   ├── __init__.py
│   └── vlm_client.py
│
├── evaluation/
│   ├── __init__.py
│   ├── metrics.py
│   └── evaluator.py
│
├── error_analysis/
│   ├── __init__.py
│   └── analyze_errors.py
│
├── data/
│   ├── sample_tasks.json
│   └── results/
│
└── requirements.txt
```

## 7. Collaboration

### Input Required from Member 1
- Circuit images.
- Circuit IDs.
- Component and terminal information.
- Electrical node and connection information.
- Structured JSON metadata.
- Original and modified image information.

### Output Provided to Member 3
- Generated questions.
- Verified reference answers.
- Model predictions.
- Accuracy and evaluation metrics.
- Error categories.
- Model comparison results.

## 8. Research Focus

**Robust Visual Connectivity Reasoning in Electronic Circuit Schematics Under Controlled Visual Perturbations.**

The research will investigate whether multimodal AI models can:
- Understand electrical connectivity.
- Distinguish crossing wires from connected junctions.
- Maintain consistent answers after harmless layout changes.
- Detect genuine changes in circuit connections.
- Identify visual evidence supporting their answers.

## 9. Development Progress

- [x] Evaluation folder created.
- [x] Initial README created.
- [x] Image family selected.
- [x] Initial responsibilities defined.
- [ ] Finalize JSON schema with Member 1.
- [ ] Finalize VLM/API selection.
- [ ] Implement question generation.
- [ ] Implement reference answer validation.
- [ ] Implement VLM integration.
- [x] Implement offline `same_net` scoring and response categorization.
- [ ] Implement additional metrics and visual error analysis.
- [ ] Test complete evaluation pipeline.

### Offline `same_net` scoring

The offline scorer consumes saved predictions in a JSON array (or an object
with a `predictions` array). Each record uses `task_id`, `model`, and either
`response` or `prediction`:

```json
[
  {
    "task_id": "CIR_TEST_001_CONN_001",
    "model": "example-model",
    "response": "Yes"
  }
]
```

Run it from the repository root:

```powershell
python -m evaluation.evaluation.evaluator --predictions evaluation/data/predictions.json
```

The task file defaults to
`evaluation/data/integration_connectivity_tasks.json`; the report defaults to
`evaluation/data/results/offline_scoring_report.json`. Override either with
`--tasks` or `--output`. Clear Yes/No and Boolean responses are normalized.
Accuracy is correct responses divided by expected model-task pairs, with
incorrect, unparseable, and missing responses counted as not correct. An
explicitly empty predictions array produces a report with `accuracy: null`;
a missing or zero-byte input file produces a clear error.

## 10. Safety and Reliability

- Use simulated educational low-voltage circuits only.
- Do not use real private or sensitive information.
- Independently verify reference answers.
- Keep ground-truth answers hidden from evaluated models.
- Separate underlying circuit structures between development and test datasets.
- Do not present AI predictions as electrical safety certification.

## 11. Expected Outcome

A reproducible AI/ML evaluation pipeline that measures how accurately different Vision-Language Models understand electronic circuit schematics, identifies their reasoning weaknesses, and provides meaningful performance comparisons.