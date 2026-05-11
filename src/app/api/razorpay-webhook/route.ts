import { NextResponse } from 'next/server';
import crypto from 'crypto';
import connectToDatabase from '@/lib/db';
import { Registration } from '@/models/Registration';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || '';

    if (!signature) {
      return NextResponse.json({ error: 'Missing Signature' }, { status: 400 });
    }

    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: 'Invalid Signature' }, { status: 400 });
    }

    // Signature verified, parse the body
    const event = JSON.parse(rawBody);

    if (event.event === 'order.paid' || event.event === 'payment.captured') {
      const paymentEntity = event.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;

      await connectToDatabase();
      
      const updatedRegistration = await Registration.findOneAndUpdate(
        { orderId },
        { 
          status: 'Active',
          paymentId 
        },
        { new: true }
      );

      if (updatedRegistration) {
        console.log(`Registration ${updatedRegistration._id} activated from webhook.`);
        // Note: You could trigger Email or WhatsApp APIs here
      }
    }

    return NextResponse.json({ status: 'ok' });
  } catch (error: any) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
