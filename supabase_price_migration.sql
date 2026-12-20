-- Add a required INR price to every catalogue product.
alter table public.products
  add column if not exists price numeric(12,2);

-- Existing products need a price entered in the admin form before they can be
-- edited and saved. New products require a non-negative price.
alter table public.products
  add constraint products_price_nonnegative
  check (price is null or price >= 0);
