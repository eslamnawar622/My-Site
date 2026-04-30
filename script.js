// ========================================
// SKILL CONFIGURATION
// ========================================

var SKILL_CONFIG = {
    Control:           { label: 'Control Systems',       icon: 'control',          color: '#4ea8de' },
    MBD:               { label: 'Model-Based Design',     icon: 'mbd',              color: '#b08cf8' },
    Embedded:          { label: 'Embedded Systems',       icon: 'embedded',         color: '#b08cf8' },
    Testing:           { label: 'Software Testing',       icon: 'testing',          color: '#4ade80' },
    AI:                { label: 'AI & Computer Vision',   icon: 'ai',               color: '#f472b6' },
    MATLAB:            { label: 'MATLAB/Simulink',        icon: 'matlab',           color: '#e2a855' },
    ROS:               { label: 'ROS 2',                  icon: 'ros',              color: '#79c0ff' },
    EVs:               { label: 'Electric Vehicles',     icon: 'evs',              color: '#4ade80' },
    ScreenFree:        { label: 'Screen-Free Time',      icon: 'screenfree',       color: '#fb7185' },
    Walking:           { label: 'Walking',                icon: 'walking',          color: '#4ade80' },
    Religious:         { label: 'Religious Study',        icon: 'religious',        color: '#e2a855' },
    ReligiousContent:  { label: 'Religious Content',      icon: 'religiouscontent', color: '#e2a855' }
};

// ========================================
// DATA & STORAGE
// ========================================

var progressData = JSON.parse(localStorage.getItem('eslam_progress_v4')) || [];
var currentSkillTab = 'Control';

// ========================================
// HELPER
// ========================================

function formatTime(mins) {
    if (mins >= 60) {
        var h = Math.floor(mins / 60);
        var m = mins % 60;
        return m > 0 ? h + 'h ' + m + 'm' : h + 'h';
    }
    return mins + 'm';
}

function getToday() {
    return new Date().toISOString().split('T')[0];
}

// ========================================
// LOG HOURS
// ========================================

function logHours() {
    var skillSelect = document.getElementById('progressSkill');
    var hoursInput = document.getElementById('hoursInput');
    var noteInput = document.getElementById('noteInput');

    var skill = skillSelect.value;
    var minutes = parseInt(hoursInput.value);
    var note = noteInput.value.trim();

    if (!minutes || minutes <= 0) {
        alert('Please enter valid minutes');
        return;
    }

    var entry = {
        id: Date.now(),
        date: new Date().toISOString(),
        skill: skill,
        minutes: minutes,
        note: note || SKILL_CONFIG[skill].label + ' session'
    };

    progressData.push(entry);
    saveData();

    hoursInput.value = '';
    noteInput.value = '';

    refreshAll();

    var btn = document.querySelector('.log-hours-card .btn');
    var originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Saved!';
    btn.style.background = '#4ade80';
    setTimeout(function() {
        btn.innerHTML = originalText;
        btn.style.background = '';
    }, 2000);
}

function saveData() {
    localStorage.setItem('eslam_progress_v4', JSON.stringify(progressData));
}

function refreshAll() {
    updateProgressUI();
    updateGoals();
    updateCharts();
    updateSkillGraph(currentSkillTab);
    renderDatabase();
}

// ========================================
// UPDATE PROGRESS UI
// ========================================

function updateProgressUI() {
    var today = getToday();
    var weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    var totalMinutes = 0;
    var todayMinutes = 0;
    var weekMinutes = 0;
    var dates = {};

    progressData.forEach(function(entry) {
        var entryDate = entry.date.split('T')[0];
        totalMinutes += entry.minutes;
        dates[entryDate] = true;

        if (entryDate === today) todayMinutes += entry.minutes;
        if (entryDate >= weekAgo) weekMinutes += entry.minutes;
    });

    var streak = 0;
    var checkDate = new Date();
    while (true) {
        var dateStr = checkDate.toISOString().split('T')[0];
        if (dates[dateStr]) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }

    document.getElementById('streakCount').textContent = streak;
    document.getElementById('totalHours').textContent = formatTime(totalMinutes);
    document.getElementById('todayHours').textContent = formatTime(todayMinutes);
    document.getElementById('weekHours').textContent = formatTime(weekMinutes);

    updateActivityList();
}

// ========================================
// UPDATE DAILY GOALS
// ========================================

