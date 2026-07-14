// Initialize dashboard
let currentMeal = '';
let currentRating = 0;
let attendanceData = {
    breakfast: 'yes',
    lunch: 'yes',
    dinner: 'yes'
};

// Sample menu data
const menuData = {
    breakfast: "• Poha with Peanuts\n• Bread & Butter\n• Tea/Coffee\n• Banana",
    lunch: "• Dal Tadka\n• Rice\n• Roti (3 pcs)\n• Mixed Vegetable\n• Salad\n• Curd",
    dinner: "• Rajma Curry\n• Rice\n• Roti (3 pcs)\n• Aloo Gobi\n• Pickle\n• Sweet"
};

// Check authentication on page load
window.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    updateDateTime();
    loadSavedPreferences();
    checkTimeLimits();
    
    // Update time every minute
    setInterval(updateDateTime, 60000);
    setInterval(checkTimeLimits, 60000);
});

// Check if user is authenticated
function checkAuth() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo'));
    
    if (!userInfo || userInfo.type !== 'student') {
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

// Check time limits for meals
function checkTimeLimits() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentTime = hours * 60 + minutes;
    
    // Breakfast limit: 7:30 AM (450 minutes)
    const breakfastLimit = 7 * 60 + 30;
    if (currentTime > breakfastLimit) {
        disableMealSelection('breakfast');
        document.getElementById('breakfastTime').textContent = 'Time expired';
        document.getElementById('breakfastTime').style.color = 'var(--danger-color)';
    }
    
    // Lunch limit: 10:30 AM (630 minutes)
    const lunchLimit = 10 * 60 + 30;
    if (currentTime > lunchLimit) {
        disableMealSelection('lunch');
        document.getElementById('lunchTime').textContent = 'Time expired';
        document.getElementById('lunchTime').style.color = 'var(--danger-color)';
    }
    
    // Dinner limit: 5:30 PM (1050 minutes)
    const dinnerLimit = 17 * 60 + 30;
    if (currentTime > dinnerLimit) {
        disableMealSelection('dinner');
        document.getElementById('dinnerTime').textContent = 'Time expired';
        document.getElementById('dinnerTime').style.color = 'var(--danger-color)';
    }
}

// Disable meal selection
function disableMealSelection(meal) {
    const mealSections = document.querySelectorAll('.meal-section');
    mealSections.forEach(section => {
        const h4 = section.querySelector('h4');
        if (h4 && h4.textContent.toLowerCase() === meal) {
            const buttons = section.querySelectorAll('.attendance-btn');
            buttons.forEach(btn => {
                btn.disabled = true;
                btn.style.opacity = '0.5';
                btn.style.cursor = 'not-allowed';
            });
        }
    });
}

// Update hostel type
function updateHostelType() {
    // Save hostel preference
    const gender = document.querySelector('input[name="hostelGender"]:checked').value;
    const number = document.querySelector('input[name="hostelNumber"]:checked').value;
    
    localStorage.setItem('hostelPreference', JSON.stringify({ gender, number }));
}

// Select attendance
function selectAttendance(meal, choice) {
    attendanceData[meal] = choice;
    
    // Update UI
    const mealSections = document.querySelectorAll('.meal-section');
    mealSections.forEach(section => {
        const h4 = section.querySelector('h4');
        if (h4 && h4.textContent.toLowerCase() === meal) {
            const yesBtn = section.querySelector('.yes-btn');
            const noBtn = section.querySelector('.no-btn');
            
            if (choice === 'yes') {
                yesBtn.classList.add('active');
                noBtn.classList.remove('active');
            } else {
                noBtn.classList.add('active');
                yesBtn.classList.remove('active');
            }
        }
    });
}

// Show menu modal
function showMenu(meal) {
    currentMeal = meal;
    document.getElementById('menuTitle').textContent = meal.charAt(0).toUpperCase() + meal.slice(1) + ' Menu';
    document.getElementById('menuContent').textContent = menuData[meal] || 'Menu not available';
    document.getElementById('menuModal').style.display = 'block';
}

// Show review modal
function showReview(meal) {
    currentMeal = meal;
    currentRating = 0;
    document.getElementById('reviewTitle').textContent = 'Review ' + meal.charAt(0).toUpperCase() + meal.slice(1);
    document.getElementById('reviewText').value = '';
    
    // Reset stars
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => star.classList.remove('active'));
    
    document.getElementById('reviewModal').style.display = 'block';
}

