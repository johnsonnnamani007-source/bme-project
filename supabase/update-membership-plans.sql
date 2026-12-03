update public.site_content
set content = jsonb_set(
  content,
  '{membershipPlans}',
  jsonb_build_array(
    jsonb_build_object(
      'name', 'Daily — 24-hour access',
      'amount', 1500,
      'description', 'Access for 24 hours from the time of payment.'
    ),
    jsonb_build_object(
      'name', '7 days — flexible access',
      'amount', 6000,
      'description', 'Seven access days, selected within a two-week period.'
    ),
    jsonb_build_object(
      'name', '21 days — consecutive access',
      'amount', 11000,
      'description', 'Twenty-one consecutive days of access.'
    ),
    jsonb_build_object(
      'name', 'Monthly — 1 calendar month',
      'amount', 17000,
      'description', 'One calendar month of access; for example, 1 January to 1 February.'
    ),
    jsonb_build_object(
      'name', '31 days — flexible access',
      'amount', 25000,
      'description', 'Thirty-one access days, selected within a two-month period.'
    ),
    jsonb_build_object(
      'name', '3 months — consecutive access',
      'amount', 40000,
      'description', 'Three consecutive months of access.'
    )
  ),
  true
),
updated_at = now()
where id = 'public';
