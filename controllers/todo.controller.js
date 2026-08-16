const { Todo, Category } = require("../models");
const sendResponse = require("../utils/response");

// GET /todos -> ambil semua todo milik user yg login
// bisa difilter pake query ?category_id=xx atau ?is_done=true/false
async function getTodos(req, res) {
  try {
    const { category_id, is_done } = req.query;

    const where = { user_id: req.session.userId };
    if (category_id !== undefined) where.category_id = category_id;
    if (is_done !== undefined) where.is_done = is_done === "true";

    const todos = await Todo.findAll({
      where,
      include: [{ model: Category, attributes: ["id", "name", "color"] }],
      order: [["createdAt", "DESC"]],
    });

    return sendResponse(res, { message: "Berhasil ambil todo", data: todos });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

// POST /todos -> tambah todo baru
async function addTodo(req, res) {
  try {
    const { title, category_id } = req.body;

    if (!title) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: "title wajib diisi",
      });
    }

    // kalo dikirim category_id, pastiin kategori itu emang punya user ini
    if (category_id) {
      const category = await Category.findOne({
        where: { id: category_id, user_id: req.session.userId },
      });
      if (!category) {
        return sendResponse(res, {
          code: 400,
          success: false,
          message: "Kategori tidak valid",
        });
      }
    }

    const todo = await Todo.create({
      title,
      category_id: category_id || null,
      user_id: req.session.userId,
    });

    const todoWithCategory = await Todo.findOne({
      where: { id: todo.id },
      include: [{ model: Category, attributes: ["id", "name", "color"] }],
    });

    return sendResponse(res, {
      code: 201,
      message: "Todo berhasil ditambahkan",
      data: todoWithCategory,
    });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

// PUT /todos/:id -> update todo (title / is_done / category_id)
async function updateTodo(req, res) {
  try {
    const { id } = req.params;
    const { title, is_done, category_id } = req.body;

    const todo = await Todo.findOne({
      where: { id, user_id: req.session.userId },
    });
    if (!todo) {
      return sendResponse(res, {
        code: 404,
        success: false,
        message: "Todo tidak ditemukan",
      });
    }

    if (category_id) {
      const category = await Category.findOne({
        where: { id: category_id, user_id: req.session.userId },
      });
      if (!category) {
        return sendResponse(res, {
          code: 400,
          success: false,
          message: "Kategori tidak valid",
        });
      }
    }

    if (title !== undefined) todo.title = title;
    if (is_done !== undefined) todo.is_done = is_done;
    if (category_id !== undefined) todo.category_id = category_id || null;
    await todo.save();

    const updated = await Todo.findOne({
      where: { id: todo.id },
      include: [{ model: Category, attributes: ["id", "name", "color"] }],
    });

    return sendResponse(res, { message: "Todo berhasil diupdate", data: updated });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

// DELETE /todos/:id
async function deleteTodo(req, res) {
  try {
    const { id } = req.params;

    const todo = await Todo.findOne({
      where: { id, user_id: req.session.userId },
    });
    if (!todo) {
      return sendResponse(res, {
        code: 404,
        success: false,
        message: "Todo tidak ditemukan",
      });
    }

    await todo.destroy();

    return sendResponse(res, { message: "Todo berhasil dihapus" });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

module.exports = { getTodos, addTodo, updateTodo, deleteTodo };
