document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const userLoggedIn = sessionStorage.getItem('userLoggedIn');
    const loggedInUsername = sessionStorage.getItem('username');
    
    if (!userLoggedIn || userLoggedIn !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    
    // Update profile with logged in user info
    if (loggedInUsername) {
        const profileName = document.querySelector('.profile-name');
        const profileDetails = document.querySelector('.profile-details h3');
        
        if (profileName) profileName.textContent = loggedInUsername;
        if (profileDetails) profileDetails.textContent = loggedInUsername.charAt(0).toUpperCase() + loggedInUsername.slice(1);
        
        setTimeout(() => {
            showNotification(`Welcome back, ${loggedInUsername}!`, 'success');
        }, 1000);
    }
    
    // DOM Elements
    const profileTrigger = document.getElementById('profileTrigger');
    const profileDropdown = document.getElementById('profileDropdown');
    const buyDatadomeBtn = document.getElementById('buyDatadomeBtn');
    const purchaseModal = document.getElementById('purchaseModal');
    const addFundsModal = document.getElementById('addFundsModal');
    const successModal = document.getElementById('successModal');
    const pastebinModal = document.getElementById('pastebinModal');
    const addFundsBtn = document.getElementById('addFundsBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    const purchaseHistoryBtn = document.getElementById('purchaseHistoryBtn');
    const pastebinBtn = document.getElementById('pastebinBtn');
    
    // User data
    let userData = {
        name: loggedInUsername || 'Gaming Pro',
        email: 'player@gamemail.com',
        balance: 150.00,
        datadomeUses: 0
    };

    // Pastebin data
    let pastebinData = {
        tabs: [
            { id: 1, name: 'Paste 1', content: '', language: 'text', active: true }
        ],
        savedPastes: [
            {
                id: 1,
                title: 'DataDome Config',
                content: '// DataDome configuration\nconst config = {\n  apiKey: "your-api-key",\n  endpoint: "https://api.datadome.co"\n};',
                language: 'javascript',
                date: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
            }
        ],
        nextTabId: 2,
        nextPasteId: 2
    };
    
    // Initialize page
    init();
    
    function init() {
        updateBalanceDisplay();
        setupEventListeners();
        createParticles();
        setupScrollAnimations();
        loadUserData();
        createNotificationStyles();
    }
    
    // Create notification styles
    function createNotificationStyles() {
        if (document.getElementById('notification-styles')) return;
        
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: rgba(15, 23, 42, 0.95);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 16px 20px;
                color: white;
                font-weight: 600;
                z-index: 10001;
                min-width: 300px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                transform: translateX(400px);
                opacity: 0;
                transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            }
            
            .notification.show {
                transform: translateX(0);
                opacity: 1;
            }
            
            .notification.success {
                border-left: 4px solid #10b981;
            }
            
            .notification.error {
                border-left: 4px solid #ef4444;
            }
            
            .notification.warning {
                border-left: 4px solid #f59e0b;
            }
            
            .notification i {
                margin-right: 8px;
            }
            
            .notification.success i {
                color: #10b981;
            }
            
            .notification.error i {
                color: #ef4444;
            }
            
            .notification.warning i {
                color: #f59e0b;
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Event Listeners
    function setupEventListeners() {
        // Profile dropdown
        if (profileTrigger) {
            profileTrigger.addEventListener('click', toggleProfileDropdown);
        }
        document.addEventListener('click', handleOutsideClick);
        
        // Buy DataDome
        if (buyDatadomeBtn) {
            buyDatadomeBtn.addEventListener('click', showPurchaseModal);
        }
        
        // Add funds
        if (addFundsBtn) {
            addFundsBtn.addEventListener('click', showAddFundsModal);
        }
        
        // Profile menu actions
        if (settingsBtn) settingsBtn.addEventListener('click', showSettings);
        if (purchaseHistoryBtn) purchaseHistoryBtn.addEventListener('click', showPurchaseHistory);
        if (pastebinBtn) pastebinBtn.addEventListener('click', showPastebinModal);
        if (logoutBtn) logoutBtn.addEventListener('click', logout);
        
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', closeModals);
        });
        
        // Cancel buttons
        const cancelPurchaseBtn = document.getElementById('cancelPurchase');
        const cancelAddFundsBtn = document.getElementById('cancelAddFunds');
        
        if (cancelPurchaseBtn) cancelPurchaseBtn.addEventListener('click', closeModals);
        if (cancelAddFundsBtn) cancelAddFundsBtn.addEventListener('click', closeModals);
        
        // Confirm buttons
        const confirmPurchaseBtn = document.getElementById('confirmPurchase');
        const confirmAddFundsBtn = document.getElementById('confirmAddFunds');
        const closeSuccessModalBtn = document.getElementById('closeSuccessModal');
        
        if (confirmPurchaseBtn) confirmPurchaseBtn.addEventListener('click', processPurchase);
        if (confirmAddFundsBtn) confirmAddFundsBtn.addEventListener('click', processAddFunds);
        if (closeSuccessModalBtn) closeSuccessModalBtn.addEventListener('click', closeModals);
        
        // Amount buttons
        document.querySelectorAll('.amount-btn').forEach(btn => {
            btn.addEventListener('click', selectAmount);
        });
        
        // Game card selection
        document.querySelectorAll('.game-card').forEach(card => {
            card.addEventListener('click', selectGame);
        });
        
        // Pastebin functionality
        setupPastebinEvents();
        
        // Keyboard navigation
        document.addEventListener('keydown', handleKeyPress);
        
        window.scrollTo(0, 0);
    }
    
    // Pastebin event setup
    function setupPastebinEvents() {
        // Pastebin toolbar buttons
        const newPasteBtn = document.getElementById('newPasteBtn');
        const clearPasteBtn = document.getElementById('clearPasteBtn');
        const savePasteBtn = document.getElementById('savePasteBtn');
        const addTabBtn = document.getElementById('addTabBtn');
        const pasteLanguage = document.getElementById('pasteLanguage');
        
        if (newPasteBtn) newPasteBtn.addEventListener('click', createNewPaste);
        if (clearPasteBtn) clearPasteBtn.addEventListener('click', clearCurrentPaste);
        if (savePasteBtn) savePasteBtn.addEventListener('click', saveCurrentPaste);
        if (addTabBtn) addTabBtn.addEventListener('click', addNewTab);
        if (pasteLanguage) pasteLanguage.addEventListener('change', changeLanguage);
        
        // Editor events
        const editor = document.getElementById('pasteEditor');
        if (editor) {
            editor.addEventListener('input', updateEditorStatus);
            editor.addEventListener('keydown', handleEditorKeydown);
        }
        
        // Initialize pastebin
        initializePastebin();
    }
    
    // Initialize pastebin
    function initializePastebin() {
        // Ensure we have global pastebin functions
        window.loadPaste = function(pasteId) {
            const paste = pastebinData.savedPastes.find(p => p.id === pasteId);
            if (paste) {
                const editor = document.getElementById('pasteEditor');
                const languageSelector = document.getElementById('pasteLanguage');
                
                if (editor) editor.value = paste.content;
                if (languageSelector) languageSelector.value = paste.language;
                
                updateEditorStatus();
                showNotification('Paste loaded successfully!', 'success');
            }
        };
        
        window.copyPaste = function(pasteId) {
            const paste = pastebinData.savedPastes.find(p => p.id === pasteId);
            if (paste && paste.content) {
                try {
                    navigator.clipboard.writeText(paste.content).then(() => {
                        showNotification('Paste copied to clipboard!', 'success');
                    }).catch(() => {
                        showNotification('Failed to copy paste.', 'error');
                    });
                } catch (e) {
                    // Fallback for browsers that don't support clipboard API
                    const textarea = document.createElement('textarea');
                    textarea.value = paste.content;
                    textarea.style.position = 'fixed';
                    textarea.style.left = '-9999px';
                    document.body.appendChild(textarea);
                    textarea.select();
                    
                    try {
                        document.execCommand('copy');
                        showNotification('Paste copied to clipboard!', 'success');
                    } catch (err) {
                        showNotification('Failed to copy paste.', 'error');
                    }
                    
                    document.body.removeChild(textarea);
                }
            }
        };
        
        window.deletePaste = function(pasteId) {
            if (confirm('Are you sure you want to delete this paste?')) {
                pastebinData.savedPastes = pastebinData.savedPastes.filter(p => p.id !== pasteId);
                updatePastebinUI();
                showNotification('Paste deleted successfully!', 'success');
            }
        };
        
        // Update the UI
        updatePastebinUI();
    }
    
    // Profile dropdown functions
    function toggleProfileDropdown(e) {
        if (e) e.stopPropagation();
        if (profileDropdown) profileDropdown.classList.toggle('active');
        if (profileTrigger) profileTrigger.classList.toggle('active');
    }
    
    function handleOutsideClick(e) {
        if (profileTrigger && profileDropdown && 
            !profileTrigger.contains(e.target) && 
            !profileDropdown.contains(e.target)) {
            profileDropdown.classList.remove('active');
            profileTrigger.classList.remove('active');
        }
        
        if (e.target.classList.contains('modal-overlay')) {
            closeModals();
        }
    }
    
    // Game selection
    function selectGame(e) {
        const card = e.currentTarget;
        
        if (card.classList.contains('coming-soon')) {
            showNotification('This game is coming soon!', 'warning');
            return;
        }
        
        document.querySelectorAll('.game-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        
        const storeSection = document.getElementById('store');
        if (storeSection) {
            storeSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
        
        showNotification('Game selected! Check out our protection packages below.', 'success');
    }
    
    // Modal functions
    function showPurchaseModal() {
        if (userData.balance < 50) {
            showNotification('Insufficient funds! Please add money to your account.', 'error');
            return;
        }
        
        const modalFundsAmount = document.getElementById('modalFundsAmount');
        if (modalFundsAmount) {
            modalFundsAmount.textContent = userData.balance.toFixed(2);
        }
        
        if (purchaseModal) {
            purchaseModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    
    function showAddFundsModal() {
        if (addFundsModal) {
            addFundsModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    
    function showSettings() {
        showNotification('Settings panel coming soon!', 'warning');
        if (profileDropdown) profileDropdown.classList.remove('active');
    }
    
    function showPurchaseHistory() {
        const history = JSON.parse(localStorage.getItem('purchaseHistory')) || [];
        if (history.length === 0) {
            showNotification('No purchase history found.', 'warning');
        } else {
            showNotification(`You have ${history.length} purchase(s) in your history.`, 'success');
        }
        if (profileDropdown) profileDropdown.classList.remove('active');
    }
    
    function showPastebinModal() {
        if (pastebinModal) {
            pastebinModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            updatePastebinUI();
        }
        if (profileDropdown) profileDropdown.classList.remove('active');
    }
    
    function closeModals() {
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
        
        document.querySelectorAll('.amount-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const customAmountInput = document.getElementById('customAmount');
        if (customAmountInput) {
            customAmountInput.value = '';
        }
    }
    
    // Purchase processing
    function processPurchase() {
        if (userData.balance < 50) {
            showNotification('Insufficient funds!', 'error');
            return;
        }
        
        const confirmBtn = document.getElementById('confirmPurchase');
        if (!confirmBtn) return;
        
        const originalText = confirmBtn.innerHTML;
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        confirmBtn.disabled = true;
        
        setTimeout(() => {
            userData.balance -= 50;
            userData.datadomeUses += 10;
            
            addToPurchaseHistory('DataDome Protection (10 uses)');
            updateBalanceDisplay();
            saveUserData();
            closeModals();
            
            const successTitle = document.getElementById('successTitle');
            const successMessage = document.getElementById('successMessage');
            
            if (successTitle) successTitle.textContent = 'Purchase Successful!';
            if (successMessage) successMessage.textContent = 'Your DataDome protection (10 uses) has been added to your account.';
            
            if (successModal) {
                successModal.classList.add('active');
            }
            
            confirmBtn.innerHTML = originalText;
            confirmBtn.disabled = false;
            
            showNotification('DataDome protection purchased successfully!', 'success');
            createCelebrationEffect();
            
        }, 2000);
    }
    
    // Add funds processing
    function processAddFunds() {
        const activeAmountBtn = document.querySelector('.amount-btn.active');
        const customAmountInput = document.getElementById('customAmount');
        const customAmount = customAmountInput ? customAmountInput.value : null;
        
        let amount = 0;
        
        if (activeAmountBtn) {
            amount = parseInt(activeAmountBtn.dataset.amount);
        } else if (customAmount && customAmount >= 10 && customAmount <= 1000) {
            amount = parseInt(customAmount);
        } else {
            showNotification('Please select a valid amount (minimum \$10, maximum \$1000)', 'error');
            return;
        }
        
        const confirmBtn = document.getElementById('confirmAddFunds');
        if (!confirmBtn) return;
        
        const originalText = confirmBtn.innerHTML;
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        confirmBtn.disabled = true;
        
        setTimeout(() => {
            userData.balance += amount;
            updateBalanceDisplay();
            saveUserData();
            closeModals();
            
            const successTitle = document.getElementById('successTitle');
            const successMessage = document.getElementById('successMessage');
            
            if (successTitle) successTitle.textContent = 'Funds Added!';
            if (successMessage) successMessage.textContent = `$${amount} has been added to your account balance.`;
            
            if (successModal) {
                successModal.classList.add('active');
            }
            
            confirmBtn.innerHTML = originalText;
            confirmBtn.disabled = false;
            
            showNotification(`$${amount} added to your account!`, 'success');
            
        }, 2000);
    }
    
    // Amount selection
    function selectAmount(e) {
        document.querySelectorAll('.amount-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        e.target.classList.add('active');
        
        const customAmountInput = document.getElementById('customAmount');
        if (customAmountInput) {
            customAmountInput.value = '';
        }
    }
    
    // Pastebin functions
    function updatePastebinUI() {
        updatePasteTabs();
        updateSavedPastesList();
        updateActiveTab();
    }
    
    function updatePasteTabs() {
        const tabsContainer = document.querySelector('.paste-tabs');
        if (!tabsContainer) return;
        
        const addTabBtn = tabsContainer.querySelector('.add-tab-btn');
        if (!addTabBtn) return;
        
        // Clear existing tabs except add button
        tabsContainer.querySelectorAll('.tab').forEach(tab => tab.remove());
        
        // Add tabs
        pastebinData.tabs.forEach(tab => {
            const tabElement = document.createElement('div');
            tabElement.className = `tab ${tab.active ? 'active' : ''}`;
            tabElement.setAttribute('data-tab', tab.id);
            tabElement.innerHTML = `
                <span>${tab.name}</span>
                ${pastebinData.tabs.length > 1 ? '<i class="fas fa-times tab-close"></i>' : ''}
            `;
            
            tabElement.addEventListener('click', () => switchTab(tab.id));
            
            const closeBtn = tabElement.querySelector('.tab-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                });
            }
            
            tabsContainer.insertBefore(tabElement, addTabBtn);
        });
    }
    
    function updateActiveTab() {
        const activeTab = pastebinData.tabs.find(tab => tab.active);
        if (!activeTab) return;
        
        const editor = document.getElementById('pasteEditor');
        const languageSelector = document.getElementById('pasteLanguage');
        
        if (editor) {
            editor.value = activeTab.content;
            updateEditorStatus();
        }
        
        if (languageSelector) {
            languageSelector.value = activeTab.language;
        }
    }
    
    function updateSavedPastesList() {
        const pasteList = document.getElementById('pasteList');
        if (!pasteList) return;
        
        pasteList.innerHTML = '';
        
        if (pastebinData.savedPastes.length === 0) {
            pasteList.innerHTML = '<div class="no-pastes">No saved pastes yet</div>';
            return;
        }
        
        pastebinData.savedPastes.forEach(paste => {
            const pasteItem = document.createElement('div');
            pasteItem.className = 'paste-item';
            pasteItem.innerHTML = `
                <div class="paste-info">
                    <div class="paste-title">${paste.title}</div>
                    <div class="paste-meta">
                        <span class="paste-language">${paste.language}</span>
                        <span class="paste-date">${getTimeAgo(paste.date)}</span>
                    </div>
                </div>
                <div class="paste-actions">
                    <button class="action-btn" title="Load" onclick="loadPaste(${paste.id})">
                        <i class="fas fa-upload"></i>
                    </button>
                    <button class="action-btn" title="Copy" onclick="copyPaste(${paste.id})">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="action-btn danger" title="Delete" onclick="deletePaste(${paste.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            pasteList.appendChild(pasteItem);
        });
    }
    
    function switchTab(tabId) {
        // Save current tab content
        saveCurrentTabContent();
        
        // Switch active tab
        pastebinData.tabs.forEach(tab => {
            tab.active = tab.id === tabId;
        });
        
        updatePastebinUI();
    }
    
    function addNewTab() {
        const newTab = {
            id: pastebinData.nextTabId++,
            name: `Paste ${pastebinData.nextTabId - 1}`,
            content: '',
            language: 'text',
            active: true
        };
        
        // Deactivate other tabs
        pastebinData.tabs.forEach(tab => tab.active = false);
        
        pastebinData.tabs.push(newTab);
        updatePastebinUI();
    }
    
    function closeTab(tabId) {
        if (pastebinData.tabs.length <= 1) return;
        
        const tabIndex = pastebinData.tabs.findIndex(tab => tab.id === tabId);
        if (tabIndex === -1) return;
        
        const wasActive = pastebinData.tabs[tabIndex].active;
        
        pastebinData.tabs.splice(tabIndex, 1);
        
        if (wasActive && pastebinData.tabs.length > 0) {
            pastebinData.tabs[0].active = true;
        }
        
        updatePastebinUI();
    }
    
    function saveCurrentTabContent() {
        const activeTab = pastebinData.tabs.find(tab => tab.active);
        const editor = document.getElementById('pasteEditor');
        const languageSelector = document.getElementById('pasteLanguage');
        
        if (activeTab && editor) {
            activeTab.content = editor.value;
            if (languageSelector) {
                activeTab.language = languageSelector.value;
            }
        }
    }
    
    function createNewPaste() {
        const editor = document.getElementById('pasteEditor');
        if (editor) {
            editor.value = '';
            updateEditorStatus();
        }
    }
    
    function clearCurrentPaste() {
        if (confirm('Are you sure you want to clear the current paste?')) {
            const editor = document.getElementById('pasteEditor');
            if (editor) {
                editor.value = '';
                updateEditorStatus();
            }
        }
    }
    
    function saveCurrentPaste() {
        const editor = document.getElementById('pasteEditor');
        const languageSelector = document.getElementById('pasteLanguage');
        
        if (!editor || !editor.value.trim()) {
            showNotification('Please enter some content before saving.', 'warning');
            return;
        }
        
        const title = prompt('Enter a title for this paste:') || `Paste ${pastebinData.nextPasteId}`;
        
        const newPaste = {
            id: pastebinData.nextPasteId++,
            title: title,
            content: editor.value,
            language: languageSelector ? languageSelector.value : 'text',
            date: new Date()
        };
        
        pastebinData.savedPastes.unshift(newPaste);
        updateSavedPastesList();
        
        showNotification('Paste saved successfully!', 'success');
    }
    
    function changeLanguage() {
        saveCurrentTabContent();
    }
    
    function updateEditorStatus() {
        const editor = document.getElementById('pasteEditor');
        const charCount = document.querySelector('.character-count');
        const lineCount = document.querySelector('.line-count');
        
        if (editor && charCount && lineCount) {
            const content = editor.value;
            const chars = content.length;
            const lines = content.split('\n').length;
            
            charCount.textContent = `${chars} characters`;
            lineCount.textContent = `${lines} line${lines !== 1 ? 's' : ''}`;
        }
    }
    
    function handleEditorKeydown(e) {
        // Tab key support
        if (e.key === 'Tab') {
            e.preventDefault();
            const editor = e.target;
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            
            editor.value = editor.value.substring(0, start) + '\t' + editor.value.substring(end);
            editor.selectionStart = editor.selectionEnd = start + 1;
        }
    }
    
    // Helper functions
    function getTimeAgo(date) {
        const now = new Date();
        const pastDate = new Date(date);
        const diff = now - pastDate;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
        if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        return 'Just now';
    }
    
    // Update balance display
    function updateBalanceDisplay() {
        const fundsAmount = document.getElementById('fundsAmount');
        const modalFundsAmount = document.getElementById('modalFundsAmount');
        
        if (fundsAmount) fundsAmount.textContent = `$${userData.balance.toFixed(2)}`;
        if (modalFundsAmount) modalFundsAmount.textContent = userData.balance.toFixed(2);
    }
    
    // Purchase history
    function addToPurchaseHistory(item) {
        let history = JSON.parse(localStorage.getItem('purchaseHistory')) || [];
        
        const purchase = {
            id: Date.now(),
            item: item,
            amount: 50.00,
            date: new Date().toISOString(),
            status: 'completed'
        };
        
        history.unshift(purchase);
        if (history.length > 50) history = history.slice(0, 50);
        
        localStorage.setItem('purchaseHistory', JSON.stringify(history));
    }
    
    // Data persistence
    function saveUserData() {
        localStorage.setItem('userData', JSON.stringify(userData));
    }
    
    function loadUserData() {
        const savedData = localStorage.getItem('userData');
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            if (parsedData) {
                userData = { ...userData, ...parsedData };
                updateBalanceDisplay();
            }
        }
    }
    
    // Session management
    function checkSessionTimeout() {
        const loginTime = sessionStorage.getItem('loginTime');
        if (loginTime) {
            const currentTime = new Date().getTime();
            const sessionTime = new Date(loginTime).getTime();
            const timeDifference = currentTime - sessionTime;
            const thirtyMinutes = 30 * 60 * 1000;
            
            if (timeDifference > thirtyMinutes) {
                showNotification('Session expired. Please login again.', 'warning');
                setTimeout(() => {
                    sessionStorage.clear();
                    window.location.href = 'index.html';
                }, 2000);
            }
        }
    }
    
    setInterval(checkSessionTimeout, 5 * 60 * 1000);
    
    // Logout function
    function logout() {
        if (confirm('Are you sure you want to logout?')) {
            sessionStorage.removeItem('userLoggedIn');
            sessionStorage.removeItem('username');
            sessionStorage.removeItem('loginTime');
            
            showNotification('Logging out...', 'warning');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    }
    
    // Notification system
    function showNotification(message, type = 'success') {
        document.querySelectorAll('.notification').forEach(notif => {
            notif.remove();
        });
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        if (type === 'warning') icon = 'fa-exclamation-triangle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 500);
        }, 4000);
    }
    
    // Scroll to games section
    window.scrollToGames = function() {
        const gamesSection = document.getElementById('games');
        if (gamesSection) {
            gamesSection.scrollIntoView({
                                behavior: 'smooth',
                block: 'start'
            });
        }
    };
    
    // Create animated particles
    function createParticles() {
        const particlesContainer = document.querySelector('.hero-particles');
        if (!particlesContainer) return;
        
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${1 + Math.random() * 3}px;
                height: ${1 + Math.random() * 3}px;
                background: rgba(255, 255, 255, ${0.2 + Math.random() * 0.3});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: floatParticle ${5 + Math.random() * 10}s linear infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            particlesContainer.appendChild(particle);
        }
    }
    
    // Scroll animations
    function setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.game-card, .protection-package').forEach(el => {
            observer.observe(el);
        });
    }
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.style.background = 'rgba(10, 10, 10, 0.98)';
                navbar.style.backdropFilter = 'blur(30px)';
            } else {
                navbar.style.background = 'rgba(10, 10, 10, 0.95)';
                navbar.style.backdropFilter = 'blur(20px)';
            }
        }
    });
    
    // Keyboard navigation
    function handleKeyPress(e) {
        if (e.key === 'Escape') {
            closeModals();
            if (profileDropdown) profileDropdown.classList.remove('active');
            if (profileTrigger) profileTrigger.classList.remove('active');
        }
        
        if (e.key === 'Enter') {
            const activeModal = document.querySelector('.modal-overlay.active');
            if (activeModal) {
                const confirmBtn = activeModal.querySelector('.confirm-btn');
                if (confirmBtn && !confirmBtn.disabled) {
                    confirmBtn.click();
                }
            }
        }
    }
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Custom amount input handling
    const customAmountInput = document.getElementById('customAmount');
    if (customAmountInput) {
        customAmountInput.addEventListener('input', function() {
            if (this.value) {
                document.querySelectorAll('.amount-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
            }
        });
    }
    
    // Prevent form submission on enter key
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const modal = this.closest('.modal-overlay');
                if (modal) {
                    const confirmBtn = modal.querySelector('.confirm-btn');
                    if (confirmBtn && !confirmBtn.disabled) {
                        confirmBtn.click();
                    }
                }
            }
        });
    });
    
    // Add CSS animation styles dynamically
    const animationStyles = document.createElement('style');
    animationStyles.textContent = `
        @keyframes floatParticle {
            0% {
                transform: translateY(0) rotate(0deg);
                opacity: 0;
            }
            10% {
                opacity: 1;
            }
            90% {
                opacity: 1;
            }
            100% {
                transform: translateY(-100vh) rotate(360deg);
                opacity: 0;
            }
        }

        .fade-in {
            animation: fadeInUp 0.8s ease-out forwards;
        }

        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(50px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .game-card {
            opacity: 0;
            transform: translateY(30px);
        }

        .game-card.fade-in {
            opacity: 1;
            transform: translateY(0);
        }

        .protection-package {
            opacity: 0;
            transform: translateY(30px);
        }

        .protection-package.fade-in {
            opacity: 1;
            transform: translateY(0);
        }
        
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        @keyframes confettiFall {
            to {
                transform: translateY(100vh) rotate(720deg);
                opacity: 0;
            }
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(animationStyles);
    
    // Game card hover effects
    document.querySelectorAll('.game-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            if (!this.classList.contains('coming-soon')) {
                this.style.transform = 'translateY(-15px) scale(1.02)';
                
                const overlay = this.querySelector('.game-overlay');
                if (overlay) {
                    overlay.style.opacity = '0.9';
                }
            }
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = '';
            
            const overlay = this.querySelector('.game-overlay');
            if (overlay) {
                overlay.style.opacity = '0';
            }
        });
    });
    
    // Protection package hover effect
    const protectionPackage = document.querySelector('.protection-package');
    if (protectionPackage) {
        protectionPackage.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
            this.style.boxShadow = '0 30px 80px rgba(102, 126, 234, 0.3)';
        });
        
        protectionPackage.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    }
    
    // Parallax effect for hero section
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroBackground = document.querySelector('.hero-background');
        const heroContent = document.querySelector('.hero-content');
        
        if (heroBackground && heroContent && scrolled <= window.innerHeight) {
            const rate = scrolled * 0.5;
            heroBackground.style.transform = `translateY(${rate}px)`;
            heroContent.style.transform = `translateY(${rate * 0.3}px)`;
        }
    });
    
    // Add loading state to buy button
    if (buyDatadomeBtn) {
        buyDatadomeBtn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.05)';
            this.style.boxShadow = '0 20px 50px rgba(16, 185, 129, 0.4)';
        });
        
        buyDatadomeBtn.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    }
    
    // Enhanced profile trigger animation
    if (profileTrigger) {
        profileTrigger.addEventListener('mouseenter', function() {
            const avatar = this.querySelector('.profile-avatar');
            const chevron = this.querySelector('.fa-chevron-down');
            
            if (avatar) {
                avatar.style.transform = 'scale(1.1)';
            }
            if (chevron) {
                chevron.style.transform = 'rotate(180deg)';
            }
        });
        
        profileTrigger.addEventListener('mouseleave', function() {
            const avatar = this.querySelector('.profile-avatar');
            const chevron = this.querySelector('.fa-chevron-down');
            
            if (avatar) {
                avatar.style.transform = '';
            }
            if (chevron && profileDropdown && !profileDropdown.classList.contains('active')) {
                chevron.style.transform = '';
            }
        });
    }
    
    // Add ripple effect to buttons
    function addRippleEffect(button) {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('div');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                left: ${x}px;
                top: ${y}px;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    }
    
    // Apply ripple effect to buttons
    document.querySelectorAll('.cta-button, .buy-button, .confirm-btn, .add-funds-btn').forEach(button => {
        addRippleEffect(button);
    });
    
    // Celebration effect for successful purchase
    function createCelebrationEffect() {
        const colors = ['#10b981', '#667eea', '#764ba2', '#fbbf24'];
        
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * window.innerWidth}px;
                top: -10px;
                z-index: 10002;
                animation: confettiFall ${2 + Math.random() * 3}s linear forwards;
                transform: rotate(${Math.random() * 360}deg);
            `;
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 5000);
        }
    }
    
    // Auto-update balance display every 30 seconds (for demo purposes)
    setInterval(() => {
        if (Math.random() > 0.95) {
            const change = (Math.random() - 0.5) * 0.1;
            userData.balance += change;
            if (userData.balance < 0) userData.balance = 0;
            updateBalanceDisplay();
            saveUserData();
        }
    }, 30000);
    
    // Save user data periodically and on page unload
    setInterval(saveUserData, 30000); // Every 30 seconds
    window.addEventListener('beforeunload', saveUserData);
    
    // Add typing effect to hero title
    function typeHeroTitle() {
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle) {
            const text = heroTitle.textContent;
            heroTitle.textContent = '';
            
            let i = 0;
            const typeInterval = setInterval(() => {
                heroTitle.textContent += text.charAt(i);
                i++;
                if (i >= text.length) {
                    clearInterval(typeInterval);
                }
            }, 50);
        }
    }
    
    // Initialize typing effect after page load
    setTimeout(typeHeroTitle, 1000);
    
    // Add scroll progress indicator
    function addScrollProgress() {
        const progressBar = document.createElement('div');
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(90deg, #667eea, #764ba2);
            z-index: 9999;
            transition: width 0.1s ease;
        `;
        document.body.appendChild(progressBar);
        
        window.addEventListener('scroll', () => {
            const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
            progressBar.style.width = Math.min(100, Math.max(0, scrollPercent)) + '%';
        });
    }
    
    // Initialize scroll progress
    addScrollProgress();
    
    // Add Easter egg - Konami code
    let konamiCode = [];
    const konamiSequence = [
        'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
        'KeyB', 'KeyA'
    ];
    
    document.addEventListener('keydown', function(e) {
        konamiCode.push(e.code);
        if (konamiCode.length > konamiSequence.length) {
            konamiCode.shift();
        }
        
        if (konamiCode.join('') === konamiSequence.join('')) {
            showNotification('🎉 Konami Code activated! Bonus funds added!', 'success');
            userData.balance += 100;
            updateBalanceDisplay();
            saveUserData();
            createCelebrationEffect();
            konamiCode = [];
        }
    });
    
    // Add dynamic favicon change based on balance
    function updateFavicon() {
        let favicon = document.querySelector('link[rel="icon"]');
        if (!favicon) {
            favicon = document.createElement('link');
            favicon.rel = 'icon';
            document.head.appendChild(favicon);
        }
        
        if (userData.balance >= 100) {
            favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">💰</text></svg>';
        } else if (userData.balance >= 50) {
            favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🎮</text></svg>';
        } else {
            favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🛡️</text></svg>';
        }
    }
    
    // Initialize favicon
    updateFavicon();
    
    // Update favicon when balance changes
    const originalUpdateBalance = updateBalanceDisplay;
    updateBalanceDisplay = function() {
        originalUpdateBalance();
        updateFavicon();
    };
    
    // Add window focus/blur detection for security
    window.addEventListener('focus', function() {
        console.log('🔍 Window focused - Security check passed');
    });
    
    window.addEventListener('blur', function() {
        console.log('👁️ Window blurred - Monitoring activity');
    });
    
    // Add online/offline detection
    window.addEventListener('online', function() {
        showNotification('Connection restored!', 'success');
    });
    
    window.addEventListener('offline', function() {
        showNotification('Connection lost. Some features may not work.', 'warning');
    });
    
    // Add visibility change detection
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            console.log('📱 Tab hidden - Pausing non-essential activities');
        } else {
            console.log('👀 Tab visible - Resuming activities');
        }
    });
    
    // Add right-click context menu disable for production
    document.addEventListener('contextmenu', function(e) {
        if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
            e.preventDefault();
        }
    });
    
    // Add copy protection
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && (e.keyCode === 85 || e.keyCode === 73)) { // Disable F12 and Ctrl+Shift+I
            if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
                e.preventDefault();
            }
        }
    });
    
    console.log('🎮 GameShield Pro - Landing page initialized successfully!');
    console.log('👤 Logged in as:', userData.name);
    console.log('💰 Current balance:', `$${userData.balance.toFixed(2)}`);
    console.log('🛡️ DataDome uses remaining:', userData.datadomeUses);
    console.log('💡 Try the Konami code: ↑↑↓↓←→←→BA');
});

