const NeDB = require('nedb');

const coursesDB = new NeDB({ filename: './models/courses.db', autoload: true });
const classesDB = new NeDB({ filename: './models/classes.db', autoload: true });
const bookingsDB = new NeDB({ filename: './models/bookings.db', autoload: true });

const courseController = {

  // ================= PUBLIC VIEWS =================
  showLandingPage: (req, res) => {
    res.render('landing', { title: 'Welcome to Dance Vibe', user: req.session.user });
  },

  getAllCoursesPublic: (req, res) => {
    coursesDB.find({}, (err, courses) => {
      if (err) return res.status(500).send('Error loading courses.');

      const tasks = courses.map(course =>
        new Promise(resolve => {
          classesDB.find({ courseId: course._id }, (err, classes) => {
            course.classes = classes || [];
            resolve(course);
          });
        })
      );

      Promise.all(tasks).then(updatedCourses => {
        res.render('index', { title: 'Available Courses', user: req.session.user, courses: updatedCourses });
      });
    });
  },

  getCourseById: (req, res) => {
    const courseId = req.params.id;
  
    coursesDB.findOne({ _id: courseId }, (err, course) => {
      if (!course) return res.status(404).send('Course not found.');
  
      classesDB.find({ courseId: course._id }, (err, classes) => {
        res.render('courseDetails', {
          title: course.name,
          user: req.session.user,
          course,
          classes
        });
      });
    });
  },  
  

  // ================= PUBLIC BOOKINGS =================
  bookCoursePublic: (req, res) => {
    const { name, email } = req.body;
    const courseId = req.params.id;
    if (!name || !email) return res.send('<script>alert("Name & Email required."); window.history.back();</script>');

    bookingsDB.findOne({ email, courseId }, (err, existing) => {
      if (existing) return res.send('<script>alert("Already booked this course."); window.history.back();</script>');

      bookingsDB.insert({ name, email, courseId, date: new Date() }, () => res.redirect('/thank-you'));
    });
  },

  bookClassPublic: (req, res) => {
    const { name, email } = req.body;
    const classId = req.params.id;
    if (!name || !email) return res.send('<script>alert("Name & Email required."); window.history.back();</script>');

    bookingsDB.findOne({ email, classId }, (err, existing) => {
      if (existing) return res.send('<script>alert("Already booked this class."); window.history.back();</script>');

      bookingsDB.insert({ name, email, classId, date: new Date() }, () => res.redirect('/thank-you'));
    });
  },

  // ================= LOGGED IN BOOKINGS =================
  bookCourse: (req, res) => {
    const userId = req.session.user._id;
    const courseId = req.params.id;

    bookingsDB.findOne({ userId, courseId }, (err, existing) => {
      if (existing) return res.send('<script>alert("Already booked this course."); window.history.back();</script>');

      bookingsDB.insert({ userId, courseId, date: new Date() }, () => res.redirect('/my-bookings'));
    });
  },

  bookClass: (req, res) => {
    const userId = req.session.user._id;
    const classId = req.params.id;
  
    classesDB.findOne({ _id: classId }, (err, foundClass) => {
      if (!foundClass) {
        return res.status(404).send('Class not found.');
      }
  
      bookingsDB.findOne({ userId, classId }, (err, existing) => {
        if (existing) {
          return res.send('<script>alert("You have already booked this class."); window.history.back();</script>');
        }
  
        bookingsDB.insert({ userId, classId, date: new Date() }, () => {
          res.redirect('/my-bookings');
        });
      });
    });
  },
  

  cancelBooking: (req, res) => {
    const userId = req.session.user._id;

    bookingsDB.findOne({ _id: req.params.id, userId }, (err, booking) => {
      if (err) return res.status(500).send('Error loading booking.');
      if (!booking) return res.status(404).send('Booking not found.');

      bookingsDB.remove({ _id: booking._id, userId }, {}, (removeErr) => {
        if (removeErr) return res.status(500).send('Error cancelling booking.');
        res.redirect('/my-bookings');
      });
    });
  },

  viewBookings: (req, res) => {
    const userId = req.session.user._id;

    bookingsDB.find({ userId }, (err, bookings) => {
      if (err) return res.status(500).send('Error loading bookings.');

      const courseIds = bookings.filter(b => b.courseId).map(b => b.courseId);
      const classIds = bookings.filter(b => b.classId).map(b => b.classId);

      coursesDB.find({ _id: { $in: courseIds } }, (err, myCourses) => {
        classesDB.find({ _id: { $in: classIds } }, (err, myClasses) => {

          myCourses = myCourses.map(course => {
            const booking = bookings.find(b => b.courseId === course._id);
            return { ...course, bookingId: booking?._id };
          });

          myClasses = myClasses.map(cls => {
            const booking = bookings.find(b => b.classId === cls._id);
            return { ...cls, bookingId: booking?._id };
          });

          res.render('myBookings', {
            user: req.session.user,
            myCourses,
            myClasses,
            title: 'My Bookings'
          });
        });
      });
    });
  },

  // ================= DASHBOARD =================
  getDashboard: (req, res) => {
    coursesDB.find({}, (err, courses) => {
      const tasks = courses.map(course =>
        new Promise(resolve => {
          classesDB.find({ courseId: course._id }, (err, classes) => {
            course.classes = classes || [];
            resolve(course);
          });
        })
      );

      Promise.all(tasks).then(updatedCourses => {
        res.render('dashboard', { user: req.session.user, courses: updatedCourses, title: 'Admin Dashboard' });
      });
    });
  },

  getUserDashboard: (req, res) => {
    const userId = req.session.user._id;
  
    bookingsDB.find({ userId }, (err, bookings) => {
      if (err) return res.status(500).send('Error loading bookings.');
  
      const courseIds = bookings.filter(b => b.courseId).map(b => b.courseId);
      const classIds = bookings.filter(b => b.classId).map(b => b.classId);
  
      coursesDB.find({ _id: { $in: courseIds } }, (err, myCourses) => {
        classesDB.find({ _id: { $in: classIds } }, (err, myClasses) => {
          const courseIdsFromClasses = [...new Set(myClasses.map(cls => cls.courseId))];
  
          coursesDB.find({ _id: { $in: courseIdsFromClasses } }, (err, courseList) => {
  
            // 🟢 Attach bookingId to each course
            myCourses = myCourses.map(c => {
              const match = bookings.find(b => b.courseId === c._id);
              return { ...c, bookingId: match ? match._id : null };
            });
  
            // 🟢 Attach bookingId & course name to each class
            myClasses = myClasses.map(cls => {
              const match = bookings.find(b => b.classId === cls._id);
              const course = courseList.find(c => c._id === cls.courseId);
              return {
                ...cls,
                bookingId: match ? match._id : null,
                courseName: course ? course.name : 'Unknown Course'
              };
            });
  
            res.render('userDashboard', {
              user: req.session.user,
              myCourses,
              myClasses,
              title: 'User Dashboard'
            });
          });
        });
      });
    });
  },
  
  

  // ================= CRUD COURSES & CLASSES =================
  showNewCourseForm: (req, res) => res.render('newCourse', { user: req.session.user }),

  previewCourse: (req, res) => res.render('previewCourse', { course: req.body, user: req.session.user }),

  createCourseFromPreview: (req, res) => coursesDB.insert(req.body, () => res.redirect('/dashboard')),

  showEditCourseForm: (req, res) => {
    coursesDB.findOne({ _id: req.params.id }, (err, course) => {
      if (!course) return res.status(404).send('Course not found.');
      res.render('editCourse', { user: req.session.user, course });
    });
  },

  updateCourse: (req, res) => {
    coursesDB.update({ _id: req.params.id }, { $set: req.body }, {}, () => res.redirect('/dashboard'));
  },

  deleteCourse: (req, res) => coursesDB.remove({ _id: req.params.id }, {}, () => res.redirect('/dashboard')),

  showNewClassForm: (req, res) => {
    coursesDB.findOne({ _id: req.params.courseId }, (err, course) => {
      res.render('newClass', { user: req.session.user, course });
    });
  },

  createClass: (req, res) => {
    const newClass = {
      name: req.body.name,
      category: req.body.category,
      date: req.body.date,
      time: req.body.time,
      location: req.body.location,
      price: req.body.price,
      description: req.body.description || '',
      courseId: req.params.courseId,
    };

    classesDB.insert(newClass, (err) => {
      if (err) return res.status(500).send('Error creating class.');
      res.redirect('/dashboard');
    });
  },

  showEditClassForm: (req, res) => {
    classesDB.findOne({ _id: req.params.id }, (err, classData) => {
      res.render('editClass', { user: req.session.user, class: classData });
    });
  },

  updateClass: (req, res) => classesDB.update({ _id: req.params.id }, { $set: req.body }, {}, () => res.redirect('/dashboard')),

  deleteClass: (req, res) => classesDB.remove({ _id: req.params.id }, {}, () => res.redirect('/dashboard')),

  viewParticipants: (req, res) => {
    bookingsDB.find({ classId: req.params.id }, (err, participants) => {
      res.render('participants', { user: req.session.user, participants, title: 'Participants' });
    });
  }

};

module.exports = courseController;
