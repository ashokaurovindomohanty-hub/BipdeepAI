# BipdeepAI Orchestrator - Part 3
def compact_history(history):
    if len(history) <= 5:
        return history
    return [f"Summary of {len(history)-5} earlier msgs"] + history[-5:]
def route_model(prompt):
    return "fast" if len(prompt) < 50 else "powerful"
def orchestrate(prompt, history=[]):
    compacted = compact_history(history)
    model = route_model(prompt)
    return f"[{model}] Orchestrated: {prompt} | context: {compacted}"
