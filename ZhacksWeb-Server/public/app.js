// Zhacks Web - Ultraviolet Proxy Edition

// State Management
let tabs = [];
let activeTabId = null;
let tabCounter = 0;
let incognitoMode = false;
let history = {};
let connection = null;

// Register Ultraviolet Service Worker
async function registerSW() {
    if ('serviceWorker' in navigator) {
        try {
            await navigator.serviceWorker.register('/uv/uv.sw.js', {
                scope: '/uv/service/'
            });
            console.log('✅ Ultraviolet Service Worker registered');
            
            // Initialize BareMux
            if (typeof BareMux !== 'undefined') {
                connection = new BareMux.BareMuxConnection('/baremux/worker.js');
                
                // Set transport to Epoxy (Wisp)
                const wispUrl = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/wisp/';
                await connection.setTransport('/epoxy/index.mjs', [{ wisp: wispUrl }]);
                console.log('✅ BareMux transport configured');
            }
            
        } catch (error) {
            console.error('❌ Service Worker registration failed:', error);
        }
    }
}

// Initialize on page load
window.addEventListener('load', async () => {
    await registerSW();
    createNewTab();
    setupKeyboardShortcuts();
});

// Tab Management
function createNewTab() {
    const tabId = `tab-${tabCounter++}`;
    
    const tab = {
        id: tabId,
        title: 'New Tab',
        url: ''
    };
    
    tabs.push(tab);
    history[tabId] = {
        urls: [],
        index: -1
    };
    
    renderTabs();
    renderTabContent(tabId);
    switchTab(tabId);
}

function renderTabs() {
    const container = document.getElementById('tabs-container');
    container.innerHTML = '';
    
    tabs.forEach(tab => {
        const tabEl = document.createElement('div');
        tabEl.className = `tab ${tab.id === activeTabId ? 'active' : ''}`;
        tabEl.onclick = () => switchTab(tab.id);
        
        tabEl.innerHTML = `
            <span class="tab-title">${tab.title}</span>
            ${tabs.length > 1 ? `<span class="tab-close" onclick="event.stopPropagation(); closeTab('${tab.id}')">✕</span>` : ''}
        `;
        
        container.appendChild(tabEl);
    });
    
    const newTabBtn = document.createElement('button');
    newTabBtn.className = 'new-tab-btn';
    newTabBtn.textContent = '+';
    newTabBtn.onclick = createNewTab;
    container.appendChild(newTabBtn);
}

function renderTabContent(tabId) {
    const content = document.getElementById('content');
    
    const tabContent = document.createElement('div');
    tabContent.id = `content-${tabId}`;
    tabContent.className = 'tab-content';
    
    const tab = tabs.find(t => t.id === tabId);
    
    if (!tab.url) {
        tabContent.innerHTML = getWelcomeScreen();
    } else {
        tabContent.innerHTML = `<iframe id="frame-${tabId}" src="" style="width: 100%; height: 100%; border: none; background: white;"></iframe>`;
    }
    
    content.appendChild(tabContent);
}

function getWelcomeScreen() {
    return `
        <div class="welcome-screen">
            <div class="welcome-logo">🎭</div>
            <div class="welcome-title">ZHACKS WEB</div>
            <div class="welcome-subtitle">Powered by Ultraviolet Proxy</div>
            <div class="quick-links">
                <div class="quick-link" onclick="quickNavigate('google.com')">
                    <div class="quick-link-icon">🔍</div>
                    <div class="quick-link-name">Google</div>
                </div>
                <div class="quick-link" onclick="quickNavigate('github.com')">
                    <div class="quick-link-icon">💻</div>
                    <div class="quick-link-name">GitHub</div>
                </div>
                <div class="quick-link" onclick="quickNavigate('youtube.com')">
                    <div class="quick-link-icon">📺</div>
                    <div class="quick-link-name">YouTube</div>
                </div>
                <div class="quick-link" onclick="quickNavigate('reddit.com')">
                    <div class="quick-link-icon">🗨️</div>
                    <div class="quick-link-name">Reddit</div>
                </div>
            </div>
        </div>
    `;
}

function switchTab(tabId) {
    activeTabId = tabId;
    
    document.querySelectorAll('.tab-content').forEach(el => {
        el.classList.remove('active');
    });
    
    document.getElementById(`content-${tabId}`).classList.add('active');
    
    renderTabs();
    
    const tab = tabs.find(t => t.id === tabId);
    document.getElementById('url-input').value = tab.url || '';
}

function closeTab(tabId) {
    if (tabs.length === 1) return;
    
    const index = tabs.findIndex(t => t.id === tabId);
    tabs.splice(index, 1);
    
    document.getElementById(`content-${tabId}`).remove();
    delete history[tabId];
    
    if (activeTabId === tabId) {
        const newActiveTab = tabs[Math.max(0, index - 1)];
        switchTab(newActiveTab.id);
    }
    
    renderTabs();
}

