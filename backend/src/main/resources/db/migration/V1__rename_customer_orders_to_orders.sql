DO $$
BEGIN
    IF to_regclass('public.customer_orders') IS NOT NULL
       AND to_regclass('public.orders') IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM public.orders) THEN
            RAISE EXCEPTION 'Both customer_orders and orders contain possible order data; refusing to choose or discard order data';
        END IF;
        DROP TABLE public.orders;
    END IF;

    IF to_regclass('public.customer_orders') IS NOT NULL THEN
        ALTER TABLE public.customer_orders RENAME TO orders;
        ALTER TABLE public.orders
            RENAME CONSTRAINT uk_customer_orders_order_number TO uk_orders_order_number;
        ALTER TABLE public.orders
            RENAME CONSTRAINT uk_customer_orders_idempotency_key TO uk_orders_idempotency_key;
        ALTER TABLE public.orders
            RENAME CONSTRAINT fk_customer_orders_customer TO fk_orders_customer;
        ALTER INDEX public.idx_customer_orders_customer_created RENAME TO idx_orders_customer_created;
        ALTER INDEX public.idx_customer_orders_created RENAME TO idx_orders_created;
        ALTER INDEX public.idx_customer_orders_status_created RENAME TO idx_orders_status_created;
        ALTER INDEX public.idx_customer_orders_payment_status RENAME TO idx_orders_payment_status;
    END IF;
END
$$;
