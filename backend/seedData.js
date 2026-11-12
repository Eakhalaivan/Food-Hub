const bcrypt = require("bcryptjs");
const Category = require("./models/Category");
const SubCategory = require("./models/SubCategory");
const Item = require("./models/item");
const User = require("./models/User");

const cloudinaryFoodBase =
  "https://res.cloudinary.com/s6chjv3q/image/upload/tomato-food-app/old-food-images";

const defaultCategories = [
  "Salad",
  "Rolls",
  "Deserts",
  "Sandwich",
  "Cake",
  "Pure Veg",
  "Pasta",
  "Noodles",
  "Non Veg",
];

const defaultFoods = [
  { name: "Greek salad", price: 12, category: "Salad", imgNum: 1, desc: "Fresh lettuce, cucumber, tomato and olives tossed with a light dressing." },
  { name: "Veg salad", price: 18, category: "Salad", imgNum: 2, desc: "Fresh mixed vegetables prepared with a healthy and refreshing dressing." },
  { name: "Clover Salad", price: 16, category: "Salad", imgNum: 3, desc: "A refreshing mix of fresh vegetables with a light and tasty dressing." },
  { name: "Chicken Salad", price: 24, category: "Salad", imgNum: 4, desc: "Tender chicken combined with fresh vegetables for a healthy meal." },
  { name: "Lasagna Rolls", price: 14, category: "Rolls", imgNum: 5, desc: "Delicious pasta rolls filled with rich and flavorful ingredients." },
  { name: "Peri Peri Rolls", price: 12, category: "Rolls", imgNum: 6, desc: "Spicy and tangy rolls packed with delicious seasoning." },
  { name: "Chicken Rolls", price: 20, category: "Rolls", imgNum: 7, desc: "Juicy chicken wrapped in a soft and savory flatbread roll." },
  { name: "Veg Rolls", price: 15, category: "Rolls", imgNum: 8, desc: "Crisp vegetables wrapped in a delicious toasted roll." },
  { name: "Ripple Ice Cream", price: 14, category: "Deserts", imgNum: 9, desc: "Creamy ice cream with decadent swirls of rich syrup." },
  { name: "Fruit Ice Cream", price: 22, category: "Deserts", imgNum: 10, desc: "Smooth ice cream infused with vibrant real fruit flavors." },
  { name: "Jar Ice Cream", price: 10, category: "Deserts", imgNum: 11, desc: "Delicious layered dessert served in a cute artisan jar." },
  { name: "Vanilla Ice Cream", price: 12, category: "Deserts", imgNum: 12, desc: "Classic Madagascar vanilla ice cream churned to perfection." },
  { name: "Chicken Sandwich", price: 12, category: "Sandwich", imgNum: 13, desc: "Grilled chicken sandwich layered with fresh greens and herb sauce." },
  { name: "Vegan Sandwich", price: 18, category: "Sandwich", imgNum: 14, desc: "Wholesome plant-based sandwich loaded with garden-fresh goodness." },
  { name: "Grilled Sandwich", price: 16, category: "Sandwich", imgNum: 15, desc: "Golden toasted sandwich with melted cheese and seasoned filling." },
  { name: "Bread Sandwich", price: 24, category: "Sandwich", imgNum: 16, desc: "Crispy toasted bread with savory fillings and house spices." },
  { name: "Cup Cake", price: 14, category: "Cake", imgNum: 17, desc: "Moist mini cake topped with velvety swirled buttercream." },
  { name: "Vegan Cake", price: 12, category: "Cake", imgNum: 18, desc: "Rich and fluffy dairy-free cake baked to perfection." },
  { name: "Butterscotch Cake", price: 20, category: "Cake", imgNum: 19, desc: "Golden sponge cake infused with rich butterscotch caramel." },
  { name: "Sliced Cake", price: 15, category: "Cake", imgNum: 20, desc: "Generous slice of freshly baked artisan sponge cake." },
  { name: "Garlic Mushroom", price: 14, category: "Pure Veg", imgNum: 21, desc: "Sautéed button mushrooms tossed in butter and garlic herbs." },
  { name: "Fried Cauliflower", price: 22, category: "Pure Veg", imgNum: 22, desc: "Crispy spiced cauliflower bites with house dipping sauce." },
  { name: "Mix Veg Pulao", price: 10, category: "Pure Veg", imgNum: 23, desc: "Fragrant basmati rice cooked with fresh seasonal vegetables and spices." },
  { name: "Rice Zucchini", price: 12, category: "Pure Veg", imgNum: 24, desc: "Pan-seared zucchini served over seasoned aromatic rice." },
  { name: "Cheese Pasta", price: 12, category: "Pasta", imgNum: 25, desc: "Penne pasta bathed in creamy four-cheese sauce." },
  { name: "Tomato Pasta", price: 18, category: "Pasta", imgNum: 26, desc: "Classic al dente pasta simmered in rich roasted tomato basil marinara." },
  { name: "Creamy Pasta", price: 16, category: "Pasta", imgNum: 27, desc: "Rich fettuccine alfredo with parmesan and fresh parsley." },
  { name: "Chicken Pasta", price: 24, category: "Pasta", imgNum: 28, desc: "Tender sliced chicken breast tossed with penne in garlic cream sauce." },
  { name: "Butter Noodles", price: 14, category: "Noodles", imgNum: 29, desc: "Silky egg noodles tossed in browned butter and herbs." },
  { name: "Veg Noodles", price: 12, category: "Noodles", imgNum: 30, desc: "Wok-tossed noodles with crunchy vegetables in light soy garlic sauce." },
  { name: "Somen Noodles", price: 20, category: "Noodles", imgNum: 31, desc: "Traditional Japanese wheat noodles served in savory broth." },
  { name: "Cooked Noodles", price: 15, category: "Noodles", imgNum: 32, desc: "Stir-fried street-style noodles with bold spices and scallions." },
];

