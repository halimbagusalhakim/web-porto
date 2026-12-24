-- Isi awal dari CV. Jalankan sekali setelah skema. Aman dijalankan ulang: data yang sudah ada tidak ditimpa.

insert into public.profile (id, name, headline, bio, skills, email, contact_text, links, education, experience)
values (
  1,
  'Halim Bagus Al Hakim',
  'Final-year Information Technology student at UMY. I apply AI to software and hardware, from traffic cameras to a basketball robot.',
  'I''m interested in data, AI, and putting them to work in systems people use. So far I''ve built vehicle counting from CCTV with Dishub DIY, programmed a robot that reached the national stage of KRAI 2025, and published rainfall prediction research as first author.',
  array['Python', 'PyTorch', 'OpenCV', 'YOLO', 'NVIDIA Jetson', 'pandas', 'Apache Airflow', 'PostgreSQL', 'MySQL', 'React', 'Next.js', 'TypeScript', 'Node.js', 'FastAPI', 'Docker', 'MQTT', 'Arduino', 'Ubuntu', 'Git']::text[],
  'halimbagusalhakim4@gmail.com',
  'Want to talk about computer vision, data, or one of the projects above? Send me a message.',
  '[{"label":"LinkedIn","url":"https://www.linkedin.com/in/halim-bagus-al-hakim-1169a9289"}]'::jsonb,
  '[{"title":"Bachelor of Information Technology","place":"Universitas Muhammadiyah Yogyakarta","period":"Sep 2023 to Jan 2027 (expected)","text":"GPA 3.87 out of 4.00. First author of an article in Jurnal Teknik Informatika (JUTIF) on daily rainfall prediction and intensity classification in Sleman."}]'::jsonb,
  '[{"title":"Teaching Assistant, Software Testing & Quality Assurance","place":"Information Technology Program, UMY","period":"Mar to Jul 2026","text":"Helped teach test case design, test suite organization, and automated execution with Katalon Studio."},{"title":"IT Developer Intern","place":"Dinas Komunikasi dan Informatika DIY","period":"Jan to May 2026","text":"Built and maintained an internal QA platform with Next.js, TypeScript, PostgreSQL, and Prisma. Automated functional, end-to-end, and API testing with Playwright, along with checks for CORS, HTTP security headers, and mobile apps through MobSF."},{"title":"Programmer, ABU Robocon Team","place":"Microcontroller and Robotics Club (MRC), UMY","period":"Nov 2024 to Jun 2025","text":"Programmed the motors, sensors, dribbling, and shooting of an Arduino-based basketball robot, then connected it to YOLOv5 hoop detection. The robot, MR DART, qualified for the national stage of KRAI 2025."}]'::jsonb
)
on conflict (id) do nothing;