function updateGoals() {
    var today = getToday();

    // Religious Content: 30 min
    var religiousContentMins = progressData
        .filter(function(e) { return e.date.split('T')[0] === today && e.skill === 'ReligiousContent'; })
        .reduce(function(sum, e) { return sum + e.minutes; }, 0);

    var religiousPct = Math.min(100, (religiousContentMins / 30) * 100);
    document.getElementById('religiousContentFill').style.width = religiousPct + '%';
    document.getElementById('religiousContentMinutes').textContent = religiousContentMins;

    var religiousCard = document.getElementById('goalReligiousContent');
    if (religiousContentMins >= 30) {
        religiousCard.classList.add('completed');
    } else {
        religiousCard.classList.remove('completed');
    }

    // Walking: 10 min
    var walkingMins = progressData
        .filter(function(e) { return e.date.split('T')[0] === today && e.skill === 'Walking'; })
        .reduce(function(sum, e) { return sum + e.minutes; }, 0);

    var walkingPct = Math.min(100, (walkingMins / 10) * 100);
    document.getElementById('walkingFill').style.width = walkingPct + '%';
    document.getElementById('walkingMinutes').textContent = walkingMins;

    var walkingCard = document.getElementById('goalWalking');
    if (walkingMins >= 10) {
        walkingCard.classList.add('completed');
    } else {
        walkingCard.classList.remove('completed');
    }

    // Screen-Free: 2 hours target
    var screenMins = progressData
        .filter(function(e) { return e.date.split('T')[0] === today && e.skill === 'ScreenFree'; })
        .reduce(function(sum, e) { return sum + e.minutes; }, 0);

    var screenPct = Math.min(100, (screenMins / 120) * 100);
    document.getElementById('screenFreeFill').style.width = screenPct + '%';
    document.getElementById('screenFreeMinutes').textContent = screenMins;

    var screenCard = document.getElementById('goalScreenFree');
    if (screenMins >= 120) {
        screenCard.classList.add('completed');
    } else {
        screenCard.classList.remove('completed');
    }
}

// ========================================
// ACTIVITY LIST
// ========================================

function updateActivityList() {
    var container = document.getElementById('activityList');
    var recent = progressData.slice().reverse().slice(0, 15);

    if (recent.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No entries yet. Start logging your activity!</p>';
        return;
    }

    container.innerHTML = recent.map(function(entry) {
        var config = SKILL_CONFIG[entry.skill];
        var date = new Date(entry.date);
        var dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        var timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        return '<div class="activity-item">' +
            '<div class="activity-icon ' + config.icon + '"><i class="fas fa-clock"></i></div>' +
            '<div class="activity-text"><strong>' + config.label + '</strong><p>' + entry.note + '</p></div>' +
            '<div class="activity-hours">' + formatTime(entry.minutes) + '</div>' +
            '<div class="activity-date">' + dateStr + ' ' + timeStr + '</div>' +
        '</div>';
    }).join('');
}

// ========================================
// CHARTS
// ========================================

var dailyChart = null;
var skillPieChart = null;
var projectDistChart = null;
var individualChart = null;

function updateCharts() {
    updateDailyChart();
    updateSkillPieChart();
}

function updateDailyChart() {
    var canvas = document.getElementById('dailyChart');
    var ctx = canvas.getContext('2d');
    if (dailyChart) dailyChart.destroy();

    var days = [];
    var minsData = [];

    for (var i = 13; i >= 0; i--) {
        var date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        var dateStr = date.toISOString().split('T')[0];
        var label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        days.push(label);

        var dayMins = progressData
            .filter(function(e) { return e.date.split('T')[0] === dateStr; })
            .reduce(function(sum, e) { return sum + e.minutes; }, 0);
        minsData.push(dayMins);
    }

    dailyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [{
                label: 'Minutes',
                data: minsData,
                backgroundColor: minsData.map(function(m) { return m > 0 ? 'rgba(78, 168, 222, 0.6)' : 'rgba(48, 54, 61, 0.3)'; }),
                borderColor: minsData.map(function(m) { return m > 0 ? '#4ea8de' : '#30363d'; }),
                borderWidth: 1,
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#161b22',
                    titleColor: '#e6edf3',
                    bodyColor: '#8b949e',
                    borderColor: '#30363d',
                    borderWidth: 1,
                    cornerRadius: 10,
                    padding: 12,
                    callbacks: {
                        label: function(ctx) { return formatTime(ctx.parsed.y); }
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(48, 54, 61, 0.5)' }, ticks: { color: '#8b949e' } },
                x: { grid: { display: false }, ticks: { color: '#8b949e', maxRotation: 45, font: { size: 10 } } }
            }
        }
    });
}

