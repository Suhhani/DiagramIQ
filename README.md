# DiagramIQ 

**A visual reasoning evaluation platform for circuit diagrams.**

DiagramIQ Research Studio is a research prototype built to explore how well multimodal AI models understand circuit diagrams and identify electrical connections.

It brings together circuit datasets, visual question-based testing, evidence checking and AI model evaluation in one platform. The goal is to make it easier to test AI models, identify their mistakes and understand their performance.

## 🚀 Project Links

- **Live Demo:** `ADD_YOUR_VERCEL_LINK_HERE`
- **GitHub Repository:** https://github.com/Suhhani/DiagramIQ

> **Note:** The frontend is hosted on Vercel, while live AI evaluation currently runs locally using Ollama. The complete AI evaluation requires the backend and Ollama model to be running.

## ✨ Features

### 1. Overview Dashboard
Provides a summary of the project, including evaluation statistics, model accuracy, recent evaluation activity and performance metrics.

### 2. Circuit Dataset
Allows users to explore circuit diagrams, select available circuits and view questions related to their electrical connections.

### 3. AI Model Evaluation
Uses the Qwen2.5-VL 3B vision-language model to analyze circuit diagrams and answer connectivity-related questions. The model's predictions are compared with stored reference answers to identify correct and incorrect results.

### 4. Evidence Verification
Provides a way to examine circuit-related questions, reference answers and the available supporting connectivity evidence.

### 5. Robustness Testing
Provides a space for testing model behaviour and examining its performance across different visual reasoning tasks.

### 6. Results & Analytics
Displays evaluation results and performance measures to help understand where the model performs well and where it makes mistakes.

### 7. Research Reports
Provides a dedicated section for presenting and reviewing evaluation findings.

### 8. Circuit Diagram Generation
Allows users to select circuit types and difficulty levels, provide instructions and generate circuit diagram previews.

*Generated diagrams are previews and are not currently guaranteed to have independently verified electrical connectivity.*

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| AI Model | Qwen2.5-VL 3B |
| Model Runtime | Ollama |
| Dataset | JSON-based circuit and question data |
| Image Processing | Pillow |
| Circuit Connectivity | NetworkX |
| Data Analysis | Pandas |
| Testing | Pytest |
| Frontend Hosting | Vercel |

The project uses an open-source local AI model and does not require a paid OpenAI, Gemini or Claude API.

## ⚙️ Running the Project Locally

Follow these instructions to run DiagramIQ on your computer.

### Prerequisites

Install the following:

- Python 3.13
- Node.js and npm
- Git
- Ollama

### Step 1: Set up the Python environment

On Windows PowerShell:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install the required packages:

```powershell
pip install -r requirements.txt
```

### Step 2: Set up the AI model

Install Ollama and download the model:

```powershell
ollama pull qwen2.5vl:3b
```

Check that the model is installed:

```powershell
ollama list
```

If Ollama is not already running in the background, start it:

```powershell
ollama serve
```

### Step 3: Start the backend

From the main project directory, activate the virtual environment and run:

```powershell
python -m uvicorn backend.main:app --reload --port 8000
```

The backend will be available at:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### Step 4: Start the frontend

Open a separate terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local frontend URL shown in the terminal, usually:

http://localhost:5173

### Step 5: Test the application

1. Open the DiagramIQ frontend.
2. Navigate to Circuit Dataset.
3. Select a circuit and a connectivity question.
4. Open AI Model Evaluation.
5. Submit the question for evaluation.
6. View the model response and compare it with the reference answer.
7. Open Overview to see the updated evaluation statistics.


## 📊 Evaluation Approach

DiagramIQ compares the model's predicted answer with the reference answer stored in the dataset.

The evaluation records whether a prediction is correct or incorrect.

The platform also provides performance measures such as:

- Accuracy
- Precision
- Recall
- F1-score
- True Positives
- True Negatives
- False Positives
- False Negatives

These measures help provide a better understanding of model performance than accuracy alone, particularly when the dataset contains more No answers than Yes answers.


## 🔍 Current Scope and Limitations

DiagramIQ is a research prototype, and some capabilities are still being developed.

- Live AI evaluation currently depends on a locally running Ollama service.
- The Vercel deployment hosts the frontend; it does not independently host the local AI model.
- Evaluation quality depends on the model's ability to interpret the circuit image.
- The generated circuit diagrams are previews and are not independently netlist-verified.
- Evaluation results should be interpreted alongside precision, recall and F1-score, not accuracy alone.

## 🎯 Project Goal

The goal of DiagramIQ is to provide a practical way to study how multimodal AI models interpret circuit diagrams, answer connectivity questions and handle visual reasoning challenges.

By combining circuit datasets, reference answers, evidence checking and performance analysis, the project aims to support more structured evaluation of visual AI capabilities.

## 👥 Team

Built as a collaborative hackathon project.


**Thank you for checking out DiagramIQ Research Studio!**
