#!/usr/bin/env python3
"""Generate the synthetic educational workbook Financial_Business_Case.xlsx.

SYNTHETIC DATA. Every company, product, amount and rate produced here is fictional and was created for teaching.
Nothing is derived from, renamed from or calibrated to any real company or real workbook.

The generator simulates a small fictional metal-furniture manufacturer month by month (2022-01 .. 2026-12):
sales, operating policies, assets, debt, tax and equity. It writes only INPUT data: the workbook never contains
financial statements, ratios, TREMA or WACC results, which the application must derive itself.

The bank balances in Bank_Control come from the generator's own cash-receipts-and-payments route. The future
application must reach the same balances through the statements (indirect method); that is the reconciliation.

Maintainer tool. Requirements: Python 3.10+ and openpyxl (participants only need the generated workbook).

Usage:
    python tools/generate_business_case.py                # writes data/ and docs/ inside the exercise
    python tools/generate_business_case.py --out-dir DIR  # writes the workbook and dictionary to DIR instead
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import random
import re
import zipfile
from decimal import Decimal, ROUND_HALF_UP, getcontext
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

getcontext().prec = 40

EXERCISE_DIR = Path(__file__).resolve().parent.parent
SCHEMA_PATH = EXERCISE_DIR / "data" / "business_case_schema.json"
WORKBOOK_NAME = "Financial_Business_Case.xlsx"
DICTIONARY_NAME = "business_case_data_dictionary.md"

DATASET_VERSION = "1.0.0"
SEED = 20220101
FIXED_TIMESTAMP = "2026-12-09T00:00:00Z"  # written into workbook metadata so the output is byte-reproducible

# --------------------------------------------------------------------------------------------- identity
COMPANY = [
    ("company_name", "P008 Manufacturing — Educational Case",
     "Nombre provisional y ficticio. Parametrizado: puede cambiarse sin regenerar las cifras."),
    ("company_is_fictional", "TRUE", "La empresa, sus productos y todas sus cifras son ficticios."),
    ("industry", "Manufactura de muebles metálicos (ficticia)", "Giro del caso educativo."),
    ("country", "México (escenario ficticio)", "Entorno de moneda y supuestos fiscales simplificados."),
    ("currency", "MXN", "Moneda única de todos los montos."),
    ("amount_unit", "MXN con 2 decimales", "Unidad de todos los montos."),
    ("reporting_start_period", "2022-01", "Primer mes del horizonte de reporte."),
    ("reporting_end_period", "2026-12", "Último mes del horizonte de reporte."),
    ("opening_position_date", "2022-01-01", "La posición de apertura es el saldo al inicio de 2022-01."),
    ("fiscal_year_end_month", "12", "El ejercicio fiscal coincide con el año calendario."),
    ("day_count_basis", "360", "Año comercial de 360 días; 30 días por mes para razones de días."),
    ("dataset_version", DATASET_VERSION, "Versión del conjunto de datos."),
    ("generator_seed", str(SEED), "Semilla fija del generador (reproducibilidad)."),
    ("vat_treatment", "Excluido", "Precios, costos y gastos sin IVA; el IVA queda fuera del alcance."),
]

# --------------------------------------------------------------------------------------------- products
CATEGORIES = [
    ("CAT-OFF", "Mobiliario de oficina", "Escritorios, archiveros y mesas metálicas para oficina."),
    ("CAT-STO", "Almacenamiento", "Anaqueles y lockers metálicos para bodegas y áreas de personal."),
    ("CAT-ACC", "Accesorios", "Accesorios metálicos de bajo valor unitario para escritorio y pared."),
]
# id, category, name, unit, launch period, base monthly units (mature level 2022), price 2022, standard cost 2022
PRODUCTS = [
    ("PRD-101", "CAT-OFF", "Escritorio modular", "pieza", "2022-01", 72, "4850.00", "3150.00"),
    ("PRD-102", "CAT-OFF", "Archivero metálico de 3 gavetas", "pieza", "2022-01", 90, "3200.00", "2150.00"),
    ("PRD-103", "CAT-OFF", "Mesa de juntas", "pieza", "2022-01", 15, "9800.00", "6600.00"),
    ("PRD-201", "CAT-STO", "Anaquel industrial de 5 niveles", "pieza", "2022-01", 156, "2650.00", "1860.00"),
    ("PRD-202", "CAT-STO", "Locker de 4 puertas", "pieza", "2022-01", 42, "5400.00", "3700.00"),
    ("PRD-301", "CAT-ACC", "Soporte para monitor", "pieza", "2022-01", 240, "890.00", "520.00"),
    ("PRD-302", "CAT-ACC", "Organizador de pared", "pieza", "2023-04", 180, "640.00", "390.00"),
]
YEARS = [2022, 2023, 2024, 2025, 2026]
PERIODS = [f"{y}-{m:02d}" for y in YEARS for m in range(1, 13)]

# Demand drivers (multiplicative). Documented in the data dictionary.
CATEGORY_GROWTH = {  # index over the 2022 mature level, by year
    "CAT-OFF": [1.00, 1.10, 1.16, 1.20, 1.17],
    "CAT-STO": [1.00, 1.12, 1.18, 1.30, 1.36],
    "CAT-ACC": [1.00, 1.18, 1.32, 1.42, 1.46],
}
STO_CAPACITY_STEP = ("2024-07", 1.15)          # second paint and assembly line enters service
OFF_DEMAND_DIP = (("2025-05", "2025-07"), 0.90)  # temporary slowdown of office-furniture orders
PRD_103_2026_DECLINE = 0.85                      # conference tables lose demand in 2026
COMPANY_RAMP_UP_2022 = [0.30, 0.40, 0.52, 0.63, 0.72, 0.80, 0.86, 0.90, 0.94, 0.97, 1.00, 1.00]
PRODUCT_LAUNCH_RAMP = [0.40, 0.70, 0.90]         # first three months of a product launched later
SEASONALITY = [0.86, 0.92, 1.05, 1.00, 1.02, 0.97, 0.95, 1.06, 1.08, 1.05, 1.10, 0.94]  # mean = 1
DEMAND_NOISE_SIGMA = 0.08                        # log-normal monthly noise per product
PRICE_INDEX = [1.000, 1.065, 1.115, 1.160, 1.200]  # list-price index, reset each January
COST_INDEX = [1.000, 1.095, 1.130, 1.165, 1.225]   # standard-cost index, reset each January
STO_COST_EFFICIENCY_FROM_2025 = 0.97               # efficiency of the new line on storage products

# Working-capital policies
COLLECTION_PROFILE = [  # (from period, share collected in month of sale, +1 month, +2 months)
    ("2022-01", 0.35, 0.55, 0.10),
    ("2024-07", 0.30, 0.52, 0.18),  # longer credit terms granted to larger storage customers
]
SUPPLIER_PAYMENT_PROFILE = (0.35, 0.65)  # share of month-m purchases paid in m+1 and m+2
INVENTORY_TARGET_DAYS = 48               # days of next month's cost of goods sold (30-day month)
INVENTORY_TARGET_NOISE = 0.05
MIN_PURCHASES_SHARE_OF_COGS = 0.25

# --------------------------------------------------------------------------------------------- start-up
# id, period, description, classification, amount, paid, related id
STARTUP = [
    ("SU-001", "2021-10", "Aportación inicial de los socios", "EQUITY_CONTRIBUTION", "3000000.00", "3000000.00", "EQ-001"),
    ("SU-002", "2021-11", "Línea de corte y doblez CNC", "FIXED_ASSET", "2400000.00", "2400000.00", "FA-001"),
    ("SU-003", "2021-11", "Equipo de soldadura y cabina de pintura", "FIXED_ASSET", "1100000.00", "1100000.00", "FA-002"),
    ("SU-004", "2021-11", "Instalaciones eléctricas y adecuación de la nave arrendada", "FIXED_ASSET", "336000.00", "336000.00", "FA-006"),
    ("SU-005", "2021-11", "Constitución legal, permisos y licencias", "PREOPERATING_EXPENSE", "85000.00", "85000.00", ""),
    ("SU-006", "2021-11", "Depósito en garantía del arrendamiento de la nave", "DEPOSIT", "150000.00", "150000.00", ""),
    ("SU-007", "2021-12", "Aportación complementaria de los socios", "EQUITY_CONTRIBUTION", "1000000.00", "1000000.00", "EQ-002"),
    ("SU-008", "2021-12", "Disposición del crédito de equipamiento", "LOAN_DRAWDOWN", "3000000.00", "3000000.00", "L-001"),
    ("SU-009", "2021-12", "Montacargas", "FIXED_ASSET", "450000.00", "450000.00", "FA-003"),
    ("SU-010", "2021-12", "Mobiliario y equipo de oficina", "FIXED_ASSET", "180000.00", "180000.00", "FA-004"),
    ("SU-011", "2021-12", "Equipo de cómputo inicial", "FIXED_ASSET", "144000.00", "144000.00", "FA-005"),
    ("SU-012", "2021-12", "Inventario inicial de materiales", "INVENTORY", "600000.00", "400000.00", ""),
    ("SU-013", "2021-12", "Capacitación del personal de arranque", "PREOPERATING_EXPENSE", "120000.00", "120000.00", ""),
    ("SU-014", "2021-12", "Producción de prueba y puesta a punto", "PREOPERATING_EXPENSE", "95000.00", "95000.00", ""),
    ("SU-015", "2021-12", "Campaña de lanzamiento", "PREOPERATING_EXPENSE", "60000.00", "60000.00", ""),
]

# id, name, class, origin, acquisition, depreciation start, cost, residual, life months
FIXED_ASSETS = [
    ("FA-001", "Línea de corte y doblez CNC", "MACHINERY", "OPENING", "2021-11", "2022-01", "2400000.00", "240000.00", 120),
    ("FA-002", "Equipo de soldadura y cabina de pintura", "MACHINERY", "OPENING", "2021-11", "2022-01", "1100000.00", "110000.00", 120),
    ("FA-003", "Montacargas", "VEHICLES", "OPENING", "2021-12", "2022-01", "450000.00", "45000.00", 60),
    ("FA-004", "Mobiliario y equipo de oficina", "FURNITURE_OFFICE", "OPENING", "2021-12", "2022-01", "180000.00", "0.00", 120),
    ("FA-005", "Equipo de cómputo inicial", "COMPUTER", "OPENING", "2021-12", "2022-01", "144000.00", "0.00", 36),
    ("FA-006", "Instalaciones eléctricas y adecuación de la nave arrendada", "LEASEHOLD_IMPROVEMENT", "OPENING", "2021-11", "2022-01", "336000.00", "0.00", 84),
    ("FA-007", "Vehículo de reparto", "VEHICLES", "ACQUISITION", "2023-03", "2023-04", "528000.00", "48000.00", 60),
    ("FA-008", "Segunda línea de pintura y ensamble", "MACHINERY", "ACQUISITION", "2024-06", "2024-07", "1650000.00", "150000.00", 120),
    ("FA-009", "Renovación de equipo de cómputo", "COMPUTER", "ACQUISITION", "2025-01", "2025-02", "162000.00", "0.00", 36),
]

# id, description, drawdown, principal, annual rate, term months
LOANS = [
    ("L-001", "Banco comercial (ficticio) — crédito de equipamiento", "2021-12", "3000000.00", "0.14", 60),
    ("L-002", "Banco comercial (ficticio) — crédito para la segunda línea", "2024-06", "1200000.00", "0.13", 36),
]

CAPITAL_CONTRIBUTIONS = [  # id, period, amount, description
    ("EQ-001", "2021-10", "3000000.00", "Aportación inicial de los socios (arranque)"),
    ("EQ-002", "2021-12", "1000000.00", "Aportación complementaria de los socios (arranque)"),
    ("EQ-003", "2024-06", "450000.00", "Aportación para cofinanciar la segunda línea de producción"),
]
DIVIDEND_POLICY = {"payout": Decimal("0.50"), "declare_month": 4, "payments": [(5, Decimal("0.5")), (9, Decimal("0.5"))],
                   "round_down_to": Decimal("10000")}

TAX = {"rate": "0.30", "lag": 1, "loss_carryforward_at_opening": "360000.00"}

MARKET = [  # year, rf, beta, mrp, kd, tax shield, wd, we
    (2022, "0.0850", "1.25", "0.0650", "0.1400", "0.30", "0.40", "0.60"),
    (2023, "0.0950", "1.25", "0.0650", "0.1400", "0.30", "0.40", "0.60"),
    (2024, "0.1000", "1.15", "0.0650", "0.1350", "0.30", "0.35", "0.65"),
    (2025, "0.0920", "1.15", "0.0650", "0.1300", "0.30", "0.35", "0.65"),
    (2026, "0.0860", "1.15", "0.0650", "0.1250", "0.30", "0.35", "0.65"),
]
TREMA = [  # year, real required return, expected inflation
    (2022, "0.1200", "0.0550"), (2023, "0.1200", "0.0600"), (2024, "0.1100", "0.0480"),
    (2025, "0.1100", "0.0420"), (2026, "0.1100", "0.0390"),
]

EXPENSE_ACCOUNTS = [  # id, name, group, destination, behaviour, description
    ("EXP-101", "Nómina de producción", "MANUFACTURING_OVERHEAD", "INVENTORY", "SEMI_VARIABLE",
     "Sueldos, prestaciones y tiempo extra del personal de planta. Diciembre incluye aguinaldo."),
    ("EXP-102", "Energía eléctrica de planta", "MANUFACTURING_OVERHEAD", "INVENTORY", "SEMI_VARIABLE",
     "Consumo eléctrico de maquinaria y nave; mayor en meses calurosos."),
    ("EXP-103", "Mantenimiento de maquinaria", "MANUFACTURING_OVERHEAD", "INVENTORY", "FIXED",
     "Refacciones y servicio preventivo; servicio mayor cada julio."),
    ("EXP-104", "Renta de nave industrial", "MANUFACTURING_OVERHEAD", "INVENTORY", "FIXED",
     "Arrendamiento operativo de la nave de producción (simplificación: gasto de renta, sin derecho de uso)."),
    ("EXP-201", "Nómina administrativa", "ADMINISTRATIVE", "OPERATING_EXPENSE", "FIXED",
     "Sueldos y prestaciones de administración. Diciembre incluye aguinaldo."),
    ("EXP-202", "Renta de oficinas", "ADMINISTRATIVE", "OPERATING_EXPENSE", "FIXED",
     "Arrendamiento operativo de oficinas."),
    ("EXP-203", "Honorarios y servicios administrativos", "ADMINISTRATIVE", "OPERATING_EXPENSE", "FIXED",
     "Contabilidad, auditoría y servicios legales; cierre anual en marzo."),
    ("EXP-204", "Servicios de oficina", "ADMINISTRATIVE", "OPERATING_EXPENSE", "FIXED",
     "Energía, agua y telecomunicaciones de oficina."),
    ("EXP-205", "Seguros", "ADMINISTRATIVE", "OPERATING_EXPENSE", "FIXED",
     "Primas de seguros de bienes y responsabilidad, devengadas mensualmente."),
    ("EXP-301", "Nómina de ventas y comisiones", "SELLING", "OPERATING_EXPENSE", "SEMI_VARIABLE",
     "Sueldo base del equipo comercial más comisiones sobre ventas. Diciembre incluye aguinaldo."),
    ("EXP-302", "Publicidad y promoción", "SELLING", "OPERATING_EXPENSE", "SEMI_VARIABLE",
     "Promoción permanente, campaña de lanzamiento 2023 y feria comercial cada septiembre."),
    ("EXP-303", "Fletes y entregas a clientes", "SELLING", "OPERATING_EXPENSE", "VARIABLE",
     "Transporte de producto terminado a clientes."),
    ("EXP-401", "Otros gastos de operación", "OTHER_OPERATING", "OPERATING_EXPENSE", "FIXED",
     "Gastos menores no clasificados en otra cuenta."),
]

CENT = Decimal("0.01")


def money(value) -> Decimal:
    """Round to cents, half up."""
    return Decimal(value).quantize(CENT, rounding=ROUND_HALF_UP)


def year_index(period: str) -> int:
    return int(period[:4]) - 2022


def month(period: str) -> int:
    return int(period[5:7])


def add_months(period: str, n: int) -> str:
    y, m = int(period[:4]), int(period[5:7])
    t = y * 12 + (m - 1) + n
    return f"{t // 12}-{t % 12 + 1:02d}"


def level_payment(principal: Decimal, annual_rate: Decimal, n: int) -> Decimal:
    r = annual_rate / 12
    return money(principal * r / (1 - (1 + r) ** -n))


# --------------------------------------------------------------------------------------------- simulation
def simulate():
    rng = random.Random(SEED)
    products = {p[0]: p for p in PRODUCTS}

    # Annual price and standard cost per product, reset each January.
    price, cost = {}, {}
    for pid, cat, *_rest in PRODUCTS:
        p0, c0 = Decimal(products[pid][6]), Decimal(products[pid][7])
        for i, y in enumerate(YEARS):
            price[(pid, y)] = (p0 * Decimal(str(PRICE_INDEX[i]))).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
            c = c0 * Decimal(str(COST_INDEX[i]))
            if cat == "CAT-STO" and y >= 2025:
                c *= Decimal(str(STO_COST_EFFICIENCY_FROM_2025))
            cost[(pid, y)] = money(c)

    sales = []  # dicts
    for period in PERIODS:
        yi, mi = year_index(period), month(period)
        for pid, cat, _name, _uom, launch, base, *_ in PRODUCTS:
            if period < launch:
                continue
            factor = base * CATEGORY_GROWTH[cat][yi] * SEASONALITY[mi - 1]
            if yi == 0:
                factor *= COMPANY_RAMP_UP_2022[mi - 1]
            since = (int(period[:4]) * 12 + mi) - (int(launch[:4]) * 12 + int(launch[5:7]))
            if launch > "2022-01" and since < len(PRODUCT_LAUNCH_RAMP):
                factor *= PRODUCT_LAUNCH_RAMP[since]
            if cat == "CAT-STO" and period >= STO_CAPACITY_STEP[0]:
                factor *= STO_CAPACITY_STEP[1]
            if cat == "CAT-OFF" and OFF_DEMAND_DIP[0][0] <= period <= OFF_DEMAND_DIP[0][1]:
                factor *= OFF_DEMAND_DIP[1]
            if pid == "PRD-103" and period >= "2026-01":
                factor *= PRD_103_2026_DECLINE
            units = max(0, round(factor * rng.lognormvariate(0.0, DEMAND_NOISE_SIGMA)))
            y = int(period[:4])
            sales.append({"period": period, "product_id": pid, "units_sold": units, "unit_price": price[(pid, y)],
                          "net_sales": price[(pid, y)] * units, "unit_cost": cost[(pid, y)],
                          "cost_of_goods_sold": cost[(pid, y)] * units})

    ns = {p: sum((s["net_sales"] for s in sales if s["period"] == p), Decimal(0)) for p in PERIODS}
    cogs = {p: sum((s["cost_of_goods_sold"] for s in sales if s["period"] == p), Decimal(0)) for p in PERIODS}

    # Expenses
    def noise(spread):
        return Decimal(str(1 + rng.uniform(-spread, spread)))

    expenses = []
    for period in PERIODS:
        yi, mi, s = year_index(period), month(period), ns[period]
        dec = Decimal("1.5") if mi == 12 else Decimal(1)
        grow = lambda base, rate: Decimal(base) * (Decimal(1) + Decimal(rate)) ** yi
        prod_fixed = Decimal([150000, 185000, 200000, 245000, 258000][yi])
        if period >= "2024-07" and yi == 2:
            prod_fixed += 30000
        a = {
            "EXP-101": prod_fixed * dec + Decimal("0.03") * s,
            "EXP-102": (Decimal(15000) + Decimal("0.011") * s) * (Decimal("1.12") if 5 <= mi <= 9 else Decimal(1)),
            "EXP-103": grow(9000, "0.05") * noise(0.15) + (Decimal(25000) if mi == 7 else 0),
            "EXP-104": grow(78000, "0.05"),
            "EXP-201": Decimal([105000, 128000, 142000, 156000, 165000][yi]) * dec,
            "EXP-202": grow(18000, "0.05"),
            "EXP-203": Decimal(22000) * noise(0.10) + (Decimal(18000) if mi == 3 else 0),
            "EXP-204": grow(6000, "0.05") * noise(0.12),
            "EXP-205": grow(7500, "0.06") + (Decimal(1500) if period >= "2024-07" else 0),
            "EXP-301": Decimal([45000, 60000, 66000, 72000, 76000][yi]) * dec + Decimal("0.02") * s,
            "EXP-302": Decimal(8000) + Decimal("0.008") * s + (Decimal(30000) if "2023-03" <= period <= "2023-05" else 0)
                       + (Decimal(20000) if mi == 9 else 0),
            "EXP-303": Decimal("0.024") * s,
            "EXP-401": Decimal(5500) * noise(0.15),
        }
        for acc in EXPENSE_ACCOUNTS:
            expenses.append({"period": period, "account_id": acc[0], "amount": money(a[acc[0]])})
    dest = {a[0]: a[3] for a in EXPENSE_ACCOUNTS}
    conversion = {p: sum((e["amount"] for e in expenses if e["period"] == p and dest[e["account_id"]] == "INVENTORY"), Decimal(0)) for p in PERIODS}
    opex = {p: sum((e["amount"] for e in expenses if e["period"] == p and dest[e["account_id"]] == "OPERATING_EXPENSE"), Decimal(0)) for p in PERIODS}

    # Working capital
    def profile(period):
        return [p for p in COLLECTION_PROFILE if p[0] <= period][-1]

    wc, collections, supplier_payments = {}, {}, {}
    ar_prev, inv_prev, ap_prev = Decimal(0), Decimal("600000.00"), Decimal("200000.00")
    purchases_prev = Decimal(0)
    for i, period in enumerate(PERIODS):
        prev = PERIODS[i - 1] if i else None
        f_now = profile(period)
        ar = money(ns[period] * Decimal(str(f_now[2] + f_now[3])))
        if prev:
            ar += money(ns[prev] * Decimal(str(profile(prev)[3])))
        nxt_cogs = cogs[PERIODS[i + 1]] if i + 1 < len(PERIODS) else cogs[period]
        target = money(nxt_cogs * Decimal(INVENTORY_TARGET_DAYS) / 30 * noise(INVENTORY_TARGET_NOISE))
        purchases = target - inv_prev + cogs[period] - conversion[period]
        floor = money(cogs[period] * Decimal(str(MIN_PURCHASES_SHARE_OF_COGS)))
        purchases = max(purchases, floor)
        inv = inv_prev + purchases + conversion[period] - cogs[period]
        ap = purchases + money(purchases_prev * Decimal(str(SUPPLIER_PAYMENT_PROFILE[1])))
        collections[period] = ar_prev + ns[period] - ar
        supplier_payments[period] = ap_prev + purchases - ap
        wc[period] = {"period": period, "accounts_receivable_closing": ar, "inventory_closing": inv,
                      "accounts_payable_closing": ap, "materials_purchases": purchases}
        ar_prev, inv_prev, ap_prev, purchases_prev = ar, inv, ap, purchases

    # Depreciation
    depreciation = {p: Decimal(0) for p in PERIODS}
    capex = {p: Decimal(0) for p in PERIODS}
    for fa in FIXED_ASSETS:
        c, r, life = Decimal(fa[6]), Decimal(fa[7]), fa[8]
        monthly = money((c - r) / life)
        if fa[3] == "ACQUISITION":
            capex[fa[4]] += c
        for k in range(life):
            p = add_months(fa[5], k)
            if p in depreciation:
                depreciation[p] += monthly if k < life - 1 else (c - r) - monthly * (life - 1)

    # Debt
    interest = {p: Decimal(0) for p in PERIODS}
    principal_paid = {p: Decimal(0) for p in PERIODS}
    drawdowns = {p: Decimal(0) for p in PERIODS}
    loans_out = []
    for lid, desc, draw, princ, rate, term in LOANS:
        P, R = Decimal(princ), Decimal(rate)
        pay = level_payment(P, R, term)
        bal = P
        if draw in drawdowns:
            drawdowns[draw] += P
        first = add_months(draw, 1)
        for k in range(term):
            p = add_months(first, k)
            it = money(bal * R / 12)
            pr = bal if k == term - 1 else pay - it
            bal -= pr
            if p in interest:
                interest[p] += it
                principal_paid[p] += pr
        loans_out.append({"loan_id": lid, "lender_description": desc, "drawdown_period": draw, "principal": P,
                          "annual_interest_rate": R, "term_months": term, "repayment_method": "FRENCH_LEVEL_PAYMENT",
                          "first_payment_period": first, "installment_amount": pay,
                          "balance_at_opening": P if draw < "2022-01" else Decimal(0)})

    contributions = {p: Decimal(0) for p in PERIODS}
    for _id, per, amt, _d in CAPITAL_CONTRIBUTIONS:
        if per in contributions:
            contributions[per] += Decimal(amt)

    # Income statement, tax (year-to-date method with loss carryforward), dividends, cash
    rate, lag = Decimal(TAX["rate"]), TAX["lag"]
    loss_cf = Decimal(TAX["loss_carryforward_at_opening"])
    tax_payable = Decimal(0)
    tax_accrual_by_period = {}
    equity_events = [{"event_id": e[0], "period": e[1], "event_type": "CAPITAL_CONTRIBUTION", "amount": Decimal(e[2]),
                      "related_event_id": "", "description": e[3]} for e in CAPITAL_CONTRIBUTIONS]
    dividend_payments_due = {}
    net_income_year = {}
    retained = Decimal("-360000.00")
    cash = Decimal("1480000.00")
    bank = []
    ibt_ytd = Decimal(0)
    tax_ytd_prev = Decimal(0)
    ni_ytd = Decimal(0)
    eq_seq = len(CAPITAL_CONTRIBUTIONS)
    for period in PERIODS:
        y, mi = int(period[:4]), month(period)
        if mi == 1:
            ibt_ytd, tax_ytd_prev, ni_ytd = Decimal(0), Decimal(0), Decimal(0)
        ebit = ns[period] - cogs[period] - opex[period] - depreciation[period]
        ibt = ebit - interest[period]
        ibt_ytd += ibt
        tax_ytd = money(rate * max(Decimal(0), ibt_ytd - loss_cf))
        tax_exp = tax_ytd - tax_ytd_prev
        tax_ytd_prev = tax_ytd
        ni = ibt - tax_exp
        ni_ytd += ni
        tax_accrual_by_period[period] = tax_exp
        # tax payment: settle the payable balance of `lag` months earlier, if positive
        tax_paid = max(Decimal(0), tax_payable) if lag == 1 else Decimal(0)
        tax_payable = tax_payable - tax_paid + tax_exp
        if mi == 12:
            net_income_year[y] = ni_ytd
            loss_cf = max(Decimal(0), loss_cf - ibt_ytd) if ibt_ytd >= 0 else loss_cf - ibt_ytd
        # dividends declared in April on the previous year's net income
        if mi == DIVIDEND_POLICY["declare_month"] and (y - 1) in net_income_year and net_income_year[y - 1] > 0:
            # `retained` is the accumulated result at the previous year-end (approved statements): a dividend can
            # never exceed it, so prior losses are absorbed first.
            cap = min(net_income_year[y - 1] * DIVIDEND_POLICY["payout"], retained)
            amount = (cap / DIVIDEND_POLICY["round_down_to"]).to_integral_value(rounding="ROUND_FLOOR") * DIVIDEND_POLICY["round_down_to"]
            if amount > 0:
                eq_seq += 1
                decl_id = f"EQ-{eq_seq:03d}"
                equity_events.append({"event_id": decl_id, "period": period, "event_type": "DIVIDEND_DECLARED",
                                      "amount": amount, "related_event_id": "",
                                      "description": f"Dividendo decretado sobre la utilidad de {y - 1}"})
                retained -= amount
                for pm, share in DIVIDEND_POLICY["payments"]:
                    eq_seq += 1
                    pp = f"{y}-{pm:02d}"
                    equity_events.append({"event_id": f"EQ-{eq_seq:03d}", "period": pp, "event_type": "DIVIDEND_PAYMENT",
                                          "amount": money(amount * share), "related_event_id": decl_id,
                                          "description": f"Pago del dividendo {decl_id}"})
                    dividend_payments_due[pp] = dividend_payments_due.get(pp, Decimal(0)) + money(amount * share)
        if mi == 12:
            retained += ni_ytd
        receipts = collections[period] + drawdowns[period] + contributions[period]
        exp_paid = conversion[period] + opex[period]
        payments = (supplier_payments[period] + exp_paid + interest[period] + principal_paid[period] + tax_paid
                    + capex[period] + dividend_payments_due.get(period, Decimal(0)))
        opening = cash
        cash = cash + receipts - payments
        bank.append({"period": period, "opening_bank_balance": opening, "total_receipts": receipts,
                     "total_payments": payments, "closing_bank_balance": cash})

    diagnostics = {
        "annual": {y: {"net_sales": sum(ns[p] for p in PERIODS if p.startswith(str(y))),
                       "cogs": sum(cogs[p] for p in PERIODS if p.startswith(str(y))),
                       "opex": sum(opex[p] for p in PERIODS if p.startswith(str(y))),
                       "net_income": net_income_year[y]} for y in YEARS},
        "min_cash": min(b["closing_bank_balance"] for b in bank),
        "min_cash_period": min(bank, key=lambda b: b["closing_bank_balance"])["period"],
        "closing_cash": bank[-1]["closing_bank_balance"],
        "purchases_share_of_cogs": [round(float(wc[p]["materials_purchases"] / cogs[p]), 3) for p in PERIODS],
    }
    return {"sales": sales, "expenses": expenses, "wc": wc, "loans": loans_out, "equity_events": equity_events,
            "bank": bank, "diagnostics": diagnostics}


# --------------------------------------------------------------------------------------------- tables
def renumber_equity_events(events):
    """Number equity events EQ-001.. in chronological order and remap payment references."""
    order = sorted(events, key=lambda e: (e["period"], ["CAPITAL_CONTRIBUTION", "DIVIDEND_DECLARED", "DIVIDEND_PAYMENT"].index(e["event_type"]), e["event_id"]))
    new_id = {e["event_id"]: f"EQ-{i:03d}" for i, e in enumerate(order, start=1)}
    assert all(new_id[c[0]] == c[0] for c in CAPITAL_CONTRIBUTIONS if c[1] < "2022-01"), "start-up references would change"
    rows = []
    for e in order:
        desc = e["description"]
        if e["related_event_id"]:
            desc = desc.replace(e["related_event_id"], new_id[e["related_event_id"]])
        rows.append([new_id[e["event_id"]], e["period"], e["event_type"], e["amount"],
                     new_id.get(e["related_event_id"], ""), desc])
    return rows


def build_tables(sim):
    d = lambda v: Decimal(v)
    loans = {l["loan_id"]: l for l in sim["loans"]}
    # current portion of L-001 at opening = principal scheduled in the next 12 payments
    l1 = loans["L-001"]
    bal, cur = l1["principal"], Decimal(0)
    for k in range(12):
        it = money(bal * l1["annual_interest_rate"] / 12)
        pr = l1["installment_amount"] - it
        cur += pr
        bal -= pr
    preop = sum(d(s[4]) for s in STARTUP if s[3] == "PREOPERATING_EXPENSE")
    sources_paid = sum(d(s[5]) for s in STARTUP if s[3] in ("EQUITY_CONTRIBUTION", "LOAN_DRAWDOWN"))
    uses_paid = sum(d(s[5]) for s in STARTUP if s[3] not in ("EQUITY_CONTRIBUTION", "LOAN_DRAWDOWN"))
    fa_open = sum(d(f[6]) for f in FIXED_ASSETS if f[3] == "OPENING")
    inv_open = sum(d(s[4]) for s in STARTUP if s[3] == "INVENTORY")
    ap_open = sum(d(s[4]) - d(s[5]) for s in STARTUP)
    deposit = sum(d(s[4]) for s in STARTUP if s[3] == "DEPOSIT")
    capital = sum(d(s[4]) for s in STARTUP if s[3] == "EQUITY_CONTRIBUTION")
    debt_open = sum(l["balance_at_opening"] for l in sim["loans"])
    opening = [
        ("OB-CASH", "Efectivo en bancos", "ASSET", "CURRENT", sources_paid - uses_paid,
         "Efectivo recibido de fuentes (aportaciones y crédito) menos usos pagados en Startup_Expenses; es el capital de trabajo inicial."),
        ("OB-AR", "Cuentas por cobrar a clientes", "ASSET", "CURRENT", Decimal(0), "Sin ventas antes de la apertura."),
        ("OB-INV", "Inventario de materiales", "ASSET", "CURRENT", inv_open, "Startup_Expenses clasificación INVENTORY."),
        ("OB-TAXREC", "ISR a favor", "ASSET", "CURRENT", Decimal(0), "Sin pagos de impuestos antes de la apertura."),
        ("OB-PPE-GROSS", "Propiedades, planta y equipo (costo)", "ASSET", "NON_CURRENT", fa_open,
         "Suma del costo de Fixed_Assets con origen OPENING (= Startup_Expenses FIXED_ASSET)."),
        ("OB-PPE-ACCDEP", "Depreciación acumulada", "ASSET", "NON_CURRENT", Decimal(0),
         "Los activos entran en uso en 2022-01; no hay depreciación previa."),
        ("OB-DEPOSIT", "Depósitos en garantía", "ASSET", "NON_CURRENT", deposit, "Startup_Expenses clasificación DEPOSIT."),
        ("OB-AP", "Proveedores de materiales", "LIABILITY", "CURRENT", ap_open, "Parte no pagada (unpaid_amount) del inventario inicial."),
        ("OB-TAXPAY", "ISR por pagar", "LIABILITY", "CURRENT", Decimal(0), "Sin utilidad fiscal antes de la apertura."),
        ("OB-DIVPAY", "Dividendos por pagar", "LIABILITY", "CURRENT", Decimal(0), "Sin decretos antes de la apertura."),
        ("OB-DEBT-CUR", "Porción circulante de la deuda", "LIABILITY", "CURRENT", cur,
         "Capital de L-001 programado en los 12 pagos siguientes (2022-01 a 2022-12)."),
        ("OB-DEBT-NC", "Deuda a largo plazo", "LIABILITY", "NON_CURRENT", debt_open - cur,
         "Saldo de apertura de Debt menos la porción circulante."),
        ("OB-CAPITAL", "Capital social", "EQUITY", "EQUITY", capital, "Aportaciones de arranque (Startup_Expenses = Equity_Events)."),
        ("OB-RETAINED", "Resultados acumulados", "EQUITY", "EQUITY", -preop,
         "Gastos preoperativos reconocidos en resultados antes de la apertura (pérdida acumulada)."),
    ]
    tables = {
        "Company": [list(c) for c in COMPANY],
        "Startup_Expenses": [[s[0], s[1], s[2], s[3], d(s[4]), d(s[5]), d(s[4]) - d(s[5]), s[6]] for s in STARTUP],
        "Opening_Balance": [list(o) for o in opening],
        "Categories": [list(c) for c in CATEGORIES],
        "Products": [[p[0], p[1], p[2], p[3], p[4]] for p in PRODUCTS],
        "Sales": [[s["period"], s["product_id"], s["units_sold"], s["unit_price"], s["net_sales"], s["unit_cost"],
                   s["cost_of_goods_sold"]] for s in sim["sales"]],
        "Expense_Accounts": [list(a) for a in EXPENSE_ACCOUNTS],
        "Expenses": [[e["period"], e["account_id"], e["amount"]] for e in sim["expenses"]],
        "Fixed_Assets": [[f[0], f[1], f[2], f[3], f[4], f[5], d(f[6]), d(f[7]), f[8], "STRAIGHT_LINE"] for f in FIXED_ASSETS],
        "Debt": [[l["loan_id"], l["lender_description"], l["drawdown_period"], l["principal"], l["annual_interest_rate"],
                  l["term_months"], l["repayment_method"], l["first_payment_period"], l["installment_amount"],
                  l["balance_at_opening"]] for l in sim["loans"]],
        "Working_Capital": [[w["period"], w["accounts_receivable_closing"], w["inventory_closing"],
                             w["accounts_payable_closing"], w["materials_purchases"]] for w in sim["wc"].values()],
        "Equity_Events": renumber_equity_events(sim["equity_events"]),
        "Tax": [[y, Decimal(TAX["rate"]), TAX["lag"], Decimal(TAX["loss_carryforward_at_opening"]) if y == 2022 else None]
                for y in YEARS],
        "Market_Assumptions": [[m[0]] + [Decimal(v) for v in m[1:]] for m in MARKET],
        "TREMA_Assumptions": [[t[0], Decimal(t[1]), Decimal(t[2])] for t in TREMA],
        "Bank_Control": [[b["period"], b["opening_bank_balance"], b["total_receipts"], b["total_payments"],
                          b["closing_bank_balance"]] for b in sim["bank"]],
    }
    return tables


# --------------------------------------------------------------------------------------------- writing
HEADER_FILL = PatternFill("solid", fgColor="DDE4EE")
FORMATS = {"amount": "#,##0.00", "amount_signed": "#,##0.00;-#,##0.00", "rate": "0.00%", "decimal": "0.00",
           "integer": "0", "fiscal_year": "0"}


def cell_value(v):
    if isinstance(v, Decimal):
        return float(v)  # exact to the cent when read back and rounded to 2 decimals
    return v


def write_workbook(path: Path, schema, tables):
    wb = Workbook()
    ws = wb.active
    ws.title = "README"
    company = dict((r[0], r[1]) for r in tables["Company"])
    readme = [
        ["Financial_Business_Case.xlsx — caso de negocio sintético"],
        ["AVISO: datos ficticios generados para enseñar. No representan a ninguna empresa, persona ni operación real."],
        [],
        ["Empresa", company["company_name"] + " (ficticia; nombre parametrizado en la hoja Company)"],
        ["Versión del conjunto de datos", DATASET_VERSION],
        ["Horizonte", "2022-01 a 2026-12: 60 meses, cinco ejercicios completos; posición de apertura al inicio de 2022-01"],
        ["Moneda y unidades", "MXN con 2 decimales; tasas como fracción decimal; unidades físicas en piezas"],
        ["Generador", "tools/generate_business_case.py (semilla fija " + str(SEED) + ")"],
        ["Esquema", "data/business_case_schema.json; diccionario en docs/" + DICTIONARY_NAME],
        ["Contenido", "Solo datos de entrada. Los estados financieros, razones, TREMA y WACC los calcula la aplicación."],
        [],
        ["Convención", "Regla"],
    ]
    for k, v in schema["conventions"].items():
        readme.append([k, v])
    readme += [[], ["Hoja", "Propósito", "Llave primaria", "Registros"]]
    for sh in schema["sheets"]:
        readme.append([sh["name"], sh["purpose"], ", ".join(sh["primary_key"]), len(tables[sh["name"]])])
    readme += [[], ["Hoja", "Columna", "Tipo", "Requerida", "Descripción"]]
    for sh in schema["sheets"]:
        for c in sh["columns"]:
            desc = c["description"] + (" Valores: " + ", ".join(c["values"]) + "." if "values" in c else "")
            readme.append([sh["name"], c["name"], c["type"], "sí" if c["required"] else "no", desc])
    for r in readme:
        ws.append(r)
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"].font = Font(bold=True, color="9C0006")
    for row in ws.iter_rows():
        if row[0].value in ("Convención", "Hoja") and len(row) > 1 and row[1].value in ("Regla", "Propósito", "Columna"):
            for c in row:
                c.font = Font(bold=True)
                c.fill = HEADER_FILL
    for col, width in zip("ABCDE", (30, 60, 26, 12, 90)):
        ws.column_dimensions[col].width = width
    for row in ws.iter_rows():
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical="top")

    for sh in schema["sheets"]:
        ws = wb.create_sheet(sh["name"])
        cols = sh["columns"]
        ws.append([c["name"] for c in cols])
        for row in tables[sh["name"]]:
            ws.append([cell_value(v) for v in row])
        for i, c in enumerate(cols, start=1):
            h = ws.cell(row=1, column=i)
            h.font = Font(bold=True)
            h.fill = HEADER_FILL
            fmt = FORMATS.get(c["type"])
            if fmt:
                for r in range(2, ws.max_row + 1):
                    ws.cell(row=r, column=i).number_format = fmt
            width = max(len(c["name"]) + 2, 12)
            if c["type"] == "text":
                width = min(60, max(width, max((len(str(row[i - 1] or "")) for row in tables[sh["name"]]), default=0) + 2))
            ws.column_dimensions[ws.cell(row=1, column=i).column_letter].width = width
        ws.freeze_panes = "A2"

    wb.properties.creator = "P008 synthetic data generator"
    wb.properties.title = "Financial_Business_Case (synthetic educational dataset)"
    wb.properties.description = "Synthetic educational dataset. All data is fictional."
    buf = io.BytesIO()
    wb.save(buf)
    path.write_bytes(normalize_xlsx(buf.getvalue()))


def normalize_xlsx(data: bytes) -> bytes:
    """Rewrite the package with fixed entry timestamps and fixed metadata dates so identical inputs give identical bytes."""
    src = zipfile.ZipFile(io.BytesIO(data))
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as dst:
        for info in src.infolist():
            content = src.read(info.filename)
            if info.filename == "docProps/core.xml":
                text = content.decode("utf-8")
                text = re.sub(r"(<dcterms:created[^>]*>)[^<]*(</dcterms:created>)", r"\g<1>" + FIXED_TIMESTAMP + r"\g<2>", text)
                text = re.sub(r"(<dcterms:modified[^>]*>)[^<]*(</dcterms:modified>)", r"\g<1>" + FIXED_TIMESTAMP + r"\g<2>", text)
                content = text.encode("utf-8")
            zi = zipfile.ZipInfo(info.filename, date_time=(1980, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zi.external_attr = 0o600 << 16
            dst.writestr(zi, content)
    return out.getvalue()


# --------------------------------------------------------------------------------------------- dictionary
def fmt_money(v: Decimal) -> str:
    return f"{v:,.2f}"


def write_dictionary(path: Path, schema, tables, sim, workbook_sha):
    L = []
    w = L.append
    w("# Caso de negocio sintético — diccionario de datos y generación")
    w("")
    w("> **Documento generado** por `projects/financial_accounting/tools/generate_business_case.py` a partir de "
      "`projects/financial_accounting/data/business_case_schema.json`. "
      "No se edita a mano: se cambia el esquema o el generador y se vuelve a generar.")
    w("")
    w("**Datos ficticios.** La empresa, los productos, los montos y las tasas fueron creados para enseñar. "
      "No provienen de ninguna empresa real ni de ningún modelo financiero real, ni fueron calibrados con ellos.")
    w("")
    w("| Dato | Valor |")
    w("|---|---|")
    company = dict((r[0], r[1]) for r in tables["Company"])
    w(f"| Libro | `projects/financial_accounting/data/{WORKBOOK_NAME}` |")
    w(f"| Versión del conjunto de datos | {DATASET_VERSION} (esquema {schema['schema_version']}) |")
    w(f"| Empresa | {company['company_name']} — ficticia, nombre parametrizado en `Company.company_name` |")
    w("| Horizonte | 2022-01 a 2026-12 (60 meses, 5 ejercicios); apertura al inicio de 2022-01 |")
    w("| Moneda | MXN, dos decimales; IVA excluido |")
    w(f"| Semilla | {SEED} |")
    w(f"| SHA-256 del libro | `{workbook_sha}` |")
    w("")
    w("## 1. Convenciones")
    w("")
    w("| Convención | Regla |")
    w("|---|---|")
    for k, v in schema["conventions"].items():
        w(f"| {k} | {v} |")
    w("")
    w("## 2. Hojas")
    w("")
    w("| Hoja | Propósito | Llave primaria | Registros |")
    w("|---|---|---|---|")
    w("| README | Aviso de datos sintéticos, convenciones y diccionario resumido | — | — |")
    for sh in schema["sheets"]:
        w(f"| {sh['name']} | {sh['purpose']} | {', '.join(sh['primary_key'])} | {len(tables[sh['name']])} |")
    w("")
    w("## 3. Columnas")
    for sh in schema["sheets"]:
        w("")
        w(f"### {sh['name']}")
        w("")
        w("| Columna | Tipo | Requerida | Descripción |")
        w("|---|---|---|---|")
        for c in sh["columns"]:
            desc = c["description"] + (" Valores: " + ", ".join(f"`{v}`" for v in c["values"]) + "." if "values" in c else "")
            w(f"| `{c['name']}` | {c['type']} | {'sí' if c['required'] else 'no'} | {desc} |")
    w("")
    w("## 4. Representación autoritativa de cada hecho")
    w("")
    w("| Hecho | Fuente autoritativa | Controles cruzados |")
    w("|---|---|---|")
    w("| Eventos previos a la apertura | `Startup_Expenses` | `Opening_Balance`, `Fixed_Assets` (origen OPENING), `Debt`, `Equity_Events` deben coincidir |")
    w("| Posición de apertura | `Opening_Balance` (derivada de `Startup_Expenses`) | Activo = pasivo + capital |")
    w("| Ingresos y costo de ventas | `Sales` | Sumas por producto y categoría = renglones del estado de resultados |")
    w("| Costos de conversión de planta | `Expenses` con destino INVENTORY | Entran al inventario; no son gasto de operación |")
    w("| Gastos de operación | `Expenses` con destino OPERATING_EXPENSE | No incluyen depreciación, intereses ni ISR |")
    w("| Saldos de cuentas por cobrar, inventario y proveedores | `Working_Capital` (saldos de cierre) | Roll-forward del inventario con compras, conversión y costo de ventas |")
    w("| Activos fijos y depreciación | `Fixed_Assets` | Costo de los activos OPENING = apertura |")
    w("| Deuda, intereses y amortizaciones | `Debt` (términos contractuales) | Saldo de apertura y porción circulante |")
    w("| Aportaciones y dividendos | `Equity_Events` | Pagos referidos a su decreto |")
    w("| Supuestos fiscales | `Tax` | — |")
    w("| Supuestos de WACC y TREMA | `Market_Assumptions`, `TREMA_Assumptions` | Pesos = 100 % |")
    w("| Efectivo observado | `Bank_Control` | Debe igualar el efectivo derivado por los estados financieros |")
    w("")
    w("## 5. Cómo se generaron los datos")
    w("")
    w("Las cifras salen de una simulación mensual con semilla fija. Los parámetros autoritativos son las constantes del "
      "generador; esta sección los resume.")
    w("")
    w("- **Empresa.** Fabricante ficticio de muebles metálicos que arranca operaciones en 2022-01 tras un periodo "
      "preoperativo (2021-10 a 2021-12) financiado con aportaciones de 4,000,000.00 y un crédito de 3,000,000.00.")
    w("- **Productos.** 3 categorías y 7 productos. `PRD-302` se lanza en 2023-04 con una rampa de 3 meses.")
    w("- **Demanda.** Unidades = nivel base x crecimiento anual de la categoría x estacionalidad mensual x ruido "
      f"log-normal (sigma {DEMAND_NOISE_SIGMA}). 2022 aplica una rampa de arranque ({COMPANY_RAMP_UP_2022[0]:.0%} en enero "
      "hasta 100 % en noviembre). Eventos: la segunda línea aumenta 15 % la capacidad de Almacenamiento desde 2024-07; "
      "Mobiliario de oficina cae 10 % de 2025-05 a 2025-07; la Mesa de juntas pierde 15 % de demanda en 2026.")
    w("- **Precios y costos.** Precio y costo estándar fijos dentro de cada año y actualizados cada enero con índices "
      f"propios (precio {PRICE_INDEX}, costo {COST_INDEX}); en 2023 los costos suben más que los precios. Almacenamiento "
      "obtiene una eficiencia de costo de 3 % desde 2025.")
    w("- **Gastos.** Fijos con incremento anual, variables como porcentaje de ventas, aguinaldo en diciembre en las "
      "tres nóminas, servicio mayor de mantenimiento en julio, cierre contable en marzo, campaña de lanzamiento "
      "(2023-03 a 2023-05) y feria comercial cada septiembre. Todos se pagan en el mes.")
    w("- **Cobranza.** Proporción cobrada en el mes de la venta, al mes siguiente y a los dos meses: 35/55/10 % hasta "
      "2024-06 y 30/52/18 % desde 2024-07 (plazos más largos). Sin cuentas incobrables.")
    w(f"- **Inventario.** Objetivo de cierre = {INVENTORY_TARGET_DAYS} días del costo de ventas del mes siguiente "
      f"(± {INVENTORY_TARGET_NOISE:.0%}). Las compras de materiales son el movimiento que lleva el inventario a su objetivo: "
      "compras = objetivo − inventario inicial + costo de ventas − costos de conversión, con un mínimo de "
      f"{MIN_PURCHASES_SHARE_OF_COGS:.0%} del costo de ventas. El inventario de cierre cumple siempre: inicial + compras + "
      "conversión − costo de ventas.")
    w("- **Proveedores.** Las compras se pagan 35 % al mes siguiente y 65 % a los dos meses; el saldo de apertura se paga en 2022-01.")
    w("- **Activos fijos.** Línea recta mensual desde `depreciation_start_period`; el último mes absorbe el redondeo. "
      "Adquisiciones: vehículo de reparto (2023-03), segunda línea (2024-06), renovación de cómputo (2025-01). Sin bajas.")
    w("- **Deuda.** Pagos nivelados; interés mensual = saldo inicial del mes x tasa anual / 12, redondeado a centavos; el "
      "último pago liquida el saldo. L-001 vence en 2026-12; L-002 (2024-06) termina en 2027-06.")
    w("- **Capital.** Aportación adicional de 450,000.00 en 2024-06. Dividendos: en abril se decreta el 30 % de la "
      "utilidad neta del año anterior, sin exceder los resultados acumulados al cierre de ese año (primero se absorben "
      "las pérdidas), redondeado hacia abajo a 10,000; se paga 50 % en mayo y 50 % en septiembre. Sin reserva legal "
      "(simplificación).")
    w("- **ISR educativo.** Tasa 30 % sobre la utilidad antes de impuestos acumulada del ejercicio, menos la pérdida "
      "fiscal pendiente al inicio del ejercicio (360,000.00 de gastos preoperativos en 2022); el gasto mensual es la "
      "diferencia del impuesto acumulado. Cada mes se paga el saldo por pagar del mes anterior, si es positivo; un saldo "
      "negativo se presenta como ISR a favor y se compensa con el impuesto siguiente. Sin PTU, sin IVA, sin diferencias "
      "entre base fiscal y contable ni actualización por inflación.")
    w("- **Banco.** `Bank_Control` se construye sumando cobros (cobranza, créditos, aportaciones) y pagos (proveedores, "
      "gastos, intereses, amortizaciones, ISR, inversiones, dividendos). No hay partidas en tránsito.")
    w("- **Supuestos de WACC y TREMA.** Valores sintéticos por ejercicio, elegidos para ser plausibles en un escenario "
      "ficticio en pesos; no son cotizaciones ni pronósticos.")
    w("")
    w("No hubo ajustes manuales de saldos: todas las cifras salen de las reglas anteriores.")
    w("")
    # Derived plausibility figures (annual totals, margins, cash) are deliberately not written here: the dictionary
    # documents input semantics and is given to implementation sessions, which must derive results themselves.
    # Maintainers print them with --diagnostics.
    w("## 6. Reproducción")
    w("")
    w("Requisitos de mantenimiento (no de los participantes): Python 3.10 o posterior y `openpyxl`.")
    w("")
    w("Desde `projects/financial_accounting/`:")
    w("")
    w("```")
    w("python tools/generate_business_case.py")
    w("python tools/validate_business_case.py --check-reproducibility")
    w("python tools/make_negative_fixtures.py")
    w("```")
    w("")
    w("Con los mismos parámetros el libro resultante es idéntico byte por byte (fechas de metadatos y del paquete fijas).")
    w("")
    path.write_text("\n".join(L) + "\n", encoding="utf-8")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out-dir", type=Path, help="Write the workbook and dictionary here instead of data/ and docs/.")
    ap.add_argument("--diagnostics", action="store_true", help="Print plausibility diagnostics.")
    args = ap.parse_args(argv)
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    sim = simulate()
    tables = build_tables(sim)
    wb_path = (args.out_dir or EXERCISE_DIR / "data") / WORKBOOK_NAME
    dict_path = (args.out_dir or EXERCISE_DIR / "docs") / DICTIONARY_NAME
    wb_path.parent.mkdir(parents=True, exist_ok=True)
    dict_path.parent.mkdir(parents=True, exist_ok=True)
    write_workbook(wb_path, schema, tables)
    sha = hashlib.sha256(wb_path.read_bytes()).hexdigest()
    write_dictionary(dict_path, schema, tables, sim, sha)
    print(f"workbook: {wb_path.name} sha256={sha}")
    for sh in schema["sheets"]:
        print(f"  {sh['name']}: {len(tables[sh['name']])} records")
    if args.diagnostics:
        d = sim["diagnostics"]
        for y, a in d["annual"].items():
            print(y, {k: f"{v:,.0f}" for k, v in a.items()})
        print("min cash", d["min_cash"], d["min_cash_period"], "closing", d["closing_cash"])
        s = d["purchases_share_of_cogs"]
        print("purchases/cogs min %.3f max %.3f" % (min(s), max(s)), s[:8])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
