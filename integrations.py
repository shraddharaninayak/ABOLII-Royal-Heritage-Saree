"""
ABOLII | Royal Heritage Sarees — Third-Party Integrations Module
------------------------------------------------------------------
Strictly environment-variable configured integrations for:
  1. Razorpay Official Checkout Orders API & Webhook/Payment Signature Verification
  2. Shiprocket Courier APIs (Serviceability, Rates, Shipment, AWB, Label, Pickup, Tracking, Webhook)
  3. Transactional Email Notifications (SMTP / TLS)
  4. SMS & WhatsApp Notifications (Twilio / MSG91 / Meta WhatsApp Cloud API)

Never uses simulated success responses in production or exposes secret keys to the client.
"""
from __future__ import annotations

import base64
import datetime
import hashlib
import hmac
import json
import os
import smtplib
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from email.message import EmailMessage


def _env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


# =============================================================================
# 1. RAZORPAY CONFIGURATION & API CLIENT
# =============================================================================
def get_razorpay_config() -> dict:
    key_id = _env("RAZORPAY_KEY_ID")
    key_secret = _env("RAZORPAY_KEY_SECRET")
    webhook_secret = _env("RAZORPAY_WEBHOOK_SECRET")
    mode = "live" if key_id.startswith("rzp_live_") else ("test" if key_id.startswith("rzp_test_") else "unconfigured")
    live_approved = _env("RAZORPAY_OFFICIAL_ENABLED") == "1"
    configured = bool(key_id and key_secret and (mode == "test" or (mode == "live" and live_approved)))
    return {
        "key_id": key_id,
        "key_secret": key_secret,
        "webhook_secret": webhook_secret,
        "mode": mode,
        "live_approved": live_approved,
        "configured": configured,
    }


def razorpay_create_order(amount_paise: int, receipt_no: str, notes: dict | None = None) -> tuple[dict | None, str | None]:
    cfg = get_razorpay_config()
    if not cfg["configured"]:
        if cfg["mode"] == "live" and not cfg["live_approved"]:
            return None, "Live Razorpay payments require explicit approval (RAZORPAY_OFFICIAL_ENABLED=1)."
        return None, "Razorpay merchant API credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured."

    payload = {
        "amount": int(amount_paise),
        "currency": "INR",
        "receipt": receipt_no,
        "payment_capture": 1,
    }
    if notes:
        payload["notes"] = notes

    req = urllib.request.Request(
        "https://api.razorpay.com/v1/orders",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    auth = base64.b64encode(f"{cfg['key_id']}:{cfg['key_secret']}".encode("utf-8")).decode("ascii")
    req.add_header("Authorization", f"Basic {auth}")
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            if data.get("id"):
                return data, None
            return None, "Razorpay order creation returned no order ID."
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="ignore")
        return None, f"Razorpay API error ({exc.code}): {err_body[:200]}"
    except Exception as exc:
        return None, f"Razorpay connection error: {exc}"


def razorpay_verify_payment_signature(order_id: str, payment_id: str, signature: str) -> tuple[bool, str]:
    cfg = get_razorpay_config()
    if not cfg["key_secret"]:
        return False, "Razorpay secret is not configured."
    expected = hmac.new(
        cfg["key_secret"].encode("utf-8"),
        f"{order_id}|{payment_id}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    if not hmac.compare_digest(signature or "", expected):
        return False, "Razorpay payment signature verification failed."
    return True, ""


def razorpay_verify_webhook_signature(raw_body: bytes, signature_hdr: str) -> tuple[bool, str]:
    cfg = get_razorpay_config()
    secret = cfg["webhook_secret"]
    if not secret:
        return False, "RAZORPAY_WEBHOOK_SECRET is not configured."
    if not signature_hdr:
        return False, "Missing X-Razorpay-Signature header."
    expected = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature_hdr.strip(), expected):
        return False, "Invalid Razorpay webhook signature."
    return True, ""


# =============================================================================
# 2. SHIPROCKET OFFICIAL API CLIENT
# =============================================================================
_SR_TOKEN_LOCK = threading.Lock()
_SR_TOKEN_CACHE: dict[str, object] = {"token": "", "expires_at": 0.0}
SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external"


