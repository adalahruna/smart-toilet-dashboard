import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const roomId = request.nextUrl.searchParams.get('room_id') || 'toilet_a';
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '50');

    // Fetch latest activity logs
    const { data, error } = await supabase
      .from('activity_log')
      .select('id, event_type, description, metadata, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('[Activity Log API] Supabase error:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    console.log(`[Activity Log API] Fetched ${data?.length || 0} events for ${roomId}`);

    return NextResponse.json({
      success: true,
      room_id: roomId,
      count: data?.length || 0,
      data: data || [],
    });

  } catch (err) {
    console.error('[Activity Log API] Error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST endpoint to log activity
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { room_id, event_type, description, metadata } = body;

    if (!room_id || !event_type) {
      return NextResponse.json(
        { error: 'Missing required fields: room_id, event_type' },
        { status: 400 }
      );
    }

    // Insert activity log
    const { data, error } = await supabase
      .from('activity_log')
      .insert([
        {
          room_id,
          event_type,
          description,
          metadata,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('[Activity Log API POST] Error:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    console.log(`[Activity Log API POST] Event logged: ${event_type} for ${room_id}`);

    return NextResponse.json({
      success: true,
      data,
    });

  } catch (err) {
    console.error('[Activity Log API POST] Error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
