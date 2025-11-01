from datetime import datetime
from math import floor
from sqlalchemy import event
from sqlalchemy.orm import validates

from .database import db


class BaseModel(db.Model):
    __abstract__ = True
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        data = {c.name: getattr(self, c.name) for c in self.__table__.columns}
        return data


class Supplier(BaseModel):
    __tablename__ = "suppliers"

    name = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(30))
    fabric_type = db.Column(db.String(120))
    default_roll_price_per_meter = db.Column(db.Float, nullable=False, default=0.0)
    notes = db.Column(db.Text)

    rolls = db.relationship("Roll", backref="supplier", lazy=True)


class Roll(BaseModel):
    __tablename__ = "rolls"

    supplier_id = db.Column(db.Integer, db.ForeignKey("suppliers.id"), nullable=False)
    fabric_type = db.Column(db.String(120))
    length_meters = db.Column(db.Float, nullable=False)
    available_length = db.Column(db.Float, nullable=False)
    cost_per_meter = db.Column(db.Float, nullable=False)
    warehouse_location = db.Column(db.String(120))
    status = db.Column(db.String(40), default="available")

    production_orders = db.relationship("ProductionOrder", backref="roll", lazy=True)

    @validates("available_length")
    def validate_available_length(self, key, value):
        if value < 0:
            raise ValueError("available_length cannot be negative")
        return value


class Product(BaseModel):
    __tablename__ = "products"

    name = db.Column(db.String(120), nullable=False)
    code = db.Column(db.String(40), unique=True)
    fabric_required_per_piece = db.Column(db.Float, nullable=False)
    base_sale_price = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text)

    production_orders = db.relationship("ProductionOrder", backref="product", lazy=True)


class Machine(BaseModel):
    __tablename__ = "machines"

    name = db.Column(db.String(120), nullable=False)
    production_type = db.Column(db.String(120))
    hourly_rate = db.Column(db.Float, default=0.0)

    employees = db.relationship("Employee", backref="primary_machine", lazy=True)
    production_orders = db.relationship("ProductionOrder", backref="machine", lazy=True)


class Employee(BaseModel):
    __tablename__ = "employees"

    name = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(120))
    phone = db.Column(db.String(30))
    default_commission_per_piece = db.Column(db.Float, default=0.0)
    machine_id = db.Column(db.Integer, db.ForeignKey("machines.id"))

    production_orders = db.relationship("ProductionOrder", backref="employee", lazy=True)


class ProductionOrder(BaseModel):
    __tablename__ = "production_orders"

    supplier_id = db.Column(db.Integer, db.ForeignKey("suppliers.id"), nullable=False)
    roll_id = db.Column(db.Integer, db.ForeignKey("rolls.id"), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"), nullable=False)
    machine_id = db.Column(db.Integer, db.ForeignKey("machines.id"), nullable=False)
    employee_id = db.Column(db.Integer, db.ForeignKey("employees.id"), nullable=False)

    pieces_requested = db.Column(db.Integer, nullable=False)
    pieces_produced = db.Column(db.Integer, nullable=False)
    fabric_used = db.Column(db.Float, nullable=False)
    fabric_cost = db.Column(db.Float, nullable=False)
    labor_cost = db.Column(db.Float, nullable=False)
    sale_price_per_piece = db.Column(db.Float, nullable=False)
    sale_revenue = db.Column(db.Float, nullable=False)
    profit = db.Column(db.Float, nullable=False)
    employee_commission_total = db.Column(db.Float, nullable=False)
    employee_commission_per_piece = db.Column(db.Float, nullable=False)
    order_date = db.Column(db.Date, default=datetime.utcnow)
    notes = db.Column(db.Text)

    supplier = db.relationship("Supplier")

    def to_dict(self):
        data = super().to_dict()
        data.update({
            "supplier": self.supplier.to_dict() if self.supplier else None,
            "roll": self.roll.to_dict() if self.roll else None,
            "product": self.product.to_dict() if self.product else None,
            "machine": self.machine.to_dict() if self.machine else None,
            "employee": self.employee.to_dict() if self.employee else None,
        })
        return data


class SupplierLedger(BaseModel):
    __tablename__ = "supplier_ledger"

    supplier_id = db.Column(db.Integer, db.ForeignKey("suppliers.id"), nullable=False)
    production_order_id = db.Column(db.Integer, db.ForeignKey("production_orders.id"), nullable=False)
    fabric_used = db.Column(db.Float, nullable=False)
    pieces_produced = db.Column(db.Integer, nullable=False)
    revenue = db.Column(db.Float, nullable=False)

    supplier = db.relationship("Supplier", backref="ledger_entries")
    production_order = db.relationship("ProductionOrder", backref="supplier_ledger_entry", uselist=False)


@event.listens_for(ProductionOrder, "before_insert")
def before_insert_production_order(mapper, connection, target: ProductionOrder):
    roll = Roll.query.get(target.roll_id)
    product = Product.query.get(target.product_id)
    employee = Employee.query.get(target.employee_id)
    if not roll or not product or not employee:
        raise ValueError("Invalid roll, product, or employee selection")

    max_pieces = floor(roll.available_length / product.fabric_required_per_piece)
    if target.pieces_requested > max_pieces:
        raise ValueError("Requested pieces exceed available fabric")

    target.pieces_produced = target.pieces_produced or target.pieces_requested
    target.fabric_used = target.pieces_produced * product.fabric_required_per_piece
    target.fabric_cost = target.fabric_used * roll.cost_per_meter
    commission_per_piece = target.employee_commission_per_piece or employee.default_commission_per_piece
    target.employee_commission_per_piece = commission_per_piece
    target.employee_commission_total = commission_per_piece * target.pieces_produced
    target.labor_cost = target.employee_commission_total
    target.sale_revenue = target.sale_price_per_piece * target.pieces_produced
    target.profit = target.sale_revenue - (target.fabric_cost + target.labor_cost)

    new_available = roll.available_length - target.fabric_used
    if new_available < -1e-6:
        raise ValueError("Not enough fabric remaining on the roll")

    new_status = "depleted" if new_available <= 0 else "in-use"
    connection.execute(
        Roll.__table__.update()
        .where(Roll.id == roll.id)
        .values(available_length=new_available, status=new_status)
    )


@event.listens_for(ProductionOrder, "after_insert")
def after_insert_production_order(mapper, connection, target: ProductionOrder):
    ledger_table = SupplierLedger.__table__
    connection.execute(
        ledger_table.insert().values(
            supplier_id=target.supplier_id,
            production_order_id=target.id,
            fabric_used=target.fabric_used,
            pieces_produced=target.pieces_produced,
            revenue=target.sale_revenue,
        )
    )
