// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    
    // Get form elements
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const loginBtn = document.querySelector('.login-btn');
    const loadingScreen = document.getElementById('loadingScreen');
    const lettersContainer = document.getElementById('lettersContainer');
    const loadingText = document.getElementById('loadingText');
    const progressBar = document.getElementById('progressBar');
    
    // Valid credentials
    const validCredentials = {
        username: 'saiki',
        password: 'saiki'
    };
    
    // DataDome-style loading messages
    const loadingMessages = [
        "Checking for security threats...",
        "Analyzing user behavior patterns...",
        "Verifying browser authenticity...",
        "Establishing secure session...",
        "Access granted - Welcome!"
    ];
    
    // Toggle password visibility with fixed positioning
    togglePasswordBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
        
        // Add ripple effect
        createRipple(this);
        
        // Ensure button stays in position
        this.style.position = 'absolute';
        this.style.right = '16px';
        this.style.top = '50%';
        this.style.transform = 'translateY(-50%)';
    });
    
    // Add input animation effects
    const inputs = document.querySelectorAll('input[type="text"], input[type="password"]');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
            addGlowEffect(this);
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
            removeGlowEffect(this);
        });
        
        // Real-time validation
        input.addEventListener('input', function() {
            validateInput(this);
        });
    });
    
    // Form submission with DataDome loading animation
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        // Basic validation
        if (!validateForm(username, password)) {
            return;
        }
        
        // Check credentials
        if (!validateCredentials(username, password)) {
            showError(usernameInput, 'Invalid username or password');
            showError(passwordInput, 'Invalid username or password');
            return;
        }
        
        // Show loading screen
        showLoadingScreen();
        
        // Start DataDome sequence
        startDataDomeSequence();
    });
    
    // Validate credentials
    function validateCredentials(username, password) {
        return username === validCredentials.username && password === validCredentials.password;
    }
    
    // Show loading screen
    function showLoadingScreen() {
        loadingScreen.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Add subtle animation to octopus when screen appears
        setTimeout(() => {
            const octopus = document.querySelector('.octopus');
            octopus.style.transform = 'scale(1.1)';
            setTimeout(() => {
                octopus.style.transform = 'scale(1)';
            }, 300);
        }, 100);
    }
    
    // Hide loading screen
    function hideLoadingScreen() {
        loadingScreen.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    // Start DataDome sequence
    function startDataDomeSequence() {
        const letters = lettersContainer.querySelectorAll('.letter');
        let currentStep = 0;
        let progress = 0;
        
        // Reset all letters to scrambled state
        letters.forEach((letter, index) => {
            letter.classList.remove('arranged', 'highlight');
            letter.style.transform = `translateY(${20 + Math.random() * 20}px) rotate(${-30 + Math.random() * 60}deg) scale(${0.7 + Math.random() * 0.3})`;
            letter.style.opacity = '0.3';
        });
        
        progressBar.style.width = '0%';
        loadingText.textContent = loadingMessages[0];
        
        // Simulate octopus "thinking" before starting
        setTimeout(() => {
            arrangeDataDomeLetters();
        }, 800);
        
        // Animate letters being arranged by octopus
        function arrangeDataDomeLetters() {
            if (currentStep < letters.length) {
                // Highlight current letter being "grabbed" by octopus
                letters[currentStep].classList.add('highlight');
                
                // Add tentacle interaction effect
                const tentacles = document.querySelectorAll('.tentacle');
                tentacles[currentStep % tentacles.length].style.transform += ' scale(1.2)';
                
                setTimeout(() => {
                    // Letter gets arranged
                    letters[currentStep].classList.remove('highlight');
                    letters[currentStep].classList.add('arranged');
                    
                    // Reset tentacle
                    tentacles[currentStep % tentacles.length].style.transform = tentacles[currentStep % tentacles.length].style.transform.replace(' scale(1.2)', '');
                    
                    currentStep++;
                    
                    // Update progress (letters take up 50% of progress)
                    progress = (currentStep / letters.length) * 50;
                    progressBar.style.width = progress + '%';
                    
                    // Continue arranging
                    if (currentStep < letters.length) {
                        setTimeout(arrangeDataDomeLetters, 400 + Math.random() * 300);
                    } else {
                        // All letters arranged, start security checks
                        setTimeout(runSecurityChecks, 600);
                    }
                }, 800);
            }
        }
    }
    
    // Run security checks after letters are arranged
    function runSecurityChecks() {
        let messageIndex = 1;
        let progress = 50;
        
        const nextSecurityCheck = () => {
            if (messageIndex < loadingMessages.length) {
                // Update loading message with typing effect
                typeLoadingMessage(loadingMessages[messageIndex]);
                
                // Update progress
                progress += (50 / (loadingMessages.length - 1)); // Remaining 50% distributed
                progressBar.style.width = Math.min(progress, 100) + '%';
                
                // Add some randomness to security check timing
                const delay = 1000 + Math.random() * 800;
                
                messageIndex++;
                
                if (messageIndex < loadingMessages.length) {
                    setTimeout(nextSecurityCheck, delay);
                } else {
                    // All checks complete
                    setTimeout(completeDataDomeCheck, 1200);
                }
            }
        };
        
        nextSecurityCheck();
    }
    
    // Type loading message with realistic effect
    function typeLoadingMessage(message) {
        loadingText.textContent = '';
        let charIndex = 0;
        
        const typeChar = () => {
            if (charIndex < message.length) {
                loadingText.textContent += message.charAt(charIndex);
                charIndex++;
                
                // Variable typing speed for more realistic effect
                const delay = 40 + Math.random() * 30;
                setTimeout(typeChar, delay);
            }
        };
        
        // Add slight delay before starting to type
        setTimeout(typeChar, 200);
    }
    
    // Complete DataDome check
    function completeDataDomeCheck() {
        // Ensure progress is 100%
        progressBar.style.width = '100%';
        
        // Final message
        loadingText.textContent = loadingMessages[loadingMessages.length - 1];
        
        // Celebration effect - all letters light up in sequence
        const letters = lettersContainer.querySelectorAll('.letter');
        letters.forEach((letter, index) => {
            setTimeout(() => {
                letter.classList.add('highlight');
                letter.style.transform = `translateY(-5px) scale(1.1) rotate(${-5 + Math.random() * 10}deg)`;
            }, index * 80);
        });
        
        // Octopus celebration
        const octopus = document.querySelector('.octopus');
        octopus.style.animation = 'octopusCelebration 1s ease-in-out';
        
        // Hide loading screen and redirect to landing page
        setTimeout(() => {
            hideLoadingScreen();
            redirectToLandingPage();
        }, 2000);
    }
    
    // Redirect to landing page
    function redirectToLandingPage() {
        // Store user session
        sessionStorage.setItem('userLoggedIn', 'true');
        sessionStorage.setItem('username', usernameInput.value);
        sessionStorage.setItem('loginTime', new Date().toISOString());
        
        // Show success notification before redirect
        const successNotification = document.createElement('div');
        successNotification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            padding: 20px 30px;
            border-radius: 15px;
            font-weight: 600;
            z-index: 10000;
            box-shadow: 0 15px 40px rgba(16, 185, 129, 0.4);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            animation: successZoomIn 0.5s ease-out;
            text-align: center;
            min-width: 250px;
        `;
        successNotification.innerHTML = `
            <i class="fas fa-check-circle" style="margin-right: 10px; font-size: 20px;"></i>
            <div style="font-size: 18px; margin-bottom: 8px;">Login Successful!</div>
            <div style="font-size: 14px; opacity: 0.9;">Redirecting to dashboard...</div>
        `;
        
        document.body.appendChild(successNotification);
        
        // Redirect after showing success message
        setTimeout(() => {
            window.location.href = 'landing.html';
        }, 1500);
    }
    
    // Add glow effect to inputs
    function addGlowEffect(input) {
        input.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.2), 0 8px 25px rgba(0, 0, 0, 0.1)';
    }
    
    function removeGlowEffect(input) {
        input.style.boxShadow = '';
    }
    
    // Create ripple effect with fixed positioning
    function createRipple(element) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
            width: 20px;
            height: 20px;
            left: 50%;
            top: 50%;
            margin-left: -10px;
            margin-top: -10px;
            z-index: 1;
        `;
        
        element.appendChild(ripple);
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.remove();
            }
        }, 600);
    }
    
    // Input validation function
    function validateInput(input) {
        const inputWrapper = input.parentElement;
        const inputGroup = inputWrapper.parentElement;
        
        // Remove existing error states
        inputGroup.classList.remove('error', 'success');
        
        if (input.type === 'text' && input.id === 'username') {
            if (input.value && input.value.length >= 3) {
                inputGroup.classList.add('success');
                addSuccessGlow(input);
            } else if (input.value) {
                inputGroup.classList.add('error');
                addErrorGlow(input);
            }
        }
        
        if (input.type === 'password') {
            if (input.value.length >= 4) { // Changed from 6 to 4 for "saiki"
                inputGroup.classList.add('success');
                addSuccessGlow(input);
            } else if (input.value) {
                inputGroup.classList.add('error');
                addErrorGlow(input);
            }
        }
    }
    
    function addSuccessGlow(input) {
        input.style.boxShadow = '0 0 20px rgba(72, 187, 120, 0.3), 0 8px 25px rgba(0, 0, 0, 0.1)';
    }
    
    function addErrorGlow(input) {
        input.style.boxShadow = '0 0 20px rgba(229, 62, 62, 0.3), 0 8px 25px rgba(0, 0, 0, 0.1)';
    }
    
    // Form validation
    function validateForm(username, password) {
        let isValid = true;
        
        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        
        // Username validation
        if (!username || username.length < 3) {
            showError(usernameInput, 'Username must be at least 3 characters');
            isValid = false;
        }
        
        // Password validation  
        if (!password || password.length < 4) { // Changed from 6 to 4 for "saiki"
            showError(passwordInput, 'Password must be at least 4 characters');
            isValid = false;
        }
        
        return isValid;
    }
    
    // Show error message
    function showError(input, message) {
        const inputGroup = input.parentElement.parentElement;
        inputGroup.classList.add('error');
        addErrorGlow(input);
        
        // Remove existing error message
        const existingError = inputGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Add error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: rgba(255, 255, 255, 0.9);
            background: rgba(229, 62, 62, 0.2);
            backdrop-filter: blur(10px);
            font-size: 12px;
            margin-top: 8px;
            padding: 8px 12px;
            border-radius: 8px;
            border: 1px solid rgba(229, 62, 62, 0.3);
            animation: slideDown 0.3s ease;
        `;
        
        inputGroup.appendChild(errorDiv);
    }
    
    // Reset form
    function resetForm() {
        // Clear form
        loginForm.reset();
        
        // Remove validation states
        document.querySelectorAll('.error, .success').forEach(el => {
            el.classList.remove('error', 'success');
        });
        
        // Remove error messages
        document.querySelectorAll('.error-message').forEach(el => {
            el.remove();
        });
        
        // Reset input styles
        inputs.forEach(input => {
            input.style.boxShadow = '';
        });
        
        // Reset loading screen elements
        const letters = lettersContainer.querySelectorAll('.letter');
        letters.forEach(letter => {
            letter.classList.remove('arranged', 'highlight');
            letter.style.transform = '';
            letter.style.opacity = '';
        });
        
        progressBar.style.width = '0%';
        loadingText.textContent = loadingMessages[0];
        
        // Reset octopus animation
        const octopus = document.querySelector('.octopus');
        octopus.style.animation = '';
        octopus.style.transform = '';
    }
    
    // Enhanced card hover effects
    const card = document.querySelector('.login-card');
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-8px) scale(1.02)';
        this.style.boxShadow = `
            0 45px 100px rgba(0, 0, 0, 0.2),
            0 25px 50px rgba(0, 0, 0, 0.15),
            0 0 50px rgba(255, 255, 255, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.3)
        `;
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = '';
        this.style.boxShadow = '';
    });
    
    // Mouse move parallax effect
    document.addEventListener('mousemove', function(e) {
        const mouseX = e.clientX / window.innerWidth;
        const mouseY = e.clientY / window.innerHeight;
        
        // Move background shapes
        const shapes = document.querySelectorAll('.shape');
        shapes.forEach((shape, index) => {
            const speed = (index + 1) * 0.5;
            const x = (mouseX - 0.5) * speed;
            const y = (mouseY - 0.5) * speed;
            shape.style.transform = `translate(${x}px, ${y}px) rotate(${x * 2}deg)`;
        });
        
        // Move glass orbs
        const orbs = document.querySelectorAll('.glass-orb');
        orbs.forEach((orb, index) => {
            const speed = (index + 1) * 0.3;
            const x = (mouseX - 0.5) * speed;
            const y = (mouseY - 0.5) * speed;
            orb.style.transform = `translate(${x}px, ${y}px)`;
        });
        
        // Move octopus eyes to follow mouse (when loading screen is active)
        if (loadingScreen.classList.contains('active')) {
            const pupils = document.querySelectorAll('.pupil');
            pupils.forEach(pupil => {
                const eyeRect = pupil.parentElement.getBoundingClientRect();
                const eyeCenterX = eyeRect.left + eyeRect.width / 2;
                const eyeCenterY = eyeRect.top + eyeRect.height / 2;
                
                const angle = Math.atan2(e.clientY - eyeCenterY, e.clientX - eyeCenterX);
                const distance = Math.min(2, Math.hypot(e.clientX - eyeCenterX, e.clientY - eyeCenterY) / 200);
                
                const x = Math.cos(angle) * distance;
                const y = Math.sin(angle) * distance;
                
                pupil.style.transform = `translate(${x}px, ${y}px)`;
            });
        }
    });
    
    // Enhanced particles effect
    createGlassParticles();
    
    function createGlassParticles() {
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'glass-particles';
        particlesContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 0;
        `;
        
        for (let i = 0; i < 25; i++) {
            const particle = document.createElement('div');
            const size = 2 + Math.random() * 3;
            particle.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: rgba(255,255,255,0.4);
                border-radius: 50%;
                backdrop-filter: blur(1px);
                animation: floatParticle ${5 + Math.random() * 5}s linear infinite;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation-delay: ${Math.random() * 5}s;
                box-shadow: 0 0 6px rgba(255,255,255,0.2);
            `;
            particlesContainer.appendChild(particle);
        }
        
        document.body.appendChild(particlesContainer);
    }
    
    // Add keyboard navigation support
    document.addEventListener('keydown', function(e) {
        // Skip if loading screen is active
        if (loadingScreen.classList.contains('active')) {
            return;
        }
        
        if (e.key === 'Enter' && document.activeElement.tagName === 'INPUT') {
            if (document.activeElement === usernameInput) {
                passwordInput.focus();
            } else if (document.activeElement === passwordInput) {
                loginForm.dispatchEvent(new Event('submit'));
            }
        }
        
        if (e.key === 'Escape') {
            document.activeElement.blur();
        }
    });
    
    // Auto-focus first input on load
    setTimeout(() => {
        usernameInput.focus();
    }, 500);
    
    // Add cookie animation to logo
    const logo = document.querySelector('.logo');
    logo.addEventListener('mouseenter', function() {
        this.style.transform = 'rotate(15deg) scale(1.1)';
        this.style.transition = 'transform 0.3s ease';
    });
    
    logo.addEventListener('mouseleave', function() {
        this.style.transform = 'rotate(0deg) scale(1)';
    });
    
    // Periodic cookie animation
    setInterval(() => {
        if (!loadingScreen.classList.contains('active')) {
            logo.style.animation = 'cookieBite 0.8s ease-in-out';
            setTimeout(() => {
                logo.style.animation = '';
            }, 800);
        }
    }, 12000);
});

// Add enhanced CSS for animations
const enhancedStyles = document.createElement('style');
enhancedStyles.textContent = `
    .input-group.error .input-wrapper input {
        border-color: rgba(229, 62, 62, 0.5);
        background: rgba(229, 62, 62, 0.1);
    }
    
    .input-group.success .input-wrapper input {
        border-color: rgba(72, 187, 120, 0.5);
        background: rgba(72, 187, 120, 0.1);
    }
    
    .input-group.error .input-icon {
        color: rgba(229, 62, 62, 0.8);
    }
    
    .input-group.success .input-icon {
        color: rgba(72, 187, 120, 0.8);
    }
    
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes floatParticle {
        0% {
            transform: translateY(0px) rotate(0deg);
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
    
    @keyframes cookieBite {
        0%, 100% {
            transform: rotate(0deg) scale(1);
        }
        25% {
            transform: rotate(-10deg) scale(1.1);
        }
        50% {
            transform: rotate(5deg) scale(0.95);
        }
        75% {
            transform: rotate(-5deg) scale(1.05);
        }
    }
    
    @keyframes octopusCelebration {
        0%, 100% {
            transform: scale(1) rotate(0deg);
        }
        25% {
            transform: scale(1.1) rotate(5deg);
        }
        50% {
            transform: scale(1.05) rotate(-3deg);
        }
        75% {
            transform: scale(1.1) rotate(3deg);
        }
    }
    
    @keyframes successZoomIn {
        from {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
    
    /* Enhanced focus styles */
    input:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.5);
        outline-offset: 2px;
    }
    
    button:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.5);
        outline-offset: 2px;
    }
    
    .toggle-password {
        position: absolute !important;
        right: 16px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
    }
    
    .loading-screen {
        transition: opacity 0.3s ease, visibility 0.3s ease;
    }
    
    .octopus:hover {
        transform: scale(1.05);
    }
    
    .letter:hover {
        transform: translateY(-3px) scale(1.05) !important;
        box-shadow: 0 12px 30px rgba(79, 70, 229, 0.3) !important;
    }
`;

document.head.appendChild(enhancedStyles);