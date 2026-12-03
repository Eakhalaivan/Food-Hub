import { Router, Request, Response } from "express";
import { Op } from "sequelize";
import { Item, Category, SubCategory } from "../../database";
import { verifyToken, restaurantOnly, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

export const categoriesRouter = Router();
export const subcategoriesRouter = Router();
export const itemsRouter = Router();

// ==========================================
// CATEGORIES ROUTER
// ==========================================

categoriesRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const categories = await Category.findAll({
      include: [{ model: SubCategory }],
      order: [["sort_order", "ASC"]],
    });
    return sendSuccess(res, categories);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

categoriesRouter.post("/", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, sort_order, image } = req.body;
    if (!name) return sendError(res, "Category name is required", 400);

    const cat = await Category.create({ name, sort_order: sort_order || 0, image });
    return sendSuccess(res, cat, "Category created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

categoriesRouter.put("/:id", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cat = await Category.findByPk(req.params.id as any);
    if (!cat) return sendError(res, "Category not found", 404);
    await cat.update(req.body);
    return sendSuccess(res, cat, "Category updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

categoriesRouter.delete("/:id", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cat = await Category.findByPk(req.params.id as any);
    if (!cat) return sendError(res, "Category not found", 404);
    await cat.destroy();
    return sendSuccess(res, null, "Category deleted");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// ==========================================
// SUBCATEGORIES ROUTER
// ==========================================

subcategoriesRouter.get("/", async (req: Request, res: Response) => {
  try {
    const { category_id } = req.query;
    const where: any = {};
    if (category_id) where.category_id = category_id;

    const subcategories = await SubCategory.findAll({
      where,
      include: [{ model: Category }],
      order: [["sort_order", "ASC"]],
    });
    return sendSuccess(res, subcategories);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

subcategoriesRouter.post("/", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { category_id, name, sort_order } = req.body;
    if (!category_id || !name) return sendError(res, "category_id and name are required", 400);

    const sub = await SubCategory.create({ category_id, name, sort_order: sort_order || 0 });
    return sendSuccess(res, sub, "Subcategory created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

subcategoriesRouter.delete("/:id", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const sub = await SubCategory.findByPk(req.params.id as any);
    if (!sub) return sendError(res, "Subcategory not found", 404);
    await sub.destroy();
    return sendSuccess(res, null, "Subcategory deleted");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// ==========================================
// ITEMS ROUTER
// ==========================================

itemsRouter.get("/", async (req: Request, res: Response) => {
  try {
    const { category_id, restaurant_id, branch_id, search, is_popular, is_featured } = req.query;
    const where: any = {};

    if (category_id) where.category_id = category_id;
    if (restaurant_id) where.restaurant_id = restaurant_id;
    if (branch_id) where.branch_id = branch_id;
    if (is_popular !== undefined) where.is_popular = is_popular === "true";
    if (is_featured !== undefined) where.is_featured = is_featured === "true";

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const items = await Item.findAll({
      where,
      include: [
        { model: Category },
        { model: SubCategory },
      ],
      order: [["id", "ASC"]],
    });

    return sendSuccess(res, items);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

itemsRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const item = await Item.findByPk(req.params.id as any, {
      include: [{ model: Category }, { model: SubCategory }],
    });
    if (!item) return sendError(res, "Item not found", 404);
    return sendSuccess(res, item);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

itemsRouter.post("/", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = await Item.create(req.body);
    return sendSuccess(res, item, "Item created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

itemsRouter.put("/:id", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = await Item.findByPk(req.params.id as any);
    if (!item) return sendError(res, "Item not found", 404);
    await item.update(req.body);
    return sendSuccess(res, item, "Item updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

itemsRouter.patch("/:id/stock", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = await Item.findByPk(req.params.id as any);
    if (!item) return sendError(res, "Item not found", 404);
    const { stock_quantity } = req.body;
    await item.update({
      stock_quantity: Number(stock_quantity),
      availability: Number(stock_quantity) > 0,
    });
    return sendSuccess(res, item, "Stock updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

itemsRouter.patch("/:id/availability", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = await Item.findByPk(req.params.id as any);
    if (!item) return sendError(res, "Item not found", 404);
    const { availability } = req.body;
    await item.update({ availability: Boolean(availability) });
    return sendSuccess(res, item, "Availability updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

itemsRouter.delete("/:id", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = await Item.findByPk(req.params.id as any);
    if (!item) return sendError(res, "Item not found", 404);
    await item.destroy();
    return sendSuccess(res, null, "Item deleted");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// ==========================================
// UNIFIED MENUS ROUTER
// ==========================================

const menuRouter = Router();
menuRouter.use("/categories", categoriesRouter);
menuRouter.use("/subcategories", subcategoriesRouter);
menuRouter.use("/items", itemsRouter);

export default menuRouter;
