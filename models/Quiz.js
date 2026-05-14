const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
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
    }
});

module.exports = mongoose.model('Quiz', quizSchema);
