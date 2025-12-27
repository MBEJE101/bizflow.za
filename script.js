/**
 * BizFlow SA - Main JavaScript File
 * Contains all application logic: authentication, CRUD operations, notifications, etc.
 */

// DOM Elements
const notificationContainer = document.getElementById('notificationContainer');

// LocalStorage Schema
const STORAGE_KEYS = {
    USERS: 'users',
    CURRENT_USER: 'currentUser',
    PROJECTS: 'projects',
    TASKS: 'tasks'
};

// Initialize LocalStorage if empty
function initializeStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PROJECTS)) {
        localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TASKS)) {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify([]));
    }
}

// Initialize storage when script loads
initializeStorage();

// ==================== NOTIFICATION SYSTEM ====================
class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.container = notificationContainer;
    }

    showNotification(title, message, type = 'info', duration = 5000) {
        const notification = {
            id: Date.now().toString(),
            title,
            message,
            type,
            duration
        };

        this.notifications.push(notification);
        this.renderNotification(notification);
        this.autoRemoveNotification(notification.id, duration);
    }

    renderNotification(notification) {
        const notificationEl = document.createElement('div');
        notificationEl.className = `notification ${notification.type}`;
        notificationEl.id = `notification-${notification.id}`;

        const icons = {
            success: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            error: 'fas fa-times-circle',
            info: 'fas fa-info-circle'
        };

        notificationEl.innerHTML = `
            <div class="notification-icon">
                <i class="${icons[notification.type]}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
            </div>
            <button class="notification-close" onclick="notificationSystem.removeNotification('${notification.id}')">
                <i class="fas fa-times"></i>
            </button>
        `;

        this.container.appendChild(notificationEl);
    }

    removeNotification(id) {
        const notificationEl = document.getElementById(`notification-${id}`);
        if (notificationEl) {
            notificationEl.style.transform = 'translateX(100%)';
            notificationEl.style.opacity = '0';
            setTimeout(() => {
                notificationEl.remove();
            }, 300);
        }

        this.notifications = this.notifications.filter(n => n.id !== id);
    }

    autoRemoveNotification(id, duration) {
        setTimeout(() => {
            this.removeNotification(id);
        }, duration);
    }
}

// Global notification system instance
const notificationSystem = new NotificationSystem();

// ==================== AUTHENTICATION SYSTEM ====================
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.loadCurrentUser();
    }

    loadCurrentUser() {
        const currentUserEmail = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        if (currentUserEmail) {
            const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
            this.currentUser = users.find(user => user.email === currentUserEmail);
        }
        return this.currentUser;
    }

    login(email, password) {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const user = users.find(u => u.email === email);

        if (!user) {
            throw new Error('Account does not exist');
        }

        if (user.password !== password) {
            throw new Error('Incorrect password');
        }

        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, email);
        this.currentUser = user;
        
        notificationSystem.showNotification(
            'Welcome back!',
            `Successfully logged in as ${user.fullName}`,
            'success'
        );

        return user;
    }

    signup(userData) {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');

        // Check if user already exists
        const existingUser = users.find(u => u.email === userData.email);
        if (existingUser) {
            throw new Error('An account with this email already exists');
        }

        // Validate password
        if (userData.password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }

        // Check password confirmation
        if (userData.password !== userData.confirmPassword) {
            throw new Error('Passwords do not match');
        }

        // Create new user object
        const newUser = {
            id: Date.now().toString(),
            fullName: userData.fullName,
            email: userData.email,
            password: userData.password,
            company: userData.company || '',
            createdAt: new Date().toISOString()
        };

        // Add to users array
        users.push(newUser);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

        notificationSystem.showNotification(
            'Account created!',
            'Your account has been created successfully. Please log in.',
            'success'
        );

        return newUser;
    }

    logout() {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        this.currentUser = null;
        
        notificationSystem.showNotification(
            'Logged out',
            'You have been successfully logged out',
            'info'
        );

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    isAuthenticated() {
        return !!this.currentUser;
    }

    getCurrentUser() {
        return this.currentUser;
    }
}

// Global auth system instance
const authSystem = new AuthSystem();

// ==================== PROJECT MANAGEMENT SYSTEM ====================
class ProjectSystem {
    constructor() {
        this.projects = this.loadProjects();
    }

    loadProjects() {
        const projects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
        const currentUser = authSystem.getCurrentUser();
        
        if (currentUser) {
            return projects.filter(project => project.userId === currentUser.email);
        }
        
        return [];
    }

    getProject(id) {
        return this.projects.find(project => project.id === id);
    }

    createProject(projectData) {
        const currentUser = authSystem.getCurrentUser();
        if (!currentUser) {
            throw new Error('You must be logged in to create projects');
        }

        const newProject = {
            id: Date.now().toString(),
            userId: currentUser.email,
            name: projectData.name,
            description: projectData.description || '',
            status: projectData.status || 'planning',
            priority: projectData.priority || 'medium',
            progress: projectData.progress || 0,
            startDate: projectData.startDate || null,
            dueDate: projectData.dueDate || null,
            budget: projectData.budget || null,
            color: projectData.color || '#4f46e5',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Add to projects array
        const allProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
        allProjects.push(newProject);
        localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(allProjects));

        // Update local cache
        this.projects.push(newProject);

        notificationSystem.showNotification(
            'Project created',
            `"${newProject.name}" has been created successfully`,
            'success'
        );

        return newProject;
    }

    updateProject(id, updates) {
        const allProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
        const projectIndex = allProjects.findIndex(p => p.id === id);
        
        if (projectIndex === -1) {
            throw new Error('Project not found');
        }

        // Update project
        allProjects[projectIndex] = {
            ...allProjects[projectIndex],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(allProjects));
        
        // Update local cache
        const localIndex = this.projects.findIndex(p => p.id === id);
        if (localIndex !== -1) {
            this.projects[localIndex] = allProjects[projectIndex];
        }

        notificationSystem.showNotification(
            'Project updated',
            `"${allProjects[projectIndex].name}" has been updated`,
            'info'
        );

        return allProjects[projectIndex];
    }

    deleteProject(id) {
        const allProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
        const project = allProjects.find(p => p.id === id);
        
        if (!project) {
            throw new Error('Project not found');
        }

        // Remove project
        const updatedProjects = allProjects.filter(p => p.id !== id);
        localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(updatedProjects));

