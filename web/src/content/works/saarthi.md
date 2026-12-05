---
title: SAARTHI — Multilingual Voice Assistant
link: https://github.com/saurbh264/IISF-Space-Hackathon
---

## Asking Bhuvan a question out loud

SAARTHI is a voice interface for ISRO’s Bhuvan portal. Someone can ask a question in one language, choose another for the reply, and receive a transcript and a spoken answer.

## How a question becomes an answer

Whisper transcribes speech. FAISS retrieves relevant passages from an index of Bhuvan pages, and Mixtral uses those passages to compose a response. Translation and speech synthesis deliver the answer in the selected language. The public implementation includes a Django interface and a notebook for running the backend.

## Hackathon result

The résumé lists SAARTHI as a finalist at ISRO’s SIF Space Hackathon during IISF ’23, among the top 24 of 1,000 teams.

