# GenAI Study Quiz - BCS 377 Project 2

An intelligent study quiz application that uses Google's Gemini API to generate 20 multiple-choice questions on any topic. Users can sign up, take quizzes, and receive detailed feedback with grades and explanations.

## Features

### Completed Features
- **User Authentication**
  - Sign up with username, email, and password
  - Sign in with email and password
  - Password hashing using bcryptjs
  - Session management with express-session
  - Sign out functionality

- **Quiz Generation**
  - Enter any topic to generate 20 unique questions
  - Powered by Google Gemini API
  - JSON formatted responses with questions, choices, and answers
  - Server-side answer storage (hidden from users during quiz)

- **Quiz Taking**
  - Clean, intuitive quiz interface
  - Progress bar showing current question
  - Navigate between questions freely (Previous/Next buttons)
  - Visual feedback for selected answers
  - Submit all answers at the end

- **Results & Review**
  - Instant grade calculation (A-F)
  - Percentage score display
  - Detailed review of all questions
  - Shows user's answer vs. correct answer
  - AI-generated explanations for each question
  - Visual indicators for correct/incorrect answers

- **Database**
  - MongoDB integration using Mongoose
  - User model with secure password storage
  - Session-based quiz tracking

## Tech Stack

- **Backend**: Express.js with Node.js
- **Frontend**: EJS templates with Tailwind CSS
- **Database**: MongoDB
- **AI Model**: Google Gemini API
- **Authentication**: bcryptjs, express-session
- **CSS Framework**: Tailwind CSS (local compilation)

## Project Structure

```
.
├── index.js                # Main application file
├── .env                    # Environment variables
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind configuration
├── postcss.config.js       # PostCSS configuration
├── models/
│   ├── Quiz.js            # Quiz database schema
│   └── User.js            # User database schema
├── routes/
│   ├── auth.js            # Authentication routes
│   └── main.js            # Quiz routes and Gemini integration
├── views/
│   ├── signup.ejs         # Sign up page
│   ├── signin.ejs         # Sign in page
│   └── main.ejs           # Quiz interface and results
├── public/
│   ├── styles.css         # Tailwind source CSS
│   └── output.css         # Compiled Tailwind CSS
└── README.md              # This file
```

## Database Schema

### User Model
```javascript
{
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}
```

### Quiz Model
```javascript
{
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    score: {
        type: Number,
        required: true
    },
    grade: {
        type: String,
        required: true
    },
    correctCount: {
        type: Number,
        required: true
    },
    totalCount: {
        type: Number,
        default: 20
    },
    questions: [{
        question: String,
        choices: [String],
        userAnswer: Number,
        correctAnswer: Number,
        isCorrect: Boolean,
        explanation: String
    }],
    completedAt: {
        type: Date,
        default: Date.now
    }}
```

## API Endpoints

### Authentication Routes
- `GET /signup` - Display sign up page
- `POST /signup` - Handle user registration
- `GET /signin` - Display sign in page
- `POST /signin` - Handle user login
- `GET /signout` - Logout user

### Quiz Routes
- `GET /` - Main quiz page (requires authentication)
- `POST /api/generate-quiz` - Generate 20 questions from Gemini API
  - Request: `{ topic: "string" }`
  - Response: Quiz with questions and choices (answers hidden)

- `POST /api/submit-quiz` - Submit answers and get results
  - Request: `{ answers: [0,1,2,...] }`
  - Response: Score, grade, and detailed review

  - `GET /api/quiz-history` - Get quiz history (requires authentication)
  - `GET /api/quiz/:id'` - Get specific quiz by ID (requires authentication)

## How to Run

### Prerequisites
- Node.js (v16+) installed
- MongoDB instance running or MongoDB Atlas connection string
- Google Gemini API key

### Setup

1. **Navigate to project directory**
   ```bash
   cd bcs377-project2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create/update `.env` file:
   ```
   MONGODB_URI=your_mongodb_connection_string
   GEMINI_API_KEY=your_gemini_api_key_here
   SESSION_SECRET=your_session_secret
   PORT=3000
   NODE_ENV=development
   ```

4. **Build Tailwind CSS** (optional - CDN is used as fallback)
   ```bash
   npm run css
   ```
   For development with watch mode:
   ```bash
   npm run css:watch
   ```

5. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Open browser and go to: `http://localhost:3000`
   - Sign up for a new account
   - Enter a topic and generate a quiz
   - Answer all 20 questions
   - View your results and detailed review'

A dockerfile and compose file are also included, may or may have to build the image beforehand. I use podman so I have to, unsure about docker.

## Quiz Flow

1. **Topic Input**: User enters a study topic
2. **Generation**: Server calls Gemini API to generate 20 questions
3. **Quiz Taking**: User navigates through questions and selects answers
4. **Submission**: User submits all answers
5. **Results**: Display score, grade, and detailed review with explanations

## Gemini API Response Format

The server expects and processes JSON from Gemini with the following structure:
```json
[
  {
    "question": "Question text here?",
    "choices": ["Choice A", "Choice B", "Choice C", "Choice D"],
    "answer": 0,
    "explanation": "Why this is the correct answer..."
  },
  ...
]
```

The server:
- Stores answers server-side (never sent to client)
- Sends only questions and choices to the browser
- Validates answers when quiz is submitted
- Calculates score and generates review

## Environment Variables

```
MONGODB_URI=          # MongoDB connection string (required)
GEMINI_API_KEY=       # Google Gemini API key (required)
SESSION_SECRET=       # Secret key for session (required)
PORT=3000             # Server port (default: 3000)
NODE_ENV=development  # Environment (development/production)
```

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **ejs**: Templating engine
- **bcryptjs**: Password hashing
- **express-session**: Session management
- **dotenv**: Environment variables
- **@google/generative-ai**: Google Gemini API client

## Development Scripts

```bash
npm start           # Start server
npm run dev         # Start with auto-reload (node --watch)
npm run css         # Build Tailwind CSS
npm run css:watch   # Watch and rebuild Tailwind CSS
```

## Security Features

- Passwords hashed with bcryptjs (10 salt rounds)
- Session-based authentication with 24-hour expiry
- Quiz answers stored only on server (never sent to client)
- CSRF protection through session validation

## Grading Scale

- A: 90-100%
- B: 80-89%
- C: 70-79%
- D: 60-69%
- F: Below 60%

## API Used

- **Google Gemini API** (`@google/generative-ai`) - For generating study questions and explanations

## Notes

- Tailwind CSS is compiled locally for better performance
- Quiz answers are never exposed to the frontend
- Each quiz session is stored in server-side session
- Gemini API responses are validated and parsed on the server
- All user input is sanitized for security

## Future Enhancements

- [x] Save quiz history to database
- [ ] Track performance statistics over time
- [ ] Difficulty levels for questions
- [ ] Category-specific quizzes
- [ ] Timed quizzes
- [ ] Share quiz results
- [ ] Study recommendations based on performance
- [ ] Support for multiple-answer questions
- [ ] Question explanations with links to resources
- [ ] Export quiz results as PDF

## Troubleshooting

### "GEMINI_API_KEY not configured"
- Ensure you've added your API key to the `.env` file
- Get a free key from https://makersuite.google.com/app/apikey

### "MongoDB connection error"
- Check your MongoDB connection string in `.env`
- Ensure MongoDB is running or accessible
- Verify network access if using MongoDB Atlas

### Questions not generating properly
- Check that Gemini API response is valid JSON
- Ensure topic is not too specific or vague
- Try a different topic if generation fails

## Author

oheac

## License

MIT

### Project 2 - BCS 377