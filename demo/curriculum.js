'use strict';
(function (root) {
  const units = [
    ['Foundations', 'Give your ideas a language.'], ['Control flow', 'Teach your code to make decisions.'],
    ['Collections', 'Make your data work together.'], ['Functions', 'Small pieces, bigger possibilities.'],
    ['Objects & classes', 'Model the things around you.'], ['Everyday data', 'Turn messy inputs into useful answers.'],
    ['Async JavaScript', 'Make room for what comes next.'], ['Beyond the basics', 'Connect the pieces. Build something.']
  ];
  const lessons = [];
  function add(id, unit, title, concept, task, starter, solution, checks, hint) {
    lessons.push({ id, unit, title, concept, task, starter, solution, checks: checks.map(([label, expression, expected]) => ({ label, expression, expected })), hints: [hint, 'Compare the actual value in the results with the expected value. Use console.log() to inspect the intermediate steps.', 'The worked solution shows one approach. Read it, then try writing it yourself.'] });
  }
  add('strings', 0, 'Your first hello', 'const gives a value a name. Template literals put expressions inside a string using ${…}.', 'Create message containing "Hello, Camper!" using the learner variable.', 'const learner = "Camper";\nconst message = "Hello";\nconsole.log(message);', 'const learner = "Camper";\nconst message = `Hello, ${learner}!`;\nconsole.log(message);', [['Build the greeting', 'message', 'Hello, Camper!'], ['Keep the learner name', 'learner', 'Camper']], 'Use a template literal or join strings with +. Watch the space and exclamation mark.');
  add('numbers', 0, 'Make the numbers add up', 'Arithmetic operators follow precedence rules. Parentheses make the order explicit.', 'Set total to the cost of 3 notebooks at 8 each, plus a delivery fee of 4.', 'const price = 8;\nconst quantity = 3;\nconst delivery = 4;\nconst total = 0;', 'const price = 8;\nconst quantity = 3;\nconst delivery = 4;\nconst total = price * quantity + delivery;', [['Calculate the total', 'total', 28], ['Keep total numeric', 'typeof total', 'number']], 'Multiply price by quantity before adding delivery.');
  add('types', 0, 'Know your types', 'JavaScript has primitive types including string, number, boolean, undefined, bigint, and symbol. null is a special primitive whose typeof result is "object".', 'Fill types with the typeof results for "42", 42, true, and undefined, in that order.', 'const types = [];', 'const types = [typeof "42", typeof 42, typeof true, typeof undefined];', [['Identify four types', 'types', ['string', 'number', 'boolean', 'undefined']], ['Understand null', 'typeof null', 'object']], 'typeof returns a string describing the type, such as "number".');
  add('booleans', 0, 'A little logic', '=== compares without type coercion. && requires both conditions; || requires either condition. ! negates a boolean.', 'Write canEnter(age, hasTicket): only people aged 18 or over with a ticket can enter.', 'function canEnter(age, hasTicket) {\n  return true;\n}', 'function canEnter(age, hasTicket) {\n  return age >= 18 && hasTicket === true;\n}', [['Adult with ticket', 'canEnter(21, true)', true], ['Underage with ticket', 'canEnter(16, true)', false], ['Adult without ticket', 'canEnter(25, false)', false]], 'Combine the age comparison and the ticket condition with &&.');
  add('conditions', 1, 'Choose a direction', 'if, else if, and else select one branch. Check more specific conditions before broader ones.', 'Write grade(score): return "great" for 80+, "pass" for 50–79, and "retry" below 50.', 'function grade(score) {\n  return "retry";\n}', 'function grade(score) {\n  if (score >= 80) return "great";\n  if (score >= 50) return "pass";\n  return "retry";\n}', [['Upper boundary', 'grade(80)', 'great'], ['Pass boundary', 'grade(50)', 'pass'], ['Below pass', 'grade(49)', 'retry']], 'Start with score >= 80, then check score >= 50.');
  add('switch', 1, 'Pick from a menu', 'switch compares a value with case labels. return exits a function; break exits a switch.', 'Write icon(status): "done" → "✓", "active" → "→", anything else → "·".', 'function icon(status) {\n  switch (status) {\n    default: return "·";\n  }\n}', 'function icon(status) {\n  switch (status) {\n    case "done": return "✓";\n    case "active": return "→";\n    default: return "·";\n  }\n}', [['Done state', 'icon("done")', '✓'], ['Active state', 'icon("active")', '→'], ['Fallback state', 'icon("other")', '·']], 'Add a case for each known status before default.');
  add('for-loops', 1, 'Take it one step at a time', 'A for loop has initialization, a condition, and an update. The condition is checked before each iteration.', 'Write sumTo(n) to sum the integers from 1 through n. Return 0 for n = 0.', 'function sumTo(n) {\n  let total = 0;\n  // Add each integer to total.\n  return total;\n}', 'function sumTo(n) {\n  let total = 0;\n  for (let i = 1; i <= n; i++) total += i;\n  return total;\n}', [['Sum through five', 'sumTo(5)', 15], ['Include the endpoint', 'sumTo(1)', 1], ['Empty sum', 'sumTo(0)', 0]], 'Start i at 1, keep going while i <= n, and increase i each time.');
  add('while-loops', 1, 'Keep going until', 'while repeats as long as its condition is true. Every iteration should move toward termination.', 'Write countdown(n) returning an array from n down to 1. Zero returns an empty array.', 'function countdown(n) {\n  const result = [];\n  // Use a while loop.\n  return result;\n}', 'function countdown(n) {\n  const result = [];\n  while (n > 0) { result.push(n); n--; }\n  return result;\n}', [['Count down from three', 'countdown(3)', [3, 2, 1]], ['Handle zero', 'countdown(0)', []]], 'Push n into the array, then decrease it. Avoid a condition that never changes.');
  add('arrays', 2, 'Transform a collection', 'map creates a new array by transforming each item. The original array is unchanged.', 'Write doubleAll(numbers) returning every number multiplied by two.', 'function doubleAll(numbers) {\n  return numbers;\n}', 'function doubleAll(numbers) {\n  return numbers.map(number => number * 2);\n}', [['Double three numbers', 'doubleAll([1, 2, 3])', [2, 4, 6]], ['Include negative numbers', 'doubleAll([-2, 0])', [-4, 0]], ['Handle an empty list', 'doubleAll([])', []]], 'Return numbers.map() with a callback that multiplies each number by 2.');
  add('filter', 2, 'Keep what matters', 'filter keeps the items whose callback returns a truthy value. It does not change the original array.', 'Write adults(ages) keeping only ages 18 and over.', 'function adults(ages) {\n  return ages;\n}', 'function adults(ages) {\n  return ages.filter(age => age >= 18);\n}', [['Filter a mixed list', 'adults([12, 18, 27, 16])', [18, 27]], ['No matches', 'adults([4, 9])', []]], 'The filter callback should return age >= 18.');
  add('reduce', 2, 'Bring it all together', 'reduce combines values into an accumulator. An explicit initial value also handles an empty array.', 'Write cartTotal(items) to sum price × quantity for each item.', 'function cartTotal(items) {\n  return 0;\n}', 'function cartTotal(items) {\n  return items.reduce((total, item) => total + item.price * item.quantity, 0);\n}', [['Total a cart', 'cartTotal([{price: 5, quantity: 2}, {price: 3, quantity: 4}])', 22], ['Empty cart', 'cartTotal([])', 0]], 'Start the accumulator at 0, then add each item’s price times its quantity.');
  add('destructuring', 2, 'Unpack the useful bits', 'Destructuring extracts values from arrays and objects. Rest syntax collects what remains.', 'From person, extract name and city into variables. From scores, extract first and rest.', 'const person = { name: "Alex", city: "Montreal" };\nconst scores = [9, 7, 8];\n// Add destructuring declarations.', 'const person = { name: "Alex", city: "Montreal" };\nconst scores = [9, 7, 8];\nconst { name, city } = person;\nconst [first, ...rest] = scores;', [['Extract object fields', '[name, city]', ['Alex', 'Montreal']], ['Extract array head', 'first', 9], ['Collect the rest', 'rest', [7, 8]]], 'Use { name, city } for the object and [first, ...rest] for the array.');
  add('functions', 3, 'Make it reusable', 'Functions accept inputs as parameters and return a result. Test them with different inputs, not only one example.', 'Write add(a, b) returning their numeric sum.', 'function add(a, b) {\n  return 0;\n}', 'function add(a, b) {\n  return a + b;\n}', [['Add positive numbers', 'add(3, 4)', 7], ['Add negative numbers', 'add(-5, 2)', -3], ['Handle zero', 'add(0, 0)', 0]], 'Return a + b. A value printed with console.log() is not automatically returned.');
  add('parameters', 3, 'A function with room for more', 'Default parameters provide fallback values. Rest parameters collect extra arguments into an array.', 'Write greet(name = "friend") and sum(...numbers). greet returns "Hi, name!"; sum returns a total.', 'function greet(name) { return "Hi!"; }\nfunction sum(...numbers) { return 0; }', 'function greet(name = "friend") { return `Hi, ${name}!`; }\nfunction sum(...numbers) { return numbers.reduce((a, b) => a + b, 0); }', [['Default greeting', 'greet()', 'Hi, friend!'], ['Named greeting', 'greet("Casey")', 'Hi, Casey!'], ['Rest parameters', 'sum(1, 2, 3, 4)', 10], ['No numbers', 'sum()', 0]], 'Set the default in the parameter list; reduce the rest array from 0.');
  add('closures', 3, 'Remember a little state', 'A closure keeps access to variables in the scope where the function was created. Separate calls can create independent state.', 'Write makeCounter() returning a function that returns 1, then 2, then 3 on successive calls.', 'function makeCounter() {\n  return () => 0;\n}\nconst counter = makeCounter();', 'function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst counter = makeCounter();', [['Remember previous calls', '[counter(), counter(), counter()]', [1, 2, 3]], ['Independent counter', 'makeCounter()()', 1]], 'Declare count inside makeCounter but outside the returned function.');
  add('recursion', 3, 'Solve a smaller problem', 'Recursion calls a function from itself. A base case prevents it from continuing forever.', 'Write factorial(n) for non-negative integers. factorial(0) is 1.', 'function factorial(n) {\n  return 1;\n}', 'function factorial(n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}', [['Five factorial', 'factorial(5)', 120], ['Base case', 'factorial(0)', 1], ['One factorial', 'factorial(1)', 1]], 'Return 1 for 0 or 1. Otherwise multiply n by factorial(n - 1).');
  add('objects', 4, 'Describe a little world', 'Objects group related properties. Computed keys and Object.entries help you work with them dynamically.', 'Write stockCount(stock) to sum the quantities in an object, regardless of its keys.', 'function stockCount(stock) {\n  return 0;\n}', 'function stockCount(stock) {\n  return Object.values(stock).reduce((sum, quantity) => sum + quantity, 0);\n}', [['Count different products', 'stockCount({pens: 3, books: 7})', 10], ['Empty inventory', 'stockCount({})', 0]], 'Object.values(stock) gives you an array of quantities.');
  add('optional', 4, 'Handle what is missing', 'Optional chaining ?. safely stops at null or undefined. Nullish coalescing ?? supplies a default without replacing 0, false, or an empty string.', 'Write displayName(user) returning user.profile.name, or "Guest" when it is missing.', 'function displayName(user) {\n  return "Guest";\n}', 'function displayName(user) {\n  return user?.profile?.name ?? "Guest";\n}', [['Existing name', 'displayName({profile: {name: "Alex"}})', 'Alex'], ['Missing profile', 'displayName({})', 'Guest'], ['Null user', 'displayName(null)', 'Guest'], ['Preserve an empty name', 'displayName({profile: {name: ""}})', '']], 'Chain both user?.profile and profile?.name, then use ?? rather than ||.');
  add('classes', 4, 'Build from a blueprint', 'Classes define constructors and methods. Each instance has its own properties, and methods are shared through the prototype.', 'Create a Counter class with value starting at 0 and an increment() method returning the new value.', 'class Counter {\n  constructor() { this.value = 0; }\n  increment() { return this.value; }\n}', 'class Counter {\n  constructor() { this.value = 0; }\n  increment() { return ++this.value; }\n}', [['Increment an instance', '(() => { const c = new Counter(); return [c.increment(), c.increment(), c.value]; })()', [1, 2, 2]], ['Independent instances', 'new Counter().value', 0]], 'Use this.value inside the method and increment before returning.');
  add('this', 4, 'Keep the right context', 'this depends on how a normal function is called. bind creates a function with a fixed this value; arrow functions capture this from their surrounding scope.', 'Create introduce by binding person.say to person so introduce() returns "I am Alex".', 'const person = {\n  name: "Alex",\n  say() { return `I am ${this.name}`; }\n};\nconst introduce = () => "Hello";', 'const person = {\n  name: "Alex",\n  say() { return `I am ${this.name}`; }\n};\nconst introduce = person.say.bind(person);', [['Preserve context', 'introduce()', 'I am Alex'], ['Binding remains fixed', 'introduce.call({name: "Casey"})', 'I am Alex']], 'Call person.say.bind(person), without calling say itself.');
  add('json', 5, 'Data on the move', 'JSON.stringify converts compatible data to text. JSON.parse reads it back. Parsing does not execute JavaScript.', 'Parse source into data, add a done property set to true, and serialize it into encoded.', 'const source = \'{"title":"Learn JavaScript"}\';\nconst data = {};\nconst encoded = "{}";', 'const source = \'{"title":"Learn JavaScript"}\';\nconst data = JSON.parse(source);\ndata.done = true;\nconst encoded = JSON.stringify(data);', [['Read the title', 'data.title', 'Learn JavaScript'], ['Round-trip completion', 'JSON.parse(encoded).done', true]], 'Use JSON.parse(source), update data, then JSON.stringify(data).');
  add('sets-maps', 5, 'Unique things, useful keys', 'Set keeps unique values. Map supports keys of any type and preserves insertion order.', 'Write unique(items) and frequencies(items). Return an array from unique and a Map of item counts from frequencies.', 'function unique(items) { return items; }\nfunction frequencies(items) { return new Map(); }', 'function unique(items) { return [...new Set(items)]; }\nfunction frequencies(items) {\n  const counts = new Map();\n  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);\n  return counts;\n}', [['Remove duplicates', 'unique(["a", "b", "a"])', ['a', 'b']], ['Count repeated values', '[...frequencies(["x", "x", "y"])]', [['x', 2], ['y', 1]]]], 'Spread a Set into an array. For the Map, read the old count before setting the new count.');
  add('regex', 5, 'Find a pattern', 'Regular expressions match patterns in strings. ^ and $ anchor a pattern; + means one or more matches.', 'Write isCode(text) accepting exactly three uppercase letters, a hyphen, and three digits, such as ABC-123.', 'function isCode(text) {\n  return false;\n}', 'function isCode(text) {\n  return /^[A-Z]{3}-[0-9]{3}$/.test(text);\n}', [['Valid code', 'isCode("ABC-123")', true], ['Reject lowercase', 'isCode("abc-123")', false], ['Reject extra characters', 'isCode("xABC-123")', false]], 'Anchor both ends and use {3} to require exactly three characters in each group.');
  add('dates', 5, 'A moment in time', 'Date stores a timestamp. UTC methods avoid differences between local time zones. Dates can be invalid, so check inputs in real applications.', 'Write yearOf(iso) returning the UTC year of an ISO date string.', 'function yearOf(iso) {\n  return 0;\n}', 'function yearOf(iso) {\n  return new Date(iso).getUTCFullYear();\n}', [['Extract a year', 'yearOf("2026-01-01T00:00:00Z")', 2026], ['Handle another year', 'yearOf("1999-12-31T23:59:59Z")', 1999]], 'Construct a Date and call getUTCFullYear().');
  add('promises', 6, 'A value on its way', 'A Promise represents eventual completion or failure. then transforms a resolved value and returns another promise.', 'Write doubleLater(n) returning a promise that resolves to n × 2.', 'function doubleLater(n) {\n  return Promise.resolve(n);\n}', 'function doubleLater(n) {\n  return Promise.resolve(n).then(value => value * 2);\n}', [['Resolve a value', 'await doubleLater(6)', 12], ['Handle a negative', 'await doubleLater(-3)', -6]], 'Use .then(value => value * 2), or return Promise.resolve(n * 2).');
  add('async-await', 6, 'Wait without getting stuck', 'async functions return promises. await pauses that function until a promise settles, without blocking the browser UI.', 'Write loadTotal(load) that awaits the supplied loader, then sums its returned array. The loader is local sample data.', 'async function loadTotal(load) {\n  return 0;\n}', 'async function loadTotal(load) {\n  const values = await load();\n  return values.reduce((sum, n) => sum + n, 0);\n}', [['Await a local loader', 'await loadTotal(async () => [2, 4, 6])', 12], ['Empty response', 'await loadTotal(async () => [])', 0]], 'await load() before calling reduce on the returned array.');
  add('errors', 6, 'A softer landing', 'try/catch handles thrown errors and rejected promises that you await. Catch errors deliberately, with a useful fallback.', 'Write safeParse(text) returning parsed JSON, or null when parsing fails.', 'function safeParse(text) {\n  return null;\n}', 'function safeParse(text) {\n  try { return JSON.parse(text); }\n  catch { return null; }\n}', [['Valid JSON', 'safeParse(\'{"ok":true}\')', {ok: true}], ['Malformed JSON', 'safeParse("not json")', null], ['Preserve a numeric value', 'safeParse("0")', 0]], 'Put JSON.parse(text) inside try and return null inside catch.');
  add('event-loop', 6, 'What happens next?', 'Synchronous code runs first. Promise callbacks enter the microtask queue, which runs after the current synchronous work and before a later timer task.', 'Fill result so it records "start", then "end", then "promise". Use a Promise callback and await it.', 'const result = [];\nresult.push("start");\nconst pending = Promise.resolve().then(() => {\n  // Add the callback marker.\n});\n// Add the synchronous marker.\nawait pending;', 'const result = [];\nresult.push("start");\nconst pending = Promise.resolve().then(() => { result.push("promise"); });\nresult.push("end");\nawait pending;', [['Observe execution order', 'result', ['start', 'end', 'promise']]], 'Push "end" outside the .then callback, before await pending.');
  add('generators', 7, 'One value at a time', 'A generator function uses function* and yield to produce values lazily. for…of and spread consume its iterator.', 'Write a range(n) generator yielding 0 through n - 1.', 'function* range(n) {\n  yield 0;\n}', 'function* range(n) {\n  for (let i = 0; i < n; i++) yield i;\n}', [['Generate four values', '[...range(4)]', [0, 1, 2, 3]], ['Empty range', '[...range(0)]', []]], 'Put yield i inside a for loop with i < n.');
  add('immutability', 7, 'Change without changing', 'Spread syntax makes shallow copies. Nested objects need their own copies when you update a nested value.', 'Write rename(user, name) returning a copy with the new name while leaving user unchanged.', 'function rename(user, name) {\n  return user;\n}', 'function rename(user, name) {\n  return { ...user, name };\n}', [['Update the copy', 'rename({name: "Alex", score: 3}, "Casey")', {name: 'Casey', score: 3}], ['Keep the original', '(() => { const u = {name: "Alex"}; rename(u, "Casey"); return u.name; })()', 'Alex'], ['Create a new object', '(() => { const u = {}; return rename(u, "A") !== u; })()', true]], 'Spread user into a new object, then override name.');
  add('modules', 7, 'Give your code a home', 'ES modules export values explicitly. import reads those exports into another module. This exercise loads only your local module text.', 'Export a named double(n) function and a default string "JavaScript studio". Write module code directly here.', 'export function double(n) {\n  return n;\n}\nexport default "Studio";', 'export function double(n) {\n  return n * 2;\n}\nexport default "JavaScript studio";', [['Named export', 'module.double(4)', 8], ['Another input', 'module.double(-2)', -4], ['Default export', 'module.default', 'JavaScript studio']], 'Keep export before the function, and use export default for the string.');
  lessons.at(-1).mode = 'module';
  add('capstone', 7, 'Build a tiny task tracker', 'Combine immutable updates, arrays, and functions into a useful little model. Test both normal and missing IDs.', 'Write addTask(tasks, id, title), toggleTask(tasks, id), and completedTitles(tasks). Return new arrays without mutating existing tasks. New tasks start with done: false.', 'function addTask(tasks, id, title) { return tasks; }\nfunction toggleTask(tasks, id) { return tasks; }\nfunction completedTitles(tasks) { return []; }', 'function addTask(tasks, id, title) {\n  return [...tasks, { id, title, done: false }];\n}\nfunction toggleTask(tasks, id) {\n  return tasks.map(task => task.id === id ? { ...task, done: !task.done } : task);\n}\nfunction completedTitles(tasks) {\n  return tasks.filter(task => task.done).map(task => task.title);\n}', [['Add a task', 'addTask([], 1, "Practice")', [{id: 1, title: 'Practice', done: false}]], ['Toggle the matching task', 'toggleTask([{id: 1, title: "Practice", done: false}], 1)[0].done', true], ['Select completed titles', 'completedTitles([{id: 1, title: "Read", done: true}, {id: 2, title: "Build", done: false}])', ['Read']], ['Keep original tasks unchanged', '(() => { const tasks = [{id: 1, title: "Read", done: false}]; toggleTask(tasks, 1); addTask(tasks, 2, "Build"); return [tasks.length, tasks[0].done]; })()', [1, false]], ['Leave unmatched tasks intact', 'toggleTask([{id: 3, title: "Keep", done: true}], 99)', [{id: 3, title: 'Keep', done: true}]]], 'Use spread for addTask, map for toggleTask, and filter followed by map for completedTitles.');
  // Each deeper topic is a playable feature, not just a new label on a quiz.
  const remixStories = [];
  function story(id, title, icon, prompt, intro, task, question, options, answer, why, previewExpression, goodLabel, otherLabel, find, replace, lines, ask) {
    remixStories.push({ id, title, icon, prompt, intro, task, prediction: [question, options, answer, why], previewExpression, goodLabel, otherLabel, find, replace, lines, ask });
  }
  story('strings', 'Give your app a voice', '👋', '“Make the app welcome my visitor.”',
    'Your app has a name and a greeting. The missing bit is connecting them.',
    'Play the draft, then try a greeting that actually uses Camper’s name.',
    'Does this draft greet Camper by name?', ['Yes, names are automatic', 'No, it only says Hello'], 1, 'The learner variable exists, but the draft message never uses it.',
    '({title:"Your welcome screen",metric:message,items:["Visitor: " + learner]})',
    'Join in the visitor’s name', 'Print the variable’s label', 'learner}!', '"learner"}!',
    ['Keep the visitor’s name in a named box.', 'This is the text the app will show. A name does not appear unless you use its value.', 'Send the message to the console.'],
    'Which values are hard-coded, and which come from the user?');
  story('numbers', 'Rescue the notebook checkout', '🛍️', '“Calculate my order total.”',
    'Three notebooks, one delivery fee. A tiny checkout is a calculation you can inspect.',
    'Get the total to $28: three $8 notebooks plus one $4 delivery fee.',
    'What does the draft checkout charge?', ['$0', '$28', '$84'], 0, 'The draft sets total to zero instead of calculating anything.',
    '({title:"Notebook club",metric:"$" + total,items:[quantity + " notebooks × $" + price, "Delivery: $" + delivery]})',
    'Multiply, then add delivery', 'Charge delivery per notebook', 'price * quantity + delivery', '(price + delivery) * quantity',
    ['Price of one notebook.', 'Number of notebooks in the order.', 'One delivery fee.', 'This is the amount the checkout will charge.'],
    'Which fees apply once, and which apply per item?');
  story('types', 'Sort the app’s mystery boxes', '📦', '“Tell me what kind of data I’m getting.”',
    'Text that looks like a number is still text. Learn to peek inside the boxes before using them.',
    'Label the four values correctly: text, number, yes/no, and missing.',
    'How many labels has this draft filled in?', ['Four', 'Zero'], 1, 'An empty array is an empty list. The draft has not added any labels.',
    '({title:"Data detective",metric:types.length + " boxes labelled",items:types})',
    'Inspect each value with typeof', 'Treat the quoted number as numeric', 'typeof "42"', 'typeof 42',
    ['Start a list for the labels. Empty square brackets mean there is nothing in it yet.'],
    'Are these values actually numbers, or strings containing digits?');
  story('booleans', 'Fix the festival guest list', '🎫', '“Only admit adults with tickets.”',
    'A guest list needs both rules, not just one. Try the awkward cases too.',
    'Let an adult with a ticket in. Keep underage guests and people without tickets out.',
    'Would this draft admit a 16-year-old with a ticket?', ['Yes — it admits everybody', 'No — it checks their age'], 0, 'Returning true unconditionally means every guest gets a yes.',
    '({title:"Festival door",metric:canEnter(21,true) ? "Adult + ticket: IN" : "Adult + ticket: OUT",items:["Age 16 + ticket: " + (canEnter(16,true) ? "IN" : "OUT"),"Adult, no ticket: " + (canEnter(25,false) ? "IN" : "OUT")]})',
    'Require both rules', 'Accept either rule', 'age >= 18 && hasTicket === true', 'age >= 18 || hasTicket === true',
    ['Take in the guest’s age and ticket status.', 'The draft says yes without checking either input.', 'Finish this reusable door rule.'],
    'Does this feature need both conditions, or either condition?');
  story('conditions', 'Build a tiny score coach', '🏆', '“Show the right message for a score.”',
    'Your app can cheer, pass, or suggest another try. The order of its questions matters.',
    'Make 80+ great, 50–79 pass, and anything below 50 retry.',
    'What does this draft say for a score of 90?', ['great', 'retry'], 1, 'The draft returns retry for every score. It has no decision yet.',
    '({title:"Score coach",metric:"80 points → " + grade(80),items:[49,50,79,90].map(n => n + " points → " + grade(n))})',
    'Include the boundary scores', 'Exclude a score of exactly 80', 'score >= 80', 'score > 80',
    ['Receive a score.', 'Currently every score gets the same answer.', 'Finish the score coach.'],
    'What happens exactly at the cutoff, not just above it?');
  story('switch', 'Give the task board a mood', '🚦', '“Show an icon for each task status.”',
    'A task board is a few statuses turned into friendly signals. Unknown statuses need a fallback.',
    'Show ✓ for done, → for active, and · for anything else.',
    'What icon does this draft show for done?', ['✓', '·'], 1, 'Only the default branch exists, so every status gets the dot.',
    '({title:"Tiny task board",metric:icon("done") + " Finished",items:["Working " + icon("active"),"Mystery status " + icon("other")]})',
    'Match the known statuses', 'Swap the done and active signals', 'case "done": return "✓";', 'case "done": return "→";',
    ['Receive a task status.', 'Choose a matching case.', 'The fallback catches every status in this draft.', 'Close the menu of cases.', 'Finish the icon helper.'],
    'What happens when the server sends an unknown status?');
  story('for-loops', 'Stack your daily points', '🪙', '“Add every reward from day one through today.”',
    'A loop repeats a small job. Missing the final step can quietly lose a reward.',
    'Make day 5 worth 1 + 2 + 3 + 4 + 5 = 15 points. Day 0 earns zero.',
    'How many points does the draft award for day 5?', ['15', '0'], 1, 'It creates a total but never adds anything to it.',
    '({title:"Daily reward pile",metric:sumTo(5) + " points",items:[0,1,3].map(n => "Day " + n + ": " + sumTo(n))})',
    'Include today’s reward', 'Stop just before today', 'i <= n', 'i < n',
    ['Receive the final day number.', 'Start with no points.', 'A reminder: a loop still needs to be added.', 'Give back the running total.', 'Finish the points helper.'],
    'Does this loop include the final item?');
  story('while-loops', 'Count down to launch', '🚀', '“Give my launch screen a countdown.”',
    'Keep going while there is time left. Each step needs to move toward the finish.',
    'Show 3, 2, 1 for a three-second countdown. At zero, show an empty list.',
    'What does the draft put in the countdown?', ['3, 2, 1', 'Nothing yet'], 1, 'The result list starts empty and the draft never fills it.',
    '({title:"Launch control",metric:countdown(3).join(" … ") || "Waiting for a countdown",items:["From 1: " + countdown(1).join(", "), "From 0: " + countdown(0).length + " steps"]})',
    'Count down one step at a time', 'Skip every other step', 'n--;', 'n -= 2;',
    ['Receive the starting number.', 'Prepare a list for the countdown.', 'The repeated job goes here.', 'Return the completed list.', 'Finish the countdown.'],
    'What changes each time so this loop eventually stops?');
  story('arrays', 'Double the power-ups', '⚡', '“Give every player twice the energy.”',
    'One rule can transform every item in a list. You do not need to copy the rule three times.',
    'Turn energy [1, 2, 3] into [2, 4, 6], including negative and empty inputs.',
    'Does the draft change the energy values?', ['Yes, it doubles them', 'No, it returns the original list'], 1, 'Returning numbers alone gives the same list back.',
    '({title:"Power-up station",metric:"Player energy",items:doubleAll([1,2,3]).map((n,i) => "Player " + (i+1) + ": " + n + " ⚡")})',
    'Double every item', 'Give every item just one extra', 'number * 2', 'number + 1',
    ['Receive the players’ energy list.', 'The draft sends the same list back without a transformation.', 'Finish the power-up helper.'],
    'What does this map turn each item into?');
  story('filter', 'Curate the after-hours list', '🌙', '“Only keep guests aged 18 and over.”',
    'Filtering chooses who stays on a list. It should not secretly change their ages.',
    'Keep 18 and 27 from [12, 18, 27, 16]. Check that someone aged exactly 18 gets in.',
    'Who does the draft keep?', ['Everybody on the list', 'Only adults'], 0, 'It returns the input list without applying a rule.',
    '({title:"After-hours guest list",metric:adults([12,18,27,16]).length + " guests kept",items:adults([12,18,27,16]).map(age => "Guest aged " + age)})',
    'Keep ages 18 and up', 'Keep ages above 18 only', 'age >= 18', 'age > 18',
    ['Receive a list of ages.', 'Currently nobody gets filtered out.', 'Finish the guest-list filter.'],
    'Which items survive this filter, including the boundary?');
  story('reduce', 'Bring the snack order together', '🍿', '“Turn all my cart items into one total.”',
    'Each line in a cart contributes a little money. reduce keeps a running total for you.',
    'Two $5 snacks and four $3 drinks should total $22. An empty cart should total $0.',
    'What does the draft charge for the whole snack order?', ['$22', '$0'], 1, 'The draft ignores the items and always returns zero.',
    '({title:"Movie-night cart",metric:"$" + cartTotal([{price:5,quantity:2},{price:3,quantity:4}]),items:["2 snacks × $5","4 drinks × $3","Empty cart: $" + cartTotal([])]})',
    'Include each item’s quantity', 'Count only the unit prices', 'item.price * item.quantity', 'item.price',
    ['Receive the cart lines.', 'The draft’s total ignores everything in the cart.', 'Finish the total calculator.'],
    'What is the accumulator, and what does each item add to it?');
  story('destructuring', 'Unpack a player profile', '🎒', '“Pull out the profile bits my screen needs.”',
    'Destructuring is unpacking by name or position. Rest syntax collects what you did not take out.',
    'Show Alex in Montreal, the first score 9, and the remaining scores [7, 8].',
    'Does the word name automatically read person.name?', ['Yes', 'No — we must unpack it'], 1, 'A variable label is not connected to an object until the code connects them.',
    '({title:"Player card",metric:name + " · " + city,items:["Top score: " + first,"Other scores: " + rest.join(", ")]})',
    'Unpack matching names and positions', 'Cross-wire the profile fields', 'const { name, city } = person;', 'const { city: name, name: city } = person;',
    ['A profile is an object with named fields.', 'Scores are a list whose order matters.', 'Unpack the fields by name.', 'The first item is separate; the rest collect into another list.'],
    'Are these values being unpacked by name or by position?');
  story('functions', 'Build the tiny tip jar', '☕', '“Add two contributions together.”',
    'A function is a small tool you can reuse with different inputs. Printing a value and returning it are different jobs.',
    'Make add work for 3 + 4, negative contributions, and zero.',
    'What does this draft return for add(3, 4)?', ['7', '0'], 1, 'The draft returns a fixed zero instead of using a and b.',
    '({title:"Community tip jar",metric:"$" + add(3,4),items:["$3 from one person","$4 from another","Adjustment -5 + 2: " + add(-5,2)]})',
    'Add the two inputs', 'Join them as text', 'a + b', 'String(a) + b',
    ['Name the helper and its two inputs.', 'This is the value the caller gets back.', 'Finish the helper.'],
    'What does this function return, and does it work for a different input?');
  story('parameters', 'Host a flexible pizza party', '🍕', '“Greet walk-ins and total any number of slices.”',
    'A default handles a missing name. Rest parameters pack however many numbers arrive into one list.',
    'Greet a missing name as friend, greet Casey by name, and total 1 + 2 + 3 + 4.',
    'What does greet() say in this draft?', ['Hi!', 'Hi, friend!'], 0, 'The draft ignores the name and has no default greeting yet.',
    '({title:"Pizza-party desk",metric:greet(),items:[greet("Casey"),sum(1,2,3,4) + " slices requested","No orders: " + sum()]})',
    'Use a default and total every slice', 'Forget the default name', 'name = "friend"', 'name = "stranger"',
    ['The greeting helper can accept a name.', 'The sum helper can accept any number of numbers.'],
    'What are the defaults, and can this function accept a variable number of inputs?');
  story('closures', 'Give each player a click counter', '🖱️', '“Remember how many times each player clicks.”',
    'A closure is a function remembering a little piece of its surroundings. Different players need separate memories.',
    'Make one counter return 1, 2, 3. A brand-new counter should still start at 1.',
    'What does the draft return on three clicks?', ['1, 2, 3', '0, 0, 0'], 1, 'Its returned function always gives zero; it remembers no changing count.',
    '(() => { const c = makeCounter(); return {title:"Click club",metric:[c(),c(),c()].join(" → "),items:["A new player starts at " + makeCounter()()]}; })()',
    'Remember and increase a private count', 'Return before increasing the count', '++count', 'count++',
    ['Create a new counter for one player.', 'Return a function that can be called again later.', 'Finish creating this player’s counter.', 'Make one player’s counter.'],
    'Which variables does this function remember between calls?');
  story('recursion', 'Open the nesting treasure chests', '🪆', '“Multiply down to the smallest problem.”',
    'Recursion means solving a smaller version of the same problem. The smallest chest must tell you when to stop.',
    'Make factorial(5) return 120, while factorial(0) returns 1.',
    'What does the draft produce for factorial(5)?', ['120', '1'], 1, 'It stops immediately with 1 for every input.',
    '({title:"Treasure multiplier",metric:factorial(5) + " coins",items:["Smallest chest: " + factorial(0),"Three levels: " + factorial(3)]})',
    'Multiply by the smaller answer', 'Add the smaller answer instead', 'n * factorial(n - 1)', 'n + factorial(n - 1)',
    ['Receive the size of this problem.', 'The draft returns the same answer for every size.', 'Finish the recursive helper.'],
    'What is the base case, and does every recursive call move toward it?');
  story('objects', 'Count the tiny shop’s stock', '🏪', '“Count everything left on my shelves.”',
    'Objects pair names with values. For a stock count, you want the quantities, not the product names.',
    'Three pens and seven books should give ten items. An empty shop should give zero.',
    'What count does the draft show?', ['10', '0'], 1, 'It never looks at the object’s values.',
    '({title:"Corner shop",metric:stockCount({pens:3,books:7}) + " items in stock",items:["Pens: 3","Books: 7","Empty shop: " + stockCount({})]})',
    'Add the stock quantities', 'Add the product names', 'Object.values(stock)', 'Object.keys(stock)',
    ['Receive an object containing stock quantities.', 'The draft ignores its contents.', 'Finish the stock counter.'],
    'Do I need the object’s keys, values, or both?');
  story('optional', 'Welcome the mystery visitor', '👻', '“Don’t crash when a profile is missing.”',
    'Some visitors have profiles. Some do not. A useful fallback should not erase a value that is present but empty.',
    'Show Alex when present and Guest when missing. Keep an intentionally empty name empty.',
    'What does the draft call a visitor named Alex?', ['Alex', 'Guest'], 1, 'The draft always chooses the fallback, even when a name exists.',
    '({title:"Visitor desk",metric:displayName({profile:{name:"Alex"}}),items:["Missing profile: " + displayName({}),"Null visitor: " + displayName(null),"Empty name: [" + displayName({profile:{name:""}}) + "]"]})',
    'Fall back only when missing', 'Treat empty text as missing too', '?? "Guest"', '|| "Guest"',
    ['Receive a visitor, which might even be null.', 'Currently every visitor gets the fallback name.', 'Finish the display-name helper.'],
    'Am I handling missing values, or accidentally replacing empty values too?');
  story('classes', 'Build a pair of arcade counters', '🕹️', '“Give every player their own score.”',
    'A class is a reusable blueprint. Each new player gets an independent object with its own value.',
    'Make increment return 1, then 2. A different player must still start at zero.',
    'Does this draft increase the score when increment is called?', ['Yes', 'No'], 1, 'The method only returns the old value. Its name does not make it increment.',
    '(() => {const a = new Counter(), b = new Counter(); return {title:"Two-player arcade",metric:"Player A: " + a.increment() + " → " + a.increment(),items:["Player B: " + b.value]};})()',
    'Increase this player’s value', 'Report the value without changing it', 'return ++this.value;', 'return this.value;',
    ['Start a blueprint called Counter.', 'Each new counter begins with its own value of zero.', 'This action currently reports the value without increasing it.', 'Finish the blueprint.'],
    'Which values belong to each instance, and which behavior is shared?');
  story('this', 'Keep the announcer on the right mic', '🎤', '“Let me reuse this person’s introduction.”',
    'A method can lose its context when you pass it around. bind keeps a particular person attached to it.',
    'Make introduce() say I am Alex, even if someone tries calling it with a different context.',
    'What does the draft introduction say?', ['I am Alex', 'Hello'], 1, 'The draft uses a separate fixed greeting instead of the person’s method.',
    '({title:"Open-mic night",metric:introduce(),items:["Borrowed mic: " + introduce.call({name:"Casey"})]})',
    'Keep Alex attached to the method', 'Attach Casey instead', '.bind(person)', '.bind({name: "Casey"})',
    ['Group a person’s data and behavior.', 'This is the person’s name.', 'The method reads the name from its current this.', 'Finish the object.', 'Make a callable introduction.'],
    'What is this at the moment this function is called?');
  story('json', 'Send a little data postcard', '💌', '“Read a saved task and mark it done.”',
    'JSON is text describing data. Parsing reads it into values; it does not execute it as code.',
    'Read the task title, mark it done, and save a JSON version that keeps both values.',
    'Has the draft actually read the saved title?', ['Yes', 'No'], 1, 'An empty object is not the parsed contents of the source text.',
    '({title:"Saved task postcard",metric:data.title ?? "No title read yet",items:["Done: " + String(data.done ?? false),"Saved text: " + encoded]})',
    'Read, update, and save the task', 'Save an empty postcard', 'JSON.stringify(data)', 'JSON.stringify({})',
    ['This is text containing a task.', 'Read that text into an object here.', 'Produce text that can be saved again.'],
    'Which parts are data, and where are parsing and validation happening?');
  story('sets-maps', 'Clean up the party invites', '🎉', '“Remove duplicate invites and count RSVPs.”',
    'A Set keeps unique things. A Map remembers a value for each key, like how many times a name appeared.',
    'Keep one invite per name, then count repeated RSVPs with a Map.',
    'Does the draft remove a repeated a from [a, b, a]?', ['Yes', 'No'], 1, 'Returning the same list leaves every duplicate in place.',
    '({title:"Party planning",metric:unique(["Alex","Casey","Alex"]).length + " unique invites",items:unique(["Alex","Casey","Alex"]).concat([...frequencies(["yes","yes","maybe"])].map(([answer,n]) => answer + ": " + n))})',
    'Deduplicate invites and count replies', 'Leave duplicate invites in place', '[...new Set(items)]', 'items',
    ['Unique values belong in a Set.', 'Count values by their keys in a Map.'],
    'Do I need a unique collection, a keyed lookup, or an ordered list?');
  story('regex', 'Guard the club’s invite codes', '🔎', '“Accept codes like ABC-123, not near misses.”',
    'A pattern describes a shape of text. Anchors make the whole input match, not just a bit in the middle.',
    'Accept exactly three uppercase letters, a dash, and three digits.',
    'Does this draft accept a valid ABC-123?', ['Yes', 'No'], 1, 'The draft rejects every input without looking at its shape.',
    '({title:"Invite-code scanner",metric:isCode("ABC-123") ? "ABC-123 accepted ✓" : "ABC-123 rejected",items:["abc-123: " + isCode("abc-123"),"xABC-123: " + isCode("xABC-123")]})',
    'Require uppercase letters', 'Accept lowercase letters instead', '[A-Z]', '[a-z]',
    ['Receive the code someone typed.', 'Currently every code is rejected.', 'Finish the code checker.'],
    'Does this pattern match the whole input, including unwanted extra text?');
  story('dates', 'Build the time-capsule label', '⏳', '“Show the year, wherever my visitor lives.”',
    'Time zones can change local calendar answers. UTC gives this exercise a consistent reference.',
    'Read the UTC year from each timestamp. The 2026 capsule should say 2026, not a month number.',
    'What year does the draft print?', ['2026', '0'], 1, 'Its return value is a fixed zero, not a date calculation.',
    '({title:"Time capsule",metric:"Made in " + yearOf("2026-01-01T00:00:00Z"),items:["Older capsule: " + yearOf("1999-12-31T23:59:59Z")]})',
    'Read the UTC year', 'Read the UTC month instead', 'getUTCFullYear()', 'getUTCMonth()',
    ['Receive a timestamp as text.', 'Read the right part of the date here.', 'Finish the time-capsule label.'],
    'Which time zone should this date calculation use?');
  story('promises', 'Deliver the power-up later', '📮', '“Double a reward that arrives asynchronously.”',
    'A promise is a value on its way. then can transform the answer once it arrives.',
    'Return a promise that gives 12 for an input of 6, and -6 for -3.',
    'After waiting, what does this draft return for 6?', ['6', '12'], 0, 'Promise.resolve(n) wraps n, but does not double it.',
    '({title:"Power-up delivery",metric:(await doubleLater(6)) + " energy delivered",items:["Negative adjustment: " + await doubleLater(-3)]})',
    'Double the delivered value', 'Add two to it instead', 'value * 2', 'value + 2',
    ['Receive the reward amount.', 'Return a promise containing the amount.', 'Finish the delivery helper.'],
    'What value does this promise resolve to after each then?');
  story('async-await', 'Wait for the snack truck', '🚚', '“Load quantities, then total them.”',
    'The list is not here yet. Wait for the loader’s answer before treating it like an array.',
    'Load the local sample [2, 4, 6] and return a total of 12. An empty load should total zero.',
    'Does this draft wait for the loader before calculating?', ['Yes', 'No — it ignores the loader'], 1, 'It returns zero immediately. The async keyword alone does not call or await the loader.',
    '({title:"Snack-truck arrival",metric:(await loadTotal(async () => [2,4,6])) + " snacks ready",items:["Empty delivery: " + await loadTotal(async () => [])]})',
    'Wait, then total the delivery', 'Total an empty list instead', 'const values = await load();', 'const values = [];',
    ['Receive a function that loads the data.', 'Use the loader’s answer here.', 'Finish the async calculation.'],
    'Which lines need the answer before they can continue?');
  story('errors', 'Give broken saves a soft landing', '🛟', '“Read a save file without crashing.”',
    'Sometimes a file is broken. Handle that case deliberately while still accepting valid data.',
    'Read valid JSON. Return null for broken text, and preserve a valid zero.',
    'What does the draft return for valid JSON?', ['The saved data', 'null'], 1, 'It always returns the fallback, even when parsing would succeed.',
    '({title:"Save-file rescue",metric:JSON.stringify(safeParse(JSON.stringify({ok:true}))),items:["Broken file: " + JSON.stringify(safeParse("oops")),"A saved zero: " + JSON.stringify(safeParse("0"))]})',
    'Read valid data; use null on errors', 'Use an empty object for errors', 'catch { return null; }', 'catch { return {}; }',
    ['Receive the text that might contain JSON.', 'The draft returns the fallback without trying to read anything.', 'Finish the safe reader.'],
    'Which errors are expected, and what should the user see when one happens?');
  story('event-loop', 'Put the show in the right order', '🎬', '“Tell me when synchronous and promise work happens.”',
    'The order you read code is not always the order callbacks run. A promise callback waits for the current synchronous work.',
    'Record start, then end, then promise. The promise callback belongs after the synchronous marker.',
    'What has the unfinished draft recorded when it finishes?', ['start, end, promise', 'Only start'], 1, 'Its callback is empty, and the synchronous end marker is still missing.',
    '({title:"Behind the scenes",metric:"The running order",items:result.map((item,i) => (i+1) + ". " + item)})',
    'Finish sync work before the callback', 'Call the sync marker promise too', 'result.push("end")', 'result.push("promise")',
    ['Start an empty event log.', 'Record the first synchronous action.', 'Schedule a promise callback.', 'The callback’s action belongs here.', 'Finish scheduling the callback.', 'The last synchronous marker belongs here.', 'Wait for the scheduled promise before inspecting the result.'],
    'Which work is synchronous, and which work is queued for later?');
  story('generators', 'Deal cards one at a time', '🃏', '“Give me the next card number when I ask.”',
    'A generator can hand out a sequence lazily. yield pauses after each item instead of finishing the function.',
    'Deal 0, 1, 2, 3 for range(4), and nothing for range(0).',
    'How many cards does this draft deal for range(4)?', ['Four', 'Just one: 0'], 1, 'There is only one yield and no loop to create more items.',
    '({title:"Card dealer",metric:[...range(4)].length + " cards dealt",items:[...range(4)].map(n => "Card " + n)})',
    'Deal each card below the limit', 'Deal the limit itself as an extra card', 'i < n', 'i <= n',
    ['Create a generator, marked by the star.', 'Hand out one value. A loop will make this repeat.', 'Finish the generator.'],
    'Is this sequence produced all at once or requested one item at a time?');
  story('immutability', 'Remix a profile, keep the original', '🧬', '“Make a renamed copy without changing the old profile.”',
    'A safe remix changes a new object. Other screens that still use the old object should not change unexpectedly.',
    'Return a new profile named Casey, keeping the original Alex profile untouched.',
    'What name does the draft’s returned profile have?', ['Casey', 'Alex'], 1, 'Returning user gives back the original object without renaming it.',
    '(() => { const original = {name:"Alex",score:3}; const copy = rename(original,"Casey"); return {title:"Profile remix",metric:"Copy: " + copy.name,items:["Original: " + original.name,"Different objects: " + (copy !== original)]}; })()',
    'Copy the profile and replace its name', 'Copy it but ignore the new name', '{ ...user, name }', '{ ...user }',
    ['Receive an existing object and the requested name.', 'The draft returns the same object.', 'Finish the profile helper.'],
    'Does this operation mutate the original, or return a new value?');
  story('modules', 'Pack a feature for another app', '🧩', '“Make this helper reusable in another file.”',
    'A module exposes the pieces another file can import. Named exports and a default export are two different doors.',
    'Export double(n) and the default studio name. Another file should be able to double 4 to 8.',
    'What does the draft’s double(4) return?', ['8', '4'], 1, 'It exports the function, but the body still returns n unchanged.',
    '({title:"Feature package",metric:"double(4) → " + module.double(4),items:["Default label: " + module.default,"double(-2) → " + module.double(-2)]})',
    'Export a working doubler', 'Export an add-two helper instead', 'n * 2', 'n + 2',
    ['Make this function a named export.', 'This is what another file gets when it calls the function.', 'Finish the function.', 'The module’s default export is its label.'],
    'Which values are exported, and how should another file import them?');
  story('capstone', 'Ship a tiny quest board', '🗺️', '“Add quests, tick them off, and show what’s done.”',
    'Now combine the pieces: a list, objects, reusable functions, and updates that leave the old board alone.',
    'Add quests, toggle only the matching one, and list completed titles. Keep existing tasks unchanged.',
    'Does the draft actually add a new quest?', ['Yes', 'No — it returns the old list'], 1, 'The placeholder helper never puts a new task into the array.',
    '(() => { let tasks = addTask([],1,"Launch a tiny app"); tasks = addTask(tasks,2,"Celebrate the win"); tasks = toggleTask(tasks,1); return {title:"Your quest board",metric:completedTitles(tasks).length + " quest complete",items:tasks.map(task => (task.done ? "✓ " : "○ ") + task.title)}; })()',
    'Show completed quests', 'Show incomplete quests as completed', 'task => task.done', 'task => !task.done',
    ['This helper needs to add a task without changing the old array.', 'This helper needs to toggle only the requested task.', 'This helper needs to pick completed tasks and return their titles.'],
    'Can you walk me through one task from creation to completion, including the edge cases?');
  // Keep old IDs, drafts, and completion markers; add the new presentation in place.
  for (const entry of remixStories) {
    const lesson = lessons.find(item => item.id === entry.id);
    if (!lesson) throw new Error('Missing remix lesson: ' + entry.id);
    lesson.originalTitle = lesson.title;
    lesson.deepConcept = lesson.concept;
    if (entry.id === 'destructuring') lesson.starter += '\nconst name = "name";\nconst city = "city";\nconst first = 0;\nconst rest = [];';
    const other = lesson.solution.replace(entry.find, entry.replace);
    if (other === lesson.solution) throw new Error('Missing remix variation: ' + entry.id);
    Object.assign(lesson, {
      title: entry.title, icon: entry.icon, prompt: entry.prompt, concept: entry.intro, task: 'Play the AI draft. ' + entry.task,
      badge: entry.title, minutes: entry.id === 'capstone' ? '8–10 MIN' : '3–5 MIN',
      prediction: entry.prediction, preview: 'widget', previewExpression: entry.previewExpression,
      lines: entry.lines, takeaway: 'That clicked: ' + entry.intro + ' Next time, ask AI: “' + entry.ask + '”',
      remix: { kind: 'snippet', label: 'What would you try?', options: [['original','AI draft',lesson.starter],['remix',entry.goodLabel,lesson.solution],['twist',entry.otherLabel,other]] }
    });
    if (lesson.id === 'destructuring') lesson.lines = ['The profile contains a name and a city.','Scores are ordered values.','The original draft has not unpacked them yet.','This placeholder is text, not the profile’s actual name.','This placeholder is not the actual city.','The first score has not been read.','The remaining scores have not been collected.'];
  }


  const missions = [
    {
      id: 'remix-hello', title: 'Make it say your name', icon: '👋', badge: 'Made it personal', minutes: '2 MIN',
      prompt: '“Make me a welcome screen.”',
      concept: 'The AI made the screen. You get to make it yours. A variable is just a named box holding a value; a string is a piece of text.',
      task: 'First, play the original. Then swap friend for your own name and play your remix. Watch the welcome card change.',
      starter: 'const name = "friend";\nconst message = "Hey, " + name + " 👋";\nconsole.log(message);',
      solution: 'const name = "Alex";\nconst message = "Hey, " + name + " 👋";\nconsole.log(message);',
      checks: [{ label: 'Make the welcome card yours', expression: 'name.trim().length > 0 && name !== "friend" && message === "Hey, " + name + " 👋"', expected: true }],
      previewExpression: 'message',
      hints: ['Change friend inside the quotes to your own name. The quick control can do this for you.', 'The + signs join the three pieces of text. The name changes; the surrounding message stays the same.'],
      lines: ['Store a name in a box labelled name. const means this box will not be reassigned in this run.', 'Join the greeting, the name, and the wave into one message.', 'Print the message so we can see what happened.'],
      prediction: ['Before you play: what will the original card say?', ['Hey, friend 👋', 'Hey, name 👋', 'Just 👋'], 0, 'name is a label; JavaScript uses the value inside it: friend.'],
      remix: { kind: 'text', variable: 'name', label: 'Who are we welcoming?', initial: 'friend' }, preview: 'greeting',
      takeaway: 'You just changed a feature without asking AI to rebuild it. Next time you see const, look for the value you can change.'
    },
    {
      id: 'remix-cart', title: 'Give your cart a brain', icon: '🎟️', badge: 'Did the math', minutes: '2 MIN',
      prompt: '“Add a total to my ticket checkout.”',
      concept: 'A checkout total is a little calculation, not magic. Change one input and the same rule gives you a new answer.',
      task: 'Tickets cost $12, plus a $3 booking fee for the whole order. Move the ticket slider to 3, then play your remix.',
      starter: 'const quantity = 1;\nconst price = 12;\nconst fee = 3;\nconst total = quantity * price + fee;\nconsole.log(total);',
      solution: 'const quantity = 3;\nconst price = 12;\nconst fee = 3;\nconst total = quantity * price + fee;\nconsole.log(total);',
      checks: [{ label: 'Three tickets plus one booking fee', expression: 'total', expected: 39 }, { label: 'The quantity is three', expression: 'quantity', expected: 3 }],
      hints: ['Move the slider to 3, or change const quantity = 1 to const quantity = 3.', '* multiplies. Multiplication happens before addition, so the booking fee is added once.'],
      lines: ['How many tickets are in this order? Start with one.', 'The cost of each ticket is twelve.', 'One booking fee for the whole order.', 'Multiply tickets by price, then add the fee once.', 'Print the result.'],
      prediction: ['One ticket. A $3 fee. What total will you see?', ['$15', '$123', '$36'], 0, 'These values are numbers, so JavaScript multiplies and adds them.'],
      remix: { kind: 'range', variable: 'quantity', label: 'Tickets in your cart', initial: 1, min: 1, max: 5 }, preview: 'receipt',
      takeaway: 'You now know where a calculated price comes from. A useful AI follow-up: “Show me the inputs and the rule that makes this total.”'
    },
    {
      id: 'remix-gate', title: 'Unlock the secret room', icon: '🔑', badge: 'Found the rule', minutes: '2 MIN',
      prompt: '“Unlock a bonus when someone earns five points.”',
      concept: 'A condition asks a yes-or-no question. Your app uses the answer to decide what happens next.',
      task: 'Play with the points. Find the smallest number that opens the room, then play it. The rule is five or more.',
      starter: 'const points = 2;\nconst unlocked = points >= 5;\nconsole.log(unlocked);',
      solution: 'const points = 5;\nconst unlocked = points >= 5;\nconsole.log(unlocked);',
      checks: [{ label: 'The secret room is open', expression: 'unlocked', expected: true }, { label: 'Find the smallest winning score', expression: 'points', expected: 5 }],
      hints: ['Try 4, then 5. What changed?', '>= means greater than or equal to. Five itself counts.'],
      lines: ['Store the player’s score.', 'Ask whether the score is at least five. The answer is true or false.', 'Print that yes-or-no answer.'],
      prediction: ['With two points, is the room unlocked?', ['Not yet', 'Yes!'], 0, 'Two is less than five, so the condition is false.'],
      remix: { kind: 'range', variable: 'points', label: 'Your points', initial: 2, min: 0, max: 8 }, preview: 'gate',
      takeaway: 'Every “only if” feature has a rule like this. You can now ask AI: “What condition controls this button, and what happens at the boundary?”'
    },
    {
      id: 'remix-filter', title: 'Tame a messy feed', icon: '🪄', badge: 'Curated the feed', minutes: '3 MIN',
      prompt: '“Let me show just my work ideas.”',
      concept: 'A filter walks through a list and keeps the items that match a rule. The original list stays intact.',
      task: 'Play the original feed, then choose Work and play again. Your mini app should keep the two work ideas.',
      starter: 'const category = "all";\nconst ideas = [\n  { title: "Launch a tiny app", tag: "work" },\n  { title: "Plan a pizza night", tag: "fun" },\n  { title: "Fix the signup flow", tag: "work" }\n];\nconst visible = ideas\n  .filter(idea => category === "all" || idea.tag === category)\n  .map(idea => idea.title);\nconsole.log(visible);',
      solution: 'const category = "work";\nconst ideas = [\n  { title: "Launch a tiny app", tag: "work" },\n  { title: "Plan a pizza night", tag: "fun" },\n  { title: "Fix the signup flow", tag: "work" }\n];\nconst visible = ideas\n  .filter(idea => category === "all" || idea.tag === category)\n  .map(idea => idea.title);\nconsole.log(visible);',
      checks: [{ label: 'Keep just the work ideas', expression: 'visible', expected: ['Launch a tiny app', 'Fix the signup flow'] }],
      hints: ['Choose Work in the quick controls, or change category from "all" to "work".', 'filter chooses the items. map pulls out just their titles. These two jobs often travel together.'],
      lines: ['Which category does the user want?', 'Start a list of ideas.', 'An idea is an object: a title and a tag.', 'This idea belongs to the fun category.', 'Another work idea.', 'Close the list.', 'Build a new list for the screen.', 'Keep everything when the category is all; otherwise keep matching tags.', 'Turn each matching object into its title.', 'Print the titles.'],
      prediction: ['With the category set to all, how many ideas will appear?', ['All three', 'Only the two work ideas', 'None'], 0, 'The rule explicitly keeps every idea when category is "all".'],
      remix: { kind: 'choices', variable: 'category', label: 'What belongs in your feed?', initial: 'all', options: [['all', 'Everything'], ['work', 'Work'], ['fun', 'Fun']] }, preview: 'feed',
      takeaway: 'You just controlled what a screen shows. When AI writes filter or map, ask which items survive and what each item becomes.'
    },
    {
      id: 'remix-bug', title: 'Catch a sneaky AI bug', icon: '🕵️', badge: 'Caught the bug', minutes: '3 MIN',
      prompt: '“Add $3 shipping to a $12 product.”',
      concept: 'AI code can look reasonable and still be wrong. "12" is text; 12 is a number. With text, + can join things instead of adding them.',
      task: 'Play the suspicious code. Then pick the fix that turns the price into a number before adding shipping. You want $15, not $123.',
      starter: 'const price = "12";\nconst total = price + 3;\nconsole.log(total);',
      solution: 'const price = "12";\nconst total = Number(price) + 3;\nconsole.log(total);',
      checks: [{ label: 'The checkout shows fifteen', expression: 'total', expected: 15 }, { label: 'The result is a number', expression: 'typeof total', expected: 'number' }],
      hints: ['The quote marks are the clue. Convert the text price with Number(price).', 'Number(price) + 3 converts first, then adds. Number(price + 3) joins first and converts the wrong value.'],
      lines: ['The quotes make this a string: text that happens to contain digits.', 'This is the suspicious line. Text + a number can become joined text.', 'Print what the app would use as its total.'],
      prediction: ['What does this slightly dodgy checkout produce?', ['$15', '$123', 'An error'], 1, '"12" + 3 joins the characters into "123". Nothing crashes, which makes this bug easy to miss.'],
      remix: { kind: 'fix', label: 'Which fix would you ship?', options: [['price + 3', 'Leave it as it is'], ['Number(price) + 3', 'Convert, then add'], ['Number(price + 3)', 'Join, then convert']] }, preview: 'receipt',
      takeaway: 'That was debugging. You checked the result instead of trusting code that looked plausible. Ask AI: “Are these values strings or numbers?”'
    },
    {
      id: 'remix-async', title: 'Stop serving “almost ready”', icon: '🍕', badge: 'Got the timing', minutes: '3 MIN',
      prompt: '“Load an idea, then put it on the screen.”',
      concept: 'An async function gives you a promise: an answer that may arrive later. await gets the answer before the next line uses it. This mission uses local pretend data.',
      task: 'Play the original. It has a promise instead of a useful label. Add await with the quick fix, then play it again.',
      starter: 'async function loadIdea() {\n  return "Ready to build ✨";\n}\nconst label = loadIdea();\nconsole.log(label);',
      solution: 'async function loadIdea() {\n  return "Ready to build ✨";\n}\nconst label = await loadIdea();\nconsole.log(label);',
      checks: [{ label: 'Show the answer, not the promise', expression: 'typeof label === "string" ? label : "Still holding a promise…"', expected: 'Ready to build ✨' }],
      hints: ['Choose Wait for the answer, or add await just before loadIdea() on the label line.', 'An async function always returns a promise, even when its body returns a simple string.'],
      lines: ['Define a function that returns its answer through a promise.', 'This is the answer we eventually want.', 'Finish the function.', 'Without await, label holds the promise. With await, it holds the answer.', 'Print the label.'],
      prediction: ['Does label already contain the text we want?', ['Yes, it is the finished text', 'Not yet: it holds a promise'], 1, 'Calling an async function gives you a promise. await unwraps the answer for this part of the program.'],
      remix: { kind: 'await', label: 'What should the app use?', options: [['loadIdea()', 'Take the promise'], ['await loadIdea()', 'Wait for the answer']] }, preview: 'greeting',
      takeaway: 'You just spotted a timing problem. When AI gives you async code, ask: “Which lines need the answer before they can continue?”'
    }
  ];
  function remixCode(mission, value) {
    const remix = mission.remix;
    if (remix.kind === 'text') {
      if (typeof value !== 'string' || value.length > 24) throw new Error('Use a name of 24 characters or fewer.');
      return mission.starter.replace(/^const name = .*;$/m, 'const name = ' + JSON.stringify(value) + ';');
    }
    if (remix.kind === 'range') {
      const number = Number(value);
      if (!Number.isInteger(number) || number < remix.min || number > remix.max) throw new Error('Choose a number on the slider.');
      return mission.starter.replace(new RegExp('^const ' + remix.variable + ' = .*;$', 'm'), 'const ' + remix.variable + ' = ' + number + ';');
    }
    if (!remix.options.some(option => option[0] === value)) throw new Error('Choose one of the available remixes.');
    if (remix.kind === 'snippet') return remix.options.find(option => option[0] === value)[2];
    if (remix.kind === 'choices') return mission.starter.replace(/^const category = .*;$/m, 'const category = ' + JSON.stringify(value) + ';');
    if (remix.kind === 'fix') return mission.starter.replace(/^const total = .*;$/m, 'const total = ' + value + ';');
    return mission.starter.replace(/^const label = .*;$/m, 'const label = ' + value + ';');
  }
  root.StudioCurriculum = { units, lessons, missions, remixCode };
  if (typeof module !== 'undefined') module.exports = { units, lessons, missions, remixCode };
})(typeof window === 'undefined' ? globalThis : window);
