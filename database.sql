CREATE DATABASE IF NOT EXISTS silent_library;
USE silent_library;

DROP TABLE IF EXISTS issued_books;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS seats;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS students;

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  seat_id INT DEFAULT NULL
);

CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE seats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seat_number VARCHAR(10) NOT NULL UNIQUE,
  is_reserved TINYINT(1) NOT NULL DEFAULT 0,
  student_id INT DEFAULT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
);

CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  author VARCHAR(150) NOT NULL,
  is_issued TINYINT(1) NOT NULL DEFAULT 0,
  issued_to INT DEFAULT NULL,
  FOREIGN KEY (issued_to) REFERENCES students(id) ON DELETE SET NULL
);

CREATE TABLE issued_books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  book_id INT NOT NULL,
  issue_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  return_date DATETIME DEFAULT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

INSERT INTO students (name, email, password, seat_id) VALUES
('Student1', 'student1@example.com', 'password123', NULL),
('Student2', 'student2@example.com', 'password123', NULL),
('Student3', 'student3@example.com', 'password123', NULL);

INSERT INTO admins (name, email, password) VALUES
('Main Admin', 'admin@example.com', 'admin123');

INSERT INTO seats (seat_number, is_reserved, student_id) VALUES
('S1', 0, NULL),
('S2', 0, NULL),
('S3', 0, NULL),
('S4', 0, NULL),
('S5', 0, NULL),
('S6', 0, NULL),
('S7', 0, NULL),
('S8', 0, NULL),
('S9', 0, NULL),
('S10', 0, NULL),
('S11', 0, NULL),
('S12', 0, NULL);

-- Optionally assign seats to demonstrate reserved state
UPDATE seats SET is_reserved = 1, student_id = 1 WHERE seat_number = 'S3';
UPDATE seats SET is_reserved = 1, student_id = 2 WHERE seat_number = 'S7';
UPDATE students SET seat_id = (SELECT id FROM seats WHERE seat_number = 'S3') WHERE id = 1;
UPDATE students SET seat_id = (SELECT id FROM seats WHERE seat_number = 'S7') WHERE id = 2;

INSERT INTO books (title, author, is_issued, issued_to) VALUES
('Clean Code', 'Robert C. Martin', 1, 1),
('Atomic Habits', 'James Clear', 1, 2),
('Deep Work', 'Cal Newport', 0, NULL),
('The Pragmatic Programmer', 'Andrew Hunt', 0, NULL),
('Thinking, Fast and Slow', 'Daniel Kahneman', 0, NULL),
('Invisible Cities', 'Italo Calvino', 0, NULL);

INSERT INTO issued_books (student_id, book_id, issue_date, return_date) VALUES
(1, 1, DATE_SUB(NOW(), INTERVAL 5 DAY), NULL),
(2, 2, DATE_SUB(NOW(), INTERVAL 2 DAY), NULL);



