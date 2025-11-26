import Joi from "joi";

export const createTaskValidation = Joi.object({
  title: Joi.string().trim().min(1).max(255).required(),
  description: Joi.string().trim().min(1).max(2000).required(),
  status: Joi.string().valid("Pending", "working", "Completed", "Failed").optional(),
  dueDate: Joi.date().optional().allow(null),
});

export const updateTaskValidation = Joi.object({
  title: Joi.string().trim().min(1).max(255).optional(),
  description: Joi.string().trim().min(1).max(2000).optional(),
  status: Joi.string().valid("Pending", "working", "Completed", "Failed").optional(),
  dueDate: Joi.date().optional().allow(null),
});
