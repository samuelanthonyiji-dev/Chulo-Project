const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const completedCount = document.getElementById('completed-count');
const contactForm = document.getElementById('contact-form');

const state = {
  tasks: []
};

function formatCount(value, label) {
  return `${value} ${label}${value === 1 ? '' : 's'}`;
}

function updateTaskStats() {
  const total = state.tasks.length;
  const done = state.tasks.filter(task => task.done).length;
  if (taskCount) taskCount.textContent = formatCount(total, 'task');
  if (completedCount) completedCount.textContent = formatCount(done, 'done');
}

function saveTasks() {
  window.localStorage.setItem('student-planner-tasks', JSON.stringify(state.tasks));
}

function loadTasks() {
  const saved = window.localStorage.getItem('student-planner-tasks');
  if (saved) {
    try {
      state.tasks = JSON.parse(saved);
    } catch (err) {
      state.tasks = [];
    }
  }
}

function createTaskItem(task) {
  const li = document.createElement('li');
  li.className = 'task-item';

  const content = document.createElement('p');
  content.textContent = task.title;
  if (task.done) {
    content.style.textDecoration = 'line-through';
    content.style.opacity = '0.7';
  }

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const toggleButton = document.createElement('button');
  toggleButton.type = 'button';
  toggleButton.textContent = task.done ? 'Undo' : 'Complete';
  toggleButton.addEventListener('click', () => {
    task.done = !task.done;
    renderTasks();
    saveTasks();
  });

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', () => {
    state.tasks = state.tasks.filter(item => item.id !== task.id);
    renderTasks();
    saveTasks();
  });

  actions.appendChild(toggleButton);
  actions.appendChild(deleteButton);
  li.appendChild(content);
  li.appendChild(actions);
  return li;
}

function renderTasks() {
  if (!taskList) return;
  taskList.innerHTML = '';
  state.tasks.forEach(task => taskList.appendChild(createTaskItem(task)));
  updateTaskStats();
}

if (taskForm) {
  loadTasks();
  renderTasks();

  taskForm.addEventListener('submit', event => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    state.tasks.push({
      id: Date.now(),
      title: text,
      done: false
    });

    taskInput.value = '';
    renderTasks();
    saveTasks();
  });
}

if (contactForm) {
  const fields = [
    {id: 'name', validator: value => value.trim().length > 0, message: 'Please enter your name.'},
    {id: 'email', validator: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), message: 'Please enter a valid email address.'},
    {id: 'phone', validator: value => /^[0-9]+$/.test(value), message: 'Phone number should contain only digits.'},
    {id: 'message', validator: value => value.trim().length > 0, message: 'Please enter a message.'}
  ];

  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    let valid = true;

    fields.forEach(field => {
      const input = document.getElementById(field.id);
      const error = document.getElementById(`${field.id}-error`);
      if (!input || !error) return;
      const value = input.value || '';
      const ok = field.validator(value);
      if (!ok) {
        valid = false;
        error.textContent = field.message;
      } else {
        error.textContent = '';
      }
    });

    const successMessage = document.getElementById('form-success');
    if (!successMessage) return;

    if (valid) {
      successMessage.textContent = 'Message ready to send. Thank you!';
      contactForm.reset();
    } else {
      successMessage.textContent = '';
    }
  });
}
