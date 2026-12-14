CREATE UNIQUE INDEX "unique_active_product_name" ON "Product" (lower("name")) WHERE "isArchived" = false;
