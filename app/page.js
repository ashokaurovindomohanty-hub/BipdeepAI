"use client";

import Papa from "papaparse";
import { useEffect, useMemo, useState } from "react";

const iconPaths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  database: "M12 3c4.97 0 9 1.34 9 3s-4.03 3-9 3-9-1.34-9-3 4.03-3 9-3Z M3 6v6c0 1.66 4.03 3 9 3s9-1.34 9-3V6 M3 12v6c0 1.66 4.03 3 9 3s9-1.34 9-3v-6",
  chart: "M4 19V5 M4 19h17 M8 15l4-4 3 2 5-7",
  spark: "m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z M19 14l1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z",
  upload: "M12 16V4m0 0L7 9m5-5 5 5 M4 16v4h16v-4",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  check: "m5 12 4 4L19 6",
  chevron: "m9 18 6-6-6-6",
  wand: "m15 4 5 5 M4 20l11-11 M3 7l1.5 1.5L6 7l-1.5-1.5L6 4l-1.5 1.5L3 4l1.5 3ZM16 16l1.5 1.5L19 16l-1.5-1.5L19 13l-1.5 1.5L16 13l1.5 3Z",
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function defaultPrediction(rows, featureColumns) {
  const first = rows[0] ?? {};
  return Object.fromEntries(
    featureColumns.map((column) => {
      const sample = rows.find((row) => row[column] !== null && row[column] !== "");
      return [column, sample?.[column] ?? first[column] ?? ""];
    }),
  );
}

async function responseJson(response) {
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? "The request could not be completed.");
  }
  return body;
}

