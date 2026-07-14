// Initialize dashboard
window.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    updateDateTime();
    loadMenu();
    refreshCounts();
    loadReviews();
    updateStats();
    
    // Auto-refresh counts every 30 seconds
    setInterval(refreshCounts, 30000);
    setInterval(updateDateTime, 60000);
});

// Check if user is authenticated
function checkAuth() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo'));
    
    if (!userInfo || userInfo.type !== 'staff') {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('userId').textContent = userInfo.userId;
}

// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('en-US', options);
    document.getElementById('currentDate').textContent = dateString;
}

// Load menu from localStorage
function loadMenu() {
    const savedMenu = JSON.parse(localStorage.getItem('messMenu') || '{}');
    
    // Set default menu if not exists
    const defaultMenu = {
        breakfast: "• Poha with Peanuts\n• Bread & Butter\n• Tea/Coffee\n• Banana",
        lunch: "• Dal Tadka\n• Rice\n• Roti (3 pcs)\n• Mixed Vegetable\n• Salad\n• Curd",
        dinner: "• Rajma Curry\n• Rice\n• Roti (3 pcs)\n• Aloo Gobi\n• Pickle\n• Sweet"
    };
    
    const menu = Object.keys(savedMenu).length > 0 ? savedMenu : defaultMenu;
    
    document.getElementById('breakfastMenu').value = menu.breakfast || '';
    document.getElementById('lunchMenu').value = menu.lunch || '';
    document.getElementById('dinnerMenu').value = menu.dinner || '';
    
    // Save default menu if it doesn't exist
    if (Object.keys(savedMenu).length === 0) {
        localStorage.setItem('messMenu', JSON.stringify(defaultMenu));
    }
}

// Update menu
function updateMenu() {
    const menu = {
        breakfast: document.getElementById('breakfastMenu').value,
        lunch: document.getElementById('lunchMenu').value,
        dinner: document.getElementById('dinnerMenu').value
    };
    
    // Validate that all fields are filled
    if (!menu.breakfast.trim() || !menu.lunch.trim() || !menu.dinner.trim()) {
        alert('Please fill in all menu fields');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem('messMenu', JSON.stringify(menu));
    localStorage.setItem('menuLastUpdated', new Date().toISOString());
    
    alert('Menu updated successfully!');
}

// Refresh counts
function refreshCounts() {
    const counts = JSON.parse(localStorage.getItem('mealCounts') || '{"breakfast":0,"lunch":0,"dinner":0}');
    const lastUpdated = localStorage.getItem('countsLastUpdated') || '--:--';
    
    // Add some animation
    animateCount('breakfastCount', counts.breakfast);
    animateCount('lunchCount', counts.lunch);
    animateCount('dinnerCount', counts.dinner);
    
    document.getElementById('lastUpdated').textContent = lastUpdated;
}

// Animate count
function animateCount(elementId, targetValue) {
    const element = document.getElementById(elementId);
    const currentValue = parseInt(element.textContent) || 0;
    
    if (currentValue === targetValue) return;
    
    const increment = targetValue > currentValue ? 1 : -1;
    const duration = 500;
    const steps = Math.abs(targetValue - currentValue);
    const stepDuration = duration / steps;
    
    let current = currentValue;
    const timer = setInterval(() => {
        current += increment;
        element.textContent = current;
        
        if (current === targetValue) {
            clearInterval(timer);
        }
    }, stepDuration);
}

// Load reviews
function loadReviews() {
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    const today = new Date().toDateString();
    
    // Filter today's reviews
    const todayReviews = reviews.filter(review => {
        const reviewDate = new Date(review.timestamp).toDateString();
        return reviewDate === today;
    });
    
    // Sort by timestamp (most recent first)
    todayReviews.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    const reviewsList = document.getElementById('reviewsList');
    
    if (todayReviews.length === 0) {
        reviewsList.innerHTML = '<p class="no-data">No reviews yet</p>';
        return;
    }
    
    reviewsList.innerHTML = todayReviews.map(review => `
        <div class="review-item">
            <div class="review-header">
                <span class="review-user">Student ${review.userId.slice(-4)}</span>
                <span class="review-rating">${'⭐'.repeat(review.rating)}</span>
            </div>
            <p class="review-meal">${review.meal.charAt(0).toUpperCase() + review.meal.slice(1)}</p>
            <p class="review-comment">${review.comment}</p>
            <p class="review-time">${formatTime(review.timestamp)}</p>
        </div>
    `).join('');
}

// Update statistics
function updateStats() {
    const counts = JSON.parse(localStorage.getItem('mealCounts') || '{"breakfast":0,"lunch":0,"dinner":0}');
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    const today = new Date().toDateString();
    
    // Get unique students
    const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const todayRecords = attendanceRecords.filter(record => record.date === today);
    const uniqueStudents = new Set(todayRecords.map(record => record.userId)).size;
    
    // Calculate total meals
    const totalMeals = counts.breakfast + counts.lunch + counts.dinner;
    
    // Calculate average rating
    const todayReviews = reviews.filter(review => {
        const reviewDate = new Date(review.timestamp).toDateString();
        return reviewDate === today;
    });
    
    const avgRating = todayReviews.length > 0 
        ? (todayReviews.reduce((sum, review) => sum + review.rating, 0) / todayReviews.length).toFixed(1)
        : '0.0';
    
    // Update UI
    document.getElementById('totalStudents').textContent = uniqueStudents;
    document.getElementById('totalMeals').textContent = totalMeals;
    document.getElementById('avgRating').textContent = avgRating;
    document.getElementById('reviewCount').textContent = todayReviews.length;
}

// Format time
function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
}

// Logout
function logout() {
    localStorage.removeItem('userInfo');
    sessionStorage.removeItem('userInfo');
    window.location.href = 'index.html';
}