// URL Formatting
function formatUrl(url) {
    url = url.trim();
    if (!url) return '';
    
    // Check if it's a search query
    const searchEngine = document.getElementById('search-engine')?.value || 'duckduckgo';
    if (!url.includes('.') && !url.startsWith('http')) {
        const searchEngines = {
            duckduckgo: 'https://duckduckgo.com/?q=',
            google: 'https://www.google.com/search?q=',
            bing: 'https://www.bing.com/search?q='
        };
        return searchEngines[searchEngine] + encodeURIComponent(url);
    }
    
    if (!url.match(/^https?:\/\//i)) {
        url = 'https://' + url;
    }
    
    return url;
}

// Load URL with Ultraviolet
function loadUrl() {
    const input = document.getElementById('url-input').value;
    const url = formatUrl(input);
    
    if (!url) {
        updateStatus('Please enter a valid URL', 'error');
        return;
    }
    
    const tab = tabs.find(t => t.id === activeTabId);
    tab.url = url;
    
    // Update title
    try {
        const urlObj = new URL(url);
        tab.title = urlObj.hostname;
    } catch (e) {
        tab.title = url.substring(0, 20);
    }
    
    // Add to history
    const hist = history[activeTabId];
    if (hist.index < hist.urls.length - 1) {
        hist.urls = hist.urls.slice(0, hist.index + 1);
    }
    hist.urls.push(url);
    hist.index = hist.urls.length - 1;
    
    // Update content
    const contentEl = document.getElementById(`content-${activeTabId}`);
    contentEl.innerHTML = `<iframe id="frame-${activeTabId}" src="" style="width: 100%; height: 100%; border: none; background: white;"></iframe>`;
    
    loadIntoFrame(url);
    renderTabs();
}

function loadIntoFrame(url) {
    showLoading();
    updateStatus('Loading...', 'loading');
    
    const frameId = `frame-${activeTabId}`;
    const frame = document.getElementById(frameId);
    
    if (!frame) {
        hideLoading();
        return;
    }
    
    // Encode URL with Ultraviolet
    const encodedUrl = __uv$config.prefix + __uv$config.encodeUrl(url);
    
    frame.src = encodedUrl;
    
    frame.onload = () => {
        hideLoading();
        updateStatus('Loaded: ' + url, 'success');
    };
    
    frame.onerror = () => {
        hideLoading();
        updateStatus('Error loading page', 'error');
    };
}

// Navigation Controls
function navigateBack() {
    const hist = history[activeTabId];
    if (hist.index > 0) {
        hist.index--;
        const url = hist.urls[hist.index];
        const tab = tabs.find(t => t.id === activeTabId);
        tab.url = url;
        document.getElementById('url-input').value = url;
        loadIntoFrame(url);
    }
}

function navigateForward() {
    const hist = history[activeTabId];
    if (hist.index < hist.urls.length - 1) {
        hist.index++;
        const url = hist.urls[hist.index];
        const tab = tabs.find(t => t.id === activeTabId);
        tab.url = url;
        document.getElementById('url-input').value = url;
        loadIntoFrame(url);
    }
}

function reloadPage() {
    const tab = tabs.find(t => t.id === activeTabId);
    if (tab.url) {
        loadIntoFrame(tab.url);
    }
}

function goHome() {
    document.getElementById('url-input').value = '';
    const tab = tabs.find(t => t.id === activeTabId);
    tab.url = '';
    tab.title = 'New Tab';
    renderTabs();
    
    const contentEl = document.getElementById(`content-${activeTabId}`);
    contentEl.innerHTML = getWelcomeScreen();
}

function quickNavigate(url) {
    document.getElementById('url-input').value = url;
    loadUrl();
}

// UI Controls
function toggleIncognito() {
    incognitoMode = !incognitoMode;
    const indicator = document.getElementById('mode-indicator');
    if (incognitoMode) {
        indicator.classList.add('active');
        updateStatus('Incognito mode enabled', 'success');
    } else {
        indicator.classList.remove('active');
        updateStatus('Incognito mode disabled', 'success');
    }
}

function toggleSettings() {
    const panel = document.getElementById('settings-panel');
    panel.classList.toggle('open');
}

function updateStatus(text, type) {
    document.getElementById('status-text').textContent = text;
}

function showLoading() {
    document.getElementById('loading').classList.add('show');
}

function hideLoading() {
    document.getElementById('loading').classList.remove('show');
}

// Keyboard Shortcuts
function setupKeyboardShortcuts() {
    document.getElementById('url-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') loadUrl();
    });

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 't') {
            e.preventDefault();
            createNewTab();
        }
        if (e.ctrlKey && e.key === 'w') {
            e.preventDefault();
            if (tabs.length > 1) closeTab(activeTabId);
        }
        if (e.ctrlKey && e.shiftKey && e.key === 'N') {
            e.preventDefault();
            toggleIncognito();
        }
    });
}
