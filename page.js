'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const tabs = [
  { id: 'code', label: 'Code Analysis' },
  { id: 'file', label: 'File Analysis' },
  { id: 'about', label: 'About' },
];

const vulnerabilityIcons = {
  vulnerability: '⚠️',
  safe: '✅',
};

export default function Home() {
  const [activeTab, setActiveTab] = useState('code');
  const [codeInput, setCodeInput] = useState('');
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [message, setMessage] = useState(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileResults, setFileResults] = useState([]);
  const [fileStats, setFileStats] = useState(null);
  const [isFileAnalyzing, setIsFileAnalyzing] = useState(false);

  const fileInputRef = useRef(null);
  const fileUploadAreaRef = useRef(null);

  useEffect(() => {
    loadSampleCode('sql_injection');
  }, []);

  const showMessage = (text, type = 'info') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const switchTab = (tabId) => {
    setActiveTab(tabId);
  };

  const loadSampleCode = async (sampleType) => {
    try {
      const res = await fetch(`/api/sample/${sampleType}`);
      const data = await res.json();
      if (data.success) {
        setCodeInput(data.code);
        showMessage('โหลดตัวอย่างโค้ดสำเร็จ', 'info');
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error(err);
      showMessage('ไม่สามารถโหลดตัวอย่างได้', 'error');
    }
  };

  const analyzeCode = async () => {
    if (!codeInput.trim()) {
      showMessage('กรุณากรอกโค้ดที่ต้องการวิเคราะห์', 'warning');
      return;
    }
    setIsAnalyzing(true);
    setMessage(null);

    try {
      const modelType = 'codebert';
      const confidence = 0.8;
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeInput, model_type: modelType, confidence }),
      });
      const data = await res.json();
      if (data.success) {
        setResults(data.results);
        setStats(data.stats);
        showMessage('วิเคราะห์เสร็จสิ้น!', 'success');
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error(err);
      showMessage('เกิดข้อผิดพลาด: ' + err.message, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearCode = () => {
    setCodeInput('');
    setResults([]);
    setStats(null);
    showMessage('ล้างโค้ดเรียบร้อย', 'info');
  };

  const onFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const readFileContent = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result || '');
      reader.onerror = reject;
      reader.readAsText(file);
    });

  const analyzeFile = async () => {
    if (!selectedFile) {
      showMessage('กรุณาเลือกไฟล์ก่อนวิเคราะห์', 'warning');
      return;
    }
    setIsFileAnalyzing(true);
    try {
      const fileContent = await readFileContent(selectedFile);
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: fileContent, model_type: 'codebert', confidence: 0.8 }),
      });
      const data = await res.json();
      if (data.success) {
        setFileResults(data.results);
        setFileStats(data.stats);
        showMessage('วิเคราะห์ไฟล์เสร็จสิ้น!', 'success');
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error(err);
      showMessage('เกิดข้อผิดพลาด: ' + err.message, 'error');
    } finally {
      setIsFileAnalyzing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    fileUploadAreaRef.current?.classList.remove('dragover');
    if (e.dataTransfer.files?.length) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    fileUploadAreaRef.current?.classList.add('dragover');
  };

  const handleDragLeave = () => {
    fileUploadAreaRef.current?.classList.remove('dragover');
  };

  const renderResultCard = (result, index) => {
    const isVuln = result.type === 'vulnerability';
    const itemClass = isVuln ? 'vulnerability-item' : 'vulnerability-item safe-item';
    const typeClass = isVuln ? 'vulnerability-type' : 'vulnerability-type safe-type';
    const icon = vulnerabilityIcons[result.type] || 'ℹ️';
    const title = isVuln ? result.category : 'Safe Code';

    return (
      <div className={itemClass} style={{ animationDelay: `${index * 0.1}s` }} key={`${title}-${index}`}>
        <div className="vulnerability-header">
          <span className={typeClass}>
            {icon} {title}
          </span>
          <span className="confidence">Confidence: {Math.round(result.confidence * 100)}%</span>
        </div>
        <p>
          <span className="line-number">Line {result.line}:</span> {result.description}
        </p>
        <div className="code-snippet">
          <code>{result.code}</code>
        </div>
        {result.suggestion ? (
          <p>
            <strong>💡 คำแนะนำ:</strong> {result.suggestion}
          </p>
        ) : null}
      </div>
    );
  };

  const resultContent = useMemo(() => {
    if (!results?.length) {
      return (
        <div className="vulnerability-item safe-item">
          <div className="vulnerability-header">
            <span className="vulnerability-type safe-type">✅ ไม่พบช่องโหว่</span>
          </div>
          <p>โค้ดดูปลอดภัยในระดับพื้นฐาน แต่ควรตรวจสอบเพิ่มเติมด้วยเครื่องมืออื่นๆ</p>
        </div>
      );
    }
    return results.map((res, idx) => renderResultCard(res, idx));
  }, [results]);

  const fileResultContent = useMemo(() => {
    if (!fileResults?.length) {
      return (
        <div className="file-result-placeholder">
          <div className="result-icon">📄</div>
          <div className="result-text">Select a file and click "Analyze File" to see results</div>
        </div>
      );
    }
    return fileResults.map((res, idx) => renderResultCard(res, idx));
  }, [fileResults]);

  return (
    <div className="page-root">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <span role="img" aria-label="shield">
              🛡️
            </span>
          </div>
          <div className="brand-text">
            <h1>Vulnerability Scanner</h1>
            <p>Simple code vulnerability detection</p>
          </div>
        </div>

        <nav className="nav-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              data-tab={tab.id}
              onClick={() => switchTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {message && (
        <div className={`toast toast-${message.type}`}>
          <span>{message.text}</span>
        </div>
      )}

      <main className="container">
        {/* Code Analysis Tab */}
        <div id="tab-code" className={`tab-content ${activeTab === 'code' ? 'active' : ''}`}>
          <section className="panel panel-wide">
            <div className="panel-header">
              <h2>Source Code</h2>
              <p>Paste or edit the code snippet below, then analyze for common security issues.</p>
            </div>

            <textarea
              className="code-input"
              id="codeInput"
              placeholder="วางโค้ดที่ต้องการวิเคราะห์ที่นี่..."
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />

            <div className="panel-actions">
              <button className="btn btn-primary" onClick={analyzeCode} disabled={isAnalyzing}>
                {isAnalyzing ? '⏳ Analyzing...' : '🔍 Analyze Code'}
              </button>
              <button className="btn btn-secondary" onClick={() => loadSampleCode('sql_injection')}>
                Load Sample
              </button>
              <button className="btn btn-danger" onClick={clearCode}>
                Clear
              </button>
            </div>
          </section>

          <section className="main-grid">
            <div className="panel">
              <h3>📁 Git Repository</h3>
              <div className="input-group">
                <label htmlFor="gitUrl">Git Repository URL</label>
                <input type="url" id="gitUrl" placeholder="https://github.com/user/repo.git" />
              </div>
              <button className="btn btn-secondary full-width" onClick={() => showMessage('Mock: connect repo')}>
                เชื่อมต่อ Repository
              </button>
            </div>

            <div className="panel">
              <h3>⚙️ AI Model Settings</h3>
              <div className="input-group">
                <label htmlFor="modelType">โมเดลที่ใช้</label>
                <select id="modelType" defaultValue="codebert">
                  <option value="codebert">CodeBERT (Recommended)</option>
                  <option value="ast">AST Pattern Matching</option>
                  <option value="hybrid">Hybrid Model</option>
                </select>
              </div>
              <div className="input-group">
                <label htmlFor="confidence">Confidence Threshold</label>
                <div className="slider-row">
                  <input type="range" id="confidence" min="0.5" max="1" step="0.05" defaultValue="0.8" />
                  <span id="confidenceValue">80%</span>
                </div>
              </div>
              <div className="input-group">
                <label>ประเภทช่องโหว่ที่ตรวจสอบ</label>
                <div className="checkbox-group">
                  <label className="checkbox-item">
                    <input type="checkbox" defaultChecked /> SQL Injection
                  </label>
                  <label className="checkbox-item">
                    <input type="checkbox" defaultChecked /> XSS
                  </label>
                  <label className="checkbox-item">
                    <input type="checkbox" defaultChecked /> Path Traversal
                  </label>
                  <label className="checkbox-item">
                    <input type="checkbox" defaultChecked /> Code Injection
                  </label>
                </div>
              </div>
            </div>
          </section>

          {stats && (
            <section id="statsPanel" className="stats-grid">
              <div className="stat-card">
                <div className="stat-number danger">{stats.vulnerable_count}</div>
                <div>ช่องโหว่ที่พบ</div>
              </div>
              <div className="stat-card">
                <div className="stat-number success">{stats.safe_count}</div>
                <div>โค้ดปลอดภัย</div>
              </div>
              <div className="stat-card">
                <div className="stat-number warning">{stats.warning_count}</div>
                <div>ต้องตรวจสอบ</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.total_lines}</div>
                <div>บรรทัดทั้งหมด</div>
              </div>
            </section>
          )}

          <section id="resultsPanel" className="panel results-panel">
            <h3>📊 ผลการวิเคราะห์</h3>
            <div id="results">{resultContent}</div>
          </section>
        </div>

        {/* File Analysis Tab */}
        <div id="tab-file" className={`tab-content ${activeTab === 'file' ? 'active' : ''}`}>
          <section className="panel panel-wide">
            <h2>Select File</h2>
            <div
              className="file-upload-area"
              ref={fileUploadAreaRef}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                id="fileInput"
                accept=".py,.js,.java,.c,.cpp,.h,.php"
                style={{ display: 'none' }}
                onChange={onFileChange}
              />
              <div className="upload-icon">☁️</div>
              <div className="upload-text">Click to select file or drag and drop</div>
              <div className="upload-formats">Supported: .py, .js, .java, .c, .cpp, .h, .php</div>
              {selectedFile && (
                <div style={{ marginTop: 12, color: '#e5e7eb' }}>
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                </div>
              )}
            </div>
            <div className="panel-actions">
              <button className="btn btn-secondary" onClick={analyzeFile} disabled={isFileAnalyzing}>
                {isFileAnalyzing ? '⏳ Analyzing...' : '🔍 Analyze File'}
              </button>
            </div>
          </section>

          <section className="panel panel-wide">
            <h2>File Analysis Result</h2>
            {fileStats && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
                <div className="stat-card">
                  <div className="stat-number danger">{fileStats.vulnerable_count}</div>
                  <div>ช่องโหว่ที่พบ</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number success">{fileStats.safe_count}</div>
                  <div>โค้ดปลอดภัย</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number warning">{fileStats.warning_count}</div>
                  <div>ต้องตรวจสอบ</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{fileStats.total_lines}</div>
                  <div>บรรทัดทั้งหมด</div>
                </div>
              </div>
            )}
            <div id="fileResults">{fileResultContent}</div>
          </section>
        </div>

        {/* About Tab */}
        <div id="tab-about" className={`tab-content ${activeTab === 'about' ? 'active' : ''}`}>
          <section className="panel panel-wide about-panel">
            <h2>About</h2>
            <div className="about-content">
              <h3>Simple Vulnerability Scanner</h3>
              <p>A minimal tool for detecting common vulnerabilities in source code.</p>

              <div className="about-section">
                <h4>Features</h4>
                <ul>
                  <li>Built-in Python modules only</li>
                  <li>No external dependencies required</li>
                  <li>Multi-language support</li>
                  <li>Clean, minimal interface</li>
                  <li>Comprehensive reporting</li>
                </ul>
              </div>

              <div className="about-section">
                <h4>Detected Vulnerabilities</h4>
                <ul>
                  <li>Code Injection (eval, exec, __import__)</li>
                  <li>SQL Injection</li>
                  <li>Command Injection (os.system, subprocess)</li>
                  <li>File Path Traversal</li>
                  <li>Pickle Deserialization</li>
                  <li>Unsafe HTTP Requests</li>
                  <li>Password Exposure</li>
                  <li>Directory Traversal</li>
                </ul>
              </div>

              <div className="about-note">
                <p>
                  <strong>Note:</strong> This is a basic scanning tool. For production use, combine with professional
                  security audits.
                </p>
              </div>

              <div className="about-version">
                <p>Version: 1.0 (Minimal Space Theme)</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
