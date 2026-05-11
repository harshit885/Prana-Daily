import React from 'react';
import styles from './CourseCard.module.css';

interface CourseCardProps {
  title: string;
  instructor: string;
  duration: string;
  price: string;
  imageUrl?: string;
}

export const CourseCard: React.FC<CourseCardProps> = ({ title, instructor, duration, price, imageUrl }) => {
  return (
    <div className={styles.card}>
      {imageUrl && <div className={styles.imagePlaceholder} style={{ backgroundImage: `url(${imageUrl})`}}></div>}
      {!imageUrl && <div className={styles.imagePlaceholder}></div>}
      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.instructor}>by {instructor}</p>
        <div className={styles.details}>
          <span className={styles.duration}>{duration}</span>
          <span className={styles.price}>{price}</span>
        </div>
      </div>
    </div>
  );
};
