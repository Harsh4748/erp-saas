const mongoose = require("mongoose");
require("dotenv").config();

const Category = require("../models/Category");

async function fixCategoryIndexes() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const indexes = await Category.collection.indexes();
  const legacyNameIndex = indexes.find((index) =>
    index.name === "name_1" &&
    index.unique &&
    index.key &&
    index.key.name === 1 &&
    Object.keys(index.key).length === 1
  );

  if (legacyNameIndex) {
    await Category.collection.dropIndex(legacyNameIndex.name);
    console.log("Dropped legacy global category name index");
  } else {
    console.log("No legacy global category name index found");
  }

  await Category.syncIndexes();
  console.log("Category indexes synced");

  await mongoose.disconnect();
}

fixCategoryIndexes().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
