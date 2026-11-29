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
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10');

    console.log(`[Activity Log API] Fetching for room: ${roomId}, limit: ${limit}`);

    // Try fetching from activity_log table first
    let { data, error } = await supabase
      .from('activity_log')
      .select('id, event_type, description, metadata, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: false })
      .limit(limit);

    // If activity_log table doesn't exist, fallback to sensor_readings
    if (error && error.code === 'PGRST116') {
      console.warn('[Activity Log API] Table activity_log not found, using fallback');
      
      const { data: sensorData, error: sensorError } = await supabase
        .from('sensor_readings')
        .select('id, occupied, visitor_count, temperature, humidity, ammonia_ppm, created_at')
        .eq('room_id', roomId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (sensorError) {
        console.error('[Activity Log API] Fallback error:', sensorError);
        return NextResponse.json({
          success: true,
          room_id: roomId,
          count: 0,
          data: [],
          message: 'No data available'
        });
      }

      // Transform sensor_readings into activity-like format
      const transformedData = (sensorData || []).map((item: any) => ({
        id: item.id,
        event_type: 'sensor_update',
        description: `Sensor: occupied=${item.occupied}, visitors=${item.visitor_count}, temp=${item.temperature}°C, PPM=${item.ammonia_ppm}`,
        metadata: {
          occupied: item.occupied,
          visitor_count: item.visitor_count,
          temperature: item.temperature,
          humidity: item.humidity,
          ammonia_ppm: item.ammonia_ppm,
        },
        created_at: item.created_at,
      }));

      console.log(`[Activity Log API] Fallback returned ${transformedData.length} sensor records`);
      return NextResponse.json({
        success: true,
        room_id: roomId,
        count: transformedData.length,
        data: transformedData,
        source: 'sensor_readings_fallback'
      });
    }

    if (error) {
      console.error('[Activity Log API] Supabase error:', error);
      return NextResponse.json({
        success: true,
        room_id: roomId,
        count: 0,
        data: [],
        error: error.message
      });
    }

    console.log(`[Activity Log API] Fetched ${data?.length || 0} events for ${roomId}`);

    return NextResponse.json({
      success: true,
      room_id: roomId,
      count: data?.length || 0,
      data: data || [],
      source: 'activity_log'
    });

  } catch (err) {
    console.error('[Activity Log API] Error:', err);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: String(err)
    });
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

    // ✅ Deduplication: Check if same event was logged within last 3 seconds
    const { data: recentEvents, error: checkError } = await supabase
      .from('activity_log')
      .select('id, created_at')
      .eq('room_id', room_id)
      .eq('event_type', event_type)
      .order('created_at', { ascending: false })
      .limit(1);

    if (!checkError && recentEvents && recentEvents.length > 0) {
      const recentEvent = recentEvents[0];
      const lastEventTime = new Date(recentEvent.created_at).getTime();
      const now = Date.now();
      const timeDiff = (now - lastEventTime) / 1000; // seconds

      if (timeDiff < 3) {
        console.log(`[Activity Log API POST] SKIPPED: Duplicate ${event_type} within 3s (diff: ${timeDiff.toFixed(1)}s)`);
        return NextResponse.json({
          success: true,
          skipped: true,
          reason: `Duplicate event within 3 seconds (${timeDiff.toFixed(1)}s ago)`,
          data: recentEvent,
        });
      }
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
      skipped: false,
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
