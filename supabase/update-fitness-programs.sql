-- Refresh the saved public homepage and fitness-page content to match the
-- current beginner-friendly gym programme descriptions and membership rates.
-- If the public site_content row does not exist, the application uses its code defaults.
update public.site_content
set content = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(
          jsonb_set(
            content,
            '{home,programs,eyebrow}',
            to_jsonb('BME gym programmes'::text),
            true
          ),
          '{home,programs,title}',
          to_jsonb('Train for strength, stamina and mobility.'::text),
          true
        ),
        '{home,programs,items}',
        jsonb_build_array(
          jsonb_build_object(
            'number', '01',
            'title', 'Aerobics',
            'text', 'A group cardio workout with repeated movements to build stamina and get your heart moving. Choose a comfortable pace; ask BME about class format and current availability.',
            'link', 'Explore aerobics',
            'href', '/fitness'
          ),
          jsonb_build_object(
            'number', '02',
            'title', 'Strength training',
            'text', 'Practise resistance exercises to build practical strength and confidence. Beginners can ask staff for help choosing a suitable starting point and checking their form.',
            'link', 'Explore strength training',
            'href', '/fitness'
          ),
          jsonb_build_object(
            'number', '03',
            'title', 'Yoga and mobility',
            'text', 'Use mindful movement, balance, flexibility and breathing to support mobility and recovery. Ask BME which group or beginner-friendly options are currently available.',
            'link', 'Explore yoga and mobility',
            'href', '/fitness'
          ),
          jsonb_build_object(
            'number', '04',
            'title', 'Personal coaching',
            'text', 'Get one-to-one guidance around your fitness goals and training routine. Coaching is enquiry-based; confirm the coach, schedule, availability and price with BME.',
            'link', 'Ask about coaching',
            'href', '/coach'
          )
        ),
        true
      ),
      '{pages,fitness,lead}',
      to_jsonb('Start simply with group aerobics, strength training or yoga and mobility. Choose a gym access plan that fits your schedule, then ask BME to confirm the class timetable and the right starting point for you.'::text),
      true
    ),
    '{membershipPlans}',
    jsonb_build_array(
      jsonb_build_object(
        'name', 'Daily — 24-hour access',
        'amount', 1500,
        'description', 'One 24-hour gym access period from the time payment is confirmed. A simple option for a single visit.'
      ),
      jsonb_build_object(
        'name', '7 days — flexible access',
        'amount', 6000,
        'description', 'Choose seven gym access days within two weeks. Confirm your preferred dates with BME.'
      ),
      jsonb_build_object(
        'name', '21 days — consecutive access',
        'amount', 11000,
        'description', 'Gym access for 21 consecutive days from your confirmed start date.'
      ),
      jsonb_build_object(
        'name', 'Monthly — 1 calendar month',
        'amount', 17000,
        'description', 'Gym access for one calendar month, such as 1 January to 1 February.'
      ),
      jsonb_build_object(
        'name', '31 days — flexible access',
        'amount', 25000,
        'description', 'Choose 31 gym access days within two months. Confirm your preferred dates with BME.'
      ),
      jsonb_build_object(
        'name', '3 months — consecutive access',
        'amount', 40000,
        'description', 'Gym access for three consecutive months from your confirmed start date.'
      )
    ),
    true
  ),
  updated_at = now()
where id = 'public';
