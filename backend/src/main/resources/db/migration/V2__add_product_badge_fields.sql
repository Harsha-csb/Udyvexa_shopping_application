DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'shoes',
        'clothes',
        'glasses',
        'skincare',
        'watches',
        'accessories',
        'beauty_products',
        'electronics',
        'bags',
        'sports_fitness'
    ]
    LOOP
        IF to_regclass(format('public.%I', table_name)) IS NOT NULL THEN
            EXECUTE format(
                'ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS original_price NUMERIC(10, 2)',
                table_name
            );
            EXECUTE format(
                'ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS is_new BOOLEAN NOT NULL DEFAULT FALSE',
                table_name
            );
        END IF;
    END LOOP;
END
$$;
