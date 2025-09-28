import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL, {
  ssl: 'require',
  max: 1,
  connect_timeout: 30
});

async function initDatabase() {
  try {
    console.log('🔗 Testing database connection...');
    
    // Test connection
    await sql`SELECT 1`;
    console.log('✅ Database connection successful!');
    
    console.log('📊 Creating users table...');
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    
    console.log('📊 Creating facility_submissions table...');
    await sql`
      CREATE TABLE IF NOT EXISTS facility_submissions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        student_name TEXT NOT NULL,
        student_id TEXT,
        facility_name TEXT NOT NULL,
        facility_type TEXT NOT NULL,
        facility_address TEXT NOT NULL,
        gps JSONB,
        contact_name TEXT NOT NULL,
        contact_role TEXT,
        contact_phone TEXT NOT NULL,
        contact_email TEXT,
        preferred_language TEXT,
        services TEXT[],
        services_other TEXT,
        has_telehealth BOOLEAN,
        has_ehr BOOLEAN,
        has_ultrasound BOOLEAN,
        has_pharmacy BOOLEAN,
        has_fibroid_treatment BOOLEAN,
        has_mental_health BOOLEAN,
        monthly_patients INTEGER,
        has_digital_platforms BOOLEAN,
        digital_platforms TEXT,
        partnership_interest TEXT NOT NULL,
        collaboration_types TEXT[],
        research_participation BOOLEAN,
        current_challenges TEXT,
        additional_comments TEXT,
        authorized_signature TEXT,
        photo_urls TEXT[],
        has_consent BOOLEAN NOT NULL,
        device_meta JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        user_id UUID REFERENCES users(id)
      )
    `;
    
    console.log('✅ Database tables created successfully!');
    
    // Test table exists
    const result = await sql`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name IN ('users', 'facility_submissions')
    `;
    
    console.log('📋 Available tables:', result.map(r => r.table_name));
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

initDatabase();