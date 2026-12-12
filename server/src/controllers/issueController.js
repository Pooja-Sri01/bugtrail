const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const AppError = require('../utils/AppError');

const { TRANSITIONS } = Issue;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Every query is scoped to the logged-in user, so other users' issues look like they do not exist (404).
async function findOwned(id, userId) {
  const issue = await Issue.findOne({ _id: id, createdBy: userId });
  if (!issue) throw new AppError('Issue not found', 404);
  return issue;
}

exports.list = async (req, res, next) => {
  try {
    const { status, priority, q, page, limit } = req.validatedQuery;
    const filter = { createdBy: req.user.id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };

    const [data, total] = await Promise.all([
      Issue.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Issue.countDocuments(filter),
    ]);
    res.json({ data, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
};

exports.stats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const [byStatus, byPriority] = await Promise.all([
      Issue.aggregate([{ $match: { createdBy: userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Issue.aggregate([{ $match: { createdBy: userId } }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    ]);
    const toMap = (rows, keys) =>
      keys.reduce((acc, k) => ({ ...acc, [k]: rows.find((r) => r._id === k)?.count || 0 }), {});
    const status = toMap(byStatus, Issue.STATUSES);
    const priority = toMap(byPriority, Issue.PRIORITIES);
    res.json({ total: Object.values(status).reduce((a, b) => a + b, 0), status, priority });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const issue = await Issue.create({
      ...req.body,
      createdBy: req.user.id,
      history: [{ to: 'open' }],
    });
    res.status(201).json(issue);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    res.json(await findOwned(req.params.id, req.user.id));
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const issue = await findOwned(req.params.id, req.user.id);
    Object.assign(issue, req.body);
    await issue.save();
    res.json(issue);
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const issue = await findOwned(req.params.id, req.user.id);
    const next_ = req.body.status;
    if (!TRANSITIONS[issue.status].includes(next_)) {
      throw new AppError(
        `Cannot move an issue from "${issue.status}" to "${next_}"`,
        409,
        { allowed: TRANSITIONS[issue.status] }
      );
    }
    issue.history.push({ from: issue.status, to: next_ });
    issue.status = next_;
    await issue.save();
    res.json(issue);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const issue = await findOwned(req.params.id, req.user.id);
    await issue.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
