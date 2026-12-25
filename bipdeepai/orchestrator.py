# BipdeepAI Orchestrator - Part 4 Swarm
def compact_history(history):
    if len(history) <= 5:
        return history
    return [f"Summary of {len(history)-5} earlier msgs"] + history[-5:]
def route_model(prompt):
    return "fast" if len(prompt) < 50 else "powerful"
def analyzer(prompt): return f"Analysis:{prompt[:30]}"
def predictor(prompt): return f"Prediction:{prompt[:30]}"
def explainer(prompt): return f"Explain:{prompt[:30]}"
def orchestrate(prompt, history=[]):
    compacted = compact_history(history)
    model = route_model(prompt)
    swarm = f"{analyzer(prompt)} | {predictor(prompt)} | {explainer(prompt)}"
    return f"[{model}] Swarm -> {swarm} | ctx: {compacted}"
