import { aiAssistantService } from '../services/aiAssistantService.js';

export const chatWithAssistant = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message or food request for the assistant.',
      });
    }

    const studentName = req.student?.name?.split(' ')[0] || 'friend';
    const result = await aiAssistantService.processQuery({
      message: String(message).trim(),
      studentName,
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