def get_shiprocket_config() -> dict:
    email = _env("SHIPROCKET_EMAIL")
    password = _env("SHIPROCKET_PASSWORD")
    static_tok = _env("SHIPROCKET_API_TOKEN")
    pickup_loc = _env("SHIPROCKET_PICKUP_LOCATION", "Primary")
    pickup_pin = _env("SHIPROCKET_PICKUP_PINCODE")
    webhook_token = _env("SHIPROCKET_WEBHOOK_TOKEN")
    configured = bool(static_tok or (email and password))
    return {
        "configured": configured,
        "email": email,
        "pickup_location": pickup_loc,
        "pickup_pincode": pickup_pin,
        "webhook_configured": bool(webhook_token),
        "webhook_token": webhook_token,
    }


def _shiprocket_get_token() -> tuple[str | None, str | None]:
    cfg = get_shiprocket_config()
    if not cfg["configured"]:
        return None, "Shiprocket credentials (SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD or SHIPROCKET_API_TOKEN) are not configured."

    static_tok = _env("SHIPROCKET_API_TOKEN")
    if static_tok:
        return static_tok, None

    now = time.monotonic()
    with _SR_TOKEN_LOCK:
        cached = str(_SR_TOKEN_CACHE.get("token") or "")
        exp = float(_SR_TOKEN_CACHE.get("expires_at") or 0.0)
        if cached and now < exp:
            return cached, None

    req = urllib.request.Request(
        f"{SHIPROCKET_API_BASE}/auth/login",
        data=json.dumps({"email": cfg["email"], "password": _env("SHIPROCKET_PASSWORD")}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            tok = str(data.get("token") or "").strip()
            if not tok:
                return None, "Shiprocket login returned no authentication token."
            with _SR_TOKEN_LOCK:
                _SR_TOKEN_CACHE["token"] = tok
                # Shiprocket tokens are valid ~10 days; refresh every 8 hours safely
                _SR_TOKEN_CACHE["expires_at"] = time.monotonic() + 8 * 3600
            return tok, None
    except urllib.error.HTTPError as exc:
        return None, f"Shiprocket auth error ({exc.code}): {exc.read().decode('utf-8', errors='ignore')[:200]}"
    except Exception as exc:
        return None, f"Shiprocket auth connection error: {exc}"


def _shiprocket_request(method: str, endpoint: str, body: dict | None = None) -> tuple[dict | None, str | None, int]:
    tok, err = _shiprocket_get_token()
    if err or not tok:
        return None, err, 503
    url = f"{SHIPROCKET_API_BASE}{endpoint}"
    raw_data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(
        url,
        data=raw_data,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {tok}",
        },
        method=method.upper(),
    )
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            return json.loads(resp.read().decode("utf-8")), None, resp.status
    except urllib.error.HTTPError as exc:
        msg = exc.read().decode("utf-8", errors="ignore")
        if exc.code == 401:
            with _SR_TOKEN_LOCK:
                _SR_TOKEN_CACHE["token"] = ""
                _SR_TOKEN_CACHE["expires_at"] = 0.0
        return None, f"Shiprocket API error ({exc.code}): {msg[:240]}", 502 if exc.code >= 500 else 400
    except Exception as exc:
        return None, f"Shiprocket connection failed: {exc}", 502


def shiprocket_check_serviceability(delivery_pincode: str, weight_kg: float = 0.85, cod: bool = False) -> tuple[dict | None, str | None, int]:
    cfg = get_shiprocket_config()
    if not cfg["configured"]:
        return None, "Shiprocket serviceability API awaits merchant credentials.", 503
    pickup_pin = cfg["pickup_pincode"]
    if not pickup_pin:
        return None, "SHIPROCKET_PICKUP_PINCODE environment variable is required for serviceability checks.", 503

    qs = urllib.parse.urlencode(
        {
            "pickup_postcode": pickup_pin,
            "delivery_postcode": delivery_pincode,
            "weight": max(0.2, float(weight_kg)),
            "cod": 1 if cod else 0,
        }
    )
    data, err, code = _shiprocket_request("GET", f"/courier/serviceability/?{qs}")
    if err or not data:
        return None, err, code

    companies = ((data.get("data") or {}).get("available_courier_companies")) or []
    rec_id = (data.get("data") or {}).get("recommended_courier_company_id")
    couriers = []
    for c in companies:
        couriers.append(
            {
                "courier_company_id": c.get("courier_company_id"),
                "courier_name": c.get("courier_name"),
                "rate": float(c.get("rate") or 0),
                "etd": str(c.get("etd") or ""),
                "estimated_delivery_days": str(c.get("estimated_delivery_days") or ""),
                "cod_charges": float(c.get("cod_charges") or 0),
                "rating": float(c.get("rating") or 0),
                "is_recommended": c.get("courier_company_id") == rec_id,
            }
        )
    couriers.sort(key=lambda x: (0 if x["is_recommended"] else 1, x["rate"]))
    best = couriers[0] if couriers else None
    return {
        "serviceable": len(couriers) > 0,
        "delivery_pincode": delivery_pincode,
        "pickup_pincode": pickup_pin,
        "recommended": best,
        "couriers": couriers[:8],
    }, None, 200


def shiprocket_create_adhoc_order(order: dict, weight_kg: float = 0.85) -> tuple[dict | None, str | None, int]:
    cfg = get_shiprocket_config()
    if not cfg["configured"]:
        return None, "Shiprocket credentials are not configured.", 503

    addr = order.get("shippingAddress") or {}
    bill = order.get("billingAddress") or addr
    name_parts = (order.get("customerName") or "Patron").strip().split(" ", 1)
    first_name = name_parts[0]
    last_name = name_parts[1] if len(name_parts) > 1 else "."
    order_items = []
    for idx, it in enumerate(order.get("items") or []):
        order_items.append(
            {
                "name": str(it.get("title") or "ABOLII Heritage Saree")[:120],
                "sku": str(it.get("id") or f"ABL-SKU-{idx+1}")[:50],
                "units": int(it.get("qty") or 1),
                "selling_price": int(it.get("priceNum") or 0),
            }
        )
    payload = {
        "order_id": order["orderNo"],
        "order_date": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M"),
        "pickup_location": cfg["pickup_location"],
        "billing_customer_name": first_name,
        "billing_last_name": last_name,
        "billing_address": str(bill.get("line1") or addr.get("line1") or ""),
        "billing_city": str(bill.get("city") or addr.get("city") or ""),
        "billing_pincode": str(bill.get("pincode") or addr.get("pincode") or ""),
        "billing_state": str(bill.get("state") or addr.get("state") or ""),
        "billing_country": "India",
        "billing_email": str(order.get("customerEmail") or ""),
        "billing_phone": str(order.get("customerMobile") or ""),
        "shipping_is_billing": True,
        "order_items": order_items,
        "payment_method": "COD" if str(order.get("paymentMethod") or "").upper() == "COD" else "Prepaid",
        "sub_total": int(order.get("finalTotal") or order.get("subtotal") or 0),
        "length": 36,
        "breadth": 28,
        "height": 6,
        "weight": max(0.3, float(weight_kg)),
    }
    return _shiprocket_request("POST", "/orders/create/adhoc", payload)


def shiprocket_assign_awb(shipment_id: str, courier_id: int | None = None) -> tuple[dict | None, str | None, int]:
    payload: dict[str, object] = {"shipment_id": shipment_id}
    if courier_id:
        payload["courier_id"] = int(courier_id)
    return _shiprocket_request("POST", "/courier/assign/awb", payload)


def shiprocket_generate_label(shipment_id: str) -> tuple[dict | None, str | None, int]:
    return _shiprocket_request("POST", "/courier/generate/label", {"shipment_id": [shipment_id]})


def shiprocket_schedule_pickup(shipment_id: str) -> tuple[dict | None, str | None, int]:
    return _shiprocket_request("POST", "/courier/generate/pickup", {"shipment_id": [shipment_id]})


def shiprocket_track_awb(awb_code: str) -> tuple[dict | None, str | None, int]:
    return _shiprocket_request("GET", f"/tracking/awb/{urllib.parse.quote(awb_code)}")


def shiprocket_verify_webhook(token_header: str) -> tuple[bool, str]:
    cfg = get_shiprocket_config()
    expected = cfg["webhook_token"]
    if not expected:
        return False, "SHIPROCKET_WEBHOOK_TOKEN is not configured."
    if not token_header or not hmac.compare_digest(token_header.strip(), expected):
        return False, "Invalid Shiprocket webhook token."
    return True, ""


def map_shiprocket_status_to_order(raw_status: str) -> str:
    s = str(raw_status or "").strip().upper()
    if any(k in s for k in ("DELIVERED",)):
        return "Delivered"
    if any(k in s for k in ("OUT FOR DELIVERY", "OFD")):
        return "Out for Delivery"
    if any(k in s for k in ("IN TRANSIT", "PICKED UP", "SHIPPED", "DISPATCHED")):
        return "Shipped"
    if any(k in s for k in ("CANCEL", "RTO DELIVERED")):
        return "Cancelled"
    if any(k in s for k in ("MANIFEST", "PICKUP SCHEDULED", "AWB ASSIGNED")):
        return "Processing"
    return "Processing"


# =============================================================================
# 3. TRANSACTIONAL EMAIL, SMS & WHATSAPP NOTIFIERS
# =============================================================================
def get_messaging_config() -> dict:
    smtp_host = _env("SMTP_HOST")
    smtp_port = int(_env("SMTP_PORT", "587") or 587)
    smtp_user = _env("SMTP_USER")
    smtp_pass = _env("SMTP_PASSWORD")
    smtp_from = _env("SMTP_FROM_EMAIL") or smtp_user
    smtp_from_name = _env("SMTP_FROM_NAME", "ABOLII | Royal Heritage Sarees")

    sms_provider = _env("SMS_PROVIDER").lower()  # 'twilio' | 'msg91'
    twilio_sid = _env("TWILIO_ACCOUNT_SID")
    twilio_tok = _env("TWILIO_AUTH_TOKEN")
    twilio_sms_from = _env("TWILIO_SMS_FROM")
    msg91_key = _env("MSG91_AUTH_KEY")
    msg91_sender = _env("MSG91_SENDER_ID")
    msg91_tpl = _env("MSG91_TEMPLATE_ID")

    wa_provider = _env("WHATSAPP_PROVIDER").lower()  # 'meta' | 'twilio'
    wa_phone_id = _env("WHATSAPP_PHONE_NUMBER_ID")
    wa_token = _env("WHATSAPP_ACCESS_TOKEN")
    twilio_wa_from = _env("TWILIO_WHATSAPP_FROM")

    email_ready = bool(smtp_host and smtp_from)
    sms_ready = bool(
        (sms_provider == "twilio" and twilio_sid and twilio_tok and twilio_sms_from)
        or (sms_provider == "msg91" and msg91_key and msg91_sender and msg91_tpl)
    )
    wa_ready = bool(
        (wa_provider == "meta" and wa_phone_id and wa_token)
        or (wa_provider == "twilio" and twilio_sid and twilio_tok and twilio_wa_from)
    )
    return {
        "email_configured": email_ready,
        "smtp_host": smtp_host,
        "smtp_port": smtp_port,
        "smtp_user": smtp_user,
        "smtp_pass": smtp_pass,
        "smtp_from": smtp_from,
        "smtp_from_name": smtp_from_name,
        "sms_configured": sms_ready,
        "sms_provider": sms_provider or "unconfigured",
        "whatsapp_configured": wa_ready,
        "whatsapp_provider": wa_provider or "unconfigured",
    }


def send_transactional_email(to_email: str, subject: str, html_body: str, text_body: str) -> tuple[str, str]:
    cfg = get_messaging_config()
    if not cfg["email_configured"]:
        return "SKIPPED_UNCONFIGURED", "SMTP_HOST / SMTP_FROM_EMAIL not configured."
    if not to_email:
        return "FAILED", "Missing recipient email."

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"{cfg['smtp_from_name']} <{cfg['smtp_from']}>"
    msg["To"] = to_email
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype="html")

    try:
        ctx = ssl.create_default_context()
        if cfg["smtp_port"] == 465:
            with smtplib.SMTP_SSL(cfg["smtp_host"], cfg["smtp_port"], context=ctx, timeout=10) as srv:
                if cfg["smtp_user"] and cfg["smtp_pass"]:
                    srv.login(cfg["smtp_user"], cfg["smtp_pass"])
                srv.send_message(msg)
        else:
            with smtplib.SMTP(cfg["smtp_host"], cfg["smtp_port"], timeout=10) as srv:
                srv.ehlo()
                srv.starttls(context=ctx)
                srv.ehlo()
                if cfg["smtp_user"] and cfg["smtp_pass"]:
                    srv.login(cfg["smtp_user"], cfg["smtp_pass"])
                srv.send_message(msg)
        return "SENT", f"Delivered via {cfg['smtp_host']}:{cfg['smtp_port']}"
    except Exception as exc:
        return "FAILED", str(exc)[:240]