async function seedDatabase() {
  try {
    console.log("🌱 Checking if database needs initial seeding...");

    // 1. Seed Admin User
    const adminExists = await User.findOne({ where: { role: "admin" } });
    if (!adminExists) {
      const hashedAdminPassword = await bcrypt.hash("Admin@123", 10);
      await User.create({
        name: "Admin Tomato",
        email: "admin@tomato.com",
        phone: "9999999999",
        password: hashedAdminPassword,
        role: "admin",
      });
      console.log("✅ Seeded Admin User (email: admin@tomato.com, password: Admin@123)");
    }

    // Ensure Rishikesh S has admin role
    const rishiUser = await User.findOne({ where: { email: "srishikesh24052002@gmail.com" } });
    if (rishiUser && rishiUser.role !== "admin") {
      await rishiUser.update({ role: "admin" });
      console.log("✅ Set srishikesh24052002@gmail.com role to admin");
    }

    // Demo customer user
    const userExists = await User.findOne({ where: { email: "user@tomato.com" } });
    if (!userExists) {
      const hashedUserPassword = await bcrypt.hash("User@123", 10);
      await User.create({
        name: "Tomato Customer",
        email: "user@tomato.com",
        phone: "8888888888",
        password: hashedUserPassword,
        role: "user",
      });
      console.log("✅ Seeded Customer User (email: user@tomato.com, password: User@123)");
    }

    // 2. Seed Categories & SubCategories
    const categoryCount = await Category.count();
    const categoryMap = {};
    const subCategoryMap = {};

    if (categoryCount === 0) {
      for (let i = 0; i < defaultCategories.length; i++) {
        const catName = defaultCategories[i];
        const cat = await Category.create({
          name: catName,
          sort_order: i + 1,
        });
        categoryMap[catName] = cat.id;

        const sub = await SubCategory.create({
          category_id: cat.id,
          name: `${catName} Specials`,
          sort_order: 1,
        });
        subCategoryMap[catName] = sub.id;
      }
      console.log(`✅ Seeded ${defaultCategories.length} Categories and SubCategories`);
    } else {
      const allCats = await Category.findAll();
      for (const cat of allCats) {
        categoryMap[cat.name] = cat.id;
        let sub = await SubCategory.findOne({ where: { category_id: cat.id } });
        if (!sub) {
          sub = await SubCategory.create({
            category_id: cat.id,
            name: `${cat.name} Specials`,
            sort_order: 1,
          });
        }
        subCategoryMap[cat.name] = sub.id;
      }
    }

    // 3. Seed Items
    const itemCount = await Item.count();
    if (itemCount === 0) {
      for (let i = 0; i < defaultFoods.length; i++) {
        const f = defaultFoods[i];
        const catId = categoryMap[f.category] || Object.values(categoryMap)[0];
        const subCatId = subCategoryMap[f.category] || Object.values(subCategoryMap)[0];
        const imgUrl = `${cloudinaryFoodBase}/food_${f.imgNum}.png`;

        await Item.create({
          name: f.name,
          category_id: catId,
          sub_category_id: subCatId,
          restaurant_name: "Tomato Restaurant",
          price: f.price,
          description: f.desc,
          image: imgUrl,
          images: [imgUrl],
          stock_quantity: 50,
          availability: true,
          preparation_time: 20,
          food_type: f.category === "Non Veg" || f.name.includes("Chicken") ? "NON_VEG" : "VEG",
          spice_level: "MEDIUM",
          calories: 250 + (i * 15),
          serves: 1,
          is_popular: i % 3 === 0,
          is_featured: i % 4 === 0,
          sort_order: i + 1,
        });
      }
      console.log(`✅ Seeded ${defaultFoods.length} delicious Food Items with Cloudinary assets!`);
    } else {
      console.log(`ℹ️ Database already has ${itemCount} items.`);
    }

    console.log("✨ Initial database seeding complete!");
  } catch (err) {
    console.error("❌ Seeding error:", err);
  }
}

module.exports = seedDatabase;
