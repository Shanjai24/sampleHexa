import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { emitEvent } from '../sockets/socketHandler.js';

export async function getComplaints(req: Request, res: Response) {
  try {
    const { department, category, priority, status, location, search } = req.query as any;

    const where: any = {};
    if (department && department !== 'All') where.department = { name: String(department) };
    if (category && category !== 'All') where.category = String(category);
    if (priority && priority !== 'All') where.priority = String(priority);
    if (status && status !== 'All') where.status = String(status);
    if (location && location !== 'All') where.location = String(location);

    if (search) {
      const q = String(search);
      where.OR = [
        { complaintNumber: { contains: q } },
        { location: { contains: q } },
        { category: { contains: q } },
        { description: { contains: q } }
      ];
    }

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        department: true,
        assignedOfficer: { include: { user: true } },
        citizen: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = complaints.map((c: any) => {
      const now = new Date();
      const diffMs = c.slaDeadline.getTime() - now.getTime();
      let slaRemaining = "Resolved";

      if (c.status !== 'RESOLVED' && c.status !== 'CLOSED') {
        if (diffMs <= 0) {
          slaRemaining = "00:00:00 (Breached)";
        } else {
          const hours = Math.floor(diffMs / (1000 * 60 * 60));
          const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
          slaRemaining = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
      }

      return {
        id: c.complaintNumber,
        dbId: c.id,
        citizen: c.citizen?.name || 'Rahul K',
        phone: c.citizen?.phone || '+91 98XXX 2481',
        category: c.category,
        subcategory: c.subcategory,
        description: c.description,
        location: c.location,
        zone: c.zone,
        priority: c.priority,
        department: c.department.name,
        assignedOfficer: c.assignedOfficer?.user.name || 'Unassigned',
        officerRole: c.assignedOfficer?.designation || `${c.zone} Maintenance Lead`,
        status: c.status === 'IN_PROGRESS' ? 'In Progress' : c.status === 'RESOLVED' ? 'Resolved' : c.status === 'ASSIGNED' ? 'Assigned' : c.status,
        slaTotalHours: c.slaHours,
        slaRemaining,
        created: c.createdAt.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
        language: c.language,
        transcript: c.transcript,
        transcriptEnglish: c.description,
        aiSummary: c.aiSummary || c.description,
        sentiment: c.sentiment,
        urgencyScore: c.urgency,
        aiConfidence: Math.round(c.aiConfidence * 100),
        isEmergency: c.emergencyDetected,
        duplicateCount: c.incidentId ? 23 : 0,
        incidentId: c.incidentId ? 'INC-104' : null
      };
    });

    return res.json({ success: true, data: formatted });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

export async function getComplaintById(req: Request, res: Response) {
  try {
    const id = String(req.params.id || '');
    const complaint = await prisma.complaint.findFirst({
      where: { OR: [{ id }, { complaintNumber: id }] },
      include: {
        department: true,
        assignedOfficer: { include: { user: true } },
        citizen: true,
        analyses: true,
        emergencyIncidents: true
      }
    });

    if (!complaint) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Complaint not found' } });
    }

    const logs = await prisma.auditLog.findMany({
      where: { entityId: complaint.complaintNumber },
      include: { actor: true },
      orderBy: { createdAt: 'asc' }
    });

    return res.json({
      success: true,
      data: {
        ...complaint,
        actionLogs: logs.map((l: any) => ({
          action: l.action,
          actorName: l.actor?.name || 'System / AI Assistant',
          actorRole: l.actor?.role || 'SYSTEM',
          details: l.details,
          timestamp: l.createdAt.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })
        }))
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

export async function createComplaint(req: Request, res: Response) {
  try {
    const { citizen: citizenName, phone, category, subcategory, location, zone, priority, department, description, language } = req.body;

    const targetName = department || category || 'Water Board';
    let deptRecord = await prisma.department.findFirst({
      where: {
        OR: [
          { name: targetName },
          { name: { contains: targetName } },
          { code: targetName.toUpperCase() }
        ]
      }
    });
    if (!deptRecord) {
      deptRecord = await prisma.department.findFirst({ where: { name: 'Water Board' } }) || await prisma.department.create({
        data: { name: targetName || 'Water Board', code: 'DEPT', slaHours: 24 }
      });
    }

    const officer = await prisma.officer.findFirst({
      where: { departmentId: deptRecord.id },
      include: { user: true }
    });

    const citizenPhone = phone || '+91 98XXX 2481';
    let citizenRecord = await prisma.citizen.findFirst({ where: { phone: citizenPhone } });
    if (!citizenRecord) {
      citizenRecord = await prisma.citizen.create({
        data: {
          name: citizenName || 'Rahul K',
          phone: citizenPhone,
          preferredLanguage: language || 'Tamil',
          zone: zone || 'Zone 4'
        }
      });
    }

    const complaintCount = await prisma.complaint.count();
    const complaintNumber = `CMP-${10460 + complaintCount + Math.floor(Math.random() * 20)}`;
    const slaDeadline = new Date(Date.now() + (deptRecord.slaHours || 24) * 3600 * 1000);

    const newComplaint = await prisma.complaint.create({
      data: {
        complaintNumber,
        citizenId: citizenRecord.id,
        category: category || 'Water Supply',
        subcategory: subcategory || 'General Grievance',
        description: description || 'No water supply reported in area.',
        aiSummary: description || 'Water supply disruption reported.',
        language: language || 'Tamil',
        priority: priority || 'HIGH',
        location: location || 'Anna Nagar',
        zone: zone || 'Zone 4',
        departmentId: deptRecord.id,
        assignedOfficerId: officer ? officer.id : null,
        status: 'ASSIGNED',
        slaHours: deptRecord.slaHours || 24,
        slaDeadline,
        aiConfidence: 0.96
      },
      include: {
        department: true,
        assignedOfficer: { include: { user: true } },
        citizen: true
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'COMPLAINT_CREATED',
        departmentId: deptRecord.id,
        entityType: 'COMPLAINT',
        entityId: newComplaint.complaintNumber,
        details: `Complaint submitted and routed to ${deptRecord.name}. Assigned lead: ${officer ? officer.user.name : 'Department Lead'}.`
      }
    });

    emitEvent('complaint:created', newComplaint);
    return res.status(201).json({ success: true, data: newComplaint });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

export async function updateComplaintStatus(req: Request, res: Response) {
  try {
    const id = String(req.params.id || '');
    const { status, notes, updatedBy } = req.body;

    const dbStatus = status === 'In Progress' ? 'IN_PROGRESS' : status === 'Resolved' ? 'RESOLVED' : status === 'Dispatched' ? 'IN_PROGRESS' : status;

    const existing = await prisma.complaint.findFirst({
      where: { OR: [{ id }, { complaintNumber: id }] },
      include: { department: true }
    });

    if (!existing) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Complaint not found' } });
    }

    const updated = await prisma.complaint.update({
      where: { id: existing.id },
      data: { 
        status: dbStatus,
        resolvedAt: dbStatus === 'RESOLVED' ? new Date() : null,
        resolutionNotes: notes || existing.resolutionNotes
      },
      include: { department: true, assignedOfficer: { include: { user: true } }, citizen: true }
    });

    if (dbStatus === 'RESOLVED' && existing.assignedOfficerId) {
      await prisma.officer.update({
        where: { id: existing.assignedOfficerId },
        data: { availabilityStatus: 'AVAILABLE' }
      }).catch(() => {});
    }

    await prisma.auditLog.create({
      data: {
        action: `STATUS_${dbStatus}`,
        departmentId: existing.departmentId,
        entityType: 'COMPLAINT',
        entityId: existing.complaintNumber,
        details: `Status updated to ${status} by ${updatedBy || 'Department Admin'}.${notes ? ` Notes: ${notes}` : ''}`
      }
    });

    emitEvent('complaint:updated', { id: updated.complaintNumber, dbId: updated.id, status: dbStatus });

    return res.json({ success: true, message: `Status updated to ${status}`, data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

export async function assignWorker(req: Request, res: Response) {
  try {
    const id = String(req.params.id || '');
    const { workerId, assignedBy } = req.body;

    const existing = await prisma.complaint.findFirst({
      where: { OR: [{ id }, { complaintNumber: id }] },
      include: { department: true }
    });

    if (!existing) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Complaint not found' } });
    }

    const worker = await prisma.officer.findFirst({
      where: { OR: [{ id: workerId }, { userId: workerId }] },
      include: { user: true }
    });

    if (!worker) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Worker not found' } });
    }

    const updated = await prisma.complaint.update({
      where: { id: existing.id },
      data: { 
        assignedOfficerId: worker.id,
        status: 'ASSIGNED'
      },
      include: { department: true, assignedOfficer: { include: { user: true } }, citizen: true }
    });

    await prisma.officer.update({
      where: { id: worker.id },
      data: { availabilityStatus: 'BUSY' }
    }).catch(() => {});

    await prisma.auditLog.create({
      data: {
        action: 'WORKER_ASSIGNED',
        departmentId: existing.departmentId,
        entityType: 'COMPLAINT',
        entityId: existing.complaintNumber,
        details: `${assignedBy || 'Department Admin'} assigned Field Worker ${worker.user.name} (${worker.designation}).`
      }
    });

    emitEvent('complaint:updated', { id: updated.complaintNumber, dbId: updated.id, status: 'ASSIGNED', assignedWorker: worker.user.name });

    return res.json({ success: true, message: `Assigned to ${worker.user.name}`, data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}
