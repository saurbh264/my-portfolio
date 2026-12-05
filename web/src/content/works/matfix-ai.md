---
title: MATFix AI — MATLAB Troubleshooting Assistant
link: https://github.com/saurbh264/Matlab-Troubleshooter-AI
---

## From an error to a next step

MATFix AI was built for the HCLTech-sponsored Deep Learning Hackathon. It accepts a MATLAB question or screenshot and uses error context to help a developer find a fix.

## Choosing what evidence to use

LangChain coordinates specialized agents. When retrieval is needed, the system searches a FAISS index of MATLAB documentation and evaluates the matches. The orchestrator can use local documents, add web search, or generate a direct response for questions that need no retrieval. The final response can include references.

## Where developers could use it

The project includes a Next.js interface with a FastAPI backend, a Streamlit prototype, a VS Code extension, and an MCP server for Claude Desktop. The résumé reports under-one-second documentation retrieval and a 50% reduction in debugging time.

[Orchestrator source](https://github.com/saurbh264/Matlab-Troubleshooter-AI/blob/main/agents/orchestrator.py)