export default function Home() {
  const [rows, setRows] = useState([]);
  const [targetColumn, setTargetColumn] = useState("");
  const [predictionValues, setPredictionValues] = useState({});
  const [prompt, setPrompt] = useState("")
  const [answer, setAnswer] = useState("")
  async function askAI(){const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});const j=await r.json(); setAnswer(j.answer) }
  const [testSize, setTestSize] = useState("0.2");
  const [analysis, setAnalysis] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [loadingSample, setLoadingSample] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [fileName, setFileName] = useState("Iris sample dataset");

  const columns = useMemo(() => Object.keys(rows[0] ?? {}), [rows]);
  const featureColumns = useMemo(
    () => columns.filter((column) => column !== targetColumn),
    [columns, targetColumn],
  );

  useEffect(() => {
    async function initialize() {
      try {
        const [healthResponse, sampleResponse] = await Promise.all([
          fetch("/api/health"),
          fetch("/api/sample"),
        ]);
        const [health, sample] = await Promise.all([
          responseJson(healthResponse),
          responseJson(sampleResponse),
        ]);
        setApiOnline(health.status === "ok");
        setRows(sample.rows);
        setTargetColumn(sample.target_column);
        setPredictionValues(defaultPrediction(sample.rows, sample.feature_columns));
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoadingSample(false);
      }
    }
    initialize();
  }, []);

  async function runAnalysis(values = null) {
    if (!rows.length || !targetColumn) {
      setError("Load a dataset and choose its target column first.");
      return;
    }
    setWorking(true);
    setError("");
    setNotice("");
    try {
      const result = await responseJson(
        await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rows,
            target_column: targetColumn,
            test_size: Number(testSize),
            ...(values ? { prediction: values } : {}),
          }),
        }),
      );
      setAnalysis(result);
      setPrediction(result.prediction ?? null);
      setNotice(
        result.prediction
          ? "Prediction generated from the latest dataset."
          : "Model trained and evaluated successfully.",
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setWorking(false);
    }
  }

  function loadSample() {
    setLoadingSample(true);
    setError("");
    setNotice("");
    fetch("/api/sample")
      .then(responseJson)
      .then((sample) => {
        setRows(sample.rows);
        setTargetColumn(sample.target_column);
        setPredictionValues(defaultPrediction(sample.rows, sample.feature_columns));
        setAnalysis(null);
        setPrediction(null);
        setFileName("Iris sample dataset");
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoadingSample(false));
  }

  function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setNotice("");
    if (file.size > 2_500_000) {
      setError("CSV files must be smaller than 2.5 MB.");
      event.target.value = "";
      return;
    }
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (result) => {
        const headers = result.meta.fields?.filter(Boolean) ?? [];
        const parsedRows = result.data.filter(
          (row) => row && Object.values(row).some((value) => value !== ""),
        );
        if (result.errors.length || headers.length < 2 || !parsedRows.length) {
          setError("Could not read this CSV. Check that it has headers and data rows.");
          return;
        }
        setRows(parsedRows);
        setTargetColumn(headers[headers.length - 1]);
        setPredictionValues(defaultPrediction(parsedRows, headers.slice(0, -1)));
        setAnalysis(null);
        setPrediction(null);
        setFileName(file.name);
        setNotice("Dataset loaded. Check the target column before training.");
      },
      error: () => setError("The selected CSV file could not be read."),
    });
    event.target.value = "";
  }

  function updatePrediction(column, value, numeric) {
    setPredictionValues((current) => ({
      ...current,
      [column]: numeric ? (value === "" ? null : Number(value)) : value,
    }));
  }

  const previewColumns = columns.slice(0, 5);
  const maxImportance = Math.max(
    0.0001,
    ...(analysis?.feature_importance ?? []).map((item) => item.importance),
  );

  return (
    <div className="workspace">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="BipdeepAI home">
          <span className="brand-mark">b</span>
          <span className="brand-name">bipdeep<span>ai</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Workspace sections">
          {[
            ["overview", "grid", "Overview"],
            ["dataset", "database", "Dataset"],
            ["model", "chart", "Model insights"],
            ["predict", "spark", "Predictions"],
          ].map(([id, icon, label]) => (
            <a
              className={`nav-link ${activeSection === id ? "active" : ""}`}
              href={`#${id}`}
              key={id}
              onClick={() => setActiveSection(id)}
            >
              <Icon name={icon} />
              {label}
              {id === "predict" && <Icon name="chevron" size={15} />}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Icon name="spark" size={16} /></span>
            <strong>Built for exploration</strong>
            <p>Upload a CSV, train a model, and inspect its predictions.</p>
          </div>
          <div className="profile">
            <span className="avatar">B</span>
            <span><strong>Model workspace</strong><small>Personal project</small></span>
            <span className="profile-dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>Overview</strong></div>
          <div className="topbar-right">
            <span className={`api-status ${apiOnline ? "online" : ""}`}>
              <span className="status-dot" />{apiOnline ? "API connected" : "API offline"}
            </span>
            <span className="topbar-divider" />
            <span className="topbar-date">ML WORKSPACE <span className="tiny-spark">✳</span></span>
          </div>
        </header>

        <div className="page">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> MODEL STUDIO</div>
              <h1>Your machine learning workspace</h1>
              <p>Understand your data, evaluate a model, and explore predictions.</p>
            </div>
            <button className="button button-primary train-top" onClick={() => runAnalysis()} disabled={working || loadingSample || !rows.length}>
              <Icon name="wand" size={17} />{working ? "Training model…" : "Train model"}
            </button>
          </section>

          {(error || notice) && (
            <div className={`message ${error ? "message-error" : "message-success"}`} role={error ? "alert" : "status"}>
              <span>{error || notice}</span>
              <button onClick={() => { setError(""); setNotice(""); }} aria-label="Dismiss message">×</button>
            </div>
          )}

          <section className="hero-card">
            <div className="hero-copy">
              <span className="hero-kicker"><span className="hero-kicker-dot" /> YOUR PROJECT, AT A GLANCE</span>
              <h2>Turn raw data into<br />clear decisions.</h2>
              <p>Start with a sample dataset or bring your own. BipdeepAI trains a Random Forest classifier and gives you a transparent view of its performance.</p>
              <div className="hero-actions">
                <a className="button button-light" href="#dataset">Explore dataset <Icon name="arrow" size={16} /></a>
                <span className="hero-note">No setup required</span>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="visual-glow" />
              <div className="visual-card">
                <div className="visual-card-head"><span>MODEL CONFIDENCE</span><span className="visual-mini-dot" /></div>
                <div className="visual-value">{analysis ? formatPercent(analysis.metrics.accuracy) : "—"}</div>
                <div className="visual-caption">{analysis ? "Held-out accuracy" : "Train to see your score"}</div>
                <div className="visual-bars"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
                <div className="visual-foot"><span>TRAINING</span><span>↗&nbsp; LIVE METRICS</span></div>
              </div>
              <div className="floating-chip chip-one"><span className="chip-dot" /> Features <b>{featureColumns.length || "—"}</b></div>
              <div className="floating-chip chip-two"><span className="chip-star">✳</span> Random Forest</div>
            </div>
            <div className="hero-watermark">B</div>
          </section>

          <section className="section-block" aria-label="Dataset summary">
            <div className="section-heading">
              <div><h2>Workspace overview</h2><p>A quick look at your current dataset and model.</p></div>
              <span className="refresh-label"><span className="status-dot status-dot-green" /> LIVE WORKSPACE</span>
            </div>
            <div className="stat-grid">
              <article className="stat-card">
                <div className="stat-top"><span className="stat-icon icon-lilac"><Icon name="database" /></span><span className="stat-trend">DATASET</span></div>
                <span className="stat-label">Total records</span>
                <strong className="stat-value">{loadingSample ? "…" : rows.length.toLocaleString()}</strong>
                <span className="stat-foot">{fileName}</span>
              </article>
              <article className="stat-card">
                <div className="stat-top"><span className="stat-icon icon-mint"><Icon name="grid" /></span><span className="stat-trend">INPUTS</span></div>
                <span className="stat-label">Feature columns</span>
                <strong className="stat-value">{featureColumns.length || "—"}</strong>
                <span className="stat-foot">Used to make predictions</span>
              </article>
              <article className="stat-card">
                <div className="stat-top"><span className="stat-icon icon-peach"><Icon name="chart" /></span><span className="stat-trend">EVALUATION</span></div>
                <span className="stat-label">Test accuracy</span>
                <strong className="stat-value">{analysis ? formatPercent(analysis.metrics.accuracy) : "—"}</strong>
                <span className="stat-foot">{analysis ? `${analysis.metrics.test_rows} held-out rows` : "Train a model to evaluate"}</span>
              </article>
              <article className="stat-card">
                <div className="stat-top"><span className="stat-icon icon-blue"><Icon name="spark" /></span><span className="stat-trend">TARGET</span></div>
                <span className="stat-label">Prediction classes</span>
                <strong className="stat-value">{analysis ? analysis.classes.length : "—"}</strong>
                <span className="stat-foot">{targetColumn || "Choose a target column"}</span>
              </article>
            </div>
          </section>

          <section className="content-grid" id="dataset">
            <article className="panel dataset-panel">
              <div className="panel-heading">
                <div><span className="panel-kicker">01 / YOUR DATA</span><h2>Dataset explorer</h2><p>Choose an example or upload a CSV to get started.</p></div>
                <span className="panel-icon"><Icon name="database" /></span>
              </div>
              <div className="dataset-source">
                <div className="source-file">
                  <span className="file-mark">CSV</span>
                  <span><strong>{fileName}</strong><small>{rows.length.toLocaleString()} records · {columns.length} columns</small></span>
                </div>
                <div className="source-actions">
                  <label className="button button-outline upload-button"><Icon name="upload" size={16} />Upload CSV<input type="file" accept=".csv,text/csv" onChange={handleUpload} /></label>
                  <button className="button button-quiet" onClick={loadSample} disabled={loadingSample}>Use sample</button>
                </div>
              </div>
              <div className="dataset-controls">
                <label className="field-label" htmlFor="target-column">Prediction target <span>What should the model learn?</span></label>
                <select id="target-column" value={targetColumn} onChange={(event) => {
                  const nextTarget = event.target.value;
                  setTargetColumn(nextTarget);
                  setPredictionValues(defaultPrediction(rows, columns.filter((column) => column !== nextTarget)));
                  setAnalysis(null);
                  setPrediction(null);
                }} disabled={!columns.length}>
                  {columns.map((column) => <option value={column} key={column}>{column}</option>)}
                </select>
                <label className="field-label" htmlFor="test-size">Test split <span>Rows held back for evaluation</span></label>
                <select id="test-size" value={testSize} onChange={(event) => setTestSize(event.target.value)}>
                  <option value="0.2">20% test / 80% train</option>
                  <option value="0.25">25% test / 75% train</option>
                  <option value="0.3">30% test / 70% train</option>
                </select>
              </div>
              <div className="preview-heading"><strong>Data preview</strong><span>Showing {Math.min(rows.length, 5)} of {rows.length} records</span></div>
              <div className="table-scroll">
                <table>
                  <thead><tr>{previewColumns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                  <tbody>{rows.slice(0, 5).map((row, index) => (
                    <tr key={index}>{previewColumns.map((column) => (
                      <td key={column}>{row[column] == null ? <span className="muted-value">—</span> : String(row[column])}</td>
                    ))}</tr>
                  ))}</tbody>
                </table>
                {!rows.length && <div className="empty-table">{loadingSample ? "Loading sample dataset…" : "Upload a CSV to see its preview."}</div>}
              </div>
              <div className="panel-footer"><span><span className="footer-dot" />{rows.length ? "Dataset ready" : "Waiting for data"}</span><button className="text-button" onClick={() => runAnalysis()} disabled={working || !rows.length}>{working ? "Training…" : "Train model"} <Icon name="arrow" size={15} /></button></div>
            </article>

            <article className="panel model-panel" id="model">
              <div className="panel-heading">
                <div><span className="panel-kicker">02 / MODEL PERFORMANCE</span><h2>Model insights</h2><p>See how the classifier performs on unseen data.</p></div>
                <span className="panel-icon panel-icon-green"><Icon name="chart" /></span>
              </div>
              {analysis ? (
                <>
                  <div className="metric-highlight">
                    <div><span>HELD-OUT ACCURACY</span><strong>{formatPercent(analysis.metrics.accuracy)}</strong></div>
                    <div className="metric-divider" />
                    <div><span>WEIGHTED F1 SCORE</span><strong>{formatPercent(analysis.metrics.weighted_f1)}</strong></div>
                    <span className="metric-check"><Icon name="check" size={17} /></span>
                  </div>
                  <div className="chart-title"><strong>Feature importance</strong><span>Relative contribution</span></div>
                  <div className="importance-list">
                    {analysis.feature_importance.slice(0, 6).map((item, index) => (
                      <div className="importance-row" key={item.feature}>
                        <span className="importance-name">{item.feature}</span>
                        <span className="importance-track"><span style={{ width: `${Math.max(3, (item.importance / maxImportance) * 100)}%` }} /></span>
                        <span className="importance-value">{formatPercent(item.importance)}</span>
                        <span className={`importance-rank rank-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span>
                      </div>
                    ))}
                  </div>
                  <div className="chart-note"><span className="note-dot" />Feature importance shows the model&apos;s relative reliance, not causation.</div>
                </>
              ) : (
                <div className="model-empty">
                  <div className="empty-graphic"><span /><span /><span /><span /><span /></div>
                  <strong>Your model report will appear here</strong>
                  <p>Train a model to see accuracy, F1 score, and the features that matter most.</p>
                  <button className="button button-dark" onClick={() => runAnalysis()} disabled={working || !rows.length}>{working ? "Training model…" : "Train first model"} <Icon name="arrow" size={15} /></button>
                </div>
              )}
              {analysis && (
                <div className="confusion-wrap">
                  <div className="chart-title"><strong>Confusion matrix</strong><span>Actual rows × predicted columns</span></div>
                  <div className="matrix-scroll">
                    <table className="matrix">
                      <thead><tr><th>ACTUAL ↓</th>{analysis.classes.map((label) => <th key={label}>{label}</th>)}</tr></thead>
                      <tbody>{analysis.confusion_matrix.map((matrixRow, rowIndex) => (
                        <tr key={analysis.classes[rowIndex]}><th>{analysis.classes[rowIndex]}</th>{matrixRow.map((value, colIndex) => (
                          <td className={rowIndex === colIndex ? "matrix-correct" : ""} key={colIndex}>{value}</td>
                        ))}</tr>
                      ))}</tbody>
                    </table>
                  </div>
                  <p className="matrix-foot">Correct predictions run along the diagonal.</p>
                </div>
              )}
            </article>
          </section>

          <section className="predict-section" id="predict">
            <div className="predict-intro">
              <span className="panel-kicker">03 / MAKE A PREDICTION</span>
              <h2>Put the model to work.</h2>
              <p>Enter a set of feature values to see how the model classifies a new example.</p>
              <div className="predict-model-label"><span className="predict-spark"><Icon name="spark" size={17} /></span><span><strong>Random Forest</strong><small>Classification model</small></span><span className="predict-ready">{analysis ? "READY" : "TRAIN FIRST"}</span></div>
            </div>
            <div className="predict-card">
              <div className="predict-card-top"><div><strong>New observation</strong><span>Set the input features below</span></div><span className="observation-badge">INPUT 01</span></div>
              {featureColumns.length ? (
                <div className="prediction-form">
                  {featureColumns.map((column) => {
                    const numeric = rows.some((row) => typeof row[column] === "number");
                    return (
                      <label className="prediction-field" key={column}>
                        <span>{column}</span>
                        <input
                          type={numeric ? "number" : "text"}
                          step={numeric ? "any" : undefined}
                          value={predictionValues[column] ?? ""}
                          onChange={(event) => updatePrediction(column, event.target.value, numeric)}
                        />
                      </label>
                    );
                  })}
                </div>
              ) : <div className="prediction-empty">{loadingSample ? "Loading input fields…" : "Load a dataset to create prediction inputs."}</div>}
              <div className="predict-card-bottom">
                <span><span className={`footer-dot ${analysis ? "" : "dot-muted"}`} />{analysis ? "Model is trained and ready" : "Train the model to get started"}</span>
                <button className="button button-primary" onClick={() => runAnalysis(predictionValues)} disabled={working || !rows.length || !analysis}>
                  {working ? "Analyzing…" : "Predict outcome"} <Icon name="arrow" size={15} />
                </button>
              </div>
              {prediction && (
                <div className="prediction-result" role="status">
                  <div className="prediction-result-head"><span className="result-check"><Icon name="check" size={16} /></span><span><small>PREDICTED CLASS</small><strong>{prediction.label}</strong></span><span className="confidence-pill">{formatPercent(prediction.confidence)} confidence</span></div>
                  <div className="probability-list">{prediction.probabilities.map((item) => (
                    <div className="probability-row" key={item.label}><span>{item.label}</span><span className="probability-track"><span style={{ width: `${item.probability * 100}%` }} /></span><strong>{formatPercent(item.probability)}</strong></div>
                  ))}</div>
                </div>
              )}
            </div>
          <div style={{marginTop:"30px", border:"1px solid #333", padding:"15px", borderRadius:"12px"}}>
            <input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ask BipdeepAI..." style={{width:"70%",padding:"8px"}} />
            <button onClick={askAI} style={{marginLeft:"10px",padding:"8px 16px"}}>Ask</button>
            <p>{answer}</p>
          </div>
          </section>  // line 480
          </section>

          <footer className="page-footer"><span>© 2026 BipdeepAI <span className="footer-star">✳</span> Explore with clarity.</span><span>CLASSIFICATION WORKSPACE <span className="footer-square" /></span></footer>
        </div>
      </main>
    </div>
  );
}
