const { z } = require('zod');
const { STATUSES, PRIORITIES } = require('../models/Issue');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

const labels = z
  .array(z.string().trim().min(1).max(20))
  .max(5, 'At most 5 labels')
  .optional();

const register = z
  .object({
    name: z.string().trim().min(2).max(60),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  })
  .strict();

const login = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1),
  })
  .strict();

const createIssue = z
  .object({
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().max(2000).optional(),
    priority: z.enum(PRIORITIES).optional(),
    labels,
  })
  .strict();

// Status is deliberately NOT editable here; it goes through the workflow endpoint.
const updateIssue = createIssue
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

const updateStatus = z.object({ status: z.enum(STATUSES) }).strict();

const listQuery = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const idParam = z.object({ id: objectId });

module.exports = { register, login, createIssue, updateIssue, updateStatus, listQuery, idParam };
