const sequelize = require("./config/database");
const Category = require("./models/Category");
const SubCategory = require("./models/SubCategory");
const Item = require("./models/Item");

async function seedNonVeg() {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully.");

    // 1. Ensure Category "Non Veg" exists
    let [category] = await Category.findOrCreate({
      where: { name: "Non Veg" },
      defaults: {
        name: "Non Veg",
        sort_order: 9,
      },
    });
    console.log(`Non Veg Category ID: ${category.id}`);

    // 2. Ensure Subcategories for Non Veg exist
    const subcategoryNames = [
      "Non Veg Specials",
      "Biryani & Rice",
      "Tandoor & Starters",
      "Curries & Gravies",
    ];

    const subCategoryMap = {};
    for (let i = 0; i < subcategoryNames.length; i++) {
      const name = subcategoryNames[i];
      let [subcat] = await SubCategory.findOrCreate({
        where: { category_id: category.id, name },
        defaults: {
          category_id: category.id,
          name,
          sort_order: i + 1,
        },
      });
      subCategoryMap[name] = subcat.id;
    }
    console.log("Subcategories verified:", subCategoryMap);

    // 3. Define 4 Rich Non Veg Dishes
    const nonVegItems = [
      {
        name: "Chicken Biryani",
        category_id: category.id,
        sub_category_id: subCategoryMap["Biryani & Rice"] || subCategoryMap["Non Veg Specials"],
        restaurant_name: "Tomato Restaurant",
        price: 280.00,
        description: "Fragrant royal basmati rice layered with tender spiced chicken, saffron milk, fresh mint, and caramelized onions.",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
        images: [
          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80"
        ],
        stock_quantity: 15,
        availability: true, // AVAILABLE
        preparation_time: 25,
        food_type: "Non-Veg",
        spice_level: "MEDIUM",
        calories: 550,
        serves: 1,
        is_popular: true,
        is_featured: true,
        sort_order: 1,
      },
      {
        name: "Butter Chicken",
        category_id: category.id,
        sub_category_id: subCategoryMap["Curries & Gravies"] || subCategoryMap["Non Veg Specials"],
        restaurant_name: "Tomato Restaurant",
        price: 320.00,
        description: "Tender boneless chicken roasted in a clay oven and simmered in a velvety tomato, butter, and cashew nut cream gravy.",
        image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80",
        images: [
          "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80"
        ],
        stock_quantity: 8,
        availability: true, // AVAILABLE
        preparation_time: 20,
        food_type: "Non-Veg",
        spice_level: "MILD",
        calories: 480,
        serves: 2,
        is_popular: true,
        is_featured: false,
        sort_order: 2,
      },
      {
        name: "Grilled Fish Tikka",
        category_id: category.id,
        sub_category_id: subCategoryMap["Tandoor & Starters"] || subCategoryMap["Non Veg Specials"],
        restaurant_name: "Tomato Restaurant",
        price: 350.00,
        description: "Fresh boneless fish cubes marinated in ajwain, Kashmiri chilies, mustard oil, and yogurt, char-grilled to perfection.",
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=80",
        images: [
          "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=80"
        ],
        stock_quantity: 0, // OUT OF STOCK
        availability: true,
        preparation_time: 20,
        food_type: "Non-Veg",
        spice_level: "MEDIUM",
        calories: 320,
        serves: 1,
        is_popular: false,
        is_featured: false,
        sort_order: 3,
      },
      {
        name: "Crispy Chicken Wings",
        category_id: category.id,
        sub_category_id: subCategoryMap["Tandoor & Starters"] || subCategoryMap["Non Veg Specials"],
        restaurant_name: "Tomato Restaurant",
        price: 240.00,
        description: "Golden crispy fried chicken wings tossed in fiery peri-peri seasoning and served with creamy garlic herb dipping sauce.",
        image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&auto=format&fit=crop&q=80",
        images: [
          "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&auto=format&fit=crop&q=80"
        ],
        stock_quantity: 10,
        availability: false, // UNAVAILABLE (Offline toggle demo)
        preparation_time: 15,
        food_type: "Non-Veg",
        spice_level: "HIGH",
        calories: 420,
        serves: 1,
        is_popular: false,
        is_featured: false,
        sort_order: 4,
      },
    ];

    for (const itemData of nonVegItems) {
      const [item, created] = await Item.findOrCreate({
        where: { name: itemData.name, category_id: category.id },
        defaults: itemData,
      });

      if (!created) {
        await item.update(itemData);
        console.log(`Updated existing item: ${itemData.name} (Stock: ${itemData.stock_quantity}, Avail: ${itemData.availability})`);
      } else {
        console.log(`Created new item: ${itemData.name} (Stock: ${itemData.stock_quantity}, Avail: ${itemData.availability})`);
      }
    }

    console.log("✅ Successfully seeded 4 Non-Veg dishes with Available, Out of Stock, and Unavailable statuses.");
  } catch (error) {
    console.error("Error seeding Non Veg items:", error);
  } finally {
    await sequelize.close();
  }
}

seedNonVeg();
