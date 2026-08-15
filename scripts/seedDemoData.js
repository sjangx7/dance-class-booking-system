const NeDB = require('nedb');

const coursesDB = new NeDB({ filename: './models/courses.db', autoload: true });
const classesDB = new NeDB({ filename: './models/classes.db', autoload: true });

const sampleCourses = [
  {
    name: 'Street Dance Essentials',
    description: 'Build confidence with foundations, grooves and beginner-friendly choreography.',
    startDate: '2026-09-01',
    endDate: '2026-10-20',
    location: 'Glasgow',
    price: '120'
  },
  {
    name: 'Contemporary Flow',
    description: 'Develop musicality, movement quality and contemporary technique.',
    startDate: '2026-09-10',
    endDate: '2026-11-05',
    location: 'Edinburgh',
    price: '140'
  }
];

coursesDB.count({}, (countErr, count) => {
  if (countErr) throw countErr;

  if (count > 0) {
    console.log('Courses already exist. Demo seed skipped.');
    process.exit(0);
  }

  coursesDB.insert(sampleCourses, (courseErr, courses) => {
    if (courseErr) throw courseErr;

    const sampleClasses = [
      {
        courseId: courses[0]._id,
        name: 'Street Dance — Beginner',
        category: 'Beginner',
        date: '2026-09-08',
        time: '18:00',
        location: 'Glasgow',
        price: '18',
        description: 'Beginner session covering foundations and a short routine.'
      },
      {
        courseId: courses[0]._id,
        name: 'Street Dance — Intermediate',
        category: 'Intermediate',
        date: '2026-09-15',
        time: '19:00',
        location: 'Glasgow',
        price: '20',
        description: 'Intermediate choreography and freestyle development.'
      },
      {
        courseId: courses[1]._id,
        name: 'Contemporary Technique',
        category: 'Open Level',
        date: '2026-09-17',
        time: '18:30',
        location: 'Edinburgh',
        price: '20',
        description: 'Technique, travelling sequences and expressive movement.'
      }
    ];

    classesDB.insert(sampleClasses, (classErr) => {
      if (classErr) throw classErr;
      console.log('Demo courses and classes created successfully.');
    });
  });
});
