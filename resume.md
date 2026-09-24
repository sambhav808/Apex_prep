# Apex Prep: Project Summary

The "coaching-app" project, named Apex Prep, is an AI-powered platform designed for interview and career coaching. It is built as a monorepo with a Node.js/Express backend, a Next.js frontend, and a PostgreSQL database.

## Key Features

- **AI-Powered Interview Practice:** Users can practice answering interview questions. The backend generates questions and analyzes user answers using a configurable AI provider (Gemini or OpenAI).
- **Resume Analysis:** Users can upload their resume for an AI-based analysis that provides a score, a breakdown of strengths and weaknesses, and keyword suggestions.
- **Job Recommendations:** The system can recommend jobs based on a user's profile.
- **Voice Analysis:** A recently added feature that uses AssemblyAI to analyze recorded interview answers, providing feedback on pace, clarity, filler words, and sentiment.

## Recent Developments & Current Status

The most significant recent work has been a debugging effort on the interview feature. Due to API quota and billing issues with the Gemini API, the core AI functionalities for question generation and answer analysis have been **temporarily replaced with a mock, hardcoded implementation**.

This was done to allow for a demonstration of the application's UI flow without requiring a paid API key. Other features, like resume analysis and the new voice analysis, are still wired to use live AI services.

The project is therefore in a mixed state: partially mocked for demo purposes and partially functional with live AI integrations. Instructions have been provided on how to enable billing on the cloud project and revert the mock implementation to make the interview feature fully functional again.
