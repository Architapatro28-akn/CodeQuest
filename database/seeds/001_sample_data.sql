-- =============================================================================
-- CodeQuest — Sample Seed Data (MySQL 8.0+)
-- Seed: 001_sample_data.sql
--
-- Includes:
--   - 4 starter courses (HTML & CSS, JavaScript, Python, SQL)
--   - 8 modules (2 per course)
--   - 16 lessons (2 per module, with Markdown content & starter code)
--   - 6 interactive JavaScript coding challenges with JSON test cases
--   - 8 achievement badges across XP, streak, lesson, and challenge milestones
--
-- Note: Safe to re-run (uses INSERT IGNORE and subquery lookups by slug/title).
-- Demo user accounts with real bcrypt password hashes are added via the
-- backend seed script in Phase 2 so no hardcoded weak credentials live in SQL.
-- =============================================================================

SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- 1. Courses (4 Starter Tracks)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO courses (slug, title, description, topic, difficulty, estimated_hours, is_published)
VALUES
  (
    'html-css-foundations',
    'HTML & CSS Foundations',
    'Build modern, responsive websites from scratch using semantic HTML5, CSS Grid, Flexbox, and mobile-first styling patterns.',
    'HTML & CSS',
    'beginner',
    4.0,
    TRUE
  ),
  (
    'javascript-basics',
    'JavaScript Basics',
    'Master variables, functions, arrays, loops, and DOM interactivity — the core programming language of the web.',
    'JavaScript',
    'beginner',
    6.0,
    TRUE
  ),
  (
    'python-fundamentals',
    'Python Fundamentals',
    'Learn clean, readable programming with Python: data types, conditionals, loops, functions, and problem-solving patterns.',
    'Python',
    'beginner',
    5.5,
    TRUE
  ),
  (
    'sql-essentials',
    'SQL Essentials',
    'Design normalized relational tables and write confident SELECT, JOIN, GROUP BY, and subquery statements in MySQL.',
    'SQL',
    'intermediate',
    4.5,
    TRUE
  );

-- -----------------------------------------------------------------------------
-- 2. Modules (2 per course = 8 total)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Semantic HTML Structure', 'Organize accessible web pages with clean HTML5 tags.', 1
FROM courses WHERE slug = 'html-css-foundations';

INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Responsive CSS Layouts', 'Style interfaces cleanly using CSS variables, Flexbox, and Grid.', 2
FROM courses WHERE slug = 'html-css-foundations';

INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Core JavaScript Syntax', 'Variables, data types, operators, and reusable functions.', 1
FROM courses WHERE slug = 'javascript-basics';

INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Control Flow & Collections', 'Make decisions with conditionals and transform data with arrays and loops.', 2
FROM courses WHERE slug = 'javascript-basics';

INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Getting Started with Python', 'Write your first scripts with variables, input, and basic types.', 1
FROM courses WHERE slug = 'python-fundamentals';

INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Functions & Data Structures', 'Organize logic using functions, lists, and dictionaries.', 2
FROM courses WHERE slug = 'python-fundamentals';

INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Querying & Filtering Data', 'Read, filter, and sort data using SELECT, WHERE, and ORDER BY.', 1
FROM courses WHERE slug = 'sql-essentials';

INSERT IGNORE INTO modules (course_id, title, description, sort_order)
SELECT id, 'Relationships & Aggregation', 'Combine tables with JOIN and summarize insights with GROUP BY.', 2
FROM courses WHERE slug = 'sql-essentials';

-- -----------------------------------------------------------------------------
-- 3. Lessons (2 per module = 16 total)
-- -----------------------------------------------------------------------------

