import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

type User = {
  id: string;
  email: string;
  username: string;
  password: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
};

type Project = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  description: string | null;
  color: string;
  isActive: boolean;
};

type Task = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  description: string | null;
  title: string;
  status: string;
  priority: string;
  estimatedHours: number | null;
  projectId: string;
  userId: string;
};

// Sample data for seeding
const sampleUsers = [
  {
    email: 'sarah@diabeticgroup.com',
    username: 'sarah_j',
    password: 'demo123',
    role: 'USER' as const,
  },
  {
    email: 'admin@diabeticgroup.com',
    username: 'admin',
    password: 'admin123',
    role: 'ADMIN' as const,
  },
  {
    email: 'demo@diabeticgroup.com',
    username: 'demo_user',
    password: 'demo123',
    role: 'USER' as const,
  },
];

const healthProjects = [
  {
    name: 'Exercise & Fitness',
    description: 'Physical activities and workout sessions',
    color: '#22C55E', // Green
  },
  {
    name: 'Medication Management',
    description: 'Tracking medication schedules and adherence',
    color: '#3B82F6', // Blue
  },
  {
    name: 'Blood Sugar Monitoring',
    description: 'Glucose level checks and monitoring',
    color: '#F59E0B', // Amber
  },
  {
    name: 'Meal Planning',
    description: 'Diabetic-friendly meal preparation and planning',
    color: '#EF4444', // Red
  },
  {
    name: 'Medical Appointments',
    description: 'Doctor visits and health consultations',
    color: '#8B5CF6', // Purple
  },
  {
    name: 'Diabetes Education',
    description: 'Learning about diabetes management',
    color: '#06B6D4', // Cyan
  },
];

const healthTasks = [
  // Exercise tasks
  { title: 'Morning Walk', description: '30-minute brisk walk in the neighborhood', project: 'Exercise & Fitness', priority: 'MEDIUM' as const },
  { title: 'Strength Training', description: 'Weight lifting session at the gym', project: 'Exercise & Fitness', priority: 'HIGH' as const },
  { title: 'Yoga Session', description: 'Relaxing yoga for flexibility and stress relief', project: 'Exercise & Fitness', priority: 'LOW' as const },

  // Medication tasks
  { title: 'Morning Insulin', description: 'Take insulin injection before breakfast', project: 'Medication Management', priority: 'URGENT' as const },
  { title: 'Evening Medication', description: 'Take prescribed diabetes medication', project: 'Medication Management', priority: 'URGENT' as const },
  { title: 'Vitamin Supplements', description: 'Take daily vitamins and supplements', project: 'Medication Management', priority: 'MEDIUM' as const },

  // Blood sugar monitoring
  { title: 'Pre-meal Glucose Check', description: 'Check blood sugar before main meals', project: 'Blood Sugar Monitoring', priority: 'HIGH' as const },
  { title: 'Bedtime Glucose Check', description: 'Monitor blood sugar before sleep', project: 'Blood Sugar Monitoring', priority: 'HIGH' as const },
  { title: 'Post-workout Check', description: 'Check glucose levels after exercise', project: 'Blood Sugar Monitoring', priority: 'MEDIUM' as const },

  // Meal planning
  { title: 'Weekly Meal Prep', description: 'Prepare diabetic-friendly meals for the week', project: 'Meal Planning', priority: 'HIGH' as const },
  { title: 'Grocery Shopping', description: 'Buy fresh, diabetes-friendly ingredients', project: 'Meal Planning', priority: 'MEDIUM' as const },
  { title: 'Recipe Research', description: 'Find new healthy diabetic recipes', project: 'Meal Planning', priority: 'LOW' as const },

  // Medical appointments
  { title: 'Endocrinologist Visit', description: 'Quarterly check-up with diabetes specialist', project: 'Medical Appointments', priority: 'HIGH' as const },
  { title: 'Eye Exam', description: 'Annual diabetic retinopathy screening', project: 'Medical Appointments', priority: 'MEDIUM' as const },
  { title: 'Foot Check', description: 'Monthly diabetic foot examination', project: 'Medical Appointments', priority: 'MEDIUM' as const },

  // Education
  { title: 'Diabetes Workshop', description: 'Attend diabetes management workshop', project: 'Diabetes Education', priority: 'MEDIUM' as const },
  { title: 'Nutrition Class', description: 'Learn about carb counting and meal planning', project: 'Diabetes Education', priority: 'HIGH' as const },
  { title: 'Support Group Meeting', description: 'Join local diabetes support group', project: 'Diabetes Education', priority: 'LOW' as const },
];

