import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

export async function getDepartments(req: Request, res: Response) {
  try {
    const departments = await prisma.department.findMany({
      include: {
        officers: { include: { user: true } },
        complaints: true,
        users: { where: { role: 'DEPT_ADMIN' } }
      }
    });

    const formatted = departments.map((d: any) => {
      const activeComplaints = d.complaints.filter((c: any) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length;
      const totalComplaints = d.complaints.length;
      const resolvedComplaints = d.complaints.filter((c: any) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
      const slaCompliance = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 95;
      const adminUser = d.users[0];

      return {
        id: d.id,
        name: d.name,
        code: d.code,
        description: d.description,
        slaHours: d.slaHours,
        contactNumber: d.contactNumber,
        active: d.active,
        adminName: adminUser ? adminUser.name : `${d.name} Admin`,
        adminEmail: adminUser ? adminUser.email : `admin.${d.code.toLowerCase()}@civicsense.gov.in`,
        officerCount: d.officers.length,
        activeComplaints,
        slaCompliance: `${slaCompliance}%`,
        officers: d.officers.map((o: any) => ({
          id: o.id,
          name: o.user.name,
          designation: o.designation,
          zone: o.zone,
          status: o.availabilityStatus
        }))
      };
    });

    return res.json({ success: true, data: formatted });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

export async function getDepartmentDashboard(req: Request, res: Response) {
  try {
    const id = String(req.params.id || '');

    const department = await prisma.department.findFirst({
      where: { OR: [{ id }, { code: id.toUpperCase() }, { name: { contains: id } }] },
      include: {
        officers: { include: { user: true, assignedComplaints: true } },
        users: { where: { role: 'DEPT_ADMIN' } }
      }
    });

    if (!department) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Department not found' } });
    }

    const complaints = await prisma.complaint.findMany({
      where: { departmentId: department.id },
      include: {
        assignedOfficer: { include: { user: true } },
        citizen: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const auditLogs = await prisma.auditLog.findMany({
      where: { departmentId: department.id },
      include: { actor: true },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    const now = new Date();
    const totalComplaints = complaints.length;
    const resolved = complaints.filter((c: any) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
    const pending = complaints.filter((c: any) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length;
    const slaBreached = complaints.filter((c: any) => c.status !== 'RESOLVED' && c.status !== 'CLOSED' && c.slaDeadline < now).length;
    const emergencyCount = complaints.filter((c: any) => c.emergencyDetected || c.priority === 'CRITICAL').length;

    const formattedComplaints = complaints.map((c: any) => {
      const diffMs = c.slaDeadline.getTime() - now.getTime();
      let slaRemaining = "Resolved";

      if (c.status !== 'RESOLVED' && c.status !== 'CLOSED') {
        if (diffMs <= 0) {
          slaRemaining = "00:00:00 (Breached)";
        } else {
          const hours = Math.floor(diffMs / (1000 * 60 * 60));
          const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
          slaRemaining = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`;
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
        department: department.name,
        assignedWorker: c.assignedOfficer?.user.name || 'Unassigned',
        assignedWorkerId: c.assignedOfficerId,
        status: c.status === 'IN_PROGRESS' ? 'In Progress' : c.status === 'RESOLVED' ? 'Resolved' : c.status,
        slaRemaining,
        created: c.createdAt.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
        aiConfidence: Math.round(c.aiConfidence * 100),
        isEmergency: c.emergencyDetected
      };
    });

    const formattedWorkers = department.officers.map((o: any) => {
      const activeTasks = o.assignedComplaints.filter((c: any) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
      const completedTasks = o.assignedComplaints.filter((c: any) => c.status === 'RESOLVED' || c.status === 'CLOSED');
      return {
        id: o.id,
        userId: o.userId,
        name: o.user.name,
        email: o.user.email,
        phone: o.user.phone || '+91 98400 11223',
        designation: o.designation,
        zone: o.zone,
        status: o.availabilityStatus,
        activeComplaintsCount: activeTasks.length,
        completedTasksCount: completedTasks.length,
        performanceScore: o.performanceScore,
        activeTasks: activeTasks.map((c: any) => ({ id: c.complaintNumber, category: c.category, location: c.location, status: c.status })),
        completedTasks: completedTasks.map((c: any) => ({ id: c.complaintNumber, category: c.category, location: c.location, resolvedAt: c.resolvedAt || c.updatedAt }))
      };
    });

    const formattedLogs = auditLogs.map((l: any) => ({
      id: l.id,
      action: l.action,
      actorName: l.actor?.name || 'Department Admin / AI System',
      actorRole: l.actor?.role || 'DEPT_ADMIN',
      entityId: l.entityId,
      details: l.details,
      timestamp: l.createdAt.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })
    }));

    const adminUser = department.users[0];

    return res.json({
      success: true,
      data: {
        department: {
          id: department.id,
          name: department.name,
          code: department.code,
          description: department.description,
          slaHours: department.slaHours,
          contactNumber: department.contactNumber,
          adminName: adminUser ? adminUser.name : `${department.name} Admin`,
          adminEmail: adminUser ? adminUser.email : `admin.${department.code.toLowerCase()}@civicsense.gov.in`
        },
        kpi: {
          totalComplaints,
          resolved,
          pending,
          slaBreached,
          emergencyCount,
          workerCount: department.officers.length
        },
        complaints: formattedComplaints,
        workers: formattedWorkers,
        actionLogs: formattedLogs
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

export async function createDepartment(req: Request, res: Response) {
  try {
    const { name, code, description, slaHours, contactNumber } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Name and Code are required' } });
    }

    const dept = await prisma.department.create({
      data: {
        name,
        code: code.toUpperCase(),
        description,
        slaHours: Number(slaHours) || 24,
        contactNumber
      }
    });

    return res.status(201).json({ success: true, data: dept });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

