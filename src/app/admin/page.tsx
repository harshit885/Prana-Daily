import React from 'react';
import styles from './page.module.css';
import connectToDatabase from '@/lib/db';
import { Registration } from '@/models/Registration';
import { Course } from '@/models/Course';

export const dynamic = 'force-dynamic';

async function getRegistrations() {
  await connectToDatabase();
  // Ensure Course model is registered
  if (!Course) console.log('Init Course');
  
  const registrations = await Registration.find()
    .populate('courseId')
    .sort({ createdAt: -1 })
    .lean();
    
  return registrations;
}

export default async function AdminDashboard() {
  const registrations = await getRegistrations();

  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <h1 className="headline-lg">Admin Dashboard</h1>
        <p className="body-lg text-on-surface-variant">Manage your sanctuary's registrations and courses.</p>
      </div>

      <section className={styles.tableSection}>
        <h2 className="title-sm text-secondary" style={{ marginBottom: '1rem' }}>Recent Registrations</h2>
        
        <div className={styles.tableContainer}>
          <table className={styles.lineFreeTable}>
            <thead>
              <tr>
                <th>Registration ID</th>
                <th>Student Name</th>
                <th>Course</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {registrations.length === 0 && (
                <tr><td colSpan={5}>No registrations yet.</td></tr>
              )}
              {registrations.map((reg: any) => (
                <tr key={reg._id.toString()}>
                  <td>{reg._id.toString().slice(-6)}</td>
                  <td>{reg.fullName}</td>
                  <td>{reg.courseId?.title || 'Unknown Course'}</td>
                  <td>{new Date(reg.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${reg.status === 'Active' ? styles.statusActive : styles.statusPending}`}>
                      {reg.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
