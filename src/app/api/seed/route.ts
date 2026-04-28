import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Seed users
    const users = await Promise.all([
      db.user.create({ data: { email: 'rahim@example.com', name: 'Rahim Uddin', password: 'demo123', role: 'candidate', passportNo: 'AB1234567', phone: '+880171234567', dateOfBirth: '1992-05-15', skills: '["Welding","Fabrication"]', experience: '5 years welding', preferredCategory: 'Welding' } }),
      db.user.create({ data: { email: 'recruit@example.com', name: 'Global Recruitment Ltd', password: 'demo123', role: 'recruiter', agency: 'Global Recruitment Ltd' } }),
      db.user.create({ data: { email: 'admin@migrantplatform.gov', name: 'System Administrator', password: 'admin123', role: 'admin' } }),
    ]);

    return NextResponse.json({ success: true, usersCreated: users.length });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
