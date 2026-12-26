"""Deterministic invoice analytics using Python standard library only."""

from __future__ import annotations

from datetime import date, datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from typing import Any, Iterable, Mapping


VALID_STATUSES = ("Paid", "Pending", "Overdue")


def _to_money(value: float | int | Decimal) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def format_inr(amount: float | int | Decimal) -> str:
    """Format a non-negative numeric amount using Indian digit grouping."""
    quantized = _to_money(amount)
    negative = quantized < 0
    quantized = abs(quantized)
    whole_str, frac_str = f"{quantized:.2f}".split(".")

    if len(whole_str) > 3:
        last_three = whole_str[-3:]
        remaining = whole_str[:-3]
        groups = []
        while len(remaining) > 2:
            groups.append(remaining[-2:])
            remaining = remaining[:-2]
        if remaining:
            groups.append(remaining)
        groups.reverse()
        formatted_whole = ",".join(groups) + "," + last_three
    else:
        formatted_whole = whole_str

    prefix = "-₹" if negative else "₹"
    if frac_str == "00":
        return f"{prefix}{formatted_whole}"
    return f"{prefix}{formatted_whole}.{frac_str}"


def parse_due_date(value: str | date | datetime) -> date:
    """Parse an ISO date or ISO datetime string into a UTC calendar date."""
    if isinstance(value, datetime):
        if value.tzinfo is not None:
            return value.astimezone(timezone.utc).date()
        return value.date()
    if isinstance(value, date):
        return value
    if not isinstance(value, str) or not value.strip():
        raise ValueError("dueDate must be a non-empty ISO date string.")

    cleaned = value.strip()
    # Handle trailing 'Z' from JavaScript/MongoDB ISO timestamps.
    if cleaned.endswith("Z"):
        cleaned = cleaned[:-1] + "+00:00"

    try:
        if "T" in cleaned or " " in cleaned:
            parsed = datetime.fromisoformat(cleaned)
            if parsed.tzinfo is not None:
                return parsed.astimezone(timezone.utc).date()
            return parsed.date()
        return date.fromisoformat(cleaned)
    except ValueError as exc:
        raise ValueError(f"Invalid dueDate format: '{value}'. Expected ISO date.") from exc


