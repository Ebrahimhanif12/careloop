

-- 1. Enable Row Level Security on all 6 multi-tenant tables
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sms_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_logs ENABLE ROW LEVEL SECURITY;

-- 2. Tenant resolution helper: resolves the authenticated staff user's facility_id
CREATE OR REPLACE FUNCTION public.current_facility_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT facility_id
  FROM public.staff_users
  WHERE id = auth.uid()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_facility_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_facility_id() TO authenticated;

DROP POLICY IF EXISTS "facilities_tenant_select" ON public.facilities;
CREATE POLICY "facilities_tenant_select"
  ON public.facilities
  FOR SELECT
  TO authenticated
  USING (id = public.current_facility_id());

DROP POLICY IF EXISTS "staff_users_tenant_select" ON public.staff_users;
CREATE POLICY "staff_users_tenant_select"
  ON public.staff_users
  FOR SELECT
  TO authenticated
  USING (facility_id = public.current_facility_id());

-- 4. Tenant-scoped policies on patients
DROP POLICY IF EXISTS "patients_tenant_isolation" ON public.patients;
CREATE POLICY "patients_tenant_isolation"
  ON public.patients
  FOR ALL
  TO authenticated
  USING (facility_id = public.current_facility_id())
  WITH CHECK (facility_id = public.current_facility_id());

-- 5. Tenant-scoped policies on follow_ups
DROP POLICY IF EXISTS "follow_ups_tenant_isolation" ON public.follow_ups;
CREATE POLICY "follow_ups_tenant_isolation"
  ON public.follow_ups
  FOR ALL
  TO authenticated
  USING (facility_id = public.current_facility_id())
  WITH CHECK (facility_id = public.current_facility_id());

-- 6. Tenant-scoped policies on sms_logs
DROP POLICY IF EXISTS "sms_logs_tenant_isolation" ON public.sms_logs;
CREATE POLICY "sms_logs_tenant_isolation"
  ON public.sms_logs
  FOR ALL
  TO authenticated
  USING (facility_id = public.current_facility_id())
  WITH CHECK (facility_id = public.current_facility_id());

-- 7. Tenant-scoped policies on call logs
DROP POLICY IF EXISTS "call_logs_tenant_isolation" ON public.call_logs;
CREATE POLICY "call_logs_tenant_isolation"
  ON public.call_logs
  FOR ALL
  TO authenticated
  USING (facility_id = public.current_facility_id())
  WITH CHECK (facility_id = public.current_facility_id());
