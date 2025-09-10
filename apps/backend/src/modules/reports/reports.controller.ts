import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../../middleware/auth';
import { Parser } from 'json2csv';
import PDFDocument from 'pdfkit';
import { format } from 'date-fns';

const prisma = new PrismaClient();

// Helper function to format duration
const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};

// Helper function to format date
const formatDate = (date: Date): string => {
  return format(date, 'yyyy-MM-dd HH:mm:ss');
};

export const reportsController = {
  // Export tasks as CSV
  exportCSV: async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;

      // Get all tasks with time entries for the user
      const tasks = await prisma.task.findMany({
        where: { userId },
        include: {
          category: {
            select: {
              name: true,
              color: true
            }
          },
          timeEntries: {
            where: {
              endTime: { not: null },
              duration: { not: null }
            },
            orderBy: {
              startTime: 'desc'
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      // Flatten data for CSV export
      const csvData: any[] = [];
      
      tasks.forEach(task => {
        if (task.timeEntries.length > 0) {
          // Create a row for each time entry
          task.timeEntries.forEach(entry => {
            csvData.push({
              'Task Title': task.title,
              'Task Description': task.description || '',
              'Category': task.category?.name || 'Uncategorized',
              'Category Color': task.category?.color || '',
              'Start Time': formatDate(new Date(entry.startTime)),
              'End Time': entry.endTime ? formatDate(new Date(entry.endTime)) : '',
              'Duration (minutes)': entry.duration || 0,
              'Duration (formatted)': formatDuration(entry.duration || 0),
              'Task Created': formatDate(new Date(task.createdAt)),
              'Task Total Duration': formatDuration(task.totalDuration)
            });
          });
        } else {
          // Include tasks without time entries
          csvData.push({
            'Task Title': task.title,
            'Task Description': task.description || '',
            'Category': task.category?.name || 'Uncategorized',
            'Category Color': task.category?.color || '',
            'Start Time': '',
            'End Time': '',
            'Duration (minutes)': 0,
            'Duration (formatted)': '0m',
            'Task Created': formatDate(new Date(task.createdAt)),
            'Task Total Duration': formatDuration(task.totalDuration)
          });
        }
      });

      // Convert to CSV
      const fields = [
        'Task Title',
        'Task Description', 
        'Category',
        'Category Color',
        'Start Time',
        'End Time',
        'Duration (minutes)',
        'Duration (formatted)',
        'Task Created',
        'Task Total Duration'
      ];

      const json2csvParser = new Parser({ fields });
      const csv = json2csvParser.parse(csvData);

      // Generate filename with current date
      const timestamp = format(new Date(), 'yyyy-MM-dd');
      const filename = `time-tracker-export-${timestamp}.csv`;

      // Set headers for file download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      
      res.send(csv);
    } catch (error) {
      console.error('CSV export error:', error);
      res.status(500).json({ message: 'Failed to export CSV' });
    }
  },

  // Export report as PDF
  exportPDF: async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7)); // Start of week (Monday)
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Get user information
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true }
      });

      // Get time entries with task and category data
      const timeEntries = await prisma.timeEntry.findMany({
        where: {
          task: { userId },
          endTime: { not: null },
          duration: { not: null }
        },
        include: {
          task: {
            include: {
              category: true
            }
          }
        },
        orderBy: { startTime: 'desc' }
      });

      // Calculate summary statistics
      const totalToday = timeEntries
        .filter(entry => new Date(entry.startTime) >= today)
        .reduce((sum, entry) => sum + (entry.duration || 0), 0);

      const totalThisWeek = timeEntries
        .filter(entry => new Date(entry.startTime) >= weekStart)
        .reduce((sum, entry) => sum + (entry.duration || 0), 0);

      const totalThisMonth = timeEntries
        .filter(entry => new Date(entry.startTime) >= monthStart)
        .reduce((sum, entry) => sum + (entry.duration || 0), 0);

      // Category breakdown
      const categoryMap = new Map<string, { totalTime: number; color: string }>();
      
      timeEntries.forEach(entry => {
        const categoryName = entry.task.category?.name || 'Uncategorized';
        const color = entry.task.category?.color || '#6B7280';
        const duration = entry.duration || 0;
        
        if (categoryMap.has(categoryName)) {
          categoryMap.get(categoryName)!.totalTime += duration;
        } else {
          categoryMap.set(categoryName, { totalTime: duration, color });
        }
      });

      const categoryBreakdown = Array.from(categoryMap.entries())
        .map(([name, data]) => ({ name, ...data }))
        .filter(cat => cat.totalTime > 0)
        .sort((a, b) => b.totalTime - a.totalTime);

      // Top tasks
      const taskMap = new Map<string, { totalTime: number; title: string }>();
      
      timeEntries.forEach(entry => {
        const taskId = entry.task.id;
        const duration = entry.duration || 0;
        
        if (taskMap.has(taskId)) {
          taskMap.get(taskId)!.totalTime += duration;
        } else {
          taskMap.set(taskId, {
            totalTime: duration,
            title: entry.task.title
          });
        }
      });

      const topTasks = Array.from(taskMap.entries())
        .map(([taskId, data]) => data)
        .sort((a, b) => b.totalTime - a.totalTime)
        .slice(0, 3);

      // Create PDF document
      const doc = new PDFDocument({ margin: 50 });
      
      // Generate filename
      const timestamp = format(new Date(), 'yyyy-MM-dd');
      const filename = `time-tracker-report-${timestamp}.pdf`;

      // Set headers for file download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      // Pipe PDF to response
      doc.pipe(res);

      // Title and header
      doc.fontSize(24).font('Helvetica-Bold')
         .text('Time Tracker Report', { align: 'center' });
      
      doc.fontSize(12).font('Helvetica')
         .text(`Generated on: ${format(now, 'MMMM dd, yyyy')}`, { align: 'center' })
         .text(`User: ${user?.name} (${user?.email})`, { align: 'center' })
         .moveDown(2);

      // Summary Statistics
      doc.fontSize(18).font('Helvetica-Bold')
         .text('Summary Statistics')
         .moveDown(0.5);

      doc.fontSize(12).font('Helvetica')
         .text(`Today: ${formatDuration(totalToday)}`)
         .text(`This Week: ${formatDuration(totalThisWeek)}`)
         .text(`This Month: ${formatDuration(totalThisMonth)}`)
         .moveDown(1.5);

      // Category Breakdown
      if (categoryBreakdown.length > 0) {
        doc.fontSize(18).font('Helvetica-Bold')
           .text('Time by Category')
           .moveDown(0.5);

        categoryBreakdown.forEach((category, index) => {
          const percentage = totalThisMonth > 0 
            ? ((category.totalTime / totalThisMonth) * 100).toFixed(1)
            : '0.0';
          
          doc.fontSize(12).font('Helvetica')
             .fillColor(category.color)
             .circle(doc.x, doc.y + 6, 4)
             .fill()
             .fillColor('black')
             .text(`  ${category.name}: ${formatDuration(category.totalTime)} (${percentage}%)`, doc.x + 15, doc.y);
        });
        
        doc.moveDown(1.5);
      }

      // Top Tasks
      if (topTasks.length > 0) {
        doc.fontSize(18).font('Helvetica-Bold')
           .text('Top Tasks')
           .moveDown(0.5);

        topTasks.forEach((task, index) => {
          const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
          doc.fontSize(12).font('Helvetica')
             .text(`${medal} ${task.title}: ${formatDuration(task.totalTime)}`);
        });
        
        doc.moveDown(1.5);
      }

      // Recent Activity Summary
      const recentEntries = timeEntries.slice(0, 10);
      if (recentEntries.length > 0) {
        doc.fontSize(18).font('Helvetica-Bold')
           .text('Recent Activity (Last 10 Sessions)')
           .moveDown(0.5);

        recentEntries.forEach(entry => {
          const startTime = format(new Date(entry.startTime), 'MMM dd, yyyy HH:mm');
          const duration = formatDuration(entry.duration || 0);
          const taskTitle = entry.task.title.length > 30 
            ? entry.task.title.substring(0, 30) + '...'
            : entry.task.title;
          
          doc.fontSize(10).font('Helvetica')
             .text(`${startTime} - ${taskTitle} (${duration})`);
        });
      }

      // Footer
      doc.fontSize(8).font('Helvetica')
         .text('Generated by Time Tracker Application', 50, doc.page.height - 50, {
           align: 'center'
         });

      // Finalize PDF
      doc.end();

    } catch (error) {
      console.error('PDF export error:', error);
      res.status(500).json({ message: 'Failed to export PDF' });
    }
  }
};
