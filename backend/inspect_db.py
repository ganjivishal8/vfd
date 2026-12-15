# backend/inspect_db.py
import sys
import os

# Ensure backend root is on Python's path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.models import User, MeasurementProfile, Order, CatalogDesign

def inspect_database():
    db = SessionLocal()
    
    print("\n================== 👥 CAPTURED CUSTOMER PROFILES ==================")
    users = db.query(User).all()
    if not users:
        print("No users registered yet.")
    for u in users:
        print(f"ID: {u.id} | Name: {u.full_name} | Phone: {u.phone_number} | Email: {u.email or 'N/A'}")

    print("\n================== 📏 SAVED MEASUREMENT PROFILES ==================")
    fits = db.query(MeasurementProfile).all()
    if not fits:
        print("No measurement profiles recorded yet.")
    for f in fits:
        print(f"Fit ID: {f.id} | User ID: {f.user_id} | Label: {f.profile_name} ({f.garment_type}) | Bust: {f.bust}\", Waist: {f.waist}\", Length: {f.length}\"")

    print("\n================== 🛍️ PLACED STITCHING ORDERS ==================")
    orders = db.query(Order).all()
    if not orders:
        print("No orders placed yet.")
    for o in orders:
        print(f"Order ID: {o.id} | Status: {o.status} | Total Amount: ₹{o.total_amount} | Notes: {o.customization_notes or 'None'}")

    print("\n==================================================================")
    db.close()

if __name__ == "__main__":
    inspect_database()
