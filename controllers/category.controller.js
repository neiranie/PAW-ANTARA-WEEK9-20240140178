const { Category, Todo } = require("../models");
const sendResponse = require("../utils/response");

// GET /api/categories -> ambil semua kategori milik user yg login
async function getCategories(req, res) {
  try {
    const categories = await Category.findAll({
      where: { user_id: req.session.userId },
      order: [["createdAt", "ASC"]],
    });

    return sendResponse(res, {
      message: "Berhasil ambil kategori",
      data: categories,
    });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

// POST /api/categories -> tambah kategori baru
async function addCategory(req, res) {
  try {
    const { name, color } = req.body;

    if (!name) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: "name wajib diisi",
      });
    }

    const category = await Category.create({
      name,
      color: color || "#3b82f6",
      user_id: req.session.userId,
    });

    return sendResponse(res, {
      code: 201,
      message: "Kategori berhasil ditambahkan",
      data: category,
    });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

// PUT /api/categories/:id -> update kategori (name / color)
async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name, color } = req.body;

    const category = await Category.findOne({
      where: { id, user_id: req.session.userId },
    });
    if (!category) {
      return sendResponse(res, {
        code: 404,
        success: false,
        message: "Kategori tidak ditemukan",
      });
    }

    if (name !== undefined) category.name = name;
    if (color !== undefined) category.color = color;
    await category.save();

    return sendResponse(res, {
      message: "Kategori berhasil diupdate",
      data: category,
    });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

// DELETE /api/categories/:id -> hapus kategori
// todo yg punya category_id ini otomatis jadi null (lihat relasi di todo.model.js)
async function deleteCategory(req, res) {
  try {
    const { id } = req.params;

    const category = await Category.findOne({
      where: { id, user_id: req.session.userId },
    });
    if (!category) {
      return sendResponse(res, {
        code: 404,
        success: false,
        message: "Kategori tidak ditemukan",
      });
    }

    await category.destroy();

    // lepas relasi todo yg masih nunjuk ke kategori ini
    await Todo.update(
      { category_id: null },
      { where: { category_id: id, user_id: req.session.userId } },
    );

    return sendResponse(res, { message: "Kategori berhasil dihapus" });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: err.message,
    });
  }
}

module.exports = { getCategories, addCategory, updateCategory, deleteCategory };
