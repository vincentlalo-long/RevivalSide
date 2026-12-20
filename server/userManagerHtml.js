// RevivalSide User Manager UI (Clean English, Zero-Lag)
function buildUserManagerHtml(basePath) {
  return String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>RevivalSide User Manager</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0d1117;
      --panel: #161b22;
      --panel-hover: #1f242c;
      --panel-active: #232931;
      --line: #30363d;
      --line-subtle: #21262d;
      --text: #f0f6fc;
      --muted: #8b949e;
      --accent: #2ea043;
      --accent-hover: #3fb950;
      --cyan: #38bdf8;
      --cyan-dim: #0284c7;
      --gold: #f59e0b;
      --gold-dim: #d97706;
      --danger: #da3633;
      --danger-hover: #f85149;
      --focus: #58a6ff;
      --radius: 6px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }

    * { box-sizing: border-box; }
    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      overflow: hidden;
      background: var(--bg);
      color: var(--text);
    }

    button, input, textarea, select {
      font: inherit;
    }

    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: #21262d;
      color: var(--text);
      min-height: 32px;
      padding: 0 12px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      white-space: nowrap;
      transition: all 0.15s ease;
    }

    button:hover {
      border-color: #8b949e;
      background: #30363d;
    }

    button:focus, input:focus, textarea:focus, select:focus {
      outline: 2px solid var(--focus);
      outline-offset: 1px;
    }

    button.primary {
      border-color: rgba(240, 246, 252, 0.1);
      background: var(--accent);
      color: #ffffff;
    }
    button.primary:hover {
      background: var(--accent-hover);
    }

    button.cyan {
      border-color: rgba(56, 189, 248, 0.3);
      background: #0369a1;
      color: #ffffff;
    }
    button.cyan:hover {
      background: #0284c7;
    }

    button.danger {
      border-color: rgba(248, 81, 73, 0.4);
      background: #8e1519;
      color: #ffffff;
    }
    button.danger:hover {
      background: var(--danger);
    }

    button.ghost {
      background: transparent;
      border-color: transparent;
    }
    button.ghost:hover {
      background: rgba(255, 255, 255, 0.08);
    }

    button[disabled] {
      opacity: 0.45;
      cursor: not-allowed;
      pointer-events: none;
    }

    .shell {
      height: 100vh;
      height: 100dvh;
      display: grid;
      grid-template-rows: 50px minmax(0, 1fr);
    }

    header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 16px;
      border-bottom: 1px solid var(--line);
      background: var(--panel);
      z-index: 10;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .brand-logo {
      background: linear-gradient(135deg, #38bdf8, #6366f1);
      color: #fff;
      font-weight: 800;
      font-size: 11px;
      padding: 3px 6px;
      border-radius: 4px;
      letter-spacing: 0.05em;
    }

    h1 {
      font-size: 15px;
      line-height: 1;
      margin: 0;
      font-weight: 600;
      color: var(--text);
      white-space: nowrap;
    }

    .header-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--muted);
      font-size: 12px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .badge-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 2px 8px;
      font-size: 11px;
      color: var(--text);
    }

    .badge-pill.active {
      background: rgba(46, 160, 67, 0.15);
      border-color: rgba(46, 160, 67, 0.4);
      color: #3fb950;
      font-weight: 600;
    }

    .header-actions {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .main {
      min-height: 0;
      display: grid;
      grid-template-columns: 310px minmax(0, 1fr);
    }

    aside {
      min-height: 0;
      border-right: 1px solid var(--line);
      background: #11151c;
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
    }

    .search {
      padding: 12px;
      display: grid;
      gap: 8px;
      border-bottom: 1px solid var(--line);
      background: var(--panel);
    }

    .search > input {
      width: 100%;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      min-height: 32px;
      padding: 6px 10px;
      color: var(--text);
      background: #0d1117;
      font-size: 13px;
    }

    .selection-tools {
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--muted);
      font-size: 12px;
    }

    .check-control {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
    }

    .user-list {
      min-height: 0;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .user-entry {
      display: grid;
      grid-template-columns: 24px minmax(0, 1fr);
      align-items: center;
      gap: 6px;
      border-radius: var(--radius);
      padding: 2px 4px;
      transition: background 0.15s ease;
    }

    .user-entry:hover {
      background: rgba(255, 255, 255, 0.03);
    }

    .user-entry.selected-delete {
      background: rgba(218, 54, 51, 0.1);
      border: 1px dashed rgba(218, 54, 51, 0.4);
    }

    .user-row {
      width: 100%;
      text-align: left;
      min-height: 60px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      cursor: pointer;
    }

    .user-row:hover {
      background: var(--panel-hover);
      border-color: #484f58;
    }

    .user-row.active {
      border-color: var(--cyan);
      background: rgba(56, 189, 248, 0.08);
      box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.2);
    }

    .user-row.login-active {
      border-left: 3px solid var(--accent);
    }

    .user-row-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .user-name-text {
      font-weight: 600;
      font-size: 13px;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-tag {
      font-size: 10px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .user-tag.active {
      background: #238636;
      color: #fff;
    }

    .user-tag.level {
      background: rgba(255, 255, 255, 0.08);
      color: var(--muted);
    }

    .user-row-desc {
      font-size: 11px;
      color: var(--muted);
      display: flex;
      gap: 6px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .workspace {
      min-width: 0;
      min-height: 0;
      display: grid;
      grid-template-rows: auto minmax(0, 1fr) auto;
      background: #090c10;
    }

    .nav-tabs {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 8px 16px 0;
      border-bottom: 1px solid var(--line);
      background: var(--panel);
    }

    .tab-btn {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 500;
      border-bottom: 2px solid transparent;
      border-radius: 0;
      cursor: pointer;
    }

    .tab-btn:hover {
      color: var(--text);
      background: transparent;
    }

    .tab-btn.active {
      color: var(--cyan);
      border-bottom-color: var(--cyan);
      font-weight: 600;
    }

    .tab-right-tools {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .tab-content {
      display: none;
      height: 100%;
      overflow-y: auto;
      padding: 16px;
    }

    .tab-content.active {
      display: block;
    }

    /* Cards & Forms */
    .card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .card-title {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--cyan);
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--line-subtle);
      padding-bottom: 8px;
      margin: 0;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 12px;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .form-field label {
      font-size: 11px;
      font-weight: 600;
      color: var(--muted);
      text-transform: uppercase;
    }

    .form-field input, .form-field select {
      width: 100%;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      min-height: 32px;
      padding: 6px 9px;
      color: var(--text);
      background: #0d1117;
      font-size: 13px;
    }

    .form-field input:disabled {
      background: rgba(255, 255, 255, 0.02);
      color: #6e7681;
    }

    /* Currency Cards */
    .currency-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 12px;
    }

    .currency-item {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .currency-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .currency-name {
      font-size: 12px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .currency-id {
      font-size: 10px;
      color: var(--muted);
      font-family: monospace;
    }

    .currency-input-row {
      display: flex;
      gap: 6px;
    }

    .currency-input-row input {
      flex: 1;
      min-width: 0;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 4px 8px;
      background: #0d1117;
      color: #fff;
      font-family: monospace;
      font-size: 13px;
    }

    .quick-btns {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .quick-btns button {
      min-height: 24px;
      padding: 0 6px;
      font-size: 11px;
      background: rgba(255, 255, 255, 0.05);
    }

    .quick-btns button:hover {
      background: rgba(255, 255, 255, 0.12);
    }

    /* Raw JSON View - Optimized */
    .raw-json-wrap {
      display: flex;
      flex-direction: column;
      height: 100%;
      gap: 8px;
    }

    .raw-json-toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .raw-json-toolbar select {
      border: 1px solid var(--line);
      border-radius: var(--radius);
      min-height: 32px;
      padding: 4px 8px;
      background: var(--panel);
      color: var(--text);
      font-size: 13px;
    }

    .editor-container {
      flex: 1;
      min-height: 0;
      position: relative;
    }

    textarea#jsonEditor {
      width: 100%;
      height: 100%;
      resize: none;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 12px;
      background: #090c10;
      color: #e6edf3;
      font-family: ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, monospace;
      font-size: 12px;
      line-height: 1.5;
      tab-size: 2;
      white-space: pre;
      overflow: auto;
    }

    /* Footer */
    .footer {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      padding: 10px 16px;
      border-top: 1px solid var(--line);
      background: var(--panel);
      z-index: 10;
    }

    .footer .spacer {
      flex: 1 1 auto;
    }

    .export-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .status {
      min-width: min(400px, 100%);
      color: var(--muted);
      font-size: 12px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .status.ok { color: var(--accent-hover); }
    .status.invalid { color: var(--danger-hover); }
    .status.warn { color: var(--gold); }

    .state {
      font-size: 12px;
      color: var(--muted);
    }
    .state.ok { color: var(--accent-hover); }
    .state.invalid { color: var(--danger-hover); }

    @media (max-width: 900px) {
      .main {
        grid-template-columns: 1fr;
        grid-template-rows: 240px minmax(0, 1fr);
      }
      aside {
        border-right: none;
        border-bottom: 1px solid var(--line);
      }
    }
  </style>
</head>
<body>
  <div class="shell">
    <header>
      <div class="brand">
        <span class="brand-logo">REVIVAL</span>
        <h1>User Manager</h1>
      </div>
      <div class="header-meta" id="dbMeta">Loading...</div>
      <div class="header-actions">
        <button id="reloadBtn" title="Reload from disk">Reload</button>
        <button id="importJsonBtn" title="Add profile from clipboard JSON or file">Import JSON</button>
        <input id="importJsonFileInput" type="file" accept="application/json,.json" hidden>
        <button id="newBtn" class="primary" title="Create new profile">New Profile</button>
      </div>
    </header>

    <div class="main">
      <aside>
        <div class="search">
          <input id="searchInput" type="search" autocomplete="off" placeholder="Search profiles...">
          <div class="selection-tools">
            <label class="check-control"><input id="selectVisibleInput" type="checkbox">Select all</label>
            <button id="clearDeleteSelectionBtn" class="ghost" type="button">Clear</button>
            <span id="userCount" style="color:var(--muted)">0 profiles</span>
            <span id="dirtyFlag" style="color:var(--gold);font-weight:600"></span>
          </div>
        </div>
        <div class="user-list" id="userList"></div>
      </aside>

      <section class="workspace">
        <div class="nav-tabs">
          <button class="tab-btn active" id="tabDashboardBtn" type="button">Dashboard</button>
          <button class="tab-btn" id="tabCurrencyBtn" type="button">Currencies</button>
          <button class="tab-btn" id="profileTab" type="button">Raw JSON</button>
          <button class="tab-btn" id="dbTab" type="button">Database JSON</button>
          <div class="tab-right-tools">
            <button id="loadJsonBtn" class="cyan">Load Profile JSON</button>
            <span class="state" id="jsonState">Ready</span>
          </div>
        </div>

        <!-- TAB 1: DASHBOARD -->
        <div class="tab-content active" id="contentDashboard">
          <div class="card-grid">
            <!-- Account Identity Card -->
            <div class="card">
              <h3 class="card-title">Profile Identity</h3>
              <div class="form-grid">
                <div class="form-field">
                  <label for="nicknameInput">Nickname</label>
                  <input id="nicknameInput" autocomplete="off" placeholder="Player Nickname">
                </div>
                <div class="form-field">
                  <label for="levelInput">Level</label>
                  <input id="levelInput" type="number" min="1" max="999" autocomplete="off">
                </div>
                <div class="form-field">
                  <label for="uidInput">User UID</label>
                  <input id="uidInput" autocomplete="off">
                </div>
                <div class="form-field">
                  <label for="friendInput">Friend Code</label>
                  <input id="friendInput" autocomplete="off">
                </div>
              </div>
              <div style="margin-top: 8px;">
                <button id="dashSwitchBtn" class="primary" style="width:100%; min-height: 36px;">
                  Set as Active Profile
                </button>
              </div>
            </div>

            <!-- Stats & Roster Card -->
            <div class="card">
              <h3 class="card-title">Roster & Progression</h3>
              <div class="form-grid">
                <div class="form-field">
                  <label>Units</label>
                  <input id="dashUnitsCount" readonly disabled value="0">
                </div>
                <div class="form-field">
                  <label>Ships</label>
                  <input id="dashShipsCount" readonly disabled value="0">
                </div>
                <div class="form-field">
                  <label>Operators</label>
                  <input id="dashOpsCount" readonly disabled value="0">
                </div>
                <div class="form-field">
                  <label>Equipment</label>
                  <input id="dashEquipsCount" readonly disabled value="0">
                </div>
              </div>
              <div style="font-size:11px; color:var(--muted); margin-top:4px;">
                Created: <span id="dashCreatedAt">-</span> | Last login: <span id="dashLastLogin">-</span>
              </div>
            </div>
          </div>

          <!-- Quick Resource Presets Card -->
          <div class="card">
            <h3 class="card-title">Resource Presets</h3>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button id="cheatMaxAllBtn" class="primary">Max All Currencies</button>
              <button id="cheatAddQuartzBtn" class="cyan">+500k Quartz</button>
              <button id="cheatAddBlackTicketsBtn" class="cyan">+1k Classified Contracts</button>
              <button id="cheatAddEterniumBtn">+500k Eternium</button>
              <button id="cheatAddTuningBtn">+10k Tuning Binaries</button>
            </div>
          </div>
        </div>

        <!-- TAB 2: CURRENCIES -->
        <div class="tab-content" id="contentCurrencies">
          <div class="currency-grid" id="currencyContainer">
            <!-- Dynamic Currencies will be rendered here -->
          </div>
        </div>

        <!-- TAB 3 & 4: RAW JSON EDITOR (OPTIMIZED & SECTIONED) -->
        <div class="tab-content" id="contentJson">
          <div class="raw-json-wrap">
            <div class="raw-json-toolbar">
              <label style="font-size:12px; color:var(--muted); font-weight:600;">View Section:</label>
              <select id="jsonSectionSelect">
                <option value="core">Core Profile (Fast)</option>
                <option value="inventory">Inventory Only</option>
                <option value="army">Army & Units Only</option>
                <option value="mainStory">Main Story Only</option>
                <option value="full">Full Profile (Slow)</option>
              </select>
              <button id="formatJsonBtn" class="ghost" type="button">Format JSON</button>
              <span id="jsonLineCount" style="font-size:11px; color:var(--muted); margin-left:auto;">0 lines</span>
            </div>
            <div class="editor-container">
              <textarea id="jsonEditor" spellcheck="false" autocomplete="off"></textarea>
            </div>
          </div>
        </div>

        <!-- FOOTER BAR -->
        <div class="footer">
          <button id="saveBtn" class="primary" title="Persist Changes">Save</button>
          <button id="switchBtn" class="cyan" title="Use selected profile on next login">Switch Active</button>
          <button id="repairBtn" title="Apply game defaults">Repair</button>
          <button id="tokensBtn" title="Regenerate tokens">Tokens</button>
          <button id="cloneBtn" title="Clone selected profile">Clone</button>
          <div class="export-actions">
            <button id="copyProfileBtn" title="Copy profile as JSON">Copy JSON</button>
            <button id="downloadProfileBtn" title="Download profile file">Export File</button>
          </div>
          <button id="deleteBtn" class="danger" title="Delete checked profiles">Delete Selected</button>
          <div class="spacer"></div>
          <span id="deleteCount" style="font-size:12px; color:var(--muted);">0 selected</span>
          <div class="status" id="statusLine">Ready</div>
        </div>
      </section>
    </div>
  </div>

  <script>
    const BASE_PATH = ${JSON.stringify(basePath)};
    const API = BASE_PATH + "/api";

    const CURRENCY_DEFS = [
      { id: "1", name: "Credits", icon: "🪙", defaultAdd: 10000000, labelAdd: "+10M" },
      { id: "2", name: "Eternium", icon: "⚡", defaultAdd: 100000, labelAdd: "+100k" },
      { id: "3", name: "Information", icon: "💡", defaultAdd: 100000, labelAdd: "+100k" },
      { id: "101", name: "Quartz", icon: "💎", defaultAdd: 50000, labelAdd: "+50k" },
      { id: "102", name: "Admin Coins", icon: "👑", defaultAdd: 10000, labelAdd: "+10k" },
      { id: "1001", name: "Employment Contract", icon: "🎫", defaultAdd: 100, labelAdd: "+100" },
      { id: "1034", name: "Classified Contract", icon: "🎟️", defaultAdd: 500, labelAdd: "+500" },
      { id: "1013", name: "Tuning Binary", icon: "🔧", defaultAdd: 1000, labelAdd: "+1k" },
      { id: "4", name: "Daily Ticket", icon: "🎫", defaultAdd: 10, labelAdd: "+10" },
      { id: "7", name: "Clothes Coupon", icon: "👗", defaultAdd: 100, labelAdd: "+100" }
    ];

    const state = {
      users: [],
      selectedUid: "",
      activeUid: "",
      profile: null,
      profileLoaded: false,
      profileOmittedFields: [],
      db: null,
      visibleUids: [],
      deleteSelectedUids: new Set(),
      mode: "profile",
      activeTab: "dashboard",
      jsonSection: "core",
      dirty: false,
      saving: false,
      loadingJson: false
    };

    const els = {
      dbMeta: document.getElementById("dbMeta"),
      reloadBtn: document.getElementById("reloadBtn"),
      importJsonBtn: document.getElementById("importJsonBtn"),
      importJsonFileInput: document.getElementById("importJsonFileInput"),
      newBtn: document.getElementById("newBtn"),
      searchInput: document.getElementById("searchInput"),
      selectVisibleInput: document.getElementById("selectVisibleInput"),
      clearDeleteSelectionBtn: document.getElementById("clearDeleteSelectionBtn"),
      userCount: document.getElementById("userCount"),
      deleteCount: document.getElementById("deleteCount"),
      dirtyFlag: document.getElementById("dirtyFlag"),
      userList: document.getElementById("userList"),
      tabDashboardBtn: document.getElementById("tabDashboardBtn"),
      tabCurrencyBtn: document.getElementById("tabCurrencyBtn"),
      profileTab: document.getElementById("profileTab"),
      dbTab: document.getElementById("dbTab"),
      contentDashboard: document.getElementById("contentDashboard"),
      contentCurrencies: document.getElementById("contentCurrencies"),
      contentJson: document.getElementById("contentJson"),
      loadJsonBtn: document.getElementById("loadJsonBtn"),
      jsonState: document.getElementById("jsonState"),
      jsonSectionSelect: document.getElementById("jsonSectionSelect"),
      formatJsonBtn: document.getElementById("formatJsonBtn"),
      jsonLineCount: document.getElementById("jsonLineCount"),
      jsonEditor: document.getElementById("jsonEditor"),
      nicknameInput: document.getElementById("nicknameInput"),
      uidInput: document.getElementById("uidInput"),
      friendInput: document.getElementById("friendInput"),
      levelInput: document.getElementById("levelInput"),
      dashSwitchBtn: document.getElementById("dashSwitchBtn"),
      dashUnitsCount: document.getElementById("dashUnitsCount"),
      dashShipsCount: document.getElementById("dashShipsCount"),
      dashOpsCount: document.getElementById("dashOpsCount"),
      dashEquipsCount: document.getElementById("dashEquipsCount"),
      dashCreatedAt: document.getElementById("dashCreatedAt"),
      dashLastLogin: document.getElementById("dashLastLogin"),
      cheatMaxAllBtn: document.getElementById("cheatMaxAllBtn"),
      cheatAddQuartzBtn: document.getElementById("cheatAddQuartzBtn"),
      cheatAddBlackTicketsBtn: document.getElementById("cheatAddBlackTicketsBtn"),
      cheatAddEterniumBtn: document.getElementById("cheatAddEterniumBtn"),
      cheatAddTuningBtn: document.getElementById("cheatAddTuningBtn"),
      currencyContainer: document.getElementById("currencyContainer"),
      saveBtn: document.getElementById("saveBtn"),
      repairBtn: document.getElementById("repairBtn"),
      tokensBtn: document.getElementById("tokensBtn"),
      cloneBtn: document.getElementById("cloneBtn"),
      copyProfileBtn: document.getElementById("copyProfileBtn"),
      downloadProfileBtn: document.getElementById("downloadProfileBtn"),
      switchBtn: document.getElementById("switchBtn"),
      deleteBtn: document.getElementById("deleteBtn"),
      statusLine: document.getElementById("statusLine")
    };

    function setStatus(text, kind) {
      els.statusLine.textContent = text || "";
      els.statusLine.className = "status " + (kind || "");
    }

    function setJsonState(text, kind) {
      els.jsonState.textContent = text || "";
      els.jsonState.className = "state " + (kind || "");
    }

    function setDirty(value) {
      state.dirty = Boolean(value);
      els.dirtyFlag.textContent = state.dirty ? "Unsaved" : "";
      els.saveBtn.disabled = state.saving || !state.dirty;
    }

    function formatDate(value) {
      if (!value) return "Never";
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
    }

    function formatBytes(value) {
      const number = Number(value || 0);
      if (number < 1024) return number + " B";
      if (number < 1024 * 1024) return (number / 1024).toFixed(1) + " KB";
      return (number / 1024 / 1024).toFixed(1) + " MB";
    }

    async function requestJson(path, options) {
      const response = await fetch(API + path, Object.assign({
        headers: { "Content-Type": "application/json" }
      }, options || {}));
      if (response.status === 204) return null;
      const text = await response.text();
      const payload = text ? JSON.parse(text) : null;
      if (!response.ok) {
        throw new Error(payload && payload.error ? payload.error : response.statusText);
      }
      return payload;
    }

    async function boot() {
      bindEvents();
      buildCurrencyUI();
      await refreshUsers();
      const activeUser = state.users.find(function (user) { return user.userUid === state.activeUid; });
      if (activeUser || state.users[0]) await selectUser((activeUser || state.users[0]).userUid);
      setStatus("Ready", "ok");
    }

    function bindEvents() {
      els.searchInput.addEventListener("input", renderUsers);
      els.reloadBtn.addEventListener("click", reloadFromDisk);
      els.importJsonBtn.addEventListener("click", importCopiedJson);
      els.newBtn.addEventListener("click", createProfile);
      
      els.tabDashboardBtn.addEventListener("click", function () { switchTab("dashboard"); });
      els.tabCurrencyBtn.addEventListener("click", function () { switchTab("currencies"); });
      els.profileTab.addEventListener("click", function () {
        state.mode = "profile";
        switchTab("json");
      });
      els.dbTab.addEventListener("click", function () {
        state.mode = "db";
        switchTab("json");
      });

      els.loadJsonBtn.addEventListener("click", loadCurrentJson);
      els.jsonSectionSelect.addEventListener("change", function () {
        state.jsonSection = els.jsonSectionSelect.value;
        syncEditorFromState();
      });
      els.formatJsonBtn.addEventListener("click", formatEditorJson);

      els.jsonEditor.addEventListener("input", function () {
        setDirty(true);
        validateEditor();
      });

      els.nicknameInput.addEventListener("input", function () {
        if (!state.profile) return;
        state.profile.nickname = els.nicknameInput.value;
        setDirty(true);
      });
      els.uidInput.addEventListener("input", function () {
        if (!state.profile) return;
        state.profile.userUid = els.uidInput.value.trim();
        setDirty(true);
      });
      els.friendInput.addEventListener("input", function () {
        if (!state.profile) return;
        state.profile.friendCode = els.friendInput.value.trim();
        setDirty(true);
      });
      els.levelInput.addEventListener("input", function () {
        if (!state.profile) return;
        const val = parseInt(els.levelInput.value, 10);
        state.profile.level = isNaN(val) ? 1 : val;
        setDirty(true);
      });

      els.dashSwitchBtn.addEventListener("click", switchProfile);
      els.switchBtn.addEventListener("click", switchProfile);
      els.saveBtn.addEventListener("click", saveCurrent);
      els.repairBtn.addEventListener("click", repairProfile);
      els.tokensBtn.addEventListener("click", regenerateTokens);
      els.cloneBtn.addEventListener("click", cloneProfile);
      els.copyProfileBtn.addEventListener("click", copyProfileJson);
      els.downloadProfileBtn.addEventListener("click", downloadProfileJson);
      els.deleteBtn.addEventListener("click", deleteProfile);

      els.cheatMaxAllBtn.addEventListener("click", function () {
        CURRENCY_DEFS.forEach(function (c) { setMiscItemCount(c.id, "999999999"); });
        refreshCurrencyInputs();
        setDirty(true);
        setStatus("Maxed all currencies", "ok");
      });
      els.cheatAddQuartzBtn.addEventListener("click", function () {
        addMiscItemCount("101", 500000);
        refreshCurrencyInputs();
        setDirty(true);
        setStatus("Added 500k Quartz", "ok");
      });
      els.cheatAddBlackTicketsBtn.addEventListener("click", function () {
        addMiscItemCount("1034", 1000);
        refreshCurrencyInputs();
        setDirty(true);
        setStatus("Added 1k Classified Contracts", "ok");
      });
      els.cheatAddEterniumBtn.addEventListener("click", function () {
        addMiscItemCount("2", 500000);
        refreshCurrencyInputs();
        setDirty(true);
        setStatus("Added 500k Eternium", "ok");
      });
      els.cheatAddTuningBtn.addEventListener("click", function () {
        addMiscItemCount("1013", 10000);
        refreshCurrencyInputs();
        setDirty(true);
        setStatus("Added 10k Tuning Binaries", "ok");
      });

      els.selectVisibleInput.addEventListener("change", function () {
        for (const uid of state.visibleUids) {
          setDeleteSelection(uid, els.selectVisibleInput.checked);
        }
        renderUsers();
      });
      els.clearDeleteSelectionBtn.addEventListener("click", function () {
        state.deleteSelectedUids.clear();
        renderUsers();
      });
    }

    function switchTab(tab) {
      state.activeTab = tab;
      els.tabDashboardBtn.classList.toggle("active", tab === "dashboard");
      els.tabCurrencyBtn.classList.toggle("active", tab === "currencies");
      els.profileTab.classList.toggle("active", tab === "json" && state.mode === "profile");
      els.dbTab.classList.toggle("active", tab === "json" && state.mode === "db");

      els.contentDashboard.classList.toggle("active", tab === "dashboard");
      els.contentCurrencies.classList.toggle("active", tab === "currencies");
      els.contentJson.classList.toggle("active", tab === "json");

      if (tab === "json") {
        syncEditorFromState();
      }
    }

    function buildCurrencyUI() {
      els.currencyContainer.innerHTML = "";
      CURRENCY_DEFS.forEach(function (cur) {
        const item = document.createElement("div");
        item.className = "currency-item";
        item.innerHTML =
          '<div class="currency-header">' +
            '<span class="currency-name">' + cur.icon + " " + cur.name + '</span>' +
            '<span class="currency-id">ID ' + cur.id + '</span>' +
          '</div>' +
          '<div class="currency-input-row">' +
            '<input type="text" id="cur_input_' + cur.id + '" value="0">' +
          '</div>' +
          '<div class="quick-btns">' +
            '<button type="button" id="cur_add_' + cur.id + '">' + cur.labelAdd + '</button>' +
            '<button type="button" id="cur_max_' + cur.id + '">Max</button>' +
            '<button type="button" id="cur_zero_' + cur.id + '">0</button>' +
          '</div>';
        
        els.currencyContainer.appendChild(item);

        const inp = item.querySelector("#cur_input_" + cur.id);
        inp.addEventListener("change", function () {
          setMiscItemCount(cur.id, inp.value.trim());
          setDirty(true);
        });

        item.querySelector("#cur_add_" + cur.id).addEventListener("click", function () {
          addMiscItemCount(cur.id, cur.defaultAdd);
          refreshCurrencyInputs();
          setDirty(true);
        });
        item.querySelector("#cur_max_" + cur.id).addEventListener("click", function () {
          setMiscItemCount(cur.id, "999999999");
          refreshCurrencyInputs();
          setDirty(true);
        });
        item.querySelector("#cur_zero_" + cur.id).addEventListener("click", function () {
          setMiscItemCount(cur.id, "0");
          refreshCurrencyInputs();
          setDirty(true);
        });
      });
    }

    function getMiscItem(id) {
      if (!state.profile || !state.profile.inventory || !state.profile.inventory.misc) return null;
      return state.profile.inventory.misc[String(id)] || null;
    }

    function setMiscItemCount(id, count) {
      if (!state.profile) return;
      if (!state.profile.inventory) state.profile.inventory = {};
      if (!state.profile.inventory.misc) state.profile.inventory.misc = {};
      const sid = String(id);
      if (!state.profile.inventory.misc[sid]) {
        state.profile.inventory.misc[sid] = {
          itemId: Number(id),
          countFree: String(count),
          countPaid: "0",
          bonusRatio: 0,
          regDate: "5250669867762107904"
        };
      } else {
        state.profile.inventory.misc[sid].countFree = String(count);
      }
    }

    function addMiscItemCount(id, add) {
      const item = getMiscItem(id);
      let cur = 0n;
      try {
        cur = BigInt(item && item.countFree ? item.countFree : "0");
      } catch (_) { cur = 0n; }
      const next = cur + BigInt(add);
      setMiscItemCount(id, next.toString());
    }

    function refreshCurrencyInputs() {
      CURRENCY_DEFS.forEach(function (cur) {
        const inp = document.getElementById("cur_input_" + cur.id);
        if (!inp) return;
        const item = getMiscItem(cur.id);
        inp.value = item && item.countFree ? item.countFree : "0";
      });
    }

    async function refreshUsers() {
      const payload = await requestJson("/users");
      state.users = payload.users || [];
      pruneDeleteSelection();
      renderMeta(payload.meta);
      renderUsers();
    }

    function renderMeta(meta) {
      if (!meta) return;
      state.activeUid = meta.activeUserUid || "";
      const activeUser = state.users.find(function (u) { return u.userUid === state.activeUid; });
      const activeName = activeUser ? activeUser.nickname : (state.activeUid || "None");
      els.dbMeta.innerHTML =
        '<span class="badge-pill">' + meta.userCount + ' Profiles</span>' +
        '<span class="badge-pill active">Active: ' + activeName + '</span>' +
        '<span class="badge-pill">' + formatBytes(meta.sizeBytes) + '</span>';
    }

    function getFilteredUsers() {
      const query = els.searchInput.value.trim().toLowerCase();
      return state.users.filter(function (user) {
        const haystack = [user.userUid, user.friendCode, user.nickname, user.steamStableId, user.deviceUid, user.officialUserUid].join(" ").toLowerCase();
        return !query || haystack.indexOf(query) !== -1;
      });
    }

    function renderUsers() {
      const filtered = getFilteredUsers();
      state.visibleUids = filtered.map(function (user) { return user.userUid; });
      els.userCount.textContent = filtered.length + " / " + state.users.length + " profiles";
      els.userList.innerHTML = "";

      for (const user of filtered) {
        const entry = document.createElement("div");
        entry.className = "user-entry" + (state.deleteSelectedUids.has(user.userUid) ? " selected-delete" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = state.deleteSelectedUids.has(user.userUid);
        checkbox.setAttribute("aria-label", "Select " + (user.nickname || user.userUid) + " for deletion");
        checkbox.addEventListener("click", function (event) { event.stopPropagation(); });
        checkbox.addEventListener("change", function () {
          setDeleteSelection(user.userUid, checkbox.checked);
          renderUsers();
        });

        const row = document.createElement("div");
        const isLoginActive = user.isActive || user.userUid === state.activeUid;
        row.className = "user-row" + (user.userUid === state.selectedUid ? " active" : "") + (isLoginActive ? " login-active" : "");
        row.innerHTML =
          '<div class="user-row-header">' +
            '<span class="user-name-text">' + (user.nickname || "(unnamed)") + '</span>' +
            (isLoginActive ? '<span class="user-tag active">ACTIVE</span>' : '<span class="user-tag level">Lv ' + (user.level || 1) + '</span>') +
          '</div>' +
          '<div class="user-row-desc">UID ' + user.userUid + ' · FC ' + user.friendCode + '</div>' +
          '<div class="user-row-desc">Units: ' + (user.units || 0) + ' · Ships: ' + (user.ships || 0) + ' · Equips: ' + (user.equips || 0) + '</div>';

        row.addEventListener("click", function () { selectUser(user.userUid); });

        entry.appendChild(checkbox);
        entry.appendChild(row);
        els.userList.appendChild(entry);
      }
      renderDeleteSelectionControls();
    }

    function setDeleteSelection(uid, selected) {
      if (!uid) return;
      if (selected) state.deleteSelectedUids.add(uid);
      else state.deleteSelectedUids.delete(uid);
    }

    function pruneDeleteSelection() {
      const liveUids = new Set(state.users.map(function (user) { return user.userUid; }));
      for (const uid of Array.from(state.deleteSelectedUids)) {
        if (!liveUids.has(uid)) state.deleteSelectedUids.delete(uid);
      }
    }

    function renderDeleteSelectionControls() {
      pruneDeleteSelection();
      const selectedCount = state.deleteSelectedUids.size;
      const visibleCount = state.visibleUids.length;
      const selectedVisibleCount = state.visibleUids.filter(function (uid) { return state.deleteSelectedUids.has(uid); }).length;
      els.deleteCount.textContent = selectedCount + " selected";
      els.deleteBtn.disabled = selectedCount === 0;
      els.clearDeleteSelectionBtn.disabled = selectedCount === 0;
      els.selectVisibleInput.disabled = visibleCount === 0;
      els.selectVisibleInput.checked = visibleCount > 0 && selectedVisibleCount === visibleCount;
      els.selectVisibleInput.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visibleCount;
    }

    function findUserSummary(uid) {
      return state.users.find(function (user) { return user.userUid === uid; }) || null;
    }

    async function selectUser(uid) {
      if (state.dirty && !window.confirm("Discard unsaved edits?")) return;
      const summary = findUserSummary(uid);
      if (!summary) throw new Error("Profile " + uid + " was not found.");
      state.selectedUid = uid;
      state.profile = summary;
      state.profileLoaded = false;
      state.profileOmittedFields = [];
      renderProfileUI();
      renderUsers();
      await loadCurrentJson();
    }

    function isCurrentJsonLoaded() {
      return state.mode === "profile" ? state.profileLoaded : Boolean(state.db);
    }

    function renderProfileUI() {
      const profileMode = state.mode === "profile";
      const user = state.profile;
      const isLoginActive = user && (user.isActive || user.userUid === state.activeUid);

      els.nicknameInput.value = user ? (user.nickname || "") : "";
      els.uidInput.value = user ? (user.userUid || "") : "";
      els.friendInput.value = user ? (user.friendCode || "") : "";
      els.levelInput.value = user && user.level != null ? user.level : 1;

      els.dashUnitsCount.value = user ? (user.units || 0) : 0;
      els.dashShipsCount.value = user ? (user.ships || 0) : 0;
      els.dashOpsCount.value = user ? (user.operators || 0) : 0;
      els.dashEquipsCount.value = user ? (user.equips || 0) : 0;
      els.dashCreatedAt.textContent = user && user.createdAt ? formatDate(user.createdAt) : "-";
      els.dashLastLogin.textContent = user && user.lastLoginAt ? formatDate(user.lastLoginAt) : "Never";

      if (isLoginActive) {
        els.dashSwitchBtn.textContent = "Active Profile";
        els.dashSwitchBtn.disabled = true;
        els.dashSwitchBtn.className = "primary";
      } else {
        els.dashSwitchBtn.textContent = "Set as Active Profile";
        els.dashSwitchBtn.disabled = !state.selectedUid;
        els.dashSwitchBtn.className = "cyan";
      }

      els.repairBtn.disabled = !profileMode || !state.selectedUid;
      els.tokensBtn.disabled = !profileMode || !state.selectedUid;
      els.cloneBtn.disabled = !profileMode || !state.selectedUid;
      els.copyProfileBtn.disabled = !profileMode || !state.selectedUid;
      els.downloadProfileBtn.disabled = !profileMode || !state.selectedUid;
      els.switchBtn.disabled = !profileMode || !state.selectedUid || state.selectedUid === state.activeUid;

      refreshCurrencyInputs();
      setDirty(false);
    }

    async function loadCurrentJson() {
      if (state.loadingJson) return;
      state.loadingJson = true;
      els.loadJsonBtn.textContent = "Loading...";
      els.loadJsonBtn.disabled = true;
      setStatus(state.mode === "profile" ? "Loading profile JSON" : "Loading database JSON", "warn");
      try {
        if (state.mode === "profile") {
          if (!state.selectedUid) throw new Error("Select a profile first.");
          const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid) + "?view=editor");
          state.profile = payload.user;
          state.profileLoaded = true;
          state.profileOmittedFields = payload.omittedFields || [];
          renderMeta(payload.meta);
          renderProfileUI();
          syncEditorFromState();
          setStatus("Loaded profile " + state.selectedUid, "ok");
        } else {
          const payload = await requestJson("/db");
          state.db = payload.db;
          state.users = payload.users || state.users;
          renderMeta(payload.meta);
          renderUsers();
          syncEditorFromState();
          setStatus("Loaded database JSON", "ok");
        }
      } catch (err) {
        setStatus(err.message, "invalid");
      } finally {
        state.loadingJson = false;
        els.loadJsonBtn.textContent = state.mode === "profile" ? "Load Profile JSON" : "Load Database JSON";
        els.loadJsonBtn.disabled = false;
      }
    }

    function syncEditorFromState() {
      if (state.mode === "db") {
        els.jsonEditor.value = state.db ? JSON.stringify(state.db, null, 2) : "";
        updateLineCount();
        validateEditor();
        return;
      }

      if (!state.profileLoaded || !state.profile) {
        els.jsonEditor.value = "";
        setJsonState("Not loaded", "");
        updateLineCount();
        return;
      }

      let dataToDisplay = null;
      const section = state.jsonSection;

      if (section === "core") {
        dataToDisplay = Object.assign({}, state.profile);
        if (dataToDisplay.mainStory) {
          dataToDisplay.mainStory = {
            _note: "Static stages omitted from editor. Preserved on save.",
            unlocked: dataToDisplay.mainStory.unlocked || [],
            completed: dataToDisplay.mainStory.completed || []
          };
        }
      } else if (section === "inventory") {
        dataToDisplay = state.profile.inventory || {};
      } else if (section === "army") {
        dataToDisplay = state.profile.army || {};
      } else if (section === "mainStory") {
        dataToDisplay = state.profile.mainStory || {};
      } else {
        dataToDisplay = state.profile;
      }

      els.jsonEditor.value = JSON.stringify(dataToDisplay, null, 2);
      updateLineCount();
      validateEditor();
    }

    function updateLineCount() {
      const text = els.jsonEditor.value;
      if (!text) {
        els.jsonLineCount.textContent = "0 lines";
        return;
      }
      const lines = text.split("\n").length;
      els.jsonLineCount.textContent = lines.toLocaleString() + " lines (" + formatBytes(text.length) + ")";
    }

    function formatEditorJson() {
      try {
        const parsed = JSON.parse(els.jsonEditor.value);
        els.jsonEditor.value = JSON.stringify(parsed, null, 2);
        updateLineCount();
        validateEditor();
      } catch (err) {
        setJsonState(err.message, "invalid");
      }
    }

    function parseEditor() {
      return JSON.parse(els.jsonEditor.value);
    }

    function validateEditor() {
      if (!isCurrentJsonLoaded()) {
        setJsonState("Not loaded", "");
        return false;
      }
      try {
        const parsed = parseEditor();
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          setJsonState("JSON object required", "invalid");
          return false;
        }
        setJsonState("JSON valid", "ok");
        return true;
      } catch (err) {
        setJsonState(err.message, "invalid");
        return false;
      }
    }

    async function saveCurrent() {
      state.saving = true;
      els.saveBtn.disabled = true;
      setStatus("Saving...", "warn");
      try {
        if (state.mode === "profile") {
          if (state.activeTab === "json" && state.profileLoaded) {
            if (!validateEditor()) throw new Error("JSON editor has invalid syntax.");
            const parsed = parseEditor();
            if (state.jsonSection === "full") {
              state.profile = parsed;
            } else if (state.jsonSection === "core") {
              const keepMainStory = state.profile.mainStory;
              state.profile = Object.assign({}, state.profile, parsed);
              if (keepMainStory && (!parsed.mainStory || !parsed.mainStory.stages)) {
                state.profile.mainStory = keepMainStory;
              }
            } else if (state.jsonSection === "inventory") {
              state.profile.inventory = parsed;
            } else if (state.jsonSection === "army") {
              state.profile.army = parsed;
            } else if (state.jsonSection === "mainStory") {
              state.profile.mainStory = parsed;
            }
          }

          const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid), {
            method: "PUT",
            body: JSON.stringify({ user: state.profile, preserveArchivedFields: true })
          });

          state.selectedUid = String(payload.user && payload.user.userUid || state.profile.userUid || state.selectedUid);
          state.profile = payload.user;
          state.profileLoaded = true;
          state.users = payload.users || state.users;
          renderMeta(payload.meta);
          renderProfileUI();
          renderUsers();
          syncEditorFromState();
          setStatus("Saved profile " + state.selectedUid, "ok");
        } else {
          if (!validateEditor()) throw new Error("JSON editor has invalid syntax.");
          const parsed = parseEditor();
          const payload = await requestJson("/db", {
            method: "PUT",
            body: JSON.stringify(parsed)
          });
          state.db = parsed;
          state.users = payload.users || [];
          renderMeta(payload.meta);
          renderUsers();
          setStatus("Saved database", "ok");
        }
        setDirty(false);
      } catch (err) {
        setStatus(err.message, "invalid");
      } finally {
        state.saving = false;
        els.saveBtn.disabled = !state.dirty;
      }
    }

    async function switchProfile() {
      if (!state.selectedUid) return;
      if (state.dirty && !window.confirm("Save changes before switching?")) return;
      setStatus("Switching to " + state.selectedUid + "...", "warn");
      try {
        const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid) + "/switch", {
          method: "POST",
          body: "{}"
        });
        state.users = payload.users || state.users;
        renderMeta(payload.meta);
        renderUsers();
        renderProfileUI();
        setStatus("Switched active profile to " + (payload.user.nickname || state.selectedUid), "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      }
    }

    async function reloadFromDisk() {
      if (state.dirty && !window.confirm("Discard unsaved edits?")) return;
      const payload = await requestJson("/reload", { method: "POST", body: "{}" });
      state.db = null;
      state.users = payload.users || [];
      renderMeta(payload.meta);
      renderUsers();
      const current = findUserSummary(state.selectedUid);
      const active = findUserSummary(state.activeUid);
      const next = current || active || state.users[0] || null;
      state.selectedUid = next ? next.userUid : "";
      state.profile = next;
      state.profileLoaded = false;
      state.profileOmittedFields = [];
      renderProfileUI();
      setStatus("Reloaded from disk", "ok");
    }

    async function createProfile() {
      const payload = await requestJson("/users", {
        method: "POST",
        body: JSON.stringify({ nickname: "LocalAdmin" })
      });
      state.users = payload.users || [];
      renderMeta(payload.meta);
      renderUsers();
      await selectUser(payload.user.userUid);
      setStatus("Created " + payload.user.userUid, "ok");
    }

    async function repairProfile() {
      if (!state.selectedUid) return;
      setStatus("Repairing profile " + state.selectedUid, "warn");
      try {
        const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid) + "/repair", {
          method: "POST",
          body: "{}"
        });
        state.users = payload.users || state.users;
        state.profile = payload.user;
        state.profileLoaded = true;
        renderMeta(payload.meta);
        renderProfileUI();
        renderUsers();
        syncEditorFromState();
        setStatus("Repaired profile " + state.selectedUid, "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      }
    }

    async function regenerateTokens() {
      if (!state.selectedUid) return;
      setStatus("Regenerating tokens...", "warn");
      try {
        const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid) + "/tokens", {
          method: "POST",
          body: "{}"
        });
        state.users = payload.users || state.users;
        state.profile = payload.user;
        state.profileLoaded = true;
        renderMeta(payload.meta);
        renderProfileUI();
        syncEditorFromState();
        setStatus("Regenerated tokens for " + state.selectedUid, "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      }
    }

    async function cloneProfile() {
      if (!state.selectedUid) return;
      setStatus("Cloning profile " + state.selectedUid, "warn");
      try {
        const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid) + "/clone", {
          method: "POST",
          body: "{}"
        });
        state.users = payload.users || state.users;
        renderMeta(payload.meta);
        renderUsers();
        await selectUser(payload.user.userUid);
        setStatus("Cloned to " + payload.user.userUid, "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      }
    }

    async function copyProfileJson() {
      if (!state.selectedUid) return;
      setStatus("Exporting profile...", "warn");
      try {
        const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid) + "/export-json");
        const text = JSON.stringify(payload.db, null, 2);
        await navigator.clipboard.writeText(text);
        setStatus("Copied profile JSON to clipboard", "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      }
    }

    async function downloadProfileJson() {
      if (!state.selectedUid) return;
      try {
        const payload = await requestJson("/users/" + encodeURIComponent(state.selectedUid) + "/export-json");
        const blob = new Blob([JSON.stringify(payload.db, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = payload.fileName || ("users-" + state.selectedUid + ".json");
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setStatus("Downloaded " + a.download, "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      }
    }

    async function deleteProfile() {
      const selected = Array.from(state.deleteSelectedUids);
      if (selected.length === 0) return;
      if (!window.confirm("Delete " + selected.length + " profile(s)? This cannot be undone.")) return;
      setStatus("Deleting profiles...", "warn");
      try {
        const payload = await requestJson("/users/delete-selected", {
          method: "POST",
          body: JSON.stringify({ userUids: selected })
        });
        state.users = payload.users || [];
        state.deleteSelectedUids.clear();
        renderMeta(payload.meta);
        renderUsers();
        const next = state.users[0];
        if (next) await selectUser(next.userUid);
        setStatus("Deleted " + payload.deletedUserUids.length + " profile(s)", "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      }
    }

    async function importCopiedJson() {
      if (state.dirty && !window.confirm("Discard unsaved edits before adding profile?")) return;
      els.importJsonBtn.disabled = true;
      setStatus("Reading copied JSON...", "warn");
      try {
        const text = await navigator.clipboard.readText();
        if (!text) throw new Error("Clipboard is empty.");
        const parsed = JSON.parse(text);
        const payload = await requestJson("/users/import-json-profile", {
          method: "POST",
          body: JSON.stringify(parsed.db || parsed)
        });
        state.db = null;
        state.users = payload.users || [];
        state.deleteSelectedUids.clear();
        renderMeta(payload.meta);
        renderUsers();
        if (payload.user && payload.user.userUid) await selectUser(payload.user.userUid);
        setStatus("Imported profile successfully", "ok");
      } catch (err) {
        setStatus(err.message, "invalid");
      } finally {
        els.importJsonBtn.disabled = false;
      }
    }

    boot().catch(function (err) {
      console.error(err);
      setStatus(err.message || "Failed to initialize", "invalid");
    });
  </script>
</body>
</html>`;
}

module.exports = {
  buildUserManagerHtml,
};
