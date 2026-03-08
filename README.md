Starlight Analyzer: Document Intelligence Suite 
Starlight Analyzer is an integrated web application designed for advanced PDF processing, linguistic analysis, and automated document summarization. Built with a high-performance FastAPI backend and a React.js frontend, the platform provides a centralized interface for document lifecycle management, from initial ingestion to multi-format export.
________________________________________
Technical Overview
Backend Architecture (Python)
The server-side logic utilizes a modular approach to handle complex PDF structures and Natural Language Processing (NLP) tasks:
•	Text Extraction: Implemented via pdfplumber to ensure high-fidelity character and layout recognition.
•	Linguistic Analysis: Utilizes scikit-learn for document vectorization and Cosine Similarity to quantify the correlation between multiple files.
•	NLP Summarization: Employs a significance-scoring algorithm that identifies high-density keywords and extracts the top 30 logical sentences to form a coherent abstract.
•	Translation Engine: Integrates deep-translator for neural machine translation, utilizing a chunking methodology to manage large-scale text strings.
•	Format Conversion: Leverages python-docx and io byte streams to facilitate seamless transitions between PDF, TXT, and DOCX formats.
Frontend Architecture (React)
The user interface is engineered for a high-end user experience, focusing on performance and visual data representation:
•	Data Visualization: Implements Chart.js for real-time keyword frequency mapping.
•	State Management: Utilizes React Hooks and Browser LocalStorage for persistent session handling.
•	Interface Design: Features a professional "Glassmorphism" aesthetic achieved through advanced CSS backdrop-filters and radial gradients.
________________________________________
API Documentation
Endpoint	Method	Parameters	Functionality
/upload	POST	file	Extracts keywords, word counts, and bracketed citations.
/compare	POST	files[]	Calculates the similarity index between two or more documents.
/summary	POST	file	Generates a dynamic title and a list of key logical points.
/translate	POST	file, target_lang	Translates document content into the specified language.
/convert	POST	file, format	Converts PDF to TXT or DOCX for streaming download.
________________________________________
Installation and Deployment
Backend Setup
1.	Ensure Python 3.9+ is installed.
2.	Install required dependencies:
Bash
pip install fastapi uvicorn pdfplumber pandas scikit-learn deep-translator python-docx
3.	Initialize the server:
Bash
uvicorn main:app --reload
Frontend Setup
1.	Ensure Node.js and npm are installed.
2.	Install dependencies:
Bash
npm install
3.	Launch the application:
Bash
npm start or use npm run dev
________________________________________
Security and Performance Notes
•	CORS Policy: Configured to allow cross-origin requests for local development environments.
•	Memory Efficiency: PDF processing is handled via byte-streams to minimize disk I/O overhead.
•	Scalability: The asynchronous nature of FastAPI allows the system to handle concurrent document processing requests efficiently.
