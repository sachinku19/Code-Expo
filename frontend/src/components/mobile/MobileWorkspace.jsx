import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileCode,
  Folder,
  FolderOpen,
  Play,
  Terminal,
  Zap,
  Check,
  Copy,
  FileText
} from "lucide-react";
import "./MobileWorkspace.css";

const WORKSPACE_FILES = [
  {
    name: "index.js",
    folder: "src",
    lang: "Node 20",
    dot: "#f59e0b",
    isEntry: true,
    lines: [
      [
        { t: "com", v: "// Real-time Collaborative Sandbox" }
      ],
      [
        { t: "kw", v: "const " },
        { t: "var", v: "session " },
        { t: "op", v: "= {" }
      ],
      [
        { t: "var", v: "  room: " },
        { t: "str", v: '"multiplayer-sandbox"' },
        { t: "op", v: "," }
      ],
      [
        { t: "var", v: "  devs: [" },
        { t: "str", v: '"Sachin"' },
        { t: "op", v: ", " },
        { t: "str", v: '"Aman"' },
        { t: "op", v: "]," }
      ],
      [
        { t: "var", v: "  sync: " },
        { t: "num", v: "true" }
      ],
      [{ t: "op", v: "};" }],
      [
        { t: "fn", v: "console.log" },
        { t: "op", v: "(" },
        { t: "str", v: '"Ready to ship live!"' },
        { t: "op", v: ");" }
      ]
    ],
    raw: `// Real-time Collaborative Sandbox\nconst session = {\n  room: "multiplayer-sandbox",\n  devs: ["Sachin", "Aman"],\n  sync: true\n};\nconsole.log("Ready to ship live!");`,
    output: "$ node src/index.js\nReady to ship live!\n\n✓ Process exited with code 0 (14ms)"
  },
  {
    name: "main.py",
    folder: "src",
    lang: "Python 3",
    dot: "#10b981",
    isEntry: false,
    lines: [
      [{ t: "com", v: "# Python 3 Cloud Runtime" }],
      [
        { t: "var", v: "devs " },
        { t: "op", v: "= [" },
        { t: "str", v: '"Sachin"' },
        { t: "op", v: ", " },
        { t: "str", v: '"Aman"' },
        { t: "op", v: "]" }
      ],
      [
        { t: "kw", v: "for " },
        { t: "var", v: "u " },
        { t: "kw", v: "in " },
        { t: "var", v: "devs:" }
      ],
      [
        { t: "fn", v: "    print" },
        { t: "op", v: "(" },
        { t: "str", v: 'f"Synced: {u}"' },
        { t: "op", v: ")" }
      ]
    ],
    raw: `# Python 3 Cloud Runtime\ndevs = ["Sachin", "Aman"]\nfor u in devs:\n    print(f"Synced: {u}")`,
    output: "$ python3 src/main.py\nSynced: Sachin\nSynced: Aman\n\n✓ Process exited with code 0 (21ms)"
  },
  {
    name: "main.cpp",
    folder: "src",
    lang: "GCC 13",
    dot: "#3b82f6",
    isEntry: false,
    lines: [
      [{ t: "kw", v: "#include <iostream>" }],
      [{ t: "kw", v: "using namespace " }, { t: "var", v: "std;" }],
      [
        { t: "kw", v: "int " },
        { t: "fn", v: "main" },
        { t: "op", v: "() {" }
      ],
      [
        { t: "var", v: "  cout << " },
        { t: "str", v: '"Workspace synced!"' },
        { t: "op", v: ";" }
      ],
      [{ t: "kw", v: "  return " }, { t: "num", v: "0" }, { t: "op", v: ";" }],
      [{ t: "op", v: "}" }]
    ],
    raw: `#include <iostream>\nusing namespace std;\nint main() {\n  cout << "Workspace synced!";\n  return 0;\n}`,
    output: "$ g++ src/main.cpp -O2 && ./a.out\nWorkspace synced!\n\n✓ Compiled & exited with code 0 (38ms)"
  },
  {
    name: "Main.java",
    folder: "src",
    lang: "Java 21",
    dot: "#f43f5e",
    isEntry: false,
    lines: [
      [
        { t: "kw", v: "public class " },
        { t: "fn", v: "Main " },
        { t: "op", v: "{" }
      ],
      [
        { t: "kw", v: "  public static void " },
        { t: "fn", v: "main" },
        { t: "op", v: "(String[] a) {" }
      ],
      [
        { t: "var", v: "    System.out.println(" },
        { t: "str", v: '"Java 21 Ready!"' },
        { t: "op", v: ");" }
      ],
      [{ t: "op", v: "  }" }],
      [{ t: "op", v: "}" }]
    ],
    raw: `public class Main {\n  public static void main(String[] a) {\n    System.out.println("Java 21 Ready!");\n  }\n}`,
    output: "$ javac Main.java && java Main\nJava 21 Ready!\n\n✓ Compiled & exited with code 0 (64ms)"
  }
];

