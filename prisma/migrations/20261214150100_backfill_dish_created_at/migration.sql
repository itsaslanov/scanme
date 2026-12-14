-- Dishes from before Dish.createdAt existed got the migration time. Their
-- restaurant's sign-up date is the best estimate we have, and keeps them out of
-- "new dishes this week/month" on the admin Overview.
UPDATE "Dish" AS d
SET "createdAt" = r."createdAt"
FROM "Category" AS c
JOIN "Restaurant" AS r ON r."id" = c."restaurantId"
WHERE c."id" = d."categoryId";