// Global utility functions
window.GameShieldPro = {
    showNotification: function(message, type = 'success') {
        const event = new CustomEvent('showNotification', {
            detail: { message, type }
        });
        document.dispatchEvent(event);
    },
    
    getUserData: function() {
        const userData = localStorage.getItem('userData');
        return userData ? JSON.parse(userData) : {};
    },
    
    updateUserData: function(data) {
        const currentData = this.getUserData();
        const newData = Object.assign({}, currentData, data);
        localStorage.setItem('userData', JSON.stringify(newData));
    },
    
    getSessionInfo: function() {
        return {
            username: sessionStorage.getItem('username'),
            loginTime: sessionStorage.getItem('loginTime'),
            isLoggedIn: sessionStorage.getItem('userLoggedIn') === 'true'
        };
    },
    
    logout: function() {
        sessionStorage.clear();
        window.location.href = 'index.html';
    }
};

// Listen for custom notification events
document.addEventListener('showNotification', function(e) {
    const message = e.detail.message;
    const type = e.detail.type;
    
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(notif => {
        notif.remove();
    });
    
    const notification = document.createElement('div');
    notification.className = 'notification ' + type;
    
    let icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    notification.innerHTML = '<i class="fas ' + icon + '" style="margin-right: 8px;"></i>' + message;
    
    document.body.appendChild(notification);
    
    setTimeout(function() {
        if (notification.parentNode) {
            notification.classList.add('show');
        }
    }, 100);
    
    setTimeout(function() {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(function() {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 500);
        }
    }, 4000);
});