export default function MobileWorkspace() {
  const [activeFileName, setActiveFileName] = useState("index.js");
  const [activeTab, setActiveTab] = useState("editor"); // 'explorer' | 'editor' | 'output'
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState(null);
  const [copied, setCopied] = useState(false);

  const currentFile =
    WORKSPACE_FILES.find((f) => f.name === activeFileName) || WORKSPACE_FILES[0];

  const handleSelectFile = (fileName) => {
    setActiveFileName(fileName);
    setOutput(null);
    setActiveTab("editor");
  };

  const handleRunCode = () => {
    setIsRunning(true);
    setOutput(null);
    setActiveTab("output");
    const targetOutput = currentFile.output;
    setTimeout(() => {
      setIsRunning(false);
      setOutput(targetOutput);
    }, 650);
  };

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(currentFile.raw).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <motion.section
      className="mobile-workspace-section"
      id="editor-section"
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mobile-workspace-header">
        <span className="mobile-section-tag">MULTI-FILE WORKSPACE</span>
        <h2 className="mobile-workspace-title">A complete IDE, built for mobile.</h2>
        <p className="mobile-workspace-sub">
          Organize directories, switch entry points, and execute multi-language code in real time.
        </p>
      </div>

      {/* Flagship Mobile IDE Shell */}
      <div className="mobile-phone-frame">
        {/* IDE Header Bar */}
        <div className="ide-top-nav">
          <div className="ide-logo-group">
            <img src="/logo.png" alt="CodeExpo" className="ide-logo-img" />
            <div className="ide-room-meta">
              <span className="ide-room-title">Sorting-Array</span>
              <span className="room-id">#jciajy</span>
            </div>
          </div>

          <div className="ide-right-cluster">
            <div className="ide-collab-avatars" aria-hidden="true">
              <span className="ide-mini-av av-a">SK</span>
              <span className="ide-mini-av av-b">AM</span>
            </div>
            <div className="ide-status-badge">
              <span className="dot-online" />
              <span>Live</span>
            </div>
          </div>
        </div>

        {/* Language / File Quick Strip */}
        <div className="ide-file-pills" role="tablist" aria-label="Workspace files">
          {WORKSPACE_FILES.map((file) => {
            const isSelected = file.name === activeFileName;
            return (
              <button
                key={file.name}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`ide-file-pill ${isSelected ? "active" : ""}`}
                onClick={() => handleSelectFile(file.name)}
              >
                <span className="file-lang-dot" style={{ background: file.dot }} />
                <span>{file.name}</span>
              </button>
            );
          })}
        </div>

        {/* Segmented Workspace Mode Switcher */}
        <div className="ide-tab-bar-wrap">
          <div className="ide-tab-bar">
            <button
              type="button"
              className={`ide-tab ${activeTab === "explorer" ? "active" : ""}`}
              onClick={() => setActiveTab("explorer")}
            >
              <Folder size={13} />
              <span>Files</span>
            </button>
            <button
              type="button"
              className={`ide-tab ${activeTab === "editor" ? "active" : ""}`}
              onClick={() => setActiveTab("editor")}
            >
              <FileCode size={13} />
              <span>Editor</span>
            </button>
            <button
              type="button"
              className={`ide-tab ${activeTab === "output" ? "active" : ""}`}
              onClick={() => setActiveTab("output")}
            >
              <Terminal size={13} />
              <span>Console</span>
            </button>
          </div>
        </div>

        {/* IDE Viewport Body */}
        <div className="ide-content-body">
          <AnimatePresence mode="wait">
            {activeTab === "explorer" && (
              <motion.div
                key="explorer"
                className="ide-explorer-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <div className="explorer-folder-row">
                  <FolderOpen size={14} className="folder-accent-icon" />
                  <span>src/</span>
                </div>

                {WORKSPACE_FILES.map((file) => {
                  const isActive = file.name === activeFileName;
                  return (
                    <button
                      type="button"
                      key={file.name}
                      className={`tree-file-item ${isActive ? "active" : ""}`}
                      onClick={() => handleSelectFile(file.name)}
                    >
                      <span className="tree-file-left">
                        <span className="file-lang-dot" style={{ background: file.dot }} />
                        <span>{file.name}</span>
                      </span>
                      {file.isEntry && <span className="entry-badge">ENTRY</span>}
                    </button>
                  );
                })}

                <div className="tree-file-item muted">
                  <span className="tree-file-left">
                    <FileText size={13} className="stdin-icon" />
                    <span>input.txt</span>
                  </span>
                  <span className="stdin-badge">STDIN</span>
                </div>
              </motion.div>
            )}

            {activeTab === "editor" && (
              <motion.div
                key={`editor-${activeFileName}`}
                className="ide-editor-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <div className="code-scroll-area">
                  {currentFile.lines.map((tokens, lineIdx) => (
                    <div
                      key={lineIdx}
                      className={`ide-code-line ${lineIdx === 1 ? "is-active-row" : ""}`}
                    >
                      <span className="ide-ln">{lineIdx + 1}</span>
                      <code className="ide-line-tokens">
                        {tokens.map((tok, tIdx) => (
                          <span key={tIdx} className={`ide-tok-${tok.t}`}>
                            {tok.v}
                          </span>
                        ))}
                        {lineIdx === 1 && <span className="ide-collab-tag">@sachin</span>}
                      </code>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "output" && (
              <motion.div
                key="output"
                className="ide-output-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {isRunning ? (
                  <div className="output-status running">
                    <Zap size={15} className="spin-icon" />
                    <span>Running {currentFile.name} in {currentFile.lang}...</span>
                  </div>
                ) : output ? (
                  <pre className="output-pre success">{output}</pre>
                ) : (
                  <div className="output-status empty">
                    <span>Console idle — tap Run Code to execute {currentFile.name}.</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* IDE Bottom Run & Utility Bar */}
        <div className="ide-run-bar">
          <div className="ide-footer-left">
            <span className="runtime-pill">
              <span className="file-lang-dot" style={{ background: currentFile.dot }} />
              {currentFile.lang}
            </span>
            <button
              type="button"
              className="ide-copy-btn"
              onClick={handleCopy}
              aria-label="Copy code"
            >
              {copied ? <Check size={14} className="copied-icon" /> : <Copy size={14} />}
            </button>
          </div>

          <button
            type="button"
            className="mobile-run-btn"
            onClick={handleRunCode}
            disabled={isRunning}
          >
            <Play size={13} fill="currentColor" />
            <span>{isRunning ? "Running..." : "Run Code"}</span>
          </button>
        </div>
      </div>
    </motion.section>
  );
}
