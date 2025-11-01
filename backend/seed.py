"""Seed script to populate the manufacturing database with demo data."""
from datetime import datetime

from .app import create_app
from .database import db
from .models import Employee, Machine, Product, ProductionOrder, Roll, Supplier


app = create_app()


def seed():
    with app.app_context():
        db.drop_all()
        db.create_all()

        supplier_ahmed = Supplier(
            name="Ahmed Textiles",
            phone="0100000001",
            fabric_type="Cotton",
            default_roll_price_per_meter=2.5,
            notes="Preferred partner for summer collections.",
        )
        supplier_nada = Supplier(
            name="Nada Fabrics",
            phone="0100000002",
            fabric_type="Polyester",
            default_roll_price_per_meter=1.8,
            notes="Fast delivery and flexible payment terms.",
        )

        db.session.add_all([supplier_ahmed, supplier_nada])
        db.session.flush()

        roll_1 = Roll(
            supplier_id=supplier_ahmed.id,
            fabric_type="Cotton",
            length_meters=50,
            available_length=50,
            cost_per_meter=2.5,
            warehouse_location="Rack A1",
        )
        roll_2 = Roll(
            supplier_id=supplier_ahmed.id,
            fabric_type="Cotton",
            length_meters=75,
            available_length=75,
            cost_per_meter=2.5,
            warehouse_location="Rack A2",
        )
        roll_3 = Roll(
            supplier_id=supplier_nada.id,
            fabric_type="Polyester",
            length_meters=60,
            available_length=60,
            cost_per_meter=1.8,
            warehouse_location="Rack B1",
        )

        db.session.add_all([roll_1, roll_2, roll_3])

        tshirt = Product(
            name="T-Shirt",
            code="TSHIRT",
            fabric_required_per_piece=2.0,
            base_sale_price=7.0,
            description="Basic crew neck t-shirt",
        )
        pants = Product(
            name="Pants",
            code="PANTS",
            fabric_required_per_piece=4.0,
            base_sale_price=12.0,
            description="Classic straight pants",
        )
        hoodie = Product(
            name="Hoodie",
            code="HOODIE",
            fabric_required_per_piece=3.5,
            base_sale_price=15.0,
            description="Fleece hoodie",
        )

        db.session.add_all([tshirt, pants, hoodie])

        machine_cut = Machine(
            name="Cutter A",
            production_type="Cutting",
            hourly_rate=15,
        )
        machine_sew = Machine(
            name="Sewing Line 1",
            production_type="Sewing",
            hourly_rate=20,
        )
        machine_press = Machine(
            name="Press Station",
            production_type="Finishing",
            hourly_rate=10,
        )

        db.session.add_all([machine_cut, machine_sew, machine_press])
        db.session.flush()

        employee_ali = Employee(
            name="Ali Hassan",
            role="Cutter",
            phone="0101000003",
            default_commission_per_piece=0.4,
            machine_id=machine_cut.id,
        )
        employee_sara = Employee(
            name="Sara Adel",
            role="Sewer",
            phone="0101000004",
            default_commission_per_piece=0.6,
            machine_id=machine_sew.id,
        )
        employee_mohamed = Employee(
            name="Mohamed Fathy",
            role="Finisher",
            phone="0101000005",
            default_commission_per_piece=0.3,
            machine_id=machine_press.id,
        )

        db.session.add_all([employee_ali, employee_sara, employee_mohamed])
        db.session.flush()

        order_1 = ProductionOrder(
            supplier_id=supplier_ahmed.id,
            roll_id=roll_1.id,
            product_id=tshirt.id,
            machine_id=machine_sew.id,
            employee_id=employee_sara.id,
            pieces_requested=20,
            pieces_produced=20,
            sale_price_per_piece=10.0,
            employee_commission_per_piece=0.6,
            order_date=datetime.utcnow().date(),
            notes="Urgent order for main client.",
        )

        db.session.add(order_1)
        db.session.commit()

        print("Database seeded successfully!")


if __name__ == "__main__":
    seed()