        // Remove associated tasks
        const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
        const updatedTasks = allTasks.filter(task => task.projectId !== id);
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updatedTasks));

        // Update local cache
        this.projects = this.projects.filter(p => p.id !== id);

        notificationSystem.showNotification(
            'Project deleted',
            `"${project.name}" and all associated tasks have been deleted`,
            'warning'
        );

        return true;
    }

    getProjectsByStatus(status) {
        if (status === 'all') return this.projects;
        return this.projects.filter(project => project.status === status);
    }

    getProjectsByPriority(priority) {
        if (priority === 'all') return this.projects;
        return this.projects.filter(project => project.priority === priority);
    }

    searchProjects(query) {
        const searchTerm = query.toLowerCase();
        return this.projects.filter(project =>
            project.name.toLowerCase().includes(searchTerm) ||
            project.description.toLowerCase().includes(searchTerm)
        );
    }

    getStats() {
        const totalProjects = this.projects.length;
        const activeProjects = this.projects.filter(p => p.status === 'active').length;
        const completedProjects = this.projects.filter(p => p.status === 'completed').length;
        const averageProgress = this.projects.length > 0
            ? this.projects.reduce((sum, p) => sum + p.progress, 0) / this.projects.length
            : 0;

        return {
            totalProjects,
            activeProjects,
            completedProjects,
            averageProgress: Math.round(averageProgress)
        };
    }
}

// Global project system instance
const projectSystem = new ProjectSystem();

// ==================== TASK MANAGEMENT SYSTEM ====================
class TaskSystem {
    constructor() {
        this.tasks = this.loadTasks();
    }

    loadTasks() {
        const tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
        const currentUser = authSystem.getCurrentUser();
        
        if (currentUser) {
            return tasks.filter(task => task.userId === currentUser.email);
        }
        
        return [];
    }

    getTask(id) {
        return this.tasks.find(task => task.id === id);
    }

    createTask(taskData) {
        const currentUser = authSystem.getCurrentUser();
        if (!currentUser) {
            throw new Error('You must be logged in to create tasks');
        }

        const newTask = {
            id: Date.now().toString(),
            userId: currentUser.email,
            projectId: taskData.projectId || null,
            title: taskData.title,
            description: taskData.description || '',
            status: taskData.status || 'pending',
            priority: taskData.priority || 'medium',
            dueDate: taskData.dueDate || null,
            estimate: taskData.estimate || 1,
            tags: taskData.tags ? taskData.tags.split(',').map(tag => tag.trim()) : [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Add to tasks array
        const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
        allTasks.push(newTask);
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));

        // Update local cache
        this.tasks.push(newTask);

        // Check if due date is within 3 days
        if (newTask.dueDate) {
            const dueDate = new Date(newTask.dueDate);
            const today = new Date();
            const diffTime = dueDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays <= 3 && diffDays >= 0) {
                notificationSystem.showNotification(
                    'Upcoming deadline',
                    `"${newTask.title}" is due in ${diffDays} day(s)`,
                    'warning'
                );
            }
        }

        notificationSystem.showNotification(
            'Task created',
            `"${newTask.title}" has been created successfully`,
            'success'
        );

        return newTask;
    }

    updateTask(id, updates) {
        const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
        const taskIndex = allTasks.findIndex(t => t.id === id);
        
        if (taskIndex === -1) {
            throw new Error('Task not found');
        }

        // Update task
        allTasks[taskIndex] = {
            ...allTasks[taskIndex],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));
        
        // Update local cache
        const localIndex = this.tasks.findIndex(t => t.id === id);
        if (localIndex !== -1) {
            this.tasks[localIndex] = allTasks[taskIndex];
        }

        notificationSystem.showNotification(
            'Task updated',
            `"${allTasks[taskIndex].title}" has been updated`,
            'info'
        );

        return allTasks[taskIndex];
    }

    deleteTask(id) {
        const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
        const task = allTasks.find(t => t.id === id);
        
        if (!task) {
            throw new Error('Task not found');
        }

        // Remove task
        const updatedTasks = allTasks.filter(t => t.id !== id);
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updatedTasks));

        // Update local cache
        this.tasks = this.tasks.filter(t => t.id !== id);

        notificationSystem.showNotification(
            'Task deleted',
            `"${task.title}" has been deleted`,
            'warning'
        );

        return true;
    }

    getTasksByProject(projectId) {
        if (!projectId) return this.tasks;
        return this.tasks.filter(task => task.projectId === projectId);
    }

    getTasksByStatus(status) {
        if (status === 'all') return this.tasks;
        return this.tasks.filter(task => task.status === status);
    }

    getTasksByPriority(priority) {
        if (priority === 'all') return this.tasks;
        return this.tasks.filter(task => task.priority === priority);
    }

    searchTasks(query) {
        const searchTerm = query.toLowerCase();
        return this.tasks.filter(task =>
            task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm) ||
            task.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }

    getUpcomingTasks(days = 7) {
        const today = new Date();
        const futureDate = new Date();
        futureDate.setDate(today.getDate() + days);

        return this.tasks.filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate >= today && dueDate <= futureDate && task.status !== 'completed';
        }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    }

    getStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.status === 'completed').length;
        const pendingTasks = this.tasks.filter(t => t.status === 'pending').length;
        const inProgressTasks = this.tasks.filter(t => t.status === 'in-progress').length;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
            totalTasks,
            completedTasks,
            pendingTasks,
            inProgressTasks,
            completionRate
        };
    }

    getTasksByProjectId(projectId) {
        return this.tasks.filter(task => task.projectId === projectId);
    }
}

// Global task system instance
const taskSystem = new TaskSystem();

// ==================== DASHBOARD FUNCTIONS ====================
function loadDashboardData() {
    if (!authSystem.isAuthenticated()) return;

    // Load stats
    const projectStats = projectSystem.getStats();
    const taskStats = taskSystem.getStats();

    document.getElementById('totalProjects').textContent = projectStats.totalProjects;
    document.getElementById('totalTasks').textContent = taskStats.totalTasks;
    document.getElementById('completedTasks').textContent = taskStats.completedTasks;
    document.getElementById('pendingTasks').textContent = taskStats.pendingTasks;

    // Load recent tasks
    loadRecentTasks();

    // Load upcoming deadlines
    loadUpcomingDeadlines();

    // Load progress chart if Chart.js is available
    if (typeof Chart !== 'undefined') {
        loadProgressChart();
    }
}

function loadRecentTasks() {
    const tasks = taskSystem.tasks
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    const container = document.getElementById('recentTasks');
    
    if (tasks.length === 0) {
        return; // Keep empty state
    }

    container.innerHTML = tasks.map(task => `
        <div class="task-item ${task.status}">
            <div class="task-info">
                <h4>${task.title}</h4>
                <p>${task.description.substring(0, 50)}${task.description.length > 50 ? '...' : ''}</p>
            </div>
            <span class="task-status">${task.status}</span>
        </div>
    `).join('');
}

