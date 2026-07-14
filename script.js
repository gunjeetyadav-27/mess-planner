// Current login type
let currentLoginType = 'student';

// User credentials (default passwords are same as User IDs)
const validUsers = {
    student: [
        '240010130009',
        '240010130024',
        '240010130002',
        '240010130048'
    ],
    staff: [
        'BH4256854',
        'BH4256855',
        'BH4256856'
    ],
    admin: [
        'BH4256836',
        'BH4256837'
    ]
};

// Show login modal
function showLoginModal(type = 'student') {
    const modal = document.getElementById('loginModal');
    modal.style.display = 'block';
    switchLoginType(type);
}

// Close login modal
function closeLoginModal() {
    const modal = document.getElementById('loginModal');
    modal.style.display = 'none';
    document.getElementById('userId').value = '';
    document.getElementById('password').value = '';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('loginModal');
    if (event.target == modal) {
        closeLoginModal();
    }
}

// Switch login type
function switchLoginType(type) {
    currentLoginType = type;
    
    // Update active button
    const buttons = document.querySelectorAll('.type-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });
    
    // Update hint text
    const hintElement = document.getElementById('userIdHint');
    if (type === 'student') {
        hintElement.textContent = 'Example: 240010130009';
    } else if (type === 'staff') {
        hintElement.textContent = 'Example: BH4256854';
    } else if (type === 'admin') {
        hintElement.textContent = 'Example: BH4256836';
    }
}

// Handle login
function handleLogin(event) {
    event.preventDefault();
    
    const userId = document.getElementById('userId').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate credentials
    if (!validUsers[currentLoginType].includes(userId)) {
        alert('Invalid User ID for ' + currentLoginType);
        return;
    }
    
    // Check password (default password is same as User ID)
    if (password !== userId) {
        alert('Incorrect password. Default password is same as User ID.');
        return;
    }
    
    // Store user info
    const userInfo = {
        userId: userId,
        type: currentLoginType,
        loginTime: new Date().toISOString()
    };
    
    if (rememberMe) {
        localStorage.setItem('userInfo', JSON.stringify(userInfo));
    } else {
        sessionStorage.setItem('userInfo', JSON.stringify(userInfo));
    }
    
    // Redirect to appropriate dashboard
    if (currentLoginType === 'student') {
        window.location.href = 'student-dashboard.html';
    } else if (currentLoginType === 'staff') {
        window.location.href = 'staff-dashboard.html';
    } else if (currentLoginType === 'admin') {
        window.location.href = 'admin-dashboard.html';
    }
}

// Handle contact form
function handleContactForm(event) {
    event.preventDefault();
    alert('Thank you for your message! We will get back to you soon.');
    event.target.reset();
}

// Smooth scroll
document.addEventListener('DOMContentLoaded', function() {
    // Add smooth scrolling to all links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