insert into public.projects (slug, title, summary, description, role, year, tags, published, position)
values
  ('atcs-traffic-intelligence',
   'ATCS Traffic Intelligence',
   'Counts vehicles and reads their movement from CCTV, built with Dishub DIY.',
   'This system processes feeds from two CCTV cameras so Dishub DIY staff can review vehicle counts and movement patterns remotely.

Vehicle detection and tracking run on an NVIDIA Jetson with YOLO, TensorRT, and ByteTrack. Each vehicle event is sent over MQTT to a FastAPI backend, and spatial and trajectory data is stored in PostgreSQL, PostGIS, and MobilityDB.

I also built a React and TypeScript dashboard for traffic analytics and live video, to help reduce manual counting work and field survey costs. The backend and supporting services run on Ubuntu with Docker Compose.',
   'Developer, in collaboration with Dishub DIY',
   2026,
   array['YOLO', 'NVIDIA Jetson', 'FastAPI', 'PostGIS', 'React']::text[],
   true,
   0),
  ('qa-automation-tools',
   'QA Automation Tools',
   'An internal platform for Diskominfo DIY to write and run automated tests.',
   'The platform covers functional, end-to-end, and API testing. It is built with Next.js, React, TypeScript, and PostgreSQL with Prisma.

Playwright and Chromium are connected to a visual editor, so testers can create reusable test cases and run a whole suite at once.

Test progress appears live through Socket.IO. Screenshots and recordings are stored in MinIO, which leaves evidence to review when a test fails. The Gemini API suggests expected results while testers write their cases.',
   'IT Developer Intern',
   2026,
   array['Next.js', 'Playwright', 'PostgreSQL', 'Socket.IO']::text[],
   true,
   1),
  ('multiscale-temporal-fusion',
   'Multiscale Temporal Fusion',
   'Research on CCTV vehicle detection that uses the previous frame as context.',
   'This research extends RT-DETRv2-S to use the previous video frame as context when detecting vehicles in the current one.

Compared with the single-frame baseline, mAP improved by 3.32% and precision by 6.60% on 5,431 UA-DETRAC test frames.

Caching features from the previous frame cut latency by 14.46% compared with the uncached version, down to 39.75 ms per frame on an NVIDIA L4.',
   'Student Researcher, UMY',
   2026,
   array['PyTorch', 'RT-DETRv2', 'Computer vision']::text[],
   true,
   2),
  ('mr-dart',
   'MR DART',
   'A basketball robot that keeps aiming at the hoop while a driver steers it by joystick.',
   'MR DART is a basketball robot built for KRAI 2025, the Indonesian ABU robot contest. I programmed the Arduino controls for its motors, sensors, dribbling, and shooting.

Hoop detection with YOLOv5 is connected to the Arduino, so the shooter stays aligned with the hoop while the operator drives the robot.

MR DART qualified as one of 24 teams at the national stage of KRAI 2025.',
   'Robotics Programmer',
   2025,
   array['Arduino', 'YOLOv5', 'Robotics']::text[],
   true,
   3),
  ('sleman-rainfall-prediction',
   'Sleman Rainfall Prediction',
   'Daily rainfall prediction and intensity classification, published in JUTIF.',
   'This research uses daily weather data for Sleman from 2015 to 2025. The model takes 11 input features: eight meteorological variables and three lag features.

A Random Forest model for daily rainfall reached an MAE of 7.82 mm and an RMSE of 15.34 mm on the test set.

The predictions are grouped using BMKG''s rainfall intensity categories. The work was published in Jurnal Teknik Informatika (JUTIF) with me as first author.',
   'Researcher and First Author',
   2026,
   array['Python', 'Random Forest', 'Time series']::text[],
   true,
   4),
  ('jakarta-air-quality',
   'Jakarta Air Quality Forecast',
   'Forecasts Jakarta''s air quality one day ahead.',
   'This research uses 5,538 daily ISPU observations and 47 engineered features to forecast Jakarta''s air quality one day ahead.

The tuned Random Forest model reached an MAE of 13.158 and an R² of 0.458. Its MAE is 8.8% lower than the persistence baseline, which assumes tomorrow will be the same as today.',
   'Researcher and First Author',
   2026,
   array['Python', 'Random Forest', 'Feature engineering']::text[],
   true,
   5),
  ('kleben-mancasan-website',
   'Kleben–Mancasan Website',
   'Where residents read local news, follow activities, and find small businesses nearby.',
   'I built this website for the Kleben–Mancasan community during KKN, UMY''s community service program. It covers local news, community activities, and small businesses in the area.

Padukuhan staff have their own admin dashboard, so they can publish announcements and update information without a developer.',
   'Developer, KKN UMY',
   2026,
   array['Website', 'Admin dashboard']::text[],
   true,
   6),
  ('stock-data-etl',
   'Stock Data ETL Pipeline',
   'An Apache Airflow workflow that collects and cleans historical stock prices.',
   'This Apache Airflow workflow collects historical stock prices, cleans and standardizes them with Python, and stores the results in MySQL, ready for analysis.',
   'Data engineering',
   2026,
   array['Apache Airflow', 'Python', 'MySQL']::text[],
   true,
   7)
on conflict (slug) do nothing;
