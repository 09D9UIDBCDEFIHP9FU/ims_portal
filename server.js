// server.js

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');


const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json()); // This is also important for handling JSON bodies

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '', // MAKE SURE THIS IS CORRECT
  database: 'ims_portal'
};

let dbConnection;

async function connectToDatabase() {
  try {
    dbConnection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL database successfully!');
  } catch (error) {
    console.error('Failed to connect to MySQL database:', error.message);
    process.exit(1);
  }
}

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const [rows] = await dbConnection.execute('SELECT * FROM users WHERE email = ?', [email]);
    let user = rows[0];

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      res.status(200).json({
        message: 'Login successful',
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          availableClasses: [] // <--- ADD THIS: Provide a default empty array for existing users
        }
      });
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const username = email.split('@')[0] || 'new_user';

      const [result] = await dbConnection.execute(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword]
      );

      const newUser = {
        id: result.insertId,
        username,
        email,
        availableClasses: [] // <--- ADD THIS: Provide a default empty array for new users
      };
      res.status(201).json({ message: 'New account created and login successful', user: newUser });
    }

  } catch (error) {
    console.error('Error during login/signup process:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }
    res.status(500).json({ message: 'Internal server error. Please try again.' });
  }
});

async function startServer() {
  await connectToDatabase();
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
