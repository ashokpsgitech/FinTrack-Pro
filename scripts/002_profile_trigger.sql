-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, user_type, business_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data ->> 'full_name', NULL),
    COALESCE(new.raw_user_meta_data ->> 'user_type', 'individual'),
    COALESCE(new.raw_user_meta_data ->> 'business_name', NULL)
  )
  ON CONFLICT (id) DO NOTHING;

  -- Create default transaction categories for the new user
  INSERT INTO public.transaction_categories (user_id, name, icon, color, is_default)
  VALUES 
    (new.id, 'Food & Dining', 'utensils', '#ef4444', TRUE),
    (new.id, 'Transportation', 'car', '#f59e0b', TRUE),
    (new.id, 'Shopping', 'shopping-bag', '#8b5cf6', TRUE),
    (new.id, 'Bills & Utilities', 'receipt', '#06b6d4', TRUE),
    (new.id, 'Entertainment', 'film', '#ec4899', TRUE),
    (new.id, 'Healthcare', 'heart', '#10b981', TRUE),
    (new.id, 'Income', 'wallet', '#22c55e', TRUE),
    (new.id, 'Business Expense', 'briefcase', '#3b82f6', TRUE),
    (new.id, 'Other', 'circle', '#6b7280', TRUE)
  ON CONFLICT (user_id, name) DO NOTHING;

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
