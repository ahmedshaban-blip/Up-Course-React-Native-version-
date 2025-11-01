from datetime import datetime
from math import floor

from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from .database import db
from .models import Employee, Machine, Product, ProductionOrder, Roll, Supplier, SupplierLedger

api_bp = Blueprint("api", __name__)


def paginate_query(query, default_limit=50):
    limit = min(int(request.args.get("limit", default_limit)), 200)
    offset = int(request.args.get("offset", 0))
    items = query.limit(limit).offset(offset).all()
    return items, limit, offset


def success_response(data, status=200):
    return jsonify({"data": data}), status


def error_response(message, status=400):
    return jsonify({"error": message}), status


@api_bp.errorhandler(IntegrityError)
def handle_integrity_error(error):
    db.session.rollback()
    return error_response(str(error.orig), status=400)


@api_bp.route("/suppliers", methods=["GET", "POST"])
def suppliers():
    if request.method == "POST":
        payload = request.json or {}
        supplier = Supplier(
            name=payload.get("name"),
            phone=payload.get("phone"),
            fabric_type=payload.get("fabric_type"),
            default_roll_price_per_meter=payload.get("default_roll_price_per_meter", 0.0),
            notes=payload.get("notes"),
        )
        db.session.add(supplier)
        db.session.commit()
        return success_response(supplier.to_dict(), status=201)

    query = Supplier.query.order_by(Supplier.created_at.desc())
    items, limit, offset = paginate_query(query)
    data = []
    for supplier in items:
        supplier_data = supplier.to_dict()
        supplier_data["rolls"] = [roll.to_dict() for roll in supplier.rolls]
        supplier_data["total_pieces_supplied"] = sum(entry.pieces_produced for entry in supplier.ledger_entries)
        data.append(supplier_data)
    return success_response({"items": data, "limit": limit, "offset": offset, "total": query.count()})


@api_bp.route("/suppliers/<int:supplier_id>", methods=["GET", "PUT", "DELETE"])
def supplier_detail(supplier_id):
    supplier = Supplier.query.get_or_404(supplier_id)

    if request.method == "GET":
        detail = supplier.to_dict()
        detail["rolls"] = [roll.to_dict() for roll in supplier.rolls]
        detail["ledger"] = [entry.to_dict() for entry in supplier.ledger_entries]
        return success_response(detail)

    if request.method == "PUT":
        payload = request.json or {}
        for attr in ["name", "phone", "fabric_type", "default_roll_price_per_meter", "notes"]:
            if attr in payload:
                setattr(supplier, attr, payload[attr])
        db.session.commit()
        return success_response(supplier.to_dict())

    db.session.delete(supplier)
    db.session.commit()
    return success_response({"deleted": True})


@api_bp.route("/rolls", methods=["GET", "POST"])
def rolls():
    if request.method == "POST":
        payload = request.json or {}
        supplier_id = payload.get("supplier_id")
        supplier = Supplier.query.get_or_404(supplier_id)
        cost_per_meter = payload.get("cost_per_meter", supplier.default_roll_price_per_meter)
        length = payload.get("length_meters")
        roll = Roll(
            supplier_id=supplier_id,
            fabric_type=payload.get("fabric_type", supplier.fabric_type),
            length_meters=length,
            available_length=payload.get("available_length", length),
            cost_per_meter=cost_per_meter,
            warehouse_location=payload.get("warehouse_location"),
            status=payload.get("status", "available"),
        )
        db.session.add(roll)
        db.session.commit()
        return success_response(roll.to_dict(), status=201)

    query = Roll.query.order_by(Roll.created_at.desc())
    items, limit, offset = paginate_query(query)
    data = []
    for roll in items:
        roll_data = roll.to_dict()
        roll_data["supplier"] = roll.supplier.to_dict() if roll.supplier else None
        roll_data["total_cost"] = roll.length_meters * roll.cost_per_meter
        roll_data["utilization_percent"] = round(
            (1 - (roll.available_length / roll.length_meters)) * 100, 2
        ) if roll.length_meters else 0
        data.append(roll_data)
    return success_response({"items": data, "limit": limit, "offset": offset, "total": query.count()})


@api_bp.route("/rolls/<int:roll_id>", methods=["GET", "PUT", "DELETE"])
def roll_detail(roll_id):
    roll = Roll.query.get_or_404(roll_id)
    if request.method == "GET":
        data = roll.to_dict()
        data["supplier"] = roll.supplier.to_dict() if roll.supplier else None
        data["production_orders"] = [order.to_dict() for order in roll.production_orders]
        return success_response(data)

    if request.method == "PUT":
        payload = request.json or {}
        for attr in ["fabric_type", "available_length", "cost_per_meter", "warehouse_location", "status"]:
            if attr in payload:
                setattr(roll, attr, payload[attr])
        db.session.commit()
        return success_response(roll.to_dict())

    db.session.delete(roll)
    db.session.commit()
    return success_response({"deleted": True})


