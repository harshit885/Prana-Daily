import React from 'react';
import styles from './page.module.css';
import connectToDatabase from '@/lib/db';
import { Course } from '@/models/Course';
import RegisterForm from './RegisterForm';

export const dynamic = 'force-dynamic';

export default async function Register() {
  await connectToDatabase();
  const courses = await Course.find({ isActive: true }).lean();

  return (
    <main className={styles.main}>
      <div className={styles.formContainer}>
        <h1 className="headline-lg">Join the Sanctuary</h1>
        <p className="body-lg">
          Please fill out the details below to register for a course.
        </p>

        <RegisterForm courses={courses} />
      </div>
    </main>
  );
}
