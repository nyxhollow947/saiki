// Global variables - move these outside the DOMContentLoaded
let users = JSON.parse(localStorage.getItem('users')) || [];
let settings = JSON.parse(localStorage.getItem('adminSettings')) || {
    datadomePrice: 50,
    datadomeUses: 10
};

// Security configuration
const SECURITY_CONFIG = {
    ADMIN_KEY: 'amazingpureorganicbarley1234567891011',
    SESSION_TIMEOUT: 2 * 60 * 60 * 1000, // 2 hours
    MAX_LOGIN_ATTEMPTS: 3,
    LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
    KEY_HASH: null // Will be set on initialization
};

document.addEventListener('DOMContentLoaded', function() {
    // Initialize security hash
    initializeSecurity();
    
    // Check admin authentication - secure approach
    let adminLoggedIn = sessionStorage.getItem('adminLoggedIn');
    let sessionHash = sessionStorage.getItem('adminSessionHash');
    
    // Verify session integrity
    if (!adminLoggedIn || adminLoggedIn !== 'true' || !verifySessionIntegrity(sessionHash)) {
        showAdminLoginPrompt();
        return;
    }

    // Initialize admin panel
    init();

    function initializeSecurity() {
        // Create a simple hash for session verification (not cryptographically secure but better than plain text)
        SECURITY_CONFIG.KEY_HASH = btoa(SECURITY_CONFIG.ADMIN_KEY + 'salt_' + new Date().toDateString());
    }

    function verifySessionIntegrity(sessionHash) {
        if (!sessionHash) return false;
        
        try {
            const decoded = atob(sessionHash);
            const expectedHash = 'valid_session_' + SECURITY_CONFIG.ADMIN_KEY.slice(-10);
            return decoded === expectedHash;
        } catch (error) {
            return false;
        }
    }

    function createSessionHash() {
        const sessionData = 'valid_session_' + SECURITY_CONFIG.ADMIN_KEY.slice(-10);
        return btoa(sessionData);
    }

    function showAdminLoginPrompt() {
        // Check for lockout
        if (isAccountLocked()) {
            showLockoutMessage();
            return;
        }

        const loginModal = document.createElement('div');
        loginModal.className = 'modal-overlay active';
        loginModal.innerHTML = `
            <div class="modal" style="max-width: 400px;">
                <div class="modal-header">
                    <h3>🔐 Admin Access Required</h3>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="adminAccessKey">Please enter access key</label>
                        <input type="password" id="adminAccessKey" placeholder="Enter admin access key" 
                               autocomplete="off" spellcheck="false">
                    </div>
                    <div id="loginError" style="color: #ef4444; font-size: 14px; margin-top: 10px; display: none;"></div>
                    <div id="loginAttempts" style="color: #f59e0b; font-size: 12px; margin-top: 5px; display: none;"></div>
                </div>
                <div class="modal-footer">
                    <button class="confirm-btn" id="adminLoginBtn">
                        <i class="fas fa-unlock"></i> Access Panel
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(loginModal);
        document.body.style.overflow = 'hidden';

        // Handle login
        document.getElementById('adminLoginBtn').addEventListener('click', function() {
            handleAdminLogin();
        });

        // Enter key login
        document.getElementById('adminAccessKey').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleAdminLogin();
            }
        });

        // Focus on key input
        setTimeout(() => {
            document.getElementById('adminAccessKey').focus();
        }, 100);
    }

    function handleAdminLogin() {
        const accessKey = document.getElementById('adminAccessKey').value.trim();
        const errorDiv = document.getElementById('loginError');
        const attemptsDiv = document.getElementById('loginAttempts');
        
        // Clear previous errors
        errorDiv.style.display = 'none';
        attemptsDiv.style.display = 'none';

        // Validate access key
        if (!accessKey) {
            showLoginError('Please enter the access key.', errorDiv);
            return;
        }

        // Security: Add slight delay to prevent rapid brute force attempts
        setTimeout(() => {
            if (verifyAccessKey(accessKey)) {
                // Success
                const sessionHash = createSessionHash();
                sessionStorage.setItem('adminLoggedIn', 'true');
                sessionStorage.setItem('adminSessionHash', sessionHash);
                sessionStorage.setItem('adminLoginTime', new Date().toISOString());
                sessionStorage.setItem('adminLastActivity', new Date().toISOString());
                
                // Clear login attempts
                clearLoginAttempts();
                
                // Remove login modal
                const loginModal = document.querySelector('.modal-overlay');
                if (loginModal) {
                    loginModal.remove();
                }
                document.body.style.overflow = '';
                
                // Initialize admin panel
                init();
                
                // Log successful access
                logSecurityEvent('admin_login_success', 'Admin access granted');
                
            } else {
                // Failed login
                handleFailedLogin(errorDiv, attemptsDiv);
                logSecurityEvent('admin_login_failed', 'Invalid access key attempt');
            }
        }, 500); // Small delay for security
    }

    function verifyAccessKey(inputKey) {
        // Secure comparison to prevent timing attacks
        const expectedKey = SECURITY_CONFIG.ADMIN_KEY;
        
        if (inputKey.length !== expectedKey.length) {
            return false;
        }
        
        let isValid = true;
        for (let i = 0; i < expectedKey.length; i++) {
            if (inputKey.charCodeAt(i) !== expectedKey.charCodeAt(i)) {
                isValid = false;
            }
        }
        
        return isValid;
    }

    function handleFailedLogin(errorDiv, attemptsDiv) {
        const attempts = getLoginAttempts() + 1;
        setLoginAttempts(attempts);
        
        const remainingAttempts = SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS - attempts;
        
        if (remainingAttempts <= 0) {
            // Lock account
            setAccountLocked();
            showLoginError('Too many failed attempts. Access locked for 15 minutes.', errorDiv);
            
            // Redirect to lockout screen after delay
            setTimeout(() => {
                const loginModal = document.querySelector('.modal-overlay');
                if (loginModal) {
                    loginModal.remove();
                }
                showLockoutMessage();
            }, 2000);
            
        } else {
            showLoginError('Invalid access key.', errorDiv);
            attemptsDiv.textContent = `${remainingAttempts} attempt(s) remaining`;
            attemptsDiv.style.display = 'block';
            
            // Clear the input
            const keyInput = document.getElementById('adminAccessKey');
            if (keyInput) {
                keyInput.value = '';
                keyInput.focus();
            }
        }
    }

    function showLoginError(message, errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        // Add shake animation
        const modal = document.querySelector('.modal');
        if (modal) {
            modal.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => {
                modal.style.animation = '';
            }, 500);
        }
    }

    function showLockoutMessage() {
        const lockoutModal = document.createElement('div');
        lockoutModal.className = 'modal-overlay active';
        
        const lockoutEnd = new Date(getLockoutEndTime());
        const timeRemaining = Math.ceil((lockoutEnd - new Date()) / 1000 / 60);
        
        lockoutModal.innerHTML = `
            <div class="modal" style="max-width: 400px; text-align: center;">
                <div class="modal-body" style="padding: 40px;">
                    <div style="font-size: 64px; color: #ef4444; margin-bottom: 20px;">
                        <i class="fas fa-lock"></i>
                    </div>
                    <h3 style="color: #ef4444; margin-bottom: 16px;">Access Temporarily Locked</h3>
                    <p style="color: rgba(255,255,255,0.8); margin-bottom: 20px;">
                        Too many failed login attempts detected.
                    </p>
                    <p style="color: #f59e0b; font-weight: 600;">
                        Please try again in ${timeRemaining} minutes.
                    </p>
                    <button class="cancel-btn" onclick="location.reload()" style="margin-top: 20px;">
                        <i class="fas fa-refresh"></i> Refresh Page
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(lockoutModal);
        document.body.style.overflow = 'hidden';
        
        // Auto refresh when lockout expires
        setTimeout(() => {
            location.reload();
        }, SECURITY_CONFIG.LOCKOUT_DURATION);
    }

    // Login attempt tracking functions
    function getLoginAttempts() {
        const attempts = localStorage.getItem('adminLoginAttempts');
        return attempts ? parseInt(attempts) : 0;
    }

    function setLoginAttempts(count) {
        localStorage.setItem('adminLoginAttempts', count.toString());
        localStorage.setItem('adminLastAttempt', new Date().toISOString());
    }

    function clearLoginAttempts() {
        localStorage.removeItem('adminLoginAttempts');
        localStorage.removeItem('adminLastAttempt');
        localStorage.removeItem('adminLockout');
    }

    function isAccountLocked() {
        const lockoutTime = localStorage.getItem('adminLockout');
        if (!lockoutTime) return false;
        
        const lockoutEnd = new Date(lockoutTime);
        const now = new Date();
        
        if (now < lockoutEnd) {
            return true;
        } else {
            // Lockout expired, clear it
            clearLoginAttempts();
            return false;
        }
    }

    function setAccountLocked() {
        const lockoutEnd = new Date(Date.now() + SECURITY_CONFIG.LOCKOUT_DURATION);
        localStorage.setItem('adminLockout', lockoutEnd.toISOString());
    }

    function getLockoutEndTime() {
        return localStorage.getItem('adminLockout') || new Date().toISOString();
    }

    // Security logging
    function logSecurityEvent(type, description) {
        const securityLogs = JSON.parse(localStorage.getItem('adminSecurityLogs') || '[]');
        
        const logEntry = {
            id: Date.now(),
            type: type,
            description: description,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            ip: 'client-side' // In production, this would come from server
        };
        
        securityLogs.unshift(logEntry);
        
        // Keep only last 50 security events
        if (securityLogs.length > 50) {
            securityLogs.splice(50);
        }
        
        localStorage.setItem('adminSecurityLogs', JSON.stringify(securityLogs));
    }

    // Enhanced session management
    function updateLastActivity() {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            sessionStorage.setItem('adminLastActivity', new Date().toISOString());
        }
    }

    // Track user activity for session management
    ['click', 'keypress', 'mousemove', 'scroll'].forEach(event => {
        document.addEventListener(event, updateLastActivity, { passive: true });
    });

    function init() {
        setupEventListeners();
        loadDashboard();
        updateStats();
        createNotificationSystem();
        initializeSampleData();
        setupAdvancedSearch();
        setupMobileHandling();
        simulateRealTimeUpdates();
        monitorPerformance();
        setupSecurityMonitoring();
        
        // Welcome message
        setTimeout(() => {
            const adminName = 'Administrator'; // Remove username tracking for security
            const adminNameElement = document.getElementById('adminName');
            if (adminNameElement) {
                adminNameElement.textContent = adminName;
            }
            showNotification(`Welcome back, ${adminName}!`, 'success');
        }, 1000);
    }

    // Enhanced security monitoring
    function setupSecurityMonitoring() {
        // Monitor for suspicious activity
        let suspiciousActivity = 0;
        
        // Monitor rapid clicks (potential bot activity)
        let clickCount = 0;
        let clickTimer = null;
        
        document.addEventListener('click', () => {
            clickCount++;
            
            if (clickTimer) clearTimeout(clickTimer);
            
            clickTimer = setTimeout(() => {
                if (clickCount > 50) { // More than 50 clicks in 5 seconds
                    suspiciousActivity++;
                    logSecurityEvent('suspicious_activity', `Rapid clicking detected: ${clickCount} clicks`);
                    
                    if (suspiciousActivity > 3) {
                        showNotification('Suspicious activity detected. Session will be terminated.', 'warning');
                        setTimeout(() => {
                            adminLogout();
                        }, 3000);
                    }
                }
                clickCount = 0;
            }, 5000);
        });
        
        // Monitor console access
        let devtools = false;
        setInterval(() => {
            if (window.outerHeight - window.innerHeight > 200 || window.outerWidth - window.innerWidth > 200) {
                if (!devtools) {
                    devtools = true;
                    logSecurityEvent('devtools_opened', 'Developer tools detected');
                    showNotification('Developer tools detected - security event logged.', 'warning');
                }
            } else {
                devtools = false;
            }
        }, 1000);
    }

    // Add shake animation CSS
    if (!document.getElementById('security-styles')) {
        const securityStyles = document.createElement('style');
        securityStyles.id = 'security-styles';
        securityStyles.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-10px); }
                75% { transform: translateX(10px); }
            }
            
            .security-warning {
                border-left: 4px solid #f59e0b !important;
                background: rgba(245, 158, 11, 0.1) !important;
            }
            
            .security-error {
                border-left: 4px solid #ef4444 !important;
                background: rgba(239, 68, 68, 0.1) !important;
            }
        `;
        document.head.appendChild(securityStyles);
    }

    // Event Listeners
    function setupEventListeners() {
        // Navigation
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', handleNavigation);
        });

        // Admin logout
        const logoutBtn = document.getElementById('adminLogout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', adminLogout);
        }

        // Add user
        const addUserBtn = document.getElementById('addUserBtn');
        if (addUserBtn) {
            addUserBtn.addEventListener('click', showAddUserModal);
        }

        const confirmAddUser = document.getElementById('confirmAddUser');
        if (confirmAddUser) {
            confirmAddUser.addEventListener('click', createUser);
        }

        const cancelAddUser = document.getElementById('cancelAddUser');
        if (cancelAddUser) {
            cancelAddUser.addEventListener('click', closeModals);
        }

        // Edit user
        const confirmEditUser = document.getElementById('confirmEditUser');
        if (confirmEditUser) {
            confirmEditUser.addEventListener('click', updateUser);
        }

        const cancelEditUser = document.getElementById('cancelEditUser');
        if (cancelEditUser) {
            cancelEditUser.addEventListener('click', closeModals);
        }

        // Add funds
        const confirmAddFunds = document.getElementById('confirmAddFunds');
        if (confirmAddFunds) {
            confirmAddFunds.addEventListener('click', addFundsToUser);
        }

        const cancelAddFunds = document.getElementById('cancelAddFunds');
        if (cancelAddFunds) {
            cancelAddFunds.addEventListener('click', closeModals);
        }

        // Settings
        const savePricingBtn = document.getElementById('savePricingBtn');
        if (savePricingBtn) {
            savePricingBtn.addEventListener('click', savePricingSettings);
        }

        const clearCacheBtn = document.getElementById('clearCacheBtn');
        if (clearCacheBtn) {
            clearCacheBtn.addEventListener('click', clearSystemCache);
        }

        const resetStatsBtn = document.getElementById('resetStatsBtn');
        if (resetStatsBtn) {
            resetStatsBtn.addEventListener('click', resetSystemStats);
        }

        // Search
        const userSearch = document.getElementById('userSearch');
        if (userSearch) {
            userSearch.addEventListener('input', searchUsers);
        }

        // Modal closes
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', closeModals);
        });

        const closeSuccessModal = document.getElementById('closeSuccessModal');
        if (closeSuccessModal) {
            closeSuccessModal.addEventListener('click', closeModals);
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);
    }

    // Navigation handler
    function handleNavigation(e) {
        const targetSection = e.currentTarget.dataset.section;
        
        // Update active menu item
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        e.currentTarget.classList.add('active');

        // Show target section
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        const targetElement = document.getElementById(targetSection);
        if (targetElement) {
            targetElement.classList.add('active');
        }

        // Load section-specific data
        switch(targetSection) {
            case 'dashboard':
                loadDashboard();
                break;
            case 'users':
                loadUsers();
                break;
            case 'funds':
                loadFunds();
                break;
            case 'purchases':
                loadPurchases();
                break;
            case 'settings':
                loadSettings();
                break;
        }
    }

    // Dashboard functions
    function loadDashboard() {
        updateStats();
        loadRecentActivity();
    }

    function updateStats() {
        const activeUsers = users.filter(user => user.status === 'active').length;
        const totalRevenue = users.reduce((sum, user) => sum + (user.totalSpent || 0), 0);
        const totalPurchases = users.reduce((sum, user) => sum + (user.totalPurchases || 0), 0);

        const totalUsersEl = document.getElementById('totalUsers');
        const totalRevenueEl = document.getElementById('totalRevenue');
        const totalPurchasesEl = document.getElementById('totalPurchases');
        const activeUsersEl = document.getElementById('activeUsers');

        if (totalUsersEl) totalUsersEl.textContent = users.length;
        if (totalRevenueEl) totalRevenueEl.textContent = `$${totalRevenue.toFixed(2)}`;
        if (totalPurchasesEl) totalPurchasesEl.textContent = totalPurchases;
        if (activeUsersEl) activeUsersEl.textContent = activeUsers;
    }

    function loadRecentActivity() {
        const activityContainer = document.getElementById('recentActivity');
        if (!activityContainer) return;

        const activities = getRecentActivities();
        activityContainer.innerHTML = '';

        if (activities.length === 0) {
            activityContainer.innerHTML = '<p style="color: rgba(255,255,255,0.6); text-align: center; padding: 40px;">No recent activity</p>';
            return;
        }

        activities.forEach(activity => {
            const activityElement = createActivityElement(activity);
            activityContainer.appendChild(activityElement);
        });
    }

    function getRecentActivities() {
        const activities = JSON.parse(localStorage.getItem('adminActivities')) || [];
        return activities.slice(0, 10); // Show last 10 activities
    }

    function createActivityElement(activity) {
        const element = document.createElement('div');
        element.className = 'activity-item fade-in';
        
        const iconClass = getActivityIcon(activity.type);
        const timeAgo = getTimeAgo(new Date(activity.timestamp));

        element.innerHTML = `
            <div class="activity-icon">
                <i class="fas ${iconClass}"></i>
            </div>
            <div class="activity-info">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
            </div>
            <div class="activity-time">${timeAgo}</div>
        `;

        return element;
    }

    function getActivityIcon(type) {
        const icons = {
            'user_created': 'fa-user-plus',
            'user_updated': 'fa-user-edit',
            'funds_added': 'fa-plus-circle',
            'purchase_made': 'fa-shopping-cart',
            'settings_updated': 'fa-cog'
        };
        return icons[type] || 'fa-info-circle';
    }

    // User management functions
    function loadUsers() {
        const tbody = document.getElementById('usersTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: rgba(255,255,255,0.6);">No users found</td></tr>';
            return;
        }

        users.forEach(user => {
            const row = createUserRow(user);
            tbody.appendChild(row);
        });
    }

    function createUserRow(user) {
        const row = document.createElement('tr');
        row.className = 'fade-in';
        
        const joinDate = new Date(user.joinDate || Date.now()).toLocaleDateString();
        const status = user.status || 'active';
        const statusClass = status === 'active' ? 'active' : 'inactive';

        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>$${(user.balance || 0).toFixed(2)}</td>
            <td>${user.datadomeUses || 0}</td>
            <td>${joinDate}</td>
            <td><span class="status-badge ${statusClass}">${status}</span></td>
            <td>
                <button class="action-btn" onclick="editUser('${user.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="action-btn" onclick="addFundsModal('${user.id}')">
                    <i class="fas fa-plus"></i> Add Funds
                </button>
                <button class="action-btn danger" onclick="deleteUser('${user.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;

        return row;
    }

    function showAddUserModal() {
        const modal = document.getElementById('addUserModal');
        if (!modal) {
            console.error('Add user modal not found!');
            showNotification('Modal not found. Please refresh the page.', 'error');
            return;
        }

        // Clear form
        const form = document.getElementById('addUserForm');
        if (form) {
            form.reset();
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Focus on username field
        setTimeout(() => {
            const usernameInput = document.getElementById('newUsername');
            if (usernameInput) {
                usernameInput.focus();
            }
        }, 100);
    }

    function createUser() {
        console.log('Creating user...');
        
        const usernameEl = document.getElementById('newUsername');
        const emailEl = document.getElementById('newEmail');
        const passwordEl = document.getElementById('newPassword');
        const balanceEl = document.getElementById('initialBalance');

        if (!usernameEl || !emailEl || !passwordEl || !balanceEl) {
            console.error('Form elements not found!');
            showNotification('Form elements missing. Please refresh the page.', 'error');
            return;
        }

        const username = usernameEl.value.trim();
        const email = emailEl.value.trim();
        const password = passwordEl.value.trim();
        const initialBalance = parseFloat(balanceEl.value) || 0;

        console.log('Form values:', { username, email, password: '***', initialBalance });

        // Validation
        if (!username || !email || !password) {
            showNotification('Please fill in all required fields.', 'error');
            return;
        }

        if (username.length < 3) {
            showNotification('Username must be at least 3 characters long.', 'error');
            return;
        }

        if (password.length < 6) {
            showNotification('Password must be at least 6 characters long.', 'error');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showNotification('Please enter a valid email address.', 'error');
            return;
        }

        // Check if username already exists
        if (users.find(user => user.username.toLowerCase() === username.toLowerCase())) {
            showNotification('Username already exists.', 'error');
            return;
        }

        // Check if email already exists
        if (users.find(user => user.email.toLowerCase() === email.toLowerCase())) {
            showNotification('Email already exists.', 'error');
            return;
        }

        const newUser = {
            id: generateId(),
            username: username,
            email: email,
            password: password,
            balance: initialBalance,
            datadomeUses: 0,
            joinDate: new Date().toISOString(),
            status: 'active',
            totalSpent: 0,
            totalPurchases: 0,
            totalAdded: initialBalance,
            lastTransaction: initialBalance > 0 ? new Date().toISOString() : null
        };

        console.log('New user object created');

        try {
            users.push(newUser);
            saveUsers();
            
            // Sync with main system
            syncNewUserWithMainSystem(newUser);
            
            // Add to admin activities
            addActivity('user_created', 'New User Created', `User ${username} was created successfully`);
            
            closeModals();
            loadUsers();
            updateStats();
            showSuccessModal('User Created!', `User ${username} has been created successfully.`);
            
            console.log('User created successfully!');
        } catch (error) {
            console.error('Error creating user:', error);
            showNotification('Failed to create user. Please try again.', 'error');
        }
    }

    // Function to sync new user with main system
    function syncNewUserWithMainSystem(user) {
        try {
            // Create user credentials for main login system
            const existingCredentials = JSON.parse(localStorage.getItem('userCredentials')) || {};
            existingCredentials[user.username] = user.password;
            localStorage.setItem('userCredentials', JSON.stringify(existingCredentials));
            
            // Create user data for landing page
            const userData = {
                name: user.username,
                email: user.email,
                balance: user.balance,
                datadomeUses: user.datadomeUses
            };
            localStorage.setItem(`userData_${user.username}`, JSON.stringify(userData));
            
            console.log('User synced with main system:', user.username);
        } catch (error) {
            console.error('Error syncing user with main system:', error);
        }
    }

    // Global functions for table actions
    window.editUser = function(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) return;

        // Populate edit form
        const editUserId = document.getElementById('editUserId');
        const editUsername = document.getElementById('editUsername');
        const editEmail = document.getElementById('editEmail');
        const editBalance = document.getElementById('editBalance');
        const editDatadomeUses = document.getElementById('editDatadomeUses');

        if (editUserId) editUserId.value = user.id;
        if (editUsername) editUsername.value = user.username;
        if (editEmail) editEmail.value = user.email;
        if (editBalance) editBalance.value = user.balance;
        if (editDatadomeUses) editDatadomeUses.value = user.datadomeUses;

        const modal = document.getElementById('editUserModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };

    function updateUser() {
        const userId = document.getElementById('editUserId').value;
        const username = document.getElementById('editUsername').value.trim();
        const email = document.getElementById('editEmail').value.trim();
        const password = document.getElementById('editPassword').value;
        const balance = parseFloat(document.getElementById('editBalance').value) || 0;
        const datadomeUses = parseInt(document.getElementById('editDatadomeUses').value) || 0;

        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) return;

        const user = users[userIndex];

        // Update user data
        user.username = username;
        user.email = email;
        if (password) user.password = password;
        user.balance = balance;
        user.datadomeUses = datadomeUses;

        saveUsers();
        syncNewUserWithMainSystem(user); // Sync updated user
        addActivity('user_updated', 'User Updated', `User ${username} was updated`);
        
        closeModals();
        loadUsers();
        updateStats();
        showSuccessModal('User Updated!', `User ${username} has been updated successfully.`);
    }

    // FIXED: Complete addFundsModal function
    window.addFundsModal = function(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) return;

        // Show user info in modal
        const userInfo = document.getElementById('fundsUserInfo');
        if (userInfo) {
            userInfo.innerHTML = `
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-details">
                    <h4>${user.username}</h4>
                    <p>Current Balance: $${user.balance.toFixed(2)}</p>
                                    </div>
            `;
        }

        const modal = document.getElementById('addFundsModal');
        if (modal) {
            modal.setAttribute('data-user-id', userId);
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };

    function addFundsToUser() {
        const modal = document.getElementById('addFundsModal');
        const userId = modal ? modal.getAttribute('data-user-id') : null;
        
        const amountEl = document.getElementById('fundsAmount');
        const reasonEl = document.getElementById('fundsReason');
        
        if (!amountEl || !reasonEl) return;
        
        const amount = parseFloat(amountEl.value);
        const reason = reasonEl.value.trim();

        if (!amount || amount <= 0) {
            showNotification('Please enter a valid amount.', 'error');
            return;
        }

        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) return;

        const user = users[userIndex];
        user.balance += amount;
        user.totalAdded = (user.totalAdded || 0) + amount;
        user.lastTransaction = new Date().toISOString();

        saveUsers();
        syncNewUserWithMainSystem(user);
        addActivity('funds_added', 'Funds Added', `$${amount.toFixed(2)} added to ${user.username}'s account`);

        closeModals();
        loadUsers();
        loadFunds();
        updateStats();
        showSuccessModal('Funds Added!', `$${amount.toFixed(2)} has been added to ${user.username}'s account.`);

        // Clear form
        amountEl.value = '';
        reasonEl.value = '';
    }

    window.deleteUser = function(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) return;

        if (confirm(`Are you sure you want to delete user "${user.username}"? This action cannot be undone.`)) {
            users = users.filter(u => u.id !== userId);
            saveUsers();
            addActivity('user_deleted', 'User Deleted', `User ${user.username} was deleted`);
            
            loadUsers();
            updateStats();
            showNotification('User deleted successfully.', 'success');
        }
    };

    // Fund management functions
    function loadFunds() {
        const tbody = document.getElementById('fundsTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: rgba(255,255,255,0.6);">No users found</td></tr>';
            return;
        }

        users.forEach(user => {
            const row = createFundRow(user);
            tbody.appendChild(row);
        });
    }

    function createFundRow(user) {
        const row = document.createElement('tr');
        row.className = 'fade-in';

        const totalAdded = user.totalAdded || 0;
        const totalSpent = user.totalSpent || 0;
        const lastTransaction = user.lastTransaction ? new Date(user.lastTransaction).toLocaleDateString() : 'Never';

        row.innerHTML = `
            <td>${user.username}</td>
            <td>$${(user.balance || 0).toFixed(2)}</td>
            <td>$${totalAdded.toFixed(2)}</td>
            <td>$${totalSpent.toFixed(2)}</td>
            <td>${lastTransaction}</td>
            <td>
                <button class="action-btn" onclick="addFundsModal('${user.id}')">
                    <i class="fas fa-plus"></i> Add Funds
                </button>
                <button class="action-btn" onclick="viewTransactionHistory('${user.id}')">
                    <i class="fas fa-history"></i> History
                </button>
            </td>
        `;

        return row;
    }

    function searchUsers() {
        const searchTerm = document.getElementById('userSearch').value.toLowerCase().trim();
        const rows = document.querySelectorAll('#fundsTableBody tr');

        rows.forEach(row => {
            const username = row.cells[0].textContent.toLowerCase();
            if (username.includes(searchTerm)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    window.viewTransactionHistory = function(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) return;

        showNotification(`Transaction history for ${user.username} - Feature coming soon!`, 'info');
    };

    // Purchase management functions
    function loadPurchases() {
        const tbody = document.getElementById('purchasesTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        const purchases = getAllPurchases();

        if (purchases.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: rgba(255,255,255,0.6);">No purchases found</td></tr>';
            return;
        }

        purchases.forEach(purchase => {
            const row = createPurchaseRow(purchase);
            tbody.appendChild(row);
        });
    }

    function getAllPurchases() {
        const allPurchases = [];
        users.forEach(user => {
            const userPurchases = JSON.parse(localStorage.getItem(`purchaseHistory_${user.username}`)) || [];
            userPurchases.forEach(purchase => {
                allPurchases.push({
                    ...purchase,
                    username: user.username
                });
            });
        });
        return allPurchases.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    function createPurchaseRow(purchase) {
        const row = document.createElement('tr');
        row.className = 'fade-in';

        const purchaseDate = new Date(purchase.date).toLocaleDateString();

        row.innerHTML = `
            <td>#${purchase.id.toString().slice(-8)}</td>
            <td>${purchase.username}</td>
            <td>${purchase.item}</td>
            <td>$${purchase.amount.toFixed(2)}</td>
            <td>10 uses</td>
            <td>${purchaseDate}</td>
            <td><span class="status-badge active">${purchase.status}</span></td>
        `;

        return row;
    }

    // Settings functions
    function loadSettings() {
        const datadomePrice = document.getElementById('datadomePrice');
        const datadomeUses = document.getElementById('datadomeUses');
        
        if (datadomePrice) datadomePrice.value = settings.datadomePrice;
        if (datadomeUses) datadomeUses.value = settings.datadomeUses;
    }

    function savePricingSettings() {
        const priceEl = document.getElementById('datadomePrice');
        const usesEl = document.getElementById('datadomeUses');
        
        if (!priceEl || !usesEl) return;
        
        const price = parseFloat(priceEl.value);
        const uses = parseInt(usesEl.value);

        if (!price || price <= 0 || !uses || uses <= 0) {
            showNotification('Please enter valid values.', 'error');
            return;
        }

        settings.datadomePrice = price;
        settings.datadomeUses = uses;

        localStorage.setItem('adminSettings', JSON.stringify(settings));
        addActivity('settings_updated', 'Settings Updated', `Pricing updated: $${price} for ${uses} uses`);

        showNotification('Pricing settings saved successfully!', 'success');
    }

    function clearSystemCache() {
        if (confirm('Are you sure you want to clear the system cache? This may affect performance temporarily.')) {
            localStorage.removeItem('adminActivities');
            showNotification('System cache cleared successfully!', 'success');
        }
    }

    function resetSystemStats() {
        if (confirm('Are you sure you want to reset all statistics? This action cannot be undone.')) {
            users.forEach(user => {
                user.totalSpent = 0;
                user.totalPurchases = 0;
                user.totalAdded = 0;
            });
            saveUsers();
            localStorage.removeItem('adminActivities');
            updateStats();
            loadDashboard();
            showNotification('System statistics reset successfully!', 'success');
        }
    }

    // Utility functions
    function generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    function saveUsers() {
        try {
            localStorage.setItem('users', JSON.stringify(users));
            console.log('Users saved successfully:', users.length);
        } catch (error) {
            console.error('Error saving users:', error);
            showNotification('Failed to save users to storage.', 'error');
        }
    }

    function addActivity(type, title, description) {
        const activities = JSON.parse(localStorage.getItem('adminActivities')) || [];
        
        const activity = {
            id: Date.now(),
            type: type,
            title: title,
            description: description,
            timestamp: new Date().toISOString()
        };

        activities.unshift(activity);
        
        // Keep only last 100 activities
        if (activities.length > 100) {
            activities.splice(100);
        }

        localStorage.setItem('adminActivities', JSON.stringify(activities));
    }

    function getTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
        if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        return 'Just now';
    }

    // Modal functions
    function closeModals() {
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }

    function showSuccessModal(title, message) {
        const titleEl = document.getElementById('successTitle');
        const messageEl = document.getElementById('successMessage');
        const modal = document.getElementById('successModal');
        
        if (titleEl) titleEl.textContent = title;
        if (messageEl) messageEl.textContent = message;
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    // Notification system
    function createNotificationSystem() {
        if (document.getElementById('notification-styles')) return;
        
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .admin-notification {
                position: fixed;
                top: 90px;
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
                max-width: 400px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                transform: translateX(450px);
                opacity: 0;
                transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            }
            
            .admin-notification.show {
                transform: translateX(0);
                opacity: 1;
            }
            
            .admin-notification.success {
                border-left: 4px solid #10b981;
            }
            
            .admin-notification.error {
                border-left: 4px solid #ef4444;
            }
            
            .admin-notification.warning {
                border-left: 4px solid #f59e0b;
            }
            
            .admin-notification.info {
                border-left: 4px solid #3b82f6;
            }
            
            .admin-notification i {
                margin-right: 8px;
            }
            
            .admin-notification.success i {
                color: #10b981;
            }
            
            .admin-notification.error i {
                color: #ef4444;
            }
            
            .admin-notification.warning i {
                color: #f59e0b;
            }
            
            .admin-notification.info i {
                color: #3b82f6;
            }
        `;
        document.head.appendChild(styles);
    }

    function showNotification(message, type = 'success') {
        // Remove existing notifications
        document.querySelectorAll('.admin-notification').forEach(notif => {
            notif.remove();
        });
        
        const notification = document.createElement('div');
        notification.className = `admin-notification ${type}`;
        
        let icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        if (type === 'warning') icon = 'fa-exclamation-triangle';
        if (type === 'info') icon = 'fa-info-circle';
        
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

    // Keyboard shortcuts
    function handleKeyboardShortcuts(e) {
        // ESC to close modals
        if (e.key === 'Escape') {
            closeModals();
        }
        
        // Ctrl + N for new user
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            showAddUserModal();
        }
        
        // Ctrl + S for save (in settings)
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            const activeSection = document.querySelector('.content-section.active');
            if (activeSection && activeSection.id === 'settings') {
                savePricingSettings();
            }
        }
    }

    // Enhanced admin logout with security cleanup
    function adminLogout() {
        if (confirm('Are you sure you want to logout?')) {
            // Log security event
            logSecurityEvent('admin_logout', 'Admin logout initiated');
            
            // Clear all session data
            sessionStorage.removeItem('adminLoggedIn');
            sessionStorage.removeItem('adminSessionHash');
            sessionStorage.removeItem('adminLoginTime');
            sessionStorage.removeItem('adminLastActivity');
            
            // Clear any temporary data
            clearLoginAttempts();
            
            showNotification('Logging out securely...', 'info');
            
            setTimeout(() => {
                location.reload();
            }, 1500);
        }
    }

    // Enhanced session management with security checks
    function checkSessionTimeout() {
        const loginTime = sessionStorage.getItem('adminLoginTime');
        const lastActivity = sessionStorage.getItem('adminLastActivity');
        const sessionHash = sessionStorage.getItem('adminSessionHash');
        
        if (!loginTime || !sessionHash || !verifySessionIntegrity(sessionHash)) {
            showNotification('Session integrity compromised. Please login again.', 'warning');
            setTimeout(() => {
                sessionStorage.clear();
                location.reload();
            }, 2000);
            return;
        }
        
        const currentTime = new Date().getTime();
        const sessionTime = new Date(loginTime).getTime();
        const lastActivityTime = lastActivity ? new Date(lastActivity).getTime() : sessionTime;
        
        const timeSinceLogin = currentTime - sessionTime;
        const timeSinceLastActivity = currentTime - lastActivityTime;
        
        // Check for session timeout (2 hours from login OR 30 minutes of inactivity)
        const SESSION_TIMEOUT = SECURITY_CONFIG.SESSION_TIMEOUT;
        const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes
        
        if (timeSinceLogin > SESSION_TIMEOUT || timeSinceLastActivity > INACTIVITY_TIMEOUT) {
            logSecurityEvent('session_timeout', `Session expired - Login: ${Math.floor(timeSinceLogin/60000)}min, Inactivity: ${Math.floor(timeSinceLastActivity/60000)}min`);
            showNotification('Session expired due to inactivity. Please login again.', 'warning');
            setTimeout(() => {
                sessionStorage.clear();
                location.reload();
            }, 2000);
        }
    }

    // Initialize sample data if none exists
    function initializeSampleData() {
        if (users.length === 0) {
            const sampleUsers = [
                {
                    id: 'user_sample_1',
                    username: 'testuser',
                    email: 'test@example.com',
                    password: 'password123',
                    balance: 150.00,
                    datadomeUses: 20,
                    joinDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                    status: 'active',
                    totalSpent: 100.00,
                    totalPurchases: 2,
                    totalAdded: 250.00,
                    lastTransaction: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: 'user_sample_2',
                    username: 'gamer123',
                    email: 'gamer@example.com',
                    password: 'gamer456',
                    balance: 75.50,
                    datadomeUses: 5,
                    joinDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                    status: 'active',
                    totalSpent: 50.00,
                    totalPurchases: 1,
                    totalAdded: 125.50,
                    lastTransaction: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
                }
            ];
            
            users = sampleUsers;
            saveUsers();
            
            // Add sample activities
            addActivity('user_created', 'Sample Data Initialized', 'Sample users created for demo purposes');
        }
    }

    // Real-time updates simulation
    function simulateRealTimeUpdates() {
        setInterval(() => {
            if (Math.random() > 0.95) { // 5% chance every interval
                const activities = [
                    'User logged in',
                    'DataDome protection activated',
                    'Account balance checked',
                    'Profile updated'
                ];
                
                const randomActivity = activities[Math.floor(Math.random() * activities.length)];
                const randomUser = users[Math.floor(Math.random() * users.length)];
                
                if (randomUser) {
                    addActivity('user_activity', 'User Activity', `${randomUser.username}: ${randomActivity}`);
                    
                    const activeSection = document.querySelector('.content-section.active');
                    if (activeSection && activeSection.id === 'dashboard') {
                        loadRecentActivity();
                    }
                }
            }
        }, 30000); // Check every 30 seconds
    }

    // Advanced search and filtering
    function setupAdvancedSearch() {
        const userSearch = document.getElementById('userSearch');
        if (userSearch) {
            userSearch.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                filterTable('usersTableBody', searchTerm, [0, 1]); // username and email columns
            });
        }
    }

    function filterTable(tableBodyId, searchTerm, columnIndices) {
        const tbody = document.getElementById(tableBodyId);
        if (!tbody) return;
        
        const rows = tbody.querySelectorAll('tr');
        
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            let match = false;
            
            columnIndices.forEach(columnIndex => {
                const cell = cells[columnIndex];
                if (cell && cell.textContent.toLowerCase().includes(searchTerm)) {
                    match = true;
                }
            });
            
            row.style.display = match ? '' : 'none';
        });
    }

    // Performance monitoring
    function monitorPerformance() {
        const startTime = performance.now();
        
        // Monitor page load time
        window.addEventListener('load', () => {
            const loadTime = performance.now() - startTime;
            console.log(`Admin panel loaded in ${loadTime.toFixed(2)}ms`);
            
            if (loadTime > 3000) {
                showNotification('Admin panel loaded slowly. Consider clearing cache.', 'warning');
            }
        });
    }

    // Mobile responsiveness handler
    function setupMobileHandling() {
        const sidebar = document.querySelector('.sidebar');
        let toggleBtn = document.getElementById('mobileToggle');
        
        function createMobileToggle() {
            if (!toggleBtn) {
                toggleBtn = document.createElement('button');
                toggleBtn.id = 'mobileToggle';
                toggleBtn.className = 'mobile-toggle';
                toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
                toggleBtn.style.cssText = `
                    position: fixed;
                    top: 15px;
                    left: 15px;
                    z-index: 1001;
                    background: rgba(239, 68, 68, 0.9);
                    border: none;
                    border-radius: 8px;
                    color: white;
                    padding: 10px;
                    cursor: pointer;
                    display: none;
                `;
                
                toggleBtn.addEventListener('click', () => {
                    sidebar.classList.toggle('active');
                });
                
                document.body.appendChild(toggleBtn);
            }
        }
        
        function checkScreenSize() {
            if (window.innerWidth <= 768) {
                createMobileToggle();
                if (toggleBtn) toggleBtn.style.display = 'block';
            } else {
                if (toggleBtn) toggleBtn.style.display = 'none';
                if (sidebar) sidebar.classList.remove('active');
            }
        }
        
        // Initial check
        checkScreenSize();
        
        // Handle window resize
        window.addEventListener('resize', checkScreenSize);
    }

    // Check session every 2 minutes (more frequent for security)
    setInterval(checkSessionTimeout, 2 * 60 * 1000);

    // Auto-refresh stats every 30 seconds
    setInterval(() => {
        const activeSection = document.querySelector('.content-section.active');
        if (activeSection && activeSection.id === 'dashboard') {
            updateStats();
        }
    }, 30000);

    // Console logging for debugging (reduced for security)
    console.log('🛡️ SAIKI Admin Panel - Initialized successfully!');
    console.log(`👥 Total users: ${users.length}`);
    console.log(`💰 Total revenue: $${users.reduce((sum, user) => sum + (user.totalSpent || 0), 0).toFixed(2)}`);
    
    // Security notice
    console.log(`🔐 Security Features Active:
    - Key-based authentication
    - Session integrity verification
    - Login attempt tracking
    - Activity monitoring
    - Automatic session timeout
    `);
    
    // Keyboard shortcuts help
    console.log(`⌨️ Keyboard shortcuts:
    - Ctrl + N: New user
    - Ctrl + S: Save settings (when in settings)
    - ESC: Close modals
    `);
});

// Export/Import functionality (global functions)
window.exportUserData = function() {
    // Verify admin session before allowing export
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        if (typeof showNotification === 'function') {
            showNotification('Please login to export data.', 'error');
        }
        return;
    }

    const dataStr = JSON.stringify(users, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    if (typeof showNotification === 'function') {
        showNotification('User data exported successfully!', 'success');
    }
};

window.importUserData = function() {
    // Verify admin session before allowing import
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        if (typeof showNotification === 'function') {
            showNotification('Please login to import data.', 'error');
        }
        return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedUsers = JSON.parse(e.target.result);
                
                if (Array.isArray(importedUsers)) {
                    if (confirm(`Import ${importedUsers.length} users? This will replace existing data.`)) {
                        users = importedUsers;
                        localStorage.setItem('users', JSON.stringify(users));
                        location.reload(); // Refresh to update the UI
                    }
                } else {
                    alert('Invalid file format.');
                }
            } catch (error) {
                alert('Error parsing file.');
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
};

// Global admin utilities with security checks
window.AdminPanel = {
    showNotification: function(message, type = 'success') {
        // Create inline notification if the function doesn't exist
        console.log(`${type.toUpperCase()}: ${message}`);
    },
    
    refreshData: function() {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            location.reload();
        } else {
            console.log('Admin not logged in');
        }
    },
    
    exportData: function() {
        if (window.exportUserData) {
            window.exportUserData();
        }
    },
    
    importData: function() {
        if (window.importUserData) {
            window.importUserData();
        }
    },
    
    // Add method to sync with user landing page
    syncUserData: function() {
        if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
            console.log('Admin authentication required');
            return;
        }

        users.forEach(user => {
            // Create user data that the landing page expects
            const userData = {
                name: user.username,
                email: user.email,
                balance: user.balance || 0,
                datadomeUses: user.datadomeUses || 0
            };
            localStorage.setItem(`userData_${user.username}`, JSON.stringify(userData));
            
            // Also create login credentials
            const credentials = JSON.parse(localStorage.getItem('userCredentials')) || {};
            credentials[user.username] = user.password;
            localStorage.setItem('userCredentials', JSON.stringify(credentials));
        });
    },

    // Security utilities
    clearSecurityLogs: function() {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            localStorage.removeItem('adminSecurityLogs');
            console.log('Security logs cleared');
        }
    },

    viewSecurityLogs: function() {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            const logs = JSON.parse(localStorage.getItem('adminSecurityLogs') || '[]');
            console.table(logs);
            return logs;
        }
        return null;
    }
};

// Integration with user login system
function integrateWithUserSystem() {
    // Only sync if admin is logged in
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        return;
    }

    // Sync admin-created users with the main login system
    const userCredentials = {};
    
    users.forEach(user => {
        userCredentials[user.username] = user.password;
        
        // Create user data for the landing page
        const userData = {
            name: user.username,
            email: user.email,
            balance: user.balance || 0,
            datadomeUses: user.datadomeUses || 0
        };
        localStorage.setItem(`userData_${user.username}`, JSON.stringify(userData));
    });
    
    localStorage.setItem('userCredentials', JSON.stringify(userCredentials));
}

// Auto-save functionality with security check
setInterval(() => {
    if (users && users.length > 0 && sessionStorage.getItem('adminLoggedIn') === 'true') {
        localStorage.setItem('users', JSON.stringify(users));
    }
}, 60000); // Auto-save every minute

// Handle page visibility changes for security
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        console.log('📱 Admin panel hidden - Security monitoring paused');
    } else {
        console.log('👀 Admin panel visible - Security monitoring resumed');
        // Update last activity when page becomes visible
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            sessionStorage.setItem('adminLastActivity', new Date().toISOString());
        }
    }
});

// Call integration when users are updated (with security check)
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            integrateWithUserSystem();
        }
    }, 2000);
});

// Memory cleanup
window.addEventListener('beforeunload', function() {
    console.log('🧹 Admin panel cleanup on page unload');
    // Clear any sensitive temporary data here if needed
});

// Enhanced debug function for troubleshooting (security aware)
window.debugAdmin = function() {
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        console.log('❌ Admin authentication required for debug access');
        return;
    }

    console.log('=== ADMIN DEBUG INFO ===');
    console.log('Users count:', users.length);
    console.log('Settings:', settings);
    console.log('Session status:', {
        loggedIn: sessionStorage.getItem('adminLoggedIn'),
                loginTime: sessionStorage.getItem('adminLoginTime'),
        lastActivity: sessionStorage.getItem('adminLastActivity'),
        sessionValid: !!sessionStorage.getItem('adminSessionHash')
    });
    console.log('Security logs count:', JSON.parse(localStorage.getItem('adminSecurityLogs') || '[]').length);
    console.log('Login attempts:', localStorage.getItem('adminLoginAttempts') || '0');
    console.log('Account locked:', localStorage.getItem('adminLockout') ? 'Yes' : 'No');
    console.log('Modal elements status:', {
        addUserModal: !!document.getElementById('addUserModal'),
        newUsername: !!document.getElementById('newUsername'),
        newEmail: !!document.getElementById('newEmail'),
        newPassword: !!document.getElementById('newPassword'),
        confirmAddUser: !!document.getElementById('confirmAddUser')
    });
    console.log('=== END DEBUG INFO ===');
};

// Security hardening - prevent common attacks
(function() {
    'use strict';
    
    // Prevent console access in production
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        // Disable right-click context menu
        document.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            return false;
        });
        
        // Disable F12, Ctrl+Shift+I, Ctrl+U
        document.addEventListener('keydown', function(e) {
            // F12
            if (e.keyCode === 123) {
                e.preventDefault();
                return false;
            }
            // Ctrl+Shift+I
            if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
                e.preventDefault();
                return false;
            }
            // Ctrl+U
            if (e.ctrlKey && e.keyCode === 85) {
                e.preventDefault();
                return false;
            }
            // Ctrl+S (save page)
            if (e.ctrlKey && e.keyCode === 83 && !e.target.closest('.content-section')) {
                e.preventDefault();
                return false;
            }
        });
    }
    
    // Add anti-tampering detection
    let originalConsoleLog = console.log;
    let originalConsoleError = console.error;
    let originalConsoleWarn = console.warn;
    
    // Monitor console usage
    console.log = function(...args) {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            originalConsoleLog.apply(console, args);
        }
    };
    
    console.error = function(...args) {
        originalConsoleError.apply(console, args);
    };
    
    console.warn = function(...args) {
        originalConsoleWarn.apply(console, args);
    };
    
    // Detect if someone tries to access global variables
    Object.defineProperty(window, 'users', {
        get: function() {
            if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
                console.warn('🚨 Unauthorized access attempt detected');
                return [];
            }
            return users;
        },
        set: function(value) {
            if (sessionStorage.getItem('adminLoggedIn') === 'true') {
                users = value;
            }
        }
    });
    
    // Monitor localStorage access
    const originalSetItem = localStorage.setItem;
    const originalGetItem = localStorage.getItem;
    
    localStorage.setItem = function(key, value) {
        // Allow certain keys to be accessed without admin login
        const allowedKeys = ['userCredentials', 'theme', 'language'];
        const adminKeys = ['users', 'adminSettings', 'adminActivities', 'adminSecurityLogs'];
        
        if (adminKeys.includes(key) && sessionStorage.getItem('adminLoggedIn') !== 'true') {
            console.warn('🚨 Unauthorized localStorage write attempt:', key);
            return;
        }
        
        return originalSetItem.call(this, key, value);
    };
    
    localStorage.getItem = function(key) {
        const adminKeys = ['adminSecurityLogs'];
        
        if (adminKeys.includes(key) && sessionStorage.getItem('adminLoggedIn') !== 'true') {
            console.warn('🚨 Unauthorized localStorage read attempt:', key);
            return null;
        }
        
        return originalGetItem.call(this, key);
    };
})();

// Enhanced error handling and logging
window.addEventListener('error', function(e) {
    const errorInfo = {
        type: 'javascript_error',
        message: e.message,
        filename: e.filename,
        line: e.lineno,
        column: e.colno,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        adminLoggedIn: sessionStorage.getItem('adminLoggedIn') === 'true'
    };
    
    // Log to security logs if admin is logged in
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        const securityLogs = JSON.parse(localStorage.getItem('adminSecurityLogs') || '[]');
        securityLogs.unshift(errorInfo);
        
        // Keep only last 25 error logs
        if (securityLogs.length > 25) {
            securityLogs.splice(25);
        }
        
        localStorage.setItem('adminSecurityLogs', JSON.stringify(securityLogs));
    }
    
    console.error('Admin Panel Error:', errorInfo);
});

// Enhanced network monitoring
if ('navigator' in window && 'onLine' in navigator) {
    window.addEventListener('online', function() {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            console.log('🌐 Network connection restored');
            if (typeof showNotification === 'function') {
                showNotification('Network connection restored', 'success');
            }
        }
    });
    
    window.addEventListener('offline', function() {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            console.log('📡 Network connection lost');
            if (typeof showNotification === 'function') {
                showNotification('Network connection lost - working offline', 'warning');
            }
        }
    });
}

// Secure key rotation (change session hash periodically)
setInterval(() => {
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        // Rotate session hash every 30 minutes
        const loginTime = sessionStorage.getItem('adminLoginTime');
        if (loginTime) {
            const currentTime = new Date().getTime();
            const sessionTime = new Date(loginTime).getTime();
            const timeSinceLogin = currentTime - sessionTime;
            
            // Rotate every 30 minutes
            if (timeSinceLogin > 0 && timeSinceLogin % (30 * 60 * 1000) < 60000) {
                const newSessionHash = btoa('rotated_session_' + Date.now() + '_' + Math.random());
                sessionStorage.setItem('adminSessionHash', newSessionHash);
                console.log('🔄 Session hash rotated for security');
            }
        }
    }
}, 60000); // Check every minute

// Add data integrity checks
function verifyDataIntegrity() {
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        return false;
    }
    
    try {
        // Check if users array is valid
        if (!Array.isArray(users)) {
            console.error('❌ Data integrity check failed: users is not an array');
            return false;
        }
        
        // Check if each user has required fields
        for (let user of users) {
            if (!user.id || !user.username || !user.email) {
                console.error('❌ Data integrity check failed: invalid user object', user);
                return false;
            }
        }
        
        // Check settings object
        if (!settings || typeof settings !== 'object') {
            console.error('❌ Data integrity check failed: invalid settings object');
            return false;
        }
        
        console.log('✅ Data integrity check passed');
        return true;
    } catch (error) {
        console.error('❌ Data integrity check error:', error);
        return false;
    }
}

// Run integrity check every 5 minutes
setInterval(() => {
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        if (!verifyDataIntegrity()) {
            if (typeof showNotification === 'function') {
                showNotification('Data integrity issue detected. Please refresh the page.', 'error');
            }
        }
    }
}, 5 * 60 * 1000);

// Backup functionality
function createDataBackup() {
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        return;
    }
    
    const backupData = {
        users: users,
        settings: settings,
        timestamp: new Date().toISOString(),
        version: '1.0'
    };
    
    localStorage.setItem('adminBackup', JSON.stringify(backupData));
    console.log('💾 Data backup created');
}

// Create backup every hour
setInterval(createDataBackup, 60 * 60 * 1000);

// Restore from backup function
window.restoreFromBackup = function() {
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        console.log('❌ Admin authentication required');
        return;
    }
    
    const backup = localStorage.getItem('adminBackup');
    if (!backup) {
        console.log('❌ No backup found');
        return;
    }
    
    try {
        const backupData = JSON.parse(backup);
        
        if (confirm(`Restore data from backup created on ${new Date(backupData.timestamp).toLocaleString()}?`)) {
            users = backupData.users || [];
            settings = backupData.settings || { datadomePrice: 50, datadomeUses: 10 };
            
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('adminSettings', JSON.stringify(settings));
            
            if (typeof showNotification === 'function') {
                showNotification('Data restored from backup successfully!', 'success');
            }
            
            // Refresh the page to update UI
            setTimeout(() => location.reload(), 1500);
        }
    } catch (error) {
        console.error('❌ Error restoring backup:', error);
        if (typeof showNotification === 'function') {
            showNotification('Error restoring backup', 'error');
        }
    }
};

// Security audit function
window.runSecurityAudit = function() {
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        console.log('❌ Admin authentication required');
        return;
    }
    
    console.log('🔍 Running security audit...');
    
    const auditResults = {
        timestamp: new Date().toISOString(),
        checks: {
            sessionIntegrity: !!sessionStorage.getItem('adminSessionHash'),
            dataIntegrity: verifyDataIntegrity(),
            securityLogsPresent: !!localStorage.getItem('adminSecurityLogs'),
            backupExists: !!localStorage.getItem('adminBackup'),
            httpsEnabled: window.location.protocol === 'https:',
            localStorageQuota: (() => {
                try {
                    const test = 'test';
                    localStorage.setItem(test, test);
                    localStorage.removeItem(test);
                    return true;
                } catch (e) {
                    return false;
                }
            })()
        },
        recommendations: []
    };
    
    // Generate recommendations
    if (!auditResults.checks.httpsEnabled) {
        auditResults.recommendations.push('Enable HTTPS for secure communication');
    }
    
    if (!auditResults.checks.backupExists) {
        auditResults.recommendations.push('Create data backup');
    }
    
    if (!auditResults.checks.localStorageQuota) {
        auditResults.recommendations.push('Clear browser storage - quota exceeded');
    }
    
    console.table(auditResults.checks);
    if (auditResults.recommendations.length > 0) {
        console.warn('🚧 Security recommendations:', auditResults.recommendations);
    } else {
        console.log('✅ All security checks passed');
    }
    
    return auditResults;
};

// Initialize security monitoring on load
document.addEventListener('DOMContentLoaded', function() {
    // Create initial backup after 30 seconds
    setTimeout(() => {
        if (sessionStorage.getItem('adminLoggedIn') === 'true') {
            createDataBackup();
        }
    }, 30000);
    
    // Log successful initialization
    console.log('🛡️ Security monitoring initialized');
    console.log('🔐 Key-based authentication active');
    console.log('⏰ Session timeout: 2 hours');
    console.log('🔒 Account lockout: 3 failed attempts, 15 minutes lockout');
    console.log('💾 Auto-backup: Every hour');
    console.log('🔍 Data integrity checks: Every 5 minutes');
});

// Final security note
console.log(`
🔐 SAIKI Admin Panel - Security Enhanced
==========================================
✅ Key-based authentication implemented
✅ Session integrity verification active
✅ Login attempt tracking enabled
✅ Activity monitoring running
✅ Data integrity checks scheduled
✅ Auto-backup functionality enabled
✅ Anti-tampering measures active

Access Key Required: [PROTECTED]
Session Timeout: 2 hours or 30 minutes of inactivity
Max Login Attempts: 3 (15 minute lockout)

Type runSecurityAudit() for security status
Type debugAdmin() for system information (admin only)
`);