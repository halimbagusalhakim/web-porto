import type { Profile, Project } from "./types";

// Isi dari CV. Tampil selama Supabase belum disambungkan.
export const profile: Profile = {
  name: "Halim Bagus Al Hakim",
  headline: "Final-year Information Technology student at UMY. I apply AI to software and hardware, from traffic cameras to a basketball robot.",
  bio: "I'm interested in data, AI, and putting them to work in systems people use. So far I've built vehicle counting from CCTV with Dishub DIY, programmed a robot that reached the national stage of KRAI 2025, and published rainfall prediction research as first author.",
  skills: [
    "Python", "PyTorch", "OpenCV", "YOLO", "NVIDIA Jetson", "pandas", "Apache Airflow", "PostgreSQL", "MySQL",
    "React", "Next.js", "TypeScript", "Node.js", "FastAPI", "Docker", "MQTT", "Arduino", "Ubuntu", "Git",
  ],
  email: "halimbagusalhakim4@gmail.com",
  photo_url: null,
  contact_text: "Want to talk about computer vision, data, or one of the projects above? Send me a message.",
  links: [{ label: "LinkedIn", url: "https://www.linkedin.com/in/halim-bagus-al-hakim-1169a9289" }],
  education: [
    {
      title: "Bachelor of Information Technology", place: "Universitas Muhammadiyah Yogyakarta", period: "Sep 2023 to Jan 2027 (expected)",
      text: "GPA 3.87 out of 4.00. First author of an article in Jurnal Teknik Informatika (JUTIF) on daily rainfall prediction and intensity classification in Sleman.",
    },
  ],
  experience: [
    {
      title: "Teaching Assistant, Software Testing & Quality Assurance", place: "Information Technology Program, UMY", period: "Mar to Jul 2026",
      text: "Helped teach test case design, test suite organization, and automated execution with Katalon Studio.",
    },
    {
      title: "IT Developer Intern", place: "Dinas Komunikasi dan Informatika DIY", period: "Jan to May 2026",
      text: "Built and maintained an internal QA platform with Next.js, TypeScript, PostgreSQL, and Prisma. Automated functional, end-to-end, and API testing with Playwright, along with checks for CORS, HTTP security headers, and mobile apps through MobSF.",
    },
    {
      title: "Programmer, ABU Robocon Team", place: "Microcontroller and Robotics Club (MRC), UMY", period: "Nov 2024 to Jun 2025",
      text: "Programmed the motors, sensors, dribbling, and shooting of an Arduino-based basketball robot, then connected it to YOLOv5 hoop detection. The robot, MR DART, qualified for the national stage of KRAI 2025.",
    },
  ],
};

const base = { cover_url: null, gallery: [], live_url: null, repo_url: null, published: true };

