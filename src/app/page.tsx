import React from 'react';
import styles from './page.module.css';
import { Button } from '@/components/Button';
import { CourseCard } from '@/components/CourseCard';
import connectToDatabase from '@/lib/db';
import { Course } from '@/models/Course';

export const dynamic = 'force-dynamic';

async function getCourses() {
  await connectToDatabase();
  const count = await Course.countDocuments();
  if (count === 0) {
    // Seed default courses for preview
    await Course.insertMany([
      { title: "Morning Sun Vinyasa", instructor: "Aisha Sharma", duration: "6 Weeks", price: 120 },
      { title: "Foundations of Pratyahara", instructor: "Marcus Chen", duration: "4 Weeks", price: 95 },
      { title: "Evening Restorative", instructor: "Elena R.", duration: "8 Weeks", price: 150 }
    ]);
  }
  const courses = await Course.find({ isActive: true }).lean();
  return courses;
}

export default async function Home() {
  const upcomingCourses = await getCourses();

  return (
    <main className={styles.main}>
      {/* Hero Section Gradient */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className="display-lg">Find Your Center, Elevate Your Practice.</h1>
          <p className="body-lg">
            A premium sanctuary for your daily breath and movement.
            Register for our curated multi-week courses.
          </p>
          <div className={styles.ctaGroup}>
            <Button variant="primary">Explore Courses</Button>
            <Button variant="secondary">Book Free Demo</Button>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className={styles.coursesSection}>
        <h2 className="headline-lg">Upcoming Courses</h2>
        <div className={styles.courseGrid}>
          {upcomingCourses.map((course: any) => (
            <CourseCard 
              key={course._id.toString()}
              title={course.title}
              instructor={course.instructor}
              duration={course.duration}
              price={`$${course.price}`}
              imageUrl={course.imageUrl}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
