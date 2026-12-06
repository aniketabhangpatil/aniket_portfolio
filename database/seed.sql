USE aniket_portfolio_db;
-- The admin account is created automatically by the server from ADMIN_EMAIL / ADMIN_PASSWORD in server/.env

INSERT INTO settings (`key`,`value`) VALUES
('name','Aniket Abhang Patil'),
('title','Software Developer'),
('tagline','I build full-stack web apps with clean code and a little 3D magic.'),
('about','I am a Computer Engineering student at SPPU and a software developer who enjoys building full-stack projects, from databases and APIs to polished interfaces. I also explore IoT and cybersecurity on the side.'),
('email','you@example.com'),
('location','Pune, Maharashtra, India'),
('profile_image',''),
('resume_url',''),
('footer_text','Designed and built by Aniket Abhang Patil')
ON DUPLICATE KEY UPDATE `value`=VALUES(`value`);

INSERT INTO projects (title,description,tech,github_url,live_url,featured,sort_order) VALUES
('Student Attendance System','Web app to mark and track student attendance with reports, built as an engineering mini project.','Flask, MySQL, HTML, CSS, JavaScript','https://github.com/aniketabhangpatil','',1,1),
('TeleSearch','Telegram channel finder with a searchable directory, Express API and cloud database.','Vite, Tailwind, Express, TiDB Cloud, Vercel','https://github.com/aniketabhangpatil','',1,2),
('Aniket.dev','This 3D animated portfolio with a secure admin CMS and interactive terminal.','React, Three.js, Node.js, Express, MySQL','https://github.com/aniketabhangpatil','',1,3);

INSERT INTO skills (name,category,level,sort_order) VALUES
('JavaScript','Frontend',85,1),('React','Frontend',80,2),('HTML & CSS','Frontend',90,3),
('Node.js','Backend',78,4),('Express','Backend',78,5),('MySQL','Backend',75,6),
('C','Programming',75,7),('Python','Programming',75,8),('Git & GitHub','Tools',80,9);

INSERT INTO education (degree,institution,period,description,sort_order) VALUES
('B.E. Computer Engineering','Dr. D. Y. Patil College of Engineering & Innovation, Talegaon (SPPU)','2025 - Present','Savitribai Phule Pune University. Coursework in programming, mathematics, electronics and IoT.',1);

INSERT INTO certificates (title,issuer,issue_date,sort_order) VALUES
('Sample Certificate (edit in admin panel)','Issuer name','2026',1);

INSERT INTO social_links (platform,url,sort_order) VALUES
('GitHub','https://github.com/aniketabhangpatil',1),
('LinkedIn','https://www.linkedin.com/',2),
('Email','mailto:you@example.com',3);
