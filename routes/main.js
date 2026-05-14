const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Quiz = require('../models/Quiz');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect('/signin');
    }
    next();
};

// Main page (requires authentication)
router.get('/', isAuthenticated, (req, res) => {
    res.render('main', { username: req.session.username });
});

// API endpoint to generate quiz
router.post('/api/generate-quiz', isAuthenticated, async (req, res) => {
    try {
        const { topic, numQuestions = 20 } = req.body;
        const questionCount = Math.max(5, Math.min(50, parseInt(numQuestions) || 20));

        if (!topic || topic.trim() === '') {
            return res.status(400).json({ error: 'Topic is required' });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `Generate exactly ${questionCount} multiple choice questions about "${topic}". 
    Return the response ONLY as a valid JSON array with no additional text before or after. 
    Each question must have this exact structure:
    {
      "question": "The question text",
      "choices": ["Choice A", "Choice B", "Choice C", "Choice D"],
      "answer": 0,
      "explanation": "Brief explanation of why this is correct"
    }
    where "answer" is the index (0-3) of the correct choice.
    Make sure all questions are educational and appropriate for the topic.`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Parse JSON response
        let questions;
        try {
            questions = JSON.parse(responseText);
        } catch (e) {
            // Try to extract JSON from response if it contains extra text
            const jsonMatch = responseText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                questions = JSON.parse(jsonMatch[0]);
            } else {
                return res.status(500).json({ error: 'Failed to parse Gemini response' });
            }
        }

        if (!Array.isArray(questions) || questions.length === 0) {
            return res.status(500).json({ error: 'Invalid questions format from Gemini' });
        }

        // Store quiz in session (answers hidden from client)
        req.session.currentQuiz = {
            topic: topic,
            questions: questions.map(q => ({
                question: q.question,
                choices: q.choices,
                explanation: q.explanation
            })),
            answers: questions.map(q => q.answer),
            userAnswers: [],
            completed: false
        };

        // Send only questions and choices to client (no answers)
        const quizForClient = req.session.currentQuiz.questions.map((q, idx) => ({
            id: idx,
            question: q.question,
            choices: q.choices
        }));

        res.json({
            success: true,
            quiz: quizForClient,
            topic: topic
        });
    } catch (err) {
        console.error('Gemini API Error:', err);
        res.status(500).json({ error: 'Error generating quiz: ' + err.message });
    }
});

// API endpoint to submit quiz answers
router.post('/api/submit-quiz', isAuthenticated, async (req, res) => {
    try {
        const { answers } = req.body;

        if (!req.session.currentQuiz) {
            return res.status(400).json({ error: 'No active quiz' });
        }

        if (!Array.isArray(answers) || answers.length !== req.session.currentQuiz.answers.length) {
            return res.status(400).json({ error: 'Invalid answers format' });
        }

        // Calculate score
        let correctCount = 0;
        const results = answers.map((userAnswer, idx) => {
            const isCorrect = userAnswer === req.session.currentQuiz.answers[idx];
            if (isCorrect) correctCount++;

            return {
                id: idx,
                question: req.session.currentQuiz.questions[idx].question,
                choices: req.session.currentQuiz.questions[idx].choices,
                userAnswer: userAnswer,
                correctAnswer: req.session.currentQuiz.answers[idx],
                explanation: req.session.currentQuiz.questions[idx].explanation,
                isCorrect: isCorrect
            };
        });

        const score = Math.round((correctCount / answers.length) * 100);
        const grade = getGrade(score);

        // Save quiz to database
        const quizRecord = new Quiz({
            userId: req.session.userId,
            topic: req.session.currentQuiz.topic,
            score: score,
            grade: grade,
            correctCount: correctCount,
            totalCount: answers.length,
            questions: results
        });

        await quizRecord.save();

        // Store results in session
        req.session.currentQuiz.completed = true;
        req.session.quizResults = {
            topic: req.session.currentQuiz.topic,
            score: score,
            correctCount: correctCount,
            totalCount: answers.length,
            grade: grade,
            results: results,
            timestamp: new Date()
        };

        res.json({
            success: true,
            results: {
                score: score,
                correctCount: correctCount,
                totalCount: answers.length,
                grade: grade,
                review: results
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error submitting quiz' });
    }
});

// API endpoint to get quiz history
router.get('/api/quiz-history', isAuthenticated, async (req, res) => {
    try {
        const quizzes = await Quiz.find({ userId: req.session.userId })
            .sort({ completedAt: -1 })
            .select('topic score grade correctCount totalCount completedAt');

        res.json({
            success: true,
            quizzes: quizzes
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error fetching quiz history' });
    }
});

// API endpoint to get specific quiz details
router.get('/api/quiz/:id', isAuthenticated, async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }

        // Verify quiz belongs to user
        if (quiz.userId.toString() !== req.session.userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        res.json({
            success: true,
            quiz: quiz
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error fetching quiz' });
    }
});

// Helper function to convert score to grade
function getGrade(score) {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
}

module.exports = router;

