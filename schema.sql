CREATE SCHEMA "public";
CREATE TABLE "addresses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid,
	"label" text,
	"full_address" text NOT NULL,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"pincode" text NOT NULL,
	"is_default" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
CREATE TABLE "cart_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid,
	"product_id" uuid,
	"quantity" integer DEFAULT 1 NOT NULL,
	"event_date" date,
	"event_address_id" uuid,
	"custom_notes" text,
	"added_at" timestamp DEFAULT now()
);
CREATE TABLE "coupons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"code" text NOT NULL CONSTRAINT "coupons_code_unique" UNIQUE,
	"discount_type" text NOT NULL,
	"discount_value" numeric(10, 2) NOT NULL,
	"min_order_amount" numeric(10, 2) DEFAULT '0',
	"max_uses" integer,
	"used_count" integer DEFAULT 0,
	"valid_from" timestamp,
	"valid_until" timestamp,
	"is_active" boolean DEFAULT true NOT NULL
);
CREATE TABLE "event_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"slug" text NOT NULL CONSTRAINT "event_categories_slug_unique" UNIQUE,
	"name" text NOT NULL,
	"description" text,
	"cover_image_url" text,
	"display_order" integer,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now()
);
CREATE TABLE "gallery_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"category_id" uuid,
	"image_url" text NOT NULL,
	"caption" text,
	"display_order" integer,
	"is_featured" boolean DEFAULT false
);
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"type" text NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"link" text,
	"created_at" timestamp DEFAULT now()
);
CREATE TABLE "order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"order_id" uuid,
	"product_id" uuid,
	"product_name" text NOT NULL,
	"product_image" text,
	"unit_price" numeric(10, 2) NOT NULL,
	"quantity" integer NOT NULL,
	"subtotal" numeric(10, 2) NOT NULL
);
CREATE TABLE "order_tracking" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"order_id" uuid,
	"status" text NOT NULL,
	"message" text,
	"updated_by" text,
	"timestamp" timestamp DEFAULT now()
);
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"order_number" text NOT NULL CONSTRAINT "orders_order_number_unique" UNIQUE,
	"user_id" uuid,
	"address_id" uuid,
	"subtotal" numeric(10, 2) NOT NULL,
	"discount" numeric(10, 2) DEFAULT '0',
	"taxes" numeric(10, 2) DEFAULT '0',
	"total" numeric(10, 2) NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"payment_status" text DEFAULT 'unpaid' NOT NULL,
	"payment_method" text,
	"razorpay_order_id" text,
	"razorpay_payment_id" text,
	"event_date" date,
	"special_instructions" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"category_id" uuid,
	"name" text NOT NULL,
	"description" text,
	"short_description" text,
	"price" numeric(10, 2) NOT NULL,
	"discounted_price" numeric(10, 2),
	"images" json DEFAULT '[]',
	"tags" json DEFAULT '[]',
	"includes" json DEFAULT '[]',
	"duration_hours" integer,
	"is_available" boolean DEFAULT true NOT NULL,
	"stock_count" integer DEFAULT 99,
	"created_at" timestamp DEFAULT now()
);
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"full_name" text,
	"phone" text CONSTRAINT "profiles_phone_unique" UNIQUE,
	"avatar_url" text,
	"email" text NOT NULL CONSTRAINT "profiles_email_unique" UNIQUE,
	"role" text DEFAULT 'user' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"product_id" uuid,
	"user_id" uuid,
	"order_id" uuid,
	"rating" integer NOT NULL,
	"title" text,
	"body" text,
	"images" json DEFAULT '[]',
	"is_verified_purchase" boolean DEFAULT false NOT NULL,
	"helpful_count" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "rating_check" CHECK (CHECK (((rating >= 1) AND (rating <= 5))))
);
CREATE TABLE "wishlist_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid,
	"product_id" uuid,
	"added_at" timestamp DEFAULT now()
);
ALTER TABLE "addresses" ADD CONSTRAINT "addresses_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_event_address_id_addresses_id_fk" FOREIGN KEY ("event_address_id") REFERENCES "addresses"("id");
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE;
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_category_id_event_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "event_categories"("id");
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id");
ALTER TABLE "order_tracking" ADD CONSTRAINT "order_tracking_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_address_id_addresses_id_fk" FOREIGN KEY ("address_id") REFERENCES "addresses"("id");
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "profiles"("id");
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_event_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "event_categories"("id");
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;
ALTER TABLE "wishlist_items" ADD CONSTRAINT "wishlist_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE;
ALTER TABLE "wishlist_items" ADD CONSTRAINT "wishlist_items_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;
CREATE UNIQUE INDEX "addresses_pkey" ON "addresses" ("id");
CREATE UNIQUE INDEX "cart_items_pkey" ON "cart_items" ("id");
CREATE UNIQUE INDEX "coupons_code_unique" ON "coupons" ("code");
CREATE UNIQUE INDEX "coupons_pkey" ON "coupons" ("id");
CREATE UNIQUE INDEX "event_categories_pkey" ON "event_categories" ("id");
CREATE UNIQUE INDEX "event_categories_slug_unique" ON "event_categories" ("slug");
CREATE UNIQUE INDEX "gallery_items_pkey" ON "gallery_items" ("id");
CREATE UNIQUE INDEX "notifications_pkey" ON "notifications" ("id");
CREATE UNIQUE INDEX "order_items_pkey" ON "order_items" ("id");
CREATE UNIQUE INDEX "order_tracking_pkey" ON "order_tracking" ("id");
CREATE UNIQUE INDEX "orders_order_number_unique" ON "orders" ("order_number");
CREATE UNIQUE INDEX "orders_pkey" ON "orders" ("id");
CREATE UNIQUE INDEX "products_pkey" ON "products" ("id");
CREATE UNIQUE INDEX "profiles_email_unique" ON "profiles" ("email");
CREATE UNIQUE INDEX "profiles_phone_unique" ON "profiles" ("phone");
CREATE UNIQUE INDEX "profiles_pkey" ON "profiles" ("id");
CREATE UNIQUE INDEX "reviews_pkey" ON "reviews" ("id");
CREATE UNIQUE INDEX "wishlist_items_pkey" ON "wishlist_items" ("id");
