"""
ABOLII | Royal Heritage Sarees — E-Commerce Backend & Static Server
---------------------------------------------------------------------
Serves the storefront over HTTP with SQLite persistence (data/abolii.db) across:
  - Customer & Admin PBKDF2-HMAC-SHA256 Auth + Role-Based Access Control (RBAC)
  - Customer Profiles, Saved Addresses, Order History, Cancellations & 14-Day Returns
  - Public Order Tracking with Strict Order ID + Registered Email/Mobile Verification
  - Contact Us Enquiries & CMS-Managed Organised FAQs
  - Authoritative Checkout & Razorpay-Compatible Test-Mode Verification
  - Complete 12-Module Admin Dashboard REST API (Products, Image Uploads, Inventory,
    Categories, Orders, Customers, Payments, Coupons, Shipping, Reviews, Content/FAQs, Reports)
"""
from __future__ import annotations

import base64
import datetime
import hashlib
import hmac
import http.cookies
import http.server
import json
import os
import re
import secrets
import sqlite3
import urllib.parse
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
DB_PATH = DATA_DIR / "abolii.db"
SEED_CATALOG_PATH = DATA_DIR / "seed_catalog.json"
UPLOAD_DIR = ROOT_DIR / "images" / "uploads"

HOST = os.environ.get("ABOLII_HOST", "127.0.0.1")
PORT = int(os.environ.get("ABOLII_PORT", "8765"))

RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "rzp_test_ABOLIIHeritage")
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "abolii_test_rzp_secret_2026")
SESSION_SECRET = os.environ.get("ABOLII_SESSION_SECRET", "abolii_session_hmac_key_2026").encode("utf-8")

ADMIN_SEED_EMAIL = os.environ.get("ABOLII_ADMIN_EMAIL", "admin@aboliisarees.com").strip().lower()
ADMIN_SEED_PASSWORD = os.environ.get("ABOLII_ADMIN_PASSWORD", "AboliiAdmin@2026")

# Fallback price directory when seed file/item is a Gift Card
GIFT_CARD_PRICES = {
    "abolii-gift-card-5000": 5000,
    "abolii-gift-card-10000": 10000,
    "abolii-gift-card-15000": 15000,
    "abolii-gift-card-25000": 25000,
    "abolii-gift-card-50000": 50000,
}

ORDER_STATUSES = [
    "Placed",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
    "Payment Pending",
    "Payment Failed",
    "Cancel Requested",
    "Return Requested",
    "Exchange Requested",
]

DELIVERY_OPTIONS = {
    "standard": {"label": "Standard Insured Courier", "sla": "3–5 business days (metros) / 5–7 business days pan-India"},
    "express": {"label": "Express Heirloom Air Dispatch", "sla": "2–3 business days"},
    "salon": {"label": "Boutique Salon Pickup & Draping Appointment", "sla": "Ready in 24 hours at Kala Ghoda Salon"},
}

VALID_PAYMENT_METHODS = {"UPI", "CARD", "NETBANKING", "COD"}

DEFAULT_FAQS = [
    ("Products & Saree Details", "Do ABOLII sarees include an unstitched blouse piece?", "Yes, each signature handwoven silk and bridal saree includes a matching 0.9-metre unstitched blouse length unless stated otherwise on the product details page."),
    ("Products & Saree Details", "How should I care for pure silk and zari sarees?", "Dry clean pure Katan Banarasi, Kanjivaram, Paithani, and Tissue sarees exclusively with trusted silk specialists. Store individually wrapped in soft breathable mulmul muslin and refold along alternate creases every three months."),
    ("Products & Saree Details", "Why are subtle weave variations visible on handloom sarees?", "Authentic handloom irregularities in yarn thickness or minor zari tension variations reflect genuine wooden pit-loom weaving and are celebrated hallmarks of artisan craftsmanship."),
    ("Orders", "Can I modify or cancel my saree order after placing it?", "You may request a cancellation from My Account -> Orders & Tracking before your saree enters Delivered or Cancelled state. Once approved, refunds on prepaid orders are initiated promptly."),
    ("Orders", "Can I request a private bridal video consultation before ordering?", "Yes — write to concierge@aboliisarees.com or reach our Atelier on WhatsApp or via Contact Us to schedule a personalised virtual draping consultation."),
    ("Payments", "Which payment methods does ABOLII accept?", "ABOLII supports UPI, Credit & Debit Cards, Net Banking (via Razorpay), and Cash on Delivery (COD) for eligible orders up to ₹50,000."),
    ("Payments", "Are my online transactions verified before order confirmation?", "Yes. Online payments remain Payment Pending until backend cryptographic signature verification succeeds with the payment gateway."),
    ("Shipping", "How long does domestic and international delivery take?", "Every ABOLII saree is steamed, folded into acid-free pure muslin, and dispatched within 24–48 business hours. Domestic deliveries typically arrive in 3–5 business days across major cities (5–7 business days elsewhere). International deliveries arrive in 6–10 business days."),
    ("Shipping", "Is shipping complimentary across India?", "Complimentary Standard Insured Shipping applies on Indian orders of ₹15,000 or above; orders below ₹15,000 carry a ₹250 insured shipping charge, and Express Priority Air Dispatch is ₹450."),
    ("Returns & Refunds", "What is ABOLII's return policy?", "Unused, unworn sarees with original ABOLII weave seals and unstitched blouse pieces intact may be returned within 14 days of delivery."),
    ("Exchanges", "How do I request a shade or saree exchange?", "Sign in to My Account -> Orders & Tracking, open your order within the 14-day window, choose Request Return / Exchange, confirm the weave seal and blouse piece remain intact, and specify your preferred shade or saree."),
    ("Order Tracking", "How can I track my ABOLII saree shipment?", "Visit Order Tracking and enter your Order ID (for example ABL-123456) along with your registered email address or 10-digit mobile number to view live status, courier partner, and tracking timeline."),
]

DEFAULT_CONTENT_BLOCKS = [
    ("hero_eyebrow", "Homepage Hero Eyebrow", "ROYAL HERITAGE SAREES"),
    ("hero_title", "Homepage Hero Heading", "ABOLII"),
    ("hero_subtitle", "Homepage Hero Quote", "\"An Ode to India's Timeless Elegance\""),
    ("hero_cta", "Homepage Primary CTA", "EXPLORE COLLECTION"),
    ("shopall_heading", "Homepage Shop All Banner Heading", "DISCOVER THE WORLD OF ABOLII"),
    ("shopall_subtitle", "Homepage Shop All Banner Subtitle", "Explore Our Complete Collection of Royal Heritage Sarees."),
    ("announcement_bar", "Top Shipping Banner Text", "COMPLIMENTARY INSURED SHIPPING ACROSS INDIA"),
    ("salon_address", "Salon Address", "Kala Ghoda Heritage Enclave, Mumbai 400001"),
    ("salon_hours", "Salon Working Hours", "Monday – Saturday: 10:30 AM – 7:30 PM | Sunday: By Private Appointment"),
    ("support_phone", "Support Telephone", "+91 22 4890 1234"),
    ("support_whatsapp", "WhatsApp Support Number", "+91 22 4890 1234"),
    ("support_email", "Concierge Email", "concierge@aboliisarees.com"),
    ("social_instagram", "Instagram Handle URL", "https://instagram.com/aboliisarees"),
]


def get_db() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def now_iso() -> str:
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def hash_password(password: str, salt_hex: str | None = None) -> tuple[str, str]:
    if salt_hex is None:
        salt_hex = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), 120000)
    return dk.hex(), salt_hex


def verify_password(password: str, stored_hash: str, salt_hex: str) -> bool:
    dk_hex, _ = hash_password(password, salt_hex)
    return hmac.compare_digest(dk_hex, stored_hash)


def sign_token(raw_token: str) -> str:
    sig = hmac.new(SESSION_SECRET, raw_token.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{raw_token}.{sig}"


def verify_signed_token(signed_val: str) -> str | None:
    if "." not in signed_val:
        return None
    raw, sig = signed_val.rsplit(".", 1)
    expected = hmac.new(SESSION_SECRET, raw.encode("utf-8"), hashlib.sha256).hexdigest()
    if hmac.compare_digest(sig, expected):
        return raw
    return None


def valid_email(email: str) -> bool:
    return bool(re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email or ""))


