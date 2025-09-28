-- Create the users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create the facility_submissions table with all required fields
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
);