def send_sms_notification(mobile_10: str, message: str) -> tuple[str, str]:
    cfg = get_messaging_config()
    if not cfg["sms_configured"]:
        return "SKIPPED_UNCONFIGURED", "SMS provider credentials not configured."
    digits = "".join(ch for ch in (mobile_10 or "") if ch.isdigit())[-10:]
    if len(digits) != 10:
        return "FAILED", "Invalid 10-digit mobile number."

    prov = cfg["sms_provider"]
    if prov == "twilio":
        sid = _env("TWILIO_ACCOUNT_SID")
        tok = _env("TWILIO_AUTH_TOKEN")
        frm = _env("TWILIO_SMS_FROM")
        body = urllib.parse.urlencode({"To": f"+91{digits}", "From": frm, "Body": message}).encode("utf-8")
        req = urllib.request.Request(f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json", data=body, method="POST")
        req.add_header("Authorization", "Basic " + base64.b64encode(f"{sid}:{tok}".encode()).decode())
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                d = json.loads(resp.read().decode("utf-8"))
                return "SENT", str(d.get("sid") or "Twilio SMS queued")
        except Exception as exc:
            return "FAILED", str(exc)[:240]

    if prov == "msg91":
        payload = {
            "template_id": _env("MSG91_TEMPLATE_ID"),
            "sender": _env("MSG91_SENDER_ID"),
            "short_url": "0",
            "mobiles": f"91{digits}",
            "VAR1": message[:160],
        }
        req = urllib.request.Request(
            "https://control.msg91.com/api/v5/flow/",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "authkey": _env("MSG91_AUTH_KEY")},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                return "SENT", resp.read().decode("utf-8", errors="ignore")[:180]
        except Exception as exc:
            return "FAILED", str(exc)[:240]

    return "SKIPPED_UNCONFIGURED", f"Unsupported SMS provider '{prov}'."


def send_whatsapp_notification(mobile_10: str, template_name: str, text_message: str, params: list[str] | None = None) -> tuple[str, str]:
    cfg = get_messaging_config()
    if not cfg["whatsapp_configured"]:
        return "SKIPPED_UNCONFIGURED", "WhatsApp provider credentials not configured."
    digits = "".join(ch for ch in (mobile_10 or "") if ch.isdigit())[-10:]
    if len(digits) != 10:
        return "FAILED", "Invalid 10-digit mobile number."

    prov = cfg["whatsapp_provider"]
    if prov == "meta":
        pid = _env("WHATSAPP_PHONE_NUMBER_ID")
        tok = _env("WHATSAPP_ACCESS_TOKEN")
        payload: dict[str, object] = {
            "messaging_product": "whatsapp",
            "to": f"91{digits}",
            "type": "template" if template_name else "text",
        }
        if template_name:
            comp_params = [{"type": "text", "text": str(p)} for p in (params or [])]
            payload["template"] = {
                "name": template_name,
                "language": {"code": "en"},
                "components": [{"type": "body", "parameters": comp_params}] if comp_params else [],
            }
        else:
            payload["text"] = {"body": text_message}
        req = urllib.request.Request(
            f"https://graph.facebook.com/v19.0/{pid}/messages",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {tok}"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                return "SENT", resp.read().decode("utf-8", errors="ignore")[:180]
        except Exception as exc:
            return "FAILED", str(exc)[:240]

    if prov == "twilio":
        sid = _env("TWILIO_ACCOUNT_SID")
        tok = _env("TWILIO_AUTH_TOKEN")
        frm = _env("TWILIO_WHATSAPP_FROM")
        to_val = f"whatsapp:+91{digits}"
        frm_val = frm if frm.startswith("whatsapp:") else f"whatsapp:{frm}"
        body = urllib.parse.urlencode({"To": to_val, "From": frm_val, "Body": text_message}).encode("utf-8")
        req = urllib.request.Request(f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json", data=body, method="POST")
        req.add_header("Authorization", "Basic " + base64.b64encode(f"{sid}:{tok}".encode()).decode())
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                d = json.loads(resp.read().decode("utf-8"))
                return "SENT", str(d.get("sid") or "Twilio WhatsApp queued")
        except Exception as exc:
            return "FAILED", str(exc)[:240]

    return "SKIPPED_UNCONFIGURED", f"Unsupported WhatsApp provider '{prov}'."
