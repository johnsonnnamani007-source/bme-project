-- Refresh the saved public homepage and fitness-page content to match the
-- current beginner-friendly gym programme descriptions and membership rates.
-- If the public site_content row does not exist, the application uses its code defaults.
update public.site_content
set content = jsonb_set(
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

-- Refresh the saved category introductions so they follow the expanded site copy.
update public.site_content
set content = jsonb_set(
  content,
  '{pages}',
  coalesce(content -> 'pages', '{}'::jsonb) || jsonb_build_object(
    'fitness', coalesce(content #> '{pages,fitness}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'From group movement and strength work to one-to-one coaching enquiries, BME Fitness is a place to build a routine at your own pace. Explore the gym access plans, tell the team what you want to work on, and confirm the current timetable and service availability before you visit.'
    ),
    'wellness', coalesce(content #> '{pages,wellness}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME Wellness brings mindful movement, self-awareness, rest, and everyday habits into the wider Body, Mind, Energy approach. Explore yoga and mobility, ask about guided wellbeing sessions, and find a starting point that respects your own experience.'
    ),
    'membership', coalesce(content #> '{pages,membership}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'Choose from six straightforward gym access plans, from one day to three months. Compare consecutive and flexible options, create your member account, and contact BME to confirm your dates, availability, and payment steps.'
    ),
    'coach', coalesce(content #> '{pages,coach}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'Whether you are starting out or refining an existing routine, tell BME what you hope to work on and what support you prefer. Ask about one-to-one fitness coaching, assessments, strength and conditioning, and wellbeing consultations; the team will confirm the services currently available.'
    ),
    'education', coalesce(content #> '{pages,education}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME Education is being shaped as a guided learning space for fitness, wellness, self-awareness, and the relationship between body, mind, and energy. Explore the proposed subjects and learning resources; course dates and enrolment will be announced when confirmed.'
    ),
    'online-programmes', coalesce(content #> '{pages,online-programmes}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME Online Programmes is a planned way to bring movement, yoga, guided learning, and wellbeing resources beyond the gym. Browse the ideas in development and check back for confirmed formats, schedules, and enrolment details.'
    ),
    'talks', coalesce(content #> '{pages,talks}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME Talks opens thoughtful conversations about fitness, wellness, education, self-awareness, and the ideas behind Body, Mind, Energy. Topics and future sessions will be shared as dates and formats are confirmed.'
    ),
    'media', coalesce(content #> '{pages,media}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME Media is the wider publishing vision: conversations, movement demonstrations, educational videos, audio, articles, and community stories. Official channels and a publishing schedule will be added as they are confirmed.'
    ),
    'community', coalesce(content #> '{pages,community}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME Community is about making progress together through movement, shared learning, encouragement, and events. Explore the kinds of gatherings being planned, then contact BME for confirmed dates, locations, and registration details.'
    ),
    'corporate-wellness', coalesce(content #> '{pages,corporate-wellness}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME works with organisations to explore practical movement, workplace fitness, yoga, wellbeing education, and group challenges. Tell us about your people, setting, goals, and preferred format; BME will discuss a suitable scope before any programme is agreed.'
    ),
    'about', coalesce(content #> '{pages,about}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'BME is a fitness, wellness, education, lifestyle, and human-development brand built around the connection between Body, Mind, and Energy. The gym is one starting point in a wider ecosystem of practical movement, learning, products, media, and community.'
    ),
    'contact', coalesce(content #> '{pages,contact}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'Ask BME about membership, current classes, coaching, wellness, apparel, or a partnership. Share what you are interested in and your preferred timing; the team can confirm availability, answer practical questions, and explain the next step.'
    ),
    'shop', coalesce(content #> '{pages,shop}', '{}'::jsonb) || jsonb_build_object(
      'lead', 'Explore BME training wear and proposed 2027 apparel prices, alongside the wider catalogue of products planned for the future. Select a size where offered, then message the team to confirm the final price, colour, stock, delivery, and payment details before ordering.'
    )
  ),
  true
),
updated_at = now()
where id = 'public';