export const projects: Project[] = [
  {
    ...base, id: -1, slug: "atcs-traffic-intelligence", title: "ATCS Traffic Intelligence", year: 2026, position: 0,
    summary: "Counts vehicles and reads their movement from CCTV, built with Dishub DIY.",
    description: "This system processes feeds from two CCTV cameras so Dishub DIY staff can review vehicle counts and movement patterns remotely.\n\nVehicle detection and tracking run on an NVIDIA Jetson with YOLO, TensorRT, and ByteTrack. Each vehicle event is sent over MQTT to a FastAPI backend, and spatial and trajectory data is stored in PostgreSQL, PostGIS, and MobilityDB.\n\nI also built a React and TypeScript dashboard for traffic analytics and live video, to help reduce manual counting work and field survey costs. The backend and supporting services run on Ubuntu with Docker Compose.",
    role: "Developer, in collaboration with Dishub DIY", tags: ["YOLO", "NVIDIA Jetson", "FastAPI", "PostGIS", "React"],
  },
  {
    ...base, id: -2, slug: "qa-automation-tools", title: "QA Automation Tools", year: 2026, position: 1,
    summary: "An internal platform for Diskominfo DIY to write and run automated tests.",
    description: "The platform covers functional, end-to-end, and API testing. It is built with Next.js, React, TypeScript, and PostgreSQL with Prisma.\n\nPlaywright and Chromium are connected to a visual editor, so testers can create reusable test cases and run a whole suite at once.\n\nTest progress appears live through Socket.IO. Screenshots and recordings are stored in MinIO, which leaves evidence to review when a test fails. The Gemini API suggests expected results while testers write their cases.",
    role: "IT Developer Intern", tags: ["Next.js", "Playwright", "PostgreSQL", "Socket.IO"],
  },
  {
    ...base, id: -3, slug: "multiscale-temporal-fusion", title: "Multiscale Temporal Fusion", year: 2026, position: 2,
    summary: "Research on CCTV vehicle detection that uses the previous frame as context.",
    description: "This research extends RT-DETRv2-S to use the previous video frame as context when detecting vehicles in the current one.\n\nCompared with the single-frame baseline, mAP improved by 3.32% and precision by 6.60% on 5,431 UA-DETRAC test frames.\n\nCaching features from the previous frame cut latency by 14.46% compared with the uncached version, down to 39.75 ms per frame on an NVIDIA L4.",
    role: "Student Researcher, UMY", tags: ["PyTorch", "RT-DETRv2", "Computer vision"],
  },
  {
    ...base, id: -4, slug: "mr-dart", title: "MR DART", year: 2025, position: 3,
    summary: "A basketball robot that keeps aiming at the hoop while a driver steers it by joystick.",
    description: "MR DART is a basketball robot built for KRAI 2025, the Indonesian ABU robot contest. I programmed the Arduino controls for its motors, sensors, dribbling, and shooting.\n\nHoop detection with YOLOv5 is connected to the Arduino, so the shooter stays aligned with the hoop while the operator drives the robot.\n\nMR DART qualified as one of 24 teams at the national stage of KRAI 2025.",
    role: "Robotics Programmer", tags: ["Arduino", "YOLOv5", "Robotics"],
  },
  {
    ...base, id: -5, slug: "sleman-rainfall-prediction", title: "Sleman Rainfall Prediction", year: 2026, position: 4,
    summary: "Daily rainfall prediction and intensity classification, published in JUTIF.",
    description: "This research uses daily weather data for Sleman from 2015 to 2025. The model takes 11 input features: eight meteorological variables and three lag features.\n\nA Random Forest model for daily rainfall reached an MAE of 7.82 mm and an RMSE of 15.34 mm on the test set.\n\nThe predictions are grouped using BMKG's rainfall intensity categories. The work was published in Jurnal Teknik Informatika (JUTIF) with me as first author.",
    role: "Researcher and First Author", tags: ["Python", "Random Forest", "Time series"],
  },
  {
    ...base, id: -6, slug: "jakarta-air-quality", title: "Jakarta Air Quality Forecast", year: 2026, position: 5,
    summary: "Forecasts Jakarta's air quality one day ahead.",
    description: "This research uses 5,538 daily ISPU observations and 47 engineered features to forecast Jakarta's air quality one day ahead.\n\nThe tuned Random Forest model reached an MAE of 13.158 and an R² of 0.458. Its MAE is 8.8% lower than the persistence baseline, which assumes tomorrow will be the same as today.",
    role: "Researcher and First Author", tags: ["Python", "Random Forest", "Feature engineering"],
  },
  {
    ...base, id: -7, slug: "kleben-mancasan-website", title: "Kleben–Mancasan Website", year: 2026, position: 6,
    summary: "Where residents read local news, follow activities, and find small businesses nearby.",
    description: "I built this website for the Kleben–Mancasan community during KKN, UMY's community service program. It covers local news, community activities, and small businesses in the area.\n\nPadukuhan staff have their own admin dashboard, so they can publish announcements and update information without a developer.",
    role: "Developer, KKN UMY", tags: ["Website", "Admin dashboard"],
  },
  {
    ...base, id: -8, slug: "stock-data-etl", title: "Stock Data ETL Pipeline", year: 2026, position: 7,
    summary: "An Apache Airflow workflow that collects and cleans historical stock prices.",
    description: "This Apache Airflow workflow collects historical stock prices, cleans and standardizes them with Python, and stores the results in MySQL, ready for analysis.",
    role: "Data engineering", tags: ["Apache Airflow", "Python", "MySQL"],
  },
];