function loadUpcomingDeadlines() {
    const upcomingTasks = taskSystem.getUpcomingTasks(7);
    const container = document.getElementById('upcomingDeadlines');
    
    document.getElementById('upcomingCount').textContent = upcomingTasks.length;

    if (upcomingTasks.length === 0) {
        return; // Keep empty state
    }

    container.innerHTML = upcomingTasks.map(task => {
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const isUrgent = diffDays <= 1;

        return `
            <div class="deadline-item ${isUrgent ? 'urgent' : ''}">
                <div class="deadline-header">
                    <span class="deadline-title">${task.title}</span>
                    <span class="deadline-date">${dueDate.toLocaleDateString()}</span>
                </div>
                <div class="deadline-project">
                    ${getProjectName(task.projectId) || 'No Project'}
                </div>
            </div>
        `;
    }).join('');
}

function loadProgressChart() {
    const ctx = document.getElementById('progressChart');
    if (!ctx) return;

    const projects = projectSystem.projects;
    
    if (projects.length === 0) {
        document.getElementById('progressEmptyState').style.display = 'block';
        return;
    }

    document.getElementById('progressEmptyState').style.display = 'none';

    const projectNames = projects.map(p => p.name.substring(0, 15) + (p.name.length > 15 ? '...' : ''));
    const progressData = projects.map(p => p.progress);

    // Destroy existing chart if it exists
    if (ctx.chart) {
        ctx.chart.destroy();
    }

    ctx.chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: projectNames,
            datasets: [{
                label: 'Progress %',
                data: progressData,
                backgroundColor: projects.map(p => p.color || '#4f46e5'),
                borderColor: projects.map(p => adjustColor(p.color || '#4f46e5', -20)),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// ==================== PROJECT PAGE FUNCTIONS ====================
function loadProjects() {
    const container = document.getElementById('projectsGrid');
    if (!container) return;

    const projects = projectSystem.projects;
    
    if (projects.length === 0) {
        // Show empty state
        const emptyState = container.querySelector('.empty-state') || createEmptyState('projects');
        container.innerHTML = '';
        container.appendChild(emptyState);
        return;
    }

    container.innerHTML = projects.map(project => createProjectCard(project)).join('');

    // Load project filter options
    loadProjectFilterOptions();
}

function createProjectCard(project) {
    const progress = project.progress || 0;
    const startDate = project.startDate ? new Date(project.startDate).toLocaleDateString() : 'Not set';
    const dueDate = project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'Not set';
    const budget = project.budget ? `$${parseFloat(project.budget).toFixed(2)}` : 'No budget';

    return `
        <div class="project-card">
            <div class="project-header">
                <div class="project-title">
                    <h3>${project.name}</h3>
                    <div class="project-actions">
                        <button class="action-btn edit-project" data-id="${project.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-project" data-id="${project.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="project-meta">
                    <span class="project-status ${project.status}">${project.status}</span>
                    <span class="project-priority ${project.priority}">${project.priority}</span>
                </div>
            </div>
            <div class="project-body">
                <p class="project-description">${project.description || 'No description'}</p>
                <div class="project-progress">
                    <div class="progress-header">
                        <span class="progress-label">Progress</span>
                        <span class="progress-value">${progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
            </div>
            <div class="project-footer">
                <div class="project-dates">
                    <div>Start: ${startDate}</div>
                    <div>Due: ${dueDate}</div>
                </div>
                <div class="project-budget">${budget}</div>
            </div>
        </div>
    `;
}

function loadProjectFilterOptions() {
    const projectFilter = document.getElementById('projectFilter');
    if (!projectFilter) return;

    // Clear existing options except the first one
    while (projectFilter.options.length > 1) {
        projectFilter.remove(1);
    }

    // Add project options
    projectSystem.projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectFilter.appendChild(option);
    });
}

// ==================== TASK PAGE FUNCTIONS ====================
function loadTasks() {
    // Load grid view
    const gridContainer = document.getElementById('tasksGrid');
    if (gridContainer) {
        loadTasksGrid();
    }

    // Load list view
    const listContainer = document.getElementById('tasksList');
    if (listContainer) {
        loadTasksList();
    }

    // Load kanban view
    const kanbanContainer = document.getElementById('tasksKanban');
    if (kanbanContainer) {
        loadKanbanBoard();
    }

    // Load project filter options
    loadProjectFilterOptions();
}

function loadTasksGrid() {
    const container = document.getElementById('tasksGrid');
    if (!container) return;

    const tasks = taskSystem.tasks;
    
    if (tasks.length === 0) {
        // Show empty state
        const emptyState = container.querySelector('.empty-state') || createEmptyState('tasks');
        container.innerHTML = '';
        container.appendChild(emptyState);
        return;
    }

    container.innerHTML = tasks.map(task => createTaskCard(task)).join('');
}

function loadTasksList() {
    const tbody = document.getElementById('tasksTableBody');
    const emptyState = document.getElementById('emptyTableState');
    if (!tbody) return;

    const tasks = taskSystem.tasks;
    
    if (tasks.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = tasks.map(task => {
        const projectName = getProjectName(task.projectId);
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Not set';
        
        return `
            <tr>
                <td>
                    <strong>${task.title}</strong>
                    <div class="task-description">${task.description.substring(0, 50)}${task.description.length > 50 ? '...' : ''}</div>
                </td>
                <td>${projectName || '—'}</td>
                <td><span class="task-priority ${task.priority}">${task.priority}</span></td>
                <td><span class="task-status ${task.status}">${task.status}</span></td>
                <td>${dueDate}</td>
                <td>
                    <button class="action-btn edit-task" data-id="${task.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-task" data-id="${task.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadKanbanBoard() {
    const columns = {
        pending: document.getElementById('pendingColumn'),
        'in-progress': document.getElementById('inProgressColumn'),
        completed: document.getElementById('completedColumn'),
        cancelled: document.getElementById('cancelledColumn')
    };

    // Clear all columns
    Object.values(columns).forEach(column => {
        if (column) {
            column.innerHTML = '';
        }
    });

    // Update counts
    document.getElementById('pendingCount').textContent = taskSystem.getTasksByStatus('pending').length;
    document.getElementById('inProgressCount').textContent = taskSystem.getTasksByStatus('in-progress').length;
    document.getElementById('completedCount').textContent = taskSystem.getTasksByStatus('completed').length;
    document.getElementById('cancelledCount').textContent = taskSystem.getTasksByStatus('cancelled').length;

    // Add tasks to columns
    taskSystem.tasks.forEach(task => {
        const column = columns[task.status];
        if (column) {
            const taskElement = createKanbanTask(task);
            column.appendChild(taskElement);
        }
    });

    // Add empty state if column is empty
    Object.entries(columns).forEach(([status, column]) => {
        if (column && column.children.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-kanban';
            emptyDiv.textContent = `No ${status} tasks`;
            column.appendChild(emptyDiv);
        }
    });
}

function createTaskCard(task) {
    const projectName = getProjectName(task.projectId);
    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const isOverdue = dueDate && dueDate < new Date() && task.status !== 'completed';
    const dueDateText = dueDate ? dueDate.toLocaleDateString() : 'No due date';

    return `
        <div class="task-card ${task.status}">
            <div class="task-card-header">
                <div class="task-card-title">
                    <h4>${task.title}</h4>
                    ${projectName ? `<span class="task-card-project">${projectName}</span>` : ''}
                </div>
                <span class="task-card-priority ${task.priority}">${task.priority}</span>
            </div>
            <p class="task-card-description">${task.description || 'No description'}</p>
            <div class="task-card-meta">
                <span class="task-due-date ${isOverdue ? 'overdue' : ''}">
                    <i class="fas fa-calendar-alt"></i> ${dueDateText}
                </span>
                <span class="task-estimate">
                    <i class="fas fa-clock"></i> ${task.estimate}h
                </span>
            </div>
            <div class="task-card-footer">
                <div class="task-tags">
                    ${task.tags.map(tag => `<span class="task-tag">${tag}</span>`).join('')}
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-task" data-id="${task.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-task" data-id="${task.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function createKanbanTask(task) {
    const div = document.createElement('div');
    div.className = `kanban-task ${task.status}`;
    div.draggable = true;
    div.dataset.id = task.id;

    const projectName = getProjectName(task.projectId);
    const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';

    div.innerHTML = `
        <div class="kanban-task-header">
            <strong>${task.title}</strong>
            <div class="kanban-task-actions">
                <button class="action-btn edit-task" data-id="${task.id}">
                    <i class="fas fa-edit"></i>
                </button>
            </div>
        </div>
        ${projectName ? `<div class="kanban-task-project">${projectName}</div>` : ''}
        <div class="kanban-task-due">Due: ${dueDate}</div>
    `;

    // Add drag and drop events
    div.addEventListener('dragstart', handleDragStart);

    return div;
}

// ==================== REPORTS PAGE FUNCTIONS ====================
function loadReports() {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js not loaded');
        return;
    }

    loadTaskCompletionChart();
    loadProjectProgressChart();
    loadPriorityChart();
    loadStatusChart();
    loadPerformanceTable();
    loadTimelineChart();
    loadProductivityStats();
    loadInsights();
}

function loadTaskCompletionChart() {
    const ctx = document.getElementById('taskCompletionChart');
    if (!ctx) return;

    const stats = taskSystem.getStats();
    const totalTasks = stats.totalTasks;
    const completedTasks = stats.completedTasks;

    if (totalTasks === 0) {
        document.getElementById('taskCompletionEmpty').style.display = 'block';
        return;
    }

    document.getElementById('taskCompletionEmpty').style.display = 'none';

    // Destroy existing chart if it exists
    if (ctx.chart) {
        ctx.chart.destroy();
    }

    ctx.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'Pending', 'In Progress'],
            datasets: [{
                data: [completedTasks, stats.pendingTasks, stats.inProgressTasks],
                backgroundColor: ['#10b981', '#f59e0b', '#3b82f6'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function loadProjectProgressChart() {
    const ctx = document.getElementById('projectProgressChart');
    if (!ctx) return;

    const projects = projectSystem.projects;
    
    if (projects.length === 0) {
        document.getElementById('projectProgressEmpty').style.display = 'block';
        return;
    }

    document.getElementById('projectProgressEmpty').style.display = 'none';

    // Destroy existing chart if it exists
    if (ctx.chart) {
        ctx.chart.destroy();
    }

    const progressData = projects.map(p => p.progress);
    const labels = projects.map(p => p.name.substring(0, 10) + (p.name.length > 10 ? '...' : ''));

    ctx.chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Progress %',
                data: progressData,
                backgroundColor: projects.map(p => p.color || '#4f46e5')
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

function loadPriorityChart() {
    const ctx = document.getElementById('priorityChart');
    if (!ctx) return;

    const tasks = taskSystem.tasks;
    
    if (tasks.length === 0) {
        document.getElementById('priorityEmpty').style.display = 'block';
        return;
    }

    document.getElementById('priorityEmpty').style.display = 'none';

    // Count tasks by priority
    const priorityCounts = {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0
    };

    tasks.forEach(task => {
        priorityCounts[task.priority]++;
    });

    // Destroy existing chart if it exists
    if (ctx.chart) {
        ctx.chart.destroy();
    }

    ctx.chart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Low', 'Medium', 'High', 'Critical'],
            datasets: [{
                data: Object.values(priorityCounts),
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#7f1d1d'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function loadStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;

    const tasks = taskSystem.tasks;
    
    if (tasks.length === 0) {
        document.getElementById('statusEmpty').style.display = 'block';
        return;
    }

    document.getElementById('statusEmpty').style.display = 'none';

    // Count tasks by status
    const statusCounts = {
        pending: 0,
        'in-progress': 0,
        completed: 0,
        cancelled: 0
    };

    tasks.forEach(task => {
        statusCounts[task.status]++;
    });

    // Destroy existing chart if it exists
    if (ctx.chart) {
        ctx.chart.destroy();
    }

    ctx.chart = new Chart(ctx, {
        type: 'polarArea',
        data: {
            labels: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
            datasets: [{
                data: Object.values(statusCounts),
                backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#ef4444'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function loadPerformanceTable() {
    const tbody = document.getElementById('performanceTable');
    const emptyState = document.getElementById('performanceEmpty');
    if (!tbody) return;

    const projects = projectSystem.projects;
    
    if (projects.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = projects.map(project => {
        const tasks = taskSystem.getTasksByProjectId(project.id);
        const completedTasks = tasks.filter(t => t.status === 'completed').length;
        const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
        const avgTime = calculateAverageCompletionTime(tasks);

        return `
            <tr>
                <td>${project.name}</td>
                <td>${tasks.length}</td>
                <td>${completedTasks}</td>
                <td>
                    <div class="progress-bar" style="height: 8px;">
                        <div class="progress-fill" style="width: ${completionRate}%"></div>
                    </div>
                    <span>${completionRate}%</span>
                </td>
                <td>${avgTime}</td>
                <td><span class="project-status ${project.status}">${project.status}</span></td>
            </tr>
        `;
    }).join('');
}

function loadTimelineChart() {
    const ctx = document.getElementById('timelineChart');
    if (!ctx) return;

    const tasks = taskSystem.tasks.filter(t => t.dueDate);
    
    if (tasks.length === 0) {
        document.getElementById('timelineEmpty').style.display = 'block';
        return;
    }

    document.getElementById('timelineEmpty').style.display = 'none';

    // Group tasks by due date
    const tasksByDate = {};
    tasks.forEach(task => {
        const date = task.dueDate.split('T')[0];
        if (!tasksByDate[date]) {
            tasksByDate[date] = 0;
        }
        tasksByDate[date]++;
    });

    // Sort dates
    const dates = Object.keys(tasksByDate).sort();
    const counts = dates.map(date => tasksByDate[date]);

    // Destroy existing chart if it exists
    if (ctx.chart) {
        ctx.chart.destroy();
    }

    ctx.chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Tasks Due',
                data: counts,
                borderColor: '#4f46e5',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function loadProductivityStats() {
    const tasks = taskSystem.tasks;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    
    document.getElementById('tasksCompleted').textContent = completedTasks;
    document.getElementById('avgCompletionTime').textContent = 'N/A';
    document.getElementById('onTimeCompletion').textContent = '0%';
    document.getElementById('productivityScore').textContent = '0';

    if (completedTasks === 0) {
        document.getElementById('productivityEmpty').style.display = 'block';
    } else {
        document.getElementById('productivityEmpty').style.display = 'none';
    }
}

function loadInsights() {
    const container = document.getElementById('insightsGrid');
    if (!container) return;

    const projects = projectSystem.projects;
    const tasks = taskSystem.tasks;
    
    if (projects.length === 0 && tasks.length === 0) {
        // Show empty state
        const emptyState = container.querySelector('.empty-state') || createEmptyState('insights');
        container.innerHTML = '';
        container.appendChild(emptyState);
        return;
    }

    const insights = generateInsights();
    container.innerHTML = insights.map(insight => `
        <div class="insight-card">
            <div class="insight-header">
                <div class="insight-icon">
                    <i class="fas fa-${insight.icon}"></i>
                </div>
                <h4 class="insight-title">${insight.title}</h4>
            </div>
            <div class="insight-content">
                <p>${insight.content}</p>
            </div>
        </div>
    `).join('');
}

function generateInsights() {
    const insights = [];
    const projects = projectSystem.projects;
    const tasks = taskSystem.tasks;

    // Insight 1: Project progress
    if (projects.length > 0) {
        const activeProjects = projects.filter(p => p.status === 'active');
        if (activeProjects.length > 0) {
            const avgProgress = Math.round(activeProjects.reduce((sum, p) => sum + p.progress, 0) / activeProjects.length);
            insights.push({
                icon: 'chart-line',
                title: 'Project Progress',
                content: `Your active projects are ${avgProgress}% complete on average. Keep up the good work!`
            });
        }
    }

    // Insight 2: Task completion
    if (tasks.length > 0) {
        const completionRate = Math.round((taskSystem.getStats().completedTasks / tasks.length) * 100);
        insights.push({
            icon: 'check-circle',
            title: 'Task Completion',
            content: `You've completed ${completionRate}% of all tasks. ${completionRate >= 70 ? 'Great job!' : 'Keep pushing!'}`
        });
    }

    // Insight 3: Upcoming deadlines
    const upcomingTasks = taskSystem.getUpcomingTasks(3);
    if (upcomingTasks.length > 0) {
        insights.push({
            icon: 'calendar-exclamation',
            title: 'Upcoming Deadlines',
            content: `You have ${upcomingTasks.length} task(s) due in the next 3 days. Plan your time accordingly.`
        });
    }

    // Insight 4: Priority distribution
    if (tasks.length > 0) {
        const highPriorityTasks = tasks.filter(t => t.priority === 'high' || t.priority === 'critical');
        if (highPriorityTasks.length > 0) {
            insights.push({
                icon: 'exclamation-triangle',
                title: 'High Priority Tasks',
                content: `You have ${highPriorityTasks.length} high-priority task(s). Consider focusing on these first.`
            });
        }
    }

    // If no insights, add a welcome message
    if (insights.length === 0) {
        insights.push({
            icon: 'lightbulb',
            title: 'Welcome to BizFlow SA',
            content: 'Start by creating your first project and task to get personalized insights and analytics.'
        });
    }

    return insights.slice(0, 4); // Return max 4 insights
}

// ==================== UTILITY FUNCTIONS ====================
function getProjectName(projectId) {
    if (!projectId) return null;
    const project = projectSystem.getProject(projectId);
    return project ? project.name : null;
}

function adjustColor(color, amount) {
    let usePound = false;
    if (color[0] === "#") {
        color = color.slice(1);
        usePound = true;
    }
    const num = parseInt(color, 16);
    let r = (num >> 16) + amount;
    if (r > 255) r = 255;
    else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amount;
    if (b > 255) b = 255;
    else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amount;
    if (g > 255) g = 255;
    else if (g < 0) g = 0;
    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
}

function calculateAverageCompletionTime(tasks) {
    const completedTasks = tasks.filter(t => t.status === 'completed');
    if (completedTasks.length === 0) return 'N/A';

    let totalHours = 0;
    completedTasks.forEach(task => {
        if (task.estimate) {
            totalHours += task.estimate;
        }
    });

    const avgHours = totalHours / completedTasks.length;
    return `${avgHours.toFixed(1)}h`;
}

function createEmptyState(type) {
    const div = document.createElement('div');
    div.className = 'empty-state';
    
    const icons = {
        projects: 'project-diagram',
        tasks: 'tasks',
        insights: 'lightbulb'
    };

    const messages = {
        projects: {
            title: 'No projects yet',
            description: 'Create your first project to get started',
            button: 'Create Project'
        },
        tasks: {
            title: 'No tasks yet',
            description: 'Create your first task to get started',
            button: 'Create Task'
        },
        insights: {
            title: 'No insights yet',
            description: 'As you use BizFlow SA, personalized insights will appear here',
            button: 'Get Started'
        }
    };

    const message = messages[type] || messages.projects;

    div.innerHTML = `
        <i class="fas fa-${icons[type] || 'info-circle'}"></i>
        <h4>${message.title}</h4>
        <p>${message.description}</p>
        <button class="btn btn-primary" id="addFirst${type.charAt(0).toUpperCase() + type.slice(1)}">
            <i class="fas fa-plus"></i> ${message.button}
        </button>
    `;

    return div;
}

// ==================== EVENT HANDLERS ====================
function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDrop(e) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    const newStatus = e.target.closest('.kanban-column').querySelector('.column-header').classList[1];
    
    if (taskId && newStatus) {
        taskSystem.updateTask(taskId, { status: newStatus });
        loadKanbanBoard();
        
        notificationSystem.showNotification(
            'Task moved',
            'Task status has been updated',
            'info'
        );
    }
}

// ==================== PAGE-SPECIFIC INITIALIZATION ====================
// Login Page
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMessage = document.getElementById('errorMessage');
        
        try {
            authSystem.login(email, password);
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } catch (error) {
            errorMessage.textContent = error.message;
        }
    });
}

// Signup Page
if (document.getElementById('signupForm')) {
    document.getElementById('signupForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value,
            company: document.getElementById('company').value
        };
        
        const errorMessage = document.getElementById('errorMessage');
        const successMessage = document.getElementById('successMessage');
        
        errorMessage.textContent = '';
        successMessage.textContent = '';
        
        try {
            authSystem.signup(formData);
            successMessage.textContent = 'Account created successfully! Redirecting to login...';
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        } catch (error) {
            errorMessage.textContent = error.message;
        }
    });
}

// Dashboard Page
if (document.getElementById('logoutBtn')) {
    document.getElementById('logoutBtn').addEventListener('click', function() {
        authSystem.logout();
    });
}

// Projects Page
if (document.getElementById('projectsGrid')) {
    // Add event listeners for project actions
    document.addEventListener('click', function(e) {
        // Edit project
        if (e.target.closest('.edit-project')) {
            const projectId = e.target.closest('.edit-project').dataset.id;
            editProject(projectId);
        }
        
        // Delete project
        if (e.target.closest('.delete-project')) {
            const projectId = e.target.closest('.delete-project').dataset.id;
            deleteProject(projectId);
        }
        
        // Add first project
        if (e.target.closest('#addFirstProject')) {
            openProjectModal();
        }
    });
    
    // Add project button
    if (document.getElementById('addProjectBtn')) {
        document.getElementById('addProjectBtn').addEventListener('click', openProjectModal);
    }
    
    // Search and filter
    const searchInput = document.getElementById('projectSearch');
    const statusFilter = document.getElementById('statusFilter');
    const priorityFilter = document.getElementById('priorityFilter');
    const clearFilters = document.getElementById('clearFilters');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterProjects);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', filterProjects);
    }
    if (priorityFilter) {
        priorityFilter.addEventListener('change', filterProjects);
    }
    if (clearFilters) {
        clearFilters.addEventListener('click', function() {
            searchInput.value = '';
            statusFilter.value = 'all';
            priorityFilter.value = 'all';
            filterProjects();
        });
    }
}

// Tasks Page
if (document.getElementById('tasksGrid')) {
    // Add event listeners for task actions
    document.addEventListener('click', function(e) {
        // Edit task
        if (e.target.closest('.edit-task')) {
            const taskId = e.target.closest('.edit-task').dataset.id;
            editTask(taskId);
        }
        
        // Delete task
        if (e.target.closest('.delete-task')) {
            const taskId = e.target.closest('.delete-task').dataset.id;
            deleteTask(taskId);
        }
        
        // Add first task
        if (e.target.closest('#addFirstTask')) {
            openTaskModal();
        }
    });
    
    // Add task button
    if (document.getElementById('addTaskBtn')) {
        document.getElementById('addTaskBtn').addEventListener('click', openTaskModal);
    }
    
    // View toggle
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const view = this.dataset.view;
            switchTaskView(view);
            
            // Update active button
            viewButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Search and filter
    const searchInput = document.getElementById('taskSearch');
    const projectFilter = document.getElementById('projectFilter');
    const statusFilter = document.getElementById('statusFilter');
    const priorityFilter = document.getElementById('priorityFilter');
    const clearFilters = document.getElementById('clearFilters');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterTasks);
    }
    if (projectFilter) {
        projectFilter.addEventListener('change', filterTasks);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', filterTasks);
    }
    if (priorityFilter) {
        priorityFilter.addEventListener('change', filterTasks);
    }
    if (clearFilters) {
        clearFilters.addEventListener('click', function() {
            searchInput.value = '';
            projectFilter.value = 'all';
            statusFilter.value = 'all';
            priorityFilter.value = 'all';
            filterTasks();
        });
    }
    
    // Set up drag and drop for kanban
    const kanbanColumns = document.querySelectorAll('.kanban-column .column-body');
    kanbanColumns.forEach(column => {
        column.addEventListener('dragover', handleDragOver);
        column.addEventListener('drop', handleDrop);
    });
}

// Reports Page
if (document.getElementById('exportReport')) {
    document.getElementById('exportReport').addEventListener('click', function() {
        // Simple export implementation - in a real app, this would generate a PDF or CSV
        notificationSystem.showNotification(
            'Export Started',
            'Report export has been initiated. Check your downloads.',
            'info'
        );
        
        // Simulate export
        setTimeout(() => {
            notificationSystem.showNotification(
                'Export Complete',
                'Report has been exported successfully.',
                'success'
            );
        }, 1500);
    });
}

if (document.getElementById('generateReport')) {
    document.getElementById('generateReport').addEventListener('click', function() {
        loadReports();
        notificationSystem.showNotification(
            'Report Generated',
            'New report has been generated with current data.',
            'success'
        );
    });
}

// Tab functionality for reports
if (document.querySelectorAll('.tab-btn').length > 0) {
    document.querySelectorAll('.tab-btn').forEach(button => {
        button.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
            
            // Update active button
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// ==================== MODAL FUNCTIONS ====================
function openProjectModal(projectId = null) {
    const modal = document.getElementById('projectModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('projectForm');
    
    if (projectId) {
        // Edit mode
        const project = projectSystem.getProject(projectId);
        if (!project) return;
        
        modalTitle.textContent = 'Edit Project';
        document.getElementById('projectId').value = project.id;
        document.getElementById('projectName').value = project.name;
        document.getElementById('projectDescription').value = project.description;
        document.getElementById('projectStatus').value = project.status;
        document.getElementById('projectPriority').value = project.priority;
        document.getElementById('projectProgress').value = project.progress;
        document.getElementById('progressValue').textContent = project.progress + '%';
        document.getElementById('startDate').value = project.startDate ? project.startDate.split('T')[0] : '';
        document.getElementById('dueDate').value = project.dueDate ? project.dueDate.split('T')[0] : '';
        document.getElementById('projectBudget').value = project.budget || '';
        document.getElementById('projectColor').value = project.color || '#4f46e5';
        document.getElementById('selectedColor').textContent = project.color || '#4f46e5';
    } else {
        // Add mode
        modalTitle.textContent = 'Add New Project';
        form.reset();
        document.getElementById('projectId').value = '';
        document.getElementById('projectProgress').value = 0;
        document.getElementById('progressValue').textContent = '0%';
        document.getElementById('projectColor').value = '#4f46e5';
        document.getElementById('selectedColor').textContent = '#4f46e5';
        
        // Set default start date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('startDate').value = today;
    }
    
    // Show modal
    modal.classList.add('active');
    
    // Add event listeners for modal
    document.getElementById('modalClose').onclick = closeProjectModal;
    document.getElementById('modalCancel').onclick = closeProjectModal;
    
    // Update progress value display
    document.getElementById('projectProgress').addEventListener('input', function() {
        document.getElementById('progressValue').textContent = this.value + '%';
    });
    
    // Update color display
    document.getElementById('projectColor').addEventListener('input', function() {
        document.getElementById('selectedColor').textContent = this.value;
    });
    
    // Handle form submission
    form.onsubmit = function(e) {
        e.preventDefault();
        saveProject();
    };
}

function closeProjectModal() {
    document.getElementById('projectModal').classList.remove('active');
}

function saveProject() {
    const projectId = document.getElementById('projectId').value;
    const projectData = {
        name: document.getElementById('projectName').value,
        description: document.getElementById('projectDescription').value,
        status: document.getElementById('projectStatus').value,
        priority: document.getElementById('projectPriority').value,
        progress: parseInt(document.getElementById('projectProgress').value),
        startDate: document.getElementById('startDate').value || null,
        dueDate: document.getElementById('dueDate').value || null,
        budget: document.getElementById('projectBudget').value || null,
        color: document.getElementById('projectColor').value
    };
    
    try {
        if (projectId) {
            projectSystem.updateProject(projectId, projectData);
        } else {
            projectSystem.createProject(projectData);
        }
        
        closeProjectModal();
        loadProjects();
        
        // Update dashboard if on dashboard page
        if (typeof loadDashboardData === 'function') {
            loadDashboardData();
        }
    } catch (error) {
        notificationSystem.showNotification('Error', error.message, 'error');
    }
}

function editProject(projectId) {
    openProjectModal(projectId);
}

function deleteProject(projectId) {
    const project = projectSystem.getProject(projectId);
    if (!project) return;
    
    // Show confirmation modal
    const modal = document.getElementById('deleteModal');
    modal.classList.add('active');
    
    document.getElementById('cancelDelete').onclick = function() {
        modal.classList.remove('active');
    };
    
    document.getElementById('confirmDelete').onclick = function() {
        try {
            projectSystem.deleteProject(projectId);
            modal.classList.remove('active');
            loadProjects();
            
            // Update dashboard if on dashboard page
            if (typeof loadDashboardData === 'function') {
                loadDashboardData();
            }
        } catch (error) {
            notificationSystem.showNotification('Error', error.message, 'error');
            modal.classList.remove('active');
        }
    };
}

function openTaskModal(taskId = null) {
    const modal = document.getElementById('taskModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('taskForm');
    const projectSelect = document.getElementById('taskProject');
    
    // Load projects into select
    projectSelect.innerHTML = '<option value="">No Project</option>';
    projectSystem.projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });
    
    if (taskId) {
        // Edit mode
        const task = taskSystem.getTask(taskId);
        if (!task) return;
        
        modalTitle.textContent = 'Edit Task';
        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskStatus').value = task.status;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskProject').value = task.projectId || '';
        document.getElementById('taskDueDate').value = task.dueDate ? task.dueDate.split('T')[0] : '';
        document.getElementById('taskEstimate').value = task.estimate || 1;
        document.getElementById('taskTags').value = task.tags ? task.tags.join(', ') : '';
    } else {
        // Add mode
        modalTitle.textContent = 'Add New Task';
        form.reset();
        document.getElementById('taskId').value = '';
        document.getElementById('taskEstimate').value = 1;
        
        // Set default due date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('taskDueDate').value = tomorrow.toISOString().split('T')[0];
    }
    
    // Show modal
    modal.classList.add('active');
    
    // Add event listeners for modal
    document.getElementById('modalClose').onclick = closeTaskModal;
    document.getElementById('modalCancel').onclick = closeTaskModal;
    
    // Handle form submission
    form.onsubmit = function(e) {
        e.preventDefault();
        saveTask();
    };
}

function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('active');
}

function saveTask() {
    const taskId = document.getElementById('taskId').value;
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        status: document.getElementById('taskStatus').value,
        priority: document.getElementById('taskPriority').value,
        projectId: document.getElementById('taskProject').value || null,
        dueDate: document.getElementById('taskDueDate').value || null,
        estimate: parseFloat(document.getElementById('taskEstimate').value) || 1,
        tags: document.getElementById('taskTags').value
    };
    
    try {
        if (taskId) {
            taskSystem.updateTask(taskId, taskData);
        } else {
            taskSystem.createTask(taskData);
        }
        
        closeTaskModal();
        loadTasks();
        
        // Update dashboard if on dashboard page
        if (typeof loadDashboardData === 'function') {
            loadDashboardData();
        }
    } catch (error) {
        notificationSystem.showNotification('Error', error.message, 'error');
    }
}

function editTask(taskId) {
    openTaskModal(taskId);
}

function deleteTask(taskId) {
    const task = taskSystem.getTask(taskId);
    if (!task) return;
    
    // Show confirmation modal
    const modal = document.getElementById('deleteModal');
    modal.classList.add('active');
    
    document.getElementById('cancelDelete').onclick = function() {
        modal.classList.remove('active');
    };
    
    document.getElementById('confirmDelete').onclick = function() {
        try {
            taskSystem.deleteTask(taskId);
            modal.classList.remove('active');
            loadTasks();
            
            // Update dashboard if on dashboard page
            if (typeof loadDashboardData === 'function') {
                loadDashboardData();
            }
        } catch (error) {
            notificationSystem.showNotification('Error', error.message, 'error');
            modal.classList.remove('active');
        }
    };
}

// ==================== FILTER FUNCTIONS ====================
function filterProjects() {
    const searchTerm = document.getElementById('projectSearch')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('statusFilter')?.value || 'all';
    const priorityFilter = document.getElementById('priorityFilter')?.value || 'all';
    
    let filteredProjects = projectSystem.projects;
    
    // Apply search filter
    if (searchTerm) {
        filteredProjects = filteredProjects.filter(project =>
            project.name.toLowerCase().includes(searchTerm) ||
            project.description.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
        filteredProjects = filteredProjects.filter(project => project.status === statusFilter);
    }
    
    // Apply priority filter
    if (priorityFilter !== 'all') {
        filteredProjects = filteredProjects.filter(project => project.priority === priorityFilter);
    }
    
    // Update UI
    const container = document.getElementById('projectsGrid');
    if (!container) return;
    
    if (filteredProjects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h4>No projects found</h4>
                <p>Try adjusting your search or filters</p>
            </div>
        `;
    } else {
        container.innerHTML = filteredProjects.map(project => createProjectCard(project)).join('');
    }
}

function filterTasks() {
    const searchTerm = document.getElementById('taskSearch')?.value.toLowerCase() || '';
    const projectFilter = document.getElementById('projectFilter')?.value || 'all';
    const statusFilter = document.getElementById('statusFilter')?.value || 'all';
    const priorityFilter = document.getElementById('priorityFilter')?.value || 'all';
    
    let filteredTasks = taskSystem.tasks;
    
    // Apply search filter
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm) ||
            task.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }
    
    // Apply project filter
    if (projectFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.projectId === projectFilter);
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.status === statusFilter);
    }
    
    // Apply priority filter
    if (priorityFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
    }
    
    // Update all views
    updateTaskViews(filteredTasks);
}

function updateTaskViews(tasks) {
    // Update grid view
    const gridContainer = document.getElementById('tasksGrid');
    if (gridContainer) {
        if (tasks.length === 0) {
            gridContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h4>No tasks found</h4>
                    <p>Try adjusting your search or filters</p>
                </div>
            `;
        } else {
            gridContainer.innerHTML = tasks.map(task => createTaskCard(task)).join('');
        }
    }
    
    // Update list view
    const tbody = document.getElementById('tasksTableBody');
    const emptyTableState = document.getElementById('emptyTableState');
    if (tbody) {
        if (tasks.length === 0) {
            tbody.innerHTML = '';
            if (emptyTableState) emptyTableState.style.display = 'block';
        } else {
            if (emptyTableState) emptyTableState.style.display = 'none';
            tbody.innerHTML = tasks.map(task => {
                const projectName = getProjectName(task.projectId);
                const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Not set';
                
                return `
                    <tr>
                        <td>
                            <strong>${task.title}</strong>
                            <div class="task-description">${task.description.substring(0, 50)}${task.description.length > 50 ? '...' : ''}</div>
                        </td>
                        <td>${projectName || '—'}</td>
                        <td><span class="task-priority ${task.priority}">${task.priority}</span></td>
                        <td><span class="task-status ${task.status}">${task.status}</span></td>
                        <td>${dueDate}</td>
                        <td>
                            <button class="action-btn edit-task" data-id="${task.id}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete-task" data-id="${task.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');
        }
    }
    
    // Update kanban view would require a more complex implementation
    // For now, we'll just filter the existing kanban tasks
    updateKanbanFilter(tasks);
}

function updateKanbanFilter(tasks) {
    const columns = {
        pending: document.getElementById('pendingColumn'),
        'in-progress': document.getElementById('inProgressColumn'),
        completed: document.getElementById('completedColumn'),
        cancelled: document.getElementById('cancelledColumn')
    };
    
    // Clear all columns
    Object.values(columns).forEach(column => {
        if (column) {
            column.innerHTML = '';
        }
    });
    
    // Add filtered tasks to columns
    tasks.forEach(task => {
        const column = columns[task.status];
        if (column) {
            const taskElement = createKanbanTask(task);
            column.appendChild(taskElement);
        }
    });
    
    // Add empty state if column is empty
    Object.entries(columns).forEach(([status, column]) => {
        if (column && column.children.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-kanban';
            emptyDiv.textContent = `No ${status} tasks`;
            column.appendChild(emptyDiv);
        }
    });
}

function switchTaskView(view) {
    const gridView = document.getElementById('tasksGrid');
    const listView = document.getElementById('tasksList');
    const kanbanView = document.getElementById('tasksKanban');
    
    // Hide all views
    if (gridView) gridView.style.display = 'none';
    if (listView) listView.style.display = 'none';
    if (kanbanView) kanbanView.style.display = 'none';
    
    // Show selected view
    switch (view) {
        case 'grid':
            if (gridView) gridView.style.display = 'grid';
            break;
        case 'list':
            if (listView) listView.style.display = 'block';
            break;
        case 'kanban':
            if (kanbanView) kanbanView.style.display = 'block';
            break;
    }
}

function switchTab(tabName) {
    const tabPanes = document.querySelectorAll('.tab-pane');
    tabPanes.forEach(pane => {
        pane.classList.remove('active');
    });
    
    const activePane = document.getElementById(tabName + 'Tab');
    if (activePane) {
        activePane.classList.add('active');
    }
}

// ==================== NAVIGATION ====================
// Hamburger menu toggle
if (document.getElementById('hamburger')) {
    document.getElementById('hamburger').addEventListener('click', function() {
        document.getElementById('navMenu').classList.toggle('active');
    });
}

// Close menu when clicking outside on mobile
document.addEventListener('click', function(e) {
    const navMenu = document.getElementById('navMenu');
    const hamburger = document.getElementById('hamburger');
    
    if (navMenu && navMenu.classList.contains('active') && 
        !navMenu.contains(e.target) && 
        !hamburger.contains(e.target)) {
        navMenu.classList.remove('active');
    }
});

// ==================== INITIALIZATION ====================
// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication for protected pages
    const protectedPages = ['dashboard.html', 'projects.html', 'tasks.html', 'reports.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages.includes(currentPage) && !authSystem.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }
    
    // Initialize page-specific features
    if (currentPage === 'dashboard.html') {
        loadDashboardData();
    } else if (currentPage === 'projects.html') {
        loadProjects();
    } else if (currentPage === 'tasks.html') {
        loadTasks();
    } else if (currentPage === 'reports.html') {
        loadReports();
    }
    
    // Logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            authSystem.logout();
        });
    }
    
    // Quick note functionality
    const quickNoteBtn = document.getElementById('quickNote');
    if (quickNoteBtn) {
        quickNoteBtn.addEventListener('click', function(e) {
            e.preventDefault();
            notificationSystem.showNotification(
                'Quick Note',
                'This feature allows you to quickly add notes. In a full implementation, this would open a note editor.',
                'info'
            );
        });
    }
    
    // Set current year in footer
    const yearElements = document.querySelectorAll('#currentYear');
    yearElements.forEach(element => {
        if (element) {
            element.textContent = new Date().getFullYear();
        }
    });
});

// ==================== PWA SUPPORT ====================
// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful with scope: ', registration.scope);
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed: ', err);
            });
    });
}

// Before Install Prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later
    deferredPrompt = e;
    // Show install button or notification
    showInstallPrompt();
});

function showInstallPrompt() {
    // You can show a custom install button here
    notificationSystem.showNotification(
        'Install BizFlow SA',
        'Install this app on your device for offline access.',
        'info',
        10000
    );
    
    // Add event listener to notification for installation
    setTimeout(() => {
        const notifications = document.querySelectorAll('.notification');
        const lastNotification = notifications[notifications.length - 1];
        if (lastNotification) {
            lastNotification.style.cursor = 'pointer';
            lastNotification.addEventListener('click', () => {
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        notificationSystem.showNotification(
                            'App Installed',
                            'Thank you for installing BizFlow SA!',
                            'success'
                        );
                    }
                    deferredPrompt = null;
                });
            });
        }
    }, 100);
}

// ==================== OFFLINE DETECTION ====================
window.addEventListener('online', function() {
    notificationSystem.showNotification(
        'You are back online',
        'Your internet connection has been restored.',
        'success'
    );
});

window.addEventListener('offline', function() {
    notificationSystem.showNotification(
        'You are offline',
        'Some features may be limited. Your data is saved locally.',
        'warning'
    );
});