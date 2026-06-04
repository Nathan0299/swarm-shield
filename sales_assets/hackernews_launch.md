**Title:** Show HN: We built a mathematical execution shield to stop AutoGPT/LangGraph prompt injections

Hey HN,

For the last few months, we've watched teams struggle to push LangGraph and CrewAI agents to production. The blocker is always the same: **non-deterministic outputs executing high-privilege tools.** 

If you hook an LLM up to your database or an internal broker API, you are entirely at the mercy of its prompt following. If it reads a poisoned PDF with a white-text prompt injection, it will happily hallucinate an intent and drop your tables. 

We got tired of probabilistic "AI guardrails" that try to use a second LLM to monitor the first LLM. It's turtles all the way down. 

So, we built **Swarm Shield**. 

Swarm Shield is a lightweight NPM SDK (`@obsidian-os/swarm-shield`) that acts as a terminal security substrate for existing agentic frameworks. We aren't replacing LangChain; we are wrapping its tool execution layer in a deterministic compiler. 

**How it works:**
1. You wrap your vulnerable LangChain tool using our `LangGraphShieldWrapper`.
2. When the LLM attempts to execute the tool, the payload is intercepted. 
3. The payload is physically compiled against a strict, mathematically defined Constitutional State Grammar (CSCC). 
4. If the agent violates role boundaries, misses parameters, or attempts an injection, it triggers a compiler failure. **The underlying API is physically isolated and never touched.**
5. Every single intent (blocked or successful) generates a chained SHA-256 hash for an immutable audit ledger.

It’s physics, not probability. 

We built it for HFT firms who need absolute compliance, but we've just open-sourced the core SDK. You can drop it into a vulnerable LangGraph setup in 3 lines of code.

**GitHub:** https://github.com/obsidian-os/swarm-shield
**Demo (Trading Bot SQL Injection block):** [Link to Repo/Video]

We’d love to hear how you're currently handling agent security, and what you think of shifting from probabilistic guardrails to deterministic compilers. Happy to answer any questions about the architecture!

- The Obsidian OS Team