// Helper function to generate realistic time entries
function generateHealthTimeEntries(taskTitle: string, taskId: string, userId: string, projectId: string) {
  const entries: Array<{
    description: string;
    startTime: Date;
    endTime: Date;
    duration: number;
    userId: string;
    projectId: string;
    taskId: string;
  }> = [];
  const now = new Date();
  
  // Generate entries for the past 7 days
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const baseDate = new Date(now);
    baseDate.setDate(baseDate.getDate() - dayOffset);
    
    // Different time patterns based on task type
    let timeSlots: Array<{hour: number, duration: number}> = [];
    
    if (taskTitle.includes('Morning') || taskTitle.includes('Pre-meal')) {
      timeSlots = [{ hour: 7, duration: 15 }, { hour: 12, duration: 10 }, { hour: 18, duration: 10 }];
    } else if (taskTitle.includes('Evening') || taskTitle.includes('Bedtime')) {
      timeSlots = [{ hour: 20, duration: 10 }];
    } else if (taskTitle.includes('Walk')) {
      timeSlots = [{ hour: 7, duration: 30 }];
    } else if (taskTitle.includes('Workout') || taskTitle.includes('Training')) {
      timeSlots = [{ hour: 17, duration: 60 }];
    } else if (taskTitle.includes('Yoga')) {
      timeSlots = [{ hour: 19, duration: 45 }];
    } else if (taskTitle.includes('Meal Prep')) {
      timeSlots = [{ hour: 10, duration: 120 }];
    } else if (taskTitle.includes('Shopping')) {
      timeSlots = [{ hour: 14, duration: 90 }];
    } else {
      timeSlots = [{ hour: 9 + Math.floor(Math.random() * 8), duration: 15 + Math.floor(Math.random() * 45) }];
    }
    
    timeSlots.forEach((slot, index) => {
      const startTime = new Date(baseDate);
      startTime.setHours(slot.hour, Math.floor(Math.random() * 60), 0, 0);
      
      const endTime = new Date(startTime);
      endTime.setMinutes(endTime.getMinutes() + slot.duration);
      
      entries.push({
        description: `${taskTitle} session`,
        startTime,
        endTime,
        duration: slot.duration * 60, // Convert to seconds
        userId,
        projectId,
        taskId,
      });
    });
  }
  
  return entries;
}

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.timeEntry.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.user.deleteMany();

  console.log('👤 Creating users...');
  const createdUsers: User[] = [];
  
  for (const userData of sampleUsers) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const user = await prisma.user.create({
      data: {
        email: userData.email,
        username: userData.username,
        password: hashedPassword,
        role: userData.role,
      },
    }) as User;
    
    createdUsers.push(user);
    console.log(`   ✅ Created user: ${userData.username} (${userData.email})`);
  }

  console.log('📋 Creating health projects...');
  const createdProjects: Project[] = [];
  
  for (const projectData of healthProjects) {
    const project = await prisma.project.create({
      data: {
        name: projectData.name,
        description: projectData.description,
        color: projectData.color,
      },
    }) as Project;
    
    createdProjects.push(project);
    console.log(`   ✅ Created project: ${project.name}`);
  }

  console.log('📝 Creating health tasks...');
  const createdTasks: Array<{ task: Task; user: User; project: Project }> = [];
  
  for (const user of createdUsers) {
    if (user.role === 'USER') { // Only create tasks for regular users
      for (const taskData of healthTasks) {
        const project = createdProjects.find(p => p.name === taskData.project);
        
        if (project) {
          const task = await prisma.task.create({
            data: {
              title: taskData.title,
              description: taskData.description,
              priority: taskData.priority,
              projectId: project.id,
              userId: user.id,
              status: Math.random() > 0.3 ? 'COMPLETED' : 'IN_PROGRESS',
            },
          }) as Task;
          
          createdTasks.push({ task, user, project });
          console.log(`   ✅ Created task: ${task.title} for ${user.username}`);
        }
      }
    }
  }

  console.log('⏰ Creating time entries...');
  let totalTimeEntries = 0;
  
  for (const { task, user, project } of createdTasks) {
    if (task.status === 'COMPLETED' || Math.random() > 0.5) {
      const timeEntries = generateHealthTimeEntries(task.title, task.id, user.id, project.id);
      
      for (const entryData of timeEntries) {
        await prisma.timeEntry.create({
          data: entryData,
        });
        totalTimeEntries++;
      }
      
      console.log(`   ✅ Created ${timeEntries.length} time entries for: ${task.title}`);
    }
  }

  console.log('🔔 Creating sample notifications...');
  const sampleNotifications = [
    {
      title: 'Medication Reminder',
      message: 'Time to take your evening insulin injection',
      type: 'WARNING' as const,
    },
    {
      title: 'Blood Sugar Alert',
      message: 'Remember to check your glucose level before dinner',
      type: 'INFO' as const,
    },
    {
      title: 'Exercise Goal',
      message: 'Great job! You completed your daily exercise goal',
      type: 'SUCCESS' as const,
    },
    {
      title: 'Appointment Reminder',
      message: 'Your endocrinologist appointment is tomorrow at 2 PM',
      type: 'INFO' as const,
    },
  ];

  for (const user of createdUsers) {
    if (user.role === 'USER') {
      for (const notifData of sampleNotifications) {
        await prisma.notification.create({
          data: {
            title: notifData.title,
            message: notifData.message,
            type: notifData.type,
            userId: user.id,
            isRead: Math.random() > 0.5,
          },
        });
      }
      console.log(`   ✅ Created notifications for ${user.username}`);
    }
  }

  console.log('📊 Seeding completed successfully!');
  console.log(`   👥 Created ${createdUsers.length} users`);
  console.log(`   📋 Created ${createdProjects.length} projects`);
  console.log(`   📝 Created ${createdTasks.length} tasks`);
  console.log(`   ⏰ Created ${totalTimeEntries} time entries`);
  
  console.log('\n🔑 Test Login Credentials:');
  console.log('   📧 Email: sarah@diabeticgroup.com | Password: demo123');
  console.log('   📧 Email: demo@diabeticgroup.com | Password: demo123');
  console.log('   📧 Email: admin@diabeticgroup.com | Password: admin123 (Admin)');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
