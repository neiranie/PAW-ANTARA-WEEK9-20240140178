// ===== State =====
let categories = [];
let activeCategoryId = null; // null = semua
let activeStatusFilter = "all"; // all | true | false

// ===== Elements =====
const categoryForm = document.getElementById("categoryForm");
const categoryInput = document.getElementById("categoryInput");
const categoryColor = document.getElementById("categoryColor");
const categoryList = document.getElementById("categoryList");
const categoryCount = document.getElementById("categoryCount");
const categoryEmpty = document.getElementById("categoryEmpty");
const todoCategorySelect = document.getElementById("todoCategorySelect");

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const todoCount = document.getElementById("todoCount");
const todoEmpty = document.getElementById("todoEmpty");
const panelTitle = document.getElementById("panelTitle");

const logoutBtn = document.getElementById("logoutBtn");
const toast = document.getElementById("toast");

// ===== Helpers =====
function showToast(message, ok = true) {
  toast.textContent = message;
  toast.className =
    "toast " +
    (ok
      ? "bg-emerald-500/20 text-emerald-200 border border-emerald-500/40"
      : "bg-red-500/20 text-red-200 border border-red-500/40");
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2200);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Terjadi kesalahan");
  return json.data;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ===== Categories =====
async function loadCategories() {
  try {
    categories = await api("/api/categories");
    renderCategories();
    renderCategorySelect();
  } catch (err) {
    showToast(err.message, false);
  }
}

function renderCategories() {
  categoryCount.textContent = categories.length;
  categoryEmpty.classList.toggle("hidden", categories.length > 0);

  const allBtn = `
    <button data-id="" class="category-pill w-full text-left px-3 py-2 text-sm flex items-center justify-between ${
      activeCategoryId === null ? "active" : ""
    }" onclick="selectCategory(null, this)">
      <span>Semua Todo</span>
    </button>`;

  const items = categories
    .map(
      (c) => `
    <div class="category-pill flex items-center justify-between px-3 py-2 text-sm group ${
      activeCategoryId === c.id ? "active" : ""
    }">
      <button class="flex items-center gap-2 flex-1 text-left min-w-0" onclick="selectCategory(${c.id}, this)">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${c.color}"></span>
        <span class="truncate">${escapeHtml(c.name)}</span>
      </button>
      <button class="opacity-0 group-hover:opacity-100 text-xs px-1.5" style="color: var(--text-muted)" onclick="deleteCategory(${c.id})" title="Hapus kategori">✕</button>
    </div>`,
    )
    .join("");

  categoryList.innerHTML = allBtn + items;
}

function renderCategorySelect() {
  todoCategorySelect.innerHTML =
    `<option value="">Tanpa kategori</option>` +
    categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
}

function selectCategory(id, el) {
  activeCategoryId = id;
  panelTitle.textContent = id
    ? "Kategori: " + (categories.find((c) => c.id === id)?.name || "")
    : "Semua Todo";
  document.querySelectorAll(".category-pill").forEach((p) => p.classList.remove("active"));
  el.closest(".category-pill").classList.add("active");
  loadTodos();
}

categoryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name: categoryInput.value, color: categoryColor.value }),
    });
    categoryInput.value = "";
    await loadCategories();
    showToast("Kategori ditambahkan");
  } catch (err) {
    showToast(err.message, false);
  }
});

async function deleteCategory(id) {
  if (!confirm("Hapus kategori ini? Todo di dalamnya jadi tanpa kategori.")) return;
  try {
    await api(`/api/categories/${id}`, { method: "DELETE" });
    if (activeCategoryId === id) activeCategoryId = null;
    await loadCategories();
    await loadTodos();
    showToast("Kategori dihapus");
  } catch (err) {
    showToast(err.message, false);
  }
}

// ===== Todos =====
function setStatusFilter(filter, el) {
  activeStatusFilter = filter;
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
  el.classList.add("active");
  loadTodos();
}

async function loadTodos() {
  try {
    const params = new URLSearchParams();
    if (activeCategoryId) params.set("category_id", activeCategoryId);
    if (activeStatusFilter !== "all") params.set("is_done", activeStatusFilter);

    const todos = await api(`/api/todos?${params.toString()}`);
    renderTodos(todos);
  } catch (err) {
    showToast(err.message, false);
  }
}

function renderTodos(todos) {
  todoCount.textContent = `${todos.length} tugas`;
  todoEmpty.classList.toggle("hidden", todos.length > 0);

  todoList.innerHTML = todos
    .map((t) => {
      const cat = t.Category;
      return `
      <div class="todo-item fade-in flex items-center gap-4 px-5 py-4 ${t.is_done ? "is-done" : ""}">
        <div class="check-circle ${t.is_done ? "checked" : ""}" onclick="toggleTodo(${t.id}, ${!t.is_done})">
          ${t.is_done ? "✓" : ""}
        </div>
        <div class="flex-1 min-w-0">
          <p class="todo-title text-base truncate">${escapeHtml(t.title)}</p>
        </div>
        ${
          cat
            ? `<span class="category-chip" style="background:${cat.color}33; color:${cat.color}; border-color:${cat.color}66">${escapeHtml(cat.name)}</span>`
            : ""
        }
        <button class="btn-danger text-sm px-3.5 py-2 shrink-0" onclick="deleteTodo(${t.id})">Hapus</button>
      </div>`;
    })
    .join("");
}

todoForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api("/api/todos", {
      method: "POST",
      body: JSON.stringify({
        title: todoInput.value,
        category_id: todoCategorySelect.value || null,
      }),
    });
    todoInput.value = "";
    await loadTodos();
    showToast("Todo ditambahkan");
  } catch (err) {
    showToast(err.message, false);
  }
});

async function toggleTodo(id, is_done) {
  try {
    await api(`/api/todos/${id}`, {
      method: "PUT",
      body: JSON.stringify({ is_done }),
    });
    loadTodos();
  } catch (err) {
    showToast(err.message, false);
  }
}

async function deleteTodo(id) {
  try {
    await api(`/api/todos/${id}`, { method: "DELETE" });
    loadTodos();
    showToast("Todo dihapus");
  } catch (err) {
    showToast(err.message, false);
  }
}

// ===== Logout =====
logoutBtn.addEventListener("click", async () => {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    window.location.href = "/login";
  }
});

// ===== Init =====
(async function init() {
  await loadCategories();
  await loadTodos();
})();
