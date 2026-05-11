'use client';

import React, { useState } from 'react';
import styles from './page.module.css';
import { Button } from '@/components/Button';

export default function RegisterForm({ courses }: { courses: any[] }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?._id?.toString() || '');
  const [loading, setLoading] = useState(false);

  const startCheckout = async () => {
    if (!fullName || !email || !courseId) {
      alert('Please fill out all fields');
      return;
    }

    setLoading(true);
    try {
      // 1. Create order
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, courseId })
      });
      
      const orderData = await res.json();
      
      if (orderData.error) throw new Error(orderData.error);

      // 2. Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: "Prana Daily",
          description: "Course Registration",
          order_id: orderData.orderId,
          handler: function (response: any) {
            alert('Payment successful! Your registration is now active.');
            window.location.href = '/';
          },
          prefill: {
            name: fullName,
            email: email,
          },
          theme: {
            color: "#825500" // Our primary color
          }
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        setLoading(false);
      };
      document.body.appendChild(script);

    } catch (err: any) {
      alert('Checkout failed: ' + err.message);
      setLoading(false);
    }
  }

  return (
    <form className={styles.form}>
      <div className={styles.inputGroup}>
        <label className="label-md">Full Name</label>
        <input 
          type="text" 
          className={styles.input} 
          placeholder="Jane Doe" 
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>

      <div className={styles.inputGroup}>
        <label className="label-md">Email Address</label>
        <input 
          type="email" 
          className={styles.input} 
          placeholder="jane@example.com" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className={styles.inputGroup}>
        <label className="label-md">Select Course</label>
        <select 
          className={styles.input}
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
        >
          {courses.map(c => (
            <option key={c._id.toString()} value={c._id.toString()}>
              {c.title} (${c.price})
            </option>
          ))}
        </select>
      </div>

      <Button variant="primary" type="button" onClick={startCheckout} disabled={loading}>
        {loading ? 'Processing...' : 'Proceed to Payment'}
      </Button>
    </form>
  );
}