def normalize_mobile(mobile: str) -> str:
    digits = re.sub(r"[^0-9]", "", mobile or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    return digits


def valid_mobile(mobile: str) -> bool:
    digits = normalize_mobile(mobile)
    return len(digits) == 10 and digits[0] in "6789"


def valid_pincode(pin: str) -> bool:
    return bool(re.match(r"^[1-8][0-9]{5}$", (pin or "").strip()))


def normalize_status(status: str) -> str:
    s = (status or "").strip()
    mapping = {
        "CONFIRMED": "Placed",
        "PLACED": "Placed",
        "PROCESSING": "Processing",
        "SHIPPED": "Shipped",
        "DISPATCHED": "Shipped",
        "OUT_FOR_DELIVERY": "Out for Delivery",
        "DELIVERED": "Delivered",
        "CANCELLED": "Cancelled",
        "CANCEL_REQUESTED": "Cancel Requested",
        "RETURN_REQUESTED": "Return Requested",
        "EXCHANGE_REQUESTED": "Exchange Requested",
        "PAYMENT_PENDING": "Payment Pending",
        "PAYMENT_FAILED": "Payment Failed",
    }
    if s in ORDER_STATUSES:
        return s
    return mapping.get(s.upper(), s or "Placed")


def build_tracking_steps(raw_status: str) -> list[dict]:
    norm = normalize_status(raw_status)
    if norm in ("Cancelled", "Cancel Requested"):
        return [
            {"key": "Placed", "label": "Placed", "done": True},
            {"key": "Cancelled", "label": norm, "done": True},
        ]
    if norm in ("Payment Pending", "Payment Failed"):
        return [
            {"key": "Placed", "label": "Order Initiated", "done": True},
            {"key": "Payment", "label": norm, "done": norm == "Payment Failed"},
        ]
    stage_order = ["Placed", "Processing", "Shipped", "Out for Delivery", "Delivered"]
    effective = norm
    if norm in ("Return Requested", "Exchange Requested"):
        effective = "Delivered"
    try:
        idx = stage_order.index(effective)
    except ValueError:
        idx = 0
    return [{"key": st, "label": st, "done": i <= idx} for i, st in enumerate(stage_order)]


def init_db() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                mobile TEXT NOT NULL DEFAULT '',
                role TEXT NOT NULL DEFAULT 'customer',
                password_hash TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS addresses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                label TEXT NOT NULL DEFAULT 'Home',
                full_name TEXT NOT NULL,
                mobile TEXT NOT NULL,
                line1 TEXT NOT NULL,
                city TEXT NOT NULL,
                state TEXT NOT NULL,
                pincode TEXT NOT NULL,
                is_default INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_no TEXT NOT NULL UNIQUE,
                user_id INTEGER,
                customer_name TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                customer_mobile TEXT NOT NULL,
                shipping_address_json TEXT NOT NULL,
                billing_address_json TEXT NOT NULL,
                delivery_option TEXT NOT NULL,
                items_json TEXT NOT NULL,
                subtotal INTEGER NOT NULL,
                product_discount INTEGER NOT NULL DEFAULT 0,
                coupon_code TEXT NOT NULL DEFAULT '',
                coupon_discount INTEGER NOT NULL DEFAULT 0,
                shipping_charge INTEGER NOT NULL,
                final_total INTEGER NOT NULL,
                payment_method TEXT NOT NULL,
                payment_status TEXT NOT NULL,
                order_status TEXT NOT NULL,
                tracking_code TEXT NOT NULL,
                courier_partner TEXT NOT NULL DEFAULT 'Blue Dart Insured Heirloom',
                tracking_url TEXT NOT NULL DEFAULT '',
                shipment_notes TEXT NOT NULL DEFAULT 'Steamed & muslin-wrapped heirloom packaging',
                razorpay_order_id TEXT NOT NULL DEFAULT '',
                razorpay_payment_id TEXT NOT NULL DEFAULT '',
                razorpay_signature TEXT NOT NULL DEFAULT '',
                cancel_reason TEXT NOT NULL DEFAULT '',
                return_request_json TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                slug TEXT NOT NULL,
                name TEXT NOT NULL,
                price_num INTEGER NOT NULL,
                compare_at_num INTEGER NOT NULL DEFAULT 0,
                stock INTEGER NOT NULL DEFAULT 5,
                is_active INTEGER NOT NULL DEFAULT 1,
                is_new INTEGER NOT NULL DEFAULT 0,
                bestseller INTEGER NOT NULL DEFAULT 0,
                category TEXT NOT NULL,
                categories_json TEXT NOT NULL,
                collections_json TEXT NOT NULL DEFAULT '[]',
                fabric TEXT NOT NULL DEFAULT '',
                weave TEXT NOT NULL DEFAULT '',
                occasion TEXT NOT NULL DEFAULT '',
                region TEXT NOT NULL DEFAULT '',
                colour TEXT NOT NULL DEFAULT '',
                length TEXT NOT NULL DEFAULT '5.5 metres + 0.9m Blouse',
                care TEXT NOT NULL DEFAULT '',
                description TEXT NOT NULL DEFAULT '',
                images_json TEXT NOT NULL,
                swatches_json TEXT NOT NULL DEFAULT '[]',
                badge TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS categories (
                slug TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                kind TEXT NOT NULL DEFAULT 'category',
                eyebrow TEXT NOT NULL DEFAULT '',
                description TEXT NOT NULL DEFAULT '',
                thumb TEXT NOT NULL DEFAULT '',
                is_active INTEGER NOT NULL DEFAULT 1,
                sort_order INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS coupons (
                code TEXT PRIMARY KEY,
                label TEXT NOT NULL,
                discount_type TEXT NOT NULL,
                value INTEGER NOT NULL,
                max_discount INTEGER NOT NULL,
                min_subtotal INTEGER NOT NULL DEFAULT 0,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS shipping_settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                free_shipping_threshold INTEGER NOT NULL DEFAULT 15000,
                standard_fee INTEGER NOT NULL DEFAULT 250,
                express_fee INTEGER NOT NULL DEFAULT 450,
                cod_max_limit INTEGER NOT NULL DEFAULT 50000,
                default_courier TEXT NOT NULL DEFAULT 'Blue Dart Insured Heirloom',
                dispatch_sla TEXT NOT NULL DEFAULT '24–48 business hours',
                delivery_window_india TEXT NOT NULL DEFAULT '3–5 business days (metros) / 5–7 business days',
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS enquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                enquiry_no TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL DEFAULT '',
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'NEW',
                admin_notes TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS faqs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                sort_order INTEGER NOT NULL DEFAULT 0,
                is_active INTEGER NOT NULL DEFAULT 1,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS content_blocks (
                key TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id TEXT NOT NULL,
                author TEXT NOT NULL,
                city TEXT NOT NULL DEFAULT 'Patron',
                rating INTEGER NOT NULL,
                title TEXT NOT NULL,
                body TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'APPROVED',
                created_at TEXT NOT NULL
            );
            """
        )

        # Safe migrations for pre-existing tables
        user_cols = {r["name"] for r in conn.execute("PRAGMA table_info(users)").fetchall()}
        if "role" not in user_cols:
            conn.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'customer'")

        order_cols = {r["name"] for r in conn.execute("PRAGMA table_info(orders)").fetchall()}
        if "courier_partner" not in order_cols:
            conn.execute("ALTER TABLE orders ADD COLUMN courier_partner TEXT NOT NULL DEFAULT 'Blue Dart Insured Heirloom'")
        if "tracking_url" not in order_cols:
            conn.execute("ALTER TABLE orders ADD COLUMN tracking_url TEXT NOT NULL DEFAULT ''")
        if "shipment_notes" not in order_cols:
            conn.execute("ALTER TABLE orders ADD COLUMN shipment_notes TEXT NOT NULL DEFAULT 'Steamed & muslin-wrapped heirloom packaging'")

        ts = now_iso()

        # Seed default Admin user if none exists
        adm = conn.execute("SELECT id FROM users WHERE role = 'admin'").fetchone()
        if not adm:
            existing_adm_email = conn.execute("SELECT id FROM users WHERE LOWER(email) = ?", (ADMIN_SEED_EMAIL,)).fetchone()
            pw_hash, pw_salt = hash_password(ADMIN_SEED_PASSWORD)
            if existing_adm_email:
                conn.execute("UPDATE users SET role = 'admin', password_hash = ?, password_salt = ? WHERE id = ?", (pw_hash, pw_salt, existing_adm_email["id"]))
            else:
                conn.execute(
                    "INSERT INTO users (name, email, mobile, role, password_hash, password_salt, created_at) VALUES (?, ?, ?, 'admin', ?, ?, ?)",
                    ("ABOLII Atelier Admin", ADMIN_SEED_EMAIL, "9820001234", pw_hash, pw_salt, ts),
                )

        # Seed Shipping Settings
        if not conn.execute("SELECT id FROM shipping_settings WHERE id = 1").fetchone():
            conn.execute(
                "INSERT INTO shipping_settings (id, free_shipping_threshold, standard_fee, express_fee, cod_max_limit, default_courier, dispatch_sla, delivery_window_india, updated_at) VALUES (1, 15000, 250, 450, 50000, 'Blue Dart Insured Heirloom', '24–48 business hours', '3–5 business days (metros) / 5–7 business days', ?)",
                (ts,),
            )

        # Seed Coupons
        if conn.execute("SELECT COUNT(*) FROM coupons").fetchone()[0] == 0:
            default_coupons = [
                ("ABOLII10", "10% Royal Patron Savings (up to ₹5,000)", "percent", 10, 5000, 0, 1, ts),
                ("HERITAGE1500", "₹1,500 Festive Craft Privilege", "flat", 1500, 1500, 20000, 1, ts),
                ("WELCOME500", "₹500 Welcome Privilege", "flat", 500, 500, 0, 1, ts),
            ]
            conn.executemany("INSERT INTO coupons (code, label, discount_type, value, max_discount, min_subtotal, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", default_coupons)

        # Seed FAQs
        if conn.execute("SELECT COUNT(*) FROM faqs").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO faqs (category, question, answer, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, 1, ?)",
                [(cat, q, a, i + 1, ts) for i, (cat, q, a) in enumerate(DEFAULT_FAQS)],
            )

        # Seed Content Blocks
        for key, title, val in DEFAULT_CONTENT_BLOCKS:
            if not conn.execute("SELECT key FROM content_blocks WHERE key = ?", (key,)).fetchone():
                conn.execute("INSERT INTO content_blocks (key, title, value, updated_at) VALUES (?, ?, ?, ?)", (key, title, val, ts))

        # Seed Catalog Categories, Products & Reviews from data/seed_catalog.json
        if SEED_CATALOG_PATH.exists():
            seed = json.loads(SEED_CATALOG_PATH.read_text(encoding="utf-8"))
            if conn.execute("SELECT COUNT(*) FROM categories").fetchone()[0] == 0:
                idx = 0
                for slug, cfg in (seed.get("categories") or {}).items():
                    idx += 1
                    kind = "collection" if "collection" in slug or slug == "everyday-elegance" else "category"
                    conn.execute(
                        "INSERT OR IGNORE INTO categories (slug, title, kind, eyebrow, description, thumb, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
                        (slug, cfg.get("title", slug), kind, cfg.get("eyebrow", ""), cfg.get("description", ""), cfg.get("thumb", ""), idx),
                    )
            if conn.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 0:
                for p in seed.get("products") or []:
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO products (
                            id, slug, name, price_num, compare_at_num, stock, is_active, is_new, bestseller,
                            category, categories_json, collections_json, fabric, weave, occasion, region, colour,
                            length, care, description, images_json, swatches_json, badge, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            p["id"],
                            p.get("slug") or p["id"],
                            p["name"],
                            int(p.get("priceNum") or 0),
                            int(p.get("compareAtNum") or 0),
                            int(p.get("stock") if p.get("stock") is not None else 6),
                            1 if p.get("isNew") else 0,
                            1 if p.get("bestseller") else 0,
                            p.get("category") or "silk-sarees",
                            json.dumps(p.get("categories") or []),
                            json.dumps(p.get("collections") or []),
                            p.get("fabric") or "",
                            p.get("weave") or "",
                            p.get("occasion") or "",
                            p.get("region") or "",
                            p.get("colour") or "",
                            p.get("length") or "5.5 metres + 0.9m Blouse",
                            p.get("care") or "",
                            p.get("description") or "",
                            json.dumps(p.get("images") or []),
                            json.dumps(p.get("swatches") or []),
                            p.get("badge") or "",
                            ts,
                            ts,
                        ),
                    )
            if conn.execute("SELECT COUNT(*) FROM reviews").fetchone()[0] == 0:
                for rev in seed.get("demoReviews") or []:
                    conn.execute(
                        "INSERT INTO reviews (product_id, author, city, rating, title, body, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'APPROVED', ?)",
                        (
                            rev.get("productId") or "all",
                            rev.get("author") or "Patron",
                            rev.get("city") or "India",
                            int(rev.get("rating") or 5),
                            rev.get("title") or "Exquisite Craft",
                            rev.get("body") or "",
                            ts,
                        ),
                    )


def get_shipping_cfg(conn: sqlite3.Connection) -> dict:
    row = conn.execute("SELECT * FROM shipping_settings WHERE id = 1").fetchone()
    if row:
        return dict(row)
    return {
        "free_shipping_threshold": 15000,
        "standard_fee": 250,
        "express_fee": 450,
        "cod_max_limit": 50000,
        "default_courier": "Blue Dart Insured Heirloom",
        "dispatch_sla": "24–48 business hours",
        "delivery_window_india": "3–5 business days (metros) / 5–7 business days",
    }


def calculate_totals(conn: sqlite3.Connection, items: list[dict], coupon_code: str, delivery_opt: str) -> tuple[dict, str | None]:
    if not isinstance(items, list) or len(items) == 0:
        return {}, "Your shopping bag is empty."
    if delivery_opt not in DELIVERY_OPTIONS:
        delivery_opt = "standard"

    subtotal = 0
    normalized_items = []
    for raw in items:
        pid = str(raw.get("id") or "").strip()
        qty = int(raw.get("qty") or raw.get("quantity") or 1)
        if qty < 1 or qty > 20:
            return {}, "Item quantity must be between 1 and 20."

        prod_row = conn.execute("SELECT * FROM products WHERE id = ?", (pid,)).fetchone()
        if prod_row:
            if not prod_row["is_active"]:
                return {}, f"{prod_row['name']} is currently unavailable."
            if prod_row["stock"] < qty:
                return {}, f"Only {prod_row['stock']} piece(s) left in stock for {prod_row['name']}."
            unit = int(prod_row["price_num"])
            title = prod_row["name"]
            imgs = json.loads(prod_row["images_json"]) if prod_row["images_json"] else []
            default_img = imgs[0] if imgs else "images/abolii-col-banarasi.jpg"
        else:
            unit = GIFT_CARD_PRICES.get(pid)
            if unit is None:
                fallback_price = int(raw.get("priceNum") or 0)
                if fallback_price <= 0:
                    return {}, f"Unrecognized item pricing for {pid or 'item'}."
                unit = fallback_price
            title = str(raw.get("title") or "ABOLII Heritage Saree")
            default_img = "images/abolii-col-banarasi.jpg"

        subtotal += unit * qty
        normalized_items.append(
            {
                "id": pid,
                "title": title,
                "price": f"₹{unit:,}",
                "priceNum": unit,
                "lineTotal": unit * qty,
                "colour": str(raw.get("colour") or "Classic"),
                "image": str(raw.get("image") or default_img),
                "url": str(raw.get("url") or f"./nn-07-clarks-originals-wallabee-800-brown.html?item={urllib.parse.quote(pid)}"),
                "qty": qty,
            }
        )

    code = (coupon_code or "").strip().upper()
    coupon_discount = 0
    applied_label = ""
    if code:
        c = conn.execute("SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1", (code,)).fetchone()
        if not c:
            return {}, f"Coupon '{code}' is invalid or inactive."
        if subtotal < int(c["min_subtotal"]):
            return {}, f"Coupon '{code}' requires a minimum subtotal of ₹{int(c['min_subtotal']):,}."
        applied_label = c["label"]
        if c["discount_type"] == "percent":
            coupon_discount = min(int(c["max_discount"]), round((subtotal * int(c["value"])) / 100))
        else:
            coupon_discount = min(subtotal, int(c["value"]))

    ship_cfg = get_shipping_cfg(conn)
    threshold = int(ship_cfg["free_shipping_threshold"])
    if delivery_opt == "salon":
        shipping = 0
    elif delivery_opt == "express":
        shipping = int(ship_cfg["express_fee"])
    else:
        shipping = 0 if subtotal >= threshold else int(ship_cfg["standard_fee"])

    final_total = max(0, subtotal - coupon_discount) + shipping
    return {
        "items": normalized_items,
        "subtotal": subtotal,
        "coupon_code": code,
        "coupon_label": applied_label,
        "coupon_discount": coupon_discount,
        "shipping_charge": shipping,
        "delivery_label": DELIVERY_OPTIONS[delivery_opt]["label"],
        "final_total": final_total,
        "cod_max_limit": int(ship_cfg["cod_max_limit"]),
        "default_courier": ship_cfg["default_courier"],
    }, None


def decrement_order_stock(conn: sqlite3.Connection, items_json: str) -> None:
    try:
        items = json.loads(items_json)
    except Exception:
        return
    ts = now_iso()
    for it in items:
        pid = it.get("id")
        qty = int(it.get("qty") or 1)
        if pid and qty > 0:
            conn.execute("UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?", (qty, ts, pid))


def create_razorpay_order_test(amount_paise: int, receipt_no: str) -> str:
    if RAZORPAY_KEY_ID.startswith("rzp_test_") and os.environ.get("RAZORPAY_LIVE_TEST_API") == "1":
        payload = json.dumps({"amount": amount_paise, "currency": "INR", "receipt": receipt_no}).encode("utf-8")
        req = urllib.request.Request(
            "https://api.razorpay.com/v1/orders",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        auth = base64.b64encode(f"{RAZORPAY_KEY_ID}:{RAZORPAY_KEY_SECRET}".encode("utf-8")).decode("ascii")
        req.add_header("Authorization", f"Basic {auth}")
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            if data.get("id"):
                return str(data["id"])
    return "order_rzp_" + secrets.token_hex(7)


def format_product_row(row: sqlite3.Row) -> dict:
    imgs = json.loads(row["images_json"]) if row["images_json"] else []
    unit = int(row["price_num"])
    comp = int(row["compare_at_num"] or 0)
    return {
        "id": row["id"],
        "slug": row["slug"],
        "name": row["name"],
        "price": f"₹{unit:,}",
        "priceNum": unit,
        "compareAtPrice": f"₹{comp:,}" if comp > unit else "",
        "compareAtNum": comp,
        "stock": int(row["stock"]),
        "isActive": bool(row["is_active"]),
        "isNew": bool(row["is_new"]),
        "bestseller": bool(row["bestseller"]),
        "category": row["category"],
        "categories": json.loads(row["categories_json"]) if row["categories_json"] else [],
        "collections": json.loads(row["collections_json"]) if row["collections_json"] else [],
        "fabric": row["fabric"],
        "weave": row["weave"],
        "craft": row["weave"],
        "occasion": row["occasion"],
        "region": row["region"],
        "colour": row["colour"],
        "length": row["length"],
        "care": row["care"],
        "availability": f"In Stock ({row['stock']} available)" if int(row["stock"]) > 0 else "Out of Stock",
        "description": row["description"],
        "images": imgs,
        "swatches": json.loads(row["swatches_json"]) if row["swatches_json"] else [],
        "badge": row["badge"],
    }


def format_order_row(row: sqlite3.Row) -> dict:
    created = row["created_at"]
    try:
        dt = datetime.datetime.fromisoformat(created)
        date_display = dt.strftime("%d %b %Y")
        days_since = (datetime.datetime.now(datetime.timezone.utc) - dt).days
    except Exception:
        date_display = created[:10]
        days_since = 0

    norm_status = normalize_status(row["order_status"])
    return {
        "orderNo": row["order_no"],
        "date": date_display,
        "daysSince": days_since,
        "customerName": row["customer_name"],
        "customerEmail": row["customer_email"],
        "customerMobile": row["customer_mobile"],
        "shippingAddress": json.loads(row["shipping_address_json"]),
        "billingAddress": json.loads(row["billing_address_json"]),
        "deliveryOption": row["delivery_option"],
        "items": json.loads(row["items_json"]),
        "subtotal": row["subtotal"],
        "couponCode": row["coupon_code"],
        "couponDiscount": row["coupon_discount"],
        "shippingCharge": row["shipping_charge"],
        "finalTotal": row["final_total"],
        "paymentMethod": row["payment_method"],
        "paymentStatus": row["payment_status"],
        "orderStatus": norm_status,
        "trackingCode": row["tracking_code"],
        "courierPartner": row["courier_partner"] if "courier_partner" in row.keys() else "Blue Dart Insured Heirloom",
        "trackingUrl": row["tracking_url"] if "tracking_url" in row.keys() else "",
        "shipmentNotes": row["shipment_notes"] if "shipment_notes" in row.keys() else "",
        "trackingSteps": build_tracking_steps(norm_status),
        "razorpayOrderId": row["razorpay_order_id"],
        "razorpayPaymentId": row["razorpay_payment_id"],
        "cancelReason": row["cancel_reason"],
        "returnRequest": json.loads(row["return_request_json"]) if row["return_request_json"] else None,
        "createdAt": row["created_at"],
        "updatedAt": row["updated_at"],
    }


class AboliiHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def log_message(self, format, *args):
        pass

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8", errors="ignore")
        return json.loads(raw) if raw.strip() else {}

    def _send_json(self, status: int, payload: dict, set_cookie: str | None = None) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if set_cookie is not None:
            self.send_header("Set-Cookie", set_cookie)
        self.end_headers()
        self.wfile.write(body)

    def _get_current_user(self) -> sqlite3.Row | None:
        cookie_hdr = self.headers.get("Cookie", "")
        if not cookie_hdr:
            return None
        c = http.cookies.SimpleCookie()
        c.load(cookie_hdr)
        morsel = c.get("abolii_session")
        if not morsel:
            return None
        raw_token = verify_signed_token(morsel.value)
        if not raw_token:
            return None
        with get_db() as conn:
            return conn.execute(
                """
                SELECT u.* FROM sessions s
                JOIN users u ON u.id = s.user_id
                WHERE s.token = ? AND s.expires_at > ?
                """,
                (raw_token, now_iso()),
            ).fetchone()

    def _require_admin(self) -> sqlite3.Row | None:
        user = self._get_current_user()
        if not user:
            self._send_json(401, {"error": "Admin authentication required."})
            return None
        if str(user["role"]).lower() != "admin":
            self._send_json(403, {"error": "Forbidden: administrator role required."})
            return None
        return user

    def _issue_session_cookie(self, user_id: int) -> str:
        raw_token = secrets.token_urlsafe(32)
        expires = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=14)).isoformat()
        with get_db() as conn:
            conn.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", (raw_token, user_id, expires))
        signed = sign_token(raw_token)
        return f"abolii_session={signed}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1209600"

    def _clear_session_cookie(self) -> str:
        cookie_hdr = self.headers.get("Cookie", "")
        if cookie_hdr:
            c = http.cookies.SimpleCookie()
            c.load(cookie_hdr)
            morsel = c.get("abolii_session")
            if morsel:
                raw_token = verify_signed_token(morsel.value)
                if raw_token:
                    with get_db() as conn:
                        conn.execute("DELETE FROM sessions WHERE token = ?", (raw_token,))
        return "abolii_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/cart.js":
            return self._send_json(200, {"item_count": 0, "items": [], "currency": "INR"})
        if not parsed.path.startswith("/api/"):
            return super().do_GET()

        path = parsed.path

        # Public Storefront Bootstrap (ZERO PII/Customer/Order Data)
        if path == "/api/storefront/bootstrap":
            with get_db() as conn:
                products = [format_product_row(r) for r in conn.execute("SELECT * FROM products WHERE is_active = 1 ORDER BY is_new DESC, bestseller DESC, rowid ASC").fetchall()]
                cats = [dict(r) for r in conn.execute("SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, title ASC").fetchall()]
                coupons = [dict(r) for r in conn.execute("SELECT code, label, discount_type, value, max_discount, min_subtotal FROM coupons WHERE is_active = 1").fetchall()]
                ship = get_shipping_cfg(conn)
                faqs = [dict(r) for r in conn.execute("SELECT id, category, question, answer, sort_order FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC").fetchall()]
                blocks = {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM content_blocks").fetchall()}
                revs = [dict(r) for r in conn.execute("SELECT id, product_id, author, city, rating, title, body, created_at FROM reviews WHERE status = 'APPROVED' ORDER BY id DESC").fetchall()]
            return self._send_json(
                200,
                {
                    "products": products,
                    "categories": cats,
                    "coupons": coupons,
                    "shippingSettings": ship,
                    "faqs": faqs,
                    "contentBlocks": blocks,
                    "reviews": revs,
                },
            )

        user = self._get_current_user()

        if path == "/api/auth/me":
            if not user:
                return self._send_json(200, {"authenticated": False, "user": None, "addresses": [], "orders": []})
            with get_db() as conn:
                addrs = [dict(r) for r in conn.execute("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC", (user["id"],)).fetchall()]
                orders = [format_order_row(r) for r in conn.execute("SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY id DESC", (user["id"], user["email"])).fetchall()]
            return self._send_json(
                200,
                {
                    "authenticated": True,
                    "user": {"id": user["id"], "name": user["name"], "email": user["email"], "mobile": user["mobile"], "role": user["role"]},
                    "addresses": addrs,
                    "orders": orders,
                },
            )

        if path == "/api/account/addresses":
            if not user:
                return self._send_json(401, {"error": "Authentication required."})
            with get_db() as conn:
                addrs = [dict(r) for r in conn.execute("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC", (user["id"],)).fetchall()]
            return self._send_json(200, {"addresses": addrs})

        if path == "/api/orders":
            if not user:
                return self._send_json(401, {"error": "Please sign in to inspect your order history."})
            with get_db() as conn:
                orders = [format_order_row(r) for r in conn.execute("SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY id DESC", (user["id"], user["email"])).fetchall()]
            return self._send_json(200, {"orders": orders})

        if path.startswith("/api/orders/"):
            order_no = urllib.parse.unquote(path.split("/api/orders/", 1)[1]).strip()
            with get_db() as conn:
                row = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
                if not row:
                    return self._send_json(404, {"error": "Order not found."})
                if user and (user["role"] == "admin" or row["user_id"] == user["id"] or row["customer_email"].lower() == user["email"].lower()):
                    return self._send_json(200, {"order": format_order_row(row)})
                if not user:
                    return self._send_json(401, {"error": "Sign in to view order details."})
                return self._send_json(403, {"error": "Access denied for this order."})

        # ==================== ADMIN GET ENDPOINTS (RBAC Protected) ====================
        if path.startswith("/api/admin/"):
            admin = self._require_admin()
            if not admin:
                return

            if path == "/api/admin/overview":
                with get_db() as conn:
                    all_orders = [format_order_row(r) for r in conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()]
                    prods = [format_product_row(r) for r in conn.execute("SELECT * FROM products ORDER BY stock ASC, name ASC").fetchall()]
                    customers = conn.execute("SELECT COUNT(*) FROM users WHERE role = 'customer'").fetchone()[0]
                    open_enq = conn.execute("SELECT COUNT(*) FROM enquiries WHERE status != 'RESOLVED'").fetchone()[0]
                    ship_cfg = get_shipping_cfg(conn)

                paid_revenue = sum(int(o["finalTotal"]) for o in all_orders if o["paymentStatus"] in ("PAID", "COD_PENDING") and o["orderStatus"] not in ("Cancelled", "Payment Failed"))
                pending_orders = sum(1 for o in all_orders if o["orderStatus"] in ("Placed", "Processing"))
                low_stock = [p for p in prods if p["stock"] <= 3]

                status_counts: dict[str, int] = {}
                pay_totals: dict[str, int] = {}
                for o in all_orders:
                    status_counts[o["orderStatus"]] = status_counts.get(o["orderStatus"], 0) + 1
                    pay_totals[o["paymentMethod"]] = pay_totals.get(o["paymentMethod"], 0) + int(o["finalTotal"])

                return self._send_json(
                    200,
                    {
                        "admin": {"id": admin["id"], "name": admin["name"], "email": admin["email"], "role": admin["role"]},
                        "kpis": {
                            "totalRevenue": paid_revenue,
                            "totalOrders": len(all_orders),
                            "pendingFulfilment": pending_orders,
                            "activeProducts": sum(1 for p in prods if p["isActive"]),
                            "lowStockCount": len(low_stock),
                            "totalCustomers": customers,
                            "openEnquiries": open_enq,
                        },
                        "recentOrders": all_orders[:8],
                        "lowStockProducts": low_stock,
                        "statusBreakdown": status_counts,
                        "paymentBreakdown": pay_totals,
                        "shippingSettings": ship_cfg,
                    },
                )

            if path == "/api/admin/products":
                with get_db() as conn:
                    prods = [format_product_row(r) for r in conn.execute("SELECT * FROM products ORDER BY created_at DESC, name ASC").fetchall()]
                return self._send_json(200, {"products": prods})

            if path == "/api/admin/categories":
                with get_db() as conn:
                    cats = [dict(r) for r in conn.execute("SELECT * FROM categories ORDER BY sort_order ASC, title ASC").fetchall()]
                return self._send_json(200, {"categories": cats})

            if path == "/api/admin/orders":
                with get_db() as conn:
                    orders = [format_order_row(r) for r in conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()]
                return self._send_json(200, {"orders": orders, "allowedStatuses": ORDER_STATUSES})

            if path == "/api/admin/customers":
                with get_db() as conn:
                    rows = conn.execute(
                        """
                        SELECT u.id, u.name, u.email, u.mobile, u.role, u.created_at,
                               (SELECT COUNT(*) FROM addresses a WHERE a.user_id = u.id) AS addr_count,
                               (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)) AS order_count,
                               (SELECT COALESCE(SUM(o.final_total), 0) FROM orders o WHERE (o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)) AND o.order_status NOT IN ('Cancelled', 'Payment Failed')) AS total_spend
                        FROM users u WHERE u.role = 'customer' ORDER BY u.id DESC
                        """
                    ).fetchall()
                return self._send_json(200, {"customers": [dict(r) for r in rows]})

            if path == "/api/admin/payments":
                with get_db() as conn:
                    rows = conn.execute("SELECT order_no, customer_name, customer_email, final_total, payment_method, payment_status, order_status, razorpay_order_id, razorpay_payment_id, created_at FROM orders ORDER BY id DESC").fetchall()
                return self._send_json(200, {"payments": [dict(r) for r in rows]})

            if path == "/api/admin/coupons":
                with get_db() as conn:
                    rows = [dict(r) for r in conn.execute("SELECT * FROM coupons ORDER BY created_at DESC").fetchall()]
                return self._send_json(200, {"coupons": rows})

            if path == "/api/admin/shipping":
                with get_db() as conn:
                    ship = get_shipping_cfg(conn)
                    shipments = [format_order_row(r) for r in conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()]
                return self._send_json(200, {"shippingSettings": ship, "shipments": shipments})

            if path == "/api/admin/reviews":
                with get_db() as conn:
                    rows = [dict(r) for r in conn.execute("SELECT * FROM reviews ORDER BY id DESC").fetchall()]
                return self._send_json(200, {"reviews": rows})

            if path == "/api/admin/enquiries":
                with get_db() as conn:
                    rows = [dict(r) for r in conn.execute("SELECT * FROM enquiries ORDER BY id DESC").fetchall()]
                return self._send_json(200, {"enquiries": rows})

            if path == "/api/admin/content":
                with get_db() as conn:
                    faqs = [dict(r) for r in conn.execute("SELECT * FROM faqs ORDER BY sort_order ASC, id ASC").fetchall()]
                    blocks = [dict(r) for r in conn.execute("SELECT * FROM content_blocks ORDER BY key ASC").fetchall()]
                    enquiries = [dict(r) for r in conn.execute("SELECT * FROM enquiries ORDER BY id DESC").fetchall()]
                return self._send_json(200, {"faqs": faqs, "contentBlocks": blocks, "enquiries": enquiries})

            if path == "/api/admin/reports":
                with get_db() as conn:
                    all_orders = [format_order_row(r) for r in conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()]
                    prods = [format_product_row(r) for r in conn.execute("SELECT * FROM products ORDER BY stock ASC").fetchall()]
                rev_by_prod: dict[str, dict] = {}
                rev_by_date: dict[str, int] = {}
                for o in all_orders:
                    if o["orderStatus"] in ("Cancelled", "Payment Failed"):
                        continue
                    rev_by_date[o["date"]] = rev_by_date.get(o["date"], 0) + int(o["finalTotal"])
                    for it in o["items"]:
                        pid = it.get("id") or it.get("title")
                        entry = rev_by_prod.setdefault(pid, {"id": pid, "title": it.get("title", pid), "units": 0, "revenue": 0})
                        entry["units"] += int(it.get("qty") or 1)
                        entry["revenue"] += int(it.get("lineTotal") or (it.get("priceNum", 0) * it.get("qty", 1)))
                top_products = sorted(rev_by_prod.values(), key=lambda x: x["revenue"], reverse=True)[:10]
                return self._send_json(
                    200,
                    {
                        "totalOrders": len(all_orders),
                        "grossSales": sum(rev_by_date.values()),
                        "salesByDate": rev_by_date,
                        "topProducts": top_products,
                        "inventoryHealth": [{"id": p["id"], "name": p["name"], "stock": p["stock"], "priceNum": p["priceNum"], "isActive": p["isActive"]} for p in prods],
                    },
                )

        return self._send_json(404, {"error": "Unknown API endpoint."})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return self._send_json(404, {"error": "Not found."})

        path = parsed.path
        try:
            data = self._read_json()
        except Exception:
            return self._send_json(400, {"error": "Invalid JSON body."})

        # Public Order Tracking with Strict Ownership Verification
        if path == "/api/orders/track":
            order_no = str(data.get("orderNo") or "").strip().upper()
            contact = str(data.get("contact") or "").strip()
            if not order_no or not contact:
                return self._send_json(400, {"error": "Please enter both your Order ID and registered email or mobile number."})
            contact_email = contact.lower()
            contact_mobile = normalize_mobile(contact)
            with get_db() as conn:
                row = conn.execute("SELECT * FROM orders WHERE UPPER(order_no) = ?", (order_no,)).fetchone()
                blocks = {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM content_blocks WHERE key LIKE 'support_%'").fetchall()}
            if not row:
                return self._send_json(404, {"error": "No matching order found. Please verify your Order ID and registered email or mobile number."})
            email_match = row["customer_email"].strip().lower() == contact_email
            mobile_match = bool(contact_mobile) and normalize_mobile(row["customer_mobile"]) == contact_mobile
            if not (email_match or mobile_match):
                return self._send_json(403, {"error": "Verification failed: the email or mobile number does not match our record for this Order ID."})

            formatted = format_order_row(row)
            return self._send_json(
                200,
                {
                    "order": formatted,
                    "deliveryOptionInfo": DELIVERY_OPTIONS.get(formatted["deliveryOption"], DELIVERY_OPTIONS["standard"]),
                    "support": {
                        "phone": blocks.get("support_phone", "+91 22 4890 1234"),
                        "whatsapp": blocks.get("support_whatsapp", "+91 22 4890 1234"),
                        "email": blocks.get("support_email", "concierge@aboliisarees.com"),
                    },
                },
            )

        # Public Contact Us Enquiry Submission
        if path == "/api/contact":
            name = str(data.get("name") or "").strip()
            email = str(data.get("email") or "").strip().lower()
            phone = str(data.get("phone") or "").strip()
            subject = str(data.get("subject") or "").strip()
            message = str(data.get("message") or "").strip()
            if len(name) < 2:
                return self._send_json(400, {"error": "Please enter your full name."})
            if not valid_email(email):
                return self._send_json(400, {"error": "Please enter a valid email address."})
            if phone and not valid_mobile(phone):
                return self._send_json(400, {"error": "Please enter a valid 10-digit phone number or leave phone blank."})
            if len(subject) < 3:
                return self._send_json(400, {"error": "Please select or enter an enquiry subject."})
            if len(message) < 10:
                return self._send_json(400, {"error": "Please share a message of at least 10 characters so our Atelier can assist you."})
            enq_no = "ENQ-" + str(100000 + secrets.randbelow(900000))
            ts = now_iso()
            with get_db() as conn:
                conn.execute(
                    "INSERT INTO enquiries (enquiry_no, name, email, phone, subject, message, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'NEW', ?, ?)",
                    (enq_no, name, email, phone, subject, message, ts, ts),
                )
            return self._send_json(201, {"enquiryNo": enq_no, "message": "Thank you. Your enquiry has been recorded and our Atelier Concierge will respond within 24 hours."})

        # Public Saree Review Submission
        if path == "/api/reviews":
            pid = str(data.get("productId") or "").strip()
            author = str(data.get("author") or "").strip()
            city = str(data.get("city") or "Patron").strip()
            title = str(data.get("title") or "").strip()
            body = str(data.get("body") or "").strip()
            try:
                rating = int(data.get("rating") or 5)
            except Exception:
                rating = 5
            if not pid or len(author) < 2 or len(title) < 2 or len(body) < 5 or rating < 1 or rating > 5:
                return self._send_json(400, {"error": "Please complete rating, name, review title, and feedback."})
            ts = now_iso()
            with get_db() as conn:
                cur = conn.execute(
                    "INSERT INTO reviews (product_id, author, city, rating, title, body, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'APPROVED', ?)",
                    (pid, author, city, rating, title, body, ts),
                )
                row = dict(conn.execute("SELECT * FROM reviews WHERE id = ?", (cur.lastrowid,)).fetchone())
            return self._send_json(201, {"review": row})

        # Customer Auth Routes
        if path == "/api/auth/register":
            name = str(data.get("name") or "").strip()
            email = str(data.get("email") or "").strip().lower()
            mobile = str(data.get("mobile") or "").strip()
            password = str(data.get("password") or "")
            if len(name) < 2:
                return self._send_json(400, {"error": "Please enter your full name."})
            if not valid_email(email):
                return self._send_json(400, {"error": "Please enter a valid email address."})
            if not valid_mobile(mobile):
                return self._send_json(400, {"error": "Please enter a valid 10-digit Indian mobile number."})
            if len(password) < 6:
                return self._send_json(400, {"error": "Password must be at least 6 characters."})

            pw_hash, pw_salt = hash_password(password)
            with get_db() as conn:
                existing = conn.execute("SELECT id FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
                if existing:
                    return self._send_json(409, {"error": "An account with this email already exists. Please sign in."})
                cur = conn.execute(
                    "INSERT INTO users (name, email, mobile, role, password_hash, password_salt, created_at) VALUES (?, ?, ?, 'customer', ?, ?, ?)",
                    (name, email, mobile, pw_hash, pw_salt, now_iso()),
                )
                uid = cur.lastrowid
                conn.execute("UPDATE orders SET user_id = ? WHERE user_id IS NULL AND LOWER(customer_email) = ?", (uid, email))
            cookie = self._issue_session_cookie(uid)
            return self._send_json(201, {"user": {"id": uid, "name": name, "email": email, "mobile": mobile, "role": "customer"}}, set_cookie=cookie)

        if path == "/api/auth/login":
            email = str(data.get("email") or "").strip().lower()
            password = str(data.get("password") or "")
            if not valid_email(email) or not password:
                return self._send_json(400, {"error": "Email and password are required."})
            with get_db() as conn:
                user_row = conn.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
            if not user_row or not verify_password(password, user_row["password_hash"], user_row["password_salt"]):
                return self._send_json(401, {"error": "Invalid email or password."})
            cookie = self._issue_session_cookie(user_row["id"])
            return self._send_json(
                200,
                {"user": {"id": user_row["id"], "name": user_row["name"], "email": user_row["email"], "mobile": user_row["mobile"], "role": user_row["role"]}},
                set_cookie=cookie,
            )

        if path == "/api/admin/login":
            email = str(data.get("email") or "").strip().lower()
            password = str(data.get("password") or "")
            if not valid_email(email) or not password:
                return self._send_json(400, {"error": "Admin email and password are required."})
            with get_db() as conn:
                user_row = conn.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
            if not user_row or not verify_password(password, user_row["password_hash"], user_row["password_salt"]):
                return self._send_json(401, {"error": "Invalid administrator credentials."})
            if str(user_row["role"]).lower() != "admin":
                return self._send_json(403, {"error": "Access denied: this account does not have administrator privileges."})
            cookie = self._issue_session_cookie(user_row["id"])
            return self._send_json(
                200,
                {"admin": {"id": user_row["id"], "name": user_row["name"], "email": user_row["email"], "role": "admin"}},
                set_cookie=cookie,
            )

        if path == "/api/auth/logout" or path == "/api/admin/logout":
            cookie = self._clear_session_cookie()
            return self._send_json(200, {"ok": True}, set_cookie=cookie)

        user = self._get_current_user()

        if path == "/api/account/password":
            if not user:
                return self._send_json(401, {"error": "Please sign in first."})
            cur_pw = str(data.get("currentPassword") or "")
            new_pw = str(data.get("newPassword") or "")
            if not verify_password(cur_pw, user["password_hash"], user["password_salt"]):
                return self._send_json(400, {"error": "Current password is incorrect."})
            if len(new_pw) < 6:
                return self._send_json(400, {"error": "New password must be at least 6 characters."})
            pw_hash, pw_salt = hash_password(new_pw)
            with get_db() as conn:
                conn.execute("UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?", (pw_hash, pw_salt, user["id"]))
            return self._send_json(200, {"message": "Password updated successfully."})

        if path == "/api/account/addresses":
            if not user:
                return self._send_json(401, {"error": "Please sign in first."})
            label = str(data.get("label") or "Home").strip()
            full_name = str(data.get("full_name") or data.get("fullName") or user["name"]).strip()
            mobile = str(data.get("mobile") or user["mobile"]).strip()
            line1 = str(data.get("line1") or "").strip()
            city = str(data.get("city") or "").strip()
            state = str(data.get("state") or "").strip()
            pincode = str(data.get("pincode") or "").strip()
            is_default = 1 if data.get("isDefault") else 0

            if len(line1) < 4 or len(city) < 2 or len(state) < 2 or not valid_pincode(pincode) or not valid_mobile(mobile):
                return self._send_json(400, {"error": "Enter valid recipient mobile, address, city, state, and 6-digit PIN code."})
            with get_db() as conn:
                if is_default:
                    conn.execute("UPDATE addresses SET is_default = 0 WHERE user_id = ?", (user["id"],))
                cur = conn.execute(
                    "INSERT INTO addresses (user_id, label, full_name, mobile, line1, city, state, pincode, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (user["id"], label, full_name, mobile, line1, city, state, pincode, is_default, now_iso()),
                )
                addr_id = cur.lastrowid
                addrs = [dict(r) for r in conn.execute("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC", (user["id"],)).fetchall()]
            return self._send_json(201, {"addressId": addr_id, "addresses": addrs})

        if path == "/api/checkout/create-order":
            cname = str(data.get("customerName") or "").strip()
            cemail = str(data.get("email") or "").strip().lower()
            cmobile = str(data.get("mobile") or "").strip()
            ship = data.get("shippingAddress") or {}
            same_as_ship = bool(data.get("sameAsShipping", True))
            bill = ship if same_as_ship else (data.get("billingAddress") or {})
            delivery_opt = str(data.get("deliveryOption") or "standard").strip()
            pay_method = str(data.get("paymentMethod") or "").strip().upper()
            coupon_code = str(data.get("couponCode") or "").strip().upper()
            items = data.get("items") or []

            if len(cname) < 2:
                return self._send_json(400, {"error": "Please enter your full name."})
            if not valid_email(cemail):
                return self._send_json(400, {"error": "Please enter a valid email address."})
            if not valid_mobile(cmobile):
                return self._send_json(400, {"error": "Please enter a valid 10-digit mobile number."})
            for addr_label, addr in (("Shipping", ship), ("Billing", bill)):
                if (
                    len(str(addr.get("line1") or "").strip()) < 4
                    or len(str(addr.get("city") or "").strip()) < 2
                    or len(str(addr.get("state") or "").strip()) < 2
                    or not valid_pincode(str(addr.get("pincode") or ""))
                ):
                    return self._send_json(400, {"error": f"Please complete valid {addr_label} Address (Street, City, State, and 6-digit PIN code)."})
            if pay_method not in VALID_PAYMENT_METHODS:
                return self._send_json(400, {"error": "Please choose UPI, Credit/Debit Card, Net Banking, or Cash on Delivery."})

            with get_db() as conn:
                totals, err = calculate_totals(conn, items, coupon_code, delivery_opt)
                if err:
                    return self._send_json(400, {"error": err})
                if pay_method == "COD" and totals["final_total"] > totals["cod_max_limit"]:
                    return self._send_json(400, {"error": f"Cash on Delivery is available up to ₹{totals['cod_max_limit']:,}. Please choose UPI, Card, or Net Banking."})

                order_no = "ABL-" + str(100000 + secrets.randbelow(900000))
                track_no = "TRK-ABL-" + secrets.token_hex(4).upper()
                ts = now_iso()

                if user and data.get("saveAddress"):
                    conn.execute(
                        "INSERT INTO addresses (user_id, label, full_name, mobile, line1, city, state, pincode, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)",
                        (user["id"], str(ship.get("label") or "Checkout Address"), cname, cmobile, str(ship["line1"]).strip(), str(ship["city"]).strip(), str(ship["state"]).strip(), str(ship["pincode"]).strip(), ts),
                    )

                items_dump = json.dumps(totals["items"])
                if pay_method == "COD":
                    conn.execute(
                        """
                        INSERT INTO orders (
                            order_no, user_id, customer_name, customer_email, customer_mobile,
                            shipping_address_json, billing_address_json, delivery_option, items_json,
                            subtotal, coupon_code, coupon_discount, shipping_charge, final_total,
                            payment_method, payment_status, order_status, tracking_code, courier_partner,
                            created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COD', 'COD_PENDING', 'Placed', ?, ?, ?, ?)
                        """,
                        (
                            order_no,
                            user["id"] if user else None,
                            cname,
                            cemail,
                            cmobile,
                            json.dumps(ship),
                            json.dumps(bill),
                            delivery_opt,
                            items_dump,
                            totals["subtotal"],
                            totals["coupon_code"],
                            totals["coupon_discount"],
                            totals["shipping_charge"],
                            totals["final_total"],
                            track_no,
                            totals["default_courier"],
                            ts,
                            ts,
                        ),
                    )
                    decrement_order_stock(conn, items_dump)
                    row = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
                    return self._send_json(201, {"requiresPayment": False, "order": format_order_row(row)})

                rzp_order_id = create_razorpay_order_test(totals["final_total"] * 100, order_no)
                conn.execute(
                    """
                    INSERT INTO orders (
                        order_no, user_id, customer_name, customer_email, customer_mobile,
                        shipping_address_json, billing_address_json, delivery_option, items_json,
                        subtotal, coupon_code, coupon_discount, shipping_charge, final_total,
                        payment_method, payment_status, order_status, tracking_code, courier_partner,
                        razorpay_order_id, created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 'Payment Pending', ?, ?, ?, ?, ?)
                    """,
                    (
                        order_no,
                        user["id"] if user else None,
                        cname,
                        cemail,
                        cmobile,
                        json.dumps(ship),
                        json.dumps(bill),
                        delivery_opt,
                        items_dump,
                        totals["subtotal"],
                        totals["coupon_code"],
                        totals["coupon_discount"],
                        totals["shipping_charge"],
                        totals["final_total"],
                        pay_method,
                        track_no,
                        totals["default_courier"],
                        rzp_order_id,
                        ts,
                        ts,
                    ),
                )
            return self._send_json(
                201,
                {
                    "requiresPayment": True,
                    "orderNo": order_no,
                    "amountPaise": totals["final_total"] * 100,
                    "finalTotal": totals["final_total"],
                    "currency": "INR",
                    "razorpayKeyId": RAZORPAY_KEY_ID,
                    "razorpayOrderId": rzp_order_id,
                    "paymentMethod": pay_method,
                    "testMode": True,
                },
            )

        if path == "/api/checkout/test-gateway-sign":
            order_no = str(data.get("orderNo") or "")
            rzp_order_id = str(data.get("razorpayOrderId") or "")
            outcome = str(data.get("outcome") or "success")
            if outcome != "success":
                return self._send_json(200, {"status": "failed"})
            rzp_payment_id = "pay_rzp_" + secrets.token_hex(7)
            msg = f"{rzp_order_id}|{rzp_payment_id}".encode("utf-8")
            sig = hmac.new(RAZORPAY_KEY_SECRET.encode("utf-8"), msg, hashlib.sha256).hexdigest()
            return self._send_json(
                200,
                {
                    "status": "success",
                    "orderNo": order_no,
                    "razorpay_order_id": rzp_order_id,
                    "razorpay_payment_id": rzp_payment_id,
                    "razorpay_signature": sig,
                },
            )

        if path == "/api/checkout/verify-payment":
            order_no = str(data.get("orderNo") or "").strip()
            rzp_order_id = str(data.get("razorpay_order_id") or "").strip()
            rzp_payment_id = str(data.get("razorpay_payment_id") or "").strip()
            rzp_sig = str(data.get("razorpay_signature") or "").strip()
            outcome = str(data.get("outcome") or "success").strip()

            with get_db() as conn:
                row = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
                if not row:
                    return self._send_json(404, {"error": "Pending order not found."})

                if outcome != "success" or not rzp_payment_id or not rzp_sig:
                    conn.execute(
                        "UPDATE orders SET payment_status = 'FAILED', order_status = 'Payment Failed', updated_at = ? WHERE order_no = ?",
                        (now_iso(), order_no),
                    )
                    return self._send_json(400, {"verified": False, "error": "Payment was not completed or cancelled. Your Shopping Bag remains intact."})

                if row["razorpay_order_id"] != rzp_order_id:
                    return self._send_json(400, {"verified": False, "error": "Razorpay order mismatch detected."})

                expected_sig = hmac.new(
                    RAZORPAY_KEY_SECRET.encode("utf-8"),
                    f"{rzp_order_id}|{rzp_payment_id}".encode("utf-8"),
                    hashlib.sha256,
                ).hexdigest()

                if not hmac.compare_digest(rzp_sig, expected_sig):
                    conn.execute(
                        "UPDATE orders SET payment_status = 'FAILED', order_status = 'Payment Failed', updated_at = ? WHERE order_no = ?",
                        (now_iso(), order_no),
                    )
                    return self._send_json(400, {"verified": False, "error": "Backend payment signature verification failed."})

                already_paid = row["payment_status"] == "PAID"
                conn.execute(
                    """
                    UPDATE orders
                    SET payment_status = 'PAID', order_status = 'Placed',
                        razorpay_payment_id = ?, razorpay_signature = ?, updated_at = ?
                    WHERE order_no = ?
                    """,
                    (rzp_payment_id, rzp_sig, now_iso(), order_no),
                )
                if not already_paid:
                    decrement_order_stock(conn, row["items_json"])
                updated = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
            return self._send_json(200, {"verified": True, "order": format_order_row(updated)})

        if path.startswith("/api/orders/") and path.endswith("/cancel"):
            if not user:
                return self._send_json(401, {"error": "Please sign in to request cancellation."})
            order_no = urllib.parse.unquote(path[len("/api/orders/") : -len("/cancel")]).strip()
            reason = str(data.get("reason") or "Change of plan").strip()
            with get_db() as conn:
                row = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
                if not row or (user["role"] != "admin" and row["user_id"] != user["id"] and row["customer_email"].lower() != user["email"].lower()):
                    return self._send_json(404, {"error": "Order not found."})
                norm = normalize_status(row["order_status"])
                if norm in ("Delivered", "Cancelled", "Cancel Requested"):
                    return self._send_json(400, {"error": f"Order cannot be cancelled in '{norm}' status."})
                new_pay_status = "REFUND_PENDING" if row["payment_status"] == "PAID" else row["payment_status"]
                conn.execute(
                    "UPDATE orders SET order_status = 'Cancel Requested', payment_status = ?, cancel_reason = ?, updated_at = ? WHERE order_no = ?",
                    (new_pay_status, reason, now_iso(), order_no),
                )
                updated = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
            return self._send_json(200, {"order": format_order_row(updated)})

        if path.startswith("/api/orders/") and path.endswith("/return"):
            if not user:
                return self._send_json(401, {"error": "Please sign in to submit a return or exchange request."})
            order_no = urllib.parse.unquote(path[len("/api/orders/") : -len("/return")]).strip()
            req_type = str(data.get("requestType") or "Return").strip()
            reason = str(data.get("reason") or "").strip()
            seal_intact = bool(data.get("weaveSealIntact"))
            if not seal_intact:
                return self._send_json(400, {"error": "Per ABOLII policy, sarees must be unused/unworn with original ABOLII weave seals and blouse piece intact."})
            if len(reason) < 4:
                return self._send_json(400, {"error": "Please enter a brief reason for your return or exchange."})
            with get_db() as conn:
                row = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
                if not row or (user["role"] != "admin" and row["user_id"] != user["id"] and row["customer_email"].lower() != user["email"].lower()):
                    return self._send_json(404, {"error": "Order not found."})
                norm = normalize_status(row["order_status"])
                if norm in ("Cancelled", "Cancel Requested", "Payment Pending", "Payment Failed"):
                    return self._send_json(400, {"error": "Return or exchange cannot be submitted for this order status."})
                req_obj = {
                    "type": req_type,
                    "reason": reason,
                    "status": "Under 14-Day Inspection Review",
                    "policyWindow": "Within 14-day approved heirloom window",
                    "weaveSealIntact": True,
                    "requestedAt": now_iso(),
                }
                next_ord_status = "Exchange Requested" if req_type.upper().startswith("EXCHANGE") else "Return Requested"
                conn.execute(
                    "UPDATE orders SET order_status = ?, return_request_json = ?, updated_at = ? WHERE order_no = ?",
                    (next_ord_status, json.dumps(req_obj), now_iso(), order_no),
                )
                updated = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
            return self._send_json(200, {"order": format_order_row(updated)})

        # ==================== ADMIN POST ENDPOINTS (RBAC Protected) ====================
        if path.startswith("/api/admin/"):
            admin = self._require_admin()
            if not admin:
                return

            if path == "/api/admin/upload-image":
                fname = str(data.get("filename") or "saree.jpg").strip()
                data_url = str(data.get("dataUrl") or "").strip()
                m = re.match(r"^data:image/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$", data_url)
                if not m:
                    return self._send_json(400, {"error": "Upload a valid JPG, PNG, or WEBP image."})
                ext = ".jpg" if m.group(1) in ("jpeg", "jpg") else f".{m.group(1)}"
                raw_bytes = base64.b64decode(m.group(2))
                if len(raw_bytes) > 5 * 1024 * 1024:
                    return self._send_json(400, {"error": "Image file must be under 5 MB."})
                UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
                stem = re.sub(r"[^a-z0-9-]+", "-", Path(fname).stem.lower()).strip("-") or "saree"
                out_name = f"{stem}-{secrets.token_hex(4)}{ext}"
                (UPLOAD_DIR / out_name).write_bytes(raw_bytes)
                return self._send_json(201, {"imageUrl": f"images/uploads/{out_name}"})

            if path == "/api/admin/products":
                name = str(data.get("name") or "").strip()
                pid = str(data.get("id") or "").strip() or ("abolii-" + re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:24] + "-" + secrets.token_hex(2))
                try:
                    price_num = int(data.get("priceNum") or 0)
                    compare_num = int(data.get("compareAtNum") or 0)
                    stock = max(0, int(data.get("stock") if data.get("stock") is not None else 5))
                except Exception:
                    return self._send_json(400, {"error": "Price and stock must be valid whole numbers."})
                if len(name) < 3 or price_num <= 0:
                    return self._send_json(400, {"error": "Product name and positive price are required."})
                category = str(data.get("category") or "silk-sarees").strip()
                categories = data.get("categories") or [category]
                images = data.get("images") or ["images/abolii-col-banarasi.jpg"]
                swatches = data.get("swatches") or [{"name": str(data.get("colour") or "Royal Maroon"), "hex": "#6B1D2F", "image": images[0]}]
                ts = now_iso()
                with get_db() as conn:
                    if conn.execute("SELECT id FROM products WHERE id = ?", (pid,)).fetchone():
                        return self._send_json(409, {"error": f"Product ID '{pid}' already exists."})
                    conn.execute(
                        """
                        INSERT INTO products (
                            id, slug, name, price_num, compare_at_num, stock, is_active, is_new, bestseller,
                            category, categories_json, collections_json, fabric, weave, occasion, region, colour,
                            length, care, description, images_json, swatches_json, badge, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            pid,
                            re.sub(r"[^a-z0-9-]+", "-", name.lower()).strip("-") or pid,
                            name,
                            price_num,
                            compare_num,
                            stock,
                            1 if data.get("isActive", True) else 0,
                            1 if data.get("isNew", True) else 0,
                            1 if data.get("bestseller", False) else 0,
                            category,
                            json.dumps(categories),
                            json.dumps(data.get("collections") or []),
                            str(data.get("fabric") or "Pure Mulberry Silk"),
                            str(data.get("weave") or "Handloom Heritage"),
                            str(data.get("occasion") or "Wedding & Festive"),
                            str(data.get("region") or "Varanasi (UP)"),
                            str(data.get("colour") or "Royal Maroon"),
                            str(data.get("length") or "5.5 metres + 0.9m Blouse"),
                            str(data.get("care") or "Dry clean only. Store wrapped in breathable muslin."),
                            str(data.get("description") or ""),
                            json.dumps(images),
                            json.dumps(swatches),
                            str(data.get("badge") or ""),
                            ts,
                            ts,
                        ),
                    )
                    row = conn.execute("SELECT * FROM products WHERE id = ?", (pid,)).fetchone()
                return self._send_json(201, {"product": format_product_row(row)})

            if path == "/api/admin/categories":
                title = str(data.get("title") or "").strip()
                slug = str(data.get("slug") or "").strip().lower() or re.sub(r"[^a-z0-9-]+", "-", title.lower()).strip("-")
                if not slug or len(title) < 2:
                    return self._send_json(400, {"error": "Category slug and title are required."})
                with get_db() as conn:
                    if conn.execute("SELECT slug FROM categories WHERE slug = ?", (slug,)).fetchone():
                        return self._send_json(409, {"error": "Category slug already exists."})
                    conn.execute(
                        "INSERT INTO categories (slug, title, kind, eyebrow, description, thumb, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
                        (slug, title, str(data.get("kind") or "category"), str(data.get("eyebrow") or "ABOLII Atelier"), str(data.get("description") or ""), str(data.get("thumb") or "images/abolii-col-banarasi.jpg"), int(data.get("sortOrder") or 50)),
                    )
                    cat = dict(conn.execute("SELECT * FROM categories WHERE slug = ?", (slug,)).fetchone())
                return self._send_json(201, {"category": cat})

            if path == "/api/admin/coupons":
                code = str(data.get("code") or "").strip().upper()
                label = str(data.get("label") or "").strip()
                dtype = str(data.get("discountType") or "percent").strip().lower()
                if not re.match(r"^[A-Z0-9_-]{3,24}$", code) or len(label) < 3 or dtype not in ("percent", "flat"):
                    return self._send_json(400, {"error": "Provide alphanumeric coupon code, description label, and percent/flat type."})
                val = max(1, int(data.get("value") or 0))
                max_d = max(val, int(data.get("maxDiscount") or val))
                min_s = max(0, int(data.get("minSubtotal") or 0))
                with get_db() as conn:
                    conn.execute(
                        "INSERT OR REPLACE INTO coupons (code, label, discount_type, value, max_discount, min_subtotal, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                        (code, label, dtype, val, max_d, min_s, 1 if data.get("isActive", True) else 0, now_iso()),
                    )
                    row = dict(conn.execute("SELECT * FROM coupons WHERE code = ?", (code,)).fetchone())
                return self._send_json(201, {"coupon": row})

            if path == "/api/admin/faqs":
                cat = str(data.get("category") or "Products & Saree Details").strip()
                q = str(data.get("question") or "").strip()
                a = str(data.get("answer") or "").strip()
                if len(q) < 5 or len(a) < 5:
                    return self._send_json(400, {"error": "FAQ question and answer are required."})
                with get_db() as conn:
                    cur = conn.execute(
                        "INSERT INTO faqs (category, question, answer, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
                        (cat, q, a, int(data.get("sortOrder") or 99), 1 if data.get("isActive", True) else 0, now_iso()),
                    )
                    row = dict(conn.execute("SELECT * FROM faqs WHERE id = ?", (cur.lastrowid,)).fetchone())
                return self._send_json(201, {"faq": row})

        return self._send_json(404, {"error": "Unknown API endpoint."})

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        try:
            data = self._read_json()
        except Exception:
            return self._send_json(400, {"error": "Invalid JSON body."})

        if path == "/api/account/profile":
            user = self._get_current_user()
            if not user:
                return self._send_json(401, {"error": "Please sign in first."})
            name = str(data.get("name") or "").strip()
            email = str(data.get("email") or "").strip().lower()
            mobile = str(data.get("mobile") or "").strip()
            if len(name) < 2 or not valid_email(email) or not valid_mobile(mobile):
                return self._send_json(400, {"error": "Valid name, email, and 10-digit Indian mobile number are required."})
            with get_db() as conn:
                dup = conn.execute("SELECT id FROM users WHERE LOWER(email) = ? AND id != ?", (email, user["id"])).fetchone()
                if dup:
                    return self._send_json(409, {"error": "Another account already uses this email address."})
                conn.execute("UPDATE users SET name = ?, email = ?, mobile = ? WHERE id = ?", (name, email, mobile, user["id"]))
            return self._send_json(200, {"user": {"id": user["id"], "name": name, "email": email, "mobile": mobile, "role": user["role"]}})

        if path.startswith("/api/admin/"):
            admin = self._require_admin()
            if not admin:
                return

            if path.startswith("/api/admin/products/"):
                pid = urllib.parse.unquote(path[len("/api/admin/products/") :]).strip()
                with get_db() as conn:
                    existing = conn.execute("SELECT * FROM products WHERE id = ?", (pid,)).fetchone()
                    if not existing:
                        return self._send_json(404, {"error": "Product not found."})
                    name = str(data.get("name") if data.get("name") is not None else existing["name"]).strip()
                    price_num = int(data.get("priceNum") if data.get("priceNum") is not None else existing["price_num"])
                    compare_num = int(data.get("compareAtNum") if data.get("compareAtNum") is not None else existing["compare_at_num"])
                    stock = max(0, int(data.get("stock") if data.get("stock") is not None else existing["stock"]))
                    is_active = 1 if data.get("isActive", bool(existing["is_active"])) else 0
                    category = str(data.get("category") or existing["category"])
                    cats_json = json.dumps(data["categories"]) if isinstance(data.get("categories"), list) else existing["categories_json"]
                    imgs_json = json.dumps(data["images"]) if isinstance(data.get("images"), list) else existing["images_json"]
                    conn.execute(
                        """
                        UPDATE products SET name = ?, price_num = ?, compare_at_num = ?, stock = ?, is_active = ?,
                            category = ?, categories_json = ?, fabric = ?, weave = ?, occasion = ?, colour = ?,
                            description = ?, images_json = ?, badge = ?, updated_at = ?
                        WHERE id = ?
                        """,
                        (
                            name,
                            price_num,
                            compare_num,
                            stock,
                            is_active,
                            category,
                            cats_json,
                            str(data.get("fabric") if data.get("fabric") is not None else existing["fabric"]),
                            str(data.get("weave") if data.get("weave") is not None else existing["weave"]),
                            str(data.get("occasion") if data.get("occasion") is not None else existing["occasion"]),
                            str(data.get("colour") if data.get("colour") is not None else existing["colour"]),
                            str(data.get("description") if data.get("description") is not None else existing["description"]),
                            imgs_json,
                            str(data.get("badge") if data.get("badge") is not None else existing["badge"]),
                            now_iso(),
                            pid,
                        ),
                    )
                    updated = conn.execute("SELECT * FROM products WHERE id = ?", (pid,)).fetchone()
                return self._send_json(200, {"product": format_product_row(updated)})

            if path.startswith("/api/admin/categories/"):
                slug = urllib.parse.unquote(path[len("/api/admin/categories/") :]).strip()
                with get_db() as conn:
                    ex = conn.execute("SELECT * FROM categories WHERE slug = ?", (slug,)).fetchone()
                    if not ex:
                        return self._send_json(404, {"error": "Category not found."})
                    conn.execute(
                        "UPDATE categories SET title = ?, eyebrow = ?, description = ?, is_active = ? WHERE slug = ?",
                        (
                            str(data.get("title") or ex["title"]).strip(),
                            str(data.get("eyebrow") if data.get("eyebrow") is not None else ex["eyebrow"]),
                            str(data.get("description") if data.get("description") is not None else ex["description"]),
                            1 if data.get("isActive", bool(ex["is_active"])) else 0,
                            slug,
                        ),
                    )
                    updated = dict(conn.execute("SELECT * FROM categories WHERE slug = ?", (slug,)).fetchone())
                return self._send_json(200, {"category": updated})

            if path.startswith("/api/admin/orders/"):
                order_no = urllib.parse.unquote(path[len("/api/admin/orders/") :]).strip()
                with get_db() as conn:
                    ex = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
                    if not ex:
                        return self._send_json(404, {"error": "Order not found."})
                    next_status = normalize_status(str(data.get("orderStatus") or ex["order_status"]))
                    if next_status not in ORDER_STATUSES:
                        return self._send_json(400, {"error": f"Invalid order status '{next_status}'."})
                    next_pay = str(data.get("paymentStatus") or ex["payment_status"]).strip().upper()
                    next_track = str(data.get("trackingCode") if data.get("trackingCode") is not None else ex["tracking_code"]).strip()
                    next_courier = str(data.get("courierPartner") if data.get("courierPartner") is not None else ex["courier_partner"]).strip()
                    next_url = str(data.get("trackingUrl") if data.get("trackingUrl") is not None else ex["tracking_url"]).strip()
                    next_notes = str(data.get("shipmentNotes") if data.get("shipmentNotes") is not None else ex["shipment_notes"]).strip()
                    conn.execute(
                        """
                        UPDATE orders
                        SET order_status = ?, payment_status = ?, tracking_code = ?, courier_partner = ?,
                            tracking_url = ?, shipment_notes = ?, updated_at = ?
                        WHERE order_no = ?
                        """,
                        (next_status, next_pay, next_track, next_courier, next_url, next_notes, now_iso(), order_no),
                    )
                    updated = conn.execute("SELECT * FROM orders WHERE order_no = ?", (order_no,)).fetchone()
                return self._send_json(200, {"order": format_order_row(updated)})

            if path.startswith("/api/admin/coupons/"):
                code = urllib.parse.unquote(path[len("/api/admin/coupons/") :]).strip().upper()
                with get_db() as conn:
                    ex = conn.execute("SELECT * FROM coupons WHERE code = ?", (code,)).fetchone()
                    if not ex:
                        return self._send_json(404, {"error": "Coupon not found."})
                    conn.execute(
                        "UPDATE coupons SET label = ?, value = ?, max_discount = ?, min_subtotal = ?, is_active = ? WHERE code = ?",
                        (
                            str(data.get("label") or ex["label"]),
                            int(data.get("value") if data.get("value") is not None else ex["value"]),
                            int(data.get("maxDiscount") if data.get("maxDiscount") is not None else ex["max_discount"]),
                            int(data.get("minSubtotal") if data.get("minSubtotal") is not None else ex["min_subtotal"]),
                            1 if data.get("isActive", bool(ex["is_active"])) else 0,
                            code,
                        ),
                    )
                    row = dict(conn.execute("SELECT * FROM coupons WHERE code = ?", (code,)).fetchone())
                return self._send_json(200, {"coupon": row})

            if path == "/api/admin/shipping":
                with get_db() as conn:
                    conn.execute(
                        """
                        UPDATE shipping_settings
                        SET free_shipping_threshold = ?, standard_fee = ?, express_fee = ?, cod_max_limit = ?,
                            default_courier = ?, dispatch_sla = ?, delivery_window_india = ?, updated_at = ?
                        WHERE id = 1
                        """,
                        (
                            max(0, int(data.get("free_shipping_threshold") or 15000)),
                            max(0, int(data.get("standard_fee") if data.get("standard_fee") is not None else 250)),
                            max(0, int(data.get("express_fee") if data.get("express_fee") is not None else 450)),
                            max(0, int(data.get("cod_max_limit") if data.get("cod_max_limit") is not None else 50000)),
                            str(data.get("default_courier") or "Blue Dart Insured Heirloom"),
                            str(data.get("dispatch_sla") or "24–48 business hours"),
                            str(data.get("delivery_window_india") or "3–5 business days (metros) / 5–7 business days"),
                            now_iso(),
                        ),
                    )
                    ship = get_shipping_cfg(conn)
                return self._send_json(200, {"shippingSettings": ship})

            if path.startswith("/api/admin/reviews/"):
                rid = int(path[len("/api/admin/reviews/") :])
                status = str(data.get("status") or "APPROVED").strip().upper()
                if status not in ("APPROVED", "HIDDEN", "PENDING"):
                    return self._send_json(400, {"error": "Status must be APPROVED, HIDDEN, or PENDING."})
                with get_db() as conn:
                    conn.execute("UPDATE reviews SET status = ? WHERE id = ?", (status, rid))
                    row = dict(conn.execute("SELECT * FROM reviews WHERE id = ?", (rid,)).fetchone())
                return self._send_json(200, {"review": row})

            if path.startswith("/api/admin/enquiries/"):
                eid = int(path[len("/api/admin/enquiries/") :])
                status = str(data.get("status") or "IN_PROGRESS").strip().upper()
                if status not in ("NEW", "IN_PROGRESS", "RESOLVED"):
                    return self._send_json(400, {"error": "Invalid enquiry status."})
                notes = str(data.get("admin_notes") or "").strip()
                with get_db() as conn:
                    conn.execute("UPDATE enquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?", (status, notes, now_iso(), eid))
                    row = dict(conn.execute("SELECT * FROM enquiries WHERE id = ?", (eid,)).fetchone())
                return self._send_json(200, {"enquiry": row})

            if path.startswith("/api/admin/faqs/"):
                fid = int(path[len("/api/admin/faqs/") :])
                with get_db() as conn:
                    ex = conn.execute("SELECT * FROM faqs WHERE id = ?", (fid,)).fetchone()
                    if not ex:
                        return self._send_json(404, {"error": "FAQ not found."})
                    conn.execute(
                        "UPDATE faqs SET category = ?, question = ?, answer = ?, sort_order = ?, is_active = ?, updated_at = ? WHERE id = ?",
                        (
                            str(data.get("category") or ex["category"]),
                            str(data.get("question") or ex["question"]).strip(),
                            str(data.get("answer") or ex["answer"]).strip(),
                            int(data.get("sortOrder") if data.get("sortOrder") is not None else ex["sort_order"]),
                            1 if data.get("isActive", bool(ex["is_active"])) else 0,
                            now_iso(),
                            fid,
                        ),
                    )
                    row = dict(conn.execute("SELECT * FROM faqs WHERE id = ?", (fid,)).fetchone())
                return self._send_json(200, {"faq": row})

            if path == "/api/admin/content-blocks":
                updates = data.get("blocks") or {}
                if not isinstance(updates, dict):
                    return self._send_json(400, {"error": "Invalid content blocks payload."})
                ts = now_iso()
                with get_db() as conn:
                    for k, v in updates.items():
                        conn.execute("UPDATE content_blocks SET value = ?, updated_at = ? WHERE key = ?", (str(v), ts, str(k)))
                    blocks = [dict(r) for r in conn.execute("SELECT * FROM content_blocks ORDER BY key ASC").fetchall()]
                return self._send_json(200, {"contentBlocks": blocks})

        return self._send_json(404, {"error": "Not found."})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/account/addresses/"):
            user = self._get_current_user()
            if not user:
                return self._send_json(401, {"error": "Authentication required."})
            try:
                addr_id = int(path.split("/api/account/addresses/", 1)[1])
            except ValueError:
                return self._send_json(400, {"error": "Invalid address ID."})
            with get_db() as conn:
                conn.execute("DELETE FROM addresses WHERE id = ? AND user_id = ?", (addr_id, user["id"]))
                addrs = [dict(r) for r in conn.execute("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC", (user["id"],)).fetchall()]
            return self._send_json(200, {"addresses": addrs})

        if path.startswith("/api/admin/"):
            admin = self._require_admin()
            if not admin:
                return
            if path.startswith("/api/admin/products/"):
                pid = urllib.parse.unquote(path[len("/api/admin/products/") :]).strip()
                with get_db() as conn:
                    conn.execute("UPDATE products SET is_active = 0, updated_at = ? WHERE id = ?", (now_iso(), pid))
                return self._send_json(200, {"deactivated": pid})
            if path.startswith("/api/admin/categories/"):
                slug = urllib.parse.unquote(path[len("/api/admin/categories/") :]).strip()
                with get_db() as conn:
                    conn.execute("UPDATE categories SET is_active = 0 WHERE slug = ?", (slug,))
                return self._send_json(200, {"deactivated": slug})
            if path.startswith("/api/admin/coupons/"):
                code = urllib.parse.unquote(path[len("/api/admin/coupons/") :]).strip().upper()
                with get_db() as conn:
                    conn.execute("DELETE FROM coupons WHERE code = ?", (code,))
                return self._send_json(200, {"deleted": code})
            if path.startswith("/api/admin/reviews/"):
                rid = int(path[len("/api/admin/reviews/") :])
                with get_db() as conn:
                    conn.execute("DELETE FROM reviews WHERE id = ?", (rid,))
                return self._send_json(200, {"deleted": rid})
            if path.startswith("/api/admin/faqs/"):
                fid = int(path[len("/api/admin/faqs/") :])
                with get_db() as conn:
                    conn.execute("DELETE FROM faqs WHERE id = ?", (fid,))
                return self._send_json(200, {"deleted": fid})

        return self._send_json(404, {"error": "Not found."})


def main() -> None:
    import argparse
    parser = argparse.ArgumentParser(description="ABOLII | Royal Heritage Sarees Server")
    parser.add_argument("--host", default=HOST)
    parser.add_argument("--port", type=int, default=PORT)
    args = parser.parse_args()
    init_db()
    server = http.server.ThreadingHTTPServer((args.host, args.port), AboliiHandler)
    print(f"ABOLII Heritage Server running at http://{args.host}:{args.port} (DB: {DB_PATH})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
