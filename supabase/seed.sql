insert into public.clients (
  id,
  name,
  company,
  email,
  linkedin_url,
  industry_niche,
  tone_preference,
  writing_samples,
  words_to_use,
  words_to_avoid,
  preferred_hashtags
) values
(
  '11111111-1111-1111-1111-111111111111',
  'Maya Chen',
  'Harborview Capital Partners',
  'maya@harborviewcapital.com',
  'https://www.linkedin.com/in/mayachen',
  'Multifamily acquisitions in Sun Belt growth markets',
  'Confident, practical, analytical, and relationship-led',
  'We are seeing disciplined operators win by pairing conservative debt assumptions with patient local relationships.',
  array['basis', 'operations', 'long-term', 'local insight'],
  array['disrupt', 'game-changing', 'passive income'],
  array['#CommercialRealEstate', '#Multifamily', '#CRE']
),
(
  '22222222-2222-2222-2222-222222222222',
  'Daniel Brooks',
  'Pinnacle Retail Advisors',
  'daniel@pinnacleretail.com',
  'https://www.linkedin.com/in/danielbrooks',
  'Retail leasing and tenant representation',
  'Warm, direct, market-aware, and optimistic',
  'The best retail locations are not just visible. They match the customer, the trip pattern, and the surrounding tenant mix.',
  array['tenant mix', 'foot traffic', 'market fit', 'execution'],
  array['crushing it', 'hustle', 'viral'],
  array['#RetailRealEstate', '#CRE', '#TenantRep']
);

insert into public.event_submissions (
  id,
  client_id,
  event_name,
  event_date,
  location,
  attendees,
  key_takeaway,
  tags,
  photos,
  status
) values
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '11111111-1111-1111-1111-111111111111',
  'Southeast Multifamily Outlook Breakfast',
  '2026-06-21',
  'Atlanta, GA',
  'Local sponsors, lenders, brokers, and operating partners',
  'Capital is returning selectively, but deals still need stronger operations stories and realistic exit assumptions.',
  array['@Harborview Capital Partners', '@Atlanta CRE Council'],
  array['sample-event-1.jpg', 'sample-event-2.jpg'],
  'drafting'
),
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  '22222222-2222-2222-2222-222222222222',
  'Urban Retail Walkthrough',
  '2026-06-24',
  'Charlotte, NC',
  'Restaurant operators, landlord reps, and neighborhood brokers',
  'The strongest blocks are creating all-day demand with service, food, fitness, and convenience tenants.',
  array['@Pinnacle Retail Advisors'],
  array['sample-retail-1.jpg'],
  'new'
);
