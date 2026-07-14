// Initialize dashboard
let currentTab = 'reviews';
let currentComplaintId = null;
let allReviews = [];
let allComplaints = [];

window.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    updateDateTime();
    refreshData();
    loadFeedback();
    loadHostelBreakdown();
    
    // Auto-refresh every 30 seconds
    setInterval(refreshData, 30000);
    setInterval(updateDateTime, 60000);
});

// Check if user is authenticated
function checkAuth() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo'));
    
    if (!userInfo || userInfo.type !== 'admin') {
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

// Refresh data
function refreshData() {
    loadMealCounts();
    updateOverview();
    loadFeedback();
    loadHostelBreakdown();
}

// Load meal counts
function loadMealCounts() {
    const counts = JSON.parse(localStorage.getItem('mealCounts') || '{"breakfast":0,"lunch":0,"dinner":0}');
    const lastUpdated = localStorage.getItem('countsLastUpdated') || '--:--';
    
    // Animate counts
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
    const stepDuration = duration / Math.max(steps, 1);
    
    let current = currentValue;
    const timer = setInterval(() => {
        current += increment;
        element.textContent = current;
        
        if (current === targetValue) {
            clearInterval(timer);
        }
    }, stepDuration);
}

// Update overview
function updateOverview() {
    const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    const counts = JSON.parse(localStorage.getItem('mealCounts') || '{"breakfast":0,"lunch":0,"dinner":0}');
    const today = new Date().toDateString();
    
    // Get unique students
    const todayRecords = attendanceRecords.filter(record => record.date === today);
    const uniqueStudents = new Set(todayRecords.map(record => record.userId)).size;
    
    // Calculate total meals
    const totalMeals = counts.breakfast + counts.lunch + counts.dinner;
    
    // Get today's reviews
    const todayReviews = reviews.filter(review => {
        const reviewDate = new Date(review.timestamp).toDateString();
        return reviewDate === today;
    });
    
    // Calculate average rating
    const avgRating = todayReviews.length > 0 
        ? (todayReviews.reduce((sum, review) => sum + review.rating, 0) / todayReviews.length).toFixed(1)
        : '0.0';
    
    // Update UI
    document.getElementById('uniqueStudents').textContent = uniqueStudents;
    document.getElementById('totalMeals').textContent = totalMeals;
    document.getElementById('avgRating').textContent = avgRating;
    document.getElementById('totalReviews').textContent = todayReviews.length;
}

// Switch tab
function switchTab(tab) {
    currentTab = tab;
    
    // Update buttons
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show/hide content
    document.getElementById('reviewsTab').style.display = tab === 'reviews' ? 'block' : 'none';
    document.getElementById('complaintsTab').style.display = tab === 'complaints' ? 'block' : 'none';
}

// Load feedback
function loadFeedback() {
    allReviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    allComplaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    
    filterReviews();
    filterComplaints();
}

// Filter reviews
function filterReviews() {
    const mealFilter = document.getElementById('reviewMealFilter').value;
    const ratingFilter = document.getElementById('reviewRatingFilter').value;
    const today = new Date().toDateString();
    
    let filtered = allReviews.filter(review => {
        const reviewDate = new Date(review.timestamp).toDateString();
        return reviewDate === today;
    });
    
    if (mealFilter !== 'all') {
        filtered = filtered.filter(review => review.meal === mealFilter);
    }
    
    if (ratingFilter !== 'all') {
        filtered = filtered.filter(review => review.rating === parseInt(ratingFilter));
    }
    
    // Sort by timestamp (most recent first)
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    displayReviews(filtered);
}

// Display reviews
function displayReviews(reviews) {
    const reviewsList = document.getElementById('reviewsList');
    
    if (reviews.length === 0) {
        reviewsList.innerHTML = '<p class="no-data">No reviews found</p>';
        return;
    }
    
    reviewsList.innerHTML = reviews.map(review => `
        <div class="review-item">
            <div class="feedback-header-row">
                <span class="feedback-user">Student ${review.userId.slice(-4)}</span>
                <span class="review-rating">${'⭐'.repeat(review.rating)}</span>
            </div>
            <div class="feedback-meta">
                <span>Meal: ${review.meal.charAt(0).toUpperCase() + review.meal.slice(1)}</span>
            </div>
            <p class="feedback-content-text">${review.comment}</p>
            <p class="feedback-time">${formatDateTime(review.timestamp)}</p>
        </div>
    `).join('');
}

// Filter complaints
function filterComplaints() {
    const statusFilter = document.getElementById('complaintStatusFilter').value;
    const mealFilter = document.getElementById('complaintMealFilter').value;
    
    let filtered = [...allComplaints];
    
    if (statusFilter !== 'all') {
        filtered = filtered.filter(complaint => complaint.status === statusFilter);
    }
    
    if (mealFilter !== 'all') {
        filtered = filtered.filter(complaint => complaint.meal === mealFilter);
    }
    
    // Sort by timestamp (most recent first)
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    displayComplaints(filtered);
}

// Display complaints
function displayComplaints(complaints) {
    const complaintsList = document.getElementById('complaintsList');
    
    if (complaints.length === 0) {
        complaintsList.innerHTML = '<p class="no-data">No complaints found</p>';
        return;
    }
    
    complaintsList.innerHTML = complaints.map((complaint, index) => `
        <div class="complaint-item ${complaint.status}">
            <div class="feedback-header-row">
                <span class="feedback-user">Student ${complaint.userId.slice(-4)}</span>
                <span class="complaint-status ${complaint.status}">${complaint.status.toUpperCase()}</span>
            </div>
            <div class="feedback-meta">
                <span>Meal: ${complaint.meal.charAt(0).toUpperCase() + complaint.meal.slice(1)}</span>
                <span>Subject: ${complaint.subject}</span>
            </div>
            <p class="feedback-content-text">${complaint.description}</p>
            <p class="feedback-time">${formatDateTime(complaint.timestamp)}</p>
            ${complaint.status === 'pending' ? `
                <div class="complaint-actions">
                    <button class="action-btn view-btn" onclick="viewComplaint(${index})">View Details</button>
                    <button class="action-btn resolve-btn" onclick="quickResolve(${index})">Mark Resolved</button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// View complaint
function viewComplaint(index) {
    const complaint = allComplaints[index];
    currentComplaintId = index;
    
    document.getElementById('complaintDetails').innerHTML = `
        <div class="detail-row">
            <div class="detail-label">Student ID:</div>
            <div class="detail-value">${complaint.userId}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Meal:</div>
            <div class="detail-value">${complaint.meal.charAt(0).toUpperCase() + complaint.meal.slice(1)}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Subject:</div>
            <div class="detail-value">${complaint.subject}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Description:</div>
            <div class="detail-value">${complaint.description}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Submitted:</div>
            <div class="detail-value">${formatDateTime(complaint.timestamp)}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Status:</div>
            <div class="detail-value">
                <span class="complaint-status ${complaint.status}">${complaint.status.toUpperCase()}</span>
            </div>
        </div>
    `;
    
    document.getElementById('complaintModal').style.display = 'block';
}

// Quick resolve
function quickResolve(index) {
    currentComplaintId = index;
    resolveComplaint();
}

// Resolve complaint
function resolveComplaint() {
    if (currentComplaintId === null) return;
    
    allComplaints[currentComplaintId].status = 'resolved';
    allComplaints[currentComplaintId].resolvedAt = new Date().toISOString();
    
    localStorage.setItem('complaints', JSON.stringify(allComplaints));
    
    closeModal();
    filterComplaints();
    
    alert('Complaint marked as resolved');
}

// Close modal
function closeModal() {
    document.getElementById('complaintModal').style.display = 'none';
    currentComplaintId = null;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('complaintModal');
    if (event.target == modal) {
        closeModal();
    }
}

// Load hostel breakdown
function loadHostelBreakdown() {
    const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const today = new Date().toDateString();
    
    const todayRecords = attendanceRecords.filter(record => record.date === today);
    
    // Group by hostel
    const hostelData = {};
    
    todayRecords.forEach(record => {
        const hostel = record.hostel || 'Unknown';
        
        if (!hostelData[hostel]) {
            hostelData[hostel] = {
                breakfast: 0,
                lunch: 0,
                dinner: 0,
                total: 0
            };
        }
        
        if (record.meals.breakfast === 'yes') hostelData[hostel].breakfast++;
        if (record.meals.lunch === 'yes') hostelData[hostel].lunch++;
        if (record.meals.dinner === 'yes') hostelData[hostel].dinner++;
        hostelData[hostel].total++;
    });
    
    displayHostelBreakdown(hostelData);
}

// Display hostel breakdown
function displayHostelBreakdown(data) {
    const container = document.getElementById('hostelBreakdown');
    
    if (Object.keys(data).length === 0) {
        container.innerHTML = '<p class="no-data">No hostel data available</p>';
        return;
    }
    
    container.innerHTML = Object.entries(data).map(([hostel, stats]) => `
        <div class="hostel-item">
            <div class="hostel-name">${hostel.toUpperCase()}</div>
            <div class="hostel-stats">
                <div class="hostel-stat-row">
                    <span>Total Students:</span>
                    <strong>${stats.total}</strong>
                </div>
                <div class="hostel-stat-row">
                    <span>Breakfast:</span>
                    <strong>${stats.breakfast}</strong>
                </div>
                <div class="hostel-stat-row">
                    <span>Lunch:</span>
                    <strong>${stats.lunch}</strong>
                </div>
                <div class="hostel-stat-row">
                    <span>Dinner:</span>
                    <strong>${stats.dinner}</strong>
                </div>
            </div>
        </div>
    `).join('');
}

// Format date time
function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', { 
        month: 'short',
        day: 'numeric',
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