function updateSkillPieChart() {
    var canvas = document.getElementById('skillPieChart');
    var ctx = canvas.getContext('2d');
    if (skillPieChart) skillPieChart.destroy();

    var skillMinutes = {};
    progressData.forEach(function(entry) {
        if (!skillMinutes[entry.skill]) skillMinutes[entry.skill] = 0;
        skillMinutes[entry.skill] += entry.minutes;
    });

    var labels = Object.keys(skillMinutes).map(function(k) { return SKILL_CONFIG[k].label; });
    var data = Object.values(skillMinutes);
    var colors = Object.keys(skillMinutes).map(function(k) { return SKILL_CONFIG[k].color; });

    if (data.length === 0) {
        labels.push('No Data');
        data.push(1);
        colors.push('#30363d');
    }

    skillPieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.map(function(c) { return c + '99'; }),
                borderColor: colors,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#8b949e', padding: 12, usePointStyle: true, pointStyleWidth: 10, font: { size: 11 } }
                },
                tooltip: {
                    backgroundColor: '#161b22',
                    titleColor: '#e6edf3',
                    bodyColor: '#8b949e',
                    borderColor: '#30363d',
                    borderWidth: 1,
                    cornerRadius: 10,
                    padding: 12,
                    callbacks: {
                        label: function(ctx) { return ctx.label + ': ' + formatTime(ctx.parsed); }
                    }
                }
            }
        }
    });
}

// ========================================
// INDIVIDUAL SKILL GRAPH
// ========================================

function initSkillGraphTabs() {
    var container = document.getElementById('skillGraphTabs');
    var html = '';

    for (var key in SKILL_CONFIG) {
        var config = SKILL_CONFIG[key];
        var activeClass = key === currentSkillTab ? ' active' : '';
        html += '<button class="skill-tab' + activeClass + '" data-skill="' + key + '" onclick="switchSkillTab(\'' + key + '\')">' +
            '<span class="tab-dot" style="background:' + config.color + ';"></span>' +
            config.label +
        '</button>';
    }

    container.innerHTML = html;
}

function switchSkillTab(skillKey) {
    currentSkillTab = skillKey;

    document.querySelectorAll('.skill-tab').forEach(function(tab) {
        tab.classList.remove('active');
        if (tab.getAttribute('data-skill') === skillKey) {
            tab.classList.add('active');
        }
    });

    updateSkillGraph(skillKey);
}

