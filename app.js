(() => {
  const STORAGE_KEY = 'mis-tareas-v1';
  const form = document.querySelector('#task-form');
  const input = document.querySelector('#task-input');
  const list = document.querySelector('#task-list');
  const emptyState = document.querySelector('#empty-state');
  const taskCount = document.querySelector('#task-count');
  const remainingCount = document.querySelector('#remaining-count');
  const clearCompletedButton = document.querySelector('#clear-completed');
  const filterButtons = [...document.querySelectorAll('.filter-button')];

  let tasks = loadTasks();
  let currentFilter = 'all';

  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter((task) => task && typeof task.id === 'string' && typeof task.text === 'string' && typeof task.completed === 'boolean');
    } catch (error) {
      console.warn('No se pudieron cargar las tareas guardadas.', error);
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('No se pudieron guardar las tareas en este dispositivo.', error);
    }
  }

  function render() {
    const visibleTasks = tasks.filter((task) => {
      if (currentFilter === 'active') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });
    list.replaceChildren();

    for (const task of visibleTasks) {
      const item = document.createElement('li');
      item.className = `task-item${task.completed ? ' is-completed' : ''}`;

      const checkbox = document.createElement('input');
      checkbox.className = 'task-checkbox';
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', `${task.completed ? 'Marcar como pendiente' : 'Completar'}: ${task.text}`);
      checkbox.addEventListener('change', () => toggleTask(task.id));

      const text = document.createElement('span');
      text.className = 'task-text';
      text.textContent = task.text;

      const deleteButton = document.createElement('button');
      deleteButton.className = 'delete-button';
      deleteButton.type = 'button';
      deleteButton.textContent = '×';
      deleteButton.setAttribute('aria-label', `Eliminar tarea: ${task.text}`);
      deleteButton.addEventListener('click', () => deleteTask(task.id));

      item.append(checkbox, text, deleteButton);
      list.append(item);
    }

    const completed = tasks.filter((task) => task.completed).length;
    const remaining = tasks.length - completed;
    taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? 'tarea' : 'tareas'}`;
    remainingCount.textContent = `${remaining} ${remaining === 1 ? 'pendiente' : 'pendientes'}`;
    emptyState.hidden = visibleTasks.length > 0;
    if (tasks.length === 0) {
      emptyState.querySelector('.empty-title').textContent = 'Todo despejado';
      emptyState.querySelector('.empty-copy').textContent = 'Agrega una tarea y empieza a avanzar.';
    } else if (visibleTasks.length === 0) {
      emptyState.querySelector('.empty-title').textContent = currentFilter === 'active' ? '¡Todo listo!' : 'Aún no hay tareas completadas';
      emptyState.querySelector('.empty-copy').textContent = currentFilter === 'active' ? 'No tienes tareas pendientes.' : 'Cuando completes una tarea, aparecerá aquí.';
    }
    clearCompletedButton.disabled = completed === 0;
  }

  function toggleTask(id) {
    tasks = tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.focus();
      return;
    }
    tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`, text, completed: false });
    saveTasks();
    currentFilter = 'all';
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === currentFilter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    form.reset();
    render();
    input.focus();
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      currentFilter = button.dataset.filter;
      filterButtons.forEach((filterButton) => {
        const active = filterButton === button;
        filterButton.classList.toggle('is-active', active);
        filterButton.setAttribute('aria-pressed', String(active));
      });
      render();
    });
  });

  clearCompletedButton.addEventListener('click', () => {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
  });

  render();
})();
