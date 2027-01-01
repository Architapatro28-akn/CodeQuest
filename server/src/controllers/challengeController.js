import { findChallengeDetail, listPublishedChallenges } from '../models/challengeModel.js';
import { recordChallengeSubmission } from '../services/challengeService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getChallenges = asyncHandler(async (req, res) => {
  const { search = '', difficulty = '', language = '', status = '' } = req.query;
  const userId = req.user?.id || null;

  const challenges = await listPublishedChallenges({
    search,
    difficulty,
    language,
    status,
    userId,
  });

  res.status(200).json({
    success: true,
    data: { challenges },
  });
});

export const getChallengeByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const userId = req.user?.id || null;

  const challenge = await findChallengeDetail(idOrSlug, userId);
  if (!challenge) {
    throw new ApiError(404, 'Challenge not found.');
  }

  res.status(200).json({
    success: true,
    data: { challenge },
  });
});

export const submitChallenge = asyncHandler(async (req, res) => {
  const challengeId = Number(req.params.id);
  const { submittedCode, testsPassed } = req.body;

  const result = await recordChallengeSubmission({
    userId: req.user.id,
    challengeId,
    submittedCode,
    testsPassed,
  });

  let message = `${result.testsPassed}/${result.testsTotal} tests passed. Keep going!`;
  if (result.status === 'passed') {
    message = result.alreadySolved
      ? 'All tests passed! Submission recorded (XP already earned).'
      : `Challenge solved! +${result.xpAwarded} XP earned.`;
  }

  res.status(201).json({
    success: true,
    message,
    data: result,
  });
});