@api_bp.route("/products", methods=["GET", "POST"])
def products():
    if request.method == "POST":
        payload = request.json or {}
        product = Product(
            name=payload.get("name"),
            code=payload.get("code"),
            fabric_required_per_piece=payload.get("fabric_required_per_piece"),
            base_sale_price=payload.get("base_sale_price"),
            description=payload.get("description"),
        )
        db.session.add(product)
        db.session.commit()
        return success_response(product.to_dict(), status=201)

    query = Product.query.order_by(Product.created_at.desc())
    items, limit, offset = paginate_query(query)
    data = [product.to_dict() for product in items]
    return success_response({"items": data, "limit": limit, "offset": offset, "total": query.count()})


@api_bp.route("/products/<int:product_id>", methods=["GET", "PUT", "DELETE"])
def product_detail(product_id):
    product = Product.query.get_or_404(product_id)
    if request.method == "GET":
        data = product.to_dict()
        data["production_orders"] = [order.to_dict() for order in product.production_orders]
        return success_response(data)

    if request.method == "PUT":
        payload = request.json or {}
        for attr in ["name", "code", "fabric_required_per_piece", "base_sale_price", "description"]:
            if attr in payload:
                setattr(product, attr, payload[attr])
        db.session.commit()
        return success_response(product.to_dict())

    db.session.delete(product)
    db.session.commit()
    return success_response({"deleted": True})


@api_bp.route("/machines", methods=["GET", "POST"])
def machines():
    if request.method == "POST":
        payload = request.json or {}
        machine = Machine(
            name=payload.get("name"),
            production_type=payload.get("production_type"),
            hourly_rate=payload.get("hourly_rate", 0.0),
        )
        db.session.add(machine)
        db.session.commit()
        return success_response(machine.to_dict(), status=201)

    query = Machine.query.order_by(Machine.created_at.desc())
    items, limit, offset = paginate_query(query)
    data = [machine.to_dict() for machine in items]
    return success_response({"items": data, "limit": limit, "offset": offset, "total": query.count()})


@api_bp.route("/machines/<int:machine_id>", methods=["GET", "PUT", "DELETE"])
def machine_detail(machine_id):
    machine = Machine.query.get_or_404(machine_id)
    if request.method == "GET":
        data = machine.to_dict()
        data["employees"] = [employee.to_dict() for employee in machine.employees]
        data["production_orders"] = [order.to_dict() for order in machine.production_orders]
        return success_response(data)

    if request.method == "PUT":
        payload = request.json or {}
        for attr in ["name", "production_type", "hourly_rate"]:
            if attr in payload:
                setattr(machine, attr, payload[attr])
        db.session.commit()
        return success_response(machine.to_dict())

    db.session.delete(machine)
    db.session.commit()
    return success_response({"deleted": True})


@api_bp.route("/employees", methods=["GET", "POST"])
def employees():
    if request.method == "POST":
        payload = request.json or {}
        employee = Employee(
            name=payload.get("name"),
            role=payload.get("role"),
            phone=payload.get("phone"),
            default_commission_per_piece=payload.get("default_commission_per_piece", 0.0),
            machine_id=payload.get("machine_id"),
        )
        db.session.add(employee)
        db.session.commit()
        return success_response(employee.to_dict(), status=201)

    query = Employee.query.order_by(Employee.created_at.desc())
    items, limit, offset = paginate_query(query)
    data = []
    for employee in items:
        record = employee.to_dict()
        record["machine"] = employee.primary_machine.to_dict() if employee.primary_machine else None
        record["total_commission"] = sum(order.employee_commission_total for order in employee.production_orders)
        record["total_pieces"] = sum(order.pieces_produced for order in employee.production_orders)
        data.append(record)
    return success_response({"items": data, "limit": limit, "offset": offset, "total": query.count()})


@api_bp.route("/employees/<int:employee_id>", methods=["GET", "PUT", "DELETE"])
def employee_detail(employee_id):
    employee = Employee.query.get_or_404(employee_id)
    if request.method == "GET":
        data = employee.to_dict()
        data["machine"] = employee.primary_machine.to_dict() if employee.primary_machine else None
        data["production_orders"] = [order.to_dict() for order in employee.production_orders]
        return success_response(data)

    if request.method == "PUT":
        payload = request.json or {}
        for attr in ["name", "role", "phone", "default_commission_per_piece", "machine_id"]:
            if attr in payload:
                setattr(employee, attr, payload[attr])
        db.session.commit()
        return success_response(employee.to_dict())

    db.session.delete(employee)
    db.session.commit()
    return success_response({"deleted": True})


