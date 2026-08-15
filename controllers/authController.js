const bcrypt = require('bcrypt');
const NeDB = require('nedb');

const usersDB = new NeDB({ filename: './models/users.db', autoload: true });

const authController = {

  // Show Login Page
  showLogin: (req, res) => {
    res.render('login', { title: 'Login' });
  },

  // Handle Login
  login: (req, res) => {
    const { username, password } = req.body;

    usersDB.findOne({ username }, (err, user) => {
      if (err) return res.status(500).send('Server error.');
      if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.render('login', { error: 'Invalid username or password.', title: 'Login' });
      }

      req.session.user = user;
      res.redirect(user.isAdmin ? '/dashboard' : '/user-dashboard');
    });
  },

  // Show Signup Page
  showSignup: (req, res) => {
    res.render('signup', { title: 'Sign Up' });
  },

  // Handle Signup
  signup: (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.render('signup', { error: 'Both fields required.', title: 'Sign Up' });
    }

    usersDB.findOne({ username }, (err, existingUser) => {
      if (existingUser) {
        return res.render('signup', { error: 'Username already exists.', title: 'Sign Up' });
      }

      const hashedPassword = bcrypt.hashSync(password, 10);
      const newUser = { username, password: hashedPassword, isAdmin: false };

      usersDB.insert(newUser, (err, user) => {
        if (err) return res.status(500).send('Error creating account.');
        req.session.user = user;
        res.redirect('/user-dashboard');
      });
    });
  },

  // Logout
  logout: (req, res) => {
    req.session.destroy(() => res.redirect('/'));
  },

  // Auth Middleware
  ensureAuthenticated: (req, res, next) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }
    next();
  },

  // Admin Middleware
  ensureAdmin: (req, res, next) => {
    if (!req.session.user || !req.session.user.isAdmin) {
      return res.status(403).send('Admin access required.');
    }
    next();
  },

  // ADMIN - Manage Users View
  showManageUsers: (req, res) => {
    usersDB.find({}, (err, users) => {
      res.render('manageUsers', { user: req.session.user, users, title: 'Manage Users' });
    });
  },

  // ADMIN - Promote User to Organiser (Admin)
  promoteToOrganiser: (req, res) => {
    usersDB.update({ _id: req.params.id }, { $set: { isAdmin: true } }, {}, () => res.redirect('/admin/users'));
  },

  // ADMIN - Delete User
  deleteUser: (req, res) => {
    if (req.params.id === req.session.user._id) {
      return res.send('<script>alert("You cannot delete your own account."); window.history.back();</script>');
    }

    usersDB.remove({ _id: req.params.id }, {}, () => res.redirect('/admin/users'));
  }

};

module.exports = authController;