def analyze_invoices(
    invoices: Iterable[Mapping[str, Any]],
    as_of: date | None = None,
) -> dict[str, Any]:
    """Compute deterministic financial metrics, observations, and follow-ups."""
    today = as_of if as_of is not None else datetime.now(timezone.utc).date()
    invoice_list = list(invoices)

    status_counts: dict[str, int] = {status: 0 for status in VALID_STATUSES}
    status_amounts: dict[str, Decimal] = {status: Decimal("0.00") for status in VALID_STATUSES}

    total_invoiced = Decimal("0.00")
    total_paid = Decimal("0.00")
    total_pending = Decimal("0.00")

    overdue_count = 0
    overdue_amount = Decimal("0.00")
    explicitly_overdue_count = 0
    past_due_pending_count = 0

    due_7_count = 0
    due_7_amount = Decimal("0.00")
    due_30_count = 0
    due_30_amount = Decimal("0.00")

    client_totals: dict[str, Decimal] = {}
    follow_ups: list[dict[str, Any]] = []

    for invoice in invoice_list:
        invoice_number = str(invoice["invoiceNumber"]).strip()
        client_name = str(invoice["clientName"]).strip()
        amount = _to_money(invoice["amount"])
        status = str(invoice["status"]).strip()
        due_date = parse_due_date(invoice["dueDate"])

        if status not in VALID_STATUSES:
            raise ValueError(
                f"Invalid status '{status}' for invoice '{invoice_number}'. "
                f"Expected one of {', '.join(VALID_STATUSES)}."
            )

        total_invoiced += amount
        status_counts[status] += 1
        status_amounts[status] += amount
        client_totals[client_name] = client_totals.get(client_name, Decimal("0.00")) + amount

        days_diff = (due_date - today).days  # negative means past due

        if status == "Paid":
            total_paid += amount
            continue

        if status == "Pending":
            total_pending += amount

        is_overdue = status == "Overdue" or (status == "Pending" and days_diff < 0)

        if is_overdue:
            overdue_count += 1
            overdue_amount += amount
            if status == "Overdue":
                explicitly_overdue_count += 1
            else:
                past_due_pending_count += 1

            days_overdue = max(0, -days_diff)
            if days_overdue > 0:
                day_label = "day" if days_overdue == 1 else "days"
                reason = (
                    f"{days_overdue} {day_label} overdue ({format_inr(amount)}) — "
                    "send an urgent payment reminder."
                )
            else:
                reason = (
                    f"Marked overdue ({format_inr(amount)}) — "
                    "follow up with the client to confirm payment status."
                )

            if status == "Pending" and days_diff < 0:
                reason += " Consider updating status from Pending to Overdue."

            follow_ups.append(
                {
                    "invoiceNumber": invoice_number,
                    "clientName": client_name,
                    "amount": float(amount),
                    "dueDate": due_date.isoformat(),
                    "status": status,
                    "priority": "high",
                    "daysOverdue": days_overdue,
                    "daysUntilDue": 0,
                    "reason": reason,
                }
            )
        elif status == "Pending" and 0 <= days_diff <= 30:
            due_30_count += 1
            due_30_amount += amount
            if days_diff <= 7:
                due_7_count += 1
                due_7_amount += amount
                if days_diff == 0:
                    timing_text = "Due today"
                elif days_diff == 1:
                    timing_text = "Due tomorrow"
                else:
                    timing_text = f"Due in {days_diff} days"
                follow_ups.append(
                    {
                        "invoiceNumber": invoice_number,
                        "clientName": client_name,
                        "amount": float(amount),
                        "dueDate": due_date.isoformat(),
                        "status": status,
                        "priority": "medium",
                        "daysOverdue": 0,
                        "daysUntilDue": days_diff,
                        "reason": (
                            f"{timing_text} ({format_inr(amount)}) — "
                            "send a friendly reminder to keep cash flow on track."
                        ),
                    }
                )

    total_count = len(invoice_list)
    collection_rate = (
        float((total_paid / total_invoiced * Decimal("100")).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))
        if total_invoiced > 0
        else 0.0
    )

    # Sort follow-ups: high priority first, then most overdue, then soonest due, then largest amount.
    follow_ups.sort(
        key=lambda item: (
            0 if item["priority"] == "high" else 1,
            -item["daysOverdue"],
            item["daysUntilDue"],
            -item["amount"],
        )
    )

    top_client = None
    if client_totals:
        top_name, top_amount = max(client_totals.items(), key=lambda pair: (pair[1], pair[0]))
        share = (
            float((top_amount / total_invoiced * Decimal("100")).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))
            if total_invoiced > 0
            else 0.0
        )
        top_client = {
            "clientName": top_name,
            "amount": float(top_amount),
            "sharePercent": share,
        }

    observations = _build_observations(
        total_count=total_count,
        total_invoiced=total_invoiced,
        total_paid=total_paid,
        total_pending=total_pending,
        overdue_count=overdue_count,
        overdue_amount=overdue_amount,
        past_due_pending_count=past_due_pending_count,
        collection_rate=collection_rate,
        due_7_count=due_7_count,
        due_7_amount=due_7_amount,
        due_30_count=due_30_count,
        due_30_amount=due_30_amount,
        top_client=top_client,
    )

    status_distribution = {
        status: {
            "count": status_counts[status],
            "amount": float(status_amounts[status]),
        }
        for status in VALID_STATUSES
    }

    return {
        "analyzedAt": today.isoformat(),
        "totalInvoiceCount": total_count,
        "totalInvoicedAmount": float(total_invoiced),
        "totalPaidAmount": float(total_paid),
        "totalPendingAmount": float(total_pending),
        "overdueInvoiceCount": overdue_count,
        "overdueAmount": float(overdue_amount),
        "overdueBreakdown": {
            "explicitlyMarkedCount": explicitly_overdue_count,
            "pastDuePendingCount": past_due_pending_count,
        },
        "collectionRate": collection_rate,
        "upcomingCashFlow": {
            "dueNext7Days": {
                "count": due_7_count,
                "amount": float(due_7_amount),
            },
            "dueNext30Days": {
                "count": due_30_count,
                "amount": float(due_30_amount),
            },
        },
        "statusDistribution": status_distribution,
        "topClient": top_client,
        "observations": observations,
        "followUpRecommendations": follow_ups,
    }