-- HTML & CSS — Module 1
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Your First Semantic Web Page',
  '# Your First Semantic Web Page\n\nSemantic HTML tags describe the **meaning** of your content rather than just its look.\n\nKey landmarks:\n- `<header>` for site title and branding\n- `<nav>` for navigation links\n- `<main>` for the primary content\n- `<footer>` for closing metadata\n\nUsing semantic tags improves both **accessibility** and **SEO**.',
  '<header>\n  <h1>Hello CodeQuest!</h1>\n</header>\n<main>\n  <p>My first semantic web page.</p>\n</main>',
  50, 1, 10
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'html-css-foundations' AND m.sort_order = 1;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Forms, Labels & Accessibility',
  '# Forms, Labels & Accessibility\n\nEvery form input should pair with a `<label>` element using matching `for` and `id` attributes.\n\n```html\n<label for="email">Email address</label>\n<input id="email" type="email" required />\n```\n\nScreen readers and mobile users both benefit from clear labels and native input validation.',
  '<form>\n  <label for="name">Your Name</label>\n  <input id="name" type="text" placeholder="Ada Lovelace" />\n  <button type="submit">Join</button>\n</form>',
  50, 2, 12
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'html-css-foundations' AND m.sort_order = 1;

-- HTML & CSS — Module 2
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Mastering CSS Flexbox',
  '# Mastering CSS Flexbox\n\nFlexbox arranges items along a single row or column.\n\n```css\n.nav {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 1rem;\n}\n```\n\nUse `flex-wrap: wrap` so items flow gracefully on narrow mobile screens.',
  '.row {\n  display: flex;\n  gap: 12px;\n  flex-wrap: wrap;\n}',
  60, 1, 15
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'html-css-foundations' AND m.sort_order = 2;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Mobile-First Responsive Grids',
  '# Mobile-First Responsive Grids\n\nStart with a single column for phones, then expand at tablet and laptop breakpoints:\n\n```css\n.grid {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 1rem;\n}\n@media (min-width: 640px) {\n  .grid { grid-template-columns: repeat(2, 1fr); }\n}\n@media (min-width: 1024px) {\n  .grid { grid-template-columns: repeat(3, 1fr); }\n}\n```',
  '.card-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}',
  60, 2, 15
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'html-css-foundations' AND m.sort_order = 2;

-- JavaScript — Module 1
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Variables: let, const & Data Types',
  '# Variables: let, const & Data Types\n\nUse `const` by default for values that should not be reassigned, and `let` when a value changes (like a score counter).\n\nCommon primitive types:\n- `string` (`"CodeQuest"`)\n- `number` (`42`, `3.14`)\n- `boolean` (`true`, `false`)\n- `null` and `undefined`',
  'const playerName = "Learner";\nlet score = 0;\nscore += 50;\nconsole.log(playerName, score);',
  50, 1, 10
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'javascript-basics' AND m.sort_order = 1;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Writing Reusable Functions',
  '# Writing Reusable Functions\n\nFunctions package logic you want to reuse.\n\n```js\nfunction greet(name) {\n  return `Welcome, ${name}!`;\n}\n```\n\nArrow functions provide a concise alternative:\n```js\nconst add = (a, b) => a + b;\n```',
  'function add(a, b) {\n  return a + b;\n}\nconsole.log(add(7, 5));',
  60, 2, 12
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'javascript-basics' AND m.sort_order = 1;

-- JavaScript — Module 2
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Conditionals & Logical Operators',
  '# Conditionals & Logical Operators\n\nControl program flow using `if`, `else if`, and `else`.\n\nAlways prefer strict equality (`===`) over loose equality (`==`) to avoid surprising type conversions.',
  'function checkPass(score) {\n  return score >= 50 ? "Pass" : "Try again";\n}\nconsole.log(checkPass(72));',
  60, 1, 12
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'javascript-basics' AND m.sort_order = 2;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Arrays, Loops & map/filter',
  '# Arrays, Loops & map/filter\n\nArrays store ordered lists. Modern JavaScript makes transforming them expressive and clean:\n\n```js\nconst scores = [40, 85, 62, 95];\nconst passed = scores.filter((s) => s >= 60);\nconst doubled = passed.map((s) => s * 2);\n```',
  'const nums = [1, 2, 3, 4, 5];\nconst evens = nums.filter((n) => n % 2 === 0);\nconsole.log(evens);',
  70, 2, 15
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'javascript-basics' AND m.sort_order = 2;

