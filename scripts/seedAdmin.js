const bcrypt = require('bcrypt');
const NeDB = require('nedb');

const usersDB = new NeDB({ filename: './models/users.db', autoload: true });

const username = process.env.ADMIN_USERNAME || 'admin';
const password = process.env.ADMIN_PASSWORD;

if (!password) {
  console.error(
    'ADMIN_PASSWORD is required. Example (Windows CMD): set ADMIN_PASSWORD=ChangeMe123!'
  );
  process.exit(1);
}

usersDB.findOne({ username }, (findErr, existingUser) => {
  if (findErr) throw findErr;

  if (existingUser) {
    console.log(`Admin user "${username}" already exists.`);
    process.exit(0);
  }

  const adminUser = {
    username,
    password: bcrypt.hashSync(password, 10),
    isAdmin: true
  };

  usersDB.insert(adminUser, (err) => {
    if (err) throw err;
    console.log(`Admin user "${username}" created successfully.`);
  });
});
