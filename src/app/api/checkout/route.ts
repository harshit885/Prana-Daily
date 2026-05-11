import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import connectToDatabase from '@/lib/db';
import { Course } from '@/models/Course';
import { Registration } from '@/models/Registration';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    
    // Parse user logic
    const { fullName, email, courseId } = await request.json();

    if (!fullName || !email || !courseId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Validate course & price
    const course = await Course.findById(courseId);
    if (!course || !course.isActive) {
      return NextResponse.json({ error: 'Course not found or inactive' }, { status: 404 });
    }

    // 2. Insert Pending Registration
    const registration = new Registration({
      fullName,
      email,
      courseId,
      status: 'Pending'
    });
    await registration.save();

    // 3. Create Razorpay Order
    // Multiply by 100 as Razorpay expects paise/cents. Using INR as default.
    const amountInPaise = Math.round(course.price * 100); 

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: registration._id.toString(),
    };

    const order = await razorpay.orders.create(options);

    // 4. Link Order ID back to Registration
    registration.orderId = order.id;
    await registration.save();

    // 5. Send payload back to client
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      registrationId: registration._id,
      keyId: process.env.RAZORPAY_KEY_ID,
    });

  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