-- Python — Module 1
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Python Syntax & Variables',
  '# Python Syntax & Variables\n\nPython emphasizes readability using **indentation** instead of curly braces.\n\n```python\nname = "Aarav"\nxp = 120\nprint(f"{name} has {xp} XP")\n```',
  'language = "Python"\nprint(f"Learning {language} on CodeQuest!")',
  50, 1, 10
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'python-fundamentals' AND m.sort_order = 1;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Conditions & Loops in Python',
  '# Conditions & Loops in Python\n\nUse `if / elif / else` for branching and `for` loops to repeat actions cleanly:\n\n```python\nfor i in range(1, 6):\n    print("Step", i)\n```',
  'for n in range(1, 6):\n    if n % 2 == 0:\n        print(n, "is even")',
  60, 2, 12
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'python-fundamentals' AND m.sort_order = 1;

-- Python — Module 2
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Defining Clean Functions',
  '# Defining Clean Functions\n\nDefine functions with `def` and return values clearly:\n\n```python\ndef calculate_level(xp):\n    return (xp // 100) + 1\n```',
  'def square(n):\n    return n * n\n\nprint(square(9))',
  60, 1, 12
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'python-fundamentals' AND m.sort_order = 2;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Working with Lists & Dictionaries',
  '# Working with Lists & Dictionaries\n\nLists hold ordered items; dictionaries store `key: value` pairs — just like JSON objects in JavaScript!\n\n```python\nstudent = {"name": "Diya", "level": 3}\nprint(student["name"])\n```',
  'skills = ["HTML", "CSS", "Python"]\nfor skill in skills:\n    print("-", skill)',
  70, 2, 15
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'python-fundamentals' AND m.sort_order = 2;

-- SQL — Module 1
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'SELECT, WHERE & ORDER BY',
  '# SELECT, WHERE & ORDER BY\n\nRetrieve only the columns and rows you need:\n\n```sql\nSELECT title, difficulty\nFROM courses\nWHERE is_published = TRUE\nORDER BY title ASC;\n```',
  'SELECT title, difficulty\nFROM courses\nWHERE difficulty = ''beginner'';',
  60, 1, 12
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'sql-essentials' AND m.sort_order = 1;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Designing Keys & Constraints',
  '# Designing Keys & Constraints\n\n- **PRIMARY KEY** uniquely identifies every row.\n- **FOREIGN KEY** enforces valid links between tables.\n- **UNIQUE** prevents duplicate values (like duplicate emails or double course enrollments).',
  'CREATE TABLE notes (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n  title VARCHAR(100) NOT NULL\n);',
  70, 2, 15
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'sql-essentials' AND m.sort_order = 1;

-- SQL — Module 2
INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Combining Tables with INNER & LEFT JOIN',
  '# Combining Tables with JOIN\n\n- `INNER JOIN` returns rows that match in **both** tables.\n- `LEFT JOIN` keeps **all** rows from the left table, even if no match exists on the right.\n\n```sql\nSELECT c.title, COUNT(m.id) AS module_count\nFROM courses c\nLEFT JOIN modules m ON m.course_id = c.id\nGROUP BY c.id;\n```',
  'SELECT c.title, m.title AS module_title\nFROM courses c\nINNER JOIN modules m ON m.course_id = c.id;',
  80, 1, 15
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'sql-essentials' AND m.sort_order = 2;

