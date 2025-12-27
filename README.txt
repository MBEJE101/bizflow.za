BIZFLOW SA - OFFLINE BUSINESS MANAGEMENT APPLICATION
====================================================

OVERVIEW
--------
BizFlow SA is a professional, portfolio-ready web application built for S&T Digital Solutions (PTY) LTD.
It's a fully functional offline business management tool that runs entirely in the browser using LocalStorage.

FEATURES
--------
1. User Authentication (Login/Signup with LocalStorage)
2. Project Management (Full CRUD operations)
3. Task Management (Full CRUD operations, linked to projects)
4. Dashboard with Statistics and Charts
5. Reports & Analytics with Interactive Charts
6. Real-time WhatsApp-style Notifications
7. Fully Responsive Design (Mobile-First)
8. Progressive Web App (PWA) Support
9. Offline Functionality with Service Worker
10. No Prepopulated Data - Starts Fresh for Each User

TECHNOLOGY STACK
----------------
- HTML5, CSS3, JavaScript (ES6+)
- LocalStorage for Data Persistence
- Chart.js for Data Visualization
- Font Awesome for Icons
- Service Worker for Offline Support
- PWA Manifest for App Installation

FILE STRUCTURE
--------------
bizflow-sa/
├── index.html          # Login page
├── signup.html         # Signup page
├── dashboard.html      # Dashboard overview
├── projects.html       # Projects management
├── tasks.html          # Tasks management
├── reports.html        # Reports & analytics
├── styles.css          # All styling (responsive)
├── script.js           # All JavaScript logic
├── manifest.json       # PWA configuration
├── sw.js              # Service worker
└── README.txt         # This file

LOCALSTORAGE SCHEMA
-------------------
1. users[] - Array of registered users
2. currentUser - Email of currently logged in user
3. projects[] - Array of user projects
4. tasks[] - Array of user tasks

USAGE INSTRUCTIONS
------------------
1. Open index.html in a modern web browser
2. Create a new account via the signup page
3. Login with your credentials
4. Start creating projects and tasks
5. The app works offline - data is saved locally
6. Install as PWA for app-like experience

DEMO CREDENTIALS
----------------
- No demo credentials - every user starts fresh
- Create your own account to begin

RESPONSIVE BREAKPOINTS
----------------------
- Mobile: < 768px (mobile-first design)
- Tablet: 768px - 1024px
- Desktop: > 1024px

PWA FEATURES
------------
- Installable on devices
- Works offline
- App-like interface
- Custom app icon
- Splash screen

NOTIFICATIONS
-------------
Real-time toast notifications for:
- User actions (create, update, delete)
- Upcoming task deadlines
- System events (login, logout, errors)

DEVELOPMENT NOTES
-----------------
- All data is stored locally in browser
- No server-side code required
- No database dependencies
- All external resources use CDN URLs
- Code is well-commented and modular

BROWSER SUPPORT
---------------
- Chrome 60+ (recommended)
- Firefox 55+
- Safari 11+
- Edge 79+

TESTING
-------
1. Test all CRUD operations
2. Verify responsive design
3. Test offline functionality
4. Check PWA installation
5. Verify notifications work

CREDITS
-------
Developed for S&T Digital Solutions (PTY) LTD
BizFlow SA - Professional Business Management Solution

LEGAL
-----
© 2024 S&T Digital Solutions (PTY) LTD. All rights reserved.
This is a portfolio demonstration project.

SUPPORT
-------
For issues or questions, please refer to the code comments
or contact the development team.