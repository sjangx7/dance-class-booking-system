const crypto = require('crypto');
const express = require('express');
const mustacheExpress = require('mustache-express');
const session = require('express-session');
const path = require('path');

const routes = require('./routes/index.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.engine('mustache', mustacheExpress());
app.set('view engine', 'mustache');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  sessionSecret = crypto.randomBytes(32).toString('hex');
  console.warn(
    'SESSION_SECRET is not set. A temporary secret was generated for this process.'
  );
}

app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax'
  }
}));

app.use('/', routes);

app.listen(PORT, () => {
  console.log(`Dance Vibe running at http://localhost:${PORT}`);
});
