const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const courseController = require('../controllers/courseController');

// ===================== PUBLIC ROUTES =====================

router.get('/', courseController.showLandingPage);
router.get('/about', (req, res) => res.render('about', { user: req.session.user, title: 'About Dance Vibe' }));
router.get('/courses', courseController.getAllCoursesPublic);
router.get('/course/:id', courseController.getCourseById);
router.get('/thank-you', (req, res) => res.render('thank-you', { user: req.session.user, title: 'Thank You!' }));

// ===================== PUBLIC BOOKINGS =====================

router.post('/courses/public/book/:id', courseController.bookCoursePublic);
router.post('/classes/public/book/:id', courseController.bookClassPublic);

// ===================== LOGGED-IN BOOKINGS =====================

router.post('/courses/book/:id', authController.ensureAuthenticated, courseController.bookCourse);
router.post('/classes/book/:id', authController.ensureAuthenticated, courseController.bookClass);

// ===================== CANCEL BOOKINGS =====================

router.post('/bookings/cancel/:id', authController.ensureAuthenticated, courseController.cancelBooking);

// ===================== AUTH ROUTES =====================

router.get('/login', authController.showLogin);
router.post('/login', authController.login);
router.get('/signup', authController.showSignup);
router.post('/signup', authController.signup);
router.get('/logout', authController.logout);

// ===================== USER ROUTES =====================

router.get('/my-bookings', authController.ensureAuthenticated, courseController.viewBookings);
router.get('/user-dashboard', authController.ensureAuthenticated, courseController.getUserDashboard);

// ===================== ADMIN ROUTES =====================

router.get('/dashboard', authController.ensureAdmin, courseController.getDashboard);

// Manage Users
router.get('/admin/users', authController.ensureAdmin, authController.showManageUsers);
router.post('/admin/users/promote/:id', authController.ensureAdmin, authController.promoteToOrganiser);
router.post('/admin/users/delete/:id', authController.ensureAdmin, authController.deleteUser);

// Courses CRUD
router.get('/courses/new', authController.ensureAdmin, courseController.showNewCourseForm);
router.post('/courses/preview', authController.ensureAdmin, courseController.previewCourse);
router.post('/courses/create', authController.ensureAdmin, courseController.createCourseFromPreview);
router.get('/courses/edit/:id', authController.ensureAdmin, courseController.showEditCourseForm);
router.post('/courses/edit/:id', authController.ensureAdmin, courseController.updateCourse);
router.post('/courses/delete/:id', authController.ensureAdmin, courseController.deleteCourse);

// Classes CRUD
router.get('/classes/new/:courseId', authController.ensureAdmin, courseController.showNewClassForm);
router.post('/classes/new/:courseId', authController.ensureAdmin, courseController.createClass);
router.get('/classes/edit/:id', authController.ensureAdmin, courseController.showEditClassForm);
router.post('/classes/edit/:id', authController.ensureAdmin, courseController.updateClass);
router.post('/classes/delete/:id', authController.ensureAdmin, courseController.deleteClass);
router.get('/classes/participants/:id', authController.ensureAdmin, courseController.viewParticipants);

module.exports = router;
