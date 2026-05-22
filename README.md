# Financial Report Summarizer

An AI-powered full-stack application that extracts and summarises key information from PDF financial documents using a locally running LLM.

---

## Features

- Upload any PDF financial document (annual reports, balance sheets, earnings releases)
- Automatic text extraction and map-reduce chunking for large documents
- Structured AI-generated output: executive summary, key metrics, risk factors, and actionable insights
- Full analysis history stored in PostgreSQL and browsable in the UI
- All inference runs locally via Ollama, no data leaves the machine

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 17 (standalone components) |
| Backend | Spring Boot 3.2, Java 21, Maven |
| PDF parsing | Apache PDFBox 3 |
| LLM | Ollama - qwen2.5-coder:7b |
| Database | PostgreSQL 16 (Docker) |

---

## Prerequisites

- Java 21
- Maven
- Node.js 18+
- Docker
- Ollama with the model pulled: `ollama pull qwen2.5-coder:7b` (Changable)

---

## Running the project

**1. Start the database**
```bash
docker compose up -d
```

**2. Start the backend**
```bash
cd backend
mvn spring-boot:run
```

**3. Start the frontend**
```bash
cd frontend
npm install
ng serve
```

The application is available at `http://localhost:4200`.

---

## Configuration

All backend settings are in `backend/src/main/resources/application.properties`.

| Property | Default | Description |
|---|---|---|
| `ollama.base-url` | `http://localhost:11434` | Ollama API endpoint |
| `ollama.model` | `qwen2.5-coder:7b` | Model used for summarisation |
| `ollama.keep-alive` | `5m` | How long the model stays loaded after a request |
| `spring.servlet.multipart.max-file-size` | `50MB` | Maximum upload size |

---

## How it works

1. The uploaded PDF is parsed with Apache PDFBox to extract raw text.
2. If the text exceeds 12,000 characters, it is split into overlapping 4,000-character chunks.
3. Each chunk is summarised individually by the LLM (map phase).
4. All mini-summaries are concatenated and passed to a final synthesis prompt (reduce phase) that returns a structured JSON object.
5. The result is saved to PostgreSQL and returned to the frontend.
