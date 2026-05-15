import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read .env.local
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    env[match[1].trim()] = match[2].trim();
  }
});

const supabaseUrl = env['VITE_SUPABASE_URL'];
const supabaseKey = env['VITE_SUPABASE_ANON_KEY'];

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase URL or Key in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log('🚀 Seeding Supabase...');

  // 1. Subjects
  const { data: subjects, error: sError } = await supabase.from('subjects').upsert([
    { name: 'Mathematics', teacher: 'Dr. Smith', average: 91.25 },
    { name: 'Computer Science', teacher: 'Prof. Johnson', average: 88.75 },
    { name: 'Physics', teacher: 'Dr. Williams', average: 83.25 },
    { name: 'English', teacher: 'Ms. Davis', average: 94.25 },
  ], { onConflict: 'name' }).select();

  if (sError) console.error('Subjects error:', sError);
  else console.log('✅ Subjects seeded');

  const getSubId = (name) => subjects.find(s => s.name === name)?.id;

  // 2. Attendance
  const attendanceRecords = [
    { subject_id: getSubId('Mathematics'), date: '2026-05-14', day_name: 'Wednesday', time_range: '10:00 - 11:30', status: 'present', teacher: 'Dr. Smith', room: 'Hall 204' },
    { subject_id: getSubId('Computer Science'), date: '2026-05-14', day_name: 'Wednesday', time_range: '14:00 - 15:30', status: 'present', teacher: 'Prof. Johnson', room: 'Lab 3' },
    { subject_id: getSubId('Physics'), date: '2026-05-13', day_name: 'Tuesday', time_range: '09:00 - 10:30', status: 'absent', teacher: 'Dr. Williams', room: 'Lab 1' },
    { subject_id: getSubId('English'), date: '2026-05-13', day_name: 'Tuesday', time_range: '13:00 - 14:30', status: 'present', teacher: 'Ms. Davis', room: 'Hall 101' },
    { subject_id: getSubId('Mathematics'), date: '2026-05-12', day_name: 'Monday', time_range: '10:00 - 11:30', status: 'late', teacher: 'Dr. Smith', room: 'Hall 204' },
  ];

  const { error: aError } = await supabase.from('attendance').upsert(attendanceRecords);
  if (aError) console.error('Attendance error:', aError);
  else console.log('✅ Attendance seeded');

  // 3. Assignments
  const assignmentData = [
    { subject_id: getSubId('Mathematics'), name: 'Advanced Calculus Problem Set 5', type: 'homework' },
    { subject_id: getSubId('Computer Science'), name: 'Web Application Project', type: 'homework' },
    { subject_id: getSubId('Physics'), name: 'Physics Lab Report - Momentum', type: 'homework' },
    { subject_id: getSubId('English'), name: 'Essay: Climate Change Impact', type: 'homework' },
    { subject_id: getSubId('Mathematics'), name: 'Derivatives & Integrals Final', type: 'exam' },
  ];

  const { data: assignments, error: asError } = await supabase.from('assignments').upsert(assignmentData, { onConflict: 'subject_id, name' }).select();
  if (asError) console.error('Assignments error:', asError);
  else console.log('✅ Assignments seeded');

  const getAsId = (name) => assignments.find(a => a.name === name)?.id;

  // 4. Grades
  const gradesData = [
    { assignment_id: getAsId('Derivatives & Integrals Final'), grade_date: '2026-05-01', value: 92, max_value: 100, type: 'exam' },
    { assignment_id: getAsId('Web Application Project'), grade_date: '2026-05-14', value: 89, max_value: 100, type: 'exam' },
    { assignment_id: getAsId('Essay: Climate Change Impact'), grade_date: '2026-05-01', value: 94, max_value: 100, type: 'exam' },
  ];

  const { error: gError } = await supabase.from('grades').upsert(gradesData);
  if (gError) console.error('Grades error:', gError);
  else console.log('✅ Grades seeded');

  // 5. Notifications
  const notificationsData = [
    { type: 'grade', title: 'New Grade Posted', description: 'Your grade for Math Exam is available: A (92%)', timestamp: '2 hours ago', is_read: false },
    { type: 'assignment', title: 'New Assignment', description: 'Computer Science: Web App Project is now available.', timestamp: '5 hours ago', is_read: false },
    { type: 'deadline', title: 'Approaching Deadline', description: 'Physics Lab Report is due tomorrow at 11:59 PM.', timestamp: '1 day ago', is_read: false },
  ];

  const { error: nError } = await supabase.from('notifications').upsert(notificationsData);
  if (nError) console.error('Notifications error:', nError);
  else console.log('✅ Notifications seeded');

  console.log('✨ Seeding completed!');
}

seed();