def _build_observations(
    *,
    total_count: int,
    total_invoiced: Decimal,
    total_paid: Decimal,
    total_pending: Decimal,
    overdue_count: int,
    overdue_amount: Decimal,
    past_due_pending_count: int,
    collection_rate: float,
    due_7_count: int,
    due_7_amount: Decimal,
    due_30_count: int,
    due_30_amount: Decimal,
    top_client: dict[str, Any] | None,
) -> list[dict[str, str]]:
    if total_count == 0:
        return [
            {
                "type": "neutral",
                "title": "No invoices to analyze yet",
                "message": "Create your first invoice to unlock payment trends, overdue alerts, and cash-flow insights.",
            }
        ]

    candidates: list[dict[str, str]] = []

    if overdue_count > 0:
        inv_label = "invoice" if overdue_count == 1 else "invoices"
        detail = f"{overdue_count} overdue {inv_label} totaling {format_inr(overdue_amount)} need follow-up."
        if past_due_pending_count > 0:
            p_label = "is" if past_due_pending_count == 1 else "are"
            detail += f" ({past_due_pending_count} {p_label} still marked Pending past due date.)"
        candidates.append(
            {
                "type": "warning",
                "title": "Payment follow-up needed",
                "message": detail,
            }
        )
    elif total_pending == 0 and total_paid > 0:
        candidates.append(
            {
                "type": "positive",
                "title": "All invoices collected",
                "message": f"Great job! All {total_count} invoices totaling {format_inr(total_paid)} are paid with zero overdue balances.",
            }
        )

    if total_invoiced > 0:
        if collection_rate >= 70:
            obs_type = "positive"
            title = "Strong collection rate"
            message = (
                f"You have collected {collection_rate:.1f}% ({format_inr(total_paid)}) "
                f"of {format_inr(total_invoiced)} billed."
            )
        elif collection_rate >= 40:
            obs_type = "neutral"
            title = "Moderate collection progress"
            message = (
                f"{collection_rate:.1f}% ({format_inr(total_paid)}) of "
                f"{format_inr(total_invoiced)} billed has been collected so far."
            )
        else:
            obs_type = "warning"
            title = "Low collection rate"
            message = (
                f"Only {collection_rate:.1f}% ({format_inr(total_paid)}) of "
                f"{format_inr(total_invoiced)} billed has been collected."
            )
        # Avoid duplicating positive message when 100% already shown above.
        if not (overdue_count == 0 and total_pending == 0 and total_paid > 0):
            candidates.append({"type": obs_type, "title": title, "message": message})

    if due_7_count > 0:
        inv_label = "invoice" if due_7_count == 1 else "invoices"
        candidates.append(
            {
                "type": "neutral",
                "title": "Upcoming cash flow (7 days)",
                "message": f"{format_inr(due_7_amount)} is expected from {due_7_count} pending {inv_label} due within the next 7 days.",
            }
        )
    elif due_30_count > 0:
        inv_label = "invoice" if due_30_count == 1 else "invoices"
        candidates.append(
            {
                "type": "positive",
                "title": "Upcoming cash flow (30 days)",
                "message": f"{format_inr(due_30_amount)} is scheduled from {due_30_count} pending {inv_label} due within the next 30 days.",
            }
        )

    if top_client and total_count >= 2 and top_client["sharePercent"] >= 50:
        candidates.append(
            {
                "type": "neutral",
                "title": "Revenue concentration",
                "message": (
                    f"{top_client['clientName']} accounts for {top_client['sharePercent']:.1f}% "
                    f"({format_inr(top_client['amount'])}) of your total billed amount."
                ),
            }
        )

    if overdue_count == 0 and len(candidates) < 3:
        candidates.append(
            {
                "type": "positive",
                "title": "No overdue invoices",
                "message": "Every invoice is either paid or within its due window.",
            }
        )

    return candidates[:3]
