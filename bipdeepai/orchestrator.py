# BipdeepAI Orchestrator - Part 2
def compact_history(history):
    if len(history) <= 5:
        return history
    summary = f"Summary of {len(history)-5} earlier msgs"
    return [summary] + history[-5:]
def orchestrate(prompt, history=[]):
    compacted = compact_history(history)
    return f"Orchestrated: {prompt} | context: {compacted}"