// Show complaint modal
function showComplaint(meal) {
    currentMeal = meal;
    document.getElementById('complaintTitle').textContent = 'Complaint for ' + meal.charAt(0).toUpperCase() + meal.slice(1);
    document.getElementById('complaintSubject').value = '';
    document.getElementById('complaintText').value = '';
    document.getElementById('complaintModal').style.display = 'block';
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// Set rating
function setRating(rating) {
    currentRating = rating;
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// Submit review
function submitReview(event) {
    event.preventDefault();
    
    if (currentRating === 0) {
        alert('Please select a rating');
        return;
    }
    
    const reviewText = document.getElementById('reviewText').value;
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo'));
    
    const review = {
        userId: userInfo.userId,
        meal: currentMeal,
        rating: currentRating,
        comment: reviewText,
        timestamp: new Date().toISOString()
    };
    
    // Save review to localStorage
    let reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    reviews.push(review);
    localStorage.setItem('reviews', JSON.stringify(reviews));
    
    alert('Thank you for your review!');
    closeModal('reviewModal');
}

// Submit complaint
function submitComplaint(event) {
    event.preventDefault();
    
    const subject = document.getElementById('complaintSubject').value;
    const text = document.getElementById('complaintText').value;
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo'));
    
    const complaint = {
        userId: userInfo.userId,
        meal: currentMeal,
        subject: subject,
        description: text,
        timestamp: new Date().toISOString(),
        status: 'pending'
    };
    
    // Save complaint to localStorage
    let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    complaints.push(complaint);
    localStorage.setItem('complaints', JSON.stringify(complaints));
    
    alert('Your complaint has been submitted. We will look into it.');
    closeModal('complaintModal');
}

// Submit attendance
function submitAttendance() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo'));
    const hostelGender = document.querySelector('input[name="hostelGender"]:checked').value;
    const hostelNumber = document.querySelector('input[name="hostelNumber"]:checked').value;
    const rememberChoice = document.getElementById('rememberChoice').checked;
    
    const attendance = {
        userId: userInfo.userId,
        hostel: hostelGender + hostelNumber,
        date: new Date().toDateString(),
        meals: attendanceData,
        timestamp: new Date().toISOString()
    };
    
    // Save attendance
    let attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    
    // Remove old record for today if exists
    attendanceRecords = attendanceRecords.filter(record => 
        !(record.userId === userInfo.userId && record.date === attendance.date)
    );
    
    attendanceRecords.push(attendance);
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
    
    // Save preferences if remember is checked
    if (rememberChoice) {
        localStorage.setItem('savedAttendance', JSON.stringify(attendanceData));
        localStorage.setItem('hostelPreference', JSON.stringify({ gender: hostelGender, number: hostelNumber }));
    }
    
    // Update total counts for admin/staff
    updateTotalCounts();
    
    alert('Attendance submitted successfully!');
}

// Update total counts
function updateTotalCounts() {
    const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const today = new Date().toDateString();
    
    const todayRecords = attendanceRecords.filter(record => record.date === today);
    
    const counts = {
        breakfast: 0,
        lunch: 0,
        dinner: 0
    };
    
    todayRecords.forEach(record => {
        if (record.meals.breakfast === 'yes') counts.breakfast++;
        if (record.meals.lunch === 'yes') counts.lunch++;
        if (record.meals.dinner === 'yes') counts.dinner++;
    });
    
    localStorage.setItem('mealCounts', JSON.stringify(counts));
    localStorage.setItem('countsLastUpdated', new Date().toLocaleTimeString());
}

// Load saved preferences
function loadSavedPreferences() {
    const savedAttendance = JSON.parse(localStorage.getItem('savedAttendance'));
    const hostelPreference = JSON.parse(localStorage.getItem('hostelPreference'));
    
    if (savedAttendance) {
        attendanceData = savedAttendance;
        // Update UI
        Object.keys(savedAttendance).forEach(meal => {
            selectAttendance(meal, savedAttendance[meal]);
        });
    }
    
    if (hostelPreference) {
        document.querySelector(`input[name="hostelGender"][value="${hostelPreference.gender}"]`).checked = true;
        document.querySelector(`input[name="hostelNumber"][value="${hostelPreference.number}"]`).checked = true;
    }
}

// Logout
function logout() {
    localStorage.removeItem('userInfo');
    sessionStorage.removeItem('userInfo');
    window.location.href = 'index.html';
}
