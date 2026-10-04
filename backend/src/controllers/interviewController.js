const { Interview, INTERVIEW_STATUS } = require('../models/Interview');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Evaluation = require('../models/Evaluation');
const PerformanceHistory = require('../models/PerformanceHistory');
const Resume = require('../models/Resume');
const JobDescription = require('../models/JobDescription');
const aiService = require('../services/aiClient');
const logger = require('../utils/logger');

const interviewController = {
  createInterview: async (req, res) => {
    try {
      const {
        role,
        experienceLevel,
        type,
        difficulty,
        duration,
        resumeId,
        jobId,
        selectedTopics
      } = req.body;

      // Fetch resume if specified, or default to user's latest resume
      let resumeDoc = null;
      if (resumeId) {
        resumeDoc = await Resume.findOne({ _id: resumeId, userId: req.user._id });
      } else {
        resumeDoc = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      }

      // Fetch job description if specified
      let jobDoc = null;
      if (jobId) {
        jobDoc = await JobDescription.findOne({ _id: jobId, userId: req.user._id });
      }

      const initialDifficulty = difficulty === 'easy' ? 2 : difficulty === 'hard' ? 4 : 3;

      // Generate strategic interview plan via AI Service
      const planResponse = await aiService.createInterviewPlan({
        resumeAnalysis: resumeDoc ? resumeDoc.parsedData : {},
        jobAnalysis: jobDoc ? jobDoc.parsedData : {},
        targetRole: role || req.user.targetRole || 'Software Engineer',
        experienceLevel: experienceLevel || req.user.experienceLevel || 'Mid-Level',
        interviewType: type || 'technical',
        durationMinutes: parseInt(duration, 10) || 30,
        difficulty: difficulty || 'adaptive',
        selectedTopics: selectedTopics || []
      });

      const interview = new Interview({
        userId: req.user._id,
        role: role || req.user.targetRole || 'Software Engineer',
        type: type || 'technical',
        difficulty: difficulty || 'adaptive',
        currentDifficulty: initialDifficulty,
        duration: parseInt(duration, 10) || 30,
        status: INTERVIEW_STATUS.READY,
        currentSection: planResponse.sections?.[0]?.name || 'Introduction',
        currentQuestionIndex: 0,
        totalQuestions: planResponse.suggestedQuestionsCount || 8,
        resumeId: resumeDoc ? resumeDoc._id : null,
        jobId: jobDoc ? jobDoc._id : null,
        plan: planResponse,
        memory: {
          topicsDiscussed: [],
          weakAreas: [],
          strongAreas: [],
          candidateClaims: [],
          resumeFactsMentioned: [],
          difficultyHistory: [initialDifficulty]
        }
      });

      await interview.save();
      logger.info('INTERVIEW_CREATED', { interviewId: interview._id, userId: req.user._id, role: interview.role });

      return res.status(201).json({
        message: 'Interview created and strategy planned',
        interview
      });
    } catch (err) {
      logger.error('CREATE_INTERVIEW_ERROR', err);
      return res.status(500).json({ message: 'Failed to create interview.', error: err.message });
    }
  },

  startInterview: async (req, res) => {
    try {
      const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id });
      if (!interview) {
        return res.status(404).json({ message: 'Interview session not found.' });
      }

      if (interview.status === INTERVIEW_STATUS.COMPLETED || interview.status === INTERVIEW_STATUS.REPORT_GENERATED) {
        return res.status(400).json({ message: 'This interview has already completed.' });
      }

      // If already has active question and in progress, return current state
      if (interview.status === INTERVIEW_STATUS.WAITING_FOR_ANSWER && interview.currentQuestion) {
        const question = await Question.findById(interview.currentQuestion);
        return res.json({ interview, question });
      }

      // Fetch resume and job context
      const resume = interview.resumeId ? await Resume.findById(interview.resumeId) : null;
      const job = interview.jobId ? await JobDescription.findById(interview.jobId) : null;

      // State transition: SELECTING_NEXT_QUESTION
      interview.status = INTERVIEW_STATUS.SELECTING_NEXT_QUESTION;
      await interview.save();

      // Generate initial question
      const qData = await aiService.generateQuestion({
        resumeAnalysis: resume ? resume.parsedData : {},
        jobAnalysis: job ? job.parsedData : {},
        targetRole: interview.role,
        interviewType: interview.type,
        currentDifficulty: interview.currentDifficulty,
        currentSection: interview.currentSection,
        questionNumber: 1,
        totalQuestions: interview.totalQuestions,
        previousQuestions: [],
        previousAnswers: [],
        topicsDiscussed: interview.memory.topicsDiscussed,
        weakAreas: interview.memory.weakAreas,
        strongAreas: interview.memory.strongAreas,
        candidateClaims: interview.memory.candidateClaims,
        resumeFactsMentioned: interview.memory.resumeFactsMentioned,
        remainingMinutes: interview.duration
      });

      const question = new Question({
        interviewId: interview._id,
        questionIndex: 0,
        question: qData.question,
        topic: qData.topic,
        category: qData.category,
        difficulty: qData.difficulty,
        expectedConcepts: qData.expectedConcepts,
        followUpPossible: qData.followUpPossible,
        isResumeSpecific: qData.isResumeSpecific,
        contextRationale: qData.contextRationale
      });

      await question.save();

      // Update interview status to WAITING_FOR_ANSWER
      interview.currentQuestion = question._id;
      interview.currentQuestionIndex = 0;
      interview.status = INTERVIEW_STATUS.WAITING_FOR_ANSWER;
      if (!interview.startedAt) interview.startedAt = new Date();
      await interview.save();

      logger.info('INTERVIEW_STARTED', { interviewId: interview._id, questionId: question._id });

      return res.json({
        message: 'Interview started successfully',
        interview,
        question
      });
    } catch (err) {
      logger.error('START_INTERVIEW_ERROR', err);
      return res.status(500).json({ message: 'Failed to start interview.', error: err.message });
    }
  },

  submitAnswer: async (req, res) => {
    try {
      const { transcript } = req.body;
      if (!transcript || !transcript.trim()) {
        return res.status(400).json({ message: 'An answer transcript is required.' });
      }

      const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id });
      if (!interview) {
        return res.status(404).json({ message: 'Interview session not found.' });
      }

      if (interview.status !== INTERVIEW_STATUS.WAITING_FOR_ANSWER) {
        return res.status(400).json({ message: `Interview is currently in state '${interview.status}'. Cannot submit answer right now.` });
      }

      const currentQ = await Question.findById(interview.currentQuestion);
      if (!currentQ) {
        return res.status(404).json({ message: 'Active question not found.' });
      }

      // 1. State transition: EVALUATING
      interview.status = INTERVIEW_STATUS.EVALUATING;
      await interview.save();
      logger.info('ANSWER_RECEIVED', { interviewId: interview._id, questionId: currentQ._id });

      // 2. Evaluate answer via AI Service
      const evaluation = await aiService.evaluateAnswer({
        question: currentQ.question,
        topic: currentQ.topic,
        expectedConcepts: currentQ.expectedConcepts,
        difficulty: currentQ.difficulty,
        candidateAnswer: transcript,
        targetRole: interview.role,
        candidateClaims: interview.memory.candidateClaims,
        context: { section: interview.currentSection }
      });

      const scorePct = evaluation.overallPercentage || (evaluation.overall * 10);

      // 3. Save Answer record
      const answerDoc = new Answer({
        interviewId: interview._id,
        questionId: currentQ._id,
        questionText: currentQ.question,
        topic: currentQ.topic,
        transcript: transcript.trim(),
        evaluation,
        score: scorePct,
        difficultyAtTime: interview.currentDifficulty,
        timestamp: new Date()
      });
      await answerDoc.save();

      // 4. Update Interview Memory
      if (currentQ.topic && !interview.memory.topicsDiscussed.includes(currentQ.topic)) {
        interview.memory.topicsDiscussed.push(currentQ.topic);
      }
      if (evaluation.detectedClaims && evaluation.detectedClaims.length > 0) {
        interview.memory.candidateClaims.push(...evaluation.detectedClaims);
      }
      if (scorePct >= 85 && !interview.memory.strongAreas.includes(currentQ.topic)) {
        interview.memory.strongAreas.push(currentQ.topic);
      }
      if (scorePct < 65 && !interview.memory.weakAreas.includes(currentQ.topic)) {
        interview.memory.weakAreas.push(currentQ.topic);
      }

      // 5. Adaptive Difficulty Adjustment
      let nextDifficulty = interview.currentDifficulty;
      if (interview.difficulty === 'adaptive') {
        if (scorePct >= 85) {
          nextDifficulty = Math.min(5, nextDifficulty + 1);
        } else if (scorePct < 60) {
          nextDifficulty = Math.max(1, nextDifficulty - 1);
        }
      }
      interview.currentDifficulty = nextDifficulty;
      interview.memory.difficultyHistory.push(nextDifficulty);

      const nextQuestionIndex = interview.currentQuestionIndex + 1;
      const isFinished = nextQuestionIndex >= interview.totalQuestions;

      if (isFinished) {
        // Complete interview and generate final report
        interview.status = INTERVIEW_STATUS.COMPLETED;
        interview.completedAt = new Date();
        await interview.save();

        const finalReport = await interviewController._generateFinalReport(interview);
        return res.json({
          isFinished: true,
          evaluation,
          interview,
          finalReport
        });
      }

      // 6. State transition: SELECTING_NEXT_QUESTION
      interview.status = INTERVIEW_STATUS.SELECTING_NEXT_QUESTION;
      await interview.save();

      // Update current section according to interview plan
      if (interview.plan?.sections?.length > 0) {
        const sectionIdx = Math.min(
          interview.plan.sections.length - 1,
          Math.floor((nextQuestionIndex / interview.totalQuestions) * interview.plan.sections.length)
        );
        interview.currentSection = interview.plan.sections[sectionIdx].name;
      }

      // Fetch context for next question
      const resume = interview.resumeId ? await Resume.findById(interview.resumeId) : null;
      const job = interview.jobId ? await JobDescription.findById(interview.jobId) : null;
      const previousAnswers = await Answer.find({ interviewId: interview._id }).sort({ timestamp: 1 });
      const previousQuestions = await Question.find({ interviewId: interview._id }).sort({ questionIndex: 1 });

      let nextQData;
      // If evaluation recommended a follow-up and follow-up was possible
      if (evaluation.recommendedNextAction === 'ask_followup' && currentQ.followUpPossible) {
        nextQData = await aiService.generateFollowup({
          originalQuestion: currentQ.question,
          topic: currentQ.topic,
          currentDifficulty: nextDifficulty,
          candidateAnswer: transcript,
          evaluation,
          candidateClaims: interview.memory.candidateClaims,
          targetRole: interview.role
        });
      } else {
        nextQData = await aiService.generateQuestion({
          resumeAnalysis: resume ? resume.parsedData : {},
          jobAnalysis: job ? job.parsedData : {},
          targetRole: interview.role,
          interviewType: interview.type,
          currentDifficulty: nextDifficulty,
          currentSection: interview.currentSection,
          questionNumber: nextQuestionIndex + 1,
          totalQuestions: interview.totalQuestions,
          previousQuestions: previousQuestions.map(q => q.question),
          previousAnswers: previousAnswers.map(a => ({
            questionText: a.questionText,
            transcript: a.transcript,
            score: a.score,
            topic: a.topic
          })),
          topicsDiscussed: interview.memory.topicsDiscussed,
          weakAreas: interview.memory.weakAreas,
          strongAreas: interview.memory.strongAreas,
          candidateClaims: interview.memory.candidateClaims,
          resumeFactsMentioned: interview.memory.resumeFactsMentioned,
          remainingMinutes: Math.max(5, interview.duration - Math.round(nextQuestionIndex * 3))
        });
      }

      const nextQ = new Question({
        interviewId: interview._id,
        questionIndex: nextQuestionIndex,
        question: nextQData.question,
        topic: nextQData.topic,
        category: nextQData.category,
        difficulty: nextQData.difficulty,
        expectedConcepts: nextQData.expectedConcepts,
        followUpPossible: nextQData.followUpPossible,
        isResumeSpecific: nextQData.isResumeSpecific,
        contextRationale: nextQData.contextRationale
      });
      await nextQ.save();

      interview.currentQuestion = nextQ._id;
      interview.currentQuestionIndex = nextQuestionIndex;
      interview.status = INTERVIEW_STATUS.WAITING_FOR_ANSWER;
      await interview.save();

      logger.info('NEXT_QUESTION_SELECTED', {
        interviewId: interview._id,
        nextQuestionId: nextQ._id,
        difficulty: nextDifficulty,
        questionNumber: nextQuestionIndex + 1
      });

      return res.json({
        isFinished: false,
        lastEvaluation: evaluation,
        nextQuestion: nextQ,
        currentDifficulty: nextDifficulty,
        currentSection: interview.currentSection,
        currentQuestionIndex: nextQuestionIndex,
        totalQuestions: interview.totalQuestions
      });
    } catch (err) {
      logger.error('SUBMIT_ANSWER_ERROR', err);
      return res.status(500).json({ message: 'Failed to process answer.', error: err.message });
    }
  },

  finishInterview: async (req, res) => {
    try {
      const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id });
      if (!interview) {
        return res.status(404).json({ message: 'Interview session not found.' });
      }

      if (interview.status === INTERVIEW_STATUS.REPORT_GENERATED) {
        const existingEval = await Evaluation.findOne({ interviewId: interview._id });
        return res.json({ message: 'Interview already finalized', finalReport: existingEval });
      }

      interview.status = INTERVIEW_STATUS.COMPLETED;
      interview.completedAt = new Date();
      await interview.save();

      const finalReport = await interviewController._generateFinalReport(interview);
      return res.json({
        message: 'Interview concluded successfully',
        finalReport
      });
    } catch (err) {
      logger.error('FINISH_INTERVIEW_ERROR', err);
      return res.status(500).json({ message: 'Failed to finish interview.', error: err.message });
    }
  },

  _generateFinalReport: async (interview) => {
    const answers = await Answer.find({ interviewId: interview._id }).sort({ timestamp: 1 });
    const resume = interview.resumeId ? await Resume.findById(interview.resumeId) : null;
    const job = interview.jobId ? await JobDescription.findById(interview.jobId) : null;

    const reportData = await aiService.generateReport({
      interviewId: interview._id.toString(),
      targetRole: interview.role,
      interviewType: interview.type,
      durationMinutes: interview.duration,
      answers: answers.map(a => ({
        question: a.questionText,
        topic: a.topic,
        score: a.score,
        evaluation: a.evaluation
      })),
      resumeData: resume ? resume.parsedData : {},
      jobData: job ? job.parsedData : {},
      memory: interview.memory
    });

    let evalDoc = await Evaluation.findOne({ interviewId: interview._id });
    if (!evalDoc) {
      evalDoc = new Evaluation({
        interviewId: interview._id,
        userId: interview.userId,
        overall: reportData.overallScore,
        technical: reportData.technical,
        problemSolving: reportData.problemSolving,
        communication: reportData.communication,
        confidence: reportData.confidence,
        projectKnowledge: reportData.projectKnowledge,
        behavioralPerformance: reportData.behavioralPerformance,
        jobRelevance: reportData.jobRelevance,
        hiringAssessment: reportData.hiringAssessment,
        strengths: reportData.strengths,
        weaknesses: reportData.weaknesses,
        missedConcepts: reportData.missedConcepts,
        recommendedTopics: reportData.recommendedTopics,
        studyPlan: reportData.studyPlan,
        summary: reportData.summary
      });
      await evalDoc.save();
    }

    interview.score = reportData.overallScore;
    interview.status = INTERVIEW_STATUS.REPORT_GENERATED;
    await interview.save();

    // Record in PerformanceHistory
    await PerformanceHistory.create({
      userId: interview.userId,
      interviewId: interview._id,
      date: new Date(),
      score: reportData.overallScore,
      type: interview.type,
      difficulty: interview.difficulty,
      role: interview.role
    });

    logger.info('REPORT_GENERATED', { interviewId: interview._id, overallScore: reportData.overallScore });
    return evalDoc;
  },

  getInterview: async (req, res) => {
    try {
      const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id })
        .populate('currentQuestion')
        .populate('resumeId')
        .populate('jobId');

      if (!interview) {
        return res.status(404).json({ message: 'Interview not found.' });
      }

      const answers = await Answer.find({ interviewId: interview._id }).sort({ timestamp: 1 });
      const questions = await Question.find({ interviewId: interview._id }).sort({ questionIndex: 1 });

      return res.json({
        interview,
        currentQuestion: interview.currentQuestion,
        answers,
        questions
      });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to retrieve interview.', error: err.message });
    }
  },

  getResults: async (req, res) => {
    try {
      const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id });
      if (!interview) {
        return res.status(404).json({ message: 'Interview not found.' });
      }

      const evaluation = await Evaluation.findOne({ interviewId: interview._id });
      const answers = await Answer.find({ interviewId: interview._id }).sort({ timestamp: 1 });
      const questions = await Question.find({ interviewId: interview._id }).sort({ questionIndex: 1 });

      return res.json({
        interview,
        evaluation,
        answers,
        questions
      });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to retrieve results.', error: err.message });
    }
  },

  getHistory: async (req, res) => {
    try {
      const interviews = await Interview.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .populate('resumeId')
        .populate('jobId');

      return res.json({ interviews });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to retrieve history.', error: err.message });
    }
  },

  getDashboard: async (req, res) => {
    try {
      const history = await PerformanceHistory.find({ userId: req.user._id }).sort({ date: 1 });
      const interviews = await Interview.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5);
      const evaluations = await Evaluation.find({ userId: req.user._id }).sort({ createdAt: -1 });

      const interviewCount = history.length;
      let averageScore = 0;
      let bestScore = 0;
      let technicalAvg = 0;
      let commAvg = 0;
      let probAvg = 0;

      if (interviewCount > 0) {
        const scores = history.map(h => h.score);
        averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / interviewCount);
        bestScore = Math.round(Math.max(...scores));
      }

      if (evaluations.length > 0) {
        technicalAvg = Math.round(evaluations.reduce((sum, e) => sum + (e.technical || 0), 0) / evaluations.length);
        commAvg = Math.round(evaluations.reduce((sum, e) => sum + (e.communication || 0), 0) / evaluations.length);
        probAvg = Math.round(evaluations.reduce((sum, e) => sum + (e.problemSolving || 0), 0) / evaluations.length);
      }

      // Collect topic aggregates
      const answers = await Answer.find({
        interviewId: { $in: interviews.map(i => i._id) }
      });

      const topicMap = {};
      answers.forEach(a => {
        if (!topicMap[a.topic]) topicMap[a.topic] = [];
        topicMap[a.topic].push(a.score);
      });

      const topicStats = Object.keys(topicMap).map(t => ({
        topic: t,
        avg: Math.round(topicMap[t].reduce((a, b) => a + b, 0) / topicMap[t].length)
      })).sort((a, b) => b.avg - a.avg);

      const strongestTopics = topicStats.slice(0, 3).map(t => t.topic);
      const weakestTopics = topicStats.slice(-3).reverse().map(t => t.topic);

      return res.json({
        metrics: {
          interviewCount,
          averageScore,
          bestScore,
          technicalScore: technicalAvg || averageScore,
          communicationScore: commAvg || averageScore,
          problemSolvingScore: probAvg || averageScore
        },
        weakestTopics: weakestTopics.length ? weakestTopics : ['System Design', 'Concurrency'],
        strongestTopics: strongestTopics.length ? strongestTopics : ['Programming', 'REST APIs'],
        performanceTrend: history.map((h, idx) => ({
          label: `Interview ${idx + 1}`,
          score: h.score,
          date: h.date,
          role: h.role
        })),
        recentInterviews: interviews
      });
    } catch (err) {
      logger.error('DASHBOARD_ERROR', err);
      return res.status(500).json({ message: 'Failed to retrieve dashboard metrics.', error: err.message });
    }
  }
};

module.exports = interviewController;
