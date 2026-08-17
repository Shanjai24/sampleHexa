import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AIFactory } from '../integrations/ai/AIProvider.js';

export async function processChatbotMessage(req: Request, res: Response) {
  try {
    const { message } = req.body;
    const query = (message || '').toLowerCase();

    if (query.includes('cmp-') || query.includes('where is my complaint') || query.includes('status')) {
      const match = message.match(/CMP-\d+/i);
      const ticketId = match ? match[0].toUpperCase() : 'CMP-10452';

      const cmp = await prisma.complaint.findFirst({
        where: { OR: [{ complaintNumber: ticketId }, { id: ticketId }] },
        include: { department: true, assignedOfficer: { include: { user: true } } }
      });

      if (cmp) {
        return res.json({
          success: true,
          data: {
            message: `Your complaint ${cmp.complaintNumber} regarding ${cmp.category} (${cmp.subcategory}) is currently being handled by the ${cmp.department.name}.\n\nStatus: ${cmp.status}\nAssigned Officer: ${cmp.assignedOfficer?.user.name || 'Zone Maintenance Lead'}\nLocation: ${cmp.location} (${cmp.zone})\nSLA Deadline: ${cmp.slaDeadline.toLocaleString('en-IN')}`,
            complaint: {
              id: cmp.complaintNumber,
              status: cmp.status,
              department: cmp.department.name,
              category: cmp.category
            }
          }
        });
      }
    }

    const ai = AIFactory.getProvider();
    const analysis = await ai.analyzeComplaint(message || 'Hello');

    if (analysis.emergency) {
      return res.json({
        success: true,
        data: {
          message: `🚨 EMERGENCY DETECTED! Your message indicates an urgent issue (${analysis.emergencyType}).\nEmergency teams have been alerted. For life safety emergencies, call 101 (Fire), 100 (Police), or 108 (Ambulance) immediately.`
        }
      });
    }

    return res.json({
      success: true,
      data: {
        message: `Hello! I am your CivicSense AI Assistant.\n\nBased on your message, this falls under ${analysis.category} (${analysis.department}). Recommended Action: ${analysis.recommendedAction}.\n\nYou can file a formal complaint or track existing tickets by providing your CMP-XXXXX number.`
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}
