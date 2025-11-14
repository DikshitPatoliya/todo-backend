# Todo Backend API

A RESTful API for managing todos built with Node.js, Express, and PostgreSQL.

## Features

- GET /todos - List all todos
- POST /todos - Create a new todo (with input validation)
- PUT /todos/:id - Update a todo's completed status
- Error handling middleware
- PostgreSQL database integration

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm (comes with Node.js)

## Setup

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- `express` - Web framework
- `pg` - PostgreSQL client
- `dotenv` - Environment variable management
- `jest` - Testing framework (dev dependency)
- `supertest` - HTTP assertion library (dev dependency)
- `nodemon` - Development auto-reload tool (dev dependency)

### 2. Set Up PostgreSQL Database

#### On macOS (Homebrew):
```bash
# Start PostgreSQL service
brew services start postgresql@14

# Create the database
createdb todo_db
```

#### On Linux:
```bash
# Start PostgreSQL service (if not running)
sudo systemctl start postgresql

# Create the database
sudo -u postgres createdb todo_db
```

#### On Windows:
```bash
# Using psql command line
psql -U postgres
CREATE DATABASE todo_db;
\q
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

**For macOS/Linux (default user is your system username):**
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=todo_db
DB_USER=your_username
DB_PASSWORD=
PORT=3000
```

**For Windows or if using postgres user:**
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=todo_db
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3000
```

**Note:** On macOS with Homebrew PostgreSQL, the default user is usually your system username (not "postgres"), and password is often not required. The application will automatically use your system username if `DB_USER` is not set.

### 4. Run the Backend Server

#### Production Mode:
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

You should see:
```
Database schema initialized
Server is running on port 3000
```

#### Development Mode (with auto-reload):
```bash
npm run dev
```

This uses `nodemon` to automatically restart the server when you make changes to the code.

### 5. Verify the Server is Running

Open a new terminal and test the health endpoint:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{"status":"ok"}
```

Or visit `http://localhost:3000/health` in your browser.

## API Endpoints

### GET /todos
Returns a list of all todos.

**Response:**
```json
[
  {
    "id": 1,
    "text": "Complete the project",
    "completed": false
  }
]
```

### POST /todos
Creates a new todo.

**Request Body:**
```json
{
  "text": "New todo item"
}
```

**Response (201):**
```json
{
  "id": 1,
  "text": "New todo item",
  "completed": false
}
```

**Validation:**
- `text` is required and must be a non-empty string
- `text` must be 500 characters or less
- Whitespace is automatically trimmed

### PUT /todos/:id
Updates a todo's completed status.

**Request Body:**
```json
{
  "completed": true
}
```

**Response:**
```json
{
  "id": 1,
  "text": "New todo item",
  "completed": true
}
```

**Validation:**
- `completed` is required and must be a boolean
- Returns 404 if todo with given id doesn't exist

## Testing

### Running Tests

The project includes a test suite using Jest and Supertest. Tests are located in the `tests/` directory.

#### Run all tests:
```bash
npm test
```

#### Run tests in watch mode (for development):
```bash
npm test -- --watch
```

#### Run tests with coverage:
```bash
npm test -- --coverage
```

### Test Structure

The test suite (`tests/todos.test.js`) includes tests for the `POST /todos` endpoint:

1. **Valid todo creation** - Tests that a todo can be created with valid text
2. **Missing text validation** - Tests that an error is returned when text is missing
3. **Empty string validation** - Tests that an error is returned for empty strings
4. **Whitespace validation** - Tests that whitespace-only strings are rejected
5. **Text trimming** - Tests that leading/trailing whitespace is trimmed

### Test Requirements

Before running tests, ensure:
- PostgreSQL is running
- The `todo_db` database exists
- Database credentials in `.env` are correct (or defaults will be used)

The test suite will:
- Automatically create the database schema if it doesn't exist
- Clean up test data before and after each test
- Use the same database configuration as the main application

### Example Test Output

```
PASS  tests/todos.test.js
  POST /todos
    ✓ should create a new todo with valid text (45ms)
    ✓ should return 400 if text is missing (12ms)
    ✓ should return 400 if text is empty string (8ms)
    ✓ should return 400 if text is only whitespace (7ms)
    ✓ should trim whitespace from text (9ms)

Test Suites: 1 passed, 1 total
Tests:       5 passed, 5 total
```

### Writing Additional Tests

To add more tests, create new test files in the `tests/` directory or add test cases to existing files:

```javascript
const request = require('supertest');
const app = require('../server');

describe('GET /todos', () => {
  test('should return list of todos', async () => {
    const response = await request(app)
      .get('/todos')
      .expect(200);
    
    expect(Array.isArray(response.body)).toBe(true);
  });
});
```

## Troubleshooting

### Database Connection Errors

**Error: `role "postgres" does not exist`**
- **Solution:** On macOS, use your system username instead of "postgres" in the `.env` file, or leave `DB_USER` unset to use the default.

**Error: `database "todo_db" does not exist`**
- **Solution:** Create the database: `createdb todo_db`

**Error: `connection refused`**
- **Solution:** Make sure PostgreSQL is running:
  - macOS: `brew services start postgresql@14`
  - Linux: `sudo systemctl start postgresql`
  - Windows: Check PostgreSQL service in Services

### Port Already in Use

**Error: `EADDRINUSE: address already in use`**
- **Solution:** Change the `PORT` in your `.env` file, or stop the process using port 3000:
  ```bash
  # Find process using port 3000
  lsof -ti:3000
  
  # Kill the process
  kill -9 $(lsof -ti:3000)
  ```

### Test Failures

**Tests fail with database errors:**
- Ensure PostgreSQL is running
- Verify database credentials in `.env`
- Make sure the `todo_db` database exists
- Check that the test database user has proper permissions

## Database Schema

The database schema is automatically created when the server starts. The `todos` table structure:

```sql
CREATE TABLE todos (
  id SERIAL PRIMARY KEY,
  text VARCHAR(500) NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Schema Details:
- `id` - Auto-incrementing primary key
- `text` - Todo item text (max 500 characters, required)
- `completed` - Boolean flag indicating completion status (default: false)
- `created_at` - Timestamp of when the todo was created (auto-set)

## Project Structure

```
todo-backend/
├── config/
│   └── database.js          # PostgreSQL connection and schema initialization
├── middleware/
│   └── errorHandler.js     # Error handling middleware
├── routes/
│   └── todos.js            # Todo API routes
├── tests/
│   └── todos.test.js       # Test suite for API endpoints
├── .env                    # Environment variables (create this)
├── .gitignore             # Git ignore rules
├── jest.config.js         # Jest test configuration
├── package.json           # Project dependencies and scripts
├── README.md              # This file
└── server.js              # Main Express server file
```

## API Examples

### Create a Todo
```bash
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"text":"Buy groceries"}'
```

### Get All Todos
```bash
curl http://localhost:3000/todos
```

### Update Todo Status
```bash
curl -X PUT http://localhost:3000/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

## License

ISC