INSERT IGNORE INTO lessons (module_id, title, content_md, starter_code, xp_reward, sort_order, estimated_minutes)
SELECT m.id, 'Aggregates: COUNT, SUM & GROUP BY',
  '# Aggregates: COUNT, SUM & GROUP BY\n\nSummarize data across groups using `COUNT()`, `SUM()`, `AVG()`, `MIN()`, and `MAX()`. Use `HAVING` to filter grouped results after aggregation.',
  'SELECT difficulty, COUNT(*) AS total_courses\nFROM courses\nGROUP BY difficulty;',
  80, 2, 15
FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.slug = 'sql-essentials' AND m.sort_order = 2;

-- -----------------------------------------------------------------------------
-- 4. Coding Challenges (6 Interactive JavaScript Problems)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO challenges (lesson_id, slug, title, description_md, language, difficulty, starter_code, test_cases, hint, xp_reward, is_published)
VALUES
  (
    (SELECT l.id FROM lessons l JOIN modules m ON m.id = l.module_id JOIN courses c ON c.id = m.course_id WHERE c.slug = 'javascript-basics' AND m.sort_order = 1 AND l.sort_order = 2 LIMIT 1),
    'sum-two-numbers',
    'Sum of Two Numbers',
    'Write a function `solve(a, b)` that returns the sum of two numbers `a` and `b`.',
    'javascript',
    'easy',
    'function solve(a, b) {\n  // Return the sum of a and b\n  \n}',
    JSON_ARRAY(
      JSON_OBJECT('input', JSON_ARRAY(2, 3), 'expected', 5, 'label', '2 + 3 = 5'),
      JSON_OBJECT('input', JSON_ARRAY(-4, 10), 'expected', 6, 'label', '-4 + 10 = 6'),
      JSON_OBJECT('input', JSON_ARRAY(0, 0), 'expected', 0, 'label', '0 + 0 = 0')
    ),
    'Use the `+` operator and remember the `return` keyword.',
    100,
    TRUE
  ),
  (
    (SELECT l.id FROM lessons l JOIN modules m ON m.id = l.module_id JOIN courses c ON c.id = m.course_id WHERE c.slug = 'javascript-basics' AND m.sort_order = 2 AND l.sort_order = 1 LIMIT 1),
    'is-even',
    'Even or Odd Checker',
    'Write a function `solve(num)` that returns `true` if `num` is even, and `false` otherwise.',
    'javascript',
    'easy',
    'function solve(num) {\n  // Return true if num is even\n  \n}',
    JSON_ARRAY(
      JSON_OBJECT('input', JSON_ARRAY(4), 'expected', TRUE, 'label', '4 is even'),
      JSON_OBJECT('input', JSON_ARRAY(7), 'expected', FALSE, 'label', '7 is odd'),
      JSON_OBJECT('input', JSON_ARRAY(0), 'expected', TRUE, 'label', '0 is even')
    ),
    'The modulo operator `%` gives the remainder after division by 2.',
    100,
    TRUE
  ),
  (
    NULL,
    'reverse-string',
    'Reverse a String',
    'Write a function `solve(str)` that returns the input string reversed.',
    'javascript',
    'easy',
    'function solve(str) {\n  // Return the reversed string\n  \n}',
    JSON_ARRAY(
      JSON_OBJECT('input', JSON_ARRAY('code'), 'expected', 'edoc', 'label', 'Reverse "code"'),
      JSON_OBJECT('input', JSON_ARRAY('Quest'), 'expected', 'tseuQ', 'label', 'Reverse "Quest"'),
      JSON_OBJECT('input', JSON_ARRAY(''), 'expected', '', 'label', 'Empty string')
    ),
    'Try chaining `str.split("")`, `.reverse()`, and `.join("")`.',
    120,
    TRUE
  ),
  (
    (SELECT l.id FROM lessons l JOIN modules m ON m.id = l.module_id JOIN courses c ON c.id = m.course_id WHERE c.slug = 'javascript-basics' AND m.sort_order = 2 AND l.sort_order = 2 LIMIT 1),
    'find-max-number',
    'Find the Largest Number',
    'Write a function `solve(nums)` that takes a non-empty array of numbers and returns the largest value.',
    'javascript',
    'medium',
    'function solve(nums) {\n  // Return the maximum number in nums\n  \n}',
    JSON_ARRAY(
      JSON_OBJECT('input', JSON_ARRAY(JSON_ARRAY(3, 9, 1, 7)), 'expected', 9, 'label', 'Max of [3,9,1,7]'),
      JSON_OBJECT('input', JSON_ARRAY(JSON_ARRAY(-10, -3, -25)), 'expected', -3, 'label', 'Handles negatives'),
      JSON_OBJECT('input', JSON_ARRAY(JSON_ARRAY(42)), 'expected', 42, 'label', 'Single element')
    ),
    'Initialize `max = nums[0]` (not `0`!) so negative arrays work properly.',
    150,
    TRUE
  ),
  (
    NULL,
    'palindrome-checker',
    'Palindrome Checker',
    'Write a function `solve(str)` that returns `true` if `str` reads the same forward and backward (case-insensitive, ignoring spaces).',
    'javascript',
    'medium',
    'function solve(str) {\n  // Return true if str is a palindrome\n  \n}',
    JSON_ARRAY(
      JSON_OBJECT('input', JSON_ARRAY('Race car'), 'expected', TRUE, 'label', 'Ignores case and spaces'),
      JSON_OBJECT('input', JSON_ARRAY('level'), 'expected', TRUE, 'label', '"level" is a palindrome'),
      JSON_OBJECT('input', JSON_ARRAY('hello'), 'expected', FALSE, 'label', '"hello" is not')
    ),
    'Normalize first using `.toLowerCase().replace(/\\s+/g, "")`, then compare with its reverse.',
    160,
    TRUE
  ),
  (
    NULL,
    'fizzbuzz-sequence',
    'FizzBuzz Array Builder',
    'Write a function `solve(n)` that returns an array of strings of length `n` from `"1"` to `String(n)`, replacing multiples of 3 with `"Fizz"`, multiples of 5 with `"Buzz"`, and multiples of both with `"FizzBuzz"`.',
    'javascript',
    'hard',
    'function solve(n) {\n  // Build and return the FizzBuzz array\n  \n}',
    JSON_ARRAY(
      JSON_OBJECT('input', JSON_ARRAY(5), 'expected', JSON_ARRAY('1', '2', 'Fizz', '4', 'Buzz'), 'label', 'n = 5'),
      JSON_OBJECT('input', JSON_ARRAY(15), 'expected', JSON_ARRAY('1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'), 'label', 'n = 15')
    ),
    'Check divisibility by 15 (both 3 and 5) BEFORE checking 3 or 5 separately. Convert plain numbers with `String(i)`.',
    220,
    TRUE
  );

-- -----------------------------------------------------------------------------
-- 5. Badges (8 Gamification Milestones)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO badges (code, name, description, icon, criteria_type, criteria_value)
VALUES
  ('first_lesson',    'First Step',       'Complete your very first lesson on CodeQuest.', 'compass', 'lessons',    1),
  ('lesson_scholar',  'Rising Scholar',   'Complete 5 lessons across any course.',         'book',    'lessons',    5),
  ('first_challenge', 'Bug Squasher',     'Pass your first coding challenge.',             'code',    'challenges', 1),
  ('challenge_pro',   'Problem Solver',   'Pass 5 coding challenges.',                     'trophy',  'challenges', 5),
  ('xp_100',          'XP Spark',         'Earn your first 100 XP.',                       'zap',     'xp',         100),
  ('xp_500',          'XP Trailblazer',   'Reach 500 total XP.',                           'flame',   'xp',         500),
  ('streak_3',        '3-Day Momentum',   'Learn for 3 consecutive days.',                 'calendar','streak',     3),
  ('streak_7',        'Weekly Warrior',   'Maintain a 7-day learning streak.',             'award',   'streak',     7);