@api_bp.route("/production-orders", methods=["GET", "POST"])
def production_orders():
    if request.method == "POST":
        payload = request.json or {}
        order = ProductionOrder(
            supplier_id=payload.get("supplier_id"),
            roll_id=payload.get("roll_id"),
            product_id=payload.get("product_id"),
            machine_id=payload.get("machine_id"),
            employee_id=payload.get("employee_id"),
            pieces_requested=payload.get("pieces_requested"),
            pieces_produced=payload.get("pieces_produced"),
            sale_price_per_piece=payload.get("sale_price_per_piece"),
            employee_commission_per_piece=payload.get("employee_commission_per_piece", 0.0),
            order_date=datetime.strptime(payload.get("order_date"), "%Y-%m-%d").date() if payload.get("order_date") else datetime.utcnow().date(),
            notes=payload.get("notes"),
        )
        db.session.add(order)
        db.session.commit()
        return success_response(order.to_dict(), status=201)

    query = ProductionOrder.query.order_by(ProductionOrder.created_at.desc())
    items, limit, offset = paginate_query(query)
    data = [order.to_dict() for order in items]
    return success_response({"items": data, "limit": limit, "offset": offset, "total": query.count()})


@api_bp.route("/production-orders/<int:order_id>", methods=["GET"])
def production_order_detail(order_id):
    order = ProductionOrder.query.get_or_404(order_id)
    return success_response(order.to_dict())


@api_bp.route("/dashboard/summary", methods=["GET"])
def dashboard_summary():
    total_suppliers = Supplier.query.count()
    total_rolls = Roll.query.count()
    total_products = Product.query.count()
    total_employees = Employee.query.count()
    total_orders = ProductionOrder.query.count()

    total_fabric_cost = db.session.query(db.func.coalesce(db.func.sum(ProductionOrder.fabric_cost), 0.0)).scalar()
    total_labor_cost = db.session.query(db.func.coalesce(db.func.sum(ProductionOrder.labor_cost), 0.0)).scalar()
    total_revenue = db.session.query(db.func.coalesce(db.func.sum(ProductionOrder.sale_revenue), 0.0)).scalar()
    total_profit = total_revenue - (total_fabric_cost + total_labor_cost)

    active_rolls = Roll.query.filter(Roll.available_length > 0).count()
    depleted_rolls = Roll.query.filter(Roll.available_length == 0).count()

    pieces_by_product = (
        db.session.query(Product.name, db.func.coalesce(db.func.sum(ProductionOrder.pieces_produced), 0))
        .join(ProductionOrder, ProductionOrder.product_id == Product.id)
        .group_by(Product.id)
        .all()
    )

    commission_by_employee = (
        db.session.query(Employee.name, db.func.coalesce(db.func.sum(ProductionOrder.employee_commission_total), 0))
        .join(ProductionOrder, ProductionOrder.employee_id == Employee.id)
        .group_by(Employee.id)
        .all()
    )

    supplier_totals = (
        db.session.query(Supplier.name, db.func.coalesce(db.func.sum(SupplierLedger.pieces_produced), 0))
        .join(SupplierLedger, SupplierLedger.supplier_id == Supplier.id)
        .group_by(Supplier.id)
        .all()
    )

    return success_response(
        {
            "totals": {
                "suppliers": total_suppliers,
                "rolls": total_rolls,
                "products": total_products,
                "employees": total_employees,
                "orders": total_orders,
                "fabric_cost": total_fabric_cost,
                "labor_cost": total_labor_cost,
                "revenue": total_revenue,
                "profit": total_profit,
            },
            "inventory": {
                "active_rolls": active_rolls,
                "depleted_rolls": depleted_rolls,
            },
            "pieces_by_product": [
                {"product": name, "pieces": pieces} for name, pieces in pieces_by_product
            ],
            "commission_by_employee": [
                {"employee": name, "commission": commission} for name, commission in commission_by_employee
            ],
            "supplier_totals": [
                {"supplier": name, "pieces": pieces} for name, pieces in supplier_totals
            ],
        }
    )


@api_bp.route("/metrics/roll/<int:roll_id>/capacity", methods=["GET"])
def roll_capacity(roll_id):
    roll = Roll.query.get_or_404(roll_id)
    product_id = request.args.get("product_id", type=int)
    product = Product.query.get(product_id) if product_id else None
    response = roll.to_dict()
    if product:
        response["pieces_available_for_product"] = floor(roll.available_length / product.fabric_required_per_piece)
    return success_response(response)


@api_bp.route("/metrics/employee/<int:employee_id>/commission", methods=["GET"])
def employee_commission(employee_id):
    employee = Employee.query.get_or_404(employee_id)
    total_commission = sum(order.employee_commission_total for order in employee.production_orders)
    total_pieces = sum(order.pieces_produced for order in employee.production_orders)
    return success_response(
        {
            "employee": employee.to_dict(),
            "total_commission": total_commission,
            "total_pieces": total_pieces,
        }
    )