function updateSkillGraph(skillKey) {
    var canvas = document.getElementById('individualSkillChart');
    var ctx = canvas.getContext('2d');
    var config = SKILL_CONFIG[skillKey];

    if (individualChart) individualChart.destroy();

    var days = [];
    var minsData = [];
    var cumulativeData = [];
    var cumSum = 0;

    for (var i = 29; i >= 0; i--) {
        var date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        var dateStr = date.toISOString().split('T')[0];
        var label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        days.push(label);

        var dayMins = progressData
            .filter(function(e) { return e.date.split('T')[0] === dateStr && e.skill === skillKey; })
            .reduce(function(sum, e) { return sum + e.minutes; }, 0);
        minsData.push(dayMins);
        cumSum += dayMins;
        cumulativeData.push(cumSum);
    }

    individualChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [
                {
                    label: 'Daily Minutes',
                    data: minsData,
                    borderColor: config.color,
                    backgroundColor: config.color + '20',
                    fill: true,
                    tension: 0.4,
                    pointRadius: minsData.map(function(m) { return m > 0 ? 4 : 0; }),
                    pointHoverRadius: 6,
                    pointBackgroundColor: config.color,
                    borderWidth: 2,
                    yAxisID: 'y'
                },
                {
                    label: 'Cumulative Total',
                    data: cumulativeData,
                    borderColor: config.color + '88',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    tension: 0.4,
                    pointRadius: 0,
                    borderWidth: 2,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { color: '#8b949e', usePointStyle: true, padding: 16, font: { size: 11 } }
                },
                tooltip: {
                    backgroundColor: '#161b22',
                    titleColor: '#e6edf3',
                    bodyColor: '#8b949e',
                    borderColor: '#30363d',
                    borderWidth: 1,
                    cornerRadius: 10,
                    padding: 12,
                    callbacks: {
                        label: function(ctx) {
                            if (ctx.datasetIndex === 0) return 'Daily: ' + formatTime(ctx.parsed.y);
                            return 'Total: ' + formatTime(ctx.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    beginAtZero: true,
                    grid: { color: 'rgba(48, 54, 61, 0.5)' },
                    ticks: { color: '#8b949e' },
                    title: { display: true, text: 'Daily Minutes', color: '#8b949e', font: { size: 11 } }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    beginAtZero: true,
                    grid: { drawOnChartArea: false },
                    ticks: { color: config.color + '88' },
                    title: { display: true, text: 'Cumulative', color: config.color + '88', font: { size: 11 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#8b949e', maxRotation: 45, font: { size: 9 }, maxTicksLimit: 15 }
                }
            }
        }
    });
}

// ========================================
// DAILY DATABASE
// ========================================

function renderDatabase() {
    var searchVal = (document.getElementById('dbSearch').value || '').toLowerCase();
    var skillFilter = document.getElementById('dbSkillFilter').value;
    var dateFilter = document.getElementById('dbDateFilter').value;

    var today = getToday();
    var weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    var monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Filter data
    var filtered = progressData.filter(function(entry) {
        var entryDate = entry.date.split('T')[0];
        var config = SKILL_CONFIG[entry.skill];

        // Search filter
        if (searchVal && entry.note.toLowerCase().indexOf(searchVal) === -1 && config.label.toLowerCase().indexOf(searchVal) === -1) {
            return false;
        }

        // Skill filter
        if (skillFilter !== 'all' && entry.skill !== skillFilter) {
            return false;
        }

        // Date filter
        if (dateFilter === 'today' && entryDate !== today) return false;
        if (dateFilter === 'week' && entryDate < weekAgo) return false;
        if (dateFilter === 'month' && entryDate < monthAgo) return false;

        return true;
    });

    // Update stats
    var totalEntries = filtered.length;
    var totalMins = filtered.reduce(function(sum, e) { return sum + e.minutes; }, 0);
    var uniqueDays = {};
    filtered.forEach(function(e) { uniqueDays[e.date.split('T')[0]] = true; });
    var uniqueSkills = {};
    filtered.forEach(function(e) { uniqueSkills[e.skill] = true; });

    document.getElementById('dbStatsRow').innerHTML =
        '<div class="db-stat"><div class="db-stat-value">' + totalEntries + '</div><div class="db-stat-label">Entries</div></div>' +
        '<div class="db-stat"><div class="db-stat-value">' + formatTime(totalMins) + '</div><div class="db-stat-label">Total Time</div></div>' +
        '<div class="db-stat"><div class="db-stat-value">' + Object.keys(uniqueDays).length + '</div><div class="db-stat-label">Active Days</div></div>' +
        '<div class="db-stat"><div class="db-stat-value">' + Object.keys(uniqueSkills).length + '</div><div class="db-stat-label">Skills Used</div></div>';

    // Group by date
    var grouped = {};
    filtered.forEach(function(entry) {
        var dateKey = entry.date.split('T')[0];
        if (!grouped[dateKey]) grouped[dateKey] = [];
        grouped[dateKey].push(entry);
    });

    // Sort dates descending
    var sortedDates = Object.keys(grouped).sort(function(a, b) { return b.localeCompare(a); });

    var container = document.getElementById('databaseContent');

    if (sortedDates.length === 0) {
        container.innerHTML = '<div class="db-empty"><i class="fas fa-inbox" style="font-size: 2rem; margin-bottom: 10px; display: block; color: var(--border-color);"></i>No entries found</div>';
        return;
    }

    var html = '';

    sortedDates.forEach(function(dateKey) {
        var entries = grouped[dateKey];
        var dayTotal = entries.reduce(function(sum, e) { return sum + e.minutes; }, 0);
        var dateObj = new Date(dateKey + 'T12:00:00');
        var dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

        html += '<div class="db-day-group">';
        html += '<div class="db-day-header">';
        html += '<span class="day-date"><i class="fas fa-calendar-day"></i> ' + dayLabel + '</span>';
        html += '<span class="day-count">' + entries.length + ' entries</span>';
        html += '<span class="day-total">' + formatTime(dayTotal) + '</span>';
        html += '</div>';

        entries.sort(function(a, b) { return new Date(b.date) - new Date(a.date); });

        entries.forEach(function(entry) {
            var config = SKILL_CONFIG[entry.skill];
            var time = new Date(entry.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

            html += '<div class="db-entry">';
            html += '<span class="db-entry-time">' + time + '</span>';
            html += '<span class="db-entry-skill" style="background:' + config.color + '22; color:' + config.color + '; border: 1px solid ' + config.color + '44;">' + config.label + '</span>';
            html += '<span class="db-entry-note">' + entry.note + '</span>';
            html += '<span class="db-entry-minutes">' + formatTime(entry.minutes) + '</span>';
            html += '<button class="db-entry-delete" onclick="deleteEntry(' + entry.id + ')" title="Delete"><i class="fas fa-times"></i></button>';
            html += '</div>';
        });

        html += '</div>';
    });

    container.innerHTML = html;
}

function deleteEntry(id) {
    if (confirm('Delete this entry?')) {
        progressData = progressData.filter(function(e) { return e.id !== id; });
        saveData();
        refreshAll();
    }
}

function clearDatabase() {
    if (confirm('Are you sure you want to delete ALL entries? This cannot be undone.')) {
        progressData = [];
        saveData();
        refreshAll();
    }
}

function exportCSV() {
    if (progressData.length === 0) {
        alert('No data to export');
        return;
    }

    var csv = 'Date,Time,Skill,Minutes,Note\n';
    progressData.forEach(function(entry) {
        var date = new Date(entry.date);
        var dateStr = date.toISOString().split('T')[0];
        var timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        var config = SKILL_CONFIG[entry.skill];
        var note = entry.note.replace(/,/g, ';').replace(/"/g, '""');

        csv += dateStr + ',' + timeStr + ',' + config.label + ',' + entry.minutes + ',"' + note + '"\n';
    });

    var blob = new Blob([csv], { type: 'text/csv' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'eslam_progress_' + getToday() + '.csv';
    a.click();
    URL.revokeObjectURL(url);
}

function initDbSkillFilter() {
    var select = document.getElementById('dbSkillFilter');
    var html = '<option value="all">All Skills</option>';

    for (var key in SKILL_CONFIG) {
        html += '<option value="' + key + '">' + SKILL_CONFIG[key].label + '</option>';
    }

    select.innerHTML = html;
}

// ========================================
// PROJECT DISTRIBUTION CHART
// ========================================

function initProjectDistChart() {
    var canvas = document.getElementById('projectDistChart');
    var ctx = canvas.getContext('2d');
    if (projectDistChart) projectDistChart.destroy();

    projectDistChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Control & MBD', 'Embedded & Robotics', 'AI & Deep Learning', 'Software Testing'],
            datasets: [{
                label: 'Projects',
                data: [2, 2, 1, 1],
                backgroundColor: ['rgba(78, 168, 222, 0.7)', 'rgba(176, 140, 248, 0.7)', 'rgba(244, 114, 182, 0.7)', 'rgba(74, 222, 128, 0.7)'],
                borderColor: ['#4ea8de', '#b08cf8', '#f472b6', '#4ade80'],
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#161b22',
                    titleColor: '#e6edf3',
                    bodyColor: '#8b949e',
                    borderColor: '#30363d',
                    borderWidth: 1,
                    cornerRadius: 10,
                    padding: 12,
                    callbacks: {
                        label: function(ctx) { return ctx.parsed.x + ' project(s)'; }
                    }
                }
            },
            scales: {
                x: { beginAtZero: true, grid: { color: 'rgba(48, 54, 61, 0.5)' }, ticks: { color: '#8b949e', stepSize: 1 } },
                y: { grid: { display: false }, ticks: { color: '#8b949e', font: { size: 12 } } }
            }
        }
    });
}

// ========================================
// NAVIGATION & SCROLL
// ========================================

function updateActiveNav() {
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link');
    var current = '';

    sections.forEach(function(section) {
        if (window.scrollY >= section.offsetTop - 120) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(function(link) {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
}

function revealOnScroll() {
    document.querySelectorAll('.reveal').forEach(function(el) {
        if (el.getBoundingClientRect().top < window.innerHeight - 80) {
            el.classList.add('active');
        }
    });
}

var scrollTopBtn = document.getElementById('scrollTop');

function toggleScrollTop() {
    if (window.scrollY > 400) {
        scrollTopBtn.classList.add('visible');
    } else {
        scrollTopBtn.classList.remove('visible');
    }
}

scrollTopBtn.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

var mobileToggle = document.getElementById('mobileToggle');
var sidebar = document.getElementById('sidebar');
var overlay = document.getElementById('mobileOverlay');

mobileToggle.addEventListener('click', function() {
    mobileToggle.classList.toggle('active');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
});

overlay.addEventListener('click', function() {
    mobileToggle.classList.remove('active');
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
});

document.querySelectorAll('.nav-link').forEach(function(link) {
    link.addEventListener('click', function() {
        mobileToggle.classList.remove('active');
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
    });
});

// ========================================
// EVENT LISTENERS
// ========================================

window.addEventListener('scroll', function() {
    revealOnScroll();
    updateActiveNav();
    toggleScrollTop();
});

window.addEventListener('load', function() {
    updateProgressUI();
    updateGoals();
    updateCharts();
    initSkillGraphTabs();
    updateSkillGraph(currentSkillTab);
    initProjectDistChart();
    initDbSkillFilter();
    renderDatabase();
    revealOnScroll();
    updateActiveNav();
});

document.getElementById('hoursInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') logHours();
});

document.getElementById('noteInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') logHours();
});